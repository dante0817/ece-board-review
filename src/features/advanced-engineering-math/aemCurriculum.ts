import curriculumJson from './aemCurriculum.json';
export interface AEMSyllabusEntry {
 id:string;moduleId:string;title:string;runtimeLessonId:string;tos:string;relationship:string;
 objective:string;formula:string;validation_requirements:string;proposedTrackingId:string;
 sources:{locator:string;status:string}[];prerequisites:string[];
}
export const AEM_SYLLABUS:readonly AEMSyllabusEntry[]=curriculumJson as AEMSyllabusEntry[];
export const AEM_MODULES=[
 {id:'AEM01',title:'Complex Numbers and Applications',tos:'4.1'},
 {id:'AEM02',title:'Power Series and Special Functions',tos:'4.2'},
 {id:'AEM03',title:'Fourier Series and Transforms',tos:'4.2'},
 {id:'AEM04',title:'Partial Differential Equations',tos:'4.3'},
 {id:'AEM05',title:'Simultaneous Linear and Nonlinear Equations',tos:'4.4'},
 {id:'AEM06',title:'Numerical Differentiation and Integration',tos:'4.5'},
 {id:'AEM07',title:'Numerical Optimization',tos:'4.5'},
] as const;
export const AEM_TOS_BLUEPRINT={
 version:'PRC EELE Resolution No. 10 (2022) · AEM subsection 4.0; provisional developmental blueprint, not exam certification',
 cells:[
  {tos:'4.1',knowledge:0,comprehension:0,application:2,analysis:0,total:2},
  {tos:'4.2',knowledge:0,comprehension:0,application:2,analysis:2,total:4},
  {tos:'4.3',knowledge:0,comprehension:0,application:2,analysis:1,total:3},
  {tos:'4.4',knowledge:0,comprehension:0,application:2,analysis:1,total:3},
  {tos:'4.5',knowledge:0,comprehension:0,application:2,analysis:1,total:3},
 ],
} as const;
