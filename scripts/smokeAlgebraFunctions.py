"""Run the Algebra catalog and Functions browser regression checks against APP_URL."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright


BASE = os.getenv('APP_URL', 'http://127.0.0.1:3000')
ROOT = Path(__file__).resolve().parent.parent
DOMAIN = 'Domain, Range & Piecewise Functions'


def open_algebra(page):
    search = page.get_by_role('textbox', name='Search Algebra topics')
    reader = page.locator('.mobile-reader-frame')
    if reader.is_visible():
        reader.get_by_role('button', name='Back to topic').click()
        expect(search).to_be_visible()
        return search
    nav = page.locator('#nav-btn-mathematics')
    if not nav.is_visible():
        page.goto(BASE, wait_until='domcontentloaded')
    nav.click()
    page.locator('#math-subject-algebra').click()
    expect(search).to_be_visible()
    return search


def check_catalog(page):
    page.goto(BASE, wait_until='domcontentloaded')
    search = open_algebra(page)
    functions = page.get_by_role('button', name='Functions & Graphs', exact=True)
    expect(functions).to_have_attribute('aria-expanded', 'false')
    functions.press('Enter')
    expect(functions).to_have_attribute('aria-expanded', 'true')
    functions.press('Space')
    expect(functions).to_have_attribute('aria-expanded', 'false')
    search.fill('  denominator  ')
    expect(page.get_by_role('button', name=DOMAIN, exact=True)).to_be_visible()
    expect(functions).to_have_attribute('aria-expanded', 'true')
    search.fill('no such algebra topic xyz')
    page.get_by_role('button', name='Show all topics').click()
    expect(search).to_be_empty()
    expect(functions).to_have_attribute('aria-expanded', 'false')

    source = (ROOT/'src/components/AlgebraScreen.tsx').read_text(encoding='utf-8')
    topics = re.findall(r"id: 'alg-[^']+',\s*index: \d+,\s*name: '([^']+)'", source)
    assert len(topics) >= 38
    for name in topics:
        search.fill(name)
        page.get_by_role('button', name=name, exact=True).click()
        expect(search).to_have_count(0)
        expect(page.locator('[aria-label="Topic study stages"]')).to_be_visible()
        expect(page.locator('#unavailable-topic-title')).to_have_count(0)
        search = open_algebra(page)
        expect(search).to_have_value(name)
    search.fill('')
    print(f'PASS keyboard accordion, search, preserved catalog state, and all {len(topics)} topic links', flush=True)


def check_plots(page):
    routes = [
        ('Cartesian Coordinate System & Line Slopes', 'Cartesian coordinates and line slopes', '(−3, −1)'),
        ('Relations, Functions & Vertical Line Test', 'Relations and the vertical line test', '(−3, 3)'),
        (DOMAIN, 'Domain and range', '(−1, 2)'),
        ('Composite & Inverse Functions', 'Inverse graphs and restricted domains', '(0, 0)'),
        ('Graph Transformations (Shifts & Reflections)', 'Shifts, reflections and scale', '(−1, −1)'),
        ('Rational Functions, Holes & Asymptotes', 'Sketching holes and asymptotes', '(−3, −1)'),
    ]
    for name, title, point in routes:
        search = page.get_by_role('textbox', name='Search Algebra topics')
        search.fill(name)
        page.get_by_role('button', name=name, exact=True).click()
        reader = page.locator('.mobile-reader-frame')
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_visible()
        expect(reader.get_by_role('img')).to_be_visible()
        reader.get_by_role('group', name='Choose an input').get_by_role('button').first.click()
        expect(reader.locator('output')).to_have_text(point.replace('−', '-'))
        if name == DOMAIN:
            reader.get_by_role('button', name='Next section').click()
            expect(reader.get_by_role('heading', name='Piecewise rules and endpoints')).to_be_visible()
            expect(reader.locator('output')).to_have_text('(1, 0)')
        if name == 'Composite & Inverse Functions':
            expect(reader.get_by_role('region', name='Worked example: Find the inverse of a restricted quadratic')).to_be_visible()
        reader.get_by_role('button', name='Show answer', exact=True).first.click()
        expect(reader.get_by_role('button', name='Hide answer', exact=True)).to_be_visible()
        reader.get_by_role('button', name='Back to topic').click()
    print('PASS all six Functions & Graphs destinations, seven interactive plots and checkpoints', flush=True)


def check_functions(page):
    search = page.get_by_role('textbox', name='Search Algebra topics')
    search.fill('domain, range')
    page.get_by_role('button', name=DOMAIN, exact=True).press('Enter')
    reader = page.locator('.mobile-reader-frame')
    expect(reader.get_by_role('heading', name='Domain and range', exact=True)).to_be_visible()
    reader.get_by_role('button', name='Mark section read', exact=True).click()
    expect(reader.get_by_role('button', name='Marked read', exact=True)).to_be_visible()
    reader.get_by_role('button', name='Bookmark', exact=True).click()
    expect(reader.get_by_role('button', name='Remove bookmark', exact=True)).to_be_visible()

    tabs = page.locator('[aria-label="Topic study stages"]')
    tabs.get_by_role('button', name='Practice', exact=True).click()
    page.get_by_role('button', name='Target Weakest Skill').click()
    prompt = page.get_by_role('heading', name='Which relation is NOT a function?', exact=True)
    expect(prompt).to_be_focused()
    check = page.get_by_role('button', name='Check Answer', exact=True)
    expect(check).to_be_disabled()
    choice = page.get_by_role('button', name=re.compile(r'^[A-D]\. \{\(1,2\),\(1,3\),\(2,4\)\}$'))
    choice.click()
    expect(choice).to_have_attribute('aria-pressed', 'true')
    check.click()
    expect(page.get_by_role('status').filter(has_text='Explanation:')).to_contain_text('two different outputs')
    page.get_by_role('button', name='Next Question').click()
    expect(page.get_by_role('heading', name=re.compile('find f'))).to_be_focused()

    tabs.get_by_role('button', name='Quiz', exact=True).click()
    page.get_by_role('button', name='Start scored practice', exact=True).click()
    page.get_by_role('button', name=re.compile(r'^[A-D]\. ')).first.click()
    while page.get_by_role('button', name='Next', exact=True).is_visible():
        page.get_by_role('button', name='Next', exact=True).click()
    page.get_by_role('button', name='Submit & grade').click()
    expect(page.get_by_role('heading', name=re.compile('Saved study quiz'))).to_be_visible()
    page.get_by_role('button', name='Back to assessment choices').click()
    expect(page.get_by_text(re.compile('48 unused of 48'))).to_be_visible()
    page.get_by_role('checkbox', name=re.compile('I will answer')).check()
    page.get_by_role('button', name='Start independent check').click()
    for index in range(3):
        page.get_by_role('button', name=re.compile(r'^[A-D]\. ')).first.click()
        if index < 2:
            page.get_by_role('button', name='Next', exact=True).click()
    page.get_by_role('button', name='Submit & grade').click()
    expect(page.get_by_role('heading', name=re.compile('Saved self-attested check'))).to_be_visible()
    page.get_by_role('button', name='Back to assessment choices').click()
    expect(page.get_by_text(re.compile('45 unused of 48'))).to_be_visible()
    tabs.get_by_role('button', name=re.compile('^Mistakes')).click()
    expect(page.get_by_role('heading', name='Mistake Remediation')).to_be_visible()
    tabs.get_by_role('button', name='Progress', exact=True).click()
    expect(page.get_by_role('heading', name='Progress', exact=True)).to_be_visible()
    tabs.get_by_role('button', name='Practice', exact=True).click()
    page.get_by_role('button', name='Start manual review').click()
    expect(page.get_by_text('Active Review Session', exact=True)).to_be_visible()
    page.get_by_title('Cancel session').click()
    page.get_by_role('button', name=re.compile('Browse 68 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library).to_be_visible()
    expect(library.get_by_role('button', name=re.compile(r'Relations & Functions')).first).to_have_class(re.compile('bg-blue-50'))
    print('PASS Functions lesson marks, practice focus and grading, quiz, mistakes, progress, manual review, and scoped library', flush=True)


def check_first_pass(page):
    search = open_algebra(page)
    search.fill('domain, range')
    page.get_by_role('button', name=DOMAIN, exact=True).click()
    reader = page.locator('.mobile-reader-frame')
    example = reader.get_by_role('region', name='Worked example: Check the vertex and both ends')
    alternate_method = example.get_by_text('Another method · Project the graph onto the y-axis', exact=True)
    alternate_step = example.get_by_text('Project the drawn curve above onto the y-axis.', exact=False)
    expect(alternate_step).to_be_hidden()
    alternate_method.press('Enter')
    expect(alternate_step).to_be_visible()
    expect(reader.get_by_role('region', name='Worked example: Combine two domain restrictions')).to_be_visible()
    for title, method, first_step in [
        ('Find the domain of a logarithm of a quotient', 'Solve the two same-sign cases', 'For both factors to be positive'),
        ('Find the domain of a square root in the denominator', 'Read where the radicand graph is above the axis', 'a downward-opening parabola'),
        ('Find the range of a shifted reciprocal', 'Transform the range of the reciprocal', 'takes every nonzero real value'),
        ('Find the range of a restricted absolute value', 'Measure distance from 2 on a number line', 'The output measures how far'),
    ]:
        check_alternate_method(reader, title, method, first_step)
    previous_domain_question = reader.get_by_role('region', name='Worked example: Combine a square-root and a denominator restriction', exact=True)
    expect(previous_domain_question).to_be_hidden()
    reader.get_by_text('Worked examples from practice', exact=True).click()
    expect(previous_domain_question).to_be_visible()
    reader.get_by_role('button', name='Next section').click()
    piecewise = reader.get_by_role('region', name='Worked example: Read a jump at the switching point')
    piecewise.get_by_text('Another method · Read the graph using endpoints and slopes', exact=True).click()
    expect(piecewise.get_by_text('Move 0.1 right from the filled point', exact=False)).to_be_visible()
    contents = reader.get_by_role('navigation', name='Lesson contents')
    contents.get_by_role('button', name=re.compile(r'Inverse functions$')).click()
    expect(reader.get_by_role('heading', name='Inverse functions', exact=True)).to_be_visible()
    for title, method, first_step in [
        ('Find the inverse of a rational function', 'Rewrite as a shifted reciprocal and undo the operations', 'Given an output'),
        ('Find the inverse of a restricted quadratic', 'Reverse the operations using a nonnegative distance', 'is nonnegative on the allowed branch'),
        ('Read the domain and range of an inverse', 'Reflect the graph across y = x', 'Reflection swaps the coordinates'),
    ]:
        check_alternate_method(reader, title, method, first_step)

    page.locator('[aria-label="Topic study stages"]').get_by_role('button', name='Practice', exact=True).click()
    expect(page.get_by_role('heading', name='Which relation is NOT a function?', exact=True)).to_be_visible()
    default_prompts = finish_first_pass(page, 24)

    page.set_viewport_size({'width': 390, 'height': 844})
    count = page.get_by_role('combobox', name='Questions per type')
    expect(count).to_have_value('2')
    count.select_option('5')
    expect(page.get_by_role('heading', name='First pass complete', exact=True)).to_be_visible()
    page.get_by_role('button', name='Restart First Pass', exact=True).click()
    extended_prompts = finish_first_pass(page, 60)
    assert default_prompts < extended_prompts
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    page.set_viewport_size({'width': 1280, 'height': 850})
    for limit, total in [(3, 36), (4, 48), (2, 24)]:
        count.select_option(str(limit))
        page.get_by_role('button', name=re.compile(r'^(Start|Restart) First Pass$')).click()
        expect(page.get_by_text(f'First pass · Question 1/{total} · Session score 0', exact=True)).to_be_visible()
        expect(page.get_by_role('button', name='Check Answer', exact=True)).to_be_disabled()
    page.get_by_role('button', name=re.compile('Browse 68 Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library.get_by_text(re.compile(r'^68 matching of '))).to_be_visible()
    library.get_by_role('combobox', name='Subskill').select_option(label='Domain')
    expect(library.get_by_text(re.compile(r'^5 matching of '))).to_be_visible()
    check_library_worked_example(page, library)
    print('PASS Functions alternate methods, 2–5 questions per type, scores, restart and after-answer worked examples', flush=True)


def check_alternate_method(reader, title, method, first_step):
    example = reader.get_by_role('region', name=f'Worked example: {title}', exact=True)
    step = example.get_by_text(first_step, exact=False)
    expect(step).to_be_hidden()
    example.get_by_text(f'Another method · {method}', exact=True).click()
    expect(step).to_be_visible()


def check_practice_worked_example(page, button, title, expected_step, *, has_alternate=True, choice_count=None):
    button.click()
    dialog = page.get_by_role('dialog', name='Learn/Study worked example')
    example = dialog.get_by_role('region', name=f'Worked example: {title}', exact=True)
    expect(example).to_be_visible()
    expect(example.get_by_text(expected_step, exact=False)).to_be_visible()
    expect(example.locator('details')).to_have_count(int(has_alternate))
    if choice_count is not None:
        choices = example.get_by_role('list', name='Answer choices')
        expect(choices.get_by_role('listitem')).to_have_count(choice_count)
    assert dialog.evaluate('(dialog) => dialog.scrollWidth <= dialog.clientWidth')
    page.keyboard.press('Escape')
    expect(dialog).to_have_count(0)
    expect(button).to_be_focused()


def check_library_worked_example(page, library):
    search = library.get_by_role('textbox', name='Search practice problems')
    search.fill('√(6 − x)')
    expect(library.get_by_text(re.compile(r'^1 matching of '))).to_be_visible()
    count = library.get_by_role('combobox', name='Questions', exact=True)
    count.select_option('1')
    library.get_by_role('button', name='Start Solving').click()
    view = library.get_by_role('button', name='View worked example', exact=True)
    expect(view).to_have_count(0)
    library.get_by_role('radio').first.check()
    library.get_by_role('button', name='Submit Answer').click()
    check_practice_worked_example(page, view, 'Combine a square-root and a denominator restriction', 'shade to the left')
    expect(library.get_by_role('heading', name=re.compile('Practice set complete'))).to_be_visible()
    library.get_by_role('button', name='Back to library').click()

    search.fill('')
    count.select_option('5')
    library.get_by_role('button', name='Timed Drill', exact=True).click()
    library.get_by_role('button', name='Start Timed Drill').click()
    library.get_by_role('button', name='Browse view').click()
    question = library.locator('article').filter(has_text='ln((x')
    question.get_by_role('radio').first.check()
    question.get_by_role('button', name='Submit Answer').click()
    expect(view).to_have_count(0)
    library.get_by_role('button', name='Finish & see results').click()
    expect(view).to_have_count(1)
    check_practice_worked_example(page, view, 'Find the domain of a logarithm of a quotient', 'For both factors to be positive')


def finish_first_pass(page, question_count):
    check = page.get_by_role('button', name='Check Answer', exact=True)
    worked_example = page.get_by_role('button', name='View worked example', exact=True)
    examples = {
        5: ('Match the outputs for a repeated input', 'so a + 1 and 7 must agree', False),
        13: ('Find slope from standard form', 'to get the point (4, 0)', True),
        14: ('Recognize an undefined slope', 'the slope would require division by zero', False),
        15: ('Find a missing coordinate from the slope', 'take two such steps', True),
        19: ('Find a perpendicular to a horizontal line', 'the x-coordinate stays fixed', False),
        44: ('Find the domain of a product of square roots', 'Both shadings cover the stretch', True),
        45: ('Find every input that gives the target sum', 'The solutions are 0 and 2', False),
        53: ('Find the inverse of a rational function', 'Given an output', True),
    }
    prompts = set()
    score = 0
    for index in range(1, question_count + 1):
        expect(page.get_by_text(f'First pass · Question {index}/{question_count} · Session score {score}', exact=True)).to_be_visible()
        prompt = page.locator('h2[tabindex="-1"]')
        prompts.add(prompt.inner_text())
        expect(check).to_be_disabled()
        expect(worked_example).to_have_count(0)
        choice = page.get_by_role('button', name=re.compile(r'^[A-D]\. ')).first
        choice.click()
        check.click()
        expect(page.get_by_role('status').filter(has_text='Explanation:')).to_be_visible()
        score += 'border-emerald-300' in choice.get_attribute('class')
        expect(worked_example).to_have_count(1)
        if question_count == 24 and index == 1:
            check_practice_worked_example(page, worked_example, 'Look for one input with two outputs',
                                          'assigns 1 to both 2 and 3', has_alternate=False, choice_count=4)
        if question_count == 60 and index in examples:
            title, step, has_alternate = examples[index]
            check_practice_worked_example(page, worked_example, title, step, has_alternate=has_alternate)
        page.get_by_role('button', name='Finish First Pass' if index == question_count else 'Next Question', exact=True).click()

    assert len(prompts) == question_count
    expect(page.get_by_role('heading', name='First pass complete', exact=True)).to_be_focused()
    expect(page.get_by_text(f'{score} of {question_count} correct.', exact=False)).to_be_visible()
    return prompts


def check_tools(page):
    tools = page.get_by_role('button', name='Tools', exact=True)
    tools.click()
    tools.press('Escape')
    expect(tools).to_be_focused()
    expect(tools).to_have_attribute('aria-expanded', 'false')
    tools.click()
    menu = page.locator('#algebra-tools-panel')
    page.mouse.move(2, 2)
    expect(menu).to_be_visible()
    menu.get_by_role('button', name='Algebra Topic Outline').click()
    outline = page.get_by_role('dialog', name=re.compile('Algebra.*Outline'))
    expect(outline.get_by_role('button', name='Functions and Graphs', exact=True)).to_be_visible()
    page.keyboard.press('Escape')
    expect(outline).to_have_count(0)

    tools.click()
    menu.get_by_role('button', name='Formula Reference Sheet').click()
    formulas = page.get_by_role('dialog', name=re.compile('Algebra High-Yield Formula Sheet'))
    copy = formulas.get_by_title('Copy formula text to clipboard').first
    page.evaluate("Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {writeText() {return Promise.reject(new Error('denied'));}}})")
    copy.click()
    expect(formulas.get_by_role('status').filter(has_text='Could not copy')).to_be_visible()
    page.evaluate("Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {writeText() {return Promise.resolve();}}})")
    copy.click()
    expect(copy).to_have_text('Copied')
    print('PASS Tools dismissal, Algebra outline, and accurate clipboard feedback', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {}
        browser = playwright.chromium.launch(**options)
        page = browser.new_page(viewport={'width': 1280, 'height': 850})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        check_catalog(page)
        check_plots(page)
        check_functions(page)
        search = open_algebra(page)
        page.set_viewport_size({'width': 390, 'height': 844})
        search.fill('domain, range')
        page.get_by_role('button', name=DOMAIN, exact=True).click()
        expect(page.locator('.mobile-reader-frame')).to_be_visible()
        page.locator('.mobile-reader-frame').get_by_role('button', name='Back to topic').click()
        check_tools(page)
        assert not errors, errors
        first_pass_page = browser.new_page(viewport={'width': 1280, 'height': 850})
        first_pass_page.on('pageerror', lambda error: errors.append(str(error)))
        check_first_pass(first_pass_page)
        assert not errors, errors
        browser.close()
