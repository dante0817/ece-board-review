import { rationalText, reduceRational } from './polynomialExamples';

function radicalDisplacement(radicand: number, denominator: number, imaginary: boolean) {
  let squareFactor = Math.floor(Math.sqrt(radicand));
  while (radicand % (squareFactor * squareFactor) !== 0) squareFactor--;
  const inside = radicand / (squareFactor * squareFactor);
  const [numerator, bottom] = reduceRational(squareFactor, denominator);
  const symbol = (inside === 1 ? '' : '√' + inside) + (imaginary ? 'i' : '');
  return (numerator === 1 && symbol ? '' : String(numerator)) + symbol + (bottom === 1 ? '' : '/' + bottom);
}

export function exactQuadraticRoots(a: number, b: number, discriminant: number) {
  if (discriminant === 0) return rationalText(reduceRational(-b, 2 * a));
  const squareRoot = Math.sqrt(discriminant);
  if (Number.isInteger(squareRoot)) {
    const sign = Math.sign(a);
    return [-1, 1].map(direction => rationalText(reduceRational(-b + direction * sign * squareRoot, 2 * a))).join(' and ');
  }
  const center = rationalText(reduceRational(-b, 2 * a));
  const displacement = radicalDisplacement(Math.abs(discriminant), Math.abs(2 * a), discriminant < 0);
  return (center === '0' ? '±' : center + ' ± ') + displacement;
}
