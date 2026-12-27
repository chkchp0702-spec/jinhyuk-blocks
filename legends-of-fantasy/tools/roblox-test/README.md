# 로블록스 스크립트 시험 (스튜디오 없이)

로블록스 스튜디오를 대신하는 흉내 환경(`mock.lua`)에서 `roblox/Server.lua`, `roblox/Client.lua`를 실제로 돌려 봄.
진짜 로블록스가 아니므로 화면 모습·물리·속도는 확인하지 못함. 계산과 흐름(스킬, 카드, 알, 대결, 저장)만 확인함.

준비: Luau 실행 파일(`luau`, `luau-analyze`) — https://github.com/luau-lang/luau/releases

```
cat mock.lua ../../roblox/Server.lua drive1.lua > run.lua && luau run.lua   # 기본 흐름
cat mock.lua ../../roblox/Server.lua drive2.lua > run.lua && luau run.lua   # v1.0 기능 전체
(echo 'REMOTE_NAMES = {"State","Fx","Ready","Choose","Attack","Reset","ChangeJob","Bag","Skill","Perk","Play"}'; cat mock.lua pre_client.lua ../../roblox/Client.lua drive_c2.lua drive_c1.lua) > run.lua && luau run.lua   # 화면
```
