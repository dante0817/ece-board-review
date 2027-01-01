// Within each lesson, entries follow the existing formula block order.
// The four pilot lessons with structured variable legends keep those legends.
export const TRIGONOMETRY_FORMULA_NOTES: Readonly<Record<string, readonly string[]>> = {
  'trig-angles-angles-and-their-classification': ['The degree sign ° indicates the angle unit. A right angle is one quarter turn, a straight angle is one half turn, and 360° is one complete rotation.'],
  'trig-angles-radian-measure': [
    'θ is the angle in radians, s is the arc length, and r is the positive circle radius in the same length units as s.',
    'π is the circle constant. The three equalities convert a full, half, and quarter turn from degrees to radians.',
    'v is linear speed at radius r, ω is signed angular velocity, and Δt is the elapsed time. Use the total angle swept for average speed.',
  ],
  'trig-angles-coterminal-angles-and-rotations': ['θ is the starting angle and k is an integer number of full turns. Use 360° with degrees and 2π with radians.'],
  'trig-angles-linear-and-angular-speed': ['Δθ is signed angular displacement in radians over time Δt. ω is angular velocity, r is radius, v is tangential speed, and f is revolutions per unit time.'],
  'trig-right-triangles-pythagorean-theorem-and-special-triangles': ['a and b are the legs and c is the hypotenuse. The listed side ratios go from a leg to the other leg to the hypotenuse, with the shorter leg first in the 30°–60° triangle.'],
  'trig-right-triangles-six-trigonometric-ratios': [
    'θ is the selected acute angle. Opposite and adjacent refer to the two legs relative to θ. The hypotenuse is opposite the right angle.',
    'θ is the angle. Cosecant takes the reciprocal of sine, secant takes the reciprocal of cosine, and cotangent divides cosine by sine. Each denominator must be nonzero.',
  ],
  'trig-right-triangles-exact-values-of-special-angles': ['The arguments 30° and 45° are fixed acute angles. The sine and cosine values are exact leg-to-hypotenuse ratios.'],
  'trig-right-triangles-cofunction-relations': ['θ is one acute angle and 90° − θ is its complement. Relative to the complementary angle, the opposite and adjacent legs switch roles.'],
  'trig-right-triangles-solving-right-triangles': ['A and B are the acute angles, a and b are the legs, and c is the hypotenuse. The acute angles add to a right angle.'],
  'trig-right-triangles-elevation-depression-bearings-and-applications': ['θ is measured from the horizontal, d is the horizontal distance, and the height difference is the vertical leg. A signed downward angle gives a negative height change.'],
  'trig-unit-circle-angles-in-standard-position': ['θ starts on the positive x-axis and is positive counterclockwise. Integer k changes the number of full degree turns without changing the terminal ray.'],
  'trig-unit-circle-unit-circle-definitions': [
    'θ is the signed rotation from the positive x-axis. The terminal point has horizontal coordinate x and vertical coordinate y on the unit circle.',
    'θ is the angle on the unit circle and x and y are the terminal point coordinates. The tangent y/x needs x ≠ 0.',
    'θ is measured in radians and k is any integer. Adding 2πk rotates through whole turns and preserves both coordinates.',
  ],
  'trig-unit-circle-quadrants-and-signs-of-functions': ['θ is the angle of the ray through (x,y), and r is the point’s positive distance from the origin. The signs of x and y determine the signs of the ratios.'],
  'trig-unit-circle-reference-angle-reductions': ['θ is in [0°, 360°), α is the acute angle to the horizontal axis, and Q I through Q IV identify the four open quadrants. Axis angles are handled separately.'],
  'trig-unit-circle-exact-values-on-the-unit-circle': ['Angles are measured from the positive x-axis. Cosine gives the horizontal coordinate and sine gives the vertical coordinate at the specified angles.'],
  'trig-unit-circle-negative-and-coterminal-angles': ['θ is the angle in radians. Sine is odd, cosine is even, and tangent repeats after π wherever it is defined.'],
  'trig-unit-circle-evaluating-functions-of-any-angle': ['(x,y) is a nonzero point on the ray at angle θ, and r is its distance from the origin. Use the indicated coordinate as the denominator.'],
  'trig-graphs-domain-range-periodicity-and-symmetry': ['x is the input angle in radians. The shifts 2π and π are the least positive periods of sine and cosine or of tangent, respectively.'],
  'trig-graphs-sine-and-cosine-graphs': ['x is the angle in radians, y is the wave value, and T is the horizontal length of one cycle for each unscaled graph.'],
  'trig-graphs-tangent-and-cotangent-graphs': ['x is the angle in radians and T is the distance between consecutive cycles. The cosine or sine denominator locates the excluded points.'],
  'trig-graphs-secant-and-cosecant-graphs': ['x is the angle in radians. The zeros of cosine and sine mark the vertical asymptotes of secant and cosecant, respectively.'],
  'trig-graphs-amplitude-and-period': ['x is the input and y the output. A sets vertical scale and reflection, B ≠ 0 sets angular scale, T is one cycle’s length, and D is the centerline.'],
  'trig-graphs-phase-shifts-and-vertical-translations': ['A is the signed amplitude factor, B ≠ 0 is the angular scale, φ is phase in radians, and D is the vertical shift. The horizontal shift is −φ/B.'],
  'trig-graphs-reflections-and-combined-transformations': ['A is the signed vertical scale, B ≠ 0 is the angular scale, C is the horizontal shift, and D is the midline. The extrema are offset from D by |A|.'],
  'trig-graphs-finding-an-equation-from-a-graph': ['M and m are the maximum and minimum. |A| is amplitude, D is the midpoint between the extrema, T is the observed period, and |B| is the angular scale.'],
  'trig-basic-identities-reciprocal-identities': [
    'θ is the common argument. Cosecant and cotangent require sin θ ≠ 0, and secant requires cos θ ≠ 0.',
    'θ is the common argument in each product. The sine or cosine factor must be nonzero for its corresponding reciprocal to exist.',
  ],
  'trig-basic-identities-quotient-identities': [
    'θ is the angle. For tangent the denominator is cos θ, and for cotangent it is sin θ.',
    'θ is the same argument in both factors. Both sine and cosine must be nonzero for the product to be defined.',
  ],
  'trig-basic-identities-pythagorean-identities': [
    'θ is the unit-circle angle. Its vertical and horizontal coordinates have squares summing to one.',
    'θ is an angle with cos θ ≠ 0. Divide the unit-circle identity by cos² θ to obtain the tangent and secant form.',
    'θ is an angle with sin θ ≠ 0. Divide the unit-circle identity by sin² θ to obtain the cotangent and cosecant form.',
  ],
  'trig-basic-identities-evenodd-and-cofunction-identities': [
    'θ and −θ are opposite signed rotations. The negative argument reverses sine and tangent while leaving cosine unchanged.',
    'θ and π/2 − θ are complementary radian arguments. Sine pairs with cosine and tangent pairs with cotangent on their common domain.',
  ],
  'trig-basic-identities-simplifying-trig-expressions': [
    'θ is the same angle throughout. The squares apply to the values of sine and cosine, and either square is one minus the other.',
    'θ is the common angle in the quotient. The simplified sine agrees on the original domain cos θ ≠ 0.',
  ],
  'trig-basic-identities-verifying-identities-and-domain-restrictions': [
    'θ is the common angle. The two factors are conjugate in cos θ and multiply to 1 − cos² θ.',
    'θ is the original angle and sin θ is the initial denominator. Keep sin θ ≠ 0 after rationalizing.',
  ],
  'trig-advanced-identities-sum-and-difference-formulas': [
    'α and β are angles in the same unit. Choose both upper signs for their sum and both lower signs for their difference.',
    'α and β are angles in the same unit. The sign on the product of sines is opposite the sign between the arguments.',
    'α and β are the component angles. The upper signs give the tangent of their sum. Both input tangents must exist and the displayed denominator must be nonzero.',
  ],
  'trig-advanced-identities-double-angle-formulas': [
    'θ is the original angle and 2θ is twice it. For the tangent form, tan θ must exist and 1 − tan² θ must be nonzero.',
    'θ is the original angle. The three expressions for cos 2θ use both squares, the sine square, or the cosine square.',
    'θ is the angle being squared through its sine or cosine. The cosine of twice θ recovers either square.',
  ],
  'trig-advanced-identities-half-angle-formulas': [
    'θ is the full angle. Select each sign using the quadrant of θ/2, the angle whose sine or cosine is sought.',
    'θ is the full angle. Choose a quotient whose displayed denominator is nonzero, and ensure the half-angle tangent exists.',
    'θ is the full angle. The sign follows tan(θ/2), and the denominator 1 + cos θ must be nonzero.',
  ],
  'trig-advanced-identities-triple-angle-formulas': [
    'θ is the base angle. sin 3θ is the sine of the tripled angle, while sin³ θ is the cube of the original sine.',
    'θ is the base angle. cos 3θ is the cosine of the tripled angle, and cos³ θ is the cube of cos θ.',
    'θ is the base angle. The tangent form requires tan θ to exist and 1 − 3tan² θ to be nonzero.',
  ],
  'trig-advanced-identities-power-reduction-formulas': [
    'θ is the common angle of the squared functions. Use cos 2θ with a minus sign for sine squared and a plus sign for cosine squared.',
    'θ is the common angle of both factors. Their product equals half the sine of twice θ.',
    'θ is the base angle. sin⁴ θ is a fourth power, and the terms on the right use harmonics 2θ and 4θ.',
  ],
  'trig-advanced-identities-product-to-sum-formulas': [
    'A is the sine argument and B is the cosine argument. Both the sum A + B and the signed difference A − B appear.',
    'A and B are the cosine arguments. The identity adds cosines of the sum and difference.',
    'A and B are the sine arguments. The cosine of the difference comes first, and the cosine of the sum is subtracted.',
  ],
  'trig-advanced-identities-sum-to-product-formulas': [
    'A and B are sine arguments. Take their average for the sine factor and half their difference for the cosine factor.',
    'A and B are sine arguments. The product uses the cosine of their average and the sine of half their signed difference.',
    'A and B are cosine arguments. Both product factors are cosines, evaluated at the average and half-difference.',
  ],
  'trig-advanced-identities-combining-identities-efficiently': [
    'θ is the base angle. Since 1 + cos 2θ = 2cos² θ, the quotient requires cos θ ≠ 0.',
    'A is the average of the two sine arguments and B is half their difference. The sum of the two terms factors as shown.',
    'θ is the base angle. The minus and plus versions isolate the squared sine and squared cosine, respectively.',
  ],
  'trig-inverse-functions-inverse-sine-cosine-and-tangent': [
    'The arcsine input is a ratio in [−1,1]. The output is the principal angle in radians between −π/2 and π/2, inclusive.',
    'The arccosine input is a ratio in [−1,1]. The output is the principal angle in radians between 0 and π, inclusive.',
    'The arctangent input is any real ratio. Its principal radian output lies strictly between −π/2 and π/2.',
  ],
  'trig-inverse-functions-inverse-secant-cosecant-and-cotangent-conventions': [
    'x is the secant value and |x| ≥ 1. Its reciprocal 1/x is the input to arccos under this convention.',
    'x is the cosecant value and |x| ≥ 1. Its reciprocal 1/x is the input to arcsin under this convention.',
    'x is the cotangent value. The selected angle arccot x lies strictly between 0 and π under this convention.',
  ],
  'trig-inverse-functions-principal-values-and-domain-restrictions': [
    'The symbol dom means allowed inputs. Both arcsin and arccos require a real trigonometric value in [−1, 1].',
    'θ is the input angle. The output equals θ itself only on the principal arcsine interval, including its endpoints.',
    'θ is the input angle. The output equals θ itself only on the principal arccosine interval, including its endpoints.',
  ],
  'trig-inverse-functions-graphs-of-inverse-trig-functions': [
    'x is the sine value from −1 to 1, and y is the principal arcsine angle in radians.',
    'x is the cosine value from −1 to 1, and y is the principal arccosine angle in radians.',
    'x is the tangent value. The arctangent output approaches π/2 as x grows and −π/2 as x decreases without bound.',
  ],
  'trig-inverse-functions-exact-inverse-function-values': [
    'The input √3/2 is a sine value and the output π/3 is its angle on the principal arcsine branch.',
    'The input −√2/2 is a cosine value. The principal arccosine output 3π/4 is in quadrant II.',
    'The input −√3 is a tangent value. The principal arctangent output −π/3 is negative and lies within its open range.',
  ],
  'trig-inverse-functions-compositions-with-inverse-functions': [
    'x is a cosine value. The arccosine angle lies in [0, π], so its sine is the nonnegative square root.',
    'x is a sine value. The arcsine angle lies in [−π/2, π/2], so its cosine is the nonnegative square root.',
    'x is a sine value strictly between −1 and 1. The denominator is the positive cosine of the principal arcsine angle.',
  ],
  'trig-equations-basic-trigonometric-equations': [
    'θ is the unknown angle in radians and a is a sine target in [−1,1]. Integer k adds full turns to both branches. Remove duplicates at a = ±1.',
    'θ is the unknown radian angle and a is the cosine target in [−1,1]. The ± selects the reflected branches and integer k shifts by complete cycles.',
    'θ is the unknown radian angle and a is any real tangent target. Integer k shifts by the tangent period π.',
  ],
  'trig-equations-general-solutions-and-specified-intervals': [
    'θ is the angle in radians, and integer k counts the multiples of π where sine vanishes.',
    'θ is the angle in radians, and integer k gives the successive zeros of cosine separated by π.',
    'The square bracket includes the lower endpoint and the parenthesis excludes the upper endpoint. The interval covers exactly one full radian cycle.',
  ],
  'trig-equations-equations-solved-by-factoring': [
    'A and B are the factors of a real product. When the product vanishes, either factor can provide a solution.',
    'θ is the angle. The two factors give either sin θ = 0 or sin θ = 1/2.',
    'θ is the common angle. Taking one sin θ out as a factor leaves sin θ − 1.',
  ],
  'trig-equations-quadratic-type-equations': [
    'u represents one trig function of θ. a, b, and c are the quadratic coefficients, with a nonzero.',
    'u is the intermediate root and a, b, c are the coefficients. The discriminant b² − 4ac determines whether real roots are available.',
    'θ is a real angle. A candidate value for sin θ or cos θ must lie in the closed interval [−1,1] before solving for θ.',
  ],
  'trig-equations-equations-using-identities': [
    'θ is the unknown angle. The left term uses twice that angle, and the product uses only the base angle.',
    'θ is the unknown angle. Select the squared sine or squared cosine expression that matches the other terms of the equation.',
    'θ is the common angle. The two squared values sum to one, allowing one square to be replaced by the other.',
  ],
  'trig-equations-multiple-angle-equations': [
    'θ is the unknown radian angle, n is the nonzero integer multiplier, and k counts multiples of π attained by nθ.',
    'θ is the unknown radian angle, n is the nonzero integer multiplier, and k counts full turns of nθ.',
    'θ is the unknown radian angle, n is the nonzero integer multiplier, and k identifies the integer multiples of π where tangent is zero.',
  ],
  'trig-equations-equations-involving-inverse-functions': [
    'x is the sine value and y is its selected radian angle. Only y in [−π/2,π/2] can solve an arcsine equation.',
    'x is the cosine value and y is its selected radian angle. Only y in [0,π] can solve an arccosine equation.',
    'x is a real tangent value and y is its selected radian angle. The endpoints ±π/2 are excluded.',
  ],
  'trig-equations-extraneous-and-excluded-solutions': [
    'θ is the input angle. The original denominator sin θ must be nonzero even after it cancels.',
    'θ is the input angle. A value making sin θ = 1 is excluded by the original denominator.',
    'u is the radicand and v is the proposed principal square-root value. Squaring preserves the necessary sign condition v ≥ 0.',
  ],
  'trig-oblique-triangles-oblique-triangle-problem-types': [
    'A, B, and C are the interior angles of a plane triangle, measured here in degrees.',
    'a, b, and c are the positive side lengths. Each pair must add to more than the remaining side for a nondegenerate triangle.',
    'A and S in the patterns mean given angles and sides. The order distinguishes included information from SSA, where multiple solutions may occur.',
  ],
  'trig-oblique-triangles-law-of-sines': [
    'a, b, and c are the sides opposite angles A, B, and C, respectively. Each side is paired with the sine of its opposite angle.',
    'A, B, and C are angles, and a, b, and c are their opposite sides. Use the reciprocal form when solving for a sine value.',
    'A and B are the given interior angles in degrees, and C is the remaining interior angle.',
  ],
  'trig-oblique-triangles-ambiguous-case-ssa': [
    'A is the given angle, a is its opposite side, and b is the other known side. h is the perpendicular height obtained from b and A.',
    'A and B are the angles opposite sides a and b, respectively. Check whether the right-hand side can be a sine before trying both angles.',
    'B₁ is a candidate angle from arcsin and B₂ is its supplementary candidate. A is the given angle and leaves room for a positive third angle.',
  ],
  'trig-oblique-triangles-law-of-cosines': [
    'a and b enclose angle C, and c is its opposite side. The cosine term accounts for the included angle.',
    'C is the angle opposite side c, and a and b are its adjacent sides. Apply arccos for the interior angle after finding its cosine.',
    'b and c enclose angle A, and a is its opposite side. The side and angle roles cycle from the c-form.',
  ],
  'trig-oblique-triangles-trigonometric-area-formulas': [
    'K is the area. The base can be any side, and its height is measured perpendicular to that side or its extension.',
    'K is the area, a and b are the adjacent sides, and C is their included interior angle.',
    'K is the area. Use sides b and c with included angle A, or c and a with included angle B.',
  ],
  'trig-oblique-triangles-herons-formula': [
    's is the semiperimeter, half the sum of the positive side lengths a, b, and c.',
    'K is the area, s is the semiperimeter, and a, b, c are the side lengths of a valid nondegenerate triangle.',
    'a, b, and c are the side lengths. The cyclic versions compare b + c with a and c + a with b.',
  ],
  'trig-oblique-triangles-inradius-and-circumradius-relationships': [
    'r is the inscribed circle radius, K is the triangle’s area, and s is its semiperimeter.',
    'R is the radius of the circle through the vertices, a, b, c are the side lengths, and K is the positive area.',
    'R is the circumradius. The paired sides a, b, c and opposite angles A, B, C give ratios all equal to the diameter 2R.',
  ],
  'trig-oblique-triangles-surveying-navigation-and-practical-applications': [
    'The horizontal distance is the adjacent leg, and the elevation is measured from the horizontal at eye level. The result is the vertical rise from eye level.',
    'd is the traveled distance, β is the bearing measured clockwise from north, and E and N are signed east and north components.',
    'd₁ and d₂ are the sides enclosing angle C in the triangle used for the calculation. d is the distance opposite C.',
  ],
  'trig-vectors-scalars-and-vectors': [
    'A = (xₐ,yₐ) and B = (xᵦ,yᵦ) are the start and end points. Their coordinate differences give the displacement from A to B.',
    'a is a three-dimensional vector with signed projections aₓ, aᵧ, and a_z on the coordinate axes.',
    'a and b are vectors expressed in the same basis. Their equality is equivalent to equality of all corresponding components.',
  ],
  'trig-vectors-magnitude-and-direction': [
    'v is a planar vector, vₓ and vᵧ are its components, and ‖v‖ is its nonnegative length.',
    'θ is the direction of the nonzero vector with components vₓ and vᵧ. atan2 uses both signs to choose the correct quadrant.',
    'r is the planar vector’s magnitude, θ is its bearing from positive x measured counterclockwise, and vₓ and vᵧ are its components.',
  ],
  'trig-vectors-rectangular-vector-components': [
    'v is the planar vector, vₓ and vᵧ are its signed components, and i and j are the corresponding coordinate unit vectors.',
    'The scalar v denotes the vector’s magnitude. θ is the angle from positive x, and vₓ and vᵧ are the resulting components.',
    'vₓ, vᵧ, and v_z are Cartesian components of v, and ‖v‖ is the Euclidean magnitude.',
  ],
  'trig-vectors-vector-addition-and-subtraction': [
    'a and b are planar vectors in the same basis. Add their x-components and their y-components separately.',
    'a and b are planar vectors in the same basis. Subtract the components of b from the matching components of a.',
    'vₐ and vᵦ are velocities in a common reference frame. vₐ/ᵦ here denotes A’s velocity relative to B.',
  ],
  'trig-vectors-unit-vectors-and-normalization': [
    'v is any nonzero vector, ‖v‖ is its magnitude, and v̂ is the unit vector pointing in the same direction.',
    'v̂ is the normalized direction of a nonzero vector. Its length is exactly one.',
    '‖v‖ is the positive magnitude of v, and v̂ is its unit direction. Multiplying them recovers the original vector.',
  ],
  'trig-vectors-dot-product-and-angle-between-vectors': [
    'a and b are Cartesian vectors. Multiply each pair of like-axis components and sum to obtain a scalar.',
    'θ is the angle between the nonzero vectors a and b. Normalize their dot product by the product of their lengths.',
    'a is projected onto the direction of nonzero b. The scalar multiplier is the dot product divided by the squared length of b.',
  ],
  'trig-vectors-cross-product-and-orientation': [
    'a and b are vectors in a right-handed Cartesian basis. Each output component is a signed product difference, in the indicated order.',
    '‖a‖ and ‖b‖ are the vector lengths, θ is their angle, and ‖a × b‖ is the parallelogram area for the pair.',
    'a and b are the ordered cross-product inputs. Reversing them negates the output vector.',
  ],
  'trig-vectors-applications-in-2d-and-3d': [
    'R is the resultant force, Fₖ is force k, and the sum adds forces in a common coordinate frame.',
    'W is the work performed by constant force F over displacement d. Only the force component along the displacement contributes.',
    'τ is the torque, r is the lever arm from the pivot to the force application point, and F is the applied force.',
  ],
  'trig-complex-polar-rectangular-complex-number-form': [
    'z is a complex number, a is its real part, b is its imaginary coefficient, and i² = −1.',
    'a + bi and c + di are the factors, with real coefficients a, b, c, d. The product’s real part includes −bd because i² = −1.',
    'z₁ is the numerator and z₂ is the nonzero denominator. The overbar conjugates z₂, and |z₂|² is its squared modulus.',
  ],
  'trig-complex-polar-the-complex-plane': [
    'x = Re z and y = Im z are the horizontal and vertical coordinates in the complex plane, with i the imaginary unit.',
    'x is the real coordinate and y is the imaginary coordinate. Conjugation reflects the point across the real axis.',
    'a and c are the real coordinates of the summands and b and d are their imaginary coordinates. Addition acts coordinate by coordinate.',
  ],
  'trig-complex-polar-modulus-and-argument': [
    'z = x + iy has rectangular coordinates x and y. |z| is its distance from the origin.',
    'atan2 uses the signs of x and y to locate the direction for nonzero z. Integer k enumerates all coterminal arguments.',
    'Arg z is the single principal argument of nonzero z in this convention, with π included and −π excluded.',
  ],
  'trig-complex-polar-polar-and-trigonometric-forms': [
    'z is the complex number, r = |z|, and θ is its argument for z ≠ 0. The notation cis θ abbreviates cos θ + i sin θ.',
    'x and y are the real and imaginary coordinates, r is the modulus, and θ is the polar argument.',
    'x and y are rectangular coordinates. r is the modulus, and atan2 gives an argument θ when the number is nonzero.',
  ],
  'trig-complex-polar-multiplication-and-division-in-polar-form': [
    'r₁ and r₂ are the moduli and α and β are the arguments of the factors. Their product multiplies moduli and adds arguments.',
    'r₁ and α describe the numerator, and r₂ and β describe the nonzero denominator. Subtract the denominator angle from the numerator angle.',
    'α is an argument in radians and k is an integer. Adding whole turns leaves the unit complex number unchanged.',
  ],
  'trig-complex-polar-eulers-formula': [
    'θ is a real angle in radians, e is the natural exponential base, and i² = −1. The real and imaginary coordinates are cosine and sine.',
    'r is the modulus, θ is the argument, and cis θ = cos θ + i sin θ. The exponential has unit magnitude before multiplication by r.',
    'A is real amplitude, ω is angular frequency, t is time, and φ is the initial phase. Re extracts the real part.',
  ],
  'trig-complex-polar-de-moivres-theorem': [
    'θ is an angle in radians and n is an integer exponent. Powers of the unit complex number multiply its angle by n.',
    'r is the modulus, θ is the argument, and n is an integer. For negative powers require r > 0.',
    'θ is the base angle and i the imaginary unit. The cube triples the angle in the resulting cosine and sine.',
  ],
  'trig-complex-polar-powers-and-roots-of-complex-numbers': [
    'r and θ describe the nonzero number being rooted. n is the positive root order, and k indexes the n distinct roots.',
    'wₖ is a root, n is a positive integer, and z is the nonzero target. Raising each wₖ to the nth power returns z.',
    'ζₖ is the kth nth root of unity, where n > 0 and k = 0 through n − 1. i is the imaginary unit.',
  ],
  'trig-polar-parametric-polar-coordinate-system': [
    'r is the signed radius, θ is the angle in radians, and integer k counts full turns that leave the plotted point fixed.',
    'r is the signed radius and θ is the angle in radians. Reversing the radius is equivalent after an odd half-turn indexed by k.',
    'x and y are rectangular coordinates. The signed radius r scales the cosine and sine of θ.',
  ],
  'trig-polar-parametric-rectangular-and-polar-conversion': [
    'r and θ are polar coordinates. x and y are the horizontal and vertical components of the signed radial displacement.',
    'x and y are rectangular coordinates, r² is squared distance, and tan θ is their ratio when x ≠ 0. The ratio alone cannot pick the quadrant.',
    'r is the nonnegative radius computed from x and y. For a nonzero point, atan2 gives θ in the appropriate quadrant.',
  ],
  'trig-polar-parametric-polar-graphing-and-symmetry': [
    'f is the radial function of polar angle θ. x and y are the rectangular coordinates traced as θ varies.',
    'r is the signed radius and θ is the angle. The two pairs identify one point after reversing the sign and adding π.',
    'f is the radial function. Equality at θ and −θ guarantees symmetry about the polar axis in this test.',
  ],
  'trig-polar-parametric-common-polar-curves': [
    'r and θ are polar coordinates; x and y are Cartesian coordinates. The diameter parameter a gives center (a/2, 0) and radius |a|/2.',
    'a is the radial offset and b is the cosine coefficient in the radial law. Equal nonzero magnitudes give a cardioid.',
    'a is the nonzero radial scale, θ is the polar angle, and n is a positive integer. Its parity sets the distinct petal count.',
  ],
  'trig-polar-parametric-parametric-equations': [
    't is the parameter and I is its allowed interval. f and g generate the x and y coordinates of the same point.',
    'a and b are nonzero coordinate scales, t is the parameter, and x and y are the point coordinates. Restricting t may trace only part of the ellipse.',
    'a and c are the rates of change of x and y with t, and b and d are their values at t = 0. Eliminating t gives slope c/a where a ≠ 0.',
  ],
  'trig-polar-parametric-conversion-and-graphical-interpretation': [
    't is the parameter. r(t) and θ(t) specify the polar path, and x(t) and y(t) are its rectangular coordinates.',
    't is the parameter, x(t) and y(t) are the coordinates at that parameter, and r(t) is the nonnegative radius.',
    'θ(t) is the polar angle selected by atan2 from x(t) and y(t). The point must have positive radius for the angle to be defined.',
  ],
  'trig-waves-phase-sinusoidal-mathematical-models': [
    'y(t) is waveform value, t is time, D is the offset, A is the signed amplitude factor, ω is angular frequency, and φ is phase.',
    'A is the signed sinusoidal scale and |A| is the amplitude. D is the midline about which the waveform oscillates.',
    'D is the midline and |A| is the maximum distance from it. The two endpoints are the minimum and maximum of the waveform.',
  ],
  'trig-waves-phase-amplitude-period-frequency-and-angular-frequency': [
    'T is elapsed time per cycle and f is cycles per unit time. Use a positive frequency or period.',
    'ω is angular frequency in radians per unit time, f is cycles per unit time, and T is time per cycle.',
    't is time, b is the nonzero angular coefficient in the sine argument, and T is the period. Only the magnitude of b affects T.',
  ],
  'trig-waves-phase-phase-shift-versus-time-shift': [
    'ω is the nonzero angular frequency, t is time, and φ is the phase angle. Factoring ω exposes the offset inside the time argument.',
    'Δt is the signed shift in time, φ is the phase added to the argument, and ω is positive angular frequency. A positive shift is a delay.',
    't₀ is a delay when positive, t is time, and ω is angular frequency. The delay subtracts phase ωt₀.',
  ],
  'trig-waves-phase-phase-difference-and-leadlag-relationships': [
    'φ₁ and φ₂ are the phases at a common frequency, and Δφ is the phase of the first minus the second. Equivalent differences can differ by 2π.',
    'Δt is the time offset magnitude for the selected phase difference Δφ, and ω is the shared positive angular frequency.',
    'ω is angular frequency and t is time. The phase π/2 converts a sine representation at that frequency to cosine.',
  ],
  'trig-waves-phase-combining-same-frequency-sinusoids': [
    'a and b are the sine and cosine weights of the same argument x. R is the nonnegative resultant amplitude and φ is its phase for R > 0.',
    'a is the sine weight and b is the cosine weight. R is their Euclidean norm and atan2 gives the correct phase quadrant when R > 0.',
    'u and v are the two phase arguments. The average is the sine argument and their half-difference determines the amplitude factor.',
  ],
  'trig-waves-phase-simple-harmonic-motion': [
    'x(t) is displacement, A is the positive amplitude, ω is angular frequency, t is time, and φ fixes the starting phase.',
    'v(t) is velocity, the time derivative of displacement. A is displacement amplitude, ω is angular frequency, and φ is its phase.',
    'a(t) is acceleration, x(t) is displacement, ω is angular frequency, and |v|max is peak speed for amplitude A.',
  ],
  'trig-waves-phase-damped-oscillations': [
    'x(t) is displacement, A₀ is the initial envelope magnitude, k is the positive decay rate, ωd is damped angular frequency, and φ is phase.',
    'E₊ and E₋ are the upper and lower envelopes. A₀ is the initial envelope magnitude, k is decay rate, and t is elapsed time.',
    'τ is the decay time constant, k is the decay rate, ωd is damped angular frequency, and fd is damped frequency in cycles per unit time.',
  ],
  'trig-waves-phase-introductory-ac-waveforms-and-phasor-connections': [
    'Vm is peak voltage and Vrms is the root-mean-square voltage. The √2 conversion is for a pure sinusoid.',
    'v(t) is the instantaneous voltage, Vrms the phasor magnitude, ω angular frequency, and φ phase relative to the cosine reference.',
    'ZL and ZC are inductive and capacitive impedance, L is inductance, C is capacitance, ω is positive angular frequency, and j² = −1.',
  ],
  'trig-advanced-advanced-trigonometric-inequalities': [
    'x is the radian input and k is an integer period index. The interval excludes the two zeros of sine at its endpoints.',
    'x is the radian input and k is an integer period index. The closed endpoints include the zeros of cosine.',
    'x is the radian input and k is an integer index of tangent cycles. The open endpoints exclude both a zero and a pole.',
  ],
  'trig-advanced-nonroutine-equations-and-identity-proofs': [
    'x is the base angle. The sine at twice x factors into two functions of x, which can be used with the zero-product rule.',
    'x is the shared angle. The unit sine and cosine weights combine into amplitude √2 and a phase of π/4.',
    'x is the angle. The unit-circle squared-coordinate relation applies to any real x.',
  ],
  'trig-advanced-trigonometric-substitutions-and-transformations': [
    'a is a positive scale, x is the original variable, and θ is restricted so that a cos θ is nonnegative when taking the square root.',
    'θ is the angle and t is its half-angle tangent. The excluded angles are precisely where that tangent is undefined.',
    'θ is the angle and t = tan(θ/2). The same finite half-angle parameter gives the rational expression for cosine.',
  ],
  'trig-advanced-spherical-trigonometry': [
    'a, b, and c are spherical side lengths measured as central angles in radians. C is the included vertex angle between sides a and b.',
    'C is a right spherical angle, and c is its opposite angular side. a and b are the two adjacent angular sides.',
    'A, B, and C are spherical vertex angles in radians. E is their excess over π and R is the sphere radius.',
  ],
  'trig-advanced-hyperbolic-functions-and-identities': [
    'x is the real input and e is the natural exponential base. sinh takes half the difference of the exponentials and cosh takes half their sum.',
    'x is shared by sinh and cosh. Their squared values have constant difference one, with the cosh square first.',
    'x is real and cosh x is strictly positive. The resulting quotient tanh x lies strictly between −1 and 1.',
  ],
  'trig-advanced-trigonometric-series-and-approximations': [
    'x is the angle in radians. The series is centered at zero and uses alternating odd powers with factorial denominators.',
    'x is the angle in radians. The series is centered at zero and uses alternating even powers beginning with the constant one.',
    'x is a radian input with |x| ≤ 1. The displayed difference is the error from the cubic sine approximation, bounded by |x|⁵/5!.',
  ],
  'trig-advanced-advanced-competition-style-problems': [
    'A, B, and C are triangle angles in radians and sum to π. The angle condition is needed for the mixed product and sine squares to combine as shown.',
    'x can be any real angle. The bound is the maximum of the combined sine and cosine, whose common-frequency amplitude is √2.',
    'x is the base angle. sin 3x evaluates sine at three times x, and sin³ x cubes the value at x.',
  ],
};
