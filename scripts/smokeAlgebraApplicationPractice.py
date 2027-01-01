"""Verify expanded Algebra banks in the Practice Library against APP_URL."""
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import LINEAR, QUADRATIC, button


CATALOG_CARDS = {
    'Inequalities': QUADRATIC,
    'Arithmetic Progressions & Series': 'Arithmetic Progressions & Series Sums',
    'Geometric Progressions & Series': 'Geometric Progressions & Infinite Convergent Sums',
    'Exponential & Logarithmic Functions': 'Exponential Functions, Growth & Decay',
    'Relations & Functions': 'Domain, Range & Piecewise Functions',
    'Systems of Equations': 'Systems of Linear & Nonlinear Equations',
    'Matrices': 'Matrices & Matrix Methods',
}
TOPICS = [
    ('Harmonic Progressions & Means', 22, 'ECE application', '12 MB/s', [
        ('equal time intervals', '16 MB/s', 'Equal times give the arithmetic mean'),
        ('three equal 120 MB blocks', '15 MB/s', 'harmonic mean of the three rates'),
        ('180 MB file', '240/11 MB/s', 'The file sizes differ'),
        ('connected in parallel', '7.2 Ω', 'half the harmonic mean'),
        ('two equal-sized batches', '18 MB/s', '1/r = 1/18'),
        ('programmable timer', '62.5 Hz', 'frequencies follow a harmonic progression'),
    ]),
    ('Absolute Value Equations & Inequalities', 26, 'ECE tolerance', '[9.75, 10.25] kHz', [
        ('frequency warning triggers', '[0, 9.75] ∪ [10.25, ∞) kHz', 'Include both thresholds'),
        ('current sensor produces', '[6, 10] mA', 'dividing by 0.25'),
        ('receiver accepts frequencies', '|f − 10| ≤ 0.4', 'each endpoint is 0.4 MHz'),
        ('two voltage checks', '(5.1, 5.4] V', 'Their intersection excludes 5.1 V'),
        ('absolute timing error', '10 μs', 'Elapsed time must be nonnegative'),
        ('reference R can be chosen', '0.8 V', 'puts both readings exactly 0.8 V away'),
    ]),
    ('Inequalities', 40, 'ECE application', '[0, 4] ∪ [7, ∞)', [
        ('calibration model uses the index', '[0, 4) ∪ [7, ∞)', 'exclude 4, where the denominator is zero'),
        ('test coupons', '8 coupons', 'The prices are equal at 7 coupons'),
        ('dual-output sensor', '[3, 6)', 'after reversing the comparison'),
        ('response score', '[4, 7]', 'including both endpoints'),
        ('12 s bench run', '[0, 3) ∪ [8, 12] s', 'Take the union'),
        ('diagnostic residual', '{2} ∪ [5, 8]', 'an isolated accepted setting'),
    ]),
    ('Arithmetic Progressions & Series', 34, 'ECE application', '208 samples', [
        ('first nine windows', '252 samples', 'The ninth window contains 12 + 8(4) = 44 samples'),
        ('third recorded voltage', '1.2 V', 'two increments before the third'),
        ('intermediate setpoints', '1.10 V, 1.40 V, 1.70 V', 'Five setpoints create four equal gaps'),
        ('cumulative amount 260 KB', '8 batches', 'the positive solution is n = 8'),
        ('current limit strictly below 13 mA', 'Stage 8', 'Stage 7 is exactly 13 mA'),
        ('reliability test runs 50 cycles', '280 cycles', '12 − 5 + 1 = 8 rounds'),
    ]),
]
SKILL_TOPICS = [
    (9, ('Geometric Progressions & Series', 36, 'Geometric mean', '61/225', [
        ('positive geometric mean between 2/9', '4/15', 'The positive square root is 4/15'),
        ('frequency sweep includes', '400 Hz, 800 Hz, 1,600 Hz', 'four ratio steps'),
        ('cascaded stages', '1.2', 'The two gain factors multiply to 1.44'),
        ('middle level is 1.8 V', '0.6 V', '0.6 V'),
        ('both endpoints of a positive frequency band', '1.5', 'scales their geometric mean by 1.5'),
        ('compares the positive geometric mean of 8 and 50', 'The geometric mean is 20 and the arithmetic mean is 29.',
         'confirm the geometric midpoint'),
    ])),
    (7, ('Exponential & Logarithmic Functions', 49, 'Growth and decay', '80% decrease', [
        ('over four equal intervals', '20% decrease', 'retains 80% and loses 20%'),
        ('data archive starts', '800(1.12)ᵗ', 'Multiply by 1.12 once per week'),
        ('retains 81% of its value', '54 units', 'The multiplier is √0.81 = 0.90'),
        ('ideal cooling model', '5 ln(4) min', 'excess above the 22 °C baseline'),
        ('whole day does the model', 'Day 4', 'Day 3 gives 1,996.5'),
        ('64 mV at minute 4', '4 min', 'three half-lives of 4 minutes each'),
    ])),
    (9, ('Relations & Functions', 68, 'Piecewise functions', '[0, 2] ∪ [3, 4]', [
        ('two-branch function', '[0, 2) ∪ [3, 4]', 'since it excludes x = 0'),
        ('It is undefined elsewhere', '(−∞, −1] ∪ (2, ∞)', 'the gap between them has no rule'),
        ('controller’s output', '5 V and 12 V', 'The last rule includes t = 5'),
        ('complete solution set for f(x) = 2', '{−1} ∪ [0, 4] ∪ {6}', 'every input in that interval also works'),
        ('joins the branches continuously', '3', 'Setting f(1)=3 fills the hole'),
        ('5 GB allowance', '0 for x ≤ 5 and 2(x − 5) for x > 5', 'only x − 5 GB count'),
    ])),
    (10, ('Systems of Equations', 45, 'Nonlinear systems', '(−1, 1) and (2, 4)', [
        ('real intersection points of y', '(−1, 1) only', 'The original denominator excludes 2'),
        ('intersection of the parabolas', '(−2, 3) and (2, 3)', 'either parabola gives y = 3'),
        ('the parabola y = x² + 1', 'k < −3', 'At k = −3 there is one intersection'),
        ('lie on both circles', '(4, −7) and (4, 7)', '64 − 16x = 0'),
        ('satisfy both y = |x|', '(−3, 3) and (3, 3)', 'Only u = 3 is nonnegative'),
        ('distinct real ordered pairs', 'Four', 'The choices of sign are independent'),
    ])),
    (7, ('Matrices', 49, 'Solving systems', 'X = A⁻¹B', [
        ('Which formula always isolates X', 'X = BA⁻¹', 'Multiply on the right by A⁻¹'),
        ('unknown column X', '[3, −1]ᵀ', 'Substitution gives 5x = 15'),
        ('Find the two-column matrix X', '[[2, −3], [3, 4]]', 'twice the second row of X'),
        ('free parameter t = z', '(5 − 2t, 1 + 3t, t)', 'where t is any real number'),
        ('matrix equation AX = B consistent', '9', 'The second coefficient row is 3/2 times the first'),
        ('Solve XA = B for X', '[[2, 3], [−1, 5]]', 'subtracts twice that column'),
    ])),
    (10, ('Partial Fractions Decomposition', 42, 'Mixed-factor setup',
          'A/(x + 3) + (Bx + C)/(x² + 4), with x ≠ −3 only', [
        ('Cancel the common factor in', 'A/(x + 3) + (Bx + C)/(x² + 4), with x ≠ 1 and x ≠ −3', 'Both 1 and −3'),
        ('fully factored real partial-fraction template', 'A/x + B/(x + 1) + (Cx + D)/(x² + 4)', 'Each linear factor'),
        ('Which two terms complete it', 'B/(x − 2)² + (Ex + F)/(x² + 1)²', 'Each repeated factor needs a term at each power'),
        ('includes the correct polynomial quotient', '2 + A/(x − 1) + (Bx + C)/(x² + 1)', 'leading coefficients give a quotient of 2'),
        ('how many constant-numerator terms', '5', 'give two terms apiece'),
        ('matching the coefficients of x', 'C − 2B = 2', 'Cx and −2Bx'),
    ])),
]


def open_library(page, mobile, title, count, card):
    def activate(control):
        control.tap() if mobile else control.press('Enter')

    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        activate(button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects'))
        activate(page.get_by_role('button', name=re.compile('Algebra Foundations')))
    else:
        open_algebra(page)

    page.get_by_role('textbox', name='Search Algebra topics').fill(card)
    activate(button(page, card))
    activate(button(page.locator('[aria-label="Topic study stages"]'), 'Practice'))
    activate(page.get_by_role('button', name=re.compile(f'Browse {count} Questions')))
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=title, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(fr'^{count} matching of '))).to_be_visible()
    return library


def solve_one(library, mobile, answer, correct_count, explanation):
    library.get_by_role('combobox', name='Questions', exact=True).select_option('1')
    start = button(library, 'Start Solving')
    start.tap() if mobile else start.click()
    submit = button(library, 'Submit Answer')
    expect(submit).to_be_disabled()
    radio = library.get_by_role('radio', name=answer, exact=True)
    radio.tap() if mobile else radio.check()
    submit.tap() if mobile else submit.click()
    expect(library.get_by_role('heading', name=re.compile(
        fr'Practice set complete.*{correct_count} of 1 correct'
    ))).to_be_visible()
    expect(library.get_by_role('status').filter(has_text='Explanation:')).to_contain_text(explanation)
    back = button(library, 'Back to library')
    back.tap() if mobile else back.click()


def run(browser, mobile, topic, *, skill_count=9, difficulty='Board-level'):
    title, count, subskill, wrong_answer, cases = topic
    card = CATALOG_CARDS.get(title, title)
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    library = open_library(page, mobile, title, count, card)
    library.get_by_role('combobox', name='Subskill').select_option(label=subskill)
    if difficulty:
        library.get_by_role('combobox', name='Difficulty').select_option(label=difficulty)
    expect(library.get_by_text(re.compile(fr'^{skill_count} matching of '))).to_be_visible()
    search = library.get_by_role('textbox', name='Search practice problems')
    for index, (phrase, answer, explanation) in enumerate(cases):
        search.fill(phrase)
        expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
        if index == 0:
            solve_one(library, mobile, wrong_answer, 0, explanation)
        solve_one(library, mobile, answer, 1, explanation)

    library = open_library(page, mobile, title, count, LINEAR if card == QUADRATIC else card)
    library.get_by_role('combobox', name='Subskill').select_option(label=subskill)
    status = library.get_by_role('combobox', name='Attempt status')
    status.select_option(label='Attempted')
    expect(library.get_by_text(re.compile(fr'^{len(cases)} matching of .* · {len(cases)} attempted$'))).to_be_visible()
    status.select_option(label='Incorrect first try')
    expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    expect(library.get_by_text(re.compile(cases[0][0]))).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome', title,
          subskill, 'filters, grading, explanations and saved first attempts', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        for mobile in (False, True):
            for topic in TOPICS:
                run(browser, mobile, topic)
            for count, topic in SKILL_TOPICS:
                run(browser, mobile, topic, skill_count=count, difficulty=None)
        browser.close()
