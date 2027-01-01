import type { AlgebraicExpressionExampleName, LessonSection } from '../../domain/learn/lessonTypes';

function section(
  example: AlgebraicExpressionExampleName, title: string, objectives: number[], rule: string,
  worked: { title: string; problem: string; steps: string[]; check: string },
  prompt: string, answer: string,
): LessonSection {
  const id = 'algebraic-expressions-' + example;
  return {
    id, title, objectiveIds: objectives.map(objective => 'expr-obj-' + objective),
    blocks: [
      { id: id + '-rule', type: 'definition', text: rule },
      { id: id + '-demo', type: 'algebraic-expression-example', example },
      { id: id + '-worked', type: 'worked-example', ...worked },
      { id: id + '-check', type: 'checkpoint', prompt, answer },
    ],
  };
}

export const algebraicExpressionChapters: Record<string, LessonSection[]> = {
  'top-algebraic-expressions': [
    section('anatomy', 'Identify terms, coefficients, and degree', [1],
      'Read subtraction as addition of a negative term. Each term has a signed coefficient and a variable part. A variable written alone has coefficient 1, and a leading minus gives coefficient −1. For a nonzero monomial, add the variable exponents to find its degree. A nonzero constant has degree 0.',
      {
        title: 'Read a multivariable term',
        problem: 'Identify the parts of −3p²q in 5p − 3p²q + 8.',
        steps: ['Split the sum into 5p, −3p²q, and 8.',
          'The coefficient of −3p²q is −3 and its variable part is p²q.',
          'The degree is 2 + 1 = 3. The constant term is 8.'],
        check: 'The implicit exponent on q is 1, so it contributes to the degree.',
      },
      'What are the coefficient and degree of −ab³?', 'The coefficient is −1, and the degree is 1 + 3 = 4.'),
    section('like', 'Recognize like terms by their variable powers', [2],
      'Like terms have the same exponent on each variable. Coefficients can differ, and the factors can be written in a different order. Constants form a like-term group of their own.',
      {
        title: 'Compare the whole variable part',
        problem: 'Which term is like 4m²n: −7nm² or 6mn²?',
        steps: ['Write nm² as m²n by reordering the factors.',
          'Both 4m²n and −7m²n have exponent 2 on m and 1 on n.',
          'In 6mn² the powers are assigned to different variables.'],
        check: 'Equal total degree alone cannot identify like terms. Both m²n and mn² have degree 3.',
      },
      'Are 3rs² and −9s²r like terms?', 'Yes. They both have exponent 1 on r and exponent 2 on s.'),
    section('combine', 'Combine coefficients of like terms', [2],
      'Add the signed coefficients within each group and keep its variable part. A coefficient sum of zero removes that group. Terms from different groups remain separate.',
      {
        title: 'Collect two groups',
        problem: 'Simplify 8u² − 5u + 2u − 8u² + 6.',
        steps: ['Group the squared terms and the linear terms separately.',
          'The squared coefficients add to 8 + (−8) = 0.',
          'The linear coefficients add to −5 + 2 = −3, giving −3u + 6.'],
        check: 'At u=2, the original and simplified expressions both equal 0.',
      },
      'Simplify 5ab − 3ba + 2a.', 'The first two terms give 2ab. The result is 2ab + 2a.'),
    section('distribute', 'Distribute signs before combining terms', [2, 3],
      'Multiply every term in a group by the factor outside it. A minus sign before a group acts as a factor of −1. Once the groups are expanded, combine like terms.',
      {
        title: 'Subtract a group with a negative term',
        problem: 'Simplify 5p − (2p − 7) + 1.',
        steps: ['Multiplying the group by −1 gives −2p + 7.',
          'The expanded expression is 5p − 2p + 7 + 1.',
          'The variable terms give 3p and the constants give 8.'],
        check: 'At p=1, both 5 − (2 − 7) + 1 and 3 + 8 equal 11.',
      },
      'Simplify −3(z + 2) + 4z.', 'Distribute to get −3z − 6 + 4z, which simplifies to z − 6.'),
    section('substitute', 'Substitute signed values with parentheses', [4],
      'Replace every occurrence of the variable with the assigned value in parentheses. Keep the existing signs and groupings. In −x² the leading minus is applied after squaring, while in (−x)² it is inside the base.',
      {
        title: 'Keep the leading minus outside the power',
        problem: 'Evaluate −t² + 3t at t=−4.',
        steps: ['Substitute to obtain −(−4)² + 3(−4).',
          'The square is 16, so the first term is −16. The product is −12.',
          'The result is −28.'],
        check: 'The notation −[(−4)²] makes the scope of the leading minus explicit.',
      },
      'At t=−3, what is 2(−t)²?', 'The inner −t is 3, so 2(−t)² = 2 · 9 = 18.'),
    section('multi-sub', 'Evaluate expressions with more than one variable', [4],
      'Match each value to its variable, then replace all occurrences before evaluating. Use parentheses around signed inputs so each product and power keeps the intended base.',
      {
        title: 'Follow each symbol through the expression',
        problem: 'Evaluate 3a²b − 2b at a=−2 and b=−1.',
        steps: ['Write 3(−2)²(−1) − 2(−1).',
          'The first product is −12 and the second product is −2.',
          'Subtracting gives −12 − (−2) = −10.'],
        check: 'Factoring first gives b(3a² − 2). Substitution gives (−1)(12 − 2) = −10.',
      },
      'Evaluate p(q − 1) + q² at p=−2 and q=3.', 'The result is (−2)(2) + 9 = 5.'),
    section('verbal', 'Translate phrases into grouped expressions', [5],
      'Identify the quantities first, then the operation that connects them. “A less than B” and “A subtracted from B” give B − A. Use parentheses when a multiplier applies to an entire sum or difference.',
      {
        title: 'Group a sum before multiplying',
        problem: 'Write an expression for twice the sum of a number and 7.',
        steps: ['Let n represent the number.', 'The sum is n + 7.',
          'Twice that entire sum is 2(n + 7).'],
        check: 'If n=3, the phrase gives twice 10, or 20. The expression gives the same value.',
      },
      'Translate “four less than three times a number n.”', 'Three times the number is 3n. Subtract 4 to get 3n − 4.'),
    section('equivalence', 'Use rewrites and counterexamples to test equivalence', [6],
      'Equivalent expressions give the same value for every allowed input. A valid algebraic rewrite can establish equivalence. An input that gives different values disproves it. A matching input only checks that particular case.',
      {
        title: 'Find a value that exposes a missing term',
        problem: 'Is 4(r − 3) equivalent to 4r − 3?',
        steps: ['At r=0, the first expression gives −12 and the second gives −3.',
          'The unequal results disprove the proposed equivalence.',
          'Distribution gives 4(r − 3) = 4r − 12 for every real r.'],
        check: 'The factor 4 applies to both r and −3.',
      },
      'The expressions w² and w agree at w=1. Give a counterexample.', 'Use w=3. Then w² = 9 and w = 3.'),
  ],
};

