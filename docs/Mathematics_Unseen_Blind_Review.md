# Unseen Mathematics mock · Blind solution comparison

**Internal assessment material.** This file contains answers. Keep it outside learner materials.

The separate AI agent started with no prior conversation. Its packet contained an item number, the prompt and four shuffled options per question. The comparison checked all 100 prompts and all 400 option texts against the draft bank. Each response was mapped back by exact choice text before comparison.

**Result** 100 of 100 responses matched the keyed text. The solver reported no ambiguous items, competing correct options or missing answers. All eight courses were covered. The letters below refer only to the shuffled review packet. The app may show different letters.

The result establishes agreement on this revision. Student difficulty is unmeasured and human editorial sign-off remains pending. The reviewed form is enabled for scoring, Test History and Error Log by user authorization. The bank digest below identifies the original blind-review input before the eligibility metadata changed.

## Item comparisons

### Differential calculus

| ID | Blind choice | Matched answer | Solver’s check |
|---|---|---|---|
| 001 | C | The one-sided limits are finite and equal. | The two one-sided limits must agree at a finite value, which also suffices. |
| 002 | D | Continuous but not differentiable | Both branches meet at 2 but their slopes are 1 and 0. |
| 003 | C | The current is 0 A and the charge is 1 C. | Q'(2)=4-4=0 A and Q(2)=4-8+5=1 C. |
| 004 | D | 16π cm²/s | dA/dV=2/r gives (2/3)(24pi)=16pi. |
| 005 | C | 6 | T'=0 implies 3/c=2/(10-c), giving c=6 with T'' positive. |
| 006 | C | −12 | The cubic coefficient of t cos(2t) is -2, giving -2(3!)=-12. |
| 007 | B | 3.09833 | 3+0.6/6-0.6^2/216 rounds to 3.09833. |
| 008 | B | q only, because q″ changes sign there | Only q''=20x^3 changes sign, while p''=12x^2 stays nonnegative. |
| 009 | C | The velocity triples and the tangent direction stays fixed. | R'(u)=3r'(3u) preserves direction and triples velocity. |
| 010 | B | −3/2 and √(13/2) | Velocity (-2,3)/sqrt(2) gives slope -3/2 and speed sqrt(13/2). |
| 011 | B | y=1−x, intersecting at (1,0) | At t=0 the point is (0,1) and tangent slope is 1, so y=1-x crosses at (1,0). |
| 012 | A | y=x and y=−x | At t=+/-1 the slopes (3t^2-1)/(2t) are +1 and -1. |
| 013 | D | 1/3 | z=3 gives z'=-(4-6)/6=1/3. |
| 014 | B | 1 | Differentiating y exp(xy) in y gives (1+xy)exp(xy)=1 there. |
| 015 | B | (3/2,5/2) | Projecting (2,3) onto x+y=4 subtracts 1/2 from each coordinate. |

### Integral calculus

| ID | Blind choice | Matched answer | Solver’s check |
|---|---|---|---|
| 016 | A | F(b)−F(a) | The definite integral is the net change F(b)-F(a). |
| 017 | D | Average power in watts | Energy in joules divided by elapsed seconds gives mean power in watts. |
| 018 | D | x²+4x+8=(x+2)²+4 | Completing the square gives (x+2)^2+4. |
| 019 | A | (e²+1)/4 | Evaluating x^2 ln(x)/2-x^2/4 yields (e^2+1)/4. |
| 020 | B | $\int_0^\pi e^u\sin u\,du=(e^\pi+1)/2$ | dx=e^u du gives antiderivative e^u(sin u-cos u)/2 and value (e^pi+1)/2. |
| 021 | B | −1/(x+1)² and ln(4/3)−1/6 | Subtracting 1/(x+1)^2 corrects the numerator and contributes -1/6 to ln(4/3). |
| 022 | C | It does not decide convergence. | Both 1/x and 1/x^2 vanish at infinity but only the second is integrable. |
| 023 | D | 2 | With u=-ln x the integral becomes Gamma(3)=2. |
| 024 | C | It converges to π. | Setting x=t^2 gives 2 arctan(t) from zero to infinity, yielding pi. |
| 025 | C | ∫ₐᵇ√(1+[f′(x)]²) dx | The line element is sqrt(1+f'(x)^2) dx. |
| 026 | B | Position x is weighted by the linear density λ(x). | The mass element is lambda(x) dx so position is weighted by linear density. |
| 027 | C | 32/3 J net absorbed and 17/6 J returned | Integrating 6+t-t^2 gives net 32/3 J and integrating its negative from 3 to 4 gives 17/6 J. |
| 028 | B | 224π/15 | Washers give pi times the integral of 8x^2-x^4 from 0 to 2, or 224pi/15. |
| 029 | A | 1/12 | The reversed bounds y to sqrt(y) give the integral of (y-y^2)/2 on [0,1], or 1/12. |
| 030 | D | 6 | Integrating 6-2x-3y over 0<=y<=2-2x/3 then 0<=x<=3 gives 6. |

### Differential equations

| ID | Blind choice | Matched answer | Solver’s check |
|---|---|---|---|
| 031 | A | Both P and Q are continuous near x₀. | Continuity of both coefficients ensures a unique integrating-factor solution. |
| 032 | C | The division is invalid at zero, so any extension needs checking. | Division by x excludes zero, so a proposed extension must be verified there. |
| 033 | B | 8 ln 2−4 | v=4t-8+8exp(-t/2) evaluates to 8 ln 2-4. |
| 034 | D | 27.5°C | The initial excess of 60 halves three times, leaving 20+7.5=27.5. |
| 035 | D | 2√e | Substitution u=y/x gives xu'=u^2 and y=x/(1-ln x), hence 2sqrt(e). |
| 036 | A | 27/16 | Multiplication by x^2 gives x^2 y=x^4/4+11/4, so y(2)=27/16. |
| 037 | A | Decay rate 2 and angular frequency 3 | The solution contains exp(-2t) with sine and cosine of 3t. |
| 038 | D | e | The repeated root 1 gives y=x(2-ln x), hence y(e)=e. |
| 039 | B | 1/4 | y=2exp(-t)-4exp(-2t)+2exp(-3t) gives 1-1+1/4. |
| 040 | B | Both fit the data, but only y₁ satisfies the ODE. | Both start with value 0 and slope 4, but only y1 uses the roots -1+/-2i. |
| 041 | A | e⁻¹−e⁻³ | Subtract the delayed step response from the original to get (1-e^-3)-(1-e^-1). |
| 042 | B | (s²−9)/(s²+9)² | Negating the derivative of s/(s^2+9) gives (s^2-9)/(s^2+9)^2. |
| 043 | D | 5+2e⁻³ | The impulse adds 5 to the pre-impulse value 2exp(-3). |
| 044 | C | (e⁻ᵗ−e^(−4t))/3 | Convolution integrates exp(-u-4(t-u)) over [0,t], giving (exp(-t)-exp(-4t))/3. |
| 045 | A | a=10, initial slope 6 | The final value a/2=5 gives y=5-3exp(-2t), with initial slope 6. |

### Advanced engineering mathematics

| ID | Blind choice | Matched answer | Solver’s check |
|---|---|---|---|
| 046 | B | 2 Ω and 6∠0° A | Product over sum gives 8/4=2 ohms, so current is 6 A at zero phase. |
| 047 | A | √3−1+i | Taking the cube root with argument pi/6 gives z+1=sqrt(3)+i. |
| 048 | D | n=3 and −7/16 | n(n+1)=12 gives n=3, and 3P3=(5/2)(-1/8)-1=-21/16. |
| 049 | D | 1 and 1/4 | Expanding 2exp(x^2/2) gives 2+x^2+x^4/4 and higher terms. |
| 050 | A | k=α/a with R proportional to J₀(kr) | Boundedness excludes Y0, and the first zero of J0(ka) gives k=alpha/a. |
| 051 | D | All odd harmonics are eliminated and the second harmonic doubles. | Each harmonic gains a factor 1+(-1)^n, zero for odd n and two for even n. |
| 052 | D | e⁻ᵗ | The sine mode decays at rate 4(1/2)^2=1 and equals unity spatially at pi. |
| 053 | D | 60+8/e | The midpoint baseline is 60 and the sine contribution is 8exp(-pi^2 t/16)=8/e. |
| 054 | D | No. The modes require k=2 and k=1, respectively. | The independent modes require k=2/1 and k=4/4 respectively. |
| 055 | C | (4,3) | y(y+1)=12 gives y=3 or -4, and only (4,3) has positive sum. |
| 056 | A | (3,1/2,5/2) | Adding the first two gives x=3, then z-y=2 and y+z=3 give y=1/2,z=5/2. |
| 057 | D | If b=6 there are infinitely many solutions. Otherwise there are none. | Consistency requires b=6, leaving two independent equations for three unknowns. |
| 058 | A | 32 J | Trapezoid areas sum to 3+13+16=32 J. |
| 059 | B | x₁=2, which overshoots | Newton gives 0-(1-3)/1=2, exceeding ln 3. |
| 060 | A | 2.00 with bound 0.12 | (4(2.03)-2.12)/3=2 and the attainable absolute error is (4(0.08)+0.04)/3=0.12. |

### Engineering data analysis

| ID | Blind choice | Matched answer | Solver’s check |
|---|---|---|---|
| 061 | C | The proportion defective in the entire week’s output | The target proportion covers the full week's production. |
| 062 | C | Failures in the missing group would be counted as passes. | Any failures among unobserved low-voltage cases become false passes. |
| 063 | D | 4e⁻³ | The two-hour mean is 3, so P(0)+P(1)=(1+3)exp(-3). |
| 064 | B | 0.6827 | Var(X-Y)=9+4-4=9 gives 2Phi(1)-1=0.6827 rounded. |
| 065 | D | 1/3 | The count ratio is (3 times 21+7)/210=1/3. |
| 066 | D | About (0.49,3.51) mV, excluding zero | Paired variance is 32-24=8, giving 2+/-2.131sqrt(8/16), approximately (0.49,3.51). |
| 067 | B | 2.5 units². The independence calculation underestimates it by a factor of two. | The independent variance 100/80 is multiplied by 1+3(1/3)=2 to give 2.5. |
| 068 | D | The probability of rejecting the null at that alternative | Power is the rejection probability under the specified alternative. |
| 069 | B | An effect-size estimate and interval in engineering units | An estimated shift and its interval permit comparison with practical tolerances. |
| 070 | D | It has potentially high leverage. Its influence needs checking. | Extreme x can give high leverage even when the residual is small. |
| 071 | B | x=0.75 and difference −5 | B minus A is 3-4x, zero at 0.75 and -5 at 2. |
| 072 | B | 7 | Treatment SS=14 with 2 df and residual SS=4 with 4 df give F=7. |
| 073 | A | 2 and 18 | Interaction df=(2-1)(3-1)=2 and error df=6(4-1)=18. |
| 074 | A | AB, by adding the complementary fraction C=−AB | C and AB coincide until the complementary runs reverse their signs relative to each other. |
| 075 | B | Block by day and randomly choose three days for A first, with B first on the rest. | Randomly selecting three A-first days balances order within the six daily blocks. |

### Electromagnetics

| ID | Blind choice | Matched answer | Solver’s check |
|---|---|---|---|
| 076 | A | The area of their parallelogram | The magnitude is base times perpendicular height, the parallelogram area. |
| 077 | C | Reject q. The outgoing direction must be (5,−8,−44)/45. | p-2(p dot n)n=(27-22,36-44,-44)/45=(5,-8,-44)/45. |
| 078 | A | Speed increase 4 m/s² and radius 25/√13 m | Tangential acceleration is 20/5=4 and normal acceleration sqrt(29-16), giving radius 25/sqrt(13). |
| 079 | B | ∇×(∇φ) | Continuous mixed partials commute, so curl of a gradient vanishes. |
| 080 | B | (−3,−2,5/2) | Curl=(-by,ax,0) gives b=-2,a=-3 and a+b+2c=0 gives c=5/2. |
| 081 | C | (3,1,0)/√10 and 2√10 | The allowed gradient projection (6,2,0) has norm 2sqrt(10) and direction (3,1,0)/sqrt(10). |
| 082 | B | (∇×F)·n | Stokes integrates the signed normal component of curl. |
| 083 | A | Add a lid, compute the total closed flux, and subtract the lid flux with the closed surface’s outward normal. | Closed flux equals desired flux plus outward lid flux, so subtract the latter. |
| 084 | A | −24π | The vertical curl component is z^2=4 and clockwise orientation gives signed area -6pi, hence -24pi. |

### Signals and signal processing

| ID | Blind choice | Matched answer | Solver’s check |
|---|---|---|---|
| 085 | D | The ROC includes the entire unit circle. | Absolute convergence at each exp(i omega) requires the full unit circle in the ROC. |
| 086 | A | h[0]=1, h[1]=−1, all other samples zero. ROC \|z\|>0. | Canceling 1-2/z leaves 1-1/z, taps 1,-1 with ROC excluding only zero. |
| 087 | D | Associativity of linear convolution | Associativity gives (a\*b)\*c=a\*(b\*c) for finite convolution. |
| 088 | D | Zero, regardless of the input level | The output is the constant input multiplied by the zero tap sum. |
| 089 | A | N=5 and y[N]=15/8 | Terms 1/32+1/16+1/8+1/4 uniquely give N=5 and y[5]=1+1/2+1/4+1/8=15/8. |
| 090 | B | The inner product Σₙ x[n]y\*[n] | Substituting zero lag gives the sum of x[n] times conjugate y[n]. |
| 091 | A | −2 | Real autocorrelation is even, so r[-4]=r[4]=-2. |
| 092 | D | Lags 1 and 3, with magnitude 1/3 | r[0..3]=(6,-2,-1,2), so lags 1 and 3 tie at 2/6. |

### Feedback and control

| ID | Blind choice | Matched answer | Solver’s check |
|---|---|---|---|
| 093 | C | −1, since its mode decays more slowly | exp(-t) decays more slowly than exp(-8t) and has nonzero coefficient. |
| 094 | B | K=18, real part −11 | The characteristic polynomial is s^2+(4+K)s+7K, giving real part -11 at K=18 versus -3 at K=2. |
| 095 | A | Its first peak comes earlier with unchanged percent overshoot. | At fixed damping ratio peak time scales inversely with natural frequency and overshoot stays constant. |
| 096 | A | −ln(4)/3 ± i·2π/3 | Peak excess drops from 4 to 1 in one 3-second period, giving real part -ln(4)/3 and frequency 2pi/3. |
| 097 | B | At t=1/ω, y₁ leads by 1/e. | y1-y2=omega t exp(-omega t) peaks at omega t=1 with value 1/e. |
| 098 | A | Set r=0 and retain the feedback path. | Superposition zeros the reference while preserving the disturbed output feedback. |
| 099 | D | 1/2 and 1 | With G(0)=2 and H=1/2 the respective gains are 1/(1+GH)=1/2 and G/(1+GH)=1. |
| 100 | A | 3 and 0.3 | Solving (6+k)/(7+k)=0.9 and (6+k)/7=0.9 yields 3 and 0.3. |

## Revision identifiers

SHA-256 digests identify the files used for this comparison.

- Bank `991ad4233a9669e186e67f0015b082e1d1953291ed84636a50b5e6930989b7e4`
- Shuffled packet `341d94ec1117e6c644eb3120d9e01352723ad6d8efe15c15dc9cb1a57cba1781`
- Solver responses `3a79ee2432f7f0a749255b75e9612605e91a196f586a7fa087c2df650aa289c0`
