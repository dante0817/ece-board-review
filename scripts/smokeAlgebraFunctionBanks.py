"""Verify both expanded function banks against APP_URL in desktop and mobile Chrome."""
import os
import re
from dataclasses import dataclass

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraFunctions import BASE, check_practice_worked_example, open_algebra
from smokeAlgebraInequalities import button, check_quizzes


TABS = '[aria-label="Topic study stages"]'


@dataclass(frozen=True)
class Topic:
    title: str
    lesson: str
    first_point: str
    initial_answer: str
    practice_search: str
    practice_answer: str
    practice_explanation: str
    reserved: int
    coverage_skills: int


TOPICS = [
    Topic('Composite & Inverse Functions', 'Inverse graphs and restricted domains', '(0, 0)', '8',
          'signal s first becomes', '3.5', 'Undo the display transformation', 30, 5),
    Topic('Rational Functions, Holes & Asymptotes', 'Sketching holes and asymptotes', '(-3, -1)', 'x=±3',
          'smallest R that keeps', '2 kΩ', 'The denominator is positive', 24, 4),
]


def open_topic(page, topic, mobile):
    page.goto(BASE, wait_until='domcontentloaded')
    if mobile:
        button(page.get_by_role('navigation', name='Primary mobile navigation'), 'Subjects').tap()
        page.get_by_role('button', name=re.compile('Algebra Foundations')).tap()
    else:
        open_algebra(page)
    page.get_by_role('textbox', name='Search Algebra topics').fill(topic.title)
    card = button(page, topic.title)
    card.tap() if mobile else card.press('Enter')


def check_topic_practice(page, topic, mobile):
    inverse_topic = topic == TOPICS[0]
    reader = page.locator('.mobile-reader-frame')
    expect(reader.get_by_role('heading', name=topic.lesson, exact=True)).to_be_visible()
    selector = reader.get_by_role('group', name='Choose an input').get_by_role('button').first
    selector.tap() if mobile else selector.press('Enter')
    expect(reader.locator('output')).to_have_text(topic.first_point)
    lesson_example = 'Use the horizontal-line test' if inverse_topic else 'Find excluded inputs from a quadratic denominator'
    example = reader.get_by_role('region', name=f'Worked example: {lesson_example}', exact=True)
    expect(example).to_be_hidden()
    reader.get_by_text('Worked examples from practice', exact=True).click()
    expect(example).to_be_visible()
    button(page.locator(TABS), 'Practice').click()
    check = button(page, 'Check Answer')
    view = button(page, 'View worked example')
    expect(check).to_be_disabled()
    expect(view).to_have_count(0)
    page.get_by_role('button', name=re.compile(r'^[A-D]\. ' + re.escape(topic.initial_answer) + '$')).click()
    check.click()
    expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
    next_question = button(page, 'Next Question')
    expect(next_question).to_be_visible()
    if inverse_topic:
        first_example = ('Pass a number through a composition', 'apply g first')
        alternate_examples = {9: ('Choose the correct square root', 'Reflect the right half of the parabola')}
    else:
        first_example = ('Find excluded inputs from a quadratic denominator', 'Set the denominator equal to zero')
        alternate_examples = {
            7: ('Find the height of a hole', 'As h approaches zero'),
            13: ('Find a slant asymptote by dividing by a linear factor', 'Match the coefficient 3 of x'),
        }
    check_practice_worked_example(page, view, *first_example, has_alternate=False)
    for index in range(2, 31):
        next_question.click()
        expect(page.get_by_text(re.compile(fr'^Question {index}/30 · Session score '))).to_be_visible()
        expect(view).to_have_count(0)
        page.get_by_role('button', name=re.compile(r'^[A-D]\. ')).first.click()
        check.click()
        expect(view).to_have_count(1)
        if index in alternate_examples:
            check_practice_worked_example(page, view, *alternate_examples[index])


def check_library(page, topic, total_attempts):
    button(page.locator(TABS), 'Practice').click()
    page.get_by_role('button', name=re.compile('Browse 30 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_role('heading', name=topic.title, exact=True)).to_be_visible()
    expect(library.get_by_text(re.compile(r'^30 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='ECE application')
    expect(library.get_by_text(re.compile(r'^5 matching of '))).to_be_visible()
    library.get_by_role('textbox', name='Search practice problems').fill(topic.practice_search)
    expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Questions', exact=True).select_option('1')
    button(library, 'Start Solving').click()
    submit = button(library, 'Submit Answer')
    view = button(library, 'View worked example')
    expect(submit).to_be_disabled()
    expect(view).to_have_count(0)
    library.get_by_role('radio', name=topic.practice_answer, exact=True).check()
    submit.click()
    expect(library.get_by_role('heading', name=re.compile(r'Practice set complete.*1 of 1 correct'))).to_be_visible()
    expect(library.get_by_role('status').filter(has_text='Explanation:')).to_contain_text(topic.practice_explanation)
    if topic == TOPICS[0]:
        check_practice_worked_example(page, view, 'Find the original input of a two-stage signal model', 'Combine the two stages before solving')
    else:
        check_practice_worked_example(page, view, 'Find the smallest resistance that meets a current limit', 'Solve the equality and use the decreasing current')
    button(library, 'Back to library').click()
    expect(library.get_by_text(re.compile(fr'\b{total_attempts} attempted$'))).to_be_visible()


def run(browser, mobile):
    page = browser.new_page(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    tabs = page.locator(TABS)
    for total_attempts, topic in enumerate(TOPICS, start=1):
        open_topic(page, topic, mobile)
        check_topic_practice(page, topic, mobile)
        check_quizzes(page, topic.reserved)
        button(tabs, 'Progress').click()
        coverage = page.get_by_role('heading', name='Question-family coverage and independent evidence').locator('..')
        expect(coverage.get_by_text(re.compile(r'3/3 original assessment families available'))).to_have_count(topic.coverage_skills)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), topic.title
        check_library(page, topic, total_attempts)

    # Reload each topic after both sets of quizzes and confirm that only its own attempts were consumed.
    for topic in TOPICS:
        open_topic(page, topic, mobile)
        button(tabs, 'Quiz').click()
        expect(page.get_by_text(re.compile(fr'{topic.reserved - 6} unused of {topic.reserved}'))).to_be_visible()
    assert not errors, errors
    page.close()
    print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
          'both function topics, after-answer worked examples, 30-item libraries, and separate quiz attempts', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
