"""Check the exponential and logarithmic catalog paths in Chrome."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


CARDS = [
    ('Exponential Functions, Growth & Decay', ['Exponential graphs and multipliers', 'Half-life, doubling time, and continuous models']),
    ('Logarithmic Definitions & Change of Base', ['Logarithms as inverse functions', 'Common logs, natural logs, and change of base']),
    ('Laws of Logarithms & Expansions', ['Product, quotient, and power laws', 'Preserve the domain when rewriting logs']),
    ('Solving Exponential & Logarithmic Equations', ['Solve exponential equations', 'Solve logarithmic equations and reject candidates']),
    ('Applied Logarithms', ['Applied Logarithms']),
]
ANSWERS = [
    '7', '0.85', '12 g', '4⁻² = 1/16', 'ln(11)/ln(5)', '−2', '4 log_b(M)', 'log₂(x²/5)',
    'log₃(18) + 2 log₃(|x|)', 'x = 2', 'x = ln(12)/ln(7)', 'None', 'x < 3', 'x = 62',
    'x = 8 only', '−20 dB', '1000', '4 s', '800(1.12)ᵗ', '20% decrease', '54 units',
    '5 ln(4) min', 'Day 4', '4 min',
]
LIBRARY_COUNT = 49
INDEPENDENT_COUNT = 40


def catalog(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)


def open_card(page, key, mobile=False):
    title = CARDS[key][0]
    page.get_by_role('textbox', name='Search Algebra topics').fill(title)
    control = button(page, title)
    control.tap() if mobile else control.press('Enter')


def choose(control, mobile):
    if mobile:
        control.tap()
    else:
        control.press('Enter')
    expect(control).to_have_attribute('aria-pressed', 'true')


def cases(example, group, expected, mobile):
    controls = example.get_by_role('group', name=group).get_by_role('button')
    expect(controls).to_have_count(len(expected))
    for index, value in enumerate(expected):
        choose(controls.nth(index), mobile)
        expect(example.locator('output')).to_contain_text(value)


def graph_point(example, count):
    expect(example.get_by_role('img')).to_be_visible()
    expect(example.locator('circle')).to_have_count(count)


def check_example(example, index, mobile):
    output = example.locator('output')
    if index == 0:
        cases(example, 'Exponential model', ['Output = 4', 'Output = 0.25', 'Output = 6.25'], mobile)
        example.get_by_role('slider').press('Home')
        expect(output).to_contain_text('Output = 4')
        graph_point(example, 1)
    elif index == 1:
        cases(example, 'Exponential model', ['Amount = 2 units', 'Amount = 5.657 units', 'Amount = 22.627 units'], mobile)
        example.get_by_role('slider').press('End')
        expect(output).to_contain_text('Amount = 32 units')
        graph_point(example, 1)
    elif index == 2:
        cases(example, 'Logarithm base', ['of 4 = 2', 'of 9 = 2', 'of 0.25 = 2'], mobile)
        example.get_by_role('slider').press('Home')
        expect(output).to_contain_text('0.5^(−2) = 4')
        graph_point(example, 2)
    elif index == 3:
        cases(example, 'Example', ['2.807', '= 2', '−10 dB', '30 dB'], mobile)
    elif index == 4:
        cases(example, 'Example', ['3 + 2 = 5', '3 − 2 = 1', '2 × 3 = 6', '3.585'], mobile)
    elif index == 5:
        for name, valid in [('Combine a sum', 'Original: 1.585 · Single log: 1.585'), ('Move a multiplier', 'Original: 4 · Single log: 4')]:
            choose(button(example, name), mobile)
            choose(button(example, 'x = −2'), mobile)
            expect(output).to_contain_text('Original: undefined · Single log:')
            expect(output).not_to_contain_text('Single log: undefined')
            choose(button(example, 'x = 4'), mobile)
            expect(output).to_have_text(valid)
    elif index == 6:
        cases(example, 'Exponential equation', ['x = 4', 'x ≈ 2.096', 'x ≈ 0.549'], mobile)
        graph_point(example, 1)
    elif index == 7:
        controls = example.get_by_role('group', name='Product after exponentiating').get_by_role('button')
        for case_index, (wrong, right) in enumerate([('−1', '5'), ('−3', '3'), ('−2', '4')]):
            choose(controls.nth(case_index), mobile)
            choose(button(example, 'x = ' + wrong), mobile)
            expect(output).to_contain_text('Rejected: x = ' + wrong)
            graph_point(example, 0)
            choose(button(example, 'x = ' + right), mobile)
            expect(output).to_contain_text('Accepted: x = ' + right + ' gives 3')
            graph_point(example, 1)
    else:
        first = example.get_by_role('group', name='Stage 1 ratio')
        second = example.get_by_role('group', name='Stage 2 ratio')
        expect(output).to_contain_text('Overall power ratio 2 × 1 = 2 · Net gain +3.01 dB')
        choose(button(second, '×0.5'), mobile)
        expect(output).to_contain_text('Overall power ratio 2 × 0.5 = 1 · Net gain 0.00 dB')
        choose(button(second, '×2'), mobile)
        expect(output).to_contain_text('Overall power ratio 2 × 2 = 4 · Net gain +6.02 dB')
        choose(button(example, 'Voltage ratio'), mobile)
        expect(example.get_by_text(re.compile('Across equal resistances'))).to_be_visible()
        expect(output).to_have_text('Overall voltage ratio 4 · Overall power ratio 4 × 4 = 16 · Net gain +12.04 dB')
        choose(button(first, '×0.5'), mobile)
        expect(output).to_have_text('Overall voltage ratio 1 · Overall power ratio 0.25 × 4 = 1 · Net gain 0.00 dB')
        choose(button(second, '×1'), mobile)
        expect(output).to_contain_text('Overall power ratio 0.25 × 1 = 0.25 · Net gain −6.02 dB')
    output.scroll_into_view_if_needed()
    expect(output).to_be_in_viewport(ratio=0.98)


def lessons(page, mobile):
    reader = page.locator('.mobile-reader-frame')
    for card, (name, titles) in enumerate(CARDS):
        open_card(page, card, mobile)
        for lesson, title in enumerate(titles):
            if lesson:
                button(reader, 'Next section').click()
            expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
            example = reader.locator('figure:has(output)')
            check_example(example, card * 2 + lesson, mobile)
            if (card, lesson) == (0, 1):
                expect(reader.get_by_text('Model periodic compounding', exact=False)).to_be_visible()
            if (card, lesson) == (3, 0):
                expect(reader.get_by_text('Substitute for a repeated exponential', exact=False)).to_be_visible()
            assert example.evaluate('el => el.scrollWidth <= el.clientWidth'), title
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), title
            if os.getenv('GRAPH_SCREENSHOTS'):
                example.screenshot(path=Path(os.environ['GRAPH_SCREENSHOTS']) / f'exp-log-{mobile}-{card}-{lesson}.png')
            button(reader, 'Show answer').click()
            expect(button(reader, 'Hide answer')).to_be_visible()
            if lesson == 0:
                button(reader, 'Mark section read').click()
                button(reader, 'Bookmark').click()
        button(reader, 'Back to topic').click()
        button(page, name).click()
        expect(reader.get_by_role('heading', name=titles[0], exact=True)).to_be_visible()
        expect(button(reader, 'Marked read')).to_be_visible()
        expect(button(reader, 'Remove bookmark')).to_be_visible()
        tabs = page.locator('[aria-label="Topic study stages"]')
        button(tabs, 'Quiz').click()
        expect(page.get_by_text(f'{INDEPENDENT_COUNT} unused of {INDEPENDENT_COUNT}', exact=False)).to_be_visible()
        button(tabs, 'Learn').click()
        button(reader, 'Back to topic').click()


def practice(page):
    tabs = page.locator('[aria-label="Topic study stages"]')
    button(tabs, 'Practice').click()
    expect(page.get_by_role('button', name=re.compile(f'Browse {LIBRARY_COUNT} Questions'))).to_be_visible()
    choices = page.get_by_role('button', name=re.compile(r'^[A-D]\. '))
    original_count = 15
    total = original_count + len(ANSWERS)
    for index in range(total):
        expect(page.get_by_text(f'Question {index + 1}/{total} ', exact=False)).to_be_visible()
        choice = choices.first if index < original_count else choices.filter(
            has_text=re.compile(r'^[A-D]\. ' + re.escape(ANSWERS[index - original_count]) + '$'))
        choice.click()
        button(page, 'Check Answer').click()
        if index >= original_count:
            expect(choice).to_have_class(re.compile('bg-emerald-50'))
            expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        if index < total - 1:
            button(page, 'Next Question').click()


def applied_quiz(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def activate(control):
        control.tap() if mobile else control.press('Enter')

    catalog(page, mobile)
    open_card(page, len(CARDS) - 1, mobile)
    activate(button(page.locator('[aria-label="Topic study stages"]'), 'Quiz'))
    for remaining, cascade_offset, variants in [
        (INDEPENDENT_COUNT, 3, [('an interface raises RMS voltage', '12.04 dB'), ('A filter loses 3 dB', '−6 dB')]),
        (INDEPENDENT_COUNT - 3, 2, [('An attenuator reduces RMS voltage', '−20 dB'), ('A preamplifier adds 12 dB', '7 dB')]),
    ]:
        expect(page.get_by_text(f'{remaining} unused of {INDEPENDENT_COUNT}', exact=False)).to_be_visible()
        start = button(page, 'Start independent check')
        expect(start).to_be_disabled()
        attestation = page.get_by_role('checkbox', name=re.compile('I will answer'))
        attestation.tap() if mobile else attestation.check()
        # Move one variant of each new family to the front of the reserved shuffle.
        # The app still shuffles the displayed answers, then grades through its normal controls.
        page.evaluate("""([count, offset]) => {
          const random = Math.random;
          let draws = 0;
          Math.random = () => {
            const pick = draws++ - (count - 1);
            if (pick === count - 1) Math.random = random;
            if (pick >= count - 1) return random();
            if (pick === 0) return 0;
            if (count - 1 - pick === count - offset) return 1.5 / (count - pick);
            return 0.999999;
          };
        }""", [remaining, cascade_offset])
        activate(start)
        for phrase, answer in variants:
            expect(page.get_by_text(phrase, exact=False)).to_be_visible()
            activate(page.get_by_role('button', name=re.compile(r'^[A-D]\. ' + re.escape(answer) + '$')))
            activate(button(page, 'Next'))
        activate(button(page, 'Submit & grade'))
        expect(page.get_by_role('heading', name='Saved self-attested check: 2/3')).to_be_visible()
        for _, answer in variants:
            expect(page.get_by_text('Correct · Correct answer: ' + answer, exact=True)).to_be_visible()
        activate(button(page, 'Back to assessment choices'))
    catalog(page, mobile)
    open_card(page, len(CARDS) - 1, mobile)
    activate(button(page.locator('[aria-label="Topic study stages"]'), 'Quiz'))
    expect(page.get_by_text(f'{INDEPENDENT_COUNT - 6} unused of {INDEPENDENT_COUNT}', exact=False)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    page.close()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    catalog(page, mobile)
    lessons(page, mobile)
    open_card(page, 3, mobile)
    practice(page)
    check_quizzes(page, INDEPENDENT_COUNT)
    button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
    page.get_by_role('button', name=re.compile(f'Browse {LIBRARY_COUNT} Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name='Exponential & Logarithmic Functions', exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(fr'^{LIBRARY_COUNT} matching of '))).to_be_visible()
    assert not errors, errors
    page.close()
    applied_quiz(browser, mobile)
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'five exponential/logarithmic cards, the decibel example, and all four new independent quiz variants', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
