"""Advanced Engineering Mathematics browser acceptance with isolated learner stores."""

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('BSECE_SMOKE_URL', 'http://127.0.0.1:3000')
DATA = Path(__file__).resolve().parents[1] / 'src/features/advanced-engineering-math'
LESSONS = json.loads((DATA / 'aemLessons.json').read_text(encoding='utf-8'))
UNIT_BY_TOPIC = {lesson['id']: lesson['moduleId'] for lesson in LESSONS}
PRACTICE = 'ece_practice_engine_v1'
TESTS = 'ece_board_review_tests_v3'
DAILY = 'ece_board_review_daily_v3'
DRAFT_SECTIONS = ('Concept and applicability', 'Guided worked example and verification',
                  'Independent checkpoint and references')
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
            'button', name=re.compile('Advanced Engineering Mathematics')).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-advanced-engineering-math').click()
    module = page.locator('#advanced-engineering-math-app-screen')
    expect(module.get_by_role('heading', name='Advanced Engineering Mathematics', exact=True)).to_be_visible(timeout=20000)
    return module


def open_unit(module, unit_id):
    unit = module.locator('#aem-module-' + unit_id)
    if unit.get_attribute('aria-expanded') == 'false':
        unit.click()


def open_lesson(module, topic):
    open_unit(module, UNIT_BY_TOPIC[topic])
    module.locator('#aem-lesson-' + topic).click()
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
    return module.locator('#aem-practice-panel')



AEM_HISTORY = 'ece:aem:practice-history:v1'


def check_reader(context, mobile):
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    module = open_module(page, mobile)
    checkpoint_text = {
        'aem02-05': ('nonnegative Bessel order', 'The nonnegative Bessel order is therefore 2.'),
        'aem03-04': ('piecewise smooth', 'average of the two one-sided limits'),
        'aem06-01': ('forward-difference quotient', 'gives the derivative estimate'),
        'aem06-02': ('centered first-derivative quotient', 'The numerator is'),
        'aem06-03': ('normalized centered second difference', 'Dividing by'),
        'aem07-03': ('stationarity equation f′(x) = 0', 'Newton’s update'),
    }
    assert len(UNIT_BY_TOPIC) == 49
    for topic in UNIT_BY_TOPIC:
        reader = open_lesson(module, topic)
        article = reader.locator('article')
        for index, title in enumerate(DRAFT_SECTIONS):
            expect(article.locator('h2')).to_have_text(title)
            expect(article.locator(RENDER_ERRORS)).to_have_count(0)
            if index < 2:
                button(reader, 'Next section').click()
        if topic in checkpoint_text:
            prompt, explanation = checkpoint_text[topic]
            expect(article).to_contain_text(prompt)
            button(article, 'Show answer').click()
            expect(article).to_contain_text(explanation)
        expect(button(reader, 'Practice this topic')).to_be_visible()
        button(module, 'All Advanced Engineering Mathematics lessons').click()

    button(module, 'Formulas').click()
    panel = module.locator('#aem-formulas-panel')
    expect(panel.locator('article')).to_have_count(49)
    expect(panel.locator('article .overflow-x-auto .katex')).to_have_count(49)
    expect(panel.locator(RENDER_ERRORS)).to_have_count(0)
    assert not panel.locator('article p').evaluate_all('(notes) => notes.some(note => note.textContent.includes("$"))')
    for topic, text in [
        ('AEM02-01', 'Terms tending to zero are necessary'),
        ('AEM05-05', 'Strict row diagonal dominance guarantees convergence'),
        ('AEM06-04', 'the absolute one-panel error is at most'),
        ('AEM06-07', 'A valid error bound gives an upper limit'),
        ('AEM07-04', 'At a stationary point'),
    ]:
        card = panel.locator('article').filter(has=page.get_by_role('heading', name=re.compile(topic)))
        expect(card.get_by_text(text, exact=False)).to_be_visible()
    expect(panel.locator('article p .katex annotation').filter(has_text='|r|<1').first).to_be_attached()
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')
    button(module, 'Review status').click()
    expect(module.get_by_text('0 independently approved AEM exam questions.', exact=False)).to_be_visible()
    assert not errors, errors


def choose_number(panel, value):
    panel.get_by_role('radio', name=re.compile(r'^[A-D]\.\s*' + re.escape(value) + '$')).check()
    button(panel, 'Reveal and check answer').click()


def check_save_recovery(context, mobile):
    first, second = context.new_page(), context.new_page()
    native = practice_from_lesson(open_module(first, mobile), 'aem01-02')
    question_id = 'aem01-02-q01'
    expect(native.get_by_role('radio').first).to_have_attribute('name', 'aem-' + question_id)
    choose_number(native, '12')
    native.get_by_label('Saved mistake review').select_option('unresolved')
    before = load(first, AEM_HISTORY)['questions'][question_id]
    assert before['attempts'] == 1 and not before['lastCorrect']
    button(native, 'Try this question again').click()

    first.evaluate('''key => {
      window.originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) throw new DOMException('Simulated quota limit', 'QuotaExceededError');
        window.originalSetItem.call(this, name, value);
      };
    }''', AEM_HISTORY)
    choose_number(native, '13')
    expect(native.get_by_text('Correct', exact=True)).to_be_visible()
    expect(native.get_by_role('alert')).to_contain_text('could not be saved')
    expect(native.get_by_text('Correct. This question has been removed from the latest-mistakes list.')).to_have_count(0)
    expect(native.get_by_text('1 latest incorrect', exact=False)).to_be_visible()
    expect(native.get_by_role('radio').first).to_have_attribute('name', 'aem-' + question_id)
    button(native, 'Retry saving answers').click()
    assert load(first, AEM_HISTORY)['questions'][question_id] == before

    concurrent = practice_from_lesson(open_module(second, mobile), 'aem01-01')
    concurrent.get_by_role('radio').first.check()
    button(concurrent, 'Reveal and check answer').click()
    first.wait_for_function('key => Boolean(JSON.parse(localStorage.getItem(key)).questions["aem01-01-q01"])',
                            arg=AEM_HISTORY)
    expect(native.get_by_role('alert')).to_be_visible()

    first.evaluate('() => { Storage.prototype.setItem = window.originalSetItem; }')
    button(native, 'Retry saving answers').click()
    expect(native.get_by_role('alert')).to_have_count(0)
    expect(native.get_by_text('Correct. This question has been removed from the latest-mistakes list.')).to_be_visible()
    expect(native.get_by_text('No saved mistakes match these filters.')).to_be_visible()
    history = load(first, AEM_HISTORY)['questions']
    corrected = history[question_id]
    assert corrected['attempts'] == 2 and corrected['correct'] == 1 and corrected['incorrect'] == 1
    assert corrected['lastCorrect'] and history['aem01-01-q01']['attempts'] == 1
    native = practice_from_lesson(open_module(first, mobile), 'aem01-02')
    native.get_by_label('Saved mistake review').select_option('unresolved')
    expect(native.get_by_text('No saved mistakes match these filters.')).to_be_visible()


def check_scope(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'aem01-02')
    expect(native.get_by_text('1 of 2', exact=True)).to_be_visible()
    button(native, 'Show all module questions').click()
    expect(native.get_by_text('1 of 12', exact=True)).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    matching = library.get_by_text(re.compile(r'^\d+ matching of \d+ questions'))
    expect(library.get_by_role('heading', name='Module AEM01', exact=True)).to_be_visible()
    expect(matching).to_have_text(re.compile(r'^14 matching of 14 questions'))

    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'aem01-02')
    native.get_by_label('Select a module').select_option('all')
    expect(native.get_by_text('1 of 98', exact=True)).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    expect(matching).to_have_text(re.compile(r'^113 matching of 113 questions'))

    module = open_module(page, mobile)
    open_unit(module, 'AEM02')
    button(module, 'Practice this module →').click()
    expect(native.get_by_text('1 of 14', exact=True)).to_be_visible()
    button(module, 'First-pass & saved practice').click()
    expect(library.get_by_role('heading', name='Module AEM02', exact=True)).to_be_visible()
    expect(matching).to_have_text(re.compile(r'^16 matching of 16 questions'))

    module = open_module(page, mobile)
    practice_from_lesson(module, 'aem01-02')
    button(module, 'First-pass & saved practice').click()
    expect(matching).to_have_text(re.compile(r'^2 matching of 113 questions'))
    button(library, 'Start first pass').click()
    library.get_by_role('radio').first.check()
    button(library, 'Submit Answer').first.click()
    expect(library.get_by_text(re.compile(r'^guided session · 1/'))).to_be_visible()


def check_numerical_methods(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    native = practice_from_lesson(module, 'aem06-02')
    expect(native.get_by_role('heading', name=re.compile('centered first-derivative quotient'))).to_be_visible()
    radios = native.get_by_role('radio')
    expect(radios).to_have_count(4)
    assert sorted(radios.evaluate_all('(inputs) => inputs.map(input => input.closest("label").querySelector("annotation").textContent)')) == ['0', '1', '2', '4']
    radios.first.focus()
    radios.first.press('ArrowDown')
    expect(radios.nth(1)).to_be_checked()
    choose_number(native, '2')
    expect(native.get_by_text('Correct', exact=True)).to_be_visible()

    button(native, 'Show all module questions').click()
    module.locator('summary').filter(has_text='PRC-aligned practice').click()
    supplemental = module.get_by_role('region', name='Independent practice')
    competency = supplemental.get_by_role('combobox', name='Competency')
    expect(competency).to_have_value('4.5')
    expect(supplemental.get_by_text('Question 1 of 2', exact=True)).to_be_visible()
    expect(supplemental.get_by_role('heading', name=re.compile('Richardson extrapolation'))).to_be_visible()
    supplemental.get_by_role('radio').first.check()
    button(supplemental, 'Check answer').click()
    expect(supplemental.get_by_text(re.compile('^1/2 answered'))).to_be_visible()

    button(module, 'Skill checks & progress').click()
    skill = module.get_by_role('combobox', name='Skill', exact=True)
    expect(skill).to_have_value('AEM06')
    modules = native.get_by_label('Select a module')
    modules.select_option('AEM07')
    expect(skill).to_have_value('AEM07')
    expect(competency).to_have_value('4.5')
    expect(supplemental.get_by_text('Question 1 of 1', exact=True)).to_be_visible()
    expect(supplemental.get_by_role('heading', name=re.compile('unmodified Newton step'))).to_be_visible()
    modules.select_option('AEM05')
    expect(skill).to_have_value('AEM05')
    expect(competency).to_have_value('4.4')
    expect(supplemental.get_by_text('Question 1 of 3', exact=True)).to_be_visible()
    modules.select_option('AEM06')
    expect(supplemental.get_by_text(re.compile('^1/2 answered'))).to_be_visible()
    modules.select_option('all')
    expect(competency).to_have_value('')
    expect(supplemental.get_by_text('Question 1 of 15', exact=True)).to_be_visible()

    module = open_module(page, mobile)
    open_lesson(module, 'aem06-01')
    button(module, 'Study aids').click()
    aids = module.get_by_role('region', name='Subject study aids')
    expect(aids.get_by_role('combobox', name='Formula topic')).to_have_value('aem06-01')
    button(aids, 'My notes').click()
    note = aids.get_by_role('textbox', name='My notes and mnemonics')
    note.fill('Forward quotient draft')
    button(module, 'All Advanced Engineering Mathematics lessons').click()
    open_lesson(module, 'aem07-02')
    expect(aids.get_by_role('combobox', name='Study aids lesson')).to_have_value('aem07-02')
    expect(note).to_have_value('')
    note.fill('Golden-section note')
    button(aids, 'Save notes').click()
    expect(aids.get_by_text('Notes saved.', exact=True)).to_be_visible()
    assert load(page, PRACTICE)['studyNotes'] == {'advanced-engineering-math:aem07-02': 'Golden-section note'}
    button(aids, 'Formula recall').click()
    expect(aids.get_by_role('combobox', name='Formula topic')).to_have_value('aem07-02')
    button(module, 'All Advanced Engineering Mathematics lessons').click()
    open_lesson(module, 'aem06-01')
    expect(aids.get_by_role('combobox', name='Formula topic')).to_have_value('aem06-01')
    button(aids, 'My notes').click()
    expect(note).to_have_value('Forward quotient draft')
    button(aids, 'Flashcards').click()
    expect(aids.get_by_role('combobox', name='Study aids lesson')).to_have_value('aem06-01')


def check_board(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    button(module, 'Board-style drill').click()
    panel = module.locator('#aem-board-style-panel')
    solutions = panel.get_by_role('region', name='Question solutions')
    navigation = panel.get_by_role('navigation', name='Question navigation')
    seen = set()
    keys = (PRACTICE, AEM_HISTORY, TESTS)
    previous = [load(page, key) for key in keys]
    for form in ('A', 'B'):
        panel.get_by_label('Choose developmental form').select_option(form)
        for index in range(1, 16):
            button(navigation, f'Question {index}').click()
            question = panel.get_by_role('radio').first.get_attribute('name')
            assert question not in seen
            seen.add(question)
        expect(solutions).to_have_count(0)
        panel.get_by_role('radio').first.check()
        panel.get_by_role('button', name=re.compile('^Finish and review')).click()
        expect(solutions.locator('article')).to_have_count(15)
        expect(panel.get_by_text(re.compile('1 answered · 14 unanswered'))).to_be_visible()
        target = solutions.get_by_role('article', name='Solution to question 12', exact=True)
        jump = button(navigation, 'Question 12')
        jump.press('Enter')
        expect(jump).to_have_attribute('aria-current', 'step')
        expect(target).to_be_focused()
        expect(target).to_be_in_viewport()
        assert [load(page, key) for key in keys] == previous
        button(panel, 'Retry this form').click()
        expect(solutions).to_have_count(0)
        expect(button(navigation, 'Question 1')).to_have_attribute('aria-current', 'step')
    assert len(seen) == 30


def check_challenges(context, mobile):
    page = context.new_page()
    for preset, index, feedback in [
        ('aem-complex-series', 5, 'test each endpoint separately'),
        ('aem-fourier-pde', 5, 'set the amplitude ratio to 1/2'),
        ('aem-numerical-optimization', 2, 'use the new values as soon as they are available'),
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
    reader = open_lesson(modules[0], 'aem01-01')
    tracker = reader.get_by_role('region', name=re.compile('My manual study tracker: Concept'))
    tracker.get_by_role('checkbox', name='Read 1 time', exact=True).click()
    count = '1 / 49 lessons have self-reported study activity'
    expect(modules[1].get_by_text(count, exact=True)).to_be_visible()
    button(modules[0], 'All Advanced Engineering Mathematics lessons').click()
    expect(modules[0].get_by_text(count, exact=True)).to_be_visible()
    expect(modules[0].locator('#aem-lesson-aem01-01')).to_contain_text('Studied')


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
          .filter(r=>r.subjectId==='math-timed:advanced-engineering-math' && r.questions===10 && r.unanswered===10).length===n''',
                               arg=[TESTS, index])


def run(test, mobile):
    with sync_playwright() as playwright:
        path = os.getenv('CHROMIUM_PATH')
        browser = playwright.chromium.launch(**({'executable_path': path} if path else {}))
        context = browser.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 900},
                                      is_mobile=mobile, has_touch=mobile)
        try:
            test(context, mobile)
            print(f"PASS Advanced Engineering Mathematics {'mobile' if mobile else 'desktop'} {test.__name__}", flush=True)
        finally:
            browser.close()



if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as executor:
        tests = (check_reader, check_save_recovery, check_scope, check_numerical_methods, check_board, check_tracking,
                 check_assessments, check_challenges)
        tasks = [executor.submit(run, test, mobile) for test in tests for mobile in (False, True)]
        for task in tasks:
            task.result()
