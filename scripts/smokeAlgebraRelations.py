"""Verify the Relations & Functions expansion against APP_URL in desktop and mobile Chrome."""
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TABS = '[aria-label="Topic study stages"]'
CATALOG_CARD = 'Relations, Functions & Vertical Line Test'
LESSON = 'Relations and the vertical line test'
LIBRARY_CASES = [
    ('Function definition', 5, 'additional pair keeps', '(1, 4)', 'The new input 1'),
    ('Function arithmetic', 5, 'rule and domain describe the quotient', 'x + 3 for x ≠ 3', 'The original divisor'),
    ('ECE application', 8, 'linear response from 1.2 V', '2.4 V', 'halfway between'),
]


def open_relations(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(CATALOG_CARD)
    card = button(page, CATALOG_CARD)
    if mobile:
        card.tap()
    else:
        card.press('Enter')


def check_lesson_and_practice(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    expect(reader.get_by_role('heading', name=LESSON, exact=True)).to_be_visible()
    case_buttons = reader.get_by_role('group', name='Choose an input').get_by_role('button')
    for index, point in [(1, '(-2, 2)'), (3, '(2, 2)')]:
        case = case_buttons.nth(index)
        if mobile:
            case.tap()
        else:
            case.press('Enter')
        expect(reader.locator('output')).to_have_text(point)
    button(reader, 'Mark section read').click()
    button(reader, 'Bookmark').click()

    button(page.locator(TABS), 'Practice').click()
    check = button(page, 'Check Answer')
    expect(check).to_be_disabled()
    page.get_by_role('button', name=re.compile(r'^[A-D]\. \{\(1,2\),\(1,3\),\(2,4\)\}$')).click()
    check.click()
    expect(page.get_by_role('status').filter(has_text='Explanation:')).to_contain_text('two different outputs')
    expect(button(page, 'Next Question')).to_be_visible()


def check_library(page):
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 68 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name='Relations & Functions', exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^68 matching of '))).to_be_visible()
    search = library.get_by_role('textbox', name='Search practice problems')
    subskill_filter = library.get_by_role('combobox', name='Subskill')
    for attempted, (subskill, count, phrase, answer, explanation) in enumerate(LIBRARY_CASES, start=1):
        search.fill('')
        subskill_filter.select_option(label=subskill)
        expect(library.get_by_text(re.compile(fr'^{count} matching of '))).to_be_visible()
        search.fill(phrase)
        expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
        library.get_by_role('combobox', name='Questions', exact=True).select_option('1')
        button(library, 'Start Solving').click()
        submit = button(library, 'Submit Answer')
        expect(submit).to_be_disabled()
        library.get_by_role('radio', name=answer, exact=True).check()
        submit.click()
        expect(library.get_by_role('heading', name=re.compile(r'Practice set complete.*1 of 1 correct'))).to_be_visible()
        expect(library.get_by_role('status').filter(has_text='Explanation:')).to_contain_text(explanation)
        button(library, 'Back to library').click()
        expect(library.get_by_text(re.compile(fr'\b{attempted} attempted$'))).to_be_visible()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    tabs = page.locator(TABS)
    open_relations(page, mobile)
    check_lesson_and_practice(page, mobile)
    check_quizzes(page, 48)
    button(tabs, 'Progress').click()
    coverage = page.get_by_role('heading', name='Question-family coverage and independent evidence').locator('..')
    for skill in ['Function fundamentals', 'Function operations', 'Applied functions']:
        row = coverage.get_by_text(skill, exact=True).locator('..')
        expect(row.get_by_text(re.compile(r'3/3 original assessment families available'))).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    check_library(page)

    open_relations(page, mobile)
    reader = page.locator('.mobile-reader-frame')
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()
    button(tabs, 'Quiz').click()
    expect(page.get_by_text(re.compile(r'42 unused of 48'))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'Relations & Functions drills, independent quiz coverage and saved progress', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
