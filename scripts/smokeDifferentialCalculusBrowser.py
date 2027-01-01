"""Differential Calculus acceptance against a running app with isolated learner stores."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('BSECE_SMOKE_URL', 'http://127.0.0.1:3000')
DATA = Path(__file__).resolve().parents[1] / 'src/features/calculus'
LESSONS = json.loads((DATA / 'calculusLessons.json').read_text(encoding='utf-8'))
UNIT_BY_TOPIC = {lesson['id']: lesson['moduleId'] for lesson in LESSONS if lesson['id'].startswith('dc')}
PRACTICE = 'ece_practice_engine_v1'
TESTS = 'ece_board_review_tests_v3'
DAILY = 'ece_board_review_daily_v3'
SECTIONS = ('Concept, formulas and conditions', 'Understand and choose the method', 'Guided worked example',
            'Application, ungraded checkpoint and editorial status')


def button(scope, name):
    return scope.get_by_role('button', name=name, exact=True)


def load(page, key):
    return page.evaluate('key => JSON.parse(localStorage.getItem(key))', key)


def open_module(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('region', name='Mathematics quick access').get_by_role(
            'button', name=re.compile('Differential Calculus')).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-differential-calculus').click()
    module = page.locator('#differential-calculus-app-screen')
    expect(module.get_by_role('heading', name='Differential Calculus', exact=True)).to_be_visible()
    return module


def open_lesson(module, topic):
    unit = module.locator('#dc-module-' + UNIT_BY_TOPIC[topic])
    if unit.get_attribute('aria-expanded') == 'false':
        unit.click()
    module.locator('#dc-lesson-' + topic).click()
    return module.locator('.mobile-reader-frame')


def practice_from_lesson(module, topic):
    reader = open_lesson(module, topic)
    expect(reader.locator('article h2')).to_be_visible()
    next_section = button(reader, 'Next section')
    for _ in SECTIONS[:-1]:
        if not next_section.is_visible():
            break
        next_section.click()
    button(reader, 'Practice this topic').click()
    return module.locator('#calculus-practice-panel')


def check_reader(context, mobile):
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    module = open_module(page, mobile)
    for topic in UNIT_BY_TOPIC:
        reader = open_lesson(module, topic)
        for title in SECTIONS:
            expect(reader.locator('article h2')).to_have_text(title)
            expect(reader.locator('.katex-error, span.font-mono.text-rose-700[title]')).to_have_count(0)
            if topic == 'dc04-07' and title == 'Guided worked example':
                expect(reader.get_by_text('where t is time in seconds', exact=False)).to_be_visible()
            if title != SECTIONS[-1]:
                button(reader, 'Next section').click()
        button(module, 'All Differential Calculus lessons').click()

    button(module, 'Formulas').click()
    formulas = module.locator('#calculus-formulas-panel')
    expect(formulas.locator('.katex')).to_have_count(45)
    expect(formulas.locator('.katex-error')).to_have_count(0)
    for title, condition in [
        ('Continuity and piecewise functions', 'only the side within the domain at an endpoint'),
        ('Concavity and inflection', 'Check the sign throughout an interval'),
        ('Directional derivatives and gradient', 'Require differentiability at the point'),
    ]:
        card = formulas.locator('article').filter(has=page.get_by_role('heading', name=title, exact=True))
        expect(card.get_by_text(condition, exact=False)).to_be_visible()
    rules = formulas.locator('article').filter(
        has=page.get_by_role('heading', name='Product, quotient and chain rules', exact=True))
    assert 'u\'v-uv\'' in rules.locator('annotation').text_content()
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')
    assert not errors, errors

    button(module, 'Explore').click()
    for action, value in [('Home', '2.05'), ('End', '3.50')]:
        module.get_by_role('slider').press(action)
        expect(module.get_by_text(f'Secant slope: {value} · Tangent slope: 2.00')).to_be_visible()
        error = module.get_by_role('img', name=re.compile('Parabola')).evaluate('''svg => {
            const line = svg.querySelector('path[stroke="#dc2626"]');
            const a = line.getPointAtLength(0), b = line.getPointAtLength(line.getTotalLength());
            return Math.max(...[...svg.querySelectorAll('circle')].map(point =>
                Math.abs((b.x-a.x)*(point.cy.baseVal.value-a.y)-(b.y-a.y)*(point.cx.baseVal.value-a.x))
                / Math.hypot(b.x-a.x,b.y-a.y)));
        }''')
        assert error < 1e-4, error


def check_practice(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'dc01-02')
    expect(native.get_by_role('radio').first).to_have_attribute('name', 'calculus-dc01-q002')
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    native.get_by_role('radio', name=re.compile(r'^[A-D]\.\s*10$')).check()
    button(native, 'Check answer').click()
    expect(native.get_by_text('Correct · 10', exact=True)).to_be_visible()
    expect(native.get_by_role('alert')).to_contain_text('could not be saved')
    button(native, 'Retry saving answer').click()
    assert page.evaluate('key => localStorage.getItem(key)', PRACTICE) == '{invalid'
    expect(native.get_by_role('alert')).to_be_visible()
    page.evaluate('key => localStorage.removeItem(key)', PRACTICE)
    button(native, 'Retry saving answer').click()
    expect(native.get_by_role('alert')).to_have_count(0)
    key = 'math-module:differential-calculus:dc01-q002'
    assert load(page, PRACTICE)['nativeAttempts'][key]['correct']

    supplemental = module.locator('details').filter(has_text='PRC-aligned practice')
    supplemental.locator('summary').click()
    old = page.evaluate('key => localStorage.getItem(key)', PRACTICE)
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    supplemental.get_by_role('radio').first.check()
    item_id = supplemental.get_by_role('radio').first.get_attribute('name')
    button(supplemental, 'Check answer').click()
    expect(supplemental.get_by_role('alert')).to_contain_text('could not be saved')
    assert page.evaluate('key => localStorage.getItem(key)', PRACTICE) == '{invalid'
    page.evaluate('([key,old]) => localStorage.setItem(key, old)', [PRACTICE, old])
    button(supplemental, 'Retry saving answer').click()
    expect(supplemental.get_by_role('alert')).to_have_count(0)
    saved = load(page, PRACTICE)['nativeAttempts']
    assert key in saved and 'math-module:differential-calculus:' + item_id in saved

    button(native, 'Show all module questions').click()
    expect(native.get_by_text('Question 1 of 13', exact=True)).to_be_visible()
    native.get_by_label('Filter by module').select_option('all')
    expect(native.get_by_text('Question 1 of 65', exact=True)).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_text(re.compile(r'^80 matching of 80 questions'))).to_be_visible()

    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'dc01-02')
    button(native, 'Show all module questions').click()
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_role('heading', name='Module DC01', exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^15 matching of 15 questions'))).to_be_visible()
    expect(button(library, 'Start first pass')).to_be_enabled()
    button(library, 'Show all subject questions').click()
    expect(library.get_by_text(re.compile(r'^80 matching of 80 questions'))).to_be_visible()

    module = open_module(page, mobile)
    practice_from_lesson(module, 'dc01-02')
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_text(re.compile(r'^1 matching of 80 questions'))).to_be_visible()
    button(library, 'Start first pass').click()
    library.get_by_role('radio').first.check()
    button(library, 'Submit Answer').first.click()
    expect(library.get_by_text(re.compile(r'^guided session · 1/'))).to_be_visible()


def check_tracking(context, mobile):
    tabs = [context.new_page(), context.new_page()]
    modules = [open_module(page, mobile) for page in tabs]
    reader = open_lesson(modules[0], 'dc01-01')
    tracker = reader.get_by_role('region', name=re.compile('My manual study tracker: Concept'))
    tracker.get_by_role('checkbox', name='Read 1 time', exact=True).click()
    expect(modules[1].get_by_text('1 / 45', exact=True)).to_be_visible()
    button(modules[0], 'All Differential Calculus lessons').click()
    expect(modules[0].get_by_text('1 / 45', exact=True)).to_be_visible()
    expect(modules[0].locator('#dc-lesson-dc01-01')).to_contain_text('Studied')

    trackers = []
    for module in modules:
        open_lesson(module, 'dc01-02')
        trackers.append(module.get_by_role(
            'region', name='My manual study tracker: Differential Calculus · Algebraic limit techniques', exact=True))
    trackers[0].get_by_role('checkbox', name='Read 1 time', exact=True).click()
    expect(trackers[1].get_by_role('checkbox', name='Read 1 time', exact=True)).to_be_checked()
    button(modules[1], 'All Differential Calculus lessons').click()
    expect(modules[1].get_by_text('2 / 45', exact=True)).to_be_visible()


def start_check(module, page):
    panel = module.get_by_role('region', name='Module skill checks')
    panel.get_by_role('checkbox').check()
    button(panel, 'Start independent check').click()
    dialog = page.get_by_role('dialog', name=re.compile('independent check'))
    expect(dialog).to_be_visible()
    return panel, dialog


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
    panel, dialog = start_check(module, page)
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

    open_lesson(module, 'dc04-07')
    button(panel, 'Lesson checks').click()
    panel, dialog = start_check(module, page)
    expect(dialog.get_by_text('with t in seconds', exact=False)).to_be_visible()
    dialog.get_by_role('radio', name='10', exact=True).check()
    button(dialog, 'Next').click()
    for action in ('Next', 'Submit check'):
        dialog.get_by_role('radio').first.check()
        button(dialog, action).click()
    expect(panel.get_by_role('status').filter(has_text='Saved check')).to_be_visible()
    record = next(record for record in load(page, TESTS) if 'dc04-07' in record['topicIds'])
    speed = next(item for item in record['itemResults'] if item['questionId'] == 'dc04-07:constant-velocity-speed:v1')
    assert speed['selectedOptionId'] == speed['correctOptionId']

    for form in ('set-1', 'set-2'):
        module = open_module(page, mobile)
        button(module, 'Subject timed practice').click()
        page.get_by_label('Timed practice set').select_option(form)
        page.get_by_role('button', name=re.compile('^START TIMED PRACTICE', re.I)).click()
        button(page, 'Finish & Submit').click()
        button(page, 'Submit & View Results').click()
        button(page, 'Save Practice Result to Test History').click()
        page.wait_for_function('''([key,n]) => JSON.parse(localStorage.getItem(key)??'[]')
          .filter(r=>r.subjectId==='math-timed:differential-calculus' && r.questions===10 && r.unanswered===10).length===n''',
                               arg=[TESTS, int(form[-1])])


def check_challenges(context, mobile):
    page = context.new_page()
    for preset, items in [
        ('dc-limits-continuity', {3: 'right-hand limit'}),
        ('dc-derivative-applications', {2: 'outer fifth power'}),
        ('dc-parametric-partial', {3: 'constant curvature', 4: 'already the unit vector'}),
    ]:
        module = open_module(page, mobile)
        count = (load(page, DAILY) or {}).get('completedQuestionsToday', 0)
        button(module, '5-question timed challenge').click()
        page.get_by_label('Challenge set').select_option(preset)
        button(page, 'Begin timed challenge').click()
        button(page, 'Finish & see results').click()
        expect(page.get_by_role('status').filter(has_text='Score saved to Test History')).to_be_visible()
        for number, feedback in items.items():
            button(page.get_by_role('navigation', name='Choose practice question'), f'Question {number}, unanswered').click()
            expect(page.locator('p').filter(has_text='Calculator check and common trap')).to_contain_text(feedback)
        assert (load(page, DAILY) or {}).get('completedQuestionsToday', 0) == count


def run(test, mobile):
    with sync_playwright() as pw:
        path = os.getenv('CHROMIUM_PATH')
        browser = pw.chromium.launch(**({'executable_path': path} if path else {}))
        context = browser.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 900},
                                      is_mobile=mobile, has_touch=mobile)
        try:
            test(context, mobile)
            print(f"PASS Differential Calculus {'mobile' if mobile else 'desktop'} {test.__name__}", flush=True)
        finally:
            browser.close()


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as pool:
        tasks = [pool.submit(run, test, mobile) for test in
                 (check_reader, check_practice, check_tracking, check_assessments, check_challenges)
                 for mobile in (False, True)]
        for task in tasks:
            task.result()
