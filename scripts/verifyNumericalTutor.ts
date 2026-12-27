/** Run with npx tsx scripts/verifyNumericalTutor.ts. */
import assert from 'node:assert/strict';
import katex from 'katex';
import { getBuiltInTutorReply as reply } from '../shared/builtInTutor';

const cases: [string, string, string?][] = [
  ['Find I for 12 V and 6 Ω', '2 A', 'I = V/R = 12 / 6'],
  ['Find current 12 V and 6 Ω', '2 A'],
  ['Find current with 12 V across 4 kΩ', '3 mA', '4000 Ω'],
  ['What current flows through a 4-ohm resistor connected to 12 volts?', '3 A'],
  ['Find the voltage across a 330 ohm resistor carrying 20 mA', '6.6 V', '0.02 A'],
  ['V=12, I=0.25, find R', '48 Ω'],
  ['What is P for 12V and 3A?', '36 W'],
  ['Find power for I=2 A and R=6 Ω', '24 W'],
  ['Power for 12 V across 24 Ω', '6 W'],
  ['Find resistance given P=24W and V=12V', '6 Ω'],
  ['Find V if P=8 W and R=2 Ω', '4 V'],
  ['Find current with V=0 and R=6', '0 A'],
  ['Find current with V=1.5e1 V, R=3e3 Ω', '5 mA'],
  ['Find current with V=2V and R=1MΩ', '2 µA'],
  ['Find the resistance of 6 and 3 ohms in parallel', '2 Ω'],
  ['3 kΩ and 500 Ω in series', '3500 Ω'],
  ['Voltage divider R2=4 kΩ, R1=2 kΩ, Vin=12 V', '8 V', 'unloaded'],
  ['RC time constant R=10 kΩ, C=47 µF', '470 ms', '0.000047 F'],
  ['RL time constant R=10Ω and L=20mH', '2 ms'],
  ['LC resonant frequency L=5 mH, C=100 nF', '7117.625434 Hz'],
  ['Energy stored in a 100 μF capacitor at 10 V', '5 mJ'],
  ['Energy in a 10 mH inductor carrying 2 A', '20 mJ'],
  ['Non-inverting op amp gain Rf=10kΩ R1=5kΩ', '3 V/V'],
  ['Inverting op-amp gain Rf=10 kΩ Rin=2 kΩ', '-5 V/V'],
  ['BJT collector current β=100 and base current 10 microamps', '1 mA'],
  ['Shannon capacity B=3 kHz, SNR=30 dB', '29901.67878 bps', '1000'],
  ['Shannon capacity bandwidth 3 kHz SNR 1000', '29901.67878 bps'],
  ['Shannon capacity B=1 MHz, SNR=-10 dB', '137503.5237 bps'],
  ['Nyquist sampling rate of a 4 kHz signal', '8000 Hz'],
  ['Force for mass 4 kg and acceleration 3 m/s²', '12 N'],
  ['Find acceleration with F=24N m=6kg', '4 m/s²'],
  ['Kinetic energy of a 500 g mass at 4 m/s', '4 J'],
  ['Solve for x: 3x + 4 = 7x - 8', 'x = 3'],
  ['Solve 0.5x - 3 = 7', 'x = 20'],
  ['Solve 2x² − 5x − 3 = 0', 'x = -0.5 or x = 3', 'Δ = (-5)²'],
  ['Solve x^2+2x+1=0', 'x = -1 (repeated root)'],
  ['Quadratic a=1, b=0, c=4', '± 2i'],
  ['Find discriminant of x^2-4x+4=0', 'Δ = 0'],
  ['Solve x = x + 2', 'No solution'],
  ['Solve x - 1 = x - 1', 'All real x'],
  ['Area of circle with radius 5 cm', '78.53981634 cm²'],
  ['Circle circumference with diameter 10 m', '31.41592654 m', 'Halve'],
  ['Sphere volume r=3 cm', '113.0973355 cm³'],
  ['Volume of cylinder height=20 cm radius=1 m', '628318.5307 cm³'],
  ['Cone volume radius 3 height 4', '37.69911184 cubic units'],
  ['Triangle area with sides 3,4,5', '6 square units'],
  ['Find hypotenuse of right triangle with legs 3 and 4 cm', '5 cm'],
  ['Pythagorean theorem c=5 a=3', '4 units'],
  ['Law of cosines a=5, b=7, C=60°', '6.244997998 units'],
  ['Area of a square side 4', '16 square units'],
  ['Perimeter of rectangle 2 m by 3 m', '10 m'],
  ['distance between (1,2) and (4,6)', '5 units'],
  ['midpoint of (1,2) and (5,6)', '(3, 4)'],
  ['slope of (2,1) and (2,8)', 'Undefined slope'],
  ['mean of 1, 2, and 3', 'Mean = 2'],
  ['median of 9,1,4,6', 'Median = 5'],
  ['sample standard deviation of 2, 4, 6', 'deviation = 2'],
  ['sample variance of 2,4,6', 'variance = 4'],
  ['5C2', '5C2 = 10'],
  ['10 choose 3', '10C3 = 120'],
  ['permutations n=5 r=3', '5P3 = 60'],
];
for (const [question, answer, intermediate] of cases) {
  const text = reply(question);
  const line = text.split('\n').find(s => s.startsWith('**Answer**'));
  assert.ok(line?.includes(answer), question + '\n' + text);
  assert.ok(!intermediate || text.includes(intermediate), question);
  assert.match(text, /^1\. .+[\s\S]+^2\. .+[\s\S]+^3\. .+[\s\S]+\*\*Source\*\*/m, question);
  const formula = text.match(/^\$\$(.+)\$\$$/m)?.[1];
  assert.ok(formula, question);
  katex.renderToString(formula, {throwOnError: true, strict: false});
  assert.doesNotMatch(text, /NaN|Infinity|undefined units/);
}

const invalid = [
  'Find current with 12 V', 'V=12 V R=0 Ω', 'V=12V I=0A', 'V=12 A R=6 Ω',
  'R=3 V=12 bananas', 'V=12 V V=6 V R=1 Ω', 'Find I with R=5Ω and I=2A',
  'RC time constant with R=10 kΩ', 'RL time constant R=3 Ω C=2 µF',
  'Shannon capacity B=3kHz SNR=-5', 'LC resonance L=-1 H C=1 F',
  'Volume of sphere radius -5', 'Circle area with radius 5 feet', 'Area of triangle sides 1, 2, 3',
  'Solve (x+1)*2=8', 'Solve x^3 + 1 = 2', 'Solve x=2+3*4', 'Solve 2x = 4; alert(1)',
  'Solve x=1e999', 'Quadratic a=0 b=2 c=3', '4C5', '5P-1', 'Sample variance of 2',
];
for (const question of invalid) {
  const text = reply(question);
  assert.doesNotMatch(text, /\*\*Answer\*\*|NaN|Infinity/, question);
  assert.match(text, /Check the inputs|Solve a numerical problem offline|couldn’t find/, question);
}
const previous = [{ role: 'user', content: 'RC time constant R=10 kΩ, C=47 µF' }];
const repeated = reply('What’s the formula?', previous);
assert.match(repeated, /\\tau_\{RC\} = RC/);
assert.doesNotMatch(repeated, /\\tau_\{RL\}/);
for (const prompt of reply('What can you solve?').split('\n').filter(s => s.startsWith('- '))) {
  assert.match(reply(prompt.slice(2)), /\*\*Answer\*\*/, prompt);
}
console.log(`PASS ${cases.length} numerical solutions, ${invalid.length} invalid inputs, help prompts and formula rendering.`);
