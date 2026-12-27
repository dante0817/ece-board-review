import { lengthScale, studyFormula } from './tutorMath';
import { byUnit, describe, fmt, readGivens, requireInput, type Given } from './tutorQuantities';

// Keep all intermediate values numeric. Round only the substitutions the learner sees.
function result(value: number, unit: string) {
  const display = fmt(value);
  return `${Number(display) === value ? '=' : '≈'} ${display} ${unit}`;
}

function walkthrough(given: Given[]) {
  const sections: string[] = [];
  const sources = new Set<string>();
  let count = 0;
  function step(explanation: string, title?: string, part = 0) {
    sections.push(`${++count}. ${explanation}`);
    if (title) {
      const { entry, formula } = studyFormula(title, part);
      sections.push('$$' + formula + '$$');
      sources.add(entry.source);
    }
  }
  step(`Identify the givens. ${describe(given)}.`);
  function finish(title: string, ...answers: string[]) {
    return ['### ' + title, '**Answer** · ' + answers.join(' · '), ...sections,
      '**Source** · ' + [...sources].join(' · ')].join('\n\n');
  }
  return { step, finish, sources };
}

function resistors(text: string) {
  const series = /\bseries\b/i.test(text);
  const parallel = /\bparallel\b/i.test(text);
  const hint = 'Give a DC supply voltage and positive resistances. Specify series or parallel for multiple resistors. Try “12 V across 2 Ω and 4 Ω in series. Find current and power.”';
  const count = text.match(/\b(\d+)\s+resistors\b/i);
  const problem = count ? text.replace(count[0], 'resistors') : text;
  // A repeated value in "find the power in the 2 Ω resistor" identifies
  // an existing component. Never add it as another series resistor.
  const target = problem.match(/\b(?:find|what|calculate|determine|how much)\b.*?(?:in|of|by|across|through|on)\s+(?:the\s+)?([\d.]+\s*-?\s*[km]?(?:Ω|ohms?))/i);
  const reference = target && readGivens(problem.slice(0, target.index)).some(g => g.unit === 'Ω')
    ? readGivens(target[1])[0] : undefined;
  const given = readGivens(reference && target
    ? problem.replace(target[0], target[0].slice(0, -target[1].length)) : problem);
  const loads = given.filter(g => g.unit === 'Ω' || (!g.unit && /^(?:r[123]?|resistance)$/.test(g.label)));
  const supply = byUnit(given.filter(g => !loads.includes(g)), ['V', 'A', 's'], hint);
  const voltage = supply.get('V'), amps = supply.get('A'), time = supply.get('s');
  const labels = loads.map(g => g.label).filter(l => /^r\d$/.test(l));
  requireInput(!(series && parallel) && !/\b(?:ac|rms|impedance|capacitors?|inductors?|divider|efficiency|cost|battery life|mixed|bridge|internal|identical)\b/i.test(text)
    && (!count || Number(count[1]) === loads.length)
    && (!reference || loads.some(g => g.value === reference.value))
    && loads.every(g => g.value > 0 && (!g.label || /^(?:r[123]?|resistance)$/.test(g.label))) && new Set(labels).size === labels.length
    && (series || parallel ? loads.length >= 2 && loads.length <= (parallel ? 2 : 10) : loads.length <= 1)
    && voltage != null && voltage >= 0 && (loads.length ? amps == null : amps != null && amps >= 0), hint);
  requireInput(time != null ? time > 0 : !/energy|joules?|watt.hours?|kwh|charge|coulomb/i.test(text),
    'For energy or charge, include a positive duration, such as “12 V across 6 Ω for 5 minutes. Find the energy.”');
  const { step, finish, sources } = walkthrough(given);
  const ohm = "Ohm's Law & Electrical Power Relations";
  const rs = loads.map(g => g.value);
  let resistance = rs[0];
  const answers: string[] = [];
  if (series) {
    resistance = rs.reduce((total, r) => total + r, 0);
    step(`The same current flows through all series resistors. Add their resistances. R = ${rs.map(fmt).join(' + ')} ${result(resistance, 'Ω')}.`);
  } else if (parallel) {
    const [a,b] = rs;
    resistance = a*b/(a+b);
    step(`Both branches see the same voltage. Use the product over the sum. R = (${fmt(a)} × ${fmt(b)}) / (${fmt(a)} + ${fmt(b)}) ${result(resistance, 'Ω')}.`, 'Parallel Impedance / Resistance Isolation');
  }
  if (series || parallel) answers.push('R total ' + result(resistance, 'Ω'));
  const current = amps ?? voltage/resistance;
  if (loads.length) {
    step(`Divide the DC supply voltage by the total resistance. I = ${fmt(voltage)} / ${fmt(resistance)} ${result(current, 'A')}.`, ohm);
    answers.push('I ' + result(current, 'A'));
  }
  const power = voltage * current;
  step(`Multiply voltage by total current. P = ${fmt(voltage)} × ${fmt(current)} ${result(power, 'W')}.`, ohm, 1);
  answers.push('P ' + result(power, 'W'));
  if ((series || parallel) && (reference || /each|individual|branch|drop|\br[123]\b/i.test(text))) {
    for (const load of loads) {
      const r = load.value;
      const i = series ? current : voltage/r;
      const v = series ? current*r : voltage;
      const label = load.label ? load.label.toUpperCase() + ' ' : '';
      step(`For ${label}(${fmt(r)} Ω), ${series ? `V = ${fmt(i)} × ${fmt(r)} ${result(v, 'V')}` : `I = ${fmt(v)} / ${fmt(r)} ${result(i,'A')}`}. P = ${fmt(v)} × ${fmt(i)} ${result(v*i, 'W')}.`);
    }
  }
  if (time != null) {
    if (/charge|coulomb/i.test(text)) {
      const charge = current*time;
      step('For constant current, Q = It = ' + fmt(current) + ' × ' + fmt(time) + ' ' + result(charge, 'C') + '.');
      sources.add('Circuit Fundamentals · Charge');
      answers.push('Q ' + result(charge, 'C'));
    }
    const energy = power*time;
    step(`For constant power, E = Pt = ${fmt(power)} × ${fmt(time)} ${result(energy,'J')}. Divide joules by 3600 for watt-hours.`);
    sources.add('Physics for Engineers · Power');
    answers.push(`E ${result(energy,'J')} (${fmt(energy/3600)} Wh, ${fmt(energy/3.6e6)} kWh)`);
  }
  return finish(series ? 'Series circuit' : parallel ? 'Parallel circuit' : 'DC power', ...answers);
}

function transient(text: string, given: Given[]) {
  const hint = 'Specify charging from zero or discharging to zero. Give R, C, voltage and time. Try “A 100 µF capacitor charges from a 10 V supply through 1 kΩ. Find its voltage after 100 ms.”';
  const values = byUnit(given, ['Ω','F','V','s'], hint);
  const r = values.get('Ω'), c = values.get('F'), v = values.get('V'), t = values.get('s');
  const discharge = /discharg/i.test(text);
  requireInput(r && r > 0 && c && c > 0 && v != null && v >= 0 && t != null && t >= 0 &&
    (discharge || /uncharged|\bcharg(?:es|ing)\b|step input|switched on/i.test(text)) &&
    !(discharge && /uncharged|\bcharg(?:es|ing)\b/i.test(text)) &&
    !/parallel|frequency|initially charged.*\bcharg(?:es|ing)|(?:re|pre)charg|(?:find|what is|calculate) (?:the )?(?:time required|charge\b)|current/i.test(text), hint);
  const { step, finish } = walkthrough(given);
  const tau = r*c, ratio = t/tau;
  const vc = v * (discharge ? Math.exp(-ratio) : -Math.expm1(-ratio));
  const energy = c*vc**2/2;
  const ref = 'RC & RL Transient Time Constants';
  step(`Multiply resistance by capacitance. τ = ${fmt(r)} × ${fmt(c)} ${result(tau,'s')}.`, ref);
  step(`Count time constants. t/τ = ${fmt(t)} / ${fmt(tau)} ≈ ${fmt(ratio)}.`);
  if (discharge) {
    step(`Discharge from ${fmt(v)} V toward zero. Vc = ${fmt(v)} × exp(−${fmt(ratio)}) ${result(vc,'V')}.`, ref + ' & Exponential Response', 2);
  } else {
    step(`Assume an initially uncharged capacitor. Vc = ${fmt(v)} × (1 − exp(−${fmt(ratio)})) ${result(vc,'V')}.`, ref, 2);
  }
  step(`Use the capacitor voltage at this instant. E = ½ × ${fmt(c)} × ${fmt(vc)}² ${result(energy,'J')}.`, 'Capacitive & Inductive Stored Energy');
  return finish(discharge ? 'RC discharge' : 'RC charging', 'τ ' + result(tau,'s'), 'Vc ' + result(vc,'V'), 'E ' + result(energy,'J'));
}

function motion(text: string, given: Given[]) {
  const hint = 'Give a constant net force and mass, or a constant acceleration. Include elapsed time and initial velocity, or say “starts from rest”.';
  const values = byUnit(given, ['kg','N','m/s²','m/s','s'], hint);
  const mass = values.get('kg'), force = values.get('N'), accel = values.get('m/s²'), t = values.get('s');
  const rest = /\b(?:from rest|at rest|stationary|zero initial (?:speed|velocity))\b/i.test(text);
  const u = values.get('m/s') ?? (rest ? 0 : undefined);
  requireInput(t && t > 0 && u != null && (!rest || u === 0) && (mass == null || mass > 0)
    && (force != null ? mass && accel == null : accel != null) && (mass || !/energy|momentum/i.test(text))
    && !/\b(?:friction|incline|gravity|upward|downward|slows?|decelerat\w*|brakes?|stops?|then accelerates|momentum|work done|power)\b|final (?:speed|velocity)\s*(?:is|of|=)\s*\d/i.test(text), hint);
  const a = accel ?? force! / mass!;
  const velocity = u + a*t;
  const displacement = u*t + a*t*t/2;
  requireInput(u*velocity >= 0, 'This motion changes direction. Split it into two intervals at the turning point.');
  const { step, finish } = walkthrough(given);
  const ref = 'Uniformly Accelerated Kinematics (SUVAT)';
  if (force != null) step(`Divide net force by mass. a = ${fmt(force)} / ${fmt(mass!)} ${result(a,'m/s²')}.`, "Newton's Second Law & Linear Momentum");
  step(`For constant acceleration in a straight line, v = ${fmt(u)} + (${fmt(a)}) × ${fmt(t)} ${result(velocity,'m/s')}.`, ref);
  step(`Use the initial velocity for displacement. s = ${fmt(u)} × ${fmt(t)} + ½ × (${fmt(a)}) × ${fmt(t)}² ${result(displacement,'m')}.`, ref, 1);
  const answers = ['a ' + result(a,'m/s²'), 'v ' + result(velocity,'m/s'), 'Distance ' + result(Math.abs(displacement),'m')];
  if (mass != null) {
    const energy = mass*velocity**2/2;
    step(`Use the final speed. KE = ½ × ${fmt(mass)} × ${fmt(Math.abs(velocity))}² ${result(energy,'J')}.`, 'Work-Energy Theorem & Conservation of Energy', 1);
    answers.push('KE ' + result(energy,'J'));
  }
  return finish('Constant acceleration', ...answers);
}

function combinedWork(text: string, given: Given[]) {
  const hint = 'Give two separate completion times for the same job, starting together. Try “Two pumps fill a tank alone in 4 hours and 6 hours. How long together?”';
  requireInput(given.length === 2 && given.every(g => g.unit === 's' && g.value > 0) &&
    !/leak|drain|empt(?:y|ies)|later|before|head start|after|remaining|half|stops?|leaves?|alternat/i.test(text), hint);
  const { step, finish } = walkthrough(given);
  const [a,b] = given.map(g => g.value/3600);
  const rate = 1/a + 1/b;
  const hours = 1/rate;
  step(`For one job, divide by each solo time in hours. The rates are 1/${fmt(a)} ≈ ${fmt(1/a)} and 1/${fmt(b)} ≈ ${fmt(1/b)} jobs per hour.`);
  step(`Both work at constant rates from the start. Add their rates. 1/T = 1/${fmt(a)} + 1/${fmt(b)} ${result(rate,'jobs per hour')}.`, 'Work rate');
  step(`Divide one job by the combined rate. T = 1 / ${fmt(rate)} ${result(hours,'h')}. Multiply by 60 to convert to minutes.`);
  return finish('Working together', `T ${result(hours,'h')} (${fmt(hours*60)} min)`);
}

function mixture(text: string, given: Given[]) {
  const hint = 'Pair each liquid volume with its percentage. Try “Mix 2 L of 10% solution with 3 L of 30% solution. Find the final concentration.”';
  const liquids = given.filter(g => g.unit === 'L').map(g => g.value);
  const strengths = given.filter(g => g.unit === '%').map(g => g.value);
  requireInput(given.length === 4 && liquids.length === 2 && strengths.length === 2 &&
    given[0].unit !== given[1].unit && liquids.every(v => v > 0) && strengths.every(c => c >= 0 && c <= 100)
    && !/evaporat|removed?|by mass|by weight|density|withdraw/i.test(text), hint);
  const { step, finish } = walkthrough(given);
  const [a,b] = liquids, [x,y] = strengths;
  const solute = (a*x + b*y)/100, volume = a+b, percent = 100*solute/volume;
  step(`Assume volume percentages and additive volumes. Total volume = ${fmt(a)} + ${fmt(b)} ${result(volume,'L')}.`);
  step(`Conserve the solute. (${fmt(x)}/100) × ${fmt(a)} + (${fmt(y)}/100) × ${fmt(b)} ${result(solute,'L')}.`, 'Mixture balance');
  step(`Divide solute by total volume. 100 × ${fmt(solute)} / ${fmt(volume)} ${result(percent,'%')}.`);
  return finish('Mixture concentration', `${fmt(percent)}% in ${fmt(volume)} L`);
}

function tank(text: string, given: Given[]) {
  const hint = 'Label the radius or diameter and height with length units. For example, “A cylindrical tank has diameter 2 m and height 3 m. How many liters at 50% full?”';
  const base = given.find(g => /^(?:r|radius|d|diameter)$/.test(g.label));
  const height = given.find(g => /^(?:h|height)$/.test(g.label));
  const fill = given.find(g => g.unit === '%');
  requireInput(base && height && given.length === (fill ? 3 : 2) && [base,height].every(g => lengthScale[g.unit] && g.value > 0)
    && (!fill || (fill.value >= 0 && fill.value <= 100)) && !/empty|area|half|quarter|drain|leak|horizontal|per minute|per hour/i.test(text), hint);
  const { step, finish } = walkthrough(given);
  const diameter = base.label.startsWith('d');
  const size = base.value*lengthScale[base.unit], h = height.value*lengthScale[height.unit];
  const r = diameter ? size/2 : size;
  const volume = Math.PI*r*r*h, liters = 1000*volume;
  step(`Use meters. ${diameter ? `Halve the diameter. r = ${fmt(size)} / 2` : 'r'} ${result(r,'m')} and h ${result(h,'m')}.`);
  step(`Multiply the circular base area by height. V = π × ${fmt(r)}² × ${fmt(h)} ${result(volume,'m³')}.`, 'Circular cylinder volume');
  step(`Convert to liters. 1000 × ${fmt(volume)} ${result(liters,'L')}.`, 'Cubic-meter to liter conversion');
  const answers = ['Capacity ' + result(liters,'L')];
  if (fill) {
    const content = liters*fill.value/100;
    step(`Apply the filled fraction. ${fmt(liters)} × ${fmt(fill.value)}/100 ${result(content,'L')}.`);
    answers.push('Filled ' + result(content,'L'), 'Remaining ' + result(liters-content,'L'));
  }
  return finish('Cylindrical tank', ...answers);
}

function pcm(text: string, given: Given[]) {
  const hint = 'Give the highest signal frequency and whole bits per sample for one channel. Try “PCM at Nyquist for a 4 kHz signal with 8 bits per sample. Find the bit rate.”';
  const values = byUnit(given, ['Hz','bits','s'], hint);
  const f = values.get('Hz'), bits = values.get('bits'), t = values.get('s');
  requireInput(f && f > 0 && bits && bits > 0 && Number.isSafeInteger(bits) && (t == null || t > 0)
    && !/stereo|oversampl|sampled at \d|sampling (?:rate|frequency) (?:of |is |[=:] ?)?\d|compress|overhead|channels|twice (?:the )?nyquist/i.test(text), hint);
  const { step, finish, sources } = walkthrough(given);
  const rate = 2*f, bitRate = rate*bits;
  step(`Use the minimum Nyquist rate for a baseband signal. Double the highest frequency. 2 × ${fmt(f)} ${result(rate,'Hz')}.`, 'Nyquist Minimum Sampling Rate & Interval');
  step(`For one raw PCM channel, multiply samples per second by bits per sample. Rb = fs × n = ${fmt(rate)} × ${fmt(bits)} ${result(bitRate,'bit/s')}.`);
  sources.add('Digital Communications · PCM bit rate');
  const answers = [`${fmt(rate)} samples/s`, `${fmt(bitRate)} bit/s (${fmt(bitRate/1000)} kb/s)`];
  if (t != null) {
    const size = bitRate*t;
    step(`Multiply by duration. ${fmt(bitRate)} × ${fmt(t)} ${result(size,'bits')}. Divide by 8 for bytes.`);
    answers.push(`${fmt(size)} bits (${fmt(size/8)} bytes)`);
  }
  return finish('Nyquist sampling and PCM', ...answers);
}

// Match a supported situation before reading its measurements. Leave one-step
// questions and requests for lesson titles to the ordinary tutor.
export function solveWordProblem(text: string): string | undefined {
  const timed = /\d\s*(?:[µμum]?s|secs?|(?:micro|milli)?seconds?|mins?|minutes?|h|hrs?|hours?)\b/i.test(text);
  const normalized = text.replace(/(\d)\s*h\b/g, '$1 hours');
  if (/\b(?:together|both|jointly|combined rate|working simultaneously)\b/i.test(text) &&
      /job|work|alone|pipe|pump|tap|tank|fill|finish|complete/i.test(text) && timed) {
    const times = normalized.replace(/(\d)\s+and\s+([\d.]+)\s*(hours?|hrs?|min(?:utes?)?s?|seconds?|secs?|s)\b/i,'$1 $3 and $2 $3');
    return combinedWork(text, readGivens(times));
  }
  if (/mix|solution|concentration|blend/i.test(text) && /%|percent/i.test(text)) return mixture(text, readGivens(text));
  if (/cylind/i.test(text) && /lit(?:er|re)|tank|capacity|%|percent|\bin L\b/i.test(text)) return tank(text, readGivens(text));
  if (/pcm|nyquist|sampl/i.test(text) && /bits?|bitrate/i.test(text)) {
    return pcm(text, readGivens(normalized.replace(/bits?\s*\/\s*sample\b/gi, 'bits per sample')));
  }
  if (timed && /accelerat|net force|m\/s|from rest|\d\s*(?:N|newtons?)\b/i.test(text)) return motion(text, readGivens(normalized));
  if (/\d\s*H\b/.test(text) || /induct|\b(?:rl|lc)\b/i.test(text)) return;
  if (timed && /\brc\b|capacit|\d\s*[µμmunp]?F\b/i.test(text)) return transient(text, readGivens(normalized));
  const circuit = /[ΩΩω]|\d\s*(?:[kmµu]?(?:v|volts?|amps?|a|ohms?))\b|resistor|\b[vir]\s*=/i.test(text);
  if (circuit && (timed || (/\b(?:series|parallel)\b/i.test(text) && /current|power|voltage|drops?|\d\s*-?\s*(?:[kmµu]?v|volts?)\b|\bv\s*=/i.test(text))
      || (/\b(?:current|i)\b/i.test(text) && /\b(?:power|p)\b/i.test(text)
        && !/\d\s*(?:[mk]?(?:watts?|w|amps?|a))\b|\b(?:current|i|power|p)\s*(?:is|of|=|:)\s*[-+.\d]/i.test(text))
      || /energy|charge|coulomb/i.test(text) && /resistor|[ΩΩω]|ohms?/i.test(text))) {
    return resistors(normalized);
  }
}
