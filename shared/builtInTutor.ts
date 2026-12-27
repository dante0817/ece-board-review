import { solveNumericalProblem } from './numericalTutor';
import { studyEntries, type StudyEntry } from './tutorSources';

function tutorNote(query: string): string {
  const q = query.toLowerCase();

  let body = '';
  if (/^(?:quadratic(?: formula| equations?| roots?)?|discriminant)$/.test(q)) {
    body = `### Quadratic formula

For $ax^2+bx+c=0$ with $a\\ne 0$:
$$x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}$$
The discriminant $b^2-4ac$ tells you the type of roots. A positive value gives two distinct real roots, zero gives a repeated real root, and a negative value gives two complex roots.`;
  } else if (/^(?:ohm[’']?s? law|resistance|resistors?)$/.test(q)) {
    body = `### Ohm’s law

For an ohmic resistor, $V=IR$. Use volts for $V$, amperes for $I$, and ohms for $R$.

**Example:** A $12\\text{ V}$ source across a $6\\,\\Omega$ resistor gives $I=12/6=2\\text{ A}$. With voltage held constant, doubling the resistance halves the current.`;
  } else if (/^(?:rational[ -]expressions?|fractions?)$|(?:add|subtract|simplif).*rational[ -]expression|rational[ -]expression.*(?:trap|simplification)|trap.*rational[ -]expression/.test(q)) {
    body = `### 🎯 Rational Expressions Review (PRC ECE Syllabus)

1. **Fundamental Rule**:
   $$\\frac{A}{B} \\pm \\frac{C}{D} = \\frac{A \\cdot D \\pm B \\cdot C}{B \\cdot D}$$
   Always factor all denominators completely before finding the Least Common Denominator (LCD).

2. **Common PRC Board Exam Traps**:
   - **Sign Distribution Slip**: When subtracting a composite numerator, e.g. $-\\frac{x - 3}{D}$, you must distribute the negative sign: $-(x - 3) = -x + 3$.
   - **Restricted Values / Extraneous Roots**: Always determine values where the denominator equals zero ($B(x) \\neq 0$). If solving an equation produces a value that makes any original denominator zero, it is an extraneous solution!
   - **Illegal Cancellation**: Never cancel individual terms across a plus or minus sign: $\\frac{x + 5}{x} \\neq 5$. Only common multiplicative factors can be canceled.

3. **Calculator guidance: use only a model verified under current PRC rules**:
   - Compare the original and candidate expressions at valid test inputs (e.g. x=7.3 or x=13.1) to detect discrepancies. Matching a few values does NOT prove an identity; use algebraic simplification to establish equivalence.`;
  } else if (/^(?:bjt|transistors?)$|\bbjt\b.*(?:alpha|beta|saturation)/.test(q)) {
    body = `### ⚡ BJT Transistor Relationships & Formulas

1. **Current Equations**:
   $$I_E = I_B + I_C$$
   $$I_C = \\beta I_B = \\alpha I_E$$

2. **Alpha ($\\alpha$) & Beta ($\\beta$) Conversion**:
   $$\\alpha = \\frac{\\beta}{\\beta + 1} \\quad \\Longleftrightarrow \\quad \\beta = \\frac{\\alpha}{1 - \\alpha}$$
   - Typical $\\beta$: $50$ to $300$
   - Typical $\\alpha$: $0.98$ to $0.998$

3. **PRC Trap**:
   - In saturation mode, $I_C \\neq \\beta I_B$. Instead, $I_{C(sat)} = \\frac{V_{CC} - V_{CE(sat)}}{R_C}$, and $\\beta_{forced} = \\frac{I_{C(sat)}}{I_B} < \\beta$.`;
  } else if (/\bshannon\b|^channel capacity$/.test(q)) {
    body = `### 📡 Shannon-Hartley Channel Capacity Theorem

1. **Formula**:
   $$C = B \\log_2\\left(1 + \\frac{S}{N}\\right)$$
   where:
   - $C$: Channel capacity in bits per second (bps)
   - $B$: Channel bandwidth in Hertz (Hz)
   - $S/N$: Signal-to-Noise power ratio (absolute linear value, **NOT in dB**!)

2. **PRC Trap**:
   Examiners frequently give $SNR$ in decibels (dB), e.g. $30\\text{ dB}$. You must convert it to linear ratio first:
   $$\\frac{S}{N} = 10^{\\frac{SNR_{dB}}{10}} = 10^{\\frac{30}{10}} = 1000$$
   $$C = B \\log_2(1 + 1000) \\approx B \\times 9.97\\text{ bps}$$`;
  }
  return body ? body + '\n\n**Source** · Built-in tutor notes' : '';
}

// Common names that differ from the headings in the reader.
const aliases: Record<string, string[]> = {
  'Central limit theorem: when normal approximations work': ['CLT'],
  'Fundamental Theorem of Calculus': ['FTC'],
  'Laplace definition and existence basics': ['Laplace transform'],
  'Transform table and linearity': ['Laplace transform table'],
  'Inverse transforms using partial fractions': ['inverse Laplace transform'],
  'Fourier coefficients': ['Fourier series'],
  'Mean and median': ['mean', 'median', 'arithmetic mean'],
  'Poisson counts': ['Poisson distribution', 'Poisson'],
  'Normal distribution and z-scores': ['normal distribution', 'Gaussian distribution', 'normal'],
  'Law of total probability and Bayes': ['Bayes theorem', 'Bayes rule'],
  'Recognizing separable equations': ['separable differential equation', 'separable ODE'],
  'First-order linear standard form': ['first order linear differential equation'],
  'Power Rule & Derivative Linearity': ['power rule'],
  'Derivative definition and basic powers': ['derivative', 'power rule'],
  'Trigonometric Derivatives & Integrals': ['derivative of sine', 'derivative of cosine'],
  'Product and quotient rules': ['product rule of exponents', 'quotient rule of exponents'],
  'Matrix multiplication compatibility': ['multiply matrices'],
  '2×2 determinant': ['matrix determinant', 'determinant of a 2x2 matrix'],
  '2×2 inverse': ['inverse matrix'],
  'Partial-fraction decomposition': ['integration by partial fractions', 'partial fractions'],
  'Law of Sines': ['sine rule'],
  'Law of Cosines': ['cosine rule'],
  'Work-Energy Theorem & Conservation of Energy': ['kinetic energy', 'potential energy'],
  'Arithmetic Progression (AP)': ['arithmetic sequence', 'arithmetic series sum'],
  'Geometric Progression (GP & Infinite Sum)': ['geometric sequence', 'geometric series sum'],
  'Product, quotient and chain rules': ['chain rule'],
  'Product & Quotient Rules': ['product rule', 'quotient rule'],
  'Chain Rule (Composite Differentiation)': ['chain rule'],
  'Pythagorean Trigonometric Identities': ['Pythagorean identity'],
  'Pythagorean theorem and converse': ['Pythagorean theorem'],
  'Six Trigonometric Ratios': ['sohcahtoa', 'trig ratios'],
  'Unit-Circle Definitions': ['unit circle'],
  'Distance and midpoint': ['distance formula', 'distance between two points'],
  'Area and circumference of a circle': ['circle'],
  'Standard circle equation': ['circle equation'],
  'Circular cylinder volume': ['cylinder volume'],
  'Closed right cylinder total area': ['cylinder surface area'],
  'Closed right cone total area': ['cone surface area'],
  "Ohm's Law & Electrical Power Relations": ['voltage across a resistor', 'resistor power', 'current through a resistor'],
  'Parallel Impedance / Resistance Isolation': ['parallel resistors', 'parallel resistance'],
  'Capacitive & Inductive Stored Energy': ['capacitor energy', 'inductor energy'],
  'RC & RL Transient Time Constants': ['RC time constant', 'RL time constant'],
  'RC and RL first-order transients': ['RC time constant', 'RC circuit'],
  'LC Resonant Frequency Parameter Isolation': ['LC resonance', 'resonant frequency'],
  'Voltage Standing Wave Ratio (VSWR) & Reflection Coefficient': ['SWR'],
  'Nyquist Minimum Sampling Rate & Interval': ['Nyquist rate', 'sampling theorem'],
  "Carson's Rule for FM Transmission Bandwidth": ['FM bandwidth', 'frequency modulation bandwidth'],
  'Uniformly Accelerated Kinematics (SUVAT)': ['constant acceleration', 'equations of motion'],
};

const filler = new Set(('a an the i my we you me of on in and to or for by at from is are do does can could should would ' +
  'how what when where why which it this that its with about use using apply find compute calculate solve give get tell ' +
  'please explain define describe summarize show review teach help need want common board exam ece lesson topic formula ' +
  'formulas example examples worked step steps trap traps mistake mistakes quick').split(' '));

function terms(text: string) {
  const words: string[] = text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/['’]s\b/g, '').replace(/['’]/g, '')
    .replace(/\bop(?:erational)?[ -]?amp(?:lifier)?s?\b/g, 'opamp')
    .replace(/\bnon[ -]?inverting\b/g, 'noninverting')
    .replace(/\bsin\b/g, 'sine').replace(/\bcos\b/g, 'cosine')
    .replace(/\b(?:difference between|compare|versus|vs|between)\b/g, '')
    .replace(/\b2nd\b/g, 'second').replace(/\b1st\b/g, 'first')
    .replace(/\btrig\b/g, 'trigonometric').replace(/\bmatrices\b/g, 'matrix')
    .match(/[a-z0-9]+/g) ?? [];
  return [...new Set(words.filter(w => w.length > 1 && !filler.has(w))
    .map(w => w.replace(/ies$/, 'y').replace(/([^sui])s$/, '$1')))];
}

const index = studyEntries.map(entry => ({
  entry,
  names: [entry.title, ...(entry.aliases ?? []), ...(aliases[entry.title] ?? [])].map(terms),
  detail: new Set(terms([entry.concept, entry.condition, entry.source].join(' '))),
}));

const vague = new Set(['rule', 'law', 'power', 'equation', 'area', 'volume', 'work', 'distribution',
  'theorem', 'time', 'series', 'frequency', 'energy', 'rate', 'method', 'current', 'force', 'gain',
  'number', 'angle', 'value', 'function', 'line', 'point', 'test', 'form', 'system', 'model', 'change']);

function findEntry(text: string, wantExample: boolean): StudyEntry | undefined {
  const query = terms(text);
  if (!query.length || query.length > 40) return;
  let best: StudyEntry | undefined;
  let high = 0;
  for (const { entry, names, detail } of index) {
    for (const [i, name] of names.entries()) {
      const hits = query.filter(word => name.includes(word));
      if (!hits.length || (hits.length === 1 && (vague.has(hits[0]) || query.length > 1))) continue;
      const context = query.filter(word => !name.includes(word) && detail.has(word)).length;
      if ((hits.length + context) / query.length < 0.6) continue;
      // Prefer complete, specific titles. A shared incidental word in the body
      // can disambiguate a title but cannot select an answer on its own.
      const exactTitle = i === 0 && name.length === query.length && name.every((word, j) => word === query[j]);
      const score = (exactTitle ? 3 : 0) + hits.length * 5 + context * 2 + hits.length / name.length * 3
        + (wantExample && entry.example ? 1 : 0);
      if (score > high) {
        high = score;
        best = entry;
      }
    }
  }
  return best;
}

const noMatch = 'I couldn’t find a close match in the offline lessons or formulas. Try a specific topic such as **Bayes’ theorem**, **integration by parts**, **RC time constant**, or **law of cosines**. You can also use lesson search.';

function answer(entry: StudyEntry, wantExample: boolean, wantFormula: boolean) {
  const parts = ['### ' + entry.title];
  const example = entry.example;
  if (wantExample && example) {
    parts.push('**Worked example**', example.problem, ...example.steps.map((step, i) => (i + 1) + '. ' + step), example.check);
  }
  if (!wantFormula && entry.concept) parts.push(entry.concept);
  for (const formula of entry.formulas?.slice(0, 3) ?? []) parts.push('$$' + formula + '$$');
  if (wantFormula && entry.concept) parts.push(entry.concept);
  if (entry.condition) parts.push(entry.condition);
  if (entry.trap && entry.trap !== entry.condition) parts.push('**Watch for** — ' + entry.trap);
  if (wantExample && !example) {
    parts.push('This entry has no worked example.');
  } else if (!wantExample && example) {
    parts.push('Ask “Show an example” for a worked problem.');
  }
  parts.push('**Source** · ' + entry.source);
  return parts.join('\n\n');
}

export function getBuiltInTutorReply(query: string, history: readonly { role: string; content: string }[] = []): string {
  const solution = solveNumericalProblem(query);
  if (solution) return solution;
  const wantExample = /\b(?:examples?|worked|step[ -]by[ -]step)\b/i.test(query);
  const wantFormula = /\bformulas?\b/i.test(query);
  let topic = query.trim();
  // Resolve short follow-ups from this conversation only, including after a reload.
  if (!terms(topic).length && (wantExample || wantFormula || /\b(?:trap|mistake)s?\b/i.test(topic))) {
    topic = [...history].reverse().find(m => m.role === 'user' && terms(m.content).length)?.content ?? '';
    if (wantFormula) {
      const previous = solveNumericalProblem(topic);
      if (previous?.includes('**Answer**')) return previous;
    }
  }
  topic = topic.match(/review the ECE Board exam topic "([^"]+)"/i)?.[1]
    ?? topic.match(/^Tutor me on (.+?)\. Focus on/i)?.[1]
    ?? topic.match(/^Teach me (.+?) for the ECE board exam/i)?.[1]
    ?? topic;
  const simple = topic.toLowerCase().replace(/^(?:(?:what is|explain|review|tell me about|the|give me|show me)\s+)+/, '').replace(/[?.!]+$/, '');
  const note = tutorNote(simple.replace(/^(?:an?|the) /, ''));
  if (note && (!wantExample || /ohm|shannon/.test(simple))) return note;
  if (wantExample && /quadratic formula/i.test(topic)) {
    return '### Quadratic formula\n\n**Worked example**\nSolve $2x^2-5x-3=0$.\n1. Substitute $a=2$, $b=-5$, and $c=-3$.\n2. The discriminant is $25+24=49$.\n3. $x=(5\\pm7)/4$ gives $3$ and $-1/2$.\n\n**Source** · Algebra · Quadratic Equations';
  }
  const match = findEntry(topic, wantExample);
  const comparison = topic.match(/(?:difference between|compare) (.+?) (?:and|with|to) (.+?)(?: in |[?.!]|$)/i)
    ?? topic.match(/^(.+?) (?:vs\.?|versus) (.+?)[?.!]?$/i);
  if (comparison) {
    const left = findEntry(comparison[1], false);
    const right = findEntry(comparison[2], false);
    if (left && right && left !== right && left.concept && right.concept) {
      return [left, right].map(e => '### ' + e.title + '\n' + e.concept + '\n\n**Source** · ' + e.source).join('\n\n');
    }
  }
  return match ? answer(match, wantExample, wantFormula) : note || noMatch;
}
