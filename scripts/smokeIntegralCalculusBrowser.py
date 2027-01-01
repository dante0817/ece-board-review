"""Integral Calculus acceptance against a running app with isolated learner stores."""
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
UNIT_BY_TOPIC = {lesson['id']: lesson['moduleId'] for lesson in LESSONS if lesson['id'].startswith('ic')}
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
            'button', name=re.compile('Integral Calculus')).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-integral-calculus').click()
    module = page.locator('#integral-calculus-app-screen')
    expect(module.get_by_role('heading', name='Integral Calculus', exact=True)).to_be_visible()
    return module


def open_lesson(module, topic):
    unit = module.locator('#ic-module-' + UNIT_BY_TOPIC[topic])
    if unit.get_attribute('aria-expanded') == 'false':
        unit.click()
    module.locator('#ic-lesson-' + topic).click()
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
            if topic in ('ic01-04', 'ic02-04') and title in SECTIONS[2:]:
                if title == SECTIONS[-1]:
                    button(reader, 'Show answer').click()
                rendered_log = reader.locator('article .katex annotation').filter(has_text=re.compile(r'\\ln\\lvert'))
                expect(rendered_log.first).to_be_attached()
            if title != SECTIONS[-1]:
                button(reader, 'Next section').click()
        if topic == 'ic04-02':
            expect(reader.get_by_text('region 0≤y≤x, 0≤x≤3', exact=False)).to_be_visible()
            button(reader, 'Show answer').click()
            expect(reader.get_by_text('9π cubic units.', exact=False)).to_be_visible()
        if topic == 'ic01-09':
            expect(reader.get_by_text('t measured in seconds', exact=False)).to_be_visible()
        button(module, 'All Integral Calculus lessons').click()

    button(module, 'Formulas').click()
    panel = module.locator('#calculus-formulas-panel')
    expect(panel.locator('.katex')).to_have_count(45)
    expect(panel.locator('.katex-error, span.font-mono.text-rose-700[title]')).to_have_count(0)
    for title, text in [
        ('Changing the order of integration', 'verify the hypotheses for changing order'),
        ('Comparison for improper integrals', 'Riemann integrable on every finite interval'),
        ('Comparison tests for positive tails', 'check convergence before a separately'),
        ('Hydrostatic pressure and force', 'use strip thickness along the plate'),
        ('Inverse-trigonometric integral formulas', 'arcsine antiderivative applies on −a<x<a'),
    ]:
        card = panel.locator('article').filter(has=page.get_by_role('heading', name=title, exact=True))
        expect(card.get_by_text(text, exact=False)).to_be_visible()
    for title, commands in [
        ('Inverse-trigonometric integral formulas', (r'\arctan', r'\arcsin')),
        ('Trigonometric substitution for radicals', (r'\sin', r'\tan', r'\sec')),
    ]:
        card = panel.locator('article').filter(has=page.get_by_role('heading', name=title, exact=True))
        source = card.locator('.katex annotation').text_content()
        assert all(command in source for command in commands), source
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')
    assert not errors, errors

    button(module, 'Explore').click()
    for action, count in [('Home', 2), ('End', 48)]:
        module.get_by_role('slider').press(action)
        figure = module.get_by_role('img', name=re.compile(f'using {count} rectangles'))
        expect(figure.locator('rect')).to_have_count(count)
        heights = figure.locator('rect').evaluate_all(
            '(rectangles) => rectangles.map(rect => Number(rect.getAttribute("height")) / 150)')
        assert all(abs(height - ((index + 1) / count)**2) < 1e-12 for index, height in enumerate(heights))
        total = sum(heights) / count
        assert total > 1/3
        expect(module.get_by_text(f'Sum: {total:.6f} · Exact integral: 0.333333')).to_be_visible()


def check_practice(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'ic01-02')
    expect(native.get_by_role('radio').first).to_have_attribute('name', 'calculus-ic01-q027')
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    native.get_by_role('radio', name=re.compile(r'^[A-D]\.\s*8$')).check()
    button(native, 'Check answer').click()
    expect(native.get_by_text('Correct · 8', exact=True)).to_be_visible()
    expect(native.get_by_role('alert')).to_contain_text('could not be saved')
    assert page.evaluate('key => localStorage.getItem(key)', PRACTICE) == '{invalid'
    page.evaluate('key => localStorage.removeItem(key)', PRACTICE)
    button(native, 'Retry saving answer').click()
    expect(native.get_by_role('alert')).to_have_count(0)
    key = 'math-module:integral-calculus:ic01-q027'
    assert load(page, PRACTICE)['nativeAttempts'][key]['correct']

    supplemental = module.locator('details').filter(has_text='PRC-aligned practice')
    supplemental.locator('summary').click()
    previous = page.evaluate('key => localStorage.getItem(key)', PRACTICE)
    page.evaluate('key => localStorage.setItem(key, "{invalid")', PRACTICE)
    supplemental.get_by_role('radio').first.check()
    item_id = supplemental.get_by_role('radio').first.get_attribute('name')
    button(supplemental, 'Check answer').click()
    expect(supplemental.get_by_role('alert')).to_contain_text('could not be saved')
    page.evaluate('([key,value]) => localStorage.setItem(key,value)', [PRACTICE, previous])
    button(supplemental, 'Retry saving answer').click()
    expect(supplemental.get_by_role('alert')).to_have_count(0)
    saved = load(page, PRACTICE)['nativeAttempts']
    assert key in saved and 'math-module:integral-calculus:' + item_id in saved

    button(native, 'Show all module questions').click()
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name='Module IC01', exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^15 matching of 15 questions'))).to_be_visible()
    button(library, 'Show all subject questions').click()
    expect(library.get_by_text(re.compile(r'^80 matching of 80 questions'))).to_be_visible()
    module = open_module(page, mobile)
    practice_from_lesson(module, 'ic01-02')
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_text(re.compile(r'^2 matching of 80 questions'))).to_be_visible()
    button(library, 'Start first pass').click()
    library.get_by_role('radio').first.check()
    button(library, 'Submit Answer').first.click()
    expect(library.get_by_text(re.compile(r'^guided session · 1/'))).to_be_visible()

    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'ic01-09')
    for question_id in ('ic01-q035', 'ic01-q038'):
        expect(native.get_by_role('radio').first).to_have_attribute('name', 'calculus-' + question_id)
        expect(native.get_by_role('heading', name=re.compile('t measured in seconds'))).to_be_visible()
        if question_id == 'ic01-q035':
            button(native, 'Next').click()


def check_tracking(context, mobile):
    tabs = [context.new_page(), context.new_page()]
    modules = [open_module(page, mobile) for page in tabs]
    reader = open_lesson(modules[0], 'ic01-01')
    tracker = reader.get_by_role('region', name=re.compile('My manual study tracker: Concept'))
    tracker.get_by_role('checkbox', name='Read 1 time', exact=True).click()
    expect(modules[1].get_by_text('1 / 45', exact=True)).to_be_visible()
    button(modules[0], 'All Integral Calculus lessons').click()
    expect(modules[0].get_by_text('1 / 45', exact=True)).to_be_visible()
    expect(modules[0].locator('#ic-lesson-ic01-01')).to_contain_text('Studied')


def start_check(panel, page):
    panel.get_by_role('checkbox').check()
    button(panel, 'Start independent check').click()
    dialog = page.get_by_role('dialog', name=re.compile('independent check'))
    expect(dialog).to_be_visible()
    return dialog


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
    dialog = start_check(panel, page)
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

    open_lesson(module, 'ic03-04')
    button(panel, 'Lesson checks').click()
    dialog = start_check(panel, page)
    dialog.get_by_role('radio', name='It converges.', exact=True).check()
    button(dialog, 'Next').click()
    expect(dialog.get_by_text('Riemann integrable on each finite interval', exact=False)).to_be_visible()
    dialog.get_by_role('radio', name='It diverges to +∞.', exact=True).check()
    button(dialog, 'Next').click()
    dialog.get_by_role('radio', name='No conclusion about convergence.', exact=True).check()
    button(dialog, 'Submit check').click()
    expect(panel.get_by_role('status').filter(has_text='Saved check · 3/3 correct')).to_be_visible()

    for form in ('set-1', 'set-2'):
        module = open_module(page, mobile)
        button(module, 'Subject timed practice').click()
        page.get_by_label('Timed practice set').select_option(form)
        page.get_by_role('button', name=re.compile('^START TIMED PRACTICE', re.I)).click()
        button(page, 'Finish & Submit').click()
        button(page, 'Submit & View Results').click()
        button(page, 'Save Practice Result to Test History').click()
        page.wait_for_function('''([key,n]) => JSON.parse(localStorage.getItem(key)??'[]')
          .filter(r=>r.subjectId==='math-timed:integral-calculus' && r.questions===10 && r.unanswered===10).length===n''',
                               arg=[TESTS, int(form[-1])])


def check_challenges(context, mobile):
    page = context.new_page()
    for preset, number, feedback in [
        ('ic-integral-foundations', 3, 'sample points and widths'),
        ('ic-techniques-convergence', 5, 'Only a right-hand limit is needed.'),
        ('ic-area-multiple-integrals', 5, 'radial factor'),
    ]:
        module = open_module(page, mobile)
        count = (load(page, DAILY) or {}).get('completedQuestionsToday', 0)
        button(module, '5-question timed challenge').click()
        page.get_by_label('Challenge set').select_option(preset)
        button(page, 'Begin timed challenge').click()
        button(page, 'Finish & see results').click()
        expect(page.get_by_role('status').filter(has_text='Score saved to Test History')).to_be_visible()
        button(page.get_by_role('navigation', name='Choose practice question'), f'Question {number}, unanswered').click()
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
            print(f"PASS Integral Calculus {'mobile' if mobile else 'desktop'} {test.__name__}", flush=True)
        finally:
            browser.close()


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as executor:
        tasks = [executor.submit(run, test, mobile) for test in
                 (check_reader, check_practice, check_tracking, check_assessments, check_challenges)
                 for mobile in (False, True)]
        for task in tasks:
            task.result()
