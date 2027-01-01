"""Exercise both Linear & Literal Equations entries and the shared banks in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes
from smokeAlgebraPolynomialOperations import select_case


TOPIC = 'Linear & Literal Equations'
CARDS = ['Linear Equations in One Variable', 'Literal Equations & Formula Rearrangements']
TITLES = [
    'Keep both sides balanced',
    'Distribute signs before collecting terms',
    'Clear fractions and keep the original restrictions',
    'Recognize one solution, identities, and contradictions',
    'Set up and check a linear model',
    'Isolate the requested variable in a formula',
    'Collect and factor a target that appears twice',
    'Handle a coefficient that can be zero',
    'Check rearranged formulas by substitution and units',
]
ANSWERS = ["x=6","x=4","x=2","x=3","x=3","x=61/7","x=26/5","No solution","x=5","x=50/11","No solution","All real x","All real x except −8","It has one solution, x=0.","No solution","w=P/2−ℓ","x=a+F/k","x=(s−r)/(p−q)","All real x","b=2A/h","4 A","3 A","3 m/s","Amperes","No, because n would be 12/5."]
TABS = '[aria-label="Topic study stages"]'


def enter_card(page, literal=False):
    card = CARDS[literal]
    page.get_by_role('textbox', name='Search Algebra topics').fill(card)
    button(page, card).click()


def open_linear_literal(page, mobile, literal=False):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    enter_card(page, literal)


def balance(example, output, mobile):
    cases = [
        ('5x − 3 = 2x + 9', '3x − 3 = 9', '3x = 12', 'x = 4', 'Left side = 17 · Right side = 17'),
        ('2x + 7 = 5x + 1', '−3x + 7 = 1', '−3x = −6', 'x = 2', 'Left side = 11 · Right side = 11'),
        ('4x + 2 = x + 13', '3x + 2 = 13', '3x = 11', 'x = 11/3', 'Left side = 50/3 · Right side = 50/3'),
    ]
    for index, steps in enumerate(cases):
        select_case(example, 'Equation', index, mobile)
        for step, expected in enumerate(steps):
            select_case(example, 'Balance step', step, mobile)
            expect(output.locator('span').last).to_have_text(expected)


def formulas(example, output, mobile):
    cases = [
        [('I = V/R', 'R ≠ 0'), ('R = V/I', 'I ≠ 0')],
        [('d₀ = d − vt', 'No division is needed'), ('v = (d − d₀)/t', 't ≠ 0'), ('t = (d − d₀)/v', 'v ≠ 0')],
        [('ℓ = (P − 2w)/2', 'subtract 2w'), ('w = (P − 2ℓ)/2', 'subtract 2ℓ')],
    ]
    for index, targets in enumerate(cases):
        select_case(example, 'Formula', index, mobile)
        for target, (result, rule) in enumerate(targets):
            select_case(example, 'Target variable', target, mobile)
            expect(output.locator('span').nth(1)).to_have_text(result)
            expect(output.locator('span').first).to_contain_text(re.compile(re.escape(rule), re.I))
            expect(output.locator('span').last).to_contain_text('At ')


def parameter(example, output, mobile):
    for k, values in enumerate([
        ('One solution: x = 0.', 'One solution: x = −3.'),
        ('Every real x is a solution.', 'No solution.'),
        ('One solution: x = 0.', 'One solution: x = 2.'),
    ]):
        select_case(example, 'Coefficient k', k, mobile)
        for b, result in enumerate(values):
            select_case(example, 'Right side b', b, mobile)
            expect(output).to_contain_text(result)


GUIDED = {
    1: [
        ('factor −2 applies to both terms', '−6x + 13 = 3 − x', 'x = 2', 'both original sides equal 1'),
        ('Distribute 3 and −2', '4x − 11 = x + 4', 'x = 5', '27 − 18 = 9'),
        ('reverses the signs', '8 − 4x = 2x − 4', 'x = 2', '7 − (8 − 1) = 0'),
    ],
    2: [
        ('LCD is 12', '3(x − 2) + 2(x + 1) = 36', 'x = 8', '6/4 + 9/6 = 3'),
        ('Exclude x = 2', '2 = x + 1', 'x = 1', '(−2)/(−1) = 2'),
        ('Exclude x = 3', '1 = x − 2', 'there is no solution', 'The candidate is invalid'),
    ],
    3: [
        ('No denominator restricts the domain', '−6 = −6', 'Every real x', 'exactly the same value'),
        ('No denominator restricts the domain', '−8 = −7', 'there is no solution', 'one less'),
        ('domain is all real x', '6 = 3x', 'there is one solution', 'both give 11'),
        ('Exclude x = 5', 'equals 1', 'All real x except 5', 'undefined'),
    ],
    4: [
        ('t ≥ 0 seconds', '3t = 15', '5 seconds', '4 + 3(5) = 19'),
        ('target V = 14 volts', '12 = 4I', 'I = 3 A', '2 + 4(3) = 14 volts'),
        ('nonnegative count n', '2n = −2', 'no admitted solution', 'smallest possible count is 0'),
    ],
    6: [
        ('The target x appears', 'A − Q = Px − Qx', 'P ≠ Q', 'x = 1/2'),
        ('The target x appears', '(a − c)x = d − b', 'a ≠ c', 'both original sides then equal 20'),
        ('The target x appears', 'W + ma = kx + mx', 'k + m ≠ 0', '6 − 1 = 5'),
    ],
    8: [
        ('I ≠ 0', 'R = V/I', '5 Ω', '15 V'),
        ('I ≠ 0', 't = Q/I', '6 s', '18 C'),
        ('t ≠ 0', 'v = (d − d₀)/t', '5 m/s', '23 m'),
    ],
}


def check_sections(page, mobile, indices):
    reader = page.locator('.mobile-reader-frame')
    for index in indices:
        if index != indices.start:
            button(reader, 'Next section').click()
        title = TITLES[index]
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        example = reader.locator('figure:has(output)')
        output = example.locator('output')
        if index == 0:
            balance(example, output, mobile)
        elif index == 5:
            formulas(example, output, mobile)
        elif index == 7:
            parameter(example, output, mobile)
        else:
            for case, steps in enumerate(GUIDED[index]):
                select_case(example, 'Example', case, mobile)
                expect(example.get_by_role('group', name='Solution step').get_by_role('button').first).to_have_attribute('aria-pressed', 'true')
                for step, text in enumerate(steps):
                    select_case(example, 'Solution step', step, mobile)
                    expect(output).to_contain_text(re.compile(re.escape(text), re.I))
        output.scroll_into_view_if_needed()
        expect(output).to_be_in_viewport(ratio=0.98)
        assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if os.getenv('GRAPH_SCREENSHOTS') and index in (0, 5, 7):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'linear-literal-{page.viewport_size["width"]}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        if index == indices.start:
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    check_sections(page, mobile, range(0, 5))
    button(reader, 'Back to topic').click()
    enter_card(page, literal=True)
    check_sections(page, mobile, range(5, 9))
    for literal in (False, True):
        button(reader, 'Back to topic').click()
        enter_card(page, literal)
        expect(reader.get_by_role('heading', name=TITLES[5 if literal else 0], exact=True)).to_be_visible()
        expect(button(reader, 'Marked read')).to_be_visible()
        expect(button(reader, 'Remove bookmark')).to_be_visible()


def tools(page, literal):
    button(page, 'Study tools').click()
    tracker = page.get_by_role('region', name=re.compile('My manual study tracker: .*' + re.escape(CARDS[literal])))
    tracker.get_by_role('checkbox', name='Read 1 time', exact=True).check()
    prefix = ['alg-linear-eq--unit-', 'alg-literal-eq--unit-'][literal]
    assert page.evaluate("""prefix => Object.entries(JSON.parse(localStorage.getItem('ece_manual_learn_tracking_v1')).records)
        .some(([id, record]) => id.startsWith(prefix) && record.reviewCount === 1)""", prefix)
    button(page, 'Back to lessons').click()
    expect(page.locator('.mobile-reader-frame')).to_be_visible()
    button(page.locator(TABS), 'Quiz').click()
    expect(page.get_by_text(re.compile('36 unused of 36'))).to_be_visible()
    button(page.locator(TABS), 'Learn').click()


def practice(page):
    button(page.locator(TABS), 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 48 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    for index in range(40):
        expect(page.get_by_text(f'Question {index + 1}/40 ', exact=False)).to_be_visible()
        choice = choices.first if index < 15 else choices.filter(
            has_text=re.compile(r'^[A-D]\. ' + re.escape(ANSWERS[index - 15]) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        if index >= 15:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < 39:
            button(page, 'Next Question').click()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_linear_literal(page, mobile)
    lessons(page, mobile)
    tools(page, literal=True)
    button(page.locator('.mobile-reader-frame'), 'Back to topic').click()
    enter_card(page)
    tools(page, literal=False)
    practice(page)
    check_quizzes(page, 36)
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 48 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^48 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='Literal equations')
    expect(library.get_by_text(re.compile(r'^8 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Linear & Literal Equations card entry, lessons, examples, practice, and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()

