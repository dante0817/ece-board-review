import { decimal, describe, fmt, numeric, readGivens, requireInput, type Given } from './tutorQuantities';
import { studyEntries } from './tutorSources';

// Quick Sheet rows can group several identities. Show just the one used.
export function studyFormula(title: string, part?: number) {
  const entry = studyEntries.find(e => e.title === title);
  const row = entry?.formulas?.[0];
  const formula = part == null ? row : row?.split(/,?\s*\\(?:quad|iff)\s*/)[part];
  requireInput(entry && formula, 'I couldn’t locate the formula in the offline study material.');
  return { entry, formula };
}

export interface Solution {
  reference: string;
  formulaPart?: number;
  answer: string;
  steps: string[];
}

const coefficientHint = 'Enter a linear or quadratic equation in x, such as 2x + 3 = 11 or x² − 5x + 6 = 0. Expand brackets first.';

// Parse complete polynomial sides only. A term is a signed constant or a
// coefficient times x or x². No arbitrary expression evaluator is involved.
function coefficients(side: string) {
  const term = new RegExp(`([+-]?)(?:(${decimal})\\*?)?(x(?:\\^2)?)?`, 'iy');
  const values = [0, 0, 0];
  let pos = 0;
  while (pos < side.length) {
    term.lastIndex = pos;
    const part = term.exec(side);
    requireInput(part && (part[2] || part[3]) && (pos === 0 || part[1]) && !part[0].endsWith('*'), coefficientHint);
    const degree = part[3] ? (part[3].length === 1 ? 1 : 2) : 0;
    values[degree] += (part[1] === '-' ? -1 : 1) * numeric(part[2] ?? '1');
    pos = term.lastIndex;
  }
  return values;
}

function quadratic(a: number, b: number, c: number, discriminantOnly: boolean): Solution {
  requireInput(a !== 0, 'A quadratic needs a nonzero coefficient of x². For a linear equation, enter it directly, such as 3x − 2 = 7.');
  const reference = 'Quadratic formula';
  const difference = b * b - 4 * a * c;
  // The two products may differ only by a rounding error for a repeated root.
  const delta = Math.abs(difference) <= Number.EPSILON * (b*b + Math.abs(4*a*c)) ? 0 : difference;
  const steps = [
    `Read the coefficients in $ax^2+bx+c=0$. Here a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}.`,
    `Find the discriminant. Δ = (${fmt(b)})² − 4(${fmt(a)})(${fmt(c)}) = ${fmt(delta)}.`,
  ];
  if (discriminantOnly) return { reference: 'Discriminant', steps, answer: `Δ = ${fmt(delta)}` };
  steps.push(`Substitute into the root formula. x = (${fmt(-b)} ± √(${fmt(delta)})) / (${fmt(2 * a)}).`);
  if (delta < 0) {
    steps.push('The discriminant is negative. Take the square root of its magnitude and multiply by i.');
    return { reference, steps, answer: `x = ${fmt(-b / (2 * a))} ± ${fmt(Math.sqrt(-delta) / (2 * Math.abs(a)))}i` };
  }
  if (delta === 0) {
    steps.push('The radical vanishes, so the two roots coincide.');
    return { reference, steps, answer: `x = ${fmt(-b / (2 * a))} (repeated root)` };
  }
  // Compute the smaller-magnitude root using the product of the roots to avoid cancellation.
  const q = -0.5 * (b + (b < 0 ? -1 : 1) * Math.sqrt(delta));
  const [x1, x2] = [q / a, c / q].sort((x, y) => x - y);
  steps.push(`√Δ ≈ ${fmt(Math.sqrt(delta))}. Evaluate both signs, then divide by ${fmt(2 * a)}.`);
  return { reference, steps, answer: `x = ${fmt(x1)} or x = ${fmt(x2)}` };
}

export function solveEquation(text: string): Solution | undefined {
  const discriminantOnly = /\bdiscriminant\b/i.test(text) && !/\broots?\b/i.test(text);
  if (/\b(?:quadratic|discriminant)\b/i.test(text) && /\b[abc]\s*=/i.test(text)) {
    const givens = readGivens(text);
    const get = (key: string) => givens.find(g => g.label === key)?.value;
    const a = get('a'), b = get('b'), c = get('c');
    requireInput(givens.length === 3 && givens.every(g => !g.unit) && a != null && b != null && c != null,
      'Give each coefficient once, such as quadratic a=1, b=−5, c=6.');
    return quadratic(a, b, c, discriminantOnly);
  }
  if (!/x(?:\s*\^|\s*[=+\-]|\s*$)|=\s*[-+.\d]*x\b/i.test(text) || !text.includes('=')) return;
  const equation = text.toLowerCase()
    .replace(/^(?:(?:please|solve|find|the|roots?|of|for|x(?=\s*:|\s+in\b)|in|this|linear|quadratic|equation|discriminant|calculate|what|is|using|formula)\b[\s:,]+)+/, '')
    .replace(/\s+(?:for x|step by step|using the quadratic formula)$/,'')
    .replace(/\s*([=+*^-])\s*/g, '$1').replace(/(\d)\s+x/g, '$1x').replace(/×/g, '*');
  const sides = equation.split('=');
  requireInput(sides.length === 2 && sides.every(Boolean) && equation.includes('x'), coefficientHint);
  const right = coefficients(sides[1]);
  const [c, b, a] = coefficients(sides[0]).map((value, i) => value - right[i]);
  if (a !== 0) return quadratic(a, b, c, discriminantOnly);
  const steps = [`Collect x terms on the left and constants on the right. (${fmt(b)})x = ${fmt(-c)}.`];
  if (!b) {
    steps.push(c === 0 ? 'Both sides are identical for every x.' : 'The x terms cancel, leaving a false equality.');
    return { reference: 'Equivalent-operation principle', steps, answer: c === 0 ? 'All real x' : 'No solution' };
  }
  steps.push(`Divide both sides by ${fmt(b)}. x = ${fmt(-c)} / (${fmt(b)}).`);
  return { reference: 'Equivalent-operation principle', steps, answer: `x = ${fmt(-c / b)}` };
}

export function solveStatistics(text: string): Solution | undefined {
  if (/\b(?:mean|median|standard deviation|variance|average)\b/i.test(text)) {
    const hint = 'Give a list of numbers, such as “sample standard deviation of 2, 4, 6”.';
    const normalized = text.replace(/,?\s+and\s+(?=[+-]?[.\d])/gi, ', ');
    const list = normalized.replace(/^.*?\b(?:mean|median|standard deviation|variance|average)\b(?:\s+(?:of|for|is|the|values|data|set|numbers|sample))*[ :=]*/i, '');
    requireInput(!/\b(?:weighted|geometric|harmonic|population|probability|expected|moving|grouped)\b/i.test(text) &&
      !/\d/.test(normalized.slice(0, -list.length)) && /^[\d\s.,;+\-eE]+$/.test(list) && !/\d\s*[-+]\s*\d/.test(list), hint);
    const tokens = list.trim().split(/(?:\s*[,;]\s*|\s+)/);
    const valid = new RegExp(`^[+-]?${decimal}$`);
    requireInput(tokens.length >= 2 && tokens.length <= 50 && tokens.every(t => valid.test(t)), hint);
    const data = tokens.map(numeric).sort((a,b) => a-b);
    const n = data.length;
    if (/median/i.test(text)) {
      const mid = Math.floor(n / 2);
      return { reference: 'Mean and median', steps: [
        `Sort the observations. ${data.map(fmt).join(', ')}.`,
        n % 2 ? `Take observation ${mid + 1}, the middle of ${n} values.` : `Average the two middle values. (${fmt(data[mid-1])} + ${fmt(data[mid])}) / 2.`,
      ], answer: `Median = ${fmt(n % 2 ? data[mid] : (data[mid-1] + data[mid]) / 2)}` };
    }
    const sum = data.reduce((a,b) => a+b, 0);
    const mean = sum / n;
    const steps = [`Add the ${n} values. ${data.map(fmt).join(' + ')} = ${fmt(sum)}.`, `Divide by the count. ${fmt(sum)} / ${n} ≈ ${fmt(mean)}.`];
    if (/variance|standard deviation/i.test(text)) {
      const squares = data.reduce((s, x) => s + (x - mean) ** 2, 0);
      const variance = squares / (n - 1);
      steps.push(`Sum the squared distances from the mean to get ${fmt(squares)}. For a sample, divide by n − 1 = ${n - 1}.`,
        `Sample variance ≈ ${fmt(variance)}. Take its square root for the sample standard deviation.`);
      return { reference: 'Sample variance and standard deviation', steps, answer: /variance/i.test(text)
        ? `Sample variance = ${fmt(variance)}` : `Sample standard deviation = ${fmt(Math.sqrt(variance))}` };
    }
    return { reference: 'Mean and median', steps, answer: `Mean = ${fmt(mean)}` };
  }
  const shorthand = text.match(/^(?:calculate |what is |find |evaluate )?(\d+)\s*(choose|[cp])\s*(\d+)$/i);
  if (shorthand || (/\b(?:combinations?|permutations?)\b/i.test(text) && !/series|parallel|resistor|ohms?|Ω/i.test(text))) {
    const choose = shorthand ? shorthand[2].toLowerCase() !== 'p' : /combination/i.test(text);
    const hint = 'Use 5C2 for combinations or 5P2 for permutations, with 0 ≤ r ≤ n ≤ 170 and no repetition.';
    const inputs = shorthand ? [shorthand[1], shorthand[3]] : text.match(/[+-]?\d+(?:\.\d+)?/g);
    requireInput(inputs?.length === 2 && !/repetition|replacement|circular|repeated|\br\s*=.*\bn\s*=|\d\s*(?:from|of|out of)\s*\d/i.test(text), hint);
    const [n,r] = inputs.map(numeric);
    requireInput(Number.isInteger(n) && Number.isInteger(r) && n >= r && r >= 0 && n <= 170, hint);
    let count = 1n;
    for (let i = 1; i <= r; i++) count = count * BigInt(n - i + 1) / BigInt(choose ? i : 1);
    return { reference: choose ? 'Combinations' : 'Factorials and permutations', steps: [
      `Select ${r} of ${n} distinct items without replacement. Order ${choose ? 'does not matter' : 'matters'}.`,
      `Cancel the common factorials in ${n}! / (${n-r})!${choose ? ', then divide by ' + r + '! to remove duplicate orderings' : ''}.`,
    ], answer: `${n}${choose ? 'C' : 'P'}${r} = ${count}` };
  }
}

export const lengthScale: Record<string, number> = { mm: 0.001, cm: 0.01, m: 1, km: 1000 };

export function solveGeometry(text: string, given: Given[]): Solution {
  const angle = given.find(g => ['°','rad'].includes(g.unit) || g.label === 'angle');
  const sides = given.filter(g => g !== angle);
  const unit = sides.find(g => g.unit)?.unit || '';
  requireInput(sides.length && sides.every(g => (!g.unit || lengthScale[g.unit]) && g.value > 0),
    'Use positive lengths in mm, cm, m or km, or leave all lengths unitless.');
  const values = sides.map(g => g.unit ? g.value * lengthScale[g.unit] / lengthScale[unit] : g.value);
  const steps = [`Read the measurements. ${describe(given)}.`];
  if (unit && sides.some(g => g.unit !== unit)) {
    requireInput(sides.every(g => g.unit) || (sides.length === 2 && !sides[0].unit && /\d\s+and\s+\d/i.test(text)),
      'Include a length unit on each dimension when using units.');
    steps.push(`Use ${unit} for each length. In order, the values are ${values.map(fmt).join(', ')}.`);
  }
  function result(reference: string, symbol: string, expression: string, value: number, power = 1): Solution {
    const suffix = unit ? ' ' + unit + ['', '', '²', '³'][power] : ['', ' units', ' square units', ' cubic units'][power];
    const formulaPart = reference.startsWith('Area and ') ? (symbol === 'A' ? 0 : 1) : undefined;
    return { reference, formulaPart, steps: [...steps, `Substitute the dimensions. ${symbol} = ${expression}.`], answer: `${symbol} ≈ ${fmt(value)}${suffix}` };
  }
  const [x,y,z] = values;
  const a = fmt(x), b = y == null ? '' : fmt(y);
  if (/law of cosines?|cosine rule/i.test(text)) {
    requireInput(angle && values.length === 2 && ['°','rad'].includes(angle.unit), 'Use two sides and their included angle, such as a=5, b=7, C=60°.');
    const radians = angle.unit === '°' ? angle.value * Math.PI / 180 : angle.value;
    requireInput(radians > 0 && radians < Math.PI, 'The included angle must be between 0° and 180°.');
    steps.push(`The cosine of the included angle is approximately ${fmt(Math.cos(radians))}. Take the positive square root for the opposite side.`);
    return result('Law of Cosines', 'c', `√(${a}² + ${b}² − 2 × ${a} × ${b} × cos(${angle.original}))`,
      Math.hypot(x - y, 2 * Math.sqrt(x * y) * Math.sin(radians / 2)));
  }
  requireInput(!angle, 'For a triangle with two sides and an included angle, ask for the law of cosines.');
  if (/\b(?:hypotenuse|pythagor\w*|right triangle)\b/i.test(text) && !/area/i.test(text)) {
    requireInput(values.length === 2, 'Give both legs, such as “Find the hypotenuse for legs 3 cm and 4 cm”.');
    const hyp = sides.findIndex(g => g.label === 'c' || g.label === 'hypotenuse');
    if (hyp >= 0 || /(?:find|missing|other)\s+(?:the\s+)?leg/i.test(text)) {
      const c = values[hyp], leg = values[1-hyp];
      requireInput(c > leg, 'Label the longer side c, such as “Pythagorean theorem c=5, a=3”.');
      return result('Pythagorean theorem and converse', 'Leg', `√(${fmt(c)}² − ${fmt(leg)}²)`, Math.sqrt((c-leg)*(c+leg)));
    }
    return result('Pythagorean theorem and converse', 'c', `√(${a}² + ${b}²)`, Math.hypot(x,y));
  }
  if (/\b(?:triangle|heron)\b/i.test(text)) {
    requireInput(!/perimeter|angle of/i.test(text), 'For triangle area give three sides, or a base and height.');
    if (values.length === 3) {
      const s = (x+y+z)/2;
      requireInput(s > Math.max(...values), 'The sum of any two sides must exceed the third side.');
      steps.push(`Find the semiperimeter. s = (${a} + ${b} + ${fmt(z)}) / 2 = ${fmt(s)}.`);
      return result('Heron formula and area from three sides', 'A', `√(${[s,s-x,s-y,s-z].map(fmt).join(' × ')})`, Math.sqrt(s*(s-x)*(s-y)*(s-z)), 2);
    }
    requireInput(/area/i.test(text) && values.length === 2 && /height|altitude|right triangle|\bh\s*=/i.test(text), 'Give the base and perpendicular height, or all three side lengths for the area.');
    return result('Perimeter and area of triangles', 'A', `${a} × ${b} / 2`, x*y/2, 2);
  }
  if (/\b(?:square|rectangle)\b/i.test(text) && !/circle|sphere|cylinder|cone/i.test(text)) {
    const square = /\bsquare\b/i.test(text);
    requireInput(values.length === (square ? 1 : 2) && /area|perimeter/i.test(text), 'Specify area or perimeter and give the side lengths.');
    const reference = 'Area and perimeter of a ' + (square ? 'square' : 'rectangle');
    const width = square ? x : y;
    return /perimeter/i.test(text)
      ? result(reference, 'P', `2 × (${a} + ${fmt(width)})`, 2*(x+width))
      : result(reference, 'A', `${a} × ${fmt(width)}`, x*width, 2);
  }
  const needsHeight = /\b(?:cylinder|cone)\b/i.test(text);
  const ri = sides.findIndex(g => ['radius','diameter','d','r'].includes(g.label));
  requireInput(ri >= 0 && values.length === (needsHeight ? 2 : 1) &&
    (!needsHeight || ['h','height'].includes(sides[1-ri].label)), 'Label the radius or diameter and, for a cylinder or cone, the perpendicular height.');
  const diameter = ['diameter','d'].includes(sides[ri].label);
  const radius = values[ri] / (diameter ? 2 : 1), r = fmt(radius);
  if (diameter) steps.push(`Halve the diameter to get the radius. r = ${fmt(values[ri])} / 2 = ${r}.`);
  if (needsHeight && /volume/i.test(text)) {
    const h = values[1-ri], cone = /cone/i.test(text);
    return result(cone ? 'Circular cone volume' : 'Circular cylinder volume', 'V',
      `π × ${r}² × ${fmt(h)}${cone ? ' / 3' : ''}`, Math.PI * radius**2 * h / (cone ? 3 : 1), 3);
  }
  if (/\bsphere\b/i.test(text) && /volume|area/i.test(text)) {
    return /volume/i.test(text)
      ? result('Sphere volume', 'V', `4 × π × ${r}³ / 3`, 4*Math.PI*radius**3/3, 3)
      : result('Sphere surface area', 'S', `4 × π × ${r}²`, 4*Math.PI*radius**2, 2);
  }
  requireInput(/\bcircle\b/i.test(text) && /area|circumference|perimeter/i.test(text), 'Specify circle area or circumference, sphere area or volume, or cylinder or cone volume.');
  return /circumference|perimeter/i.test(text)
    ? result('Area and circumference of a circle', 'C', `2 × π × ${r}`, 2*Math.PI*radius)
    : result('Area and circumference of a circle', 'A', `π × ${r}²`, Math.PI*radius**2, 2);
}

export function solveCoordinates(text: string): Solution | undefined {
  if (!/\b(?:distance|midpoint|slope)\b/i.test(text) || !text.includes('(')) return;
  const pair = new RegExp(String.raw`\(\s*([+-]?${decimal})\s*,\s*([+-]?${decimal})\s*\)`, 'g');
  const points = [...text.matchAll(pair)];
  requireInput(points.length === 2 && !/\d/.test(text.replace(pair, '')),
    'Enter two coordinate pairs, such as “distance between (1, 2) and (4, 6)”.');
  const [[x1, y1], [x2, y2]] = points.map(p => [numeric(p[1]), numeric(p[2])]);
  const dx = x2-x1, dy = y2-y1;
  const reference = 'Distance and midpoint';
  if (/midpoint/i.test(text)) {
    return {reference, formulaPart: 1, answer: `M = (${fmt((x1+x2)/2)}, ${fmt((y1+y2)/2)})`, steps: [
      `Pair corresponding coordinates. The x values are ${fmt(x1)}, ${fmt(x2)} and the y values are ${fmt(y1)}, ${fmt(y2)}.`,
      `Average each pair. M = ((${fmt(x1)} + ${fmt(x2)}) / 2, (${fmt(y1)} + ${fmt(y2)}) / 2).`,
    ]};
  }
  const steps = [`Subtract corresponding coordinates. Δx = ${fmt(x2)} − (${fmt(x1)}) = ${fmt(dx)}, Δy = ${fmt(y2)} − (${fmt(y1)}) = ${fmt(dy)}.`];
  if (/slope/i.test(text)) {
    requireInput(dx || dy, 'Two identical points do not determine a unique line.');
    steps.push(dx ? `Divide rise by run. m = ${fmt(dy)} / (${fmt(dx)}).` : 'The run is zero, so the line is vertical. Division by zero is undefined.');
    return {reference: 'Slope of a line', steps, answer: dx ? `m = ${fmt(dy/dx)}` : 'Undefined slope (vertical line)'};
  }
  steps.push(`Use the positive square root. d = √((${fmt(dx)})² + (${fmt(dy)})²).`);
  return {reference, formulaPart: 0, steps, answer: `d ≈ ${fmt(Math.hypot(dx,dy))} units`};
}
