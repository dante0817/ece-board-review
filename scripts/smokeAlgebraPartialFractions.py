"""Check all Partial Fractions scenarios, practice additions, and quiz modes in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Partial Fractions Decomposition'
LIBRARY_COUNT = 42
# Expected original numerator, proper numerator, and coefficient assignments.
SECTIONS = [
    ('Divide improper fractions first', [
        ('x^{2}+2x+3', 'x+5', ['A=2', 'B=-1']),
        ('x^{2}-1', '3', ['A=3']),
    ]),
    ('Distinct linear factors', [
        ('x+5', 'x+5', ['A=2', 'B=-1']),
        ('7x-1', '7x-1', ['A=3', 'B=2']),
    ]),
    ('Repeated linear factors', [
        ('2x+1', '2x+1', ['A=2', 'B=3']),
        ('x^{2}+2x+4', 'x^{2}+2x+4', ['A=1', 'B=-2', 'C=4']),
    ]),
    ('Irreducible quadratic factors', [
        ('2x+4', '2x+4', ['A=1', 'B=-1', 'C=2']),
        ('x^{3}+x^{2}+3x-1', 'x^{3}+x^{2}+3x-1', ['A=1', 'B=1', 'C=2', 'D=-2']),
    ]),
    ('Mixed factors and coefficient matching', [
        ('6x^{2}-6x+4', '6x^{2}-6x+4', ['A=1', 'B=2', 'C=-1', 'D=3']),
        ('x^{3}+3x^{2}+x+4', 'x^{3}+3x^{2}+x+4', ['A=1', 'B=-1', 'C=1', 'D=1']),
    ]),
    ('Recombine and preserve the domain', [
        ('x-2', 'x-2', ['A=0', 'B=1']),
        ('x-10', 'x-10', ['A=-1', 'B=2']),
    ]),
    ('ECE pole terms in the Laplace domain', [
        ('4', '4', ['A=1', 'B=-1']),
        ('2s+9', '2s+9', ['A=2', 'B=3']),
    ]),
]
ANSWERS = [
    '(4x² − 1)/(x³ + x + 2)', 'x + 2', '−3', 'A/(x − 3) + B/(x + 3)', '3', 'B/(x + 1)', 'B/(x + 4)²',
    '7', 'x + 1', 'x² − 2x + 3', '(Ax + B)/(x² + 9) + (Cx + D)/(x² + 9)²', '1', '4', '(Cx + D)/(x² + 3)', '3',
    'A = 4/3, B = 14/3', 'x − 19', 'x = 4 and x = −3', '−2', '6te⁻²ᵗ', '9',
    'A/x + B/(x + 1) + (Cx + D)/(x² + 4)', 'B/(x − 2)² + (Ex + F)/(x² + 1)²',
    'A/(x + 3) + (Bx + C)/(x² + 4), with x ≠ 1 and x ≠ −3',
    '2 + A/(x − 1) + (Bx + C)/(x² + 1)', '5', 'C − 2B = 2',
]


def open_partial_fractions(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    button(page, TOPIC).click()


def formulas(scope):
    return scope.locator('annotation[encoding="application/x-tex"]').all_text_contents()


def choose(control, mobile):
    if mobile:
        control.tap()
    else:
        control.press('Enter')
    expect(control).to_have_attribute('aria-pressed', 'true')


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for index, (title, cases) in enumerate(SECTIONS):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        selection = reader.get_by_role('group', name='Choose an example')
        example = reader.locator('figure:has([aria-label="Choose an example"])')
        controls = example.get_by_role('group', name='Decomposition step')
        details = example.locator('[aria-live="polite"]')
        for n, (original, proper, coefficients) in enumerate(cases):
            choose(selection.get_by_role('button').nth(n), mobile)
            expect(button(controls, 'Set up')).to_have_attribute('aria-pressed', 'true')
            assert formulas(example)[0].startswith(r'\dfrac{' + original + '}'), title
            assert any(r'\dfrac{A' in line for line in formulas(details)), title
            choose(button(controls, 'Clear denominators'), mobile)
            assert formulas(details)[0] == proper + '=', title
            choose(button(controls, 'Solve coefficients'), mobile)
            assert formulas(details)[:len(coefficients)] == coefficients, title
            if index == 5 and n == 0:
                expect(example.get_by_text('Excluded values: x = 2, x = −1', exact=True)).to_be_visible()
            choose(button(controls, 'Recombine'), mobile)
            assert '=' + proper in formulas(details), title
            expect(example.locator('.katex-error')).to_have_count(0)
            details.scroll_into_view_if_needed()
            expect(details).to_be_in_viewport(ratio=0.98)
            assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
            if os.getenv('GRAPH_SCREENSHOTS') and n == 1:
                example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'partial-{mobile}-{index}.png')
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
    original_count = 15
    total = original_count + len(ANSWERS)
    for index in range(total):
        expect(page.get_by_text(f'Question {index + 1}/{total} ', exact=False)).to_be_visible()
        choice = choices.first
        if index >= original_count:
            answer = ANSWERS[index - original_count]
            choice = choices.filter(has_text=re.compile(r'^[A-D]\. ' + re.escape(answer) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        if index >= original_count:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < total - 1:
            button(page, 'Next Question').click()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_partial_fractions(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 42)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile(f'Browse {LIBRARY_COUNT} Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(fr'^{LIBRARY_COUNT} matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Partial Fractions lessons, interactive examples, bookmarks, drills and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
