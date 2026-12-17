// KaTeX returns unexpanded tokens in stack order. Preserve control word
// boundaries when re-lexing the result (e.g. \partial x, not \partialx).
function source(tokens) {
    return tokens.map(({text}) => /^\\[a-zA-Z]+$/.test(text) ? text + " " : text).join("").trim()
}

export function argument(context) {
    return source(context.consumeArg().tokens.reverse())
}

// Split only at the outer level. For example, x_{i,j},y has two variables.
export function splitList(value, separator) {
    const items = []
    let depth = 0
    let start = 0
    for (const match of value.matchAll(/\\[a-zA-Z]+|\\.|./gs)) {
        const token = match[0]
        if (token === "{") depth++
        if (token === "}") depth--
        if (depth === 0 && token === separator) {
            items.push(value.slice(start, match.index).trim())
            start = match.index + token.length
        }
    }
    items.push(value.slice(start).trim())
    return items
}

export function optional(context, open = "[", close = "]") {
    context.consumeSpaces()
    if (context.future().text !== open) return ""
    context.popToken()

    // A bound can itself contain an optional argument, as in \Sum[\Log[2]{n}][n]{i}.
    // KaTeX consumes brace groups atomically and reports missing delimiters.
    const tokens = []
    let depth = 1
    while (depth) {
        const next = context.future()
        if (next.text === "{" || next.text === "}" || next.text === "EOF") {
            const group = context.consumeArg()
            tokens.push(group.start, ...group.tokens.reverse(), group.end)
        } else {
            context.popToken()
            if (next.text === open) depth++
            if (next.text === close) depth--
            if (depth) tokens.push(next)
        }
    }
    return source(tokens)
}

// DGS uses xparse signatures with mandatory (m) and optional (o) arguments.
export function macro(signature, expand) {
    return context => expand(...Array.from(signature, type =>
        type === "m" ? argument(context) : optional(context)))
}
