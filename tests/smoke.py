"""Smoke test: loads every page over a local server, fails on any console/page error, then drives a module, a lab, and the exam.
Run: python3 tests/smoke.py"""
import subprocess, time, sys, pathlib
from playwright.sync_api import sync_playwright
import os; root = pathlib.Path(__file__).parent.parent / os.environ.get('BUILD','')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--directory', str(root)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1); errs = []; B = 'http://localhost:8765/'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 800}); pg.route('**/fonts.*/**', lambda r: r.abort())
        pg.on('pageerror', lambda e: errs.append(('pageerror', str(e)))); pg.on('console', lambda m: errs.append(('console', m.text)) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        pages = ['index.html', 'exam.html', 'career.html'] + (['guides.html', 'labs.html'] if os.environ.get('BUILD') else []) + ['module.html?m=%d' % i for i in range(1, 9)] + ['lab.html?lab=' + k for k in 'cia pass phish backup url perm log flaw'.split()]
        for u in pages:
            pg.goto(B + u); pg.wait_for_timeout(200)
            if pg.evaluate('document.documentElement.scrollWidth > innerWidth + 1'): errs.append(('overflow', u))
            if len(pg.inner_text('body')) < 200: errs.append(('empty', u))
        # a lab: answer every task correctly by clicking the right choice is data-driven, so just check the engine marks a numeric task
        pg.goto(B + 'lab.html?lab=pass'); pg.fill('#in_t1', '100000'); pg.click('[data-n=t1]')
        assert 'solved' in pg.inner_text('body'), 'numeric lab task did not mark solved'
        pg.goto(B + 'lab.html?lab=cia'); pg.click('[data-t^="t1|"] >> nth=0')
        # module: do an exercise + lesson quiz
        pg.goto(B + 'module.html?m=2'); pg.fill('#in_m2e1', '10,000'); pg.click('[data-exn=m2e1]')
        assert pg.evaluate("CY.state().ex.m2e1===true"), 'exercise not saved'
        # exam: start practice, answer, finish
        pg.goto(B + 'exam.html'); pg.click('[data-start=practice]'); pg.click('[data-ans="0"]'); assert 'Correct' in pg.inner_text('body') or 'Not quite' in pg.inner_text('body')
        if os.environ.get('BUILD') == 'build2':  # Build #2 assistant: search, definition, chips, next steps
            pg.goto(B + 'index.html'); pg.fill('#q', 'what is phishing'); pg.press('#q', 'Enter')
            assert 'definition' in pg.inner_text('#answer').lower() and 'phishing' in pg.inner_text('#answer').lower(), 'definition missing'
            pg.fill('#q', '#password'); pg.press('#q', 'Enter'); assert 'Password lab' in pg.inner_text('#answer'), 'lab search'
            for c in ['progress', 'notstarted', 'next', 'phishing', 'labs', 'quiz']:
                pg.click('[data-chip=%s]' % c); assert len(pg.inner_text('#answer')) > 30, c
            pg.click('[data-chip=quiz]'); pg.click('[data-q="0"]'); assert 'Correct' in pg.inner_text('#answer') or 'Not quite' in pg.inner_text('#answer')
            pg.click('#review'); assert 'next steps' in pg.inner_text('#answer').lower()
            assert 'Good' in pg.inner_text('#hello')
        if os.environ.get('BUILD') == 'build3':  # Build #3: skyline hero + expandable tiles
            pg.goto(B + 'index.html'); assert pg.query_selector('svg.sky'), 'skyline missing'
            pg.click('.tile >> nth=0'); assert pg.is_visible('#panel') and 'Guide' in pg.inner_text('#panel'), 'tile panel'
            pg.click('.tile >> nth=0'); assert not pg.is_visible('#panel'), 'tile did not close'
        b.close()
finally:
    srv.terminate()
print('ERRORS:', errs if errs else 'none')
sys.exit(1 if errs else 0)
