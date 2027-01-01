"""Verify the Complex Numbers reader, Practice Library, and quiz modes in Chrome."""
import os
from pathlib import Path
import re
from playwright.sync_api import expect, sync_playwright
from smokeAlgebraApplicationPractice import open_library, solve_one
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Complex Numbers'
LIBRARY_COUNT = 62
SECTIONS = [
    ('Rectangular form and the Argand plane', [('Im(z) = −3', [(-2, -3)]), ('Im(z) = 2', [(3, 2)]), ('Im(z) = 4', [(0, 4)])]),
    ('Powers of i', [('i⁰ = 1', [(1, 0)]), ('i¹ = i', [(0, 1)]), ('i² = −1', [(-1, 0)]), ('i³ = −i', [(0, -1)]), ('i⁴ = 1', [(1, 0)])]),
    ('Add, subtract, and multiply', [('3 + 3i', [(2, 1), (1, 2), (3, 3)]), ('1 − i', [(2, 1), (1, 2), (1, -1)]), ('5i', [(2, 1), (1, 2), (0, 5)])]),
    ('Conjugates and division', [('= 2 − i', [(1, 1), (1, -1)]), ('= 1 + 2i', [(1, -1), (1, 1)]), ('= 1/2 − (3/2)i', [(0, 2), (0, -2)])]),
    ('Negative radicals and quadratic roots', [('2 ± 3i', [(2, 3), (2, -3)]), ('Repeated root 2', [(2, 0)]), ('Roots 0 and 4', [(4, 0), (0, 0)])]),
    ('Convert between rectangular and polar forms', [('∠135°', [(-2, 2)]), ('∠45°', [(2, 2)]), ('∠225°', [(-2, -2)]), ('Argument undefined', [(0, 0)])]),
    ('De Moivre’s theorem and nth roots', [
        ('2i', [(1, 1), (0, 2)]),
        ('0°, 120°, 240°', [(2, 0), (-1, 1.732), (-1, -1.732)]),
        ('45°, 135°, 225°, 315°', [(0.707, 0.707), (-0.707, 0.707), (-0.707, -0.707), (0.707, -0.707)]),
    ]),
    ('ECE phasors and impedance', [('lags voltage', [(4, 0), (0, -2)]), ('in phase', [(4, 0), (2, 0)]), ('leads voltage', [(4, 0), (0, 2)])]),
]
LIBRARY_CASES = [
    ('Polar conversion', 5, [
        ('Write −2√3 + 2i', '4 ∠150°', 'quadrant II at 150°'),
        ('argument is measured in radians', '4√3 − 4i', 'the imaginary coefficient'),
        ('magnitude and argument of the complex number', 'Magnitude 0, argument undefined', 'the origin has no defined argument'),
    ]),
    ('Polar multiplication', 2, [
        ('ideal amplifier applies a gain factor', '6 ∠20° V RMS', 'equivalent to 20°'),
    ]),
    ('De Moivre’s theorem', 5, [
        ('√2 ∠115°', '4 ∠100°', '460° reduces to 100°'),
        ('Use polar form to compute', '−8', 'argument −180°'),
        ('Evaluate the negative power', '1/8 ∠270°', 'equivalent to 270°'),
        ('positive real axis', '8', '135/360 = 3/8'),
    ]),
    ('Nth roots', 6, [
        ('all three roots of z³ = 27i', '3 ∠30°, 3 ∠150°, 3 ∠270°', '30°, 150°, and 270°'),
        ('fourth root of 16 ∠120°', '2 ∠120°', 'Only 120° lies in quadrant II'),
        ('pair gives both square roots', '1 + 3i and −1 − 3i', 'has the same square'),
        ('One fifth root of a nonzero', '52°', 'equivalent to 52°'),
    ]),
    ('Complex quadratic roots', 9, [
        ('quadratic formula to find both roots', '−1 ± (2√3/3)i', 'The discriminant is 36 − 84 = −48'),
        ('Complete the square to find both roots', '4 ± 5i', 'Add 16 to both sides'),
        ('real coefficients and leading coefficient 2', '2z² − 2z + 5 = 0', 'The other root is the conjugate'),
        ('For which real values of k', 'k > 9', 'At k = 9'),
        ('imaginary parts 3 and −3', 'p = ±2', 'Both solutions of p² = 4'),
        ('substitute it into the left-hand side', '3', 'it becomes i² + 4 = 3'),
    ]),
    ('ECE application', 10, [
        ('same frequency and phase reference', '4 ∠90° V RMS', 'Their real parts cancel'),
        ('Two series voltage drops', '6 + j6 V RMS', 'The real component is 10 − 4 = 6'),
        ('current-minus-voltage phase difference', 'Current lags by 20°.', 'wraps to −20°'),
        ('Two series impedances', '10 ∠36.87° Ω', 'its quadrant-I phase'),
        ('Two parallel branches', '2 − j2 A RMS', 'since 1/j = −j'),
        ('net reactance type', '3√3 − j3 Ω, capacitive', 'negative imaginary impedance means net capacitive'),
    ]),
]
WRONG_FIRST_ANSWERS = {
    'Polar conversion': '4 ∠30°',
    'Complex quadratic roots': '1 ± (2√3/3)i',
    'ECE application': '8 ∠90° V RMS',
}
ANSWERS = [
    '−4 + 2i', '−1 − i', '−5 + i', '4 + 5i', '25', '9/5 + (7/5)i', '6√2 i', '−3 ± 4i', '1 ± 2i',
    '3√2 ∠225°', '3 − 3√3 i', '6∠115°', '8∠330°', '60°, 180°, 300°', '3', '12∠20° V RMS', '3∠−40° A RMS', '5 Ω',
    *(answer for _, _, cases in LIBRARY_CASES for _, answer, _ in cases),
]


def open_complex(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    button(page, TOPIC).click()


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for index, (title, cases) in enumerate(SECTIONS):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        graph = reader.locator('figure:has(output)')
        controls = graph.get_by_role('button')
        expect(controls).to_have_count(len(cases))
        for n, (result, coordinates) in enumerate(cases):
            control = controls.nth(n)
            if mobile:
                control.tap()
            else:
                control.press('Enter')
            expect(control).to_have_attribute('aria-pressed', 'true')
            expect(graph.locator('output')).to_contain_text(result)
            points = graph.locator('circle:has(title)').evaluate_all(
                'nodes => nodes.map(c => [(c.cx.baseVal.value - 170)/27, (170 - c.cy.baseVal.value)/27])')
            assert [tuple(round(p, 3) for p in point) for point in points] == coordinates, (title, points)
            assert graph.evaluate('el => el.scrollWidth <= el.clientWidth'), title
            if os.getenv('GRAPH_SCREENSHOTS') and n == len(cases) - 1:
                graph.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'complex-{mobile}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if index == 0:
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()
    button(reader, 'Back to topic').click()
    button(page, TOPIC).click()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()


def practice(page):
    tabs = page.locator('[aria-label="Topic study stages"]')
    button(tabs, 'Practice').click()
    expect(page.get_by_role('button', name=re.compile(f'Browse {LIBRARY_COUNT} Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    total = 10 + len(ANSWERS)
    for index in range(total):
        expect(page.get_by_text(f'Question {index + 1}/{total} ', exact=False)).to_be_visible()
        choice = choices.first
        if index >= 10:
            answer = ANSWERS[index - 10]
            choice = choices.filter(has_text=re.compile(r'^[A-D]\. ' + re.escape(answer) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        if index >= 10:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < total - 1:
            button(page, 'Next Question').click()


def check_library(page, mobile):
    library = open_library(page, mobile, TOPIC, LIBRARY_COUNT, TOPIC)
    subskills = library.get_by_role('combobox', name='Subskill')
    search = library.get_by_role('textbox', name='Search practice problems')
    for subskill, count, cases in LIBRARY_CASES:
        search.fill('')
        subskills.select_option(label=subskill)
        expect(library.get_by_text(re.compile(fr'^{count} matching of '))).to_be_visible()
        for index, (phrase, answer, explanation) in enumerate(cases):
            search.fill(phrase)
            expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
            if index == 0 and subskill in WRONG_FIRST_ANSWERS:
                solve_one(library, mobile, WRONG_FIRST_ANSWERS[subskill], 0, explanation)
            solve_one(library, mobile, answer, 1, explanation)

    library = open_library(page, mobile, TOPIC, LIBRARY_COUNT, TOPIC)
    status = library.get_by_role('combobox', name='Attempt status')
    status.select_option(label='Attempted')
    total = sum(len(cases) for _, _, cases in LIBRARY_CASES)
    expect(library.get_by_text(re.compile(fr'^{total} matching of .* · {total} attempted$'))).to_be_visible()
    for subskill, _, cases in LIBRARY_CASES:
        subskills.select_option(label=subskill)
        expect(library.get_by_text(re.compile(fr'^{len(cases)} matching of '))).to_be_visible()
    status.select_option(label='Incorrect first try')
    for subskill, _, cases in LIBRARY_CASES:
        if subskill in WRONG_FIRST_ANSWERS:
            subskills.select_option(label=subskill)
            expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
            expect(library.get_by_text(cases[0][0], exact=False)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_complex(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 36)
    check_library(page, mobile)
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'Complex Numbers lessons, quizzes, Practice Library filters, all new answers and saved first attempts', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
