import curriculum from './curriculum.json';

const topicsByLesson = new Map(curriculum.topics.flatMap(topic =>
  topic.subtopics.map(lesson => [lesson.id, topic] as const)));

const traps = [
  { title:'Angle units in arc formulas', lesson:'trig-angles-arc-length-and-sector-area', families:['arc-length','sector-area','degree-to-arc','angle-from-arc'], correction:'Convert the central angle to radians before using s = rθ or A = ½r²θ.' },
  { title:'Quadrant sign after reduction', lesson:'trig-unit-circle-reference-angle-reductions', families:['reference-angle','exact-reduction','normalize-reduce'], correction:'Use the reference angle for the magnitude and the original quadrant for the sign.' },
  { title:'Opposite and adjacent depend on the angle', lesson:'trig-right-triangles-six-trigonometric-ratios', families:['sine','cosine','tangent','complement-angle'], correction:'Label opposite and adjacent from the given angle before choosing the ratio.' },
  { title:'Reading the phase shift before factoring', lesson:'trig-graphs-phase-shifts-and-vertical-translations', families:['horizontal-shift','factored-shift','negative-B-shift'], correction:'Write Bx + C as B(x + C/B). Read the horizontal shift from the factored expression.' },
  { title:'Reciprocal versus inverse function', lesson:'trig-basic-identities-reciprocal-identities', families:['inverse-confusion','reciprocal-pairs','domain'], correction:'The reciprocal divides 1 by a function value. The inverse function returns an angle in its principal range.' },
  { title:'Sign of a half-angle square root', lesson:'trig-advanced-identities-half-angle-formulas', families:['sin-half-sign','cos-half-sign','sin-half','cos-half'], correction:'Determine the quadrant of the half-angle before choosing the sign of the square root.' },
  { title:'Principal range of an inverse function', lesson:'trig-inverse-functions-principal-values-and-domain-restrictions', families:['arcsin-domain','arccos-branch','linear-domain','fold-positive','fold-tangent','fold-cosine','arctan-range'], correction:'Check the allowed input and select the angle from the inverse function’s principal range.' },
  { title:'Losing solutions when dividing', lesson:'trig-equations-equations-using-identities', families:['avoid-division','identity-factoring'], correction:'Move all terms to one side and factor. Check the zero-factor case before dividing by any trig expression.' },
  { title:'Checking both SSA candidates', lesson:'trig-oblique-triangles-ambiguous-case-ssa', families:['ssa-zero','ssa-one','ssa-two','ssa-obtuse'], correction:'Check the principal angle and its supplement. Keep only candidates with a positive remaining angle.' },
  { title:'Cross-product order', lesson:'trig-vectors-cross-product-and-orientation', families:['orientation','3d-cross','2d-cross'], correction:'Keep the vectors in the stated order. Swapping them reverses the direction of the cross product.' },
  { title:'Quadrant of a complex argument', lesson:'trig-complex-polar-modulus-and-argument', families:['argument','principal-arg'], correction:'Use the signs of the real and imaginary parts to locate the quadrant, then choose the angle in the requested argument interval.' },
  { title:'Changing the sign of a polar radius', lesson:'trig-polar-parametric-polar-coordinate-system', families:['negative-radius','equivalence','plot'], correction:'A negative radius places the point opposite the ray for the given angle. Replacing it with a positive radius requires a half-turn in the angle.' },
  { title:'Phase reference and sign convention', lesson:'trig-waves-phase-phase-difference-and-leadlag-relationships', families:['lead','lag','phase-subtraction','ordered-lead','difference'], correction:'Use the same sine or cosine convention for both waveforms, then subtract phase angles in the stated reference order.' },
  { title:'Angle units in a series approximation', lesson:'trig-advanced-trigonometric-series-and-approximations', families:['units','first-order','cubic-sine','quadratic-cosine'], correction:'Use radians as the input to the standard trigonometric Taylor series before keeping or bounding the requested terms.' },
];
const trapBySkill = new Map(traps.flatMap(trap=>trap.families.map(family=>[trap.lesson+':'+family,trap] as const)));

export function trigMisconception(lessonId:string,family?:string){
  return family?trapBySkill.get(lessonId+':'+family):undefined;
}

export function trigFormulaPriority(lessonId:string){
  return topicsByLesson.get(lessonId)?.group==='foundations'||
    ['trig-basic-identities','trig-equations','trig-oblique-triangles'].includes(topicsByLesson.get(lessonId)?.id??'');
}

export const TRIG_CHALLENGE_SETS: readonly {
  id:string; title:string; seconds:number; description:string; items:readonly (readonly [string,string])[];
}[] = [
  { id:'trig-angle-skills',title:'Angle skills and exact values',seconds:90,description:'Conversions, exact ratios, and reference angles.',
    items:[
      ['TRF-CVT-001','Check which angle unit the question asks for. Keep π exact until a decimal is requested.'],
      ['TRF-ARC-001','Convert the angle to radians before multiplying by the radius.'],
      ['TRF-SPC-001','Use the special triangle for an exact value. A correctly configured calculator is a decimal check.'],
      ['TRP-CIR-004','Read the sign from the quadrant before evaluating the magnitude.'],
      ['TRC-CIR04-001','Reduce to a reference angle and then restore the sign from the original quadrant.'],
    ] },
  { id:'trig-functions-and-equations',title:'Functions and equations',seconds:150,description:'Graphs, identities, inverse functions, and general solutions.',
    items:[
      ['TRC-GPH05-001','Take the absolute value of the vertical multiplier when finding amplitude. Keep the midline separate.'],
      ['TRC-GPH06-001','Factor the coefficient of the angle variable before reading the horizontal shift.'],
      ['TRI40-055-001','Try a Pythagorean identity before expanding. Keep the original domain restrictions.'],
      ['TRI42-073-001','For arcsine, check that the input is between −1 and 1, then use the principal interval.'],
      ['TRI43-082-007','Use inverse trig to find a starting angle, then account for all branches and the period.'],
    ] },
  { id:'trig-applied-set',title:'Applied trigonometry',seconds:240,description:'Oblique triangles, vectors, polar form, and waveform calculations.',
    items:[
      ['TRI44-093-003','Check both an inverse-sine angle and its supplement before deciding how many triangles exist.'],
      ['TRI45-103-003','Draw the vector first. Check each component sign against its quadrant.'],
      ['TRI46-115-001','For polar multiplication, multiply moduli and add arguments in the same units.'],
      ['TRI48-134-006','Put both waves into the same sine or cosine convention and compare phases in the stated order.'],
      ['TRI48-138-001','Check whether the question asks for peak or RMS. For a sinusoid, RMS is peak divided by √2.'],
    ] },
] as const;

export function trigChallengeCoach(setId:string|undefined,questionKey:string){
  const set=TRIG_CHALLENGE_SETS.find(entry=>entry.id===setId);
  return set?.items.find(([id])=>'trigonometry-pilot:'+id===questionKey)?.[1];
}
