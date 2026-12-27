# LEGENDS OF FANTASY — 로블록스 버전

- `LegendsOfFantasy.rbxlx` : 로블록스 스튜디오에서 바로 여는 게임 파일 (`python3 build.py`로 다시 만듦)
- `Server.lua` : ServerScriptService 안의 Script `LOF_Server` 내용
- `Client.lua` : StarterPlayer > StarterPlayerScripts 안의 LocalScript `LOF_Client` 내용
- 세상(땅·마을·나무·몬스터)은 파일에 들어 있지 않고, 게임이 시작될 때 서버 스크립트가 만듦 → 스튜디오 편집 화면은 비어 보이는 것이 정상. ▶ 플레이를 눌러야 보임
- 숫자(종족·직업·몬스터·성장 공식)는 웹 앱 버전 `../game.js`와 같게 유지. 길이는 웹 1 = 2스터드

## PC방에서 올리는 순서
1. 로블록스 스튜디오 설치 → 로그인
2. `LegendsOfFantasy.rbxlx` 내려받아 스튜디오에서 열기 (파일 > 파일에서 열기)
3. ▶ 플레이로 테스트. 아래 출력 창에 빨간 글씨가 나오면 사진 찍어 Claude에게 보내기
4. 파일 > Roblox에 게시 → 새 게임으로 저장
5. 홈 > 게임 설정 > 보안 > "Studio의 API 서비스 접근 허용" 켜기 (저장 기능 테스트용)
6. 크리에이터 허브에서 공개 범위 설정

## 파일이 안 열릴 때
새 Baseplate 게임을 만들고, ServerScriptService에 Script를 추가해 `Server.lua` 내용을 붙여 넣고,
StarterPlayer > StarterPlayerScripts에 LocalScript를 추가해 `Client.lua` 내용을 붙여 넣으면 같은 게임이 됨
(기본 Baseplate와 SpawnLocation은 스크립트가 알아서 지움).

## v1.0 (2026-12-27) — 웹 v0.9~v1.0 내용을 옮김
- 최고 레벨 400 · 무기 배율 · 마을 몬스터 경험치 30/85/190 (웹과 같음)
- 스킬 3개(Lv.1·4·8) + 🌟 필살기(Lv.80부터 20레벨마다, 직업마다 17개, 칸에는 새 것 2개) — 단추 5칸, 숫자 1~5
- 🃏 능력 카드 13종 · 몬스터 특수 공격(슬라임 덮치기·고블린 돌 던지기·늑대 달려들기, 빨간 바닥 표시)
- 🥚 알 훔치기(용의 둥지 → 마을) · 🐾 펫 9종과 별 · 🏁 3분 사냥 대결(같은 서버 모두) · 순위표 · ➤ 길잡이 화살표
- 아직 웹에만 있는 것: 차원문 지역·보스·임무·전직, 밤 버티기, 일으켜 주기, 진짜 3D 모델·음악
- 시험: `../tools/roblox-test/` (스튜디오가 아닌 흉내 환경). 스튜디오에서는 아직 한 번도 실행해 보지 못함

## v1.1 (2026-12-27)
- 능력 카드 13 → 39종 (웹 v1.1과 같은 카드, 구르기 카드만 없음) · 등급(일반·희귀·영웅·전설) · 🔄 다시 뽑기(골드 20×레벨)
- 수호 구슬은 내 화면에서만 돌고(LocalScript), 피해는 서버가 계산
