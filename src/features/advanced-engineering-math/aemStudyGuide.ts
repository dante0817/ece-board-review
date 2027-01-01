import lessons from './aemLessons.json';

const trapTitles:Record<string,readonly string[]>={
  AEM01:[
    'Using the wrong sign for the square of the imaginary unit',
    'Taking the inverse tangent without checking the quadrant',
    'Mixing angle units when converting complex forms',
    'Applying the integer-power rule directly to a multivalued power',
    'Reporting the principal root when all roots are needed',
    'Mixing RMS and peak values or reversing the phasor phase difference',
  ],
  AEM02:[
    'Using the infinite geometric sum outside its convergence interval',
    'Assuming a Taylor series represents the function wherever it is smooth',
    'Including both endpoints based on the radius alone',
    'Losing a coefficient or index shift when differentiating a series',
    'Reading the Bessel order from a power of the independent variable',
    'Ignoring the normalization of a Legendre polynomial',
    'Applying orthogonality with the wrong interval or weight',
  ],
  AEM03:[
    'Confusing the zeroth Fourier coefficient with the constant term',
    'Using parity on an interval with the wrong center',
    'Treating sine and cosine expansions as the same extension',
    'Using the assigned point value as the Fourier sum at a jump',
    'Mixing signs or period factors in complex Fourier coefficients',
    'Mixing forward and inverse Fourier transform conventions',
    'Confusing a time shift with a frequency shift',
    'Confusing total energy with average power',
  ],
  AEM04:[
    'Using the full mixed-derivative coefficient in place of B',
    'Confusing a time initial condition with a spatial boundary condition',
    'Choosing a separation sign without checking the allowed modes',
    'Checking heat decay without verifying the equation and conditions',
    'Reversing the direction of a traveling wave',
    'Calling a function harmonic without checking its Laplacian',
    'Discarding a valid zero Neumann mode',
    'Checking the PDE residual without the initial and boundary data',
  ],
  AEM05:[
    'Assuming a unique solution for a singular system',
    'Applying a row operation to only part of an augmented row',
    'Using Cramer’s rule for a singular or nonsquare system',
    'Skipping a required row exchange in LU factorization',
    'Using stale entries in a Gauss–Seidel sweep',
    'Taking a Newton step with a singular Jacobian',
    'Treating a small residual as proof of small solution error',
    'Using incorrect conductance signs in a nodal balance',
  ],
  AEM06:[
    'Assuming a smaller finite-difference step always helps',
    'Using a centered difference without data on both sides',
    'Applying an equal-spacing second difference to irregular data',
    'Confusing signed and absolute quadrature error',
    'Using Simpson’s one-third rule with invalid spacing or interval count',
    'Counting the sample nodes as subintervals',
    'Treating agreement after refinement as proof of accuracy',
  ],
  AEM07:[
    'Calling every stationary point a minimum',
    'Using golden-section search without a unimodal bracket',
    'Taking an optimization Newton step with zero curvature',
    'Taking a gradient step that is too large',
    'Treating multiplier equations as a complete optimality check',
  ],
};

const byId=new Map(lessons.map(lesson=>[lesson.id,{
  title:trapTitles[lesson.moduleId]?.[Number(lesson.id.split('-')[1])-1],
  correction:lesson.pitfall,
}]));

export function aemMisconception(lessonId:string){
  const entry=byId.get(lessonId);
  return entry?.title?{title:entry.title,correction:entry.correction}:undefined;
}

export function aemFormulaPriority(lessonId:string){
  return byId.has(lessonId)&&Number(lessonId.split('-')[1])<=4;
}

export const AEM_CHALLENGE_SETS = [
  {id:'aem-complex-series',title:'Complex numbers and power series',seconds:90,description:'Complex arithmetic, arguments, powers, Taylor coefficients, and convergence.',items:[
    ['aem01-01-q02','Separate the real and imaginary terms and replace the square of the imaginary unit by minus one.'],
    ['aem01-02-q02','Use both coordinate signs to check the argument’s quadrant. Confirm the calculator’s angle units.'],
    ['aem01-04-q02','For an integer power, raise the modulus to the power and multiply the angle by the exponent. Reduce the angle in the chosen units.'],
    ['aem02-02-q02','Evaluate derivatives at the expansion center and divide each coefficient by the corresponding factorial.'],
    ['aem02-03-q02','Find the radius from the interior convergence condition, then test each endpoint separately in the original series.'],
  ]},
  {id:'aem-fourier-pde',title:'Fourier methods and partial differential equations',seconds:150,description:'Fourier coefficients, symmetry, transform conventions, PDE classification, and heat modes.',items:[
    ['aem03-01-q01','Check the period and coefficient convention. In the usual real-series form, the constant contribution is half the zeroth coefficient.'],
    ['aem03-02-q02','Check the function and basis parity about the center of integration before dropping a term or doubling a half-interval integral.'],
    ['aem03-06-q02','Write the transform convention first, including the exponential sign and normalization. Use the matching inverse convention.'],
    ['aem04-01-q02','Match coefficients to the chosen PDE form. In the convention with mixed term 2B, halve that term’s coefficient before evaluating the discriminant.'],
    ['aem04-04-q02','For the time factor e⁻⁹ᵏᵗ, set the amplitude ratio to 1/2 and take the natural logarithm. Check that the half-life is positive for k > 0.'],
  ]},
  {id:'aem-numerical-optimization',title:'Numerical methods and optimization',seconds:240,description:'Elimination, iterative systems, finite differences, numerical integration, and optimization.',items:[
    ['aem05-02-q02','Apply each elimination step to the right-hand side as well. Substitute the solution into the original system to check it.'],
    ['aem05-05-q02','Within each Gauss–Seidel sweep, use the new values as soon as they are available. Check the residual against the original equations.'],
    ['aem06-02-q02','Check that the samples are equally spaced on both sides of the target. For the centered first difference, divide by the full distance between them.'],
    ['aem06-05-q02','Check for an even number of equal-width subintervals before applying the Simpson weights. Keep the two endpoint weights separate.'],
    ['aem07-03-q02','Check the curvature before evaluating the Newton step and verify that the result meets the required minimum conditions.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
