"""Optional real-browser smoke for the v10.57 Mathematics home, with a running development server.
Requires Playwright and installed Chromium: pip install playwright; playwright install chromium
Run with APP_URL=http://localhost:3000 npm run smoke:mathematics:v10.57.0
"""
import os
import json
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

BASE=os.getenv('APP_URL','http://127.0.0.1:3000')
CHROME=os.getenv('CHROMIUM_PATH')
ROOT=Path(__file__).resolve().parent.parent
READER_KEY='ece_learn_reader_v1'


def reader(page):
    return page.locator('.mobile-reader-frame')


def choose_aem_option(panel, question, index):
    text = question['options'][index]
    if text.startswith('$') and text.endswith('$'):
        annotation = panel.page.locator('annotation').filter(has_text=re.compile('^' + re.escape(text[1:-1]) + '$'))
        panel.locator('fieldset label').filter(has=annotation).get_by_role('radio').check()
    else:
        panel.get_by_role('radio', name=re.compile(r'^[A-D]\.\s*' + re.escape(text) + '$')).check()


def math_home(page):
    if reader(page).is_visible():
        reader(page).get_by_role('button', name='Back to topic').click()
    page.locator('#nav-btn-mathematics').click()
    page.locator('#math-tab-learn').click()
    expect(page.locator('#mathematics-learn-panel')).to_be_visible()


def open_geometry_lesson(page, route):
    page.bring_to_front()
    math_home(page)
    page.locator('#math-subject-geometry').click()
    page.locator(f'#btn-geometry-{route}').click()
    lesson = page.locator(f'#{route}-app-screen button[aria-expanded=true] + div button').first
    lesson.click()
    expect(reader(page)).to_be_visible()
    return lesson


def open_search_result(page, query, title=None, mobile=False):
    if mobile:
        page.get_by_role('button', name='Search topics', exact=True).click()
    search = '#mobile-global-topic-search' if mobile else '#global-search-input'
    page.locator(search).fill(query)
    label = re.compile(re.escape(title or query), re.I)
    page.locator('header').get_by_role('button', name=label).first.click()
    expect(reader(page)).to_have_attribute('aria-label', label)


def open_aem_mistakes(page):
    page.locator('#math-tab-practice').click()
    page.get_by_role('button', name='Review AEM mistakes', exact=True).click()
    panel = page.locator('#aem-practice-panel')
    expect(panel.get_by_label('Saved mistake review')).to_have_value('unresolved')
    return panel


def open_progress(page, sections, questions, lessons):
    math_home(page)
    page.locator('#math-tab-progress').click()
    panel = page.locator('#mathematics-progress-panel')
    expect(panel.locator('#math-sections-read')).to_have_text(str(sections))
    expect(panel.locator('#math-questions-attempted')).to_have_text(str(questions))
    expect(panel.locator('#math-lessons-with-mistakes')).to_have_text(str(lessons))
    return panel


def verify_geometry_answer_feedback(page):
    for route, count in [('plane-geometry', 35), ('analytic-geometry', 27)]:
        math_home(page)
        page.locator('#math-subject-geometry').click()
        page.locator(f'#btn-geometry-{route}').click()
        screen = page.locator(f'#{route}-app-screen')
        screen.get_by_role('tab', name='Practice').click()
        panel = screen.locator(f'#{route}-practice-panel')
        expect(panel.get_by_text(f'{count} lessons', exact=False)).to_be_visible()
        answer_filter = panel.get_by_label('Answer status')
        article = panel.locator('article')
        navigator = panel.locator('aside')
        for _ in range(2):
            answer_filter.select_option('unanswered')
            question = navigator.locator('[aria-current=true]').get_attribute('aria-label')
            article.get_by_role('group', name='Select an answer').get_by_role('button').first.click()
            expect(article.get_by_role('status')).to_be_visible()
            expect(article.get_by_text('Answer:', exact=True)).to_be_visible()
            expect(navigator.locator('[aria-current=true]')).to_have_attribute('aria-label', question)
        print(f'PASS {route} retains worked feedback when answering an unanswered question', flush=True)


def verify_corrected_math_content(page):
    math_home(page)
    page.locator('#math-subject-electromagnetic-math').click()
    shared = page.locator('#electromagnetic-math-app-screen')
    shared.get_by_role('button', name='Practice', exact=True).click()
    shared.get_by_label('Practice set').select_option('B')
    shared.get_by_label('Competency').select_option('6.2')
    for _ in range(2):
        shared.get_by_role('button', name='Next', exact=True).click()
    question = shared.locator('article')
    expect(question.get_by_role('radio').first).to_have_attribute('name', 'shared-math-b-06')
    question.locator('label').filter(has_text=re.compile(r'gives an increase, and .*gives a decrease\.')).get_by_role('radio').check()
    question.get_by_role('button', name='Check answer').click()
    expect(question.get_by_role('status')).to_contain_text('Correct ·')
    expect(question.get_by_role('status')).to_contain_text('rates per unit distance')

    math_home(page)
    page.locator('#math-subject-advanced-engineering-math').click()
    page.locator('#aem-tab-formulas').click()
    formula = page.locator('#aem-formulas-panel article').filter(has_text='Taylor and Maclaurin series')
    expect(formula.locator('.katex')).to_be_visible()
    expect(formula).to_contain_text('remainder R_N(x) tends to zero')
    formula.get_by_role('button', name='Open lesson').click()
    expect(reader(page)).to_contain_text('remainder R_N(x) tends to zero')
    reader(page).get_by_role('button', name='Back to topic').click()

    page.locator('#aem-tab-board').click()
    drill = page.locator('#aem-board-style-panel')
    for form, prompt_fragment, answer in [('A', 'update', 1), ('B', 'piecewise smooth', 3)]:
        drill.get_by_label('Choose developmental form').select_option(form)
        for number in range(1, 16):
            drill.get_by_role('button', name=f'Question {number}', exact=True).click()
            if prompt_fragment in drill.locator('article h3').inner_text():
                drill.locator('article').get_by_role('radio').nth(answer).check()
                break
        else:
            raise AssertionError(f'Corrected AEM candidate missing from Form {form}')
        expect(drill.get_by_role('region', name='Question solutions')).to_have_count(0)
        drill.get_by_role('button', name=re.compile('Finish and review')).click()
        expect(drill.get_by_role('status')).to_contain_text('1/15 correct')
        expect(drill.get_by_role('region', name='Question solutions').locator('article')).to_have_count(15)

    math_home(page)
    open_search_result(page, 'dc04-04', 'Horizontal and vertical parametric tangents')
    while reader(page).get_by_role('button', name='Next section').is_visible():
        reader(page).get_by_role('button', name='Next section').click()
    reader(page).get_by_role('button', name='Practice this topic').click()
    tangent = page.locator('#calculus-practice-panel')
    expect(tangent.get_by_role('radio').first).to_have_attribute('name', 'calculus-dc04-q019')
    tangent.get_by_role('radio', name=re.compile(r'The vertical line x=0')).check()
    tangent.get_by_role('button', name='Check answer').click()
    expect(tangent.get_by_text('Correct · The vertical line x=0', exact=True)).to_be_visible()
    expect(tangent.get_by_text('reciprocal slope x/y=t', exact=False)).to_be_visible()
    print('PASS corrected shared-math key, Taylor formula, AEM forms, and tangent solution', flush=True)


def verify_resume_and_mistakes(page):
    page.goto(BASE, wait_until='domcontentloaded')
    progress = open_progress(page, sections=0, questions=0, lessons=0)
    progress.get_by_role('button', name='Browse lessons').click()
    expect(page.locator('#mathematics-learn-panel')).to_be_visible()
    open_geometry_lesson(page, 'plane-geometry')
    geometry_title = reader(page).get_attribute('aria-label')
    reader(page).get_by_role('button', name='Mark section read').click()
    expect(reader(page).get_by_role('button', name='Marked read')).to_be_visible()
    reader(page).get_by_role('button', name='Next section').click()
    expect(reader(page).get_by_text(re.compile(r'Section 2 of'))).to_be_visible()
    math_home(page)
    # Browsing a subject without opening a lesson should not replace the recent reader.
    page.locator('#math-subject-probability-statistics').click()
    expect(page.locator('#probability-statistics-app-screen')).to_be_visible()
    page.reload(wait_until='domcontentloaded')
    progress = open_progress(page, sections=1, questions=0, lessons=0)
    progress.get_by_role('button', name='Resume lesson').click()
    expect(reader(page)).to_have_attribute('aria-label', geometry_title)
    expect(reader(page).get_by_text(re.compile(r'Section 2 of'))).to_be_visible()

    progress = open_progress(page, sections=1, questions=0, lessons=0)
    progress.get_by_role('button', name='Open Practice Library').click()
    library = page.locator('#practice-screen-root')
    library.get_by_label('Mathematics module').select_option('integral-calculus')
    library.get_by_role('textbox', name='Search practice problems').fill('Evaluate integral from 0 to 4 of x dx.')
    library.get_by_role('button', name='Use all 1 available').click()
    library.get_by_role('button', name='Start Solving').click()
    question_card = page.locator('.mobile-practice-question').first
    question_card.get_by_role('radio', name='8', exact=True).check()
    question_card.get_by_role('button', name='Submit Answer').click()
    expect(question_card.get_by_text('Correct answer:', exact=True)).to_be_visible()
    open_progress(page, sections=1, questions=1, lessons=0)

    math_home(page)
    aem_title = 'Modulus, conjugate and argument'
    open_search_result(page, 'aem01-02', aem_title)
    math_home(page)
    page.reload(wait_until='domcontentloaded')
    math_home(page)
    expect(page.locator('section[aria-label="Continue learning"]').get_by_role('heading', name=aem_title)).to_be_visible()
    page.get_by_role('button', name='Continue lesson').click()
    expect(reader(page)).to_have_attribute('aria-label', f'Learn reader: {aem_title}')
    expect(reader(page).get_by_text(re.compile(r'Section 1 of'))).to_be_visible()
    math_home(page)
    panel = open_aem_mistakes(page)
    expect(panel.get_by_text('No saved mistakes match these filters.')).to_be_visible()

    page.locator('#aem-tab-practice').click()
    expect(panel.get_by_label('Saved mistake review')).to_have_value('all')
    bank_path = ROOT/'src/features/advanced-engineering-math/aemQuestions.json'
    question = json.loads(bank_path.read_text(encoding='utf-8'))[0]
    name = f"aem-{question['id']}"
    expect(panel.get_by_role('radio').first).to_have_attribute('name', name)
    correct = question['correctIndex']
    choose_aem_option(panel, question, (correct + 1) % len(question['options']))
    panel.get_by_role('button', name='Reveal and check answer').click()
    expect(panel.get_by_text('Review the solution', exact=True)).to_be_visible()

    # A second wrong question in the same lesson adds an attempt, but no new lesson.
    extra_path = ROOT/'src/features/advanced-engineering-math/aemAdditionalQuestions.json'
    supplemental = next(item for item in json.loads(extra_path.read_text(encoding='utf-8')) if item['topicId'] == question['topicId'])
    panel.get_by_role('button', name='Next', exact=True).click()
    expect(panel.get_by_role('radio').first).to_have_attribute('name', f"aem-{supplemental['id']}")
    choose_aem_option(panel, supplemental, (supplemental['correctIndex'] + 1) % len(supplemental['options']))
    panel.get_by_role('button', name='Reveal and check answer').click()
    expect(panel.get_by_text('Review the solution', exact=True)).to_be_visible()

    page.reload(wait_until='domcontentloaded')
    progress = open_progress(page, sections=1, questions=3, lessons=1)
    page.set_viewport_size({'width':390,'height':844})
    review_list = progress.get_by_role('list', name='AEM lessons to review')
    expect(review_list.get_by_role('listitem')).to_have_count(1)
    review_list.get_by_role('button', name=re.compile('2 mistakes')).click()
    panel = page.locator('#aem-practice-panel')
    expect(panel.get_by_label('Saved mistake review')).to_have_value('unresolved')
    expect(panel.get_by_role('button', name='Show all module questions')).to_be_visible()
    expect(panel.get_by_role('radio').first).to_have_attribute('name', name)
    panel.get_by_role('button', name='Review related lesson').click()
    expect(reader(page)).to_be_visible()
    reader(page).get_by_role('button', name='Back to topic').click()
    expect(panel.get_by_label('Saved mistake review')).to_have_value('unresolved')
    expect(panel.get_by_role('radio').first).to_have_attribute('name', name)
    choose_aem_option(panel, question, correct)
    panel.get_by_role('button', name='Reveal and check answer').click()
    expect(panel.get_by_text('Correct. This question has been removed from the latest-mistakes list.')).to_be_visible()
    expect(panel.get_by_role('radio').first).to_have_attribute('name', f"aem-{supplemental['id']}")
    choose_aem_option(panel, supplemental, supplemental['correctIndex'])
    panel.get_by_role('button', name='Reveal and check answer').click()
    expect(panel.get_by_text('No saved mistakes match these filters.')).to_be_visible()
    expect(panel.get_by_role('radio')).to_have_count(0)
    page.set_viewport_size({'width':1280,'height':850})
    page.reload(wait_until='domcontentloaded')
    math_home(page)
    panel = open_aem_mistakes(page)
    expect(panel.get_by_text('No saved mistakes match these filters.')).to_be_visible()
    panel.get_by_label('Saved mistake review').select_option('ever')
    expect(panel.get_by_role('radio').first).to_have_attribute('name', name)
    progress = open_progress(page, sections=1, questions=3, lessons=0)
    expect(progress.get_by_role('list', name='AEM lessons to review')).to_have_count(0)
    progress.get_by_role('button', name='Review AEM mistakes').click()
    expect(page.locator('#aem-practice-panel').get_by_label('Saved mistake review')).to_have_value('unresolved')
    print('PASS Mathematics Progress totals, resume, Practice Library, grouped AEM mistakes and correct retries after reload', flush=True)


def verify_remaining_math(page, context):
    # Exercise a saved library at the old cap with independently mounted readers.
    tab = context.new_page()
    tab.goto(BASE, wait_until='domcontentloaded')
    page.evaluate('''key => {
        const topics = Object.fromEntries(Array.from({length: 320}, (_, index) => [
            `saved-lesson-${index}`, {lastSectionId:'intro', bookmarkedSectionIds:['intro'],
            completedSectionIds:[], contentVersion:1, updatedAt:'2026-01-01T00:00:00.000Z'}
        ]));
        localStorage.setItem(key, JSON.stringify({schemaVersion:1, fontSize:'normal', topics}));
    }''', READER_KEY)
    open_geometry_lesson(tab, 'solid-mensuration')
    for route in ('plane-geometry', 'analytic-geometry', 'solid-mensuration'):
        lesson = open_geometry_lesson(page, route)
        current = reader(page)
        if route == 'plane-geometry':
            # Keep both reader snapshots open while writing from each tab.
            current.get_by_role('button', name='Mark section read', exact=True).click()
            reader(tab).get_by_role('button', name='Bookmark', exact=True).evaluate('(button) => button.click()')
            expect(reader(tab).get_by_role('button', name='Remove bookmark')).to_be_visible()
        else:
            current.get_by_role('button', name='Mark section read').click()
        try:
            expect(current.get_by_role('progressbar')).to_have_attribute('aria-valuenow', '1')
        except AssertionError as error:
            stored = page.evaluate('key => Object.entries(JSON.parse(localStorage.getItem(key)).topics).filter(([id]) => id.startsWith("geo-"))', READER_KEY)
            raise AssertionError(f'{route} progress. Stored Geometry entries {stored}. Alerts {current.get_by_role("alert").all_text_contents()}') from error
        if route != 'solid-mensuration':
            current.get_by_role('button', name='Bookmark', exact=True).click()
        expect(current.get_by_role('button', name='Remove bookmark')).to_be_visible()
        expect(current.get_by_role('alert')).to_have_count(0)
        current.get_by_role('button', name='Next section').click()
        expect(current.get_by_text(re.compile(r'Section 2 of'))).to_be_visible()
        current.get_by_role('button', name='Back to topic').click()
        lesson.click()
        expect(current.get_by_text(re.compile(r'Section 2 of'))).to_be_visible()
        current.get_by_role('button', name='Previous').click()
        expect(current.get_by_role('button', name='Remove bookmark')).to_be_visible()
        print(f'PASS {route} marks, bookmarks, and resume', flush=True)
    assert page.evaluate('key => Object.keys(JSON.parse(localStorage.getItem(key)).topics).length', READER_KEY) == 323
    expect(reader(tab).get_by_role('progressbar')).to_have_attribute('aria-valuenow', '1')
    tab.close()

    banks = {
        'differential-equations': ('de', 'deQuestions.json', 'de01-02', 'Linearity and homogeneous terminology'),
        'differential-calculus': ('calculus', 'calculusQuestions.json', 'dc01-02', 'Algebraic limit techniques'),
        'integral-calculus': ('calculus', 'calculusQuestions.json', 'ic01-02', 'Definite integrals and FTC'),
        'advanced-engineering-math': ('aem', 'aemQuestions.json', 'aem01-02', 'Modulus, conjugate and argument'),
    }
    for route, (prefix, bank, topic, title) in banks.items():
        math_home(page)
        open_search_result(page, topic, title)
        expect(page.locator(f'#{route}-app-screen')).to_be_visible()
        current = reader(page)
        while current.get_by_role('button', name='Next section').is_visible():
            current.get_by_role('button', name='Next section').click()
        if prefix == 'calculus':
            page.evaluate('''() => {
                window.originalMathRandom = Math.random;
                Math.random = () => 0;
            }''')
        current.get_by_role('button', name='Practice this topic').click()
        questions = json.loads((ROOT/'src/features'/('calculus' if prefix == 'calculus' else route)/bank).read_text(encoding='utf-8'))
        if prefix == 'aem':
            extra = ROOT/'src/features'/route/'aemAdditionalQuestions.json'
            questions = sorted(questions + json.loads(extra.read_text(encoding='utf-8')), key=lambda row: (row['topicId'], row['id']))
        expected = [question for question in questions if question['topicId'] == topic]
        panel = page.locator(f'#{prefix}-practice-panel')
        for index, question in enumerate(expected):
            if index:
                panel.get_by_role('button', name='Next', exact=True).click()
            expect(panel.get_by_role('radio').first).to_have_attribute('name', f"{prefix}-{question['id']}")
        if prefix == 'calculus':
            page.evaluate('''() => {
                Math.random = window.originalMathRandom;
                delete window.originalMathRandom;
            }''')
            question = expected[-1]
            labels = panel.locator('fieldset label')
            displayed = labels.all_text_contents()
            assert displayed[0] != f"A. {question['options'][0]}"
            correct = question['options'][question['correctIndex']]
            panel.get_by_role('radio', name=re.compile(r'^[A-D]\. ' + re.escape(correct) + r'$')).check()
            panel.get_by_role('button', name='Check answer').click()
            expect(panel.get_by_text(f'Correct · {correct}', exact=True)).to_be_visible()
            expect(labels).to_have_text(displayed)
        expect(panel.get_by_role('button', name='Next', exact=True)).to_be_disabled()
        panel.get_by_role('button', name='Show all module questions').click()
        expect(panel.get_by_role('button', name='Next', exact=True)).to_be_enabled()
        print(f'PASS {route} practice scoped to {topic}', flush=True)

    visible_id = panel.get_by_role('radio').first.get_attribute('name').removeprefix('aem-')
    question = next(question for question in questions if question['id'] == visible_id)
    correct = question['correctIndex']
    choose_aem_option(panel, question, correct)
    panel.get_by_role('button', name='Reveal and check answer').click()
    review = panel.get_by_label('Saved mistake review')
    review.select_option('unresolved')
    expect(panel.get_by_role('radio')).to_have_count(0)
    review.select_option('all')
    panel.get_by_role('button', name='Try this question again').click()
    choose_aem_option(panel, question, (correct + 1) % len(question['options']))
    panel.get_by_role('button', name='Reveal and check answer').click()
    review.select_option('unresolved')
    panel.get_by_role('button', name='Try this question again').click()
    choose_aem_option(panel, question, correct)
    panel.get_by_role('button', name='Reveal and check answer').click()
    expect(panel.get_by_text('Correct. This question has been removed from the latest-mistakes list.')).to_be_visible()
    expect(panel.get_by_role('radio')).to_have_count(0)
    review.select_option('ever')
    expect(panel.get_by_role('radio').first).to_have_attribute('name', f"aem-{question['id']}")

    math_home(page)
    open_search_result(page, 'Law of total probability and Bayes')
    reader(page).get_by_role('button', name='Next section').click()
    expect(reader(page).get_by_text(re.compile(r'Section 2 of'))).to_be_visible()
    math_home(page)
    page.get_by_role('button', name='Continue lesson').click()
    expect(reader(page)).to_have_attribute('aria-label', re.compile('Law of total probability and Bayes'))
    expect(reader(page).get_by_text(re.compile(r'Section 2 of'))).to_be_visible()
    math_home(page)
    page.set_viewport_size({'width':390,'height':844})
    open_search_result(page, 'Law of total probability and Bayes', mobile=True)
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2'), 'Mobile reader horizontal overflow'

with sync_playwright() as pw:
    opts={'headless':True, 'args':['--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']}
    if CHROME:opts['executable_path']=CHROME
    browser=pw.chromium.launch(**opts)
    try:
        context=browser.new_context(viewport={'width':1280,'height':850})
        page=context.new_page()
        browser_errors=[]
        page.on('pageerror', lambda error: browser_errors.append(str(error)))
        page.goto(BASE,wait_until='domcontentloaded',timeout=30000)
        page.locator('#nav-btn-mathematics').click(timeout=15000)
        page.locator('#mathematics-app-screen').wait_for(timeout=15000)
        assert page.locator('#mathematics-learn-panel').is_visible()
        assert page.locator('[id^="math-subject-"]').count()==12
        page.locator('#math-subject-probability-statistics').click()
        if page.locator('#math-preview-title').count() == 0:
            page.locator('#probability-statistics-app-screen').wait_for(timeout=15000)
            assert page.locator('[id^="ps-module-"]').count()==8
            page.get_by_role('button',name='Mathematics',exact=True).click()
            page.locator('#mathematics-app-screen').wait_for(timeout=15000)
        else:
            assert page.get_by_role('dialog').get_by_text('Planned curriculum',exact=False).is_visible()
            assert page.get_by_role('dialog').get_by_text('Combinatorics and probability foundations').is_visible()
            page.get_by_role('button',name='Close curriculum preview').click()
        page.locator('#math-subject-analytic-geometry').click()
        page.locator('#analytic-geometry-app-screen').wait_for(timeout=15000)
        page.get_by_role('button',name='Mathematics',exact=True).click()
        page.locator('#mathematics-app-screen').wait_for(timeout=15000)
        assert page.get_by_role('button',name='Continue subject').is_visible()
        assert 'Analytic Geometry' in page.locator('section[aria-label="Continue learning"]').inner_text()
        page.locator('#math-tab-progress').click()
        assert page.locator('#mathematics-progress-panel').is_visible()
        page.locator('#math-tab-practice').click()
        page.get_by_role('button',name='Open Practice').click()
        page.locator('#practice-screen-root').wait_for(timeout=15000)
        page.locator('#nav-btn-mathematics').click()
        page.locator('#math-tab-exams').click()
        page.get_by_role('button',name='Open Exam Center').click()
        expect(page.get_by_role('heading', name='Mock Exams', exact=True)).to_be_visible()
        page.locator('#nav-btn-mathematics').click()
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2'), 'Mobile horizontal overflow'
        page.set_viewport_size({'width':1280,'height':850})
        verify_geometry_answer_feedback(page)
        verify_corrected_math_content(page)
        verify_remaining_math(page, context)
        assert not browser_errors, browser_errors
        print('PASS Mathematics navigation, three Geometry readers, cross-tab progress past 320, four scoped practice flows, AEM mistake filters, and desktop/mobile search')
        context.close()
        iteration_context=browser.new_context(viewport={'width':1280,'height':850})
        iteration_page=iteration_context.new_page()
        iteration_page.on('pageerror', lambda error: browser_errors.append(str(error)))
        verify_resume_and_mistakes(iteration_page)
        assert not browser_errors, browser_errors
    finally:
        browser.close()
