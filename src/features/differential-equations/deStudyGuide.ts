import lessons from './deLessons.json';

const trapTitles:Record<string,readonly string[]>={
  DE01:[
    'Assigning a degree before the equation is polynomial in derivatives',
    'Confusing a homogeneous substitution with a homogeneous linear equation',
    'Verifying a solution without checking its interval',
    'Assuming the general solution includes every branch',
    'Assuming uniqueness without checking the hypotheses',
    'Dropping absolute values or an integration constant',
  ],
  DE02:[
    'Losing an equilibrium solution during separation',
    'Omitting the initial condition or solution interval',
    'Dividing by the leading coefficient at a singular point',
    'Using an integrating factor without checking the product rule',
    'Mixing the coefficient and exponent signs in a linear IVP',
    'Checking exactness outside a common differentiable domain',
    'Adding a constant where the potential needs a function',
    'Choosing a first-order method before classifying the equation',
  ],
  DE03:[
    'Dropping the product-rule term in a homogeneous substitution',
    'Losing the zero branch of a Bernoulli equation',
    'Assuming the integrating factor makes the equation exact',
    'Using a substitution that cannot be inverted on the chosen domain',
    'Using the wrong sign or units for a growth or decay constant',
    'Using absolute temperature in place of the ambient temperature difference',
    'Assuming constant volume despite unequal flow rates',
    'Allowing capacitor voltage or inductor current to jump in a first-order transient',
  ],
  DE04:[
    'Counting solutions without checking linear independence',
    'Using characteristic roots without checking the polynomial',
    'Using duplicate exponentials for a repeated root',
    'Dropping the exponential factor or mixing its rate with the angular frequency',
    'Omitting an independent basis solution in a higher-order equation',
    'Ignoring the interval or repeated-root logarithm in a Cauchy–Euler equation',
    'Accepting a dependent second solution from reduction of order',
    'Checking only one initial condition in a higher-order IVP',
  ],
  DE05:[
    'Using a particular solution that fails to reproduce the forcing',
    'Using an inadmissible polynomial or exponential trial',
    'Omitting a sine or cosine coefficient in a sinusoidal trial',
    'Using a resonant trial already in the complementary solution',
    'Applying variation of parameters before normalizing the equation',
    'Applying initial conditions before combining the complementary and particular solutions',
    'Mixing charge and current in an RLC equation',
    'Confusing the forced response with the conditions for resonance',
  ],
  DE06:[
    'Using a Laplace transform without checking convergence',
    'Applying a transform-table entry outside its conditions',
    'Reversing a shift or using the wrong trigonometric numerator',
    'Losing a sign or an initial value when transforming derivatives',
    'Inverting a partial fraction expansion without checking it',
    'Reading frequency directly from an unfinished shifted quadratic',
    'Differentiating under the transform without checking existence',
    'Accepting a Laplace inverse without a forward check',
  ],
  DE07:[
    'Accepting a first-order Laplace solution without checking the initial value',
    'Omitting a higher-order initial term in the transform',
    'Turning a piecewise input on at the wrong time',
    'Using an unshifted argument in a delayed input',
    'Ignoring the jump induced by an impulse',
    'Using incorrect convolution bounds',
    'Ignoring continuity or limiting values in a circuit transient',
    'Accepting an inverse expression without checking its domain and transform',
  ],
};

const corrections:Record<string,string>={
  'de02-08':'Classify the equation before choosing a method. Check whether a factor can vanish before dividing by it.',
  'de06-08':'Take the forward Laplace transform of the proposed inverse and simplify it to recover the original expression.',
  'de07-06':'Check the convolution limits and verify that its Laplace transform equals the product of the two individual transforms.',
  'de07-08':'Check that the proposed solution is defined on the required interval and that its transform satisfies the transformed equation.',
};

const byId=new Map(lessons.map(lesson=>[lesson.id,{
  title:trapTitles[lesson.moduleId]?.[Number(lesson.id.split('-')[1])-1],
  correction:corrections[lesson.id]??lesson.pitfall,
}]));

export function deMisconception(lessonId:string){
  const entry=byId.get(lessonId);
  return entry?.title?{title:entry.title,correction:entry.correction}:undefined;
}

export function deFormulaPriority(lessonId:string){
  return byId.has(lessonId)&&Number(lessonId.split('-')[1])<=4;
}

export const DE_CHALLENGE_SETS = [
  {id:'de-first-order',title:'First-order equations and models',seconds:90,description:'ODE classification, separation, linear equations, exactness, and growth or decay.',items:[
    ['de01-01-q01','Identify the highest derivative to find the order. Check that the equation is polynomial in derivatives before assigning a degree.'],
    ['de02-02-q01','Check equilibrium solutions before dividing. Differentiate the result and apply the initial value on its valid interval.'],
    ['de02-04-q01','Put the linear equation in standard form before integrating its coefficient of y. Use the product rule to check the integrating factor.'],
    ['de02-06-q01','Differentiate each component with respect to the other variable. Compare those derivatives on the common domain.'],
    ['de03-05-q01','Check that the exponent is dimensionless. Use the initial value and the sign of the rate to check the direction of change.'],
  ]},
  {id:'de-higher-order',title:'Characteristic roots and forced equations',seconds:150,description:'Distinct, repeated, and complex roots, plus resonance and variation of parameters.',items:[
    ['de04-02-q01','Check each root in the characteristic polynomial. Keep a separate constant for each distinct exponential.'],
    ['de04-03-q01','Check the root multiplicity before writing the solution. A double root contributes both an exponential and that exponential multiplied by the independent variable.'],
    ['de04-04-q01','Use the real part of the roots in the exponential factor and the magnitude of the imaginary part as angular frequency.'],
    ['de05-04-q01','Compare the forcing trial with the complementary solution. The root multiplicity determines the power of the independent variable needed to remove overlap.'],
    ['de05-05-q01','Compute W = y₁y₂′ − y₁′y₂. The derivative of cosine is −sin x, so the determinant simplifies to cos² x + sin² x.'],
  ]},
  {id:'de-laplace-applications',title:'Laplace transforms and applications',seconds:240,description:'Transform pairs, derivative data, partial fractions, initial-value problems, and delayed inputs.',items:[
    ['de06-02-q01','Use linearity term by term. Check the conditions on the transform pair and the power of s in its denominator.'],
    ['de06-04-q01','Write the derivative transform with its initial-value terms before rearranging. Check each sign and power of s.'],
    ['de06-05-q01','Recombine the partial fractions before inverting term by term.'],
    ['de07-02-q01','Collect all transformed initial terms and solve for the transform of the unknown. Check the inverse against the original initial data.'],
    ['de07-04-q01','Match the time shift in the function argument to the step at the delay. Check that the delayed contribution vanishes before the switch.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
