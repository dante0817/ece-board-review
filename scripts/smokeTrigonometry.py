"""Exercise the full Trigonometry reader and its practice and assessment flows."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parent.parent
CURRICULUM = json.loads((ROOT / 'src/features/trigonometry/curriculum.json').read_text(encoding='utf-8'))
BASE = os.getenv('APP_URL', 'http://127.0.0.1:3000')
TESTS = 'ece_board_review_tests_v3'
MANUAL = 'ece_manual_learn_tracking_v1'
DAILY = 'ece_board_review_daily_v3'
RADIAN = 'trig-angles-radian-measure'


def button(scope, name):
    return scope.get_by_role('button', name=name, exact=True)


def saved(page, key):
    return page.evaluate('(key) => JSON.parse(localStorage.getItem(key))', key)


def open_catalog(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Trigonometry Identities')).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-trigonometry').click()
    module = page.locator('#trigonometry-app-screen')
    expect(module.get_by_role('heading', name='Trigonometry', exact=True)).to_be_visible()
    return module


def open_lesson(module, topic, lesson_id):
    button(module, 'Open ' + topic).click()
    button_id = '#trig-sub-toggle-' + lesson_id
    module.locator(button_id).click()
    expect(module.locator(button_id)).to_have_attribute('aria-expanded', 'true')
    return module.locator('#trig-sub-panel-' + lesson_id)


def check_all_sections(context, mobile):
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    module = open_catalog(page, mobile)
    section_count = 0
    for topic in CURRICULUM['topics']:
        button(module, 'Open ' + topic['title']).click()
        if topic['id'] == 'trig-graphs':
            expect(module.get_by_text('If either is zero, the graph is constant.', exact=False)).to_be_visible()
        for subtopic in topic['subtopics']:
            control = module.locator('#trig-sub-toggle-' + subtopic['id'])
            control.click()
            expect(control).to_have_attribute('aria-expanded', 'true')
            reader = module.locator('.mobile-reader-frame')
            heading = reader.locator('article h2')
            expect(heading).to_be_visible()
            while True:
                title = heading.inner_text()
                section_count += 1
                expect(reader.locator('span.font-mono.text-rose-700[title]')).to_have_count(0)
                forward = button(reader, 'Next section')
                if not forward.count():
                    break
                forward.click()
                expect(heading).not_to_have_text(title)
        button(module, '← All topics').click()
    assert section_count == 306 and not errors, errors
    page.close()


def check_manual_tabs(context, mobile):
    pages = [context.new_page(), context.new_page()]
    panels = [open_lesson(open_catalog(page, mobile), 'Angles & Measurement', RADIAN) for page in pages]
    panels[0].get_by_role('checkbox', name='Read 1×', exact=True).click()
    expect(panels[1].get_by_role('checkbox', name='Read 1×', exact=True)).to_be_checked()
    panels[1].get_by_role('checkbox', name='Needs Review', exact=True).click()
    expect(panels[0].get_by_role('checkbox', name='Needs Review', exact=True)).to_be_checked()
    record = saved(pages[1], MANUAL)['records'][RADIAN]
    assert record['reviewCount'] == 1 and record['needsReview'], record
    for page in pages:
        page.close()


def begin_check(page, mobile, topic):
    module = open_catalog(page, mobile)
    button(module, 'Open ' + topic).click()
    module.get_by_text('Independent topic check & skill progress', exact=True).click()
    panel = module.locator('details').filter(has_text='Independent topic check & skill progress')
    panel.get_by_role('checkbox').check()
    button(panel, 'Start independent check').click()
    return panel


def submit_check(panel, answers):
    for index, answer in enumerate(answers):
        panel.get_by_role('radio', name=answer, exact=True).check()
        button(panel, 'Next' if index < len(answers) - 1 else 'Submit check').click()
    expect(panel.get_by_role('status').filter(has_text='Saved check · 3/3 correct')).to_be_visible()


def check_assessment_tabs_and_recheck(context, mobile):
    angles, triangles = context.new_page(), context.new_page()
    origin = datetime(2026, 12, 28, 12, tzinfo=timezone.utc)
    angles.clock.install(time=origin)
    angle_check = begin_check(angles, mobile, 'Angles & Measurement')
    triangle_check = begin_check(triangles, mobile, 'Right-Triangle Trigonometry')
    angles.clock.set_fixed_time(origin + timedelta(hours=25))
    submit_check(angle_check, ['610°', '3/4', '2.1π m/s'])
    button(angle_check, 'Back to skill progress').click()
    expect(angle_check.get_by_text(re.compile(r'The recheck opens'))).to_be_visible()
    expect(button(angle_check, 'Start independent check')).to_have_count(0)
    submit_check(triangle_check, ['15', '25/7', 'arctan(3/10)'])
    for page in (angles, triangles):
        history = saved(page, TESTS)
        assert {row['topicIds'][0] for row in history} == {'trig-angles', 'trig-right-triangles'}, history
        page.close()


def check_practice_and_history(context, mobile):
    page = context.new_page()
    module = open_catalog(page, mobile)
    panel = open_lesson(module, 'Angles & Measurement', RADIAN)
    panel.get_by_role('tab', name='Practice', exact=True).click()
    button(panel, 'Practice 8 mapped questions →').click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_text(re.compile(r'^8 matching of '))).to_be_visible()
    button(library, 'Start first pass').click()
    library.get_by_role('radio').first.check()
    button(library, 'Submit Answer').first.click()
    expect(library.get_by_text(re.compile(r'^guided session · 1/'))).to_be_visible()

    module = open_catalog(page, mobile)
    before = saved(page, DAILY)['completedQuestionsToday']
    button(module, '5-question timed challenge').click()
    button(page, 'Begin timed challenge').click()
    button(page, 'Finish & see results').click()
    expect(page.get_by_role('status').filter(has_text='Score saved to Test History')).to_be_visible()
    result = saved(page, TESTS)[0]
    assert result['unanswered'] == result['questions'] == 5
    assert saved(page, DAILY)['completedQuestionsToday'] == before
    button(page, 'View Test History').click()
    expect(page.get_by_role('heading', name=re.compile(r'Trigonometry · 5-question timed challenge'))).to_be_visible()
    names = {entry['id']: entry['title'] for group in CURRICULUM['topics'] for entry in group['subtopics']}
    for topic_id in result['topicIds']:
        expect(page.get_by_text(names[topic_id], exact=True).first).to_be_visible()
        expect(page.get_by_text(topic_id, exact=True)).to_have_count(0)
    page.close()


def check_subject_timed_practice(context, mobile):
    page = context.new_page()
    module = open_catalog(page, mobile)
    button(module, 'Subject timed practice').click()
    page.get_by_role('button', name=re.compile('^START TIMED PRACTICE', re.IGNORECASE)).click()
    button(page, 'Finish & Submit').click()
    button(page, 'Submit & View Results').click()
    save = button(page, 'Save Practice Result to Test History')
    save.click()
    page.wait_for_function('key => JSON.parse(localStorage.getItem(key) ?? "[]").some(record => record.subjectId === "subj-math-trig" && record.questions === 10)', arg=TESTS)
    record = next(row for row in saved(page, TESTS) if row.get('subjectId') == 'subj-math-trig' and row['questions'] == 10)
    assert record['unanswered'] == 10, record
    page.close()


def run(mobile):
    with sync_playwright() as playwright:
        executable = os.getenv('CHROMIUM_PATH')
        browser = playwright.chromium.launch(**({'executable_path': executable} if executable else {'channel': 'chrome'}))
        context = browser.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
                                      is_mobile=mobile, has_touch=mobile)
        check_manual_tabs(context, mobile)
        check_assessment_tabs_and_recheck(context, mobile)
        check_practice_and_history(context, mobile)
        check_subject_timed_practice(context, mobile)
        context.close()
        context = browser.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
                                      is_mobile=mobile, has_touch=mobile)
        check_all_sections(context, mobile)
        browser.close()
    print('PASS', 'mobile' if mobile else 'desktop', '306 sections, scoped and timed practice, history, cross-tab saves and delayed rechecks', flush=True)


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(run, [False, True]))
