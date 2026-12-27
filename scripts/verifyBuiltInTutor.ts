/** Run with npx tsx scripts/verifyBuiltInTutor.ts. No server, keys or learner data required. */
import assert from 'node:assert/strict';
import katex from 'katex';
import { getBuiltInTutorReply as reply } from '../shared/builtInTutor';
import { studyEntries } from '../shared/tutorSources';

const cases: [string, RegExp][] = [
  ['Explain the quadratic formula', /discriminant/],
  ["Explain Ohm's law", /V=IR/],
  ['BJT alpha and beta conversion', /saturation/],
  ['Shannon-Hartley channel capacity', /linear value/],
  ['Rational expression traps', /Illegal Cancellation/],
  ['What is the power rule?', /Derivative Linearity/],
  ['What is the binomial theorem?', /binom/],
  ['How do I multiply matrices?', /inner dimensions/],
  ['What is the formula for partial fractions?', /Partial-fraction decomposition/],
  ['Tutor me on Factoring. Focus on the learning objectives, common traps, and ECE board-review applications.', /GCF/],
  ['Show a worked example of PEMDAS', /53/],
  ['Sum-to-product formulas', /^### Sum-to-product/],
  ['Product-to-sum formulas', /^### Product-to-sum/],
  ['When do I use the law of cosines?', /SSS/],
  ['What is the area of a circle?', /A=\\pi r\^2/],
  ['What is the equation of a circle?', /Standard circle equation/],
  ['How do I find the volume of a sphere?', /Sphere volume/],
  ['Explain L’Hôpital’s rule', /derivative-ratio limit/],
  ['Give an example of integration by parts', /Integrate x e/],
  ['Explain the Laplace transform', /one-sided Laplace/],
  ['Explain Fourier coefficients', /Fourier convention/],
  ['What is Bayes’ theorem?', /reverses conditioning/],
  ['Compare permutations and combinations', /permutation counts[\s\S]+number of combinations/i],
  ['Normal vs Poisson distributions', /Normal distribution[\s\S]+Poisson counts/],
  ['Standard deviation formula', /sqrt/],
  ['What is the RC time constant?', /tau_\{RC\}/],
  ['Find the equivalent resistance in parallel', /Parallel Impedance/],
  ['What is the gain of a non-inverting op-amp?', /non-inv/],
  ['Newton’s second law', /Momentum/],
  ['Nyquist sampling rate', /Sampling Rate/],
  ['FM bandwidth', /Carson/],
  ['Sinking fund annuity', /ordinary annuities/],
];
for (const [query, expected] of cases) {
  const content = reply(query);
  assert.match(content, expected, query);
  assert.match(content, /\*\*Source\*\*/, query);
}
for (const query of ['What is heat capacity?', 'How do I repair a microwave?', 'Tell me a joke', 'Show an example', 'formula']) {
  assert.match(reply(query), /couldn’t find a close match/, query);
}

const history = [
  {role: 'user', content: 'Law of sines'},
  {role: 'user', content: 'Explain the chain rule'},
  {role: 'model', content: 'Unrelated text'},
  {role: 'user', content: 'What’s the formula?'},
];
assert.match(reply('Show me an example', history), /Worked example[\s\S]+6x\(x²\+1\)²/);
assert.match(reply('Show an example of Gaussian elimination', history), /Gaussian elimination/);

// Check both matching and rendering as the underlying lesson library grows.
const math = new Set<string>();
for (const entry of studyEntries) {
  assert.ok(entry.source && entry.title && (entry.concept || entry.formulas?.length), entry.title);
  for (const formula of entry.formulas ?? []) math.add(formula);
  const text = reply(entry.title);
  assert.match(text, /^### /, entry.title);
  const example = reply('Show an example', [{role: 'user', content: entry.title}]);
  if (text.includes('Ask “Show an example”')) assert.match(example, /\*\*Worked example\*\*/, entry.title);
  for (const line of (text + '\n' + example).split('\n')) {
    assert.equal((line.match(/\$/g) ?? []).length % 2, 0, line);
    for (const m of line.matchAll(/\$\$(.+?)\$\$|\$([^$]+?)\$/g)) math.add(m[1] ?? m[2]);
  }
}
for (const expression of math) katex.renderToString(expression, { strict: false, throwOnError: true });
console.log(`PASS ${cases.length} targeted prompts, unsupported queries, follow-ups, ${studyEntries.length} indexed entries and ${math.size} math expressions.`);
