"""Probability & Statistics browser acceptance with isolated learner stores."""

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('BSECE_SMOKE_URL') or os.getenv('APP_URL') or 'http://127.0.0.1:3000'
DATA = Path(__file__).resolve().parents[1] / 'src/features/probability-statistics'
LESSONS = json.loads((DATA / 'psLessons.json').read_text(encoding='utf-8'))
UNIT_BY_TOPIC = {lesson['id']: lesson['moduleId'] for lesson in LESSONS}
PRACTICE = 'ece_practice_engine_v1'
TESTS = 'ece_board_review_tests_v3'
DAILY = 'ece_board_review_daily_v3'
DRAFT_SECTIONS = ('Concept & formula', 'Worked example', 'Apply & check')
RENDER_ERRORS = '.katex-error, span.font-mono.text-rose-700[title]'


def button(scope, name):
    return scope.get_by_role('button', name=name, exact=True)


def load(page, key):
    return page.evaluate('key => JSON.parse(localStorage.getItem(key))', key)


def open_module(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('region', name='Mathematics quick access').get_by_role(
            'button', name=re.compile('Probability & Statistics')).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-probability-statistics').click()
    module = page.locator('#probability-statistics-app-screen')
    expect(module.get_by_role('heading', name='Probability & Statistics', exact=True)).to_be_visible(timeout=20000)
    return module


def open_unit(module, unit_id):
    unit = module.locator('#ps-module-' + unit_id)
    if unit.get_attribute('aria-expanded') == 'false':
        unit.click()


def open_lesson(module, topic):
    open_unit(module, UNIT_BY_TOPIC[topic])
    module.locator('#ps-lesson-' + topic).click()
    return module.locator('.mobile-reader-frame')


def practice_from_lesson(module, topic):
    open_lesson(module, topic)
    button(module, 'Practice this lesson').click()
    return module.locator('#ps-practice-panel')


def check_reader(context, mobile):
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    module = open_module(page, mobile)
    count = 0
    for topic in UNIT_BY_TOPIC:
        reader = open_lesson(module, topic)
        article = reader.locator('article')
        for index, title in enumerate(DRAFT_SECTIONS):
            expect(article.locator('h2')).to_have_text(title)
            expect(article.locator(RENDER_ERRORS)).to_have_count(0)
            if index == 1 and topic in ('PS06-08', 'PS07-08'):
                expect(article).to_contain_text('two-sided alternative' if topic == 'PS06-08' else 'population slope differs from zero')
            if index == 2 and topic == 'PS04-02':
                button(article, 'Show answer').click()
                expect(article).to_contain_text('the same success probability on every trial')
            if index < 2:
                button(reader, 'Next section').click()
            count += 1
        expect(button(reader, 'Practice this topic')).to_be_visible()
        button(module, 'Back to Probability & Statistics').first.click()
    assert count == 240 and not errors, errors

    button(module, 'Formulas').click()
    panel = module.locator('#ps-formulas-panel')
    expect(panel.locator('.katex')).to_have_count(80)
    expect(panel.get_by_text('Variables', exact=True)).to_have_count(80)
    expect(panel.locator(RENDER_ERRORS)).to_have_count(0)
    for title, guidance in [
        ('Binomial distribution', 'same success probability on every trial'),
        ('Poisson counts', 'A time-varying Poisson process uses the integrated rate'),
    ]:
        card = panel.get_by_role('heading', name=title, exact=True).locator('..')
        expect(card.locator('.text-amber-800')).to_contain_text(guidance)
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')
    button(module, 'Review status').click()
    expect(module.get_by_text('0 of 140 independent questions have passed every assessment gate.', exact=False)).to_be_visible()


def check_save_and_keyboard(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    panel = practice_from_lesson(module, 'PS01-02')
    first, second = panel.get_by_role('radio').nth(0), panel.get_by_role('radio').nth(1)
    first.focus()
    first.press('ArrowDown')
    expect(second).to_be_focused()
    expect(second).to_be_checked()
    second.press('ArrowUp')
    expect(first).to_be_focused()
    expect(first).to_be_checked()

    original = page.evaluate('key => localStorage.getItem(key)', PRACTICE)
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    panel.get_by_role('radio', name=re.compile(r'^[A-D]\.\s*7 mV$')).check()
    button(panel, 'Check Answer').click()
    expect(panel.get_by_text('Correct. Answer: 7 mV', exact=True)).to_be_visible()
    expect(panel.get_by_text('1 checked · 1 correct', exact=True)).to_be_visible()
    expect(panel.get_by_role('alert')).to_contain_text('could not be saved')
    button(panel, 'Retry saving answer').click()
    expect(panel.get_by_role('alert')).to_be_visible()
    assert page.evaluate('key => localStorage.getItem(key)', PRACTICE) == '{invalid'

    button(panel, 'Next').click()
    expect(panel.get_by_role('alert')).to_be_visible()
    expect(button(panel, 'Retry saving answer')).to_have_count(0)
    button(panel, 'Previous').click()
    page.evaluate('([key,value]) => value === null ? localStorage.removeItem(key) : localStorage.setItem(key,value)',
                  [PRACTICE, original])
    button(panel, 'Retry saving answer').click()
    expect(panel.get_by_role('alert')).to_have_count(0)
    expect(button(panel, 'Retry saving answer')).to_have_count(0)
    expect(panel.get_by_text('1 checked · 1 correct', exact=True)).to_be_visible()
    key = 'math-module:probability-statistics:PS01-02-P01'
    store = load(page, PRACTICE)
    assert store['firstAttempts'][key]['correct'] and store['nativeAttempts'][key]['correct']

    core = module.locator('details').filter(has_text='PRC-aligned practice')
    core.locator('summary').click()
    previous = page.evaluate('key => localStorage.getItem(key)', PRACTICE)
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    radio = core.get_by_role('radio').first
    radio.check()
    item_id = radio.get_attribute('name')
    button(core, 'Check answer').click()
    expect(core.get_by_role('alert')).to_contain_text('could not be saved')
    page.evaluate('([key,value]) => localStorage.setItem(key,value)', [PRACTICE, previous])
    button(core, 'Retry saving answer').click()
    expect(core.get_by_role('alert')).to_have_count(0)
    attempts = load(page, PRACTICE)['nativeAttempts']
    assert key in attempts and 'math-module:probability-statistics:' + item_id in attempts


def check_scope(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'PS01-02')
    expect(native.get_by_label('Probability Statistics practice lesson')).to_have_value('PS01-02')
    native.get_by_label('Probability Statistics practice module').select_option('all')
    expect(native.get_by_text('Question 1 / 140', exact=True)).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    matching = library.get_by_text(re.compile(r'^\d+ matching of \d+ questions'))
    expect(matching).to_have_text(re.compile(r'^155 matching of 155 questions'))

    module = open_module(page, mobile)
    open_unit(module, 'PS04')
    button(module, 'Practice this module →').click()
    expect(native.get_by_label('Probability Statistics practice module')).to_have_value('PS04')
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_role('heading', name='Module PS04', exact=True)).to_be_visible()
    expect(matching).to_have_text(re.compile(r'^20 matching of 20 questions'))

    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'PS01-02')
    native.get_by_label('Probability Statistics practice module').select_option('PS04')
    native.get_by_label('Probability Statistics practice lesson').select_option('PS04-02')
    button(module, 'First-pass & saved practice').click()
    expect(matching).to_have_text(re.compile(r'^3 matching of 155 questions'))
    button(library, 'Start first pass').click()
    library.get_by_role('radio').first.check()
    button(library, 'Submit Answer').first.click()
    expect(library.get_by_text(re.compile(r'^guided session · 1/'))).to_be_visible()


def check_revised_questions(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'PS08-09')
    button(native, 'Next').click()
    heading = native.get_by_role('heading', name=re.compile('interaction|effect at B'))
    expect(heading).to_contain_text('y(A−,B−) = 5, y(A+,B−) = 9, y(A−,B+) = 7, and y(A+,B+) = 15')
    native.get_by_role('radio', name=re.compile(r'^[A-D]\.\s*4$')).check()
    button(native, 'Check Answer').click()
    expect(native.get_by_text('Correct. Answer: 4', exact=True)).to_be_visible()

    native.get_by_label('Probability Statistics practice module').select_option('PS06')
    native.get_by_label('Probability Statistics practice lesson').select_option('PS06-07')
    button(native, 'Next').click()
    expect(native.get_by_role('heading', name=re.compile('signed Welch'))).to_contain_text('x̄₁−x̄₂ = 6.0')


def check_challenges(context, mobile):
    page = context.new_page()
    for preset, index, feedback in [
        ('ps-data-counting', 2, 'divide by four to calculate their arithmetic mean'),
        ('ps-probability-models', 4, 'divide by the population standard deviation'),
        ('ps-inference-design', 5, 'Subtract the number of groups'),
    ]:
        module = open_module(page, mobile)
        count = (load(page, DAILY) or {}).get('completedQuestionsToday', 0)
        button(module, '5-question timed challenge').click()
        page.get_by_label('Challenge set').select_option(preset)
        button(page, 'Begin timed challenge').click()
        button(page, 'Finish & see results').click()
        expect(page.get_by_role('status').filter(has_text='Score saved to Test History')).to_be_visible()
        nav = page.get_by_role('navigation', name='Choose practice question')
        button(nav, f'Question {index}, unanswered').click()
        expect(page.locator('p').filter(has_text='Calculator check and common trap')).to_contain_text(feedback)
        assert (load(page, DAILY) or {}).get('completedQuestionsToday', 0) == count


def check_tracking(context, mobile):
    tabs = [context.new_page(), context.new_page()]
    modules = [open_module(page, mobile) for page in tabs]
    reader = open_lesson(modules[0], 'PS01-01')
    tracker = reader.get_by_role('region', name=re.compile('My manual study tracker: Concept'))
    tracker.get_by_role('checkbox', name='Read 1 time', exact=True).click()
    count = '1 / 80 lessons with self-reported study activity'
    expect(modules[1].get_by_text(count, exact=True)).to_be_visible()
    button(modules[0], 'Back to Probability & Statistics').first.click()
    expect(modules[0].get_by_text(count, exact=True)).to_be_visible()
    expect(modules[0].locator('#ps-lesson-PS01-01')).to_contain_text('Studied')


def check_assessments(context, mobile):
    page = context.new_page()
    start = datetime(2026, 12, 28, 10, tzinfo=timezone.utc)
    page.clock.install(time=start)
    page.clock.set_fixed_time(start)
    module = open_module(page, mobile)
    button(module, 'Study aids').click()
    aids = module.get_by_role('region', name='Subject study aids')
    aids.locator('summary').first.click()
    expect(aids.locator('.katex').first).to_be_visible()
    button(module, 'Skill checks & progress').click()
    panel = module.get_by_role('region', name='Module skill checks')
    panel.get_by_role('checkbox').check()
    button(panel, 'Start independent check').click()
    dialog = page.get_by_role('dialog', name=re.compile('independent check'))
    expect(dialog).to_be_visible()
    expect(aids).to_have_count(0)
    submitted = start + timedelta(hours=25)
    page.clock.set_fixed_time(submitted)
    for action in ('Next', 'Next', 'Submit check'):
        dialog.get_by_role('radio').first.check()
        button(dialog, action).click()
    expect(panel.get_by_role('status').filter(has_text='Saved check')).to_be_visible()
    record = load(page, TESTS)[0]
    assert record['completedAt'] == submitted.isoformat(timespec='milliseconds').replace('+00:00', 'Z')
    assert record['assessmentMode'] == 'strict' and not record['assistanceUsed']
    button(panel, 'Back to skill progress').click()
    expect(button(panel, 'Start independent check')).to_have_count(0)

    for index in (1, 2):
        module = open_module(page, mobile)
        button(module, 'Subject timed practice').click()
        page.get_by_label('Timed practice set').select_option(f'set-{index}')
        page.get_by_role('button', name=re.compile('^START TIMED PRACTICE', re.I)).click()
        button(page, 'Finish & Submit').click()
        button(page, 'Submit & View Results').click()
        button(page, 'Save Practice Result to Test History').click()
        page.wait_for_function('''([key,n]) => JSON.parse(localStorage.getItem(key)??'[]')
          .filter(r=>r.subjectId==='math-timed:probability-statistics' && r.questions===10 && r.unanswered===10).length===n''',
                               arg=[TESTS, index])


def run(test, mobile):
    with sync_playwright() as playwright:
        path = os.getenv('CHROMIUM_PATH')
        browser = playwright.chromium.launch(**({'executable_path': path} if path else {}))
        context = browser.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 900},
                                      is_mobile=mobile, has_touch=mobile)
        try:
            test(context, mobile)
            print(f"PASS Probability & Statistics {'mobile' if mobile else 'desktop'} {test.__name__}", flush=True)
        finally:
            browser.close()




if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as executor:
        checks = (check_reader, check_save_and_keyboard, check_scope, check_revised_questions,
                  check_tracking, check_assessments, check_challenges)
        tasks = [executor.submit(run, test, mobile) for test in checks for mobile in (False, True)]
        for task in tasks:
            task.result()
