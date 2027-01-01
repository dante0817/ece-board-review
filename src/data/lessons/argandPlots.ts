import type { ArgandPlotName } from '../../domain/learn/lessonTypes';

type Point = [real: number, imaginary: number];
type Vector = [label: string, real: number, imaginary: number];
interface Scenario {
  label: string;
  vectors: Vector[];
  result: string;
  radius?: number;
  projection?: boolean;
}

function fromPolar(radius: number, degrees: number): Point {
  const radians = degrees * Math.PI / 180;
  return [radius * Math.cos(radians), radius * Math.sin(radians)];
}

function rootsCase(count: number, radius: number, angle: number, label: string): Scenario {
  const degrees = Array.from({ length: count }, (_, k) => (angle + 360 * k) / count);
  return {
    label, radius,
    vectors: degrees.map((degree, k) => ['z' + (k + 1), ...fromPolar(radius, degree)]),
    result: `${count} roots of magnitude ${radius} at ${degrees.map(degree => degree + '°').join(', ')}.`,
  };
}

export const argandPlots: Record<ArgandPlotName, { caption: string; cases: Scenario[] }> = {
  plane: {
    caption: 'Choose a complex number and read the horizontal and vertical coordinates.',
    cases: [
      { label: '−2 − 3i', vectors: [['z', -2, -3]], projection: true, result: 'Re(z) = −2 · Im(z) = −3' },
      { label: '3 + 2i', vectors: [['z', 3, 2]], projection: true, result: 'Re(z) = 3 · Im(z) = 2' },
      { label: '4i', vectors: [['z', 0, 4]], result: 'Re(z) = 0 · Im(z) = 4' },
    ],
  },
  cycle: {
    caption: 'Advance through the cycle. Each step rotates the point by 90°.',
    cases: [
      { label: 'i⁰', vectors: [['1', 1, 0]], radius: 1, result: 'i⁰ = 1' },
      { label: 'i¹', vectors: [['i', 0, 1]], radius: 1, result: 'i¹ = i' },
      { label: 'i²', vectors: [['−1', -1, 0]], radius: 1, result: 'i² = −1' },
      { label: 'i³', vectors: [['−i', 0, -1]], radius: 1, result: 'i³ = −i' },
      { label: 'i⁴', vectors: [['1', 1, 0]], radius: 1, result: 'i⁴ = 1 · Back to the starting point' },
    ],
  },
  arithmetic: {
    caption: 'Keep z = 2 + i and w = 1 + 2i fixed. Compare the resulting vectors.',
    cases: [
      { label: 'Add', vectors: [['z', 2, 1], ['w', 1, 2], ['z + w', 3, 3]], result: 'z + w = 3 + 3i' },
      { label: 'Subtract', vectors: [['z', 2, 1], ['w', 1, 2], ['z − w', 1, -1]], result: 'z − w = 1 − i' },
      { label: 'Multiply', vectors: [['z', 2, 1], ['w', 1, 2], ['zw', 0, 5]], result: 'zw = 5i' },
    ],
  },
  conjugate: {
    caption: 'Change the denominator. Compare each number with its reflection and read the quotient.',
    cases: [
      { label: '1 + i', vectors: [['Denominator', 1, 1], ['Conjugate', 1, -1]], result: '(3 + i)/(1 + i) = 2 − i' },
      { label: '1 − i', vectors: [['Denominator', 1, -1], ['Conjugate', 1, 1]], result: '(3 + i)/(1 − i) = 1 + 2i' },
      { label: '2i', vectors: [['Denominator', 0, 2], ['Conjugate', 0, -2]], result: '(3 + i)/(2i) = 1/2 − (3/2)i' },
    ],
  },
  quadratic: {
    caption: 'Change c in z² − 4z + c = 0 to compare conjugate, repeated, and distinct real roots.',
    cases: [
      { label: 'c = 13', vectors: [['z₁', 2, 3], ['z₂', 2, -3]], result: 'Discriminant −36 · Roots 2 ± 3i' },
      { label: 'c = 4', vectors: [['z₁ = z₂', 2, 0]], result: 'Discriminant 0 · Repeated root 2' },
      { label: 'c = 0', vectors: [['z₁', 4, 0], ['z₂', 0, 0]], result: 'Discriminant 16 · Roots 0 and 4' },
    ],
  },
  polar: {
    caption: 'Compare points with the same magnitude. Angles are measured counterclockwise from the positive real axis.',
    cases: [
      { label: '135°', vectors: [['z', -2, 2]], radius: Math.sqrt(8), projection: true, result: '−2 + 2i = 2√2 ∠135°' },
      { label: '45°', vectors: [['z', 2, 2]], radius: Math.sqrt(8), projection: true, result: '2 + 2i = 2√2 ∠45°' },
      { label: '225°', vectors: [['z', -2, -2]], radius: Math.sqrt(8), projection: true, result: '−2 − 2i = 2√2 ∠225°' },
      { label: 'Origin', vectors: [['0', 0, 0]], result: 'Magnitude 0 · Argument undefined' },
    ],
  },
  'powers-roots': {
    caption: 'Compare the angle change from squaring with the equal spacing of nth roots.',
    cases: [
      { label: 'Square √2 ∠45°', vectors: [['z', 1, 1], ['z²', ...fromPolar(2, 90)]], result: '(√2 ∠45°)² = 2∠90° = 2i' },
      rootsCase(3, 2, 0, 'Cube roots of 8'),
      rootsCase(4, 1, 180, 'Fourth roots of −1'),
    ],
  },
  phasor: {
    caption: 'Hold V = 4∠0° V RMS fixed. Change the impedance and compare the current with the voltage. Read each vector in its own units.',
    cases: [
      { label: 'Z = j2 Ω', vectors: [['Voltage (V RMS)', 4, 0], ['Current (A RMS)', 0, -2]], result: 'I = 2∠−90° A RMS · Current lags voltage by 90°' },
      { label: 'Z = 2 Ω', vectors: [['Voltage (V RMS)', 4, 0], ['Current (A RMS)', 2, 0]], result: 'I = 2∠0° A RMS · Current and voltage are in phase' },
      { label: 'Z = −j2 Ω', vectors: [['Voltage (V RMS)', 4, 0], ['Current (A RMS)', 0, 2]], result: 'I = 2∠90° A RMS · Current leads voltage by 90°' },
    ],
  },
};

export function formatComponent(value: number) {
  return String(Number(value.toFixed(3))).replace('-', '−');
}
