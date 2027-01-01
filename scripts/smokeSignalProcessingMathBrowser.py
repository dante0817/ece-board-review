"""Signal Processing Mathematics acceptance in isolated desktop and mobile browsers."""

from concurrent.futures import ThreadPoolExecutor
import os
import re

from playwright.sync_api import expect, sync_playwright


BASE = os.getenv('BSECE_SMOKE_URL') or os.getenv('APP_URL') or 'http://127.0.0.1:3000'
TRACK = 'signal-processing-math'
TITLE = 'Signal Processing Mathematics'
PRACTICE = 'ece_practice_engine_v1'
TESTS = 'ece_board_review_tests_v3'
PRACTICE_REQUEST_KEYS = [f'ece_practice_requested_{field}_v1' for field in ('track', 'topic', 'group', 'drill')]
EXAM_REQUEST = 'ece_exam_center_request'
LESSONS = {
    '7.1': 'shared-math-z-transforms',
    '7.2': 'shared-math-convolution',
    '7.3': 'shared-math-correlation',
}
RENDER_ERRORS = '.katex-error, span.font-mono.text-rose-700[title]'


def button(scope, name):
    return scope.get_by_role('button', name=name, exact=True)


def load(page, key):
    return page.evaluate('key => JSON.parse(localStorage.getItem(key))', key)


def block_storage_write(page, storage, key):
    page.evaluate('''([storage, key]) => {
      window.originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (this === window[storage] && name === key) throw new DOMException('Simulated quota limit', 'QuotaExceededError');
        return window.originalSetItem.call(this, name, value);
      };
    }''', [storage, key])


def restore_storage(page):
    page.evaluate('() => { Storage.prototype.setItem = window.originalSetItem; }')


def open_module(page, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('region', name='Mathematics quick access').get_by_role('button', name=re.compile(TITLE)).tap()
    else:
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-subject-' + TRACK).click()
    module = page.locator('#' + TRACK + '-app-screen')
    expect(module.get_by_role('heading', name=TITLE, exact=True)).to_be_visible()
    return module


def open_lesson(module, competency):
    module.locator(f'#{TRACK}-lesson-{LESSONS[competency]}').click()
    reader = module.locator('.mobile-reader-frame')
    expect(reader.locator('article h2')).to_be_visible()
    return reader


def start_practice(module, competency):
    reader = open_lesson(module, competency)
    if button(reader, 'Next section').is_visible():
        button(reader, 'Next section').click()
    button(reader, 'Practice this topic').click()
    practice = module.get_by_role('region', name='Independent practice')
    expect(practice.get_by_role('combobox', name='Competency')).to_have_value(competency)
    return practice


def check_reader_and_blueprint(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    for competency in LESSONS:
        reader = open_lesson(module, competency)
        article = reader.locator('article')
        expect(article.locator('h2')).to_have_text('Concepts and formulas')
        expect(article.locator('.katex-display')).to_have_count(2)
        expect(article.locator(RENDER_ERRORS)).to_have_count(0)
        button(reader, 'Next section').click()
        expect(article.locator('h2')).to_have_text('Worked examples')
        expect(article.locator(RENDER_ERRORS)).to_have_count(0)
        if competency == '7.1':
            expect(article).to_contain_text('on the inner boundary')
            expect(article).to_contain_text('on the outer boundary')
        button(module, 'All lessons').click()
    button(module, 'PRC blueprint').click()
    expect(module.get_by_role('table').get_by_role('row')).to_have_count(4)
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')


def check_launch_recovery(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    reader = open_lesson(module, '7.3')
    launch_practice = button(module, 'First-pass & saved practice')
    alert = module.get_by_role('alert')
    for blocked in PRACTICE_REQUEST_KEYS[:2]:
        block_storage_write(page, 'sessionStorage', blocked)
        launch_practice.click()
        expect(alert).to_have_text('Could not open first-pass practice for this scope. Try again.')
        expect(reader).to_be_visible()
        expect(page.locator('#practice-screen-root')).to_have_count(0)
        assert page.evaluate('keys => keys.every(key => sessionStorage.getItem(key) === null)', PRACTICE_REQUEST_KEYS)
        restore_storage(page)
    launch_practice.click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name='Correlation', exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile('^6 matching of 16 questions'))).to_be_visible()
    expect(library.get_by_role('alert')).to_have_count(0)

    module = open_module(page, mobile)
    reader = open_lesson(module, '7.3')
    alert = module.get_by_role('alert')
    launch_timed = button(module, 'Subject timed practice')
    page.evaluate('key => sessionStorage.setItem(key, JSON.stringify({view:"history"}))', EXAM_REQUEST)
    block_storage_write(page, 'sessionStorage', EXAM_REQUEST)
    launch_timed.click()
    expect(alert).to_have_text('Could not open subject timed practice. Try again.')
    expect(reader).to_be_visible()
    expect(page.get_by_role('heading', name='Mock Exams', exact=True)).to_have_count(0)
    assert page.evaluate('key => sessionStorage.getItem(key) === null', EXAM_REQUEST)
    restore_storage(page)
    launch_timed.click()
    expect(page.get_by_label('Timed practice set')).to_have_value('set-1')


def check_scope_and_answer_recovery(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    practice = start_practice(module, '7.1')
    button(module, 'Skill checks & progress').click()
    skill = module.get_by_role('combobox', name='Skill', exact=True)
    expect(skill).to_have_value('7.1')
    practice.get_by_role('combobox', name='Competency').select_option('7.3')
    expect(skill).to_have_value('7.3')
    button(module, 'Study aids').click()
    expect(module.get_by_role('combobox', name='Formula topic')).to_have_value(LESSONS['7.3'])
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name='Correlation', exact=True)).to_be_visible()
    button(library, 'Start first pass').click()
    expect(library.get_by_role('radio').first).to_be_visible()

    module = open_module(page, mobile)
    practice = start_practice(module, '7.3')
    radios = practice.get_by_role('radio')
    radios.first.focus()
    radios.first.press('ArrowDown')
    expect(radios.nth(1)).to_be_checked()
    for _ in range(2):
        button(practice, 'Next').click()
    expect(radios.first).to_have_attribute('name', 'shared-math-a-17')
    expect(practice.get_by_role('heading', name=re.compile('zero at all other indices'))).to_be_visible()
    block_storage_write(page, 'localStorage', PRACTICE)
    practice.get_by_role('radio', name='Lag 3, correlation −4', exact=True).check()
    button(practice, 'Check answer').click()
    alert = practice.get_by_role('alert')
    expect(alert).to_contain_text('could not be saved')
    button(module, 'Practice').click()
    expect(alert).to_be_visible()
    button(module, 'PRC blueprint').click()
    button(module, 'Practice').click()
    expect(alert).to_be_visible()
    button(practice, 'Retry saving answer').click()
    expect(alert).to_be_visible()
    assert not (load(page, PRACTICE) or {}).get('nativeAttempts')

    other = open_module(context.new_page(), mobile)
    restore_storage(page)
    button(practice, 'Retry saving answer').click()
    expect(alert).to_have_count(0)
    key = f'math-module:{TRACK}:shared-math-a-17'
    assert load(page, PRACTICE)['nativeAttempts'][key]['correct']
    entry = other.locator(f'#{TRACK}-lesson-{LESSONS["7.3"]}').locator('xpath=..')
    expect(entry).to_contain_text('100% latest practice accuracy')


def check_challenges(context, mobile):
    page = context.new_page()
    cases = [
        ('signal-z-transforms', [(1, 'region contains the unit circle')]),
        ('signal-linear-convolution', [(2, 'recover the taps in order'), (4, 'same advance in the output')]),
        ('signal-correlation-alignment', [(2, 'reverses the lag and conjugates'), (3, 'signed correlation'), (4, 'ordering and ties')]),
    ]
    for preset, feedback_cases in cases:
        module = open_module(page, mobile)
        button(module, '5-question timed challenge').click()
        page.get_by_label('Challenge set').select_option(preset)
        button(page, 'Begin timed challenge').click()
        button(page, 'Finish & see results').click()
        expect(page.get_by_role('status').filter(has_text='Score saved to Test History')).to_be_visible()
        nav = page.get_by_role('navigation', name='Choose practice question')
        for index, feedback in feedback_cases:
            button(nav, f'Question {index}, unanswered').click()
            expect(page.locator('p').filter(has_text='Calculator check and common trap')).to_contain_text(feedback)


def check_assessments(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    open_lesson(module, '7.3')
    button(module, 'Study aids').click()
    aids = module.get_by_role('region', name='Subject study aids')
    expect(aids.get_by_role('combobox', name='Formula topic')).to_have_value(LESSONS['7.3'])
    button(module, 'Skill checks & progress').click()
    skill = module.get_by_role('region', name='Module skill checks')
    expect(skill.get_by_role('combobox', name='Skill', exact=True)).to_have_value('7.3')
    skill.get_by_role('checkbox').check()
    button(skill, 'Start independent check').click()
    dialog = page.get_by_role('dialog', name=re.compile('independent check'))
    expect(dialog).to_be_visible()
    expect(aids).to_have_count(0)
    for action in ('Next', 'Next', 'Submit check'):
        dialog.get_by_role('radio').first.check()
        button(dialog, action).click()
    expect(skill.get_by_role('status').filter(has_text='Saved check')).to_be_visible()
    record = load(page, TESTS)[0]
    assert record['assessmentMode'] == 'strict' and not record['assistanceUsed']

    for index in (1, 2):
        module = open_module(page, mobile)
        button(module, 'Subject timed practice').click()
        page.get_by_label('Timed practice set').select_option(f'set-{index}')
        page.get_by_role('button', name=re.compile('^START TIMED PRACTICE', re.I)).click()
        button(page, 'Finish & Submit').click()
        button(page, 'Submit & View Results').click()
        button(page, 'Save Practice Result to Test History').click()
        page.wait_for_function('''([key,n,track]) => JSON.parse(localStorage.getItem(key)??'[]')
          .filter(r=>r.subjectId==='math-timed:'+track && r.questions===10 && r.unanswered===10).length===n''',
                               arg=[TESTS, index, TRACK])


def run(test, mobile):
    with sync_playwright() as playwright:
        path = os.getenv('CHROMIUM_PATH')
        browser = playwright.chromium.launch(**({'executable_path': path} if path else {}))
        context = browser.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1366, 'height': 900},
                                      is_mobile=mobile, has_touch=mobile)
        errors = []
        context.on('page', lambda page: page.on('pageerror', lambda error: errors.append(str(error))))
        try:
            test(context, mobile)
            assert not errors, errors
            print(f'PASS {TITLE} {"mobile" if mobile else "desktop"} {test.__name__}', flush=True)
        finally:
            browser.close()


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as executor:
        checks = (check_reader_and_blueprint, check_launch_recovery, check_scope_and_answer_recovery,
                  check_challenges, check_assessments)
        tasks = [executor.submit(run, test, mobile) for test in checks for mobile in (False, True)]
        for task in tasks:
            task.result()
