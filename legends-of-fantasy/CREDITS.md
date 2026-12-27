# LEGENDS OF FANTASY — 모델·음악 출처

모두 CC0(퍼블릭 도메인)이라 출처 표시가 꼭 필요하지는 않지만, 만든 분들께 고마운 마음으로 적어 둠.

## 3D 모델 (models/)
| 파일 | 원본 | 만든 이 | 라이선스 |
|---|---|---|---|
| knight, mage, ranger, rogue, barbarian | KayKit : Adventurers Character Pack 1.0 — https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 | Kay Lousberg (kaylousberg.com) | CC0 |
| skel, skelw | KayKit : Skeletons Character Pack 1.0 — https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0 | Kay Lousberg | CC0 |
| slime, bat, dragon | LowPoly Animated Monsters — https://opengameart.org/content/lowpoly-animated-monsters | Quaternius | CC0 |
| wolf | Animated Animales Low Poly (Animal Pack Vol.2) — https://opengameart.org/content/animated-animales-low-poly | Quaternius | CC0 |
| imp, demon, cyc, yeti, ghost, tree, crab | Textured Cute Monster Pack (Aug 2020) — https://opengameart.org/content/textured-cute-monster-pack | Quaternius | CC0 |
| env (집·나무·바위·산·소품 36개를 한 파일로) | KayKit : Medieval Hexagon Pack 1.0 — https://github.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0 | Kay Lousberg | CC0 |

고친 점: 쓰는 애니메이션·무기만 남기고 이름을 짧게 바꿈(idle, run, atk1, die …). FBX는 glTF로 바꿈. 그림은 256px로 줄임.

## 음악 (music/) — 모두 OpenGameArt.org, CC0
| 파일 | 쓰는 곳 | 원곡 페이지 |
|---|---|---|
| town.mp3 | 첫 화면·초보자 마을 | Town Theme RPG — https://opengameart.org/content/town-theme-rpg |
| field.mp3 | 밝은 지역(왕국 변두리·정령의 숲·초원) | Adventure Time — https://opengameart.org/content/adventure-time |
| dark.mp3 | 어두운 지역(광산·마왕의 성·무덤·균열) | Evil Approach — https://opengameart.org/content/evil-approach |
| mystic.mp3 | 신비한 지역(신전·사막·뒤틀린 차원·차원의 심장) | The Field Of Dreams — https://opengameart.org/content/the-field-of-dreams |
| battle.mp3 | 전직 시험장·시련의 탑 | Battle Theme A — https://opengameart.org/content/battle-theme-a |
| boss.mp3 | 보스와 싸울 때 | Boss Battle Music (Juhani Junkala) — https://opengameart.org/content/boss-battle-music |
| final.mp3 | 레이드 보스(고대신·차원의 지배자) | Epic Endgame Cinematic — https://opengameart.org/content/epic-endgame-cinematic |
| victory.mp3 | 보스를 쓰러뜨린 뒤 13초 | Victory Theme for RPG — https://opengameart.org/content/victory-theme-for-rpg |

고친 점: 소리 크기를 서로 비슷하게 맞추고 96kbps mp3로 바꿈.

## 도구
- three.js r128 (MIT) + GLTFLoader · SkeletonUtils · BufferGeometryUtils (gltf.js)

## v1.4에서 더한 것 (모두 CC0)
- models/envb.glb — KayKit Medieval Hexagon Pack 1.0 (Kay Lousberg, CC0): 성·탑·병영·활터·광산·제재소·물레방아·성벽·다리·무너진 집·나무 무리·연잎·물풀 등
- models/env2.glb — KayKit Dungeon Remastered 1.0 (Kay Lousberg, CC0, https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0): 기둥·벽·잔해·횃불·깃발·보물·계단 등
- 영웅 4종 모델에 동작 11가지 추가 (KayKit Adventurers, 같은 묶음): 맞기 2·쓰러지기 2·점프·줍기·물건 쓰기·손짓·막기·눕기·바닥에 앉기·긴 주문·회전

## v2.3에서 더한 것 (CC0)
- models/envn.glb — Stylized Nature MegaKit 무료판 (Quaternius, CC0, https://opengameart.org/content/stylized-nature-megakit): 잎 달린 나무 4종(넓은잎·소나무)·꽃 덤불·바위 3종·고사리·풀·꽃·버섯
  - 고친 점: 나무 줄기를 3,000~4,500세모 → 300~420세모로 줄이고, 그림을 256~512칸으로 줄임 (tools/build_nat.mjs). 1.0MB
