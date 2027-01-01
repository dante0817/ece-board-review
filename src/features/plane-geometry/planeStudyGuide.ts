import lessons from './planeLessons.json';

const trapTitles = [
  'Treating an infinite line as a segment','Complement versus supplement','Assuming perpendicularity from the sketch',
  'Using transversal rules without parallel lines','Using the drawing as proof','Measuring with an unmarked straightedge',
  'Triangle angle-sum check','Using an invalid congruence test','Degenerate triangle at equality',
  'Assuming every triangle center is inside','Using Pythagoras without a right angle','Mixing up the special-triangle legs',
  'Confusing similarity and congruence','Using a midsegment with only one midpoint','Choosing the wrong reference angle',
  'Applying Heron’s formula to invalid side lengths','Using the wrong trapezoid definition','Ignoring diagonal perpendicularity',
  'Confusing equiangular and regular polygons','Using polygon formulas outside their domain',
  'Confusing slant length and perpendicular height','Using a nonparallel side as height','Confusing apothem and radius',
  'Using area subtraction to find perimeter','Applying the area ratio directly to lengths','Confusing tangents and secants',
  'Using the wrong units for the central angle','Applying the inscribed-angle rule at the wrong vertex',
  'Using the minor-segment formula for a major segment','Ignoring the exterior-point condition',
  'Assuming the quadrilateral is cyclic','Mixing measurements from different polygons','Ignoring an extra locus constraint',
  'Assuming dilation preserves area','Confusing slope distance and horizontal distance',
] as const;

const byId=new Map(lessons.map(lesson=>[lesson.topic_id,{
  priority:lesson.priority,
  title:trapTitles[Number(lesson.topic_id.slice(-3))-1],
  correction:lesson.guardrail,
}]));

export function planeMisconception(lessonId:string){
  const entry=byId.get(lessonId);
  return entry?.title?{title:entry.title,correction:entry.correction}:undefined;
}

export function planeFormulaPriority(lessonId:string){
  return byId.get(lessonId)?.priority==='Core';
}

export const PLANE_CHALLENGE_SETS = [
  {id:'plane-angles-triangles',title:'Angles and triangles',seconds:90,description:'Angle relationships, triangle sums, congruence and right triangles.',items:[
    ['PG-Q002-01','Decide whether the angles add to 90° or 180° before subtracting.'],
    ['PG-Q004-01','Check that the lines are parallel before using a transversal angle relationship.'],
    ['PG-Q007-01','The interior angles total 180°. Enter both known angles in parentheses if subtracting their sum in one line.'],
    ['PG-Q008-02','Match corresponding parts before applying a congruence test. AAA establishes similarity.'],
    ['PG-Q011-01','Identify the hypotenuse first. Take the square root after evaluating the entire sum or difference of squares.'],
  ]},
  {id:'plane-polygon-areas',title:'Polygons and composite areas',seconds:150,description:'Polygon angles, perpendicular heights, area subtraction and scaling.',items:[
    ['PG-Q020-01','Use n(n − 3)/2 for the number of diagonals. Exclude each vertex and its two neighbors, then divide by two because each diagonal is counted at both endpoints.'],
    ['PG-Q021-01','Choose the height perpendicular to the stated base. The area is in square units.'],
    ['PG-Q022-01','Average the parallel bases before multiplying by the perpendicular height.'],
    ['PG-Q024-01','Compute all areas in the same units and distinguish included regions from cutouts.'],
    ['PG-Q025-02','Apply the length scale factor once to lengths and twice to area.'],
  ]},
  {id:'plane-circles-field-work',title:'Circles and field measurements',seconds:240,description:'Arc lengths, circle intersections, segments, tangent lengths and horizontal distances.',items:[
    ['PG-Q027-02','Use the fraction of a full turn for degrees, or multiply the radius by the central angle in radians.'],
    ['PG-Q028-02','For chords that intersect inside a circle, multiply the two segments on each chord and set the products equal. Divide by the known segment on the chord with the missing length.'],
    ['PG-Q029-02','Distinguish a sector from a segment. Use the angle-mode setting that matches the input when evaluating a sine.'],
    ['PG-Q030-01','A radius to a point of tangency is perpendicular to the tangent. Identify the hypotenuse before subtracting squares.'],
    ['PG-Q035-02','Label the sloping and horizontal distances separately and check the angle reference before using a trig ratio.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
