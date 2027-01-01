import React, { useState } from 'react';
import { CartesianFunctionGraph } from './CartesianFunctionGraph';
import type { PolynomialExampleName } from '../../domain/learn/lessonTypes';
import {
  characteristicExamples, displayNumber, divisorText, evaluatePolynomial, evaluateRational,
  factorPolynomial, polynomialText, rationalCandidates, rationalExamples, rationalText,
  remainderPolynomial, repeatedPolynomial, syntheticDivision,
} from '../../data/lessons/polynomialExamples';

const panel = 'rounded-xl border border-slate-200 bg-white p-3 sm:p-5';
const output = 'mt-3 block rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800';
const choiceStyle = 'min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white';
const caption = 'text-sm leading-relaxed text-slate-700';

function Choices({ label, labels, value, select }: { label: string; labels: string[]; value: number; select: (index: number) => void }) {
  return (
    <div className="my-3 flex flex-wrap justify-center gap-2" role="group" aria-label={label}>
      {labels.map((text, index) => (
        <button type="button" key={text} className={choiceStyle} aria-pressed={index === value} onClick={() => select(index)}>{text}</button>
      ))}
    </div>
  );
}


function TheoremExample({ factor }: { factor: boolean }) {
  const coefficients = factor ? factorPolynomial : remainderPolynomial;
  const inputs = [-2, -1, 0, 1, 2];
  const [choice, setChoice] = useState(0);
  const c = inputs[choice];
  const y = evaluatePolynomial(coefficients, c);
  const divisor = divisorText(c);
  return (
    <figure className={panel}>
      <figcaption className={caption}>
        {factor ? 'Test a value of c. A point on the axis makes the corresponding divisor a factor.' : 'Choose a divisor. The marked point gives the remainder as its y-coordinate.'}
      </figcaption>
      <p className="mt-2 text-center text-sm font-semibold text-blue-900">P(x) = {polynomialText(coefficients)}</p>
      <Choices label={factor ? 'Test input' : 'Divisor'} labels={inputs.map(input => factor ? 'c = ' + displayNumber(input) : divisorText(input))}
        value={choice} select={setChoice} />
      <CartesianFunctionGraph label={`Polynomial evaluated at ${displayNumber(c)}`}
        evaluate={x => evaluatePolynomial(coefficients, x)} yTicks={[-24, -12, 0, 12, 24]} points={[[c, y]]} />
      <output className={output}>
        P({displayNumber(c)}) = {displayNumber(y)} · {factor ? divisor + (y === 0 ? ' is a factor.' : ' is not a factor.') : 'Remainder = ' + displayNumber(y)}
      </output>
    </figure>
  );
}

function SyntheticExample() {
  const divisors = [1, 2, -1];
  const [choice, setChoice] = useState(0);
  const [step, setStep] = useState(0);
  const c = divisors[choice];
  const { products, totals, quotient, remainder } = syntheticDivision(remainderPolynomial, c);
  const done = step === totals.length;
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a divisor and reveal the synthetic row one entry at a time.</figcaption>
      <p className="mt-2 text-center text-sm font-semibold text-blue-900">Dividend: {polynomialText(remainderPolynomial)}</p>
      <Choices label="Linear divisor" labels={divisors.map(c => divisorText(c))} value={choice}
        select={index => { setChoice(index); setStep(0); }} />
      <p className="text-center text-sm text-slate-700">Synthetic value c = {displayNumber(c)}</p>
      <table style={{ display: 'table' }} className="mx-auto my-3 w-full max-w-sm table-fixed text-center text-sm tabular-nums" aria-label="Synthetic division rows">
        <tbody>
          <tr className="bg-slate-50"><th scope="row" className="w-[35%] p-1.5 text-left">Coefficients</th>
            {remainderPolynomial.map((entry, index) => <td key={index}>{displayNumber(entry)}</td>)}
          </tr>
          <tr><th scope="row" className="p-1.5 text-left">Products</th><td />
            {products.map((entry, index) => <td key={index}>{step >= index + 2 ? displayNumber(entry) : '·'}</td>)}
          </tr>
          <tr className="border-t border-slate-400 font-semibold text-blue-900"><th scope="row" className="p-1.5 text-left">Totals</th>
            {totals.map((entry, index) => <td key={index} className={step === index + 1 ? 'bg-blue-100' : ''}>
              {step > index ? displayNumber(entry) : '·'}
            </td>)}
          </tr>
        </tbody>
      </table>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={choiceStyle + ' disabled:opacity-50'} disabled={step === 0}
          onClick={() => setStep(step - 1)}>Previous step</button>
        <button type="button" className={choiceStyle + ' disabled:opacity-50'} disabled={done}
          onClick={() => setStep(step + 1)}>Next step</button>
      </div>
      <output className={output}>
        {step === 0 ? 'Start with a zero placeholder for the missing x² term.' : step === 1 ? 'Bring down the leading coefficient 1.'
          : done ? 'Quotient: ' + polynomialText(quotient) + ' · Remainder: ' + displayNumber(remainder)
            : `${displayNumber(totals[step - 2])} × ${displayNumber(c)} = ${displayNumber(products[step - 2])}. Add it to ${displayNumber(remainderPolynomial[step - 1])} to get ${displayNumber(totals[step - 1])}.`}
      </output>
    </figure>
  );
}

function DeflateExample() {
  const divisors = [2, -1, 0];
  const [choice, setChoice] = useState(0);
  const [remaining, setRemaining] = useState(repeatedPolynomial);
  const [factors, setFactors] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const divide = () => {
    const c = divisors[choice];
    const { quotient, remainder } = syntheticDivision(remaining, c);
    if (remainder === 0) {
      setRemaining(quotient);
      setFactors(previous => [...previous, c]);
      setMessage('Remainder 0. Keep the factor ' + divisorText(c) + '.');
    } else {
      setMessage('Remainder ' + displayNumber(remainder) + '. The remaining polynomial stays the same.');
    }
  };
  return (
    <figure className={panel}>
      <figcaption className={caption}>Try a division on the current polynomial. A zero remainder lets you keep a factor and continue with the quotient.</figcaption>
      <Choices label="Factor to test" labels={divisors.map(c => divisorText(c))} value={choice}
        select={index => { setChoice(index); setMessage(''); }} />
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={choiceStyle + ' disabled:opacity-50'} onClick={divide} disabled={remaining.length === 1}>Divide</button>
        <button type="button" className={choiceStyle} onClick={() => { setRemaining(repeatedPolynomial); setFactors([]); setChoice(0); setMessage(''); }}>Reset</button>
      </div>
      <output className={output}>
        {message && <span className="block">{message}</span>}
        <span className="block">Remaining polynomial: {polynomialText(remaining)}</span>
        <span className="block">Kept factors: {factors.length ? factors.map(c => '(' + divisorText(c) + ')').join('') : 'None yet'}</span>
      </output>
    </figure>
  );
}

function RationalZeroExample() {
  const [choice, setChoice] = useState(0);
  const [selected, setSelected] = useState(0);
  const { coefficients } = rationalExamples[choice];
  const candidates = rationalCandidates(coefficients);
  const x = candidates[selected];
  const remainder = evaluateRational(coefficients, x);
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a polynomial and test a rational candidate. A candidate is a zero only if substitution gives zero.</figcaption>
      <Choices label="Polynomial" labels={rationalExamples.map(item => item.label)} value={choice}
        select={index => { setChoice(index); setSelected(0); }} />
      <p className="text-center text-sm font-semibold text-blue-900">P(x) = {polynomialText(coefficients)}</p>
      {choice === 2 && <p className="mt-2 text-center text-sm text-slate-700">Factor out x first. Then test the reduced polynomial’s candidates and include 0.</p>}
      <Choices label="Rational candidate" labels={candidates.map(rationalText)} value={selected} select={setSelected} />
      <output className={output}>
        P({rationalText(x)}) = {rationalText(remainder)} · {remainder[0] === 0 ? 'Confirmed zero.' : 'Candidate only. The remainder is nonzero.'}
      </output>
    </figure>
  );
}

function MultiplicityExample() {
  const [choice, setChoice] = useState(0);
  const multiplicity = choice + 1;
  return (
    <figure className={panel}>
      <figcaption className={caption}>Change the multiplicity of the zero at x = 1 and compare its two sides.</figcaption>
      <Choices label="Multiplicity" labels={['Multiplicity 1', 'Multiplicity 2', 'Multiplicity 3']} value={choice} select={setChoice} />
      <p className="text-center text-sm font-semibold text-blue-900">P(x) = (x − 1){['', '²', '³'][choice]}(x + 1)</p>
      <CartesianFunctionGraph label={`Zero at 1 with multiplicity ${multiplicity}`} evaluate={x => (x - 1) ** multiplicity * (x + 1)}
        xTicks={[-2, -1, 0, 1, 2]} yTicks={[-5, -2.5, 0, 2.5, 5]} points={[[1, 0]]} />
      <output className={output}>
        x = 1 has multiplicity {multiplicity}. {multiplicity % 2 ? 'The graph crosses the axis.' : 'The graph touches the axis and turns.'}
      </output>
    </figure>
  );
}

function EndBehaviorExample() {
  const [choice, setChoice] = useState(0);
  const odd = choice >= 2;
  const positive = choice % 2 === 0;
  const leading = (x: number) => (positive ? 1 : -1) * x ** (odd ? 3 : 4);
  const leftUp = odd ? !positive : positive;
  return (
    <figure className={panel}>
      <figcaption className={caption}>Compare the full polynomial in blue with its leading term in dashed teal. The lower-order term changes the middle of the graph.</figcaption>
      <Choices label="Leading term" labels={['x⁴', '−x⁴', 'x³', '−x³']} value={choice} select={setChoice} />
      <p className="text-center text-sm font-semibold text-blue-900">P(x) = {positive ? '' : '−'}x{odd ? '³' : '⁴'} + 2x</p>
      <CartesianFunctionGraph label="Polynomial and its leading term" evaluate={x => leading(x) + 2 * x} comparison={leading}
        yTicks={odd ? [-36, -18, 0, 18, 36] : [-90, -45, 0, 45, 90]} points={[]} />
      <output className={output}>Left end {leftUp ? 'rises' : 'falls'} · Right end {positive ? 'rises' : 'falls'}</output>
    </figure>
  );
}

function CharacteristicExample() {
  const [choice, setChoice] = useState(0);
  const { coefficients, roots } = characteristicExamples[choice];
  const realRoots = [...new Set(roots)];
  return (
    <figure className={panel}>
      <figcaption className={caption}>Choose a characteristic polynomial and match its real roots to the highlighted intercepts.</figcaption>
      <Choices label="Characteristic polynomial" labels={characteristicExamples.map(item => item.label)} value={choice} select={setChoice} />
      <p className="text-center text-sm font-semibold text-blue-900">P(s) = {polynomialText(coefficients, 's')} = {roots.map(root => '(' + divisorText(root, 's') + ')').join('')}</p>
      <CartesianFunctionGraph label="Characteristic polynomial with marked real roots" evaluate={x => evaluatePolynomial(coefficients, x)}
        xTicks={[-4, -3, -2, -1, 0, 1, 2]} yTicks={[-5, 0, 5, 10, 15, 20]} variable="s" points={realRoots.map(root => [root, 0])} />
      <output className={output}>{realRoots.length === 1 ? 'Double root: ' + displayNumber(realRoots[0])
        : 'Simple roots: ' + realRoots.map(displayNumber).join(' and ')}</output>
    </figure>
  );
}

export function PolynomialExample({ example }: { example: PolynomialExampleName }) {
  if (example === 'remainder' || example === 'factor') return <TheoremExample factor={example === 'factor'} />;
  if (example === 'synthetic') return <SyntheticExample />;
  if (example === 'deflate') return <DeflateExample />;
  if (example === 'rational-zeros') return <RationalZeroExample />;
  if (example === 'multiplicity') return <MultiplicityExample />;
  if (example === 'end-behavior') return <EndBehaviorExample />;
  return <CharacteristicExample />;
}
