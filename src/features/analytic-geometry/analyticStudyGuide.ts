import lessons from './analyticLessons.json';

const trapTitles=[
  'Assigning a quadrant to an axis point','Mixing coordinate units','Reversing the segment division ratio',
  'Confusing vertical and horizontal slopes','Using a negative reciprocal for vertical or horizontal lines',
  'Using finite-slope form for a vertical line','Treating identical points as a unique line',
  'Using zero coefficients for a line’s normal','Looking for an intersection of distinct parallel lines',
  'Adding or losing points in a locus equation','Accepting a negative radius squared',
  'Drawing a tangent from inside a circle','Reversing the opening direction of a parabola',
  'Putting ellipse foci on the minor axis','Using asymptotes for the wrong hyperbola orientation',
  'Ignoring degeneracy when classifying a conic','Confusing a rotation of axes with a rotation of the figure',
  'Ignoring equivalent polar coordinates and negative radii','Ignoring the parameter interval and direction',
  'Confusing a vector with a point','Mixing dot products with cross products',
  'Mixing units in three-dimensional coordinates','Using a zero direction vector for a line',
  'Using a zero normal vector for a plane','Accepting a negative sphere radius squared',
  'Ignoring degenerate or imaginary quadric cases','Listing polygon vertices out of boundary order',
] as const;

const byId=new Map(lessons.map(lesson=>[lesson.topic_id,{
  priority:lesson.priority,
  title:trapTitles[Number(lesson.topic_id.slice(-3))-79],
  correction:lesson.guardrail,
}]));

export function analyticMisconception(lessonId:string){
  const entry=byId.get(lessonId);
  return entry?.title?{title:entry.title,correction:entry.correction}:undefined;
}

export function analyticFormulaPriority(lessonId:string){
  return byId.get(lessonId)?.priority==='Core';
}

export const ANALYTIC_CHALLENGE_SETS = [
  {id:'analytic-coordinates-lines',title:'Coordinates and straight lines',seconds:90,description:'Reflections, distance between points, slope, line equations, and point-to-line distance.',items:[
    ['AG-Q079-01','Reflection in the y-axis reverses the sign of x and leaves y unchanged.'],
    ['AG-Q080-01','Subtract corresponding coordinates, square both differences, and take the square root of their sum.'],
    ['AG-Q082-01','Use the same point order for both differences and check whether the horizontal difference is zero before dividing.'],
    ['AG-Q084-02','Set x=0 to find the y-intercept. In y=mx+b this gives y=b immediately.'],
    ['AG-Q086-01','Keep the absolute value around the entire numerator. The line’s normal vector must have nonzero length.'],
  ]},
  {id:'analytic-circles-conics',title:'Circles and conics',seconds:150,description:'Circle centers and tangents, parabola orientation, ellipse eccentricity, and the hyperbola transverse axis.',items:[
    ['AG-Q089-02','The circle is already in standard form. Read the center by setting both squared expressions to zero.'],
    ['AG-Q090-02','Draw the radius CT from the center C to the point of tangency T. It meets the tangent at a right angle.'],
    ['AG-Q091-02','Identify which variable is squared and check the sign of the focal parameter before naming the opening direction.'],
    ['AG-Q092-02','For a noncircular ellipse the center-to-focus distance satisfies 0<c<a, where a is the major semiaxis. Dividing by a gives 0<e<1.'],
    ['AG-Q093-02','The positive squared term determines the transverse axis. Here x² has the positive coefficient, so the transverse axis is the x-axis.'],
  ]},
  {id:'analytic-polar-vectors-space',title:'Polar coordinates, vectors, and space',seconds:240,description:'The polar origin, a common parameter, perpendicular vectors, plane normals, and sphere centers.',items:[
    ['AG-Q096-02','At r=0, both r cos θ and r sin θ are zero for every angle. All those polar pairs denote the origin.'],
    ['AG-Q097-02','Substitute the same value of t into each coordinate function to get one point on the curve.'],
    ['AG-Q099-02','A zero dot product between two nonzero vectors gives cos θ=0, so the vectors meet at a right angle.'],
    ['AG-Q102-02','Read the coefficients of x, y, and z in that order to get a normal vector (2,3,6).'],
    ['AG-Q103-02','The sphere is already in standard form. Set each squared expression to zero to read the center (−2,0,5).'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
