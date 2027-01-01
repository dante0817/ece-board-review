"""Exercise the shared composition example from both Algebra cards in Chrome."""
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, open_algebra
from smokeAlgebraInequalities import button


SECTION = 'Composition and input order'
TOPICS = [
    ('Relations, Functions & Vertical Line Test', 'Relations and the vertical line test'),
    ('Composite & Inverse Functions', 'Inverse graphs and restricted domains'),
]
CASES = [
    ('−1', 'g(−1) = −5', 'Undefined at the outer function f', 'f(−1) has a negative radicand', 'Undefined at the inner function f'),
    ('0', 'g(0) = −4', 'Undefined at the outer function f', 'f(0) = 0', 'g(0) = −4'),
    ('1', 'g(1) = −3', 'Undefined at the outer function f', 'f(1) = 1', 'g(1) = −3'),
    ('4', 'g(4) = 0', 'f(0) = 0', 'f(4) = 2', 'g(2) = −2'),
    ('8', 'g(8) = 4', 'f(4) = 2', 'f(8) = √8', 'g(√8) = √8 − 4'),
    ('9', 'g(9) = 5', 'f(5) = √5', 'f(9) = 3', 'g(3) = −1'),
]


def activate(control, mobile):
    if mobile:
        control.tap()
    else:
        control.press('Enter')


def check_example(reader, mobile):
    example = reader.get_by_role('figure', name='Compare composition orders')
    expect(example).to_be_visible()
    first = example.get_by_role('region', name='f(g(x))', exact=True)
    reverse = example.get_by_role('region', name='g(f(x))', exact=True)
    expect(first.get_by_text('Domain [4, ∞)', exact=True)).to_be_visible()
    expect(reverse.get_by_text('Domain [0, ∞)', exact=True)).to_be_visible()
    expect(first.get_by_text('Apply g, then f', exact=True)).to_be_visible()
    expect(reverse.get_by_text('Apply f, then g', exact=True)).to_be_visible()
    first_result = first.get_by_role('status')
    reverse_result = reverse.get_by_role('status')
    inputs = example.get_by_role('group', name='Choose a shared input')
    expect(button(inputs, '1')).to_have_attribute('aria-pressed', 'true')
    for value, inner_f, outer_f, inner_g, outer_g in CASES:
        choose = button(inputs, value)
        activate(choose, mobile)
        expect(choose).to_have_attribute('aria-pressed', 'true')
        expect(inputs.get_by_role('button', pressed=True)).to_have_count(1)
        expect(first_result).to_contain_text(inner_f)
        expect(first_result).to_contain_text(outer_f)
        expect(reverse_result).to_contain_text(inner_g)
        expect(reverse_result).to_contain_text(outer_g)

    first_box = first.bounding_box()
    reverse_box = reverse.bounding_box()
    if mobile:
        assert reverse_box['y'] >= first_box['y'] + first_box['height']
    else:
        assert reverse_box['x'] >= first_box['x'] + first_box['width']
    for result in (first_result, reverse_result):
        result.scroll_into_view_if_needed()
        expect(result).to_be_in_viewport(ratio=0.95)
    assert example.evaluate('el => el.scrollWidth <= el.clientWidth')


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
    search = page.get_by_role('textbox', name='Search Algebra topics')
    for card_title, starting_section in TOPICS:
        search.fill(card_title)
        activate(button(page, card_title), mobile)
        reader = page.locator('.mobile-reader-frame')
        expect(reader.get_by_role('heading', name=starting_section, exact=True)).to_be_visible()
        if mobile:
            button(reader, 'Show contents').tap()
            contents = page.get_by_role('dialog', name='Lesson contents').get_by_role('navigation', name='Lesson contents')
        else:
            contents = reader.get_by_role('navigation', name='Lesson contents')
        activate(contents.get_by_role('button', name=re.compile(SECTION)), mobile)
        expect(reader.get_by_role('heading', name=SECTION, exact=True)).to_be_visible()
        check_example(reader, mobile)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        activate(button(reader, 'Show answer'), mobile)
        expect(button(reader, 'Hide answer')).to_be_visible()
        activate(button(reader, 'Back to topic'), mobile)
        expect(search).to_have_value(card_title)
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'shared composition lesson on both routes, all inputs, domain boundaries, and lesson navigation', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
