"""Solid Mensuration browser acceptance on a local build with isolated learner stores."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('BSECE_SMOKE_URL', 'http://127.0.0.1:3000')
LESSONS = json.loads((Path(__file__).resolve().parents[1] / 'src/data/geometry/solidMensurationLessons.json').read_text(encoding='utf-8'))
PRACTICE = 'ece_practice_engine_v1'
TESTS = 'ece_board_review_tests_v3'
DAILY = 'ece_board_review_daily_v3'


def button(scope, name):
    return scope.get_by_role('button', name=name, exact=True)


def load(page, key):
    return page.evaluate('key => JSON.parse(localStorage.getItem(key))', key)


def open_solid(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Geometry Plane')).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-geometry').click()
    page.locator('#btn-geometry-solid-mensuration').click()
    module = page.locator('#solid-mensuration-app-screen')
    expect(module.get_by_role('heading', name='Solid Geometry & Mensuration')).to_be_visible()
    return module


def open_lesson(module, topic_id, unit_id):
    control = module.locator(f'button[aria-controls="solid-unit-{unit_id}"]')
    if control.get_attribute('aria-expanded') == 'false':
        control.click()
    button(module.locator('article').filter(has_text=topic_id), 'Open lesson →').click()
    return module.locator('.mobile-reader-frame')


def check_reader(page, mobile):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    module = open_solid(page, mobile)
    for item in LESSONS:
        topic_id = item['topic_id']
        reader = open_lesson(module, topic_id, item['unit_id'])
        for title in ('Understand and apply', 'Worked example and guided challenge', 'Interpretation and practice'):
            expect(reader.locator('article h2')).to_have_text(title)
            expect(reader.locator('.katex-error, span.font-mono.text-rose-700[title]')).to_have_count(0)
            if title != 'Interpretation and practice':
                button(reader, 'Next section').click()
        if topic_id == 'GEO-041':
            net = module.get_by_role('img', name=re.compile('Unfolded net of a box'))
            expect(net.locator('rect')).to_have_count(6)
        elif topic_id == 'GEO-052':
            pyramid = module.get_by_role('img', name=re.compile('Oblique pyramid'))
            apex = pyramid.locator('line').evaluate('(line) => [line.x1.baseVal.value, line.y1.baseVal.value]')
            expect(pyramid.locator('path').first).to_have_attribute('d', re.compile(fr'^M{apex[0]} {apex[1]}L'))
            expect(pyramid.get_by_text('ℓ', exact=True)).to_have_count(0)
        elif topic_id == 'GEO-065':
            torus = module.get_by_role('img', name=re.compile('Ring torus'))
            radii = torus.evaluate('''svg => {
              const [major, minor] = svg.querySelectorAll('line');
              const [rim, hole, centerline] = svg.querySelectorAll('circle');
              const x = (line, endpoint) => line[endpoint].baseVal.value;
              return [x(major,'x1') === rim.cx.baseVal.value,
                x(major,'x2') === x(minor,'x1'),
                x(major,'x2') - x(major,'x1') === centerline.r.baseVal.value,
                x(minor,'x2') - x(minor,'x1') === rim.r.baseVal.value - centerline.r.baseVal.value,
                centerline.r.baseVal.value - hole.r.baseVal.value === rim.r.baseVal.value - centerline.r.baseVal.value];
            }''')
            assert all(radii), radii
        button(module, 'Back to 43 topics').click()
    button(module, 'Formula Library').click()
    expect(module.locator('article .katex')).to_have_count(73)
    expect(module.locator('.katex-error')).to_have_count(0)
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')
    assert not errors, errors


def check_tracking(context, mobile):
    tabs = [context.new_page(), context.new_page()]
    trackers = []
    for tab in tabs:
        module = open_solid(tab, mobile)
        open_lesson(module, 'GEO-036', 'SM-U01')
        trackers.append(module.get_by_role('region', name=re.compile('Solid Mensuration topic · manual study status')))
    trackers[0].get_by_role('checkbox', name='Read 1 time', exact=True).click()
    expect(trackers[1].get_by_role('checkbox', name='Read 1 time', exact=True)).to_be_checked()
    trackers[1].get_by_role('checkbox', name='Needs Review (manual)', exact=True).click()
    expect(trackers[0].get_by_role('checkbox', name='Needs Review (manual)', exact=True)).to_be_checked()
    expect(trackers[0].get_by_role('checkbox', name='Read 1 time', exact=True)).to_be_checked()
    for tab in tabs:
        tab.close()


def choose(native, text):
    native.get_by_role('group', name='Answer choices').get_by_role('button', name=re.compile(text)).click()


def check_practice(page, mobile):
    module = open_solid(page, mobile)
    reader = open_lesson(module, 'GEO-047', 'SM-U03')
    button(reader, 'Next section').click()
    button(reader, 'Next section').click()
    button(reader, 'Practice this topic').click()
    native = module.locator('#solid-mensuration-practice-panel')
    topic = native.get_by_label('Filter practice by lesson topic')
    expect(topic).to_have_value('GEO-047')
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    choose(native, r'141\.372 m³')
    expect(native.get_by_role('status').filter(has_text='Verified answer: 141.372 m³')).to_be_visible()
    expect(native.get_by_role('alert')).to_contain_text('could not be saved')
    assert page.evaluate('key => localStorage.getItem(key)', PRACTICE) == '{invalid'
    button(module, 'Lessons').click()
    button(module, 'Practice Questions').click()
    expect(native.get_by_role('alert')).to_contain_text('could not be saved')
    expect(topic).to_have_value('all')
    page.evaluate('key => localStorage.removeItem(key)', PRACTICE)
    button(native, 'Retry saving answer').click()
    expect(native.get_by_role('alert')).to_have_count(0)
    assert load(page, PRACTICE)['nativeAttempts']['math-module:solid-mensuration:SMP-047-01']['correct']

    topic.select_option('GEO-047')
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_text(re.compile(r'^4 matching of 172 questions'))).to_be_visible()
    button(library, 'Start first pass').click()
    library.get_by_role('radio').first.check()
    button(library, 'Submit Answer').first.click()
    expect(library.get_by_text(re.compile(r'^guided session · 1/'))).to_be_visible()

    module = open_solid(page, mobile)
    reader = open_lesson(module, 'GEO-047', 'SM-U03')
    # This lesson resumes at its last section.
    button(reader, 'Practice this topic').click()
    expect(topic).to_have_value('GEO-047')
    topic.select_option('all')
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_text(re.compile(r'^172 matching of 172 questions'))).to_be_visible()


def check_missed_review(page, mobile):
    module = open_solid(page, mobile)
    button(module, 'Practice Questions').click()
    native = module.locator('#solid-mensuration-practice-panel')
    expect(native.get_by_text('172 original questions', exact=False)).to_be_visible()
    choose(native, 'Exactly one point')
    button(native, 'Next question').click()
    choose(native, 'Three collinear points')
    native.get_by_label('Filter practice by answer status').select_option('missed')
    button(native, 'Open question 1, GEO-036, Foundation').click()
    native.get_by_label('Practice sequence mode').select_option('adaptive')
    expect(native.get_by_text(re.compile(r'^2 incorrect answers match'))).to_be_visible()
    button(native, 'Next question').click()
    expect(native.get_by_text('SMP-036-02 · GEO-036', exact=True)).to_be_visible()
    expect(button(native, 'Next question')).to_be_disabled()
    button(native, 'Previous').click()
    expect(native.get_by_text('SMP-036-01 · GEO-036', exact=True)).to_be_visible()
    button(native, 'Reset answers').click()
    expect(native.get_by_text('0 attempted', exact=True)).to_be_visible()
    native.get_by_label('Filter practice by difficulty').select_option('Challenge')
    expect(native.get_by_text(re.compile(r'^86 questions match'))).to_be_visible()
    expect(button(native, 'Next recommended')).to_be_enabled()
    button(native, 'Show formula hint').click()
    expect(button(native, 'Hide formula hint')).to_be_visible()


def check_challenge(page, mobile):
    module = open_solid(page, mobile)
    before = load(page, DAILY)['completedQuestionsToday']
    button(module, '5-question timed challenge').click()
    page.get_by_label('Challenge set').select_option('solid-pyramids-frustums')
    button(page, 'Begin timed challenge').click()
    button(page, 'Finish & see results').click()
    expect(page.get_by_role('status').filter(has_text='Score saved to Test History')).to_be_visible()
    expect(page.get_by_text('every triangular face has the same perpendicular altitude to its base edge', exact=False)).to_be_visible()
    assert load(page, DAILY)['completedQuestionsToday'] == before


def check_assessment_and_history(page, mobile):
    origin = datetime(2026, 12, 28, 10, tzinfo=timezone.utc)
    page.clock.install(time=origin)
    page.clock.set_fixed_time(origin)
    module = open_solid(page, mobile)
    button(module, 'Practice & progress').click()
    progress = module.get_by_role('region', name='Practice and progress')
    expect(progress.get_by_text('Not assessed · Skill check available')).to_be_visible()
    button(module, 'Study aids').click()
    aids = module.get_by_role('region', name='Subject study aids')
    aids.locator('summary').first.click()
    expect(aids.locator('.katex').first).to_be_visible()
    page.clock.set_fixed_time(origin + timedelta(minutes=1))
    button(module, 'Skill checks & progress').click()
    panel = module.get_by_role('region', name='Module skill checks')
    panel.get_by_role('checkbox').check()
    button(panel, 'Start independent check').click()
    dialog = page.get_by_role('dialog', name=re.compile('Solid geometry foundations independent check'))
    expect(dialog).to_be_visible()
    expect(aids).to_have_count(0)
    submitted = origin + timedelta(hours=25, minutes=1)
    page.clock.set_fixed_time(submitted)
    for index, answer in enumerate([8, 7, 459]):
        dialog.get_by_role('radio', name=str(answer), exact=True).check()
        button(dialog, 'Next' if index < 2 else 'Submit check').click()
    expect(panel.get_by_role('status').filter(has_text='Saved check · 3/3 correct')).to_be_visible()
    progress.get_by_label('Progress filter').select_option('Assessed')
    expect(progress.get_by_text(re.compile('Developing .*Recheck opens'))).to_be_visible()
    button(panel, 'Back to skill progress').click()
    expect(button(panel, 'Start independent check')).to_have_count(0)
    assert load(page, TESTS)[0]['completedAt'] == submitted.isoformat(timespec='milliseconds').replace('+00:00', 'Z')

    for form in ('set-1', 'set-2'):
        module = open_solid(page, mobile)
        button(module, 'Subject timed practice').click()
        page.get_by_label('Timed practice set').select_option(form)
        page.get_by_role('button', name=re.compile('^START TIMED PRACTICE', re.IGNORECASE)).click()
        button(page, 'Finish & Submit').click()
        button(page, 'Submit & View Results').click()
        button(page, 'Save Practice Result to Test History').click()
        page.wait_for_function('''([key,count]) => JSON.parse(localStorage.getItem(key) ?? '[]')
          .filter(row => row.subjectId === 'math-timed:solid-mensuration' && row.questions === 10 && row.unanswered === 10).length === count''',
                               arg=[TESTS, int(form[-1])])
    page.get_by_role('button', name=re.compile('^Recorded Tests')).click()
    expect(page.get_by_text('Solid geometry foundations', exact=True)).to_be_visible()
    expect(page.get_by_text('math-skill:solid-mensuration:sm-u01', exact=True)).to_have_count(0)


def run(mobile):
    with sync_playwright() as playwright:
        chrome = os.getenv('CHROMIUM_PATH')
        browser = playwright.chromium.launch(**({'executable_path': chrome} if chrome else {}))
        options = {'viewport': {'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 900},
                   'is_mobile': mobile, 'has_touch': mobile}
        context = browser.new_context(**options)
        check_tracking(context, mobile)
        page = context.new_page()
        check_practice(page, mobile)
        check_missed_review(page, mobile)
        check_challenge(page, mobile)
        page.close()
        check_assessment_and_history(context.new_page(), mobile)
        context.close()
        check_reader(browser.new_context(**options).new_page(), mobile)
        browser.close()
    print('PASS', 'mobile' if mobile else 'desktop',
          '129 lesson sections, 73 formulas, corrected diagrams, practice saves and scope, missed review, both timed forms and history', flush=True)


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(run, (False, True)))
