"""Verify the Function Arithmetic lesson in desktop and mobile Chrome."""
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraComposition import activate
from smokeAlgebraInequalities import button
from smokeAlgebraRelations import open_relations


SECTION = 'Function arithmetic and shared domains'
OPERANDS = {
    '−2': ('undefined', '−5'),
    '−1': ('0', '−4'),
    '0': ('1', '−3'),
    '3': ('2', '0'),
    '8': ('3', '5'),
    '15': ('4', 'undefined'),
}
BELOW_DOMAIN = 'Undefined. This input is below the domain of f.'
ABOVE_DOMAIN = 'Undefined. This input is above the domain of g.'
ZERO_DIVISOR = 'Undefined. g(3) is zero, so this would require 2 ÷ 0.'
CASES = [
    ('Add', '[−1, 8]', [BELOW_DOMAIN, '−4', '−2', '2', '8', ABOVE_DOMAIN]),
    ('Subtract', '[−1, 8]', [BELOW_DOMAIN, '4', '4', '2', '−2', ABOVE_DOMAIN]),
    ('Multiply', '[−1, 8]', [BELOW_DOMAIN, '0', '−3', '0', '15', ABOVE_DOMAIN]),
    ('Divide', '[−1, 3) ∪ (3, 8]', [BELOW_DOMAIN, '0', '−1/3', ZERO_DIVISOR, '3/5', ABOVE_DOMAIN]),
]


def open_section(page, reader, mobile):
    if mobile:
        button(reader, 'Show contents').tap()
        contents = page.get_by_role('dialog', name='Lesson contents').get_by_role('navigation', name='Lesson contents')
    else:
        contents = reader.get_by_role('navigation', name='Lesson contents')
    activate(contents.get_by_role('button', name=re.compile(SECTION)), mobile)
    expect(reader.get_by_role('heading', name=SECTION, exact=True)).to_be_visible()


def check_example(reader, mobile):
    activity = reader.get_by_role('figure', name='Combine two functions')
    expect(activity.get_by_text('Domain of f [−1, ∞)', exact=True)).to_be_visible()
    expect(activity.get_by_text('Domain of g (−∞, 8]', exact=True)).to_be_visible()
    operations = activity.get_by_role('group', name='Choose an operation')
    inputs = activity.get_by_role('group', name='Choose an input')
    result = activity.get_by_role('status', name='Function arithmetic result')
    expect(button(operations, 'Add')).to_have_attribute('aria-pressed', 'true')
    expect(button(inputs, '0')).to_have_attribute('aria-pressed', 'true')
    expect(result).to_contain_text('(f + g)(0) = 1 + (−3) = −2')

    for operation, domain, answers in CASES:
        activate(button(operations, operation), mobile)
        expect(operations.get_by_role('button', pressed=True)).to_have_text(operation)
        expect(activity.get_by_text('Shared domain [−1, 8]', exact=True)).to_be_visible()
        expect(activity.get_by_text(f'Operation domain {domain}', exact=True)).to_be_visible()
        for (value, (f, g)), answer in zip(OPERANDS.items(), answers, strict=True):
            activate(button(inputs, value), mobile)
            expect(inputs.get_by_role('button', pressed=True)).to_have_text(value)
            expect(result).to_contain_text(f'f({value}) = {f}')
            expect(result).to_contain_text(f'g({value}) = {g}')
            if answer.startswith('Undefined'):
                expect(result.locator('strong')).to_have_text(answer)
            else:
                expect(result.locator('strong')).to_have_text(re.compile(r' = ' + re.escape(answer) + '$'))

    activate(button(inputs, '3'), mobile)
    expect(result).to_contain_text(ZERO_DIVISOR)
    activate(button(operations, 'Add'), mobile)
    expect(button(inputs, '3')).to_have_attribute('aria-pressed', 'true')
    expect(result).to_contain_text('(f + g)(3) = 2 + 0 = 2')
    result.scroll_into_view_if_needed()
    expect(result).to_be_in_viewport(ratio=0.95)
    assert activity.evaluate('el => el.scrollWidth <= el.clientWidth')


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_relations(page, mobile)
    reader = page.locator('.mobile-reader-frame')
    open_section(page, reader, mobile)
    check_example(reader, mobile)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    activate(button(reader, 'Show answer'), mobile)
    expect(reader.get_by_text('The quotient has domain [1, 4) ∪ (4, 6].', exact=False)).to_be_visible()
    activate(button(reader, 'Mark section read'), mobile)
    activate(button(reader, 'Bookmark'), mobile)
    activate(button(reader, 'Next section'), mobile)
    expect(reader.get_by_role('heading', name='Composition and input order', exact=True)).to_be_visible()
    activate(button(reader, 'Previous'), mobile)
    expect(reader.get_by_role('heading', name=SECTION, exact=True)).to_be_visible()

    open_relations(page, mobile)
    open_section(page, reader, mobile)
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'function arithmetic lesson, all operations and inputs, domain exclusions, and saved reading state', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
