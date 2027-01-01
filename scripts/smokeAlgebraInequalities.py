"""Exercise inequality lessons and both question banks in desktop and mobile Chrome."""
import os
import re
from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra


LINEAR = 'Linear Inequalities & Interval Notation'
QUADRATIC = 'Quadratic & Rational Sign Charts'
ABSOLUTE = 'Absolute Value Equations & Inequalities'


def button(scope, name):
    return scope.get_by_role('button', name=name, exact=True)


def check_graph(reader, title, solution, first_status, alternate, next_status):
    expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
    graph = reader.locator('figure:has(input[type="range"])')
    expect(graph.get_by_text(solution, exact=True)).to_be_visible()
    expect(graph.locator('output')).to_contain_text(first_status)
    button(graph, alternate).click()
    expect(graph.locator('output')).to_contain_text(next_status)
    assert graph.evaluate('el => el.scrollWidth <= el.clientWidth'), title
    button(reader, 'Show answer').click()
    expect(button(reader, 'Hide answer')).to_be_visible()
    return graph


def lessons(page):
    reader = page.locator('.mobile-reader-frame')
    search = page.get_by_role('textbox', name='Search Algebra topics')
    search.fill(LINEAR)
    button(page, LINEAR).click()
    graph = check_graph(reader, 'Linear inequalities and sign reversal', '[2, ∞)', 'Included', '7 − 3x < 1', 'Excluded')
    graph.get_by_role('slider').press('ArrowRight')
    expect(graph.locator('output')).to_contain_text('Included')
    button(reader, 'Mark section read').click()
    button(reader, 'Bookmark').click()
    button(reader, 'Next section').click()
    check_graph(reader, 'Compound inequalities and interval notation', '(−2, 3]', 'Excluded', '−3 ≤ 2x + 1 < 7', 'Included')
    button(reader, 'Back to topic').click()
    button(page, LINEAR).click()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()
    button(reader, 'Back to topic').click()

    search.fill(QUADRATIC)
    button(page, QUADRATIC).click()
    check_graph(reader, 'Quadratic sign charts', '(−∞, −3] ∪ [1, ∞)', 'Included', '(x + 3)(x − 1) < 0', 'Excluded')
    button(reader, 'Next section').click()
    graph = check_graph(reader, 'Rational sign charts and exclusions', '[−2, 3)', 'Included', '(x + 2)/(x − 3) < 0', 'Excluded')
    slider = graph.get_by_role('slider')
    for _ in range(10):
        slider.press('ArrowRight')
    expect(graph.locator('output')).to_contain_text('Undefined at x = 3')
    button(graph, '(x + 2)/(x − 3) ≥ 0').click()
    expect(graph.locator('output')).to_contain_text('denominator is zero')
    button(reader, 'Next section').click()
    check_graph(reader, 'Repeated roots and isolated solutions', '{−1} ∪ [2, ∞)', 'Included', '(x + 1)²(x − 2) > 0', 'Excluded')
    button(reader, 'Next section').click()
    check_graph(reader, 'Inside and outside a distance', '[−1, 3]', 'Included', '|x − 1| > 2', 'Excluded')
    check_assessment(page, 40, 24, 'x ≤ −3')
    button(reader, 'Back to topic').click()

    search.fill(ABSOLUTE)
    button(page, ABSOLUTE).click()
    check_graph(reader, 'Absolute value and the two branches', '{−3, 1}', 'Included', '|2x + 2| < 4', 'Excluded')
    button(reader, 'Next section').click()
    check_graph(reader, 'Inside and outside a distance', '[−1, 3]', 'Included', '|x − 1| > 2', 'Excluded')
    button(reader, 'Next section').click()
    graph = check_graph(reader, 'Zero and negative distance bounds', '{−2}', 'Included', '|x + 2| < −1', 'Excluded')
    expect(graph.get_by_text('∅', exact=True)).to_be_visible()
    button(graph, '|x + 2| ≥ −1').click()
    expect(graph.get_by_text('(−∞, ∞)', exact=True)).to_be_visible()
    check_assessment(page, 26, 18, '{−5, 1}')


def check_assessment(page, library_count, reserved, first_new_answer):
    tabs = page.locator('[aria-label="Topic study stages"]')
    button(tabs, 'Practice').click()
    expect(page.get_by_role('button', name=re.compile(f'Browse {library_count} Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    for _ in range(10):
        choices.first.click()
        button(page, 'Check Answer').click()
        button(page, 'Next Question').click()
    correct = choices.filter(has_text=re.compile(r'^[A-D]\. ' + re.escape(first_new_answer) + '$'))
    correct.click()
    button(page, 'Check Answer').click()
    expect(correct).to_have_class(re.compile('bg-emerald-50'))
    expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()

    check_quizzes(page, reserved)


def check_quizzes(page, reserved):
    tabs = page.locator('[aria-label="Topic study stages"]')
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    button(tabs, 'Quiz').click()
    button(page, 'Start scored practice').click()
    for index in range(10):
        choices.first.click()
        if index < 9:
            button(page, 'Next').click()
    button(page, 'Submit & grade').click()
    expect(page.get_by_role('heading', name=re.compile('Saved study quiz'))).to_be_visible()
    button(page, 'Back to assessment choices').click()
    for remaining in [reserved, reserved - 3]:
        expect(page.get_by_text(re.compile(f'{remaining} unused of {reserved}'))).to_be_visible()
        expect(button(page, 'Start independent check')).to_be_disabled()
        page.get_by_role('checkbox', name=re.compile('I will answer')).check()
        button(page, 'Start independent check').click()
        for index in range(3):
            choices.first.click()
            if index < 2:
                button(page, 'Next').click()
        button(page, 'Submit & grade').click()
        expect(page.get_by_role('heading', name=re.compile('Saved self-attested check'))).to_be_visible()
        button(page, 'Back to assessment choices').click()
    expect(page.get_by_text(re.compile(f'{reserved - 6} unused of {reserved}'))).to_be_visible()
    button(tabs, 'Progress').click()
    expect(page.get_by_text('Question-family coverage and independent evidence')).to_be_visible()
    button(tabs, 'Learn').click()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    lessons(page)
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'inequality lessons, plots, bookmarks, practice, scored quizzes and independent checks', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
