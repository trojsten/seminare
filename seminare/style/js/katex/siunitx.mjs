function formatNum(n) {
  const sciMatch = String(n).trim().match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))[eE]([+-]?\d+)$/);
  if (sciMatch) {
    let mantissa = sciMatch[1];
    let exponent = sciMatch[2];

    if (mantissa.endsWith(".")) {
      mantissa = mantissa.slice(0, -1);
    }
    if (mantissa.startsWith("+")) {
      mantissa = mantissa.slice(1);
    }
    if (mantissa === "1") {
      return `10^{${formatNum(exponent)}}`;
    }
    if (mantissa === "-1") {
      return `-10^{${formatNum(exponent)}}`;
    }

    return `${formatNum(mantissa)} \\cdot 10^{${formatNum(exponent)}}`;
  }

  const num = Number(n);
  if (!Number.isNaN(num)) {
    return num.toLocaleString("sk-SK");
  }
  return n;
}
function getArgString(context, arg) {
  if (!arg) return "";
  return context.expandTokens(arg)
    .map(t => t.text)
    .join("");
}

export const siunitx = {
    // FKS
    "\\num": (context) => {
      const arg = context.consumeArgs(1)[0];
      const raw = getArgString(context, arg);
      const formatted = formatNum(raw);
      return `\\mathrm{${formatted}}`;
    },
    "\\SI": (context) => {
      const args = context.consumeArgs(2);
      const numArg = getArgString(context, args[0]);
      const unitArg = getArgString(context, args[1]);
      const formatted = formatNum(numArg);
      return `\\mathrm{${formatted}}\\;\\mathrm{${unitArg}}`;
    },
    "\\qty": (context) => {
      const args = context.consumeArgs(2);
      const numArg = getArgString(context, args[0]);
      const unitArg = getArgString(context, args[1]);
      const formatted = formatNum(numArg);
      return `\\mathrm{${formatted}}\\;\\mathrm{${unitArg}}`;
    },
    "\\si": (context) => {
      const arg = context.consumeArgs(1)[0];
      const unitArg = getArgString(context, arg);
      return `\\mathrm{${unitArg}}`;
    },
    "\\unit": (context) => {
      const arg = context.consumeArgs(1)[0];
      const unitArg = getArgString(context, arg);
      return `\\mathrm{${unitArg}}`;
    },
    "\\squared": "{^{2}}",
    "\\cubed": "{^{3}}",
    "\\per": "/",
    "\\tera": "T",
    "\\giga": "G",
    "\\mega": "M",
    "\\kilo": "k",
    "\\milli": "m",
    "\\micro": "μ",
    "\\nano": "n",
    "\\centi": "c",
    "\\kilogram": "\\text{kg}\\,",
    "\\gram": "\\text{g}\\,",
    "\\meter": "\\text{m}\\,",
    "\\metre": "\\text{m}\\,",
    "\\second": "\\text{s}\\,",
    "\\hour": "\\text{h}\\,",
    "\\ampere": "\\text{A}\\,",
    "\\celsius": "^\\circ\\text{C}\\,",
    "\\kelvin": "\\text{K}\\,",
    "\\mol": "\\text{mol}\\,",
    "\\candela": "\\text{cd}\\,",
    "\\newton": "\\text{N}\\,",
    "\\hertz": "\\text{Hz}\\,",
    "\\pascal": "\\text{Pa}\\,",
    "\\volt": "\\text{V}\\,",
    "\\watt": "\\text{W}\\,",
    "\\joule": "\\text{J}\\,",
    "\\henry": "\\text{H}\\,",
    "\\farad": "\\text{F}\\,",
    "\\coulomb": "\\text{C}\\,",
    "\\ohm": "\\Omega\\,",
    "\\weber": "\\text{Wb}\\,",
    "\\tesla": "\\text{T}\\,",
    "\\degree": "\\text{deg}\\,",
    "\\radian": "\\text{rad}\\,",
    "\\steradian": "\\text{sr}\\,",
    "\\lumen": "\\text{lm}\\,",
    "\\lux": "\\text{lx}\\,",
}
