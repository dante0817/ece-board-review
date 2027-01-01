#!/usr/bin/env python3
"""Symbolic checks for the preserved pilot lessons and follow-up review.
Requires sympy (QA-only dependency; never shipped into the browser bundle).
"""
import sympy as s
x,t,z=s.symbols('x t s',real=True)
for y,rhs,y0 in [(3*s.exp(x**2),lambda v:2*x*v,3),(2*s.exp(x*x/2),lambda v:x*v,2)]:
    assert s.simplify(s.diff(y,x)-rhs(y))==0
    assert y.subs(x,0)==y0
for a,b,r in [(-3,2,1),(-3,2,2),(-5,6,2),(-5,6,3)]:
    y=s.exp(r*x)
    assert s.simplify(s.diff(y,x,2)+a*s.diff(y,x)+b*y)==0
F=s.laplace_transform(2+3*t+s.exp(-2*t),t,z,noconds=True)
G=s.laplace_transform(t*t+2*s.exp(t),t,z,noconds=True)
assert s.simplify(F-(2/z+3/z**2+1/(z+2)))==0
assert s.simplify(G-(2/z**3+2/(z-1)))==0
print('PASS: pilot first-order IVPs, four higher-order characteristic-root residuals, two Laplace transforms.')

x_negative = s.symbols('x_negative', negative=True)
for power in [s.S.Half, -s.S.Half]:
    y = (-x_negative)**power
    assert y.is_real
    assert s.simplify(4*x_negative**2*s.diff(y,x_negative,2)+4*x_negative*s.diff(y,x_negative)-y)==0
y = s.sqrt(-x_negative)*s.log(-x_negative)
assert s.simplify(x_negative**2*s.diff(y,x_negative,2)+s.Rational(1,4)*y)==0

forced = x*s.sin(2*x)/4
assert s.simplify(s.diff(forced,x,2)+4*forced-s.cos(2*x))==0
assert forced.subs(x,s.pi/4+20*s.pi) > forced.subs(x,s.pi/4)
assert s.simplify(s.wronskian([s.cos(x),s.sin(x)],x)-1)==0

salt = 10*s.exp(-t/50)
assert salt.subs(t,0)==10 and s.simplify(s.diff(salt,t)+2*salt/100)==0
pulse = 3*(1-s.Heaviside(t-4,1))
assert [pulse.subs(t,instant) for instant in [0,3,4,5]]==[3,3,0,0]
delay = s.symbols('a', positive=True)
assert s.laplace_transform(s.DiracDelta(t-delay),t,z,noconds=True)==s.exp(-delay*z)
before, after = s.S.Zero, s.exp(-(t-1))
assert all(s.simplify(s.diff(branch,t)+branch)==0 for branch in (before,after))
assert before.subs(t,0)==0 and after.subs(t,1)-before.subs(t,1)==1
print('PASS: negative-branch Euler modes, resonant residual and growth, Wronskian, mixing, step endpoints, and delayed impulse.')
