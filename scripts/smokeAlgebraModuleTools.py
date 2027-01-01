"""Exercise Algebra module tools and progress across desktop and mobile Chrome."""
from datetime import datetime, timezone
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraInequalities import button
from smokeAlgebraPolynomialFunctions import catalog


def read_storage(page, key):
    return page.evaluate('(key) => JSON.parse(localStorage.getItem(key))', key)


def check_practice_tabs(context, mobile):
    tabs = [context.new_page(), context.new_page()]
    for page in tabs:
        catalog(page, mobile)
        page.get_by_role('textbox', name='Search Algebra topics').fill('Factoring')
        button(page, 'Factoring').click()
        button(page.locator('[aria-label="Topic study stages"]'), 'Practice').click()
        expect(button(page, 'Check Answer')).to_be_disabled()

    for page in tabs:
        page.get_by_role('button', name=re.compile(r'^[A-D]\. ')).first.click()
        button(page, 'Check Answer').click()
        expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()

    tabs[0].wait_for_function("""() => Object.values(JSON.parse(localStorage.getItem(
        'ece_reference_practice_evidence_v1:top-factoring') ?? '{}').questions ?? {})[0]?.attempts === 2""")
    for page in tabs:
        page.close()


def check_timed_challenge(context, mobile):
    page = context.new_page()
    # In Manila this is already Dec 30, an hour after local midnight.
    page.clock.install(time=datetime(2026, 12, 29, 17, tzinfo=timezone.utc))
    catalog(page, mobile)
    page.locator('#btn-timed-challenge-recommended').click()
    begin = page.get_by_role('button', name=re.compile('Begin Timed Challenge'))
    begin.click()
    button(page, 'Finish').click()
    expect(page.get_by_text('0 of 5 Expressions Correct', exact=True)).to_be_visible()
    daily_key = 'ece_board_review_daily_v3'
    tests_key = 'ece_board_review_tests_v3'
    assert read_storage(page, daily_key)['completedQuestionsToday'] == 0
    blank = read_storage(page, tests_key)[0]
    assert (blank['correct'], blank['unanswered'], blank['provenance'], blank['date']) == (
        0, 5, 'automatic', '2026-12-30')
    assert blank['timeMinutes'] < 1
    expect(page.get_by_text(re.compile(r'Expected [A-D] · Unanswered')).first).to_be_visible()
    page.get_by_text(re.compile(r'Expected [A-D] · Unanswered')).first.click()
    button(page, 'Add to Spaced Repetition Error Log').click()
    assert read_storage(page, 'ece_board_review_errors_v3')[0]['topicId'] == 'top-order-operations'

    button(page, 'Try Another Challenge Set').click()
    begin.click()
    page.get_by_role('button', name=re.compile(r'^[A-D] -3$')).click()
    button(page, 'Pause').click()
    page.clock.fast_forward(151_000)
    expect(page.get_by_role('heading', name='Challenge Paused')).to_be_visible()
    button(page, 'Resume Challenge').click()
    page.clock.fast_forward(151_000)
    expect(page.get_by_text('1 of 5 Expressions Correct', exact=True)).to_be_visible()
    records = read_storage(page, tests_key)
    assert len(records) == 2
    scored = records[0]
    assert (scored['correct'], scored['unanswered'], scored['timeMinutes']) == (1, 4, 2.5)
    assert scored['pausedSeconds'] >= 151
    assert scored['topicIds'] == ['top-order-operations', 'top-algebraic-expressions',
                                  'top-alg-fractions', 'top-polynomial-eq']
    first = scored['itemResults'][0]
    assert first['correctOptionId'] == first['selectedOptionId'] == 'A'
    assert set(first['optionOrder']) == {'A', 'B', 'C', 'D'}
    assert read_storage(page, daily_key)['completedQuestionsToday'] == 1
    page.reload(wait_until='domcontentloaded')
    assert read_storage(page, tests_key)[0]['attemptId'] == scored['attemptId']
    page.close()


def check_flashcards_and_mixed_drill(context, mobile):
    page = context.new_page()
    page.route('**/api/**', lambda route: route.abort())
    catalog(page, mobile)
    button(page, 'Tools').click()
    button(page, 'Generate Flashcards (Gemini AI)').click()
    card = page.get_by_role('button', name=re.compile('Click to flip'))
    expect(card).to_be_visible()
    card.press('Space')
    expect(page.get_by_role('button', name=re.compile('Click to show question'))).to_be_visible()
    page.get_by_title('Close (Esc)').press('Enter')
    expect(page.get_by_role('heading', name='College Algebra Review Flashcards')).to_have_count(0)

    button(page, 'Tools').click()
    button(page, 'Mixed Algebra Drill').click()
    expect(page.locator('#practice-screen-root').get_by_text('guided session · 0/5 answered · 0 correct')).to_be_visible()
    assert not page.get_by_text('Active Review Session', exact=True).is_visible()
    store = read_storage(page, 'ece_practice_engine_v1')
    session = next(row for row in store['sessions'] if row['id'] == store['activeSessionId'])
    assert len(set(session['keys'])) == 5
    assert all(not key.startswith('trigonometry-pilot:') for key in session['keys'])
    page.get_by_role('radio').first.check()
    page.get_by_role('button', name='Submit Answer', exact=True).first.click()
    expect(page.locator('#practice-screen-root').get_by_text(re.compile(r'^guided session · 1/5 answered'))).to_be_visible()
    page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        for mobile in (False, True):
            context = browser.new_context(
                viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
                is_mobile=mobile, has_touch=mobile, timezone_id='Asia/Manila',
            )
            check_practice_tabs(context, mobile)
            check_timed_challenge(context, mobile)
            check_flashcards_and_mixed_drill(context, mobile)
            context.close()
            print('PASS', 'mobile' if mobile else 'desktop', 'Algebra cross-tab progress, timed challenge, flashcards and mixed drill', flush=True)
        browser.close()
