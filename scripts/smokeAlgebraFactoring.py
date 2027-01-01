"""Verify Factoring lesson examples and assessment in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, check_practice_worked_example, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Factoring'
TITLES = [
    'Extract the greatest common factor',
    'Recognize a difference of squares',
    'Find a factor pair for a monic trinomial',
    'Split the middle term with the ac method',
    'Factor sums and differences of cubes',
    'Find a shared binomial by grouping',
    'Factor completely over the stated number system',
    'Factor a ratio and keep its restrictions',
]
PRODUCTS = {
    1: [
        ['cross terms cancel', 'differs from', 'differs from'],
        ['differs from', 'remains intact over the reals', 'differs from'],
    ],
    4: [
        ['intermediate terms cancel', 'differs from', 'differs from'],
        ['differs from', 'positive middle term', 'differs from'],
    ],
    5: [
        ['Every factor is now linear', 'can still be factored', 'differs from'],
        ['shared binomial is x − 2', 'differs from', 'differs from'],
    ],
    6: [
        ['both quadratics can still be split', 'complete over the reals', 'differs from'],
        ['irreducible over the rationals', 'irrational coefficients'],
        ['can still split over the reals', 'linear factors complete'],
    ],
}
ANSWERS = ["14x²","−2x + 3","3(2x − 5)(2x + 5)","5x(2x − 3)(2x + 3)","(x − 7)(x + 5)","(2x + 5)²","4 and −6","(4x − 3)(x + 1)","(x + 5)(x² + 3)","x − 2","(x − 1)(x + 1)(x − 4)(x + 4)","(x − 3)(x + 3)(x² + 9)","(x − 5)(x² + 5x + 25)","(3x + 2)(9x² − 6x + 4)","4x² + 2x + 1","(4x + 1)(16x² − 4x + 1)","s + 4, s ≠ 4","−5","(s + 5)²","3s(2s + 5)"]


def open_factoring(page, mobile):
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


def cases(example, mobile, setup, try_group, expected):
    setups = example.get_by_role('group', name=setup).get_by_role('button')
    options = example.get_by_role('group', name=try_group).get_by_role('button')
    output = example.locator('output')
    expect(setups).to_have_count(len(expected))
    for i, results in enumerate(expected):
        choose(setups.nth(i), mobile)
        expect(options).to_have_count(len(results))
        for j, result in enumerate(results):
            choose(options.nth(j), mobile)
            expect(output).to_contain_text(result)
            output.scroll_into_view_if_needed()
            expect(output).to_be_in_viewport(ratio=0.98)


def check_example(example, index, mobile):
    if index == 0:
        cases(example, mobile, 'Expression', 'Factor to extract', [
            ['6x²(3x − 4)', 'still shares 2x', 'does not divide every term'],
            ['5x²(3x² + 5)', 'still shares x', 'does not divide every term'],
        ])
    elif index in PRODUCTS:
        next_step = button(example, 'Next step')
        previous = button(example, 'Previous step')
        expect(previous).to_be_disabled()
        next_step.click()
        expect(example.get_by_text(re.compile(r'^Step 2 of '))).to_be_visible()
        previous.click()
        expect(previous).to_be_disabled()
        cases(example, mobile, 'Scenario', 'Test a product', PRODUCTS[index])
    elif index == 2:
        cases(example, mobile, 'Trinomial', 'Pair', [
            ['(x − 3)(x + 6)', 'sum does not match', 'sum does not match'],
            ['(x − 4)(x − 4)', 'sum does not match', 'sum does not match'],
        ])
    elif index == 3:
        cases(example, mobile, 'Trinomial', 'Pair', [
            ['(3x + 1)(2x + 3)', 'sum does not match', 'Neither condition matches'],
            ['(3x + 1)(2x − 3)', 'sum does not match', 'sum does not match'],
        ])
    else:
        cases(example, mobile, 'Ratio', 'Test input', [
            ['s = −2 is a zero', 's = −1 remains excluded', 's = 0 is allowed', 's = 2 remains excluded'],
            ['s = −3 remains excluded', 's = 0 is allowed', 's = 1 remains excluded', 's = 3 is a zero'],
        ])


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for index, title in enumerate(TITLES):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        example = reader.locator('figure:has(output)')
        check_example(example, index, mobile)
        assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if os.getenv('GRAPH_SCREENSHOTS'):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'factoring-{mobile}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        if index == 0:
            practice_group = reader.get_by_text('Worked examples from practice', exact=True)
            linked_example = reader.get_by_role('region', name='Worked example: Extract a common monomial before factoring a difference of squares', exact=True)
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
        3: ('Group to expose a binomial and then factor a square difference', 'Rearrange the terms into a different grouping'),
        5: ('Factor a quartic by treating x² as one variable', 'Rewrite the quartic as a difference of squares'),
        15: ('Select a factor pair with opposite signs', 'Complete the square and split a difference of squares'),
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
    open_factoring(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 30)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 40 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^40 matching of '))).to_be_visible()
    library.get_by_role('textbox', name='Search practice problems').fill('Factor 16x⁴ + 54x')
    expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Questions', exact=True).select_option('1')
    button(library, 'Start Solving').click()
    view = button(library, 'View worked example')
    expect(view).to_have_count(0)
    library.get_by_role('radio', name='2x(2x+3)(4x²−6x+9)', exact=True).check()
    button(library, 'Submit Answer').click()
    check_practice_worked_example(page, view, 'Extract a common factor before factoring a sum of cubes', 'Find the cubic root and divide synthetically')
    expect(library.get_by_role('heading', name=re.compile('Practice set complete.*1 of 1 correct'))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Factoring lessons, after-answer links, expanded library and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
