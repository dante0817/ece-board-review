"""Verify the Ratios, Proportions & Percent study flow against APP_URL in Chrome."""
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Ratios, Proportions & Percent'
TABS = '[aria-label="Topic study stages"]'
LESSONS = [
    ('Compare quantities in common units', ['Reduced ratio = 2 : 5', 'Reduced ratio = 1 : 4', 'Reduced ratio = 2 : 1']),
    ('Separate part-to-part ratios from shares of a whole', ['Part A = 12, part B = 48', 'Part A = 24, part B = 40', 'Part A = 36, part B = 9']),
    ('Solve and check a proportion', ['x = 10', 'x = 15', 'x = 25']),
    ('Distinguish direct and inverse variation', ['Direct y = 3, inverse y = 12', 'Direct y = 6, inverse y = 6', 'Direct y = 12, inverse y = 3']),
    ('Find a part, a percent, or its base', ['Part = 45', 'Percent = 18%', 'Base = 250']),
    ('Use the original base and multiply successive changes', ['Final amount = 192, net change = −4%', 'Final amount = 192, net change = −4%', 'Final amount = 270, net change = 35%']),
    ('Find the percent needed to recover a loss', ['Required increase = 20/80 = 25%', 'Required increase = 50/50 = 100%', 'Required increase = 75/25 = 300%', 'A percentage increase from zero cannot restore the original amount.']),
    ('Apply ratios to voltage and current dividers', ['Voltage across 2 kΩ = 6 V', 'Current through 2 kΩ = 12 mA', 'Loaded output voltage = 3.6 V']),
]


def open_topic(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    if mobile:
        button(page, TOPIC).tap()
    else:
        button(page, TOPIC).press('Enter')


def check_lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for index, (title, results) in enumerate(LESSONS):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        cases = reader.get_by_role('group', name='Choose a case').get_by_role('button')
        expect(cases).to_have_count(len(results))
        output = reader.locator('output')
        for choice, result in enumerate(results):
            if mobile:
                cases.nth(choice).tap()
            else:
                cases.nth(choice).press('Enter')
            expect(cases.nth(choice)).to_have_attribute('aria-pressed', 'true')
            expect(output).to_contain_text(result)
        output.scroll_into_view_if_needed()
        expect(output).to_be_in_viewport(ratio=0.98)
        assert output.evaluate('el => el.scrollWidth <= el.clientWidth'), title
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), title
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        if index == 0:
            button(reader, 'Guided steps').click()
            button(reader, 'Show next step').click()
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()


def check_practice(page):
    button(page.locator(TABS), 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 24 Questions'))).to_be_visible()
    button(page, 'Target Weakest Skill').click()
    expect(page.get_by_role('heading', name='Reduce the ordered ratio 360 mA to 0.84 A.')).to_be_focused()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    check = button(page, 'Check Answer')
    expect(check).to_be_disabled()
    choices.filter(has_text=re.compile(r'^[A-D]\. 3 : 7$')).click()
    check.click()
    expect(page.get_by_role('status').filter(has_text='Explanation:')).to_contain_text('840 mA')


def check_library(page):
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 24 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^24 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='ECE ratio applications')
    expect(library.get_by_text(re.compile(r'^4 matching of '))).to_be_visible()
    library.get_by_role('textbox', name='Search practice problems').fill('loaded output voltage')
    expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Questions', exact=True).select_option('1')
    button(library, 'Start Solving').click()
    submit = button(library, 'Submit Answer')
    expect(submit).to_be_disabled()
    library.get_by_role('radio', name='6 V', exact=True).check()
    submit.click()
    expect(library.get_by_role('heading', name=re.compile(r'Practice set complete.*1 of 1 correct'))).to_be_visible()
    expect(library.get_by_role('status').filter(has_text='Explanation:')).to_contain_text('in parallel')
    button(library, 'Back to library').click()
    expect(library.get_by_text(re.compile(r'1 attempted$'))).to_be_visible()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_topic(page, mobile)
    check_lessons(page, mobile)
    button(page, 'Study tools').click()
    expect(page.locator('[aria-label="Learn sections"]')).to_be_visible()
    button(page, 'Return to lessons').click()
    expect(page.locator('.mobile-reader-frame').get_by_role('heading', name=LESSONS[-1][0], exact=True)).to_be_visible()
    check_practice(page)
    check_quizzes(page, 36)
    check_library(page)
    open_topic(page, mobile)
    reader = page.locator('.mobile-reader-frame')
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()
    button(page.locator(TABS), 'Quiz').click()
    expect(page.get_by_text(re.compile('30 unused of 36'))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'ratio lessons, legacy tools, practice, library, scored and independent quizzes, and saved progress', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
