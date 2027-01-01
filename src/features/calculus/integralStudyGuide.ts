import lessons from './calculusLessons.json';

const trapTitles:Record<string,readonly string[]>={
  IC01:[
    'Applying the power rule to the reciprocal','Treating signed area as geometric area','Assuming a Riemann sum always converges to a sample-independent value',
    'Dropping the logarithm’s domain restriction or exponential scale factor','Leaving part of the differential unchanged after substitution',
    'Ignoring the conditions for differentiating an integral with variable bounds','Letting positive and negative regions cancel in a geometric area calculation',
    'Using the inverse-sine formula outside its real domain','Combining a rate and time in incompatible units',
  ],
  IC02:[
    'Mixing original and transformed integration bounds','Choosing parts that make the remaining integral harder','Using degrees in a trigonometric integral',
    'Ignoring coincident poles or excluded denominator roots','Choosing a trigonometric branch outside the integration domain',
    'Skipping polynomial division before partial fractions','Using degree-mode identities in a radian integral','Choosing a method for a product without checking for substitution',
    'Applying a reduction formula outside its index range',
  ],
  IC03:[
    'Substituting infinity as if it were a number','Using the tail p-test at a singularity at zero','Integrating across a singularity without splitting the interval',
    'Using a comparison that fails on the tail','Cancelling divergent one-sided integrals','Classifying a sign-changing integral by a p-test alone',
    'Applying a positive-tail comparison to a negative integrand','Treating the logarithmic boundary case as convergent','Assuming decay or an endpoint limit without checking',
  ],
  IC04:[
    'Keeping the same upper curve after the curves cross','Swapping the inner and outer washer radii','Using the wrong shell radius or height',
    'Combining force and displacement in inconsistent units','Using cross sections parallel to the integration axis','Applying an arc length formula without checking rectifiability',
    'Using a signed radius for surface area','Measuring hydrostatic depth from the wrong reference level','Dividing by zero mass or mixing density units',
  ],
  IC05:[
    'Using rectangular bounds for a nonrectangular region','Reversing integration order without redrawing the region','Tracing a polar region twice',
    'Leaving out the coordinate scale factor in a triple integral','Changing the region when changing integration order','Duplicating part of the polar region in the angular bounds',
    'Omitting the radial Jacobian in cylindrical coordinates','Mixing spherical angle conventions','Using invalid units or negative values for mass density',
  ],
};

const byId=new Map(lessons.filter(lesson=>lesson.moduleId.startsWith('IC')).map(lesson=>[lesson.id,{
  title:trapTitles[lesson.moduleId]?.[Number(lesson.id.split('-')[1])-1],
  correction:lesson.guardrail,
}]));

export function icMisconception(lessonId:string){
  const entry=byId.get(lessonId);
  return entry?.title?{title:entry.title,correction:entry.correction}:undefined;
}

export function icFormulaPriority(lessonId:string){
  return byId.has(lessonId)&&Number(lessonId.split('-')[1])<=4;
}

export const IC_CHALLENGE_SETS = [
  {id:'ic-integral-foundations',title:'Antiderivatives and definite integrals',seconds:90,description:'Antiderivatives, the Fundamental Theorem of Calculus, signed area, and substitution.',items:[
    ['ic01-q026','Differentiate the proposed antiderivative. Check the reciprocal separately and include the constant of integration.'],
    ['ic01-q027','Evaluate the antiderivative at the upper bound and subtract its value at the lower bound. Keep each evaluation grouped.'],
    ['ic01-q028','Check what the sample points and widths represent. Contributions below the axis carry a negative sign.'],
    ['ic01-q029','Differentiate to check any exponential scale factor. For a logarithmic antiderivative, check where its argument is defined.'],
    ['ic02-q031','Account for the entire differential. For a definite integral, use bounds that match the variable you are integrating.'],
  ]},
  {id:'ic-techniques-convergence',title:'Integration techniques and convergence',seconds:150,description:'Integration by parts, partial fractions, and improper integrals.',items:[
    ['ic02-q032','Choose the factor to differentiate so the remaining integral is simpler. Keep the minus sign in the integration-by-parts formula.'],
    ['ic02-q034','Factor the denominator, record its excluded inputs, and recombine the partial fractions to verify the decomposition.'],
    ['ic03-q036','Replace an infinite endpoint with a finite cutoff. Evaluate the resulting expression before taking the limit.'],
    ['ic03-q037','Identify whether the improper endpoint is at infinity or at zero before using a p-test.'],
    ['ic03-q038','Zero is the lower endpoint. Replace it with ε>0, evaluate the integral up to 1 using (3/2)x^(2/3), and let ε→0⁺. Only a right-hand limit is needed.'],
  ]},
  {id:'ic-area-multiple-integrals',title:'Area, volume, and multiple integrals',seconds:240,description:'Areas between curves, volumes of revolution, and integration over nonrectangular regions.',items:[
    ['ic04-q041','Find the intersections and check which curve is on top on each interval. Split at any point where their order changes.'],
    ['ic04-q042','Measure both radii from the axis of revolution. Square each radius before subtracting the inner square from the outer square.'],
    ['ic04-q043','Measure shell radius from the rotation axis and use a nonnegative shell height over the chosen interval.'],
    ['ic05-q047','Sketch the triangular region before choosing the order. Check that the inner bounds follow the correct edges for each outer value.'],
    ['ic05-q048','Include the radial factor in the polar area element. Check that the angular interval covers the desired region once.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
