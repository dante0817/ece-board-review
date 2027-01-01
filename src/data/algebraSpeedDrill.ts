interface FlashDrillQuestion {
  id: string;
  prompt: string;
  latex?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const FLASH_QUESTIONS: FlashDrillQuestion[] = [
  {
    id: 'f-1',
    prompt: 'Classify by number of terms:',
    latex: '5x^3 - 2x + 7',
    options: ['Monomial', 'Binomial', 'Trinomial', 'Non-Polynomial'],
    correctIndex: 2,
    explanation: 'Contains exactly three non-zero terms separated by + and -.',
  },
  {
    id: 'f-2',
    prompt: 'Total degree of the multivariable term:',
    latex: '4x^2 y^3 z',
    options: ['3', '5', '6', '9'],
    correctIndex: 2,
    explanation: 'Sum of all variable exponents: 2 + 3 + 1 = 6.',
  },
  {
    id: 'f-3',
    prompt: 'Is this expression a polynomial?',
    latex: '\\frac{3}{x} + 5',
    options: ['Yes, the numerator is constant', 'No, a variable has exponent −1', 'Yes, the expression has two terms', 'No, the constant term is positive'],
    correctIndex: 1,
    explanation: 'The term 3/x equals 3x⁻¹. Polynomial exponents must be nonnegative integers.',
  },
  {
    id: 'f-4',
    prompt: 'What is the degree of a non-zero constant (e.g., 42)?',
    latex: '42',
    options: ['0', '1', 'Undefined', '42'],
    correctIndex: 0,
    explanation: 'Any non-zero constant has degree 0 (since x⁰ = 1).',
  },
  {
    id: 'f-5',
    prompt: 'Are these like terms?',
    latex: '7a^2b \\quad \\text{and} \\quad -3ab^2',
    options: ['Yes, their total degrees match', 'No, the exponents on a and b differ', 'Yes, both contain a and b', 'No, their coefficients have opposite signs'],
    correctIndex: 1,
    explanation: 'Literal parts must have identical exponents for each variable (a²b ≠ ab²).',
  },
  {
    id: 'f-6',
    prompt: 'Evaluate with x = -4:',
    latex: '-x^2',
    options: ['16', '-16', '-8', '8'],
    correctIndex: 1,
    explanation: 'Unary minus precedence: -x² = -( (-4)² ) = -(16) = -16.',
  },
  {
    id: 'f-7',
    prompt: 'Is this expression a polynomial?',
    latex: '5\\sqrt{x} + 2',
    options: ['Yes, the coefficient is an integer', 'No, the exponent of x is 1/2', 'No, a polynomial cannot have two terms', 'Yes, the exponent is positive'],
    correctIndex: 1,
    explanation: 'Radical √x represents x^(1/2), which violates the whole-number exponent rule.',
  },
  {
    id: 'f-8',
    prompt: 'Algebraic translation of "y subtracted from 2x":',
    latex: '',
    options: ['y - 2x', '2x - y', '2x / y', '(y - 2)x'],
    correctIndex: 1,
    explanation: '"Subtracted from" reverses operand sequence: 2x is the minuend, y is the subtrahend.',
  },
];
