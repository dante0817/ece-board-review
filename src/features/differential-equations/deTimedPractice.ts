import { studyTimedForms } from '../mathematics/studyTimedForms';

export const DE_TIMED_FORMS = studyTimedForms('differential-equations', 'de', id => id, [
  [
    ['de01-01', 'implicit-order', 'Order and degree', 'In (y‴)² + (y″)⁴ = x, what is the degree in the highest derivative?', 2, [3, 4, 1], 'The highest derivative is y‴, and its polynomial exponent is 2.'],
    ['de02-02', 'separable-quadratic', 'Separable IVP', 'Find y(2) if dy/dx = 3x²/(2y), with y(1) = 3 on the positive branch.', 4, [-4, 3, 16], 'Integration gives y² = x³ + 8. With the positive branch y(2) = √16 = 4.'],
    ['de02-07', 'bilinear-potential', 'Exact equations', 'What is one potential for (2xy + 4) dx + (x² + 3y²) dy = 0?', 'x²y + 4x + y³', ['x²y + 4y + y³', '2xy + 4x + y³', 'x²y + 4x + 3y²'], 'Integrate the dx coefficient in x, then match Fᵧ to find the remaining y³ term.'],
    ['de03-07', 'mix-equilibrium-mass', 'Mixing equilibrium', 'A well-mixed 60 L tank has balanced inflow and outflow of 3 L/min. Inlet concentration is 0.4 kg/L. What is the equilibrium solute mass?', '24 kg', ['18 kg', '0.4 kg', '1.2 kg'], 'At equilibrium the outlet concentration equals the inlet concentration, so the solute mass is 60 × 0.4 = 24 kg.'],
    ['de04-04', 'frequency-from-ode', 'Complex roots', 'What is the angular frequency in the real homogeneous solution of y″ + 8y′ + 41y = 0?', 5, [4, 8, 9], 'The characteristic polynomial is (r + 4)² + 25. Its imaginary parts are ±5.'],
    ['de05-02', 'constant-forcing-response', 'Particular solutions', 'For y″ − 2y′ + 6y = 42, find a constant particular solution.', 'yₚ = 7', ['yₚ = 42', 'yₚ = −7', 'yₚ = 6'], 'The derivatives of a constant vanish, so 6yₚ = 42.'],
    ['de05-07', 'circuit-initial-acceleration', 'RLC model', 'In a series RLC model L = 2 H, R = 4 Ω, C = 1/2 F, and E(0) = 18 V. If q(0) = 3 C and i(0) = 1 A, find q″(0).', '4 A/s', ['6 A/s', '8 A/s', '14 A/s'], 'At t = 0, 2q″ + 4(1) + 3/(1/2) = 18, so q″ = 4.'],
    ['de06-03', 'damped-cosine-transform', 'First shifting', 'Find ℒ{e⁻²ᵗ cos(3t)}.', '(s + 2)/((s + 2)² + 9)', ['s/((s + 2)² + 9)', '(s − 2)/((s − 2)² + 9)', '3/((s + 2)² + 9)'], 'Start with the cosine transform and replace every s by s + 2.'],
    ['de07-01', 'zero-state-constant-forcing', 'Laplace IVP', 'Given y′ + 7y = 14 and y(0) = 0, find Y(s).', '14/[s(s + 7)]', ['14/(s + 7)', '14/[s(s − 7)]', '2/(s + 7)'], 'The transformed equation is (s + 7)Y = 14/s. Dividing by s + 7 gives Y = 14/[s(s + 7)].'],
    ['de07-05', 'impulse-weight-and-delay', 'Impulse transforms', 'Find ℒ{6δ(t − 2)}.', '6e⁻²ˢ', ['2e⁻⁶ˢ', '6e⁻²ˢ/s', '6/(s + 2)'], 'A unit impulse at t = 2 transforms to e⁻²ˢ. The impulse weight multiplies it by 6.'],
  ],
  [
    ['de01-03', 'exponential-residual', 'Verifying solutions', 'Evaluate the residual y′ − 2y at x = 0 for the candidate y = 5e³ˣ.', 5, [0, 15, -5], 'At x = 0, the two terms are 15 and 10. The residual 5 is nonzero.'],
    ['de02-04', 'negative-variable-coefficient', 'Integrating factors', 'On x > 0, choose an integrating factor for y′ − (4/x)y = x².', 'x⁻⁴', ['x⁴', 'e⁻⁴ˣ', '−4/x'], 'Exponentiating the integral −4 ln x gives x⁻⁴.'],
    ['de03-06', 'cooling-offset-ratio', 'Newton cooling', 'A part initially at 92 °C follows Newton’s law of cooling with constant rate coefficient in a room held at 20 °C. It reaches 44 °C in 5 minutes. What is the factor multiplying the excess temperature over each 5-minute interval?', '1/3', ['11/23', '2/3', '1/2'], 'Exponential cooling gives a fixed ratio over equal time intervals. The ratio of excess temperatures is (44 − 20)/(92 − 20) = 1/3.'],
    ['de03-08', 'rl-time-constant', 'RL transients', 'An ideal RL circuit has L = 6 H and R = 24 Ω. What is the time constant?', '0.25 s', ['4 s', '0.5 s', '144 s'], 'Normalize L i′ + Ri = V to see the decay rate R/L. The time constant is L/R = 6/24 = 0.25 s.'],
    ['de04-06', 'euler-root-sum', 'Cauchy–Euler equations', 'For x²y″ − 6xy′ + 10y = 0 on x > 0, find the sum of the two trial powers m.', 7, [6, -7, 10], 'Substitute y = xᵐ to obtain m(m − 1) − 6m + 10 = m² − 7m + 10.'],
    ['de05-04', 'double-root-forcing', 'Resonant trial adjustment', 'The characteristic polynomial is (r + 6)² and the forcing is e⁻⁶ˣ. Which trial is suitable?', 'Ax²e⁻⁶ˣ', ['Ae⁻⁶ˣ', 'Axe⁻⁶ˣ', 'Ax²e⁶ˣ'], 'The forcing exponent matches a double root, so multiply the unadjusted trial by x².'],
    ['de06-05', 'inverse-simple-poles', 'Partial fractions', 'Find ℒ⁻¹{4/[(s − 1)(s + 3)]}.', 'eᵗ − e⁻³ᵗ', ['eᵗ + e⁻³ᵗ', 'e⁻ᵗ − e³ᵗ', '4e⁻²ᵗ'], 'The fractions are 1/(s − 1) and −1/(s + 3), which invert term by term.'],
    ['de06-07', 't-times-transform', 'Differentiation in s', 'If F(s) = 5/(s + 2)² is the transform of f(t), what is the transform of tf(t)?', '10/(s + 2)³', ['−10/(s + 2)³', '5/(s + 2)³', '10/(s + 2)²'], 'The transform is −F′(s), which gives 10/(s + 2)³.'],
    ['de07-03', 'ramp-level-after-switch', 'Piecewise inputs', 'At t = 9, what is the value of 4u(t − 6)(t − 6)?', 12, [36, 24, 0], 'The step is on at t = 9, and the ramp has run for 3 time units.'],
    ['de07-06', 'convolution-polynomial', 'Convolution', 'What is (f ∗ g)(t) for causal f(t) = 4 and g(t) = 3t² for t ≥ 0?', '4t³', ['12t²', '12t³', 't³'], 'Integrate 12(t − τ)² from 0 to t to obtain 4t³.'],
  ],
]);
