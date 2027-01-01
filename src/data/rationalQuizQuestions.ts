// Five authored items only. A single response per subskill is NOT strong mastery evidence.
export const RATIONAL_QUIZ_QUESTIONS = [
  { id:'rat-q1', subskill:'Domain Restrictions', question:'Find all values of $x$ for which $$\\frac{2x + 1}{x^2 - 9}$$ is undefined.',
    options:['x = -\\frac{1}{2}', 'x = 3 \\text{ and } x = -3', 'x = 9', 'x = 0'], correct:1,
    explanation:'The denominator factors as $(x-3)(x+3)$, which is zero at $x=3$ and $x=-3$.' },
  { id:'rat-q2', subskill:'Simplification', question:'Simplify on the original domain $x\\ne -4, 4$. $$\\frac{x^2 - 4x}{x^2 - 16}$$',
    options:['\\frac{x}{x + 4}', '\\frac{-4x}{-16}', '\\frac{x}{x - 4}', '\\frac{x - 4}{x + 4}'], correct:0,
    explanation:'Cancel $x-4$ from $x(x-4)/[(x-4)(x+4)]$. Both original exclusions still apply.' },
  { id:'rat-q3', subskill:'Multiply / Divide', question:'Multiply and simplify for nonzero $x$ and $y$. $$\\left(\\frac{3x}{2y}\\right) \\cdot \\left(\\frac{4y^2}{9x^2}\\right)$$',
    options:['\\frac{2y}{3x}', '\\frac{2y}{3x^2}', '\\frac{3y}{2x}', '\\frac{2}{3}'], correct:0,
    explanation:'The product is $\\frac{12xy^2}{18yx^2}$. Reduce $12/18$ to $2/3$ and cancel one factor each of $x$ and $y$.' },
  { id:'rat-q4', subskill:'Add / Subtract', question:'Subtract and simplify for $x\\ne 2$. $$\\frac{5}{x - 2} - \\frac{3}{x - 2}$$',
    options:['\\frac{2}{x - 2}', '2', '\\frac{8}{x - 2}', '\\frac{2}{2x - 4}'], correct:0,
    explanation:'The denominators already match. Subtract $5-3$ in the numerator and keep $x-2$ as the denominator.' },
  { id:'rat-q5', subskill:'Rational Equations', question:'Solve for $x$: $$\\frac{4}{x} = 2$$',
    options:['x = 2', 'x = 8', 'x = \\frac{1}{2}', 'x = -2'], correct:0,
    explanation:'The original equation requires $x\\ne 0$. Multiplying by $x$ gives $4=2x$. The solution $x=2$ is in the domain.' },
] as const;
