"""Verify the Polynomials lessons, operation controls, practice, and quizzes in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, check_practice_worked_example, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Polynomials'
TITLES = [
    'Standard form, degree, and evaluation',
    'Align powers to add and subtract',
    'Multiply one term at a time',
    'Use squares and conjugate products',
    'Divide by linear and quadratic divisors',
    'Choose synthetic division and check the remainder',
    'Combine and evaluate engineering polynomials',
]
ANSWERS = ["2","2","2","−41","No finite degree","3x² + 3x","3x³ + x² + 2x − 7","−6x³ + 3x² − 12x","−12","2x³ + 3x² − 8x + 3","2x²","x + 1","4x − 5","x² − 5x + 5","−6","3u + 4","9 V","2u³ − 6u² + 2u","14 V","s² + s + 3"]


def open_polynomials(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    button(page, TOPIC).click()


def choose(control, mobile):
    if mobile:
        control.tap()
    else:
        control.press('Enter')
    expect(control).to_have_attribute('aria-pressed', 'true')


def select_case(example, group, index, mobile):
    choose(example.get_by_role('group', name=group).get_by_role('button').nth(index), mobile)


def products(example, special, mobile):
    cases = [
        ('x² + 8x + 16', ['x²', '4x', '4x', '16']),
        ('4x² − 12x + 9', ['4x²', '−6x', '−6x', '9']),
        ('4x² − 9', ['4x²', '6x', '−6x', '−9']),
    ] if special else [
        ('2x² + 5x − 3', ['2x²', '6x', '−x', '−3']),
        ('−6x³ + 2x² − 8x', ['−6x³', '2x²', '−8x']),
        ('x³ + 2x² − 3x − 6', ['x³', '−3x', '2x²', '−6']),
    ]
    output = example.locator('output')
    for index, (total, cells) in enumerate(cases):
        select_case(example, 'Products', index, mobile)
        controls = example.get_by_role('table').get_by_role('button')
        expect(controls).to_have_text(cells)
        for cell in range(len(cells)):
            choose(controls.nth(cell), mobile)
            expect(output).to_contain_text('= ' + cells[cell])
            expect(output).to_contain_text('Product = ' + total)


def division(example, mobile):
    cases = [
        (['2x² − 5x + 5', '−x + 5', '3'], 'x² + 2x − 1', '3', 'x³ − 5x + 5'),
        (['x³ − 2x² + 3x + 1', '−2x² + 2x + 1', '2x + 3'], 'x² + x − 2', '2x + 3', 'x⁴ + x³ − x² + 3x + 1'),
        (['4x + 1', '5'], '1.5x + 2', '5', '3x² + x + 1'),
        ([], '0', '3x + 1', '3x + 1'),
    ]
    for index, (steps, quotient, remainder, identity) in enumerate(cases):
        select_case(example, 'Division scenario', index, mobile)
        next_step = button(example, 'Next step')
        for step, partial in enumerate(steps):
            next_step.click()
            expect(example.locator('output')).to_contain_text(f'Step {step + 1} of {len(steps)}')
            expect(example.locator('output')).to_contain_text('New remainder: ' + partial)
        expect(next_step).to_be_disabled()
        expect(example.locator('output')).to_contain_text(f'Quotient: {quotient} · Remainder: {remainder}')
        button(example, 'Check reconstruction').click()
        expect(example.get_by_text(re.compile(' = ' + re.escape(identity) + '$'))).to_be_visible()
        if steps:
            button(example, 'Previous step').click()
            expect(next_step).to_be_enabled()


def check_example(example, mobile, index):
    output = example.locator('output')
    if index == 0:
        for case, fragment in enumerate(['P(−2) = 23', 'Degree 0', 'Zero polynomial · No finite degree']):
            select_case(example, 'Expression', case, mobile)
            expect(output).to_contain_text(fragment)
        select_case(example, 'Expression', 0, mobile)
        choose(button(example, 'x = 2'), mobile)
        expect(output).to_contain_text('P(2) = −21')
    elif index == 1:
        for case, (total, difference) in enumerate([
            ('5x² − x', '6x³ − 5x² − 3x + 8'),
            ('x³ + 5x + 2', '−x³ + 4x² − 5x + 4'),
        ]):
            select_case(example, 'Polynomial pair', case, mobile)
            choose(button(example, 'Add A + B'), mobile)
            expect(output).to_contain_text('A + B = ' + total)
            choose(button(example, 'Subtract A − B'), mobile)
            expect(output).to_contain_text('A − B = ' + difference)
    elif index in [2, 3]:
        products(example, index == 3, mobile)
    elif index == 4:
        division(example, mobile)
    elif index == 5:
        for case, value in enumerate([
            'Quotient: x² − x − 4 · Remainder: 0',
            'Quotient: x² + 2x − 1 · Remainder: −6',
            'Quotient: x · Remainder: −6x − 4',
        ]):
            select_case(example, 'Divisor', case, mobile)
            expect(output).to_contain_text(value)
    else:
        for case, values in enumerate([[0, 4, 8], [3, 4, 7]]):
            select_case(example, 'Correction', case, mobile)
            for value, expected in enumerate(values):
                select_case(example, 'Normalized input', value, mobile)
                expect(output).to_contain_text(f'= {expected} V')
    output.scroll_into_view_if_needed()
    expect(output).to_be_in_viewport(ratio=0.98)


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for index, title in enumerate(TITLES):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        example = reader.locator('figure:has(output)')
        check_example(example, mobile, index)
        assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if os.getenv('GRAPH_SCREENSHOTS'):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'poly-operations-{mobile}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        if index == 0:
            practice_group = reader.get_by_text('Worked examples from practice', exact=True)
            linked_example = reader.get_by_role('region', name='Worked example: Find the degree of a polynomial product', exact=True)
            expect(linked_example).to_be_hidden()
            practice_group.click()
            expect(linked_example).to_be_visible()
            practice_group.click()
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()
    button(reader, 'Back to topic').click()
    button(page, TOPIC).click()
    expect(reader.get_by_role('heading', name=TITLES[0], exact=True)).to_be_visible()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()


def practice(page):
    tabs = page.locator('[aria-label="Topic study stages"]')
    button(tabs, 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 40 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    view = button(page, 'View worked example')
    examples = {
        3: ('Find the remainder by evaluating at the divisor zero', 'Run the synthetic row to its final entry'),
        9: ('Divide a difference of cubes by its linear factor', 'Use synthetic division with two zero placeholders'),
        29: ('Subtract a correction and then evaluate the voltage', 'Evaluate the two models before subtracting'),
    }
    for index in range(30):
        expect(page.get_by_text(f'Question {index + 1}/30 ', exact=False)).to_be_visible()
        expect(view).to_have_count(0)
        choice = choices.first if index < 10 else choices.filter(
            has_text=re.compile(r'^[A-D]\. ' + re.escape(ANSWERS[index - 10]) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        expect(view).to_have_count(1)
        if index + 1 in examples:
            check_practice_worked_example(page, view, *examples[index + 1])
        if index >= 10:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < 29:
            button(page, 'Next Question').click()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_polynomials(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 24)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 40 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^40 matching of '))).to_be_visible()
    library.get_by_role('textbox', name='Search practice problems').fill('2x^2 - 7x + 10')
    expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Questions', exact=True).select_option('1')
    button(library, 'Start Solving').click()
    view = button(library, 'View worked example')
    expect(view).to_have_count(0)
    library.get_by_role('radio', name=re.compile(r'^[-−]3$')).check()
    button(library, 'Submit Answer').click()
    check_practice_worked_example(page, view, 'Read the constant coefficient of a linear quotient', 'Get the quotient coefficients synthetically')
    expect(library.get_by_role('heading', name=re.compile('Practice set complete.*1 of 1 correct'))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Polynomial Operations lessons, after-answer links, expanded library and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
