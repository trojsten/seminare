import { Application } from "@hotwired/stimulus"
import htmx from 'htmx.org'
import 'iconify-icon'
import Autocomplete from "stimulus-autocomplete"
import { definitions } from 'stimulus:./controllers'
import tippy from "tippy.js"
import { macros } from "./katex/macros.mjs"

window.htmx = htmx
htmx.on("htmx:load", () => {
    tippy('[data-tippy-content]')
    for (const el of document.getElementsByClassName("scroll-to-me")) {
        el.scrollIntoView({ behavior: "smooth", block: "center" })
    }
})

const app = Application.start()
app.load(definitions)
app.register('autocomplete', Autocomplete)

function renderKatex() {
    window.renderMathInElement(document.body, {
        delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$', right: '$', display: false},
            {left: '\\(', right: '\\)', display: false},
            {left: '\\[', right: '\\]', display: true},
        ],
        macros: {...macros},
    })
}

document.addEventListener("DOMContentLoaded", () => {
    document.body.addEventListener("htmx:afterSettle", renderKatex)
    renderKatex()
})
