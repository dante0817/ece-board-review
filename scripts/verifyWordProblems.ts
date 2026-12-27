/** Run with npx tsx scripts/verifyWordProblems.ts. */
import assert from 'node:assert/strict';
import katex from 'katex';
import { getBuiltInTutorReply as reply } from '../shared/builtInTutor';

const cases: [string, string, ...string[]][] = [
  ['A 12 V source drives 2 resistors of 2 Ω and 4 Ω in series. Find power in the 2 Ω resistor.', '6 Ω', 'P = 4 × 2 = 8 W'],
  ['A 12 V battery powers a 6 Ω resistor for 30 minutes. How much charge flows?', '3600 C', 'Q = It = 2 × 1800'],
  ['12 V across 2 Ω and 4 Ω in series. Find current and power.', 'P = 24 W', 'R = 2 + 4 = 6 Ω', 'I = 12 / 6 = 2 A'],
  ['A 12 V battery supplies two resistors of 2 and 4 ohms in series for 5 minutes. Find energy.', '7200 J', '300 s', '2 Wh', 'P = 12 × 2'],
  ['A 9-volt supply feeds 1 kΩ and 2 kΩ in series. What is the voltage drop across each?', '0.003 A', '3 V', '6 V'],
  ['A 12 V source drives 6 and 3 kΩ in parallel. Find branch currents and total power.', '0.072 W', '2000 Ω', '0.002 A', '0.004 A'],
  ['V=12 R1=3 R2=6 in parallel. Find current and power', '72 W', 'I = 12 / 2 = 6 A'],
  ['A 24 V source powers a 12 Ω resistor. Find I and P.', '48 W', '24 / 12 = 2 A'],
  ['A 220 V appliance draws 500 mA for 2 h. How much energy is consumed?', '0.22 kWh', '0.5 A', '110 W', '792000 J'],
  ['A 100 µF capacitor charges from a 10 V supply through 1 kΩ. Find its voltage after 100 ms.', '6.321205588 V', '0.1 s', '0.001997882004 J'],
  ['A 10 µF capacitor at 5 V discharges through 2 kΩ for 20 ms. Find the remaining voltage.', '1.839397206 V', '0.02 s', 'toward zero'],
  ['Inverting op-amp Rf=10 kΩ Rin=2 kΩ Vin=200 mV. Find gain and output.', '-1 V', '-5 V/V', '0.2 V'],
  ['Non-inverting op-amp Rf=9 kΩ R1=1 kΩ Vin=0.3 V. Find Vout.', '3 V', '10 V/V'],
  ['A 2 kg cart starts from rest under a 6 N net force for 4 s. Find speed, distance and kinetic energy.', '144 J', '3 m/s²', '12 m/s', '24 m'],
  ['A 500 g cart initially moves at 2 m/s and accelerates at 3 m/s^2 for 4 seconds. Find distance and final speed.', '32 m', '14 m/s', '49 J'],
  ['Two pumps fill a tank separately in 4 and 6 hours. How long together?', '144 min', '1/4 + 1/6', '2.4 h'],
  ['One person can do the job in 30 minutes, another in 1 hour. How long if both work together?', '20 min', '3 jobs per hour'],
  ['Mix 2 L of 10% solution with 3 L of 30% solution. Find concentration.', '22% in 5 L', '1.1 L'],
  ['Combine 500 mL of 20 percent solution and 1.5 liters of 40 percent solution.', '35% in 2 L', '0.5 L'],
  ['A cylindrical tank has diameter 2 m and height 300 cm. How many liters at 50% full?', '4712.38898 L', '9424.777961 L', '9.424777961 m³'],
  ['A cylindrical tank has height 1 m and radius 50 cm. Find capacity in liters.', '785.3981634 L', '0.5 m'],
  ['For a 4 kHz signal at Nyquist with 8 bits/sample, find the PCM bit rate.', '64 kb/s', '8000 samples/s', '8000 × 8'],
  ['A 3 kHz audio signal uses 10-bit PCM at Nyquist for 1 minute. How many bytes?', '450000 bytes', '6000 samples/s', '60 kb/s'],
];
for (const [prompt, answer, ...steps] of cases) {
  const text = reply(prompt);
  const headline = text.split('\n').find(line => line.startsWith('**Answer**'));
  assert.ok(headline?.includes(answer) && steps.every(s => text.includes(s)), prompt + '\n' + text);
  assert.match(text, /^1\. .+[\s\S]+^2\. .+[\s\S]+^3\. .+[\s\S]+\*\*Source\*\*/m);
  const formulas = [...text.matchAll(/^\$\$(.+)\$\$$/gm)];
  assert.ok(formulas.length, prompt);
  for (const [, math] of formulas) katex.renderToString(math, {throwOnError: true, strict: false});
  assert.doesNotMatch(text, /NaN|Infinity|undefined/);
}

const invalid = [
  'A 12 V source drives 2 Ω and 4 Ω in series. Find power in the 8 Ω resistor.',
  'A 12 V source drives 3 resistors of 2 Ω and 4 Ω in series. Find current.',
  'A capacitor of 10 uF is initially charged to 10 V and connected to a 100 kΩ resistor. Find voltage after 1 s.',
  '12 V across 2 Ω and 4 Ω in series and parallel. Find the current.',
  '12 V across 2 Ω and 4 Ω in series for -2 hours. Find energy.',
  'A battery powers 2 Ω and 4 Ω in series. Find current and power.',
  '12 V across 2 Ω and 4 Ω. Find current and power.',
  '12 V through 0 Ω and 4 Ω in parallel. Find current.',
  'V=12V R1=2Ω R1=4Ω in series. Find current.',
  'A 12 V appliance draws 2 A for 5 hours. Find the cost.',
  '12 V across 6 Ω. Find power and energy.',
  'A capacitor charges from 5 V through 1 kΩ for 10 ms. Find the voltage.',
  'An RC circuit has 10 µF, 1 kΩ and 10 V. Find capacitor voltage after 1 ms.',
  'Inverting op-amp Rf=10 kΩ Rin=2 kΩ. Find output voltage.',
  'Non-inverting op-amp Rf=9 kΩ R1=1 kΩ Vin=0.3 V and supply 5 V. Find Vout.',
  'A 2 kg cart experiences 6 N net force for 4 seconds. Find distance.',
  'A 2 kg cart starts from rest at 3 m/s and accelerates at 2 m/s² for 4 s.',
  'Two pipes fill a tank in 2 hours and 0 hours. How long together?',
  'A pipe fills a tank in 2 hours and a drain empties it in 4 hours. How long together?',
  'Mix 1 L of 150% solution with 2 L of 10% solution.',
  'Mix 1 L of 30% solution with 2 L of another solution.',
  'A cylindrical tank has height 1 m and diameter 2 m. How many liters at 110% full?',
  'PCM at Nyquist for 4 kHz with 1.5 bits per sample.',
  'Stereo PCM at Nyquist for 4 kHz with 8 bits per sample.',
];
for (const prompt of invalid) {
  const text = reply(prompt);
  assert.match(text, /Check the inputs/, prompt + '\n' + text);
  assert.doesNotMatch(text, /\*\*Answer\*\*|NaN|Infinity/);
}
const previous = [{role: 'user', content: cases[1][0]}];
assert.equal(reply('What’s the formula?', previous), reply(previous[0].content));
console.log(`PASS ${cases.length} word problems, ${invalid.length} input checks, formula rendering and follow-up.`);
