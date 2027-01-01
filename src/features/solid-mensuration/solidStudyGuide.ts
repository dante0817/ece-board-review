import lessons from '../../data/geometry/solidMensurationLessons.json';

const trapTitles = [
  'Inferring perpendicularity from perspective','Confusing skew and parallel lines','Measuring a dihedral angle from the wrong rays',
  'Applying Euler’s relation outside its conditions','Using nonorthogonal dimensions for a space diagonal','Confusing projected area with face area',
  'Mixing lateral area and total area','Assuming a prism has a rectangular base','Using a slanted edge as height',
  'Treating an oblique parallelepiped as a box','Miscounting cylinder end caps','Confusing radius and diameter',
  'Applying the right-cylinder surface formula to an oblique cylinder','Confusing pipe material with void capacity',
  'Confusing face slant height and vertical altitude','Omitting the pyramid volume factor','Using regular-pyramid area for an irregular pyramid',
  'Applying the right-cone area formula outside its conditions','Counting a cone base that is absent',
  'Using right-cone lateral area for an oblique cone','Using slant height in frustum volume','Assuming the frustum bases are similar',
  'Using sphere diameter as radius','Confusing curved hemisphere area with total area','Mixing face and space diagonals',
  'Confusing sphere radius and cap base radius','Mixing spherical caps, segments, and sectors',
  'Using regular-polyhedron formulas for an irregular shape','Assuming a general ellipsoid has an elementary area formula',
  'Using the ring-torus formula outside its radius conditions','Double-counting overlap','Confusing removed material and remaining volume',
  'Scaling volume linearly','Leaving the cutting plane unspecified','Ignoring the rotation axis or overlap',
  'Checking just one slice for Cavalieri’s principle','Using the prismoidal rule for arbitrary samples',
  'Using Pappus’s volume theorem with an interior axis','Retracing surface in Pappus’s surface theorem',
  'Treating a partial horizontal tank as a full cylinder','Confusing exposed surface and material volume',
  'Skipping boundary cases in optimization','Mixing length units before calculating',
] as const;

const byId=new Map(lessons.map(lesson=>[lesson.topic_id,{
  priority:lesson.priority,
  title:trapTitles[Number(lesson.topic_id.slice(-3))-36],
  correction:lesson.guardrail,
}]));

export function solidMisconception(lessonId:string){
  const entry=byId.get(lessonId);
  return entry?.title?{title:entry.title,correction:entry.correction}:undefined;
}

export function solidFormulaPriority(lessonId:string){
  return byId.get(lessonId)?.priority==='Core';
}

export const SOLID_CHALLENGE_SETS = [
  {id:'solid-prisms-cylinders',title:'Prisms and cylinders',seconds:90,description:'Diagonals, base area, right and oblique prisms, and cylinders.',items:[
    ['SMP-040-01','Identify the three perpendicular dimensions. Group the sum of squares under one square root.'],
    ['SMP-042-01','Label the lateral faces and the ends before deciding which areas to add.'],
    ['SMP-043-01','Compute the area of the actual base before multiplying by perpendicular height.'],
    ['SMP-044-02','Use the distance perpendicular to the parallel bases for volume.'],
    ['SMP-047-01','Convert a diameter to a radius before squaring. Check that the result uses cubic units.'],
  ]},
  {id:'solid-pyramids-frustums',title:'Pyramids, cones, and frustums',seconds:150,description:'Slant height, perpendicular height, and the formulas for tapered solids.',items:[
    ['SMP-050-C1','Identify the altitude of a triangular face before using a lateral-area formula.'],
    ['SMP-051-02','Keep the factor of one third with base area times perpendicular height.'],
    ['SMP-053-C1','For a right circular cone, separate the slant height used for curved surface area from the vertical height used for volume.'],
    ['SMP-056-C1','Enter the two squared radii and their product as one grouped sum. Use the perpendicular height.'],
    ['SMP-057-C1','Check that the bases are similar and parallel. Keep the base-area product inside the square root when using the volume formula.'],
  ]},
  {id:'solid-composite-tanks',title:'Composite solids and capacity',seconds:240,description:'Spheres, hollow solids, material removed, scaling, and tank capacity.',items:[
    ['SMP-058-C1','Convert diameter to radius first. Surface area uses the square of the radius; volume uses its cube.'],
    ['SMP-049-C1','For a pipe, distinguish the annular region of material from the circular opening. Group any subtraction before multiplying by length.'],
    ['SMP-067-C1','Mark the original solid and the removed region separately. Use one system of units for both.'],
    ['SMP-068-C1','Cube the linear scale factor to compare volumes of similar solids.'],
    ['SMP-075-C1','Check tank orientation and whether it is fully or partially filled before selecting a capacity formula.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
