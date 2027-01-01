"""Check Sequences & Series study flows in desktop and mobile Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TOPICS = {
    'ap': ('Arithmetic Progressions & Series Sums', 34, 24, [
        ('Arithmetic patterns and nth terms', ['Term 4 = 13', 'Term 4 = −2', 'Term 4 = 4']),
        ('Arithmetic means and equal gaps', ['difference 4', 'difference −4', 'difference 6']),
        ('Finite arithmetic sums', ['4 terms = 34', '4 terms = 4', '4 terms = 16']),
        ('Model equal changes in measurements', ['Stage 3 · 6.5 V', 'Stage 3 · 0.5 V', 'Stage 3 · 2 V']),
    ]),
    'gp': ('Geometric Progressions & Infinite Convergent Sums', 36, 30, [
        ('Geometric patterns and nth terms', ['Term 4 = −24', 'Term 4 = 24', 'Term 4 = 0.375']),
        ('Geometric means and equal ratios', ['ratio 3', 'ratio ≈0.333333', 'ratio ≈1.666667']),
        ('Finite geometric sums', ['4 terms = 45', '4 terms = 12', '4 terms = 0']),
        ('Infinite sums and the convergence boundary', [
            '3.75 · Converges to 4', '11.25 · Converges to 12', '0 · Diverges: partial sums alternate',
            '24 · Diverges: partial sums grow', '90 · Diverges: terms grow',
        ]),
        ('Model growth and attenuation', ['Stage 3 · 2 V', 'Stage 3 · 128 V', 'Stage 3 · 16 V']),
    ]),
    'hp': ('Harmonic Progressions & Means', 22, 18, [
        ('Harmonic sequences and reciprocals', ['Term 4 = 1/11', 'Term 4 = 1/5', 'Term 4 = −1']),
        ('Compare arithmetic, geometric, and harmonic means', ['H < G < A', 'A = G = H', 'H < G < A']),
        ('Average rates over equal distances', ['8 m/s · Harmonic mean', '9 m/s · Arithmetic mean']),
    ]),
}
ANSWERS = {
    'ap': ['−4', '8', '12 and 17', '28', '39', '6', '8 mA', '10 mV', '252 samples', '1.2 V',
           '1.10 V, 1.40 V, 1.70 V', '8 batches', 'Stage 8', '280 cycles'],
    'gp': ['−1/5', '54', '36', '6 and 12', '−21', '55', '6', 'Alternate between 7 and 0', '0.75 V', '3',
           '4/15', '400 Hz, 800 Hz, 1,600 Hz', '1.2', '0.6 V', '1.5', 'The geometric mean is 20 and the arithmetic mean is 29.'],
    'hp': ['1/19', 'Fourth', '12', '√60', '7.5 m/s', '16/3 items/s', '15 MB/s', '240/11 MB/s',
           '16 MB/s', '7.2 Ω', '18 MB/s', '62.5 Hz'],
}


def open_sequences(page, mobile, key):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    name = TOPICS[key][0]
    page.get_by_role('textbox', name='Search Algebra topics').fill(name)
    button(page, name).click()


def lessons(page, mobile, key):
    reader = page.locator('.mobile-reader-frame')
    name, _, _, sections = TOPICS[key]
    for index, (title, scenarios) in enumerate(sections):
        if index:
            button(reader, 'Next section').click()
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        example = reader.locator('figure:has(output)')
        controls = example.get_by_role('button')
        expect(controls).to_have_count(len(scenarios))
        output = example.locator('output')
        for n, result in enumerate(scenarios):
            control = controls.nth(n)
            if mobile:
                control.tap()
            else:
                control.press('Enter')
            expect(control).to_have_attribute('aria-pressed', 'true')
            expect(output).to_contain_text(result)
            output.scroll_into_view_if_needed()
            expect(output).to_be_in_viewport(ratio=0.98)
            assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
            assert example.get_by_role('table').evaluate('t => t.tBodies[0].clientWidth >= t.clientWidth - 1'), title
            if os.getenv('GRAPH_SCREENSHOTS') and n == len(scenarios) - 1:
                example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'sequences-{key}-{mobile}-{index}.png')
        slider = example.get_by_role('slider')
        if slider.count():
            slider.press('End')
            expect(example.locator('tbody tr')).to_have_count(8)
            slider.press('Home')
            expect(example.locator('tbody tr')).to_have_count(1)
            if key == 'hp' and index == 0:
                slider.press('ArrowRight')
                slider.press('ArrowRight')
                expect(output).to_contain_text('Term 3 = Undefined')
            if key == 'gp' and index == 3:
                button(example, 'r = −1').click()
                expect(output).to_contain_text('Partial sum = 6')
                slider.press('ArrowRight')
                expect(output).to_contain_text('Partial sum = 0')
        button(reader, 'Show answer').click()
        expect(button(reader, 'Hide answer')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
        if index == 0:
            button(reader, 'Mark section read').click()
            button(reader, 'Bookmark').click()
    button(reader, 'Back to topic').click()
    button(page, name).click()
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()


def practice(page, key):
    tabs = page.locator('[aria-label="Topic study stages"]')
    button(tabs, 'Practice').click()
    library_count = TOPICS[key][1]
    expect(page.get_by_role('button', name=re.compile(f'Browse {library_count} Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    total = 10 + len(ANSWERS[key])
    for index in range(total):
        expect(page.get_by_text(f'Question {index + 1}/{total} ', exact=False)).to_be_visible()
        choice = choices.first
        if index >= 10:
            choice = choices.filter(has_text=re.compile(r'^[A-D]\. ' + re.escape(ANSWERS[key][index - 10]) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        if index >= 10:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < total - 1:
            button(page, 'Next Question').click()


def run(browser, mobile):
    for key in TOPICS:
        page = browser.new_page(
            viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
            is_mobile=mobile, has_touch=mobile,
        )
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        open_sequences(page, mobile, key)
        lessons(page, mobile, key)
        practice(page, key)
        check_quizzes(page, TOPICS[key][2])
        assert not errors, errors
        page.close()
        print('PASS', 'mobile' if mobile else 'desktop', key, 'lessons, controls, bookmarks, drills and quizzes', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
