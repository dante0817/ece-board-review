"""Exercise the operation-order lessons and both question banks in Chrome."""
from fractions import Fraction
import operator
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes
from smokeAlgebraPolynomialOperations import select_case


TOPIC = 'Order of Operations & Algebraic Properties'
TABS = '[aria-label="Topic study stages"]'
TITLES = [
    'Choose the next operation',
    'Read nested groups, fraction bars, and absolute value',
    'Distinguish a leading minus from a negative base',
    'Work left to right at equal priority',
    'Distinguish swapping from regrouping',
    'Distribute to every term and factor in reverse',
    'Use identities and inverses with their conditions',
    'Use counterexamples to check proposed rewrites',
]
ANSWERS = ["11","13","11","3","4","3","−32","5","ab=ba","Associative property of addition","11 and 15","The result changes from 4 to 1/4.","−4x−12","5(3u−2)","13y−5","x/2−2","x+0=x","7/3","−8/5","0","36 and 20","They match at that input only as far as this check shows.","The first is 4 and the second is 3.","a−b−c"]
TRACES = {
    0: [
        ("14", [["8 + 3 × 2","3 × 2","8 + 3"],["8 + 6","8 + 6","Finish without adding"]]),
        ("38", [["2 + 3² × 4","3²","3 × 4"],["2 + 9 × 4","9 × 4","2 + 9"],["2 + 36","2 + 36","Finish without adding"]]),
        ("9", [["18 − 2 × 5 + 1","2 × 5","18 − 2"],["18 − 10 + 1","18 − 10","10 + 1"],["8 + 1","8 + 1","Finish without adding"]]),
    ],
    1: [
        ("6", [["18 ÷ [7 − (3 + 1)]","3 + 1","7 − 3"],["18 ÷ [7 − 4]","7 − 4","18 ÷ 7"],["18 ÷ 3","18 ÷ 3","Finish without dividing"]]),
        ("2", [["12/(2 + 4)","2 + 4","12 ÷ 2"],["12 ÷ 6","12 ÷ 6","Finish without dividing"]]),
        ("8", [["|3 − 9| + 2","3 − 9","9 + 2"],["|−6| + 2","|−6|","−6 + 2"],["6 + 2","6 + 2","Finish without adding"]]),
    ],
    2: [
        ("−4", [["−3² + 5","Square 3, then negate","Square −3"],["−9 + 5","−9 + 5","9 + 5"]]),
        ("14", [["(−3)² + 5","Square −3","Square 3, then negate"],["9 + 5","9 + 5","−9 + 5"]]),
        ("−2", [["−2³ + 6","Cube 2, then negate","Add 2 and 6"],["−8 + 6","−8 + 6","8 + 6"]]),
    ],
    3: [
        ("12", [["36 ÷ 6 × 2","36 ÷ 6","6 × 2"],["6 × 2","6 × 2","Finish without multiplying"]]),
        ("9", [["14 − 8 + 3","14 − 8","8 + 3"],["6 + 3","6 + 3","6 − 3"]]),
        ("3", [["24 ÷ 4 ÷ 2","24 ÷ 4","4 ÷ 2"],["6 ÷ 2","6 ÷ 2","Finish without dividing"]]),
    ],
}


def open_operation_order(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    button(page, TOPIC).click()


def trace(example, mobile, cases):
    output = example.locator('output')
    next_group = example.get_by_role('group', name='Next operation')
    for index, (result, steps) in enumerate(cases):
        select_case(example, 'Expression', index, mobile)
        for expression, correct, wrong in steps:
            current = example.get_by_text('Current expression: ' + expression, exact=True)
            expect(current).to_be_visible()
            incorrect_choice = button(next_group, wrong)
            valid_choice = button(next_group, correct)
            if mobile:
                incorrect_choice.tap()
            else:
                incorrect_choice.press('Enter')
            expect(output).to_contain_text('Try again.')
            expect(current).to_be_visible()
            if mobile:
                valid_choice.tap()
            else:
                valid_choice.press('Enter')
        expect(output).to_contain_text('Result = ' + result + '.')
        expect(next_group).to_have_count(0)
        button(example, 'Restart steps').click()
        expect(example.get_by_text('Current expression: ' + steps[0][0], exact=True)).to_be_visible()


def swap_group(example, mobile):
    output = example.locator('output')
    for index, operation in enumerate((operator.add, operator.sub, operator.mul, operator.truediv)):
        select_case(example, 'Operation', index, mobile)
        for mode, law in enumerate(('commutative', 'associative')):
            select_case(example, 'Change', mode, mobile)
            for inputs, values in enumerate(((12, 3, 2), (18, 2, 3))):
                select_case(example, 'Inputs', inputs, mobile)
                a, b, c = map(Fraction, values)
                left, right = (operation(a, b), operation(b, a)) if mode == 0 else (
                    operation(operation(a, b), c), operation(a, operation(b, c)))
                expect(output.locator('span').first).to_have_text(re.compile(' = ' + re.escape(str(left).replace('-', '−')) + '$'))
                expect(output.locator('span').nth(1)).to_have_text(re.compile(' = ' + re.escape(str(right).replace('-', '−')) + '$'))
                expect(output).to_contain_text(
                    'is ' + law if index in (0, 2) else 'is not ' + law + ' in general')


def rewrite(example, mobile, distribution):
    # At x=0 and x=2, expected original and invalid-rewrite values.
    cases = [
        [('12', '4'), ('18', '10')], [('10', '−10'), ('6', '−14')], [('9', '27'), ('21', '39')],
    ] if distribution else [
        [('4', '4'), ('16', '8')], [('2', '2'), ('8/3', '4')], [('6', '2'), ('4', '0')],
    ]
    output = example.locator('output')
    for case, outcomes in enumerate(cases):
        select_case(example, 'Original expression', case, mobile)
        for x_index, (original, invalid) in zip((1, 3), outcomes):
            select_case(example, 'Test input', x_index, mobile)
            select_case(example, 'Proposed rewrite', 0, mobile)
            expect(output).to_contain_text(f'Original = {original} · Rewrite = {original}')
            expect(output).to_contain_text('Equivalent.')
            select_case(example, 'Proposed rewrite', 1, mobile)
            expect(output).to_contain_text(f'Original = {original} · Rewrite = {invalid}')
            expect(output).to_contain_text('match at this input' if original == invalid else 'Counterexample.')


def identities(example, mobile):
    output = example.locator('output')
    for case, texts in enumerate([
        ('−5 + 0 = −5', '−5 × 1 = −5', '−5 + (5) = 0', '−5 × (−1/5) = 1'),
        ('0 + 0 = 0', '0 × 1 = 0', '0 + (0) = 0', 'Zero has no multiplicative inverse'),
        ('4 + 0 = 4', '4 × 1 = 4', '4 + (−4) = 0', '4 × (1/4) = 1'),
    ]):
        select_case(example, 'Starting number', case, mobile)
        for operation, expected in enumerate(texts):
            select_case(example, 'Identity or inverse', operation, mobile)
            expect(output).to_contain_text(expected)


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for index, title in enumerate(TITLES):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        example = reader.locator('figure:has(output)')
        if index in TRACES:
            trace(example, mobile, TRACES[index])
        elif index == 4:
            swap_group(example, mobile)
        elif index == 6:
            identities(example, mobile)
        else:
            rewrite(example, mobile, distribution=index == 5)
        output = example.locator('output')
        output.scroll_into_view_if_needed()
        expect(output).to_be_in_viewport(ratio=0.98)
        assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if os.getenv('GRAPH_SCREENSHOTS') and index in (0, 4, 7):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'operation-order-{page.viewport_size["width"]}-{index}.png')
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
    expect(button(page, 'Syntax Tree')).to_be_visible()
    page.get_by_role('button', name=re.compile('Explicit Operations')).click()
    button(page, 'Next Step').click()
    button(page, 'Next Step').click()
    expect(page.get_by_text('Final Evaluated Result:', exact=True)).to_be_visible()
    button(page, 'Field Axioms').click()
    expect(page.get_by_role('heading', name='The 11 Real Number Field Axioms', exact=True)).to_be_visible()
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
    open_operation_order(page, mobile)
    lessons(page, mobile)
    tools(page)
    practice(page)
    check_quizzes(page, 36)
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 24 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^24 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='Checking equivalent rewrites')
    expect(library.get_by_text(re.compile(r'^4 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Order of Operations lessons, properties, practice, and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()

