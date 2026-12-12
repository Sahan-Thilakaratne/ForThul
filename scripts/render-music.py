"""Render the original score to a phone-friendly, self-hosted MP3.

Optional authoring requirements: Python Playwright, Chromium or Edge, FFmpeg.
The normal website build uses the checked-in MP3 and requires none of these.
"""
from pathlib import Path
import json
import os
import subprocess
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
temporary = root / 'test-results'
temporary.mkdir(exist_ok=True)
output = root / 'assets' / 'audio'
output.mkdir(parents=True, exist_ok=True)
browser_path = os.environ.get('PLAYWRIGHT_BROWSER')
edge = Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
if not browser_path and edge.exists():
    browser_path = str(edge)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, executable_path=browser_path)
    page = browser.new_page(accept_downloads=True)
    page.set_content('<title>Render original moonlight score</title>')
    page.add_script_tag(path=str(root / 'scripts' / 'compose-music.js'))
    metrics = page.evaluate('window.renderMoonlightMusic()')
    assert metrics['peak'] < 1, 'The source music must not clip'
    assert metrics['rms'] > .001, 'The source music must contain an audible signal'
    with page.expect_download() as download_info:
        page.evaluate('''() => {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(window.moonlightWav);
            link.download = 'moonlight.wav';
            document.body.appendChild(link);
            link.click();
        }''')
    wav = temporary / 'moonlight.wav'
    download_info.value.save_as(wav)
    browser.close()

# Normalize to a gentle but audible level on phone speakers, with headroom.
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(wav),
                '-af', 'loudnorm=I=-18:TP=-2:LRA=9', '-ar', '44100', '-ac', '2',
                '-c:a', 'libmp3lame', '-b:a', '160k', '-map_metadata', '-1',
                '-metadata', 'title=A little infinity', '-metadata', 'artist=For Thulaa',
                str(output / 'moonlight.mp3')], check=True)
print(json.dumps({'source': metrics, 'mp3_bytes': (output / 'moonlight.mp3').stat().st_size}, indent=2))
