import { check, exercise as q } from './calculusCoverage';

export const integralCalculusApplications = [
  check('ic04-02',
    q('constant-washer-area', n => ['A washer has outer radius '+(n+4)+' and inner radius '+n+'. Find its area.',(8*n+16)+'π',[(4*n+16)+'π','16π',((n+4)**2)+'π'],`Subtract the disk areas. The area is π(${n+4}² − ${n}²) = ${8*n+16}π.`]),
    q('disk-volume-from-linear-radius', n => ['Revolve 0≤y≤'+n+'x for 0≤x≤1 about the x-axis. Find the volume.',n*n+'π/3',[n+'π/3',n*n+'π','π/3'],`The radius is ${n}x, giving disk area ${n*n}πx². Integrating from 0 to 1 gives ${n*n}π/3.`]),
    q('identify-radii-for-shifted-axis', n => ['A region lies between y='+n+' and y='+(n+3)+' and rotates about y=−1. What are (outer radius, inner radius)?','('+(n+4)+', '+(n+1)+')',
      ['('+(n+1)+', '+(n+4)+')','('+(n+3)+', '+n+')','(3, 0)'],'Subtract the axis height from each horizontal boundary.']),
  ),
  check('ic04-03',
    q('shell-radius-from-shifted-axis', n => ['For a vertical strip at x='+n+', find its shell radius about x=−4.',n+4,[n,4,-(n+4)],'The radius is the perpendicular distance to the axis of rotation.']),
    q('constant-height-shell-volume', n => ['Rotate 1≤x≤2, 0≤y≤'+n+' about the y-axis. Use shells to find the volume.',3*n+'π',[n+'π',2*n+'π',4*n+'π'],`The shell radius is x and its height is ${n}. Integrate 2π·${n}x from 1 to 2 to obtain ${3*n}π.`]),
    q('choose-shell-height', n => ['For a vertical shell between y=8 and y='+n+'x, with '+n+'x≤8, what is the height?','8 − '+n+'x',['8 + '+n+'x',n+'x − 8','x'],'Height is top minus bottom; x is a radius only when the axis is the y-axis.']),
  ),
  check('ic04-04',
    q('constant-force-work', n => ['A constant force of '+n+' N acts along a motion of 7 m. Find the work in joules.',7*n,[n,7,n+7],'Integrate the constant force over the given displacement.']),
    q('linear-force-work', n => ['Find the work in joules done by F(x)='+n+'x N from x=1 m to x=2 m.',3*n+'/2',[n,2*n,n+'/2'],`An antiderivative of the force is ${n}x²/2. Subtract its value at x = 1 from its value at x = 2 to obtain ${3*n}/2 J.`]),
    q('opposing-force-sign', n => ['The component of force along increasing x is constantly −'+n+' N. Find the work over an increase of 5 m.',-5*n,[5*n,-n,0],'Integrate the signed force component; an opposing force does negative work.']),
  ),
  check('ic04-05',
    q('cross-section-area-integral', n => ['Cross sections have area A(x)='+n+'x² for 0≤x≤3. Find the volume.',9*n,[3*n,27*n,6*n],`Integrate the given areas with antiderivative ${n}x³/3. Its value increases by ${9*n} between 0 and 3.`]),
    q('triangle-cross-section', n => ['Cross sections are right triangles with perpendicular legs 2x and '+n+' for 0≤x≤2. Find the volume.',2*n,[4*n,n,8*n],`Half the product of perpendicular legs 2x and ${n} gives area ${n}x. Integrate it from 0 to 2 to obtain ${2*n}.`], undefined, [8, 5]),
    q('volume-check-on-units', n => ['Cross sections of area '+n+' cm² extend through a thickness of 5 cm. What is the volume?',5*n+' cm³',[5*n+' cm²',n+' cm³','5 cm³'],'Add the constant area times the thickness; square centimetres times centimetres gives cubic centimetres.']),
  ),
  check('ic04-06',
    q('straight-line-arc-length', n => ['Find the arc length of y='+n+'x over 0≤x≤3.','3√'+(1+n*n),['3√'+n*n,'3√'+n,'√'+(1+n*n)],`The slope is ${n}, so ds/dx = √(1 + ${n}²) = √${1+n*n}. Multiply by the horizontal span 3.`]),
    q('arc-length-integrand', n => ['What is the arc-length integrand for y='+n+'x²?', '√(1 + '+4*n*n+'x²)',['√(1 + '+n*n+'x⁴)','1 + '+4*n*n+'x²','√(1 + '+2*n+'x)'],`The derivative is ${2*n}x. Square it, add 1 and take the square root to obtain √(1 + ${4*n*n}x²).`]),
    q('horizontal-curve-length', () =>
      ['Find the arc length of y = 9 from x = 1 to x = 9.', 8, [1, 9, 0], 'This segment is horizontal. Its arc length is the endpoint difference 9 − 1 = 8.'],
      ['A horizontal segment is traced by x = 8 − 2t and y = −4 for 0 ≤ t ≤ 7/2. What is its arc length?', 7, [1, 8, '7/2'], 'Its speed is 2 and the parameter interval has length 7/2. The arc length is 2·(7/2) = 7.']),
  ),
  check('ic04-07',
    q('cylinder-surface-area', n => ['Rotate y='+n+' from x=0 to x=5 about the x-axis. Find the curved surface area, excluding end caps.',10*n+'π',[5*n+'π',(n+4)**2+'π',2*n+'π'],'The radius is constant and the arc-length factor is 1, so multiply circumference by length.']),
    q('slant-length-surface-factor', n => {
      const slope = n + 2;
      const square = 1 + slope*slope;
      return [
        `For rotating y = ${slope}x, x ≥ 0, about the x-axis, which factor gives ds/dx?`, `√${square}`,
        [slope, square, `√${1+slope}`], `The slope is ${slope}. The arc-length factor is √(1 + ${slope}²) = √${square}.`,
      ];
    }),
    q('surface-vs-disk-integrand', n => ['For rotating y='+n+'x, x≥0, about the x-axis, which expression is the curved surface area integrand?',
      2*n+'πx√'+(1+n*n),[n*n+'πx²',2*n+'πx','√'+(1+n*n)],`Multiply the circumference 2π·${n}x by the arc-length factor √${1+n*n}.`]),
  ),
  check('ic04-08',
    q('pressure-at-depth', n => ['At depth '+n+' m in a fluid of constant density ρ, what is gauge pressure? ',n+'ρg',['ρg',n*n+'ρg','ρg/'+n],'Hydrostatic gauge pressure equals density times gravity times depth.']),
    q('horizontal-plate-uniform-pressure', n => ['A horizontal plate of area 7 m² lies at depth '+n+' m below the free surface of a fluid with constant density ρ. If g is gravitational acceleration, what is the force on one face due to gauge pressure?',7*n+'ρg',[n+'ρg','7ρg',7*n*n+'ρg'],`Gauge pressure is p = ρgh = ${n}ρg at every point on the plate. Multiplying by its area, 7 m², gives force ${7*n}ρg.`]),
    q('vertical-strip-force', n => ['A vertical plate has width '+n+' m at depth h. Which differential force acts on a strip of depth thickness dh?',n+'ρg h dh',[n+'ρg dh','ρg h dh','ρg h² dh'],`At depth h the pressure is ρgh. The strip area is ${n} dh, so the force is ${n}ρgh dh.`]),
  ),
  check('ic04-09',
    q('uniform-rod-center', n => ['Where is the center of mass of a uniform rod on ['+n+', '+(n+6)+']?',n+3,[n+6,3,n+2],'Constant density places the center at the midpoint.']),
    q('mass-weighted-two-point-mean', n => ['A '+n+' kg mass is at x=0 and a '+3*n+' kg mass is at x=8. Find the center coordinate.',6,[4,8,2],`The moment is ${n}·0 + ${3*n}·8 = ${24*n}. The total mass is ${4*n}, so the center coordinate is 6.`],
      ['A 5 kg mass is at x = −2 m and a 3 kg mass is at x = 10 m. Find the center-of-mass coordinate in metres.', '5/2', ['4', '5', '15/4'], 'The total moment is 5(−2) + 3(10) = 20 kg·m. Divide by the total mass of 8 kg.']),
    q('linear-density-rod', n => ['A rod has density λ(x)='+n+'x on 0≤x≤3. What is its center coordinate?',2,[1,1.5,2.5],`The density is ${n}x. The moment is ∫₀³ ${n}x² dx = ${9*n}, and the mass is ∫₀³ ${n}x dx = ${9*n/2}. Their quotient is 2.`],
      ['A rod on 0 ≤ x ≤ 4 has density λ(x) = 2x². Find its center coordinate.', 3, [2, '8/3', '16/5'], 'Divide ∫₀⁴ 2x³ dx = 128 by ∫₀⁴ 2x² dx = 128/3. The result is 3.']),
  ),
  check('ic05-02',
    q('inner-bound-uses-outer-variable', () =>
      ["Describe the inner y-bounds for 0≤x≤2 and the triangle above y=0 and below y=2x.", "0 ≤ y ≤ 2x", ["0 ≤ y ≤ 2", "0 ≤ y ≤ x/2", "x ≤ y ≤ 2"], "Fix x first and read the lower and upper y boundaries."],
      ["For 0≤x≤3, the region lies above y=x and below y=6−x. Give the inner y-bounds.", "x ≤ y ≤ 6−x", ["0 ≤ y ≤ 2x", "0 ≤ y ≤ 3", "x ≤ y ≤ 6"], "Hold x fixed. A vertical slice starts at the line y=x and ends at y=6−x."]),
    q('triangle-integral-by-vertical-slices', n => ['Integrate 1 over 0≤x≤'+n+', 0≤y≤3x.',3*n*n+'/2',[1,n*n,3*n*n],'The inner integration gives length 3x; integrate it over the x interval.']),
    q('find-maximum-y-for-reversal', n => ['If 0≤x≤'+n+' and 0≤y≤5x, what is the upper y bound after reversing the order?',5*n,[n,5,0],'The largest y occurs on y=5x at the largest x.']),
  ),
  check('ic05-03',
    q('cartesian-to-polar-integrand', n => ['What does x²+y²+'+n+' become in polar coordinates?','r² + '+n,['r + '+n,'r²','r² cos θ + '+n],'By the coordinate definitions, x²+y²=r².']),
    q('jacobian-at-radius', n => ['At polar radius r='+n+', what factor multiplies dr dθ to give dA?',n,[1,n*n,'1/'+n],'The determinant of the polar coordinate map has magnitude r.'], undefined, [4, 7]),
    q('polar-coordinate-for-negative-x-axis', n => ['Which polar coordinate pair represents ('+(-n)+',0) with nonnegative r and 0≤θ<2π?','('+n+', π)',['('+n+', 0)','('+n+', π/2)','('+(-n)+', 0)'],`The negative x-axis has angle π and the point is ${n} units from the origin.`]),
  ),
  check('ic05-04',
    q('volume-of-box', n => [
      `Integrate 1 in the box 0 ≤ x ≤ ${n}, 0 ≤ y ≤ 4, 0 ≤ z ≤ 7.`, 28*n, [11*n, 28, 4*n],
      `The widths multiply to ${n}·4·7 = ${28*n}.`]),
    q('volume-from-constant-weight', () =>
      ["The triple integral of 2 over a region equals 24. What is the region’s volume?", "12", ["24", "6", "0"], "Pull the constant out and divide by it."],
      ["A region has volume 9. The triple integral of constant density 4 over the region gives what mass?", "36", ["9/4", "13", "4/9"], "The constant factors out, leaving density times volume, or 4·9=36."]),
    q('height-between-planes', n => ['Over a rectangular footprint of area '+n+', the solid lies between z=2 and z=7. Find its volume.',5*n,[7*n,2*n,9*n],'The inner integral of 1 in z is 7−2; multiply by the footprint area.']),
  ),
  check('ic05-05',
    q('reverse-bounds-for-triangle', n => ['Reverse the order for 0≤x≤'+n+', 0≤y≤x without changing the region.',
      '0 ≤ y ≤ '+n+', y ≤ x ≤ '+n,['0 ≤ y ≤ '+n+', 0 ≤ x ≤ y','0 ≤ y ≤ '+n+', 0 ≤ x ≤ '+n,'0 ≤ y ≤ 1, y ≤ x ≤ '+n],
      `The triangle reaches from y = 0 to y = ${n}, because its highest point lies on y = x at x = ${n}. At a fixed y, x starts at the diagonal x = y and ends at x = ${n}.`]),
    q('switch-rectangle-bounds', n => ['Switch to dx dy for 1≤x≤'+(n+1)+', 0≤y≤5. Which are the new inner bounds?','1 ≤ x ≤ '+(n+1),['0 ≤ x ≤ 5','0 ≤ x ≤ '+n,'1 ≤ x ≤ 5'],'In dx dy, x is inner; its rectangle bounds stay the same.']),
    q('reverse-sloping-upper-bound', n => ['In 0≤x≤'+n+', 0≤y≤2x, what lower x bound applies after switching to dx dy?','x = y/2',['x = 2y','x = y','x = 0 for every y'],'With y fixed, y ≤ 2x gives x ≥ y/2. Thus the lower boundary is x = y/2.'],
      ['For 0 ≤ x ≤ 2 and 1 ≤ y ≤ 1 + 4x, what is the lower x bound when changing the order to dx dy?', 'x = (y − 1)/4', ['x = (y + 1)/4', 'x = 4(y − 1)', 'x = 0'], 'With y fixed, solve y ≤ 1 + 4x for x to get x ≥ (y − 1)/4.']),
  ),
  check('ic05-06',
    q('disk-area-direct-polar', n => {
      const radius = n + 4;
      const square = radius*radius;
      return [
        `Integrate 1 over the disk x² + y² ≤ ${square} using polar coordinates.`, `${square}π`,
        [`${radius}π`, `${2*square}π`, `${square}π/2`],
        `Integrate r from 0 to ${radius} and θ from 0 to 2π. Multiplying ${square}/2 by 2π gives ${square}π.`,
      ];
    }),
    q('sector-angle-and-radius', n => ['A sector has radius '+n+' and angle π/3. What is its area?',n*n+'π/6',[n*n+'π/3','π/3',n*n+'π'],`The integral of r from 0 to ${n} is ${n*n}/2. Multiply by the angle width π/3.`]),
    q('weighted-integrand-with-jacobian', n => ['After including the polar Jacobian, what integrand represents (x²+y²)^'+n+' dA in dr dθ?', 'r^'+(2*n+1),['r^'+2*n,'r^'+(n+1),'r^'+(2*n+2)],`The integrand becomes (r²)^${n} = r^${2*n}. The Jacobian contributes one more factor r, giving r^${2*n+1}.`]),
  ),
  check('ic05-07',
    q('cylinder-volume-by-integration', n => {
      const radius = n + 4;
      return [
        `Find the volume of a full cylinder with radius ${radius} and height 7.`, `${7*radius*radius}π`,
        ['7π', `${14*radius*radius}π`, `${radius*radius}π`],
        `The radial integral and the full angle give cross-sectional area ${radius*radius}π. Multiply by the height 7.`,
      ];
    }),
    q('cylindrical-radius-from-cartesian', n => ['What radial bound represents x²+y²≤'+n*n+' in cylindrical coordinates?', '0 ≤ r ≤ '+n,['0 ≤ r ≤ '+n*n,'−'+n+' ≤ r ≤ '+n,'r ≥ '+n],`The inequality becomes r² ≤ ${n*n}. Since the radial coordinate is nonnegative, the bounds are 0 ≤ r ≤ ${n}.`]),
    q('cylindrical-jacobian', () =>
      ['In cylindrical coordinates, what is the volume Jacobian at the Cartesian point (3, 4, 2)?', 5, [1, 2, 25], 'The Jacobian is r. At this point r = √(3² + 4²) = 5.'],
      ['At the Cartesian point (−5, 12, 4), what is the factor that converts dr dθ dz into the cylindrical volume element?', 13, [12, 4, 169], 'The conversion factor is the radial distance r = √(25 + 144) = 13.']),
  ),
  check('ic05-08',
    q('sphere-volume-from-radial-bounds', n => {
      const radius = n + 4;
      const cube = radius**3;
      return [
        `Find the volume inside 0 ≤ ρ ≤ ${radius} with the full ranges of both spherical angles.`, `${4*cube}π/3`,
        [`${4*cube}π`, `${cube}π/3`, `${2*cube}π/3`],
        `The radial integral of ρ² is ${cube}/3. Integrating sin φ over the full angular ranges gives 4π, so the volume is ${4*cube}π/3.`,
      ];
    }),
    q('spherical-jacobian-at-equator', n => ['Evaluate the spherical Jacobian factor at ρ='+n+', φ=π/2.',n*n,[n,0,n**3],'Use ρ² sin φ; the sine equals 1 at the equator.']),
    q('upper-hemisphere-angles', n => ['Inside a sphere of radius '+n+', which polar-angle interval describes z≥0 when φ is measured from +z?','0 ≤ φ ≤ π/2',['π/2 ≤ φ ≤ π','0 ≤ φ ≤ π','0 ≤ φ ≤ 2π'],'The upper hemisphere ranges from the positive z-axis down to the equatorial plane.'],
      ['In a sphere centered at the origin, which polar-angle interval describes z ≤ 0 when φ is measured from the positive z-axis?', 'π/2 ≤ φ ≤ π', ['0 ≤ φ ≤ π/2', '0 ≤ φ ≤ π', 'π ≤ φ ≤ 2π'], 'The lower hemisphere runs from the equator at φ = π/2 to the negative z-axis at φ = π.']),
  ),
  check('ic05-09',
    q('constant-area-density', () =>
      ['A rectangular lamina is 4 m by 6 m and has uniform area density 3 kg/m². Find its mass in kilograms.', 72, [24, 60, 8], 'Its area is 4 × 6 = 24 m². Integrating the constant density gives mass 3 × 24 = 72 kg.'],
      ['A triangular lamina has base 8 m, perpendicular height 4 m, and uniform area density 5 kg/m². Find its mass in kilograms.', 80, [160, 16, 40], 'The triangle has area 8 × 4/2 = 16 m². Multiply by 5 kg/m² to get 80 kg.']),
    q('linear-density-along-y', n => ['Find the mass on 0≤x≤2, 0≤y≤3 with density σ='+n+'y.',9*n,[6*n,3*n,18*n],`Integrate ${n}y from 0 to 3 to obtain ${9*n}/2. The x interval has width 2, giving mass ${9*n}.`]),
    q('mass-density-units', n => ['If dA is measured in cm² and σ='+n+' is an area density for a mass expressed in grams, what are the units of σ?','g/cm²',['g/cm','cm²/g','g·cm²'],'The product of density and area must have units of mass.'],
      ['A lamina’s mass is measured in kilograms and its area element in square metres. What are the units of its area density?', 'kg/m²', ['kg/m', 'm²/kg', 'kg·m²'], 'The density multiplied by square metres must give kilograms, so the density is mass per square metre.']),
  ),
];
