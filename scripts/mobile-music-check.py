"""Native audio regression checks in Chromium and WebKit with phone emulation.

These verify decoding and playback, not a physical iPhone's speaker output.
Requires Python Playwright and its Chromium and WebKit browser installations.
"""
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen
from playwright.sync_api import sync_playwright

url = os.environ.get('TEST_URL', 'http://127.0.0.1:4173/ForThul/')
edge = Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
report = []

# Safari requests ranges when inspecting and seeking an audio file.
response = urlopen(Request(url + 'assets/audio/moonlight.mp3', headers={'Range': 'bytes=0-127'}))
assert response.status == 206
assert response.headers['Content-Type'].split(';')[0] in ['audio/mpeg', 'audio/mp3']
assert response.headers['Content-Range'].startswith('bytes 0-127/')
assert len(response.read()) == 128

with sync_playwright() as playwright:
    for name in ['chromium', 'webkit']:
        print(f'Checking native music in {name}...', flush=True)
        options = {'headless': True}
        if name == 'chromium':
            options['args'] = ['--autoplay-policy=document-user-activation-required']
            if edge.exists():
                options['executable_path'] = str(edge)
        browser = getattr(playwright, name).launch(**options)
        context = browser.new_context(**playwright.devices['iPhone 13'])
        # This intentionally removes the previous dependency and verifies that
        # the iPhone media playback session is requested where available.
        context.add_init_script('''
            window.AudioContext = undefined;
            window.webkitAudioContext = undefined;
            window.__audioRoute = { type: 'auto' };
            Object.defineProperty(navigator, 'audioSession', { value: window.__audioRoute });
        ''')
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url)
        audio = page.locator('#love-music')
        audio.wait_for(state='attached')
        assert audio.evaluate('(audio) => audio.loop && audio.autoplay && audio.hasAttribute("playsinline")')
        assert page.evaluate('navigator.audioSession.type') == 'playback'
        # Start by tapping the music control, as reported by the user.
        if page.locator('#sound-toggle').get_attribute('data-state') in ['playing', 'loading']:
            page.locator('#sound-toggle').tap()
        page.locator('#sound-toggle').tap()
        page.wait_for_function('document.querySelector("#sound-toggle").dataset.state === "playing"')
        page.wait_for_function('document.querySelector("#love-music").currentTime > .15')
        info = audio.evaluate('(audio) => ({duration: audio.duration, readyState: audio.readyState, error: audio.error})')
        assert 50 < info['duration'] < 57
        assert info['readyState'] >= 2 and info['error'] is None
        # The end of the track must return to its beginning rather than stop.
        audio.evaluate('(audio) => { audio.currentTime = audio.duration - .2; }')
        page.wait_for_function('document.querySelector("#love-music").currentTime < 2 && !document.querySelector("#love-music").paused')
        assert audio.evaluate('(audio) => !audio.paused && !audio.error')
        # An explicit mute must survive subsequent taps on the page.
        page.locator('#sound-toggle').tap()
        assert audio.evaluate('(audio) => audio.paused')
        page.locator('h1').tap()
        assert page.locator('#sound-toggle').get_attribute('data-state') == 'off'
        # A fresh visit can start by touching content instead of the control.
        page.reload()
        page.locator('h1').tap()
        page.wait_for_function('document.querySelector("#sound-toggle").dataset.state === "playing"')
        page.wait_for_function('document.querySelector("#love-music").currentTime > .15')
        # An interrupted or hidden page recovers without losing the mute choice.
        page.evaluate('''Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
            document.dispatchEvent(new Event('visibilitychange'));''')
        assert page.locator('#love-music').evaluate('(audio) => audio.paused')
        page.evaluate('''Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
            document.dispatchEvent(new Event('visibilitychange'));''')
        page.wait_for_function('document.querySelector("#sound-toggle").dataset.state === "playing"')
        # Recover from a failed media request; never report it as music playing.
        failure_context = browser.new_context(**playwright.devices['iPhone 13'])
        failure = failure_context.new_page()
        failure.goto(url)
        failure.locator('#love-music').evaluate('''(audio) => {
            audio.autoplay = false; audio.pause();
            window.correctMusicSource = audio.src;
            audio.src = new URL('assets/audio/missing-track.mp3', location.href).href;
            audio.load();
        }''')
        failure.wait_for_function('document.querySelector("#sound-toggle").dataset.state === "error" && document.querySelector("#sound-label").textContent === "Retry music"')
        assert failure.locator('#sound-label').inner_text() == 'Retry music'
        failure.locator('#love-music').evaluate('(audio) => { audio.src = window.correctMusicSource; }')
        failure.locator('#sound-toggle').tap()
        failure.wait_for_function('document.querySelector("#sound-toggle").dataset.state === "playing"')
        failure.wait_for_function('document.querySelector("#love-music").currentTime > .15')
        assert not errors, errors
        report.append({'engine': name, 'native_audio': 'passed', 'duration': info['duration'],
                       'checks': ['touch button', 'touch content', 'loop', 'mute', 'visibility recovery',
                                  'media retry', 'playback route', 'no AudioContext dependency']})
        browser.close()

print(json.dumps({'range_requests': 'passed', 'mobile_emulation': report,
                  'limitation': 'Physical iPhone speaker output still needs a device check.'}, indent=2))
