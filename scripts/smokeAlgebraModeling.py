"""Check Algebraic Modeling lessons and assessment in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Algebraic Word Problems (Age, Mixture, Work)'
LIBRARY_TOPIC = 'Algebraic Modeling & Word Problems'
SECTIONS = [
    ('Translate words and define the unknown', 'current age in years', [
        ('x + (2x + 4) = 40', 'Leo is 12 years old. Mara is 28', '12 + 28 = 40'),
        ('x + (3x + 2) = 50', 'Leo is 12 years old. Mara is 38', '12 + 38 = 50'),
        ('x + (2x − 5) = 40', 'Leo is 15 years old. Mara is 25', '15 + 25 = 40'),
    ]),
    ('Model distance, travel time, and closing speed', 't be hours elapsed', [
        ('40t + 35t = 150', 'Meeting time = 2 h', '75 × 2 = 150 km'),
        ('65t = 40 + 45t', 'Meeting time = 2 h', '20 × 2 = 40 km'),
        ('55t = 40 + 60t', 'No future meeting', 'gap does not shrink'),
    ]),
    ('Combine work rates and account for drains', 't be the time in hours', [
        ('(1/6 + 1/12)t = 1', 'Fill time = 4 h', 'net amount (1/6 + 1/12)t is one tank'),
        ('(1/6 − 1/12)t = 1', 'Fill time = 12 h', 'net amount (1/6 − 1/12)t is one tank'),
        ('(1/6 − 1/4)t = 1', 'tank cannot fill', 'no positive fill time'),
    ]),
    ('Balance concentration by amount', 'x be liters', [
        ('0.40x + 0.10(20 − x) = 0.25(20)', '10 L of 40% and 10 L of 10%', '25% of 20 L'),
        ('0.40x + 0.10(20 − x) = 0.34(20)', '16 L of 40% and 4 L of 10%', '34% of 20 L'),
        ('0.40x + 0.10(20 − x) = 0.5(20)', 'No mixture with nonnegative volumes', 'negative volume'),
    ]),
    ('Identify the base in percent changes', 'price in pesos', [
        ('y = 800(1 − 0.25)', 'Sale price = ₱600', 'leaves ₱600'),
        ('0.75x = 600', 'Original price = ₱800', '₱800 × 0.75 = ₱600'),
        ('y = 800(1.20)(0.80)', 'Final price = ₱768. Net change = −4%', 'leaving ₱768'),
    ]),
    ('Use the simple-interest model', 'in pesos', [
        ('I = 8,000 × 0.06 × 1.5', 'Interest = ₱720. Total amount = ₱8,720', 'gives ₱720'),
        ('I = 8,000 × 0.06 × 0.75', 'Interest = ₱360. Total amount = ₱8,360', 'gives ₱360'),
        ('450 = P(0.05)(1.5)', 'Principal = ₱6,000', '₱6,000 × 0.05 × 1.5 = ₱450'),
    ]),
    ('Use direct variation in an ECE model', 'new voltage in volts', [
        ('R = 4 / 0.2 = 20 Ω', 'Voltage drop = 3 V', '0.15 A × 20 Ω = 3 V'),
        ('R = 4 / 0.2 = 20 Ω', 'Voltage drop = 7 V', '0.35 A × 20 Ω = 7 V'),
        ('R = 4 / 0.2 = 20 Ω', 'Voltage drop = 1 V', '0.05 A × 20 Ω = 1 V'),
    ]),
    ('Use geometry and reject infeasible roots', 'w be width in meters', [
        ('w(w + 3) = 40', 'Width = 5 m. Length = 8 m', '5 × 8 = 40 m²'),
        ('w(w + 3) = 54', 'Width = 6 m. Length = 9 m', '6 × 9 = 54 m²'),
        ('w(w + 3) = 0', 'No rectangle with two positive sides', 'Both violate the positive-width constraint'),
    ]),
]
ANSWERS = ["49 km","3 h","2.25 h","It never catches the bus","6 h","20/3 h","1/4","4 h","40%","No","₱600","1% decrease","₱360","6%","14","3","15 years","2 years","7 m","4.5 V"]


def open_modeling(page, mobile):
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


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for index, (title, definition, scenarios) in enumerate(SECTIONS):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        example = reader.locator('figure:has(output)')
        triggers = example.get_by_role('group', name='Choose a scenario').get_by_role('button')
        steps = example.get_by_role('group', name='Modeling step')
        output = example.locator('output')
        expect(triggers).to_have_count(len(scenarios))
        for i, (equation, solution, check) in enumerate(scenarios):
            choose(triggers.nth(i), mobile)
            expect(button(steps, 'Define')).to_have_attribute('aria-pressed', 'true')
            expect(output).to_contain_text(definition)
            for stage, expected in zip(['Model', 'Solve', 'Check'], [equation, solution, check]):
                choose(button(steps, stage), mobile)
                expect(output).to_contain_text(expected)
                output.scroll_into_view_if_needed()
                expect(output).to_be_in_viewport(ratio=0.98)
                assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
            if os.getenv('GRAPH_SCREENSHOTS') and i == len(scenarios) - 1:
                example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'modeling-{mobile}-{index}.png')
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
    expect(page.get_by_role('button', name=re.compile('Browse 30 Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    for index in range(30):
        expect(page.get_by_text(f'Question {index + 1}/30 ', exact=False)).to_be_visible()
        choice = choices.first if index < 10 else choices.filter(
            has_text=re.compile(r'^[A-D]\. ' + re.escape(ANSWERS[index - 10]) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        if index >= 10:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < 29:
            button(page, 'Next Question').click()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_modeling(page, mobile)
    lessons(page, mobile)
    practice(page)
    check_quizzes(page, 30)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 30 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=LIBRARY_TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^30 matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile' if mobile else 'desktop', 'Algebraic Modeling lessons, interactive cases, practice and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
