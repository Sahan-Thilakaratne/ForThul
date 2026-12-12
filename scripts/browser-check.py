"""Optional browser checks. Start npm run dev first; requires Python Playwright."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'test-results'
OUTPUT.mkdir(exist_ok=True)
URL = os.environ.get('TEST_URL', 'http://127.0.0.1:4173/ForThul/')
BROWSER = os.environ.get('PLAYWRIGHT_BROWSER')
if not BROWSER:
    edge = Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    if edge.exists():
        BROWSER = str(edge)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, executable_path=BROWSER,
                                        args=['--autoplay-policy=document-user-activation-required'])
    context = browser.new_context(viewport={'width': 1440, 'height': 1050}, device_scale_factor=1)
    context.add_init_script('''
        window.__audioContexts = [];
        if (window.AudioContext) {
            const Original = window.AudioContext;
            window.AudioContext = class extends Original {
                constructor(...args) { super(...args); this.__oscillators = 0; window.__audioContexts.push(this); }
                createOscillator() { this.__oscillators += 1; return super.createOscillator(); }
            };
        }
    ''')
    page = context.new_page()
    errors, failed, external = [], [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda request: failed.append(request.url))
    page.on('request', lambda request: external.append(request.url) if not request.url.startswith(URL.split('/ForThul/')[0]) else None)
    response = page.goto(URL)
    assert response.status == 200
    page.evaluate('document.fonts.ready')
    assert page.title() == 'For Thulaa — A little infinity'
    assert page.locator('h1').inner_text().replace('\n', ' ') == 'If you ever miss me, find me here.'
    page.wait_for_function('window.__audioContexts.length === 1')
    assert page.locator('#sound-toggle').get_attribute('aria-pressed') == 'true', 'Music should be enabled by default'
    assert page.locator('#sound-label').inner_text() == 'Tap for music'
    assert page.evaluate('window.__audioContexts[0].state') == 'suspended', 'Blocked autoplay must wait for a gesture'
    assert page.locator('.salutation').inner_text() == 'My dearest Thulaa,'
    assert page.locator('.wordmark').inner_text().startswith('FOR THULAA')
    assert page.locator('.moon-frame img').evaluate('(image) => image.complete && image.naturalWidth > 0')
    assert page.evaluate("document.fonts.check('16px Cormorant') && document.fonts.check('16px Inter')")
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Desktop overflow'
    page.screenshot(path=str(OUTPUT / 'desktop.png'), animations='disabled')

    # Every same-page navigation link has a real destination.
    assert page.evaluate('''() => Array.from(document.querySelectorAll('a[href^="#"]'))
        .every(a => document.getElementById(a.hash.slice(1)))''')
    page.get_by_role('link', name='Read my letter').click()
    page.wait_for_function('document.querySelector("#sound-toggle").dataset.state === "playing"')
    assert page.evaluate('window.__audioContexts[0].state') == 'running', 'First interaction should start the music'
    page.wait_for_function('window.__audioContexts[0].__oscillators >= 30')
    page.wait_for_function("location.hash === '#letter'")
    page.locator('.letter-paper').wait_for(state='visible')

    for name in ['night', 'heavy', 'remember']:
        button = page.locator(f'[data-note="{name}"]')
        button.click()
        assert page.locator('#note-dialog').evaluate('(dialog) => dialog.open')
        assert page.locator('#note-body p').count() == 3
        assert page.locator('#note-title').inner_text()
        for _ in range(3):
            page.keyboard.press('Tab')
            assert page.evaluate("document.querySelector('#note-dialog').contains(document.activeElement)")
        page.keyboard.press('Escape')
        assert not page.locator('#note-dialog').evaluate('(dialog) => dialog.open')
        page.wait_for_function('!document.body.classList.contains("dialog-open")')
        assert button.evaluate('(element) => element === document.activeElement'), 'Focus should return'
        assert not page.locator('body').evaluate('(body) => body.classList.contains("dialog-open")')

    # Close button and clicking the backdrop also work.
    page.locator('[data-note="night"]').click()
    page.get_by_role('button', name='Close this letter').click()
    assert not page.locator('#note-dialog').evaluate('(dialog) => dialog.open')
    page.locator('[data-note="night"]').click()
    page.mouse.click(5, 5)
    assert not page.locator('#note-dialog').evaluate('(dialog) => dialog.open')

    initial_thought = page.locator('#light-thought').inner_text()
    page.locator('#light-button').click()
    page.wait_for_function('(initial) => document.querySelector("#light-thought").innerText !== initial', arg=initial_thought)
    assert page.locator('#light-thought').get_attribute('aria-live') == 'polite'
    first_thought = page.locator('#light-thought').inner_text()
    page.locator('#light-button').click()
    page.wait_for_function('(initial) => document.querySelector("#light-thought").innerText !== initial', arg=first_thought)

    sound = page.locator('#sound-toggle')
    assert sound.get_attribute('data-state') == 'playing'
    sound.click()
    assert sound.get_attribute('aria-pressed') == 'false'
    assert page.locator('#sound-label').inner_text() == 'Music off'
    page.locator('#light-button').click()
    assert sound.get_attribute('aria-pressed') == 'false', 'Other interactions must respect an explicit mute'
    page.wait_for_function('window.__audioContexts[0].state === "suspended"')
    sound.click()
    page.wait_for_function('document.querySelector("#sound-toggle").dataset.state === "playing"')
    assert page.evaluate('window.__audioContexts[0].state') == 'running'
    # Hiding the page pauses playback, and returning resumes it if not muted.
    page.evaluate('''Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
        document.dispatchEvent(new Event("visibilitychange"));''')
    page.wait_for_function('window.__audioContexts[0].state === "suspended"')
    page.evaluate('''Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
        document.dispatchEvent(new Event("visibilitychange"));''')
    page.wait_for_function('document.querySelector("#sound-toggle").dataset.state === "playing"')

    widths = [320, 375, 390, 600, 768, 1024, 1440]
    for width in widths:
        page.set_viewport_size({'width': width, 'height': 844})
        page.goto(URL)
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'Overflow at {width}px'
        assert page.locator('#sound-toggle').is_visible()
        assert page.locator('.button-gold').is_visible()
        assert page.locator('.moon-frame img').is_visible()
        if width <= 600:
            assert page.locator('[data-note="night"] .card-title').inner_text() == 'When the night feels long'
            assert page.locator('[data-note="heavy"] .card-title').inner_text() == 'When the world feels heavy'
            assert page.locator('[data-note="remember"] .card-title').inner_text() == 'When you need to remember'
            assert 'quiet, you remain.' in page.locator('#letter-title').inner_text()
        if width == 390:
            # Scroll the real page to exercise every reveal before capturing
            # a full-page image; screenshots alone don't trigger intersections.
            for element in page.locator('.reveal').all():
                element.scroll_into_view_if_needed()
                page.wait_for_function('(element) => element.classList.contains("visible")', arg=element.element_handle())
            page.evaluate('scrollTo({top: 0, behavior: "instant"})')
            page.screenshot(path=str(OUTPUT / 'mobile.png'), animations='disabled', full_page=True)
            page.locator('[data-note="heavy"]').click()
            bounds = page.locator('#note-dialog').bounding_box()
            assert bounds['x'] >= 0 and bounds['x'] + bounds['width'] <= width
            page.screenshot(path=str(OUTPUT / 'mobile-letter.png'), animations='disabled')
            page.keyboard.press('Escape')

    reduced = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    reduced_page = reduced.new_page()
    reduced_page.goto(URL)
    assert reduced_page.locator('#stardust').evaluate('(canvas) => getComputedStyle(canvas).display') == 'none'
    assert reduced_page.locator('.wish-orbit-two').evaluate('(element) => getComputedStyle(element).animationName') == 'none'
    reduced_page.locator('#light-button').click()
    reduced_page.wait_for_function('document.querySelector("#light-thought").textContent.includes("earn a place")')

    no_audio = browser.new_context()
    no_audio.add_init_script('window.AudioContext = undefined; window.webkitAudioContext = undefined;')
    unavailable = no_audio.new_page()
    unavailable.goto(URL)
    unavailable.locator('#sound-toggle').click()
    assert unavailable.locator('#sound-label').inner_text() == 'No audio'
    assert unavailable.locator('#sound-toggle').get_attribute('aria-pressed') == 'false'

    no_js = browser.new_context(java_script_enabled=False, viewport={'width': 390, 'height': 844})
    static_page = no_js.new_page()
    static_page.goto(URL)
    assert static_page.locator('.letter-paper').is_visible(), 'Main letter must remain readable without JS'
    assert not errors, errors
    assert not failed, failed
    assert not external, external
    print(json.dumps({'result': 'passed', 'responsive_widths': widths, 'dialog_checks': 3,
                      'audio': 'default enabled, first gesture, active score, mute, visibility pause, and unavailable fallback passed',
                      'accessibility': 'dialog focus, Escape, reduced motion, and no-JS letter passed',
                      'runtime_errors': errors, 'failed_requests': failed, 'external_requests': external,
                      'screenshots': str(OUTPUT)}, indent=2))
    # In an autoplay-allowed browser, music must begin without any input.
    autoplay_browser = playwright.chromium.launch(headless=True, executable_path=BROWSER,
                                                  args=['--autoplay-policy=no-user-gesture-required'])
    automatic = autoplay_browser.new_page()
    automatic.goto(URL)
    automatic.wait_for_function('document.querySelector("#sound-toggle").dataset.state === "playing"')
    assert automatic.locator('#sound-label').inner_text() == 'Music on'
    automatic.locator('#sound-toggle').click()
    assert automatic.locator('#sound-label').inner_text() == 'Music off'
    autoplay_browser.close()
    browser.close()
