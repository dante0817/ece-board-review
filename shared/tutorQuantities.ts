// Only match known measurements. Input is never executed or interpreted as code.
export class InputProblem extends Error {}

export function requireInput(ok: unknown, message: string): asserts ok {
  if (!ok) throw new InputProblem(message);
}

export function fmt(value: number) {
  requireInput(Number.isFinite(value), 'The result is outside the supported numeric range.');
  return String(Number(value.toPrecision(10)));
}

export const decimal = String.raw`(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?`;

export function numeric(value: string) {
  const n = Number(value);
  requireInput(Number.isFinite(n) && Math.abs(n) <= 1e30 && (Math.abs(n) >= 1e-30 || !/[1-9]/.test(value.split(/e/i)[0])),
    'Use finite numbers between 10⁻³⁰ and 10³⁰ in magnitude, or zero.');
  return n;
}

// Dimensions are also the units used for substitution.
const unitNames: Record<string, string> = {
  v: 'V', volt: 'V', volts: 'V', a: 'A', amp: 'A', amps: 'A', ampere: 'A', amperes: 'A',
  ohm: 'Ω', ohms: 'Ω', 'Ω': 'Ω', w: 'W', watt: 'W', watts: 'W',
  h: 'H', henry: 'H', henries: 'H', f: 'F', farad: 'F', farads: 'F',
  hz: 'Hz', hertz: 'Hz', db: 'dB', n: 'N', newtons: 'N', newton: 'N',
  kg: 'kg', g: 'g', grams: 'g', m: 'm', meter: 'm', meters: 'm', metres: 'm',
  cm: 'cm', mm: 'mm', km: 'km', 'm/s': 'm/s', 'm/s²': 'm/s²',
  '°': '°', deg: '°', degrees: '°', degree: '°', rad: 'rad', radians: 'rad',
  l: 'L', liter: 'L', liters: 'L', litre: 'L', litres: 'L', ml: 'mL',
  '%': '%', percent: '%', bit: 'bits', bits: 'bits',
};
const seconds: Record<string, number> = {
  us: 1e-6, microsecond: 1e-6, ms: 1e-3, millisecond: 1e-3, s: 1, sec: 1, second: 1,
  min: 60, minute: 60, hr: 3600, hour: 3600,
};
const prefixes: Record<string, number> = {
  p: 1e-12, n: 1e-9, u: 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9,
  pico: 1e-12, nano: 1e-9, micro: 1e-6, milli: 1e-3, kilo: 1e3, mega: 1e6, giga: 1e9,
};

export interface Given {
  label: string; // e.g. "r1", "radius", "voltage"
  value: number;
  unit: string;
  original: string;
}

function measurement(raw: string, symbol: string, label: string): Given {
  const amount = numeric(raw);
  const original = fmt(amount) + (symbol ? ' ' + symbol.replace(/^u/, 'µ') : '');
  const key = symbol === 'Ω' ? symbol : symbol.toLowerCase();
  let unit = unitNames[key];
  let scale = 1;
  const duration = seconds[key] ?? seconds[key.replace(/s$/, '')];
  if (duration) { unit = 's'; scale = duration; }
  if (unit === 'mL') { unit = 'L'; scale = 0.001; }
  if (unit === 'g') { unit = 'kg'; scale = 0.001; }
  if (!unit && symbol) {
    const match = symbol.match(/^(pico|nano|micro|milli|kilo|mega|giga|[pnumkMG])\s*(Ω|ohms?|volts?|v|amperes?|amps?|a|watts?|w|henries|henry|h|farads?|f|hertz|hz)$/i);
    requireInput(match, 'Check the units. Use symbols such as V, mA, kΩ, µF, mH, Hz, kg or cm.');
    scale = prefixes[match[1].length === 1 ? match[1] : match[1].toLowerCase()];
    unit = unitNames[match[2] === 'Ω' ? 'Ω' : match[2].toLowerCase()];
    requireInput(scale && unit, 'Check the unit prefix. For example, m means milli and M means mega.');
  }
  return { label, value: amount * scale, unit: unit || '', original };
}

const labelAtEnd = /(?<![a-z0-9])(voltage|current|resistance|power|capacitance|inductance|bandwidth|snr|signal.to.noise ratio|mass|acceleration|speed|velocity|force|radius|diameter|hypotenuse|base|height|width|length|side|angle|v_?in|r_?(?:[123f]|in)|i_?b|beta|β|base current|[virplcfbmadhw])\s*(?:of|is|=|:|equals)?\s*$/i;
const unitAtStart = /^\s*-?\s*((?:[pnumkMG]|pico|nano|micro|milli|kilo|mega|giga)?\s*(?:Ω|ohms?|volts?|v|amperes?|amps?|a|watts?|w|henries|henry|h|farads?|f|hertz|hz)|m\/s²?|kg|grams|g|[cmk]?m|meters?|metres|dB|newtons?|N|°|deg|degrees?|rad|radians|[mu]?s|secs?|(?:milli|micro)?seconds?|mins?|minutes?|hrs?|hours?|m?l|lit(?:er|re)s?|%|percent|bits?)(?![a-z0-9²³]|\s*=)/i;

export function readGivens(text: string): Given[] {
  const cleaned = text.replace(/[μµ]/g, 'u').replace(/[ωΩ]/g, 'Ω')
    .replace(/m\s*\/\s*s(?:\^?2|²)/gi, 'm/s²')
    .replace(/(\d),(?=\d{3}(?:,\d{3})*(?:\.\d+)?\s*(?:[a-zΩ°]|$))/gi, '$1')
    .replace(/(\d)\s*[kK](?=\s+resistors?\b)/gi, '$1 kΩ')
    .replace(/(\br[123]?\s*=\s*[\d.]+)\s*k\b(?!\s*(?:Ω|ohm))/gi, '$1 kΩ')
    .replace(/\b([rv])([₁₂])/gi, (_, letter, i) => letter + (i === '₁' ? '1' : '2'));
  const pattern = new RegExp(`(?<![a-zA-Z0-9_.])([+-]?${decimal})`, 'g');
  const result: Given[] = [];
  let last = 0;
  for (const match of cleaned.matchAll(pattern)) {
    const before = cleaned.slice(last, match.index);
    const after = cleaned.slice(match.index! + match[0].length);
    const labelMatch = before.match(labelAtEnd);
    let label = labelMatch?.[1].toLowerCase().replace('_', '') ?? '';
    // "a 12 V source" and "a 6 Ω resistor" use an article, not a variable.
    if (label === 'a' && !/[=:]/.test(labelMatch![0]) && !/\ba\s+is\b/i.test(before)) label = '';
    // A requested quantity can directly precede the givens ("find current 12 V and 6 Ω").
    if (labelMatch && /\b(?:find|calculate|determine|solve for|what is)\s+(?:the\s+)?$/i.test(before.slice(0, labelMatch.index))
        && !/[=:]/.test(labelMatch[0])) label = '';
    const unit = after.match(unitAtStart);
    const symbol = unit?.[1].trim() ?? '';
    const rest = after.slice(unit?.[0].length ?? 0);
    requireInput(!/[*/^=+-]\s*$/.test(before.replace(labelMatch?.[0] ?? '', '')) &&
      !/^[a-zΩ%²³]|^\.\d|^\s*[/^*×]|^\s*[+-]\s*\d/i.test(rest) &&
      (symbol || !/^\s+[a-z]+\b(?!\s*=)/i.test(rest)
        || /^\s+(?:and|or|at|in|to|by|for|is|if|on|as|with|given|find|what|calculate|solve|determine|units?|linear|height|base|width|radius|diameter|length|leg|resistor|resistors|ohms?|volts?|amps?)\b/i.test(rest)),
      'Use one decimal value per quantity and include its unit. Expressions and unsupported units cannot be converted.');
    result.push(measurement(match[0], symbol, label));
    last = match.index! + match[0].length + (unit?.[0].length ?? 0);
  }
  return result;
}

export function describe(givens: Given[]) {
  return givens.map(g => {
    const base = fmt(g.value) + (g.unit ? ' ' + g.unit : '');
    const value = g.original === base ? base : g.original + ' = ' + base;
    return g.label && !g.unit ? g.label.toUpperCase() + ' = ' + value : value;
  }).join(', ');
}

const labelUnits: Record<string, string> = {
  v: 'V', voltage: 'V', vin: 'V', i: 'A', current: 'A', r: 'Ω', resistance: 'Ω', r1: 'Ω', r2: 'Ω',
  power: 'W', p: 'W', capacitance: 'F', c: 'F', inductance: 'H', l: 'H', bandwidth: 'Hz', b: 'Hz',
  mass: 'kg', m: 'kg', speed: 'm/s', velocity: 'm/s', acceleration: 'm/s²', a: 'm/s²', force: 'N', f: 'N',
};

export function byUnit(givens: Given[], allowed: string[], hint: string) {
  const values = new Map<string, number>();
  for (const g of givens) {
    const expected = labelUnits[g.label];
    const key = g.unit || expected;
    requireInput(key && allowed.includes(key) && (!expected || !g.unit || expected === g.unit) && !values.has(key), hint);
    values.set(key, g.value);
  }
  return values;
}
