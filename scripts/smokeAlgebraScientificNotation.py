"""Verify the notation lessons, converter, and assessment flow against APP_URL in Chrome."""
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPIC = 'Scientific & Engineering Notation'
TABS = '[aria-label="Topic study stages"]'
LESSONS = [
    ('Read positive, zero, and negative powers of ten', ['Decimal value = 0.00025', 'Decimal value = 2.5', 'Decimal value = 2500']),
    ('Normalize a number in scientific notation', ['Scientific form = −7.31 × 10⁻⁴', 'Scientific form = 6.04 × 10⁵', 'Scientific form = 0 × 10⁰']),
    ('Choose an engineering exponent that is a multiple of three', ['Engineering form = 480 × 10⁻⁶', 'Engineering form = 48.5 × 10⁶', 'Engineering form = −62 × 10⁻³']),
    ('Renormalize after rounding across a power of ten', ['Scientific ≈ 9.9999 × 10⁰', 'Scientific ≈ 1 × 10¹', 'Scientific ≈ 1 × 10³', 'Scientific ≈ −1 × 10⁻³']),
    ('Convert quantities between SI prefixes', ['3.6 kΩ = 3600 Ω', '560 nF = 0.56 μF', '2.4 GHz = 2400 MHz']),
    ('Align exponents before adding or subtracting', ['Result = 4.02 × 10⁻³', 'Result = −2.38 × 10⁻⁵', 'Result = 0']),
    ('Multiply and divide coefficients and powers', ['Result = −1.5 × 10⁵', 'Result = 4 × 10⁻⁷', 'Result = 2.25 × 10⁻⁴']),
    ('Read capacitor codes and use engineering units in circuits', ['Capacitance = 150 pF = 0.15 nF', 'Capacitance = 3300 pF = 3.3 nF', 'Capacitance = 47000 pF = 47 nF']),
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
            case = cases.nth(choice)
            case.tap() if mobile else case.press('Enter')
            expect(case).to_have_attribute('aria-pressed', 'true')
            expect(output).to_contain_text(result)
            if index == 3:
                expect(output).to_contain_text([
                    'Engineering ≈ 9.9999 × 10⁰', 'Engineering ≈ 10 × 10⁰',
                    'Engineering ≈ 1 × 10³', 'Engineering ≈ −1 × 10⁻³',
                ][choice])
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


def check_converter(page):
    button(page, 'Study tools').click()
    converter = page.get_by_role('textbox', name='Number to convert')
    scientific = page.get_by_role('region', name='Scientific notation result')
    engineering = page.get_by_role('region', name='Engineering notation result')
    sci_mantissa = scientific.get_by_text('Significand / Mantissa:', exact=True).locator('..')
    sci_exponent = scientific.get_by_text('Exponent of Ten:', exact=True).locator('..')
    eng_mantissa = engineering.get_by_text('Engineering Mantissa:', exact=True).locator('..')
    eng_exponent = engineering.get_by_text('Multiple-of-3 Exponent:', exact=True).locator('..')
    for raw, sci_coefficient, sci_power, eng_coefficient, eng_power in [
        ('9.99994', '9.9999', 0, '9.9999', 0),
        ('9.99999', '1', 1, '10', 0),
        ('999.99994', '1', 3, '999.9999', 0),
        ('999.99996', '1', 3, '1', 3),
        ('−0.00099999996', '-1', -3, '-1', -3),
        ('0', '0', 0, '0', 0),
        ('5e-324', '5', -324, '5', -324),
    ]:
        converter.fill(raw)
        expect(sci_mantissa).to_have_text(f'Significand / Mantissa:{sci_coefficient}')
        expect(sci_exponent).to_have_text(f'Exponent of Ten:{sci_power}')
        expect(eng_mantissa).to_have_text(f'Engineering Mantissa:{eng_coefficient}')
        expect(eng_exponent).to_have_text(f'Multiple-of-3 Exponent:{eng_power}')
    for raw in ['1e', '3.4 mA', '1e309', '1e-400']:
        converter.fill(raw)
        expect(converter).to_have_attribute('aria-invalid', 'true')
        expect(scientific).to_have_count(0)
        expect(engineering).to_have_count(0)
    converter.fill('999.99996')
    expect(engineering.get_by_text('kilo (k)', exact=True)).to_be_visible()
    lcd = page.get_by_role('status', name='ENG key result')
    expect(lcd).to_have_text('999.99996 × 10^0')
    page.get_by_role('button', name=re.compile(r'^\[ENG\]')).click()
    expect(lcd).to_have_text('999999.96 × 10^-3')
    page.get_by_role('button', name=re.compile(r'^\[SHIFT\] \+ \[ENG\]')).click()
    expect(lcd).to_have_text('999.99996 × 10^0')
    button(page, '2.5 mA (0.0025)').click()
    expect(converter).to_have_value('0.0025')
    expect(engineering.get_by_text('milli (m)', exact=True)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    button(page, 'Return to lessons').click()
    expect(page.locator('.mobile-reader-frame').get_by_role('heading', name=LESSONS[-1][0], exact=True)).to_be_visible()


def check_practice(page):
    button(page.locator(TABS), 'Practice').click()
    expect(page.get_by_role('button', name=re.compile('Browse 24 Questions'))).to_be_visible()
    button(page, 'Target Weakest Skill').click()
    expect(page.get_by_role('heading', name='What is the decimal value of 10⁻⁵?')).to_be_focused()
    check = button(page, 'Check Answer')
    expect(check).to_be_disabled()
    page.get_by_role('button', name=re.compile(r'^[A-D]\. 0\.00001$')).click()
    check.click()
    expect(page.get_by_role('status').filter(has_text='Explanation:')).to_contain_text('reciprocal')


def check_library(page):
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 24 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=TOPIC, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^24 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='ECE notation applications')
    expect(library.get_by_text(re.compile(r'^4 matching of '))).to_be_visible()
    library.get_by_role('textbox', name='Search practice problems').fill('80 MHz signal')
    expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Questions', exact=True).select_option('1')
    button(library, 'Start Solving').click()
    submit = button(library, 'Submit Answer')
    expect(submit).to_be_disabled()
    library.get_by_role('radio', name='12.5 ns', exact=True).check()
    submit.click()
    expect(library.get_by_role('heading', name=re.compile(r'Practice set complete.*1 of 1 correct'))).to_be_visible()
    expect(library.get_by_role('status').filter(has_text='Explanation:')).to_contain_text('nanoseconds')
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
    check_converter(page)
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
          'scientific notation lessons, converter rounding, practice, library, quizzes, and saved progress', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
