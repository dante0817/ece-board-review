import lessons from './calculusLessons.json';

const trapTitles:Record<string,readonly string[]>={
  DC01:[
    'Leaving out real-domain restrictions','Cancelling at the excluded input','Treating one-sided limits as a two-sided limit',
    'Checking a piecewise value without checking both limits','Rationalizing outside the radical domain','Using degrees in a fundamental trig limit',
    'Assuming a bounded oscillation converges on its own','Ignoring the degrees in a limit at infinity','Using L’Hôpital’s rule without checking the form',
  ],
  DC02:[
    'Differentiating a power outside its real domain','Ignoring a zero denominator in the quotient rule','Using an implicit slope where its denominator vanishes',
    'Treating changing measurements as constants','Ignoring the logarithm’s input restriction','Ignoring inverse-trig ranges and endpoint restrictions',
    'Assuming a finite tangent at a corner or cusp','Taking an inconclusive test or local result as a global optimum','Using a relative error at zero output',
  ],
  DC03:[
    'Confusing velocity and acceleration units','Calling every zero of the second derivative an inflection',
    'Treating linear approximation as exact','Applying a higher derivative rule with a varying exponential coefficient',
    'Mixing position, velocity, acceleration, and jerk','Using Leibniz’s rule without the needed derivatives',
    'Treating a Taylor polynomial as a global identity','Skipping the concavity check for an inflection',
    'Using degrees or a varying frequency in a trig derivative shortcut',
  ],
  DC04:[
    'Dividing by zero in the parametric slope','Forgetting the nonzero horizontal derivative in the second derivative',
    'Using the same slope rule for all tangents and normals','Treating the parametric ratio 0/0 as a slope',
    'Dropping the tracing restrictions after eliminating the parameter','Leaving out orientation or repeated points',
    'Treating an arbitrary parameter as physical time','Using the curvature formula at zero speed','Assigning a slope directly at a stationary parameter',
  ],
  DC05:[
    'Differentiating the variable that should be held constant','Assuming mixed partials always agree',
    'Using the chain rule without differentiability','Treating a stationary point as an extremum',
    'Assuming partial derivatives alone give a tangent plane','Leaving the direction vector unnormalized',
    'Using an inconclusive discriminant or dropping boundary cases','Skipping regularity or feasible candidates in a constrained problem',
    'Ignoring the differentiability of the time-dependent paths',
  ],
};

const byId=new Map(lessons.filter(lesson=>lesson.moduleId.startsWith('DC')).map(lesson=>[lesson.id,{
  title:trapTitles[lesson.moduleId]?.[Number(lesson.id.split('-')[1])-1],
  correction:lesson.guardrail,
}]));

export function dcMisconception(lessonId:string){
  const entry=byId.get(lessonId);
  return entry?.title?{title:entry.title,correction:entry.correction}:undefined;
}

export function dcFormulaPriority(lessonId:string){
  return byId.has(lessonId)&&Number(lessonId.split('-')[1])<=4;
}

export const DC_CANONICAL_GROUPS = { 'top-limits':'DC01', 'top-derivatives':'DC02' } as const;

export const DC_CHALLENGE_SETS = [
  {id:'dc-limits-continuity',title:'Limits and continuity',seconds:90,description:'Function domains, cancelled factors, one-sided limits, and continuity.',items:[
    ['dc01-q001','Write the real-domain restrictions before evaluating an expression. Check denominator and radical restrictions together.'],
    ['dc01-q002','Factor before cancelling. Use the simplified expression near the point while keeping the original input restriction.'],
    ['dc01-q003','Approach zero from the positive side. Then 1/x is positive and grows without bound, so the right-hand limit is +∞.'],
    ['dc01-q004','For continuity, compare the two one-sided limits and then compare the common limit with the function value.'],
    ['dc01-q010','Check the indeterminate form before applying L’Hôpital’s rule. Differentiate the numerator and denominator separately only where the rule applies.'],
  ]},
  {id:'dc-derivative-applications',title:'Derivatives and applications',seconds:150,description:'Power and combination rules, implicit differentiation, changing quantities, and concavity.',items:[
    ['dc02-q006','Apply the power rule where it is defined. Keep negative or fractional exponents grouped when checking the result.'],
    ['dc02-q007','Differentiate the outer fifth power and multiply by 2, the derivative of the inner expression 2x+1.'],
    ['dc02-q008','Apply the chain rule to terms involving y. Collect the dy/dx terms and check where the resulting fraction is defined.'],
    ['dc02-q009','Write the relation between the quantities before differentiating with respect to time. Substitute instantaneous values after differentiating.'],
    ['dc03-q012','Check for a change in concavity on the two sides. A zero of the second derivative gives a candidate.'],
  ]},
  {id:'dc-parametric-partial',title:'Parametric and partial derivatives',seconds:240,description:'Parametric slopes and curvature, gradient direction, and constrained extrema.',items:[
    ['dc04-q016','Compute dx/dt and dy/dt separately and check that the horizontal derivative is nonzero before taking their ratio.'],
    ['dc04-q017','Differentiate dy/dx with respect to the parameter and divide by dx/dt again for the second derivative.'],
    ['dc04-q024','A circle has constant curvature 1/R. Substitute its radius R=5 to obtain 1/5.'],
    ['dc05-q027','The positive x direction is already the unit vector (1,0), so its dot product with the gradient gives the x partial.'],
    ['dc05-q029','Check regularity of the constraint, solve for feasible candidates, and compare their objective values.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
