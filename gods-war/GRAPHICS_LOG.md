# 신들의 전쟁 — 그래픽 업그레이드 일지

매일 새벽 하나씩 "보이는 모습"을 낫게 만든다. 돈 드는 것 안 씀(코드 + GitHub CC0 에셋만).

## 🔋 배터리 규칙 (v108부터 — 새 그래픽을 넣을 때 꼭 지키기)
- 절약 모드(기본)에서는 06b-power.js PWR 가 화면에서 지름 약 5픽셀보다 작게 보이거나 안개에 덮인 물체를 저절로 안 그림. 멀리서도 꼭 보여야 하는 표시(길잡이 빛기둥 등)는 mesh.userData.noLod=true 또는 material.fog=false.
- CSS 의 `infinite` 애니메이션은 절약 모드에서 한 번만 돌고 멈춤(body.eco.pwPlay). 계속 움직여야 하면 3D 프레임(update)에서 움직이기 — CSS 무한 애니메이션은 3D가 쉬어도 화면 전체를 120Hz로 다시 그리게 함.
- WebGL 화면을 drawImage/readPixels 로 읽지 않기(그래픽 칩이 멈춰 기다림). 꼭 필요하면 바뀔 때만.
- 매 장 getBoundingClientRect·getComputedStyle 부르지 않기(화면 배치 다시 계산). 화면 전체를 덮는 반투명 겹(div) 새로 만들지 않기.
- 확인: 들판(REGIONS[내 세계*3+1])에서 renderer.info.render.calls 가 절약 모드 250 아래인지.

## 후보 표
| # | 업그레이드 | 어디(파일·함수) | 상태 |
|---|---|---|---|
| 1 | 타격감: 데미지 숫자 튀기(+버그 수정) · 맞으면 하얗게 번쩍 | 01-head.html .lbl.dmg · 03-core.js floatDmg · 03b-visual.js hitTint | ✅ v13 |
| 2 | 레벨업·승급 연출(빛기둥·고리·화면 금빛) | 03d-celebrate.js · 03-core.js gainXp · 04-game.js finishTrial | ✅ v18 |
| 3 | 세계별 분위기: 아스가르드 오로라(밤), 에덴 빛줄기, 인도 꽃잎, 올림푸스 구름 | 03e-atmo.js ATMO | ✅ v20 |
| 4 | 스킬 이펙트 다듬기(충격파 고리·잔상) | 03f-skillfx.js SFX · 04-game.js useSkill | ✅ v21 |
| 5 | 💤 쉬는 친구 캐릭터 반투명 + zzz 입자 | 03g-dream.js DREAM · 04c-mmo.js 쉬는 친구 | ✅ v23 |
| 6 | 물 반사·물결 반짝임 | 03-core.js 물 셰이더 | ✅ v25 |
| 7 | 로딩·첫 화면 꾸미기 | 01-head.html · 06-ui.js | ✅ v26 |
| 8 | 거대 보스 등장 연출(땅 흔들림·그림자·이름 큰 글씨) | 04d-fun.js tickTitan | ✅ v29 |
| 9 | 보물·장비 획득 연출(등급 색 빛기둥·상자 열림) | 04-game.js 드롭 · 03d-celebrate.js | ✅ v30 |
| 11 | 기술에 맞은 괴물 반응(뒤로 밀리는 모습만·짧은 멈춤) + 죽으면 쓰러짐 | 03i-hitfeel.js · 04-game.js damageMob/killMob | ✅ v34 |
| 12 | 친구(PEERS)가 기술 쓸 때도 마법진·충격파 보이기 | 05-net.js 받는 쪽만 · 03f-skillfx.js | ✅ v40 |
| 10 | 카메라가 내려다보는 각도라 하늘이 거의 안 보임 → 확대(가까이)할 때 살짝 올려다보기 / 먼 산·구름 실루엣 | 06-ui.js 카메라 · 03j-horizon.js | ✅ v35 |
| 13 | 괴물 공격 예고(빨간 바닥 표시·몸 움츠림) — 모습만(공격 시간 그대로) | 03k-warn.js · 04-game.js tickMobs | ✅ v38 |
| 14 | HUD 창·버튼 게임다운 테두리(금속 테두리·그라데이션·눌림 반짝) | 01-head.html · 06-ui.js 눌림 반짝 | ✅ v39 |
| 16 | 기술 쿨타임 끝나면 버튼이 반짝(준비됨 알림) | 06-ui.js 쿨타임 표시 · 01-head.html | ✅ v41 |
| 17 | 메뉴 창(가방·상점) 탭·목록 줄 게임다운 디자인(등급 테두리·아이콘 칸) | 01-head.html .row · 06-ui.js | ✅ v43 |
| 15 | 걸을 때 발자국·눈밭 발먼지, 달릴 때 흙먼지 | 03l-step.js · 06-ui.js 이동 | ✅ v44 |

| 18 | 괴물·보스 머리 위 체력바 게임다운 디자인(테두리·줄어드는 흰 잔상) | 03-core.js hpBar · 01-head.html | ✅ v45 |
| 19 | 화면 색감 톤 보정(세계별 살짝 따뜻/차갑게, 비네트) — 높음일 때만 | 03b-visual.js GRADE · 06-ui.js | ✅ v46 |
| 20 | 전쟁 연출(깃발 펄럭임·시작 함성 배너·진영 색 빛) | 04ba-warfx.js · 04b-war.js tickWar | ✅ v48 |
| 21 | 밤하늘 별똥별·반딧불 | 03m-night.js NIGHTFX · 06-ui.js | ✅ v50 |
| 22 | 치명타 숫자 디자인(크게·금빛·흔들림) + 연타 숫자 쌓기 | 03-core.js floatDmg · 01-head.html | ✅ v54 |
| 23 | 신수(펫) 따라다닐 때 통통 튀는 걸음·기쁨 표시 | 04d-fun.js petAnim·petJoy | ✅ v57 |
| 24 | 장비 바꿔 낄 때 몸에 빛이 감기는 연출 + 무기 휘두를 때 궤적(트레일) 더 굵고 등급 색 | 03n-slash.js SLASH · 04-game.js attack · 03c-models.js refreshGear | ✅ v58 |
| 25 | 화면 위 보스 체력바 자리(가운데 위)를 이름·초상 칸 있는 넓은 판으로 · 페이즈 표시 | 01-head.html #bossbar · 03o-bossbar.js | ✅ v59 |
| 26 | 물가·호수 가장자리 거품 띠 + 물에 들어가면 물보라 고리 | 03-core.js 물 셰이더(거품 띠는 v25에 있음) · 03l-step.js | ✅ v60 |
| 27 | 나무·풀이 바람에 흔들림(정점 셰이더, 높음만) | 03c-models.js treeSwayMat · onHexReady | ✅ v55 |
| 28 | 괴물 죽을 때 쓰러진 뒤 빛 조각으로 흩어지며 사라짐(지금은 그냥 없어짐) | 03i-hitfeel.js · 04-game.js killMob | ✅ v61 |
| 29 | 미니맵 테두리·방위 꾸미기(나침반 눈금·내 방향 부채꼴 빛) | 04f-map.js · 01-head.html #minimap | ✅ v62 |
| 30 | 구름 그림자가 땅 위를 천천히 지나감(높음만, 셰이더) | 03p-cloudshade.js · 06-ui.js | ✅ v63 |
| 31 | 포션 마실 때 몸에 초록 회복 나선·숫자 연출 | 03q-heal.js · 04-game.js usePotion · 06-ui.js | ✅ v64 |
| 32 | 금화 주울 때 화면 위 금화 칸으로 날아가는 동전 | 03r-coinfly.js · 04-game.js killMob · 01-head.html | ✅ v65 |
| 33 | 기술 버튼 누를 때 버튼 둘레 쿨타임 시계바늘 빛·눌림 물결 | 06-ui.js · 01-head.html .acts | ✅ v67 |
| 34 | 괴물 걸음·숨쉬기 애니메이션(가만히 있을 때 살짝 들썩, 걸을 때 몸 기울임) | 03s-mobanim.js · 04-game.js tickMobs | ✅ v68 |
| 35 | 상자·보물 지도 줍기 때 화면 쪽으로 빨려드는 아이콘 + 가방 버튼 톡 튐 | 03t-pickfly.js · 04z-events.js · 01-head.html | ✅ v70 |
| 36 | 먼 산 위 눈 덮인 봉우리 반짝임·노을 빛 테두리(하늘 쪽) | 03j-horizon.js | ✅ v66 |
| 37 | 수도 광장 바닥 무늬(돌 타일·문양) 셰이더 | 03-core.js plazaTex · ground | ✅ v71 |
| 38 | 아스가르드 눈 오는 날엔 안개가 짙어 먼 산이 안 보임 → 눈보라 날 안개 살짝 걷기·산 실루엣 조금 진하게 | 03j-horizon.js · 03b-visual.js 날씨 | ✅ v77 |
| 39 | 레벨업·칭호 큰 글씨가 화면 가운데를 오래 가림 → 크기·시간 줄이고 위쪽으로 | 03d-celebrate.js · 01-head.html | ✅ v72 |
| 40 | 괴물 그림자: 발밑 동그란 그림자가 몸 크기·높이에 맞게(날 땐 작고 흐리게) | 03-core.js 그림자 · 03s-mobanim.js | ✅ v79 |
| 41 | 점프 착지 먼지 고리·착지 찌그러짐(캐릭터 스쿼시) | 06-ui.js jump · 03l-step.js | ✅ v73 |
| 42 | 지역 들어갈 때 큰 지역 이름 배너(금빛 장식선·서서히 나타남) | 06-ui.js 지역 표시 · 01-head.html #region | ✅ v80 |
| 43 | 퀘스트 완료 때 임무 칸 금빛 체크·줄 반짝 | 04-game.js renderQuests · 01-head.html #quest | ✅ v82 |
| 44 | 축제·이야기 안내 토스트(가운데 큰 글씨)도 오래 가림 → 위쪽 띠로 정리(v72 배너처럼) | 03-core.js toast · 01-head.html #toast | ✅ v78 |
| 45 | 눈밭(밝은 땅)에서 착지·발먼지가 흰색이라 안 보임 → 땅 색보다 살짝 어두운 그림자 고리 | 03l-step.js ring·puff 색 | ✅ v81 |
| 46 | 내 캐릭터 발밑 선택 고리(은은한 금빛 원·천천히 회전)로 무리 속에서 나 찾기 | 03v-myring.js MYRING · 06-ui.js | ✅ v86 |
| 47 | 공격 버튼 길게 누르면 버튼 둘레 기 모으는 빛(모습만, 공격 규칙 그대로) | 04zo-atkcharge.js ATKCHG · 01-head.html .act.atk.chg/.full/.rel | ✅ v91 |
| 48 | 괴물 이름표 디자인(레벨 색 배지·보스는 금테 리본) | 03x-mobtag.js mobTag · 04-game.js tickMobs · 01-head.html .mtag | ✅ v90 |
| 49 | 내가 맞을 때 화면 가장자리 붉은 번쩍 + 체력 낮으면 심장 박동 비네트 | 03w-hurtfx.js HURTFX · 01-head.html #hurtdir·#lowhp · 04-game.js hurtPlayer | ✅ v87 |
| 50 | 상점·가방 창 열고 닫을 때 쓱 미끄러지며 커지는 등장 애니메이션 | 01-head.html .layer/.card cardIn·cardOut · 06-ui.js card·closeLayer·cardStagger | ✅ v93 |
| 51 | 수도 건물 창문 밤에 노란 불빛(재질 발광, 그리기 호출 그대로) | 03y-winglow.js winGlowMat·dayNight 감싸기 · 03c-models.js onHexReady | ✅ v94 |
| 52 | 경험치 바 차오를 때 빛 알갱이가 흐르고 꽉 차기 직전 반짝 | 03z-xpbar.js XPBAR · 01-head.html .bar.xp gain/near/lvup·.xpsp | ✅ v96 |
| 53 | 죽었을 때 화면 흑백 + 천천히 쓰러지는 카메라 · 부활 때 빛기둥 | 03za-deathfx.js DEATHFX · 06-ui.js 카메라·showDeath · 04-game.js respawn · 01-head.html body.dying | ✅ v97 |
| 54 | 기술 버튼 아이콘을 글씨 대신 그림(무료 이모지/CSS 문양)+글씨 작게 | 04va-skicon.js SKICON · 01-head.html .act.skl.hasic .sic | ✅ v99 |
| 55 | 괴물 처치 때 경험치 구슬이 몸에서 나와 내 쪽으로 빨려듦 | 03zb-xpfly.js XPFLY · 04-game.js killMob · 01-head.html .xpfly·.bar.xp.xphit | ✅ v98 |
| 56 | 메뉴 버튼(가방·임무·세계·상점) 글씨 옆 작은 그림 아이콘 + 새 소식 빨간 점 반짝 | 04zt-menuic.js MENUIC · 01-head.html .mbtn.hasmic/.newdot | ✅ v100 |
| 57 | 내 캐릭터 림라이트(가장자리 빛)로 배경에서 또렷이 — 높음만 | 04zu-rim.js RIM(내 캐릭터 재질만 복사·onBeforeCompile) | ✅ v102 |
| 58 | 왼쪽 위 내 정보 칸에 얼굴 초상 동그라미(세계 색 테두리) | 04zz-portrait.js PORTRAIT(구석 작은 칸에 얼굴 찍어 복사) · #portrait CSS | ✅ v105 |
| 59 | 던진 무기 날아갈 때 회전 잔상·꽂힐 때 흙 튐 | 04zy-projfx.js PROJFX(fireProj·projImpact 감싸기, Points 2묶음) | ✅ v104 |
| 60 | 하늘에 천천히 흐르는 큰 구름 덩어리(낮)·노을 땐 분홍빛 | 03ja-skycloud.js SKYCLOUD(skyMat 셰이더에 구름, HORIZON.tick 감싸기) | ✅ v106 |
| 61 | 대화·NPC 말풍선 디자인(꼬리 달린 말풍선·글자 하나씩 나오기) | 04zza-bubble.js(placeLabel 감싸기) · 01-head.html .lbl .bub | ✅ v107 |
| 62 | 물약 버튼 남은 개수 배지·물약 마시면 병 흔들림 | 04zzb-potbtn.js POTBTN(usePotion 감싸기) · 01-head.html .act.pot.hasbot/.pbadge | ✅ v109 |
| 63 | 친구(PEERS) 이름표 옆 작은 얼굴 초상(같은 찍기 방식, 가까운 2명만) | 04zzzo-peerpor.js PEERPOR(placeLabel 감싸기) | ✅ v169 |
| 64 | 괴물이 내게 맞을 때 몸이 잠깐 하얗게 부풀었다 돌아오기(스쿼시) | 03i-hitfeel.js HITF.knock·squash · 04-game.js tickMobs(1.12배 커짐 대신) | ✅ v110 |
| 65 | 이야기·축제 안내 띠(토스트)가 반투명이라 뒤 이름표와 글자가 겹쳐 지저분 → 진한 바탕·짧은 줄(긴 글은 두 줄 깔끔히) | 01-head.html #toast.tb::before/::after·toastPlate·#toast.lvdn::before(CSS만) | ✅ v111 |
| 66 | 먼 곳 하늘의 새 떼(V자로 천천히 날아감, 낮만) | 03ea-birds.js BIRDS(ATMO.tick 감싸기, 인스턴스 1묶음) | ✅ v112 |
| 67 | 상자·NPC·임무 대상 머리 위 「!」「?」 표시 통통 튀며 반짝 | 04zzg-qmark.js QMARK(placeLabel 감싸기 ❗→배지, 발밑 고리 2장) · 01-head.html .lbl .qmk | ✅ v115 |
| 68 | 기술 맞은 땅에 잠깐 남는 그을림·서리 자국(세계 색) | 04zzf-scorch.js SCORCH(SFX.shock·beamLine·useSkill 감싸기, 판 돌려씀) | ✅ v114 |
| 69 | 수도 광장 분수·깃발 같은 움직이는 소품(셰이더 물결·천 펄럭) | 04zzm-fountain.js FOUNT(수도마다 Points 1개, 가까울 때만) · 03c-models.js flagWaveMat | ✅ v119 |
| 70 | 정예·보스 괴물 나타날 때 땅 갈라지는 빛 원·먼지 기둥 | 04zzh-spawnfx.js SPAWNFX(spawnMob·makeElite 감싸기, HITF.apply 감싸 솟아오름) | ✅ v116 |
| 71 | 가방 전설 장비 칸 테두리에 빙 도는 빛(전설만, 가방 열렸을 때만) | 01-head.html .row.rr3::after(@property --rrA 회전 conic 테두리)·.ic::before 별 (CSS만) | ✅ v120 |
| 74 | 상점·가방 창 배경에 은은한 금빛 먼지 알갱이(창 열렸을 때만) | 06c-carddust.js CDUST(card 감싸기, .cdust sticky 칸 안 알갱이 transform 애니메이션) | ✅ v122 |
| 75 | 괴물 공격 맞을 때 내 캐릭터가 뒤로 살짝 휘청(모습만) | 04zzn-stagger.js STAG(hurtPlayer 맨 바깥 감싸기, XTICK 용수철 기울기) | ✅ v121 |
| 76 | 수도 들어설 때 성문 쪽 화려한 아치·횃불 불꽃 셰이더 | 04zzp-gate.js GATE(큰길 위 빈자리 찾기, 부품 합친 메시 4개 + 불꽃 Points 1개, 120m 안만) | ✅ v124 |
| 77 | 신수 알 부화 때 금 가는 알·빛 터짐 | 04zzq-hatchfx.js · hatchEgg 감싸기 | ✅ v125 |
| 72 | 비 오는 날 땅에 빗방울 동그라미 물결·젖은 땅 반짝 | 04zzi-ripple.js RIPPLE(인스턴스 1묶음, WEATHER.type 따라) — 젖은 땅 반짝은 아직 | ✅ v117 |
| 73 | 상점에서 산 물건이 가방 버튼으로 날아가 들어가기 | 06d-shopfly.js SHOPFLY(#layers .buy 클릭 먼저 듣기, 금화 줄었을 때만) · 01-head.html .sfly·.sfcost·.sfcoin | ✅ v128 |
| 78 | 창(.card) 안쪽 금빛 테두리선(::before)이 스크롤하면 내용과 같이 밀려 올라감 → 창에 고정 | 01-head.html .card::before | ✅ v126 |
| 79 | 젖은 땅 반짝(비 올 때 땅 재질 살짝 윤기·하늘 비침, 높음만) | 04zzr-wetground.js WETG(땅 셰이더 onBeforeCompile, CLOUDSHADE 와 같은 방식) | ✅ v129 |
| 81 | 성문 아치 깃발이 에덴·아스가르드에선 돌 색과 비슷해 잘 안 보임 → 진한 세계 색·문양 | 04zzp-gate.js banTex·banMat(캔버스 그림 깃발·셰이더 펄럭) | ✅ v127 |
| 82 | 젖은 땅 반짝 다음: 밤에 수도 성문 횃불 빛이 깃발·기둥을 주황으로 물들이기(재질 발광 셰이더, PointLight 없이) | 04zzp-gate.js tglow(돌·금·깃발 재질 onBeforeCompile, 횃불까지 거리로 주황빛) | ✅ v131 |
| 83 | 상점 「오늘의 특가」 줄에 빛 쓸고 지나가는 반짝 띠·할인 도장 | 01-head.html .row.deal(::before 빛 띠)·.dl 도장(CSS만) | ✅ v130 |
| 84 | 괴물 이름표 옆 레벨 숫자 배지·정예는 금빛 해골 표시 | 03x-mobtag.js · 01-head.html | ✅ v90에 이미(레벨 색 배지·★정예) |
| 85 | 밤에 수도 창문·등불이 노랗게 켜지는 건물 발광(재질 emissive, 밤만) | 03b-visual.js 밤낮 · 03c-models.js | ✅ v94에 이미(#51 winglow) |
| 86 | 기술 버튼 아이콘 뒤 세계 색 소용돌이 배경·누를 때 아이콘 튀어나옴 | 01-head.html .act.skl.hasic .sic::before(빛살 회전)·::after(도는 고리)·sicPop/sicBurst (CSS만) | ✅ v132 |
| 87 | 높은 데서 떨어질 때·활공 때 바람 줄무늬(스피드 라인) | 04zzt-speedline.js SPDL(XTICK, 얇은 사각형 묶음 1개) | ✅ v134 |
| 88 | 친구 초상(#63) 대신 먼저: 괴물 맞을 때 무기 종류별 타격 불꽃 모양(베기=초승달·둔기=별·활=점) | 04zzs-hitspark.js HSPK(attack·projImpact·damageMob 감싸기, Points 1묶음 모양 셰이더) | ✅ v133 |
| 89 | 기술 쓸 때 화면 아래 기술 이름 큰 글씨 띠(세계 색, 0.8초) | 04zzy-skname.js useSkill 감싸기 · 01-head.html | ✅ v136 |
| 90 | 밤에 내 캐릭터 발밑에 은은한 달빛 그림자 테두리(밤엔 캐릭터가 묻힘) | 04zzz-moonpool.js | ✅ v137 |
| 91 | 괴물 맞을 때 몸이 잠깐 하얗게 부푸는 스쿼시(맞은 방향으로 찌그러짐) — v110 #64 와 겹침, 방향 찌그러짐만 남음 | 03i-hitfeel.js squash(맞은 방향 축 납작·옆 퍼짐) | ✅ v140 |
| 92 | 첫 화면(로그인) 뒤 배경에 둥실 떠 있는 4세계 섬 | 06-ui.js tIslands(SVG) · 01-head.html .tIsl·tBob·tFall | ✅ v139 |
| 93 | 가방 장비 칸 아이콘 등급별 반짝 테두리(전설은 빛 도는 테두리) | 01-head.html .row · 06-ui.js — v120(rr3 빙 도는 테두리·rr2 빛)에서 이미 됨 | ✅ v120 |
| 94 | 호수·바다 위 달빛 길(밤에 달 쪽으로 반짝이는 띠) | 03-core.js WATER 셰이더 moonDir·mn · 03b-visual.js dayNight | ✅ v138 |
| 95 | 친구 캐릭터가 기술 쓸 때 머리 위 작은 기술 이름 말풍선 | 04zzzh-peerskl.js PEERSKL(comboRecv 감싸 "sk" 받을 때만, 친구마다 DOM 1개) · 01-head.html .pskl | ✅ v156 |
| 96 | 맑은 낮 들판에 세계 색 나비가 팔랑팔랑(밤엔 반딧불과 교대) | 03ma-butterfly.js BFLY(Points 1묶음, 날개·날갯짓 셰이더, NIGHTFX.tick 감싸기) | ✅ v141 |
| 97 | 낚시터·호수에서 가끔 물고기가 물 위로 톡 뛰어올랐다 첨벙(물방울 고리) | 새 파일 · WATER 근처 | ✅ v143 |
| 98 | 괴물 처치 때 화면 살짝 줌인·느려짐(보스·정예만, 0.3초) | 06-ui.js 카메라 · HITF.die 감싸기 | ✅ v142 |
| 99 | 높은 풀숲 걸을 때 풀이 내 몸 쪽에서 옆으로 눕는 반응(풀 셰이더에 내 위치) | 03b-visual.js sway(project_vertex 에 GRASSP 내 위치·지나온 자리) · field(clump) 키 큰 풀 덤불 | ✅ v144 |
| 100 | 상자 열 때 뚜껑 열리며 빛줄기 + 반짝 가루 위로 솟음 | 03h-loot.js rays·glitter(drop 의 열림 순간) | ✅ v145 |
| 101 | 괴물 처치 때 경험치 구슬이 흩어졌다 내게 빨려듦(지금은 숫자만) — 03zb-xpfly 와 겹치는지 먼저 보기 | 03zb-xpfly.js — 구슬이 경험치 바로 빨려드는 연출이 이미 있음 | ✅ v98에 이미 |
| 102 | 아스가르드 눈밭 땅에 반짝이는 눈 결정 반사(높음만, 땅 셰이더) | 04zzr-wetground.js 방식 — 11/17 20시 시도 ❌(시간 안에 반짝이가 화면에 안 보임). 배운 것: ①발밑 땅은 TERRAIN 이 아니라 게임 시작 뒤 생기는 지역 바닥 원판(CircleGeometry y0.04, 색 c9d8e6) → 시작 뒤 다시 찾아 붙여야 함 ②조각 셰이더에서 length(cameraPosition-월드좌표)가 0/무한처럼 나옴(near=0) → 거리·칸 좌표는 정점에서 계산해 넘길 것 ③눈 색은 선형 공간이라 밝기 기준 .4~.58, 채도는 비율로 ④흰 땅에 흰 반짝이는 묻힘 → 살짝 푸른/무지개 색·십자 별 모양 필요 → 12/16 3시 점 묶음 1개 방식(04zzzzzs-snowglint.js SNOWGLINT)으로 다시 | ✅ v262 |
| 103 | 신수(펫) 기술 쓸 때 작은 마법진·이름 띠 | 04zzzb-petfx.js PETFX2(tickPets 감싸기, 공격 시계 새로 걸릴 때 SFX.runeAt·glow, 4번째마다 shock + #petstrike 띠) · 01-head.html #petstrike | ✅ v146 |
| 104 | 인도·에덴 들판 덤불 사이로 작은 꽃잎이 바람에 날림(낮) | 03eb-petals.js PETALS(ATMO.tick 감싸기, Points 1묶음 셰이더만) | ✅ v155 |
| 105 | 보스 쓰러뜨리면 화면 위 「토벌 성공!」 금빛 승리 배너·별 폭죽(지금 있는지 먼저 보기) | 06f-victory.js VICT(killMob·toast 감싸기 — 보스 「○○ 처치!」 토스트를 배너로 바꿈) · 01-head.html #vict | ✅ v147 |
| 106 | 내 캐릭터 가만히 서 있으면 숨쉬기·두리번(대기 동작) | 04zzzc-idle.js IDLEFX(tickMixers 감싸 뼈에 더함) | ✅ v149 |
| 107 | 체력 30% 아래면 화면 가장자리 붉은 맥박·심장 소리(03w-hurtfx 와 겹치는지 먼저) | 03w-hurtfx.js — 확인해 보니 v87(#49)에 이미 있음 | ✅ v87 |
| 108 | 미니맵 위 괴물·보스·보물 점을 작은 아이콘(해골·왕관·상자)으로 | 04f-map.js mmIcon(해골 그림 한 번 그려 돌려씀)·drawMinimap 괴물 줄 — 보물 상자 아이콘은 아직 | ✅ v148 |
| 109 | 미니맵에 떨어진 보물·이벤트(물음표·줍기) 위치 작은 상자 아이콘 | 04f-map.js MAP_X · 04z-events.js 보기만 | ✅ v150 (04zzzd-mmloot.js) |
| 80 | 내 캐릭터 공격 휘두를 때 몸 앞으로 살짝 내딛기·체중 이동(모습만) | 04zzo-lunge.js LUNGE(attack·rangedAttack 감싸기, XTICK 앞으로 숙임·내딛기) · 03l-step.js puff·ground 내보냄 | ✅ v123 |
| 110 | 달릴 때 몸 앞으로 숙이기·방향 틀 때 도는 쪽으로 기울기·멈출 때 브레이크 반동 | 04zzze-lean.js LEAN(tickMixers 감싸 hips·spine 뼈에 더함) | ✅ v151 |
| 111 | 내 캐릭터가 나무·건물 뒤에 가려지면 윤곽(실루엣)이 비쳐 보이기 | 04zzzf-xray.js XRAY — 같은 뼈 쓰는 그림자 몸 + depthFunc Greater, 내 몸은 renderOrder 10 으로 나중에 그려 자기 몸끼리는 안 비침 | ✅ v152 |
| 112 | 아이템·금화 얻을 때 화면 오른쪽에 작은 획득 알림 줄이 쌓였다 사라짐(상업 MMO 식) | 04zzzg-lootfeed.js LOOTFEED(XTICK 에서 G.gold·G.bag·G.pots 비교만, 창 열림 땐 건너뜀) | ✅ v154 |
| 113 | 괴물이 공격 휘두를 때 팔 궤적 잔상(빨간 반달) | 03ka-mobarc.js MOBARC(WARN.tick 감싸 lunge 막 걸린 괴물 찾기, 카메라 바라보는 반달·depthTest 끔) | ✅ v153 |
| 114 | 에덴 들판에도 바람에 날리는 작은 꽃잎·민들레 씨(#104 와 합침) | 03eb-petals.js — 에덴은 노랑·분홍 꽃잎 + 솜털 민들레 씨 | ✅ v155 |

| 115 | 괴물 공격받아 내 체력 크게 깎이면 체력바 칸이 흔들리며 빨간 잔상 줄어듦(내 HUD) | 04zzzi-hudhp.js HUDHP(XTICK) | ✅ v157 |
| 116 | 장비 상세 창에 3D 무기 미리보기가 천천히 도는 받침대 | 06h-wpview.js WPVIEW(showBag 감싸기, 작은 캔버스 따로) | ✅ v173 |
| 117 | 에덴 들판 낮에 땅 위를 스치는 금빛 빛가루(햇살 먼지) | 03ed-sundust.js SUNDUST | ✅ v159 |
| 118 | 올림푸스 들판에 바람 부는 날 구름 조각이 땅 가까이 흘러감 | 03ec-mist.js MIST(ATMO.tick 감싸기) | ✅ v158 |
| 119 | 기술 버튼 길게 누르면 기술 범위 원이 바닥에 미리 보임(모습만) | 06-ui.js 기술 버튼 · 03f-skillfx.js — 주의: 기술은 누르는 순간 바로 나감(sklPress) → "쿨타임 중 길게 누를 때"만 범위 보이기 등으로 바꿔야 함 | ✅ v164 |
| 120 | 친구 이름표 머리 위 직업·세계 문장 배지(작은 아이콘) | 04zzzj-peerbadge.js(placeLabel 감싸기) · 01-head.html .pbdg | ✅ v160 |
| 121 | 인도 들판 저녁에 강물 위 떠가는 작은 꽃등불(디야) 빛 | 03-core.js 물 · 03eb-petals.js 방식 Points | ✅ v163 |
| 122 | 괴물 이름표에 세계·종류 작은 문장(보스는 왕관 테) — v160 친구 배지 방식 | 03x-mobtag.js · 01-head.html | ✅ v162 |
| 123 | 아스가르드 밤 오로라 빛이 눈밭 땅에 은은히 비침(땅 색 살짝 초록·보라 물듦, 높음만) | 03ee-aurground.js AURG(ATMO.tick 감싸기) | ✅ v170 |
| 124 | 상점·가방 창 열 때 창이 아래서 톡 튀어 올라오는 등장·닫힘 애니메이션(한 번만) | 01-head.html .layer · 06-ui.js | ✅ 이미 있음(01-head.html layerIn·cardIn·cardOut — 11/23 확인) |
| 125 | 물약·금화 같은 바닥 떨어진 아이템이 빙글 돌며 위아래 둥실(그림자 원 같이) | 03h-loot.js → 실제로는 길에서 줍기 ✨(04zzzk-pkgem.js) | ✅ v161 |
| 126 | 괴물이 쿨타임 기술 범위 원 안에 들어오면 발밑 작은 표적 표시(06g-skrange 확장, 누를 때만) | 06g-skrange.js tickTg·inside | ✅ v165 |
| 127 | 올림푸스 밤하늘 별자리 선이 천천히 빛났다 사라짐(별 몇 개를 선으로 이음) | 03mb-constel.js CONSTEL(NIGHTFX.tick 감싸기) | ✅ v166 |
| 128 | 공격 버튼 연타 때 버튼 둘레에 콤보 불꽃 고리(3·5·10연타 색 바뀜) | 04zzzm-combo.js · 01-head.html | ✅ v167 |
| 129 | 수도 광장 분수·횃불 둘레 밤에 따뜻한 빛 원(바닥 데칼, PointLight 없이) | 04zzzn-lampglow.js | ✅ v168 |
| 130 | 주간 거대 보스 쓰러질 때 잠깐 느려짐(슬로)·금빛 폭발 고리·조각 흩어짐 | 04zzzp-titanfall.js TFALL | ✅ v171 |
| 131 | 가방 속 전설 장비 칸 테두리에 빛이 한 바퀴 도는 반짝(창 열렸을 때만) | 01-head.html .row.rr3::after (이미 v120에 있었음) | ✅ v120 |
| 132 | 인도 들판 한낮 땅 위 아지랑이(열기 일렁임, 높음만) | 04zzzu-haze.js HAZE(ATMO.tick 감싸기, Points 1묶음) | ✅ v177 |
| 133 | 비 오는 날 내 캐릭터 발밑 물튀김 고리·우산 없이 젖은 광택 | 04zzzq-rainsplash.js RAINSPL (빗방울 동심원·발밑 물튀김) | ✅ v172 |
| 134 | 폭풍 날 먼 하늘 번개가 구름 속에서 번쩍(하늘 셰이더 밝기만) + 천둥 소리 늦게 | 04zzzr-skybolt.js SKYBOLT(skyMat 셰이더에 몇 줄, XTICK) | ✅ v174 |
| 135 | 괴물 처치 때 경험치 구슬이 몸에서 튀어나와 내게 빨려듦(3D, 묶음 1개) | 04zzzs-xporb.js XPORB · 03zb-xpfly.js burst 감싸기 | ✅ v175 |
| 136 | 수도 광장 NPC(상인·대장장이) 머리 위 말풍선 아이콘 살짝 흔들림·가까이 가면 커짐 | 04zzzt-lblicon.js LBLIC · placeLabel 감싸기 | ✅ v176 |

| 137 | 아스가르드 눈보라 날 화면 가장자리 성에(얼음 서리) 테두리가 살짝 끼었다 녹음(높음만, CSS 1겹 아님 — 기존 비네트 셰이더에) | 03b-visual.js GRADE | ✅ v179 |
| 138 | 괴물 처치 때 금화가 땅에 튕기며 떨어졌다 빨려듦(3D 동전 InstancedMesh 1개) | 04zzzv-coin3d.js COIN3D · COINFLY.burst 감싸기 | ✅ v178 |
| 139 | 상점 창 물건 칸에도 3D 미리보기(v173 WPVIEW 다시 씀) | 04q-shop.js · 06h-wpview.js | ✅ v180 |
| 140 | 들판 3D 구름 덩어리(지평선 둘레)가 폭풍 땐 어둡게·번개 칠 때 속이 밝아짐 | 04zzzx-stormcloud.js STORMCLOUD(CLOUDS 재질 onBeforeCompile) | ✅ v182 |
| 141 | 내 캐릭터 가만히 4초 서 있으면 대기 동작(숨쉬기 크게·두리번·무기 한 번 빙글) | 04zzzc-idle.js IDLEFX (이미 v149에 있었음) | ✅ v149 |
| 142 | 무리 마지막 한 마리 쓰러뜨리면 「싹쓸이!」 금빛 글씨 + 땅 파동 고리 | 04zzzw-sweep.js SWEEP(killMob 감싸기) | ✅ v181 |
| 143 | 노을 때 호수·바다 위 해 쪽으로 금빛 반짝 길(물 셰이더, 높음만) | 03-core.js WATER 셰이더 ss·ssDir · 03b-visual.js dayNight | ✅ v183 |
| 144 | 기술 버튼 누르는 순간 아이콘이 톡 커졌다 돌아오며 세계 색 빛 번짐 | 01-head.html sicPop·sicBurst·.sklwv (이미 v67·v99에 있었음) | ✅ v99 |
| 145 | 첫 접속 때 세계 위를 한 바퀴 도는 소개 카메라 비행(한 번, 화면 누르면 건너뜀) | 06i-intro.js INTRO(begin·update 감싸기, CAMX) · 01-head.html #introCam | ✅ v184 |
| 146 | 노을 때 물이 아직 회색빛 → 하늘 노을색(skyBot)을 물 반사에 더 진하게 섞기 | 03-core.js WATER 셰이더 ss | ✅ v183(노을 금빛 길과 함께 됨) |
| 147 | 괴물 피격 때 몸이 살짝 찌그러졌다 돌아오는 탄성(스쿼시) | 03i-hitfeel.js | ✅ v110(이미 있음) |
| 148 | 가방·상점 창 열릴 때 창이 톡 튀어나오며 열리는 애니메이션(닫힐 때 줄어듦) | 01-head.html #layers | ✅ v93(이미 있음) |
| 149 | 수도 광장 깃발·천막이 바람에 펄럭(정점 셰이더, 높음만) | 03c-models.js | ✅ v119(깃발은 이미 펄럭임) |
| 150 | 내 캐릭터 달릴 때 망토·머리 위 리본 꼬리 흔들림 | 04zzzz-capewave.js CAPEWAVE(망토 재질 정점 셰이더·XTICK) | ✅ v186 |
| 151 | 전설 장비 낀 캐릭터 발밑에 은은한 등급 색 빛 고리 | 04zzzy-gearaura.js GEARAURA(XTICK) | ✅ v185 |
| 152 | 금화·보석 숫자가 늘 때 숫자가 굴러가며 올라가기(카운트업)·칸 톡 튐 | 06j-coinroll.js COINROLL · 01-head.html .cgain | ✅ v188 |
| 153 | 수도 천막(tent) 천이 바람에 살짝 흔들림(깃발 방식 정점 셰이더) | 03c-models.js tentWaveMat | ✅ v187 |
| 154 | 괴물 처치 순간 아주 짧은 히트스톱(화면 0.05초 멈춤 느낌)·카메라 살짝 당김 — 모습만 | 06k-hitstop.js HSTOP · 03i-hitfeel.js die | ✅ v189 |
| 155 | 친구(PEERS)도 영웅·신화 장비면 발밑 등급 빛(가까운 3명만) | 04zzzzc-peeraura.js PEERAURA(XTICK, 05-net.js 안 고침) | ✅ v192 |
| 156 | 지도 창 열 때 종이 펼쳐지는 애니메이션·지역 이름 금빛 글씨 | 06l-mapopen.js · 01-head.html .mapscroll | ✅ v190 |
| 157 | 아침 해 뜰 때 먼 산 뒤에서 빛살(갓레이)이 퍼짐(하늘 셰이더, 높음만) | 04zzzzb-godray.js GODRAY(skyMat 셰이더 끝에 몇 줄, XTICK) | ✅ v191 |
| 158 | 괴물 공격 맞을 때 화면 가장자리 붉은 번쩍 대신 맞은 방향 쪽만 붉게(방향 표시) | 03w-hurtfx.js HURTFX.arc · 01-head.html #hurtarc | ✅ v193 |
| 159 | 기술 버튼 아이콘 칸 안쪽 반짝 테두리가 등급(기술 레벨)에 따라 은·금으로 | 04va-skicon.js tier · 01-head.html .skring·.skstar | ✅ v194 |
| 160 | 해 질 녘 캐릭터·괴물 뒤 금빛 림라이트 더 진하게(노을 시간만) | 04zu-rim.js RIM(U2·해 방향 rimSun) | ✅ v195 |
| 161 | 걸을 때 풀밭 풀이 발 둘레로 살짝 눕기(높음만, 풀 셰이더에 내 위치) | 03b-visual.js GRASSP | ✅ v144(이미 있음) |
| 162 | 보물상자 열 때 뚜껑이 튕겨 열리며 안에서 빛줄기(3D 뚜껑 회전) | 03h-loot.js chest·rays | ✅ v30·v145(이미 있음) |
| 163 | 밤에 수도 광장 가로등·횃불 둘레 따뜻한 빛 번짐이 땅에 비침(가짜 빛 원판) | 04zzzn-lampglow.js | ✅ v168(이미 있음) |
| 164 | 친구가 레벨업하면 친구 머리 위에도 작은 금빛 빛기둥(받는 쪽만) | 04zzzzd-peerlv.js PEERLV(XTICK, 05-net.js 안 고침) | ✅ v196 |
| 165 | 물약 버튼 남은 개수 줄어들 때 숫자 톡·0개면 흐리게 | 04zzb-potbtn.js | ✅ v109(이미 있음) |
| 166 | 괴물이 처음 나를 알아챌 때 머리 위 「!」 톡 + 몸 움찔(모습만) | 04zzzzf-notice.js NOTICE | ✅ v197 |
| 167 | 수도 광장 NPC(상인·대장장이) 가만히 있을 때 손짓·고개 돌림 애니메이션 | 04zzzzg-npcidle.js NPCIDLE | ✅ v198 |
| 168 | 밤에 내 무기 등급 빛이 땅에 은은하게 비침(가짜 빛 원판, 영웅 이상) | 04zzzzh-wpnight.js WPNIGHT(XTICK, 무기 손 따라감) | ✅ v199 |
| 169 | 비 오는 날 캐릭터·괴물 몸이 살짝 젖어 반짝(높음만, 재질 거칠기) | 04zu-rim.js RIM(rimWet·WETG.wet) | ✅ v200 |
| 170 | 가방 창 장비 칸 등급별 빛 테두리가 천천히 도는 반짝(신화만) | 01-head.html .row.rr3::after rrSpin | ✅ v120(이미 있음) |
| 171 | 바닷가·호숫가 모래사장 파도 밀려왔다 빠지는 젖은 띠 | 04zzzzk-shore.js SHORE(둥근 물 묶음 1개) | ✅ v203 |
| 172 | 지역 이름 배너·점령 중 띠가 캐릭터를 가림 → 위쪽으로 올리고 더 빨리 사라지게 | 06-ui.js regionBanner · 04zzzzi-capbar.js · 01-head.html | ✅ v201 |
| 173 | 괴물 맞을 때 몸이 살짝 찌그러졌다 돌아옴(스쿼시·스트레치, 모습만) | 03i-hitfeel.js | ✅ 이미 v109·v140 |
| 174 | 기술 쓸 때 캐릭터 발밑 마법진이 기술 색으로 짧게 그려짐 | 03f-skillfx.js | ✅ 이미 v21 runeAt |
| 175 | 들판 길가에 작은 돌·꽃 덤불 더(묶음 InstancedMesh, 그리기 +1) | 03b-visual.js vegetation lump·field | ✅ v204 |
| 176 | 상점 사기 버튼 누르면 금화가 칸으로 빨려 들어가고 물건 칸 반짝 | 04q-shop.js · 06d-shopfly.js | ✅ 이미 v128 SHOPFLY |
| 177 | 미궁 벽 횃불 불꽃이 일렁이고 바닥에 빛 원(가짜 빛) | 04zzzzj-torchfx.js | ✅ v202 |
| 178 | 무기 휘두르다 괴물 맞힌 순간 무기 쪽에 짧은 빛 번쩍 + 화면 살짝 확대(줌 펀치, 모습만) | 06m-hitpunch.js HPUNCH(attack·damageMob·update 감싸기) · 01-head.html .hpf | ✅ v205 |
| 179 | 들판 돌무더기 사이 작은 버섯·조약돌 길(수도 가는 길 따라 돌 깔림) | 04zzzzn-roadstone.js ROADST(돌 묶음 1 + 버섯 묶음 1, 가까운 것만 골라 그림) | ✅ v210 |
| 180 | 보스 체력 절반 아래로 떨어지는 순간 화면 붉은 테두리·보스 포효 글씨(페이즈 연출) | 03oa-bossphase.js BPHASE(BOSSBAR.update 감싸기) · 01-head.html #bossRoar | ✅ v207 |
| 181 | 가방·상점 창 배경에 은은한 무늬(양피지 질감 CSS 그라데이션) | 01-head.html .card 바탕(SVG 결 무늬) | ✅ v206 |
| 182 | 해 뜰 때·질 때 긴 그림자(그림자 방향·길이 시간 따라) | 04zzzzy-sunshadow.js SUNSHADOW(발밑 그림자 판 돌리고 늘리기 — 진짜 그림자 모드는 원래 해 따라 움직임) | ✅ v227 |
| 183 | 호수 위 연꽃잎·물풀이 천천히 떠다님(인도·에덴 연못, 묶음 1개) | 04zzzzl-lily.js LILY(SHORE.lakes · 정점 셰이더 떠다님) · 03-core.js deco temple 물 높이 | ✅ v208 |
| 184 | 괴물 처치 때 무기 등급 색 충격 고리가 땅에 번짐(신화 무기만) | 04zzzzm-killring.js KRING(killMob 감싸기, 바닥 판 최대 3장 돌려 씀) | ✅ v209 |
| 185 | 거대 보스 쓰러질 때 몸이 무너지며 돌·빛 조각이 크게 흩어지고 땅 먼지 구름 | 04zzzzo-titandust.js | ✅ v211 |
| 186 | 수도 성문·광장 깃대에 세계 색 긴 깃발 줄(바람에 펄럭, 정점 셰이더) | 04zzzzp-banner.js | ✅ v212 |
| 187 | 물약·금화 상점 창 물건 아이콘을 글씨 대신 작은 그림(이모지/CSS 문양) | 04q-shop.js · 01-head.html | ✅ 이미 있음(v43 아이콘 칸·이모지) |
| 188 | 미궁 바닥 돌 타일 무늬·벽 이끼(셰이더, 그리기 그대로) | 04i-dungeon.js dgTex(판돌·금·틈새 이끼)·dgWallTex(벽돌·아래 이끼·물 얼룩) | ✅ v213 |
| 189 | 괴물이 나를 때릴 때 무기 궤적(짧은 호) 보이기 — 모습만 | 03ka-mobarc.js · 04-game.js tickMobs | ✅ v153(이미 있음) |
| 190 | 해 질 녘 하늘에 새 떼 V자 실루엣이 지나감 | 03ea-birds.js | ✅ v112(이미 있음) |
| 191 | 괴물이 쓰러질 때 털썩 — 땅에 닿는 순간 납작 눌림·두 번 통통 튐 + 「쿵」 먼지 고리·흙먼지·낮은 소리 — 모습만 | 03i-hitfeel.js HITF thud(STEP.ring·puff 빌려 씀, 새 그리기 없음) | ✅ v215 |
| 192 | 물약 마실 때 몸 둘레로 초록 거품 소용돌이가 올라감 | 04zzzzq-potbub.js(HEALFX.play 감싸기, 거품 점 묶음 1) | ✅ v214 |
| 193 | 미니맵 둥근 테두리에 세계 색 보석·방위 글자 금속 질감 | 04f-map.js 나침반 테두리(캔버스 — 대각선 깎은 보석 4개·금 메달 새김 글자) | ✅ v216 |
| 194 | 기술 버튼 아이콘 둘레에 기술 속성 색(불·얼음·번개) 은은한 빛 테두리 | 04va-skicon.js elem(그림 → 8속성 색 --el) · 01-head.html .skeg 빛무리 | ✅ v217 |
| 195 | 아스가르드 침엽수 가지 위에 쌓인 눈 덮개(나무 모델 위 흰 층, 묶음 그대로) | 03cb-snowcap.js snowCapMat(위 보는 면만 흰색, 들쭉날쭉) · 03c-models.js onHexReady trees_B | ✅ v218 |
| 196 | 들판 나무 아래 떨어진 잎·솔방울 점(땅 색 얼룩, 묶음 1) | 04zzzzr-leaves.js LEAFLIT(낙엽 깔개 1 — 땅 따라 굽힘 · 잎 묶음 1 · 솔방울 묶음 1) | ✅ v219 |
| 197 | 해가 질 때 수도 건물 창문에 노란 불빛이 하나둘 켜짐(재질 발광, 그리기 그대로) — 먼저 있는지 확인 | 03y-winglow.js(KayKit 창유리 칸 발광) | ✅ v94(이미 있음) |
| 198 | 정예 괴물 발밑 밋밋한 금빛 고리 → 룬 글자·눈금·별이 새겨진 마법진 + 몸 둘레 피어오르는 불씨 | 04zzzzs-eliteaura.js ELITEFX(makeElite 감싸기 — 고리 자리 그대로 그림만 바꿈, 불씨 점 묶음 1) | ✅ v220 |
| 199 | 해 뜰 때·질 때 하늘 쪽 산 능선에 금빛 테두리 + 긴 노을 띠 구름 | 04zzzzu-sunband.js SUNBAND(HORIZON 꼭대기 표시 속성 + 하늘 돔 셰이더 몇 줄) | ✅ v223 |
| 200 | 금화·보석 떨어질 때 땅에 닿는 순간 반짝 별 + 작은 튐 그림자 | 04zzzv-coin3d.js(별 묶음 1·그림자 묶음 1, 금화 있을 때만) | ✅ v221 |
| 201 | 수도 광장 돌바닥 틈새에 작은 풀·이끼(묶음 1, 수도 가까이만) | 03-core.js plazaTex(틈새 이끼 그림 — 그리기 0) · 04zzzzt-plazamoss.js PLAZAMOSS(풀포기 묶음 1, 수도 70m 안만) | ✅ v222 |
| 202 | 가방 창 장비 칸 눌렀을 때 칸이 톡 눌렸다 튀어나오는 손맛(CSS만) | 01-head.html .buy:active(v39 쯤 이미 있음 — 버튼 눌림 내려앉음) | ✅ (이미 있음) |
| 203 | 보스·정예 이름표 체력바가 깎일 때 흰 잔상 막대가 뒤따라 줄어듦 | 03-core.js hpBar(.hp s 잔상 — 이미 있음) | ✅ (이미 있음) |
| 204 | 물가 바위에 물 젖은 짙은 띠(바위 아래쪽 색 어둡게, 셰이더) | 04zzzzk-shore.js · 03c-models.js rock — 12/9 20시 살펴봄: 들판 바위가 호숫가에 거의 없어 티가 안 날 듯 → 212 와 합쳐 나중에 | ⏳ 보류 |
| 205 | 얼어붙은·기절한 괴물 머리 위 빙글 도는 별 + 발밑 얼음 결정(풀릴 때 깨짐) | 04zzzzv-stunfx.js STUNFX(별 묶음 1·결정 묶음 1, m.frz 만 봄) | ✅ v224 |
| 206 | 내 캐릭터 맞을 때 몸 뒤로 살짝 젖혀짐(피격 반응 자세) — 모습만 | 04zzzzw-hurtpose.js HURTPOSE | ✅ v225 |
| 207 | 기술 쿨타임 동안 기술 버튼 아이콘 흑백·남은 초 큰 숫자 | 06-ui.js 쿨타임 표시 · 01-head.html | ✅ 이미 있음(.act.skl.cool — 12/7 11시 확인) |
| 208 | 수도 광장 밤 하늘에 가끔 세계 색 불꽃놀이(축제 날만) | 새 파일 Points 1개 방식 — 12/7 20시 시도 ❌(시간 안에 화면에 안 보임). 배운 것: ①게임 카메라는 땅을 내려다봐서 줌 1에서 높이 10m 위는 거의 화면 밖 → 카메라 앞 35~60m·지붕 위 7~13m 에서 터뜨려야 함 ②점은 화면 안 좌표(NDC y .4~.76)에 있고 visible 인데도 안 그려짐 → 06b-power PWR 가 Points 를 가리는지·ShaderMaterial attribute 이름(color) 겹침부터 확인 ③밝은 눈밭에선 더하기(additive) 빛이 묻힘 → 진한 색·크기 키우기 | ⏳ 다시 |
| 209 | 들판 오솔길 가장자리에 작은 울타리·이정표 소품(KayKit CC0 묶음) | 04zzzzx-fence.js FENCE(코드로 만든 상자 묶음 — KayKit 묶음에 울타리 없음) | ✅ v226 |
| 210 | 아스가르드 들판 바위 위에 소복한 눈 덮개 + 바위 밑동 그늘(땅에 박힌 느낌) | 03cc-rockcap.js rockCapMat · 03c-models.js onHexReady(바위 묶음 세계별) — 다른 세계는 KayKit 바위가 없어 이끼·모래 색만 준비 | ✅ v228 |
| 211 | 조이스틱 게임다운 디자인(금속 테두리·눈금·밀면 그 방향 빛 부채꼴·손잡이 보석 빛) | 01-head.html #joy·#knob CSS(::before 눈금·::after 방향 빛 띠) · 06-ui.js pointermove(--ja·--jm 두 값만) | ✅ v229 |
| 212 | 물가 바위·나무 밑동 물 젖은 짙은 띠(204 와 같이, rockcap 방식 높이 띠) | 03cc-rockcap.js · 04zzzzk-shore.js | ⏳ |
| 213 | 수도 집 굴뚝에서 피어오르는 연기(바람 쪽으로 기울며 커지고 옅어짐, 밤엔 짙은 회색) | 04zzzzz-chimney.js CHIMNEY(KayKit 집 A·B·주막·대장간 굴뚝 꼭대기 자리 — 점 묶음 1) | ✅ v230 |
| 214 | 밤·미궁에서 괴물 눈이 빨갛게 빛남(점 묶음 1, 머리 높이·앞쪽) | 04zzzzzg-mobeyes.js MOBEYES(12/8 ❌ 배운 것 반영: 깊이 검사 끔+등 돌리면 숨김·보통 섞기·뼈 head 없으면 몸 높이) | ✅ v242 |
| 215 | 공격 버튼 누를 때 내 무기 칼날을 따라 스치는 빛(번쩍 쓸림, 등급 색) | 04zzzzzb-bladeglint.js BGLINT · attack 감쌈 | ✅ v231 |
| 216 | 수도 광장 비둘기·까마귀가 땅에서 쪼다가 가까이 가면 푸드득 날아감(점 묶음) | 04zzzzzc-pigeons.js PIGEONS | ✅ v232 |
| 217 | 가방 창 맨 위 내 캐릭터 3D 미리보기가 천천히 돌기(v173 WPVIEW 방식) | 06ha-heroview.js HEROVIEW(showBag 감쌈, 작은 그림판 1개) | ✅ v233 |
| 218 | 호숫가 물 위 잠자리·물방개 작은 반짝(낮) | 04zzzzzd-dragonfly.js DFLY(SHORE.lakes 씀 — 몸·날개·물결 묶음 3) | ✅ v234 |
| 219 | 미궁 천장에서 먼지·물방울 떨어짐 + 바닥 작은 물웅덩이 반짝 | 04zzzzze-dgdrip.js DGDRIP | ✅ v236 |
| 222 | 미궁 웅덩이에 횃불 불꽃이 거꾸로 비침(반사 점) | 04zzzzze-dgdrip.js(웅덩이 셰이더에 횃불 8개 위치·카메라 — 그리기 그대로) | ✅ v238 |
| 223 | 미궁 벽 틈에서 물줄기가 졸졸 흘러내림 | 04zzzzze-dgdrip.js ④ fall(옆벽 3~4·북쪽 벽 2 — 물줄기 띠+바닥 물거품, Mesh 1) | ✅ v239 |
| 220 | 가방 캐릭터 미리보기에서 손가락으로 끌면 돌려 보기 | 06ha-heroview.js | ✅ v235 |
| 221 | 잠자리가 가끔 내 캐릭터 머리 위에 잠깐 앉았다 날아감 | 04zzzzzd-dragonfly.js(perch 상태 — 묶음 그대로) | ✅ v241 |
| 225 | 왼쪽 위 얼굴 초상 둘레 경험치 고리(차오른 만큼 푸른 빛 호·끝 반짝 점·얻을 때 톡 빛남) — 상업 모바일 RPG HUD | 04zz-portrait.js i.xpr·i.xpt(CSS conic 고리, --xp 값만 바뀔 때) | ✅ v240 |
| 227 | 괴물 눈빛이 공격 예고(빨간 바닥) 때 더 크게 번쩍 | 04zzzzzg-mobeyes.js(WARN 이 남기는 userData.wk·wf 읽기 — 낮에도, 십자 번쩍·짙은 둘레) | ✅ v243 |
| 228 | 낮 들판 호수 위 물고기 그림자가 천천히 헤엄 | 04zzzzzh-fishshadow.js FISHSH(SHORE.lakes · 묶음 1) | ✅ v244 |
| 229 | 물고기 그림자가 미끼(낚시 찌) 가까이 모여듦 + 물 위 진짜 찌·낚싯대·낚싯줄 | 04zzzzzi-fishbob.js FISHBOB(startFish 감쌈) · 04zzzzzh-fishshadow.js lured | ✅ v245 |
| 226 | 잠자리가 앉는 것 대신: 미궁 물줄기 가까이 가면 「졸졸」 작은 물소리(코드 합성음) | 04zzzzze-dgdrip.js bubble·hiss(falls 위치, 10m 안) | ✅ v246 |
| 230 | 물고기를 잡으면 찌 자리에서 물고기(별 등급 색)가 물 밖으로 휙 튀어 올라 내 쪽으로 날아옴 + 물보라 | 04zzzzzi-fishbob.js(fishCaught 감쌈) | ✅ v247 |
| 231 | 밤 낚시: 찌 꼭대기가 야광으로 은은히 빛나고 물에 빛 고리 | 04zzzzzi-fishbob.js(DAY.d 읽기 → nt 값 하나) | ✅ v249 |
| 232 | 미궁 물줄기 바닥에 하얀 물안개가 낮게 피어오름(점 묶음 1) | 04zzzzze-dgdrip.js falls | ✅ v248 |
| 233 | 낚시 창 「쏙! 걸렸다」 때 화면이 살짝 흔들리고 당기기 버튼이 두근두근 | 04zzzzzk-fishbite.js(fishLoop·fishPull 감쌈, 모습만) · 01-head.html .card.fsjolt | ✅ v251 |
| 234 | 괴물이 얕은 물·호숫가를 지나갈 때 발밑 물결 고리·물보라 | 04zzzzzl-mobwade.js MOBWADE(STEP.waterAt 재사용·따로 작은 묶음, 모습만) | ✅ v252 |
| 235 | 밤 수도: 집 창문 불빛이 바닥에 노란 네모 빛으로 비침(셰이더 판 하나) | 04zzzzzm-winspill.js WINSPILL(PLACED 집·교회, 바닥 판 묶음 1) | ✅ v253 |
| 236 | 모험가 명부·친구 카드에 레벨 등급 색 테두리·반짝 띠 | 04zzzzzj-rostertier.js ROSTERTIER(showRoster 감쌈) · 01-head.html .lvt | ✅ v250 |
| 237 | 친구 카드(mmoProfile) 맨 위에도 같은 레벨 등급 배지·테두리 → 친구 카드 창이 따로 없어 머리 위 이름표에 | 04zzzzzn-lbltier.js(placeLabel 감쌈, ROSTERTIER.tier 재사용) · 01-head.html .lbl .plv | ✅ v254 |
| 238 | 밤 수도 집 창문 불빛 바닥 네모 빛이 가까이 걸어가면 내 그림자가 빛 위에 길게 드리워짐(모습만) | 04zzzzzm-winspill.js uP 하나 — 12/15 20시 시도 ❌(그림자는 셰이더로 되지만 밤엔 내 발밑 흰 빛기둥·고리가 불빛 네모를 덮어 화면에서 거의 안 보임). 배운 것: ①집 벽 충돌로 창 바로 앞엔 못 섬 → 창에서 1~2m ②수도 집 배치가 접속마다 달라 같은 장면 비교는 한 페이지 안에서 uSh 만 바꿔 찍기 ③내 발밑 빛(밤 영웅 빛) 바깥까지 그림자가 길어야 보임 | ⏳ 다시 |
| 239 | 이름표 레벨 배지 옆에 친구가 낀 무기 등급 작은 보석 점 | 04zzzzzp-peergem.js · 01-head.html .pwg | ✅ v256 |
| 240 | 괴물이 죽을 때 금화가 땅에 떨어져 통통 튀다 나에게 빨려옴(지금은 바로 날아감) | 03r-coinfly.js · 04zzzv-coin3d.js | ✅ 이미 있음(v178·v221) |
| 241 | 기술 버튼 아이콘 둘레 등급(★) 색 테두리 빛 — 상업 RPG 스킬 슬롯 | 04va-skicon.js · 01-head.html | ✅ 이미 있음(v194 등급 테두리·v217 속성 빛) |
| 242 | 미궁 입구 둘레 바닥에 푸른 마법진이 천천히 돔 | 04zzzzzo-dgcircle.js | ✅ v255 |
| 243 | 미궁 안 층 바꿀 때 포털 빨려듦 연출(화면 가장자리 보라 소용돌이·짧은 흰 번쩍) | 04zzzzzr-dgwarp.js (dgFloor 감싸기) | ✅ v259 |
| 244 | 괴물 처치 수 연속(콤보) 때 화면 오른쪽 위 「3연속!」 금빛 글씨 튐 | 04zzzzzq-killstreak.js | ✅ v258 |
| 245 | 물약 버튼 남은 개수 0일 때 회색·빈 병, 1~2개일 때 살짝 깜빡 | 04zzb-potbtn.js · 01-head.html | ✅ v260 |
| 246 | 수도 깃대 깃발 끝에 세계 문장(룬·십자·옴·번개) 무늬 캔버스 그림 | 04zzzzp-banner.js | ✅ v257 |
| 247 | 높은 곳(하늘탑) 올라가면 발밑 구름바다가 천천히 흐름(높음만) | 04za-tower.js twSeaMat | ✅ v261 |
| 224 | 지금 공격할 괴물 표시: 발밑 빨간 표적 고리·화살촉 + 머리 위 ▼(정예·보스 금빛) — 상업 MMO 표적 고정 | 04zzzzzf-tgtmark.js TGTMARK(autoFace 와 같은 고르기, 바닥 판 1·점 1) | ✅ v237 |
| 248 | 체력이 30% 아래인 괴물이 지쳐 헐떡(빠른 들썩·비틀) + 머리에서 파란 땀방울이 톡톡 튐(15% 아래 더 자주) | 04zzzzzt-tired.js TIRED(점 묶음 1 — 지친 괴물 있을 때만) | ✅ v263 |
| 249 | 눈밭 반짝이를 다른 세계에도: 인도 사막 모래 금빛 반짝·올림푸스 대리석 길 은빛 반짝(같은 방식) | 04zzzzzs-snowglint.js(세계별 색·자리 조건) | ✅ v264 |
| 250 | 보스·정예 체력 30% 아래면 머리 위에 화난 김(하얀 증기 뿜뿜)·눈썹 빨간 💢 표시(모습만) | 04zzzzzu-angry.js ANGRY | ✅ v265 |
| 251 | 거대 보스 쓰러질 때 화면 가장자리 금빛 번쩍 + 느린 화면(0.4초) — 모습만 | 04zzzp-titanfall.js 다듬기 | ✅ v268 |
| 252 | 인도 연꽃 호수 물 위 연꽃이 바람에 살짝 흔들리고 꽃잎 끝 분홍 빛 | 04zzzzl-lily.js | ✅ v269 |
| 253 | 기술 맞은 괴물 몸에 속성 색 잔불(불=주황 불씨·얼음=서리 조각) 1초 | 04zzzzzv-skember.js SKEMB(useSkill·damageMob 감싸 기록만) | ✅ v266 |
| 254 | 상점·가방 창 열 때 창이 아래서 튀어 올라오며 금빛 테두리 반짝(열기 연출) | 01-head.html .layer · 06-ui.js openLayer | ✅ v267 (튀어 오름·윤기는 v93 에 있어서 금빛 테두리 빛줄기를 더함) |
| 255 | 보물 상자 열 때 뚜껑 틈에서 등급 색 빛줄기가 새어 나옴(모습만) | 03h-loot.js chest seam·leak · drop 덜컹(OPN 1.2초) | ✅ v270 |
| 256 | 신수(펫)가 기술 쓸 때 머리 위 작은 속성 아이콘 팝 | 04zzzb-petfx.js icoTex·pop·tickIco(스프라이트 1개) | ✅ v271 |
| 257 | 전쟁 중 진영 깃발 아래 땅에 진영 색 빛 웅덩이(멀리서도 진영 구분) | 04ba-warfx.js poolAt(땅 따라 붙는 그물 1) | ✅ v272 |
| 258 | 에덴 생명의 들판 바람 부는 날 풀 위로 지나가는 밝은 물결 띠(셰이더, 높음만) | 03b-visual.js sway(gust) · GRASSP.g | ✅ v273 |
| 259 | 바람 물결 띠를 땅에도: 맨땅에도 같은 띠 자리에 바람결 줄무늬(에덴 연두·인도 금빛 모래·올림푸스 은빛·아스가르드 눈가루) | 03p-cloudshade.js windBand | ✅ v276 |
| 260 | 인도 황금 풀·올림푸스 풀에도 바람 물결 띠(세계 색에 맞춘 금빛·은빛) | 03b-visual.js field sway(...,2/3) | ✅ v274 |
| 261 | 전쟁 깃발 웅덩이 가장자리에서 진영 색 빛 알갱이가 천천히 떠오름(점 묶음 1) | 04ba-warfx.js motes·motesAt | ✅ v275 |
| 265 | 올림푸스 은빛 바람 띠가 흐린 날엔 묻힘 → 흐린·비 날씨에서 띠 안 풀 끝만 살짝 반짝(빗물) | 03b-visual.js sway gust 3 | ✅ v293 |
| 266 | 전쟁 시작 순간 깃발에서 빛기둥·파동 고리·빛 알갱이가 한꺼번에 솟구침(배너와 함께) | 04ba-warfx.js burst·beams·mU.uB | ✅ v277 |
| 262 | 괴물 쓰러질 때 땅에 짧게 남는 먼지 고리 + 작은 돌 튐(모습만) | 03i-hitfeel.js thud — 12/18 2시 살펴봄: 먼지 고리·흙먼지는 v215 에 이미 있음, 작은 돌 튐만 남음 | ✅ v287 |
| 263 | 레벨업 순간 발밑에서 위로 솟는 금빛 나선 띠(셰이더 원기둥 1) | 03d-celebrate.js fxHelix | ✅ v282 |
| 264 | 낚시 찌 주변 물결 동심원이 입질 때 더 빨리·크게 | 04zzzzzi-fishbob.js | ✅ v289 |
| 267 | 한낮 땅·풀이 허옇게 바래 보임 → 세계마다 진한 제 색 + 햇볕·그늘 얼룩 + 들판 둥근 땅의 칼 같은 테두리 없애기 | 03p-cloudshade.js richGround · 03b-visual.js richMat · 03-core.js patchAlphaTex | ✅ v276 |
| 268 | 제단(점령 받침돌·기둥·하얀 고리)이 민무늬 회색·새하얀 띠 → 돌 무늬·세계 색 문양·깨진 금·이끼 | 04zzzzzw-altar.js ALTARFX | ✅ v279 |
| 269 | 한낮 캐릭터 얼굴·하얀 옷·건물 벽이 빛에 날아감(살결이 허옇다) → 색 되살리기(richMat 방식, 낮만) | 03c-models.js lambertize · 03b-visual.js richMat | ✅ v278 |
| 270 | 뾰족 나무가 한 가지 초록 → 나무마다 조금씩 다른 초록·햇볕 쪽 밝게·밑동 어둡게 | 03c-models.js treeSwayMat | ✅ v278 |
| 271 | 땅 가까이 볼 때 풀잎·자갈·흙 결이 보이는 세밀한 땅 무늬(세계별, 셰이더) | 03p-cloudshade.js richGround 뒤 | ✅ v280 |
| 272 | 낮에 내 둘레 하얀 빛기둥·둥근 빛줄기가 너무 세서 캐릭터를 덮음(에덴) → 은은하게 | 03e-atmo.js | ✅ v278 |
| 273 | 전쟁 시작 때 큰 글씨 띠 여러 개(전투 개시·공성추·매복전)가 겹쳐 화면 가운데를 가림 → 차례로·작게·위쪽으로 | 04ba-warfx.js banner · 04bb-tactics.js tSay | ✅ v281 |
| 274 | 함께 이벤트 보라 판과 안내 글씨(날씨·씨앗·새 이야기)가 같은 자리에 겹쳐 둘 다 안 읽힘 → 이벤트 판이 떠 있으면 안내 띠를 바로 아래로 | 01-head.html #toast.tb · 04z-events.js | ✅ v281 |
| 275 | 들판 통·항아리·자루가 속 빈 원통·민무늬 덩어리 → 나뭇결·쇠테·묶은 끈 무늬(셰이더) | 04zzu-jars.js · 03-core.js deco | ✅ v286 |
| 276 | 점령 성공 순간 제단 보석에서 세계 색 빛기둥이 솟고 룬 고리가 바깥으로 퍼짐 | 04zzzzzx-altarburst.js ALTARBURST | ✅ v284 |
| 277 | 풀숲 둥근 덤불(올림푸스·에덴 초록 공)이 민무늬 → 잎 얼룩·밑 그늘(treeTone 방식) | 03cd-bushtone.js (M.laurel 셰이더) | ✅ v288 |
| 278 | 토벌 성공 배너가 오른쪽 위 버튼들까지 덮음 → 가로 화면에서 폭을 가운데 칸에 맞게 | 01-head.html #vict 가로 미디어 쿼리 | ✅ v283 |
| 279 | 전쟁 때 보스 체력판이 전쟁 막대·작전판 뒤에 겹쳐 비침 → 전쟁 중엔 작전판 아래로 비키거나 숨김 | 01-head.html #bossbar · 04bb-tactics.js tVarB | ✅ v285 |
| 280 | 세밀한 땅 결이 길·숲 안쪽에서도: 큰길은 마차 바퀴 자국·발자국, 나무 밑은 흙 | 03p-cloudshade.js roadMarks — 큰길만 v291(은은함), 나무 밑 흙은 아직 | ✅ v291 |
| 282 | 나무 밑동 둘레 흙·낙엽 그늘(땅 셰이더, 나무 자리 몇 개만 uniform) | 03p-cloudshade.js — 12/23 20시 살펴봄: v219 낙엽 깔개(04zzzzr-leaves.js)가 이미 밑동 둘레 흙빛 그늘을 그려 겹침 → 뺌 | ➖ 뺌 |
| 283 | 큰길 바퀴 자국이 바람 물결 띠·풀에 묻혀 은은함 → 더 진하게 + 비 온 날 홈에 물 고임 반짝 | 03p-cloudshade.js roadMarks | ✅ v292 |
| 284 | 비 오는 날 내 캐릭터·괴물 어깨·머리에 빗방울 튀는 작은 물보라(그리기 1개 Points) | 04zzzqa-rainhead.js RAINHEAD | ✅ v295 |
| 285 | 기술 버튼 길게 누르면 뜨는 설명 말풍선을 게임다운 창(테두리·아이콘·등급 색)으로 | 06ga-sktip.js · 01-head.html #sktip | ✅ v294 |
| 281 | 나무가 내 캐릭터 바로 앞을 크게 가릴 때 나뭇잎이 점점이 투명해짐(지금은 실루엣만) | 04zzzzzy-treesee.js treeSee · 03c-models.js treeSwayMat·onHexReady | ✅ v290 |
| 286 | 잠긴 기술 버튼이 그냥 어두운 회색(고장 난 버튼 같음) → 쇠사슬·금속 자물쇠 + 승급해서 풀리면 자물쇠가 툭 열리며 금빛 고리 | 06p-sklock.js skLockFx · 06-ui.js 잠금 표시 · 01-head.html | ✅ v296 |
| 287 | 추운 곳(아스가르드·눈 날씨)에서 내 캐릭터·괴물 입에서 하얀 입김이 후— 퍼짐 | 04zzzzzz-breath.js BREATH · 04zzzqa-rainhead.js top | ✅ v297 |
| 288 | 아스가르드 수도 집 지붕 끝 고드름(반짝임) | 04zzzzzza-icicle.js ICICLE · 건물 자리(PLACED) | ✅ v299 |
| 289 | 승급하면 새 기술 칸까지 금빛 빛줄기가 날아가 자물쇠를 깸(v296 잇기) | 06p-sklock.js skBeam·skShatter · 01-head.html | ✅ v298 |
| 290 | 낮에 고드름 끝에서 물방울이 똑 떨어져 눈밭에 작은 점(v299 잇기) | 04zzzzzza-icicle.js ICICLE list 끝점 — 12/24 11시 시도 ❌(InstancedMesh 물방울·젖은 점은 돌지만 게임 카메라 거리에선 반지름 .11m 도 2~3픽셀이라 화면에서 안 보임, 처마는 대개 카메라 반대쪽). 배운 것: 진짜 크기 물방울은 안 보임 → 고드름 끝 반짝 빛(셰이더 점)이나 바닥 젖은 점을 크게(.6m~) 하는 쪽으로 | ⏳ 다시 |
| 291 | 아스가르드 성·교회·탑 지붕 처마에도 고드름(높이 지도 방식 그대로) | 04zzzzzza-icicle.js build — kind castle·church | ✅ v301 |
| 292 | 얼음 기술에 맞은 괴물 몸에 하얀 서리가 끼었다 녹음(모습만) | 04-game.js tickMobs hitTint · 04v-skills.js freeze | ✅ v300 |
| 293 | 미궁 입구 문 안쪽에 천천히 도는 소용돌이 빛(셰이더 판 1장) | 04i-dungeon.js 입구 · 새 파일 | ✅ v302 |
| 294 | 전쟁 시작하면 하늘에 우리·상대 진영 색 빛 띠가 잠깐 흐름 | 04ba-warfx.js skyBand(화면 좌표 판 2장) | ✅ v304 |
| 295 | 불 기술에 맞은 괴물 몸이 주황으로 달아올라 깜박이다 검게 그을렸다 원래 색으로(v300 서리 짝) | 04-game.js tickMobs hitTint · 04v-skills.js hitMob · 03i-hitfeel.js skIsFire | ✅ v303 |
| 296 | 번개 기술에 맞은 괴물 몸이 노랑·하늘빛으로 파박 깜박이며 부르르 + 몸 둘레 찌릿찌릿 번개 줄기(v300·v303 짝) | 03i-hitfeel.js skIsZap · 04-game.js tickMobs · 04v-skills.js hitMob · 04zzzzzzc-zaparc.js ZAPARC | ✅ v305 |
| 297 | 겨울 축제(12/1~1/15) 아스가르드 수도 집 처마에 색색 꼬마전구 줄(밤에 더 밝게, Points 1개) | 04zzzzzza-icicle.js ICICLE.list 처마 점 재사용 · 04zzzzzzd-xmaslight.js XLIGHT | ✅ v306 |
| 298 | 빛 기술(심판의 빛·미카엘의 창·빛의 화살비·세라핌·최후의 나팔)에 맞은 괴물이 금빛으로 물들고 머리 위 천사 고리 + 떠오르는 빛 알갱이(v300·v303·v305 짝) | 03i-hitfeel.js skIsHoly · 04-game.js tickMobs · 04v-skills.js hitMob · 04zzzzzze-holy.js HOLYFX | ✅ v307 |
| 299 | 겨울 축제(12/1~1/15) 수도 광장에 큰 율 트리(색 장식 반짝·꼭대기 별) | 04zzzzzzf-yuletree.js YULE · 04za-tower.js xCapSpot 빈자리 | ✅ v308 |
| 300 | 물 기술(포세이돈의 해일)에 맞은 괴물이 흠뻑 젖어 짙어지고 물방울이 뚝뚝(원소 짝 마무리) | 03i-hitfeel.js skIsWater · 04-game.js tickMobs · 04v-skills.js hitMob · 04zzzzzzg-wetdrip.js WETFX | ✅ v309 |
| 301 | 하데스의 손·나가의 올가미처럼 끌어당기는 기술에 맞은 괴물 발밑에 검보라 손자국 그림자가 움켜쥠 | 04v-skills.js pull · 04zzzzzzi-grasp.js GRASP | ✅ v311 |
| 302 | 메두사의 눈에 맞은 괴물이 회색 돌빛으로 굳고 풀릴 때 돌 부스러기 | 04v-skills.js freeze(m.stone) · 04-game.js tickMobs · 04zzzzzzh-stone.js STONEFX | ✅ v310 |
| 303 | 호숫가·연못가 갈대·부들 덤불이 바람에 살랑(세계별 색, 아스가르드는 마른 갈대에 눈) | 04zzzzzzj-reeds.js REEDS · SHORE.lakes | ✅ v312 |
| 304 | 바람 기술(회오리·돌풍)에 맞은 괴물 둘레에 민트 바람 줄·잎사귀가 휘감김(원소 짝) | 03i-hitfeel.js · 04v-skills.js hitMob · 새 파일 — 12/28 20시 살펴봄: 지금 기술 목록에 바람(회오리·돌풍) 기술이 없음(세라핌의 날개 「빛의 회오리」는 빛 쪽) → 바람 기술이 생기면 | ⏸ 보류 |
| 305 | 어둠 기술에 맞은 괴물 몸에서 검보라 연기가 피어오름(원소 짝) | 03i-hitfeel.js skIsDark · 04-game.js tickMobs · 04v-skills.js hitMob · 04zzzzzzk-dark.js DARKFX | ✅ v313 |
| 306 | 갈대 덤불 사이로 지나가면 갈대가 옆으로 눕는 모습(내 위치 uniform) | 04zzzzzzj-reeds.js 셰이더(GRASSP.a·b) | ✅ v314 |
| 307 | 독 기술(사마엘·독 화살 등)·독 괴물에 맞으면 초록 거품이 보글보글 + 몸 연두빛(원소 짝) | 03i-hitfeel.js · 04-game.js tickMobs · 새 파일 — 12/29 2시 살펴봄: 지금 기술 목록에 독 기술이 없어 보류 | ⏸ 보류 |
| 308 | 수다르샤나 차크라 회전 원반에 불꽃 잔상 고리·원반 테두리 금빛 날(돌아가는 손맛) | 새 04zzzzzzl-chakra.js CHAKRA | ✅ v315 |
| 309 | 하누만의 도약 착지 때 땅이 갈라지는 금(방사형 균열 무늬)이 잠깐 남음 | 새 04zzzzzzn-quake.js QUAKE (useSkill 감싸기) | ✅ v317 |
| 310 | 연못 연꽃잎 위로 개구리가 가끔 폴짝 뛰어 물결(모습만) | 새 04zzzzzzm-frog.js FROG (LILY.pads 위치 읽기) | ✅ v316 |
| 311 | 호수에 하얀 엄마 오리 + 노란 새끼 오리 셋이 줄지어 헤엄, 뒤로 V자 물결, 엄마가 가끔 머리 박고 꼬리 들기 | 새 04zzzzzzo-duck.js DUCK (SHORE.lakes 중 보이는 물만 · 연잎 적은 둥근 길) | ✅ v324 |
| 312 | 네 세계 들판 길가 쉼터에 모닥불(너울 불꽃·연기·불티, 밤엔 바닥 주황 빛 원 — PointLight 없이) | 새 04zzzzzzp-campfire.js CAMPFIRE | ✅ v318 |
| 313 | 치명타 때 화면 가장자리에서 맞은 괴물 쪽으로 만화식 집중선이 쫙 몰려듦(0.3초) | 새 06q-critlines.js CRITLINES(floatDmg crit 감싸기, 화면 판 1장) | ✅ v319 |
| 314 | 들판 모닥불 둘레에 쉬는 친구(💤)가 앉아 불 쬐는 모습 | 새 04zzzzzzq-campsit.js CAMPSIT (tickGhosts·tickMixers 감싸기, 뼈 돌리기) | ✅ v321 |
| 316 | 모닥불에 앉은 쉬는 친구 꿈빛이 불 쪽만 주황으로 물듦(림라이트, 모습만) | 03g-dream.js · 04zzzzzzq-campsit.js → 새 04zzzzzzr-camprim.js | ✅ v322 |
| 317 | 보스 마무리 흑백 번쩍 때 쓰러지는 보스만 색이 남는 「한 점 컬러」(셰이더 판 깊이 마스크) | 06qa-bosscrit.js | ✅ v323 |
| 315 | 보스·현상수배 처치 치명타 땐 집중선 + 화면 잠깐 흑백 번쩍(0.1초) | 새 06qa-bosscrit.js (damageMob 감싸기 · CRITLINES 셰이더 uBig) | ✅ v320 |
| 318 | 화면 밖 보스·정예·거대 보스 쪽을 가리키는 가장자리 표시(색 아이콘·화살·거리, HUD 피한 타원) | 새 06r-offind.js OFFIND | ✅ v325 |
| 319 | 오리 가족이 내가 물가에 다가가면 살짝 멀어지듯 길을 바꿈 + 놀라면 날개 파닥 물보라(v324 잇기) | 04zzzzzzo-duck.js | ✅ v327 |
| 320 | 화면 밖 표시를 누르면 카메라가 그쪽으로 잠깐 휙 돌아봤다 돌아옴(모습만) | 06r-offind.js · 06-ui.js 카메라 | ✅ v326 |
| 321 | 괴물 맞을 때 몸이 맞은 쪽 반대로 살짝 찌그러졌다 튕겨 돌아옴(스쿼시·스트레치, 모습만) | 03i-hitfeel.js · 04-game.js tickMobs | ✅ 이미 있음(v109·v140 HITF.squash — 12/31 확인) |
| 322 | 저녁 노을 때 호수 물에 하늘 주황빛 길게 비친 «햇빛 길»(물 셰이더) | 03-core.js 물 셰이더 · 03e-atmo.js | ✅ 이미 있음(v183 노을 금빛 길 — 12/31 확인) |
| 323 | 가방·상점 창 열 때 창이 아래서 톡 튀어 오르고 목록 줄이 차례로 쓱 들어옴(열림 연출) | 01-head.html .layer · 06-ui.js openLayer | ✅ 이미 있음(cardIn·cardStagger — 12/31 확인) |
| 324 | 점령 띠가 보스 체력판(현상수배·보스) 위에 겹쳐 보스 이름·체력이 비쳐 보임 → 보스판이 뜨면 점령 띠가 바로 아래 얇은 리본으로 붙음 | 01-head.html #capbar · body:has(#bossbar) | ✅ v328 |
| 325 | 들판 눈밭·풀밭에 토끼가 깡총깡총 — 다가가면 꼬리 보이며 도망(세계별 털색, 모습만) | 새 04zzzzzzs-bunny.js BUNNY | ✅ v329 |
| 326 | 토끼가 도망갈 때 눈밭엔 작은 발자국 점이 잠깐 남음(v329 잇기) | 04zzzzzzs-bunny.js · 03l-step.js | ✅ v330 |
| 327 | 밤엔 토끼 대신 반짝 눈 두 개(풀숲 속 동물 눈빛)가 가끔 깜박 | 새 04zzzzzzt-eyes.js EYES · 04zzzzzzs-bunny.js | ✅ v331 |
| 328 | 밤 풀숲 눈빛에 다가가면 눈이 휙 감기며 덤불이 살짝 흔들리고 작은 그림자가 깡총 달아남(v331 잇기) | 04zzzzzzt-eyes.js | ⏳ |
| 329 | 괴물 처치 때 무기 등급 색 「마무리 일격」 빛 갈래(가는 빛줄 3~4개 사방으로, 0.25초) | 04zzzzzzu-finray.js FINRAY · killMob 감쌈 | ✅ v332 |
| 330 | 가방 장비 칸 아이콘에 등급별 은은한 빛 테두리가 천천히 도는 효과(전설·신화만, transform 만) | 01-head.html .icHalo · 06-ui.js rowRar | ✅ v334 |
| 331 | 아침 해 뜰 때 들판에 옅은 금빛 안개가 낮게 깔렸다 걷힘(셰이더 판 1장, 높음만) | 03ef-dawnmist.js DMIST · ATMO.tick 감쌈 | ✅ v333 |
| 332 | 보스 쓰러질 때 땅에 금 간 자국(데칼)이 몇 초 남음 | 04zzzzzzn-quake.js killMob 감쌈 | ✅ v335 |
| 333 | 거대 보스 쓰러질 때 땅 금 사이로 세계 색 빛이 새어 나오다 꺼짐(v335 잇기, 높음만) | 04zzzzzzn-quake.js glow 색 | ✅ v336 |
| 334 | 영웅·신화 아이콘 빛 테두리를 신전·시즌 상점 줄에도(v334 잇기) | 06-ui.js rowRar · 04k 신전 — 1/1 20시 살펴봄: 신전 장식 줄은 rarTag 를 써서 이미 빛 테두리가 붙음, 시즌엔 상점 줄이 없음 | ✅ 이미 됨 |
| 335 | 괴물이 맞을 때 몸이 눌렸다 펴지는 찌그러짐(스쿼시, 0.12초) | 03i-hitfeel.js | ⏳ |
| 336 | 밤 들판 발밑 영웅 빛이 눈밭에 푸르게 번지는 둥근 빛 웅덩이 | 03l-step.js · 03m-night.js | ⏳ |
| 337 | HUD 금화 숫자 늘어날 때 숫자가 굴러 올라가는 동안 금빛 반짝 잔상 | 06j-coinroll.js | ✅ v337 |
| 338 | 먼 산 실루엣 위로 가끔 큰 새 떼가 V자로 날아감(낮만) | 03j-horizon.js | ⏳ |

## 기록
### 1/1 20시 v337 — 금화 숫자가 굴러 오를 때 금빛으로 빛나며 잔상·반짝 별 (후보 337)
- 무엇을: 금화를 얻어 화면 왼쪽 위 숫자가 또르르 올라가는 동안 숫자가 밝은 금빛으로 빛나고 아래로 끌리는 잔상 2겹이 생김, 다 오르면 숫자가 톡 커졌다 제자리. 숫자 둘레에 금빛 별 4~6개(500 넘게 얻으면 6개)가 톡톡 튀었다 사라짐.
- 어디를: 06j-coinroll.js sparks()·rollCls() (별 6개 돌려 씀) · 01-head.html #pgold.croll/.cland · .cspk. 한 번씩 도는 CSS 라 절약 모드 규칙 그대로, 그리기 호출 0. 금화 값·저장 그대로.
- 확인: 844×390 아스가르드 — 금화 +1,870 때 빛·잔상·별 보임(별이 작아 13px 로 키움), 페이지 오류 0.
### 1/1 20시 v336 — 보스 쓰러진 자리 금 사이로 세계 색 빛이 차오름 (후보 333)
- 무엇을: 보스·거대 보스가 쓰러져 땅이 갈라지면 금 사이로 세계 색 빛(에덴 금빛·아스가르드 하늘빛·인도 주황·올림푸스 파랑)이 0.35초에 차오르고 두근두근 숨 쉬다 3.6초쯤에 서서히 꺼짐. 바깥 번짐 + 하얀 심 두 겹. 그래픽 높음만.
- 어디를: 04zzzzzzn-quake.js glowTex(lines,hex) 세계 색 판(세계마다 한 번 만듦) · slam big 일 때만 그 판 · 눈밭은 더하기 빛이 묻혀 보통 섞기 · glow renderOrder 4(금 위). 그리기·폴리곤 그대로, 하누만 착지(작은 금)는 전처럼 금빛.
- 확인: 844×390 에덴 들판·아스가르드 밤 눈밭 — 금 사이 빛 또렷(처음엔 눈밭에서 안 보여 섞기·순서 고침), 페이지 오류 0.
### 1/1 11시 v335 — 보스가 쓰러지면 그 자리 땅이 크게 쩍 갈라짐 (후보 332)
- 무엇을: 보스·거대 보스를 처치하면 0.2초 뒤 쓰러진 자리에 하누만 착지 때보다 1.4배 큰 방사형 금이 쩍 퍼지고, 돌판이 비스듬히 솟았다 가라앉고, 돌덩이가 튀고 흙먼지 고리가 퍼짐. 금은 5초쯤 남았다 서서히 사라짐(틈 속 금빛 불씨는 높음만).
- 어디를: 04zzzzzzn-quake.js slam(x,z,big) 크기 인자 + killMob 감쌈(보스·거대 보스만, 결투장 제외). 기존 판·Instanced 그대로 다시 씀 — 그리기·폴리곤 안 늘어남. 처치·보상·저장 그대로, PointLight 없음.
- 확인: 844×390 아스가르드 요툰하임 길목 눈밭 — 서리거인 처치 때 큰 금·돌판·돌덩이 또렷, 페이지 오류 0.
### 1/1 11시 v334 — 영웅·신화 장비 아이콘 둘레에 빛 테두리가 천천히 빙 돎 (후보 330)
- 무엇을: 가방·상점 목록에서 영웅(보라)·신화(금빛) 물건 아이콘 칸 바깥에 등급 색 빛 호(弧) 2~4갈래가 천천히 빙빙 돎(영웅 6초, 신화 4.5초 한 바퀴). 일반·희귀는 그대로.
- 어디를: 06-ui.js rowRar 가 영웅 이상 아이콘에 <i class="icHalo"> 하나 넣음 · 01-head.html .icHalo(conic 그라데이션 + 둥근 고리 마스크, transform 회전만). 절약 모드는 CSS 규칙대로 한 바퀴 뒤 멈춤. 3D·규칙 그대로.
- 확인: 844×390 가방(신화 2·영웅 1) — 처음 고리가 아이콘 테두리 안쪽에 숨어 안 보여 바깥으로 키움, 보라·금빛 호 보임, 페이지 오류 0.
### 1/1 02시 v333 — 해 뜰 무렵 들판에 낮게 깔리는 금빛 안개 (후보 331)
- 무엇을: 8분 밤낮 주기에서 밤 끝~아침 해 뜰 때만 발목~무릎 높이 납작한 안개 띠가 들판에 깔려 천천히 흐르다 해가 높아지면 걷힘. 해 뜨기 전엔 푸르스름, 해가 뜨면 금빛·주황으로 물듦. 비·폭풍엔 회색으로 옅게. 네 세계 모두, 미궁·집·죽었을 땐 숨음.
- 어디를: 새 03ef-dawnmist.js DMIST(Points 1묶음 24개, 그래픽 「높음」만 · 카메라 바로 앞은 흐려짐 · ATMO.tick 감쌈 · DMIST.force=1 시험용). 처음 옅은 금빛은 하얀 눈밭에 묻혀 진하기·주황 쪽으로 올림. PointLight 없음, 규칙 그대로.
- 확인: 844×390 아스가르드 요툰하임 길목 — 켜기 전·후 비교, 신상 광장 둘레·덤불 사이로 주황 안개 띠 보임, 그리기 15~16(+1), 페이지 오류 0.
### 1/1 02시 v332 — 괴물 쓰러뜨린 순간 「마무리 일격」 빛 갈래 (후보 329)
- 무엇을: 괴물을 처치하면 가슴 높이에서 무기 등급 색(일반 흰빛·희귀 파랑·영웅 보라·신화 금빛) 가는 빛줄 4갈래(보스 6갈래·더 크게)가 사방으로 쫙 뻗었다 끝이 떨어져 나가며 0.28초 만에 사라짐, 가운데 잠깐 하얀 번쩍.
- 어디를: 새 04zzzzzzu-finray.js FINRAY(카메라 보는 판 최대 3장 돌려 씀 · killMob 감쌈). 처음 더하기 빛은 눈밭에서 하얗게만 보여 «색 있는 겉 + 흰 속» 보통 섞기로 바꿈. PointLight 없음, 규칙 그대로.
- 확인: 844×390 아스가르드 발할라 궁 눈밭 — 금빛·보라 별 모양 빛 갈래 또렷, 실제 처치(killMob)로도 켜짐, 페이지 오류 0.
### 12/31 20시 v331 — 밤 들판 풀숲 속 반짝 동물 눈빛 (후보 327)
- 무엇을: 밤이 되면 토끼는 숨고, 대신 들판 앞쪽 11~34m 덤불·나무 밑에 동물 눈 두 개(연두·호박·하늘·노랑 중 하나)가 스르륵 떠서 가끔 깜박·고개 갸웃하다 사라지고 다른 곳에 또 나타남. 9m 안으로 다가가면 휙 사라짐.
- 어디를: 새 04zzzzzzt-eyes.js EYES(InstancedMesh 1개, 밤 들판에서만 · 눈마다 투명도 aA · 화면 가운데 쪽에만 놓아 HUD에 안 가림) + 04zzzzzzs-bunny.js 밤엔 토끼 숨김. 처음 더하기 빛은 밝은 눈밭에 묻혀 «둘레 옅은 그늘 + 아몬드 눈 + 세로 눈동자»로 바꿈. PointLight 없음, 규칙 그대로.
- 확인: 844×390 아스가르드 요툰하임 길목 밤(오로라) — 덤불 사이 눈 두 개 또렷, 낮엔 안 보임, 처음엔 자리 잡기 버그(기다림 시간이 매 장 되감김)로 안 나와 고침, 페이지 오류 0(낮·밤).
### 12/31 20시 v330 — 도망치는 토끼가 눈밭·모래에 발자국을 남김 (후보 326)
- 무엇을: 토끼가 놀라 깡총깡총 도망칠 때 착지한 자리마다 진짜 토끼 발자국 모양(긴 뒷발 둘 + 어긋난 작은 앞발 둘)이 눈밭엔 푸르스름한 그림자색, 모래엔 갈색으로 찍혀 7초(모래 5초) 동안 남았다 서서히 사라짐 → 도망간 길이 줄로 보임.
- 어디를: 04zzzzzzs-bunny.js footprint·tickPrints(InstancedMesh 1개 18자국, 자국마다 투명도 aA 셰이더 — 그리기 +1, 처음 찍힐 때만 만듦). 땅 종류는 STEP.ground 그대로. PointLight 없음, 규칙 그대로.
- 확인: 844×390 아스가르드 요툰하임 길목 낮·밤(오로라) 찍기 — 처음 크기(1.15m)는 흐려서 1.5×2.7m·진하기 .82 로 키움, 발자국 줄 또렷, 페이지 오류 0.
### 12/31 11시 v329 — 들판 토끼가 깡총깡총 (후보 325)
- 무엇을: 네 세계 들판(수도·세계의 중심 빼고) 내 앞쪽 15~38m 에 토끼 여섯(절약 모드 넷)이 앉아 코를 씰룩·몸을 쫑긋 세우다 가끔 깡총 두세 번. 8m 안으로 다가가거나 근처에서 싸우면 하얀 꼬리를 보이며 나와 반대쪽으로 빠르게 깡총깡총 도망(뛸 때 쭉 펴지고 착지 때 움츠림, 착지 먼지 고리). 털색: 에덴 갈색·아스가르드 눈토끼(하양+까만 귀 끝)·인도 황갈·올림푸스 회갈.
- 어디를: 새 04zzzzzzs-bunny.js BUNNY(InstancedMesh 1개, 들판에서만 보임 · 호수 피함 · 멀어지면 다시 앉힘 · 털색은 세계 바뀔 때만 정점 색 고침). PointLight 없음, 규칙 그대로.
- 확인: 844×390 에덴 생명의 들판·아스가르드 비프로스트 찍기 — 갈색 토끼·눈토끼 보임, 도망 깡총 동작 돌아감, 페이지 오류 0.
### 12/31 11시 v328 — 점령 띠와 보스 체력판 겹침 정리 (후보 324)
- 무엇을: 현상수배·보스 근처에서 땅을 점령하면 화면 위 가운데 「○○ 점령 중」 띠가 보스 체력판을 덮어 보스 이름·체력 숫자가 띠 밑으로 비쳐 지저분했음 → 보스판이 뜨면 점령 띠가 그 바로 아래로 스르륵 내려가 얇은 금테 리본(아래쪽만 둥근 모서리)으로 붙음. 보스판이 사라지면 원래 자리로.
- 어디를: 01-head.html CSS만(body:has(#bossbar:not([hidden])) #capbar — 가로·세로 둘 다, 전쟁 중 자리는 그대로). 그리기 호출 0, 규칙 그대로.
- 확인: 844×390 아스가르드 요툰하임 길목(현상수배 드라우그 근처) 바꾸기 전·후 찍기 — 전: 겹쳐 글씨 엉킴 / 후: 보스판 아래 리본, 안내 글도 그 아래로 비켜 섬, 페이지 오류 0.
### 12/31 2시 v327 — 오리 가족이 다가가면 깜짝 놀라 파닥이며 멀어짐 (후보 319)
- 무엇을: 엄마 오리 7m 안(호숫가 10m)으로 다가가면 오리들이 꽥꽥 세 번 + 날개를 활짝 펴 파닥이며 몸이 살짝 떠오르고, 둘레에 물보라 고리가 톡톡, V자 물결이 길게. 그리고 둥근 길을 안쪽·나와 반대쪽으로 바꿔 빨리 헤엄쳐 멀어졌다가, 떠나면 원래 길로 천천히.
- 어디를: 04zzzzzzo-duck.js(놀람 scare·파닥 flap — 날개 InstancedMesh 1개 더, 파닥이는 동안만 보임 · 물보라는 기존 STEP.ring · 4.5초에 한 번만 · 다른 호수로 옮기면 초기화). PointLight 없음, 규칙 그대로.
- 확인: 844×390 인도 연꽃 호수 가까이 찍기 — 엄마·아기 날개 펼침·물보라 고리·커진 물결 보임, 페이지 오류 0(아스가르드 v326 장면도 다시 오류 0).
### 12/31 2시 v326 — 화면 밖 표시를 누르면 카메라가 그쪽을 휙 돌아봄 (후보 320)
- 무엇을: 가장자리의 보스·정예·거대 보스 표시(💀⭐👹)를 손가락으로 누르면 «띵» 소리와 함께 카메라가 내 뒤 위쪽으로 휙 돌아가 나와 그 괴물이 함께 보이게 1.7초 비춰 주고 제자리로 돌아옴. 괴물이 쓰러지거나 창을 열면 바로 돌아옴.
- 어디를: 06r-offind.js(표시에 누르기·둘레 넓힘·누를 때 밝게 + glance/glTick, 기존 CAMX 카메라 길 씀 — 라그나로크·첫 화면 연출 중엔 안 함). 그리기 호출 0, 규칙 그대로.
- 확인: 844×390 아스가르드 — 뒤쪽 30m 보스 표시 누르자 카메라가 돌아 서리 거인 보스가 화면 가운데, 3초 뒤 원래 카메라, 페이지 오류 0. (후보 321·322·323 은 이미 있는 기능이라 ✅ 처리)
### 12/30 20시 v325 — 화면 밖 보스·정예 방향 표시 (후보 318)
- 무엇을: 70m 안에 보스·정예·거대 보스가 있는데 화면 밖이나 뒤쪽이면, 화면 가장자리 쪽에 그쪽을 가리키는 표시가 붙음 — 색 동그라미 아이콘(보스 💀 빨강·정예 ⭐ 금빛·거대 보스 👹 보라) + 바깥 화살 + 거리(5m 단위). 가까울수록 크고 빨리 숨 쉬고, 화면에 들어오면 사라짐.
- 어디를: 새 06r-offind.js OFFIND(작은 div 3개를 transform 으로만 옮김 · 처음엔 화면 네모 가장자리였는데 미니맵·아래 메뉴와 겹쳐 «HUD 피한 타원»으로 바꿈 · 절약 모드 두 장에 한 번 · 그리기 호출 0). 전투·괴물 규칙 그대로.
- 확인: 844×390 에덴·인도·올림푸스 들판 — 뒤쪽 보스(아래 💀 30m)·옆 정예(⭐ 45m) 표시가 HUD와 안 겹치고 또렷, 페이지 오류 0.
### 12/30 20시 v324 — 호수의 엄마 오리와 아기 오리 셋 (후보 311 다시)
- 무엇을: 가까운 호수·연못에 하얀 엄마 오리(주황 부리)가 앞장서고 노란 아기 오리 셋이 줄지어 천천히 둥글게 헤엄침. 물결 따라 살랑 흔들리고 뒤로 하얀 V자 물결, 엄마는 가끔 머리를 물에 박고 꼬리를 쏙 들었다 올라옴(그동안 아기들 느려짐). 가까우면 꽥꽥.
- 어디를: 새 04zzzzzzo-duck.js DUCK(몸 InstancedMesh 1 + V자 물결 InstancedMesh 1 = 그리기 +2, 45m 안만 · 숨겨진 물(다른 곳 호수)은 건너뜀 · 연잎이 가장 적은 둥근 길 고름 · 절약 모드 아기 둘). PointLight 없음, 낚시·규칙 그대로.
- 확인: 844×390 인도 연꽃 호수 — 처음엔 숨겨진 호수 자리 땅 위를 헤엄쳐 «보이는 물만» 검사 더함, 연잎에 묻혀 길 고르기·크기 2.8배 → 엄마·아기 오리 또렷, 페이지 오류 0.
### 12/30 11시 v323 — 보스 마무리 「한 점 컬러」 (후보 317)
- 무엇을: 보스·현상수배를 치명타로 쓰러뜨리는 순간, 전엔 화면 전체가 흑백이었는데 이제 세상은 회색으로 어둡게 바래고(가장자리 더 어둡게) 쓰러지는 보스만 원래 색 그대로 또렷이 남아 «영화 속 한 컷»처럼 보임. 0.12초 뒤 색이 확 돌아옴.
- 어디를: 06qa-bosscrit.js spot·unspot(회색 덮개 화면 판 1장 0.12초 + 보스 몸만 복사 재질로 그 위에 그리기, 끝나면 원래 재질·순서로 되돌림 · 보스 몸이 없으면 예전 흑백 그대로). PointLight 없음, 데미지·보상 그대로.
- 확인: 844×390 생명의 들판 현상수배 보스 — 멈춘 순간 세상 회색·보스 보라 날개 또렷, 1.2초 뒤 색·덮개 정상, 페이지 오류 0.
### 12/30 11시 v322 — 모닥불에 앉은 쉬는 친구 몸이 불 쪽만 주황으로 물듦 (후보 316)
- 무엇을: 불가에 앉은 쉬는 친구(💤 꿈빛 몸)의 불을 향한 얼굴·뿔·팔이 일렁이는 주황빛으로 물들고 가장자리가 불빛으로 빛남. 반대쪽은 원래 푸른 꿈빛 그대로라 «불 쬐는» 느낌. 일어나면 천천히 꺼짐.
- 어디를: 새 04zzzzzzr-camprim.js CAMPRIM(tickGhosts 감싸기 · 앉은 친구 꿈빛 재질에만 셰이더 몇 줄 — 불 쪽 색 섞기 + 푸른 빛 줄이고 주황 림, 불꽃처럼 깜빡). PointLight·그리기 호출 0. 수련 계산·명부·함께하기 그대로.
- 확인: 844×390 생명의 들판 모닥불 — 끈 화면/켠 화면 비교에서 사슴뿔 친구 얼굴·뿔이 불 쪽만 주황으로 또렷, 페이지 오류 0.
### 12/30 2시 v321 — 모닥불 둘레에 앉아 불 쬐는 쉬는 친구 (후보 314)
- 무엇을: 들판 모닥불 근처에서 혼자 수련하는 쉬는 친구(💤)가 있으면 두 명까지 불 양옆으로 걸어가 땅에 다리를 쭉 뻗고 앉아 불을 바라봄(상체 살짝 뒤로 기대 숨 쉬고, 고개 꾸벅). 이름표·꿈빛·Z는 그대로.
- 어디를: 새 04zzzzzzq-campsit.js CAMPSIT(tickGhosts 감싸 자리·방향만, tickMixers 감싸 허벅지·무릎·허리·팔·머리 뼈만 돌림 — 믹서가 쉬는 장엔 되돌림 · 그리기 호출 0 · 60m 안만). 수련 계산·명부·함께하기 그대로.
- 확인: 844×390 요툰하임 길목 눈밭 — 가짜 쉬는 친구 둘이 불 양옆에 앉음(엉덩이 땅 위 .2m, 발이 불 쪽), 페이지 오류 0. 꿈빛이 반투명이라 앉은 다리가 멀리선 흐릿 → 후보 316.
### 12/30 2시 v320 — 보스 마무리 치명타: 큰 집중선 + 흑백 번쩍 (후보 315)
- 무엇을: 보스·현상수배를 쓰러뜨린 마지막 한 방이 치명타면 3D 화면이 0.12초 흑백(대비 높게)으로 «컷» 멈춘 듯하다 색이 확 돌아오고, 더 촘촘·굵고 진한 금빛 집중선이 0.55초 동안 쓰러진 보스 쪽으로 몰려듦 + 쿵 울림. 치명타가 아닌 보스 마무리엔 큰 집중선만.
- 어디를: 새 06qa-bosscrit.js(damageMob 감싸기 · v319 CRITLINES 셰이더에 uBig 더함 · 흑백은 캔버스 CSS filter 0.12초, 겹 div·PointLight 없음, 거대 보스·전쟁 제외). 데미지·보상 그대로.
- 확인: 844×390 요툰하임 길목 눈밭 — 흑백 번쩍·영화 띠(v142)와 같이 나오고, 집중선이 눈밭 위에서도 또렷, 페이지 오류 0.
### 12/29 20시 v319 — 치명타 만화식 집중선 (후보 313)
- 무엇을: 내가 치명타를 넣으면 화면 가장자리에서 맞은 괴물 쪽으로 하얀·금빛 굵기 제각각 집중선이 «쫙» 몰려들었다 0.3초 만에 사라짐. 선 테두리가 살짝 어두워 눈밭에서도 보임.
- 어디를: 새 06q-critlines.js CRITLINES(floatDmg 「crit」 감싸기, 내 둘레 30m·0.7초에 한 번 · 화면 판 1장, 치명타 뒤 0.3초만 그리기 +1 · 절약 모드 선 줄임). 데미지·확률 그대로.
- 확인: 844×390 아스가르드 눈밭·인도 들판 — 집중선이 괴물 쪽으로 모이며 또렷, UI 가리지 않음, 페이지 오류 0.
### 12/29 20시 v318 — 네 세계 들판에 모닥불 쉼터 (후보 312)
- 무엇을: 들판(생명의 들판·요툰하임 길목·연꽃 호수·올리브 언덕) 가운데 제단에서 13m쯤 떨어진 빈자리에 돌 둘레·엇갈린 장작·앉는 통나무 2개 모닥불. 불꽃은 빨강→주황→노랑 세 겹이 너울너울 춤추고, 불티가 솟고 회색 연기가 바람에 흩어짐. 밤엔 바닥 주황 빛 원이 밝아짐, 가까우면 타닥 소리.
- 어디를: 새 04zzzzzzp-campfire.js CAMPFIRE(들판 75m 안에 처음 들어갈 때 나무·건물·호수 피해 자리 잡기 · 60m 안일 때만 그리기 +4 · PointLight 없음). 규칙 그대로.
- 확인: 844×390 아스가르드 눈밭 밤·인도 낮 — 처음엔 제단 돌 테두리 위에 겹치고 불꽃이 가늘어 자리를 13.5m로 옮기고 불꽃을 넓힘 → 불꽃·장작·통나무 또렷, 페이지 오류 0.
### 12/29 11시 v317 — 하누만의 도약 착지에 땅이 쩍 갈라지고 돌판·돌덩이가 튐 (후보 309)
- 무엇을: 도약 기술로 내려앉는 순간 발밑에 지름 11m 방사형 금(어두운 틈 + 그림자 테 + 들린 흙 가장자리)이 쩍 퍼져 약 5초 남았다 사라지고, 가장자리에서 돌판 7장이 비스듬히 솟았다 가라앉고, 돌덩이 16개가 튀어 올라 통 튀고, 낮은 흙먼지 고리가 퍼짐 + 쿵 울림. 틈 속 금빛 불씨는 높음만. 세계마다 흙빛(눈밭은 푸른 회색 돌).
- 어디를: 새 04zzzzzzn-quake.js QUAKE(useSkill 감싸 dash 기술만, 착지 0.3초 그대로 · 금 판 2 + Instanced 2 + Points 1, 착지 뒤 몇 초만 · 절약 모드는 돌판 5·돌덩이 9). 데미지·범위 규칙 그대로.
- 확인: 844×390 인도 연꽃 호수·아스가르드 길목 — 처음엔 금이 가늘고 밝은 테두리가 나뭇가지처럼 보여 틈을 2배 굵게, 테두리 흐린 그림자로 바꿈 → 갈라진 땅·돌덩이 또렷, 페이지 오류 0.
### 12/29 02시 v316 — 연잎 위 개구리가 폴짝폴짝 건너뛰며 물결 (후보 310)
- 무엇을: 가까운 호수·연못 연잎 위에 연두 개구리(큰 눈·분홍 볼·노란 배)가 숨쉬듯 배를 부풀리며 앉아 있다가, 몇 초마다 뒷다리를 쭉 펴고 활처럼 옆 연잎으로 폴짝 — 뛰는 곳·내려앉는 곳에 물결 고리, 가끔 내 쪽으로 몸을 돌리고 가까우면 개굴 소리. 높음 2마리·절약 1마리, 아스가르드(연잎 없음)엔 없음.
- 어디를: 새 04zzzzzzm-frog.js FROG(개구리마다 몸 1 + 뒷다리 1 정점 색 덩어리 + 물결 고리, 호수 40m 안일 때만). 낚시·물 규칙 그대로.
- 확인: 844×390 인도 연꽃 호수 — 처음엔 연잎과 같은 초록이라 묻혀 밝은 연두·큰 흰 눈으로 바꾸고 크기 1.8배 → 연잎 위 개구리·뛰는 모습·물결 보임, 페이지 오류 0.
### 12/29 02시 v315 — 수다르샤나 차크라가 톱니 금빛 원반 3개로 빙글빙글 + 불꽃 잔상 (후보 308)
- 무엇을: 빛나는 도넛 고리 하나만 돌던 차크라를, 톱니 금빛 날·바퀴살 8개·가운데 붉은 보석이 있는 원반 3개가 내 둘레를 돌며(원반도 팽이처럼 회전) 지나간 길에 주황·빨강 불꽃 잔상과 금빛 불티를 남기게 바꿈. 옛 고리는 옅은 범위 표시로만.
- 어디를: 새 04zzzzzzl-chakra.js CHAKRA(원반 묶음 Mesh 1개 + 잔상 Points 1개, 차크라 쓰는 동안만 그리기 +2). 데미지·범위·시간 규칙 그대로.
- 확인: 844×390 인도 연꽃 호수 낮 — 처음엔 원반이 작고 흐려 크기·불투명도 키움 → 톱니 원반·불꽃 꼬리 또렷, 페이지 오류 0.
### 12/28 20시 v314 — 갈대 덤불 사이로 지나가면 갈대·부들이 옆으로 눕고 천천히 일어남 (후보 306)
- 무엇을: 호숫가 갈대·부들 덤불 사이로 걸어 들어가면 내 몸 반대쪽으로 갈대 잎과 부들 이삭이 위쪽일수록 많이 휘며 눕고, 지나간 자리는 뒤따라오는 점을 따라 천천히 다시 일어섬(점프·탈것으로 떠 있을 땐 안 눕음).
- 어디를: 04zzzzzzj-reeds.js mat 정점 셰이더(풀과 같은 내 위치 uniform GRASSP.a·b 재사용 — CPU 일·그리기 호출·폴리곤 그대로). 충돌·낚시 규칙 그대로.
- 확인: 844×390 인도 연꽃 호수 — 같은 화면에서 밀기 끔/켬 비교: 켜면 내 곁 갈대·부들 이삭이 양옆으로 눕는 모습 또렷, 그리기 호출 179(그대로), 페이지 오류 0.
### 12/28 20시 v313 — 어둠 기술에 맞은 괴물이 검보라로 물들고 연기가 피어오름 (후보 305)
- 무엇을: 하데스의 손·칼리의 분노·시바의 춤(지하·파괴·저주 기술)에 맞은 괴물은 맞는 순간 보랏빛으로 번쩍한 뒤 약 2.4초 보랏빛으로 물들고, 몸 둘레에서 짙은 보라 연기 뭉치(밝은 보라 테두리)가 빙글 돌며 머리 위로 피어올라 커지다 흩어짐 + 보랏빛 불티(서리·불·번개·빛·물 짝).
- 어디를: 03i-hitfeel.js skIsDark · 04-game.js/04v-skills.js hitMob(m.dark) · tickMobs 물듦 · 새 04zzzzzzk-dark.js DARKFX(Points 1개, 맞은 괴물 있을 때만 그리기 +1). 데미지·멈춤 규칙 그대로. 바람 기술(304)은 지금 기술 목록에 없어 보류.
- 확인: 844×390 아스가르드 길목(눈밭 밤)·인도 연꽃 호수(저녁) — 처음엔 연기가 큰 트롤 몸 안쪽에 생겨 가려져 몸 둘레(가장 긴 폭) 재기로 고침 → 보라 연기·불티 또렷, 그리기 호출 15, 페이지 오류 0.
### 12/28 11시 v312 — 호숫가 갈대·부들 덤불이 바람에 살랑 (후보 303)
- 무엇을: 들판의 둥근 호수·연못 물가를 따라 갈대 덤불(가늘고 뾰족하게 휘는 잎 9장)과 부들(가는 줄기 끝 갈색 이삭)이 2~3무리씩 자라 위쪽일수록 크게 살랑살랑 흔들림. 에덴 초록·인도 연두·올림푸스 올리브, 아스가르드는 마른 갈대 끝에 눈.
- 어디를: 새 04zzzzzzj-reeds.js REEDS(SHORE.lakes 물가 목록 재사용, InstancedMesh 1개 — 그리기 +1, 흔들림은 정점 셰이더). 충돌 없음, 낚시·물 규칙 그대로.
- 확인: 844×390 연꽃 호수 낮 — 처음엔 노란 들풀과 섞여 잘 안 보여 잎을 짙은 초록·이삭을 크게 바꿈 → 연못가 갈대·갈색 부들 보임, 그리기 호출 19, 페이지 오류 0.
### 12/28 11시 v311 — 끌어당기는 기술에 맞은 괴물 발밑에서 검은 손이 움켜쥠 (후보 301)
- 무엇을: 하데스의 손·나가의 올가미에 끌려온 괴물 발밑 땅에서 검은 손가락 다섯 개가 바깥에서 가운데로 휙 오므라들며 비틀어 움켜쥐고(약 1.2초), 손가락 둘레엔 기술 색 빛 테두리(하데스 보라·나가 초록) + 짙은 그림자 원. 빛 기술 세라핌의 날개는 금빛 고리 쪽이라 뺌.
- 어디를: 04v-skills.js pull(m.grasp·m.graspC) · 새 04zzzzzzi-grasp.js GRASP(땅에 붙은 네모 판 묶음 Mesh 1개, 손 크기는 괴물 몸 둘레를 재서 몸 밖으로 보이게, 움켜쥔 괴물 있을 때만 그리기 +1). 끌어당김·데미지 규칙 그대로.
- 확인: 844×390 아스가르드 길목(눈밭 낮)·인도 연꽃 호수(밤) — 처음엔 판 앞뒤가 뒤집혀 안 그려졌고(양면으로 고침), 손이 몸 크기보다 작아 몸에 가려져 몸 둘레 재기로 고침 → 보라·초록 손가락 또렷, 페이지 오류 0.
### 12/28 02시 v310 — 메두사의 눈에 맞은 괴물이 돌로 굳었다 와르르 (후보 302)
- 무엇을: 메두사의 눈에 맞은 괴물은 멈춰 있는 동안 몸이 회색 돌빛으로 굳고 몸 둘레로 돌가루가 부슬부슬 떨어지다가, 풀리는 순간(굳은 채 쓰러져도) 각진 돌 조각이 사방으로 튀어 땅에 톡톡 떨어진 뒤 사라짐(낮은 「쿵」 소리).
- 어디를: 04v-skills.js freeze(이름·설명에 메두사·돌처럼 → m.stone) · 04-game.js tickMobs(돌빛 물듦, 다른 원소 물듦보다 먼저) · 새 04zzzzzzh-stone.js STONEFX(Points 1개, 굳은 괴물·조각 있을 때만 그리기 +1). 멈춤 시간·데미지 규칙 그대로.
- 확인: 844×390 아스가르드 길목(눈밭) — 굳은 트롤·드라우그 회색 돌빛 또렷, 풀릴 때 회색 돌 조각 36개가 땅에 흩어진 모습 확인, 페이지 오류 0.
### 12/28 02시 v309 — 물 기술에 맞은 괴물이 흠뻑 젖어 물방울 뚝뚝 (후보 300)
- 무엇을: 포세이돈의 해일처럼 물(해일·파도·물결·홍수) 기술에 맞은 괴물은 맞는 순간 하늘빛으로 번쩍한 뒤 약 2.6초 동안 짙은 물빛으로 젖고, 몸 둘레에서 굵은 눈물 모양 물방울(흰 반짝·짙은 남색 테두리)이 뚝뚝 떨어지며 발밑에 물웅덩이 고리가 두 겹으로 퍼짐(서리·불·번개·빛 짝 마무리).
- 어디를: 03i-hitfeel.js skIsWater · 04-game.js·04v-skills.js hitMob(m.wet) · 04-game.js tickMobs(물빛 물듦) · 새 04zzzzzzg-wetdrip.js WETFX(Points 1개, 젖은 괴물 있을 때만 그리기 +1). 물방울은 v290 에서 배운 대로 .3~.4m 로 크게. 데미지 규칙 그대로.
- 확인: 844×390 아스가르드 길목(눈밭) — 젖은 늑대·드라우그 둘레 물방울·물웅덩이 고리 보임, 맞지 않은 괴물은 그대로, 처음엔 물방울이 아래가 잘린 종 모양이라 동그라미+뾰족 끝으로 고침·큰 괴물 물방울이 너무 커서 크기 상한, 페이지 오류 0.
### 12/25 20시 v308 — 겨울 축제 수도 광장 큰 율 트리 (후보 299)
- 무엇을: 12/1~1/15 동안 네 세계 수도 광장 빈자리에 약 10m 율 트리 — 짙은 초록 5층 가지(아스가르드는 가지 끝에 눈, 다른 세계는 밝은 연두 끝), 빨간 화분, 층마다 색색 장식 공(반짝 하이라이트), 금빛 꼬마전구 2줄이 나선으로 감겨 아래에서 위로 반짝반짝 흐르고, 꼭대기에 천천히 도는 금별. 저녁·밤엔 전구·별 빛무리.
- 어디를: 새 04zzzzzzf-yuletree.js YULE — 원뿔들을 정점 색으로 합친 Mesh 1개 + 전구·공·별 Points 1개, 85m 안 수도 하나만 보임(그리기 +2), 자리는 xCapSpot 으로 건물·미궁 문·시설 피해서. 충돌 없음, 규칙 그대로.
- 확인: 844×390 아스가르드 수도(눈보라 낮)·에덴 수도(저녁) — 처음엔 원뿔 세로 칸이 1개라 눈 색이 가지 전체로 번져 하얀 나무처럼 보임 → 세로 4칸으로 나눠 끝에만 눈, 초록·장식·별 또렷, 페이지 오류 0.
### 12/25 20시 v307 — 빛 기술에 맞은 괴물에 금빛 천사 고리 (후보 298)
- 무엇을: 심판의 빛·미카엘의 창·빛의 화살비·세라핌의 날개·최후의 나팔처럼 빛 기술에 맞은 괴물은 약 1.5초 동안 몸이 금빛으로 환하게 물들었다 식고, 머리 위에 금빛 고리(천사 고리)가 크게 떴다 줄어들며 돌고, 몸 둘레에서 반짝 별 알갱이가 솔솔 떠오름.
- 어디를: 03i-hitfeel.js skIsHoly(「눈빛」 메두사는 뺌) · 04-game.js·04v-skills.js hitMob(m.holy) · 04-game.js tickMobs(금빛 물듦) · 새 04zzzzzze-holy.js HOLYFX(Points 1개, 빛 맞은 괴물 있을 때만 그리기 +1). 고리 높이는 맞는 순간 몸 크기를 한 번 재서 트롤처럼 큰 괴물도 머리 위에. 데미지 규칙 그대로.
- 확인: 844×390 에덴 들판에서 심판의 빛 실제 사용 → 괴물 holy 값 들어감, 아스가르드 길목(눈밭)에서 금빛 몸·머리 위 고리 또렷(처음엔 고리 점이 커서 금화처럼 보여 작고 촘촘하게 바꿈), 맞지 않은 늑대는 그대로, 페이지 오류 0.
### 12/25 11시 v306 — 겨울 축제 꼬마전구 줄 (후보 297)
- 무엇을: 12/1~1/15 동안 아스가르드 수도 집·발할라 성 처마(고드름 자리)를 따라 빨강·초록·금·파랑·분홍 꼬마전구가 줄줄이 달리고 불빛이 처마를 따라 차례로 반짝반짝 흐름. 낮엔 짙은 테두리 색 전구, 저녁·밤엔 빛무리로 환하게.
- 어디를: 새 04zzzzzzd-xmaslight.js XLIGHT — ICICLE.list() 처마 점을 둘에 하나씩 써서 Points 1개(고드름이 보일 때만 = 수도 근처, 그리기 +1). 기간 밖엔 안 만듦. 규칙 그대로.
- 확인: 844×390 아스가르드 수도 발할라 성 앞 — 낮에 성 층마다 고드름 위로 색 전구 줄 또렷(처음 크기 .34m는 작아서 .44m로), 밤(DAY 억지로 낮춤)엔 빛무리 확인, 페이지 오류 0.
### 12/25 11시 v305 — 번개 기술에 맞은 괴물이 찌릿찌릿 (후보 296)
- 무엇을: 천둥의 망치·번개 낙하·인드라·제우스의 심판처럼 번개 기술에 맞은 괴물은 약 1.3초 동안 몸이 노랑·하늘빛으로 파박파박 깜박이고 부르르 떨며, 몸 둘레에 꺾인 번개 줄기(흰 심·노랑/하늘 빛·짙은 남색 테두리 점을 촘촘히 이은 것)가 1초에 20번 새로 생겼다 사라짐.
- 어디를: 03i-hitfeel.js skIsZap · 04-game.js·04v-skills.js hitMob(m.shock) · 04-game.js tickMobs(깜박 색·떨림) · 새 04zzzzzzc-zaparc.js ZAPARC(Points 1개, 번개 맞은 괴물 있을 때만 그리기 +1). 데미지·멈춤 규칙 그대로.
- 확인: 844×390 아스가르드 길목(눈밭) — 천둥의 망치 실제 사용 때 맞은 괴물 4마리 shock 값 들어감, 괴물 몸 둘레 노랑·하늘 번개 줄기 보임, 페이지 오류 0. (처음엔 depthTest 꺼서 뒤 괴물 번개가 내 캐릭터 위에 그려짐 → 켬)
### 12/25 02시 v304 — 전투 개시 때 하늘에 두 진영 색 빛 띠가 엇갈려 흐름 (후보 294)
- 무엇을: 전쟁 「⚔ 전투 개시!」 순간, 화면 위쪽에 공격 진영 색 띠는 왼쪽에서, 수비 진영 색 띠는 오른쪽에서 물결치며 흘러와 가운데서 엇갈리고(앞머리는 하얗게 빛남, 가장자리는 짙은 색이라 눈밭에서도 또렷) 3.4초 뒤 사라짐.
- 어디를: 04ba-warfx.js skyBand·sbTick — 화면 좌표로 그리는 판 2장(3D 그림 안에서, 겹 div 아님), 띠가 보일 때만 그리기 호출 +2, 평소 0. 전쟁 규칙·함께하기 그대로.
- 확인: 844×390 아스가르드 길목 전쟁(수비대 합류) 중 — 빨강·파랑 띠가 화면 위쪽을 가로질러 엇갈림 확인(처음엔 얇고 옅어 눈밭에 묻혀서 굵기·진하기·짙은 테두리를 더함), 페이지 오류 0.
### 12/25 02시 v303 — 불 기술에 맞은 괴물이 달아올랐다 그을림 (후보 295)
- 무엇을: 라그나로크·아그니의 불꽃·케루빔의 불칼·아폴론의 화살처럼 이름·설명에 불·화염·태양이 든 기술에 맞은 괴물은 약 1초 동안 몸이 주황빛으로 지글지글 깜박이며 달아오르고, 그 뒤 검게 그을렸다가 천천히 원래 색으로.
- 어디를: 03i-hitfeel.js skIsFire(새 함수) · 04-game.js hitMob·tickMobs(m.burn 줄이며 hitTint 색 0xff5a14 → 0x24160e) · 04v-skills.js hitMob. 그리기 호출 0 추가, 데미지·멈춤 규칙 그대로.
- 확인: 844×390 아스가르드 들판(눈밭) — 불 맞은 드라우그만 또렷이 주황(옆 괴물은 그대로 회색), 1초 뒤 검게 그을린 모습 확인, 라그나로크 실제 사용 때 괴물 4마리 burn 값 들어감, 페이지 오류 0.
### 12/24 20시 v302 — 미궁 입구 문 안에 빨려 드는 소용돌이 (후보 293)
- 무엇을: 수도마다 있는 「신들의 미궁」 보라 문 고리 안쪽이 그냥 옅은 보라 원(눈밭에선 거의 하얗게 보임)이던 것 → 짙은 보라 바탕에 밝은 연보라 나선 팔이 가운데로 빨려 들며 돌고, 가운데 흰 빛·빨려 드는 별 알갱이·테두리 빛. 오늘 정복했으면 금빛 소용돌이.
- 어디를: 새 04zzzzzzb-dgswirl.js DGSWIRL — 문 안 원판(CircleGeometry) 재질만 셰이더로 바꿈(재질 1개를 문 4개가 나눠 씀, 그리기 호출·폴리곤 그대로). 문 80걸음 안에서만 시계가 감, 미궁 규칙 그대로.
- 확인: 844×390 아스가르드 수도(눈밭) 전·후 비교 — 전엔 흐린 흰 원, 후엔 또렷한 보라 소용돌이. 인도 수도 정복 완료 상태 금빛 소용돌이도 확인, 페이지 오류 0.
### 12/24 20시 v301 — 아스가르드 성·교회·탑에도 고드름 (후보 291)
- 무엇을: 수도 발할라 성(파란 뾰족 지붕 탑)과 교회·탑 지붕 끝, 그리고 성벽 꼭대기 턱(톱니 성벽) 가장자리에 고드름이 줄줄이 — 성은 커서 고드름도 1.3배 굵고 길게. 풍차는 날개 때문에 뺌.
- 어디를: 04zzzzzza-icicle.js eaves(성·교회·탑은 조건을 느슨하게 + 평평한 성벽 턱 가장자리도 처마로) · build(kind castle·church). 고드름은 그대로 InstancedMesh 1개(그리기 호출 +0).
- 확인: 844×390 아스가르드 수도(눈 오는 저녁) — 성 탑 층마다 하얀 고드름 줄 또렷(전엔 맨 성벽), 고드름 290→580개, 페이지 오류 0. 배운 것: 성 모델 뾰족 지붕은 톱니 성벽 안쪽에 앉아 있어 지붕 끝보다 성벽 턱이 진짜 바깥 가장자리.
### 12/24 11시 v300 — 얼음 기술에 맞은 괴물 몸에 하얀 서리 (후보 292)
- 무엇을: 「서리 숨결」처럼 이름에 서리·얼음·눈보라·냉기가 든 기술에 맞은 괴물은 몸이 옅은 얼음빛(하얗게)으로 물들고 살짝 반짝이다가 2~3초에 걸쳐 천천히 녹아 원래 색으로. 맞는 순간 하얀 번쩍은 그대로 먼저.
- 어디를: 04-game.js tickMobs(m.frost 줄이며 hitTint 색 0xcfeeff) · 04-game.js useSkill hitMob · 04v-skills.js freeze 갈래(메두사의 눈은 제외). 그리기 호출 0 추가, 멈춤 시간·데미지 규칙 그대로.
- 확인: 844×390 아스가르드 들판 — 서리 숨결 뒤 괴물 3마리 frost 값 들어감·몸 옅게 하얘짐(밝은 눈밭이라 은은함), 페이지 오류 0. 같은 회차 후보 290(고드름 물방울)은 화면에서 안 보여 되돌림 ❌.
### 12/24 02시 v299 — 아스가르드 수도 집 지붕 끝 고드름(반짝임) (후보 288)
- 무엇을: 아스가르드 수도 둘레 집(집 A·B·주막·대장간) 지붕 처마 끝에 길고 짧은 고드름이 줄줄이 매달림 — 뿌리는 하얗고 끝으로 갈수록 투명한 하늘빛, 가장자리 빛 + 하나씩 반짝(밤엔 푸르스름).
- 어디를: 새 04zzzzzza-icicle.js ICICLE — 모델을 위에서 본 높이 지도(칸 .02)로 "기울어진 지붕이 바깥으로 툭 끝나는 칸"을 찾아 처마 자리로(집 종류마다 한 번). 고드름 전부 InstancedMesh 1개(수도 130m 안에서만 그림). 배운 것: 지붕 면 법선만 보면 굴뚝 계단·난간이 걸림 → 높이 지도 가장자리 방식이 정확.
- 확인: 844×390 아스가르드 수도 — 집 B·주막·대장간 처마에 고드름 줄 또렷, 그리기 15, 페이지 오류 0. (굴뚝 턱에도 몇 개 달림 — 자연스러워 그대로)
### 12/24 02시 v298 — 승급하면 금빛 빛줄기가 날아가 기술 자물쇠를 깸 (후보 289)
- 무엇을: 승급해서 기술 칸이 풀리면 화면 가운데(내 캐릭터)에서 금빛 구슬이 꼬리 빛줄기를 끌며 그 버튼으로 휙 날아가고(여러 칸이면 조금씩 차례로), 닿는 순간 하얀 번쩍 + 쇳조각·금 조각이 튀며 v296 자물쇠 열림이 이어짐. 날아가는 소리 + 깨지는 짤랑 소리.
- 어디를: 06p-sklock.js skBeam·skShatter(풀릴 때 한 번만 위치 잼) · 01-head.html CSS(.skbm·.skbo·.skbk). DOM 만(그리기 호출 0), 계급·기술 규칙 그대로.
- 확인: 844×390 아스가르드 수도 — G.rank+1 로 5번 칸까지 구슬·빛줄기 날아감, 닿을 때 번쩍·조각 보임, 끝나면 남는 것 없음, 페이지 오류 0.
### 12/23 20시 v297 — 추운 곳에서 하얀 입김 (후보 287)
- 무엇을: 아스가르드 땅이나 눈·눈보라 날씨면 내 캐릭터가 2초 남짓마다(달리면 더 자주) 입에서 하얀 입김을 후— 내뿜고, 가까운 괴물(10m 안 5마리)도 가끔. 입김은 앞으로 퍼지며 커지고 옅어져 사라짐(밤엔 조금 더 또렷).
- 어디를: 새 04zzzzzz-breath.js BREATH(InstancedMesh 1개, 추운 곳에서만 그림 · 덩어리마다 투명도는 셰이더 aOp · 가장자리 옅게) · 04zzzqa-rainhead.js 머리 재기(top) 같이 씀. 절약·낮음은 수 줄임, 규칙 그대로.
- 확인: 844×390 아스가르드 들판 — 옆을 볼 때 얼굴 앞 하얀 김 퍼짐 보임(입김 끈 장면과 비교), 페이지 오류 0. 밝은 눈밭이라 은은한 편.
### 12/23 20시 v296 — 잠긴 기술 버튼에 쇠사슬·자물쇠, 풀릴 때 자물쇠가 툭 열림 (후보 286)
- 무엇을: 아직 계급이 안 돼 못 쓰는 기술 버튼에 대각선 쇠사슬 + 오른쪽 위 금빛 자물쇠(열쇠 구멍). 승급해서 풀리는 순간 자물쇠 고리가 열리고 위로 튀어 사라지며, 버튼이 금빛으로 번쩍 + 금빛 고리·빛살이 퍼지고 딸랑 소리.
- 어디를: 새 06p-sklock.js skLockFx · 06-ui.js 잠금 바뀔 때 한 줄 · 01-head.html CSS. DOM 만(그리기 호출 0), 기술 규칙·계급 그대로.
- 확인: 844×390 아스가르드 수도 — 잠긴 4칸 자물쇠·사슬 또렷, G.rank+1 로 5번 칸 풀림 → 자물쇠 날아감·금빛 고리 보임, 끝나면 자물쇠 사라짐, 페이지 오류 0.
### 12/23 11시 v295 — 비 오는 날 머리·어깨에 빗방울이 톡톡 튐 (후보 284)
- 무엇을: 비·폭풍·황금비가 오면 내 캐릭터 정수리·어깨와 가까운 괴물(12m 안 6마리까지) 머리 위에 빗방울이 떨어져 납작한 물 퍼짐 + 물방울 서너 개가 왕관처럼 톡 튀었다 떨어짐(폭풍은 더 자주, 황금비는 금빛).
- 어디를: 새 04zzzqa-rainhead.js RAINHEAD(InstancedMesh 1개, 비 올 때만 그림 · 머리 높이는 head 뼈/몸 크기로 몸마다 한 번만 잼). 절약·낮음은 수 줄임, 규칙 그대로. 배운 것: 캐릭터 머리가 커서 정수리 = head 뼈 + 약 2.36.
- 확인: 844×390 올리브 언덕 폭풍 — 정수리·어깨에 하늘빛 물 퍼짐·물방울 보임(머리 속에 묻히지 않음), 그리기 281, 페이지 오류 0.
### 12/23 11시 v294 — 기술 버튼 꾹 누르면 게임다운 기술 설명 창 (후보 285)
- 무엇을: 기술 버튼을 0.3초 넘게 누르고 있으면(바닥 범위와 같이) 버튼 왼쪽에 설명 창이 나옴 — 기술 색 아이콘 칸, 이름, 등급 색 테두리·딱지(보통·고급·희귀…), 종류, 설명, 쿨타임·위력·범위·개수 칸, 「✅ 지금 쓸 수 있어요 / ⏳ n초 뒤 / 🔒 ○○부터」. 손 떼면 사라짐.
- 어디를: 새 06ga-sktip.js SKTIP(DOM 하나, 위치는 나타날 때 한 번만 잼, 0.1초마다 남은 시간 글씨만) · 01-head.html #sktip. 기술은 누르는 순간 그대로 나감, 그리기 호출 0.
- 확인: 844×390 아스가르드 수도 눈밭 — 준비된 기술(희귀·파랑 테두리)·쿨타임 중 기술(고급·초록, 5초 뒤) 둘 다 또렷, 화살표가 누른 버튼을 가리킴, 페이지 오류 0.
### 12/23 02시 v293 — 올림푸스 비 오는 날 풀 끝에 빗물 반짝 (후보 265)
- 무엇을: 올림푸스 들판에 비·폭풍이 오면 풀잎 끝이 서서히 젖어 은빛으로 환해지고, 군데군데 빗방울이 반짝반짝 깜빡임. 은빛 바람 띠가 지나가는 자리는 더 밝아 흐린 날에도 바람 물결이 보임(비 그치면 천천히 마름).
- 어디를: 03b-visual.js sway(gust 3 만, 풀 셰이더에 varying vRtw · uniform GRASSP.w) · grassPush 에서 날씨 보고 서서히. 그리기 호출·폴리곤 그대로, 높음 그래픽만(바람 물결과 같음).
- 확인: 844×390 올리브 언덕 비 — 같은 장면에서 젖음 0/1 비교, 풀 끝 은빛 또렷(픽셀 차 평균 7.7), 페이지·셰이더 오류 0.
### 12/23 02시 v292 — 비 오는 날 큰길 바퀴 자국에 빗물이 고여 반짝 (후보 283)
- 무엇을: 큰길 바퀴 홈·둑·발자국을 더 진하게 하고, 비·폭풍이 오면 몇 초에 걸쳐 홈에 빗물이 고여 하늘빛 윤기 줄 + 흔들리는 반짝임 + 빗방울 동그란 물결이 생김(비 그치면 천천히 마름).
- 어디를: 03p-cloudshade.js roadMarks(uniform uRdWet 하나 — uWet 은 다른 셰이더와 이름이 겹쳐 오류 나서 바꿈) · tick 에서 날씨 보고 서서히. 높음 그래픽 땅 셰이더만, 그리기 호출·폴리곤 그대로.
- 확인: 844×390 인도 황금 들판 큰길 — 같은 장면에서 빗물 0/1 만 바꿔 비교, 디딤돌 옆에 은빛 물 고인 홈 두 줄 또렷, 페이지·셰이더 오류 0.
### 12/22 20시 v291 — 수도 가는 큰길에 마차 바퀴 자국·발자국 (후보 280 중 큰길)
- 무엇을: 가까이 볼 때 세계 중심 → 네 수도 흙길 양옆(디딤돌 바깥)에 구불구불 눌린 바퀴 자국 두 줄(짙은 홈 + 밝은 둑, 군데군데 끊김)과 오가는 발자국 줄이 생김. 수도·광장 가까이선 사라짐.
- 어디를: 03p-cloudshade.js roadMarks(groundDetail 끝, 길 자리는 03-core colAt road 와 같은 식 · uniform uRd 4개). 높음 그래픽 땅 셰이더만, 그리기 호출·폴리곤 그대로.
- 확인: 844×390 인도 황금 들판 큰길 — 전·후 비교하면 디딤돌 옆 홈 줄이 보이나 바람 띠·풀에 묻혀 은은함(→ 후보 283), 페이지 오류 0.
### 12/22 20시 v290 — 나무가 내 캐릭터를 가리면 잎이 점점이 비침 (후보 281)
- 무엇을: 카메라와 나 사이의 나무가 캐릭터를 덮으면, 캐릭터 둘레 동그란 자리만 촘촘한 점 무늬로 구멍이 나 뒤의 내 모습이 또렷이 보임(가운데 많이·가장자리 조금, 나보다 뒤 나무는 그대로).
- 어디를: 04zzzzzy-treesee.js treeSee(나무 재질 셰이더에 화면 좌표·깊이 비교 + 4×4 점 무늬 discard, 매 장 uniform 하나) · 03c-models.js treeSwayMat(높음)·treeSeeMat(보통/절약). 반투명·새 그리기 호출 없음, 그림자 그대로.
- 확인: 844×390 아스가르드 눈밭 — 전(나무가 머리·몸 덮음)·후(점 무늬 사이로 캐릭터 보임), 높음·낮음 그래픽 둘 다, 페이지·셰이더 오류 0.
### 12/22 11시 v289 — 「쏙! 걸렸다」 때 찌 물결이 두 배 빨리·더 크게 세 겹 (후보 264)
- 무엇을: 물고기가 무는 동안 찌 둘레 물결 고리가 두 배 빠르게 연달아 퍼지고, 더 굵고 멀리(셋째 바깥 고리까지) 번지며, 고리가 새로 날 때마다 작은 물방울이 톡 튐.
- 어디를: 04zzzzzi-fishbob.js(물결 판 5→8m로 넓혀 큰 고리가 안 잘리게, 보이는 크기는 그대로 · 셰이더 고리 하나 더 · 입질 때 rp 빨리). 그리기 호출 그대로, 낚시 규칙·시간 그대로.
- 확인: 844×390 에덴 성전 분수 낚시 입질 — 전(얇은 고리 하나)·후(굵은 고리 세 겹) 비교, 페이지 오류 0.
### 12/22 11시 v288 — 둥근 덤불에 잎 덩어리 무늬·햇볕·밑 그늘 (후보 277)
- 무엇을: 민무늬 민트색 공이던 올림푸스 풀숲 덤불을 — 잎 덩어리마다 밝고 어두운 얼룩, 위쪽은 햇볕 연두, 아래·땅 닿는 쪽은 짙은 그늘, 덤불마다 조금 다른 초록으로. 같은 재질의 월계관도 잎 결.
- 어디를: 03cd-bushtone.js(M.laurel 재질 셰이더에 세포 무늬 한 겹 · 그리기 호출·폴리곤 그대로).
- 확인: 844×390 올림푸스 올리브 언덕 덤불 옆 — 전(민무늬 공)·후(잎 뭉치) 비교, 페이지 오류 0.
### 12/22 2시 v287 — 괴물이 쓰러져 「쿵」 할 때 땅 조각이 톡톡 튐 (후보 262)
- 무엇을: 쓰러져 땅에 닿는 순간 먼지 고리와 함께 흙덩이·돌멩이(눈밭은 짙은 흙·돌, 사막은 모래 덩이)가 사방으로 튀어 한 번 통 튀고 작아지며 사라짐. 보스는 더 많이.
- 어디를: 03i-hitfeel.js PEBBLE(InstancedMesh 하나 = 그리기 1번, 최대 28개 돌려씀, 안 쓸 땐 숨김) · thud 에서 부름. 절약 모드는 6개, 보통 10개.
- 확인: 844×390 아스가르드 눈밭(처음 회색은 바닥 돌 장식과 섞여 안 보여 짙은 흙색으로 바꿈)·인도 모래 — 쓰러진 트롤 옆 조각 보임, 페이지 오류 0.
### 12/22 2시 v286 — 항아리·통에 나뭇결·쇠테·엮은 짚·검은 띠 무늬 (후보 275)
- 무엇을: 민무늬 덩어리이던 들판 항아리를 — 통은 판자 나뭇결·옹이·쇠테와 징, 바구니는 엮은 짚 결, 놋쇠 단지는 새긴 줄·마름모·점 무늬, 그림 항아리는 검은 띠·물결·잎·삼각 무늬로.
- 어디를: 04zzu-jars.js jarTex(종류마다 그림 한 장, 처음 한 번만 그림 · 새 그리기·폴리곤 없음) → jarMats 의 map. 깨기·보상·자리 그대로.
- 확인: 844×390 아스가르드 눈밭 — 네 종류 나란히 세워 무늬 또렷, 그리기 39번, 페이지 오류 0.
### 12/21 20시 v285 — 전쟁 중 보스 체력판이 작전판 아래로 쏙, 얇은 한 줄로 (후보 279)
- 무엇을: 전쟁 때 보스 체력판이 전쟁 막대·작전판·지휘 버튼 뒤에 겹쳐 비치던 것을, 작전판 바로 아래로 비키고 초상 작게·단계 점·레벨 글씨를 숨긴 얇은 판으로.
- 어디를: 04bb-tactics.js tTick(0.25초마다 전쟁 막대·작전판 아래 끝을 CSS 변수 --warB·--wtacB 로, 값이 바뀔 때만), 01-head.html #bossbar 전쟁 중 규칙. 전쟁 규칙·보스 능력 그대로.
- 확인: 844×390 공성전 참전 + 지역 보스 옆 — 막대·작전판·버튼과 하나도 안 겹침(전: 보스판이 막대 뒤에 비침). 세로 화면 숫자로도 안 겹침. 페이지 오류 0.
### 12/21 20시 v284 — 점령 성공 순간 제단에서 세계 색 빛기둥 + 룬 충격파 (후보 276)
- 무엇을: 땅 주인이 바뀌는 순간(내 점령·친구·상대 모두) 제단 보석이 톡 커지며 새 주인 세계 색 빛기둥이 하늘로 솟고, 룬 문자 고리가 땅 위로 바깥으로 퍼져 나감(2.6초).
- 어디를: 새 파일 04zzzzzx-altarburst.js(paintTerritory 감싸 주인 바뀜만 감지, 빛기둥 원통 1 + 룬 판 1, 모양 한 번만 만듦, 한 번에 최대 2개·140m 안만). 처음엔 기둥 가운데가 하얘서 눈밭에 묻힘 → 진한 세계 색 + 가는 흰 심.
- 확인: 844×390 아스가르드 눈밭 비프로스트 — 전/후 비교, 빛기둥·룬 고리 또렷. 페이지 오류 0.
### 12/21 12시 v283 — 토벌 성공 배너가 오른쪽 위 버튼을 덮지 않게 가운데 칸에 쏙 (후보 278)
- 무엇을: 가로 화면에서 「토벌 성공!」 금빛 판이 확대·축소·집 버튼과 미궁 버튼까지 덮던 것을, 왼쪽 내 정보판과 오른쪽 버튼 사이 칸에 맞게 줄이고 판 양 끝은 부드럽게 흐려지게.
- 어디를: 01-head.html #vict 가로 화면(높이 520 아래) 미디어 쿼리만 — 글자 크기·여백·위치·양끝 흐림(mask). 세로 화면·보상·규칙 그대로.
- 확인: 844×390 아스가르드 — 버튼 하나도 안 가림, 페이지 오류 0.
### 12/21 12시 v282 — 레벨업·승급 때 몸을 감아 솟는 금빛 나선 띠 (후보 263)
- 무엇을: 레벨업 순간 발밑에서 금빛 띠 두 줄이 몸을 휘감으며 머리 위로 솟아오르고, 띠 가운데는 밝은 금빛·반짝이 점. 승급 때는 세계 색으로 더 크게.
- 어디를: 03d-celebrate.js fxHelix(셰이더 원기둥 1 · 그리기 1, 모양 한 번만 만들어 다시 씀). 더하기 빛은 눈밭에서 묻혀서 보통 섞기 + 테두리 진한 금색으로.
- 확인: 844×390 아스가르드 눈밭 낮 — 빛기둥 안에서도 나선 띠 또렷. 페이지 오류 0.
### 12/21 03시 v281 — 안내 알림판 새 디자인 + 겹치던 큰 글씨를 하나씩 차례로 (후보 273·274)
- 무엇을: 가운데를 덮던 안내 글씨가 화면 위 막대 바로 아래 금테 작은 판(그림 메달+제목+설명)으로. 안내·전투 배너·레벨 축하·지역 이름·토벌 배너가 한꺼번에 겹치지 않고 차례로 나옴. 방금 누른 버튼의 대답·한 줄 알림은 안 기다림. 「찾았다!」 같은 상황 버튼도 조금 작게·아래로.
- 어디를: 새 파일 06n-sayq.js SAYQ(toast·lvBanner 감싸기, 막대 아래 자리 --sayY), 03-core.js toast, 01-head.html #toast, 04ba-warfx.js 전투 배너, 06f-victory.js. 새 안내가 줄 설 자리는 5개, 12초 지난 안내는 버림. 글 내용·규칙 그대로.
- 확인: 844×390 첫 접속 안내 8개·전쟁 개시·보스 토벌·지역 배너·세로 화면. 페이지 오류 0. (테스트 때 주의: window.stat 같은 이름은 게임 함수라 덮어쓰면 체력이 NaN 됨)
### 12/21 02시 v280 — 가까운 땅에 풀포기·눈결·모래 물결·자갈이 보임 (후보 271)
- 무엇을: 흐릿한 한 가지 색이던 땅이 풀밭은 짙고 옅은 풀 얼룩·풀포기·작은 꽃, 눈밭은 바람에 깎인 눈결·푸른 패임, 모래밭은 굽이치는 모래 물결·그림자 진 자갈로. 종류는 땅 색으로 저절로 골라 길·들판 경계도 자연스러움.
- 어디를: 03p-cloudshade.js groundDetail(땅 셰이더 안, 그래픽 「높음」만) — 그리기 호출·폴리곤 그대로, 멀어서 작게 보이는 땅은 계산을 건너뜀(깜박임 방지). 첫 시도는 무늬가 너무 잘아 안 보여 크기 3배로.
- 확인: 844×390 네 세계 들판 낮 + 에덴·인도 어두울 때, 켜기/끄기 비교. 페이지·셰이더 오류 0.
### 12/18 20시 v279 — 점령 제단이 세계마다 다른 돌 신전 + 빛나는 룬 고리로 (후보 268)
- 무엇을: 민무늬 회색 원통이던 제단이 짜 맞춘 돌계단·금테 기둥·하늘 뚫린 돌고리·둥실 도는 보석으로. 에덴 크림 대리석·아스가르드 눈 쌓인 화강암·인도 붉은 사암·올림푸스 흰 대리석·중심 흑요석. 바닥 새하얀 띠는 룬 문자 고리가 되고, 점령하는 동안 내 세계 색으로 빙 둘러 차오름. 보석·고리 색 = 땅 주인 세계 색.
- 어디를: 새 파일 04zzzzzw-altar.js — 돌 7개를 한 덩어리로 합쳐 제단마다 그리기 10 → 4, 무늬는 셰이더. 점령 규칙(8걸음·12초)·보상 그대로. 겸사겸사 v278 에서 초록빛 돌던 나무 위 눈을 다시 하얗게.
- 확인: 844×390 다섯 종류 제단 낮·밤, 점령 60% 고리, 낮은 그래픽·절약 끔. 그리기 171~267번. 페이지·셰이더 오류 0.
### 12/18 20시 v278 — 한낮에 허옇게 날아가던 얼굴·옷·건물·광장이 또렷한 제 색으로 + 나무마다 다른 초록 (후보 269·270·272)
- 무엇을: 낮에 백지장 같던 살결이 혈색 도는 얼굴로, 머리카락·갑옷·건물·하얀 광장 돌이 빛에 안 날아가고 무늬까지 보임. 청록 한 가지이던 나무는 연두·숲 초록·짙은 초록으로 그루마다 다르고 밑은 그늘, 꼭대기는 햇볕. 에덴 하얀 빛줄기는 은은하게.
- 어디를: 새 파일 03bz-vivid.js(원본 재질에 한 번 붙이고 복사해도 따라감 — 어두운 살결은 안 건드림), 03c-models.js treeTone, 03p-cloudshade.js 광장, 03e-atmo.js 빛줄기, 04zu-rim.js 낮 가장자리 빛. 낮에만, 그리기 호출·폴리곤 그대로.
- 확인: 844×390 네 세계 들판·숲·수도·얼굴 가까이 전/후 비교, 낮·밤. 첫 시도에 어두운 살결이 빨개져 밝은 색만 손보게 고침. 페이지·셰이더 오류 0.
### 12/18 11시 v277 — 전투 개시 순간 깃발에서 진영 색 빛기둥·땅 파동·빛 분수 (후보 266)
- 무엇을: 뿔나팔과 함께 깃발 5곳에서 진영 색 빛기둥이 하늘로 확 솟고, 땅에 진영 색 파동 고리가 넓게 퍼지며, 빛 알갱이가 분수처럼 솟구쳤다 흩어짐 — 어느 진영이 어디서 싸우는지 한눈에.
- 어디를: 04ba-warfx.js burst — 빛기둥+파동 한 덩어리(그리기 +1, 1.9초 동안만) + 기존 알갱이 점 묶음 다시 씀. 움직임은 셰이더. 전쟁 규칙·점수 그대로, PointLight 없음.
- 확인: 844×390 생명의 들판 낮(파랑)·요툰하임 눈밭 밤(금빛), 참전/구경 둘 다 전투 시작 때 저절로 터졌다 꺼짐. 페이지·셰이더 오류 0.
### 12/18 11시 v276 — 한낮에 바래던 땅·풀을 진한 제 색으로 + 땅 위를 지나가는 바람결 (후보 267·259)
- 무엇을: 허연 연두·허연 모래로 떠 보이던 들판이 에덴 초록·인도 황금 흙·올림푸스 풀빛·아스가르드 푸른 그늘 눈밭으로 또렷해지고, 햇볕 든 곳·그늘진 곳 얼룩이 생김. 들판 가운데 칼로 자른 듯한 동그라미 테두리는 자연스럽게 번지게. 바람 물결 띠가 맨땅에도 세계 색 바람결로 지나감.
- 어디를: 03p-cloudshade.js richGround·windBand(땅 셰이더), 03b-visual.js richMat(풀·꽃·돌무더기), 03-core.js patchAlphaTex. 낮에만 진해지고 밤 색은 그대로. 그리기 호출·폴리곤 그대로. 원인: 색 값이 감마 변환 없이 쓰여 낮 햇빛에 날아갔음.
- 확인: 844×390 네 세계 들판 전/후 비교·수도 광장(돌 그림은 빼도록 고침)·밤·노을·절약 끔·낮은 그래픽. 페이지·셰이더 오류 0.
### 12/18 02시 v275 — 전쟁 깃발 웅덩이에서 진영 색 빛 알갱이가 둥실 떠오름 (후보 261)
- 무엇을: 전쟁 중 깃발 아래 빛 웅덩이 가장자리에서 진영 색 빛 구슬(가운데 하얀 심·짙은 테두리·은은한 빛무리)이 하나씩 천천히 솟아올라 살랑살랑 흔들리며 5~6m 위에서 사라짐 — 진지가 살아 숨 쉬는 느낌, 멀리서도 진영 색이 보임.
- 어디를: 04ba-warfx.js — 깃발 5개 × 26알 점 묶음 1개(그리기 +1, 전쟁 근처일 때만), 오르내림·흔들림은 정점 셰이더(CPU 0). 절약 모드는 절반만. 전쟁 규칙·점수 그대로.
- 확인: 844×390 에덴 성전(아스가르드 공격, 파란 구슬)·발할라 궁 밤(금빛 구슬) — 같은 페이지에서 켬/끔 비교, 두 웅덩이 둘레 구슬 또렷. 처음 크기는 너무 작아 키움. 페이지 오류 0.
### 12/18 02시 v274 — 인도 황금 풀엔 금빛 물결 · 올림푸스 풀엔 은빛 물결 (후보 260)
- 무엇을: 에덴에만 있던 바람 물결 띠가 인도(황금 풀·덤불)와 올림푸스(풀·덤불)에도 지나감 — 인도는 띠 안의 풀이 진한 호박 금빛으로 물들며 눕고, 올림푸스는 은빛·하늘빛으로 반짝이며 눕는다. 세계마다 들판 색이 다른 바람.
- 어디를: 03b-visual.js — sway(material,gust) 의 gust 를 1(에덴)·2(인도)·3(올림푸스)로 나눠 조각 셰이더 색만 다르게(customProgramCacheKey sway2g1/2/3). 「그래픽: 높음」일 때만, 그리기 호출·폴리곤 그대로, CPU 0.
- 확인: 844×390 인도 연꽃 호수·올림푸스 올리브 언덕 — 같은 페이지에서 띠 켬/끔 비교, 인도 덤불이 띠 자리에서 금빛으로 짙어짐 또렷(올림푸스는 흐린 날이라 은은). 셰이더·페이지 오류 0.
### 12/17 20시 v273 — 에덴 풀밭 위로 바람 물결 띠가 쓸고 지나감 (후보 258)
- 무엇을: 에덴 들판의 풀·풀 덤불 위로 넓은 바람 띠가 비스듬히 천천히 지나가며, 띠 안의 풀이 바람 쪽으로 더 눕고 끝이 햇빛 받은 듯 연둣빛으로 환해짐 — 들판 전체가 물결치듯 살아 움직임.
- 어디를: 03b-visual.js — sway(material,gust) 에 정점 셰이더 눕힘 + 조각 셰이더 밝히기(customProgramCacheKey "sway2g"로 다른 풀과 따로), 세기 GRASSP.g 는 「그래픽: 높음」일 때만 1(낮음이면 서서히 0). 그리기 호출·폴리곤 그대로, CPU 0.
- 확인: 844×390 에덴 생명의 들판 — 켠 것·끈 것 같은 장면 비교, 오른쪽 풀 덤불이 띠 자리에서 밝고 기울어짐. 셰이더·페이지 오류 0. 풀 없는 맨땅엔 안 보여 259(땅에도 띠)로 이어 감.
### 12/17 20시 v272 — 전쟁 깃발 아래 땅에 진영 색 빛 웅덩이 (후보 257)
- 무엇을: 전쟁 중 수비대 깃발 2개·공격대 깃발 3개 아래 땅에 반지름 5~6m 진영 색 빛 웅덩이가 깔림 — 진한 진영 색 바탕 + 밝은 테두리·짙은 바깥 줄 + 천천히 도는 룬 고리 + 바퀴살 빛, 숨 쉬듯 밝아졌다 어두워짐. 멀리서도 어느 쪽 진지인지 한눈에.
- 어디를: 04ba-warfx.js — 웅덩이 5개를 한 덩어리 그물로(그리기 호출 +1), 땅 높낮이(hAt)를 따라 꼭짓점을 붙여 비탈에서도 안 묻힘. 움직임은 셰이더(CPU 0). 전쟁 규칙·점수 그대로.
- 확인: 844×390 에덴 성전 전쟁(아스가르드 공격, 파란 웅덩이 또렷)·아스가르드 발할라 궁(눈밭, 연한 하늘색) 찍어 봄. 처음 판 1장 방식은 비탈에 반쯤 묻혀 땅 따라 붙는 방식으로 바꿈. 페이지 오류 0.
### 12/17 11시 v271 — 신수가 공격할 때 머리 위에 속성 아이콘 배지 톡 (후보 256)
- 무엇을: 내 신수가 괴물을 칠 때마다 머리 위에 둥근 속성 배지가 톡 튀어 올라 살짝 흔들리다 떠오르며 사라짐 — 그리핀 금빛 해·슬레이프니르 하늘색 눈송이·가루다 주황 불꽃·페가수스 하늘 바람. 네 번째 일격 땐 더 크게.
- 어디를: 04zzzb-petfx.js — icoTex(캔버스 그림 4종, 처음 한 번) · 스프라이트 1개 다시 씀 · tickPets 감싼 곳에서 움직임. 피해·공격 간격 그대로(모습만).
- 확인: 844×390 아스가르드(가루다)·에덴(슬레이프니르)·올림푸스(그리핀) 신수 머리 위 배지 또렷(밝은 눈밭에서도 짙은 테두리). 페이지 오류 0.
### 12/17 11시 v270 — 보물 상자 열리기 전 뚜껑 틈으로 등급 색 빛이 새어 나옴 (후보 255)
- 무엇을: 장비 상자가 떨어져 착지한 뒤 0.4초 동안 뚜껑이 점점 빠르게 덜컹거리고, 틈이 벌어질 때마다 뚜껑과 몸 사이로 등급 색 빛 띠가 번쩍 + 앞·옆으로 납작한 빛줄기 7가닥이 새어 나옴 → 뚜껑이 확 열리며 기존 빛기둥으로 이어짐.
- 어디를: 03h-loot.js — chest(틈 빛 띠 Mesh 1 + 빛줄기 7, 재질 2개 공유) · drop 덜컹 구간(.8→1.2초, 열림 1.2초로). 보상·드롭 규칙 그대로, PointLight 없음, 상자 있을 때만.
- 확인: 844×390 에덴 광장(영웅 보라)·아스가르드(신화 금빛) 덜컹 순간 찍어 틈 빛·빛줄기 보임. 페이지 오류 0.
### 12/17 02시 v269 — 인도 연못에도 분홍 연꽃 · 꽃잎 끝 분홍 빛 · 바람에 갸웃갸웃 (후보 252)
- 무엇을: 연잎만 떠 있던 인도 호수·연못 위에 분홍 연꽃이 핌. 모든 연꽃(에덴 흰빛·올림푸스 연보라·인도 분홍)의 꽃잎 끝이 위로 갈수록 분홍 빛으로 물들고, 꽃이 줄기째 바람에 살짝 갸웃갸웃 흔들림(잎은 그대로 떠다님).
- 어디를: 04zzzzl-lily.js — FCOL 인도 색 · flowerGeo 꽃잎 끝 정점 색 · 꽃 재질만 정점 셰이더 흔들림(SWAY, customProgramCacheKey 로 잎과 따로). 묶음 그대로(그리기 호출 그대로), 움직임은 셰이더(CPU 0).
- 확인: 844×390 인도 황금 사원 근처 연못 — 분홍 연꽃 2송이 연잎 위에 또렷, 꽃잎 끝 진분홍. 셰이더·페이지 오류 0.
### 12/17 02시 v268 — 거대 보스 마지막 폭발 때 화면 가장자리 금빛 번쩍 + 0.4초 느린 화면 (후보 251)
- 무엇을: 거대 보스가 쓰러지며 큰 금빛 폭발이 터지는 순간, 화면 네 가장자리가 금빛으로 확 번쩍이고 빛살(햇살 줄무늬)이 안쪽으로 쏟아지며 살짝 돌다 1.5초에 사라짐 + 그 순간 세상이 0.4초 한 번 더 느려지며 카메라가 살짝 다가감.
- 어디를: 04zzzp-titanfall.js — tfEdgeFlash(div 하나 처음 한 번 만들고 다시 씀, 한 번만 도는 CSS 원뿔 빛살 + 가장자리 빛) · 폭발 때 KILLCAM 다시 켜기. 3D 그리기 그대로, 보상·저장 그대로.
- 확인: 844×390 아스가르드 — 거대 보스 쓰러뜨리기 끝까지 돌림(오류 0, 느린 화면 .25·.4초 켜짐), 금빛 가장자리·빛살 장면 멈춰 찍어 가운데는 맑고 테두리만 금빛 확인. 페이지 오류 0.
### 12/16 20시 v267 — 창 열 때 테두리를 따라 금빛 빛줄기가 한 바퀴 (후보 254)
- 무엇을: 가방·상점·지도 등 모든 창이 열릴 때 금빛~하얀 빛줄기가 창 테두리를 따라 1초 동안 한 바퀴 돌고 사라짐 + 그 사이 테두리·안쪽 금줄이 한 번 환해짐(상업 게임 창 열기 손맛). 창 바꿈(swap)·닫힘·쓰러짐 창엔 없음.
- 어디를: 01-head.html 끝쪽 v93 창 애니메이션 아래 CSS만(.card::before 원뿔 그라데이션 고리 + @property 각도 한 번 돌리기, cardRim). 3D 그리기 그대로, 무한 애니메이션 아님(배터리 그대로).
- 확인: 844×390 아스가르드 발할라 궁에서 가방 열기 — 위 테두리를 달리는 금빛 줄기 보임, 닫으면 창 남지 않음. 페이지 오류 0.
### 12/16 20시 v266 — 기술 맞은 괴물 몸에 속성 색 잔불 (후보 253)
- 무엇을: 기술로 맞힌 괴물 몸 둘레에 약 1초 동안 기술 색 조각이 남음 — 불 기술(주황·빨강)은 불씨가 깜박이며 위로 날아오르고, 얼음 기술(하늘·파랑)은 서리 마름모 조각이 반짝이며 흩어져 떨어지고, 빛·번개(하양·연노랑)는 금빛 별 불꽃이 지직지직. 짙은 테두리라 눈밭에서도 보임.
- 어디를: 새 파일 04zzzzzv-skember.js SKEMB(점 묶음 1개 — 잔불 있을 때만 그림, 최대 6마리). useSkill·damageMob 은 감싸서 "기술에 맞았나"만 기록(돌진은 0.65초·회전 원반은 도는 동안) — 피해·규칙 그대로.
- 확인: 844×390 아스가르드 요툰하임 길목(라그나로크=불씨·천둥의 망치=서리 조각)·에덴(심판의 빛=금빛 별) — 세 가지 다 보임. 페이지 오류 0.
### 12/16 12시 v265 — 화난 보스·정예: 머리에서 김 뿜뿜 + 빨간 💢 (후보 250)
- 무엇을: 보스·정예·거대 보스 체력이 30% 아래면 머리 옆에 빨간 💢 화남 표시가 두근두근 커졌다 작아지고, 머리 양옆에서 하얀 김이 뭉게뭉게 솟음(15% 아래면 더 자주). 눈밭에서도 보이게 김 가장자리는 짙은 회청색.
- 어디를: 새 파일 04zzzzzu-angry.js ANGRY(점 묶음 1개 — 화난 괴물 있을 때만 그림, 최대 4마리). 체력·공격·규칙 그대로.
- 확인: 844×390 요툰하임 길목(밝은 눈밭) 정예 서리 거인·드라우그 20% — 💢 또렷(정예 끄면 사라짐 비교), 김은 흰 땅이라 은은. 페이지 오류 0.
### 12/16 12시 v264 — 인도 모래밭 금빛 반짝 · 올림푸스 대리석 길 은빛 반짝 (후보 249)
- 무엇을: 아스가르드 눈밭 반짝이를 다른 세계에도 — 인도 사막 모래밭엔 금빛·주황·하양 별 반짝, 올림푸스는 수도로 가는 대리석 길 위에만 은빛·하늘빛 반짝. 걸으면 반짝이는 자리가 바뀜. 모래바람·눈보라·미궁·집 안·에덴 풀밭엔 없음, 세계를 건너면 다 사라진 뒤 색이 바뀜.
- 어디를: 04zzzzzs-snowglint.js(세계별 색 uK0~3·자리 조건 okSpot, 올림푸스는 길 따라 뿌리기) — 점 묶음 1개 그대로, 그리기 호출 그대로.
- 확인: 844×390 인도 아수라 황야 쪽(밤)·올림푸스 길 — 인도 금빛 십자 반짝 보임, 올림푸스 하늘빛 반짝(밤이라 은은). 페이지 오류 0.
### 12/16 3시 v263 — 지친 괴물이 헐떡이며 땀방울
- 무엇을: 체력이 30% 아래로 떨어진 괴물은 빠르게 숨을 헐떡이며(몸 들썩) 좌우로 비틀비틀하고, 머리 위 양옆으로 파란 물방울 땀이 톡톡 튀어 포물선으로 떨어짐 — 15% 아래면 더 자주·더 크게 비틀. "조금만 더!" 가 눈에 보이는 손맛.
- 어디를: 새 파일 04zzzzzt-tired.js TIRED(땀방울 점 묶음 1개 — 지친 괴물 있을 때만 그림, 물방울 모양·짙은 테두리 셰이더). 괴물 몸짓은 크기·기울기만 살짝 더함 — 체력·공격·규칙 그대로.
- 확인: 844×390 아스가르드 요툰하임 길목(밝은 눈밭)·에덴 생명의 들판 — 25%·10% 괴물 머리에서 파란 땀방울 또렷. 페이지 오류 0.
### 12/16 3시 v262 — 아스가르드 눈밭이 반짝반짝 (후보 102 다시)
- 무엇을: 아스가르드 눈 덮인 들판·길에 작은 눈 결정이 햇빛에 반짝 — 걸으면 보는 각도가 바뀌어 반짝이는 자리가 바뀜. 흰 땅에 안 묻히게 하늘빛·분홍·금빛·청록 십자 별 + 하얀 심. 밤엔 은은하게, 눈보라·미궁·집 안·다른 세계·수도 돌바닥엔 없음.
- 어디를: 새 파일 04zzzzzs-snowglint.js SNOWGLINT(점 묶음 1개 — 그리기 호출 +1, 내 둘레 3~24m 땅 높이 hAt 에 뿌리고 멀어지면 가는 쪽 앞에 다시 · 한 장에 24개만 검사). 11/17 ❌ 배운 것 반영(셰이더 대신 점, toneMapped·fog 끔, 진한 색).
- 확인: 844×390 요툰하임 길목(맑음) — 바꾸기 전엔 밋밋한 흰 땅, 후엔 여러 색 별 반짝이 또렷. 에덴 들판에선 꺼짐(0). 페이지 오류 0.
### 12/15 20시 v261 — 하늘 탑 발밑 구름바다가 천천히 흐름
- 무엇을: 하늘 탑 아래 깔린 밋밋한 회색 판 구름바다를 뭉게구름 무늬가 천천히 흘러가는 하늘빛 구름바다로 — 골짜기는 그 세계 하늘색 그늘, 봉우리는 햇빛 받은 하양. 높음이면 두 겹이 서로 다른 빠르기로 흐르고 입체 그늘, 아니면 한 겹(가벼움). 가장자리는 흐리게 녹음.
- 어디를: 04za-tower.js twSeaMat(구름바다 판 재질만 셰이더로, 판 하나 그대로 — 그리기 호출·폴리곤 그대로). 탑 규칙 그대로. 창문 불빛 위 내 그림자(238)는 밤 영웅 빛에 덮여 안 보여 되돌리고 「⏳ 다시」.
- 확인: 844×390 하늘 탑 5층 에덴·아스가르드 — 예전 회색 판 대신 푸른 구름 무늬 보임(같은 페이지에서 옛 재질로 바꿔 비교). 페이지 오류 0.
### 12/15 11시 v260 — 물약 버튼 병 속 물약 높이가 남은 개수만큼
- 무엇을: 물약 버튼 그림 병의 초록 물약 높이가 남은 개수를 따라감 — 0개 텅 빈 병+「없음」 글씨 · 1개 바닥에 조금 · 2개 조금 더 · 3~9개 보통 · 10개 이상 가득. 개수가 바뀌면 물약이 출렁하며 차오르거나 줄어듦. 1~2개 남으면 개수 배지가 주황으로 바뀌고 2.4초마다 한 번 톡 깜빡(빛 고리).
- 어디를: 04zzb-potbtn.js(병 속 물약을 한 묶음 g.pblv 로 감싸 높이만 옮김) · 01-head.html CSS(pl0~pl3·pfew·pblink, 한 번만 도는 애니메이션 — 절약 모드 OK). 물약 규칙 그대로, 그리기 호출 0.
- 확인: 844×390 아스가르드 — 0·1·2·5·12개 버튼을 나란히 찍어 높이 차이 또렷, 1~2개 주황 배지·깜빡 고리 보임. 페이지 오류 0.
### 12/15 11시 v259 — 미궁 층 바꿀 때 포털 소용돌이·흰 번쩍
- 무엇을: 미궁에 들어가거나 포털을 밟아 다음 층으로 갈 때 화면 가장자리에서 보라+그 층 세계 색(불기둥 방 주황 등) 소용돌이가 빙글 돌며 가운데로 조여들고, 가장자리가 어두워진 뒤 짧은 흰 번쩍 → 새 층. 0.9초, '휘익~팅' 소리.
- 어디를: 새 파일 04zzzzzr-dgwarp.js(dgFloor 감싸기, 층 이동·규칙 그대로). DOM 한 겹은 0.9초만 보이고 숨김, 한 번만 도는 CSS 애니메이션, 그리기 호출 0, 절약 모드는 소용돌이 한 겹 덜 그림. 처음엔 소용돌이 판이 너무 커서(220vmax) 고해상도에서 아예 안 그려짐 → 130vmax + 가장자리 흐리게로 고침.
- 확인: 844×390 미궁 1→2층 — 0.25·0.52·0.68초 모두 소용돌이·번쩍 또렷, 원 테두리 안 보임. 페이지 오류 0.
### 12/15 02시 v258 — 괴물 연속 처치 「3연속!」 금빛 글씨
- 무엇을: 괴물을 4초 안에 잇달아 쓰러뜨리면 3마리부터 오른쪽 위(미궁 버튼 아래)에 「3연속!」 큰 글씨가 톡 튀어나옴 — 3~4 금빛 · 5~9 주황 불꽃 「불타는 연속!」 · 10 이상 무지개 「전설의 사냥꾼!」. 단계 오를 때 '딩' 소리, 1.8초 뒤 사라짐.
- 어디를: 새 파일 04zzzzzq-killstreak.js(killMob 감싸 세기만, CSS 는 파일 안 style, 한 번만 도는 애니메이션). 경험치·금화·규칙 그대로, 그리기 호출 0. 처음엔 작은 글씨가 아래 줄이라 기술 버튼을 가려서 한 줄로 바꿈.
- 확인: 844×390 아스가르드 들판 — 3·7·12 연속 각각 금빛·주황·무지개 글씨 또렷, 기술 버튼 안 가림, 3초 뒤 사라짐. 페이지 오류 0.
### 12/15 02시 v257 — 수도 입구 깃발에 세계 문장
- 무엇을: 수도로 들어가는 길 양옆 긴 깃발 가운데 마름모 무늬가 세계 문장 원판으로 바뀜 — 에덴 십자 · 아스가르드 룬 ᛟ · 인도 옴 · 올림푸스 번개(금빛 테·금 점 8개·위아래 금 장식 줄). 깃발 물결과 함께 펄럭임.
- 어디를: 04zzzzp-banner.js(캔버스 512×410 한 장을 한 번만 그림, 깃발 셰이더에서 문장 색을 섞음 — 그리기 호출·폴리곤 그대로). 깃발 제비꼬리 때문에 원이 하트처럼 찌그러져서 세로 좌표를 실제 길이 기준으로 고침.
- 확인: 844×390 네 세계 수도 입구 — 문장 4종 또렷, 눈밭(아스가르드)에서도 잘 보임. 페이지 오류 0.
### 12/14 20시 v256 — 친구 이름표 레벨 배지 옆에 무기 등급 보석
- 무엇을: 함께하는 친구 머리 위 이름표의 레벨 배지 바로 옆에 작은 마름모 보석이 붙음 — 친구가 낀 무기 등급 색(일반 회색·희귀 파랑·영웅 보라·신화 금빛, 영웅·신화는 빛 번짐). 무기 없으면 안 붙음. 누가 좋은 무기를 꼈는지 한눈에.
- 어디를: 새 파일 04zzzzzp-peergem.js(placeLabel 감싸 글자만, 친구가 원래 보내는 st 메시지 w 값만 읽음) · 01-head.html .lbl .pwg CSS. 메시지 형식·규칙 그대로, 그리기 호출 0, 애니메이션 없음.
- 확인: 844×390 아스가르드 수도 — 친구 5명(무기 없음·희귀·영웅·신화·일반) 이름표에 파랑·보라·금빛 보석 또렷, 무기 없는 친구는 보석 없음. 페이지 오류 0.
### 12/14 20시 v255 — 미궁 입구 바닥에 룬 마법진이 천천히 돎
- 무엇을: 수도마다 있는 「신들의 미궁」 보라 문 앞 바닥에 둥근 마법진(바깥 룬 글자 24개 띠 + 안쪽 육각별·점)이 깔리고, 바깥과 안쪽이 서로 반대로 천천히 돌며 숨 쉬듯 밝아졌다 어두워짐. 오늘 미궁을 정복했으면 금빛으로 바뀜.
- 어디를: 새 파일 04zzzzzo-dgcircle.js DGCIRCLE(캔버스 그림 2장 한 번만, 바닥 판 2장, 문에서 70걸음 안일 때만 그림 → 그리기 +2, 미궁 안에선 숨김). 선마다 짙은 보라 그늘을 먼저 그려 흰 눈밭에서도 보이게. PointLight 없음, 규칙 그대로.
- 확인: 844×390 아스가르드 발할라 궁 눈밭 — 문 아래 보라 룬 마법진·육각별 또렷. 페이지 오류 0. (후보 240·241 은 v178·v194 에 이미 되어 있어 표만 정리)
### 12/14 11시 v254 — 친구 머리 위 이름표에도 레벨 등급 배지
- 무엇을: 함께하는 친구·쉬는 친구(💤) 이름표의 「Lv.N」 이 명부와 같은 등급 색 알약 배지로 바뀜(새싹 초록·청동·은빛·황금·보라 영웅·무지개 전설). 황금 이상은 빛 번짐. 멀리서도 누가 센지 한눈에.
- 어디를: 새 파일 04zzzzzn-lbltier.js(placeLabel 감싸 친구 이름표 글자만 바꿈) · 01-head.html .lbl .plv CSS. 메시지 형식·규칙 그대로, 그리기 호출 0, 애니메이션 없음.
- 확인: 844×390 아스가르드 — 쉬는 친구 5명(Lv.3·25·45·66·88) 이름표에 초록·은·금·보라·무지개 배지 또렷. 페이지 오류 0.
### 12/14 11시 v253 — 밤 수도 집 창문 불빛이 바닥에 네모 빛으로 비침
- 무엇을: 해가 지면 수도 둘레 집·교회 앞 두 곳과 옆 한 곳 바닥에 창문 모양 노란 네모 빛(십자 창살 그림자 4칸)이 켜짐. 집에서 멀어질수록 넓어지고 옅어지며, 촛불처럼 살짝 일렁이고 집마다 켜지는 때가 조금씩 다름.
- 어디를: 새 파일 04zzzzzm-winspill.js WINSPILL(PLACED 집·교회 자리·방향으로 바닥 판 묶음 Mesh 1개, 밤이고 수도 110m 안일 때만 → 그리기 +1). PointLight 없음, 규칙 그대로.
- 확인: 844×390 아스가르드 발할라 궁 밤 — 눈밭 위에 창살 무늬 주황 빛 네모가 또렷. 페이지 오류 0.
### 12/14 02시 v252 — 괴물이 물을 건너면 발밑 물결 고리·물보라
- 무엇을: 내 둘레 32걸음 안 괴물(최대 10마리)이 호수·연못 물을 걸으면 걸음마다 물결 고리(안쪽 짙은 물빛 골 + 바깥 하얀 물마루 — 밝은 물에서도 보이게)가 퍼지고 물방울이 튐, 가까우면 작은 「찰방」. 물속에 서 있으면 천천히 잔물결. 보스는 크게, 날아다니는 괴물은 안 생김.
- 어디를: 새 파일 04zzzzzl-mobwade.js MOBWADE(XTICK, STEP.waterAt 재사용). 내 발걸음 물결과 안 다투게 따로 묶음(고리 5·물방울 10, 절약 모드 3·5), 물결 있을 때만 그림. 괴물 움직임·규칙 그대로.
- 확인: 844×390 인도·올림푸스 들판 연못에서 괴물 3마리를 물속으로 걷게 함 → 물결 고리·물방울 생김(해 질 녘 물 위에서 또렷, 한낮 밝은 물에선 은은). 페이지 오류 0. 다음엔 고리를 조금 더 진하게 해도 좋음.
### 12/14 02시 v251 — 「쏙! 걸렸다!」 때 낚시 창이 덜컹·당기기 버튼이 두근두근
- 무엇을: 물고기가 무는 순간 낚시 창이 좌우로 짧게 덜컹 + 창 테두리 초록 번쩍 + 카메라 살짝 흔들림. 기다리는 동안 「당기기!」 버튼이 심장처럼 쿵-쿵 두근대며 초록 빛 고리·빛 번짐, 막대 칸 테두리도 초록으로 숨 쉼. 남은 시간 1초 아래면 더 빨리·붉게. 초록 칸에 맞추면 버튼이 톡 튀어 오름.
- 어디를: 새 파일 04zzzzzk-fishbite.js(fishLoop·fishPull 감싸 기존 rAF 에서 값만 바꿈) · 01-head.html .card.fsjolt(한 번만 도는 애니메이션). 낚시 규칙·시간·판정 그대로, 3D 그리기 없음.
- 확인: 844×390 인도 호숫가에서 낚시 → 걸림: 버튼 초록 고리·막대 테두리 빛, 1초 아래 붉게, 놓치면 「다시 던지기」 버튼 모습 원래대로. 페이지 오류 0.
### 12/11 20시 v250 — 모험가 명부 줄마다 레벨 등급 색 테두리·배지
- 무엇을: 명부의 친구 줄마다 레벨 등급 색(새싹 초록·청동·은빛·황금·보라 영웅·무지개 전설)으로 왼쪽 띠·테두리·아이콘 칸이 물들고 오른쪽에 「Lv.85 전설」 같은 반짝 배지. 황금 이상은 빛 번짐, 영웅·전설은 반짝 띠가 쓱 지나감. 내 줄은 금테.
- 어디를: 새 파일 04zzzzzj-rostertier.js(showRoster 감싸 줄의 Lv 숫자를 읽어 꾸밈) · 01-head.html .lvt·.row.lvr CSS. 명부 내용·순서 그대로, 3D 그리기 그대로.
- 확인: 844×390 — 친구 6명(Lv.3~85)으로 명부 열어 등급별 색·배지 또렷, 페이지 오류 0.
### 12/11 20시 v249 — 밤 낚시 찌가 야광으로 빛남
- 무엇을: 밤이 되면 낚시 찌 꼭대기가 연두빛 야광으로 숨 쉬듯 은은히 빛나고, 찌 둘레 물에 둥근 빛이 번지며 빛 고리가 일렁이고, 톡·쏙 물결도 연두 야광 빛으로 퍼짐(찌 몸은 살짝 어둡게). 해 질 녘부터 서서히 켜짐.
- 어디를: 04zzzzzi-fishbob.js — 찌·물결 셰이더에 밤 정도(nt, DAY.d 로 계산) 하나 더함. 그리기 그대로(낚시하는 동안 +4).
- 확인: 844×390 아스가르드 수도 분수 — 낮(빨강·노랑 찌)·밤(연두 야광 찌+빛 번짐·고리) 비교로 또렷, 페이지 오류 0. 처음엔 빛 번짐이 찌만큼 작아 2배로 넓힘.
### 12/11 11시 v248 — 미궁 물줄기 바닥에 하얀 물안개가 낮게 피어오름
- 무엇을: 미궁 벽 틈 물줄기가 바닥에 떨어지는 자리에서 하얀 물안개가 뭉게뭉게 부풀며 방 안쪽으로 낮게 퍼지다 사라짐(가장자리가 구름처럼 일렁, 세계 빛 색이 살짝 섞임). 얼음 방은 물줄기가 없어 안개도 없음.
- 어디를: 04zzzzze-dgdrip.js build — 물줄기마다 안개 점 7(절약)·10·14(높음)개, Points 1개(미궁 안에서만 그리기 +1). 미궁 규칙 그대로.
- 확인: 844×390 아스가르드 미궁 1층 — 안개 켜기/끄기 비교로 물줄기 웅덩이 위 하얀 안개 보임(처음엔 너무 옅어 진하게·크게 고침), 페이지 오류 0.
### 12/11 11시 v247 — 잡은 물고기가 물 밖으로 휙 튀어 내 쪽으로 날아옴
- 무엇을: 낚시에 성공하면 찌 자리에서 물보라·큰 물결과 함께 물고기(별 등급 색 — 회색·하늘·파랑·보라·금빛, 큰 별일수록 크고 은은히 빛남)가 「퐁」 소리와 함께 포물선으로 튀어 올라 꼬리를 파닥이며 내 가슴으로 날아와 반짝 사라짐. 날아가는 길에 물방울이 흩날림. 「잡았다!」 창은 옆으로 비켜서 물고기가 보임.
- 어디를: 04zzzzzi-fishbob.js — 물고기 몸(색 칠한 공: 등 짙게·배 밝게·눈)+꼬리(납작 뿔) Group, fishCaught 감싸 leap(). 날아가는 1.2초만 그리기 +2. 낚시 규칙·보상 그대로.
- 확인: 844×390 아스가르드 수도 분수 — 찌에서 파란 물고기가 꼬리 달린 모양으로 내 쪽으로 날아오는 것 보임, 페이지 오류 0.
### 12/11 02시 v246 — 미궁 물줄기 가까이 가면 「졸졸」 물소리
- 무엇을: 미궁 벽 틈 물줄기 10m 안에 들어가면 작은 물방울 소리(음이 휙 올라가는 「뽀록」)가 불규칙하게 졸졸 나고, 가끔 작게 「쏴」 물 흐르는 소리 — 가까이 갈수록 커지고 멀어지면 사라짐. 소리 끄기(🔇)면 안 남.
- 어디를: 04zzzzze-dgdrip.js — 물줄기 바닥 위치를 falls 에 모으고 bubble(사인파 음 미끄럼)·hiss(걸러진 잡음 0.5초 한 번 만들어 재사용) 코드 합성음. 그리기 그대로.
- 확인: 아스가르드 미궁 1층 — 멀리선 소리 0, 물줄기 3m 앞 2초 동안 물방울 13번·쏴 4번, 오디오 running, 페이지 오류 0.
### 12/11 02시 v245 — 낚시할 때 물 위 찌·낚싯대 + 물고기가 찌 둘레로 모여듦
- 무엇을: 「🎣 낚시」를 누르면 손에 낚싯대가 생기고 늘어진 낚싯줄이 물 위 빨강·하양 찌까지 이어짐. 찌는 물결 따라 살랑, 가끔 톡 건드려 작은 물결. 쏙! 걸리면 찌가 물속으로 쑥 들어가 떨리며 물보라·큰 물결 고리. 낮 호수 물고기 그림자가 찌 둘레를 빙글빙글 돌며 모여들고 걸릴 땐 한 마리가 찌로 돌진. 끝나면 줄을 감아 찌가 휙 사라짐. 낚시 창은 찌 반대쪽 옆으로 비켜서(가로 화면) 물이 보임.
- 어디를: 새 파일 04zzzzzi-fishbob.js FISHBOB(startFish 감쌈, 낚시하는 동안만 그리기 +4) · 04zzzzzh-fishshadow.js(lure 있으면 둘레로) · 04j-fish.js fishSpots 에 물 높이 y 저장 · 01-head.html .layer.fishdock.
- 확인: 844×390 아스가르드 낮 호숫가 — 찌·줄·낚싯대와 찌 둘레 물고기 그림자, 걸림 때 찌 잠김·물결 고리 보임, 페이지 오류 0. 처음엔 다른 물 그물의 높이를 써서 찌가 물속에 숨음 → 호수(SHORE) 높이 우선.
### 12/10 20시 v244 — 낮 호수 속 물고기 그림자가 헤엄
- 무엇을: 낮에 가까운 호수·연못 물속에 짙은 물고기 그림자가 3~5마리씩 느릿느릿 헤엄 — 꼬리를 살랑살랑 흔들며 방향을 틀고 가끔 멈춰 쉼. 물가에 바짝 다가가면(4.5m) 놀라 꼬리를 세차게 치며 내 반대쪽으로 휙 달아남. 밤·미궁엔 없음.
- 어디를: 새 파일 04zzzzzh-fishshadow.js FISHSH — 판 하나에 셰이더로 몸통·옆지느러미·갈라진 꼬리, 정점 셰이더로 꼬리 휨. InstancedMesh 1개(절약 호수당 3·높음 5마리, 호수 2~3곳), 분수 있는 가운데는 피해서 헤엄.
- 확인: 844×390 낮 들판 연못 — 물 위에 물고기 모양 짙은 그림자 보임, 페이지 오류 0. 처음엔 옅고 가늘어 물빛에 묻힘 → 진하게(.62)·몸 넓게. 테스트 땐 게임 시계가 밤이라 Date.now 를 낮으로 돌려 확인.
### 12/10 20시 v243 — 괴물이 때리기 직전 눈이 크게 번쩍(낮에도)
- 무엇을: 괴물이 공격 예고(빨간 바닥 원)를 시작하면 낮이든 밤이든 두 눈이 켜지고, 원이 차오를수록 눈이 2배 넘게 커지며 빨강→주황·하얀 빛으로 달아오르고 십자 모양 번쩍임이 이글이글 떨림, 때리는 순간 한 번 더 확 번쩍. 옆을 보고 있어도 노려봄. 밝은 눈밭에서도 보이게 둘레를 짙게.
- 어디를: 04zzzzzg-mobeyes.js — 03k-warn 이 남기는 m.mesh.userData.wk(예고 0~1)·wf(때린 순간) 읽기, 점 속성 ewk 하나 더함(그리기 그대로 1). 고친 것: 투구·모자까지 머리로 재서 눈이 머리 위에 떠 있던 것 → 머리 부품만 재고 앞으로 덜 내밂.
- 확인: 844×390 아스가르드 낮 요툰하임 길목 — 서리 늑대가 덮치기 직전 얼굴에 짙은 테두리 십자 눈빛 두 개 또렷, 페이지 오류 0.
### 12/10 11시 v242 — 밤·미궁에서 괴물 눈이 빨갛게 빛남
- 무엇을: 밤이나 미궁 안에서 가까운 괴물(30m 안, 최대 12마리) 얼굴에 두 눈이 빨갛게(정예·보스 금빛, 거대 보스 보라) 반짝임 — 가운데는 하얗게 뜨겁고 둘레는 붉은 빛, 가끔 깜빡이고 나를 쫓을 땐 더 크게 이글거림. 등을 돌리면 스르르 사라짐.
- 어디를: 새 파일 04zzzzzg-mobeyes.js MOBEYES — Points 1개(눈 있을 때만), 3D 모델은 뼈 head 기준·도형 괴물은 몸 높이로, 깊이 검사 끄고 카메라 쪽을 볼 때만 보임.
- 확인: 844×390 아스가르드 밤 들판 — 서리 거인 얼굴에 빨간 두 눈 보임, 미궁 1층(나를 쫓아 등 돌린 괴물은 숨김) 페이지 오류 0.
### 12/10 11시 v241 — 잠자리가 내 머리 위에 살포시 앉았다 날아감
- 무엇을: 낮에 호숫가(물가 16m 안)에 가만히 서 있으면 14~26초마다 잠자리 한 마리가 날아와 내 머리 꼭대기에 옆으로 누워 앉음 — 날개 접고 숨 쉬듯 천천히 들썩이다 2.5~5초 뒤 휙 날아감. 걷기·공격·점프·싸움을 시작하면 바로 놀라 날아감.
- 어디를: 04zzzzzd-dragonfly.js DFLY — 잠자리마다 perch 상태(날아옴→앉음→떠남) 더함, 이름표가 머리 위를 가려 카메라 쪽·오른쪽으로 비켜 앉음. 그리기·묶음 그대로.
- 확인: 844×390 아스가르드 낮 호숫가 — 빨간 잠자리가 머리 위에 앉은 모습 보임, 페이지 오류 0. 처음엔 머리 한가운데 세로로 앉아 이름표·새싹 표에 가려짐 → 비켜 앉고 몸을 화면에 옆으로 눕힘.
### 12/10 02시 v240 — 얼굴 초상 둘레 경험치 고리
- 무엇을: 왼쪽 위 내 얼굴 초상 동그라미 바깥에 얇은 경험치 고리 — 12시 방향부터 시계 방향으로 경험치만큼 푸른 빛 호가 차오르고(아래 경험치 막대와 같은 색), 끝에 하얀 반짝 점, 경험치를 얻을 때마다 고리가 톡 빛남(절약 모드는 빛남 생략).
- 어디를: 04zz-portrait.js — 초상 안에 i.xpr(conic 고리, 마스크로 테두리만)·i.xpt(끝 점 회전) 두 칸, tick 에서 xpNeed 로 % 계산해 0.5% 바뀔 때만 --xp 값 바꿈. 3D 그리기 그대로.
- 확인: 844×390 아스가르드 — 경험치 62% 에 고리 62% 차고 끝 점 보임, 페이지 오류 0. 처음엔 금색이라 초상 금테와 섞여 안 보임 → 경험치 막대 색(푸른빛)+검은 테두리.
### 12/10 02시 v239 — 미궁 벽 틈에서 물줄기가 졸졸
- 무엇을: 미궁 층마다 옆벽 기둥 사이 틈과 북쪽 벽(포털 양옆)에서 물이 졸졸 흘러내림 — 위쪽 갈라진 틈, 벽 따라 살짝 구불대며 흐르는 물빛 줄무늬·반짝, 주변 젖은 짙은 띠, 바닥에 닿는 자리엔 물거품과 퍼지는 물결 고리. 얼음 방은 없음.
- 어디를: 04zzzzze-dgdrip.js DGDRIP ④ fall — 벽 띠·바닥 원판을 한 Mesh 에 묶음(그리기 +1, 미궁 안에서만), 셰이더로 흐름.
- 확인: 844×390 아스가르드 미궁 1층 — 옆벽·북쪽 벽 물줄기와 바닥 물결 보임, 페이지 오류 0. 처음엔 옆벽이 비스듬히 보여 물줄기가 검은 실처럼 가늘었음 → 폭 1.5배·물빛 밝게·젖은 띠 옅게, 정면으로 보이는 북쪽 벽에도 둘 더함.
### 12/9 20시 v238 — 미궁 물웅덩이에 횃불 불꽃이 일렁이며 비침
- 무엇을: 미궁 물웅덩이 중 둘을 벽 횃불 가까이에 두고, 웅덩이 물에 가까운 횃불 불꽃이 주황·노랑으로 물결 따라 일렁이며 비치고(보는 자리 따라 비친 자리가 움직임), 횃불 가까운 웅덩이는 물빛이 따뜻한 주황으로 물듦.
- 어디를: 04zzzzze-dgdrip.js — 웅덩이 셰이더에 카메라 위치·가까운 횃불 8개 위치(uT)·웅덩이 가운데(pc 속성)를 넘겨 거울 반사 자리 계산(물 밖이면 물 안쪽에 붙임). 그리기 호출 그대로.
- 확인: 844×390 아스가르드 미궁 1층 — 웅덩이 안 주황 불꽃 반사 보임, 페이지 오류 0. 처음엔 반사가 물 밖·기둥 뒤에 떨어져 안 보이고 색이 하얗게 묻힘 → 물 안쪽 고정·주황 색·줄기 넓힘.
### 12/9 20시 v237 — 지금 공격할 괴물 표시(표적 고리·머리 위 ▼)
- 무엇을: 공격 누르면 몸을 돌리는 그 괴물(6m 안 가장 가까운 괴물) 발밑에 빨간 표적 고리 + 안쪽을 가리키는 화살촉 셋이 천천히 돌고, 머리 위에 빨간 ▼ 꺾쇠가 통통 뜸. 정예·보스는 금빛, 거대 보스는 보라. 표적이 바뀌면 쓱 미끄러져 가며 톡 커지고, 공격할 때마다 고리가 번쩍 조여듦.
- 어디를: 새 파일 04zzzzzf-tgtmark.js TGTMARK — autoFace 와 같은 고르기(모습만), 바닥 판 Mesh 1·꺾쇠 Points 1(표적 있을 때만), 머리 높이는 모델 크기로 한 번 재서 기억.
- 확인: 844×390 아스가르드 낮·밤 — 고리·화살촉·▼ 보임, 페이지 오류 0. 처음엔 고리가 몸에 가려질 만큼 작고 큰 트롤 머리 위 ▼가 너무 높게 뜸 → 고리 2배·높이 상한.
### 12/9 11시 v236 — 미궁 물방울·물웅덩이·먼지
- 무엇을: 미궁 층마다 바닥 여기저기 젖은 물웅덩이(짙은 색·위쪽 하늘빛 비침·물빛 반짝이가 천천히 흐름·가장자리 횃불빛), 천장에서 물방울이 똑 떨어져 웅덩이에 닿으면 물결 고리 두 겹·하얀 물보라 튐(가까우면 작은 「똑」 소리), 횃불 빛 속 먼지 알갱이가 반짝이며 천천히 내려옴. 얼음 방은 먼지만.
- 어디를: 새 파일 04zzzzze-dgdrip.js DGDRIP — 웅덩이 Mesh 1·물방울 Points 1·먼지 Points 1(+3, 미궁 안에서만), 물방울 떨어지는 때와 물결 고리를 같은 시간식으로 셰이더에서 맞춤. 층 바뀌면(DG.grp) 다시 만듦.
- 확인: 844×390 아스가르드·인도 미궁 — 웅덩이·물결 고리·떨어지는 물방울 보임, 페이지 오류 0, 그리기 호출 72~101. 처음엔 웅덩이가 구멍처럼 까맣고 가장자리 울퉁불퉁 → 하늘빛 비침·둥근 테두리·크기 키움.
### 12/9 11시 v235 — 가방 캐릭터 손가락으로 돌려 보기
- 무엇을: 가방 창 내 캐릭터 미리보기를 손가락으로 좌우로 끌면 따라 돌고, 놓으면 미끄러지듯 멈춘 뒤 2초 뒤 다시 스스로 돎. 위아래로 끌면 살짝 올려다보기·내려다보기. 짧게 톡은 예전처럼 손 흔들기. 처음엔 「↔ 돌려 보기」 안내와 ‹ › 화살표가 살랑, 한 번 돌리면 사라짐. 끄는 동안 테두리 빛.
- 어디를: 06ha-heroview.js HEROVIEW — pointerdown/move/up(손가락 잡기), 관성(vel)·자동 돌기 다시 켜기(idleT)·카메라 기울기(tilt).
- 확인: 844×390 아스가르드 — 끌기로 1.7바퀴 돌아감·옆모습 확인, 페이지 오류 0. 처음엔 안내 글씨가 칸보다 길어 잘림 → 짧게.
### 12/9 02시 v234 — 호숫가 잠자리
- 무엇을: 낮에 가까운 호수·연못 위를 파랑·빨강·초록 잠자리가 쏜살같이 날아갔다 멈춰 떠 있다(날개 파르르) 다시 휙 — 가끔 물 위에 꼬리를 콕 찍으면 작은 물결 고리가 퍼짐. 밤·미궁엔 서서히 사라짐.
- 어디를: 새 파일 04zzzzzd-dragonfly.js DFLY — SHORE.lakes() 중 70m 안 가까운 2~3곳, 몸·날개·물결 InstancedMesh 3개(절약 호수당 3마리·높음 5마리).
- 확인: 844×390 연꽃 호수 — 잠자리 몸·날개 보임, 페이지 오류 0. 처음엔 너무 작고 날개가 물빛에 묻힘 → 크기 2배·날개 뿌리 짙고 끝 하얀 색.
### 12/9 02시 v233 — 가방 창 내 캐릭터 3D 미리보기
- 무엇을: 가방(장비 탭) 맨 위 무기 받침대 왼쪽에 지금 모습 그대로의 내 캐릭터(옷·투구·망토·무기·유물)가 세계 색 빛 받침 위에서 숨 쉬며 천천히 돎 + 이름·레벨. 톡 누르면 손 흔들기 동작 + 빠르게 한 바퀴 + 반짝 소리.
- 어디를: 새 파일 06ha-heroview.js HEROVIEW — avatarGL 로 한 번 조립(장비 바뀔 때만 다시), 게임 MIXERS 에서 빼서 따로 돌림, 작은 WebGL 그림판 1개 다시 씀, 창 닫히면 멈춤·절약 모드 초당 20장.
- 확인: 844×390 아스가르드 — 캐릭터·창(궁니르) 보임, 누르면 환호 동작, 페이지 오류 0. 처음엔 너무 가까워 무기가 잘림 → 카메라 뒤로.
### 12/8 14시 v232 — 수도 광장 비둘기·까마귀
- 무엇을: 내 세계 수도 광장 돌바닥에 비둘기(회색·잿빛·갈색)와 까마귀(검정)가 종종걸음으로 다니며 고개를 콕콕 쪼고, 가까이 가거나 근처에서 공격·달리면 푸드득 날갯짓하며 반대쪽으로 날아올랐다가 몇 초 뒤 빙 돌아 다른 자리에 내려앉음(날아갈 때 짧은 짹짹 소리).
- 어디를: 새 파일 04zzzzzc-pigeons.js PIGEONS — 몸(작은 도형 합친 한 덩어리, 정점 색)·날개(왼·오 거울) InstancedMesh 2개, 수도 둘레 70m 안·미궁 밖에서만, 절약 모드 6마리·높음 10마리.
- 확인: 844×390 발할라 궁 광장 — 걷는 새·날아오르는 새 날개 펼침 둘 다 보임, 페이지 오류 0. 처음엔 너무 작고 눈밭에 묻힘 → 크기 2.5배·짙은 깃털 색.
### 12/8 14시 v231 — 공격할 때 칼날을 따라 스치는 빛
- 무엇을: 공격 버튼을 누르면 손에 쥔 무기의 손잡이 쪽에서 끝까지 등급 색 빛이 번쩍 쓸고 지나감 — 맨 앞은 하얀 십자 별, 뒤로 꼬리 빛 5개, 끝에 닿으면 별이 한 번 커졌다 사라짐(신화는 주황 금빛).
- 어디를: 새 파일 04zzzzzb-bladeglint.js BGLINT — 손 뼈(handslotr) 아래 무기 모양에서 가장 긴 축으로 손잡이→끝을 한 번 찾아 둠, 점 묶음 1개(점 6개, 0.3초만). attack 을 감싸서 진짜 공격이 나갈 때만 켬. 피해·속도 그대로.
- 확인: 844×390 발할라 궁 눈밭 — 영웅 칼(보라 별이 칼날 따라 지나감)·신화 망치, 페이지 오류 0. 처음엔 흰 눈밭에 묻혀 작게 보임 → 크기·밝기 키움.
### 12/8 11시 (v231 시도 ❌) — 밤에 괴물 눈 빨간 빛
- 점 묶음 눈빛을 만들었으나 테스트 화면에 안 보여 되돌림. 배운 점은 후보 표 214 칸에.
### 12/8 11시 v230 — 수도 집 굴뚝 연기
- 무엇을: 수도 둘레 집(집 A·B·주막·대장간) 굴뚝 꼭대기에서 동글동글한 연기 뭉치가 천천히 솟아 바람 쪽으로 기울며 커지고 옅어짐. 막 나올 땐 검댕 섞인 짙은 색, 낮엔 회백색·밤엔 푸르스름한 짙은 회색(눈밭에서도 보이게 보통 섞기).
- 어디를: 새 파일 04zzzzz-chimney.js CHIMNEY — 굴뚝 자리는 gltf 꼭짓점 가장 높은 좁은 덩어리에서 찾아 적음, 집 배치(PLACED·회전·크기 5.5)로 세계 좌표 계산. 모든 굴뚝 합쳐 점 묶음 1개(내 둘레 85m 안만, 미궁 안 끔). 절약 모드는 뭉치 수 줄임.
- 확인: 844×390 발할라 궁 — 낮(연기 기둥이 지붕 위로)·해 질 녘(짙은 연기 또렷) 둘 다, 그리기 호출 15, 페이지 오류 0. 처음엔 연기 시작이 굴뚝 안에 가려 떠 보임 → 굴뚝 위 .25m 에서 천천히 나오게.
### 12/8 02시 v229 — 조이스틱 금빛 테두리·눈금·민 쪽 빛 띠·보석 손잡이
- 무엇을: 밋밋한 흰 테두리 원 조이스틱을 금빛 금속 테두리 + 안쪽 시계 눈금 12개 + 금빛 화살표로 바꾸고, 손잡이는 은빛 구슬 가운데 금 보석. 밀고 있는 방향 바깥 테두리에 주황 금빛 띠가 따라 빛나고(세게 밀수록 진하게), 누르는 동안 손잡이 둘레가 금빛으로 빛남.
- 어디를: 01-head.html #joy·#knob CSS(가짜 요소 2개 — 무한 애니메이션·새 겹 없음) · 06-ui.js pointermove 에서 CSS 변수 --ja(방향)·--jm(세기)만 넣음. 조작·이동 계산 그대로.
- 확인: 844×390 — 쉬는 모습·오른쪽 위로 민 모습 비교(처음엔 빛 띠가 손잡이에 가려 안 보임 → 테두리 바깥 띠로, 밝은 바닥에서 묻혀 주황으로), 페이지 오류 0.
### 12/8 02시 v228 — 아스가르드 바위 위 소복한 눈 + 밑동 그늘
- 무엇을: 아스가르드 들판 바위(KayKit 바위 5종)의 위를 보는 면에 하얀 눈이 들쭉날쭉 덮이고, 바위가 땅에 닿는 밑동은 살짝 어두워 눈밭 위에 둥둥 떠 보이던 회색 돌이 땅에 박힌 듯 보임.
- 어디를: 새 파일 03cc-rockcap.js rockCapMat(재질 복제 — 세계 방향 법선·바위 바닥에서 높이로 계산) · 03c-models.js onHexReady(바위 묶음만 세계별로 나눔). 그리기 호출·폴리곤 그대로.
- 확인: 844×390 요툰하임 길목 눈밭 — 전(민 회색 돌)·후(위는 눈, 밑은 그늘) 비교, 페이지 오류 0.
### 12/7 20시 (v228 시도 ❌) — 수도 밤하늘 불꽃놀이
- 점 묶음 불꽃(솟는 꼬리·4가지 모양·소리)을 만들었으나 테스트 화면에 안 보여 되돌림. 배운 점은 후보 표 208 칸에.
### 12/7 20시 v227 — 해 따라 길어지는 발밑 그림자
- 무엇을: 배터리 절약(기본)·보통 그래픽의 발밑 동그란 그림자가 이제 해 반대쪽으로 늘어남 — 한낮엔 짧고 동그랗게, 해 뜰 때·질 때는 길게(약 2~2.8배), 밤엔 다시 동그랗고 조금 흐리게. 내 캐릭터·친구·괴물 모두.
- 어디를: 새 파일 04zzzzy-sunshadow.js SUNSHADOW — 원래 그림자 원 1장을 돌리고 늘리기만(그리기 호출·폴리곤 0). MOBSHADE.apply 뒤에 붙음. 진짜 그림자 모드(높음+절약 끔)·미궁·집 안은 그대로.
- 확인: 844×390 아스가르드 눈밭 — 한낮(둥근 그림자) vs 해 뜰 무렵(왼쪽으로 길게 늘어진 그림자) 비교, 페이지 오류 0.
### 12/7 11시 v226 — 수도 가는 흙길 양옆 나무 울타리 + 화살표 이정표
- 무엇을: 세계의 중심 → 네 수도 흙길 양옆에 낡은 나무 울타리(기둥 + 가로대 2줄)가 띄엄띄엄 이어짐(군데군데 끊기고 살짝 기울어 오래된 시골길 느낌). 아스가르드 길은 기둥 머리·가로대 위에 눈이 소복. 길 시작·끝에 수도 쪽을 가리키는 화살표 판 이정표(세계 색 띠).
- 어디를: 새 파일 04zzzzx-fence.js FENCE — 상자 하나 묶음 1개(약 580개 중 내 앞 가까운 것만 0.25초마다 골라 그림), 들판 지역 안·수도 문 앞은 피함. 모습만, 충돌·이동 그대로.
- 확인: 844×390 아스가르드 길(눈 덮인 울타리 또렷)·에덴 길 — 그리기 호출 15(들판), 페이지 오류 0. 처음엔 수도 문 기둥·깃발과 겹쳐 → 수도 앞 12m 비움.
### 12/7 11시 v225 — 맞으면 몸이 뒤로 휘청(피격 반응 자세)
- 무엇을: v121 몸 전체 기울기(STAG) 위에 겹쳐, 맞는 순간 때린 쪽 반대로 상체가 확 젖혀지고(옆에서 맞으면 옆으로), 고개가 한 박자 더 크게 꺾였다가 용수철처럼 출렁 되돌아옴(약 0.45초). 큰 피해일수록 크게.
- 어디를: 새 파일 04zzzzw-hurtpose.js HURTPOSE — HURTFX.hit 뒤에 붙어 hips·spine·head 뼈만 살짝 돌림(LEAN 방식). 그리기 0, 피해·무적·규칙 그대로.
- 확인: 844×390 아스가르드 발할라 궁 눈밭 — 맞은 직후 상체·고개가 뒤로 젖혀진 모습 보임(뼈 값 -0.27/-0.49 뒤 0으로 복귀), 페이지 오류 0.
### 12/7 02시 v224 — 얼어붙은·기절한 괴물 머리 위 별 + 발밑 얼음 결정
- 무엇을: 서리 숨결·방패 기절·궁극기에 맞아 멈춘 괴물 머리 위에 금빛·흰 별 3개가 빙글빙글 돌고, 발밑 둘레로 파란 얼음 결정 6개가 쑥 솟아 몸을 가둠. 멈춤이 풀리면 결정이 깨지며 얼음 가루 + 「쨍」 소리.
- 어디를: 새 파일 04zzzzv-stunfx.js STUNFX — 별 묶음 1·결정 묶음 1(멈춘 괴물 있을 때만 그림), m.frz 만 봄(멈춤 시간·피해 그대로). PointLight 없음.
- 확인: 844×390 에덴 들판·아스가르드 눈밭 — 별·결정 보임(처음엔 색이 검게 나옴 → count 줄이기 전에 색 채우게 고침, 눈밭에서 흐려 진한 파랑으로), 페이지 오류 0.
### 12/7 02시 v223 — 노을 때 산 능선 금빛 테두리·긴 노을 띠 구름
- 무엇을: 해 뜰 때·질 때(하루 8분 중 약 1분) 먼 산 꼭대기 능선을 따라 가는 금빛 테두리가 빛나고(해 쪽은 진하게, 반대쪽은 분홍빛), 지평선 바로 위 하늘에 옆으로 길게 늘어진 노을 띠 구름이 여러 겹 흘러감(해 쪽 금빛·주황, 반대쪽 보랏빛).
- 어디를: 새 파일 04zzzzu-sunband.js SUNBAND — HORIZON 에 꼭대기 표시 속성(tp) 하나 + 하늘 돔 셰이더 몇 줄. 그리기 호출·폴리곤 그대로, 비·폭풍 날 약하게, 미궁·집 안 끔.
- 확인: 844×390 올림푸스 들판 노을 — 전·후 비교로 능선 금테·띠 구름 또렷(처음엔 띠 구름에 세로 이음매 → 각도 대신 방향 좌표로 고침), 페이지 오류 0.
### 12/4 14시 v222 — 수도 광장 돌 틈새 이끼·풀포기
- 무엇을: 네 수도 광장 돌바닥 틈에 세계 색 이끼가 군데군데 끼고(가운데는 적고 바깥 줄일수록 많이), 바깥 돌 줄 틈에는 짧은 풀포기가 돋음. 아스가르드는 서리 낀 청록, 인도 올리브, 에덴·올림푸스 초록.
- 어디를: 03-core.js plazaTex(바닥 그림에 이끼 점 — 그리기 0) · 새 파일 04zzzzt-plazamoss.js(풀포기 묶음 1, 수도 가까이 있을 때만 보임, 큰 십자 길 위는 피함).
- 확인: 844×390 발할라 궁 광장 — 틈새 이끼 무리가 자연스럽게 보임(처음엔 점이 줄줄이 이어져 어색 → 뭉치게 고침), 페이지 오류 0.
### 12/4 14시 v221 — 금화가 땅에 닿을 때 금빛 십자 별 + 발밑 그림자
- 무엇을: 괴물이 떨어뜨린 3D 금화가 땅에 "찰랑" 튕기는 순간 금빛 십자 별이 빙글 돌며 반짝, 금화마다 발밑에 작은 그림자(높이 뜰수록 작게) → 눈밭에서도 어디 떨어졌는지 또렷.
- 어디를: 04zzzv-coin3d.js COIN3D — 별 묶음 1(보통 섞기 + 금빛, 흰 눈 위에서도 보이게)·그림자 묶음 1, 금화 있을 때만 그림. PointLight 없음.
- 확인: 844×390 아스가르드 들판 눈밭 — 튕길 때 금빛 별·그림자 보임, 페이지 오류 0. (앞 회차 v220 때 「## 기록」이 통째로 지워져 있어 되살림)
### 12/4 12시 v220 — 정예 괴물 금빛 룬 마법진·불씨
- 무엇을·어디를: 04zzzzs-eliteaura.js ELITEFX — 정예 발밑 고리를 룬 글자·눈금·별 마법진으로, 몸 둘레 불씨 점 묶음 1.
### 12/4 11시 v219 — 들판 나무 아래 낙엽 깔개·떨어진 잎·솔방울
- 무엇을: 들판 나무 밑동 둘레 땅에 잎이 소복이 깔린 둥근 낙엽 깔개(가장자리로 갈수록 듬성듬성)가 생기고, 그 둘레로 세계 색 낙엽(에덴 금빛·인도 붉은 주황·올림푸스 올리브)·솔방울이 흩어짐. 아스가르드는 눈 위에 갈색 솔잎 깔개·솔방울.
- 어디를: 새 파일 04zzzzr-leaves.js LEAFLIT — 깔개는 지형 높이를 따라 굽힌 한 덩어리(그리기 1, 평평한 판은 울퉁불퉁한 땅에 묻혀서), 잎·솔방울은 가까운 것만 고르는 묶음 2.
- 확인: 844×390 에덴·인도·아스가르드·올림푸스 낮 — 나무 밑 낙엽 또렷(전·후 비교), 페이지 오류 0.
### 12/4 02시 v218 — 아스가르드 뾰족 나무 층층이 쌓인 눈
- 무엇을: 아스가르드 침엽수(trees_B)의 가지 층마다 위를 보는 면에 하얀 눈이 덮임 — 가장자리는 들쭉날쭉, 옆면·아래는 초록 그대로. 눈밭 세계와 나무가 한 그림처럼 어울림.
- 어디를: 새 파일 03cb-snowcap.js snowCapMat(재질 복제, 바람 흔들림 셰이더와 이어 붙임) · 03c-models.js onHexReady — 그리기 호출·폴리곤 그대로.
- 확인: 844×390 아스가르드 눈밭(높음+절약) — 나무마다 눈 덮개 또렷, 셰이더·페이지 오류 0.
### 12/4 02시 v217 — 기술 버튼에 속성 색 빛(불·얼음·번개·물·빛·자연·바람·어둠)
- 무엇을: 기술 그림에 맞춰 버튼 안쪽에 속성 색 빛무리 고리(불 주황·얼음 하늘·번개 노랑·물 청록·빛 금·자연 초록·바람 민트·어둠 보라)가 은은하게 깔리고, 아이콘 뒤 돌아가는 고리·아이콘 빛도 같은 색. 잠긴 기술은 흐리게, 쿨타임 중엔 반쯤.
- 어디를: 04va-skicon.js elem(새 함수, 이름 바뀔 때만) · 01-head.html .skeg — DOM·CSS 만, 그리기 호출 0, 무한 애니메이션 추가 없음.
- 확인: 844×390 아스가르드 — 서리 숨결 하늘색·천둥의 망치 노란 빛 보임, 오류 0.
### 12/3 20시 v216 — 미니맵 테두리에 세계 색 깎은 보석 + 금 메달 방위 글자
- 무엇을: 미니맵 금빛 테두리 대각선 네 곳에 내 세계 색 팔각 보석(빛 받는 쪽 밝고 반대쪽 진함, 면이 갈라진 무늬)을 박고, 보석 하나씩 돌아가며 십자 별이 반짝. 동·서·남 글자는 둥근 금 메달 위에 판 것처럼(위 그늘·아래 빛) 새김.
- 어디를: 04f-map.js 작은 지도 나침반 테두리(캔버스 그림만 — 그리기 호출·성능 그대로).
- 확인: 844×390 아스가르드(하늘빛 보석)·인도(주황 보석) — 또렷, 오류 0.
### 12/3 20시 v215 — 괴물이 쓰러질 때 「쿵」 땅이 울리는 손맛
- 무엇을: 괴물이 넘어져 땅에 닿는 순간 땅 색 먼지 고리 두 겹이 퍼지고 흙먼지가 사방으로 튀며 낮은 「쿵」 소리. 작은 괴물은 닿을 때 몸이 납작 눌렸다 두 번 통통 튀며 가라앉음. 보스는 화면도 살짝 흔들림.
- 어디를: 03i-hitfeel.js HITF thud(새 함수) · 03l-step.js STEP.ring 내보내기 — 발먼지 고리·먼지를 빌려 써서 새 그리기 없음. 처치 규칙·보상 그대로.
- 확인: 844×390 아스가르드 눈밭 — 쓰러진 늑대·하르피이·트롤 아래 먼지 고리 보임, 오류 0.
### 12/3 11시 v214 — 물약 마시면 초록 거품이 보글보글 소용돌이치며 올라가 톡 터짐
- 무엇을: 물약을 마시는 순간(v64 빛 나선·✚ 십자에 더해) 발밑에서 유리알 같은 초록 거품(진한 초록 테두리·하얀 반짝 점)이 뽀글 생겨나 몸 둘레를 빙글빙글 감으며 올라가고, 꼭대기에서 살짝 부풀었다 톡 터짐 + 작은 「뽁」 소리 2~3번.
- 어디를: 새 파일 04zzzzq-potbub.js — HEALFX.play 감싸기, 거품 점 묶음 1개(그리기 +1, 1.9초 뒤 지움), 절약 모드 18개·높음 34개. 물약 규칙·회복량 그대로.
- 확인: 844×390 아스가르드 눈밭(절약)·미궁 1층(그래픽 높음) — 흰 눈 위에서도 초록 거품 또렷, 오류 0.
### 12/3 11시 v213 — 미궁 바닥이 판돌 길, 벽이 이끼 낀 벽돌로
- 무엇을: 미궁의 밋밋한 하얀 네모 바닥을 크고 작은 판돌(모서리는 빛·그늘로 도드라지고, 군데군데 금이 가고, 틈새·모서리에 초록 이끼)로, 민무늬 벽을 벽돌(아래쪽은 축축한 그늘·이끼, 위에서 흘러내린 물 얼룩)로 바꿈. 얼음의 방 바닥은 이끼 대신 얼음 금. 바닥이 너무 밝던 것도 차분해짐.
- 어디를: 04i-dungeon.js dgTex(ice)·dgWallTex(len) — 캔버스 그림 바닥 2장·벽 1장을 한 번만 만들어 돌려 씀(같은 씨앗이라 모두 같은 무늬). 그리기 호출·물체 수 그대로, 규칙 그대로.
- 확인: 844×390 미궁 1층(아스가르드 돌)·3층 불기둥의 방(무스펠 붉은 돌, 그래픽 높음) — 판돌·벽돌·이끼 또렷, 오류 0.
### 12/3 02시 v212 — 수도 들어가는 길 양옆에 세계 색 긴 깃발이 줄지어 펄럭
- 무엇을: 네 수도 성문 앞 흙길 양옆에 금빛 꼭지 달린 높은 깃대 3쌍을 세우고, 세계 색 긴 천 깃발(금빛 테·가운데 밝은 줄·마름모 문양·아래 제비꼬리)이 바람에 아래쪽부터 크게 물결침. 에덴 빨강(성문 깃발과 맞춤)·아스가르드 파랑·인도 주황·올림푸스 하늘파랑.
- 어디를: 새 파일 04zzzzp-banner.js BANNER — 깃대 24개·깃발 24장을 한 덩어리씩(그리기 +2), 물결은 정점 셰이더(TIME). 충돌·길·능력 그대로.
- 확인: 844×390 에덴·아스가르드 눈밭·인도 성문 앞 — 깃발 줄이 또렷(처음 에덴 흰 깃발이 성문에 묻혀 빨강으로, 광장 안쪽 게시판과 겹쳐 성문 밖으로 옮김), 오류 0.
### 12/3 02시 v211 — 거대 보스가 쓰러지면 흙먼지 구름이 뭉게뭉게 + 돌덩이가 통통 튀어 굴러감
- 무엇을: 거대 보스 몸이 땅에 닿는 순간 쓰러진 쪽에 흙먼지가 낮게 퍼지고, 마지막 금빛 폭발 때 둘레로 먼지 구름이 부풀며 천천히 옅어짐(눈 세계는 회색 눈보라 먼지). 회색·갈색 돌덩이가 사방으로 튀었다가 땅에 통통 튀며 굴러가 작아짐.
- 어디를: 새 파일 04zzzzo-titandust.js TDUST — TFALL(v171) 시간에 맞춰 먼지(부드러운 동그라미 셰이더 판, 최대 34)·돌(최대 18) 묶음 2개, 연출 약 3초 동안만. 보상·저장·함께하기 그대로.
- 확인: 844×390 세계의 중심 거대 보스 쓰러뜨림 + 에덴 광장 먼지·돌 시험 — 먼지 갈색 구름·회색 돌 또렷(처음엔 돌이 새까맣게 나와 정점 색으로 고침), 오류 0.
### 12/2 08시 v210 — 수도 가는 길에 디딤돌이 깔리고 빨간 버섯이 옹기종기
- 무엇을: 세계의 중심→네 수도로 뻗은 흙길 위에 크고 작은 납작한 돌을 2~3줄로(군데군데 빠진 오래된 길 느낌) 깔아 길이 한눈에 보이고, 길가와 들판 곳곳에 흰 점 박힌 빨간 버섯 무리(가끔 갈색)가 생김. 눈밭(아스가르드)은 돌을 더 진하게 해 눈 속에서도 길이 보임.
- 어디를: 새 파일 04zzzzn-roadstone.js ROADST — 돌 InstancedMesh 789개·버섯 474개, 내 앞 가까운 것만 0.25초마다 골라 그림(그리기 +2, 정해진 씨앗이라 모두 같은 자리). 길·충돌·능력 그대로.
- 확인: 844×390 아스가르드 길(처음엔 돌이 눈·안개에 묻혀 하얗게 보여 진하게 고침)·에덴 길·요툰하임 들판 버섯 — 또렷, 오류 0.
### 12/2 08시 v209 — 영웅·신화 무기로 쓰러뜨리면 땅에 등급 색 충격 고리
- 무엇을: 영웅(보라)·신화(금빛) 무기를 들고 괴물을 처치한 순간 괴물 발밑에서 등급 색 빛 고리가 쫙 퍼지고, 고리 안쪽엔 햇살처럼 갈라진 빛줄기·가운데 하얀 달아오름(신화는 빛줄기 더 많고 흰 2차 고리+금빛 불티). 보스·거인은 1.7배 크게.
- 어디를: 새 파일 04zzzzm-killring.js KRING — killMob 감싸기(투기장 제외), 셰이더 바닥 판 최대 3장을 돌려 씀(쓰지 않으면 숨김, PointLight 없음). 처치·보상·저장 그대로.
- 확인: 844×390 아스가르드 요툰하임 눈밭 — 흰 눈 위에서도 금빛·보라 고리와 빛줄기 또렷, 오류 0.
### 12/2 05시 v208 — 연못 물이 제대로 보이고 연잎이 둥둥 떠다님
- 무엇을: 인도 들판 사원 연못들의 물이 땅 면 아래 묻혀 모래만 보이거나 반쯤 끊겨 보이던 것을 고쳐 파란 물·물가 젖은 띠가 또렷이 보이고, 연못마다 한쪽이 V로 갈라진 초록 연잎 4~9장이 무리 지어 떠서 천천히 맴돌고 살랑 흔들림(에덴·올림푸스 연못이 생기면 흰·연보라 연꽃도).
- 어디를: 새 파일 04zzzzl-lily.js LILY — SHORE 가 찾은 연못 목록(SHORE.lakes) 사용, 잎 InstancedMesh 1개(그리기 +1), 움직임은 정점 셰이더(CPU 0), 림라이트가 납작한 잎을 하얗게 칠하지 않게 투명 표시·cullR=-1. 03-core.js deco temple 물 y .06→.2(무작위 순서 그대로).
- 확인: 844×390 인도 아수라 황야 연못 여러 곳 — 전엔 물이 안 보이던 연못이 파랗게 보이고 연잎 또렷(처음엔 림라이트·먼 곳 숨기기 때문에 잎이 하얗거나 안 보여 고침), 오류 0.
### 12/2 05시 v207 — 보스 단계 바뀌는 순간 「크아아앙!!」 포효
- 무엇을: 보스 체력이 2/3·1/3 아래로 떨어져 2·3단계가 되는 순간, 보스 머리 위에 불꽃색(흰→금→주황→빨강) 큰 글씨 「크아아앙!!」(3단계는 더 크게 「크오오오오!!!」)가 쾅 커졌다 줄며 글자마다 덜덜 떨리고, 화면 가장자리가 붉게 두 번 쿵쿵, 보스 발밑 붉은 충격파 + 금빛 2차 고리, 카메라 흔들림, 낮은 울음 소리.
- 어디를: 새 파일 03oa-bossphase.js BPHASE — BOSSBAR.update 를 감싸 단계가 오를 때만 한 번. 가장자리는 기존 #hurtdir 재사용(새 화면 덮개 없음), 글씨 DOM 1개·애니메이션 1회, 3D 는 SFX 충격파 2~3장. 보스 능력·체력 그대로.
- 확인: 844×390 아스가르드 눈밭 서리거인(2단계)·올림푸스 미노타우로스(3단계) — 흰 눈 위에서도 글씨 또렷(처음엔 테두리가 글자를 덮어 검붉게 보여 그라데이션 글씨+그림자 필터로 고침), 오류 0.
### 12/2 02시 v206 — 메뉴 창 바탕에 마법 책 종이 질감
- 무엇을: 가방·상점 등 모든 메뉴 창의 밋밋한 보라 바탕에 고운 종이 알갱이 + 가로 결(섬유) 무늬가 은은하게 깔리고, 위쪽은 금빛으로 살짝 밝고 아래는 그늘져 오래된 마법 책장 느낌. 목록을 내려도 무늬가 같이 흘러감.
- 어디를: 01-head.html 맨 끝 .card 바탕 — 금테 모서리 4개는 그대로 + SVG feTurbulence 무늬 2장(이음매 안 보이게 타일 크기에 맞춘 주파수) + 빛·그늘 2겹. 그리기 호출 0, 애니메이션 없음.
- 확인: 844×390 가방·상점 창 — 글씨 그대로 잘 읽히고 무늬 이음매 없음(처음 결 무늬가 진하고 이음매가 보여 옅게·주파수 고침), 오류 0.
### 12/2 02시 v205 — 근접 무기로 때린 순간 금빛 별 번쩍 + 줌 펀치
- 무엇을: 검·도끼·망치·창으로 괴물을 맞히면 무기와 괴물 사이에 네 갈래 별빛이 "팟" 터지며 돌고(보통 무기 따뜻한 금빛·좋은 무기는 등급 색·치명타는 더 크고 주황), 카메라가 맞은 괴물 쪽으로 아주 살짝 콕 다가갔다 0.15초에 제자리. 쓰러뜨린 순간(HSTOP)·보스 슬로모션(KILLCAM)과 겹치지 않음.
- 어디를: 새 파일 06m-hitpunch.js HPUNCH — 빛은 3D 스프라이트로 하면 캐릭터 몸에 가려져(depthTest 꺼도 뒤에 그려지는 몸이 덮음) 화면 위 작은 DOM 그림 1개(.hpf)로, 그리기 호출 0. 절약 모드는 줌 펀치 60%.
- 확인: 844×390 아스가르드 눈밭 들판 서리 거인·늑대 — 흰 눈 위에서도 어두운 테두리 덕에 별빛 또렷, 오류 0.
### 12/1 14시 v204 — 들판에 돌무더기·꽃 덤불 + 풀이 사라지던 문제 고침
- 무엇을: 세계마다 색이 다른 작은 돌무더기(에덴 갈색·아스가르드 푸른 회색·인도 붉은 사암·올림푸스 흰 대리석)와 꽃 덤불(에덴 분홍·노랑, 인도 주황·자홍, 올림푸스 흰·보라, 아스가르드 서리 덤불)이 무리 지어 들판을 채움. 덤으로 절약 모드에서 세상 한가운데서 멀어지면 풀·꽃·눈덩이 묶음이 통째로 숨겨지던 문제(cullFar 가 묶음을 원점의 작은 물체로 착각)를 고쳐 들판 풀이 제대로 보임, 안 보이는 풀 묶음은 그리기에서 뺌.
- 어디를: 03b-visual.js vegetation — lump(조각 합치기·정점 색) + field 9개(가까운 것만 vegCull, 보이는 세계 것만 그리기 약 +2), field 에 cullR=-1·visible=k>0.
- 확인: 844×390 인도·올림푸스·아스가르드 들판 — 돌·꽃 덤불 또렷, 들판 그리기 호출 140~330(전과 비슷하거나 적음), 오류 0.
### 12/1 14시 v203 — 호숫가 파도가 밀려왔다 빠지는 젖은 띠
- 무엇을: 땅 위 둥근 호수·연못가 바깥에 늘 촉촉한 어두운 띠가 생기고, 10초쯤마다 얇은 하늘빛 물막이 땅 위로 쓱 밀려 올라왔다 천천히 빠지며 끝에 하얀 거품 줄이 구불구불 따라감(빠질 때 거품 자국).
- 어디를: 새 파일 04zzzzk-shore.js SHORE(XTICK, 4초마다 물 목록 확인) — 모든 물가 고리를 한 덩어리로 묶어 그리기 +1, PointLight 없음. 분수·우물·테두리 있는 못·네모 강·미궁은 건너뜀.
- 확인: 844×390 아수라 황야 연못 — 켠 것/끈 것 비교에서 물막·거품 줄·젖은 띠 또렷, 그리기 15, 오류 0.
### 12/1 11시 v202 — 미궁 횃불 불꽃이 날름거림
- 무엇을: 미궁 벽 기둥 횃불(전엔 하얀 공만 깜빡)에 물방울 모양 주황 불꽃이 바람에 흔들리듯 날름거리고, 작은 불티가 톡톡 튀어 오르며, 횃불 아래 바닥에 따뜻한 빛 원이 일렁임.
- 어디를: 새 파일 04zzzzj-torchfx.js TORCHFX(XTICK) — DG.torches 자리를 읽어 바닥 판 묶음 1개 + 불꽃 Points 1개(그리기 +2, 미궁 안에서만), PointLight 없음, 미궁 나가면 지움.
- 확인: 844×390 미궁 1층 괴물의 방 — 기둥마다 주황 불꽃 또렷(전엔 하얀 점), 그리기 15, 오류 0. 미궁 바닥이 밝아 바닥 빛 원은 은은한 편.
### 12/1 11시 v201 — 지역 이름·점령 표시가 캐릭터를 안 가림
- 무엇을: 「○○ 점령 중… 42%」가 가운데 큰 글씨로 1%마다 다시 튀어나와 캐릭터를 가리던 것 → 화면 위 가운데 작은 금테 진행 띠(지역 이름·퍼센트·내 세계 색으로 차오르는 막대, 다 차면 금빛 번쩍). 지역 이름 배너도 가로 화면에선 위쪽(점령 띠 바로 아래)으로, 조금 작고 2.2초로 짧게, 큰 안내 글씨가 떠 있으면 캐릭터 위에 겹치던 「아래 자리」 대신 끝날 때까지 잠깐 기다림.
- 어디를: 새 파일 04zzzzi-capbar.js capBar(XTICK) · 04-game.js tickTerritory 는 toast 대신 capBar 부르기만(점령 속도 그대로) · 06-ui.js regionBanner · 01-head.html #capbar·#rgban 가로 규칙. 그리기 호출 0.
- 확인: 844×390 아스가르드 요툰하임 길목 — 점령 띠·지역 배너가 위쪽에 겹치지 않게 쌓이고 캐릭터 머리·이름표 깨끗, 오류 0.
### 12/1 02시 v200 — 비 오면 캐릭터·괴물 몸이 젖어 반짝
- 무엇을: 비·폭풍·황금비가 오면(땅이 젖는 정도 WETG.wet 따라) 내 캐릭터와 가까운 괴물·친구 몸이 살짝 어두워지고, 머리·어깨처럼 위를 향한 곳에 하늘빛 젖은 윤기·해 반짝·물방울 반짝이가 생김. 비 그치면 천천히 마름.
- 어디를: 04zu-rim.js RIM 셰이더에 rimWet·rimSky 몇 줄(이미 붙는 림라이트 재질에 얹음) — 그리기 호출·빛 그대로, 그래픽 높음만, 미궁·동굴 안은 안 젖음.
- 확인: 844×390 아스가르드 요툰하임 길목 — 젖음 켠 것/끈 것 비교에서 머리·어깨 윤기 또렷, 올림푸스에서도 오류 0.
### 12/1 02시 v199 — 밤이면 무기 등급 빛이 땅에 비침
- 무엇을: 무기가 영웅·신화이고 밤(또는 미궁·동굴)이면 무기 손 아래 땅에 보라·금빛 빛 웅덩이가 일렁이며 손을 따라다니고, 휘두르면 더 넓게 번쩍(빛 고리). 무기 둘레엔 부드러운 빛무리. 낮엔 스르르 꺼짐.
- 어디를: 새 파일 04zzzzh-wpnight.js WPNIGHT(XTICK) — 셰이더 판 1장 + 빛무리 점 1개(그리기 최대 +2), PointLight 없음, 밤·영웅 이상일 때만.
- 확인: 844×390 아스가르드 요툰하임 길목 밤 — 켠 것/끈 것 비교에서 망치 쪽 금빛 웅덩이 또렷, 오류 0.
### 11/30 20시 v198 — 수도 광장 신들이 손 흔들고 나를 바라봄
- 무엇을: 수도 광장을 거니는 신들(토르·프레이야·헤임달 등)이 멈춰 있을 때 가끔 손 흔들기·환호·마법 부리기·방패 자세 몸짓을 하고, 내가 6~14칸 안에 오면 몸을 스르르 내 쪽으로 돌림. 손 흔들 땐 머리 위 👋 말풍선.
- 어디를: 새 파일 04zzzzg-npcidle.js NPCIDLE(XTICK) — 이미 있는 KayKit 동작(Interact·Cheer·Ranged_Magic_*·Melee_Block)만, 곧 걸어갈 참이면 안 함(미끄러짐 방지), 그리기 호출 0, 절약 모드 간격 2배.
- 확인: 844×390 아스가르드 발할라 궁 — 토르 도끼 들기·프레이야 손 흔들기+👋, 세 신 모두 나를 바라봄(끈 것과 비교), 오류 0.
### 11/30 20시 v197 — 괴물이 나를 알아채면 머리 위 「!」 톡
- 무엇을: 괴물이 쫓아오기 시작하는 순간 머리 위(이름표보다 위)에 빨강·금빛 방패 「!」가 톡 튀어나와 흔들리다 1초쯤 뒤 사라지고, 몸이 살짝 튀어 오르며 움찔. 짧은 '띠딩' 소리(0.7초에 한 번만).
- 어디를: 새 파일 04zzzzf-notice.js NOTICE(XTICK) — tickMobs 가 정한 state 가 chase 로 바뀔 때만 봄(알아채는 거리·공격 그대로), 판 최대 4장 돌려씀, PointLight 없음.
- 확인: 844×390 아스가르드 들판 — 드라우그·서리 거인 3마리가 다가오자 각자 머리 위 「!」 또렷, 오류 0.
### 11/30 17시 v196 — 친구 레벨업 금빛 빛기둥
- 무엇을: 함께하는 친구가 레벨업하면 그 친구 몸에서 금빛 빛기둥이 솟고, 금빛 고리 두 개가 떠오르며 빛가루·"Lv.N!" 글씨가 터짐(가까우면 짧은 띵 소리). 밝은 눈밭에서도 보이게 진한 금빛 겉껍질을 한 겹 더.
- 어디를: 새 파일 04zzzzd-peerlv.js PEERLV(XTICK) — 05-net.js·메시지 형식 그대로(이미 받는 o.lv 변화만 봄), 60칸 안 친구만, PointLight 없음.
- 확인: 844×390 아스가르드 눈밭 — 가짜 친구 2명(net.recv)의 레벨을 1씩 올리자 두 친구에게 금빛 기둥·고리 또렷, 오류 0.
### 11/30 17시 v195 — 노을 때 해 쪽 가장자리 금빛 림라이트
- 무엇을: 해 질 녘(8분 하루 중 노을 시간)이 되면 내 캐릭터 가장자리 빛이 진한 금빛으로 바뀌고, 가까운 괴물·친구(45칸 안)도 해가 있는 쪽 테두리가 금빛으로 타오름. 노을이 지나면 스르르 꺼짐.
- 어디를: 04zu-rim.js RIM — 셰이더에 해 방향(rimSun, 매 장 XTICK)·노을 세기, 괴물·친구는 메시마다 복사(맞을 때 하얀 번쩍 hitTint 그대로 되게 _hf 초기화). 그래픽 높음만, 그리기 호출·빛 0 추가, 미궁·동굴 안은 끔.
- 확인: 844×390 아스가르드 눈밭 노을 시각 — 트롤·서리 거인 윗가장자리 금빛 또렷(끄고 찍은 것과 비교), 오류 0.
### 11/30 14시 v194 — 기술 버튼 동·은·금·전설 금속 테두리
- 무엇을: 기술 버튼 둘레가 배우는 계급에 따라 동(★)·은(★★)·금(★★★)·전설(♛, 무지개 금빛이 천천히 돎) 금속 테두리로 바뀌고, 아래에 별 표가 붙음. 금·전설은 바깥으로 은은한 빛. 잠긴 기술은 회색, 쿨타임 중엔 흐리게.
- 어디를: 04va-skicon.js SKICON tier(이미 0.5초마다 도는 sync 에 붙임) · 01-head.html .skring·.skstar CSS. 그리기 호출 0, 기술 규칙 그대로, 전설 회전은 절약 모드에서 멈춤.
- 확인: 844×390 — 계급 6·기술 칸 바꿔 동·은·금·전설 네 가지 모두 또렷, 이름 글씨 안 가림, 오류 0.
### 11/30 14시 v193 — 맞은 방향 붉은 활 고리
- 무엇을: 괴물에게 맞으면 화면 전체 가장자리가 붉게 덮이던 번쩍을 1/3로 줄이고, 내 캐릭터 둘레에 때린 괴물 쪽만 붉은 활(弧)과 갈매기 화살표가 톡 튀어나왔다 0.75초에 퍼지며 사라짐 — 어디서 맞았는지 바로 보임.
- 어디를: 03w-hurtfx.js HURTFX.arc(화면 좌표로 내 캐릭터→괴물 방향 계산) · 01-head.html #hurtarc CSS. 그리기 호출 0, 피해·규칙 그대로.
- 확인: 844×390 아스가르드 수도 — 오른쪽 괴물에게 맞힐 때 오른쪽 활·화살표 또렷, 캐릭터는 안 가림, 오류 0.
### 11/27 14시 v192 — 친구도 영웅·신화 장비면 발밑 등급 빛
- 무엇을: 함께하는 친구가 영웅(보라)·신화(금빛) 장비를 끼고 있으면 내 캐릭터(v185)처럼 친구 발밑에도 그 색 빛 무늬가 돌며 숨쉬고 빛 알갱이가 피어오름. 가까운 친구 3명까지(40칸 안), 들어오고 나갈 때 스르르.
- 어디를: 새 파일 04zzzzc-peeraura.js PEERAURA(XTICK) · 04zzzy-gearaura.js 무늬 그림 함수 같이 씀. 05-net.js·메시지 형식 그대로(이미 받는 장비 정보 e 사용). 그리기 호출 최대 +4, PointLight 없음.
- 확인: 844×390 아스가르드 눈밭 — 가짜 친구 3명(신화·영웅·희귀) 중 신화엔 금빛, 영웅엔 보라, 희귀엔 없음, 오류 0.
### 11/27 14시 v191 — 아침 해 뜰 때 먼 산 뒤에서 금빛 빛살
- 무엇을: 해가 떠오르는 약 40초 동안 해 쪽 먼 산 뒤에서 금빛·복숭아빛 빛살이 부채처럼 하늘로 퍼지고, 빛살 사이엔 살짝 어두운 그늘 띠, 반대쪽 하늘엔 빛살이 다시 모이는 모습. 해 둘레 따뜻한 아침 햇무리. 빛살은 천천히 흔들림. 비·눈보라·폭풍 날엔 약하게.
- 어디를: 새 파일 04zzzzb-godray.js GODRAY(하늘 돔 셰이더 끝에 몇 줄 + XTICK) — 그래픽 높음만, 미궁·집 안에선 끔. 그리기 호출·폴리곤 그대로, PointLight 없음.
- 확인: 844×390 아스가르드 요툰하임 길목, 시계를 해 뜰 때로 돌려 켬/끔 비교 — 산 뒤 빛살 뚜렷, 보통 카메라에서도 하늘 위쪽에 은은한 빛줄기, 오류 0.
### 11/27 11시 v190 — 지도 창이 두루마리처럼 펼쳐짐·금빛 지금 위치 띠
- 무엇을: 세계 지도를 열면 가운데 한 줄에서 위아래로 쫙 펼쳐지고(금빛 나무 축 2개가 굴러감, 누런 옛 종이 색 → 원래 색), 다 펴지면 금빛 빛줄기가 한 번 지나가고 "📍 지금 있는 곳" 금빛 이름 띠가 톡. 가로 화면에서 지도가 잘려 스크롤해야 했던 것 → 지도 전체가 한눈에 들어오는 크기로.
- 어디를: 새 파일 06l-mapopen.js(showMap 가로챔) · 01-head.html .mapscroll CSS(한 번만 도는 애니메이션). 지도 그림·길 안내 그대로, 그리기 호출 0.
- 확인: 844×390 — 펼쳐지는 중간(300ms 멈춰 찍음)·끝 화면 비교, 위·아래 축 모두 보임, 세로 화면 오류 없음, 오류 0.
### 11/27 11시 v189 — 보통 괴물 처치 순간 짧은 히트스톱·카메라 콕
- 무엇을: 보통 괴물을 쓰러뜨리는 순간 세상이 0.065초 거의 멈췄다가(손에 "툭" 걸리는 느낌) 카메라가 괴물 쪽으로 살짝 콕 다가갔다 0.24초에 걸쳐 제자리. 여럿 한꺼번에 잡아도 한 번만(0.22초 쿨), 멀리서 남이 잡은 건 무시, 보스·정예는 기존 v142 슬로모션.
- 어디를: 새 파일 06k-hitstop.js HSTOP(HITF.die·update 가로챔, KILLCAM 과 겹치지 않음). 그리기 호출 0, 실제 시간 지연 0.06초 아래, 규칙 그대로.
- 확인: 844×390 아스가르드 들판 — 처치 직후 멈춤 0.065·카메라 당김 최대 약 1.1(거리 6.5%) 후 복귀 숫자 확인, 오류 0.
### 11/27 02시 v188 — 금화 숫자가 또르르 올라가고 "+N" 금빛 글씨
- 무엇을: 금화가 늘면 화면 위 금화 숫자가 한 번에 바뀌지 않고 0.5~1초 동안 굴러 올라가고(많이 얻을수록 조금 더 길게), 숫자 바로 옆에 "+85" 금빛 글씨가 톡 커졌다 떠오르며 사라짐. 연달아 얻으면 "+N" 이 하나로 합쳐짐(500 넘으면 더 크게). 쓰면 바로 줄고 숫자가 잠깐 붉게.
- 어디를: 새 파일 06j-coinroll.js COINROLL(06-ui.js hT 의 금화 칸만 가로챔, update 에서 숫자 굴림) · 01-head.html .cgain·cdown CSS(무한 애니메이션 없음). 실제 금화 값·저장 그대로, 그리기 호출 0.
- 확인: 844×390 — +350·+40·+85 얻을 때 숫자 굴림·"+N" 표시, -500 쓸 때 바로 700, 오류 0.
### 11/27 02시 v187 — 천막 지붕 천이 바람에 살랑
- 무엇을: 마을·수도 곳곳의 노란 천막 지붕 가장자리가 바람에 오르내리며 물결치고, 가끔 돌풍에 살짝 한쪽으로 쏠림. 기둥과 지붕 꼭대기는 그대로(휘지 않음), 천막마다 박자가 달라 같이 움직이지 않음.
- 어디를: 03c-models.js tentWaveMat(깃발 flagWaveMat 방식 정점 셰이더) — onHexReady 에서 tent 묶음에만 붙임. 그리기 호출·폴리곤 그대로, PointLight 없음.
- 확인: 844×390 — 천막 하나만 따로 그려 켬/끔·시간차 비교(지붕 가장자리만 움직이고 기둥 그대로), 게임 화면 오류 0.
### 11/26 08시 v186 — 달릴 때 망토가 뒤로 휘날림
- 무엇을: 몸에 굳어 붙어 있던 망토(기사·마법사·레인저·도적·팔라딘·영웅·흑기사·잎사귀)가 달리면 아래쪽부터 뒤로 들려 펄럭이고, 멈추면 천천히 내려와 살랑, 점프하면 살짝 뜨고, 방향을 틀면 반대쪽으로 쓸림. 탈것·대시 때는 더 크게.
- 어디를: 새 파일 04zzzz-capewave.js CAPEWAVE — 내 캐릭터 망토 재질만 복사해 정점 셰이더 몇 줄(어깨는 고정, 끝으로 갈수록 크게), v101 림라이트와 함께 붙음. 그리기 호출·폴리곤 그대로, PointLight 없음.
- 확인: 844×390 아스가르드 수도 기사 망토로 달리기 — 켬(뒤로 휘날림)·끔(축 처짐) 비교, 오류 0.
### 11/26 08시 v185 — 영웅·신화 장비를 끼면 발밑에 등급 색 빛 기운
- 무엇을: 낀 장비 중 가장 좋은 게 영웅이면 보라, 신화면 금빛 룬 고리·빛살 꽃잎 무늬가 발밑에서 천천히 돌며 숨쉬고, 둘레에서 빛 알갱이가 위로 솔솔 피어오름(신화는 더 크고 알갱이 더 많음). 눈밭에서도 보이게 진한 테두리.
- 어디를: 새 파일 04zzzy-gearaura.js GEARAURA(XTICK) — 판 1장 + Points 1묶음(그리기 호출 최대 +2), PointLight 없음, 절약 모드는 알갱이 절반·회전 멈춤. 장비 능력·저장 그대로.
- 확인: 844×390 아스가르드 수도 — 일반 장비(없음)·신화(금빛 고리) 비교, 오류 0.
### 11/26 05시 v184 — 첫 접속 때 세계 위를 한 바퀴 도는 소개 카메라 비행
- 무엇을: 처음 들어오면 딱 한 번, 위·아래 검은 영화 띠가 내려오고 카메라가 하늘 높이에서 수도 위를 크게 돌며 내려와 내 캐릭터 뒤에 착 붙음(약 7초). 가운데에 「⚔ 신들의 전쟁 — 아스가르드 — 오딘·빌리·베의 세계」 금빛 큰 글씨, 그동안 버튼·이름표는 잠깐 숨김. 화면 어디든 누르면 바로 건너뜀, 레벨 선물 배너가 뜨면 글씨만 비켜줌.
- 어디를: 새 파일 06i-intro.js INTRO(begin·update 감싸기, 04zc-live.js CAMX 카메라만 씀) + 01-head.html #introCam 스타일. 본 적 있는지는 따로 gw-intro 한 칸(저장 기록 그대로), 그리기 호출 0, PointLight 없음.
- 확인: 844×390 아스가르드·올림푸스 첫 접속 — 띠·글씨·비행·끝나면 카메라 원래대로, 눌러서 건너뛰기 됨, 오류 0.
### 11/26 05시 v183 — 해 질 녘 호수·연못 위 금빛 노을 길
- 무엇을: 해가 지거나 뜰 무렵(노을 때)이면 호수·연못 물이 살짝 주황빛으로 물들고, 노을 지는 먼 쪽으로 물 위에 금빛 반짝이 띠가 생겨 물결 따라 반짝반짝 일렁임(가까울수록 넓게 퍼짐). 낮·밤엔 원래 물 그대로(밤엔 v138 달빛 길).
- 어디를: 03-core.js WATER 셰이더에 노을 세기 ss·방향 ssDir 몇 줄, 03b-visual.js dayNight 에서 해 높이로 세기 넣기(높음 그래픽만, SUNPATH.force 시험용). 그리기 호출·폴리곤 0 늘어남, PointLight 없음.
- 확인: 844×390 인도 수도 연못 한낮·노을 비교 — 노을 때 금빛 띠 또렷, 오류 0.
### 11/26 02시 v182 — 하늘 3D 구름: 폭풍 땐 먹구름 · 번개 칠 때 구름 속 번쩍 · 바람 따라 흐름
- 무엇을: 늘 하얗고 멈춰 있던 하늘 위 3D 뭉게구름이 날씨 따라 천천히 색이 바뀜(비 잿빛·폭풍 짙은 남보랏빛 먹구름·눈 푸른 회색, 맑으면 하양). 하늘 번개(v174)가 치면 그 방향 구름들이 속부터 하얗게·보랏빛으로 번쩍. 구름이 바람 따라 천천히 흘러가고 폭풍·바람 날은 더 빨리, 끝에 가면 반대편에서 다시 들어옴.
- 어디를: 새 파일 04zzzx-stormcloud.js STORMCLOUD — 03-core.js CLOUDS 공용 재질 1개에 onBeforeCompile 몇 줄 + 색·투명도 조절(그리기 호출·폴리곤 그대로), 절약 모드는 흐름 3장에 1번, PointLight 없음, 날씨 규칙 그대로.
- 확인: 올림푸스 들판에서 하늘 쪽 카메라로 맑음(밝은 구름)·폭풍(먹구름)·번개(보랏빛 번쩍) 비교, 844×390 게임 화면 오류 0.
### 11/26 02시 v181 — 무리 싹쓸이! 금빛 글씨 + 땅 파동 고리
- 무엇을: 12초 안에 이어서 3마리 이상 쓰러뜨리고 쫓아오던 괴물이 둘레에 하나도 안 남으면, 화면 위쪽에 「싹쓸이!」 금빛 큰 글씨가 쾅 떨어지며 빛 한 줄이 스치고 「N마리 연속」 띠 → 1.5초 뒤 위로 사라짐. 동시에 발밑에서 빛살 무늬 금빛 땅 파동 고리가 18m까지 퍼지고 얇은 고리가 뒤따름 + 금빛 불꽃·'따다단' 소리·살짝 흔들림.
- 어디를: 새 파일 04zzzw-sweep.js SWEEP — killMob 감싸기(보상·저장 그대로), 파동은 셰이더 평면 1장 재사용(보일 때만 그리기 +1), PointLight 없음, 쿨타임 10초, 전쟁·거대 보스·결투장 제외. 배운 것: 클래스 이름 .go·.row·.sw 는 이미 전역 버튼/목록 모양이 있어 노란 상자가 생김 → swOn·swT 처럼 고유 이름 쓰기.
- 확인: 844×390 아스가르드 눈밭·올림푸스 들판에서 3마리 처치 → 저절로 터짐, 글씨 또렷·파동 고리 보임, 오류 0.
### 11/25 08시 v180 — 상점 장비 탭 3D 무기 받침대 + 다음 등급 미리보기
- 무엇을: 상점 「⚔ 장비」 탭 맨 위에 지금 살 수 있는 무기가 등급 색으로 빛나는 돌 받침대 위에서 돌며 둥실 떠 있음(이미 가졌는지도 알려 줌). 잠긴 「다음 등급 장비」 줄을 누르면 다음 계급 무기의 진짜 모습이 🔒 표시·살짝 어두운 빛으로 나와 "○○ 계급이 되면 살 수 있어요".
- 어디를: 06h-wpview.js WPVIEW.mountShop + showShop 감싸기 — 가방(v173)과 같은 작은 캔버스 하나를 다시 씀(새 그림판 없음), 창 닫히면 멈춤, PointLight 없음, 상점 규칙·가격 그대로.
- 확인: 844×390 상점 장비 탭(룬 검)·잠긴 줄 누름(궁니르 조각 🔒)·가방 받침대 그대로, 오류 0.
### 11/25 08시 v179 — 아스가르드 눈보라 날 화면 가장자리 성에
- 무엇을: 아스가르드에 눈보라가 몰아치면 화면 네 귀퉁이·가장자리에 하얀 얼음 서리가 고사리 무늬·반짝이는 얼음 알갱이와 함께 3~4초에 걸쳐 천천히 끼고, 눈보라가 그치면 서서히 녹아 사라짐. 가운데(내 캐릭터 둘레)는 가리지 않음.
- 어디를: 03b-visual.js POST 마지막 합성 셰이더에 frost 계산 몇 줄 + GRADE.tick 에서 세기 조절 — 새 겹(div)·그리기 0, 높음 그래픽(빛 번짐 켜짐)일 때만. 배운 것: 잡음 폭을 크게 하면 화면 절반까지 덮임 → 문턱 1.08-0.3·잡음 0.3 정도가 알맞음.
- 확인: 844×390 발할라 궁 눈보라 — 가장자리 성에 보이고 가운데 또렷, 오류 0.
### 11/25 05시 v178 — 괴물 처치 때 3D 금화가 땅에 튕겼다 빨려듦
- 무엇을: 괴물을 쓰러뜨리면 몸에서 금빛 동전이 빙글빙글 돌며 튀어나와 땅에 "찰랑" 한두 번 튕기고, 1초쯤 뒤 휘어 날아와 내게 쏙(반짝). 상자·현상금 같은 보상 금화도 내 둘레에서 분수처럼 튀었다 들어옴. 앞면이 정면을 볼 때·튕길 때 반짝, 테두리는 진한 구릿빛.
- 어디를: 새 파일 04zzzv-coin3d.js COIN3D — COINFLY.burst 감싸기(화면 위 금화 칸 동전 v65 그대로). InstancedMesh 1개(재질 2: 앞뒷면·테두리, 금화 있을 때만 그리기 +2), Phong + 은은한 자체 빛, PointLight 없음, 절약 모드 최대 6개. 배운 것: 밝은 금색(1,.8,.25)+강한 자체 빛은 눈밭 화면에서 크림색으로 바램 → 진한 금(1,.66,.1)+약한 자체 빛+구릿빛 테두리.
- 확인: 844×390 비프로스트 눈밭 낮·밤 둘 다 금화 또렷(파란 경험치 구슬과 같이), 오류 0.
### 11/25 05시 v177 — 인도 들판 한낮 아지랑이
- 무엇을: 인도 들판 맑은 한낮(해가 높을 때)에 내 둘레 3~13m 땅 여기저기서 투명한 노란 열기 기둥과 구불구불한 주황 열기 줄 2~3가닥이 위로 흔들리며 피어올랐다 사라짐(3~5초마다 자리 바꿈). 바람 날은 비스듬히 빠르게. 노을·밤·비·수도·미궁 등에선 없음.
- 어디를: 새 파일 04zzzu-haze.js HAZE — ATMO.tick 감싸기, Points 1묶음(그리기 +1, 높음만), 움직임은 셰이더, PointLight 없음. 배운 것: 먼 둘레 원통(신기루 띠) 방식은 내려다보는 카메라에선 땅에 그린 동그라미처럼 보이고 흰 땅에 묻혀 안 보임 → 가까운 곳 만화식 열기 줄이 훨씬 또렷.
- 확인: 844×390 연꽃 호수 한낮 켜기·끄기 비교 — 주황 열기 줄 또렷, 오류 0.
### 11/25 02시 v176 — 장소·NPC 이름표 아이콘이 금빛 메달로 둥실
- 무엇을: 「⚔️ 발할라 결투장」「🪜 하늘 탑」「🐴 목마 숨바꼭질」처럼 그림으로 시작하는 이름표의 그림을 금테 두른 동그란 금빛 메달 안에 넣고 천천히 위아래 둥실·갸웃. 16m→6m 다가가면 메달이 1.4배까지 커지고 금빛 테두리 빛. 「❗」로 시작하는 이야기 전령은 빨간 메달에 흰 느낌표.
- 어디를: 새 파일 04zzzt-lblicon.js LBLIC — placeLabel 감싸기(글 바뀔 때만 고쳐 씀), 움직임은 XTICK 에서 보이는 메달만(절약 모드 3장에 1번), CSS 무한 애니메이션 없음, 그리기 0. 배운 것: `.q` 는 임무 칸 전역 클래스(!important 배경)라 빨간 메달은 `.lq` 로.
- 확인: 844×390 발할라 궁 — 결투장·하늘 탑·헤임달 메달 또렷, 이름표 10개에 붙음, 오류 0.
### 11/25 02시 v175 — 괴물 처치 때 3D 경험치 구슬이 통통 튀다 내게 빨려듦
- 무엇을: 괴물이 쓰러지면 몸에서 파란·하늘·보랏빛 빛 구슬(보통 6~8개, 보스 더 많이)이 사방으로 톡 튀어나와 땅에 한두 번 통통 튀고, 0.8~1초 뒤 휘어 날아와 내 가슴으로 쏙 들어감(하얗게 반짝이며 작아짐). 화면 위 경험치 바로 가는 v98 구슬은 그대로.
- 어디를: 새 파일 04zzzs-xporb.js XPORB — XPFLY.burst 를 감싸서 함께 생김. 알맹이+빛무리 InstancedMesh 2개(구슬 있을 때만 +2 그리기), PointLight 없음, 절약 모드 최대 6개. 배운 것: 더하기(Additive) 빛은 흰 눈밭에서 하얗게 묻혀 안 보임 → 보통 섞기로. 목표 높이는 P.gy 말고 player.position.y(높은 곳 위에 설 때 P.y 가 절대 높이).
- 확인: 844×390 아스가르드 눈밭·올림푸스 비 오는 언덕 둘 다 구슬 또렷, 오류 0.
### 11/24 20시 v174 — 폭풍 날 먼 하늘 구름 속 번개
- 무엇을: 폭풍이 오면 2~5초마다 먼 하늘 구름 속이 두세 번 깜빡이며 하얗고 보랏빛으로 밝아짐, 1~3초 뒤 멀리서 낮은 우르릉 천둥. 큰 번개(땅 번개 칠 때)는 보이는 쪽 하늘에 더 밝게, 올려다보면 구름에서 갈라져 내려오는 가는 번개 줄기도 잠깐.
- 어디를: 새 파일 04zzzr-skybolt.js SKYBOLT — 03ja 하늘 구름 셰이더 안에 몇 줄(밝기 0이면 건너뜀), XTICK 에서 깜빡임 시간표. 그리기·폴리곤 그대로(들판 그리기 15), PointLight 없음. 배운 것: 지평선 둘레 3D 구름 덩어리가 하늘 아래쪽을 가려 번개는 높이 .05~.13 하늘에 띄워야 보통 화면 위 띠에 보임.
- 확인: 844×390 올리브 언덕 폭풍에서 켜기·끄기 비교 — 화면 위 하늘이 번쩍 밝아짐 또렷, 20초 동안 깜빡임 여러 번, 오류 0.
### 11/24 20시 v173 — 가방 창 3D 무기 미리보기 받침대
- 무엇을: 가방(장비 탭) 맨 위에 지금 낀 무기가 등급 색 빛기둥·빛 고리가 있는 돌 받침대 위에서 비스듬히 천천히 돌며 둥실 뜸(희귀 이상은 반짝 가루 올라감). 가방 속 다른 무기 줄을 누르면 그 무기로 바뀌고 줄에 금테.
- 어디를: 새 파일 06h-wpview.js WPVIEW — showBag 감싸기, 작은 캔버스(112px) 하나를 처음 열 때만 만들고 다시 씀, 창 닫히면 그리기 멈춤, 절약 모드 초당 20장. 빛은 반구+방향 2개(PointLight 없음).
- 확인: 844×390 발할라 궁에서 궁니르(영웅)·묠니르(신화) 바꿔 보기 — 처음엔 너무 하얗게 번져 밝기·빛 줄임, 오류 0.
### 11/24 11시 v172 — 비 오는 날 빗방울 동심원·발밑 물튀김
- 무엇을: 비·폭풍·황금비가 오면 내 둘레 10m 땅·물 위에 빗방울 떨어진 자리마다 작은 물결 고리가 톡톡 퍼짐(폭풍 1.5배, 황금비는 금빛), 걷거나 달리면 발 닿는 자리마다 조금 큰 물튀김 고리.
- 어디를: 새 파일 04zzzq-rainsplash.js RAINSPL — 고리 InstancedMesh 1개(높음 44·낮음 22개, 비 올 때만 보임), 물 위면 물 높이에. 미궁·집 안 제외. PointLight 없음.
- 확인: 844×390 에덴 생명의 들판에서 비 켜고 걸음 — 땅에 작은 고리 여럿·발밑 고리 또렷, 그리기 249, 오류 0.
### 11/24 11시 v171 — 거대 보스 쓰러질 때 슬로·무너짐·금빛 폭발
- 무엇을: 주간 거대 보스 체력이 0이 되면(80m 안) 약 2초 동안 세상이 느려지고 영화 띠 → 보스가 하얗게 깜빡이며 옆으로 쓰러져 땅속으로 가라앉음 → 금빛 고리 세 번 → 큰 금빛 폭발과 세계 색·금빛 조각이 튀어 떨어짐 → 그 뒤 원래 보상 창. 전엔 그냥 사라졌음.
- 어디를: 새 파일 04zzzp-titanfall.js TFALL — titanDefeated 바깥에서 감쌈(04zt 뽑기권 보상 그대로, 보상·저장은 연출 끝에 원래 함수로), KILLCAM 슬로 재사용, 조각은 InstancedMesh 1개(절약 28·낮음 18개). PointLight 없음.
- 확인: 844×390 세계의 중심에서 TB.mine=120만으로 쓰러뜨림 — 하얗게 기울며 가라앉고 금빛 고리, 보상 창 정상, 뽑기권 보상 그대로, 오류 0.
### 11/24 02시 v170 — 아스가르드 밤 오로라 빛이 눈밭에 비침
- 무엇을: 아스가르드 들판 밤에 하늘 오로라가 진할수록 내 둘레(반지름 34m) 눈밭에 청록·초록·보라 빛 띠가 커튼처럼 천천히 흘러가며 물듦, 가장자리는 스르르 흐려짐. 낮·눈보라·다른 세계·수도·미궁에선 안 보임. 그래픽 「높음」만.
- 어디를: 새 파일 03ee-aurground.js AURG — ATMO.tick 감싸기, 땅 높이 따라 휜 격자 판 1장(26칸, 4m 넘게 움직일 때만 높이 다시 맞춤) + '미리 곱한 반투명' 섞기(흰 눈에서도 보임). 그리기 +1, PointLight 없음.
- 확인: 844×390 요툰하임 길목 밤(시계 돌림)·눈에서 켜기·끄기 비교 — 청록 띠 또렷, 너무 진해 최대 진하기 .5→.42 로 낮춤, 오류 0.
### 11/24 02시 v169 — 친구 이름표 옆 작은 얼굴 초상
- 무엇을: 30m 안 가장 가까운 친구 2명의 이름표 맨 앞에 그 친구 3D 캐릭터 얼굴을 찍은 동그란 초상이 붙음(같은 편 금빛 고리, 다른 편 붉은 고리 + 세계 색). 세 번째부터는 초상 없이 문장 배지만.
- 어디를: 새 파일 04zzzo-peerpor.js — 내 초상(04zz)처럼 화면 구석에 그 친구 몸만(층 8, 안개·하늘 없이) 그려 64px 로 복사 → jpeg 글자로 <img>. 처음 가까워질 때·모습 바뀔 때 + 6초마다 한 명(절약 20초), 창 열림 땐 안 찍음. 05-net.js 그대로.
- 확인: 844×390 발할라 궁에서 가짜 친구 3명(net.recv) — 2명 이름표에 얼굴 또렷, 1명은 배지만, 오류 0.
### 11/23 20시 v168 — 수도 광장 밤 불빛 웅덩이
- 무엇을: 해가 지면 네 수도의 가로등 10개 발밑·시장 노점 3곳·가운데 분수 둘레 바닥에 세계 색이 섞인 따뜻한 주황 빛 원이 서서히 켜지고 촛불처럼 살짝 일렁임, 가로등 머리엔 부드러운 빛무리(가까우면 흐려져 화면 덮지 않음). 낮이 되면 스르르 꺼짐.
- 어디를: 새 파일 04zzzn-lampglow.js LAMPGLOW — 바닥 판 묶음 Mesh 1개 + 빛무리 Points 1개(밤·수도 110m 안일 때만 → 그리기 +2), 하얀 눈밭에서도 보이게 더하기 대신 '미리 곱한 반투명' 섞기. PointLight 없음. 배운 것: GLSL smoothstep(큰 값, 작은 값) 거꾸로 쓰면 swiftshader 에서 안 그려짐 → 1.-smoothstep(작은,큰).
- 확인: 844×390 발할라 궁 밤(시계 돌림)에서 켜기·끄기 비교 — 광장 가장자리 가로등 발밑·노점에 주황 빛 원 또렷, 올림푸스 신전도 오류 0.
### 11/23 20시 v167 — 공격 버튼 연타 콤보 불꽃 고리
- 무엇을: 공격이 괴물에 맞을 때마다 콤보가 오르고(1.4초 안 때리면 사라짐) 3연타부터 공격 버튼 둘레에 톱니 불꽃 고리가 돌며 타오름 + 위에 「×N」 배지 톡 — 3~4 주황 불꽃, 5~9 푸른 흰 불꽃, 10 이상 보라·금 무지개 불꽃. 단계 오를 때 '화륵' 소리·퍼지는 빛 고리.
- 어디를: 새 파일 04zzzm-combo.js ATKCMB — attack·damageMob 를 감싸 맞았는지만 봄(규칙·데미지 그대로), 버튼 안 <i> 2개, 도는 건 XTICK 에서 transform 만(CSS 무한 애니메이션 없음). CSS 는 01-head.html.
- 확인: 844×390 요툰하임 길목 눈밭에서 6연타(푸른 불꽃 ×6)·11연타(무지개 ×11) 찍음 — 또렷, 오류 0.
### 11/23 08시 v166 — 올림푸스 밤하늘 별자리
- 무엇을: 올림푸스 들판 맑은 밤에 화면 위쪽 하늘에 별이 하나씩 반짝 켜지고(십자 반짝) 별 사이 빛줄기가 금빛 머리를 달고 차례로 그어져 별자리 완성(국자·카시오페이아·백조·오리온 차례로) → "띠링" 세 음, 아래에 「✦ 오리온자리 ✦」 같은 이름이 떠오르고 9초 뒤 스르르, 5~10초 뒤 다음 별자리.
- 어디를: 새 파일 03mb-constel.js CONSTEL — NIGHTFX.tick 감싸기(03ma 나비와 같은 방식), 하늘 판 1장 셰이더(더하기 섞기·안개 없음, 보일 때만 그리기 1번) + 이름 글씨 div 1개. 비·눈·폭풍·미궁·집·수도·낮엔 안 나옴. PointLight 없음.
- 확인: 844×390 올리브 언덕 밤(시계 돌림·맑음)에서 백조자리·오리온자리 찍음 — 처음엔 가늘어 별·줄 굵기와 크기 키움 → 또렷, 오류 0.
### 11/23 08시 v165 — 기술 범위 안 괴물 발밑에 금빛 표적
- 무엇을: 기술 버튼을 꾹 눌러 범위가 보이는 동안, 그 범위(원·띠·부채꼴·착지 원)에 들어온 괴물 발밑에 금빛 네 귀퉁이 꺾쇠(검은 테·천천히 돌며 반짝) + 기술 색 끊긴 고리가 톡 튀어나옴(들어올 때 작은 '띵' 소리, 나가면 스르르). 치유·보호막·함께·소환·분노 기술은 표적 없음.
- 어디를: 06g-skrange.js 에 tickTg·inside 추가 — 표적 묶음 InstancedMesh 1개(최대 10, 누를 때만 그리기 1번 더), PointLight 없음, 기술 규칙 그대로.
- 확인: 844×390 발할라 궁·요툰하임 길목에서 서리 숨결(원)·천둥의 망치(띠) — 처음엔 괴물 몸에 가려 안 보여 크기 키우고 금빛·검은 테로 바꿈 → 눈밭에서도 또렷, 오류 0.
### 11/23 02시 v164 — 기술 버튼 꾹 누르면 바닥에 기술 범위
- 무엇을: 기술 버튼을 0.28초 넘게 누르고 있으면(쿨타임 중에도) 발밑에 기술 색으로 닿는 범위가 그려짐 — 둘레 기술은 원(안쪽으로 퍼지는 물결·눈금), 앞으로 쏘는 기술은 긴 띠 + 앞으로 흐르는 화살 무늬, 부채꼴 투척은 부채꼴, 궁니르·도약은 앞쪽 착지 원 + 화살 길. 쿨타임 중이면 둘레 빛이 시계방향으로 차오르고 다 차면 하얗게 반짝·띵. 손 떼면 사라짐.
- 어디를: 새 파일 06g-skrange.js — 버튼에 pointerdown/up 만 덧붙임(sklPress·useSkill·쿨타임 그대로). 바닥 판 1장 셰이더, 누를 때만 그리기 1번, PointLight 없음. 눈밭에서 묻혀서 안쪽은 기술 색을 진하게(col²), 테두리 굵게·바깥 어두운 테.
- 확인: 844×390 요툰하임 길목 눈밭에서 서리 숨결(원·쿨타임 차오름)·천둥의 망치(띠·화살 무늬)·발키리의 창(부채꼴) 찍음 — 처음엔 하얀 눈에 묻혀 두 번 진하게 고침 → 또렷, 오류 0.
### 11/23 02시 v163 — 인도 연못에 저녁이면 꽃등불(디야)이 둥실
- 무엇을: 해가 기울면 인도 땅 가까운 연못·호수 위에 흙 그릇 등불 6~10개가 금잔화(주황·노랑·분홍) 꽃잎 고리를 두르고 천천히 맴돌며 떠다님. 불꽃은 물방울 모양으로 일렁이고 하얀 심지, 물 위엔 주황 빛 번짐. 낮이면 스르르 사라짐.
- 어디를: 새 파일 04zzzl-diya.js — FJUMP(04zzza) 물 목록을 보기만 해서 인도(fishRealmAt=2) 물 중 가까운 곳을 고름. 그릇·꽃고리 InstancedMesh 2 + 불꽃·빛 Points 1 = 그리기 3번(보일 때만), PointLight 없음. 처음엔 PWR 가 작은 물체로 보고 숨겨서 noLod·cullR=-1.
- 확인: 844×390 황금 사원 연꽃 연못(저녁으로 시계 돌림) — 처음엔 너무 작고 가운데 몰려 그릇 1.9배·맴도는 반지름 넓힘 → 주황 등불·불꽃 또렷, 오류 0.
### 11/20 20시 v162 — 괴물 이름표 앞 세계·종류 방패 문장
- 무엇을: 괴물 이름표 레벨 앞에 작은 방패 — 사는 세계 색(에덴 금빛·아스가르드 하늘·인도 주황·올림푸스 파랑, 모르면 잿빛) 안에 종류 표시(🐾 짐승·🗿 거인·💀 망령·😈 마귀·🕊 날개족). 정예는 금테, 지역 보스는 두꺼운 금테+금빛 번짐, 세계 보스는 보라 테+보라 번짐.
- 어디를: 03x-mobtag.js mobTag·mobBadge(세계는 REALMS 괴물 목록에서 이름으로 찾아 괴물마다 한 번만 기억), 01-head.html .mbdg(CSS clip-path 방패, 애니메이션 없음). 그리기 호출 0.
- 확인: 844×390 요툰하임 길목에서 서리 늑대·정예 늑대 이름표 방패 또렷, 네 세계·보스·세계 보스 이름표를 모아 찍어 색·테 구분 확인, 오류 0.
### 11/20 20시 v161 — 길에서 줍기 ✨가 빙글 도는 보석으로
- 무엇을: 길에 생기는 줍기 ✨가 하얀 빛 공(눈밭에선 하얗게 뭉개짐) → 각진 보석(면마다 빛이 달라 반짝)이 빙글 돌며 둥실, 2.6초마다 톡 커지며 반짝. 발밑에 진한 그림자 원(보석이 올라가면 작아짐), 높음 그래픽은 작은 조각 2개가 둘레를 돎. 함정도 같은 모습이라 비밀 그대로.
- 어디를: 새 파일 04zzzk-pkgem.js — PK 목록을 보기만 하고 모습만 덧붙임(줍기 규칙·저장 그대로). 아이템당 그리기 2~4번, 최대 3개, PointLight 없음, 안개 안 받게(fog:false)해 색이 또렷.
- 확인: 844×390 요툰하임 길목(눈밭)·생명의 들판 — 처음엔 작고 하얗게 묻혀 크기 1.4배·채도 올림·안개 끔 → 노랑·하늘색 보석과 그림자 원 또렷, 오류 0.
### 11/20 11시 v160 — 친구 이름표 옆 세계 문장 배지
- 무엇을: 함께하는 친구 이름 앞에 작은 방패 문장 — 세계 색 그라데이션 안에 ✝·ᛟ·ॐ·⚡, 아래 계급 별 점(5단계 넘으면 숫자 딱지). 같은 편 금빛 테·다른 편 붉은 테, 높은 계급은 테가 빛남.
- 어디를: 새 파일 04zzzj-peerbadge.js — placeLabel 을 감싸 친구 이름표 글자에만 끼움(05-net.js·메시지 형식 그대로), 01-head.html .pbdg(CSS clip-path 방패, 애니메이션 없음). 그리기 호출 0.
- 확인: 844×390 요툰하임 길목에서 가짜 친구 3명(아스가르드·인도·에덴, 계급 3·6·7)을 net.recv 로 넣음 — 세 이름표에 문장 또렷, 처음엔 작아서 22×25로 키우고 숫자 딱지 오른쪽으로 비킴, 오류 0.
### 11/20 11시 v159 — 에덴 들판 햇살 속 금빛 빛가루
- 무엇을: 에덴 들판 맑은 낮에 무릎~머리 높이로 금빛 빛가루가 천천히 피어오르며 반짝반짝 깜빡임. 4개 중 1개는 십자 별빛이 번쩍, 노을엔 주황빛, 비·눈·안개·밤엔 사라짐.
- 어디를: 새 파일 03ed-sundust.js SUNDUST — ATMO.tick 감싸기, Points 1묶음(그리기 1번, 움직임·깜빡임 셰이더), 높음 90·절약 60·낮음 36개. 수도·미궁·집 안·죽었을 땐 숨음.
- 확인: 844×390 생명의 들판 켜고/끄고 비교 — 처음엔 더하기 섞기라 하얀 땅에 묻혀 안 보임 → 호박색 테+밝은 속·크기 키워 또렷, 오류 0.
### 11/19 23시 v158 — 올림푸스 들판에 땅 가까이 흘러가는 구름 조각
- 무엇을: 올림푸스 들판에서 무릎~어깨 높이로 뭉게구름 조각(윗면 밝고 아랫면 푸른 그늘)이 천천히 흘러감. 바람 날엔 빠르고 길게 늘어지고, 폭풍·비엔 회색, 노을·밤엔 주황·남색으로 물듦. 카메라 바로 앞은 흐려져 안 가림.
- 어디를: 새 파일 03ec-mist.js MIST — ATMO.tick 감싸기, Points 1묶음(그리기 1번, 움직임·모양 셰이더), 높음 22·절약 16·낮음 12개. 수도·미궁·집 안·죽었을 땐 숨음.
- 확인: 844×390 올림푸스 올리브 언덕 맑은 날·바람 날 켜고/끄고 비교 — 처음엔 너무 크고 흐려서 안개처럼 뿌옜음 → 작고 진하게·아랫면 그늘 넣어 구름 모양 또렷, 오류 0.

### 11/19 23시 v157 — 내 체력바: 깎인 만큼 하얀 잔상 + 크게 맞으면 칸 흔들림
- 무엇을: 맞으면 깎인 부분이 하얀 크림색 잔상으로 0.45초 남았다 스르륵 줄어듦. 최대 체력 8% 넘게 한 번에 깎이면 체력 칸이 덜덜 흔들리고 빨간 테 빛·숫자 톡 튐. 물약·회복 땐 초록 빛이 바를 쓱 훑음.
- 어디를: 새 파일 04zzzi-hudhp.js HUDHP — XTICK 에서 P.hp 읽기만, #hpBar 뒤에 잔상 <s> 하나 끼움(DOM 1번만), CSS 애니메이션 한 번만.
- 확인: 844×390 아스가르드 발할라 궁에서 hurtPlayer(30%) — 오른쪽 하얀 잔상·빨간 테 또렷, 물약 때 초록 훑기, 오류 0. (처음엔 잔상을 주황으로 했더니 빨간 바와 안 구분돼 크림색으로 바꿈)

### 11/19 11시 v156 — 친구가 기술 쓰면 머리 옆에 기술 이름 말풍선
- 무엇을: 함께하는 친구가 기술을 쓰면 그 친구 머리 옆에 「⚡ 아그니의 불꽃」처럼 아이콘+기술 이름 말풍선이 톡 튀어나와 위로 떠오르다 1.6초 뒤 사라짐. 테두리·빛은 기술 색, 같은 편은 보라 바탕·다른 편은 붉은 바탕, 궁극기는 금빛 딱지.
- 어디를: 새 파일 04zzzh-peerskl.js PEERSKL — comboRecv 를 감싸 원래 오던 "sk" 메시지를 볼 때만 띄움(메시지 형식·합체 규칙 그대로), 친구마다 DOM 1개 돌려씀, 45걸음 안·화면 안만. 01-head.html .pskl(꼬리 달린 말풍선, 애니메이션 한 번).
- 확인: 844×390 요툰하임 길목에서 가짜 친구 2명(같은 편·다른 편)을 net.recv 로 넣고 기술 신호 보냄 — 두 머리 옆에 말풍선 또렷, 1.5초 뒤 숨음, 오류 0.

### 11/19 11시 v155 — 인도·에덴 들판에 바람 타고 날리는 꽃잎·민들레 씨
- 무엇을: 맑은 낮 인도 들판엔 분홍·자주·금잔화 주황 꽃잎이, 에덴 들판엔 노랑·분홍 꽃잎과 솜털 민들레 씨가 무릎~머리 높이로 바람 따라 빙글빙글 뒤집히며 날아감. 바람 부는 날엔 더 빨리, 비·밤·수도 안에선 숨음.
- 어디를: 새 파일 03eb-petals.js PETALS — ATMO.tick 감싸기, Points 1묶음(그리기 1번)이고 움직임·모양·뒤집힘은 셰이더가 함(매 장 CPU 계산 없음). 높음 64·절약 44·낮음 28개.
- 확인: 844×390 인도 연꽃 호수·에덴 생명의 들판 낮에 찍어 봄 — 캐릭터 둘레로 꽃잎이 또렷이 보임(처음엔 너무 작고 에덴 흰 꽃잎이 땅에 묻혀 크기 키우고 노랑·분홍으로 바꿈), 그리기 호출 15, 오류 0.


### 11/19 02시 v154 — 금화·아이템·물약 얻으면 오른쪽에 획득 알림 줄
- 무엇을: 상업 MMO 처럼 기술 버튼 왼쪽에 「G +77 금화」「⚔️ 궁니르 조각(등급 색)」「🧪 물약 +1」 줄이 오른쪽에서 스르륵 들어와 쌓였다가 2.6초 뒤 사라짐. 금화는 1.4초 안에 또 얻으면 숫자만 늘며 톡 튐, 희귀 이상은 반짝 띠가 한 번 지나감. 최대 4줄.
- 어디를: 새 파일 04zzzg-lootfeed.js LOOTFEED — XTICK 에서 금화·가방·물약 숫자를 비교만(얻는 규칙·저장 그대로). 창(상점 등)이 열려 있으면 건너뜀. CSS 애니메이션은 한 번만.
- 확인: 844×390 가로(아스가르드)·세로(인도)에서 금화 2번·아이템 2개·물약 1개 넣어 4줄 쌓이고 4초 뒤 사라지는 것 확인, 확대 버튼과 안 겹치게 아래로 내림, 오류 0.

### 11/19 02시 v153 — 괴물이 때릴 때 빨간 반달 궤적(할퀴기)
- 무엇을: 괴물이 휘두르는 순간 몸 앞에 빨간 초승달이 휙 지나가며 머리는 주황·하얗게, 꼬리는 스르륵 사라짐. 칠 때마다 왼쪽·오른쪽 번갈아 비스듬히. 보스는 크고 검붉게 + 금빛 심.
- 어디를: 새 파일 03ka-mobarc.js MOBARC — WARN.tick·WARN.end 를 감싸 lunge 가 막 걸린 괴물에 반달 1개(공유 도형, 재질 최대 4·절약 2). 처음엔 바닥에 눕혀 봤는데 카메라에서 얇은 선으로만 보여 → 카메라를 바라보게 세우고 몸에 안 가려지게 함. 공격 시간·피해 그대로.
- 확인: 844×390 요툰하임·인도 들판에서 괴물 2마리 휘두르기 장면 찍어 봄 — 괴물 양옆에 빨간 할퀴기 반달 또렷, 오류 0.

### 11/19 02시 v152 — 나무·건물 뒤에 가려지면 내 캐릭터 실루엣이 하늘빛으로 비쳐 보임
- 무엇을: 상업용 게임처럼 내 캐릭터가 뭔가에 가려지면 가려진 부분만 하늘빛 반투명 윤곽(위아래로 천천히 흐르는 줄무늬)이 보여서 내가 어디 있는지 안 잃어버림.
- 어디를: 새 파일 04zzzf-xray.js XRAY — 몸(SkinnedMesh)마다 같은 뼈를 쓰는 실루엣 몸을 붙이고 '더 먼 깊이'에서만 그림. 내 몸은 renderOrder 10 으로 실루엣 뒤에 그려 얼굴·팔끼리 겹친 곳엔 안 생김(처음 시도 땐 얼굴이 푸르게 비쳐 고침). 그리기 호출 +7 정도, 무기 제외.
- 확인: 844×390 아스가르드·올림푸스 수도에서 벽 뒤 켬·끔 비교 — 가려진 몸만 또렷이 보이고 안 가려졌을 땐 그대로, 오류 0.

### 11/19 02시 v151 — 달릴 때 몸 숙이기·도는 쪽으로 기울기·멈출 때 반동
- 무엇을: 달리면 몸이 앞으로 살짝 숙여지고, 방향을 홱 틀면 도는 쪽으로 몸이 기울고(오토바이처럼), 달리다 멈추면 앞으로 쏠렸다 버티며 제자리.
- 어디를: 새 파일 04zzze-lean.js LEAN — tickMixers 를 감싸 hips·spine 뼈에 살짝 더함(IDLEFX 와 같은 방식). 공격·점프 중엔 약하게, 탈것·죽음·창 열림이면 끔. 위치·속도·규칙 그대로.
- 확인: 844×390 아스가르드에서 달리기·왼쪽으로 틀기·멈추기 — 머리가 앞(+0.23)·도는 쪽(+0.26)으로 기우는 것 숫자·화면으로 확인, 오류 0.

### 11/18 20시 v150 — 미니맵·세계 지도에 떨어진 줍기 보석 구슬 + 보물 지도 자리 금테 보물상자
- 무엇을: 길에 떨어진 반짝이 줍기는 그 빛 색 보석 구슬(✦)로 둥실 커졌다 작아지고, 보물 지도로 생긴 보물 자리는 빨간 X 위 작은 보물상자 + 금빛 맥박 고리.
- 어디를: 새 파일 04zzzd-mmloot.js MMLOOT — MAP_X 로 PK.list·PK.tm 을 그림(아이콘은 색마다 한 번만 캔버스에 그려 돌려씀). 줍기·보물 규칙 그대로.
- 확인: 844×390 요툰하임 길목에서 줍기 3개·보물 지도 만들어 미니맵·세계 지도 둘 다 찍어 봄, 오류 0.

### 11/18 20시 v149 — 내 캐릭터가 가만히 서 있으면 숨쉬고 두리번거리고 손 인사
- 무엇을: 서 있으면 가슴이 천천히 오르내리며 숨쉬기, 4초 넘게 서 있으면 7~10초마다 고개를 왼쪽·오른쪽으로 두리번(몸도 살짝)·세 번째마다 손 인사(Interact 동작).
- 어디를: 새 파일 04zzzc-idle.js IDLEFX — tickMixers 를 감싸 믹서가 뼈를 움직인 뒤 head·chest 뼈에 살짝 더함. 움직이기·공격·점프·죽음·탈것·창 열림이면 바로 멈춤. 뼈 2개 회전만이라 부담 없음.
- 확인: 844×390 아스가르드에서 가까이 카메라로 왼쪽/오른쪽 두리번·인사 장면 찍어 봄, 오류 0.

### 11/18 11시 v148 — 미니맵 괴물이 빨간 점 → 작은 해골 아이콘(정예는 금빛 뿔 해골, 쫓아오면 붉게 깜빡)
- 무엇을: 미니맵의 작은 빨간 점을 귀여운 해골 아이콘으로. 정예는 금빛 뿔 해골로 크게, 나를 쫓아오는 괴물은 붉은 맥박 빛, 보스 왕관 핀 뒤엔 금빛 맥박.
- 어디를: 04f-map.js mmIcon(해골 그림을 한 번만 그려 두고 drawImage 로 돌려씀) · drawMinimap 괴물 줄. 큰 세계 지도에도 같이 보임.
- 확인: 844×390 아스가르드 들판에 일반·정예·보스 띄워 미니맵·세계 지도 둘 다 확인, 오류 0. 3D 그리기 호출 변화 없음.

### 11/18 11시 v147 — 보스 쓰러뜨리면 「✦ 토벌 성공! ✦」 금빛 승리 배너 + 별 폭죽
- 무엇을: 보스를 잡으면 밋밋한 「○○ 처치!」 글씨 대신, 느린 화면이 끝날 무렵 화면 위쪽에 금빛 큰 글씨가 쾅 내려앉고 별 조각이 사방으로 튀며 빛줄기가 한 번 쓱 지나감. 아래에 보스 이름·보상 줄.
- 어디를: 새 06f-victory.js(killMob·toast 감싸기, 보스 처치 토스트만 바꿈 — 시련·거대 보스 제외) · 01-head.html #vict(CSS 한 번짜리, 무한 애니메이션 없음).
- 확인: 844×390 아스가르드에서 보스 처치 → 배너·보상 줄 또렷, 오류 0. 그리기 호출 0.

### 11/17 20시 (v147 시도) — 눈밭 반짝이 ❌ 되돌림
- 무엇을: 아스가르드 눈 땅에 작은 눈 결정이 햇빛에 반짝이게 하려 했으나 시간 안에 화면에서 반짝이가 보이지 않아 되돌림(게임엔 안 들어감).
- 어디를: 04zzzc-snowglint.js(지움). 배운 것은 후보 표 #102 에 적어 둠.
- 확인: 844×390 아스가르드 들판 켬·끔 비교 — 차이 없음 → 되돌림, v146 그대로.

### 11/17 20시 v146 — 신수가 공격하면 발밑 작은 마법진 · 4번째마다 「✦ 신수 일격 ✦」 띠
- 무엇을: 함께하는 신수가 괴물을 칠 때마다 발밑에 신수 색 마법진이 빙글 돌고 맞은 괴물 자리에 빛이 톡. 네 번째 공격마다 큰 마법진 + 충격파 고리 + 신수 머리 위에 「✦ 아기 그리핀 일격 ✦」 금빛 띠가 톡 커졌다 위로 떠오르며 사라지고 맑은 "띵딩" 소리. 피해·공격 간격 그대로.
- 어디를: 새 04zzzb-petfx.js PETFX2(tickPets 감싸기 — 공격 시계가 새로 걸린 순간만, SFX.runeAt·glow·shock), 01-head.html #petstrike(DOM 1개, 일격 때만 화면 위치 계산, CSS 애니메이션 한 번). 절약 모드는 큰 일격 때만 마법진.
- 확인: 844×390 아스가르드·인도에서 신수 공격 4번 돌려 띠 스크린샷, 오류 0.

### 11/17 11시 v145 — 상자 뚜껑이 열리면 부채꼴 빛줄기 + 위로 솟는 별 반짝이
- 무엇을: 보물상자가 열리는 순간 상자 입에서 등급 색 빛줄기 6~9가닥이 부채꼴로 뻗어 천천히 돌며 일렁이고, 별 모양 반짝이 가루가 위로 둥실 솟아 흔들리다 사라짐. 밝은 낮(눈밭)엔 진한 색으로, 밤엔 빛나게.
- 어디를: 03h-loot.js rays()·glitter() — LOOT.drop 의 뚜껑 열림 순간에 붙임. 빛줄기는 그림 1장 공유 평면, 반짝이는 Points 1개. PointLight 없음, 보상·확률 그대로.
- 확인: 844×390 아스가르드 낮(신화)·밤(영웅) 상자 열림 스크린샷, 오류 0.

### 11/17 11시 v144 — 들판에 키 큰 풀 덤불 + 걸으면 풀이 몸 쪽에서 옆으로 눕기
- 무엇을: 에덴·인도·올림푸스 들판 곳곳에 잎 5장짜리 키 큰 풀 덤불이 모여 남. 그 안을 걸으면 내 몸 둘레 풀이 바깥으로 눕고, 지나온 자리는 천천히 다시 일어남(점프·탈것 위에선 안 누움).
- 어디를: 03b-visual.js — sway 셰이더 project_vertex 에 GRASSP(내 위치·조금 전 위치 vec4 2개)만 넘김, field() 에 clump(한 군데 18개씩 모아 심기), 덤불은 같은 풀 재질 방식·거리 고르기(VEG) 그대로. 그리기 세계당 +1.
- 확인: 844×390 에덴 들판 덤불 속 눕기 켬/끔 비교 스크린샷, 오류 0.

### 11/17 05시 v143 — 호수·연못에서 물고기가 톡 뛰어올랐다 첨벙
- 무엇을: 물가 35m 안에 있으면 몇 초마다 물고기가 활처럼 뛰어올라 몸을 비틀며 반짝이고 쏙 들어감. 나갈 때·들어갈 때 물방울이 튀고 물결 고리 두 겹 + 가까우면 퐁당 소리. 세계마다 물고기 색이 다름.
- 어디를: 새 파일 04zzza-fishjump.js FJUMP(XTICK) — 보이는 물(WATER)만 찾음(숨은 집·미궁 물 빼기), 물고기 1·고리 2·물방울 Points 1, 보일 때만. PointLight 없음, 낚시 규칙 그대로.
- 확인: 844×390 인도·아스가르드 연못에서 뛰어오른 물고기·물방울·고리 스크린샷, 오류 0.

### 11/17 05시 v142 — 보스·정예 마무리 일격: 느린 화면 + 줌인 + 영화 띠
- 무엇을: 보스·정예를 쓰러뜨리는 순간 세상이 0.3~0.5초 느려지고(보스 0.28배·정예 0.45배) 카메라가 쓰러지는 괴물 쪽으로 살짝 다가감. 보스는 위아래 검은 영화 띠 + 쿵 울림 + 금빛 번쩍. 1.5초 안엔 다시 안 나옴.
- 어디를: 새 파일 06e-killcam.js KILLCAM — HITF.die·update 를 감쌈(카메라 fov·위치는 다음 프레임에 되돌림), 01-head.html #kcBars CSS. 그리기 0.
- 확인: 844×390 보스 처치 직후 fov 52→47·영화 띠 켜짐 스크린샷, 2초 뒤 원래대로, 오류 0.

### 11/17 02시 v141 — 맑은 낮 들판에 팔랑팔랑 나비
- 무엇을: 맑은 낮이면 내 둘레에 나비 10~18마리가 날갯짓하며 이리저리 떠다님(에덴 금빛·주황, 아스가르드 얼음빛·파랑, 인도 분홍·보라, 올림푸스 하늘·흰빛). 해가 지면 사라지고 밤엔 반딧불 차례. 비·눈·폭풍 땐 숨음.
- 어디를: 새 파일 03ma-butterfly.js BFLY — Points 1묶음(그리기 +1), 날개 모양·하얀 점 무늬·날갯짓을 셰이더가 그림, NIGHTFX.tick 을 감싸 같이 돎. PointLight 없음.
- 확인: 844×390 에덴 들판·아스가르드 눈밭 한낮 스크린샷(눈밭에서도 또렷), 밤으로 돌리면 꺼짐, 그리기 호출 348(높음), 오류 0.

### 11/17 02시 v140 — 괴물이 맞은 방향으로 납작 찌그러졌다 튕겨 돌아옴
- 무엇을: 괴물을 때리면 그냥 동그랗게 부풀던 몸이, 이제 때린 쪽으로 납작하게 눌리고 옆으로 퍼졌다가 용수철처럼 반대로 늘어나며 돌아옴 → 맞은 방향이 느껴지는 손맛.
- 어디를: 03i-hitfeel.js HITF.knock(맞은 방향 저장)·squash(괴물 몸 방향 기준으로 축마다 다른 비율). 그리기·폴리곤 0 늘어남.
- 확인: 844×390 아스가르드 들판에서 때린 직후 크기 값(맞은 축 0.71·옆 1.19·위 0.86 → 0.13초 뒤 반대로 늘어남) 확인, 오류 0.

### 11/16 20시 v139 — 첫 화면 하늘에 둥실 떠 있는 네 세계 섬
- 무엇을: 첫 화면(세계 고르기·계속하기·비밀번호) 뒤 하늘 양옆에 네 세계의 떠 있는 섬 — 에덴(금빛 나무·흰 아치), 아스가르드(눈 덮인 소나무·얼음), 인도(둥근 지붕 사원), 올림푸스(기둥 신전·구름) — 이 세계 색 빛을 내며 천천히 둥실둥실, 섬 밑으로 작은 폭포가 흘러내림. 세로 화면은 아래 빈자리에 큰 섬 2개만.
- 어디를: 06-ui.js tIslands(직접 그린 SVG, showTitle 의 .tFx 안), 01-head.html .tIsl·tBob·tFall CSS. 3D 그리기 호출 0.
- 확인: 844×390 새 사람·이어하기 화면, 390×844 세로 화면 스크린샷(글자·카드와 안 겹침), 오류 0.

### 11/16 20시 v138 — 밤 물 위에 달까지 이어지는 반짝이는 달빛 길
- 무엇을: 밤이 되면 호수·바다·연못 물이 살짝 짙어지고, 내 쪽에서 달이 떠 있는 방향으로 물 위에 은빛 반짝이 띠(달빛 길)가 생겨 물결 따라 반짝반짝 일렁임. 낮엔 원래 물 그대로, 해 질 때 서서히 켜짐.
- 어디를: 03-core.js WATER 셰이더(달 방향 moonDir·밤 세기 mn 추가), 03b-visual.js dayNight 에서 달 위치로 값 넣기. 그리기 호출·폴리곤 0 늘어남, PointLight 없음.
- 확인: 844×390 아스가르드·인도 밤에 물 위 달빛 길 켜기 전·후 비교(디버그로 띠 위치 확인), 오류 0.

### 11/16 11시 v137 — 밤이면 내 캐릭터를 비추는 달빛 기둥·웅덩이
- 무엇을: 밤이 되면 내 캐릭터 위로 옅은 푸른 달빛 기둥이 내려오고 발밑에 달빛 웅덩이(테두리 빛 고리)가 서서히 켜져, 어두운 땅·친구 무리 속에서도 내가 또렷. 숨쉬듯 살짝 일렁이고, 높이 뛰면 옅어지며, 낮이 되면 스르르 꺼짐.
- 어디를: 새 04zzz-moonpool.js(MOONPOOL: DAY.d 로 밤 정도, XTICK). 판 1장 + 열린 원뿔 1개(밤에만 +2 호출, 기둥은 그래픽 높음만), PointLight 없음.
- 확인: 844×390 아스가르드 밤 켜기 전·후 비교, 에덴 밤 스크린샷, 오류 0.

### 11/16 11시 v136 — 기술 쓰면 화면 아래 가운데에 기술 이름 띠
- 무엇을: 기술이 실제로 나가면 화면 아래쪽 가운데에 짙은 띠(위아래 기술 색 빛줄)가 옆으로 확 펼쳐지며 아이콘 + 기술 이름 큰 글씨, 빛이 한 번 쓱 지나가고 0.85초 뒤 위로 사라짐. 궁극기는 금빛 「궁극기」 딱지·더 큰 글씨·1.2초. 쿨타임 중·잠긴 기술은 안 뜸.
- 어디를: 새 04zzy-skname.js(SKNAME: useSkill 감싸 쿨타임이 새로 걸렸을 때만 — 규칙 그대로), 01-head.html #skname(CSS 애니메이션 한 번, 무한 아님). 그리기 호출 0.
- 확인: 844×390 아스가르드(천둥의 망치)·에덴(최후의 나팔 궁극기) 스크린샷(애니메이션 멈춰 찍음), 오류 0.

### 11/16 02시 v134 — 활강·떨어질 때 몸 둘레로 바람 줄무늬
- 무엇을: 날개 신발로 활강할 때·높은 데서 빠르게 떨어질 때·바람 기둥에 솟을 때 내 몸 둘레로 가는 바람 줄(흰 심·푸른 테두리)이 나는 방향 반대로 쓱쓱 스쳐 지나감. 빠를수록 길고 진하고, 땅에 닿으면 스르르 사라짐. 눈밭에서도 보이게 푸른 테두리.
- 어디를: 새 04zzt-speedline.js(SPDL: 내 캐릭터 실제 움직임으로 방향·빠르기 계산, XTICK). 사각형 묶음 1개(그리기 1번, 28줄·절약 16줄), PointLight 없음, 안 날 땐 숨김.
- 확인: 844×390 아스가르드·에덴에서 활강·낙하·착지 후 스크린샷(착지 뒤 꺼짐), 오류 0.

### 11/16 02시 v133 — 무기마다 다른 타격 불꽃(초승달·별·빛줄기·빛 점·룬 고리)
- 무엇을: 괴물을 때리는 순간 맞은 자리에 무기에 맞는 빛이 번쩍 — 검·단검·도끼는 비스듬한 초승달 베기(때릴 때마다 방향 번갈아), 망치·돌은 큰 네 갈래 별+고리+작은 별 튐, 창은 찌르는 방향 빛줄기, 활은 작은 고리+빛 점 흩어짐, 마법은 퍼지는 룬 고리. 치명타는 금빛·더 크게. 흔한 무기는 눈밭에서도 보이는 주황, 좋은 무기는 등급 색. 진한 테두리라 밝은 땅에서도 또렷.
- 어디를: 새 04zzs-hitspark.js(HSPK: attack·projImpact 감싸 어떤 공격인지 기억, damageMob 감싸 맞을 때만 — 피해·규칙 그대로). Points 1개(그리기 1번, 최대 64조각), PointLight 없음, 절약 모드 작은 조각 절반.
- 확인: 844×390 아스가르드 눈밭·에덴 들판에서 무기 6가지 모양 스크린샷, 실제 공격 연결 확인, 오류 0.

### 11/15 02시 v132 — 기술 아이콘 뒤 빛살 소용돌이 + 누르면 아이콘이 톡 튀어나옴
- 무엇을: 기술 버튼 그림 뒤에 천천히 도는 빛살(흰 빛·진한 빗살 번갈아)과 반대로 도는 빛 고리를 깔아 버튼이 살아있는 느낌. 누르면 아이콘이 위로 톡 튀며 커졌다 돌아오고 빛살이 확 퍼짐. 쿨타임 땐 빛살이 흐려지고 멈춤, 잠긴 기술은 없음. 이름 글씨는 빛살 위에 그대로 또렷.
- 어디를: 01-head.html .act.skl.hasic .sic::before·::after·sicSpin·sicPop·sicBurst(CSS만, 절약 모드에선 한 번 돌고 멈춤). 그리기 호출 0.
- 확인: 844×390 아스가르드·에덴 기술 버튼 확대 비교, 누른 직후 스크린샷, 오류 0.

### 11/15 02시 v131 — 밤이면 횃불 빛이 성문을 주황으로 물들임
- 무엇을: 밤이 되면 수도 성문의 돌기둥·금 장식·깃발이 양옆 횃불 빛을 받아 따뜻한 주황으로 물들고(횃불 가까울수록 진하게), 불빛이 살짝 일렁임. 낮엔 원래 돌 색 그대로, 해 질 때 서서히 켜짐.
- 어디를: 04zzp-gate.js tglow(돌·금·깃발 재질만 복사해 셰이더에서 횃불까지 거리로 빛 더함, GATE.TN 밤 정도). PointLight·메시·그리기 호출 그대로.
- 확인: 844×390 아스가르드 낮·밤 비교, 에덴 밤 스크린샷 — 밤에 성문이 주황빛, 오류 0.

### 11/14 11시 v128 — 상점에서 산 물건이 가방으로 휘익 + 「−금화」 동전 튐
- 무엇을: 상점에서 사면 그 줄의 아이콘이 빛나는 구슬에 담겨 톡 튀어 올랐다 빙글 돌며 가방 버튼으로(물약은 물약 버튼으로 최대 3개 줄지어, 두루마리는 내 얼굴 칸으로) 날아가 쏙 — 도착하면 버튼이 톡 튀며 「+1」「+5」. 사기 버튼 위엔 빨간 「−80」 글씨와 금화 알갱이 6개가 톡톡 흩어짐. 장비는 등급 색 구슬.
- 어디를: 새 06d-shopfly.js(SHOPFLY: 문서 클릭을 먼저 듣고 누르기 전·후 금화를 비교 — 사는 규칙·값·저장 그대로, 뽑기 상자는 원래 LOOT 연출), 01-head.html .sfly(창 위 z32)·.sfcost·.sfcoin. DOM 작은 조각만, 그리기 호출 0.
- 확인: 844×390 아스가르드 상점 장비 사기 0.25·0.64초, 물약 5개 0.3초 스크린샷(애니메이션 멈춰 찍음), 오류 0.

### 11/14 11시 v127 — 성문 깃발이 진한 색·금빛 문양으로 또렷하게, 바람에 살랑
- 무엇을: 성문 아치 깃발이 흰 돌과 비슷한 연한 색이라 잘 안 보이던 것을, 세계마다 진한 바탕(에덴 진홍·아스가르드 짙은 파랑·인도 주홍·올림푸스 남색)에 금빛 두 줄 테두리·둥근 문양(십자가·룬·연꽃·번개)·별 셋·제비꼬리 끝으로 그림. 위는 고정, 아래로 갈수록 바람에 살랑 흔들림 + 금빛 깃대 막대.
- 어디를: 04zzp-gate.js banTex(세계마다 캔버스 그림 1장)·banMat(onBeforeCompile 흔들림)·mergeUV. 메시 수 그대로(깃발 1·금 1), PointLight 없음.
- 확인: 844×390 아스가르드·에덴 성문 스크린샷 — 돌 앞에서 깃발 또렷, 오류 0.

### 11/14 02시 v126 — 창 안쪽 금빛 테두리가 스크롤해도 제자리 + 네 모서리 금빛 장식
- 무엇을: 가방·상점 같은 창을 스크롤하면 안쪽 금빛 테두리선이 내용과 같이 밀려 올라가 사라지던 것을 고쳐 창에 딱 붙어 있게 함. 네 모서리에 둥근 금빛 꺾쇠 + 작은 다이아몬드 + 끝 점 장식을 더해 게임 창다운 테두리.
- 어디를: 01-head.html .card — ::before 끄고 outline(-7px 안쪽)으로 선, 모서리 장식은 SVG 배경 그림 4장(배경이라 스크롤 안 됨). 그리기 호출·애니메이션 0, 절약 모드 영향 없음.
- 확인: 844×390 아스가르드 가방 창 열고 400px 스크롤 → 테두리·모서리 장식 제자리 스크린샷(확대해서 모서리 맞물림 확인), 오류 0.

### 11/14 02시 v125 — 신수 알이 흔들리고 금 가며 펑! 깨어남
- 무엇을: 알이 깨어날 때 바로 창이 뜨지 않고, 내 옆 땅에서 알(신수 색·무늬)이 통 튀어 올라 점점 세게 흔들리며 톡톡 소리와 함께 금이 한 줄씩 퍼짐(진한 틈 → 터지기 직전 금빛으로 번쩍). 1.6초에 펑 — 껍데기 조각이 사방으로 튀어 땅에 통통 튀고, 빛기둥·고리·반짝이가 터진 뒤 「알이 깨어났어요」 창.
- 어디를: 새 04zzq-hatchfx.js(HATCH: hatchEgg 맨 바깥 감싸기 — 부화 규칙·저장은 그대로 창만 1.7초 늦게, 연출 중 다시 불리면 무시, 화면이 멈춰 있으면 곧장 창). 알 1+무늬 3+금 1 메시(조각은 터진 뒤 8·절약 6), PointLight 없음, 끝나면 모두 치움.
- 확인: 844×390 아스가르드 발할라 궁 광장 0.3·1.0·1.5·1.68초 스크린샷(튀어나옴→금→빛→조각), 창 정상 뜸, 오류 0.

### 11/13 05시 v124 — 수도 큰길에 세계마다 다른 성문 아치와 횃불
- 무엇을: 수도에서 세계의 중심으로 나가는 큰길(광장 바깥 40~60걸음)에 돌 아치 성문이 섬. 에덴·올림푸스는 대리석+박공, 아스가르드는 바위+뿔 받침, 인도는 층층 지붕. 금빛 띠·세계 색 깃발·빛나는 문양 구슬, 양옆 횃불 기둥에서 노랑→주황→빨강 불꽃이 날름거리며 솟고 바닥에 불빛 웅덩이(밤엔 더 크고 밝게).
- 어디를: 새 04zzp-gate.js(GATE: 나무·게시판·경주 출발선·시설과 안 겹치는 자리를 길 위에서 찾고 XSPOT_USED 에 등록, 부품을 합친 메시 4개 + 불꽃 Points 1개, 그 수도 120m 안일 때만 보임 → 들판 그리기 호출 그대로, PointLight 없음).
- 확인: 844×390 아스가르드(광장 쪽에서)·에덴(바깥에서 도시 쪽)·올림푸스 성문 스크린샷, 오류 0.

### 11/13 05시 v123 — 공격할 때 몸이 앞으로 쑥 내딛음
- 무엇을: 근접 공격을 누르면 몸이 앞으로 쑥 나가며 숙였다가 용수철처럼 돌아옴(0.3초). 망치는 크게 숙이고 살짝 주저앉아 내려찍듯, 창은 멀리 찌르듯, 검·도끼·단검은 그 사이. 내딛는 발 앞에 땅 색 흙먼지. 활·마법은 쏠 때 뒤로 살짝 반동.
- 어디를: 새 04zzo-lunge.js(LUNGE: attack·rangedAttack 맨 바깥 감싸기, XTICK 에서 player 위치·기울기만 잠깐 — P.x·P.z·공격 거리·피해 그대로, 휘청(STAG)과 겹쳐도 기울기 더해짐) · 03l-step.js 가 puff·ground 를 내보냄(먼지 돌려씀, 그리기 호출 0).
- 확인: 844×390 아스가르드 발할라 궁 광장 공격 전·후 비교 스크린샷(앞으로 숙이며 내딛음), 0.3초 뒤 기울기 0 복귀, 오류 0.

### 11/13 02시 v122 — 메뉴 창 안에 금빛 먼지 알갱이가 떠오름
- 무엇을: 가방·상점·임무 같은 창을 열면 아래에서 금빛 먼지 알갱이가 천천히 흔들리며 떠올라 사라지고, 가끔 십자 모양 반짝이가 섞임. 창을 스크롤해도 창 테두리 안에 붙어 있고, 닫으면 같이 없어짐. 죽음 화면엔 없음.
- 어디를: 새 06c-carddust.js(CDUST: card() 감싸서 .cdust sticky 칸 + 알갱이 i 들 — 높음 24·보통 16·절약 10개, transform·opacity 만 움직여 다시 칠하기 적음, 절약 모드는 한 번만 떠오름). 3D 그리기 호출 0.
- 확인: 844×390 아스가르드 가방 창·올림푸스 상점 창(스크롤 후에도) 스크린샷, 오류 0.

### 11/13 02시 v121 — 맞으면 내 캐릭터가 뒤로 휘청
- 무엇을: 괴물·보스·병사에게 맞으면 때린 쪽 반대로 몸이 휙 젖혀지며 살짝 밀렸다가 용수철처럼 돌아옴(최대 약 24도). 센 한 방일수록 크게. 피함·방패로 다 막음·탈것 위·죽음 땐 안 함.
- 어디를: 새 04zzn-stagger.js(STAG: hurtPlayer 맨 바깥에서 체력이 실제로 줄었을 때만, XTICK 에서 player 기울기·위치 보정만 — P.x·P.z·피해 그대로, 그리기 호출 0).
- 확인: 844×390 아스가르드 들판에서 서리 늑대 옆 맞기 전·후 비교 스크린샷(늑대 반대쪽으로 기울어짐), 0.5초 뒤 기울기 0 복귀, 오류 0.

### 11/12 23시 v120 — 가방 신화 장비 칸에 빙 도는 금빛 테두리
- 무엇을: 가방·장착 칸에서 신화 장비 줄 테두리를 따라 금빛 빛줄기가 빙글빙글 돌고(2.8초 한 바퀴), 아이콘 오른쪽 위에 ✦ 별이 반짝이며 돌고, 「신화」 딱지가 숨쉬듯 밝아짐.
- 어디를: 01-head.html .row.rr3::after(@property --rrA 로 conic 테두리 회전·mask 로 테두리만)·.row.rr3 .ic::before 별·.rar 반짝 (CSS만, 가방 창 열렸을 때만 그려짐 · 절약 모드는 한 바퀴만).
- 확인: 844×390 가방 창에서 신화 몰니르 조각 줄 테두리 빛·별 스크린샷, 오류 0.

### 11/12 23시 v119 — 수도 분수에서 물이 솟고 깃발이 펄럭임
- 무엇을: 수도 광장 분수 꼭대기에서 물줄기가 솟아 사방으로 포물선을 그리며 물그릇에 떨어지고, 닿는 자리엔 작은 물보라가 톡 튐(세계 색이 살짝 섞인 물빛, 밤엔 조금 어둡게). 수도 둘레 깃발 천은 깃대 쪽은 그대로, 끝으로 갈수록 바람에 물결치며 펄럭임.
- 어디를: 새 04zzm-fountain.js(FOUNT: 수도마다 Points 1개, 움직임은 셰이더 — 내가 그 수도 85m 안일 때만 보여서 그리기 호출 +1) · 03c-models.js flagWaveMat(깃발 인스턴스 재질 정점 셰이더, 그리기 호출 그대로).
- 확인: 844×390 아스가르드 발할라 궁 광장에서 물줄기·물보라 스크린샷, 깃발 셰이더 컴파일 오류 0, pageerror 0.

### 11/12 20시 v117 — 비 오는 날 발밑 땅에 빗방울 물결
- 무엇을: 비·폭풍·황금비가 오면 내 주변(약 12m) 땅에 빗방울이 톡 떨어지는 하얀 점과 동그란 물결이 두 겹으로 퍼졌다 사라짐. 바깥은 진한 물빛 테두리·안쪽은 밝은 반짝 줄이라 밝은 땅에서도 보임. 폭풍은 더 크고 빠르게, 황금비는 금빛 물결. 비 그치면 서서히 줄고, 미궁·집 안에선 없음.
- 어디를: 새 04zzi-ripple.js(RIPPLE: 인스턴스 1묶음 — 높음 64·보통 44·절약 28개, XTICK 에서 나이만 갱신) → 그리기 호출 +1. 날씨 규칙 그대로.
- 확인: 844×390 올림푸스 폭풍(물결 또렷)·에덴 비 스크린샷, 오류 0.

### 11/12 20시 v116 — 정예·보스 나타날 때 땅이 갈라지며 솟아오름
- 무엇을: 정예(금빛)·지역 보스(붉은)·세계 보스(보랏빛)가 내 근처 45m 안에 나타나면 땅에 빛나는 금이 사방으로 쩍 갈라지며 퍼지고 가운데 그을림, 흙먼지 기둥(눈밭은 회청색·인도는 누런색)과 얇은 빛기둥이 솟음. 괴물은 땅속에서 쑥 솟아오르며 늘어났다 돌아옴. 화면 흔들림·낮은 땅 울림 소리.
- 어디를: 새 04zzh-spawnfx.js(SPAWNFX: spawnMob(보스)·makeElite 감싸기, 솟아오름은 HITF.apply 감싸서 모습만, 판·기둥 세트 최대 3벌(절약 2벌) 돌려씀 → 그리기 호출 +3, PointLight 없음). 스폰 규칙·능력치 그대로.
- 확인: 844×390 인도 들판 라바나 등장(붉은 금 원·먼지), 아스가르드 정예 서리 늑대(금빛 금 원) 스크린샷, 오류 0.

### 11/12 02시 v115 — 이야기 신 머리 위 금빛 「!」 방패 배지 + 발밑 금빛 고리
- 무엇을: 이름표에 ❗ 글자만 붙던 이야기 전령·이야기 영웅 머리 위에 금빛 방패 「!」 배지가 통통 튀고, 착지할 때 찌그러지고, 2.6초마다 한 바퀴 빙글. 발밑엔 금빛 고리가 숨쉬듯 퍼져 멀리서도 "저기 가 봐야지"가 보임. 배지 이름표는 다른 이름표보다 위로.
- 어디를: 새 04zzg-qmark.js(QMARK: placeLabel 감싸서 ❗→배지, 움직임은 XTICK 에서 배지 1~2개만, 고리 판 최대 2장) · 01-head.html .lbl .qmk CSS. 이야기 규칙 그대로.
- 확인: 844×390 아스가르드 헤임달·올림푸스 헤르메스 앞에서 배지·발밑 고리 스크린샷, 오류 0.

### 11/12 02시 v114 — 기술 맞은 땅에 세계마다 다른 자국(서리·그을림·번개 금)
- 무엇을: 기술이 터진 자리에 자국이 3.5초 남았다 서서히 사라짐. 에덴=금빛 빛살 성흔, 아스가르드=파란 서리 눈꽃 결정, 인도=검게 그을린 금+주황 불씨(깜빡), 올림푸스=번개 맞아 갈라진 땅+푸른 빛 금. 큰 괴물이 땅 내려찍은 자리엔 그을림. 빛나는 금은 1.3초 안에 식음.
- 어디를: 새 04zzf-scorch.js(SCORCH: useSkill 뒤 1.6초 안 SFX.shock·beamLine 끝에 판 2장, 높음 6벌/그 밖 4벌 돌려씀, 빛 금은 그래픽 높음만). 데미지·규칙 그대로.
- 확인: 844×390 아스가르드 눈밭(파란 눈꽃 서리)·인도 들판(검은 갈라짐) 스크린샷, 오류 0.

### 11/12 02시 v112 — 먼 하늘에 V자 새 떼가 날갯짓하며 지나감
- 무엇을: 낮에 화면 위쪽 먼 곳으로 작은 새 떼(두 떼, 각 5~9마리)가 V자로 천천히 가로질러 감. 날개를 퍼덕이다 가끔 쭉 펴고 활공, 한 마리씩 살짝 들썩. 해 질 녘엔 갈색빛, 밤·비·폭풍·눈보라·미궁/집 안에선 안 나옴. 10~22초마다 새 떼가 다시 옴.
- 어디를: 새 03ea-birds.js(BIRDS: 인스턴스 1묶음·날갯짓은 셰이더, ATMO.tick 감싸서 같은 박자로) → 그리기 호출 +1, 절약 모드 9마리. 규칙과 무관.
- 확인: 844×390 아스가르드 수도(눈 오는 낮)에서 광장 위로 V자 새 떼 2개 보임, 인도 수도는 건물 뒤로 가려짐(자연스러움), 오류 0.

### 11/12 02시 v111 — 안내 띠를 진한 보랏빛 판으로(뒤 글자와 안 겹침)
- 무엇을: 축제·이야기 안내 띠가 반투명이라 뒤 이름표·건물과 글자가 겹쳐 지저분했음 → 거의 불투명한 보랏빛 판에 위 금줄·아래 진금줄·가운데 금빛 마름모, 톡 튀는 순간부터 판이 깔림. 긴 설명은 두 줄까지만(넘치면 …), 줄바꿈은 고르게(외톨이 글자 안 남게). 레벨업 큰 글씨와 겹칠 때 아래로 내려가는 안내도 같은 판·작은 글씨로.
- 어디를: 01-head.html #toast.tb::before/::after·toastPlate·#toast small 두 줄·#toast.lvdn::before (CSS만, 03-core.js toast 그대로).
- 확인: 844×390 아스가르드 수도에서 전/후 스크린샷(전: 뒤 건물 비침 → 후: 진한 판 위 글자 또렷), 레벨 60 선물 글씨와 함께 뜬 아래 안내도 판 위, 오류 0.

### 11/11 20시 v110 — 괴물이 맞으면 하얗게 '퐁' 부풀었다 용수철처럼 돌아옴
- 무엇을: 맞는 순간 괴물 몸이 새하얗게(치명타는 금빛) 번쩍하며 옆으로 퍼지고 납작해졌다가, 위로 쭉 늘어났다 출렁출렁 제자리로(0.4초). 센 공격일수록 크게, 보스는 절반만. 히트스톱 동안은 부푼 채 딱 멈춤. 전엔 그냥 1.12배 커졌다 줄어듦.
- 어디를: 03i-hitfeel.js(HITF.knock 에 m.sq, apply 앞에 squash — 크기·하얀 빛만) · 04-game.js tickMobs 1.12배는 squash 없을 때만. 데미지·규칙·그리기 호출 그대로.
- 확인: 844×390 아스가르드 들판·인도 들판에서 맞기 전/후 스크린샷(하얗게·넓적), 크기 값 1.37→1.62(옆)/1.17(위) 후 돌아옴, 오류 0.

### 11/11 20시 v109 — 물약 버튼에 출렁이는 그림 병 + 남은 개수 금빛 배지
- 무엇을: 「물약」 글씨뿐이던 버튼에 코르크 마개·초록 물약이 출렁이는 유리병 그림, 오른쪽 위 금빛 숫자 배지(10개 넘으면 초록). 마시면 병이 흔들리고 거품이 오르며 초록 고리 퍼짐·배지 톡, 살 때도 배지 톡. 0개면 흐리고 물약이 비고 누르면 빨간 배지로 도리도리. 체력 35% 아래면 1.4초마다 콩닥.
- 어디를: 새 04zzb-potbtn.js(POTBTN: 버튼 안을 SVG 병으로, usePotion 감싸서 모습만 — 결투장 물약 수도 따라감, 끝나는 애니메이션만 써서 절약 모드 OK) · 01-head.html .act.pot.hasbot·.pbadge CSS(작은 화면 크기도).
- 확인: 844×390 수도에서 마시는 순간 스크린샷(병 흔들림·배지 6), 0개일 때 pempty·pnope, 세로 화면 오류 0.

### 11/11 11시 v107 — 말풍선 새 디자인 + 글자 또르르
- 무엇을: NPC·친구·내 말풍선이 이름 위에 따로 한 줄로, 진한 테두리·광택·테두리 있는 꼬리. NPC 신은 금빛 양피지 풍선, 친구는 초록·적은 빨강 테두리. 나올 때 톡 튀어나오고 글자가 하나씩 나옴(깜빡이는 커서), 풍선 크기는 처음부터 고정이라 안 흔들림.
- 어디를: 새 04zza-bubble.js(placeLabel 감싸서 .bub 있는 이름표만, 글자 바뀔 때만 DOM 씀, 글자는 안전하게 이스케이프) · 01-head.html .lbl .bub·bubPop·bubCar. 함께하기 메시지 그대로.
- 확인: 844×390 아스가르드 발할라 궁에서 토르 말풍선·내 말풍선 스크린샷, 250ms 때 절반만 나오고 2.7초 뒤 다 나옴 확인, 세로 화면 오류 0.

### 11/11 11시 v106 — 하늘에 흘러가는 뭉게구름(노을 분홍·밤 남색·비 오면 잿빛)
- 무엇을: 하늘 돔에 뭉게구름이 천천히 흘러감. 해 쪽은 밝고 반대쪽은 그늘(높음만), 해 근처 구름 가장자리 금빛, 노을엔 분홍·주황, 밤엔 어두운 남색, 비·폭풍·눈보라 날엔 구름 많고 잿빛. 세계마다 구름 양 다름.
- 어디를: 새 03ja-skycloud.js(SKYCLOUD: skyMat 조각 셰이더 교체 + HORIZON.tick 감싸서 값만 넣음). 그리기 호출·폴리곤 그대로, 미궁·집 안에선 서서히 꺼짐.
- 확인: 844×390 인도 낮·노을·밤, 아스가르드 눈 오는 날 위로 올려다본 스크린샷에서 구름 보임, 오류 0.

### 11/11 02시 v105 — 왼쪽 위 내 정보 칸에 내 캐릭터 얼굴 초상
- 무엇을: 이름·체력 칸 왼쪽에 내 3D 캐릭터 얼굴을 비스듬히 찍은 동그라미(세계 색 금속 고리·유리 광택·아래 레벨 배지). 장비·꾸미기 바꾸면 따라 바뀜, 맞으면 붉게 번쩍·흔들림, 체력 30% 아래면 붉은 숨, 쓰러지면 흑백, 레벨업 땐 반짝 커짐.
- 어디를: 새 04zz-portrait.js(PORTRAIT: 1.5초마다(절약 4초) 화면 구석 작은 칸에 얼굴을 한 번 그려 복사 → 메인 그림이 덮음, 그림자 다시 안 그림) · #status.hasPor/#portrait CSS(작은 가로 화면 크기도).
- 확인: 844×390 아스가르드(전사)·인도(수행자)·390×844 세로 올림포스에서 얼굴 보임·칸 안 깨짐, 오류 0.

### 11/11 02시 v104 — 던진 무기 빛 꼬리·빙글 잔상 + 떨어진 곳 흙(눈) 튐
- 무엇을: 던지기 때 창·단검·화살비는 뒤로 세계 색 빛 꼬리, 망치·손도끼·돌은 날 끝이 그리는 둥근 잔상, 큰 불덩이는 불꽃 꼬리. 떨어지거나 꽂히면 땅 색(풀=흙, 눈=눈덩이+회색, 모래, 돌) 조각이 튀고 흙먼지 + 바닥 자국이 2.6초 남았다 사라짐, 창·망치·불덩이는 화면 살짝 흔들림.
- 어디를: 새 04zy-projfx.js(PROJFX: fireProj·projImpact 감싸서 겉모습만, 점 2묶음+자국 판 6장 돌려씀 → 그리기 호출 +3, 절약 모드 절반). 데미지·쿨타임 그대로, 눈밭에서도 보이게 더하기 섞기 대신 보통 섞기.
- 확인: 844×390 아스가르드 눈밭(망치 파란 잔상·창 꼬리)·인도(불덩이 꼬리·폭발) 캔버스 스크린샷, 오류 0.

### 11/10 14시 v102 — 내 캐릭터 가장자리 빛(림라이트)으로 배경 속에서 또렷이
- 무엇을: 내 캐릭터 몸 둘레(머리·어깨·투구 가장자리)에 은은한 빛 테두리. 낮엔 따뜻한 금빛+세계 색, 밤엔 달빛 파랑으로 조금 더 진하게, 쓰러지면 약해짐. 다른 사람·괴물은 그대로라 무리 속에서 내가 잘 보임.
- 어디를: 새 04zu-rim.js(RIM: 내 캐릭터 재질만 한 번 복사해 셰이더에 가장자리 빛 더함, 표준·절약(램버트) 재질 둘 다, 그래픽 「낮음」이면 끔). 빛·그림자·그리기 호출 그대로.
- 확인: 844×390 아스가르드 눈밭·인도에서 켬/끔 비교 스크린샷(머리·투구 가장자리 빛), 오류 0.

### 11/10 14시 v100 — 아래 메뉴 버튼에 그림 아이콘(🎒📜🗺️🛒💬⚙️) + 새 소식 빨간 점
- 무엇을: 가방·임무·세계·상점·말하기 버튼 글씨 앞에 작은 그림, ≡ 은 톱니 그림만. 받을 임무 보상이 있으면 임무 버튼, 가방에 더 센 장비가 있으면 가방 버튼에 빨간 점이 생기고 톡 튀며 은은히 빛나고 그림이 가끔 흔들림. 성전 근처에선 임무 버튼 그림이 🏛️.
- 어디를: 새 04zt-menuic.js(MENUIC, 0.6초마다 확인) · 01-head.html .mbtn.hasmic·.micOnly·.newdot·.ndpop CSS(세로 화면은 그림을 글씨 위로, 절약 모드는 움직임 끔). 규칙 그대로.
- 확인: 844×390 가로·390×844 세로에서 버튼 줄 스크린샷(빨간 점 2개), 오류 0.

### 11/10 11시 v99 — 기술 버튼에 큰 그림 아이콘(망치 🔨·서리 ❄️·늑대 🐺 …) + 아래 작은 이름
- 무엇을: 기술 6칸이 글씨뿐이라 한눈에 구별이 어려웠음 → 버튼 가운데 기술마다 맞는 큰 그림, 이름은 아래 작게 흰 글씨(테두리). 잠긴 기술은 흐린 그림 + 필요한 계급, 쿨타임 땐 그림이 흐려지고 쓰는 순간 그림이 톡 커짐.
- 어디를: 새 04va-skicon.js(SKICON: 기술 이름→그림 36개, 모르면 종류로, 0.5초마다 칸·세계 바뀜 따라감) · 01-head.html .act.skl.hasic·.sic CSS(작은 화면 크기도). 기술 규칙·쿨타임 그대로.
- 확인: 844×390 아스가르드(계급 2)·인도(계급 1, 잠긴 칸)에서 버튼 스크린샷, 오류 0.

### 11/10 11시 v98 — 괴물 쓰러뜨리면 파란 경험치 구슬이 경험치 바로 빨려 들어감
- 무엇을: 괴물이 쓰러지면 몸에서 꼬리 달린 파란·보라 빛 구슬이 피어올라 한 바퀴 맴돈 뒤 휘어서 왼쪽 위 경험치 바 끝으로 날아 들어감. 들어갈 때 바 끝이 하얗게 톡 번쩍 + 맑은 "딩". 보통 3개·정예 5개·보스 9개(절약 모드 2개).
- 어디를: 새 03zb-xpfly.js(XPFLY.burst, 화면 위 DOM 이라 그리기 호출 0) · 04-game.js killMob 한 줄 · 01-head.html .xpfly·.bar.xp.xphit CSS. 경험치 계산 그대로.
- 확인: 844×390 아스가르드 눈밭·올림푸스에서 괴물 처치 → 구슬(진한 파란 테두리라 눈밭에서도 보임) 스크린샷, 오류 0.

### 11/9 23시 v97 — 쓰러지면 세상이 흑백·카메라가 천천히 올라가며 빙 돌기, 부활 땐 빛기둥
- 무엇을: 쓰러지면 화면이 1초에 걸쳐 흑백으로 바래고, 버튼·창이 사라진 채 카메라가 쓰러진 내 캐릭터 둘레를 천천히 돌며 위로 올라감(캐릭터가 바닥에 누운 모습이 보임). 「쓰러졌다」 글씨는 흐릿하게 크게 나타났다가 또렷해짐. 부활하면 하얀 번쩍 + 세계 색 빛기둥 + 반짝이와 함께 색이 돌아옴.
- 어디를: 새 03za-deathfx.js(DEATHFX start/stop/cam) · 06-ui.js 카메라 한 갈래·죽어도 캐릭터 보이기·showDeath · 04-game.js respawn 한 줄 · 01-head.html body.dying·.layer.death CSS. 부활 시간·벌칙 그대로.
- 확인: 844×390 아스가르드·올림푸스에서 쓰러짐(흑백·HUD 숨김·캐릭터 보임)·부활(빛기둥·색 돌아옴) 스크린샷, 오류 0.

### 11/9 23시 v96 — 경험치 바에 흐르는 빛·오를 때 반짝·꽉 차기 직전 금빛 두근
- 무엇을: 경험치 바 안에 빛 줄무늬가 계속 흘러가고 끝에 하얀 반짝 끝점. 경험치가 오르면 바가 번쩍하며 끝에서 빛 알갱이가 톡톡 튀어 오름. 85% 넘으면 끝이 금빛으로 바뀌고 테두리가 두근두근, 레벨업 순간엔 바 전체가 하얗게 번쩍. 절약 모드에선 움직임 끔.
- 어디를: 새 03z-xpbar.js(XPBAR, 0.22초마다 G.xp만 읽어 클래스 붙임 — 계산 그대로) · 01-head.html .bar.xp 관련 CSS.
- 확인: 844×390에서 60%(흐르는 빛)·92%(금빛 끝)·레벨업 스크린샷, 오류 0.

### 11/9 20시 v94 — 밤이 되면 마을 건물 창문에 노란 불빛
- 무엇을: 해가 지기 시작하면 집·여관·대장간·교회·탑 창문이 서서히 따뜻한 주황~금빛으로 켜지고, 창마다 아주 살짝 촛불처럼 일렁임. 집 다섯 채 중 한 채쯤은 불이 꺼져 있어 더 자연스러움. 낮엔 원래 모습 그대로, 미궁 안에선 꺼짐.
- 어디를: 새 03y-winglow.js(winGlowMat: KayKit 아틀라스의 창유리 칸만 셰이더로 발광, dayNight 감싸서 밤 정도 전달) · 03c-models.js onHexReady 건물 재질만 바꿈. 그리기 호출·폴리곤 그대로, 빛(PointLight) 없음.
- 확인: 따로 그린 집·교회로 낮/밤 비교 스크린샷(창유리만 금빛), 게임 안 밤 아스가르드·올림푸스에서 창 불빛 보임, 오류 0.

### 11/9 20시 v93 — 창 열고 닫을 때 쓱 올라오며 커지는 애니메이션
- 무엇을: 가방·상점 같은 창이 아래에서 쓱 올라오며 통통 커지고, 안의 줄(탭·장비 목록)이 위에서부터 차례로 나타남, 열릴 때 금빛 광택이 한 번 훑고 지나감. 닫으면 0.2초 동안 작아지며 사라지고 뒤 어둠도 부드럽게 걷힘. 탭 바꿀 땐 다시 튀지 않음(깜빡임 없이 바로 바뀜).
- 어디를: 06-ui.js card(swap 표시)·closeLayer(닫는 애니)·새 cardStagger(Web Animations, 기존 줄 애니와 안 겹침) · 01-head.html 맨 끝 CSS(layerIn·cardIn·sheetIn·cardGloss·layerOut·cardOut).
- 확인: 844×390에서 열리는 중간(줄이 차례로 나타남)·다 열림 스크린샷, 탭 바꾸면 swap, 닫는 중엔 터치 통과·0.2초 뒤 제거, 연달아 닫기·다시 열기 정상, 오류 0.

### 11/9 14시 v91 — 공격 버튼 길게 누르면 기 모으는 빛 고리
- 무엇을: 공격 버튼을 꾹 누르고 있으면 둘레에 금빛 고리가 1.2초 동안 시계 방향으로 차오르고 버튼 주위가 점점 밝게 빛남. 꽉 차면 버튼이 불꽃 주황으로 두근두근·고리가 빙글빙글, 손을 떼면 빛이 펑 퍼짐(공격 속도·규칙은 그대로, 모습만). 절약 모드에선 두근 애니 끔.
- 어디를: 새 04zo-atkcharge.js(ATKCHG, DOM 추가 없이 클래스·CSS 변수만) · 01-head.html .act.atk::before 고리 CSS.
- 확인: 844×390에서 반쯤 찬 고리·꽉 찬 불꽃빛 스크린샷 확인, 실제 누르기→1.2초→떼기 순서로 chg→full→rel 바뀜, 오류 0.

### 11/9 14시 v90 — 괴물 이름표 디자인(레벨 색 배지·정예 별·보스 금테 리본)
- 무엇을: 이름 앞 동그란 레벨 배지 색으로 강약을 바로 알 수 있게(회색·초록=약함, 크림=비슷, 주황=셈, 빨강=위험·반짝). 정예는 금빛 「★정예」 배지, 보스는 붉은 바탕 금테 리본. 이름·레벨을 한 줄로 줄여 화면이 덜 복잡함.
- 어디를: 새 03x-mobtag.js(mobTag·mobLvCls) · 04-game.js tickMobs 이름표 한 줄 · 01-head.html .mtag CSS.
- 확인: 844×390 아스가르드 광장에서 레벨 12~30 괴물·정예·보스 이름표 확인, 어두운 바탕에서도 잘 보임, 오류 0.
### 11/9 11시 v87 — 💢 맞은 쪽 화면이 붉게 번쩍 + 체력 낮으면 심장 박동
- 무엇을: 괴물에게 맞으면 그 괴물이 있는 쪽 화면 가장자리가 붉게 번쩍(0.7초) → 어디서 맞는지 바로 앎. 체력이 30% 아래로 떨어지면 화면 테두리가 심장 뛰듯 쿵쿵 붉게 뛰고 체력 바도 같이 깜빡(15% 아래면 더 빨리). 예전의 계속 붉게 깔리던 화면은 없앰. 맞을 때 내 발밑 금빛 고리도 잠깐 밝아짐. 배터리 절약 모드는 박동 대신 은은한 붉은 테두리만.
- 어디를: 새 파일 03w-hurtfx.js HURTFX(가까운 괴물을 화면 위치로 바꿔 방향 계산) · 01-head.html #hurtdir·#lowhp(CSS만, 3D 그리기 호출 0) · 04-game.js hurtPlayer 한 줄 · 06-ui.js 한 줄. 피해·규칙 그대로.
- 확인: 844×390 요툰하임 눈길에서 왼쪽 드라우그에게 맞게 해 찍음 — 왼쪽 가장자리만 붉게 번쩍, 체력 20%일 때 테두리 박동 보임. 오류 0.
### 11/9 11시 v86 — 🟡 내 발밑에 금빛 고리 + 방향 화살표
- 무엇을: 내 캐릭터 발밑에 금빛 원(12칸 눈금이 천천히 돎·숨 쉬듯 은은하게 밝아졌다 어두워짐)과, 내가 보는 쪽 앞에 작은 금빛 화살표 → 괴물·친구 무리 속에서도 "나"를 바로 찾음. 눈밭에서도 보이게 금빛 선 아래 옅은 갈색 그림자 띠. 점프하면 작고 흐려지고, 신수 타면 더 커짐, 죽으면 사라짐. 배터리 절약 모드는 돌지 않음.
- 어디를: 새 파일 03v-myring.js MYRING(그림 2장 미리 만들어 돌려 씀, 그리기 호출 +2, PointLight 없음) · 06-ui.js 메인 루프 한 줄.
- 확인: 844×390 아스가르드 수도 광장·요툰하임 눈길에서 찍음 — 전엔 발밑이 비었는데 후엔 금빛 고리가 또렷. 오류 0.
### 11/9 8시 v82 — ✅ 임무 다 하면 금빛 체크가 톡!
- 무엇을: 임무를 끝내면 그 줄이 금빛 테두리로 바뀌며 동그란 금빛 체크가 빙글 톡 튀고, 빛줄기가 줄을 쓱 훑고 지나가며 띠링 두 음. 끝난 줄은 은은하게 숨 쉬듯 빛나고 오른쪽에 「받기」 배지가 통통 → 눌러서 보상 받는 걸 바로 알 수 있음. 처음 게임 켤 땐 반짝이지 않고 "막 끝난" 임무만. 배터리 절약 모드는 반짝임 멈춤.
- 어디를: 04-game.js renderQuests(_qSeen으로 막 끝난 것만 .jd) · 01-head.html #quest .q.done·.qck·.qget(CSS 애니메이션만, 3D 그리기 호출 0).
- 확인: 844×390 가로에서 첫 임무를 완료로 바꿔 0.35초·1초 찍음 — 금빛 줄·체크·받기 배지 잘 보이고 다른 줄·조이스틱과 안 겹침. 오류 0.
### 11/9 8시 v81 — ❄️ 눈밭·광장에서도 착지 고리·발먼지가 보여요
- 무엇을: 하얀 눈·밝은 돌바닥 위에서 흰 먼지·흰 착지 고리가 묻혀 안 보이던 것을, 땅보다 살짝 어두운 푸르스름한 그림자색 고리·먼지(사이사이 흰 눈가루 반짝)로 바꿈. 모래·풀밭·돌도 각자 진한 흙색 고리. 그리고 착지 고리가 광장 바닥보다 아래(높이 0.04)에 깔려 아예 가려지던 버그도 고침(땅 위 0.16, 물 위는 그대로).
- 어디를: 03l-step.js PC·PO·RC·RO(땅별 색), ring(g) · puff(흰 반짝이 30%) · landPop. 새 물체·그리기 호출 0.
- 확인: 844×390 아스가르드 발할라 궁 광장에서 점프 착지 직후 v80과 비교 — 전엔 아무것도 안 보였는데 후엔 발밑 푸른 그림자 고리가 또렷. 오류 0.
### 11/9 5시 v80 — 🏞️ 새 지역 들어가면 금빛 지역 이름 배너
- 무엇을: 새 지역에 들어갈 때 작은 안내 글씨 대신, 금빛 그라데이션 큰 이름이 글자 간격을 좁히며 서서히 나타나고 양옆으로 금빛 장식선(끝에 반짝 마름모)이 쭉 뻗음 + 아래 "○○의 땅 · Lv" 한 줄 + 띵~ 두 음. 2.8초 뒤 살짝 올라가며 사라짐. 위쪽 안내 띠·레벨업 배너가 떠 있으면 캐릭터 아래(63%)로 내려가 겹치지 않음. 중립 땅은 장식선이 보랏빛.
- 어디를: 01-head.html #rgban(CSS 애니메이션만, 3D 그리기 호출 0) · 06-ui.js regionBanner(지역 바뀔 때 toast 대신).
- 확인: 844×390 아스가르드 눈밭(위쪽 띠 있을 때/레벨업 배너 있을 때)·중립 땅에서 찍어 겹침 없음 확인. 오류 0.
### 11/9 5시 v79 — 🌑 괴물 발밑 그림자가 땅에 딱 붙고 부드럽게
- 무엇을: 연한 회색 동그라미(테두리 딱딱)였던 괴물 그림자를 가장자리가 번지는 진한 그림자로 바꿈. 유령·날개 괴물이 떠오르거나 맞고 튕기거나 통통 걸을 때 예전엔 그림자도 같이 떠올랐는데, 이젠 땅에 붙은 채 높이 뜰수록 작고 흐려짐 → "떠 있는 느낌"이 남.
- 어디를: 03u-mobshade.js MOBSHADE(soften·apply, 그림자 그림 1장 같이 씀, 그리기 호출·폴리곤 그대로) · 03-core.js makeMob · 03c-models.js 무료 모델 괴물 · 04-game.js tickMobs 한 줄.
- 확인: 844×390 인도 사막·아스가르드 광장에 괴물 6마리 세워 v78과 비교 — 전엔 밝은 땅에서 그림자가 거의 안 보였는데 후엔 발밑이 또렷. 오류 0.
### 11/8 2시 v78 — 📜 안내 글씨가 위쪽 띠로 쏙
- 무엇을: 축제·이야기·날씨 같은 가운데 큰 안내 글씨가 톡 튀어나온 뒤 0.7초 만에 작아지며 화면 위쪽으로 올라가, 금빛 줄 두른 어두운 띠 위에 붙음 → 싸우는 화면 가운데를 오래 가리지 않음. 같은 글씨가 또 불리면 다시 튀지 않고 시간만 늘림. 레벨업 배너가 떠 있을 땐 예전처럼 아래(66%)에 띠와 함께.
- 어디를: 01-head.html #toast.tb·toastBand·toastRib(CSS 애니메이션만, 3D 그리기 호출 0) · 03-core.js toast().
- 확인: 844×390 가로에서 0.25초(가운데 팝)·1.5초(위쪽 띠) 찍어 비교, 버튼·미니맵과 안 겹침. 오류 0.
### 11/8 2시 v77 — 🌨️ 눈보라 날에도 먼 곳이 보여요
- 무엇을: 눈보라 때 안개가 너무 짙어(가까이 28·멀리 95) 회색 벽처럼 보이던 것을 살짝 걷음(34·115). 안개 짙은 날(눈보라·폭풍·비)엔 먼 산 실루엣이 더 진하고 푸르스름하게 떠올라 "안개 속 산"이 느껴짐.
- 어디를: 03b-visual.js tickWeather 눈보라 안개 값 · 03j-horizon.js dense 유니폼(셰이더 몇 줄, 그리기 호출·폴리곤 그대로).
- 확인: 844×390 아스가르드 눈보라 강제 전·후 비교 — 전엔 탑·나무 뒤가 회색 벽, 후엔 성·나무·먼 하늘 깊이가 보임. 오류 0.
### 11/6 14시 v73 — 🦘 점프 손맛: 늘었다 납작 탱!
- 무엇을: 뛰어오르면 몸이 쭉 늘고, 떨어질 땐 살짝 길쭉, 땅에 닿으면 납작하게 찌그러졌다가 용수철처럼 탱 하고 돌아옴(높이 떨어질수록 더 납작). 착지 때 흙먼지 고리 + 쿵 소리, 2단 점프로 높이서 떨어지면 화면이 살짝 흔들림. 덤으로 착지 흙먼지가 화면이 빠르면 안 나오던 버그(한 프레임 전 높이만 봄)를 "이번 점프 가장 높았던 높이"로 고침.
- 어디를: 03l-step.js landPop·squash(크기만 바꿈, 그리기 호출 0, 탈것·쓰러짐 땐 원래 크기).
- 확인: 844×390 아스가르드 2단 점프 착지 순간 크기 y 0.83·x 1.09 → 1.5초 뒤 1.00으로 돌아옴, 스크린샷, pageerror 0.
### 11/6 14시 v72 — 🏅 레벨업 큰 글씨가 위쪽 띠로 쏙 올라감
- 무엇을: 레벨업·승급·칭호·이야기·미궁 층 등 큰 글씨 배너가 가운데서 톡 터진 뒤 0.9초 만에 작아지며 화면 위쪽(미니맵·HP 창 사이)으로 올라가 금테 두른 반투명 띠 위에 붙음. 빛살·금빛 테두리도 빨리 옅어지고, 전체 시간 3.4→3.1초, 글씨도 조금 작게 → 싸우는 화면 가운데를 오래 안 가림.
- 어디를: 03d-celebrate.js tickLvBanner(위치·크기만, 그리기 호출 0) · 01-head.html #lvup::before 띠·.big 글자 크기.
- 확인: 844×390 아스가르드에서 0.5초(가운데 크게)·1.5초(위쪽 띠) 스크린샷, pageerror 0.
### 11/6 11시 v71 — 🏛 수도 광장 바닥에 돌 타일·신의 문양
- 무엇을: 밋밋한 한 가지 색이던 네 수도 광장 바닥이 동심원으로 엇갈려 깐 돌 타일 + 세 줄마다 신 색이 살짝 섞인 띠 + 사방으로 뻗은 큰 판석 길 + 가운데 신 색 고리·여덟 갈래 별 문양으로 바뀜. 돌마다 밝기가 조금씩 달라 진짜 돌바닥처럼 보이고, 닳은 얼룩도 있음. 아스가르드는 눈빛처럼 밝게.
- 어디를: 03-core.js plazaTex(i)(캔버스 한 장 — 그래픽 높음 1024, 그 밖 512) · ground() 광장 재질 한 줄. 그리기 호출·폴리곤 그대로, 실패하면 옛 단색으로.
- 확인: 844×390 아스가르드(낮·오로라)·인도(해 질 녘) 스크린샷, pageerror 0.
### 11/6 11시 v70 — 🎒 주운 물건이 가방으로 쏙
- 무엇을: 길에서 ✨를 주우면 물건 아이콘(빛나는 금테 동그라미 안 🧪🎁🔮…)이 톡 튀어 올라 빙글 돌며 왼쪽 아래 「가방」 버튼으로 빨려 들어감. 들어가면 가방 버튼이 톡 튀며 물건 색으로 반짝, "+1"이 떠오름·띵 소리. 금화 주머니는 금화 칸으로(v65), 보물 상자는 금화 8개+✨⛓🎁. 함정은 안 날아감.
- 어디를: 새 파일 03t-pickfly.js(PICKFLY — 화면 위 DOM, 그리기 호출 0, 한 번에 최대 6개) · 04z-events.js pkTick·보물 상자 두 줄 · 01-head.html CSS. 줍기 규칙·양 그대로.
- 확인: 844×390 아스가르드에서 줍기 3개 + 날아가는 중 장면 스크린샷(아이콘 3개 보임), pageerror 0.
### 11/6 08시 v68 — 🐺 괴물이 살아 있는 듯 움직임(숨쉬기·두리번·뒤뚱 걸음)
- 무엇을: 가만히 있는 괴물은 몸이 늘었다 줄었다 숨을 쉬고 고개를 이리저리 두리번거림. 돌아다닐 땐 통통 튀는 걸음 + 앞으로 살짝 기울고 좌우로 뒤뚱, 방향을 틀 땐 그쪽으로 몸이 기울고, 발 디딜 때 살짝 찌그러짐. 날아다니는 괴물은 흔들흔들, 3D 뼈대 괴물은 몸 기울임만.
- 어디를: 새 파일 03s-mobanim.js(MOBANIM.apply — 숫자 계산만, 그리기 호출 0, 70m 밖은 생략) · 04-game.js tickMobs 두 줄. 괴물 위치·속도·공격 시간 그대로.
- 확인: 844×390 아스가르드(서리 거인 쫓아올 때 몸 기울임)·올림푸스 스크린샷, 각도·숨쉬기 값 확인, pageerror 0.
### 11/6 08시 v67 — ⏱ 기술 버튼 금빛 회복 고리·시계바늘 빛
- 무엇을: 기술을 쓰면 버튼 둘레 금테가 까맣게 꺼졌다가 시계 방향으로 다시 금빛으로 차오르고, 어디까지 찼는지 하얀 시계바늘 빛이 돌아감. 누르면 버튼이 꾹 눌렸다 튀어 오르며 기술 색 물결이 퍼지고, 아직 쿨타임이면 버튼이 도리도리(빨간 빛).
- 어디를: 06-ui.js sklPress(useSkill 그대로 부르고 겉모습만) · 버튼마다 .cdr 고리 하나 · 01-head.html CSS. 그리기 호출 0, 쿨타임·기술 규칙 그대로.
- 확인: 844×390 아스가르드에서 기술 1·2 쓴 뒤 스크린샷(고리 차오름·바늘 보임), 물결 생성 확인, pageerror 0.
### 11/6 05시 v66 — 🏔 먼 산에 눈 덮인 봉우리·노을빛
- 무엇을: 밋밋한 회색이던 먼 산 꼭대기에 들쭉날쭉한 눈 모자 + 골짜기 줄무늬가 생김(아스가르드·올림푸스는 많이, 인도는 조금). 해 질 녘·해 뜰 녘엔 봉우리가 주황·분홍빛으로 물들고, 밤엔 눈이 푸르스름하게 어둑, 낮엔 눈이 반짝반짝(그래픽 높음만).
- 어디를: 03j-horizon.js 셰이더에 몇 줄 + tick 에서 세계별 눈 양·노을 세기 넣기. 그리기 호출·폴리곤 그대로, PointLight 없음, 절약 모드는 반짝임 끔.
- 확인: 844×390 올림푸스 낮(눈 봉우리 또렷)·인도 낮/노을/밤 스크린샷, 전·후 비교, pageerror 0.
### 11/6 05시 v65 — 🪙 금화가 금화 칸으로 날아감
- 무엇을: 괴물을 쓰러뜨리면 그 자리에서 금화 3개(정예 5·보스 8)가 빙글빙글 돌며 톡 튀어 오른 뒤 화면 왼쪽 위 금화 숫자 칸으로 휘익 날아 들어감. 들어갈 때마다 "띵" 소리 + 금화 칸이 톡 커지며 금빛 반짝.
- 어디를: 새 파일 03r-coinfly.js(COINFLY.burst — 화면 위 작은 동그라미 DOM + 웹 애니메이션, 그리기 호출 0, 한 번에 최대 14개, 절약 모드 3개) · 04-game.js killMob 한 줄 · 01-head.html .coinfly/.cpop. 금화 양·계산 그대로.
- 확인: 844×390 아스가르드 눈밭에서 괴물 3마리 처치 장면 스크린샷(금화가 날아가는 길 보임), pageerror 0.
### 11/6 02시 v64 — 💚 물약 마시면 초록 회복 나선
- 무엇을: 물약을 마시면 몸 둘레로 초록 빛 구슬 두 줄이 빙글빙글 나선으로 올라가고, ✚ 빛 십자 3~5개가 둥실 떠오르며, 발밑에 초록 마법진, 몸이 잠깐 초록빛으로 은은히 빛남. 머리 위엔 초록 「+회복량」 숫자, 소리는 "도미솔도" 4음으로.
- 어디를: 새 파일 03q-heal.js(HEALFX.play — 나선은 점 묶음 1개·진한 초록 테두리라 눈밭에서도 보임, 1.3초 뒤 사라짐) · 04-game.js usePotion 한 줄 · 06-ui.js 몸 초록빛(맞을 때 빨간 번쩍이 먼저) · 01-head.html .lbl.dmg.heal. 회복량(50%)·물약 개수 그대로. PointLight 없음, 절약 모드는 구슬·십자 절반.
- 확인: 844×390 아스가르드 눈밭 낮(일반·절약 모드)·인도 밤 스크린샷, pageerror 0.
### 11/6 02시 v63 — ☁ 구름 그림자가 땅 위를 흘러감
- 무엇을: 낮에 커다란 구름 그늘이 땅·광장 위를 천천히 미끄러져 지나감(가장자리 부드럽게). 해가 직접 비추는 빛만 가려서 그늘 속도 하늘빛으로 은은하게 밝음. 밤엔 사라지고, 비·눈·폭풍 날엔 구름이 더 많이 덮지만 그늘은 옅게, 황금빛 날엔 구름이 적음. 던전·집·놀이 마당 안에선 꺼짐.
- 어디를: 새 파일 03p-cloudshade.js(CLOUDSHADE — 땅 재질 셰이더에 구름 무늬 계산만 추가, 그리기 호출·폴리곤 그대로) · 06-ui.js 한 줄. 그래픽 「낮음」이면 꺼짐, 배터리 절약 모드는 무늬 2겹으로 더 가볍게. PointLight 없음.
- 확인: 844×390 아스가르드 눈밭 낮에 켬/끔 비교 스크린샷(눈밭 위 그늘 무늬), 절약 모드·일반 모드 둘 다 pageerror 0.
### 11/5 20시 v62 — 🧭 금빛 나침반 미니맵
- 무엇을: 하얀 동그라미였던 미니맵 테두리를 → 위는 밝고 아래는 짙은 금빛 테두리 + 눈금 16개 + 「동·남·서」 글자 + 맨 위 빨간 보석 「북」으로 바꿈. 지도 가장자리에 살짝 그늘을 넣어 오목한 느낌, 내가 바라보는 쪽 빛 부채꼴을 더 길고 밝게(가장자리 흰 선), 파란 점 안에 하얀 화살표.
- 어디를: 04f-map.js drawMinimap(작은 미니맵만 — 큰 세계 지도는 그대로). 0.25초마다 한 번 그리는 캔버스라 성능 영향 거의 없음.
- 확인: 844×390 아스가르드·인도에서 미니맵 확대 스크린샷, 세계 지도 창 그대로, pageerror 0.
### 11/5 20시 v61 — ✨ 쓰러진 괴물이 빛 조각으로 흩어짐
- 무엇을: 괴물이 털썩 쓰러진 뒤 그냥 땅속으로 꺼지던 것을 → 몸이 하얗게 빛나며 납작하게 줄어들고, 반짝이는 마름모 빛 조각이 빙글빙글 돌며 위로 흩어져 사라짐(두 번에 나눠 톡·톡) + 맑은 "띵" 소리. 보통 괴물은 금빛, 정예는 주황, 보스는 보랏빛이고 조각 수도 더 많음.
- 어디를: 03i-hitfeel.js 새 SHARD(Points 하나·그리기 1번·조각 120개 돌려씀, 셰이더로 마름모+하얀 속) · HITF.tick 사라짐 단계. PointLight 없음, 배터리 절약은 조각 절반. 경험치·금화·떨어지는 물건 그대로.
- 확인: 844×390 아스가르드 눈밭·인도·올림푸스에서 괴물·보스 쓰러짐 스크린샷(금빛·보랏빛 조각), pageerror 0.
### 11/5 17시 v60 — 💦 물 위를 걸으면 찰방 물보라
- 무엇을: 연못·분수·강 물 위를 걸으면 걸음마다 발밑에서 하얀 물방울이 톡톡 튀고 물결 고리가 동그랗게 퍼져 나감(달리면 더 크게) + 작은 "찰방" 소리. 물속에 가만히 서 있으면 1.3초마다 잔물결, 점프했다 물에 내려앉으면 큰 고리 두 겹 + 물방울 12개 "첨벙". 흙먼지·발자국은 물 위에선 안 나옴.
- 어디를: 03l-step.js(STEP — 물 웅덩이 목록 scanWater 15초마다, 둥근 물은 반지름·네모 물은 가로세로로 정확히 안쪽인지, 땅에 덮인 물·물 위 나무판은 제외 / 고리 7개 돌려씀, 물방울은 원래 먼지 스프라이트 재사용). 물 가장자리 거품 띠는 v25 셰이더에 이미 있어 그대로. PointLight 없음, 배터리 절약은 고리 4개.
- 확인: 844×390 인도 황금 사원 연꽃 연못에서 걷기·첨벙 스크린샷(고리 겹겹·물방울), 아스가르드 분수·땅에 덮인 연못 판정 확인, pageerror 0.
### 11/5 17시 v59 — 👑 화면 위 보스 체력판
- 무엇을: 보스 곁에 가면 화면 위에 동그란 초상 칸(늑대🐺·서리거인🧊·뱀🐍 등 모양별 그림)과 「지역 보스·세계 보스·거대 보스·승급 시험·이야기 보스·미궁 보스」 색 띠, 이름·Lv·파워, 체력 숫자(남은/전체·%), 3단계 마름모가 있는 넓은 판이 톡 튀어 내려옴. 체력이 ⅔·⅓ 아래로 내려가면 판이 번쩍하며 「⚡ 2단계 — 화가 났다!」「🔥 3단계 — 마지막 힘!」 글씨와 낮은 소리, 3단계엔 초상 테두리가 빨갛게 숨쉼. 종류마다 테두리 색이 다름(세계 보랏빛·거대 주황·시험 하늘빛…).
- 어디를: 새 파일 03o-bossbar.js(BOSSBAR.update), 04-game.js tickMobs 한 줄, 01-head.html 판 HTML·CSS(가로 화면은 맨 위 가운데, 전쟁 막대가 있으면 그 아래로). 보스 능력·체력 그대로 — 단계는 보이는 것만.
- 확인: 844×390 아스가르드 눈밭에서 서리거인 100%·56%(2단계)·20%(3단계·세계 보스 색) 스크린샷, 왼쪽 정보창·오른쪽 버튼과 안 겹침, pageerror 0.
### 11/5 14시 v58 — ⚔ 무기 궤적 초승달 · 장비 빛 감기
- 무엇을: 칠 때 얇은 고리 대신 무기 등급 색(일반 회색·희귀 파랑·영웅 보라·신화 금빛) 초승달이 휙 지나감 — 가운데 굵고 끝은 가늘며, 머리 쪽은 하얗게 빛나고 꼬리는 스르륵 사라짐. 칠 때마다 왼→오·오→왼 번갈아, 망치는 더 굵고 크게, 창은 앞으로 길게 찌르는 빛. 장비를 끼면 등급 색 빛 띠 두 줄이 발밑에서 머리 위로 빙글빙글 감아 올라감.
- 어디를: 새 파일 03n-slash.js(SLASH — 초승달 4개 돌려씀·장비 빛 원기둥 1개, 셰이더), 04-game.js attack 한 줄, 03c-models.js refreshGear 한 줄, 06-ui.js tick 한 줄. 밝은 눈밭에서도 보이게 더하기 섞기 대신 보통 섞기. 예전 fxArc 가 칠 때마다 새 도형을 만들고 안 지우던 것도 사라짐. 피해·사거리 그대로.
- 확인: 844×390 아스가르드 눈밭에서 신화 망치(금빛)·영웅 검(보라)·희귀(파랑) 궤적, 장비 빛 감기 스크린샷, pageerror 0.
### 11/5 14시 v57 — 🐣 신수가 통통·폴짝·♥
- 무엇을: 신수가 걸을 때 몸이 눌렸다 늘어나며 통통 튀고(슬레이프니르는 흔들목마처럼 앞뒤로), 방향을 틀 때 몸을 기울이고, 눈을 깜빡임. 날아다니는 신수는 앞으로 숙이며 날개를 더 세게 파닥임. 공격할 땐 앞으로 콩 돌진. 가만히 4~9초 있거나 내가 괴물을 잡으면 폴짝 뛰며 한 바퀴 돌고(눈웃음) 머리 위에 ♥·♪ 가 톡 튀어나와 떠오름(친구 신수도 똑같이).
- 어디를: 04d-fun.js followPet → petAnim(새)·petJoy·petEmo(스프라이트 최대 6개 돌려씀)·tickPetFX, makePet 눈 기억, petOnKill 한 줄. 피해·금화·경험치 그대로, 폴리곤 늘지 않음.
- 확인: 844×390 아스가르드 눈밭에서 슬레이프니르 ♥·그리핀 ♪ 스크린샷, pageerror 0.
### 11/5 14시 v55 — 🌲 나무가 바람에 살랑살랑
- 무엇을: 세계 곳곳의 나무(KayKit 소나무·활엽수)가 바람에 살랑살랑 흔들림 — 밑동은 그대로, 꼭대기로 갈수록 크게 휘고, 나무마다 박자가 달라 숲이 물결치듯 움직이며 가끔 돌풍처럼 한쪽으로 더 기울었다 돌아옴(풀은 원래 흔들림).
- 어디를: 03c-models.js treeSwayMat(새 — 나무 재질만 복사해 정점 셰이더에서 휘게), onHexReady 한 줄. 높음 그래픽일 때만, 그리기 호출·폴리곤 그대로, 건물·바위는 안 흔들림.
- 확인: 844×390 아스가르드 눈밭·에덴 풀밭에서 시간 1.6초 차이 두 장 비교(나무 끝이 움직임, 밑동 고정), 셰이더 오류·pageerror 0.
### 11/5 14시 v54 — 💥 치명타 숫자 별빛 터짐 · 연타 숫자 쌓기
- 무엇을: 치명타 숫자가 더 크게(금빛+주황 테두리) 튀어나오며 뒤에서 금빛 별빛 줄기가 빙글 돌며 퍼짐. 같은 괴물을 빠르게 연달아 치면 숫자가 한 자리에 겹치지 않고 좌우로 엇갈리며 위로 층층이 쌓이고, 3번째부터 괴물 오른쪽에 주황 배지 「연타 ×N」 + 합친 피해 숫자가 톡톡 커지며 갱신(1.3초 안 치면 사라짐).
- 어디를: 03-core.js floatDmg(DMGST — 최근 맞은 자리 12개만 기억, 새 3D 없음), 01-head.html 숫자 애니메이션에 --sy(쌓기 높이) + .burst·.combo CSS. 피해량·치명타 확률 그대로.
- 확인: 844×390 아스가르드 눈밭에서 5연타(치명타 2) 스크린샷, 숫자·배지 겹치지 않음, 오류 0.
### 11/5 08시 v50 — ✨ 밤 반딧불·별똥별
- 무엇을: 밤이 되면 내 둘레에 반딧불이 둥실둥실 떠다니며 깜빡임(에덴 금빛, 아스가르드 오로라 초록, 인도 분홍, 올림푸스 하늘빛 — 밝은 눈밭에서도 보이게 진한 색). 맑은 밤엔 4~9초마다 화면 위쪽에서 별똥별이 꼬리를 끌며 스윽 지나가고 작은 "티링" 소리. 비·폭풍·눈보라 땐 안 나옴.
- 어디를: 새 파일 03m-night.js(NIGHTFX — 반딧불 Points 1개, 위치·깜빡임 모두 셰이더 계산 / 별똥별 사각형 1~2개, 화면 기준 자리), 06-ui.js 한 줄. 먼 물체 숨기기(cullFar)가 세계 좌표 정점을 쓰는 물체를 숨기던 문제 피함(cullR=-1, v48 전쟁 깃발에도 적용). PointLight 없음, 배터리 절약은 반딧불 40개·별똥별 1개.
- 확인: 844×390 아스가르드 밤·에덴 밤 반딧불·별똥별 스크린샷, 오류 0.
### 11/5 08시 v48 — 🚩 전쟁 연출(깃발·전투 개시 배너·진영 빛 고리)
- 무엇을: 전장에 진영 색 깃발 5개(수비대 큰 깃발 2개는 제단 양옆, 공격대 깃발 3개는 세 갈래 진지)가 금테·마름모 문양·제비꼬리 모양으로 바람에 펄럭임. 병사 발밑에 진영 색 빛 고리가 빙글 돌고(맞으면 하얗게), 전투가 시작되는 순간 "⚔ 전투 개시!" 큰 배너가 쾅 내려앉고 빛이 스윽 지나가며 뿔나팔 두 번 + 함성 소리 + 화면 흔들림·진동.
- 어디를: 새 파일 04ba-warfx.js(WARFX — 깃대·꼭지 InstancedMesh 2 + 천 셰이더 5 + 고리 InstancedMesh 1, 배너 CSS·DOM), 04b-war.js tickWar 맨 앞 한 줄. 점수·병사 수·보상 그대로, PointLight 없음, 전장 90걸음 안에서만 보임.
- 확인: 844×390 수비대 합류 → 전투 시작 순간 배너·깃발·고리 스크린샷(눈밭·풀밭), 고리 색 버퍼 크기 버그 잡음, 오류 0.
### 11/5 05시 v46 — 🎨 색감 톤 보정(세계별 분위기 색)
- 무엇을: 화면 전체 색을 영화처럼 다듬음 — 에덴은 따뜻한 금빛, 아스가르드는 차가운 푸른 그림자, 인도는 노을 자줏빛·진한 색, 올림푸스는 맑은 청록+금빛, 밤엔 달빛처럼 푸른 그림자·짙은 가장자리, 미궁은 보랏빛+어두운 가장자리, 태양의 사막은 뜨거운 주황. 다른 땅으로 걸어가면 1초쯤에 걸쳐 스르륵 바뀜. 밝기는 그대로(눈밭이 하얗게 날아가지 않게 맞춤).
- 어디를: 03b-visual.js 마지막 합성 셰이더에 lift·gain·con·sat·vig 몇 줄 + GRADE(새, 0.5초마다 지금 땅 확인), 06-ui.js 한 줄. 높음 그래픽(절약 끔)일 때만 셰이더, 배터리 절약 모드에선 화면 가장자리만 세계 색으로 물드는 고정 그림 한 장(바뀔 때만 다시 씀).
- 확인: 844×390 아스가르드 밤·인도 밤·에덴 낮, 보정 전/후 나란히 비교(평균 밝기 차 1% 안), 절약 모드 가장자리 확인, 오류 0.
### 11/5 05시 v45 — ❤️ 괴물·보스 체력바 게임다운 디자인
- 무엇을: 괴물 머리 위 체력바가 금테(보스는 두꺼운 금테+금빛 후광)·10칸 눈금·위쪽 광택·빨강 그라데이션으로 바뀜. 맞으면 줄어든 만큼 흰(크림색) 잔상이 0.4초 남았다가 스르륵 따라 줄어들어 "얼마나 깎였는지" 한눈에 보임. 30% 아래면 막대가 깜빡깜빡. 화면 위 보스 체력바·거대 보스 체력바도 똑같이.
- 어디를: 03-core.js hpBar(새 — 값이 바뀔 때만 style 씀), 04-game.js 괴물 이름표·보스바, 04d-fun.js 거대 보스, 01-head.html 끝 CSS. 3D 그리기 늘지 않음, 절약 모드에선 깜빡임 끔.
- 확인: 844×390 아스가르드 눈밭에서 일반 괴물·보스 맞은 직후(흰 잔상)·1초 뒤(잔상 따라 줄어듦) 스크린샷, 오류 0.
### 11/5 02시 v44 — 👣 발자국·발먼지
- 무엇을: 걸을 때 무작위로 튀던 작은 점 대신, 발이 땅에 닿는 순간마다 왼발·오른발 번갈아 발밑에서 먼지가 뒤로 퐁 퍼짐. 아스가르드 눈밭은 눈가루 + 눈 위에 발자국(몇 초 뒤 사라짐), 모래 땅은 모래먼지 + 발자국, 풀밭은 옅은 흙먼지, 수도·미궁은 돌먼지. 질주·신수 타기 땐 먼지 크게, 점프 뒤 내려앉으면 먼지 고리 + 두 발자국.
- 어디를: 새 파일 03l-step.js(STEP.tick, 미리 만든 먼지 10~18장·발자국 8~14장을 돌려 씀), 06-ui.js 이동 줄 하나 바꿈. PointLight 없음, 새로 만들어 버리는 것 없음.
- 확인: 844×390 아스가르드 눈밭(밤·낮)·에덴 풀밭에서 걷기·점프 착지 스크린샷, 발자국 개수 확인, 오류 0.
### 11/5 02시 v43 — 🎒 메뉴 창 게임다운 디자인
- 무엇을: 가방·상점·칭호 등 목록 줄에 등급 색 왼쪽 띠 + 등급 색으로 은은히 물든 바탕, 아이콘 칸이 등급 색 보석 칸(위 광택·안쪽 그림자)으로 바뀜. 영웅은 보랏빛 빛남, 신화는 금빛 빛남 + 줄 위로 빛이 스윽 지나감. 탭은 금속 버튼(고른 탭은 금빛 + 아래 작은 화살표), 사기·끼기·팔기 버튼에 광택·눌림, 소제목 옆에 금줄. 창 안쪽 금줄이 목록을 내리면 글자 위로 지나가던 것 고침.
- 어디를: 01-head.html 끝 CSS(.row.rr·--rc·rrShine·.tab·.buy), 06-ui.js rarTag(data-r)·rowRar(새, card 열 때 한 번). 3D 그리기 없음, 배터리 절약 모드에선 신화 빛 지나감 끔.
- 확인: 844×390 가방(일반·희귀·영웅·신화)·상점 3탭 스크린샷 비교, 오류 0.
### 11/4 23시 v41 — ✨ 기술 준비 알림
- 무엇을: 기술 쿨타임 동안 버튼이 흐려지고 남은 초가 버튼 한가운데 큰 흰 글씨(검은 테두리)로 보임. 쿨타임이 끝나는 순간 버튼이 톡 튀어 커졌다 돌아오고, 금빛 고리가 바깥으로 퍼지며 안쪽이 하얗게 번쩍 + 작은 "딩" 소리(기술마다 음 높이 다름).
- 어디를: 01-head.html 끝 CSS(.cool·.ready·sklPop·sklRing·sklFlash), 06-ui.js HUD 쿨타임 줄 + sklReady(새). 상태가 바뀔 때만 class 바꿈(매 장 DOM 안 씀), 3D 그리기 없음.
- 확인: 844×390 아스가르드 눈밭·올림푸스에서 쿨타임 중·준비 순간 스크린샷, 오류 0.
### 11/4 23시 v40 — 🤝 친구 기술도 화려하게
- 무엇을: 함께하는 친구가 기술을 쓰면 예전엔 작은 고리 하나뿐이었는데, 이제 내 기술처럼 발밑 빙글 마법진 + 몸 빛 + 그 세계 기술 모양(퍼지는 충격파 / 토르 계열은 바라보는 쪽으로 뻗는 빛줄기 / 질주 잔상 / 번개)이 보임. 50걸음 안 친구만, 같은 친구는 0.35초에 한 번.
- 어디를: 03f-skillfx.js SFX.peer(새), 05-net.js 받는 쪽 한 줄만(보내는 메시지 형식 그대로). 배터리 절약 모드에선 번개 1개만, PointLight 없음.
- 확인: 844×390 아스가르드 눈밭에서 친구 셋(천사·토르·다른 세계) 동시 기술 스크린샷, 오류 0.
### 11/4 20시 v39 — 🛡️ HUD 금테 디자인 + 눌림 반짝
- 무엇을: 아래 메뉴 버튼·확대/집/소리 버튼·내 상태 창·지역 이름표가 금속 금테(위는 밝고 아래는 진한 금빛 그라데이션) + 위쪽 광택 + 아래 두께 그림자로 바뀜. 상태 창 모서리에 금빛 보석, 안쪽 얇은 금줄. 기술·공격 버튼과 미니맵에 금 고리 테두리. 체력·경험치 막대에 광택. 버튼을 누르면 쑥 들어가며 밝아지고, 그 자리에서 금빛 고리가 퍼짐.
- 어디를: 01-head.html 끝 CSS(테두리 그라데이션 border-box·::after 광택·.prfx), 06-ui.js 눌림 반짝(문서 pointerdown 하나, 동시 최대 4개·0.32초). 3D 그리기 늘지 않음, 계속 도는 애니 없음. 세로 화면에선 아래 메뉴 버튼이 넘치지 않게 좁힘.
- 확인: 844×390 아스가르드·인도, 390×844 세로 스크린샷, 오류 0.
### 11/4 20시 v38 — 🎯 괴물 공격 예고
- 무엇을: 괴물이 때리기 직전(보통 0.5초·보스 0.7초) 발밑에 빨간 경고 원(테두리·안쪽 눈금)이 생기고 가운데부터 빨갛게 차오름 → 다 차면 주황빛으로 번쩍하며 공격. 그동안 몸이 납작하게 움츠리고 뒤로 젖혀지며 빨갛게 달아오름. 모습만 — 공격 시간·피해·규칙 그대로(쿨타임을 읽기만).
- 어디를: 새 파일 03k-warn.js(WARN.begin·tick·end, 셰이더 원 재사용 풀 최대 8장·절약 4장), 04-game.js tickMobs 세 줄. PointLight 없음.
- 확인: 844×390 아스가르드 눈밭·올림푸스 풀밭에서 차오름 단계별(20·50·85%) 스크린샷, 오류 0.
### 11/4 17시 v35 — 🏔️ 먼 산 실루엣 + 가까이 볼 때 올려다보기
- 무엇을: 세상 둘레 먼 곳에 산줄기 두 겹(먼 산 연하게·앞 산 진하게, 밑동은 안개에 묻히고 꼭대기는 살짝 밝게)이 하늘색을 따라 낮·밤·세계 색으로 바뀜(인도 노을엔 보랏빛 산). 확대(가까이)할수록 카메라를 조금 낮추고 살짝 올려다봐 하늘·산이 더 보임(기본 거리에선 거의 그대로).
- 어디를: 새 파일 03j-horizon.js(HORIZON, 그리기 1번·삼각형 ~1500개·셰이더), 06-ui.js 카메라(lift)·메인 루프. 미궁·집 안에선 숨김, 축소하면 산도 멀리 밀려 땅을 안 가림. PointLight 없음.
- 확인: 844×390 아스가르드·인도·올림푸스 확대 0.6/1/2.5 켜기·끄기 비교, 오류 0.
### 11/4 17시 v34 — 💥 타격 손맛(밀림·멈춤·쓰러짐)
- 무엇을: 맞은 괴물이 맞은 반대쪽으로 휙 밀렸다 돌아오고 뒤로 젖혀짐(센 기술·치명타일수록 더, 보스는 조금만 — 모습만, 실제 자리·규칙 그대로). 맞는 순간 0.05초(치명타 0.09초) 동작이 딱 멈추는 히트스톱. 죽으면 바로 사라지지 않고 뒤로 털썩 쓰러짐(3D 모델은 쓰러지는 동작) → 1초쯤 누워 있다 흙먼지와 함께 땅속으로 스르르.
- 어디를: 새 파일 03i-hitfeel.js(HITF.knock·apply·die·tick), 04-game.js damageMob·killMob·removeMob·tickMobs, 03c-models.js tickMixers(멈춤 동안 동작 정지), 06-ui.js 메인 루프. 새 그리기 없음, 쓰러진 몸 최대 8개(배터리 절약 4개), PointLight 없음.
- 확인: 844×390 아스가르드 눈밭에서 트롤·늑대·드라우그 맞기·밀림·쓰러짐 스크린샷, 쓰러진 몸 2초 뒤 0개로 정리, 오류 0.
### 11/4 14시 v30 — 🎁 보물 획득 연출
- 무엇을: 괴물이 장비를 떨어뜨리면 보물상자가 톡 튀어나와 통통 튀고 덜컹덜컹 → 뚜껑이 열리며 등급 색 빛기둥(일반 회색·희귀 파랑·영웅 보라·신화 금빛, 높은 등급일수록 굵고 높게)과 빛가루, 영웅부터 충격파·팡파르, 신화는 화면 흔들림 → 빛 구슬이 포물선으로 날아와 내 몸에 쏙.
- 어디를: 새 파일 03h-loot.js(LOOT.drop, 상자 모양·재질 공유), 04-game.js killMob 드롭 줄. 빛기둥은 진한 색 겉껍질(보통 섞기)+빛 속심 → 눈밭에서도 색이 보임(처음엔 하얗게 바래서 고침). PointLight 없음.
- 확인: 844×390 아스가르드 눈밭에서 4등급 동시에 튀기·열림·사라짐 스크린샷, 보스 처치로 실제 드롭 경로도 확인, 오류 0.
### 11/4 14시 v29 — 🌋 거대 보스 등장 연출
- 무엇을: 거대 보스가 처음엔 땅속에 묻혀 있다가, 내가 58걸음 안으로 오면 땅에 붉은 고리·빛이 번지고 낮은 울림 소리 → 2.4초 동안 쿵쿵 화면이 흔들리며 몸이 솟아오름(쿵마다 흙먼지·돌가루) → 다 솟으면 큰 충격파·불꽃·진동. 화면 가운데 큰 글씨 「⚠ 이번 주 거대 보스 / 거대 ○○ / 빨간 고리 피해요」(빨간 빛살).
- 어디를: 04d-fun.js titanIntro·titanSink(새 함수), titanSpawn·tickTitan. 레벨업 배너(lvBanner)·SFX 재사용, 그리기 호출 거의 안 늘어남, PointLight 없음.
- 확인: 844×390 아스가르드 세계의 중심에서 다가가기 전(땅속 y=-9.7)·솟는 중·다 솟음(y=0) 스크린샷, 오류 0.
### 11/4 08시 v26 — ✨ 첫 화면 꾸미기
- 무엇을: 첫 화면 뒤에 흐리게 깔리던 게임 버튼·미니맵을 숨기고, 빙글 도는 3D 세계가 또렷이 비치게(가장자리만 어둡게). 로고 뒤로 금빛 빛살이 천천히 돌고, 빛가루가 아래에서 둥실 떠오름. 로고는 금빛 그라데이션 글씨 + 반짝 빛이 훑고 지나감, 「WAR OF GODS」 양옆에 금줄. 이어하기는 세계 색 영웅 카드(문장·이름·세계·계급·Lv) + 숨 쉬듯 커졌다 작아지는 「⚔️ 계속하기」 + 💡 오늘의 팁(9가지 중 하나). 세계 고르기 카드는 차례로 톡톡 등장.
- 어디를: 01-head.html 끝에 첫 화면 CSS(:has(#title) 로 HUD 숨김·tRays·tGlow·빛가루 s·tShine·tHero·tPulse·tTip), 06-ui.js showTitle·TTIPS. 3D 그리기 늘지 않음(CSS만), 빛가루 그래픽 높음 18개·낮음 9개.
- 확인: 844×390 새로 시작·이어하기·비밀번호 화면, 390×844 세로, 게임 들어가면 HUD 다시 보임, 오류 0.
### 11/4 08시 v25 — 💧 살아 움직이는 물
- 무엇을: 고친 버그 — 물결 시간이 복사돼 멈춰 있어서 물이 그냥 파란 판이었음. 이제 물결 무늬가 천천히 흐르고, 하늘 색이 비치고(비스듬히 볼수록 더), 물속에 일렁이는 빛 무늬(코스틱), 햇빛 반짝이가 반짝반짝, 물가에 하얀 거품 테두리 + 안쪽으로 밀려오는 잔물결 고리. 밤에는 어두운 남색 + 은빛 달 반짝이(예전엔 밤에도 형광 파랑).
- 어디를: 03-core.js WATER 셰이더(값 노이즈 3겹 → 물결 법선, 사각 연못은 `sq` 표시로 네모 테두리), 03b-visual.js dayNight 에서 낮밤·해 방향·그래픽 높음(가는 물결·반짝이 더) 전달. 그리기 호출 늘지 않음, PointLight 없음.
- 확인: 844×390 아스가르드 분수 낮·밤, 인도 연못 전·후 비교, 오류 0.
### 11/3 19시 v23 — 💤 쉬는 친구 꿈결 연출
- 무엇을: 접속 안 하고 쉬는 친구가 사냥터에 보일 때 몸이 살짝 비치는 푸른 꿈빛(반투명·그림자 없음·검은 외곽선 숨김)으로 바뀌고, 발밑에 천천히 숨 쉬듯 커졌다 작아지는 꿈빛 고리(작은 별 무늬)가 돌고, 머리 위로 "Z" 세 개가 번갈아 둥실 떠오르며 커지다 사라짐. 그래픽 높음이면 몸 둘레에 별빛 가루가 천천히 솟음. 접속 중인 친구·나와 한눈에 구별됨.
- 어디를: 새 파일 03g-dream.js(DREAM.dreamify·make·tick·drop, 캔버스 무늬 3장 한 번만), 04c-mmo.js makeGhost·dropGhost·tickGhosts(55m 안에서만 보임). 재질은 그 친구 것만 복사. PointLight 없음.
- 확인: 844×390 에덴·아스가르드·인도에서 가짜 쉬는 친구 3명 스크린샷(처음엔 눈밭에서 하얗게 묻혀 안 보여 → 색을 더 푸르게·덜 투명하게), 오류 0.
### 11/3 19시 v21 — 기술 이펙트 다듬기
- 무엇을: 기술을 쓰면 발밑에 세계 색 마법진(육망성·룬 눈금)이 빙글 돌며 펼쳐짐. 범위 기술은 부드러운 빛 고리 2겹 + 하얀 안쪽 고리 + 흙먼지가 사방으로 퍼짐. 일직선 기술(미카엘의 창·천둥의 망치·포세이돈의 해일)은 앞으로 쭉 뻗는 빛줄기(하얀 심 + 진한 색 테두리, 가로·세로 두 장이라 어느 각도에서도 보임) + 잔상 + 땅에 그을린 자국 + 끝에서 충격파. 번개는 떨어진 자리에 충격파. 하누만 도약은 빛 줄무늬 잔상. 예전 하얀 공 폭발(fxFlash)은 부드럽게 퍼지는 빛으로.
- 어디를: 새 파일 03f-skillfx.js(SFX.runeAt·shock·dust·beamLine·speed·glow, 캔버스 무늬 5장 한 번만 만듦), 04-game.js useSkill, 03-core.js fxFlash. 눈·모래처럼 밝은 바탕에서 안 보이던 것 → 테두리는 색을 진하게 만든 보통 섞기로. 잔상·먼지는 그래픽 높음일 때 더 많이. PointLight 없음.
- 확인: 844×390 4세계 기술 전·후 비교(이펙트 시간을 멈춰 순간 포착), 오류 0.
### 11/3 14시 v20 — 세계별 하늘 분위기
- 무엇을: 아스가르드 = 북쪽 하늘에 초록·파랑·보라 오로라 커튼이 일렁임(밤엔 진하게, 낮엔 희미하게, 눈보라 땐 약하게). 에덴 = 낮에 황금 빛줄기가 비스듬히 내려옴. 인도 = 분홍 꽃잎이 빙글빙글 돌며 떨어짐. 올림푸스 = 먹구름 띠 + 3.5~8초마다 가지 친 번개가 앞쪽 땅에 내리꽂히고 구름이 번쩍·멀리 천둥 소리(폭풍 땐 2.5배 자주).
- 어디를: 새 파일 03e-atmo.js(ATMO.tick·strike), 06-ui.js 메인 루프에서 호출(미궁 안·중앙 광장에선 꺼짐). 보이는 세계 것만 그림, 세계당 그리기 1~3번, PointLight 없음, 꽃잎은 인스턴스 한 번.
- 확인: 카메라가 내려다보는 각도라 처음 하늘 높이 둔 것은 안 보였음 → 앞쪽 낮은 곳으로 옮김. 844×390 켜기/끄기 비교 스크린샷 4세계 · 번개 3장, 오류 0.
### 11/3 10시 v18 — 레벨업·승급 연출
- 무엇을: 레벨업하면 발밑에서 금빛 빛기둥이 하늘로 솟고, 고리 3개가 몸을 감싸며 떠오르고, 빛가루가 나선으로 솟음 + 화면 가장자리 금빛 번쩍 + 가운데 큰 글씨 "LEVEL UP / Lv N / 체력 +22 · 공격 +3"(햇살 무늬 회전). 승급은 세계 색 빛기둥 3겹·고리 5개·큰 계급 이름·진동. 배너가 떠 있는 동안 다른 알림은 아래로 내려 겹치지 않게.
- 어디를: 새 파일 03d-celebrate.js(fxPillar·fxRiseRing·fxRiseDust·lvBanner·tickLvBanner), 03-core.js gainXp·tickFX(f.tick), 04-game.js finishTrial, 06-ui.js 메인 루프, 01-head.html #lvup·#lvglow CSS. 배너는 CSS 애니메이션 대신 게임 시간으로 움직임. 낮음 그래픽은 빛기둥 1개·빛가루 적게.
- 확인: 844×390 레벨업·승급 스크린샷(처음엔 빛기둥이 너무 하얘서 굵기·밝기 줄임, 알림 글씨 겹침 고침), 효과 다 끝나면 FX 0개로 정리됨, 오류 0.
### 11/3 v16 — (사용자 요청) 가로 화면, 선명한 글씨, 높은 점프·피하기
- 무엇을: 가로 화면 배치(HUD·미니맵·버튼·전쟁 막대·창·첫 화면을 가로에 맞춤), 앱 설치(manifest)도 가로, 안드로이드는 가로 고정 시도, 세로로 들면 "가로로 돌려 주세요" 안내(그냥 세로 버튼). 이름표를 정수 픽셀 위치로 + 흐린 그림자 대신 또렷한 테두리, 알림 글씨도 테두리. 점프 높이 약 1.5m → 3m, 공중에서 한 번 더(2단 점프·한 바퀴 돌기), 공중 0.8m 위에서는 괴물·병사·화살·발구르기·PvP 공격을 "피함!".
- 어디를: 01-head.html(가로 미디어 쿼리·#rotate·글씨), 03-core.js(placeLabel·lockLand), 06-ui.js(jump·begin), 04-game.js(hurtPlayer), build.py(orientation).
- 확인: 844×390 가로 스크린샷(게임·첫 화면·전쟁 창), 390×844 세로 안내, 점프 회피(공중 데미지 0 · 땅 50), 오류 0.
### 11/3 v15 — (사용자 요청) 확대·축소 폭, 구글 지도 느낌 지도, 전쟁 다양화, 날아가는 무기
- 무엇을: 확대 0.6~4.5배(예전 0.55~1.8, 멀리 볼 때 안개·그림자 범위도 넓힘, 가까이 볼 때 낮은 각도). 지도 = 진짜 높이 음영·바다·숲·물·광장·건물 지붕·노란 큰길 바탕 + 점선 영토·빨간 핀·파란 내 위치·파란 길 안내 경로·나침반. 전쟁 = 공격대가 정면·왼쪽·오른쪽 세 갈래에서 분대로, 수비대는 제단 둘레 진, 궁수(화살 포물선)·창병(창 던지기)·전사·대장. 내 무기: 활은 화살, 지팡이는 마법탄, 창은 긴 찌르기 + 「던지기」 버튼(무기마다 창·손도끼·돌아오는 망치·단검 부채·화살비·큰 불덩이).
- 어디를: 06-ui.js(ZMIN/ZMAX·fitShadow·카메라), 04f-map.js(새 지도), 03-core.js(TREEPOS), 04b-war.js(병사 전부 새로), 04e-combat.js(투사체·던지기), 04-game.js(attack), 05-net.js(친구가 쏜 것 보이기), 01-head.html(던지기 버튼), 03c-models.js(꾸미기 무기에 창 2종).
- 확인: 헤드리스로 지도 2종·최대/최소 확대·전쟁(궁수·창병·세 갈래)·활/창 던지기 스크린샷, 오류 0.
### 11/2 v13 — 타격감: 데미지 숫자 + 히트 플래시
- 무엇을: 데미지 숫자가 몬스터 위에서 "톡" 커졌다 떠오르게(두꺼운 외곽선, 좌우로 살짝 흩어짐), 치명타는 금색·크게·흔들림+"치명타!", 금화는 노란색. 몬스터가 맞으면 0.15초 하얗게 번쩍, 내가 맞으면 빨갛게 번쩍.
- 어디를: 01-head.html(.lbl.dmg em, dmgPop/dmgCrit/dmgGain), 03-core.js floatDmg, 03b-visual.js hitTint(맞은 캐릭터만 재질 복사), 04-game.js 몬스터 루프, 06-ui.js 메인 루프.
- 확인: 고친 버그 — 예전엔 CSS 애니메이션이 위치를 덮어써서 숫자가 화면 왼쪽 위로 날아가 거의 안 보였음. 스크린샷으로 숫자가 몬스터 위에 뜨고, 맞은 몬스터만 하얘지는 것 확인(같은 종류 다른 몬스터는 그대로). 오류 0.
