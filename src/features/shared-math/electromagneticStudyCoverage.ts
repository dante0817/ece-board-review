import { lessonCoverage } from '../mathematics/skill-banks/lessonCoverage';
import { item } from '../mathematics/skill-banks/types';
import { studyTimedForms } from '../mathematics/studyTimedForms';
import { SHARED_MATH_LESSONS } from './sharedMathContent';

const track = 'electromagnetic-math';
const vector = 'shared-math-vector-analysis';
const field = 'shared-math-field-derivatives';
const integrals = 'shared-math-integral-theorems';
const check = lessonCoverage(track, SHARED_MATH_LESSONS.filter(entry => entry.competency.track === track)
  .map(({ competency, lesson }) => ({ id: lesson.id, moduleId: competency.id, title: lesson.title })));

export const electromagneticLessonChecks = [
  check(vector,
    { id: 'dot-from-magnitudes', variants: [
      item('Two vectors have lengths 3 and 8 and make an angle of 120°. Find their dot product.',
        '-12', ['12', '24', '-24'],
        'Multiply the lengths by the cosine of the angle. The result is 3(8)cos 120° = 24(−1/2) = −12.'),
      item('Vectors of lengths 5 and 8 have dot product −20. What is the angle between them?',
        '120°', ['60°', '90°', '150°'],
        'The cosine is −20/(5·8) = −1/2. The angle between the vectors is arccos(−1/2) = 120°.'),
    ] },
    { id: 'triple-product-order', variants: [
      item('Let a = (3, 0, 0), b = (0, 2, 0), and c = (0, 0, 1). Find a × (b × c).',
        '(0, 0, 0)', ['(0, 0, −6)', '(6, 0, 0)', '(0, 6, 0)'],
        'First compute b × c = (2, 0, 0). It is parallel to a, so their cross product is the zero vector.'),
      item('For a = (1, 2, 0), b = (0, 3, 0), and c = (0, 0, 2), evaluate a × (b × c).',
        '(0, 0, −12)', ['(0, 0, 12)', '(0, 0, 0)', '(0, 0, −6)'],
        'The cross product b × c gives (6, 0, 0). Crossing a with this vector leaves only the z-component, 1·0 − 2·6 = −12.'),
    ] },
    { id: 'time-varying-cross-product', variants: [
      item('For a(t) = (3t, 0, 0) and b(t) = (0, t², 0), find the z-component of d(a × b)/dt at t = 2.',
        '36', ['24', '12', '-36'],
        'The z-component of a × b is 3t³. Its derivative is 9t², which gives 9(2²) = 36.'),
      item('Let a(t) = (0, 5t, 0) and b(t) = (t² + 1, 0, 0). At t = 1, how fast is the z-component of a × b changing?',
        '-20', ['20', '-10', '-15'],
        'The z-component is −5t(t² + 1). Differentiate to get −15t² − 5, which equals −20 at t = 1.'),
    ] },
  ),
  check(field,
    { id: 'directional-derivative-unit-vector', variants: [
      item('Find the change in f = 3x − 4y + 2z per unit distance in the direction (0, −3, 4).',
        '4', ['20', '4/5', '-4'],
        'The unit vector is (0, −3/5, 4/5). Its dot product with ∇f = (3, −4, 2) is (12 + 8)/5 = 4.'),
      item('At (2, 1, 0), find the directional derivative of f = xy − 2z per unit distance toward (2, 4, 4).',
        '-2/5', ['-2', '2/5', '14/5'],
        'The displacement is (0, 3, 4), with length 5. Dot ∇f = (1, 2, −2) with (0, 3/5, 4/5) to get (6 − 8)/5 = −2/5.'),
    ] },
    { id: 'divergence-with-cross-terms', variants: [
      item('Find ∇·F at (2, 1, 3) for F = (xy, 3y², xz).',
        '9', ['7', '6', '11'],
        'Differentiate each component in its own coordinate. The sum is y + 6y + x = 1 + 6 + 2 = 9.'),
      item('For F = (xz, 5y², yz), what is the divergence at (2, −1, 3)?',
        '-8', ['12', '-7', '-11'],
        'The matching derivatives are z, 10y and y. Their sum is 3 − 10 − 1 = −8.'),
    ] },
    { id: 'curl-x-component', variants: [
      item('At (0, 2, 1), find the x-component of ∇×F for F = (0, z, 3y²).',
        '11', ['-11', '13', '12'],
        'For F = (P, Q, R), the x-component is ∂R/∂y − ∂Q/∂z. Here it is 6y − 1 = 12 − 1 = 11.'),
      item('For F = (x, 2z², 5yz), find the x-component of curl at (1, 3, −2).',
        '-2', ['2', '-18', '-10'],
        'Subtract the z derivative of 2z² from the y derivative of 5yz. This gives 5z − 4z = z = −2.'),
    ] },
  ),
  check(integrals,
    { id: 'planar-circulation-area', variants: [
      item('Find ∮ (2y dx + 5x dy) around the counterclockwise triangle with vertices (0, 0), (4, 0), (0, 5).',
        '30', ['60', '-30', '70'],
        'By Green’s theorem the integrand is 5 − 2 = 3. The triangle has area 4·5/2 = 10, so the circulation is 3·10 = 30.'),
      item('Around a counterclockwise rectangle of width 4 and height 2, ∮ (2y dx + kx dy) = 32. Find k.',
        '6', ['4', '2', '-2'],
        'Green’s theorem gives (k − 2) times the area 8. Solving 8(k − 2) = 32 gives k = 6.'),
    ] },
    { id: 'stokes-reversed-normal', variants: [
      item('A disk of area 4 has unit normal (0, 0, −1) and uniform curl (2, 0, 3). Find the circulation with the boundary oriented by the right-hand rule.',
        '-12', ['12', '-3', '8'],
        'By Stokes’s theorem the normal component of curl is −3. Multiply by the area to get −3(4) = −12.'),
      item('A disk of radius 2 in the xy-plane has uniform curl (0, 1, −5). Find the clockwise circulation as seen from the positive z-axis.',
        '20π', ['-20π', '10π', '4π'],
        'Clockwise traversal selects the downward normal, so the normal curl is 5. Stokes’s theorem gives 5π(2²) = 20π.'),
    ] },
    { id: 'closed-flux-from-divergence', variants: [
      item('A smooth field has divergence 3 throughout a solid cylinder of radius 2 and height 3. Find its total outward flux through the ends and curved side.',
        '36π', ['12π', '18π', '60π'],
        'The volume is π(2²)(3) = 12π. The divergence theorem gives outward flux 3(12π) = 36π.'),
      item('The net outward flux through a closed cylinder of radius 2 and height 3 is −60π. If the field is smooth and its divergence is constant inside, find that divergence.',
        '-5', ['5', '-3', '-10'],
        'By the divergence theorem, divide the flux by the volume π(2²)(3) = 12π to get −60π/(12π) = −5.'),
    ] },
  ),
];

export const EM_TIMED_FORMS = studyTimedForms(track, 'em', id => id, [
  [
    [vector, 'signed-projection', 'Vector projections', 'Find the signed scalar projection of A = (4, 7, 1) along B = (−3, 0, 4).', '-8/5', ['8/5', '-8/25', '-8'], 'Normalize B by dividing by its length 5, then dot with A to obtain (−12 + 4)/5 = −8/5.'],
    [vector, 'orthogonal-parameter', 'Dot products', 'For what value of k are the vectors (3, k, 1) and (2, −4, 6) perpendicular?', 3, [-3, 2, 6], 'Perpendicular vectors have zero dot product. Solving 6 − 4k + 6 = 0 gives k = 3.'],
    [vector, 'cross-product-derivative', 'Vector differentiation', 'Let a(t) = (2t, 0, 1) and b(t) = (0, 3t, 0). Find the x-component of d(a × b)/dt at t = 1.', -3, [3, 0, 12], 'The x-component of a × b is −3t. Its time derivative is −3.'],
    [field, 'unit-direction-local-rate', 'Directional derivatives', 'At (2, 1, 0), find the rate of change of f = x² + 3xy − z in the direction (3, 4, 0), per unit distance.', 9, [7, 11, 45], 'The gradient is (7, 6, −1), and the unit direction is (3/5, 4/5, 0). The dot product is (21 + 24)/5 = 9.'],
    [field, 'match-solenoidal-field', 'Divergence', 'Which k makes F = (3x + yz, −5y, kz + xy) divergence-free everywhere?', 2, [-2, 8, -8], 'The divergence is 3 − 5 + k, which vanishes for k = 2.'],
    [field, 'curl-potential-test', 'Curl of a gradient', 'For φ = xy + 2yz + 3zx, find ∇×(∇φ).', '(0, 0, 0)', ['(2, 3, 1)', '(4, 6, 2)', '(1, 2, 3)'], 'The gradient is (y + 3z, x + 2z, 2y + 3x). Equal mixed derivatives cancel in the curl, giving (2 − 2, 3 − 3, 1 − 1) = (0, 0, 0).'],
    [integrals, 'green-variable-curl', 'Green’s theorem', 'Find the counterclockwise circulation of F = (0, x²) around the rectangle 1 ≤ x ≤ 4, 0 ≤ y ≤ 2.', 30, [15, 24, 32], 'The Green integrand is 2x. Integrating over x gives 4² − 1² = 15. Multiply by the height to get 2(15) = 30.'],
    [integrals, 'stokes-tilted-normal', 'Stokes’s theorem', 'A flat surface of area 10 has unit normal (0, 3/5, 4/5). Its field has uniform curl (1, 2, 6). Find the circulation along the compatible boundary.', 60, [48, 54, 90], 'The normal curl is (6 + 24)/5 = 6. The circulation is 6(10) = 60.'],
    [integrals, 'gauss-variable-volume', 'Divergence theorem', 'Compute the outward flux of F = (x², 0, 0) through the closed box 0 ≤ x ≤ 2, 0 ≤ y ≤ 3, 0 ≤ z ≤ 4.', 48, [24, 36, 96], 'The divergence is 2x. Integrating along x gives 2² − 0² = 4, so the flux is 4(3)(4) = 48.'],
    [integrals, 'uniform-field-closed-flux', 'Closed-surface flux', 'A constant vector field (2, −3, 7) fills a solid ellipsoid. What is its total outward flux through the closed ellipsoid?', 0, [6, -6, 12], 'A constant field has zero divergence, so the integrated outward flux is zero.'],
  ],
  [
    [vector, 'vector-projection-scaled-axis', 'Vector projections', 'Find the vector projection of (2, 6, 5) onto the span of (0, 3, 4).', '(0, 114/25, 152/25)', ['(0, 6, 5)', '(0, 114/5, 152/5)', '(0, 38/25, 38/25)'], 'The dot product is 38 and the squared length of (0, 3, 4) is 25. The projection is (38/25)(0, 3, 4) = (0, 114/25, 152/25).'],
    [vector, 'nonzero-double-cross', 'Vector triple product', 'Evaluate a × (b × c) for a = (0, 0, 2), b = (1, 3, 0), and c = (0, 0, 4).', '(8, 24, 0)', ['(−8, −24, 0)', '(0, 0, 8)', '(24, 8, 0)'], 'Use b(a · c) − c(a · b) = 8b = (8, 24, 0) because a · b = 0.'],
    [vector, 'perpendicular-component-length', 'Cross-product magnitude', 'Vectors A and B have lengths 6 and 10 and an angle of 30° between them. Find |A × B|.', 30, [60, 15, 0], 'The magnitude is 6(10)sin 30° = 30.'],
    [field, 'steepest-increase-value', 'Gradient and rates', 'What is the maximum rate of increase per unit distance of f(x,y,z) = 2x + 3y − 6z?', 7, [5, -7, 49], 'The steepest increase equals the gradient length √(4 + 9 + 36) = 7.'],
    [field, 'curl-full-vector', 'Curl', 'For F = (−3y, 4x, 2y), compute ∇×F.', '(2, 0, 7)', ['(−2, 0, −7)', '(0, 2, 7)', '(2, 0, 1)'], 'The x-component is ∂(2y)/∂y = 2, the y-component is zero, and the z-component is 4 − (−3) = 7.'],
    [field, 'divergence-pointwise', 'Divergence', 'At (1, −2, 3), compute ∇·(yz, y³, z²).', 18, [12, 15, 20], 'The matched derivatives add to 0 + 3y² + 2z = 0 + 12 + 6 = 18.'],
    [integrals, 'green-area-one-form', 'Green’s theorem', 'An ellipse encloses area 7π. Find ∮ (−2y dx + 2x dy) around its clockwise boundary.', '−28π', ['28π', '−14π', '−7π'], 'The Green integrand is 4. Clockwise traversal reverses the sign, giving −4(7π) = −28π.'],
    [integrals, 'gauss-ball-flux', 'Divergence theorem', 'Find the outward flux of F = (2x, 2y, 2z) through a sphere of radius 3.', '216π', ['54π', '72π', '108π'], 'The divergence is 6 and the enclosed volume is (4/3)π(3³) = 36π. The flux is 6(36π) = 216π.'],
    [integrals, 'stokes-zero-tangential-curl', 'Stokes’s theorem', 'The field has curl (4, −7, 0) everywhere on a disk in the xy-plane. What is the circulation around its counterclockwise boundary?', 0, [4, -7, -3], 'Only the curl component normal to the disk contributes. Its z-component is zero.'],
    [integrals, 'outward-flux-missing-face', 'Closed and open flux', 'A smooth divergence-free field passes through a closed cube. Five outward face fluxes sum to 12. What is the outward flux through the sixth face?', -12, [12, 0, -6], 'The net flux of a divergence-free field through the full closed surface is zero. The missing flux is 0 − 12 = −12.'],
  ],
]);
