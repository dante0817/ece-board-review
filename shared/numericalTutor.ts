import { solveWordProblem } from './tutorWordProblems';
import { byUnit, describe, fmt, InputProblem, readGivens, requireInput, type Given } from './tutorQuantities';
import { solveCoordinates, solveEquation, solveGeometry, solveStatistics, studyFormula, type Solution } from './tutorMath';

const help = `### Solve a numerical problem offline

Include the values and units in one message. Try a multi-step word problem.

- A 12 V battery powers 2 Ω and 4 Ω in series for 5 minutes. Find current, power and energy.
- A 100 µF capacitor charges through 1 kΩ from 10 V. Find its voltage after 100 ms.
- Inverting op-amp with Rf=10 kΩ, Rin=2 kΩ and Vin=200 mV. Find gain and output.
- A 2 kg cart starts from rest under a 6 N net force for 4 s. Find speed and distance.
- Two pumps fill a tank separately in 4 and 6 hours. How long together?
- Mix 2 L of 10% solution with 3 L of 30% solution. Find the concentration.
- A cylindrical tank has diameter 2 m and height 3 m. How many liters at 50% full?
- For a 4 kHz signal at Nyquist with 8 bits per sample, find the PCM bit rate.

Or try a single calculation.

- Find current with 12 V across 4 kΩ
- Find power for I=2 A and R=6 Ω
- Voltage divider Vin=9 V, R1=1 kΩ, R2=2 kΩ
- RC time constant R=10 kΩ, C=47 µF
- LC resonant frequency L=5 mH, C=100 nF
- Shannon capacity B=3 kHz, SNR=30 dB
- Solve 2x² − 5x − 3 = 0
- Volume of a cylinder with radius 3 cm and height 10 cm
- Force for mass 4 kg and acceleration 3 m/s²
- Sample standard deviation of 2, 4, 6

I can also explain a lesson or show a worked example.`;

function scaled(value: number, unit: string) {
  const magnitude = Math.abs(Number(fmt(value)));
  const prefix = [[1e9,'G'], [1e6,'M'], [1e3,'k'], [1,''], [1e-3,'m'], [1e-6,'µ'], [1e-9,'n'], [1e-12,'p']] as const;
  const scale = prefix.find(([factor]) => magnitude >= factor);
  const base = fmt(value) + ' ' + unit;
  return unit === 'kg' || unit.includes('/') || !scale || scale[0] === 1 ? base : `${base} (${fmt(value / scale[0])} ${scale[1]}${unit})`;
}

const circuitHint = 'Give two different quantities, such as “Find current with V=12 V and R=6 Ω”. Use V for voltage, I for current and R for resistance.';
const rcHint = 'Give a positive resistance and a capacitance for RC or an inductance for RL, such as R=10 kΩ, C=47 µF.';

function engineering(text: string, given: Given[]): Solution {
  const steps = [`Read the inputs in base units. ${describe(given)}.`];
  function solve(reference: string, symbol: string, calculation: string, value: number, unit: string, formulaPart = 0): Solution {
    const sign = Number(fmt(value)) === value ? '=' : '≈';
    return { reference, formulaPart, steps: [...steps, calculation], answer: `${symbol} ${sign} ${scaled(value, unit)}` };
  }

  if (/\b(?:shannon|channel capacity|snr)\b/i.test(text)) {
    const hint = 'Give bandwidth in Hz and a signal-to-noise ratio, such as B=3 kHz, SNR=30 dB or SNR=1000 (linear).';
    const bandwidth = given.find(g => g.unit === 'Hz' || ['b','bandwidth'].includes(g.label));
    const signal = given.find(g => g.unit === 'dB' || g.label === 'snr' || g.label.includes('noise'));
    requireInput(given.length === 2 && bandwidth && signal && bandwidth !== signal && (!bandwidth.unit || bandwidth.unit === 'Hz') &&
      (!signal.unit || signal.unit === 'dB') && bandwidth.value > 0 && /capacity|shannon|hartley/i.test(text), hint);
    const ratio = signal.unit === 'dB' ? 10 ** (signal.value / 10) : signal.value;
    requireInput(Number.isFinite(ratio) && ratio >= 0 && (signal.unit !== 'dB' || ratio !== 0),
      'Use a nonnegative linear SNR or a dB value within numerical range.');
    steps.push(signal.unit === 'dB'
      ? `Convert dB to a power ratio. S/N = 10^(${fmt(signal.value)} / 10) ≈ ${fmt(ratio)}.`
      : `Use the supplied linear power ratio S/N = ${fmt(ratio)}.`);
    return solve('Shannon-Hartley Channel Capacity Limit', 'C', `Use bandwidth in Hz. C = ${fmt(bandwidth.value)} × log₂(1 + ${fmt(ratio)}).`,
      bandwidth.value * (Math.log1p(ratio) / Math.LN2), 'bps');
  }
  if (/nyquist|sampling rate/i.test(text)) {
    const f = byUnit(given, ['Hz'], 'Give the highest frequency in Hz.').get('Hz');
    requireInput(f && f > 0 && !/noise|interval/i.test(text), 'For the Nyquist sampling rate, give one positive maximum frequency in Hz.');
    return solve('Nyquist Minimum Sampling Rate & Interval', 'Minimum sampling rate',
      `For a bandlimited baseband signal, double the highest frequency. 2 × ${fmt(f)} Hz.`, 2*f, 'Hz');
  }
  if (/kinetic energy/i.test(text)) {
    const hint = 'For kinetic energy, give mass in kg and speed in m/s.';
    const inputs = byUnit(given, ['kg','m/s'], hint);
    const mass = inputs.get('kg'), speed = inputs.get('m/s');
    requireInput(mass && mass > 0 && speed != null, hint);
    return solve('Work-Energy Theorem & Conservation of Energy', 'KE',
      `Square the speed and multiply by half the mass. KE = ½ × ${fmt(mass)} × (${fmt(speed)})².`, mass*speed**2/2, 'J', 1);
  }
  if (/\b(?:force|newton|acceleration|mass)\b|m\/s[²^2]|\bkg\b/i.test(text)) {
    const hint = 'Use two of net force (N), mass (kg) and acceleration (m/s²). The mass must be positive.';
    const inputs = byUnit(given, ['kg','m/s²','N'], hint);
    const m = inputs.get('kg'), a = inputs.get('m/s²'), f = inputs.get('N');
    const ref = "Newton's Second Law & Linear Momentum";
    requireInput(inputs.size === 2 && (m == null || m > 0) && !/friction|gravity|electrostatic|centripetal/i.test(text), hint);
    if (m != null && a != null) return solve(ref, 'F', `Multiply mass by acceleration. F = ${fmt(m)} × (${fmt(a)}).`, m*a, 'N');
    if (m != null && f != null) return solve(ref, 'a', `Divide net force by mass. a = ${fmt(f)} / ${fmt(m)}.`, f/m, 'm/s²');
    requireInput(a && f && f/a > 0, hint);
    return solve(ref, 'm', `Divide net force by acceleration. m = ${fmt(f)} / (${fmt(a)}).`, f/a, 'kg');
  }

  if (/op[ -]?amp|operational amplifier/i.test(text)) {
    const hint = 'For an ideal inverting or non-inverting amplifier give Rf and Rin. Include Vin to get the output. Try “Inverting op-amp Rf=10 kΩ, Rin=2 kΩ, Vin=200 mV”.';
    const rf = given.find(g => g.label === 'rf');
    const rin = given.find(g => ['rin','r1'].includes(g.label));
    const vin = given.find(g => ['vin','v','voltage'].includes(g.label) || g.unit === 'V');
    requireInput(rf && rin && [rf, rin].every(g => g.value > 0 && (!g.unit || g.unit === 'Ω')) &&
      (vin ? given.length === 3 && (!vin.unit || vin.unit === 'V') && (!vin.label || ['vin','v','voltage'].includes(vin.label))
        : given.length === 2 && !/output|v_?out/i.test(text)) &&
      /inverting/i.test(text) && !/saturat|clip|supply|rails|bandwidth|v_?out\s*=\s*[-+.\d]/i.test(text), hint);
    const nonInverting = /non[ -]?inverting/i.test(text);
    const ratio = rf.value / rin.value;
    const gain = nonInverting ? 1 + ratio : -ratio;
    steps.push(`Assume ideal linear operation with negative feedback. Rf / Rin = ${fmt(rf.value)} / ${fmt(rin.value)} ≈ ${fmt(ratio)}.`);
    const solution = solve('Inverting & Non-Inverting Op-Amp Closed Loop Gain', 'Gain',
      nonInverting ? `For non-inverting gain, add 1 to ${fmt(ratio)}.` : `For inverting gain, negate this ratio.`,
      gain, 'V/V', nonInverting ? 0 : 1);
    if (vin) {
      const output = gain * vin.value;
      solution.steps.push(`Multiply gain by the input voltage. Vout = ${fmt(gain)} × (${fmt(vin.value)}) ≈ ${fmt(output)} V.`);
      solution.answer += ' · Vout ≈ ' + scaled(output, 'V');
    }
    return solution;
  }
  if (/\bbjt\b|collector current/i.test(text)) {
    const beta = given.find(g => ['beta','β'].includes(g.label) && !g.unit);
    const base = given.find(g => ['ib','base current'].includes(g.label) || g.unit === 'A');
    requireInput(given.length === 2 && beta && beta.value > 0 && base && base.value >= 0 &&
      (!base.unit || base.unit === 'A') && !/saturat|emitter|transconductance/i.test(text),
      'For forward-active collector current, give β and base current. Try “BJT collector current beta=100, IB=20 µA”.');
    return solve('BJT Active Mode Current & Transconductance', 'IC',
      `Assume forward-active operation. Multiply β by IB. IC = ${fmt(beta.value)} × ${fmt(base.value)}.`,
      beta.value * base.value, 'A', 1);
  }
  if (/voltage divider|v_?out/i.test(text)) {
    const hint = 'For an unloaded divider give Vin, R1 (top) and R2 (bottom), such as Vin=12 V, R1=2 kΩ, R2=4 kΩ.';
    const first = given.find(g => g.label === 'r1'), second = given.find(g => g.label === 'r2');
    const input = given.find(g => ['vin','v','voltage'].includes(g.label) || g.unit === 'V');
    requireInput(given.length === 3 && first && second && input && (!input.unit || input.unit === 'V') &&
      [first, second].every(g => g.value > 0 && (!g.unit || g.unit === 'Ω')) && !/\b(?:loaded|load|rl)\b/i.test(text), hint);
    const r1 = first.value, r2 = second.value;
    steps.push(`Assume an unloaded output across R2. The divider fraction is ${fmt(r2)} / (${fmt(r1)} + ${fmt(r2)}) ≈ ${fmt(r2/(r1+r2))}.`);
    return solve('Loaded / Unloaded Voltage Divider Ratio', 'Vout', `Multiply the input voltage by the fraction. Vout = ${fmt(input.value)} × ${fmt(r2)} / ${fmt(r1+r2)}.`, input.value*r2/(r1+r2), 'V');
  }
  if (/\bseries\b/i.test(text) && !/parallel/i.test(text)) {
    requireInput(given.length >= 2 && given.length <= 10 &&
      given.every(g => g.value > 0 && (g.unit === 'Ω' || (!g.unit && /^r[123]$/.test(g.label)))) &&
      !/capacitor|inductor|voltage|current|power/i.test(text), 'For series resistance, give each resistance in Ω, such as 2 Ω and 4 Ω in series.');
    steps.push('The same current passes through every resistor. Add the voltage drops and divide by the common current to get the sum of resistances.');
    return solve("Ohm's Law & Electrical Power Relations", 'Series resistance',
      'R = ' + given.map(g => fmt(g.value)).join(' + ') + '.', given.reduce((sum,g) => sum + g.value, 0), 'Ω');
  }
  if (/parallel/i.test(text)) {
    const hint = 'Give two positive resistances in parallel, such as 6 Ω and 3 Ω.';
    requireInput(given.length === 2 && given.every(g => g.value > 0 && (g.unit === 'Ω' || (!g.unit && /^r[12]$/.test(g.label)))) &&
      !/capacitor|inductor|series|current|power|voltage/i.test(text), hint);
    const [a,b] = given.map(g => g.value);
    steps.push('For two resistors, use the product over the sum. The equivalent resistance will be smaller than either branch.');
    return solve('Parallel Impedance / Resistance Isolation', 'R', `R = (${fmt(a)} × ${fmt(b)}) / (${fmt(a)} + ${fmt(b)}) = ${fmt(a*b)} / ${fmt(a+b)}.`, a*b/(a+b), 'Ω');
  }
  if (/\bLC\b|resonan/i.test(text)) {
    const hint = 'For ideal LC resonance, give positive inductance and capacitance, such as L=10 mH, C=1 µF.';
    const inputs = byUnit(given, ['F','H'], hint);
    const c = inputs.get('F'), l = inputs.get('H');
    requireInput(c && l && c > 0 && l > 0 && !/bandwidth|quality factor/i.test(text), hint);
    steps.push(`Multiply L and C, then take the square root. √(${fmt(l)} × ${fmt(c)}) ≈ ${fmt(Math.sqrt(l*c))} s.`);
    return solve('LC Resonant Frequency Parameter Isolation', 'f', `For ideal resonance, f = 1 / (2π × ${fmt(Math.sqrt(l*c))}).`, 1/(2*Math.PI*Math.sqrt(l*c)), 'Hz');
  }
  if (/\b(?:rc|rl)\b|time constant|τ/i.test(text) || (given.some(g => g.unit === 'Ω') && given.some(g => ['F','H'].includes(g.unit)))) {
    const inputs = byUnit(given, ['Ω','F','H'], rcHint);
    const r = inputs.get('Ω'), c = inputs.get('F'), l = inputs.get('H');
    requireInput(r && r > 0 && inputs.size === 2 && !/frequency|cutoff|power|voltage|current|energy/i.test(text), rcHint);
    const ref = 'RC & RL Transient Time Constants';
    if (c && c > 0 && !/\brl\b/i.test(text)) {
      return solve(ref, 'τ', `For RC, multiply resistance by capacitance. τ = ${fmt(r)} × ${fmt(c)}.`, r*c, 's');
    }
    requireInput(l && l > 0 && !/\brc\b/i.test(text), rcHint);
    return solve(ref, 'τ', `For RL, divide inductance by resistance. τ = ${fmt(l)} / ${fmt(r)}.`, l/r, 's', 1);
  }
  if (/\benergy\b/i.test(text)) {
    const hint = 'For stored energy use C and V for a capacitor, or L and I for an inductor.';
    const inputs = byUnit(given, ['F','V','H','A'], hint);
    const c = inputs.get('F'), v = inputs.get('V'), l = inputs.get('H'), i = inputs.get('A');
    const ref = 'Capacitive & Inductive Stored Energy';
    requireInput(inputs.size === 2, hint);
    if (c && c > 0 && v != null) return solve(ref, 'Energy', `Square the voltage. E = ½ × ${fmt(c)} × (${fmt(v)})².`, c*v*v/2, 'J');
    requireInput(l && l > 0 && i != null, hint);
    return solve(ref, 'Energy', `Square the current. E = ½ × ${fmt(l)} × (${fmt(i)})².`, l*i*i/2, 'J', 1);
  }

  requireInput(!/frequency|impedance|reactance|diode|capacitor|inductor|transistor|battery life|gain|phase|mesh|transformer/i.test(text),
    'For Ohm’s law use a single resistive load. For other topics, ask “What can you solve?”.');
  const ref = "Ohm's Law & Electrical Power Relations";
  const inputs = byUnit(given, ['V','A','Ω','W'], circuitHint);
  const request = text.match(/\b(?:find|calculate|determine|solve for|what(?: is|'s)?|how much)\s+(?:the\s+)?(current|voltage|resistance|power|[virp])\b(?!\s*=\s*\d)/i)?.[1]
    ?? text.match(/\b([virp])\s*=\s*\?/i)?.[1];
  const target = request?.toLowerCase();
  const wantsCurrent = target === 'i' || target === 'current';
  const wantsVoltage = target === 'v' || target === 'voltage';
  const wantsResistance = target === 'r' || target === 'resistance';
  const v = inputs.get('V'), i = inputs.get('A'), r = inputs.get('Ω');
  requireInput(inputs.size === 2, circuitHint);
  requireInput(r == null || r > 0, 'Resistance must be positive for this calculation. Check the resistance and its units.');
  requireInput(!(wantsCurrent && i != null || wantsVoltage && v != null || wantsResistance && r != null),
    'That quantity was already supplied. Check the unknown and give the other two quantities.');
  const p = inputs.get('W');
  if (p != null) {
    const hint = 'For a passive resistor, specify the unknown and supply positive power plus voltage, current or resistance.';
    requireInput(p > 0, hint);
    if (v && wantsCurrent) return solve(ref, 'I', `Rearrange P = VI. I = ${fmt(p)} / (${fmt(v)}).`, p/v, 'A', 1);
    if (i && wantsVoltage) return solve(ref, 'V', `Rearrange P = VI. V = ${fmt(p)} / (${fmt(i)}).`, p/i, 'V', 1);
    if (v && wantsResistance) return solve(ref, 'R', `Rearrange P = V²/R. R = (${fmt(v)})² / ${fmt(p)}.`, v*v/p, 'Ω', 1);
    if (i && wantsResistance) return solve(ref, 'R', `Rearrange P = I²R. R = ${fmt(p)} / (${fmt(i)})².`, p/(i*i), 'Ω', 1);
    if (r && wantsCurrent) return solve(ref, '|I|', `Take the positive magnitude. |I| = √(${fmt(p)} / ${fmt(r)}).`, Math.sqrt(p/r), 'A', 1);
    if (r && wantsVoltage) return solve(ref, '|V|', `Take the positive magnitude. |V| = √(${fmt(p)} × ${fmt(r)}).`, Math.sqrt(p*r), 'V', 1);
    throw new InputProblem(hint);
  }
  const power = target === 'p' || /\b(?:power|watts?|wattage)\b/i.test(text);
  if (v != null && r != null) {
    if (power) return solve(ref, 'P', `Use I = V/R in P = VI. P = (${fmt(v)})² / ${fmt(r)}.`, v*v/r, 'W', 1);
    return solve(ref, 'I', `Divide both sides by R. I = V/R = ${fmt(v)} / ${fmt(r)}.`, v/r, 'A');
  }
  if (i != null && r != null) {
    if (power) return solve(ref, 'P', `Use V = IR in P = VI. P = (${fmt(i)})² × ${fmt(r)}.`, i*i*r, 'W', 1);
    return solve(ref, 'V', `Multiply current by resistance. V = ${fmt(i)} × ${fmt(r)}.`, i*r, 'V');
  }
  requireInput(v != null && i != null, circuitHint);
  if (power) return solve(ref, 'P', `Multiply voltage by current. P = ${fmt(v)} × (${fmt(i)}).`, v*i, 'W', 1);
  requireInput(i !== 0, 'Current is zero. V/I cannot determine a finite resistance. Check the current.');
  requireInput(v/i >= 0, 'For a passive resistor, use consistent reference directions for voltage and current.');
  return solve(ref, 'R', `Divide both sides by current. R = V/I = ${fmt(v)} / (${fmt(i)}).`, v/i, 'Ω');
}

function render(solution: Solution) {
  const { entry, formula } = studyFormula(solution.reference, solution.formulaPart);
  const [first, ...rest] = solution.steps;
  return [
    '### ' + entry.title,
    '**Answer** · ' + solution.answer,
    '1. ' + first,
    '2. Apply the formula.',
    '$$' + formula + '$$',
    ...rest.map((step, i) => (i + 3) + '. ' + step),
    '**Source** · ' + entry.source,
  ].join('\n\n');
}

export function solveNumericalProblem(query: string): string | undefined {
  if (/^(?:what (?:can you solve|problems can you solve)|numerical (?:help|problems)|solver help)\??$/i.test(query.trim())) return help;
  const text = query.trim().replace(/[−–]/g, '-').replace(/x²/gi, 'x^2').replace(/[?.!]+$/, '')
    .replace(/\s+step[ -]by[ -]step$/i, '');
  if (!/\d/.test(text)) return;
  const geometry = /\b(?:sphere|circle|cylinder|cone|rectangle|triangle|hypotenuse|pythagor\w*|heron|law of cosines?|cosine rule)\b|(?:area|perimeter).*square/i.test(text);
  const problem = /\b(?:solve|calculate|compute|evaluate|find|determine|given)\b|=|[ΩΩω°]|\d\s*(?:[kMGmunpµμ]?(?:ohms?|v|a|h|f|hz)|db|amps?|volts?|kg|cm|mm|m)\b/i.test(text);
  // Preserve titles such as 2×2 determinant, 3D distance and 30-60-90 triangles.
  if (/30-60-90|45-45-90|\b[23]d\b|\b2[×x]2\b/i.test(text) && !text.includes('=')) return;
  try {
    requireInput(text.length <= 600, 'Please enter one short numerical problem at a time.');
    const paired = /\b(?:series|parallel)\b/i.test(text)
      ? text.replace(/(\d)\s+and\s+([\d.]+)\s*([kMm]?(?:Ω|ohms?))/i, '$1 $3 and $2 $3')
      : text;
    const wordProblem = solveWordProblem(paired);
    if (wordProblem) return wordProblem;
    if (!problem && !geometry && !/\b(?:distance|slope|midpoint|mean|median|average|standard deviation|variance|combinations?|permutations?)\b|\d\s*(?:[cp]|choose)\s*\d/i.test(text)) return;
    requireInput(!/\b(?:current|power|resistance|voltage|area|volume|perimeter|circumference|slope|midpoint|distance)\s+(?:and|&)\s+(?:the\s+)?(?:current|power|resistance|voltage|area|volume|perimeter|circumference|slope|midpoint|distance)\b/i.test(text),
      'Please ask for one result at a time and include the given values in each question.');
    const math = solveEquation(text) ?? solveStatistics(text) ?? solveCoordinates(text);
    if (math) return render(math);
    const given = readGivens(paired);
    if (!given.length) return;
    if (geometry) return render(solveGeometry(text, given));
    if (/\b(?:electrical|ohm|resistor|current|resistance|voltage|power|rc|rl|lc|energy|snr|shannon|nyquist|mass|force|acceleration|newton|parallel|series|bjt|v_?out)\b|op[ -]?amp|operational amplifier|collector current|resonan|sampling rate|time constant|channel capacity|\b[vir]\s*=|τ/i.test(text)
      || given.some(g => ['V','A','Ω','kg','N'].includes(g.unit))) return render(engineering(text, given));
    return help;
  } catch (error) {
    if (!(error instanceof InputProblem)) throw error;
    return '### Check the inputs\n\n' + error.message + '\n\nAsk “What can you solve?” for supported examples.';
  }
}
