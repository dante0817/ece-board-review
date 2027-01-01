"""Verify the rational asymptote comparison in desktop and mobile Chrome."""
from math import isclose
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraComposition import activate
from smokeAlgebraFunctionBanks import TOPICS, open_topic
from smokeAlgebraInequalities import button


TOPIC = next(topic for topic in TOPICS if topic.title.startswith('Rational Functions'))
SECTION = 'Horizontal and slant asymptotes'
# Selected x, horizontal function height, slant function height, slant line height, signed gap.
CASES = [
    ('−2', '−7', '−9', '−1', -8),
    ('−3', '−3', '−6', '−2', -4),
    ('−5', '−1', '−6', '−4', -2),
    ('−9', '0', '−9', '−8', -1),
    ('0', '9', '9', '1', 8),
    ('1', '5', '6', '2', 4),
    ('3', '3', '6', '4', 2),
    ('7', '2', '9', '8', 1),
]


def check_curves(panel, slants):
    paths = panel.get_by_role('img').locator('g[clip-path] > polyline')
    expect(paths).to_have_count(3)
    line = paths.first
    expect(line).to_have_attribute('stroke-dasharray', re.compile(r'\d'))
    start, *_, end = (line.get_attribute('points') or '').split()
    assert (start.split(',')[1] != end.split(',')[1]) == slants
    negative_branch = paths.nth(1).get_attribute('points').split()
    positive_branch = paths.nth(2).get_attribute('points').split()
    assert float(negative_branch[-1].split(',')[0]) < float(positive_branch[0].split(',')[0])


def check_example(reader, mobile):
    activity = reader.get_by_role('figure', name='Compare horizontal and slant asymptotes')
    horizontal = activity.get_by_role('region', name='Horizontal asymptote')
    slant = activity.get_by_role('region', name='Slant asymptote')
    expect(horizontal.get_by_text('Dashed line y = 1', exact=True)).to_be_visible()
    expect(slant.get_by_text('Dashed line y = x + 1', exact=True)).to_be_visible()
    check_curves(horizontal, slants=False)
    check_curves(slant, slants=True)

    inputs = activity.get_by_role('group', name='Choose a shared input')
    expect(button(inputs, '1')).to_have_attribute('aria-pressed', 'true')
    expect(button(inputs, '−1')).to_have_count(0)
    for x, horizontal_value, slant_value, slant_line, gap in CASES:
        activate(button(inputs, x), mobile)
        expect(inputs.get_by_role('button', pressed=True)).to_have_text(x)
        side = 'below' if gap < 0 else 'above'
        units = 'unit' if abs(gap) == 1 else 'units'
        for panel, value, line in [(horizontal, horizontal_value, '1'), (slant, slant_value, slant_line)]:
            result = panel.get_by_role('status')
            expect(result).to_contain_text(f'At x = {x}, the function is {value} and the line is {line}.')
            expect(result).to_contain_text(f'Vertical gap {abs(gap)} {units}. The graph is {side} the line.')
            segment = panel.get_by_role('img').locator('g[clip-path] > line')
            expect(segment).to_have_attribute('x1', segment.get_attribute('x2'))
            assert isclose(float(segment.get_attribute('y2')) - float(segment.get_attribute('y1')), gap * 9.5)

    horizontal_box = horizontal.bounding_box()
    slant_box = slant.bounding_box()
    if mobile:
        assert slant_box['y'] >= horizontal_box['y'] + horizontal_box['height']
    else:
        assert slant_box['x'] >= horizontal_box['x'] + horizontal_box['width']
    for panel in (horizontal, slant):
        graph = panel.get_by_role('img')
        graph.scroll_into_view_if_needed()
        expect(graph).to_be_in_viewport(ratio=0.95)
    assert activity.evaluate('el => el.scrollWidth <= el.clientWidth')


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    open_topic(page, TOPIC, mobile)
    reader = page.locator('.mobile-reader-frame')
    expect(reader.get_by_role('heading', name=TOPIC.lesson, exact=True)).to_be_visible()
    activate(button(reader, 'Next section'), mobile)
    expect(reader.get_by_role('heading', name=SECTION, exact=True)).to_be_visible()
    check_example(reader, mobile)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    activate(button(reader, 'Show answer'), mobile)
    expect(reader.get_by_text('The gap shrinks from 4 units to 1 unit.', exact=True)).to_be_visible()
    activate(button(reader, 'Mark section read'), mobile)
    activate(button(reader, 'Bookmark'), mobile)
    activate(button(reader, 'Previous'), mobile)
    expect(reader.get_by_role('heading', name=TOPIC.lesson, exact=True)).to_be_visible()

    open_topic(page, TOPIC, mobile)
    if mobile:
        button(reader, 'Show contents').tap()
        contents = page.get_by_role('dialog', name='Lesson contents').get_by_role('navigation', name='Lesson contents')
    else:
        contents = reader.get_by_role('navigation', name='Lesson contents')
    activate(contents.get_by_role('button', name=re.compile(SECTION)), mobile)
    expect(button(reader, 'Marked read')).to_be_visible()
    expect(button(reader, 'Remove bookmark')).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'rational asymptote graphs, eight inputs, both end behaviors, and saved reading state', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
