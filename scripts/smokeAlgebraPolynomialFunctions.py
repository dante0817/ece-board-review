"""Verify the three Polynomial Functions lessons and quiz routes in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, check_practice_worked_example, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


CARDS = [
    ('Remainder & Factor Theorems', ['Remainders from polynomial evaluation', 'The Factor Theorem and real zeros']),
    ('Synthetic Division', ['Read the synthetic-division rows', 'Divide repeatedly to expose factors']),
    ('Polynomial Functions, Zeros & End Behavior', [
        'Generate and test rational-zero candidates',
        'Multiplicity and intercept behavior',
        'End behavior from the leading term',
        'Find roots of an ECE characteristic polynomial',
    ]),
]
ANSWERS = ["3","3","x + 4 is a factor","−3","[3, 0, −2, 0, 5]","x² − 3","P(x) = (x − 3)(x² + 2) − 5","1","5/3","1/3","Record zero and factor out x","Yes. P(1/2) = 0.","5","It crosses the axis","Both ends rise","Left rises, right falls","−3 and −5","s² + 8s + 16","−4 and 2","1"]


def catalog(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)


def open_card(page, index):
    name = CARDS[index][0]
    page.get_by_role('textbox', name='Search Algebra topics').fill(name)
    button(page, name).click()


def choose(control, mobile):
    if mobile:
        control.tap()
    else:
        control.press('Enter')
    expect(control).to_have_attribute('aria-pressed', 'true')


def check_cases(example, group, expected, mobile):
    controls = example.get_by_role('group', name=group).get_by_role('button')
    expect(controls).to_have_count(len(expected))
    for index, result in enumerate(expected):
        choose(controls.nth(index), mobile)
        expect(example.locator('output')).to_contain_text(result)


def check_synthetic(example, mobile):
    values = [('x² + x − 3', 0, [1, 1, -3, 0]), ('x² + 2x', 3, [1, 2, 0, 3]), ('x² − x − 3', 6, [1, -1, -3, 6])]
    table = example.get_by_role('table', name='Synthetic division rows')
    next_step = button(example, 'Next step')
    for index, (quotient, remainder, totals) in enumerate(values):
        choose(example.get_by_role('group', name='Linear divisor').get_by_role('button').nth(index), mobile)
        expect(example.locator('output')).to_contain_text('zero placeholder')
        for _ in range(4):
            next_step.click()
        expect(next_step).to_be_disabled()
        expect(example.locator('output')).to_have_text(f'Quotient: {quotient} · Remainder: {remainder}')
        expect(table.locator('tr').last.get_by_role('cell')).to_have_text(
            [str(value).replace('-', '−') for value in totals])
        button(example, 'Previous step').click()
        expect(next_step).to_be_enabled()


def check_deflate(example, mobile):
    output = example.locator('output')
    choose(button(example, 'x'), mobile)
    button(example, 'Divide').click()
    expect(output).to_contain_text('Remainder 4')
    expect(output).to_contain_text('Remaining polynomial: x³ − 3x² + 4')
    choose(button(example, 'x − 2'), mobile)
    button(example, 'Divide').click()
    expect(output).to_contain_text('Remaining polynomial: x² − x − 2')
    button(example, 'Divide').click()
    expect(output).to_contain_text('Kept factors: (x − 2)(x − 2)')
    choose(button(example, 'x + 1'), mobile)
    button(example, 'Divide').click()
    expect(output).to_contain_text('Kept factors: (x − 2)(x − 2)(x + 1)')
    expect(button(example, 'Divide')).to_be_disabled()
    button(example, 'Reset').click()
    expect(output).to_contain_text('Kept factors: None yet')


def check_rational(example, mobile):
    for name, candidates in [
        ('Nonmonic cubic', [('−1', '0'), ('−1/2', '3/2'), ('1/2', '0'), ('1', '0')]),
        ('Monic quadratic', [('−3', '12'), ('−1', '0'), ('1', '−4'), ('3', '0')]),
        ('Zero constant', [('−3', '−36'), ('−1', '0'), ('0', '0'), ('1', '−4'), ('3', '0')]),
    ]:
        choose(button(example, name), mobile)
        expect(example.get_by_role('group', name='Rational candidate').get_by_role('button')).to_have_count(len(candidates))
        for candidate, remainder in candidates:
            choose(button(example, candidate), mobile)
            expect(example.locator('output')).to_contain_text(f'P({candidate}) = {remainder} ·')


def check_example(example, card, lesson, mobile):
    if card == 0 and lesson == 0:
        check_cases(example, 'Divisor', ['Remainder = 3', 'Remainder = 6', 'Remainder = 3', 'Remainder = 0', 'Remainder = 3'], mobile)
    elif card == 0:
        check_cases(example, 'Test input', ['x + 2 is a factor', 'x + 1 is not a factor', 'x is not a factor', 'x − 1 is a factor', 'x − 2 is a factor'], mobile)
    elif card == 1 and lesson == 0:
        check_synthetic(example, mobile)
    elif card == 1:
        check_deflate(example, mobile)
    elif lesson == 0:
        check_rational(example, mobile)
    elif lesson == 1:
        check_cases(example, 'Multiplicity', ['multiplicity 1. The graph crosses', 'multiplicity 2. The graph touches', 'multiplicity 3. The graph crosses'], mobile)
    elif lesson == 2:
        check_cases(example, 'Leading term', ['Left end rises · Right end rises', 'Left end falls · Right end falls', 'Left end falls · Right end rises', 'Left end rises · Right end falls'], mobile)
    else:
        check_cases(example, 'Characteristic polynomial', ['Simple roots: −3 and −2', 'Double root: −2', 'Simple roots: −3 and 1'], mobile)
        expect(example.locator('circle')).to_have_count(2)
    if card == 0 or (card == 2 and lesson >= 1):
        expect(example.get_by_role('img')).to_be_visible()
    example.locator('output').scroll_into_view_if_needed()
    expect(example.locator('output')).to_be_in_viewport(ratio=0.98)


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for card, (name, titles) in enumerate(CARDS):
        open_card(page, card)
        for lesson, title in enumerate(titles):
            if lesson:
                button(reader, 'Next section').click()
            expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
            example = reader.locator('figure:has(output)')
            check_example(example, card, lesson, mobile)
            assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
            if os.getenv('GRAPH_SCREENSHOTS'):
                example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'polynomial-{mobile}-{card}-{lesson}.png')
            button(reader, 'Show answer').click()
            expect(button(reader, 'Hide answer')).to_be_visible()
            if card == 0 and lesson == 0:
                practice_group = reader.get_by_text('Worked examples from practice', exact=True)
                linked_example = reader.get_by_role('region', name='Worked example: Find a remainder by evaluating the polynomial', exact=True)
                expect(linked_example).to_be_hidden()
                practice_group.click()
                expect(linked_example).to_be_visible()
                practice_group.click()
            if lesson == 0:
                button(reader, 'Mark section read').click()
                button(reader, 'Bookmark').click()
        button(reader, 'Back to topic').click()
        button(page, name).click()
        expect(reader.get_by_role('heading', name=titles[0], exact=True)).to_be_visible()
        expect(button(reader, 'Marked read')).to_be_visible()
        expect(button(reader, 'Remove bookmark')).to_be_visible()
        tabs = page.locator('[aria-label="Topic study stages"]')
        button(tabs, 'Quiz').click()
        expect(page.get_by_text(re.compile('30 unused of 30'))).to_be_visible()
        button(tabs, 'Learn').click()
        button(reader, 'Back to topic').click()


def practice(page):
    tabs = page.locator('[aria-label="Topic study stages"]')
    button(tabs, 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 30 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    view = button(page, 'View worked example')
    examples = {
        1: ('Find a remainder by evaluating the polynomial', 'The last entry, 5, is the remainder'),
        3: ('Find a cubic quotient by synthetic division', 'Use polynomial long division'),
        22: ('Verify that one-half is an actual zero', 'Test the candidate by synthetic division'),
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
    catalog(page, mobile)
    lessons(page, mobile)
    open_card(page, 2)
    practice(page)
    check_quizzes(page, 30)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 30 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name='Polynomial Functions, Zeros & Theorems', exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^30 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='ECE application')
    library.get_by_role('textbox', name='Search practice problems').fill('for a characteristic polynomial')
    expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Questions', exact=True).select_option('1')
    button(library, 'Start Solving').click()
    view = button(library, 'View worked example')
    expect(view).to_have_count(0)
    library.get_by_role('radio', name='−3 and −5', exact=True).check()
    button(library, 'Submit Answer').click()
    check_practice_worked_example(page, view, 'Find the roots of a characteristic quadratic', 'Complete the square')
    expect(library.get_by_role('heading', name=re.compile('Practice set complete.*1 of 1 correct'))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'three cards, polynomial examples, after-answer links, library and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
