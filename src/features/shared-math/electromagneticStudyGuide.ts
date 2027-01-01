import { SHARED_MATH_LESSON_SPECS } from './sharedMathContent';

const trapTitles:Readonly<Record<string,string>>={
  'shared-math-vector-analysis':'Normalizing a zero vector or treating a changing basis as fixed',
  'shared-math-field-derivatives':'Skipping direction normalization or reversing a curl component',
  'shared-math-integral-theorems':'Reversing the orientation or overlooking a singularity',
};

const byId=new Map(SHARED_MATH_LESSON_SPECS.map(lesson=>[lesson.id,lesson.caution]));

export function emMisconception(lessonId:string){
  const title=trapTitles[lessonId];
  const correction=byId.get(lessonId);
  return title&&correction?{title,correction}:undefined;
}

export function emFormulaPriority(lessonId:string){
  return lessonId==='shared-math-vector-analysis'||lessonId==='shared-math-field-derivatives';
}

export const EM_CHALLENGE_SETS = [
  {id:'em-vector-fundamentals',title:'Vector operations and directions',seconds:90,description:'Vector components, products, directions, and a first field-derivatives question.',items:[
    ['shared-math-a-01','A cyclic permutation of a scalar triple product preserves its sign. Swapping two factors reverses it.'],
    ['shared-math-a-02','Compute velocity crossed with the field in that order, then apply the signed charge. Check the instantaneous power by dotting the force with the velocity.'],
    ['shared-math-b-02','Use the zero dot product with the lever arm to find the allowed force direction. Then use the signed z-component of the torque to set the scale.'],
    ['shared-math-b-03','Use the scalar triple product for the signed volume. Swapping two vectors reverses the determinant sign and preserves the geometric volume.'],
    ['shared-math-a-04','Use the divergence theorem on the small ball. The net outward flux divided by its volume approaches the scalar divergence at its center.'],
  ]},
  {id:'em-field-derivatives',title:'Field derivatives',seconds:150,description:'Directional derivatives, gradient, divergence, and curl, with a vector-operations question.',items:[
    ['shared-math-a-03','Apply the dot-product rule in the requested order. Differentiate the measured field along the path for the first term and the position vector for the second.'],
    ['shared-math-a-05','Normalize both directions. Dot each unit vector with the gradient at the given point and compare the two rates per unit distance.'],
    ['shared-math-a-06','Compute the divergence and the z-component of the curl separately. Apply both conditions and check whether either one restricts the second parameter.'],
    ['shared-math-b-04','The field value stays constant along tangent directions on a level surface. The gradient has zero dot product with each of those directions.'],
    ['shared-math-b-06','Evaluate the gradient at the point and dot it with each unit direction. The sign of each product gives the sign of that directional derivative.'],
  ]},
  {id:'em-integral-theorems',title:'Vector integral theorems',seconds:240,description:'The choice, conditions, and orientation of Green’s, Stokes’, and the divergence theorem.',items:[
    ['shared-math-a-07','The divergence theorem uses the outward normal on the full closed surface. Reversing the normal reverses the flux sign.'],
    ['shared-math-a-08','Choose an orientable surface on and near which the field is smooth. Orient its normal by the right-hand rule to match the given boundary traversal.'],
    ['shared-math-a-09','Close the cylinder with its bottom disk. Compute the total outward flux, then subtract the bottom flux using its downward outward normal.'],
    ['shared-math-b-08','Keep the annular region on your left along each boundary. With the outer boundary counterclockwise, follow the inner boundary clockwise.'],
    ['shared-math-b-09','Use Green’s circulation integrand Qₓ − Pᵧ and integrate only over the annulus. The inner boundary runs clockwise and the polar area element contributes a factor of r.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
