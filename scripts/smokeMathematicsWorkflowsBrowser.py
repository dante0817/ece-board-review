"""Acceptance checks for scored mock recovery and shared Mathematics review links."""

import json
import os
import re
import subprocess
import time

from playwright.sync_api import expect, sync_playwright

from smokeControlSystemsMathBrowser import (
    BASE, PRACTICE, REQUEST_KEYS, TESTS, block_write, button, choose_math, load,
    open_module, restore_storage, start_practice,
)


DRAFT = 'ece_math_mock_in_progress_v1'
SAVE = 'Save Score to Test History'
FINISH = 'Finish & Submit'
SCORECARD = re.compile('PRC Mathematics Timed Mock .* Results')


def new_page(browser, mobile):
    return browser.new_page(viewport={'width': 390, 'height': 844} if mobile
                            else {'width': 1366, 'height': 900}, is_mobile=mobile, has_touch=mobile)


def start_exam(page, form, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page, 'More navigation options').tap()
    page.locator('#nav-btn-mock-exams').click()
    preset = 'PRC Mathematics Timed Mock · Unseen Form' + (' 2' if form == 2 else '')
    page.get_by_label('Exam preset', exact=True).select_option(label=preset)
    page.get_by_role('button', name=re.compile('^START UNSEEN PRC MATHEMATICS MOCK')).click()
    expect(button(page, FINISH)).to_be_visible()


def submit(page):
    button(page, FINISH).click()
    button(page, 'Submit & View Results').click()
    expect(page.get_by_role('heading', name=SCORECARD)).to_be_visible()


def saved_record(page, draft):
    page.wait_for_function('''([key, id]) =>
        JSON.parse(localStorage.getItem(key) ?? '[]').filter(row => row.attemptId === id).length === 1''',
                           arg=[TESTS, draft['attemptId']])
    page.wait_for_function('key => localStorage.getItem(key) === null', arg=DRAFT)
    return next(row for row in load(page, TESTS) if row['attemptId'] == draft['attemptId'])


def check_mock_recovery(browser, mobile):
    page = new_page(browser, mobile)
    start_exam(page, 2 if mobile else 1, mobile)
    page.get_by_role('button', name=re.compile(r'^A\s')).first.click()
    page.wait_for_function('key => Object.keys(JSON.parse(localStorage.getItem(key)).answers).length === 1', arg=DRAFT)
    draft = load(page, DRAFT)

    page.reload(wait_until='domcontentloaded')
    expect(button(page, FINISH)).to_be_visible()
    for field in ('attemptId', 'answers', 'optionOrders', 'revision', 'deadline'):
        assert load(page, DRAFT)[field] == draft[field], field

    block_write(page, 'localStorage', DRAFT)
    button(page, FINISH).click()
    button(page, 'Submit & View Results').click()
    expect(page.get_by_role('dialog').get_by_role('alert')).to_contain_text('Could not save your submission')
    assert 'submittedAt' not in load(page, DRAFT)
    expect(page.get_by_role('heading', name=SCORECARD)).to_have_count(0)
    restore_storage(page)
    button(page, 'Submit & View Results').click()
    expect(page.get_by_role('heading', name=SCORECARD)).to_be_visible()
    submitted = load(page, DRAFT)
    assert submitted['submittedAt'] >= submitted['startedAt']
    assert submitted['answers'] == draft['answers']

    page.reload(wait_until='domcontentloaded')
    expect(page.get_by_role('heading', name=SCORECARD)).to_be_visible()
    expect(button(page, FINISH)).to_have_count(0)
    block_write(page, 'localStorage', TESTS)
    button(page, SAVE).click()
    expect(page.get_by_text('Could not save to Test History.', exact=False)).to_be_visible()
    expect(button(page, 'Saved to Test History')).to_have_count(0)
    expect(button(page, SAVE)).to_be_enabled()
    assert load(page, DRAFT) == submitted
    assert not any(row.get('attemptId') == submitted['attemptId'] for row in (load(page, TESTS) or []))

    restore_storage(page)
    button(page, SAVE).click()
    expect(button(page, 'Saved to Test History')).to_be_visible()
    record = saved_record(page, submitted)
    assert record['questions'] == 100 and record['unanswered'] == 99
    assert record['curriculumVersion'] == submitted['revision'] and record['assessmentMode'] == 'strict'
    page.close()
    print(f'PASS {"mobile" if mobile else "desktop"} scored mock submission, reload, and Test History retry', flush=True)


def archived_draft():
    program = '''
      import * as loader from './src/features/mathematics/mathMockRevisionLoader.ts';
      const { loadMathMockRevision } = loader.default ?? loader;
      const revision = 'math-held-out-form-2-v2';
      const form = await loadMathMockRevision(revision);
      if (form.length !== 100) throw Error('Archived Form 2 scoring snapshot unavailable');
      console.log(JSON.stringify({
        scope: 'math-tos-held-out-mock-form-2', revision, attemptId: 'archive-resume-test',
        questionIds: form.map(item => item.id),
        optionOrders: Object.fromEntries(form.map(item => [item.id, item.options.map(option => option.id)])),
        answers: { [form[0].id]: form[0].correctOptionId }, flaggedIds: [], currentIndex: 0, viewedTimeMs: {}
      }));
    '''
    draft = json.loads(subprocess.check_output(['node', '--import', 'tsx', '--input-type=module', '-e', program], text=True))
    draft['startedAt'] = int(time.time() * 1000) - 30_000
    draft['deadline'] = draft['startedAt'] + 4 * 60 * 60 * 1000
    return draft


def check_archive_and_error_log(browser):
    page = new_page(browser, False)
    page.goto(BASE, wait_until='domcontentloaded')
    draft = archived_draft()
    page.evaluate('([key,draft]) => localStorage.setItem(key, JSON.stringify(draft))', [DRAFT, draft])
    page.reload(wait_until='domcontentloaded')
    expect(button(page, FINISH)).to_be_visible()
    assert load(page, DRAFT)['answers'] == draft['answers']
    submit(page)
    button(page, SAVE).click()
    record = saved_record(page, draft)
    assert record['curriculumVersion'] == draft['revision'] and record['correct'] == 1

    topic = page.get_by_text('8.1 · Poles and zeros', exact=True).last
    card = topic.locator('../../..')
    button(card, 'Add to Error Log').click()
    expect(button(card, 'Logged in Error Tracker')).to_be_visible()
    page.locator('#nav-btn-error-log').click()
    page.get_by_title('Review topic in practice module', exact=True).click()
    reader = page.locator('#control-systems-math-app-screen .mobile-reader-frame')
    expect(reader.get_by_text('Poles and zeros', exact=True)).to_be_visible()
    expect(reader.get_by_role('heading', name='Concepts and formulas', exact=True)).to_be_visible()
    page.close()
    print('PASS archived Form 2 resumes and scores by revision; Error Log opens its Control Systems lesson', flush=True)


def check_queue_retry(browser):
    page = new_page(browser, False)
    practice = start_practice(open_module(page, False), '8.3')
    button(practice, 'Next').click()
    button(practice, 'Next').click()
    choose_math(practice, ['4'])
    button(practice, 'Check answer').click()
    page.evaluate('''key => {
        const store = JSON.parse(localStorage.getItem(key));
        for (const origin of ['firstAttempts', 'nativeAttempts']) {
            for (const attempt of Object.values(store[origin])) {
                attempt.at = new Date(Date.now() - 10 * 86400000).toISOString();
            }
        }
        localStorage.setItem(key, JSON.stringify(store));
    }''', PRACTICE)
    page.reload(wait_until='domcontentloaded')
    page.locator('#nav-btn-queue').click()
    page.get_by_role('button', name=re.compile('^Topics Due')).click()
    due = button(page, 'Review Now')
    block_write(page, 'sessionStorage', REQUEST_KEYS[3])
    due.click()
    expect(page.get_by_role('alert')).to_contain_text('Could not open scheduled review')
    expect(due).to_be_visible()
    assert page.evaluate('keys => keys.every(key => sessionStorage.getItem(key) === null)', REQUEST_KEYS)

    restore_storage(page)
    due.click()
    library = page.locator('#practice-screen-root')
    button(library, 'Start scheduled review').click()
    expect(library.get_by_text(re.compile('signal-flow graph consists of'))).to_be_visible()
    expect(library.get_by_role('navigation', name='Choose practice question')).to_have_count(0)
    page.close()
    print('PASS global scheduled review stays on the queue after failure and retries the original due item', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        executable = os.getenv('CHROMIUM_PATH')
        browser = playwright.chromium.launch(**({'executable_path': executable} if executable else {}))
        try:
            for mobile in (False, True):
                check_mock_recovery(browser, mobile)
            check_archive_and_error_log(browser)
            check_queue_retry(browser)
        finally:
            browser.close()
