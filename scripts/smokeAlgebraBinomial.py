"""Verify Binomial Theorem lesson controls, practice and quizzes in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Binomial Theorem'
EXPANSIONS = [
    ('Expand a positive integer power', [('9x^{2}', 4), ('24x^{2}', 5), ('40x^{2}', 6)]),
    ('Carry the sign inside the second power', [('-32x', 5), ('-12x^{2}', 4), ('90x^{3}', 6)]),
    ('Find a specified term or coefficient', [('-90x^{2}y^{3}', 6), ('216x^{2}y^{2}', 5), ('8x^{7}', 5)]),
    ('Find a constant term by matching powers', [('15', 7), ('6x^{2}', 5), ('24', 5)]),
]
ANSWERS = ["36","C(6, 1) and C(6, 2)","C(10, 3)","12","80","24x²y²","54","1","Fourth","48","1","27","1 + 4ε","0.9","90","0.01"]


def open_binomial(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(TOPIC)
    button(page, TOPIC).click()


def choose(control, mobile):
    if mobile:
        control.tap()
    else:
        control.press('Enter')
    expect(control).to_have_attribute('aria-pressed', 'true')


def example_for(reader, title):
    expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
    return reader.locator('figure:has(output)')


def checkpoint(page, reader, example, mobile, title):
    output = example.locator('output')
    output.scroll_into_view_if_needed()
    expect(output).to_be_in_viewport(ratio=0.98)
    expect(example.locator('.katex-error')).to_have_count(0)
    assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
    if os.getenv('GRAPH_SCREENSHOTS'):

        example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'binomial-{mobile}-{title[:10]}.png')
    button(reader, 'Show answer').click()
    expect(button(reader, 'Hide answer')).to_be_visible()


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    title = 'Binomial coefficients and Pascal’s triangle'
    example = example_for(reader, title)
    output = example.locator('output')
    expect(output).to_contain_text('C(6, 2) = 15')
    row = example.get_by_role('slider', name='Pascal row')
    row.press('End')
    choose(button(example, 'Index 4, coefficient 70'), mobile)
    expect(output).to_contain_text('35 + 35 = 70')
    row.press('Home')
    expect(output).to_contain_text('C(0, 0) = 1')
    row.press('End')
    choose(button(example, 'Index 4, coefficient 70'), mobile)
    checkpoint(page, reader, example, mobile, title)
    button(reader, 'Mark section read').click()
    button(reader, 'Bookmark').click()

    for title, cases in EXPANSIONS:
        button(reader, 'Next section').click()
        example = example_for(reader, title)
        triggers = example.get_by_role('group', name='Binomial').get_by_role('button')
        for index, (term, count) in enumerate(cases):
            choose(triggers.nth(index), mobile)
            r = example.get_by_role('slider', name='Term number')
            formula = example.locator('output annotation[encoding="application/x-tex"]')
            expect(formula).to_have_text(re.compile('=' + re.escape(term) + '$'))
            expect(r).to_have_attribute('max', str(count))
            r.press('Home')
            expect(example.locator('output')).to_contain_text('Index r = 0')
            r.press('End')
            expect(example.locator('output')).to_contain_text(f'Index r = {count - 1} ·')
            if title.startswith('Find a constant'):
                text = 'No constant term.' if index == 1 else 'Constant term'
                expect(example.get_by_text(text, exact=False)).to_be_visible()
            choose(triggers.nth(index), mobile)
        checkpoint(page, reader, example, mobile, title)

    button(reader, 'Next section').click()
    title = 'Check coefficient sums by substitution'
    example = example_for(reader, title)
    for i, (normal, alternating) in enumerate([(81, 1), (0, -32), (27, 1)]):
        choose(example.get_by_role('group', name='Binomial').get_by_role('button').nth(i), mobile)
        choose(button(example, 'x = 1'), mobile)
        expect(example.locator('output')).to_contain_text(f'Signed coefficient sum = {normal}')
        choose(button(example, 'x = −1'), mobile)
        expect(example.locator('output')).to_contain_text(f'Even-minus-odd sum = {alternating}')
    checkpoint(page, reader, example, mobile, title)

    button(reader, 'Next section').click()
    title = 'ECE small-change approximations'
    example = example_for(reader, title)
    for i, error in enumerate(['0.001208', '0.000299', '0.031']):
        choose(example.get_by_role('button').nth(i), mobile)
        expect(example.locator('output')).to_contain_text(f'Absolute difference = {error}')
    checkpoint(page, reader, example, mobile, title)
    button(reader, 'Back to topic').click()
    button(page, TOPIC).click()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()


def practice(page):
    tabs = page.locator('[aria-label="Topic study stages"]')
    button(tabs, 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 26 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    for index in range(26):
        expect(page.get_by_text(f'Question {index + 1}/26 ', exact=False)).to_be_visible()
        choice = choices.first if index < 10 else choices.filter(
            has_text=re.compile(r'^[A-D]\. ' + re.escape(ANSWERS[index - 10]) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        if index >= 10:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < 25:
            button(page, 'Next Question').click()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_binomial(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 24)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 26 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^26 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Binomial Theorem lessons, interactive examples, practice and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
