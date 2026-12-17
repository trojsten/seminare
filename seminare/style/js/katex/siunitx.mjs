import { macro, splitList } from "./arguments.mjs"

// trojsten/dgs: core/i18n/default.yaml and core/latex/siunitx.tex
const prefixes = {
    yocto: "y", zepto: "z", atto: "a", femto: "f", pico: "p", nano: "n",
    micro: "\\mu", milli: "m", centi: "c", deci: "d", deca: "da", hecto: "h",
    kilo: "k", mega: "M", giga: "G", tera: "T", peta: "P", exa: "E", zetta: "Z", yotta: "Y",
    kibi: "Ki", mebi: "Mi", gibi: "Gi", tebi: "Ti", pebi: "Pi", exbi: "Ei", zebi: "Zi", yobi: "Yi",
}
const units = {
    metre: "m", meter: "m", gram: "g", kilogram: "kg", second: "s", ampere: "A",
    kelvin: "K", mole: "mol", mol: "mol", candela: "cd", becquerel: "Bq", coulomb: "C",
    farad: "F", gray: "Gy", hertz: "Hz", henry: "H", joule: "J", katal: "kat",
    lumen: "lm", lux: "lx", newton: "N", ohm: "\\Omega", pascal: "Pa", radian: "rad",
    siemens: "S", sievert: "Sv", steradian: "sr", tesla: "T", volt: "V", watt: "W", weber: "Wb",
    minute: "min", hour: "h", day: "d", year: "yr", hectare: "ha", litre: "l", liter: "l",
    tonne: "t", astronomicalunit: "au", au: "au", atomicmassunit: "amu", atomicmass: "u",
    dalton: "Da", electronvolt: "eV", barn: "b", bel: "B", decibel: "dB", knot: "kt",
    mmHg: "mmHg", nauticalmile: "nmi", neper: "Np", horsepower: "hp",
    ppm: "ppm", ppb: "ppb", galileo: "Gal", inch: "in", foot: "ft", mile: "mi",
    parsec: "pc", lightyear: "ly", watthour: "Wh", jansky: "Jy", mag: "mag",
    rpm: "rpm", textarcsecond: "as", dioptre: "D", byte: "B", pound: "lb",
    calorie: "cal", dyne: "dyn", erg: "erg", pixel: "px", atmosphere: "atm",
    torr: "Torr", molar: "M", celsius: "\\degree C", dcelsius: "\\degree C",
    degreeCelsius: "\\degree C", fahrenheit: "\\degree F",
}

// Keep the digits as written, including trailing zeros and small fractions.
function number(raw) {
    const value = raw.trim()
    const match = value.match(/^([+-]?)(\d*)(?:[.,](\d+))?(?:[eE]([+-]?\d+))?$/)
    if (!match) return value
    const [, sign, whole, fraction, exponent] = match
    const digits = whole.length < 5 ? whole : whole.replace(/\B(?=(\d{3})+$)/g, "\\,")
    const mantissa = fraction ? `${digits || "0"}{,}${fraction}` : digits
    if (!exponent) return sign + mantissa
    const power = `10^{${exponent.replace(/^\+/, "")}}`
    if (!mantissa || mantissa === "1") return (sign === "-" ? "-" : "") + power
    return `${sign}${mantissa}\\cdot ${power}`
}

// Prefix powers apply to the entire prefixed unit, e.g. \square\kilo\metre.
const poweredUnit = new RegExp(
    String.raw`\\(square|cubic|raiseto\s*\{([^{}]+)\})\s*((?:\\(?:${Object.keys(prefixes).join("|")})\s*)?\\[a-zA-Z]+)`, "g"
)

function unit(raw) {
    // \bar and \square have other meanings outside a unit argument.
    const symbols = raw.replace(poweredUnit, (_, power, order, symbol) =>
        `${symbol}^{${order || (power === "square" ? 2 : 3)}}`
    ).replace(/\\bar\b/g, "\\mathrm{bar}")
    return `\\mathrm{${symbols}}`
}

function quantity(value, symbol) {
    return number(value) + (symbol ? `\\ ${unit(symbol)}` : "")
}

function list(values, symbol) {
    const items = splitList(values, ";").map(value => quantity(value, symbol))
    const last = items.pop()
    return items.length ? items.join("\\text{, }") + "\\text{ a }" + last : last
}

function product(values, symbol) {
    return splitList(values, "x").map(value => quantity(value, symbol)).join("\\times ")
}

function range(from, to, symbol) {
    return quantity(from, symbol) + "\\text{ – }" + quantity(to, symbol)
}

function angle(value) {
    const marks = ["^\\circ", "^\\prime", "^{\\prime\\prime}"]
    const parts = splitList(value, ";")
    if (parts.length > marks.length) return value
    return parts.map((part, i) => part ? number(part) + marks[i] : "")
        .filter(Boolean).join("\\,")
}

// As in DGS's web filter, accept option lists and use the Slovak defaults.
const command = (signature, render) => macro("o" + signature, (_, ...args) => render(...args))

export const siunitx = {
    "\\num": command("m", number),
    "\\unit": command("m", unit),
    "\\qty": command("mm", quantity),
    "\\ang": command("m", angle),
    "\\numlist": command("m", list),
    "\\qtylist": command("mm", list),
    "\\numproduct": command("m", product),
    "\\qtyproduct": command("mm", product),
    "\\numrange": command("mm", range),
    "\\qtyrange": command("mmm", range),
    "\\si": "\\unit",
    "\\SI": "\\qty",
    "\\SIlist": "\\qtylist",
    "\\SIrange": "\\qtyrange",
    "\\per": "/",
    "\\squared": "^{2}",
    "\\cubed": "^{3}",
    "\\tothe": "^{#1}",
    "\\raiseto": "^{#1}",
    "\\percent": "\\%",
    "\\permille": "\\text{‰}",
    "\\gforce": "\\mathit{g}",
    "\\arcminute": "{}^\\prime",
    "\\arcsecond": "{}^{\\prime\\prime}",
    "\\footp": "\\arcminute",
    "\\inchp": "\\arcsecond",
    "\\upmag": "{}^{\\mathrm{m}}",
    "\\solarmass": "\\mathrm{M}_{\\Sun}",
    "\\solarluminosity": "\\mathrm{L}_{\\Sun}",
    "\\earthmass": "\\mathrm{M}_{\\Earth}",
    "\\tontnt": "\\text{t TNT}",
    "\\eur": "\\text{€}",
}

for (const [name, symbol] of Object.entries({...prefixes, ...units})) {
    siunitx[`\\${name}`] = `\\mathrm{${symbol}}`
}
