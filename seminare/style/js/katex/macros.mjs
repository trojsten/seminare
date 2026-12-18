import { argument, macro, optional, splitList } from "./arguments.mjs"
import { siunitx } from "./siunitx.mjs"

// Public maths commands from trojsten/dgs, core/latex/{math,symbols}.tex.
// As in tools/editor/static/mathjax-dgs.js, use web equivalents for print fonts.
const tex = String.raw
const sub = x => x ? `_{${x}}` : ""
const sup = x => x ? `^{${x}}` : ""
const limits = (lo, hi) => lo || hi ? `\\limits${sub(lo)}${sup(hi)}` : ""

export const macros = {
    ...siunitx,
    // Legacy KSP shorthand takes no argument.
    "\\O": "\\mathcal{O}",
    "\\bigO": "\\mathcal{O}",
    "\\BigO": "\\mathcal{O}\\Paren{#1}",
    "\\SmallO": "o\\Paren{#1}",
    "\\BigTheta": "\\Theta\\Paren{#1}",

    "\\Paren": "\\left(#1\\right)",
    "\\Abs": "\\left\\lvert#1\\right\\rvert",
    "\\Dist": "\\Abs{#1}",
    "\\Floor": "\\left\\lfloor#1\\right\\rfloor",
    "\\Ceil": "\\left\\lceil#1\\right\\rceil",
    "\\Dimen": "\\left[#1\\right]",
    "\\Concentration": "\\Dimen{#1}",
    "\\Angle": "\\sphericalangle",
    "\\IntervalCC": "\\left[#1;#2\\right]",
    "\\IntervalCO": "\\left[#1;#2\\right)",
    "\\IntervalOC": "\\left(#1;#2\\right]",
    "\\IntervalOO": "\\left(#1;#2\\right)",
    "\\Coord": macro("om", (sep, x) => tex`\Dimen{${splitList(x, ";").join(sep || ";")}}`),
    "\\Tuple": macro("om", (sep, x) => tex`\Paren{${splitList(x, ";").join(sep || ";")}}`),

    "\\Natural": "\\mathbb{N}",
    "\\NaturalZero": "\\Natural_0",
    "\\Integer": "\\mathbb{Z}",
    "\\Rational": "\\mathbb{Q}",
    "\\Real": "\\mathbb{R}",
    "\\RealPos": "\\Real^{+}",
    "\\RealNeg": "\\Real^{-}",
    "\\RealNonneg": "\\Real_{\\geq 0}",
    "\\RealNonpos": "\\Real_{\\leq 0}",
    "\\Quaternions": "\\mathbb{H}",
    "\\Domain": "\\mathrm{dom}(#1)",
    "\\Set": macro("moo", (x, lo, hi) => tex`\left\{${x}\right\}${sub(lo)}${sup(hi)}`),
    "\\Seq": macro("moo", (x, lo, hi) => tex`\Paren{${x}}${sub(lo)}${sup(hi)}`),

    "\\Implies": "\\quad\\Rightarrow\\quad",
    "\\Iff": "\\quad\\Leftrightarrow\\quad",
    "\\ImpliedBy": "\\quad\\Leftarrow\\quad",
    "\\LAnd": "\\quad\\wedge\\quad",
    "\\LOr": "\\quad\\vee\\quad",
    "\\LXor": "\\ \\veebar\\ ",
    "\\LNand": "\\ \\barwedge\\ ",
    "\\Uni": "\\mathop{\\cup}",
    "\\Intersect": "\\mathop{\\cap}",
    "\\union": "\\Uni",
    "\\intersection": "\\Intersect",
    "\\bigtimes": "\\mathop{\\large\\times}",
    "\\Assign": "\\coloneqq",
    "\\DefEqual": "\\stackrel{\\mathrm{def}}{=}",
    "\\Must": "\\stackrel{!}{#1}",
    "\\MustEq": "\\Must{=}",
    "\\MustEqual": "\\MustEq",
    "\\MustL": "\\Must{<}",
    "\\MustLL": "\\Must{\\ll}",
    "\\MustG": "\\Must{>}",
    "\\MustGG": "\\Must{\\gg}",
    "\\MustLeq": "\\Must{\\leq}",
    "\\MustGeq": "\\Must{\\geq}",
    "\\Operation": "&\\qquad\\bigg/ #1",

    "\\Text": "\\ \\text{#1}\\ ",
    "\\QText": "\\quad\\text{#1}\\quad",
    "\\QQText": "\\qquad\\text{#1}\\qquad",
    "\\kth": "{#1}^{\\text{th}}",
    "\\nicefrac": "{}^{#1}\\!/\\!_{#2}",
    "\\sfrac": "\\nicefrac{#1}{#2}",
    "\\OneHalf": "\\text{½}",
    "\\OneThird": "\\text{⅓}",
    "\\TwoThirds": "\\text{⅔}",
    "\\OneQuarter": "\\text{¼}",
    "\\ThreeQuarters": "\\text{¾}",
    "\\OneEighth": "\\text{⅛}",
    "\\ThreeEighths": "\\text{⅜}",
    "\\FiveEighths": "\\text{⅝}",
    "\\SevenEighths": "\\text{⅞}",

    "\\Sun": "\\odot",
    "\\Earth": "\\oplus",
    "\\Moon": "\\text{☾}",
    "\\Mercury": "\\text{☿}",
    "\\Venus": "\\text{♀}",
    "\\Mars": "\\text{♂}",
    "\\Jupiter": "\\text{♃}",
    "\\Saturn": "\\text{♄}",
    "\\Uranus": "\\text{♅}",
    "\\Neptune": "\\text{♆}",
    "\\Pluto": "\\text{♇}",
    "\\Nuclide": macro("oom", (a, z, element) => tex`{}${sup(a)}${sub(z)}\mathrm{${element}}`),

    "\\Mean": "\\overline{#1}",
    "\\Var": "\\mathrm{Var}\\Paren{#1}",
    "\\MSE": "\\mathrm{MSE}\\Paren{#1}",
    "\\Bias": "\\mathrm{Bias}\\Paren{#1}",
    "\\Binomial": "\\binom{#1}{#2}",
    "\\Expected": "\\ExpectedE",
    "\\ExpectedE": macro("mo", (x, i) => tex`\mathrm{E}\Dimen{${x}}${sub(i)}`),
    "\\ExpectedChevrons": macro("mo", (x, i) => tex`\left\langle ${x}\right\rangle${sub(i)}`),
    "\\Distribution": macro("mom", (f, x, p) => tex`${f}\Paren{${x ? x + "\\mid " : ""}${p}}`),
    "\\Exp": "e^{#1}",
    "\\Log": macro("om", (base, x) => tex`\log${sub(base)}{${x}}`),
    "\\Lim": "\\lim\\limits_{#1\\to #2}",
    "\\maxop": "\\operatorname{max}\\ ",
    "\\minop": "\\operatorname{min}\\ ",
    "\\Eval": macro("mmo", (f, a, b) => tex`\left.${f}\right|_{${a}}${sup(b)}`),
    "\\EvalP": macro("mmo", (f, a, b) => tex`\Paren{${f}}_{${a}}${sup(b)}`),
    "\\EvalB": macro("mmo", (f, a, b) => tex`\Dimen{${f}}_{${a}}${sup(b)}`),

    "\\ArrowVector": "\\overrightarrow{#1}",
    "\\LongVector": "\\overrightarrow{#1}",
    "\\BoldVector": "\\boldsymbol{#1}",
    "\\UnitVector": "\\hat{\\vec{#1}}",
    "\\UnitArrowVector": "\\hat{\\ArrowVector{#1}}",
    "\\UnitBoldVector": "\\hat{\\BoldVector{#1}}",
    "\\Mat": "\\boldsymbol{#1}",
    "\\Inv": "{#1}^{-1}",
    "\\Transpose": "{#1}^{\\!\\top}",
    "\\del": "\\vec{\\nabla}",
    "\\Grad": "\\del\\!",
    "\\Div": "\\del\\cdot",
    "\\Rot": "\\del\\times",
    "\\Laplacian": "\\mathop{}\\!\\bigtriangleup\\!",
    "\\atantwo": "\\operatorname{atan2}",
}

for (const name of ["arccot", "arccsc", "sinc", "hav", "erf"]) {
    macros[`\\${name}`] = tex`\operatorname{${name}}`
}
for (const op of ["Grad", "Div", "Rot"]) {
    macros[`\\${op}T`] = tex`\operatorname{${op.toLowerCase()}}`
    macros[`\\${op}V`] = `\\${op}{\\vec{#1}}`
    macros[`\\${op}TV`] = `\\${op}T{\\vec{#1}}`
}

// Sums, products and other operators share the same optional bounds.
const aggregates = {
    Sum: "\\sum", Product: "\\prod", CartesianProduct: "\\bigtimes",
    Union: "\\bigcup", Intersection: "\\bigcap",
}
for (const [name, op] of Object.entries(aggregates)) {
    macros[`\\${name}`] = tex`\Aggregate{${op}}`
    macros[`\\${name}P`] = tex`\AggregateP{${op}}`
}
macros["\\Aggregate"] = macro("moom", (op, lo, hi, x) => `${op}${limits(lo, hi)}{${x}}`)
macros["\\AggregateP"] = macro("moom", (op, lo, hi, x) => tex`${op}${limits(lo, hi)}\Paren{${x}}`)
macros["\\Max"] = macro("om", (lo, x) => tex`\max${limits(lo)}{${x}}`)
macros["\\Min"] = macro("om", (lo, x) => tex`\min${limits(lo)}{${x}}`)

// KaTeX itself attaches ^ and _ to the differential in either order.
macros["\\cdiff"] = macro("omm", (sep, variables, d) =>
    splitList(variables, sep || ",").map(x => `${d} {${x}}`).join(""))
const differentials = { "": "\\mathrm{d}", P: "\\partial", F: "\\Delta", U: "\\delta" }
for (const [prefix, symbol] of Object.entries(differentials)) {
    const d = tex`\mathop{}\!${symbol}`
    macros[`\\${prefix}Diff`] = d
    for (const [suffix, short] of [["", ""], ["Empty", "E"], ["Paren", "P"]]) {
        const name = `\\${prefix}Derivative${suffix}`
        macros[`\\${prefix}Drv${short}`] = name
        macros[name] = context => {
            const style = optional(context, "<", ">")
            const frac = { d: "\\dfrac", t: "\\tfrac", s: "\\sfrac", n: "\\nicefrac" }[style] || "\\frac"
            const order = sup(optional(context))
            const f = suffix === "Empty" ? "" : argument(context)
            const variables = argument(context)
            const denominator = tex`\cdiff{${variables}}{${d}}`
            const numerator = `${d}${order} ${suffix ? "" : f}`
            const body = suffix === "Paren" ? tex`\Paren{${f}}` : ""
            return `${frac}{${numerator}}{${denominator}${order}}${body}`
        }
    }
}
for (const prefix of ["", "P"]) {
    macros[`\\${prefix}DerivativeEval`] = macro("ommm", (order, f, x, at) => {
        const point = at.includes("=") ? at : `${x}=${at}`
        return `\\Eval{\\${prefix}Derivative[${order}]{${f}}{${x}}}{${point}}`
    })
}
macros["\\DrvEval"] = "\\DerivativeEval"

// The contour integral has only a lower bound. IIntI and IIIntI take
// the differential's exponent between the integrand and the variable.
function integral(op, { count = 1, parens = false, empty = false, indexed = false,
                        power = "", product = "", vector = false } = {}) {
    return context => {
        const lo = optional(context)
        const hi = op === "\\oint" ? "" : optional(context)
        const wrap = x => vector ? tex`\vec{${x}}` : x
        const f = empty ? "" : argument(context)
        const integrand = parens ? tex`\Paren{${f}}` : wrap(f)
        const exponent = sup(indexed ? optional(context) : power)
        let result = `${op}${limits(lo, hi)} ${integrand}${product}`
        for (let i = 0; i < count; i++) {
            result += tex`\Diff${exponent}{${wrap(argument(context))}}`
        }
        return result
    }
}

for (const [name, op] of Object.entries({Int: "\\int", OInt: "\\oint", IInt: "\\iint", OIInt: "\\oiint"})) {
    for (const [suffix, product] of [["D", "\\cdot"], ["C", "\\times"]]) {
        macros[`\\${name}${suffix}`] = integral(op, {product})
        macros[`\\${name}${suffix}V`] = integral(op, {product, vector: true})
    }
}
Object.assign(macros, {
    "\\dgsint": macro("ooomo", (lo, hi, f, x, op) => tex`\int${limits(lo, hi)} ${f}${op}\Diff{${x}}`),
    "\\Int": integral("\\int"),
    "\\IntP": integral("\\int", {parens: true}),
    "\\IntX": integral("\\int", {count: 0}),
    "\\IntE": integral("\\int", {empty: true}),
    "\\OInt": integral("\\oint"),
    "\\IInt": integral("\\iint", {count: 2}),
    "\\IIntP": integral("\\iint", {count: 2, parens: true}),
    "\\IIntI": integral("\\iint", {indexed: true}),
    "\\OIIntI": integral("\\oiint"),
    "\\IIInt": integral("\\iiint", {count: 3}),
    "\\IIIntI": integral("\\iiint", {indexed: true}),
    "\\IIIntV": integral("\\iiint", {power: "3"}),
    "\\IIIntPV": integral("\\iiint", {power: "3", parens: true}),
})
