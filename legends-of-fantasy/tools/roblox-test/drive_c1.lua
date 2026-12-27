STEP(0.05, 1)
local R = game:GetService("ReplicatedStorage").LOF
R.State.OnClientEvent:Fire({ none = true, version = "t" }); STEP(0.05, 0.5)
local st = { race = "human", job = "warrior", raceName = "인간", jobName = "전사", lv = 3, exp = 10, gold = 50, need = 232, maxLv = 300, maxHp = 180, atk = 20, def = 7, spd = 15, cd = 0.7, range = 6.8, melee = true, canSave = true, version = "t", pot = 2, potMax = 10, potPrice = 30, potCd = 5, invMax = 30,
  inv = { { id = "a:0", name = "천 옷", t = 0, gradeName = "일반", slot = "a", slotName = "갑옷", desc = "d", lv = 1, price = 50, sell = 20, why = "" } }, eq = { { empty = true, slot = "w", slotName = "무기" }, { empty = true, slot = "a", slotName = "갑옷" }, { empty = true, slot = "c", slotName = "장신구" } }, shop = {} }
if EXTRA_STATE then EXTRA_STATE(st) end
R.State.OnClientEvent:Fire(st); STEP(0.05, 1)
R.Fx.OnClientEvent:Fire("dmg", { pos = Vector3.new(1, 2, 3), n = 12, crit = true }); R.Fx.OnClientEvent:Fire("exp", { pos = Vector3.new(1, 2, 3), exp = 5, gold = 2 }); R.Fx.OnClientEvent:Fire("lvup", { lv = 4 }); R.Fx.OnClientEvent:Fire("hurt", { n = 3 }); R.Fx.OnClientEvent:Fire("drop", { text = "x", t = 1 }); R.Fx.OnClientEvent:Fire("heal", { n = 3 }); R.Fx.OnClientEvent:Fire("shop")
STEP(0.05, 2)
-- 화면의 모든 단추를 한 번씩 눌러 봄
local n = 0
for _, d in ipairs(CLIENT_OF.PlayerGui:GetDescendants()) do if d.ClassName == "TextButton" and d.__sig.Activated then n += 1; d.__sig.Activated:Fire(); STEP(0.05, 0.1) end end
if CLIENT_EXTRA then CLIENT_EXTRA(R, st) end
STEP(0.05, 3)
print("buttons pressed", n, "messages to server", SENT and #SENT or 0)
print("CLIENT DRIVE OK")
