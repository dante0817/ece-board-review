"""Analytic Geometry browser acceptance against a running app and isolated learner stores."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('BSECE_SMOKE_URL', 'http://127.0.0.1:3000')
LESSONS = json.loads((Path(__file__).resolve().parents[1] / 'src/features/analytic-geometry/analyticLessons.json').read_text(encoding='utf-8'))
UNIT_BY_TOPIC = {lesson['topic_id']: lesson['unit_id'] for lesson in LESSONS}
MANUAL = 'ece_manual_learn_tracking_v1'
PRACTICE = 'ece_practice_engine_v1'
TESTS = 'ece_board_review_tests_v3'
DAILY = 'ece_board_review_daily_v3'
LEGACY = {'reviewCount': 2, 'selfStatus': 'studying', 'needsReview': False,
          'lastReviewedAt': '2026-10-01T09:00:00.000Z', 'updatedAt': '2026-10-01T09:00:00.000Z'}


def button(scope, name):
    return scope.get_by_role('button', name=name, exact=True)


def load(page, key):
    return page.evaluate('key => JSON.parse(localStorage.getItem(key))', key)


def open_module(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Geometry Plane')).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-geometry').click()
    page.locator('#btn-geometry-analytic-geometry').click()
    module = page.locator('#analytic-geometry-app-screen')
    expect(module.get_by_role('heading', name='Analytic Geometry', exact=True)).to_be_visible()
    return module


def open_lesson(module, topic):
    unit = module.locator('#analytic-module-' + UNIT_BY_TOPIC[topic])
    if unit.get_attribute('aria-expanded') == 'false':
        unit.click()
    module.locator('#analytic-lesson-' + topic).click()
    return module.locator('.mobile-reader-frame')


def check_diagram(figure, topic):
    figure.evaluate('''(svg, topic) => {
      const verify = (condition, description) => {
        if (!condition) throw new Error(topic + ': ' + description);
      };
      const coords = (node, ...names) => names.map(name => node[name].baseVal.value);
      const lines = [...svg.querySelectorAll('g[aria-label] line')].map(line => coords(line, 'x1', 'y1', 'x2', 'y2'));
      const vector = ([x1,y1,x2,y2]) => [x2-x1,y2-y1];
      const dot = ([a,b],[c,d]) => a*c+b*d;
      if (topic === 'GEO-083' || topic === 'GEO-095') {
        const [first, second] = lines;
        verify(dot(vector(first), vector(second)) === 0, 'axes or lines must meet at right angles');
        if (topic === 'GEO-095') {
          const midpoint = ([a,b,c,d]) => [(a+c)/2,(b+d)/2];
          verify(midpoint(first).join() === '140,110' && midpoint(second).join() === '140,110',
            'rotation must keep both axes through the original origin');
          verify(Math.hypot(...vector(first)) === Math.hypot(...vector(second)), 'axis scales must agree');
        }
      } else if (topic === 'GEO-090') {
        const [radius, tangent] = lines;
        const [cx, cy, r] = coords(svg.querySelector('g[aria-label] circle'), 'cx', 'cy', 'r');
        verify(radius[0] === cx && radius[1] === cy && Math.hypot(...vector(radius)) === r,
          'radius must join the center to the circle');
        verify(dot(vector(radius), vector(tangent)) === 0 &&
          tangent[0] === radius[2] && tangent[1] < radius[3] && radius[3] < tangent[3],
          'tangent must pass through the contact point perpendicular to the radius');
      } else if (topic === 'GEO-091') {
        const [vertex, focus] = [...svg.querySelectorAll('g[aria-label] circle')].map(c => coords(c, 'cx', 'cy'));
        const [directrix] = lines;
        const curve = svg.querySelector('g[aria-label] path');
        verify(focus[0] > vertex[0] && focus[1] === vertex[1] &&
          (focus[0]+directrix[0])/2 === vertex[0] && directrix[0] === directrix[2],
          'focus and directrix must lie on opposite sides of the vertex');
        for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
          const point = curve.getPointAtLength(curve.getTotalLength()*fraction);
          verify(Math.abs(Math.hypot(point.x-focus[0], point.y-focus[1]) -
            Math.abs(point.x-directrix[0])) < 0.5, 'parabola points must be equidistant from focus and directrix');
        }
      } else {
        const [u,v,sum] = lines.map(vector);
        verify(lines.every(line => line[0] === lines[0][0] && line[1] === lines[0][1]),
          'all three vectors must share a tail');
        verify(sum[0] === u[0]+v[0] && sum[1] === u[1]+v[1], 'drawn components must add to the resultant');
      }
    }''', topic)


def check_reader(context, mobile):
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    module = open_module(page, mobile)
    expect(module.get_by_text('27 lessons', exact=True)).to_be_visible()
    expect(module.get_by_text('54 practice questions', exact=True)).to_be_visible()
    for topic in UNIT_BY_TOPIC:
        reader = open_lesson(module, topic)
        for title in ('Concepts and rules', 'Worked examples', 'Apply and check'):
            expect(reader.locator('article h2')).to_have_text(title)
            expect(reader.locator('.katex-error, span.font-mono.text-rose-700[title]')).to_have_count(0)
            if title != 'Apply and check':
                button(reader, 'Next section').click()
        if topic in ('GEO-083', 'GEO-090', 'GEO-091', 'GEO-095', 'GEO-098', 'GEO-099'):
            check_diagram(module.get_by_role('img', name=re.compile(f'figure for topic {topic}')), topic)
        button(module, 'Back to Analytic Geometry topics').click()
    module.get_by_role('tab', name='Formula library').click()
    expect(module.locator('[role=tabpanel] .katex')).to_have_count(44)
    expect(module.locator('.katex-error')).to_have_count(0)
    expect(module.get_by_text('direction vector (a,b) must be nonzero', exact=False)).to_be_visible()
    expect(module.get_by_text('At the origin, r=0 and any angle', exact=False)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')
    assert not errors, errors


def check_practice(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    reader = open_lesson(module, 'GEO-079')
    button(reader, 'Next section').click()
    button(reader, 'Next section').click()
    button(reader, 'Practice this topic').click()
    native = module.locator('#analytic-geometry-practice-panel')
    topic = native.get_by_label('Analytic topic')
    expect(topic).to_have_value('GEO-079')
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    native.get_by_role('group', name='Select an answer').get_by_role('button', name=re.compile(r'^[A-D]\.\s*5$')).click()
    expect(native.get_by_text('1 attempted · 1 correct · 100%')).to_be_visible()
    expect(native.get_by_role('alert')).to_contain_text('could not be saved')
    button(native, 'Retry saving answer').click()
    assert page.evaluate('key => localStorage.getItem(key)', PRACTICE) == '{invalid'
    expect(native.get_by_role('alert')).to_be_visible()
    page.evaluate('key => localStorage.removeItem(key)', PRACTICE)
    button(native, 'Retry saving answer').click()
    expect(native.get_by_role('alert')).to_have_count(0)
    assert load(page, PRACTICE)['nativeAttempts']['math-module:analytic-geometry:AG-Q079-01']['correct']

    topic.select_option('all')
    expect(native.get_by_text(re.compile(r'^54 matching questions'))).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_text(re.compile(r'^54 matching of 54 questions'))).to_be_visible()

    module = open_module(page, mobile)
    module.get_by_role('tab', name='Practice questions').click()
    topic.select_option('GEO-080')
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_text(re.compile(r'^2 matching of 54 questions'))).to_be_visible()
    expect(library.get_by_role('heading', name='Distance and midpoint in 2D', exact=True)).to_be_visible()
    button(library, 'Start first pass').click()
    library.get_by_role('radio').first.check()
    button(library, 'Submit Answer').first.click()
    expect(library.get_by_text(re.compile(r'^guided session · 1/'))).to_be_visible()


def start_check(panel, page):
    panel.get_by_role('checkbox').check()
    button(panel, 'Start independent check').click()
    dialog = page.get_by_role('dialog', name=re.compile('independent check'))
    expect(dialog).to_be_visible()
    return dialog


def submit_check(dialog, answers):
    for index, answer in enumerate(answers):
        dialog.get_by_role('radio', name=answer, exact=True).check()
        button(dialog, 'Next' if index < len(answers)-1 else 'Submit check').click()


def check_assessments(context, mobile):
    page = context.new_page()
    origin = datetime(2026, 12, 28, 10, tzinfo=timezone.utc)
    page.clock.install(time=origin)
    page.clock.set_fixed_time(origin)
    module = open_module(page, mobile)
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
    expect(aids).to_have_count(0)
    submitted = origin + timedelta(hours=25)
    page.clock.set_fixed_time(submitted)
    submit_check(dialog, ['13', '(10, 7)', '14'])
    expect(panel.get_by_role('status').filter(has_text='Saved check · 3/3 correct')).to_be_visible()
    expect(aids).to_be_visible()
    progress.get_by_label('Progress filter').select_option('Assessed')
    expect(progress.get_by_text(re.compile(r'Developing .*Recheck opens'))).to_be_visible()
    assert load(page, TESTS)[0]['completedAt'] == submitted.isoformat(timespec='milliseconds').replace('+00:00', 'Z')
    button(panel, 'Back to skill progress').click()
    expect(button(panel, 'Start independent check')).to_have_count(0)
    page.clock.set_fixed_time(submitted + timedelta(hours=24))
    button(module, 'Skill checks & progress').click()
    button(module, 'Skill checks & progress').click()
    dialog = start_check(panel, page)
    submit_check(dialog, ['17', '(-11, 2)', '8'])
    expect(panel.locator('p[aria-live]')).to_contain_text('Consistent (self-attested)')

    open_lesson(module, 'GEO-095')
    if button(module, 'Skill checks & progress').get_attribute('aria-expanded') == 'false':
        button(module, 'Skill checks & progress').click()
    button(panel, 'Lesson checks').click()
    dialog = start_check(panel, page)
    expect(dialog.get_by_text('Keep both axis directions and unit lengths unchanged.', exact=False)).to_be_visible()
    dialog.get_by_role('radio', name='(3, 6)', exact=True).check()
    button(dialog, 'Next').click()
    for action in ('Next', 'Submit check'):
        dialog.get_by_role('radio').first.check()
        button(dialog, action).click()
    expect(panel.get_by_role('status').filter(has_text='Saved check')).to_be_visible()
    result = next(record for record in load(page, TESTS) if 'GEO-095' in record['topicIds'])
    translation = next(item for item in result['itemResults'] if item['questionId'] == 'GEO-095:translate-to-new-origin:v1')
    assert translation['selectedOptionId'] == translation['correctOptionId']

    for form in ('set-1', 'set-2'):
        module = open_module(page, mobile)
        button(module, 'Subject timed practice').click()
        page.get_by_label('Timed practice set').select_option(form)
        page.get_by_role('button', name=re.compile('^START TIMED PRACTICE', re.I)).click()
        button(page, 'Finish & Submit').click()
        button(page, 'Submit & View Results').click()
        button(page, 'Save Practice Result to Test History').click()
        page.wait_for_function('''([key,n]) => JSON.parse(localStorage.getItem(key)??'[]')
          .filter(r=>r.subjectId==='math-timed:analytic-geometry' && r.questions===10 && r.unanswered===10).length===n''',
                               arg=[TESTS, int(form[-1])])
    page.get_by_role('button', name=re.compile('^Recorded Tests')).click()
    expect(page.get_by_text('Distances and segment coordinates', exact=True).first).to_be_visible()


def check_tracking_and_challenges(context, mobile):
    tabs = [context.new_page(), context.new_page()]
    tabs[0].goto(BASE, wait_until='domcontentloaded')
    legacy = {'geo-plane-001': LEGACY, 'geo-solid-036': LEGACY}
    tabs[0].evaluate('([key,value]) => localStorage.setItem(key, JSON.stringify(value))',
                     [MANUAL, {'schemaVersion': 1, 'records': legacy}])
    trackers = []
    for page in tabs:
        module = open_module(page, mobile)
        open_lesson(module, 'GEO-079')
        trackers.append(module.get_by_role('region', name=re.compile('Analytic Geometry topic · self-reported status')))
    trackers[0].get_by_role('checkbox', name='Read 1 time', exact=True).click()
    expect(trackers[1].get_by_role('checkbox', name='Read 1 time', exact=True)).to_be_checked()
    trackers[1].get_by_role('checkbox', name='Needs Review (manual)', exact=True).click()
    expect(trackers[0].get_by_role('checkbox', name='Needs Review (manual)', exact=True)).to_be_checked()
    page = tabs[0]
    for id, record in legacy.items():
        assert load(page, MANUAL)['records'][id] == record
    for branch in ('plane-geometry', 'solid-mensuration'):
        button(page.locator('#analytic-geometry-app-screen'), 'Back to Geometry').click()
        page.locator(f'#btn-geometry-{branch}').click()
        module = page.locator(f'#{branch}-app-screen')
        expect(module).to_be_visible()
        button(module, 'Back to Geometry').click()
        page.locator('#btn-geometry-analytic-geometry').click()

    for preset, feedback in [
        ('analytic-coordinates-lines', {1: 'reverses the sign of x', 4: 'Set x=0'}),
        ('analytic-circles-conics', {1: 'already in standard form', 2: 'center C to the point of tangency T',
                                  4: 'center-to-focus distance', 5: 'positive squared term'}),
        ('analytic-polar-vectors-space', {1: 'zero for every angle', 2: 'same value of t', 3: 'zero dot product',
                                        4: 'coefficients of x, y, and z', 5: 'read the center'}),
    ]:
        module = open_module(page, mobile)
        count = (load(page, DAILY) or {}).get('completedQuestionsToday', 0)
        button(module, '5-question timed challenge').click()
        page.get_by_label('Challenge set').select_option(preset)
        button(page, 'Begin timed challenge').click()
        button(page, 'Finish & see results').click()
        expect(page.get_by_role('status').filter(has_text='Score saved to Test History')).to_be_visible()
        nav = page.get_by_role('navigation', name='Choose practice question')
        for number, text in feedback.items():
            button(nav, f'Question {number}, unanswered').click()
            expect(page.locator('p').filter(has_text='Calculator check and common trap')).to_contain_text(text)
        assert (load(page, DAILY) or {}).get('completedQuestionsToday', 0) == count


def run(test, mobile):
    with sync_playwright() as pw:
        path = os.getenv('CHROMIUM_PATH')
        browser = pw.chromium.launch(**({'executable_path': path} if path else {}))
        context = browser.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 900},
                                      is_mobile=mobile, has_touch=mobile)
        try:
            test(context, mobile)
            print(f"PASS Analytic Geometry {'mobile' if mobile else 'desktop'} {test.__name__}", flush=True)
        finally:
            browser.close()


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as pool:
        tasks = [pool.submit(run, test, mobile) for test in
                 (check_reader, check_practice, check_assessments, check_tracking_and_challenges)
                 for mobile in (False, True)]
        for task in tasks:
            task.result()
