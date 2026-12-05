# J-City 배포 전에 실행: 파일 내용으로 버전 번호를 만들어 index.html·version.json에 넣어요
# → 앱을 열 때 새 버전이 있으면 바로 새로 받아요 (GitHub 10분 캐시·아이폰 홈 화면 앱 캐시 피하기)
import hashlib, json, os, re
D = os.path.dirname(os.path.abspath(__file__))
idx = os.path.join(D, 'index.html')
h = open(idx, encoding='utf-8').read()
norm = re.sub(r'\?v=[0-9a-f]{10}', '', re.sub(r"const JCV = '[0-9a-f]*'", "const JCV = ''", h))
m = hashlib.sha1(norm.encode())
for f in sorted(os.listdir(os.path.join(D, 'js'))):
    m.update(open(os.path.join(D, 'js', f), 'rb').read())
v = m.hexdigest()[:10]
h = re.sub(r'(src="js/[a-z]+\.js)(\?v=[0-9a-f]{10})?"', r'\1?v=' + v + '"', h)
h = re.sub(r"const JCV = '[0-9a-f]*'", "const JCV = '" + v + "'", h)
open(idx, 'w', encoding='utf-8').write(h)
json.dump({'v': v}, open(os.path.join(D, 'version.json'), 'w'))
print('version', v)
