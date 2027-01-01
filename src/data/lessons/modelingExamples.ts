import type { ModelingExampleName } from '../../domain/learn/lessonTypes';

interface Scenario {
  label: string;
  givens: [string, string][];
  define: string;
  model: string;
  solve: string;
  check: string;
}

function number(value: number) {
  return String(Number(value.toFixed(4))).replace('-', '−');
}

function pesos(value: number) {
  return '₱' + value.toLocaleString('en-PH', { maximumFractionDigits: 2 });
}

function ages(multiplier: number, offset: number, total: number): Scenario {
  const relation = multiplier + 'x ' + (offset < 0 ? '− ' : '+ ') + Math.abs(offset);
  const leo = (total - offset) / (multiplier + 1);
  const mara = total - leo;
  return {
    label: offset < 0 ? 'Five less' : multiplier === 2 ? 'Four more' : 'Two more than triple',
    givens: [['Mara’s age', Math.abs(offset) + (offset < 0 ? ' less than ' : ' more than ') + (multiplier === 2 ? 'twice' : 'three times') + ' Leo’s age'], ['Combined age', total + ' years']],
    define: 'Let x be Leo’s current age in years. Mara’s age is ' + relation + ' years.',
    model: 'x + (' + relation + ') = ' + total,
    solve: 'Collect the x terms and isolate x. Leo is ' + leo + ' years old. Mara is ' + mara + ' years old.',
    check: leo + ' + ' + mara + ' = ' + total + ', and substituting x = ' + leo + ' gives Mara’s age ' + mara + '.',
  };
}

function motion(label: string, gap: number, speed1: number, speed2: number, toward: boolean): Scenario {
  const closing = toward ? speed1 + speed2 : speed2 - speed1;
  const speed = number(closing);
  return {
    label,
    givens: [['Initial gap', gap + ' km'], [toward ? 'Vehicle A' : 'Leader', speed1 + ' km/h'], [toward ? 'Vehicle B' : 'Follower', speed2 + ' km/h']],
    define: 'Let t be hours elapsed from the stated starting positions. A meeting requires t ≥ 0.',
    model: toward ? speed1 + 't + ' + speed2 + 't = ' + gap
      : speed2 + 't = ' + gap + ' + ' + speed1 + 't. The closing speed is ' + speed + ' km/h.',
    solve: closing > 0 ? 'Divide the gap by the closing speed. Meeting time = ' + number(gap / closing) + ' h.' : 'No future meeting at these constant speeds.',
    check: closing > 0 ? 'Closing speed × time = ' + speed + ' × ' + number(gap / closing) + ' = ' + gap + ' km.'
      : 'A positive gap requires a positive closing speed. Here the gap does not shrink.',
  };
}

function work(label: string, hoursA: number, hoursB: number, drain: boolean): Scenario {
  const net = 1 / hoursA + (drain ? -1 : 1) / hoursB;
  const rate = '1/' + hoursA + (drain ? ' − 1/' : ' + 1/') + hoursB;
  return {
    label,
    givens: [['Inlet A fills in', hoursA + ' h'], [drain ? 'Drain B empties in' : 'Inlet B fills in', hoursB + ' h']],
    define: 'Let t be the time in hours needed to go from empty to full. Measure the work in tankfuls.',
    model: '(' + rate + ')t = 1 tank, with both rates measured in tanks per hour.',
    solve: net > 0 ? 'Divide one tank by the net rate. Fill time = ' + number(1 / net) + ' h.' : 'The tank cannot fill with both open.',
    check: net > 0 ? 'At t = ' + number(1 / net) + ' h, the net amount (' + rate + ')t is one tank.'
      : 'The net rate is nonpositive, so the model gives no positive fill time.',
  };
}

function mixture(target: number): Scenario {
  const total = 20;
  const high = total * (target - 10) / (40 - 10);
  const low = total - high;
  const feasible = low >= 0 && high >= 0;
  return {
    label: 'Target ' + target + '%',
    givens: [['Source concentrations', '10% and 40%'], ['Target concentration', target + '%'], ['Target volume', total + ' L']],
    define: 'Let x be liters of the 40% solution. The amount of 10% solution is 20 − x liters.',
    model: '0.40x + 0.10(20 − x) = ' + number(target / 100) + '(20). Each side counts liters of pure component.',
    solve: feasible ? 'Collect the x terms and divide by 0.30. Use ' + high + ' L of 40% and ' + low + ' L of 10% solution.' : 'No mixture with nonnegative volumes reaches ' + target + '%.',
    check: feasible ? number(0.4 * high) + ' L + ' + number(0.1 * low) + ' L of pure component gives ' + target + '% of 20 L.'
      : 'The equation calls for more than 20 L of 40% solution, leaving a negative volume for the 10% solution.',
  };
}

function interest(months: number): Scenario {
  const principal = 8000;
  const years = months / 12;
  const earned = principal * 0.06 * years;
  return {
    label: months + ' months',
    givens: [['Principal', pesos(principal)], ['Yearly simple rate', '6%'], ['Time', months + ' months']],
    define: 'Let I be the interest in pesos and A be the total after interest. The time is ' + number(years) + ' years.',
    model: 'I = 8,000 × 0.06 × ' + number(years) + '. Then A = 8,000 + I.',
    solve: 'Interest = ' + pesos(earned) + '. Total amount = ' + pesos(principal + earned) + '.',
    check: 'The yearly interest is ₱480. Multiplying it by ' + number(years) + ' years gives ' + pesos(earned) + '.',
  };
}

function variation(milliamps: number): Scenario {
  const current = milliamps / 1000;
  const voltage = 20 * current;
  return {
    label: milliamps + ' mA',
    givens: [['Known operating point', '4 V at 200 mA'], ['New current', milliamps + ' mA']],
    define: 'Let V be the new voltage in volts and R the fixed resistance in ohms. Convert the new current to ' + number(current) + ' A.',
    model: 'R = 4 / 0.2 = 20 Ω. Use V = IR.',
    solve: 'Voltage drop = ' + number(voltage) + ' V.',
    check: number(current) + ' A × 20 Ω = ' + number(voltage) + ' V. The ratio V/I stays 20 V/A.',
  };
}

function geometry(area: number): Scenario {
  const width = (Math.sqrt(9 + 4 * area) - 3) / 2;
  const length = width + 3;
  return {
    label: 'Area ' + area + ' m²',
    givens: [['Area', area + ' m²'], ['Length exceeds width by', '3 m']],
    define: 'Let w be width in meters. Length is w + 3 m. Both dimensions must be positive.',
    model: 'w(w + 3) = ' + area + '. The area has units of square meters.',
    solve: width > 0 ? 'Solve the quadratic and keep the positive root. Width = ' + width + ' m. Length = ' + length + ' m.' : 'No rectangle with two positive sides has zero area.',
    check: 'The two algebraic widths are ' + number(width) + ' and ' + number(-length) + '. '
      + (width > 0 ? 'Only the positive root is valid. ' + width + ' × ' + length + ' = ' + area + ' m².'
        : 'Both violate the positive-width constraint.'),
  };
}

export const modelingExamples: Record<ModelingExampleName, Scenario[]> = {
  age: [ages(2, 4, 40), ages(3, 2, 50), ages(2, -5, 40)],
  motion: [motion('Toward each other', 150, 40, 35, true), motion('Catch up', 40, 45, 65, false), motion('Slower follower', 40, 60, 55, false)],
  work: [work('Two inlets', 6, 12, false), work('Inlet and drain', 6, 12, true), work('Faster drain', 6, 4, true)],
  mixture: [25, 34, 50].map(mixture),
  percent: [
    { label: 'Find sale price', givens: [['Original price', '₱800'], ['Discount', '25%']],
      define: 'Let y be the sale price in pesos. The base is the ₱800 original amount.',
      model: 'y = 800(1 − 0.25) = 800(0.75).',
      solve: 'Sale price = ₱600.', check: '25% of ₱800 is ₱200. Subtracting it leaves ₱600.' },
    { label: 'Recover original', givens: [['Sale price', '₱600'], ['Discount', '25%']],
      define: 'Let x be the original price in pesos. The sale price represents 75% of x.',
      model: '0.75x = 600.', solve: 'Divide 600 by 0.75. Original price = ₱800.', check: '₱800 × 0.75 = ₱600.' },
    { label: 'Two changes', givens: [['Original price', '₱800'], ['Changes', '+20%, then −20%']],
      define: 'Let y be the final price in pesos. The second change uses the increased price as its base.',
      model: 'y = 800(1.20)(0.80).',
      solve: 'Final price = ₱768. Net change = −4%.', check: 'The increase gives ₱960. The discount is 20% of ₱960, or ₱192, leaving ₱768.' },
  ],
  interest: [
    interest(18), interest(9),
    { label: 'Find principal', givens: [['Interest', '₱450'], ['Yearly simple rate', '5%'], ['Time', '18 months']],
      define: 'Let P be the principal in pesos. The time is 1.5 years.',
      model: '450 = P(0.05)(1.5) = 0.075P.',
      solve: 'Divide 450 by 0.075. Principal = ₱6,000.', check: 'Applying simple interest gives ₱6,000 × 0.05 × 1.5 = ₱450.' },
  ],
  variation: [150, 350, 50].map(variation),
  geometry: [40, 54, 0].map(geometry),
};
