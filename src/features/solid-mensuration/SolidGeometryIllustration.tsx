import React from 'react';

/** Original, self-contained SVG teaching illustrations, not extracted book figures.
 * Lines and labels emphasize mathematical relationships; dimensions are not drawn to scale. */
type Variant = 'planes'|'skew'|'dihedral'|'box'|'polyhedron'|'net'|'prism'|'oblique-prism'|'cylinder'|'horizontal-tank'|'oblique-cylinder'|'pipe'|'pyramid'|'oblique-pyramid'|'cone'|'oblique-cone'|'conic-frustum'|'pyramid-frustum'|'sphere'|'hemisphere'|'inscribed'|'cap'|'segment'|'tetrahedron'|'ellipsoid'|'torus'|'composite'|'bore'|'similar'|'section'|'revolution'|'cavalieri'|'prismoid'|'pappus'|'units';
const variantFor=(id:string):Variant=>({
 '036':'planes','037':'skew','038':'dihedral','039':'polyhedron','040':'box','041':'net',
 '042':'prism','043':'prism','044':'oblique-prism','045':'box',
 '046':'cylinder','047':'cylinder','048':'oblique-cylinder','049':'pipe',
 '050':'pyramid','051':'pyramid','052':'oblique-pyramid',
 '053':'cone','054':'cone','055':'oblique-cone',
 '056':'conic-frustum','057':'pyramid-frustum','058':'sphere','059':'hemisphere','060':'inscribed','061':'cap','062':'segment','063':'tetrahedron','064':'ellipsoid','065':'torus',
 '066':'composite','067':'bore','068':'similar','069':'section','070':'revolution','071':'cavalieri','072':'prismoid','073':'pappus','074':'pappus','075':'horizontal-tank','076':'pipe','077':'cylinder','078':'units'
} as Record<string,Variant>)[id.slice(-3)] || 'box';
const labelFor=(id:string)=>({
'036':'Intersecting planes','037':'Skew lines do not share a plane','038':'Dihedral angle measured across edge','039':'Vertices, edges, and faces','040':'The diagonal joins opposite vertices','041':'Unfolded net of a box; sections require a cutting plane','042':'Right prism with perpendicular altitude','043':'Base area × perpendicular height','044':'Oblique prism: use perpendicular height','045':'Orthogonal edges of a cuboid','046':'Right circular cylinder: curved wall','047':'Cylinder: V = base area × h','048':'Oblique cylinder: use vertical altitude','049':'Pipe: outer and inner radii','050':'Right regular pyramid: face slant height','051':'Pyramid: V = Bh/3','052':'Oblique pyramid: altitude differs from edge','053':'Right circular cone: slant height','054':'Right cone: include base only if closed','055':'Oblique cone: avoid right-cone area shortcut','056':'Right circular frustum: two radii','057':'Pyramidal frustum: parallel similar bases','058':'Sphere: center to surface radius','059':'Curved hemisphere and optional base','060':'Sphere inside a cube','061':'Spherical cap: pole-to-cut height','062':'Two parallel cutting planes','063':'Regular tetrahedron','064':'Ellipsoid: three semiaxes','065':'Ring torus: R > r','066':'Composite volumes: sum disjoint parts','067':'Through-hole removes cylindrical volume','068':'Scaling: L:k, A:k², V:k³','069':'Parallel cut leaves a frustum','070':'Rotate region about the axis','071':'Corresponding slices have equal area','072':'Measure both ends and exact midpoint','073':'Plane region revolves about external axis','074':'Curve revolves about nonintersecting axis','075':'Tank: capacity vs actual fill','076':'Material volume vs inner void','077':'Fixed-volume optimal cylinder: h = 2r','078':'Length, area, and volume scale differently'
} as Record<string,string>)[id.slice(-3)]||'Schematic geometry';
const ink='#4f46e5',light='#c7d2fe',dashed='#818cf8';
const axis=<path d="M150 25 V185" fill="none" stroke={dashed} strokeWidth="2" strokeDasharray="5 5"/>;
const baseEllipse=<ellipse cx="150" cy="166" rx="79" ry="24" fill="none" stroke={ink} strokeWidth="2"/>;
const height=<><path d="M153 67V166" fill="none" stroke={ink} strokeWidth="1.8" strokeDasharray="5 4"/><text x="161" y="118" fontSize="15" fill={ink}>h ⟂</text></>;
const box=<><path d="M68 72 L175 47 235 78 126 108 Z" fill="#e0e7ff" stroke={ink} strokeWidth="2"/><path d="M68 72V166L126 199V108Z" fill={light} stroke={ink} strokeWidth="2"/><path d="M126 108L235 78V171L126 199Z" fill="#eef2ff" stroke={ink} strokeWidth="2"/></>;
const cylinder=<><path d="M71 65v100a79 24 0 0 0 158 0V65" fill={light} fillOpacity=".6" stroke={ink} strokeWidth="2"/><ellipse cx="150" cy="65" rx="79" ry="24" fill="#eef2ff" stroke={ink} strokeWidth="2"/>{baseEllipse}{height}<path d="M150 65h78" stroke={ink}/><text x="190" y="59" fontSize="14" fill={ink}>r</text></>;
const cone=<><path d="M150 32L71 164Q150 210 229 164Z" fill={light} fillOpacity=".65" stroke={ink} strokeWidth="2"/>{baseEllipse}<path d="M150 32V166" stroke={ink} strokeDasharray="5 5"/><path d="M150 166h77" stroke={ink}/><text x="160" y="112" fontSize="15" fill={ink}>h</text><text x="189" y="151" fontSize="15" fill={ink}>r</text><text x="88" y="109" fontSize="15" fill={ink}>ℓ</text></>;
const sphere=<><circle cx="150" cy="110" r="76" fill={light} fillOpacity=".55" stroke={ink} strokeWidth="2"/><ellipse cx="150" cy="110" rx="76" ry="24" fill="none" stroke={dashed} strokeDasharray="5 4"/><circle cx="150" cy="110" r="3" fill={ink}/><path d="M150 110L212 67" stroke={ink} strokeWidth="2"/><text x="174" y="80" fill={ink} fontSize="15">R</text></>;
const pyramid=<><path d="M149 30L66 160 146 197 240 159Z" fill={light} fillOpacity=".55" stroke={ink} strokeWidth="2"/><path d="M149 30V179 M66 160L240 159 M146 197L240 159" stroke={dashed} strokeWidth="1.5" strokeDasharray="5 5"/><text x="157" y="108" fill={ink} fontSize="15">h</text><text x="93" y="105" fill={ink} fontSize="15">ℓ</text></>;
const frustum=<><path d="M108 56L69 165Q150 212 232 165L191 56Z" fill={light} fillOpacity=".6" stroke={ink} strokeWidth="2"/><ellipse cx="150" cy="56" rx="42" ry="13" fill="#eef2ff" stroke={ink} strokeWidth="2"/><ellipse cx="150" cy="165" rx="82" ry="26" fill="none" stroke={ink} strokeWidth="2"/><path d="M150 56v110 M150 56h42 M150 165h82" stroke={dashed} strokeDasharray="4 4"/><text x="153" y="113" fill={ink} fontSize="14">h</text><text x="168" y="44" fill={ink} fontSize="14">r</text><text x="198" y="154" fill={ink} fontSize="14">R</text></>;
const diagram=(variant:Variant):React.ReactNode=>{
 switch(variant){
 case 'planes':case 'dihedral':return <><path d="M42 133L150 62 265 114 152 188Z" fill={light} fillOpacity=".75" stroke={ink} strokeWidth="2"/><path d="M68 56L170 154 205 49 130 21Z" fill="#f5d0fe" fillOpacity=".75" stroke="#9333ea" strokeWidth="2"/><path d="M125 102L188 138" stroke={ink} strokeWidth="3"/><text x="173" y="91" fill={ink} fontSize="14">{variant==='dihedral'?'θ':'edge'}</text></>;
 case 'skew':return <>{box}<path d="M68 72L126 108" stroke="#d946ef" strokeWidth="4"/><path d="M235 78L235 171" stroke="#0d9488" strokeWidth="4"/><text x="33" y="210" fontSize="12" fill={ink}>Noncoplanar edges (skew)</text></>;
 case 'polyhedron':return <>{box}<circle cx="68" cy="72" r="4" fill="#a21caf"/><text x="31" y="63" fill="#a21caf" fontSize="13">V</text><text x="148" y="63" fill={ink} fontSize="13">E</text><text x="174" y="154" fill={ink} fontSize="13">F</text></>;
 case 'box':return <>{box}<path d="M68 166L235 78" stroke="#d946ef" strokeWidth="2.5" strokeDasharray="6 4"/><text x="157" y="139" fill="#a21caf" fontSize="13">d</text></>;
 case 'net':return <g stroke={ink} strokeWidth="2">
   <rect x="43" y="83" width="32" height="55" fill="#e0e7ff"/>
   <rect x="75" y="83" width="76" height="55" fill={light}/>
   <rect x="151" y="83" width="32" height="55" fill="#e0e7ff"/>
   <rect x="183" y="83" width="76" height="55" fill={light}/>
   <rect x="75" y="51" width="76" height="32" fill="#eef2ff"/>
   <rect x="75" y="138" width="76" height="32" fill="#eef2ff"/>
 </g>;
 case 'prism':return <>{box}{height}<text x="98" y="192" fontSize="14" fill={ink}>B</text></>;
 case 'oblique-prism':return <><path d="M45 93L141 68 200 98 105 125Z M45 93V181L105 209V125 M105 125L200 98V186L105 209 M45 181L141 155L200 186" fill={light} fillOpacity=".5" stroke={ink} strokeWidth="2"/><path d="M141 68V155" stroke={ink} strokeDasharray="4 4"/><text x="149" y="142" fill={ink} fontSize="15">h ⟂</text></>;
 case 'oblique-cylinder':return <><path d="M90 57 L64 162Q143 210 222 162L246 57" fill={light} fillOpacity=".5" stroke={ink} strokeWidth="2"/><ellipse cx="168" cy="57" rx="78" ry="23" fill="#eef2ff" stroke={ink} strokeWidth="2"/><ellipse cx="143" cy="162" rx="79" ry="24" fill="none" stroke={ink} strokeWidth="2"/><path d="M168 57V162" stroke={ink} strokeDasharray="5 5"/><text x="178" y="122" fill={ink} fontSize="15">h ⟂</text></>;
 case 'cylinder':return cylinder;
 case 'horizontal-tank':return <><path d="M78 60H221V172H78Z" fill={light} fillOpacity=".32" stroke={ink} strokeWidth="2"/><ellipse cx="78" cy="116" rx="29" ry="56" fill="#eef2ff" stroke={ink} strokeWidth="2"/><ellipse cx="221" cy="116" rx="29" ry="56" fill="none" stroke={ink} strokeWidth="2"/><path d="M78 116H221" stroke="#0d9488" strokeWidth="3" strokeDasharray="6 3"/><path d="M51 116Q78 170 107 116H221Q251 168 251 116" fill="#67e8f9" fillOpacity=".48" stroke="none"/><text x="121" y="106" fill="#0d9488" fontSize="14">waterline</text><text x="218" y="198" fill={ink} fontSize="14">length</text></>;

 case 'pipe':return <>{cylinder}<ellipse cx="150" cy="65" rx="43" ry="12" fill="#fff" stroke="#9333ea" strokeWidth="2"/><path d="M107 65V165 M193 65V165" stroke="#9333ea" strokeDasharray="5 5"/><text x="163" y="78" fill="#9333ea" fontSize="13">r</text><text x="213" y="86" fill={ink} fontSize="13">R</text></>;
 case 'pyramid':return pyramid;
 case 'oblique-pyramid':return <>
   <path d="M103 35L68 160 148 196 239 158Z" fill={light} fillOpacity=".55" stroke={ink} strokeWidth="2"/>
   <path d="M103 35L148 196" stroke={ink} strokeWidth="2"/>
   <path d="M68 160L159 122 239 158 M103 35L159 122" fill="none" stroke={dashed} strokeDasharray="5 5"/>
   <line x1="103" y1="35" x2="103" y2="161" stroke="#0d9488" strokeWidth="2" strokeDasharray="4 4"/>
   <circle cx="103" cy="161" r="3" fill="#0d9488"/>
   <text x="110" y="112" fill="#0d9488" fontSize="14">h ⟂</text>
 </>;
 case 'cone':return cone;
 case 'oblique-cone':return <><path d="M105 25L71 164Q150 210 229 164Z" fill={light} fillOpacity=".65" stroke={ink} strokeWidth="2"/>{baseEllipse}<path d="M105 25V165" stroke={ink} strokeDasharray="5 5"/><text x="111" y="113" fill={ink} fontSize="15">h ⟂</text></>;
 case 'conic-frustum':return frustum;
 case 'pyramid-frustum':return <><path d="M110 62L64 166 146 206 241 165 185 62Z" fill={light} fillOpacity=".5" stroke={ink} strokeWidth="2"/><path d="M110 62L145 84 185 62 150 43Z" fill="#eef2ff" stroke={ink} strokeWidth="2"/><path d="M145 84V206" stroke={dashed} strokeDasharray="5 5"/><text x="152" y="129" fill={ink} fontSize="14">h</text></>;
 case 'sphere':return sphere;
 case 'hemisphere':return <><path d="M67 150A83 83 0 0 1 233 150Q150 194 67 150Z" fill={light} fillOpacity=".7" stroke={ink} strokeWidth="2"/><ellipse cx="150" cy="150" rx="83" ry="24" fill="none" stroke={ink} strokeWidth="2"/><path d="M150 150h83" stroke={ink}/><text x="186" y="143" fill={ink} fontSize="14">R</text></>;
 case 'inscribed':return <><rect x="97" y="31" width="155" height="155" fill="#eef2ff" fillOpacity=".5" stroke={dashed} strokeDasharray="5 5" strokeWidth="2"/><rect x="65" y="60" width="155" height="155" fill={light} fillOpacity=".27" stroke={ink} strokeWidth="2"/><path d="M65 60L97 31M220 60L252 31M220 215L252 186" stroke={ink} strokeWidth="2"/><circle cx="142.5" cy="137.5" r="77.5" fill={light} fillOpacity=".7" stroke="#a21caf" strokeWidth="2"/><path d="M142.5 137.5H220" stroke="#a21caf" strokeWidth="1.8"/><text x="174" y="129" fill="#a21caf" fontSize="14">R</text></>;

 case 'cap':return <>{sphere}<path d="M77 92H223" stroke="#d946ef" strokeWidth="3"/><path d="M150 34V92" stroke="#d946ef" strokeWidth="2"/><text x="156" y="66" fill="#a21caf" fontSize="15">h</text><path d="M92 64Q150 -30 207 64" fill={light} fillOpacity=".4"/></>;
 case 'segment':return <>{sphere}<path d="M95 63H205 M79 146H221" stroke="#d946ef" strokeWidth="3"/><path d="M150 63V146" stroke="#d946ef" strokeDasharray="4 4"/><text x="157" y="104" fill="#a21caf" fontSize="15">h</text></>;
 case 'tetrahedron':return <><path d="M150 31L64 168 154 190 235 166Z" fill={light} fillOpacity=".55" stroke={ink} strokeWidth="2"/><path d="M150 31L154 190 M64 168L235 166" stroke={ink} strokeWidth="2"/><path d="M150 31L154 190" stroke={dashed}/><text x="116" y="129" fill={ink} fontSize="15">a</text></>;
 case 'ellipsoid':return <><ellipse cx="150" cy="117" rx="113" ry="64" fill={light} fillOpacity=".6" stroke={ink} strokeWidth="2"/><ellipse cx="150" cy="117" rx="40" ry="64" fill="none" stroke={dashed} strokeDasharray="5 4"/><path d="M38 117H263 M150 53V181" stroke={dashed} strokeDasharray="5 4"/><text x="198" y="108" fill={ink} fontSize="14">a</text><text x="157" y="75" fill={ink} fontSize="14">b</text></>;
 case 'torus':return <>
   <circle cx="145" cy="108" r="91" fill={light} stroke={ink} strokeWidth="2"/>
   <circle cx="145" cy="108" r="49" fill="#fff" stroke={ink} strokeWidth="2"/>
   <circle cx="145" cy="108" r="70" fill="none" stroke={dashed} strokeDasharray="5 5"/>
   <line x1="145" y1="108" x2="215" y2="108" stroke="#a21caf" strokeWidth="2"/>
   <line x1="215" y1="108" x2="236" y2="108" stroke="#0d9488" strokeWidth="2"/>
   <circle cx="145" cy="108" r="3" fill="#a21caf"/><circle cx="215" cy="108" r="3" fill={ink}/>
   <text x="175" y="99" fill="#a21caf" fontSize="14">R</text>
   <text x="224" y="99" fill="#0d9488" fontSize="14">r</text>
   <text x="123" y="211" fill={ink} fontSize="12">Top view</text>
 </>;
 case 'composite':return <>{cylinder}<path d="M71 65Q150 -42 229 65" fill={light} fillOpacity=".5" stroke={ink} strokeWidth="2"/><text x="241" y="114" fill={ink} fontSize="14">+</text></>;
 case 'bore':return <>{box}<ellipse cx="151" cy="78" rx="26" ry="12" fill="#fff" stroke="#9333ea" strokeWidth="2"/><path d="M125 78V173 M177 78V173" stroke="#9333ea" strokeDasharray="4 4"/></>;
 case 'similar':return <><g transform="translate(0 50) scale(.65)">{box}</g><g transform="translate(132 -20) scale(.75)">{box}</g><path d="M113 138H159" stroke="#d946ef" strokeWidth="2"/><text x="123" y="131" fill="#a21caf">k</text></>;
 case 'section':return <>{cone}<path d="M94 97H206" stroke="#d946ef" strokeWidth="3"/><ellipse cx="150" cy="97" rx="56" ry="16" fill="none" stroke="#d946ef" strokeWidth="2"/></>;
 case 'revolution':return <>{axis}<rect x="150" y="55" width="73" height="113" fill={light} fillOpacity=".6" stroke={ink} strokeWidth="2"/><path d="M116 70Q73 110 116 154" stroke="#d946ef" strokeWidth="3" fill="none"/><path d="M105 146l11 9 7 -11" stroke="#d946ef" strokeWidth="2" fill="none"/><text x="162" y="48" fill={ink} fontSize="14">rotate</text></>;
 case 'cavalieri':return <><g transform="translate(-35 -5) scale(.65)">{cylinder}</g><g transform="translate(115 4) scale(.63)"><path d="M88 50L68 169Q150 205 230 169L245 50" fill={light} stroke={ink} strokeWidth="2"/><ellipse cx="166" cy="50" rx="78" ry="24" fill="#eef2ff" stroke={ink} strokeWidth="2"/><ellipse cx="149" cy="169" rx="82" ry="24" fill="none" stroke={ink} strokeWidth="2"/></g><path d="M40 146H265" stroke="#d946ef" strokeDasharray="6 4" strokeWidth="2"/><text x="128" y="199" fill={ink} fontSize="12">equal sections</text></>;
 case 'prismoid':return <><path d="M71 178L222 178 185 50 106 50Z" fill={light} fillOpacity=".6" stroke={ink} strokeWidth="2"/><path d="M86 115H208" stroke="#d946ef" strokeWidth="3" strokeDasharray="7 4"/><text x="218" y="51" fill={ink} fontSize="14">Aₕ</text><text x="216" y="121" fill="#a21caf" fontSize="14">Aₘ</text><text x="225" y="188" fill={ink} fontSize="14">A₀</text></>;
 case 'pappus':return <>{axis}<circle cx="86" cy="104" r="29" fill={light} stroke={ink} strokeWidth="2"/><path d="M86 104H150" stroke="#d946ef" strokeDasharray="5 4" strokeWidth="2"/><text x="113" y="96" fill="#a21caf" fontSize="14">d</text><path d="M150 40C267 40 267 168 150 168" fill="none" stroke="#0d9488" strokeWidth="3" strokeDasharray="6 4"/><text x="201" y="45" fill="#0d9488" fontSize="13">2πd</text></>;
 case 'units':return <>{box}<path d="M68 166L124 198" stroke="#d946ef" strokeWidth="3"/><text x="88" y="178" fill="#a21caf" fontSize="14">L</text><text x="95" y="55" fill={ink} fontSize="13">L²</text><text x="168" y="142" fill={ink} fontSize="13">L³</text></>;
 default:return box;
 }
};
export const SolidGeometryIllustration:React.FC<{topicId:string;compact?:boolean}>=({topicId,compact=false})=>{
 const variant=variantFor(topicId);
 return <figure className={`flex flex-col items-center rounded-2xl bg-indigo-50/60 border border-indigo-100 ${compact?'p-2':'p-3 sm:p-4'}`}>
  <svg viewBox="0 0 300 220" role="img" aria-label={`${labelFor(topicId)}; schematic not to scale`} className="w-full max-w-[380px] max-h-[215px]">
   <title>{labelFor(topicId)} — original educational illustration, not to scale</title>
   {diagram(variant)}
  </svg>
  <figcaption className="text-center text-xs text-slate-600 font-medium leading-5">{labelFor(topicId)} <span className="block text-[10px] text-slate-500">Schematic — not to scale</span></figcaption>
 </figure>;
};
