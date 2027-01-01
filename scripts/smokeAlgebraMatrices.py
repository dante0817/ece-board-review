"""Verify the Matrices reader, interactive tables, drills, and quiz modes in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Matrices & Matrix Methods'
LIBRARY_COUNT = 49
# Each case checks the calculated output and the final displayed matrix.
SECTIONS = [
    ('Matrix dimensions and entries', [
        ('a₁₂ = −1', ['2 −1 4', '0 3 5']),
        ('a₂₃ = 5', ['2 −1 4', '0 3 5']),
        ('Aᵀ is 3×2', ['2 0', '−1 3', '4 5']),
    ]),
    ('Entrywise operations and scaling', [
        ('−1 + 4 = 3', ['3 3', '1 5']),
        ('3 − (−2) = 5', ['1 −5', '5 −5']),
        ('−2(−1) = 2', ['−4 2', '−6 0']),
    ]),
    ('Row-by-column multiplication', [
        ('1 × 2 + 2 × 3 = 8', ['8 2', '3 1']),
        ('1 × 0 + 2 × 1 = 2', ['8 2', '3 1']),
        ('0 × 2 + 1 × 3 = 3', ['8 2', '3 1']),
        ('0 × 0 + 1 × 1 = 1', ['8 2', '3 1']),
        ('2 × 1 + 0 × 0 = 2', ['2 4', '3 7']),
    ]),
    ('Augmented matrices and row reduction', [
        ('columns x, y', ['2 1 4', '1 2 5']),
        ('pivot of 1', ['1 2 5', '2 1 4']),
        ('= −6', ['1 2 5', '0 −3 −6']),
        ('y = 2', ['1 2 5', '0 1 2']),
        ('x = 1, y = 2', ['1 0 1', '0 1 2']),
    ]),
    ('Determinants and row operations', [
        ('det = 5.', ['2 1', '1 3']),
        ('det = −5.', ['1 3', '2 1']),
        ('det = 10.', ['4 2', '1 3']),
        ('det = 5.', ['2 1', '5 5']),
        ('det = 0.', ['2 1', '4 2']),
        ('det = 1 × 1 × 4 = 4', ['1 2 0', '0 1 3', '0 0 4']),
    ]),
    ('Inverses, identity, and solving Ax = b', [
        ('det(A) = 1', ['1 −1', '−1 2']),
        ('det(A) = 2', ['1/2 −1/2', '−1/2 3/2']),
        ('identity matrix', ['1 0', '0 1']),
        ('x = [3, 1]ᵀ', ['3', '1']),
        ('inverse does not exist', ['2 1', '4 2']),
    ]),
    ('ECE mesh equations in matrix form', [
        ('I₁ = 2 A, I₂ = 1 A', ['5', '0']),
        ('I₁ = 4 A, I₂ = 2 A', ['10', '0']),
        ('I₁ = 2 A, I₂ = 2 A', ['4', '2']),
    ]),
]
ANSWERS = [
    'Row 2, column 1', 'A 3×1 matrix and a 3×1 matrix', '4', 'AB only', '−7', '3', '−24', '−8', '2', '3/5',
    'A⁻¹', 'B⁻¹A⁻¹', '[0, −2, 4 | 9]', '[0, 9 | −5]', '(−2, 6)', '[[4, −2], [−2, 6]]', '2 V', '[10, 2]ᵀ V',
    '[3, −1]ᵀ', 'X = BA⁻¹', '[[2, −3], [3, 4]]', '(5 − 2t, 1 + 3t, t)', '9', '[[2, 3], [−1, 5]]',
]


def open_matrices(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    button(page, TOPIC).click()


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for index, (title, cases) in enumerate(SECTIONS):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        example = reader.locator('figure:has(output)')
        controls = example.get_by_role('button')
        expect(controls).to_have_count(len(cases))
        for n, (result, rows) in enumerate(cases):
            control = controls.nth(n)
            if mobile:
                control.tap()
            else:
                control.press('Enter')
            expect(control).to_have_attribute('aria-pressed', 'true')
            output = example.locator('output')
            expect(output).to_contain_text(result)
            table = example.get_by_role('table').last
            assert table.locator('tr').evaluate_all(
                'rows => rows.map(row => Array.from(row.cells, cell => cell.innerText).join(" "))') == rows, (title, n)
            output.scroll_into_view_if_needed()
            expect(output).to_be_in_viewport(ratio=0.98)
            assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
            if index == 2:
                expect(example.locator('td[data-highlighted="true"]')).to_have_count(5)
            if os.getenv('GRAPH_SCREENSHOTS') and n == len(cases) - 1:
                example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'matrices-{mobile}-{index}.png')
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
    expect(page.get_by_role('button', name=re.compile(f'Browse {LIBRARY_COUNT} Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    original_count = 15
    total = original_count + len(ANSWERS)
    for index in range(total):
        expect(page.get_by_text(f'Question {index + 1}/{total} ', exact=False)).to_be_visible()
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
    open_matrices(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 36)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile(f'Browse {LIBRARY_COUNT} Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library).to_be_visible()
    expect(library.get_by_role('heading', name='Matrices', exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(fr'^{LIBRARY_COUNT} matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Matrices lessons, interactive examples, bookmarks, drills and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
