import { siunitx } from "./siunitx.mjs"

export const macros = {
    ...siunitx,
    // Legacy KSP shorthand takes no argument.
    "\\O": "\\mathcal{O}",
    "\\bigO": "\\mathcal{O}",

    "\\Sun": "\\odot",
    "\\Earth": "\\oplus",
}
