"""Verify Rational Expressions through its study stages in desktop and mobile Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, check_practice_worked_example, open_algebra
from smokeAlgebraInequalities import button, check_quizzes
from smokeAlgebraPolynomialOperations import select_case


TOPIC = 'Rational Expressions'
CARD = TOPIC
TITLES = [
    'Find every original denominator restriction',
    'Cancel factors and preserve the domain',
    'Reverse binomial factors without losing a sign',
    'Multiply rational expressions by factoring',
    'Divide by a nonzero rational expression',
    'Add and subtract using the LCD',
    'Simplify complex rational fractions',
    'Simplify reciprocal formulas in context',
]
ANSWERS = ["−3 and 4","0 and 7","x=0","All real x except −1","−5 and 8","(x−7)/(x−5)","−(x+11)","2x+3","x is not a factor of the whole numerator.","(x−6)/(x+6)","x−4","2x/3","(x+7)/(x−1)","−6, −2, and 4","(a+1)/[3a(a−2)]","(3x−7)/[(x−4)(x+1)]","(x+18)/[(x−3)(x+4)]","(4x−13)/(x−5)²","(3x−5)/(x+6)","(x−4)²(x+4)","(x+3)/(3−x)","(x−4)/[3(x+2)]","2/(x+2)","0 and 7","8R/(R+8)"]


def open_rational_expressions(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(CARD)
    button(page, CARD).click()


def domain(example, output, mobile):
    for case, (excluded, denominators) in enumerate([
        ('−1, 3', [5, 0, -3, -3, 0, 5]),
        ('2', [16, 9, 4, 0, 1, 4]),
        ('−2, 0', [0, -1, 0, 8, 15, 24]),
    ]):
        select_case(example, 'Rational expression', case, mobile)
        expect(example.get_by_text('Excluded inputs: ' + excluded, exact=True)).to_be_visible()
        for index, value in enumerate(denominators):
            select_case(example, 'Test input', index, mobile)
            expect(output).to_contain_text('Original denominator = ' + str(value).replace('-', '−'))
            expect(output).to_contain_text('input is allowed' if value else 'input is excluded')


def cancellation(example, output, mobile):
    for case, inputs in enumerate([
        [(4, 'undefined', '3/2', False), (1, 'undefined', 'undefined', False), (2, '3', '3', True)],
        [(3, 'undefined', 'undefined', False), (2, '−1', '−1', True), (5, '3', '3', True)],
        [(0, 'undefined', '1', False), (2, 'undefined', '1', False), (4, '1', '1', True)],
    ]):
        select_case(example, 'Rational expression', case, mobile)
        for index, original, simplified, allowed in inputs:
            select_case(example, 'Test input', index, mobile)
            expect(output).to_contain_text('Original: ' + original + ' · Simplified formula: ' + simplified)
            expect(output).to_contain_text('input is allowed' if allowed else 'input is excluded')


def lcd(example, output, mobile):
    cases = [
        ('(x − 1)(x + 2)', ['(2x + 4) + (3x − 3)', '(2x + 4) − (3x − 3)'], ['5x + 1', '−x + 7'], ['−1/2', '−7/2']),
        ('(x − 2)(x − 2)', ['(x + 1) + (2x − 4)', '(x + 1) − (2x − 4)'], ['3x − 3', '−x + 5'], ['−3/4', '5/4']),
        ('(x + 1)', ['(x + 3) + (2x − 1)', '(x + 3) − (2x − 1)'], ['3x + 2', '−x + 4'], ['2', '4']),
    ]
    for case, (denominator, scaled, numerators, values) in enumerate(cases):
        select_case(example, 'Denominator pattern', case, mobile)
        expect(example.locator('dd').nth(1)).to_have_text(denominator)
        for operation, (rewrite, numerator, value) in enumerate(zip(scaled, numerators, values)):
            select_case(example, 'Operation', operation, mobile)
            expect(example.locator('dd').last).to_have_text(rewrite)
            expect(output.locator('span').first).to_contain_text('(' + numerator + ')/')
            expect(output.locator('span').last).to_have_text(re.compile(' = ' + re.escape(value) + '$'))


GUIDED = {
    2: [
        ('excludes x = 5', '5 − x = −(x − 5)', '−(x + 5)', 'both forms give −5'),
        ('excludes x = 4', 'factor of −1', '−1 with x ≠ 4', 'original is undefined'),
        ('exclude x = 2', '−1/(x − 2)', '2/(x − 2)', 'new expression gives'),
    ],
    3: [
        ('x = −5 and x = 2', '(x − 2)(x + 2)', 'x + 2 with both exclusions', 'matches x + 2'),
        ('x = 1 and x = 0', 'one x − 1', '(x − 1)/(2x)', 'simplified form gives 1/4'),
        ('x = 3 and x = −1', 'four binomial factors', 'No common factor cancels', 'both forms give 8/3'),
    ],
    4: [
        ('x = 1 and x = −1', 'reciprocal of the divisor', 'Keep all four exclusions', 'simplified result gives 2'),
        ('divisor is zero there', '(x − 1)/(4x²)', '(x − 1)/[2x(x + 3)]', 'simplified result is 1/20'),
        ('Exclude x = −3', '(x − 5)/(x + 3)', 'x ≠ −3, 3, 5', 'simplified form gives −5'),
    ],
    6: [
        ('exclude 2', 'inner LCD is 2x', '(2 + x)/(2 − x)', 'simplified result is 3'),
        ('Exclude x = 1 and x = −1', '(x − 1)(x + 1)', '2(x − 1)', '−1/2'),
        ('x = −1/2', 'x(x + 1)', '1/(2x + 1)', 'simplified result is 1/3'),
    ],
    7: [
        ('reciprocal sum is also positive', '(R₁ + R₂)/(R₁R₂)', 'R₁R₂/(R₁ + R₂)', '3 Ω'),
        ('R > 0', '12R', '(R + 12)/(12R)', '1/3 siemens'),
        ('positive times', '(a + b)/(ab)', 'ab/(a + b)', '12/5 h'),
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
        elif index == 1:
            cancellation(example, output, mobile)
        elif index == 5:
            lcd(example, output, mobile)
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
        if os.getenv('GRAPH_SCREENSHOTS') and index in (1, 5):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'rational-expressions-{page.viewport_size["width"]}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        if index == 0:
            example_group = reader.get_by_text('Worked examples from practice', exact=True)
            linked_example = reader.get_by_role('region', name='Worked example: Find excluded values from a quadratic denominator', exact=True)
            expect(linked_example).to_be_hidden()
            example_group.click()
            expect(linked_example).to_be_visible()
            example_group.click()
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
    expect(page.get_by_role('button', name=re.compile('Browse 43 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    view = button(page, 'View worked example')
    examples = {
        1: ('Find excluded values from a quadratic denominator', 'Solve the denominator equation with the quadratic formula'),
        21: ('Clear an inner denominator shared by the top and bottom', 'Combine the top and bottom separately'),
    }
    for index in range(25):
        expect(page.get_by_text(f'Question {index + 1}/25 ', exact=False)).to_be_visible()
        expect(view).to_have_count(0)
        choice = choices.filter(has_text=re.compile(r'^[A-D]\. ' + re.escape(ANSWERS[index]) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        expect(choice).to_have_class(re.compile('bg-emerald-50'))
        expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        expect(view).to_have_count(1)
        if index + 1 in examples:
            check_practice_worked_example(page, view, *examples[index + 1])
        if index < 24:
            button(page, 'Next Question').click()


def tools(page):
    button(page, 'Study tools').click()
    tracker = page.get_by_role('region', name=re.compile('My manual study tracker: Domain Restrictions'))
    tracker.get_by_role('checkbox', name='Read 1 time', exact=True).check()
    assert page.evaluate("""JSON.parse(localStorage.getItem('ece_manual_learn_tracking_v1'))
        .records['alg-rational-expressions--unit-section-1'].reviewCount""") == 1
    button(page, 'Graph Inspector').click()
    heading = page.get_by_role('heading', name='Rational Function Graph & Singularity Inspector')
    expect(heading).to_be_visible()
    page.get_by_title('Close', exact=True).click()
    expect(heading).to_have_count(0)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    button(page, 'Reset to Single').click()
    button(page, 'Basic').click()
    button(page, 'Start Practice (1 Questions)').click()
    view = button(page, 'View worked example')
    expect(view).to_have_count(0)
    page.get_by_role('button').filter(has=page.get_by_text('A', exact=True)).click()
    check_practice_worked_example(page, view, 'Find the zero of a linear denominator', 'Set the denominator 2x − 8', has_alternate=False)
    button(page.locator('[aria-label="Topic study stages"]'), 'Quiz').click()
    expect(button(page, 'Begin Practice Quiz')).to_be_visible()
    button(page, 'Back to lessons').click()
    expect(page.locator('.mobile-reader-frame')).to_be_visible()


def check_corrected_library_items(page, library):
    cases = [
        ('x^2 - 2x}', 'x + 1 x ( x + 2 )', 'Refactor the numerator after subtraction',
         'Factor out the shared reciprocal before subtracting'),
        ('x - 2} + 1', re.compile('All real numbers except'), 'Recognize an identity on the original domain',
         'Rewrite the left side as a sum'),
    ]
    for search, answer, title, method in cases:
        library.get_by_role('textbox', name='Search practice problems').fill(search)
        expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
        library.get_by_role('combobox', name='Questions', exact=True).select_option('1')
        button(library, 'Start Solving').click()
        view = button(library, 'View worked example')
        expect(view).to_have_count(0)
        library.get_by_role('radio', name=answer).check()
        button(library, 'Submit Answer').click()
        expect(library.get_by_role('heading', name=re.compile('Practice set complete.*1 of 1 correct'))).to_be_visible()
        check_practice_worked_example(page, view, title, method)
        button(library, 'Back to library').click()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_rational_expressions(page, mobile)
    lessons(page, mobile)
    tools(page)
    practice(page)
    check_quizzes(page, 30)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 43 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^43 matching of '))).to_be_visible()
    check_corrected_library_items(page, library)
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Rational Expressions lessons, after-answer links, Study tools, corrected library grading, and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()

