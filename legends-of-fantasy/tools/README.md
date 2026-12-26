# 패치할 때마다 돌리는 확인 (Claude 작업 환경용)
저장소 맨 위에서 `python3 -m http.server 8124` 를 켜고 `node legends-of-fantasy/tools/<파일>` 실행. (playwright·크롬 경로는 작업 환경 기준이라 다른 곳에서는 고쳐야 함)
- `test-distance.mjs` — 몬스터와 떨어져 있으면 안 맞는지 (v0.4~v0.8의 잘못이 다시 생기지 않게)
- `test-balance.mjs` — 직업별 한 방·초당 피해·잡는 시간·버티는 횟수·보스 시간 표, 이야기 임무만 따라갔을 때 지역마다 레벨, 패치 선물
- `test-flow.mjs` — 새 캐릭터부터 사냥·스킬·탑·친구·저장·모델 없이 실행까지 오류가 없는지
