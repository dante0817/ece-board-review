"""Check quadratic lessons, interactive examples, graphs, and question banks in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraComposition import activate
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes
from smokeAlgebraPolynomialOperations import select_case


TOPIC = 'Quadratic Equations'
CARD = 'Quadratic Equations, Discriminants & Roots'
TABS = '[aria-label="Topic study stages"]'
TITLES = [
    'What is a quadratic equation?',
    'Solving by factoring',
    'The square-root method',
    'Completing the square',
    'The quadratic formula',
    'The discriminant and root types',
    'Method selection and applications',
]
ANSWERS = ["It touches once at x=3.","−24","c<4","x=7/4","y=−x²+3x+10","k=12","x=−1±√15/3","x=2±i√6/2","(x−5)²=18","x=−3±√7","x=1/2 or 3","Square-root method","Set each factor equal to zero.","Completing the square","Quadratic formula","1 s","t=7","Once, at t=4","7 cm","2 A"]


def open_quadratics(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(CARD)
    if mobile:
        button(page, CARD).tap()
    else:
        button(page, CARD).press('Enter')


def standard_form(example, mobile):
    cases = [
        ('2x² + 5 = x + 5', '2x² − x = 0', 'a = 2, b = 0, c = 5', 'a = 2, b = −1, c = 0',
         'The squared term remains, so the equation is quadratic.', None),
        ('x² − 4x = 3x² − 4x − 6', '−2x² + 6 = 0', 'a = 1, b = −4, c = 0', 'a = −2, b = 0, c = 6',
         'The squared term remains, so the equation is quadratic.', None),
        ('4x² + 2x + 1 = 4x² − x + 7', '3x − 6 = 0', 'a = 4, b = 2, c = 1', 'a = 0, b = 3, c = −6',
         'The squared terms cancel, leaving a linear equation.', '4 − (4) = 0'),
        ('−2x² + 3x + 4 = −2x² + 3x + 1', '3 = 0', 'a = −2, b = 3, c = 4', 'a = 0, b = 0, c = 3',
         'The squared and linear terms cancel, leaving a constant equation.', '−2 − (−2) = 0'),
    ]
    equations = example.get_by_role('group', name='Equation', exact=True)
    rewrites = example.get_by_role('group', name='Simplified equation', exact=True)
    coefficients = example.get_by_role('group', name='Coefficients', exact=True)
    result = example.get_by_role('status')
    expect(equations.get_by_role('button')).to_have_count(len(cases))
    for original, simplified, wrong_coefficients, correct_coefficients, classification, cancellation in cases:
        pick = button(equations, original)
        activate(pick, mobile)
        expect(pick).to_have_attribute('aria-pressed', 'true')
        expect(coefficients).to_have_count(0)
        expect(result).to_contain_text('Choose the equation that results from subtracting the right-hand side.')

        left, right = original.split(' = ')
        activate(button(rewrites, f'{left} = 0'), mobile)
        expect(result).to_contain_text('Try again. Subtract each term on the right')
        expect(coefficients).to_have_count(0)

        correct_rewrite = button(rewrites, simplified)
        activate(correct_rewrite, mobile)
        expect(correct_rewrite).to_have_attribute('aria-pressed', 'true')
        expect(example.get_by_text(f'({left}) − ({right}) = 0', exact=True)).to_be_visible()
        expect(example.get_by_text('After combining terms ' + simplified, exact=True)).to_be_visible()
        expect(example.get_by_text(classification, exact=True)).to_be_visible()
        if cancellation:
            expect(example.get_by_text(f'The x² coefficient is zero because {cancellation}.', exact=True)).to_be_visible()

        activate(button(coefficients, wrong_coefficients), mobile)
        expect(result).to_contain_text('Read a from x², b from x, and c from the constant.')
        correct = button(coefficients, correct_coefficients)
        activate(correct, mobile)
        expect(correct).to_have_attribute('aria-pressed', 'true')
        expect(result).to_have_text(f'Correct. {correct_coefficients}.')


def factoring(example, mobile):
    cases = [
        (0, 'x² − x − 12', 1, '−4 and 3'),
        (1, '2x² − 5x + 3', 0, '1/2 and 3'),
        (0, 'x² − 8x + 12', 2, '4 (repeated)'),
    ]
    result = example.locator('output')
    for index, (wrong, expansion, correct, solutions) in enumerate(cases):
        select_case(example, 'Quadratic equation', index, mobile)
        expect(result).to_contain_text('Choose a factorization')
        select_case(example, 'Factorization', wrong, mobile)
        expect(result).to_contain_text(f'Expansion: {expansion}.')
        expect(result).to_contain_text('All three coefficients must match.')
        expect(result).not_to_contain_text('Solutions for x')
        select_case(example, 'Factorization', correct, mobile)
        expect(result).to_contain_text('Zero-product equations')
        expect(result).to_contain_text(f'Solutions for x: {solutions}.')


def square_root(example, mobile):
    cases = [
        ('±√36', '−4 and 8', 'distinct real solutions'),
        ('±√18', '2 ± 3√2', 'distinct real solutions'),
        ('0', '2', 'same repeated root'),
        ('±i√16', '2 ± 4i', 'two solutions are complex'),
    ]
    result = example.locator('output')
    for index, (step, solutions, kind) in enumerate(cases):
        select_case(example, 'Right-hand side', index, mobile)
        expect(result).to_contain_text(f'x − 2 = {step}.')
        expect(result).to_contain_text(f'Solutions for x: {solutions}.')
        expect(result).to_contain_text(kind)


def completing_square(example, mobile):
    cases = [
        (0, 'x² + 8x + 4 = −3', 1, '(x + 4)² = 9', '−7 and −1'),
        (1, 'x² − 6x − 3 = −8', 0, '(x − 3)² = 4', '1 and 5'),
        (0, 'x² + 3x + 3/2 = 1/2', 2, '(x + 3/2)² = 5/4', '−3/2 ± √5/2'),
    ]
    result = example.locator('output')
    for index, (wrong, trial, correct, square, solutions) in enumerate(cases):
        select_case(example, 'Quadratic equation', index, mobile)
        expect(result).to_contain_text('Take half the coefficient of x')
        if index == 1:
            expect(example.get_by_text('Divide by 2 and isolate the variable terms.', exact=True)).to_be_visible()
            expect(example.get_by_text('x² − 6x = −5', exact=True)).to_be_visible()
        select_case(example, 'Add to both sides', wrong, mobile)
        expect(result).to_contain_text(f'After adding: {trial}.')
        expect(result).to_contain_text('Try again.')
        expect(result).not_to_contain_text('Perfect square')
        select_case(example, 'Add to both sides', correct, mobile)
        expect(result).to_contain_text(f'Perfect square: {square}.')
        expect(result).to_contain_text(f'Solutions for x: {solutions}.')


def method_choice(example, mobile):
    cases = [
        ('Factoring', 'x = −4 or x = 5'),
        ('Square-root method', 'x = −5 or x = 2'),
        ('Completing the square', 'vertex (5, −14)'),
        ('Quadratic formula', 'x = (−1 ± √13)/6'),
    ]
    result = example.locator('output')
    for index, (method, solution) in enumerate(cases):
        select_case(example, 'Quadratic equation', index, mobile)
        expect(result).to_contain_text('Choose a method')
        select_case(example, 'Solution method', (index + 1) % len(cases), mobile)
        expect(result).to_contain_text(f'More direct for this goal: {method}.')
        select_case(example, 'Solution method', index, mobile)
        expect(result).to_contain_text(f'Good fit: {method}.')
        expect(result).to_contain_text(solution)


def markers_on_axis(graph, number):
    markers = graph.locator('circle[fill="#b45309"]')
    expect(markers).to_have_count(number)
    axis = graph.locator('line[x1="34"][x2="331"][stroke="#64748b"]')
    for index in range(number):
        expect(markers.nth(index)).to_have_attribute('cy', axis.get_attribute('y1'))
    return markers


def roots(example, mobile):
    cases = [
        ('25', '−1 and 3/2', 2, ['Left root (−1, 0)', 'Right root (1.5, 0)', 'Vertex (0.25, −3.125)', 'x = 0 (0, −3)']),
        ('24', '1 ± √6/2', 2, ['Left root (−0.225, 0)', 'Right root (2.225, 0)', 'Vertex (1, −3)', 'x = 0 (0, −1)']),
        ('0', '1', 1, ['Repeated root (1, 0)', 'x = 0 (0, −2)']),
        ('−16', '−1 ± 2i', 0, ['Vertex (−1, 4)', 'x = 0 (0, 5)']),
    ]
    graph = example.get_by_role('img')
    output = example.locator('output')
    for index, (delta, exact, count, probes) in enumerate(cases):
        select_case(example, 'Quadratic equation', index, mobile)
        expect(graph).to_be_visible()
        expect(output).to_contain_text('Δ = ' + delta + ' ·')
        expect(output.locator('span').nth(1)).to_have_text('Exact solutions for x: ' + exact)
        markers = markers_on_axis(graph, count)
        ring = graph.locator('circle[stroke="#7c3aed"]')
        for point, expected in enumerate(probes):
            select_case(example, 'Inspect point', point, mobile)
            expect(output).to_contain_text(expected)
            if point < count:
                expect(output).to_contain_text('height zero')
                expect(ring).to_have_attribute('cx', markers.nth(point).get_attribute('cx'))
                expect(ring).to_have_attribute('cy', markers.nth(point).get_attribute('cy'))


def discriminant(example, mobile):
    cases = [
        ('1', [('−1', '8', 2, '−2'), ('1', '0', 1, '0'), ('3', '−8', 0, '2')]),
        ('1', [('−3', '−8', 0, '−2'), ('−1', '0', 1, '0'), ('1', '8', 2, '2')]),
        ('−1', [('0', '16', 2, '−2'), ('2', '0', 1, '0'), ('4', '−16', 0, '2')]),
    ]
    graph = example.get_by_role('img')
    output = example.locator('output')
    for index, (x, values) in enumerate(cases):
        select_case(example, 'Leading and linear coefficients', index, mobile)
        curves = set()
        for case, (c, delta, count, y) in enumerate(values):
            select_case(example, 'Constant term', case, mobile)
            expect(button(example, 'c = ' + c)).to_have_attribute('aria-pressed', 'true')
            expect(output).to_contain_text('Δ = ' + delta + ' ·')
            expect(output).to_contain_text('Vertex (' + x + ', ' + y + ')')
            relation = ['no x-intercepts', 'one x-intercept', 'two x-intercepts'][count]
            expect(output).to_contain_text(relation)
            markers = markers_on_axis(graph, count)
            guide = graph.locator('line[stroke="#0f766e"]')
            ring = graph.locator('circle[stroke="#7c3aed"]')
            expect(guide).to_have_attribute('x1', ring.get_attribute('cx'))
            if count == 1:
                expect(ring).to_have_attribute('cx', markers.first.get_attribute('cx'))
                expect(ring).to_have_attribute('cy', markers.first.get_attribute('cy'))
            curves.add(graph.locator('polyline').get_attribute('points'))
        assert len(curves) == 3


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    activities = {0: standard_form, 1: factoring, 2: square_root, 3: completing_square, 4: roots, 5: discriminant, 6: method_choice}
    for index, title in enumerate(TITLES):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        if index in activities:
            example = reader.locator('figure:has(output)')
            activities[index](example, mobile)
            output = example.locator('output')
            output.scroll_into_view_if_needed()
            expect(output).to_be_in_viewport(ratio=0.98)
            assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
            if index in (4, 5) and os.getenv('GRAPH_SCREENSHOTS'):
                example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'quadratic-{page.viewport_size["width"]}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        if index == 5:
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()
    button(reader, 'Back to topic').click()
    page.get_by_role('textbox', name='Search Algebra topics').fill(CARD)
    button(page, CARD).click()
    expect(reader.get_by_role('heading', name=TITLES[-1], exact=True)).to_be_visible()
    button(reader, 'Previous').click()
    expect(reader.get_by_role('heading', name=TITLES[5], exact=True)).to_be_visible()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()


def practice(page):
    button(page.locator(TABS), 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 75 Questions'))).to_be_visible()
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
    open_quadratics(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 36)
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 75 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^75 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='Method selection')
    expect(library.get_by_text(re.compile(r'^8 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'Quadratic Equations standard form, solution methods, graphs, practice, and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()

