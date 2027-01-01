"""Exercise every Systems graph, practice additions and quiz modes in Chrome."""
import os
from pathlib import Path
import re
from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Systems of Linear & Nonlinear Equations'
# Each case checks both the text alternative and the plotted marker coordinates.
SECTIONS = [
    ('Classify two lines', [('One solution', [(1, 2)]), ('No solution', []), ('Infinitely many', [])]),
    ('Substitution and ordered pairs', [('(2, 3)', [(2, 3)]), ('(1, 1)', [(1, 1)]), ('(0, −1)', [(0, -1)])]),
    ('Elimination with equivalent equations', [('(3, 2)', [(3, 2)])] * 3),
    ('Reduce a three-variable system', [('(2, 3)', [(2, 3)]), ('(3, 0)', [(3, 0)])]),
    ('Determinants and Cramer’s rule', [('Dᵧ = −14', [(1, 2)]), ('Dᵧ = −7', [(3, 1)]), ('Dᵧ = −21', [(-1, 3)])]),
    ('Nonlinear intersections', [('Two intersections', [(-2, 2), (2, 2)]), ('One intersection', [(0, -2)]), ('No real', [])]),
    ('Model two mesh currents', [('(2, 1)', [(2, 1)]), ('(4, 2)', [(4, 2)]), ('(0, 0)', [(0, 0)])]),
]
ANSWERS = [
    '(2, 8)', '19x = 38', '(3, 1, 3)', 'One', '14', '3', '−7', '18',
    '(−3/2, 2)', '(−1, 1) and (2, 4)', 'One', '(2, 2)', '6 V', '6 mA', '1 V',
    '(−2, 3) and (2, 3)', 'k < −3', '(4, −7) and (4, 7)', '(−1, 1) only', '(−3, 3) and (3, 3)', 'Four',
]


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    button(page, TOPIC).click()
    for index, (title, cases) in enumerate(SECTIONS):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        graph = reader.locator('figure:has(output)')
        controls = graph.get_by_role('button')
        expect(controls).to_have_count(len(cases))
        for n, (summary, points) in enumerate(cases):
            control = controls.nth(n)
            if mobile:
                control.tap()
            else:
                control.click()
            expect(control).to_have_attribute('aria-pressed', 'true')
            expect(graph.locator('output')).to_contain_text(summary)
            markers = graph.locator('circle').evaluate_all(
                'nodes => nodes.map(c => [(c.cx.baseVal.value - 180)/30, (170 - c.cy.baseVal.value)/30])')
            assert markers == [list(pair) for pair in points], (title, markers)
            assert graph.evaluate('el => el.scrollWidth <= el.clientWidth'), title
            if os.getenv('GRAPH_SCREENSHOTS') and n == 0:
                graph.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'system-{mobile}-{index}.png')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if index == 0:
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()
    button(reader, 'Back to topic').click()
    button(page, TOPIC).click()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()


def practice(page):
    tabs = page.locator('[aria-label="Topic study stages"]')
    button(tabs, 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 45 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    original_count = 15
    total = original_count + len(ANSWERS)
    for index in range(total):
        expect(page.get_by_text(re.compile(f'Question {index + 1}/{total} '))).to_be_visible()
        choice = choices.first
        if index >= original_count:
            answer = ANSWERS[index - original_count]
            choice = choices.filter(has_text=re.compile(r'^[A-D]\. ' + re.escape(answer) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        if index >= original_count:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < total - 1:
            button(page, 'Next Question').click()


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
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 30)
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Systems lessons, graphs, bookmarks, practice and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
