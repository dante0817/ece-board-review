"""Exercise the Algebraic Expressions lessons and both question banks in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes
from smokeAlgebraPolynomialOperations import select_case


TOPIC = 'Algebraic Expressions & Terms'
TABS = '[aria-label="Topic study stages"]'
TITLES = [
    'Identify terms, coefficients, and degree',
    'Recognize like terms by their variable powers',
    'Combine coefficients of like terms',
    'Distribute signs before combining terms',
    'Substitute signed values with parentheses',
    'Evaluate expressions with more than one variable',
    'Translate phrases into grouped expressions',
    'Use rewrites and counterexamples to test equivalence',
]
ANSWERS = ["−12","6","−13","2","−b³a²","6p and −p","−5mn + 4m","5h³ − 6h²","−4k + 12","2w + 17","5t − 8","4ab − 7b","33","−15","−16","−12 W","z − 7","11 − c","4(a − 9)","3r + s²","5t + 12","z=2","They agree at c=1.","Distribution gives 3r² + 6r − 6r."]


def open_expressions(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    button(page, TOPIC).click()


def arithmetic_result(value):
    return f'Value = {value}'.replace('-', '−')


def anatomy(example, mobile):
    output = example.locator('output')
    cases = [
        [(4, 'x²y', 3), (-1, 'y', 1), (7, 'none (constant)', 0)],
        [(-1, 'x', 1), (6, 'xy²', 3), (-3, 'none (constant)', 0)],
        [(1, 'x³', 3), (-2, 'x²y', 3), (1, 'y²', 2)],
    ]
    for case, terms in enumerate(cases):
        select_case(example, 'Expression', case, mobile)
        for index, (coefficient, literal, degree) in enumerate(terms):
            select_case(example, 'Term', index, mobile)
            expect(output).to_contain_text(f'Coefficient = {coefficient}'.replace('-', '−'))
            expect(output).to_contain_text(f'Variable part = {literal}')
            expect(output).to_contain_text(f'Degree = {degree}')


def liketerms(example, mobile):
    output = example.locator('output')
    for index, matches in enumerate((True, False, False, True)):
        select_case(example, 'Term pair', index, mobile)
        expect(output).to_contain_text('Both powers match.' if matches else 'At least one power differs.')


def combine(example, mobile):
    output = example.locator('output')
    for case, (simplified, groups) in enumerate([
        ('7', ['3x − 5x + 2x gives 0.', '7 gives 7.']),
        ('3x² − 4x − 3', ['−4x² + 7x² gives 3x².', '2x − 6x gives −4x.', '−3 gives −3.']),
        ('3xy + 5y', ['5xy − 2xy gives 3xy.', '−3y + 8y gives 5y.']),
    ]):
        select_case(example, 'Expression', case, mobile)
        for group, expected in enumerate(groups):
            select_case(example, 'Like-term group', group, mobile)
            expect(output).to_contain_text(expected)
            expect(output).to_contain_text('Simplified = ' + simplified)


def distribute(example, mobile):
    output = example.locator('output')
    for index, (expanded, simplified) in enumerate([
        ('−6x + 8 + 5x', '−x + 8'),
        ('6xy − 3y − 7xy', '−xy − 3y'),
        ('2x + 6 − 2x + 4', '10'),
    ]):
        select_case(example, 'Expression', index, mobile)
        expect(example.get_by_role('group', name='Step').get_by_role('button', name='Original')).to_have_attribute('aria-pressed', 'true')
        select_case(example, 'Step', 1, mobile)
        expect(output).to_have_text('Expanded = ' + expanded)
        select_case(example, 'Step', 2, mobile)
        expect(output).to_have_text('Simplified = ' + simplified)


def substitute(example, mobile, two_variables):
    output = example.locator('output')
    cases = [
        lambda x, y: 2 * x**2 * y - 3 * y,
        lambda x, y: x * (y - 2) + y**2,
        lambda x, y: 3 * x - 2 * y,
    ] if two_variables else [lambda x, _: -(x**2), lambda x, _: (-x)**2, lambda x, _: x**2 - 3*x]
    for case, evaluate in enumerate(cases):
        select_case(example, 'Expression', case, mobile)
        for i, x in enumerate((-3, -2, 0, 2)):
            select_case(example, 'Value of x', i, mobile)
            for j, y in enumerate((-2, 0, 3) if two_variables else (0,)):
                if two_variables:
                    select_case(example, 'Value of y', j, mobile)
                    expect(output).to_contain_text(f'({y})'.replace('-', '−'))
                expect(output).to_contain_text(f'({x})'.replace('-', '−'))
                expect(output.get_by_text(arithmetic_result(evaluate(x, y)), exact=True)).to_be_visible()


def verbal(example, mobile):
    output = example.locator('output')
    for index, answer in enumerate((1, 0, 1)):
        select_case(example, 'Phrase', index, mobile)
        expect(output).to_have_text('Choose a translation.')
        select_case(example, 'Translation', 1 - answer, mobile)
        expect(output).to_contain_text('Try again.')
        select_case(example, 'Translation', answer, mobile)
        expect(output).to_contain_text('Correct.')


def equivalence(example, mobile):
    output = example.locator('output')
    for index, outcomes in enumerate([
        [(0, 0), (2, 2), (6, 8), (2, 8)],
        [(-8, -8), (-5, -5), (-2, -2), (-14, -14)],
    ]):
        select_case(example, 'Expression pair', index, mobile)
        for value, (first, second) in enumerate(outcomes):
            select_case(example, 'Test value of x', value, mobile)
            expect(output).to_contain_text(f'the values are {first} and {second}.'.replace('-', '−'))
            expect(output).to_contain_text('They agree at this input.' if first == second else 'Counterexample.')


def lessons(page, mobile):
    checks = [anatomy, liketerms, combine, distribute,
              lambda example, touch: substitute(example, touch, False),
              lambda example, touch: substitute(example, touch, True), verbal, equivalence]
    reader = page.locator('.mobile-reader-frame')
    for index, (title, check) in enumerate(zip(TITLES, checks)):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        example = reader.locator('figure:has(output)')
        check(example, mobile)
        output = example.locator('output')
        output.scroll_into_view_if_needed()
        expect(output).to_be_in_viewport(ratio=0.98)
        assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if os.getenv('GRAPH_SCREENSHOTS') and index in (2, 4, 5):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'expressions-{page.viewport_size["width"]}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        if index == 0:
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()
    button(reader, 'Back to topic').click()
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    button(page, TOPIC).click()
    expect(reader.get_by_role('heading', name=TITLES[0], exact=True)).to_be_visible()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()


def tools(page):
    button(page, 'Study tools').click()
    expect(page.get_by_role('heading', name='Interactive Term & Polynomial Anatomy Inspector', exact=True)).to_be_visible()
    button(page, 'Substitution').click()
    expect(page.get_by_role('heading', name='Multi-Variable Evaluation & Unary Precedence', exact=True)).to_be_visible()
    button(page, 'Equivalence').click()
    expect(page.get_by_text('The sampled values agree', exact=True)).to_be_visible()
    button(page, 'The Freshmen’s Cube (Famous Board Trap)').click()
    expect(page.get_by_text('A sample gives different values', exact=True)).to_be_visible()
    button(page, 'Back to lessons').click()
    expect(page.locator('.mobile-reader-frame').get_by_role('heading', name=TITLES[-1], exact=True)).to_be_visible()


def practice(page):
    button(page.locator(TABS), 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 24 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    for index, answer in enumerate(ANSWERS):
        expect(page.get_by_text(f'Question {index + 1}/24 ', exact=False)).to_be_visible()
        choice = choices.filter(has_text=re.compile(r'^[A-D]\. ' + re.escape(answer) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        expect(choice).to_have_class(re.compile('bg-emerald-50'))
        expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < len(ANSWERS) - 1:
            button(page, 'Next Question').click()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_expressions(page, mobile)
    lessons(page, mobile)
    tools(page)
    practice(page)
    check_quizzes(page, 36)
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 24 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^24 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='Expression equivalence')
    expect(library.get_by_text(re.compile(r'^4 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Algebraic Expressions lessons, interactions, practice, and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()

