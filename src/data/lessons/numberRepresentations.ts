export function decimalExpansion(numerator: number, denominator: number) {
  const magnitude = Math.abs(numerator);
  const sign = numerator < 0 ? '−' : '';
  const whole = Math.floor(magnitude / denominator);
  const digits: number[] = [];
  const seen = new Map<number, number>();
  let remainder = magnitude % denominator;
  while (remainder !== 0 && !seen.has(remainder)) {
    seen.set(remainder, digits.length);
    const shifted = remainder * 10;
    digits.push(Math.floor(shifted / denominator));
    remainder = shifted % denominator;
  }
  const start = seen.get(remainder);
  const decimals = start === undefined ? digits.join('') : digits.slice(0, start).join('') + '(' + digits.slice(start).join('') + ')';
  return { text: sign + whole + (digits.length ? '.' + decimals : ''), repeats: start !== undefined };
}

