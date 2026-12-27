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
        if search.is_visible():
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
        expect(page.locator('#unavailable-topic-title')).to_have_count(0)
        search = open_algebra(page)
        expect(search).to_have_value(name)
    search.fill('')
    print(f'PASS keyboard accordion, search, preserved catalog state, and all {len(topics)} topic links', flush=True)


def check_functions(page):
    search = page.get_by_role('textbox', name='Search Algebra topics')
    search.fill('domain, range')
    page.get_by_role('button', name=DOMAIN, exact=True).press('Enter')
    reader = page.locator('.mobile-reader-frame')
    expect(reader.get_by_role('heading', name='Rules and essential formulas')).to_be_visible()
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
    tabs.get_by_role('button', name=re.compile('^Mistakes')).click()
    expect(page.get_by_role('heading', name='Mistake Remediation')).to_be_visible()
    tabs.get_by_role('button', name='Progress', exact=True).click()
    expect(page.get_by_role('heading', name='Progress', exact=True)).to_be_visible()
    tabs.get_by_role('button', name='Practice', exact=True).click()
    page.get_by_role('button', name='Start manual review').click()
    expect(page.get_by_text('Active Review Session', exact=True)).to_be_visible()
    page.get_by_title('Cancel session').click()
    page.get_by_role('button', name=re.compile(r'Browse \d+ Questions')).click()
    library = page.locator('#practice-screen-root')
    expect(library).to_be_visible()
    expect(library.get_by_role('button', name=re.compile(r'Relations & Functions')).first).to_have_class(re.compile('bg-blue-50'))
    print('PASS Functions lesson marks, practice focus and grading, quiz, mistakes, progress, manual review, and scoped library', flush=True)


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
        check_functions(page)
        search = open_algebra(page)
        page.set_viewport_size({'width': 390, 'height': 844})
        search.fill('domain, range')
        page.get_by_role('button', name=DOMAIN, exact=True).click()
        expect(page.locator('.mobile-reader-frame')).to_be_visible()
        page.locator('.mobile-reader-frame').get_by_role('button', name='Back to topic').click()
        check_tools(page)
        assert not errors, errors
        browser.close()
