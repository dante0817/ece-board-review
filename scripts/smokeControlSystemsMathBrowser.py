"""Control Systems Mathematics acceptance in isolated desktop and mobile browsers."""

from concurrent.futures import ThreadPoolExecutor
import os
import re

from playwright.sync_api import expect, sync_playwright


BASE = os.getenv('BSECE_SMOKE_URL') or os.getenv('APP_URL') or 'http://127.0.0.1:3000'
TRACK = 'control-systems-math'
TITLE = 'Control Systems Mathematics'
PRACTICE = 'ece_practice_engine_v1'
TESTS = 'ece_board_review_tests_v3'
REQUEST_KEYS = [f'ece_practice_requested_{field}_v1' for field in ('track', 'topic', 'group', 'drill')]
LESSONS = {
    '8.1': ('shared-math-poles-zeros', 1),
    '8.2': ('shared-math-transient-response', 2),
    '8.3': ('shared-math-block-and-signal-flow', 2),
}
RENDER_ERRORS = '.katex-error, span.font-mono.text-rose-700[title]'


def button(scope, name):
    return scope.get_by_role('button', name=name, exact=True)


def load(page, key):
    return page.evaluate('key => JSON.parse(localStorage.getItem(key))', key)


def block_write(page, storage, key):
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
    module.locator(f'#{TRACK}-lesson-{LESSONS[competency][0]}').click()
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


def choose_math(practice, annotations):
    labels = [label for label in practice.locator('fieldset label').all()
              if label.locator('annotation').all_text_contents() == annotations]
    assert len(labels) == 1, annotations
    labels[0].get_by_role('radio').check()


def check_reader_and_blueprint(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    for competency, (_, formula_count) in LESSONS.items():
        reader = open_lesson(module, competency)
        article = reader.locator('article')
        expect(article.locator('h2')).to_have_text('Concepts and formulas')
        expect(article.locator('.katex-display')).to_have_count(formula_count)
        expect(article.locator(RENDER_ERRORS)).to_have_count(0)
        if competency == '8.3':
            expect(article).to_contain_text('Keep the algebraic sign of H')
        if competency == '8.2':
            expect(article).to_contain_text('second-order step response from rest')
        button(reader, 'Next section').click()
        expect(article.locator('h2')).to_have_text('Worked examples')
        expect(article.locator(RENDER_ERRORS)).to_have_count(0)
        if competency == '8.2':
            expect(article).to_contain_text('starts at rest')
        button(module, 'All lessons').click()
    button(module, 'PRC blueprint').click()
    expect(module.get_by_role('table').get_by_role('row')).to_have_count(4)
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2')


def check_scheduled_review_recovery(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    practice = start_practice(module, '8.3')
    for _ in range(2):
        button(practice, 'Next').click()
    expect(practice.get_by_role('radio').first).to_have_attribute('name', 'shared-math-a-25')
    choose_math(practice, ['4'])
    button(practice, 'Check answer').click()
    key = f'math-module:{TRACK}:shared-math-a-25'
    assert not load(page, PRACTICE)['nativeAttempts'][key]['correct']
    page.evaluate('''([storeKey, questionKey]) => {
      const store = JSON.parse(localStorage.getItem(storeKey));
      const earlier = new Date(Date.now() - 10 * 86400000).toISOString();
      store.firstAttempts[questionKey].at = earlier;
      store.nativeAttempts[questionKey].at = earlier;
      localStorage.setItem(storeKey, JSON.stringify(store));
    }''', [PRACTICE, key])
    module = open_module(page, mobile)
    due = button(module, 'Review due practice (1)')
    alert = module.get_by_role('alert')
    expect(due).to_be_visible()
    for failed_key in (REQUEST_KEYS[0], REQUEST_KEYS[3]):
        block_write(page, 'sessionStorage', failed_key)
        due.click()
        expect(alert).to_contain_text('Could not open scheduled review')
        expect(due).to_be_visible()
        expect(module.get_by_role('region', name='Independent practice')).to_have_count(0)
        expect(page.locator('#practice-screen-root')).to_have_count(0)
        assert page.evaluate('keys => keys.every(key => sessionStorage.getItem(key) === null)', REQUEST_KEYS)
        restore_storage(page)

    due.click()
    library = page.locator('#practice-screen-root')
    button(library, 'Start scheduled review').click()
    expect(library.get_by_text(re.compile('signal-flow graph consists of'))).to_be_visible()
    expect(library.get_by_role('radio')).to_have_count(4)
    expect(library.get_by_role('navigation', name='Choose practice question')).to_have_count(0)


def check_scope_and_answer_recovery(context, mobile):
    page = context.new_page()
    module = open_module(page, mobile)
    practice = start_practice(module, '8.1')
    button(module, 'Skill checks & progress').click()
    skill = module.get_by_role('combobox', name='Skill', exact=True)
    expect(skill).to_have_value('8.1')
    practice.get_by_role('combobox', name='Competency').select_option('8.2')
    expect(skill).to_have_value('8.2')
    button(module, 'Study aids').click()
    expect(module.get_by_role('combobox', name='Formula topic')).to_have_value(LESSONS['8.2'][0])
    button(module, 'First-pass & saved practice').click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name='Transient response', exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile('^6 matching of 16 questions'))).to_be_visible()

    module = open_module(page, mobile)
    practice = start_practice(module, '8.1')
    practice.get_by_role('combobox', name='Practice set').select_option('B')
    button(practice, 'Next').click()
    radios = practice.get_by_role('radio')
    expect(radios.first).to_have_attribute('name', 'shared-math-b-19')
    radios.first.focus()
    radios.first.press('ArrowDown')
    expect(radios.nth(1)).to_be_checked()
    block_write(page, 'localStorage', PRACTICE)
    choose_math(practice, ['a=1', '10/9'])
    button(practice, 'Check answer').click()
    expect(practice).to_contain_text('the factors cancel and the reduced transfer is')
    alert = practice.get_by_role('alert')
    expect(alert).to_contain_text('could not be saved')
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
    key = f'math-module:{TRACK}:shared-math-b-19'
    assert load(page, PRACTICE)['nativeAttempts'][key]['correct']
    entry = other.locator(f'#{TRACK}-lesson-{LESSONS["8.1"][0]}').locator('xpath=..')
    expect(entry).to_contain_text('100% latest practice accuracy')


def check_challenges(context, mobile):
    page = context.new_page()
    cases = [
        ('control-poles-stability', [(2, 'closed-loop quadratic'), (3, 'imaginary-axis poles'), (4, 'digital transfer at z=1')]),
        ('control-transient-response', [(3, 'repeated negative real pole'), (5, 'free decay')]),
        ('control-block-signal-flow', [(2, 'total output for the feedback signal'), (4, 'inner negative-feedback loop')]),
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
    open_lesson(module, '8.3')
    button(module, 'Study aids').click()
    aids = module.get_by_role('region', name='Subject study aids')
    expect(aids.get_by_role('combobox', name='Formula topic')).to_have_value(LESSONS['8.3'][0])
    button(module, 'Skill checks & progress').click()
    skill = module.get_by_role('region', name='Module skill checks')
    expect(skill.get_by_role('combobox', name='Skill', exact=True)).to_have_value('8.3')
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
        checks = (check_reader_and_blueprint, check_scheduled_review_recovery,
                  check_scope_and_answer_recovery, check_challenges, check_assessments)
        tasks = [executor.submit(run, test, mobile) for test in checks for mobile in (False, True)]
        for task in tasks:
            task.result()
