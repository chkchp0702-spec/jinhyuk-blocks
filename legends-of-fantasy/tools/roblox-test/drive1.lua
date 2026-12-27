-- 서버 시험: 플레이어가 들어와서 캐릭터를 고르고, 사냥하고, 상점을 씀
local P1 = NEW_PLAYER("jinhyuk", 101)
PLAYERS.__sig.PlayerAdded = PLAYERS.__sig.PlayerAdded or nil
PLAYERS.PlayerAdded:Fire(P1)
STEP(0.05, 3)
evReady.OnServerEvent:Fire(P1)
evChoose.OnServerEvent:Fire(P1, "human", "warrior")
STEP(0.05, 1)
local info = pdata[P1]
assert(info and info.c and info.stats, "character not created")
print("char", info.c.race, info.c.job, "lv", info.c.lv, "hp", info.stats.maxHp, "atk", info.stats.atk, "mobs", #mobs)
local hrp = P1.Character.HumanoidRootPart
local kills0 = 0
for round = 1, 60 do
	local best, bd = nil, 1e9
	for _, rec in ipairs(mobs) do if rec.state ~= "dead" and rec.root and rec.hum.Health > 0 and rec.d.lv <= info.c.lv + 1 then local d = (rec.root.Position - hrp.Position).Magnitude; if d < bd then best, bd = rec, d end end end
	if best then hrp.CFrame = CFrame.new(best.root.Position + Vector3.new(3, 0, 0), best.root.Position) end
	P1.Character.Humanoid.Health = P1.Character.Humanoid.MaxHealth
	evAttack.OnServerEvent:Fire(P1)
	STEP(0.05, 0.8)
end
print("after hunt: lv", info.c.lv, "exp", info.c.exp, "gold", info.c.gold, "inv", #info.c.inv)
assert(info.c.lv >= 2, "did not level up")
-- 상점
hrp.CFrame = CFrame.new(Vector3.new(19, 3, 19))
info.c.gold = info.c.gold + 5000
evBag.OnServerEvent:Fire(P1, "buy", "w:warrior:0"); evBag.OnServerEvent:Fire(P1, "buyPot"); STEP(0.05, 0.2)
evBag.OnServerEvent:Fire(P1, "on", #info.c.inv); STEP(0.05, 0.2)
print("weapon on:", info.c.eq.w, "atk", info.stats.atk, "pot", info.c.pot)
evBag.OnServerEvent:Fire(P1, "potion"); evChangeJob.OnServerEvent:Fire(P1, "mage"); STEP(0.05, 4)
evAttack.OnServerEvent:Fire(P1); STEP(0.05, 2)
-- 몬스터에게 맞기
local m = mobs[1]; hrp.CFrame = CFrame.new(m.root.Position + Vector3.new(2, 0, 0)); STEP(0.05, 4)
print("hp after standing next to mob:", P1.Character.Humanoid.Health, "/", P1.Character.Humanoid.MaxHealth)
PLAYERS.PlayerRemoving:Fire(P1); STEP(0.05, 1)
print("saved:", DATA and DATA["p_101"] and DATA["p_101"].lv)
print("SERVER DRIVE OK")
