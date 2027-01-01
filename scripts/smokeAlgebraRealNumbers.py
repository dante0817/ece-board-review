"""Exercise Real Numbers & Number Systems lessons, practice, and assessments in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes
from smokeAlgebraPolynomialOperations import select_case


TOPIC = 'Real Numbers & Number Systems'
SIGNED = 'Signed Numbers, Fractions & Decimals'
TABS = '[aria-label="Topic study stages"]'
TITLES = [
    'Classify values in nested number sets',
    'Recognize terminating and repeating decimals',
    'Distinguish irrational values from radicals that simplify',
    'Place exact values on a number line',
    'Compare fractions, decimals, and radicals',
    'Measure absolute value and distance',
    'Check closure and whether an operation is defined',
    'Bound a value before rounding it',
]
ANSWERS = ["Integers","Whole numbers","Integer, rational, and real","Rational numbers","0.375","9/40","19/45","0.(27)","−1.6 < −5/4","1.35 < √2 < 3/2","0.62, 5/8, 2/3","1/2","11","5 and 5","−1.5 and 3.5","5/4","Multiplication","2−7=−5","When the divisor is nonzero.","√(−4)","2.6 and 2.7","−3.17 and −3.16","5","√7"]
SETS = ['Natural numbers', 'Whole numbers', 'Integers', 'Rational numbers', 'Irrational numbers']


def enter_card(page, title):
    page.get_by_role('textbox', name='Search Algebra topics').fill(title)
    button(page, title).click()


def open_real_numbers(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    enter_card(page, TOPIC)


def classify(example, mobile, radicals):
    sets = [0, 2, 3, 4, 4] if radicals else [0, 1, 2, 3, 3, 4]
    output = example.locator('output')
    for case, correct in enumerate(sets):
        select_case(example, 'Value to classify', case, mobile)
        expect(output).to_contain_text('Choose the smallest set')
        select_case(example, 'Smallest number set', (correct + 1) % len(SETS), mobile)
        expect(output).to_contain_text('Try again.')
        select_case(example, 'Smallest number set', correct, mobile)
        expect(output).to_contain_text('Correct. Smallest set: ' + SETS[correct])
        members = [SETS[4]] if correct == 4 else SETS[correct:4]
        expect(output).to_contain_text('All memberships: ' + ', '.join(members + ['Real numbers']))


def decimals(example, mobile):
    output = example.locator('output')
    for index, (fraction, decimal, expansion) in enumerate([
        ('1/8', '0.125', 'Terminating'),
        ('7/12', '0.58(3)', 'Eventually repeating'),
        ('−5/6', '−0.8(3)', 'Eventually repeating'),
        ('2/5', '0.4', 'Terminating'),
    ]):
        select_case(example, 'Fraction', index, mobile)
        expect(output).to_contain_text('Reduced fraction = ' + fraction)
        select_case(example, 'Representation', 1, mobile)
        expect(output).to_contain_text(decimal + ' · ' + expansion)


def locate(example, mobile):
    output = example.locator('output')
    marks = []
    for index, expected in enumerate([
        '−√2 ≈ −1.414 · Between −2 and −1.',
        'At the integer tick −1.',
        'Between −1 and 0.',
        'At the integer tick 0.',
        'Between 0 and 1.',
        '√2 ≈ 1.414 · Between 1 and 2.',
        'Between 2 and 3.',
    ]):
        select_case(example, 'Locate value', index, mobile)
        expect(output).to_have_text(expected)
        marks.append(float(example.get_by_role('img').locator('circle').get_attribute('cx')))
    assert all(left < right for left, right in zip(marks, marks[1:])), marks


def compare(example, mobile):
    output = example.locator('output')
    graph = example.get_by_role('img')
    for a, b, relation, message in [
        (0, 1, '<', '−5/4 < −1.2'),
        (1, 0, '>', '−1.2 > −5/4'),
        (2, 3, '=', '3/4 = 0.75'),
        (5, 4, '>', '√2 > 1.4'),
    ]:
        select_case(example, 'Value A', a, mobile)
        select_case(example, 'Value B', b, mobile)
        expect(output).to_contain_text(message)
        coordinates = [float(graph.locator('circle').nth(i).get_attribute('cx')) for i in range(2)]
        assert relation == ('=' if coordinates[0] == coordinates[1] else '<' if coordinates[0] < coordinates[1] else '>')


def distance(example, mobile):
    output = example.locator('output')
    graph = example.get_by_role('img')
    segment = graph.locator('line[stroke="#7c3aed"]')
    for a, b, expression, length in [
        (0, 0, '|−3 − (−2)| = 1', 1), (3, 1, '|0 − 0| = 0', 0),
        (6, 0, '|3 − (−2)| = 5', 5), (2, 2, '|−1 − 2| = 3', 3),
    ]:
        select_case(example, 'Point A', a, mobile)
        select_case(example, 'Reference point B', b, mobile)
        expect(output).to_contain_text(expression)
        width = abs(float(segment.get_attribute('x2')) - float(segment.get_attribute('x1')))
        assert abs(width - (280/6)*length) < 0.001


def closure(example, mobile):
    for index, (sample, explanation) in enumerate([
        ('2 − 5 = −3', 'Not closed.'),
        ('−4 + 7 = 3', 'Closed.'),
        ('1 ÷ 2 = 1/2', 'Not closed.'),
        ('(1/2) ÷ (3/4) = 2/3', 'Closed for nonzero divisors.'),
        ('√2 is irrational', 'Not closed.'),
        ('4 ÷ 0 is undefined', 'Undefined.'),
    ]):
        select_case(example, 'Set and operation', index, mobile)
        expect(example.locator('output')).to_contain_text(sample)
        expect(example.locator('output')).to_contain_text(explanation)


def bounds(example, mobile):
    graph = example.get_by_role('img')
    for index, values in enumerate([
        ['1 < √2 < 2', '1.4 < √2 < 1.5', '1.41 < √2 < 1.42'],
        ['2 < √5 < 3', '2.2 < √5 < 2.3', '2.23 < √5 < 2.24'],
        ['−2 < −√3 < −1', '−1.8 < −√3 < −1.7', '−1.74 < −√3 < −1.73'],
    ]):
        select_case(example, 'Value to bound', index, mobile)
        for precision, expected in enumerate(values):
            select_case(example, 'Number-line scale', precision, mobile)
            expect(example.locator('output')).to_have_text(expected)
            segment = graph.locator('line[stroke="#7c3aed"]')
            dot = float(graph.locator('circle').get_attribute('cx'))
            assert float(segment.get_attribute('x1')) < dot < float(segment.get_attribute('x2'))


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    checks = [
        lambda example, mobile: classify(example, mobile, False), decimals,
        lambda example, mobile: classify(example, mobile, True), locate, compare, distance, closure, bounds,
    ]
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
        if os.getenv('GRAPH_SCREENSHOTS') and index in (0, 4, 7):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'real-numbers-{page.viewport_size["width"]}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        if index == 0:
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()
    button(reader, 'Back to topic').click()
    enter_card(page, TOPIC)
    expect(reader.get_by_role('heading', name=TITLES[0], exact=True)).to_be_visible()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()


def legacy_paths(page):
    reader = page.locator('.mobile-reader-frame')
    button(page, 'Study tools').click()
    tracker = page.get_by_role('region', name=re.compile('My manual study tracker: Number Sets'))
    tracker.get_by_role('checkbox', name='Read 1 time', exact=True).check()
    assert page.evaluate("""JSON.parse(localStorage.getItem('ece_manual_learn_tracking_v1'))
        .records['alg-real-numbers--unit-step-1'].reviewCount""") == 1
    button(page, 'Flashcards').click()
    expect(button(page, 'Back to lessons')).to_be_visible()
    button(page, 'Back to lessons').click()
    expect(reader).to_be_visible()
    button(reader, 'Back to topic').click()
    enter_card(page, SIGNED)
    expect(reader.get_by_role('heading', name='Add signed values and subtract opposites', exact=True)).to_be_visible()
    expect(page.get_by_role('region', name=re.compile('My manual study tracker: Add signed values and subtract opposites .*' + re.escape(SIGNED)))).to_be_visible()
    button(page.locator(TABS), 'Quiz').click()
    expect(page.get_by_role('heading', name=SIGNED + ' — Assessment choices', exact=True)).to_be_visible()
    button(page, 'Back to Algebra').click()
    enter_card(page, TOPIC)
    expect(reader.get_by_role('heading', name=TITLES[0], exact=True)).to_be_visible()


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
    open_real_numbers(page, mobile)
    lessons(page, mobile)
    legacy_paths(page)
    practice(page)
    check_quizzes(page, 36)
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 24 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^24 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='Rational decimal forms')
    expect(library.get_by_text(re.compile(r'^4 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Real Numbers lessons, number-line examples, practice, and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()

