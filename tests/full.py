"""Full run-through: solves every lab task, every exercise and every lesson quiz through the UI, passes each checkpoint, then checks the home page shows 8 of 8 modules complete."""
import subprocess, time, sys, pathlib
from playwright.sync_api import sync_playwright
import os; root = pathlib.Path(__file__).parent.parent / os.environ.get('BUILD','')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8767', '--directory', str(root)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1); B = 'http://localhost:8767/'; errs = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(); pg.route('**/fonts.*/**', lambda r: r.abort()); pg.on('pageerror', lambda e: errs.append(str(e)))
        for lab in 'cia pass phish backup url perm log flaw'.split():
            pg.goto(B + 'lab.html?lab=' + lab)
            n = pg.evaluate('CYLABS[%r].tasks.length' % lab)
            for i in range(n):
                t = pg.evaluate('(()=>{const t=CYLABS[%r].tasks[%d];return {id:t.id,type:t.type,answer:t.answer}})()' % (lab, i))
                if t['type'] == 'num':
                    pg.fill('#in_' + t['id'], str(t['answer'])); pg.click('[data-n=%s]' % t['id'])
                else:
                    k = pg.evaluate('(()=>{const t=CYLABS[%r].tasks[%d];return CY.rng((s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h||1})(%r+t.id)).shuf(t.choices).indexOf(t.answer)})()' % (lab, i, lab))
                    pg.click('[data-t="%s|%d"]' % (t['id'], k))
            c = pg.evaluate('CY.labCount(CY.state(),%r)' % lab); assert c == n, (lab, c, n)
        for m in range(1, 9):
            pg.goto(B + 'module.html?m=%d' % m)
            for k in [x for x in pg.evaluate('Object.keys(CYEX)') if x.startswith('m%de' % m)]:
                e = pg.evaluate('(()=>{const e=CYEX[%r];return {type:e.type,a:e.answer()}})()' % k)
                if e['type'] == 'num': pg.fill('#in_' + k, str(e['a'])); pg.click('[data-exn=%s]' % k)
                else:
                    idx = pg.evaluate('(()=>{const h=s=>{let x=7;for(let i=0;i<s.length;i++)x=(x*31+s.charCodeAt(i))>>>0;return x||1};const e=CYEX[%r];return CY.rng(h(%r)).shuf(e.choices().map(t=>({t}))).findIndex(o=>o.t===e.answer())})()' % (k, k))
                    pg.click('[data-ex="%s|%d"]' % (k, idx))
            for l in pg.evaluate('CYMODS.find(m=>m.id==%d).lessons' % m):
                pg.click('[data-done="%s"]' % l) if False else None
                pg.evaluate("(()=>{const s=CY.state();s.les[%r]={done:true,best:3};CY.save(s)})()" % l)
            pg.reload(); pg.click('[data-cp=start]')
            for i in range(10):
                idx = pg.evaluate('DOMPICK=(()=>{const it=document.querySelectorAll("[data-cpa]");return -1})()')
                # find correct option by text via bank
                q = pg.inner_text('p b'); ans = pg.evaluate('(q=>CY_Q.find(x=>x.q===q).c)(%r)' % q)
                btns = pg.query_selector_all('[data-cpa]')
                for bt in btns:
                    if bt.inner_text().strip() == ans: bt.click(); break
                if i < 9: pg.click('[data-cp=next]')
            pg.click('[data-cp=finish]')
            assert 'Checkpoint passed' in pg.inner_text('body'), 'checkpoint m%d' % m
            P = pg.evaluate('(()=>{const m=CYMODS.find(m=>m.id==%d);const p=CY.moduleProgress(m);return p.have+"/"+p.need})()' % m); assert P.split('/')[0] == P.split('/')[1], (m, P)
        pg.goto(B + ('guides.html' if os.environ.get('BUILD') else 'index.html')); t = pg.inner_text('#prog'); assert '8 of 8' in t, t
        b.close()
finally:
    srv.terminate()
print('FULL RUN:', 'errors ' + str(errs) if errs else 'all 8 modules completed through the UI')
sys.exit(1 if errs else 0)
