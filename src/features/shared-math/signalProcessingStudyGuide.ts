import { SHARED_MATH_LESSON_SPECS } from './sharedMathContent';

const trapTitles:Readonly<Record<string,string>>={
  'shared-math-z-transforms':'Dropping the boundary sample or the region of convergence',
  'shared-math-convolution':'Losing the sequence origin or wrapping a linear convolution',
  'shared-math-correlation':'Reversing the lag or swapping the reference sequence',
};

const byId=new Map(SHARED_MATH_LESSON_SPECS.map(lesson=>[lesson.id,lesson.caution]));

export function signalMisconception(lessonId:string){
  const title=trapTitles[lessonId];
  const correction=byId.get(lessonId);
  return title&&correction?{title,correction}:undefined;
}

export function signalFormulaPriority(lessonId:string){
  return lessonId==='shared-math-z-transforms'||lessonId==='shared-math-convolution';
}

export const SIGNAL_CHALLENGE_SETS = [
  {id:'signal-z-transforms',title:'Z-transforms and sequence indexing',seconds:90,description:'Bilateral transforms, regions of convergence, and discrete sequence indices.',items:[
    ['shared-math-a-10','A right-sided rational inverse uses the exterior region beyond the largest pole radius. Check whether that region contains the unit circle, as stability requires.'],
    ['shared-math-a-11','Expand both factors in powers of z⁻¹ on the exterior region. Apply the one-sample delay before reading the coefficients for indices 0 and 2.'],
    ['shared-math-b-10','Substitute k = n − 2 in the bilateral sum. The factor z⁻ⁿ becomes z⁻ᵏz⁻² for a two-sample delay.'],
    ['shared-math-b-11','Use stability to choose the region containing the unit circle. Separate any impulse at index zero from the pole term and use that region to find the left-sided coefficient.'],
    ['shared-math-a-12','For output index n, the impulse-response index must add to k to give n. Pair x[k] with h[n−k].'],
  ]},
  {id:'signal-linear-convolution',title:'Discrete linear convolution',seconds:150,description:'Sample overlap, shifts, support, and output values in linear convolution.',items:[
    ['shared-math-a-13','Add the two first nonzero indices and the two last nonzero indices. Each endpoint of the convolution comes from exactly one pair of nonzero samples.'],
    ['shared-math-a-14','Use y[n] = h[n] + 2h[n−1] to recover the taps in order from the first three outputs. Check the last measured output using those taps.'],
    ['shared-math-b-12','The unit sample δ[k] is one at k = 0 and zero elsewhere. With this factor only the term that reproduces the original sample survives.'],
    ['shared-math-b-13','The input x[n+3] is advanced by three samples. Time invariance gives the same advance in the output.'],
    ['shared-math-b-14','Convolve the two impulse responses first. The one-sample-delay terms cancel. Apply the remaining taps to the finite input with zero extension.'],
  ]},
  {id:'signal-correlation-alignment',title:'Correlation and lag',seconds:240,description:'Cross-correlation, lag conventions, and finite-energy autocorrelation.',items:[
    ['shared-math-a-15','At zero lag, each sample is multiplied by its own conjugate. Sum the squared magnitudes to get the unnormalized autocorrelation.'],
    ['shared-math-a-16','Swapping x and y reverses the lag and conjugates the correlation value. Apply both changes to the given measurement.'],
    ['shared-math-a-17','The two nonzero reference samples pick out x[ℓ] and x[ℓ+1]. Compare the magnitudes of their sums, then report the signed correlation at the winning lag.'],
    ['shared-math-b-16','Multiplying the real template by 3 multiplies the correlation at every lag by 3. A common positive scale preserves the ordering and ties of the magnitudes.'],
    ['shared-math-b-17','Conjugate the reference before multiplying the overlapping samples at each lag. Compare magnitudes and report the original complex value at the winning lag.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
