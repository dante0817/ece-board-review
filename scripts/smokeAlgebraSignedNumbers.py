"""Exercise Signed Numbers, Fractions & Decimals lessons and question banks in Chrome."""
from fractions import Fraction
from math import lcm
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes
from smokeAlgebraPolynomialOperations import select_case


TOPIC = 'Signed Numbers, Fractions & Decimals'
REAL_TOPIC = 'Real Numbers & Number Systems'
TABS = '[aria-label="Topic study stages"]'
TITLES = [
    'Add signed values and subtract opposites',
    'Find the sign of products and quotients',
    'Reduce fractions and keep their signs',
    'Add and subtract with a common denominator',
    'Multiply fractions and divide by reciprocals',
    'Align place values before adding or subtracting',
    'Scale decimal products and quotients',
    'Convert exact forms and check the result',
]
ANSWERS = ["−5","4","24","−6","−3/4","−3/7","36","12","1/10","19/24","−3/8","−5/6","0.67","2.35","0.68","0.655","−0.14","5.4","9","0.0012","−7/8","0.55","−4.38","11/8"]


def number_text(value):
    return str(value).replace('-', '−')


def enter_card(page, topic):
    page.get_by_role('textbox', name='Search Algebra topics').fill(topic)
    button(page, topic).click()


def open_signed_numbers(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    enter_card(page, TOPIC)


def sign_sum(example, mobile):
    expect(example.get_by_text('Starting number', exact=True)).to_be_visible()
    expect(example.get_by_text('Second number', exact=True)).to_be_visible()
    output = example.locator('output')
    graph = example.get_by_role('img')
    cases = [
        (0, 0, 1, '−1', '3 units right'),
        (1, 3, 1, '−4', '2 units left'),
        (3, 0, 0, '0', '3 units left'),
        (2, 2, 0, '0', 'Stay at the starting point'),
        (3, 3, 0, '5', '2 units right'),
    ]
    for a, b, operation, result, movement in cases:
        select_case(example, 'Starting number', a, mobile)
        select_case(example, 'Second number', b, mobile)
        select_case(example, 'Operation', operation, mobile)
        expect(output.locator('span').first).to_have_text(re.compile(' = ' + re.escape(result) + '$'))
        expect(output).to_contain_text(movement)
        start, end = [float(graph.locator('circle').nth(i).get_attribute('cx')) for i in range(2)]
        assert ('right' in movement and end > start) or ('left' in movement and end < start) or end == start and movement.startswith('Stay')


def sign_product(example, mobile):
    expect(example.get_by_text('First number', exact=True)).to_be_visible()
    expect(example.get_by_text('Second number', exact=True)).to_be_visible()
    output = example.locator('output')
    for a, first in enumerate([-12, 0, 12]):
        select_case(example, 'First number', a, mobile)
        for b, second in enumerate([-3, 0, 3]):
            select_case(example, 'Second number', b, mobile)
            for operation in [0, 1]:
                select_case(example, 'Operation', operation, mobile)
                if operation and second == 0:
                    expect(output).to_contain_text('Division by zero is undefined.')
                else:
                    result = first * second if operation == 0 else first // second
                    expect(output.locator('span').first).to_have_text(re.compile(' = ' + re.escape(number_text(result)) + '$'))


def reduce(example, mobile):
    output = example.locator('output')
    for case, (normalized, factor, result) in enumerate([
        ('18/24', 6, '3/4'), ('−21/35', 7, '−3/5'), ('−9/12', 3, '−3/4'), ('0/6', 6, '0'),
    ]):
        select_case(example, 'Fraction', case, mobile)
        expect(output).to_contain_text('With a positive denominator: ' + normalized + '.')
        select_case(example, 'Reduction step', 1, mobile)
        expect(output).to_have_text(f'Divide both parts by {factor}. Lowest terms: {result}.')


def fraction_operations(example, mobile, product):
    output = example.locator('output')
    for choice, (left, right) in enumerate([
        (Fraction(-3, 4), Fraction(5, 6)),
        (Fraction(5, 12), Fraction(-1, 8)),
        (Fraction(-2, 3), Fraction(-1, 6)),
        (Fraction(2, 5), Fraction(0, 1)),
    ]):
        select_case(example, 'Fraction pair', choice, mobile)
        for operation in [0, 1]:
            select_case(example, 'Operation', operation, mobile)
            if product and operation and right == 0:
                expect(output).to_contain_text('The divisor is zero')
                expect(output).to_contain_text('Undefined.')
                continue
            if product:
                result = left * right if operation == 0 else left / right
                explanation = 'Multiply the numerators' if operation == 0 else 'reciprocal ' + number_text(1 / right)
            else:
                result = left + right if operation == 0 else left - right
                explanation = f'LCD = {lcm(left.denominator, right.denominator)}'
            expect(output).to_contain_text(explanation)
            expect(output.locator('span').last).to_have_text('Result = ' + number_text(result) + '.')


def decimal_sum(example, mobile):
    values = [
        ('5.40', '−2.75', ['2.65', '8.15']),
        ('−4.80', '2.35', ['−2.45', '−7.15']),
        ('0.09', '0.70', ['0.79', '−0.61']),
    ]
    output = example.locator('output')
    alignment = example.get_by_role('group', name='Aligned decimal places')
    for case, (left, right, results) in enumerate(values):
        select_case(example, 'Decimal pair', case, mobile)
        expect(alignment.get_by_text(left, exact=True)).to_be_visible()
        expect(alignment.get_by_text(right, exact=True)).to_be_visible()
        for operation, result in enumerate(results):
            select_case(example, 'Operation', operation, mobile)
            expect(output).to_have_text(re.compile(' = ' + re.escape(result) + '$'))


def decimal_product(example, mobile):
    cases = [
        ('Decimal places: 2 + 1 = 3', '−0.378', 'Multiply both operands by 10', '−4.2'),
        ('Decimal places: 2 + 1 = 3', '0.120', 'Multiply both operands by 10', '0.48'),
        ('Decimal places: 1 + 2 = 3', '−0.008', 'Multiply both operands by 100', '−5'),
        ('Decimal places: 2 + 1 = 3', '0.000', 'The divisor is zero', None),
    ]
    output = example.locator('output')
    for case, (places, product, scaling, quotient) in enumerate(cases):
        select_case(example, 'Decimal pair', case, mobile)
        select_case(example, 'Operation', 0, mobile)
        expect(output).to_contain_text(places)
        expect(output).to_contain_text('Place the decimal point: ' + product + '.')
        select_case(example, 'Operation', 1, mobile)
        expect(output).to_contain_text(scaling)
        expect(output.locator('span').last).to_have_text('Undefined.' if quotient is None else 'Result = ' + quotient + '.')


def convert(example, mobile):
    output = example.locator('output')
    for direction, forms in enumerate([
        ['−0.375 = −375/1000 = −3/8', '1.25 = 125/100 = 5/4', '0.40 = 40/100 = 2/5'],
        ['−7/8 = −0.875', '3/20 = 0.15', '−9/40 = −0.225'],
    ]):
        select_case(example, 'Conversion direction', direction, mobile)
        for case, expected in enumerate(forms):
            select_case(example, 'Value', case, mobile)
            expect(output).to_have_text(expected)


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    checks = [
        sign_sum, sign_product, reduce,
        lambda example, mobile: fraction_operations(example, mobile, product=False),
        lambda example, mobile: fraction_operations(example, mobile, product=True),
        decimal_sum, decimal_product, convert,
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
        if os.getenv('GRAPH_SCREENSHOTS') and index in (0, 3, 5):
            example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'signed-numbers-{page.viewport_size["width"]}-{index}.png')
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


def separate_paths(page):
    reader = page.locator('.mobile-reader-frame')
    button(page, 'Study tools').click()
    tracker = page.get_by_role('region', name=re.compile('My manual study tracker: Number Sets .*' + re.escape(TOPIC)))
    tracker.get_by_role('checkbox', name='Read 1 time', exact=True).check()
    assert page.evaluate("""JSON.parse(localStorage.getItem('ece_manual_learn_tracking_v1'))
        .records['alg-signed-numbers--unit-step-1'].reviewCount""") == 1
    button(page, 'Back to lessons').click()
    expect(reader).to_be_visible()
    button(reader, 'Back to topic').click()
    enter_card(page, REAL_TOPIC)
    expect(reader.get_by_role('heading', name='Classify values in nested number sets', exact=True)).to_be_visible()
    button(reader, 'Back to topic').click()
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
    open_signed_numbers(page, mobile)
    lessons(page, mobile)
    separate_paths(page)
    practice(page)
    check_quizzes(page, 36)
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 24 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^24 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='Decimal multiplication and division')
    expect(library.get_by_text(re.compile(r'^4 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Signed Numbers lessons, arithmetic examples, practice, and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()

