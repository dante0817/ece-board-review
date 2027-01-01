"""Check Applied Logarithms replacements and saved sets in Chrome against APP_URL."""
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraApplicationPractice import open_library, solve_one
from smokeAlgebraFunctions import BASE
from smokeAlgebraInequalities import button

STORAGE_KEY = 'ece_practice_engine_v1'
LEGACY_REFERENCE = 'reference:top-logarithms:q-log-15'
LEGACY_EXPANSION = 'algebra-expansion-v1034:alge34-015'
LEGACY_REVISIONS = {LEGACY_REFERENCE: '1z0svh8', LEGACY_EXPANSION: '1dlwgje'}
CASES = [
    ('two-stage amplifier chain', '−7 dB', 'Power ratios multiply across stages'),
    ('RMS output voltage', '−6.02 dB', 'across equal resistances the power ratio'),
    ('power gain in decibels is', '20 dB', '20 dB'),
]


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def activate(control):
        control.tap() if mobile else control.click()

    def library():
        return open_library(page, mobile, 'Exponential & Logarithmic Functions', 49,
                            'Solving Exponential & Logarithmic Equations')

    saved_on = '2026-12-27T00:00:00.000Z'
    saved_id = 'guided-before-decibel-replacements'
    previous_attempt = {
        'questionKey': LEGACY_EXPANSION, 'revision': LEGACY_REVISIONS[LEGACY_EXPANSION],
        'chosenOptionId': '0', 'correct': True, 'at': saved_on, 'assisted': True,
        'sessionId': saved_id,
    }
    saved_store = {
        'version': 1, 'bookmarks': [], 'activeSessionId': saved_id,
        'firstAttempts': {LEGACY_EXPANSION: previous_attempt},
        'sessions': [{
            'id': saved_id, 'keys': list(LEGACY_REVISIONS), 'revisions': LEGACY_REVISIONS,
            'mode': 'guided', 'createdAt': saved_on,
            'answers': {LEGACY_EXPANSION: '0'}, 'drafts': {LEGACY_EXPANSION: '0'},
        }],
    }
    page.goto(BASE, wait_until='domcontentloaded')
    page.evaluate('([key, store]) => localStorage.setItem(key, JSON.stringify(store))',
                  [STORAGE_KEY, saved_store])
    view = library()
    expect(view.get_by_text(re.compile('A power ratio is 100'))).to_be_visible()
    activate(view.get_by_role('radio', name='20 dB', exact=True))
    activate(button(view, 'Submit Answer'))
    expect(view.get_by_role('heading', name=re.compile(r'Practice set complete.*2 of 2 correct'))).to_be_visible()
    activate(button(view, 'Back to library'))

    view.get_by_role('combobox', name='Subskill').select_option(label='ECE application')
    search = view.get_by_role('textbox', name='Search practice problems')
    for phrase in ('A power ratio is 100', 'A power ratio of 100:1'):
        search.fill(phrase)
        expect(view.get_by_text(re.compile(r'^0 matching of '))).to_be_visible()
        expect(button(view, 'Start Solving')).to_be_disabled()

    search.fill('')
    status = view.get_by_role('combobox', name='Attempt status')
    status.select_option(label='Unattempted')
    expect(view.get_by_text(re.compile(r'^7 matching of .* · 2 attempted$'))).to_be_visible()
    status.select_option(label='All attempts')
    for phrase, answer, explanation in CASES:
        search.fill(phrase)
        expect(view.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
        if phrase == CASES[0][0]:
            solve_one(view, mobile, '7 dB', 0, explanation)
        solve_one(view, mobile, answer, 1, explanation)

    view = library()
    view.get_by_role('combobox', name='Subskill').select_option(label='ECE application')
    status = view.get_by_role('combobox', name='Attempt status')
    status.select_option(label='Attempted')
    expect(view.get_by_text(re.compile(r'^3 matching of .* · 5 attempted$'))).to_be_visible()
    status.select_option(label='Incorrect first try')
    expect(view.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    expect(view.get_by_text(re.compile(CASES[0][0]))).to_be_visible()
    attempts = page.evaluate('key => JSON.parse(localStorage.getItem(key)).firstAttempts', STORAGE_KEY)
    assert attempts[LEGACY_EXPANSION] == previous_attempt
    assert attempts[LEGACY_REFERENCE]['correct']
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'Applied Logarithms filters, scores, explanations, first attempts and saved set', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        for mobile in (False, True):
            run(browser, mobile)
        browser.close()
