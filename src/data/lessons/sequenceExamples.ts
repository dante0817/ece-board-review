import type { SequenceExampleName } from '../../domain/learn/lessonTypes';

interface SeriesCase {
  label: string;
  first: number;
  step: number;
  kind: 'arithmetic' | 'geometric' | 'harmonic';
  view: 'terms' | 'sum' | 'limit' | 'stages' | 'reciprocals';
}
interface TableCase {
  label: string;
  headers: string[];
  rows: string[][];
  summary: string;
}
type Example = { caption: string; cases: (SeriesCase | TableCase)[] };

export function sequenceNumber(value: number) {
  const rounded = Number(value.toFixed(6));
  const prefix = Math.abs(rounded - value) > 1e-9 ? '≈' : '';
  return prefix + String(rounded).replace('-', '−');
}

function series(kind: SeriesCase['kind'], view: SeriesCase['view'], first: number, steps: number[]): SeriesCase[] {
  const symbol = kind === 'geometric' ? 'r' : 'd';
  return steps.map(step => ({
    label: symbol + ' = ' + sequenceNumber(step), kind, view, first, step,
  }));
}

function meansBetween(kind: 'arithmetic' | 'geometric', start: number, end: number, intervals: number): TableCase {
  const step = kind === 'arithmetic' ? (end - start) / intervals : (end / start) ** (1 / intervals);
  return {
    label: start + ' to ' + end,
    headers: ['Position', 'Value'],
    rows: Array.from({ length: intervals + 1 }, (_, i) => [
      i === 0 ? 'Start' : i === intervals ? 'End' : 'Mean ' + i,
      sequenceNumber(kind === 'arithmetic' ? start + i * step : start * step ** i),
    ]),
    summary: intervals + ' equal intervals · Common ' + (kind === 'arithmetic' ? 'difference ' : 'ratio ') + sequenceNumber(step),
  };
}

function compareMeans(a: number, b: number): TableCase {
  return {
    label: a + ' and ' + b,
    headers: ['Mean', 'Value'],
    rows: [
      ['Arithmetic', sequenceNumber((a + b) / 2)],
      ['Geometric', sequenceNumber(Math.sqrt(a * b))],
      ['Harmonic', sequenceNumber(2 * a * b / (a + b))],
    ],
    summary: a === b ? 'A = G = H for equal inputs.' : 'H < G < A for unequal positive inputs.',
  };
}

function travel(equalDistances: boolean): TableCase {
  const speeds = [6, 12];
  const distances = equalDistances ? [120, 120] : speeds.map(speed => speed * 10);
  const times = distances.map((distance, i) => distance / speeds[i]);
  const average = (distances[0] + distances[1]) / (times[0] + times[1]);
  return {
    label: equalDistances ? 'Equal distances' : 'Equal times',
    headers: ['Leg', 'm/s', 'Distance (m)', 'Time (s)'],
    rows: speeds.map((speed, i) => [String(i + 1), String(speed), String(distances[i]), String(times[i])]),
    summary: 'Average speed = ' + average + ' m/s · ' + (equalDistances ? 'Harmonic mean' : 'Arithmetic mean'),
  };
}

export const sequenceExamples: Record<SequenceExampleName, Example> = {
  'arithmetic-terms': {
    caption: 'Change the common difference from a starting term of 4. Move the index to count the steps.',
    cases: series('arithmetic', 'terms', 4, [3, -2, 0]),
  },
  'arithmetic-means': {
    caption: 'Compare endpoints and the number of inserted means.',
    cases: [meansBetween('arithmetic', 4, 16, 3), meansBetween('arithmetic', 20, 8, 3), meansBetween('arithmetic', 2, 14, 2)],
  },
  'arithmetic-sums': {
    caption: 'Change n and the common difference. Compare the last term and the sum of all displayed terms.',
    cases: series('arithmetic', 'sum', 4, [3, -2, 0]),
  },
  'arithmetic-model': {
    caption: 'Start at 2 V before any change. Stage 0 is the first recorded term.',
    cases: series('arithmetic', 'stages', 2, [1.5, -0.5, 0]),
  },
  'geometric-terms': {
    caption: 'Start at 3. Compare the magnitude and sign as the ratio and term index change.',
    cases: series('geometric', 'terms', 3, [-2, 2, 0.5]),
  },
  'geometric-means': {
    caption: 'Compare equal-ratio intervals between positive endpoints.',
    cases: [meansBetween('geometric', 2, 54, 3), meansBetween('geometric', 81, 3, 3), meansBetween('geometric', 9, 25, 2)],
  },
  'geometric-sums': {
    caption: 'Compare finite partial sums. A partial sum is defined at every finite n, even when the infinite series diverges.',
    cases: series('geometric', 'sum', 3, [2, 1, -1]),
  },
  'geometric-limit': {
    caption: 'Compare partial sums for a₁ = 6. Change the ratio across −1 and 1 and watch whether the sum approaches a limit.',
    cases: series('geometric', 'limit', 6, [-0.5, 0.5, -1, 1, 2]),
  },
  'geometric-model': {
    caption: 'Change the gain per stage for a 16 V input. A stage multiplies the previous output by the same factor.',
    cases: series('geometric', 'stages', 16, [0.5, 2, 1]),
  },
  'harmonic-terms': {
    caption: 'Change the difference between reciprocals. A zero reciprocal denominator makes the corresponding term undefined.',
    cases: series('harmonic', 'reciprocals', 2, [3, 1, -1]),
  },
  'harmonic-means': {
    caption: 'Choose a pair of positive inputs and compare the three means.',
    cases: [compareMeans(6, 18), compareMeans(10, 10), compareMeans(4, 16)],
  },
  'harmonic-model': {
    caption: 'Use speeds of 6 and 12 m/s. Compare equal-distance legs with equal-time legs.',
    cases: [travel(true), travel(false)],
  },
};

export function seriesTable({ first, step, kind, view }: SeriesCase, count: number): TableCase {
  let partialSum = 0;
  const rows = Array.from({ length: count }, (_, i) => {
    const linear = first + step * i;
    const index = String(view === 'stages' ? i : i + 1);
    if (kind === 'harmonic') {
      const term = linear === 0 ? 'Undefined' : Math.abs(linear) === 1 ? sequenceNumber(linear)
        : (linear < 0 ? '−' : '') + '1/' + Math.abs(linear);
      return [index, sequenceNumber(linear), term];
    }
    const term = kind === 'arithmetic' ? linear : first * step ** i;
    partialSum += term;
    const entries = [index, sequenceNumber(term)];
    return view === 'sum' || view === 'limit' ? [...entries, sequenceNumber(partialSum)] : entries;
  });
  const headers = view === 'stages' ? ['Stage', 'Reading (V)'] : kind === 'harmonic' ? ['Index', 'Reciprocal', 'Term']
    : view === 'sum' || view === 'limit' ? ['Index', 'Term', 'Partial sum'] : ['Index', 'Term'];
  const last = rows[count - 1];
  let summary = 'Term ' + count + ' = ' + last.at(-1);
  if (view === 'stages') summary = 'Stage ' + (count - 1) + ' · ' + last[1] + ' V';
  if (view === 'sum') summary = 'Sum of ' + count + ' terms = ' + last[2];
  if (view === 'limit') {
    let limit = 'Diverges';
    if (Math.abs(step) < 1) limit = 'Converges to ' + sequenceNumber(first / (1 - step));
    if (step === -1) limit += ': partial sums alternate.';
    if (step === 1) limit += ': partial sums grow by a fixed amount.';
    if (step > 1) limit += ': terms grow in magnitude.';
    summary = 'Partial sum = ' + last[2] + ' · ' + limit;
  }
  return { label: 'Sequence values', headers, rows, summary };
}
