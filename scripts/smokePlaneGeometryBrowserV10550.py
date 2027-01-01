"""Plane Geometry browser acceptance against a running local app and isolated learner stores."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('BSECE_SMOKE_URL', 'http://127.0.0.1:3000')
LESSONS = json.loads((Path(__file__).resolve().parents[1] / 'src/features/plane-geometry/planeLessons.json').read_text(encoding='utf-8'))
MANUAL = 'ece_manual_learn_tracking_v1'
PRACTICE = 'ece_practice_engine_v1'
TESTS = 'ece_board_review_tests_v3'
DAILY = 'ece_board_review_daily_v3'
LEGACY = {'reviewCount': 2, 'selfStatus': 'studying', 'needsReview': False,
          'lastReviewedAt': '2026-10-01T10:00:00.000Z', 'updatedAt': '2026-10-01T10:00:00.000Z'}


def button(scope, name):
    return scope.get_by_role('button', name=name, exact=True)


def load(page, key):
    return page.evaluate('key => JSON.parse(localStorage.getItem(key))', key)


def open_plane(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Geometry Plane')).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-geometry').click()
    page.locator('#btn-geometry-plane-geometry').click()
    module = page.locator('#plane-geometry-app-screen')
    expect(module.get_by_role('heading', name='Plane Geometry & Mensuration')).to_be_visible()
    return module


def open_lesson(module, topic_id, unit_id):
    unit = module.locator('#plane-module-' + unit_id)
    if unit.get_attribute('aria-expanded') == 'false':
        unit.click()
    module.locator('#plane-lesson-' + topic_id).click()
    return module.locator('.mobile-reader-frame')


def check_reader(page, mobile):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    module = open_plane(page, mobile)
    expect(module.get_by_text('35 lessons', exact=True)).to_be_visible()
    expect(module.get_by_text('70 practice questions', exact=True)).to_be_visible()
    for lesson in LESSONS:
        topic = lesson['topic_id']
        reader = open_lesson(module, topic, lesson['unit_id'])
        for title in ('Concepts and rules', 'Worked examples', 'Apply and check'):
            expect(reader.locator('article h2')).to_have_text(title)
            expect(reader.locator('.katex-error, span.font-mono.text-rose-700[title]')).to_have_count(0)
            if title != 'Apply and check':
                button(reader, 'Next section').click()
        if topic == 'GEO-030':
            diagram = module.get_by_role('img', name=re.compile('schematic for GEO-030'))
            tangent_gap = diagram.evaluate('''svg => {
              const { x1, x2, y1, y2 } = svg.querySelector('line');
              const { cx, cy, r } = svg.querySelector('circle');
              const dx = x2.baseVal.value - x1.baseVal.value;
              const dy = y2.baseVal.value - y1.baseVal.value;
              return Math.abs(dx * (cy.baseVal.value - y1.baseVal.value)
                - dy * (cx.baseVal.value - x1.baseVal.value)) / Math.hypot(dx, dy) - r.baseVal.value;
            }''')
            assert abs(tangent_gap) < 1e-6, tangent_gap
        button(module, 'Back to Plane Geometry topics').click()
    module.get_by_role('tab', name='Formula library').click()
    expect(module.locator('[role=tabpanel] .katex')).to_have_count(42)
    expect(module.locator('.katex-error')).to_have_count(0)
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')
    assert not errors, errors


def check_shared_tracking(context, mobile):
    tabs = [context.new_page(), context.new_page()]
    tabs[0].goto(BASE, wait_until='domcontentloaded')
    tabs[0].evaluate('([key,value]) => localStorage.setItem(key, JSON.stringify(value))',
                     [MANUAL, {'schemaVersion': 1, 'records': {'geo-solid-036': LEGACY}}])
    panels = []
    for tab in tabs:
        module = open_plane(tab, mobile)
        open_lesson(module, 'GEO-001', 'PG-U01')
        panels.append(module.get_by_role('region', name=re.compile('Plane Geometry topic · self-reported status')))
    panels[0].get_by_role('checkbox', name='Read 1 time', exact=True).click()
    expect(panels[1].get_by_role('checkbox', name='Read 1 time', exact=True)).to_be_checked()
    panels[1].get_by_role('checkbox', name='Needs Review (manual)', exact=True).click()
    expect(panels[0].get_by_role('checkbox', name='Needs Review (manual)', exact=True)).to_be_checked()
    expect(panels[0].get_by_role('checkbox', name='Read 1 time', exact=True)).to_be_checked()
    button(tabs[0].locator('#plane-geometry-app-screen'), 'Back to Geometry').click()
    tabs[0].locator('#btn-geometry-solid-mensuration').click()
    expect(tabs[0].locator('#solid-mensuration-app-screen')).to_be_visible()
    assert load(tabs[0], MANUAL)['records']['geo-solid-036'] == LEGACY
    for tab in tabs:
        tab.close()


def start_check(panel, page):
    panel.get_by_role('checkbox').check()
    button(panel, 'Start independent check').click()
    dialog = page.get_by_role('dialog', name=re.compile('independent check'))
    expect(dialog).to_be_visible()
    return dialog


def submit_check(dialog, panel, answers, check_retry=False):
    for answer in answers[:-1]:
        dialog.get_by_role('radio', name=str(answer), exact=True).check()
        button(dialog, 'Next').click()
    dialog.get_by_role('radio', name=str(answers[-1]), exact=True).check()
    if check_retry:
        dialog.evaluate('(_, key) => localStorage.setItem(key, "{invalid")', TESTS)
        button(dialog, 'Submit check').click()
        expect(dialog.get_by_role('alert')).to_contain_text('Progress save warning')
        dialog.evaluate('(_, key) => localStorage.removeItem(key)', TESTS)
    button(dialog, 'Submit check').click()
    expect(panel.get_by_role('status').filter(has_text='Saved check · 3/3 correct')).to_be_visible()
    expect(dialog).to_have_count(0)


def check_assessments(page, mobile):
    origin = datetime(2026, 12, 28, 10, tzinfo=timezone.utc)
    page.clock.install(time=origin)
    page.clock.set_fixed_time(origin)
    module = open_plane(page, mobile)
    button(module, 'Practice & progress').click()
    progress = module.get_by_role('region', name='Practice and progress')
    expect(progress.get_by_text('Not assessed · Skill check available')).to_be_visible()
    button(module, 'Study aids').click()
    aids = module.get_by_role('region', name='Subject study aids')
    aids.locator('summary').first.click()
    expect(aids.locator('.katex').first).to_be_visible()
    button(module, 'Skill checks & progress').click()
    panel = module.get_by_role('region', name='Module skill checks')
    dialog = start_check(panel, page)
    expect(module.locator('button').filter(has_text='Study aids')).to_be_disabled()
    expect(aids).to_have_count(0)
    button(dialog, 'Leave check').click()
    expect(aids).to_be_visible()
    assert not load(page, TESTS)

    page.clock.set_fixed_time(origin + timedelta(minutes=1))
    dialog = start_check(panel, page)
    submitted = origin + timedelta(hours=25, minutes=1)
    page.clock.set_fixed_time(submitted)
    submit_check(dialog, panel, [143, 24, 46], check_retry=True)
    check = load(page, TESTS)[0]
    assert check['completedAt'] == submitted.isoformat(timespec='milliseconds').replace('+00:00', 'Z')
    assert check['assessmentMode'] == 'strict' and not check['assistanceUsed']
    expect(aids).to_be_visible()
    progress.get_by_label('Progress filter').select_option('Assessed')
    expect(progress.get_by_text(re.compile(r'Developing \(self-attested\) · Recheck opens'))).to_be_visible()
    button(panel, 'Back to skill progress').click()
    expect(panel.get_by_text(re.compile('^Recheck available'))).to_be_visible()
    expect(button(panel, 'Start independent check')).to_have_count(0)
    page.clock.set_fixed_time(submitted + timedelta(hours=24))
    button(module, 'Skill checks & progress').click()
    button(module, 'Skill checks & progress').click()
    dialog = start_check(panel, page)
    submit_check(dialog, panel, [116, 35, 28])
    expect(panel.locator('p[aria-live]')).to_contain_text('Consistent (self-attested)')


def check_practice(page, mobile):
    module = open_plane(page, mobile)
    reader = open_lesson(module, 'GEO-001', 'PG-U01')
    button(reader, 'Next section').click()
    button(reader, 'Next section').click()
    button(reader, 'Practice this topic').click()
    native = module.locator('#plane-geometry-practice-panel')
    expect(native.get_by_label('Plane topic')).to_have_value('GEO-001')
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    native.get_by_role('group', name='Select an answer').get_by_role('button', name=re.compile('21 cm')).click()
    expect(native.get_by_role('alert')).to_contain_text('could not be saved')
    assert page.evaluate('key => localStorage.getItem(key)', PRACTICE) == '{invalid'
    page.evaluate('key => localStorage.removeItem(key)', PRACTICE)
    button(native, 'Retry saving answer').click()
    expect(native.get_by_role('alert')).to_have_count(0)
    assert load(page, PRACTICE)['nativeAttempts']['math-module:plane-geometry:PG-Q001-01']['correct']
    native.get_by_label('Plane topic').select_option('all')
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_text(re.compile(r'^70 matching of 70 questions'))).to_be_visible()
    module = open_plane(page, mobile)
    reader = open_lesson(module, 'GEO-002', 'PG-U01')
    expect(reader.locator('article h2')).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_text(re.compile(r'^2 matching of 70 questions'))).to_be_visible()
    button(library, 'Start first pass').click()
    library.get_by_role('radio').first.check()
    button(library, 'Submit Answer').first.click()
    expect(library.get_by_text(re.compile(r'^guided session · 1/'))).to_be_visible()


def check_challenges(page, mobile):
    for preset, position, feedback in [
        ('plane-polygon-areas', 1, 'each diagonal is counted at both endpoints'),
        ('plane-circles-field-work', 2, 'multiply the two segments on each chord'),
    ]:
        module = open_plane(page, mobile)
        before = load(page, DAILY)['completedQuestionsToday']
        button(module, '5-question timed challenge').click()
        page.get_by_label('Challenge set').select_option(preset)
        button(page, 'Begin timed challenge').click()
        button(page, 'Finish & see results').click()
        expect(page.get_by_role('status').filter(has_text='Score saved to Test History')).to_be_visible()
        button(page.get_by_role('navigation', name='Choose practice question'), f'Question {position}, unanswered').click()
        expect(page.get_by_text(feedback, exact=False)).to_be_visible()
        assert load(page, DAILY)['completedQuestionsToday'] == before


def check_timed_history(page, mobile):
    for set_id in ('set-1', 'set-2'):
        module = open_plane(page, mobile)
        button(module, 'Subject timed practice').click()
        page.get_by_label('Timed practice set').select_option(set_id)
        page.get_by_role('button', name=re.compile('^START TIMED PRACTICE', re.IGNORECASE)).click()
        button(page, 'Finish & Submit').click()
        button(page, 'Submit & View Results').click()
        button(page, 'Save Practice Result to Test History').click()
        page.wait_for_function('''([key,count]) => JSON.parse(localStorage.getItem(key) ?? '[]')
          .filter(row => row.subjectId === 'math-timed:plane-geometry' && row.questions === 10 && row.unanswered === 10).length === count''',
                               arg=[TESTS, int(set_id[-1])])
    page.get_by_role('button', name=re.compile('^Recorded Tests')).click()
    expect(page.get_by_role('heading', name=re.compile('^Test History'))).to_be_visible()
    expect(page.get_by_text('Angle and segment relationships', exact=True).first).to_be_visible()
    expect(page.get_by_text('Angle types, measurement, and relationships', exact=True).first).to_be_visible()
    expect(page.get_by_text('math-skill:plane-geometry:pg-u01', exact=True)).to_have_count(0)
    expect(page.get_by_text('GEO-002', exact=True)).to_have_count(0)


def run(mobile):
    with sync_playwright() as playwright:
        chrome = os.getenv('CHROMIUM_PATH')
        browser = playwright.chromium.launch(**({'executable_path': chrome} if chrome else {}))
        options = {'viewport': {'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 900},
                   'is_mobile': mobile, 'has_touch': mobile}
        context = browser.new_context(**options)
        check_shared_tracking(context, mobile)
        page = context.new_page()
        check_assessments(page, mobile)
        page.close()
        page = context.new_page()
        check_practice(page, mobile)
        check_challenges(page, mobile)
        check_timed_history(page, mobile)
        context.close()
        reader_context = browser.new_context(**options)
        check_reader(reader_context.new_page(), mobile)
        browser.close()
    print('PASS', 'mobile' if mobile else 'desktop',
          '105 sections, 42 formulas, strict checks, delayed rechecks, shared tracking, scoped practice, both timed forms and history', flush=True)


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(run, (False, True)))
