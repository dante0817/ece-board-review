"""Differential Equations browser acceptance with isolated learner stores."""

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('BSECE_SMOKE_URL', 'http://127.0.0.1:3000')
DATA = Path(__file__).resolve().parents[1] / 'src/features/differential-equations'
LESSONS = json.loads((DATA / 'deLessons.json').read_text(encoding='utf-8'))
UNIT_BY_TOPIC = {lesson['id']: lesson['moduleId'] for lesson in LESSONS}
PRACTICE = 'ece_practice_engine_v1'
TESTS = 'ece_board_review_tests_v3'
DAILY = 'ece_board_review_daily_v3'
DRAFT_SECTIONS = ('Concept and applicability', 'Guided worked example and verification',
                  'Independent checkpoint and references')
PILOT_SECTIONS = {
    'de02-02': ('Recognize & separate', 'Worked initial-value example', 'Independent checkpoint & source'),
    'de04-02': ('Recognize the characteristic equation', 'Worked characteristic-root example',
                'Independent checkpoint & source'),
    'de06-02': ('Direct transforms and convergence', 'Worked transform example', 'Independent checkpoint & source'),
}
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
            'button', name=re.compile('Differential Equations')).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-differential-equations').click()
    module = page.locator('#differential-equations-app-screen')
    expect(module.get_by_role('heading', name='Differential Equations', exact=True)).to_be_visible()
    return module


def open_unit(module, unit_id):
    unit = module.locator('#de-module-' + unit_id)
    if unit.get_attribute('aria-expanded') == 'false':
        unit.click()


def open_lesson(module, topic):
    open_unit(module, UNIT_BY_TOPIC[topic])
    module.locator('#de-lesson-' + topic).click()
    return module.locator('.mobile-reader-frame')


def practice_from_lesson(module, topic):
    reader = open_lesson(module, topic)
    expect(reader.locator('article h2')).to_be_visible()
    next_section = button(reader, 'Next section')
    for _ in range(2):
        if not next_section.is_visible():
            break
        next_section.click()
    button(reader, 'Practice this topic').click()
    return module.locator('#de-practice-panel')


def check_reader(context, mobile):
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    module = open_module(page, mobile)
    assert len(UNIT_BY_TOPIC) == 54
    for topic in UNIT_BY_TOPIC:
        reader = open_lesson(module, topic)
        article = reader.locator('article')
        titles = PILOT_SECTIONS.get(topic, DRAFT_SECTIONS)
        for index, title in enumerate(titles):
            expect(article.locator('h2')).to_have_text(title)
            expect(article.locator(RENDER_ERRORS)).to_have_count(0)
            if (topic, index) == ('de03-07', 1):
                expect(article.get_by_text('A well-mixed 100-L tank', exact=False)).to_be_visible()
                expect(article.get_by_text('well-mixed solution leaves at 2 L/min', exact=False)).to_be_visible()
            if (topic, index) == ('de04-06', 0):
                expect(article.locator('.katex annotation').filter(has_text=r'\sqrt{-x}')).to_have_count(1)
            if (topic, index) == ('de05-08', 0):
                expect(article.get_by_text('the homogeneous oscillations persist', exact=False)).to_be_visible()
            if (topic, index) == ('de07-03', 2):
                expect(article.get_by_text('u(s) = 1 for s ≥ 0', exact=False)).to_be_visible()
                button(article, 'Show answer').click()
                expect(article.get_by_text('including the switch at t=4', exact=False)).to_be_visible()
            if index < len(titles) - 1:
                button(reader, 'Next section').click()
        expect(button(reader, 'Practice this topic')).to_be_visible()
        button(module, 'All Differential Equations lessons').click()

    button(module, 'Formulas').click()
    panel = module.locator('#de-formulas-panel')
    expect(panel.locator('.katex')).to_have_count(54)
    expect(panel.get_by_text('Variables', exact=True)).to_have_count(54)
    expect(panel.locator(RENDER_ERRORS)).to_have_count(0)
    for topic, text in [
        ('DE02-04', 'Check μ is nonzero'),
        ('DE04-06', 'The base |x| is x on the positive branch and −x on the negative branch.'),
        ('DE07-05', 'An impulse at t = 0 requires a convention at the integration boundary.'),
    ]:
        card = panel.locator('article').filter(has=page.get_by_role('heading', name=re.compile(topic)))
        expect(card.get_by_text(text, exact=False)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')
    button(module, 'Review status').click()
    expect(module.get_by_text('0 independently approved DE exam questions.', exact=False)).to_be_visible()
    assert not errors, errors


def check_practice(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'de01-02')
    expect(native.get_by_role('radio').first).to_have_attribute('name', 'de-de01-02-q01')
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    native.get_by_role('radio', name=re.compile(r'^[A-D]\.\s*Linear homogeneous$')).check()
    button(native, 'Reveal and check answer').click()
    expect(native.get_by_text('Correct', exact=True)).to_be_visible()
    expect(native.get_by_role('alert')).to_contain_text('could not be saved')
    assert page.evaluate('key => localStorage.getItem(key)', PRACTICE) == '{invalid'
    button(native, 'Next').click()
    expect(native.get_by_role('alert')).to_be_visible()
    expect(button(native, 'Retry saving answer')).to_have_count(0)
    button(native, 'Previous').click()
    page.evaluate('key => localStorage.removeItem(key)', PRACTICE)
    button(native, 'Retry saving answer').click()
    expect(native.get_by_role('alert')).to_have_count(0)
    expect(native.get_by_text('1 answered · 1 correct in this session', exact=True)).to_be_visible()
    key = 'math-module:differential-equations:de01-02-q01'
    assert load(page, PRACTICE)['nativeAttempts'][key]['correct']

    supplemental = module.locator('details').filter(has_text='PRC-aligned practice')
    supplemental.locator('summary').click()
    previous = page.evaluate('key => localStorage.getItem(key)', PRACTICE)
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    radio = supplemental.get_by_role('radio').first
    radio.check()
    item_id = radio.get_attribute('name')
    button(supplemental, 'Check answer').click()
    expect(supplemental.get_by_role('alert')).to_contain_text('could not be saved')
    page.evaluate('([key,value]) => localStorage.setItem(key,value)', [PRACTICE, previous])
    button(supplemental, 'Retry saving answer').click()
    expect(supplemental.get_by_role('alert')).to_have_count(0)
    saved = load(page, PRACTICE)['nativeAttempts']
    assert key in saved and 'math-module:differential-equations:' + item_id in saved

    button(native, 'Show all module questions').click()
    expect(native.get_by_text('1 of 12', exact=True)).to_be_visible()
    expect(native.get_by_text('1 answered · 1 correct in this session', exact=True)).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name='Module DE01', exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^12 matching of 12 questions'))).to_be_visible()

    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'de01-02')
    native.get_by_label('Select a module').select_option('all')
    expect(native.get_by_text('1 of 108', exact=True)).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_text(re.compile(r'^123 matching of 123 questions'))).to_be_visible()

    module = open_module(page, mobile)
    open_unit(module, 'DE01')
    button(module, 'Practice this module →').click()
    expect(native.get_by_text('1 of 12', exact=True)).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_role('heading', name='Module DE01', exact=True)).to_be_visible()

    module = open_module(page, mobile)
    practice_from_lesson(module, 'de01-02')
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_text(re.compile(r'^2 matching of 123 questions'))).to_be_visible()
    button(library, 'Start first pass').click()
    library.get_by_role('radio').first.check()
    button(library, 'Submit Answer').first.click()
    expect(library.get_by_text(re.compile(r'^guided session · 1/'))).to_be_visible()

    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'de02-04')
    native.get_by_role('radio').first.check()
    button(native, 'Reveal and check answer').click()
    conditions = native.get_by_text('Check μ is nonzero and verify the product-rule identity.', exact=False)
    expect(conditions).to_be_visible()
    assert r'\mu' not in conditions.inner_text()


def check_tracking(context, mobile):
    tabs = [context.new_page(), context.new_page()]
    modules = [open_module(page, mobile) for page in tabs]
    reader = open_lesson(modules[0], 'de01-01')
    tracker = reader.get_by_role('region', name=re.compile('My manual study tracker: Concept'))
    tracker.get_by_role('checkbox', name='Read 1 time', exact=True).click()
    count = '1 / 54 lessons have self-reported study activity'
    expect(modules[1].get_by_text(count, exact=True)).to_be_visible()
    button(modules[0], 'All Differential Equations lessons').click()
    expect(modules[0].get_by_text(count, exact=True)).to_be_visible()
    expect(modules[0].locator('#de-lesson-de01-01')).to_contain_text('Studied')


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
          .filter(r=>r.subjectId==='math-timed:differential-equations' && r.questions===10 && r.unanswered===10).length===n''',
                               arg=[TESTS, index])


def check_challenges(context, mobile):
    page = context.new_page()
    for preset, number, feedback in [
        ('de-first-order', 4, 'Differentiate each component with respect to the other variable.'),
        ('de-higher-order', 5, 'the determinant simplifies to cos² x + sin² x.'),
        ('de-laplace-applications', 5, 'Check that the delayed contribution vanishes before the switch.'),
    ]:
        module = open_module(page, mobile)
        count = (load(page, DAILY) or {}).get('completedQuestionsToday', 0)
        button(module, '5-question timed challenge').click()
        page.get_by_label('Challenge set').select_option(preset)
        button(page, 'Begin timed challenge').click()
        button(page, 'Finish & see results').click()
        expect(page.get_by_role('status').filter(has_text='Score saved to Test History')).to_be_visible()
        nav = page.get_by_role('navigation', name='Choose practice question')
        button(nav, f'Question {number}, unanswered').click()
        expect(page.locator('p').filter(has_text='Calculator check and common trap')).to_contain_text(feedback)
        assert (load(page, DAILY) or {}).get('completedQuestionsToday', 0) == count


def run(test, mobile):
    with sync_playwright() as playwright:
        path = os.getenv('CHROMIUM_PATH')
        browser = playwright.chromium.launch(**({'executable_path': path} if path else {}))
        context = browser.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 900},
                                      is_mobile=mobile, has_touch=mobile)
        try:
            test(context, mobile)
            print(f"PASS Differential Equations {'mobile' if mobile else 'desktop'} {test.__name__}", flush=True)
        finally:
            browser.close()


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as executor:
        tasks = [executor.submit(run, test, mobile) for test in
                 (check_reader, check_practice, check_tracking, check_assessments, check_challenges)
                 for mobile in (False, True)]
        for task in tasks:
            task.result()
