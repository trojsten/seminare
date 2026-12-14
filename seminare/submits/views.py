import json
import logging
import os.path
from decimal import Decimal

from django import forms
from django.contrib import messages
from django.core.exceptions import PermissionDenied
from django.http import HttpResponseRedirect, JsonResponse
from django.shortcuts import get_object_or_404
from django.urls import reverse
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django.views.generic import DetailView, View
from django.views.generic.edit import FormView
from judge_client.exceptions import UnknownLanguageError

from seminare import settings
from seminare.problems.models import Problem
from seminare.rules import RuleEngine
from seminare.submits.forms import FileFieldForm, JudgeSubmitForm, TextSubmitForm
from seminare.submits.models import (
    BaseSubmit,
    ExternalSubmit,
    FileSubmit,
    JudgeSubmit,
    TextSubmit,
)
from seminare.submits.tasks import mail_reviewer
from seminare.submits.utils import combine_images_into_pdf, enqueue_judge_submit, is_pdf
from seminare.users.mixins.permissions import ContestOrganizerRequired
from seminare.users.models import User

logger = logging.getLogger(__name__)


class SubmitCreateView(FormView):
    submit: BaseSubmit
    submit_type: type[BaseSubmit]

    def dispatch(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            raise PermissionDenied("You must be logged in to perform this action.")
        assert isinstance(request.user, User)
        self.problem = get_object_or_404(
            Problem.objects.select_related("problem_set", "problem_set__contest"),
            id=kwargs["problem"],
        )
        rule_engine: RuleEngine = self.problem.problem_set.get_rule_engine()

        enrollment = rule_engine.get_enrollment(request.user, create=True)
        assert enrollment is not None
        self.enrollment = enrollment
        self.enrollment.user = request.user

        if not rule_engine.can_submit(self.submit_type, self.problem, self.enrollment):
            raise PermissionDenied()

        return super().dispatch(request, *args, **kwargs)

    def form_valid(self, form, save=True):
        if save:
            self.submit.save()

        if self.problem.reviewer is not None:
            mail_reviewer.delay(self.submit.submit_id)

        return super().form_valid(form)

    def get_success_url(self):
        return reverse("submit_detail", args=[self.submit.submit_id])

    def get_problem_url(self):
        return (
            reverse(
                "problem_detail",
                args=[self.problem.problem_set.slug, self.problem.number],
            )
            + "#submit"
        )

    def form_invalid(self, form):
        for errors in form.errors.values():
            for error in errors:
                messages.error(self.request, error)
        return HttpResponseRedirect(self.get_problem_url())

    def response_error(self, error: str):
        messages.error(self.request, error)
        return HttpResponseRedirect(self.get_problem_url())


class FileSubmitCreateView(SubmitCreateView):
    form_class = FileFieldForm
    submit_type = FileSubmit

    def form_valid(self, form, *args, **kwargs):
        files = form.cleaned_data["files"]
        final_file = files[0]
        _, ext = os.path.splitext(files[0].name)
        if len(files) > 1 or ext.lower() != ".pdf" or not is_pdf(files[0]):
            try:
                final_file = combine_images_into_pdf(files)
            except RuntimeError:
                logger.exception("Failed to combine images into PDF")
                return self.response_error(
                    "Súbory sa nepodarilo spracovať. Skontroluj, či sú to platné obrázky.",
                )

        self.submit = FileSubmit(
            file=final_file,
            problem=self.problem,
            enrollment=self.enrollment,
        )

        return super().form_valid(form)


class JudgeSubmitCreateView(SubmitCreateView):
    form_class = JudgeSubmitForm
    submit_type = JudgeSubmit

    def form_valid(self, form, *args, **kwargs):
        program = form.cleaned_data["program"]

        try:
            submit = enqueue_judge_submit(
                self.problem.judge_namespace,
                self.problem.judge_task,
                self.request.user,
                program,
            )
        except UnknownLanguageError:
            return self.response_error(
                "Nepodarilo sa rozpoznať jazyk programu. Skontroluj príponu súboru.",
            )
        except Exception:
            logger.exception("Failed to submit program to judge")
            return self.response_error(
                "Program sa nepodarilo odovzdať. Skús to neskôr, alebo nám napíš.",
            )

        self.submit = JudgeSubmit(
            program=program,
            problem=self.problem,
            judge_id=submit.public_id,
            protocol_key=submit.protocol_key,
            enrollment=self.enrollment,
        )

        return super().form_valid(form)


class TextSubmitCreateView(SubmitCreateView):
    form_class = TextSubmitForm
    submit_type = TextSubmit

    def form_valid(self, form, *args, **kwargs):
        text = form.cleaned_data["text"]

        self.submit = TextSubmit(
            value=text,
            problem=self.problem,
            enrollment=self.enrollment,
        )

        return super().form_valid(form)


class ExternalSubmitCreateView(SubmitCreateView):
    form_class = forms.Form
    submit_type = ExternalSubmit

    def form_valid(self, form, save=True):
        return HttpResponseRedirect(
            self.problem.external_submit_url
            + "?token="
            + self.problem.get_external_submit_token(self.enrollment)
        )


class SubmitDetailView(ContestOrganizerRequired, DetailView):
    context_object_name = "submit"
    template_name = "submits/detail.html"

    submit: BaseSubmit | None = None

    def check_access(self) -> bool:
        assert isinstance(self.request.user, User)
        submit = self.get_object()
        if submit is None:
            return False

        return (
            submit.enrollment.user_id == self.request.user.id or super().check_access()
        )

    def get_object(self, queryset=...):
        if self.submit is not None:
            return self.submit

        qs = BaseSubmit.get_submit_by_id_queryset(self.kwargs["submit_id"])
        if qs is None:
            return None

        self.submit = qs.select_related(
            "enrollment", "problem", "problem__problem_set"
        ).first()
        return self.submit

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        ctx["points_visible"] = self.submit.points_visible(self.submit.problem)
        return ctx


@method_decorator(csrf_exempt, name="dispatch")
class JudgeReportView(View):
    def post(self, request, *args, **kwargs):
        if not settings.JUDGE_TOKEN:
            return JsonResponse(
                {"errors": "Judge not configured.", "ok": False}, status=403
            )

        json_data = json.loads(request.body)

        if json_data["token"] != settings.JUDGE_TOKEN:
            return JsonResponse(
                {"errors": "Wrong access token.", "ok": False}, status=403
            )

        submit: JudgeSubmit = get_object_or_404(
            JudgeSubmit, judge_id=json_data["public_id"]
        )

        submit.protocol = json_data["protocol"]

        if "final_score" in submit.protocol:
            max_points = submit.problem.judge_points
            submit.score = Decimal(str(submit.protocol["final_score"])) * max_points

        submit.save()

        return JsonResponse({"ok": True})
