# LEGENDS OF FANTASY 배포 전에 실행: 파일 내용으로 버전 번호를 만들어 index.html·version.json에 넣어요
# → 앱을 열 때 새 버전이 있으면 바로 새로 받아요 (GitHub 10분 캐시 피하기)
# 모델(models/)·음악(music/)·gltf.js가 바뀌어도 버전이 바뀌어요
import hashlib, json, os, re
D = os.path.dirname(os.path.abspath(__file__))
idx = os.path.join(D, 'index.html')
h = open(idx, encoding='utf-8').read()
norm = re.sub(r"var LFV='[0-9a-f]*'", "var LFV=''", h)
m = hashlib.sha1(norm.encode()); m.update(open(os.path.join(D, 'game.js'), 'rb').read())
for extra in ['gltf.js']:
    f = os.path.join(D, extra)
    if os.path.exists(f): m.update(open(f, 'rb').read())
for sub in ['models', 'music']:
    d = os.path.join(D, sub)
    if os.path.isdir(d):
        for n in sorted(os.listdir(d)): m.update(n.encode()); m.update(hashlib.sha1(open(os.path.join(d, n), 'rb').read()).digest())
v = m.hexdigest()[:10]
h = re.sub(r"var LFV='[0-9a-f]*'", "var LFV='" + v + "'", h)
open(idx, 'w', encoding='utf-8').write(h)
json.dump({'v': v}, open(os.path.join(D, 'version.json'), 'w'))
print('version', v)
