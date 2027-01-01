"""Verify Exponents & Radicals through its study stages in desktop and mobile Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes
from smokeAlgebraPolynomialOperations import select_case


TOPIC = 'Exponents & Radicals'
CARD = TOPIC
TITLES = [
    'Combine powers with the same base',
    'Raise a power, product, or quotient',
    'Use zero and negative exponents',
    'Read a rational exponent as a root and power',
    'Extract perfect powers from radicals',
    'Combine like radicals after simplifying',
    'Rationalize radical denominators',
    'Preserve real-root and denominator restrictions',
    'Use exponent laws in a scaling model',
]
ANSWERS = ["x¹⁰","1/z⁵","8a⁹/b⁶","1/16","−3∛7","5√7","0","10√3","2√15/5","2(√7+1)/3","x>−7","x≤4","All real x","|x−6|","All real x except 0","16","√2","1/9","25%","8"]


def open_exponents_radicals(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(CARD)
    button(page, CARD).click()


def combine(example, output, mobile):
    outcomes = [
        ('New exponent: 4 + 2 = 6', '64', 'New exponent: 4 − 2 = 2', '4'),
        ('New exponent: 2 + 4 = 6', '729', 'New exponent: 2 − 4 = −2', '1/9'),
        ('New exponent: 3 + 3 = 6', '15625', 'New exponent: 3 − 3 = 0', '1'),
    ]
    for case, (sum_text, product, difference, quotient) in enumerate(outcomes):
        select_case(example, 'Power pair', case, mobile)
        for operation, exponent, value in [(0, sum_text, product), (1, difference, quotient)]:
            select_case(example, 'Operation', operation, mobile)
            expect(output).to_contain_text(exponent)
            expect(output.locator('span').last).to_have_text(re.compile(' = ' + re.escape(value) + '$'))


def extraction(example, output, mobile):
    outcomes = [
        ('2√27', '3√12', 'does not divide 108 evenly', '6√3'),
        ('2√50', 'does not divide 200 evenly', '5√8', '10√2'),
        ('−2∛54', '−3∛16', 'does not divide −432 evenly', '−6∛2'),
    ]
    for case, values in enumerate(outcomes):
        select_case(example, 'Radical', case, mobile)
        for index, value in enumerate(values):
            select_case(example, 'Perfect power', index, mobile)
            expect(output).to_contain_text(value)
            if index == 3:
                expect(output).to_contain_text('Fully simplified.')
            elif 'does not divide' not in value:
                expect(output).to_contain_text('another perfect-power factor')


def domain(example, output, mobile):
    negative = 'Undefined over the reals. The radicand is negative.'
    for case, (domain_text, values) in enumerate([
        ('x ≥ 2', [negative, negative, 'Value = 0', 'Value = 1', 'Value = 2']),
        ('x > 2', [negative, negative, 'The denominator is zero', 'Value = 1', 'Value = 1/2']),
        ('All real x', ['Value = ∛(−3)', 'Value = −1', 'Value = 0', 'Value = 1', 'Value = ∛4']),
        ('All real x', ['|x − 2| = 3', '|x − 2| = 1', '|x − 2| = 0', '|x − 2| = 1', '|x − 2| = 4']),
    ]):
        select_case(example, 'Expression', case, mobile)
        for index, value in enumerate(values):
            select_case(example, 'Test input', index, mobile)
            expect(output).to_contain_text(domain_text)
            expect(output).to_contain_text(value)


GUIDED = {
    1: [
        ('Multiply the inner exponent', 'x¹²', '4096'),
        ('Cube the coefficient', '8a⁶b⁹', '512'),
        ('v ≠ 0', '9u⁴/v⁶', '9/4'),
    ],
    2: [
        ('base is nonzero', '7⁰ = 1', '7²/7² = 1'),
        ('reciprocal of the square', '1/9', 'gives 1'),
        ('zero in the denominator', 'is undefined', 'could give 1'),
    ],
    3: [
        ('fourth root', '27', '3⁴ = 81'),
        ('denominator is odd', '4', '(−2)⁵ = −32'),
        ('reciprocal', '1/8', 'positive power gives 8'),
        ('denominator is even', 'undefined over the reals', 'fourth power'),
    ],
    5: [
        ('The radical parts match', '7√2', '7 copies'),
        ('The radical parts differ', '4√3 − 5√2', 'different radicands'),
        ('multiply under one square root', '3√10', 'gives 90'),
    ],
    6: [
        ('Multiply by √14/√14', '√14/2', 'gives 7'),
        ('conjugate √7 − 2', '(√7 − 2)/3', '7 − 4 = 3'),
        ('conjugate 2 + √7', '−2 − √7', 'gives 3'),
    ],
    8: [
        ('substitute 3V for V', '9 times', '3² = 9'),
        ('substitute 2d for d', '1/4', '1/2² = 1/4'),
        ('substitute 4P for P', '2 times', '√4 = 2'),
    ],
}


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for index, title in enumerate(TITLES):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        example = reader.locator('figure:has(output)')
        output = example.locator('output')
        if index == 0:
            combine(example, output, mobile)
        elif index == 4:
            extraction(example, output, mobile)
        elif index == 7:
            domain(example, output, mobile)
        else:
            for case, steps in enumerate(GUIDED[index]):
                select_case(example, 'Expression', case, mobile)
                expect(example.get_by_role('group', name='Solution step').get_by_role('button').first).to_have_attribute('aria-pressed', 'true')
                for step, text in enumerate(steps):
                    select_case(example, 'Solution step', step, mobile)
                    expect(output).to_contain_text(text)
        output.scroll_into_view_if_needed()
        expect(output).to_be_in_viewport(ratio=0.98)
        assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if os.getenv('GRAPH_SCREENSHOTS') and index in (0, 4):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'exponents-radicals-{page.viewport_size["width"]}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        if index == 0:
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()
    button(reader, 'Back to topic').click()
    page.get_by_role('textbox', name='Search Algebra topics').fill(CARD)
    button(page, CARD).click()
    expect(reader.get_by_role('heading', name=TITLES[0], exact=True)).to_be_visible()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()


def practice(page):
    tabs = page.locator('[aria-label="Topic study stages"]')
    button(tabs, 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 39 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    for index in range(30):
        expect(page.get_by_text(f'Question {index + 1}/30 ', exact=False)).to_be_visible()
        choice = choices.first if index < 10 else choices.filter(
            has_text=re.compile(r'^[A-D]\. ' + re.escape(ANSWERS[index - 10]) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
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
    open_exponents_radicals(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 30)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 39 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^39 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Exponents & Radicals lessons, interactive examples, practice, and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()

