import type { MatrixExampleName } from '../../domain/learn/lessonTypes';

type Matrix = number[][];
export interface MatrixDisplay {
  label: string;
  entries: (number | string)[][];
  row?: number;
  column?: number;
  augmented?: boolean;
}

interface Scenario {
  label: string;
  matrices: MatrixDisplay[];
  result: string;
}

function multiply(left: Matrix, right: Matrix): Matrix {
  return left.map(row => right[0].map((_, column) =>
    row.reduce((sum, entry, position) => sum + entry * right[position][column], 0)));
}

function determinant2([[a, b], [c, d]]: Matrix) {
  return a * d - b * c;
}

const order = [[2, -1, 4], [0, 3, 5]];
const operationsA = [[2, -1], [3, 0]];
const operationsB = [[1, 4], [-2, 5]];
const productA = [[1, 2], [0, 1]];
const productB = [[2, 0], [3, 1]];
const resistance = [[3, -1], [-1, 2]];

function display(label: string, entries: MatrixDisplay['entries']): MatrixDisplay {
  return { label, entries };
}

const operationCases: Scenario[] = [1, -1].map(sign => {
  const add = sign === 1;
  const expression = add ? 'A + B' : 'A − B';
  const result = operationsA.map((row, r) => row.map((entry, c) => entry + sign * operationsB[r][c]));
  return {
    label: expression,
    matrices: [display('A', operationsA), display('B', operationsB), display(expression, result)],
    result: add ? 'Add matching entries. Top right: −1 + 4 = 3.' : 'Subtract matching entries. Bottom left: 3 − (−2) = 5.',
  };
});
operationCases.push({
  label: '−2A', matrices: [display('A', operationsA), display('−2A', operationsA.map(row => row.map(entry => -2 * entry)))],
  result: 'Multiply every entry by −2. For example, −2(−1) = 2.',
});

function productCase(row: number, column: number, reverse = false): Scenario {
  const [left, right] = reverse ? [productB, productA] : [productA, productB];
  const [leftLabel, rightLabel] = reverse ? ['B', 'A'] : ['A', 'B'];
  const expression = leftLabel + rightLabel;
  const product = multiply(left, right);
  const terms = left[row].map((entry, k) => `${entry} × ${right[k][column]}`);
  return {
    label: `${expression} (${row + 1}, ${column + 1})`,
    matrices: [
      { label: leftLabel, entries: left, row },
      { label: rightLabel, entries: right, column },
      { label: expression, entries: product, row, column },
    ],
    result: `${terms.join(' + ')} = ${product[row][column]}`,
  };
}

const rowSteps: [string, Matrix, string][] = [
  ['Start', [[2, 1, 4], [1, 2, 5]], 'Use columns x, y, and the constant.'],
  ['Swap rows', [[1, 2, 5], [2, 1, 4]], 'R₁ ↔ R₂ puts a pivot of 1 in the top-left position.'],
  ['Eliminate x', [[1, 2, 5], [0, -3, -6]], 'R₂ ← R₂ − 2R₁. The constant becomes 4 − 2(5) = −6.'],
  ['Scale row 2', [[1, 2, 5], [0, 1, 2]], 'R₂ ← R₂ ÷ (−3). The second equation now reads y = 2.'],
  ['Eliminate y', [[1, 0, 1], [0, 1, 2]], 'R₁ ← R₁ − 2R₂. The reduced system gives x = 1, y = 2.'],
];

const detCases: [string, Matrix, string][] = [
  ['Original', [[2, 1], [1, 3]], 'Compute 2(3) − 1(1).'],
  ['Swap rows', [[1, 3], [2, 1]], 'Swapping the rows reverses the sign.'],
  ['Double row 1', [[4, 2], [1, 3]], 'Doubling one row doubles the determinant.'],
  ['Add 2R₁ to R₂', [[2, 1], [5, 5]], 'Adding a multiple of another row preserves the determinant.'],
  ['Proportional rows', [[2, 1], [4, 2]], 'Here row 2 is twice row 1. The matrix is singular.'],
];

const invertible = [[2, 1], [1, 1]];
const inverse = [[1, -1], [-1, 2]];
const rhs = [[7], [4]];
const solution = multiply(inverse, rhs);
const identity = multiply(invertible, inverse);

export const matrixExamples: Record<MatrixExampleName, { caption: string; cases: Scenario[] }> = {
  order: {
    caption: 'Choose an entry to see its location or transpose the matrix.',
    cases: [
      { label: 'Row 1, column 2', matrices: [{ label: 'A', entries: order, row: 0, column: 1 }], result: 'A is 2×3. Entry a₁₂ = −1.' },
      { label: 'Row 2, column 3', matrices: [{ label: 'A', entries: order, row: 1, column: 2 }], result: 'A is 2×3. Entry a₂₃ = 5.' },
      { label: 'Transpose', matrices: [{ label: 'Aᵀ', entries: order[0].map((_, c) => order.map(row => row[c])), row: 2, column: 1 }], result: 'Aᵀ is 3×2. The 5 moves to row 3, column 2.' },
    ],
  },
  operations: {
    caption: 'Compare addition, subtraction, and scalar multiplication using the same entries.',
    cases: operationCases,
  },
  multiply: {
    caption: 'Choose a product entry. The selected row and column show which values are multiplied.',
    cases: [productCase(0, 0), productCase(0, 1), productCase(1, 0), productCase(1, 1), productCase(0, 0, true)],
  },
  'row-reduction': {
    caption: 'Follow the row operations in order. The final column contains the constants.',
    cases: rowSteps.map(([label, entries, result]) => ({
      label, matrices: [{ label: 'Augmented matrix', entries, augmented: true }], result,
    })),
  },
  determinants: {
    caption: 'Compare each row operation with the original matrix. Then try a singular matrix and a triangular matrix.',
    cases: [
      ...detCases.map(([label, entries, detail]) => ({
        label, matrices: [display('Matrix', entries)], result: `det = ${formatCell(determinant2(entries))}. ${detail}`,
      })),
      {
        label: '3×3 triangular',
        matrices: [{ label: 'Upper triangular matrix', entries: [[1, 2, 0], [0, 1, 3], [0, 0, 4]] }],
        result: 'det = 1 × 1 × 4 = 4. Only the diagonal entries contribute to a triangular determinant.',
      },
    ],
  },
  inverse: {
    caption: 'Build the inverse, check the identity, and solve Ax = b. Compare a matrix with no inverse.',
    cases: [
      { label: 'Build inverse', matrices: [display('A', invertible), display('A⁻¹', inverse)], result: 'det(A) = 1. Swap the diagonal entries and negate the off-diagonal entries.' },
      {
        label: 'Divide by det(A)',
        matrices: [display('A', [[3, 1], [1, 1]]), display('A⁻¹', [['1/2', '−1/2'], ['−1/2', '3/2']])],
        result: 'det(A) = 2. Divide all four entries of the adjugate by 2.',
      },
      { label: 'Verify product', matrices: [display('A', invertible), display('A⁻¹', inverse), display('AA⁻¹', identity)], result: 'AA⁻¹ is the identity matrix.' },
      { label: 'Solve Ax = b', matrices: [display('A⁻¹', inverse), display('b', rhs), display('x', solution)], result: 'x = [3, 1]ᵀ. Multiplying by A gives [7, 4]ᵀ.' },
      { label: 'Singular example', matrices: [display('A', [[2, 1], [4, 2]])], result: 'det(A) = 0. The inverse does not exist.' },
    ],
  },
  mesh: {
    caption: 'Change the voltage sources. Read the currents in loop order and compare the shared branch current.',
    cases: [
      ['V₁ = 5 V, V₂ = 0 V', 2, 1],
      ['V₁ = 10 V, V₂ = 0 V', 4, 2],
      ['V₁ = 4 V, V₂ = 2 V', 2, 2],
    ].map(([label, first, second]) => {
      const currents = [[Number(first)], [Number(second)]];
      const voltages = multiply(resistance, currents);
      return {
        label: String(label),
        matrices: [display('R (Ω)', resistance), display('I (A)', currents), display('V (V)', voltages)],
        result: `I₁ = ${first} A, I₂ = ${second} A. Shared current I₁ − I₂ = ${currents[0][0] - currents[1][0]} A.`,
      };
    }),
  },
};

export function formatCell(entry: number | string) {
  return String(entry).replace('-', '−');
}
