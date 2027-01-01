import { SHARED_MATH_LESSON_SPECS } from './sharedMathContent';

const trapTitles:Readonly<Record<string,string>>={
  'shared-math-poles-zeros':'Treating a cancelled mode as proof of internal stability',
  'shared-math-transient-response':'Using the underdamped step formulas outside their model',
  'shared-math-block-and-signal-flow':'Moving a junction without preserving its branch signals',
};

const byId=new Map(SHARED_MATH_LESSON_SPECS.map(lesson=>[lesson.id,lesson.caution]));

export function controlMisconception(lessonId:string){
  const title=trapTitles[lessonId];
  const correction=byId.get(lessonId);
  return title&&correction?{title,correction}:undefined;
}

export function controlFormulaPriority(lessonId:string){
  return lessonId==='shared-math-poles-zeros'||lessonId==='shared-math-transient-response';
}

export const CONTROL_CHALLENGE_SETS = [
  {id:'control-poles-stability',title:'Poles, zeros, and stability',seconds:90,description:'Transfer functions, cancellation, closed-loop poles, and first-order response.',items:[
    ['shared-math-a-18','Cancel the common factor to find the reduced input-output pole. A canceled factor can hide a mode, so internal stability requires information about the realization.'],
    ['shared-math-a-19','Form the closed-loop quadratic for negative unity feedback. Its two coefficients after the leading term must be positive for strict left-half-plane poles. Check the boundary gain separately.'],
    ['shared-math-b-18','Simple imaginary-axis poles give undamped oscillations. A bounded sinusoidal input at the pole frequency can produce an unbounded response, so check for strictly negative real parts.'],
    ['shared-math-b-19','Evaluate the digital transfer at z=1 to impose DC rejection. Reduce it at the selected value of a, then evaluate at z=−1 for the alternating input.'],
    ['shared-math-a-20','Solve the exponential deviation equation for the time to a fixed fraction. The time is proportional to τ when the target fraction is fixed between zero and one.'],
  ]},
  {id:'control-transient-response',title:'Transient response',seconds:150,description:'First-order time constants and underdamped second-order step behavior.',items:[
    ['shared-math-a-21','Write the samples one second apart using the same one-second decay factor. The ratio of the second sample to the first gives one plus that factor. Recover the final value and time constant.'],
    ['shared-math-a-22','The first peak occurs after half a damped period. Use the overshoot fraction at that peak to solve for the positive envelope decay rate, then use its negative for the pole real part.'],
    ['shared-math-b-20','Set the damping ratio to one in the characteristic polynomial. The quadratic becomes a perfect square, so the conjugate poles meet at a repeated negative real pole.'],
    ['shared-math-b-21','Read the natural frequency and damping ratio from each denominator. Check both the percent overshoot limit and the estimated 2% settling-time limit for each model.'],
    ['shared-math-b-22','Find the output at switch-off using the forced first-order response. Use that continuous output as the starting value of the free decay and solve for the elapsed time after switch-off.'],
  ]},
  {id:'control-block-signal-flow',title:'Block diagrams and signal-flow graphs',seconds:240,description:'Feedback signs, equivalent blocks, and Mason’s gain formula.',items:[
    ['shared-math-a-23','Substitute the adding summer into the forward-block equation. Move the feedback term to the left before reading the denominator.'],
    ['shared-math-a-24','Substitute the error equation into the forward path and add the feedforward branch. Use the total output for the feedback signal, including the feedforward contribution.'],
    ['shared-math-a-25','Use the self-loop in the graph determinant. Retain it in the cofactor of the path through a, since it touches only the path through b.'],
    ['shared-math-b-24','Close the inner negative-feedback loop first. Multiply its closed-loop gain by the gain-2 block before closing the outer loop around that combined forward path.'],
    ['shared-math-b-25','The two return loops share node b, so omit their product from the determinant. Both touch the only forward path, whose cofactor is one.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
