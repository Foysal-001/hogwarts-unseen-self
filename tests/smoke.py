"""Optional browser checks. Run from the repo root with Python and Playwright."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from struct import unpack
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def do_GET(self):
        if not self.path.startswith("/site/"):
            self.send_error(404)
            return
        self.path = self.path[len("/site"):]
        super().do_GET()

    def log_message(self, *args):
        pass


def png(page, selector, dimensions):
    with page.expect_download(timeout=20000) as event:
        page.click(selector)
    data = event.value.path().read_bytes()
    assert data[:8] == b'\x89PNG\r\n\x1a\n'
    assert unpack('>II', data[16:24]) == dimensions
    return data


def run(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 850}, reduced_motion='reduce')
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.set_default_timeout(9000)
    page.goto(url)
    page.wait_for_selector('#begin')
    assert page.evaluate("!performance.getEntriesByType('resource').some(r => /wallpapers|layouts/.test(r.name))")
    page.click('#apply')
    page.fill('#ad-fullName', 'Foysal')
    page.click('#ad-generate')
    with page.expect_download() as pdf:
        page.click('#ad-print')
    assert pdf.value.path().read_bytes().startswith(b'%PDF')
    page.click('#homeLink')
    page.click('#begin')
    page.fill('#name', 'Foysal')
    page.click('#start')
    for stage in range(2):
        for i in range(22):
            page.wait_for_selector('.option,#forward')
            if page.query_selector('#forward'):
                break
            page.locator('.option').nth(i % 4).click()
            page.click('#next')
        if stage == 0:
            house = page.locator('h1').inner_text().lower()
            original = (ROOT / 'assets/wallpapers' / (house+'.png')).read_bytes()
            assert png(page, '#wallpaper', unpack('>II', original[16:24])) == original
            png(page, '#personalWall', (1440, 2560))
        page.click('#forward')
    page.click('#forward')
    page.click('#open')
    page.wait_for_selector('#poster')
    assert page.locator('#styles button').count() >= 28
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    page.click('#design16')
    page.click('#layers summary')
    page.select_option('#layer', 'name')
    page.check('#layerOff')
    page.wait_for_function("document.getElementById('poster').groups.name.hidden")
    page.click('#design17')
    assert not page.evaluate("document.getElementById('poster').groups.name.hidden")
    page.click('#design16')
    assert page.is_checked('#layerOff')
    page.click('#restoreLine')
    page.wait_for_function("!document.getElementById('poster').groups.name.hidden")
    page.evaluate("""() => {
        const slider = document.querySelector('#textY');
        slider.value = -35;
        slider.dispatchEvent(new Event('input'));
    }""")
    page.wait_for_function("document.getElementById('poster').groups.name.y === -35")
    page.click('#restoreAll')
    page.click('#placement summary')
    page.evaluate("""() => {
        const slider = document.querySelector('#markX');
        for (let i = 150; i <= 220; i++) {
            slider.value = i;
            slider.dispatchEvent(new Event('input'));
        }
    }""")
    page.wait_for_function("document.getElementById('poster').mark.x === 220")
    page.click('#defaultMark')
    page.click('#design24')
    png(page, '#large', (2400, 3600))
    page.select_option('#mode', index=1)
    page.set_input_files('#file', str(ROOT / 'assets/favicon.png'))
    page.wait_for_selector('#remove')
    page.click('#design21')
    png(page, '#social', (1080, 1620))
    assert not errors, errors
    page.close()
    print(f"Passed at {width}px")


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
            for width in (1280, 390):
                run(browser, f'http://127.0.0.1:{server.server_port}/site/', width)
            browser.close()
        server.shutdown()
