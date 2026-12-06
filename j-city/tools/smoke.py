# J-City 자동 점검: 세 세계를 헤드리스 브라우저(가로 휴대폰 844×390)로 열어 보고 스크린샷·오류를 남겨요
# 사용: python3 j-city/tools/smoke.py [출력폴더=/tmp/jc_smoke]   (저장소 맨 위에서)
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/jc_smoke'
os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen(['python3', '-m', 'http.server', '8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
errs = []
ok = True
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        pg.on('console', lambda m: errs.append('console ' + m.text) if m.type == 'error' and 'WebSocket' not in m.text and 'ERR_' not in m.text else None)
        for w, extra in [('kingdom', ''), ('creative', ''), ('war', '[data-pvp="0"]')]:
            pg.goto('http://localhost:8765/j-city/'); pg.evaluate("localStorage.clear();localStorage.setItem('jc-who','jh')"); pg.reload(); pg.wait_for_timeout(1500)
            if w == 'kingdom': pg.screenshot(path=f'{OUT}/0_start.png')
            pg.evaluate(f"document.querySelector('[data-world={w}]{extra}').click()"); pg.wait_for_timeout(3500)
            if w == 'war':
                pg.evaluate("G.War.S()[0].coins=500;for(let i=0;i<6;i++)G.War.make(0,0);G.War.order(0,'charge');for(let i=0;i<300;i++)G.War.update(0.05,i*0.05)")
                pg.wait_for_timeout(800)
            pg.screenshot(path=f'{OUT}/{w}_1.png')
            pg.evaluate("G.P.pitch=-0.35;G.P.yaw+=1.2"); pg.wait_for_timeout(800); pg.screenshot(path=f'{OUT}/{w}_2.png')
            pg.evaluate("document.getElementById('bCity').click()"); pg.wait_for_timeout(2500); pg.screenshot(path=f'{OUT}/{w}_sky.png')
            info = pg.evaluate("({mode:G.W.mode, chunks:Object.keys(G.W).length, puffs:G.Mon.puffs.length})")
            print(w, info)
        b.close()
finally:
    srv.terminate()
if errs:
    ok = False
    print('ERRORS:'); [print(' ', e) for e in errs[:30]]
print('SMOKE', 'OK' if ok else 'FAIL', '→ 스크린샷', OUT)
sys.exit(0 if ok else 1)
