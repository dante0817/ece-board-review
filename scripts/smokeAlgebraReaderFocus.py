"""Check section focus timing and keyboard navigation in desktop and mobile Chrome."""
import os
import re

from playwright.sync_api import expect, sync_playwright
from smokeAlgebraComposition import activate
from smokeAlgebraInequalities import button
from smokeAlgebraPolynomialFunctions import catalog


LESSONS = [
    ('Synthetic Division', 'Read the synthetic-division rows', 'Divide repeatedly to expose factors', 'x', 3),
    ('Graph Transformations (Shifts & Reflections)', 'Shifts, reflections and scale',
     'Function arithmetic and shared domains', 'Subtract', 2),
]


def watch_section_commit(reader, title):
    # Record focus in the microtask after the DOM changes, before a later animation frame can move it.
    reader.evaluate("""(reader, title) => {
        delete reader.dataset.headingFocusedOnCommit;
        const observer = new MutationObserver(() => {
            const heading = reader.querySelector('article h2');
            if (heading?.textContent !== title) return;
            observer.disconnect();
            reader.dataset.headingFocusedOnCommit = String(document.activeElement === heading);
        });
        observer.observe(reader, { childList: true, characterData: true, subtree: true });
    }""", title)


def check_section_commit(reader, title):
    expect(reader.get_by_role('heading', name=title, exact=True)).to_be_focused()
    expect(reader).to_have_attribute('data-heading-focused-on-commit', 'true')


def page_to(reader, control, title, mobile):
    watch_section_commit(reader, title)
    activate(button(reader, control), mobile)
    check_section_commit(reader, title)


def check_keyboard_activity(page, reader, control_name, tab_count):
    activity = reader.locator('figure:has(output)')
    control = button(activity, control_name)
    expect(control).to_have_attribute('aria-pressed', 'false')
    for _ in range(tab_count):
        page.keyboard.press('Tab')
    expect(control).to_be_focused()
    page.keyboard.press('Enter')
    expect(control).to_have_attribute('aria-pressed', 'true')
    page.evaluate('new Promise(resolve => requestAnimationFrame(() => resolve()))')
    expect(control).to_be_focused()
    if control_name == 'x':
        page.keyboard.press('Tab')
        expect(button(activity, 'Divide')).to_be_focused()
        page.keyboard.press('Enter')
        expect(activity.locator('output')).to_contain_text('Remainder 4')
    else:
        expect(activity.locator('output')).to_contain_text('(f − g)(0) = 1 − (−3) = 4')


def contents(page, reader, mobile):
    if mobile:
        button(reader, 'Show contents').tap()
        return page.get_by_role('dialog', name='Lesson contents').get_by_role('navigation', name='Lesson contents')
    return reader.get_by_role('navigation', name='Lesson contents')


def run(browser, mobile):
    for card, previous, title, control, tabs in LESSONS:
        page = browser.new_page(
            viewport={'width': 390, 'height': 844} if mobile else {'width': 1280, 'height': 900},
            is_mobile=mobile, has_touch=mobile,
        )
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        catalog(page, mobile)
        page.get_by_role('textbox', name='Search Algebra topics').fill(card)
        activate(button(page, card), mobile)
        reader = page.locator('.mobile-reader-frame')
        expect(reader.get_by_role('heading', name=previous, exact=True)).to_be_visible()

        for _ in range(3):
            page_to(reader, 'Next section', title, mobile)
            check_keyboard_activity(page, reader, control, tabs)
            page_to(reader, 'Previous', previous, mobile)

        if mobile:
            opener = button(reader, 'Show contents')
            opener.press('Enter')
            dialog = page.get_by_role('dialog', name='Lesson contents')
            expect(dialog).to_be_visible()
            page.keyboard.press('Escape')
            expect(dialog).to_have_count(0)
            expect(opener).to_be_focused()

        toc = contents(page, reader, mobile)
        watch_section_commit(reader, title)
        activate(toc.get_by_role('button', name=re.compile(re.escape(title))), mobile)
        expect(page.get_by_role('dialog', name='Lesson contents')).to_have_count(0)
        check_section_commit(reader, title)
        check_keyboard_activity(page, reader, control, tabs)

        # Selecting the current section should also leave focus on its heading.
        toc = contents(page, reader, mobile)
        activate(toc.get_by_role('button', name=re.compile(re.escape(title))), mobile)
        expect(reader.get_by_role('heading', name=title, exact=True)).to_be_focused()
        assert not errors, errors
        page.close()
        print('PASS', 'mobile Chrome touch emulation' if mobile else 'desktop Chrome',
              title, 'focus during section changes and immediate keyboard activation', flush=True)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        options = {'executable_path': os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {'channel': 'chrome'}
        browser = playwright.chromium.launch(**options)
        run(browser, False)
        run(browser, True)
        browser.close()
