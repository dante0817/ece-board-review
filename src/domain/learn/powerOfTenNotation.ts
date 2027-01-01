const mantissaPlaces = 4;

export function parseNotationInput(text: string): number | null {
  const input = text.trim().replaceAll('−', '-');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(input)) return null;

  const value = Number(input);
  const coefficient = input.split(/e/i)[0];
  if (!Number.isFinite(value) || (value === 0 && /[1-9]/.test(coefficient))) return null;
  return value;
}

function decimalParts(value: number) {
  const [coefficient, exponent] = Math.abs(value).toExponential().split('e');
  return { digits: coefficient.replace('.', ''), exponent: Number(exponent) };
}

/** Format a finite number with a normalized mantissa rounded to four decimal places. */
export function normalizeNotation(value: number, exponentStep: 1 | 3) {
  if (value === 0) return { mantissa: 0, exponent: 0 };

  const decimal = decimalParts(value);
  const exponent = Math.floor(decimal.exponent / exponentStep) * exponentStep;
  const keptDigits = decimal.exponent - exponent + 1 + mantissaPlaces;
  const mantissaDigits = decimal.digits.slice(0, keptDigits).padEnd(keptDigits, '0');
  const rounded = Number(mantissaDigits) + (decimal.digits.charAt(keptDigits) >= '5' ? 1 : 0);
  const scale = 10 ** mantissaPlaces;

  // A carry can cross the normalization limit at either 10 or 1000.
  if (rounded === scale * 10 ** exponentStep) {
    return { mantissa: Math.sign(value), exponent: exponent + exponentStep };
  }
  return { mantissa: Math.sign(value) * rounded / scale, exponent };
}

/** Move the exact input from its unrounded engineering exponent in steps of three. */
export function shiftEngineeringNotation(value: number, offset: number) {
  const decimal = decimalParts(value);
  const exponent = 3 * (Math.floor(decimal.exponent / 3) + offset);
  if (value === 0) return { mantissa: '0', exponent };

  const point = decimal.exponent - exponent + 1;
  const sign = value < 0 ? '−' : '';
  let coefficient: string;
  if (point <= 0) coefficient = `0.${'0'.repeat(-point)}${decimal.digits}`;
  else if (point >= decimal.digits.length) coefficient = decimal.digits.padEnd(point, '0');
  else coefficient = `${decimal.digits.slice(0, point)}.${decimal.digits.slice(point)}`;
  return { mantissa: sign + coefficient, exponent };
}
