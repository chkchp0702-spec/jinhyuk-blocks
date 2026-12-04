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
| 102 | 아스가르드 눈밭 땅에 반짝이는 눈 결정 반사(높음만, 땅 셰이더) | 04zzr-wetground.js 방식 — 11/17 20시 시도 ❌(시간 안에 반짝이가 화면에 안 보임). 배운 것: ①발밑 땅은 TERRAIN 이 아니라 게임 시작 뒤 생기는 지역 바닥 원판(CircleGeometry y0.04, 색 c9d8e6) → 시작 뒤 다시 찾아 붙여야 함 ②조각 셰이더에서 length(cameraPosition-월드좌표)가 0/무한처럼 나옴(near=0) → 거리·칸 좌표는 정점에서 계산해 넘길 것 ③눈 색은 선형 공간이라 밝기 기준 .4~.58, 채도는 비율로 ④흰 땅에 흰 반짝이는 묻힘 → 살짝 푸른/무지개 색·십자 별 모양 필요 | ⏳ 다시 |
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
| 182 | 해 뜰 때·질 때 긴 그림자(그림자 방향·길이 시간 따라) — 높음만 | 03b-visual.js 밤낮 · sun | ⏳ |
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
| 199 | 해 뜰 때·질 때 하늘 쪽 산 능선에 금빛 테두리 + 긴 노을 띠 구름 | 03j-horizon.js · 03ja-skycloud.js | ⏳ |
| 200 | 금화·보석 떨어질 때 땅에 닿는 순간 반짝 별 + 작은 튐 그림자 | 04zzzv-coin3d.js | ⏳ |
| 201 | 수도 광장 돌바닥 틈새에 작은 풀·이끼(묶음 1, 수도 가까이만) | 04zzzzn-roadstone.js 방식 | ⏳ |
| 202 | 가방 창 장비 칸 눌렀을 때 칸이 톡 눌렸다 튀어나오는 손맛(CSS만) | 01-head.html .slot:active | ⏳ |
| 203 | 보스·정예 이름표 체력바가 깎일 때 흰 잔상 막대가 뒤따라 줄어듦 | 03x-mobtag.js | ⏳ |
| 204 | 물가 바위에 물 젖은 짙은 띠(바위 아래쪽 색 어둡게, 셰이더) | 04zzzzk-shore.js · 03c-models.js rock | ⏳ |
