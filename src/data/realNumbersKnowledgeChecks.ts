import { shuffledOptionIds } from '../domain/assessment/optionOrder';
import type { TestRecord } from '../types';

export interface QuizQuestion {
  id: string;
  topicId: number; // 1: Number Sets, 2: Rational vs. Irrational, 3: Classifying Numbers, 4: Ordering & Comparing
  topicName: string;
  question: string;
  formula?: string;
  options: Array<{
    id: string;
    text: string;
    formula?: string;
  }>;
  correctId: string;
  explanation: string;
  trapAlert?: string;
}

export const QUESTION_BANK: QuizQuestion[] = [
  // --- TOPIC 1: NUMBER SETS ---
  {
    id: 's1-q1',
    topicId: 1,
    topicName: 'Number Sets',
    question: 'In this course, natural numbers start at 1. Which whole number is outside that set?',
    options: [
      { id: 'a', text: '1' },
      { id: 'b', text: '0' },
      { id: 'c', text: '-1' },
      { id: 'd', text: '1/2' },
    ],
    correctId: 'b',
    explanation:
      'Natural numbers ℕ = {1, 2, 3, ...} are positive counting integers. Whole numbers W = {0, 1, 2, 3, ...} include zero. Zero is the only whole number that is not a natural number.',
    trapAlert: 'Check the stated convention for ℕ. Some texts include zero in it.',
  },
  {
    id: 's1-q2',
    topicId: 1,
    topicName: 'Number Sets',
    question: 'Which of the following set relations is mathematically FALSE?',
    formula: '\\mathbb{N} \\subset W \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}',
    options: [
      { id: 'a', text: 'ℕ ⊂ ℤ' },
      { id: 'b', text: 'ℤ ⊂ ℚ' },
      { id: 'c', text: 'ℚ ⊂ (ℝ \\ ℚ)' },
      { id: 'd', text: 'ℚ ⊂ ℝ' },
    ],
    correctId: 'c',
    explanation:
      'Rational numbers (ℚ) and Irrational numbers (ℝ \\ ℚ) are mutually disjoint sets: ℚ ∩ (ℝ \\ ℚ) = ∅. For example, 1 belongs to ℚ and is outside the irrational set, so ℚ is not a subset of that set.',
    trapAlert: 'Every real number is either rational or irrational, but never both.',
  },
  {
    id: 's1-q3',
    topicId: 1,
    topicName: 'Number Sets',
    question: 'What is the fundamental difference between the Integers (ℤ) and the Whole Numbers (W)?',
    options: [
      { id: 'a', text: 'ℤ contains negative numbers, whereas W contains only non-negative numbers' },
      { id: 'b', text: 'W contains negative numbers, whereas ℤ does not' },
      { id: 'c', text: 'ℤ contains fractional parts like 1/2' },
      { id: 'd', text: 'W contains imaginary values' },
    ],
    correctId: 'a',
    explanation:
      'Whole numbers W = {0, 1, 2, ...} are non-negative. Integers ℤ = {..., -2, -1, 0, 1, 2, ...} include all whole numbers plus negative integers (the additive inverses of positive integers).',
  },
  {
    id: 's1-q4',
    topicId: 1,
    topicName: 'Number Sets',
    question: 'Which of the following simplifies to an element of the Integers (ℤ)?',
    options: [
      { id: 'a', text: '√5' },
      { id: 'b', text: '-√64' },
      { id: 'c', text: '7/4' },
      { id: 'd', text: '3.14' },
    ],
    correctId: 'b',
    explanation:
      'The principal root of 64 is 8. The leading minus gives −8, which is a negative integer.',
    trapAlert: 'Always simplify radical expressions completely before determining set membership!',
  },

  // --- TOPIC 2: RATIONAL VS. IRRATIONAL ---
  {
    id: 's2-q1',
    topicId: 2,
    topicName: 'Rational vs. Irrational',
    question: 'Which of the following numbers is strictly IRRATIONAL?',
    options: [
      { id: 'a', text: '22/7' },
      { id: 'b', text: '0.454545... (repeating 45)' },
      { id: 'c', text: '√20' },
      { id: 'd', text: '√0.09' },
    ],
    correctId: 'c',
    explanation:
      '√20 = 2√5 ≈ 4.4721359... 20 is not a perfect square, so its square root is non-terminating and non-repeating. In contrast, 22/7 is a ratio of integers (rational), 0.4545... = 45/99 = 5/11 (rational), and √0.09 = 0.3 = 3/10 (rational).',
    trapAlert: '22/7 is a popular approximation of π, but 22/7 is RATIONAL because it is an explicit ratio of two integers.',
  },
  {
    id: 's2-q2',
    topicId: 2,
    topicName: 'Rational vs. Irrational',
    question: 'For a reduced fraction a/b with positive denominator b > 1, what prime factors can b have if the decimal terminates?',
    options: [
      { id: 'a', text: 'Only prime factors of 3 and 7' },
      { id: 'b', text: 'Only prime factors of 2 and/or 5' },
      { id: 'c', text: 'Any prime factor except 2' },
      { id: 'd', text: 'At least one prime factor greater than 10' },
    ],
    correctId: 'b',
    explanation:
      'With a positive denominator b in lowest terms, the decimal terminates exactly when b divides a power of ten. That means b = 2ᵐ · 5ⁿ for nonnegative integers m and n, including b = 1.',
  },
  {
    id: 's2-q3',
    topicId: 2,
    topicName: 'Rational vs. Irrational',
    question: 'Is the set of Irrational Numbers (ℝ \\ ℚ) closed under addition?',
    options: [
      { id: 'a', text: 'Yes, the sum of any two irrationals is always irrational' },
      { id: 'b', text: 'No, because √3 + (-√3) = 0, which is rational' },
      { id: 'c', text: 'Yes, because irrationals form an algebraic field' },
      { id: 'd', text: 'No, only multiplication of irrationals is closed' },
    ],
    correctId: 'b',
    explanation:
      'The sum of two irrational numbers can produce a rational number. For example, √3 and -√3 are both irrational, but √3 + (-√3) = 0, which is rational. Therefore, irrationals are NOT closed under addition.',
    trapAlert: 'Irrationals are NOT closed under ANY of the four basic arithmetic operations (+, −, ×, ÷).',
  },
  {
    id: 's2-q4',
    topicId: 2,
    topicName: 'Rational vs. Irrational',
    question: 'Convert the repeating decimal 0.181818... into a simplified fraction:',
    formula: 'x = 0.\\overline{18}',
    options: [
      { id: 'a', text: '18/100' },
      { id: 'b', text: '2/11' },
      { id: 'c', text: '1/6' },
      { id: 'd', text: '1/11' },
    ],
    correctId: 'b',
    explanation:
      'Let x = 0.181818... Multiply by 100: 100x = 18.181818... Subtract: 100x - x = 18 ⟹ 99x = 18 ⟹ x = 18/99. Dividing numerator and denominator by 9 gives 2/11.',
  },

  // --- TOPIC 3: CLASSIFYING NUMBERS ---
  {
    id: 's3-q1',
    topicId: 3,
    topicName: 'Classifying Numbers',
    question: 'Evaluate the radical expression √((-7)²):',
    formula: '\\sqrt{(-7)^2}',
    options: [
      { id: 'a', text: '-7' },
      { id: 'b', text: '±7' },
      { id: 'c', text: '7' },
      { id: 'd', text: 'Undefined in real numbers' },
    ],
    correctId: 'c',
    explanation:
      'By definition, the principal radical symbol denotes the non-negative root: √(x²) = |x|. Here, √((-7)²) = √49 = 7 = |-7|. It can never evaluate to -7.',
    trapAlert: 'Never output a negative number from a standard square root radical! √(x²) = |x|.',
  },
  {
    id: 's3-q2',
    topicId: 3,
    topicName: 'Classifying Numbers',
    question: 'Consider the number 0.12112111211112... where the number of 1s increases by one after each 2. This number is:',
    options: [
      { id: 'a', text: 'Rational, because it follows a predictable pattern' },
      { id: 'b', text: 'Irrational, because it is non-terminating and non-repeating' },
      { id: 'c', text: 'An integer' },
      { id: 'd', text: 'A non-real imaginary number' },
    ],
    correctId: 'b',
    explanation:
      'The digit 2 never stops appearing, and its gaps grow without bound. A repeating block containing 2 would bound those gaps by the block length. The decimal therefore neither terminates nor eventually repeats, so it is irrational.',
    trapAlert: 'Rational decimal expansions terminate or eventually repeat a fixed block. The growing gaps here rule out both.',
  },
  {
    id: 's3-q3',
    topicId: 3,
    topicName: 'Classifying Numbers',
    question: 'Which choice correctly classifies -√144 / 3 among the number sets listed?',
    options: [
      { id: 'a', text: 'Irrational and Real only' },
      { id: 'b', text: 'Integer, Rational, and Real' },
      { id: 'c', text: 'Natural, Whole, and Integer' },
      { id: 'd', text: 'Non-real complex number' },
    ],
    correctId: 'b',
    explanation:
      'Simplify: √144 = 12, so -12 / 3 = -4. The number -4 is an integer, a rational number (-4/1), and a real number. It is not natural or whole because it is negative.',
  },
  {
    id: 's3-q4',
    topicId: 3,
    topicName: 'Classifying Numbers',
    question: 'Which of the following numbers belongs to Real Numbers (ℝ) but NOT Rational Numbers (ℚ)?',
    options: [
      { id: 'a', text: '-22/7' },
      { id: 'b', text: '0' },
      { id: 'c', text: 'π' },
      { id: 'd', text: '√0.64' },
    ],
    correctId: 'c',
    explanation:
      'π is an irrational, transcendental real number (π ∈ ℝ \\ ℚ). -22/7 and 0 are rational; √0.64 = 0.8 = 4/5 is also rational.',
  },

  // --- TOPIC 4: ORDERING & COMPARING ---
  {
    id: 's4-q1',
    topicId: 4,
    topicName: 'Ordering & Comparing',
    question: 'Arrange the following numbers in ascending order: 4/3, 1.4, √2, 3/2.',
    options: [
      { id: 'a', text: '4/3 < 1.4 < √2 < 3/2' },
      { id: 'b', text: '1.4 < 4/3 < √2 < 3/2' },
      { id: 'c', text: '√2 < 1.4 < 4/3 < 3/2' },
      { id: 'd', text: '4/3 < √2 < 1.4 < 3/2' },
    ],
    correctId: 'a',
    explanation:
      'Convert each to 3 decimal places: 4/3 ≈ 1.333, 1.4 = 1.400, √2 ≈ 1.414, 3/2 = 1.500. Comparing values: 1.333 < 1.400 < 1.414 < 1.500 ⟹ 4/3 < 1.4 < √2 < 3/2.',
  },
  {
    id: 's4-q2',
    topicId: 4,
    topicName: 'Ordering & Comparing',
    question: 'The Density Property of the Real Numbers states that:',
    options: [
      { id: 'a', text: 'Between any two distinct real numbers, there exist infinitely many other real numbers' },
      { id: 'b', text: 'Real numbers are concentrated strictly near zero' },
      { id: 'c', text: 'Every real number has an immediate integer neighbor' },
      { id: 'd', text: 'The number line has measurable gaps' },
    ],
    correctId: 'a',
    explanation:
      'The midpoint (a + b)/2 lies strictly between a and b. Taking the midpoint between a and each new point gives infinitely many distinct points inside (a, b).',
  },
  {
    id: 's4-q3',
    topicId: 4,
    topicName: 'Ordering & Comparing',
    question: 'Which of the following numbers lies between -1.75 and -√2 on the coordinate number line?',
    formula: '-1.75 < x < -\\sqrt{2} \\quad (-\\sqrt{2} \\approx -1.414)',
    options: [
      { id: 'a', text: '-2.0' },
      { id: 'b', text: '-1.6' },
      { id: 'c', text: '-1.2' },
      { id: 'd', text: '0' },
    ],
    correctId: 'b',
    explanation:
      'The number −1.6 is greater than −1.75. Also, 1.6² = 2.56 > 2, so 1.6 > √2 and −1.6 < −√2.',
  },
  {
    id: 's4-q4',
    topicId: 4,
    topicName: 'Ordering & Comparing',
    question: 'Compare the negative numbers -7/4 and -√3:',
    options: [
      { id: 'a', text: '-7/4 < -√3' },
      { id: 'b', text: '-7/4 > -√3' },
      { id: 'c', text: '-7/4 = -√3' },
      { id: 'd', text: 'They cannot be compared because √3 is irrational' },
    ],
    correctId: 'a',
    explanation:
      '-7/4 = -1.750 and -√3 ≈ -1.732. On the negative side of the number line, a number further to the left has a smaller value: -1.750 < -1.732, so -7/4 < -√3.',
    trapAlert: 'Remember that with negative numbers, the one with the larger magnitude is smaller (-1.75 < -1.732).',
  },
  {
    id: 's1-q5', topicId: 1, topicName: 'Number Sets',
    question: 'How many whole numbers are strictly less than 4?',
    options: [
      { id: 'a', text: '4' }, { id: 'b', text: '3' },
      { id: 'c', text: '5' }, { id: 'd', text: 'Infinitely many' },
    ],
    correctId: 'a',
    explanation: 'The list starts at zero and stops before 4. The numbers are 0, 1, 2 and 3.',
  },
  {
    id: 's1-q6', topicId: 1, topicName: 'Number Sets',
    question: 'Which expression evaluates to an integer?',
    options: [
      { id: 'a', text: '√81/3' }, { id: 'b', text: '√18' },
      { id: 'c', text: '7/2' }, { id: 'd', text: '5/3' },
    ],
    correctId: 'a',
    explanation: 'The principal square root of 81 is 9. Dividing by 3 gives the integer 3.',
  },
  {
    id: 's2-q5', topicId: 2, topicName: 'Rational vs. Irrational',
    question: 'Which fraction has a terminating decimal after reduction?',
    options: [
      { id: 'a', text: '21/60' }, { id: 'b', text: '7/30' },
      { id: 'c', text: '5/18' }, { id: 'd', text: '11/21' },
    ],
    correctId: 'a',
    explanation: 'Reducing 21/60 gives 7/20. Its denominator has only the prime factors 2 and 5, unlike the other reduced denominators.',
  },
  {
    id: 's2-q6', topicId: 2, topicName: 'Rational vs. Irrational',
    question: 'Which fraction equals the decimal 0.272727… with 27 repeating?',
    options: [
      { id: 'a', text: '3/11' }, { id: 'b', text: '27/100' },
      { id: 'c', text: '3/10' }, { id: 'd', text: '27/110' },
    ],
    correctId: 'a',
    explanation: 'For x = 0.272727…, subtract x from 100x. This gives 99x = 27, so x = 27/99 = 3/11.',
  },
  {
    id: 's3-q5', topicId: 3, topicName: 'Classifying Numbers',
    question: 'Evaluate −√((−9)²) over the reals.',
    options: [
      { id: 'a', text: '−9' }, { id: 'b', text: '9' },
      { id: 'c', text: '±9' }, { id: 'd', text: 'No real value' },
    ],
    correctId: 'a',
    explanation: 'The principal square root of 81 is 9. The minus sign outside the radical gives −9.',
  },
  {
    id: 's3-q6', topicId: 3, topicName: 'Classifying Numbers',
    question: 'Which number is irrational?',
    options: [
      { id: 'a', text: 'π/2' }, { id: 'b', text: '√(4/9)' },
      { id: 'c', text: '−13/7' }, { id: 'd', text: '0.125' },
    ],
    correctId: 'a',
    explanation: 'If π/2 were rational, doubling it would make π rational. The other choices are ratios of integers.',
  },
  {
    id: 's4-q5', topicId: 4, topicName: 'Ordering & Comparing',
    question: 'Which rational number lies strictly between 2/5 and 1/2?',
    options: [
      { id: 'a', text: '9/20' }, { id: 'b', text: '8/20' },
      { id: 'c', text: '11/20' }, { id: 'd', text: '3/8' },
    ],
    correctId: 'a',
    explanation: 'The endpoints are 8/20 and 10/20. Their midpoint is 9/20.',
  },
  {
    id: 's4-q6', topicId: 4, topicName: 'Ordering & Comparing',
    question: 'Which number is farthest to the left on the number line?',
    options: [
      { id: 'a', text: '−√6' }, { id: 'b', text: '−2.4' },
      { id: 'c', text: '−7/3' }, { id: 'd', text: '−2.25' },
    ],
    correctId: 'a',
    explanation: 'The square of 2.4 is 5.76, less than 6. Thus −√6 lies left of −2.4, which is already less than −7/3 and −2.25.',
  },
];

export function chooseRealNumbersCheck(topic: number, testRecords: readonly TestRecord[]): string[] {
  let pool = QUESTION_BANK;
  if (topic >= 1 && topic <= 4) {
    pool = QUESTION_BANK.filter((q) => q.topicId === topic);
  }

  // Randomize ties, then draw unseen or least recently answered questions first.
  const lastSeen = new Map<string, number>();
  for (const record of testRecords) {
    if (record.testType !== 'Real Numbers 3-Question Knowledge Check') continue;
    const date = Date.parse(record.startedAt ?? record.date) || 1;
    for (const item of record.itemResults ?? []) {
      lastSeen.set(item.questionId, Math.max(date, lastSeen.get(item.questionId) ?? 0));
    }
  }
  return shuffledOptionIds(pool.map(q => ({ id: q.id, text: q.question })))
    .sort((a, b) => (lastSeen.get(a) ?? 0) - (lastSeen.get(b) ?? 0)).slice(0, 3);
}
