"""Verify the four Algebra Practice Library replacements in Chrome against APP_URL."""
import os
import re
from typing import NamedTuple

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraApplicationPractice import open_library, solve_one
from smokeAlgebraAppliedLogarithms import STORAGE_KEY
from smokeAlgebraFunctions import BASE
from smokeAlgebraInequalities import button


class Case(NamedTuple):
    title: str
    card: str
    topic_count: int
    subskill: str
    difficulty: str
    retained_search: str
    retired_prompt: str
    retired_key: str
    retired_revision: str
    retired_answer: str
    new_search: str
    correct: str
    incorrect: str
    explanation: str


CASES = [
    Case('Exponential & Logarithmic Functions', 'Logarithmic Definitions & Change of Base', 49,
         'Logarithm evaluation', 'Basic', 'Evaluate log₂32', 'Evaluate log base 2 of 32.',
         'algebra-expansion-v1034:alge34-011', '1sndom2', '5',
         'Evaluate log base 64 of 4.', '1/3', '3', '3y = 1 and y = 1/3'),
    Case('Matrices', 'Matrices & Matrix Methods', 49, 'Matrix multiplication dimensions', 'Intermediate',
         'A is 2×3 and B is 3×4', 'If A is 2×3 and B is 3×4, what is the dimension of AB?',
         'reference:top-matrices:q-mat-11', 'dqwn3s', '2×4',
         'Both products MN and NM are defined', '2×5', '5×2', 'N must have 5 columns'),
    Case('Factoring', 'Factoring', 40, 'Sum of cubes', 'Intermediate',
         'Factor x³+27', 'Factor x³+27.', 'algebra-expansion-v1034:alge34-075', 'wpvngh', '(x+3)(x²−3x+9)',
         'Factor 16x⁴ + 54x', '2x(2x+3)(4x²−6x+9)', '2x(2x+3)(4x²+6x+9)', 'Factor out 2x'),
    Case('Rational & Radical Equations', 'Radical and Fractional Equations', 34, 'Extraneous roots', 'Advanced',
         'Solve √(2x+3)=x', 'Solve √(2x+3)=x over the reals.',
         'reference:top-rational-radical-eqs:q-rreq-9', '1i8l2xb', 'x=3 only',
         'Solve √(x + 3) + 1', 'x = 6 only', 'x = −2 or 6', 'fails the first squared equation'),
]


def run(browser, mobile, case):
    page = browser.new_page(viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
                            is_mobile=mobile, has_touch=mobile)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def activate(control):
        control.tap() if mobile else control.click()

    def library():
        return open_library(page, mobile, case.title, case.topic_count, case.card)

    key = case.retired_key
    saved_id = 'set-before-replacements'
    saved_store = {
        'version': 1, 'bookmarks': [], 'activeSessionId': saved_id, 'firstAttempts': {},
        'sessions': [{
            'id': saved_id, 'keys': [key], 'revisions': {key: case.retired_revision},
            'mode': 'guided', 'createdAt': '2026-12-27T00:00:00.000Z', 'answers': {}, 'drafts': {},
        }],
    }
    page.goto(BASE, wait_until='domcontentloaded')
    page.evaluate('([key, store]) => localStorage.setItem(key, JSON.stringify(store))', [STORAGE_KEY, saved_store])
    view = library()
    expect(view.get_by_text(case.retired_prompt, exact=True)).to_be_visible()
    activate(view.get_by_role('radio', name=case.retired_answer, exact=True))
    activate(button(view, 'Submit Answer'))
    expect(view.get_by_role('heading', name=re.compile(r'Practice set complete.*1 of 1 correct'))).to_be_visible()
    activate(button(view, 'Back to library'))

    search = view.get_by_role('textbox', name='Search practice problems')
    search.fill(case.retained_search)
    expect(view.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    search.fill(case.retired_prompt)
    expect(view.get_by_text(re.compile(r'^0 matching of '))).to_be_visible()
    expect(button(view, 'Start Solving')).to_be_disabled()

    view.get_by_role('combobox', name='Subskill').select_option(label=case.subskill)
    view.get_by_role('combobox', name='Difficulty').select_option(label=case.difficulty)
    view.get_by_role('combobox', name='Attempt status').select_option(label='Unattempted')
    search.fill(case.new_search)
    expect(view.get_by_text(re.compile(r'^1 matching of .* · 1 attempted$'))).to_be_visible()
    solve_one(view, mobile, case.incorrect, 0, case.explanation)
    view.get_by_role('combobox', name='Attempt status').select_option(label='Attempted')
    solve_one(view, mobile, case.correct, 1, case.explanation)

    view = library()
    view.get_by_role('textbox', name='Search practice problems').fill(case.new_search)
    view.get_by_role('combobox', name='Attempt status').select_option(label='Incorrect first try')
    expect(view.get_by_text(re.compile(r'^1 matching of .* · 2 attempted$'))).to_be_visible()
    attempts = page.evaluate('key => JSON.parse(localStorage.getItem(key)).firstAttempts', STORAGE_KEY)
    assert attempts[key]['correct'] and attempts[key]['revision'] == case.retired_revision
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          case.card, 'retained question, replacement grading, first attempts, and saved set', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        for mobile in (False, True):
            for case in CASES:
                run(browser, mobile, case)
        browser.close()
