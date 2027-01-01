"""Verify Rational & Radical Equations through its study stages in desktop and mobile Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes
from smokeAlgebraPolynomialOperations import select_case


TOPIC = 'Rational & Radical Equations'
CARD = 'Radical and Fractional Equations'
TITLES = [
    'Find the original denominator restrictions',
    'Clear every fraction with the LCD',
    'Keep exclusions after canceling',
    'Isolate an even root before squaring',
    'Solve equations with two radicals',
    'Distinguish odd roots from even roots',
    'Test candidates in the original equation',
    'Check physical limits in a rational model',
]
ANSWERS = ["2 and 3","All real x except 4","x=1/3","All real x except 3","x=−1±√7","x=19","x=−14","x=9","x=4","x=2","The original sides are 3 and −3.","x=5 only","No real solution","No real solution","x=−1 or 1","6 Ω","8 Ω","18 Ω","No finite positive R attains it.","No positive R₂"]


def open_rational_radical(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(CARD)
    button(page, CARD).click()


def domain(example, output, mobile):
    for case, denominators in enumerate([
        [10, 4, 0, -2, -2, 0, 4],
        [1, 0, 1, 4, 9, 16, 25],
        [18, 10, 4, 0, -2, -2, 0],
    ]):
        select_case(example, 'Rational expression', case, mobile)
        expect(example.get_by_role('img').locator('circle[fill="white"]')).to_have_count(1 if case == 1 else 2)
        for index, value in enumerate(denominators):
            select_case(example, 'Test input', index, mobile)
            expected = str(value).replace('-', '−')
            expect(output).to_contain_text(f'Denominator = {expected} ·')
            expect(output).to_contain_text('input is allowed' if value else 'input is excluded')


def cancellation(example, output, mobile):
    solutions = [
        'requires the excluded value x = 2',
        'Every real x except 2 is a solution',
        'sides differ by 1',
    ]
    for case, solution in enumerate(solutions):
        select_case(example, 'Right side', case, mobile)
        select_case(example, 'Test input', 2, mobile)
        expect(output).to_contain_text('Original left side: undefined')
        expect(output).to_contain_text('Simplified expression: 4')
        expect(output).to_contain_text(solution)
        select_case(example, 'Test input', 3, mobile)
        expect(output).to_contain_text('Original left side: 5')
        expect(output).to_contain_text('Right side: ' + ['4', '5', '6'][case])


def candidates(example, output, mobile):
    for case, (negative, positive) in enumerate([('−3', '4'), ('−2', '4'), ('−2', '3')]):
        select_case(example, 'Radical equation', case, mobile)
        expect(example.get_by_role('img')).to_be_visible()
        expect(example.get_by_role('img').locator('polyline')).to_have_count(1)
        for index, value in enumerate([negative, positive]):
            select_case(example, 'Candidate', index, mobile)
            expect(output).to_contain_text('Right side = ' + value)
            expect(output).to_contain_text('Left side = ' + value.lstrip('−'))
            expect(output).to_contain_text('Accepted' if index == 1 else 'Extraneous')
            expect(example.get_by_role('img').locator('circle')).to_have_count(1 if index == 1 else 2)


GUIDED = {
    1: [
        ('x = 0 and x = −2', '3(x + 2) − 2x', '−3 and 2', 'Both are solutions'),
        ('x = 1 and x = −1', '3(x + 1)', 'x = −3', 'equal to the original right side'),
        ('x = 2 and x = −1', '4(x + 1)', 'x = −4', 'Both equal −2/3'),
    ],
    3: [
        ('x ≥ 1', '√(x − 1) = 3', 'x = 10', '2√9 + 3 = 9'),
        ('x ≥ −2', '√(x + 2) = 2', 'x = 2', '√4 − 1 = 1'),
        ('x ≥ −4', '√(x + 4) = −2', 'no solution', 'candidate fails'),
    ],
    4: [
        ('x ≥ 0', '− 10√x', 'x = 4', '√9 + √4 = 5'),
        ('x ≥ 0', '+ 2√x', 'x = 16', '√25 − √16 = 1'),
        ('x ≥ 0', '− 4√x', 'no solution', 'candidate fails'),
    ],
    5: [
        ('any real radicand', '(−2)³ = −8', 'x = −12', 'negative value is a valid output'),
        ('x ≥ −4', 'equation is impossible', 'x = 0', 'candidate fails'),
        ('x + 4 ≥ 0', 'x + 4 = 0', 'x = −4', 'boundary point is a solution'),
    ],
    7: [
        ('R₂ > 0', '6R₂ = 3(6 + R₂)', 'R₂ = 6 Ω', '3 Ω'),
        ('R₂ > 0', '6R₂ = 6(6 + R₂)', '0 = 36', 'below 6 Ω'),
        ('R₂ > 0', '6R₂ = 8(6 + R₂)', 'R₂ = −24 Ω', 'no positive resistance'),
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
            domain(example, output, mobile)
        elif index == 2:
            cancellation(example, output, mobile)
        elif index == 6:
            candidates(example, output, mobile)
        else:
            for case, steps in enumerate(GUIDED[index]):
                select_case(example, 'Target resistance' if index == 7 else 'Equation', case, mobile)
                expect(example.get_by_role('group', name='Solution step').get_by_role('button').first).to_have_attribute('aria-pressed', 'true')
                for step, text in enumerate(steps):
                    select_case(example, 'Solution step', step, mobile)
                    expect(output).to_contain_text(text)
        output.scroll_into_view_if_needed()
        expect(output).to_be_in_viewport(ratio=0.98)
        assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if os.getenv('GRAPH_SCREENSHOTS') and index in (0, 6):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'rational-radical-{page.viewport_size["width"]}-{index}.png')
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
    expect(page.get_by_role('button', name=re.compile('Browse 34 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    for index in range(35):
        expect(page.get_by_text(f'Question {index + 1}/35 ', exact=False)).to_be_visible()
        choice = choices.first if index < 15 else choices.filter(
            has_text=re.compile(r'^[A-D]\. ' + re.escape(ANSWERS[index - 15]) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        if index >= 15:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < 34:
            button(page, 'Next Question').click()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_rational_radical(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 24)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 34 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^34 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Rational & Radical Equations lessons, interactive examples, practice, and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()

