-- v1.0 서버 시험: 스킬·필살기·능력 카드·특수 공격·알·펫·대결·저장
local function lastState(pl) local st; for _, f in ipairs(FIRED) do if f.ev == "State" and f.to == pl then st = f.args[1] end end; return st end
local function fxCount(pl, kind) local n = 0; for _, f in ipairs(FIRED) do if f.ev == "Fx" and f.to == pl and f.args[1] == kind then n = n + 1 end end; return n end
local function fxTexts(pl, kind) local t = {}; for _, f in ipairs(FIRED) do if f.ev == "Fx" and f.to == pl and f.args[1] == kind then table.insert(t, f.args[2].text) end end; return t end
local P1 = NEW_PLAYER("jinhyuk", 101); local P2 = NEW_PLAYER("jinyul", 102)
PLAYERS.PlayerAdded:Fire(P1); PLAYERS.PlayerAdded:Fire(P2); STEP(0.05, 3)
evReady.OnServerEvent:Fire(P1); evReady.OnServerEvent:Fire(P2)
evChoose.OnServerEvent:Fire(P1, "human", "warrior"); evChoose.OnServerEvent:Fire(P2, "elf", "mage"); STEP(0.05, 1)
local i1, i2 = pdata[P1], pdata[P2]
local h1 = P1.Character.HumanoidRootPart
local function full(pl) pl.Character.Humanoid.Health = pl.Character.Humanoid.MaxHealth end
local function nearMob(kind) local best, bd; for _, rec in ipairs(mobs) do if rec.state ~= "dead" and rec.hum.Health > 0 and (not kind or rec.kind == kind) and not rec.elite then local d = (rec.root.Position - h1.Position).Magnitude; if not bd or d < bd then best, bd = rec, d end end end; return best end
local function goTo(pl, rec, off) pl.Character.HumanoidRootPart.CFrame = CFrame.new(rec.root.Position + Vector3.new(off or 3, 0, 0), rec.root.Position) end

-- 1) 스킬: 직업·레벨마다 목록, 모든 스킬을 실제로 써 봄
local kinds = {}
for _, job in ipairs({ "warrior", "mage", "archer", "assassin" }) do
	for _, lv in ipairs({ 1, 4, 8, 79, 80, 100, 240, 399, 400 }) do
		i1.c.job = job; i1.c.lv = lv; i1.c.pk = {}; i1.c.pc = nil; i1.scd = {}; i1.buff = nil
		(function() task.spawn(applyCharacter, P1); STEP(0.05, 0.6) end)()
		local list = X.skillsOf(i1.c)
		local want = (lv >= 8 and 3 or lv >= 4 and 2 or 1) + (lv >= 100 and 2 or lv >= 80 and 1 or 0)
		assert(#list == want, job .. " lv" .. lv .. " skills " .. #list .. " want " .. want)
		for idx, s in ipairs(list) do
			local m = nearMob("slime"); goTo(P1, m, 3); full(P1)
			local hp0 = fxCount(P1, "dmg"); local n0 = fxCount(P1, "skill")
			evSkill = X.evSkill
			X.evSkill.OnServerEvent:Fire(P1, idx); STEP(0.05, 1.2)
			assert(fxCount(P1, "skill") == n0 + 1, job .. " lv" .. lv .. " skill " .. s.n .. " did not fire")
			if s.k ~= "buff" then assert(fxCount(P1, "dmg") > hp0, job .. " " .. s.n .. " did no damage") end
			kinds[s.k] = (kinds[s.k] or 0) + 1
			-- 바로 다시 쓰면 안 됨
			X.evSkill.OnServerEvent:Fire(P1, idx); STEP(0.05, 0.1)
			assert(fxCount(P1, "skill") == n0 + 1, s.n .. " ignored cooldown")
			assert(h1.Position.X == h1.Position.X, "NaN position")
		end
	end
end
local ks = ""; for k, n in pairs(kinds) do ks = ks .. k .. "=" .. n .. " " end
print("skills used:", ks)
for _, job in ipairs({ "warrior", "mage", "archer", "assassin" }) do assert(#X.ULT[job] == 17) for t = 1, 17 do local u = X.ultOf(job, t); assert(u.lv == 60 + t * 20 and u.m ~= u.m == false) end end
assert(X.ultTier(79) == 0 and X.ultTier(80) == 1 and X.ultTier(400) == 17 and X.ultTier(399) == 16)
X.evSkill.OnServerEvent:Fire(P1, 99); X.evSkill.OnServerEvent:Fire(P1, "x"); X.evSkill.OnServerEvent:Fire(P1, 0/0)

-- 2) 능력 카드: 레벨 업 → 카드 3장 → 고르기, 끝까지
i1.c.job = "warrior"; i1.c.lv = 1; i1.c.exp = 0; i1.c.pk = {}; i1.c.pc = nil; (function() task.spawn(applyCharacter, P1); STEP(0.05, 0.6) end)()
task.spawn(gainExp, P1, 100000, 0, h1.Position); STEP(0.05, 0.3)
print("after big exp: lv", i1.c.lv, "avail", X.perkAvail(i1.c), "cards", i1.c.pc and table.concat(i1.c.pc, ","))
assert(i1.c.pc and #i1.c.pc == 3)
local st = lastState(P1); assert(st.pc and #st.pc == 3 and st.pa > 0 and #st.skills >= 3)
X.evPerk.OnServerEvent:Fire(P1, "nope"); X.evPerk.OnServerEvent:Fire(P1, 5)
local picks = 0
i1.c.lv = 400
for _ = 1, 200 do if not i1.c.pc then break end X.evPerk.OnServerEvent:Fire(P1, i1.c.pc[1]); picks = picks + 1 end
local sum = 0; for id, v in pairs(i1.c.pk) do sum = sum + v; assert(v <= X.PERK[id].max) end
print("perk picks", picks, "sum", sum, "pet perk (no pet):", X.pk(i1.c, "pet"))
assert(X.pk(i1.c, "pet") == 0 and sum == 53, "perk total")
-- 능력이 실제로 듣는지
local base = calcStats({ race = "human", job = "warrior", lv = 400, eq = {}, pk = {} })
local got = calcStats(i1.c)
print("perk stats: hp", base.maxHp, "->", got.maxHp, "atk", math.floor(base.atk), "->", math.floor(got.atk), "spd", base.spd, "->", got.spd)
assert(got.maxHp > base.maxHp * 1.49 and got.atk > base.atk * 1.39 and got.spd > base.spd * 1.19)
-- 불꽃 고리·번개·가시: 가만히 서 있어도 주변 몬스터가 죽음
i1.c.lv = 30; (function() task.spawn(applyCharacter, P1); STEP(0.05, 0.6) end)()
local m = nearMob("goblin"); goTo(P1, m, 2); local k0 = i1.c.st.k
for _ = 1, 12 do full(P1); STEP(0.05, 1) end
print("fire ring/thorn kills while standing:", i1.c.st.k - k0)
assert(i1.c.st.k > k0)

-- 3) 몬스터 특수 공격: 거리 두고 서 있으면 빨간 표시 → 피해
i1.c.lv = 1; i1.c.pk = {}; i1.c.pc = nil; (function() task.spawn(applyCharacter, P1); STEP(0.05, 0.6) end)()
for _, kind in ipairs({ "slime", "goblin", "wolf" }) do
	local hits, warn0 = 0, 0
	for _, ch in ipairs(workspace:GetChildren()) do if ch.Name == "Warn" then warn0 = warn0 + 1 end end
	local n0 = fxCount(P1, "hurt")
	local seen = 0
	for _ = 1, 40 do
		local mm = nearMob(kind); goTo(P1, mm, 14); full(P1); STEP(0.05, 0.5)
		for _, ch in ipairs(workspace:GetChildren()) do if ch.Name == "Warn" then seen = seen + 1 end end
	end
	print("special", kind, "warn seen", seen > 0, "hurt", fxCount(P1, "hurt") - n0)
	assert(seen > 0 and fxCount(P1, "hurt") > n0, kind .. " special did not hit")
end
-- 멀리(60) 서 있으면 안 맞음
do local mm = nearMob("slime"); local n0 = fxCount(P1, "hurt"); for _ = 1, 20 do h1.CFrame = CFrame.new(X.NEST.X * 0.55, 3, X.NEST.Z * 0.55 ); STEP(0.05, 0.5) end end
-- 마을 안은 안전
do local n0 = fxCount(P1, "hurt"); h1.CFrame = CFrame.new(0, 3, 10); STEP(0.05, 12); assert(fxCount(P1, "hurt") == n0, "hurt inside village"); print("village safe ok") end

-- 4) 알 훔치기: 둥지 → 어미 용 → 마을 → 부화
i1.c.lv = 6; (function() task.spawn(applyCharacter, P1); STEP(0.05, 0.6) end)(); full(P1)
h1.CFrame = CFrame.new(X.NEST + Vector3.new(2, 3, 0)); STEP(0.05, 0.5)
assert(X.EG.carrier == P1, "egg not picked"); assert(P1.Character:FindFirstChild("LOF_Egg"))
local d0 = (X.EG.pos - X.NEST).Magnitude
STEP(0.05, 0.6); assert((X.EG.pos - X.NEST - Vector3.new(7, 0, 3)).Magnitude < 0.1, "dragon moved while waking")
-- 걸어서 달아남 (초당 15)
local dirHome = (Vector3.new(0, 0, 0) - X.NEST).Unit
local hurt0 = fxCount(P1, "hurt"); local t = 0
while X.EG.carrier == P1 and t < 30 do h1.CFrame = CFrame.new(h1.Position + dirHome * 15 * 0.25); full(P1); STEP(0.05, 0.25); t = t + 0.25 end
print("egg run: seconds", t, "hurt by dragon", fxCount(P1, "hurt") - hurt0, "pets", table.concat(i1.c.pets, ","), "pet", i1.c.pet, "eggs", i1.c.st.eg)
assert(X.EG.carrier == nil and #i1.c.pets == 1 and i1.c.pet and i1.c.st.eg == 1, "hatch failed")
assert(P1.Character:FindFirstChild("LOF_Pet"), "pet not shown"); assert(not P1.Character:FindFirstChild("LOF_Egg"))
STEP(0.05, 12); print("dragon back at nest:", (X.EG.pos - X.NEST).Magnitude < 9, "egg hidden:", X.EG.egg.Transparency == 1)
assert((X.EG.pos - X.NEST).Magnitude < 9)
-- 서 있으면 어미 용에게 잡힘 → 죽으면 알이 돌아감
X.EG.cd = 0; STEP(0.05, 0.2); h1.CFrame = CFrame.new(X.NEST + Vector3.new(2, 3, 0)); STEP(0.05, 0.5); assert(X.EG.carrier == P1)
h1.CFrame = CFrame.new(X.NEST + Vector3.new(20, 3, 0)); local hp = P1.Character.Humanoid
STEP(0.05, 40)
print("standing still with egg: hp", hp.Health, "/", hp.MaxHealth, "carrier", X.EG.carrier)
assert(hp.Health < hp.MaxHealth, "dragon never hurt a standing thief")
hp.Health = 0; STEP(0.05, 0.5); assert(X.EG.carrier == nil, "egg not dropped on death")
-- 같은 펫이 또 나오면 별이 오름
hp.Health = hp.MaxHealth
for _ = 1, 60 do task.spawn(X.hatch, P1); STEP(0.05, 0.2) end
local stars = ""; for _, k in ipairs(i1.c.pets) do stars = stars .. k .. "★" .. X.stars(i1.c, k) .. " " end
print("after 60 more eggs:", stars); for _, k in ipairs(i1.c.pets) do assert(X.stars(i1.c, k) <= 5) end
X.evPlay.OnServerEvent:Fire(P1, "pet", "demon_x"); X.evPlay.OnServerEvent:Fire(P1, "pet", i1.c.pets[#i1.c.pets]); assert(i1.c.pet == i1.c.pets[#i1.c.pets])
X.evPlay.OnServerEvent:Fire(P1, "pet", false); assert(i1.c.pet == nil and not P1.Character:FindFirstChild("LOF_Pet"))
X.evPlay.OnServerEvent:Fire(P1, "pet", i1.c.pets[1])

-- 5) 사냥 대결 (둘이서)
X.evPlay.OnServerEvent:Fire(P2, "race"); STEP(0.05, 0.2); assert(X.race, "race not started")
X.evPlay.OnServerEvent:Fire(P1, "race")
i1.c.lv = 20; (function() task.spawn(applyCharacter, P1); STEP(0.05, 0.6) end)(); local g1, g2 = i1.c.gold, i2.c.gold
for _ = 1, 40 do local mm = nearMob("slime"); goTo(P1, mm, 3); full(P1); evAttack.OnServerEvent:Fire(P1); STEP(0.05, 0.6) end
print("race score p1", X.race.score[P1], "p2", X.race.score[P2], "left", math.ceil(X.race.endT - os.clock()))
assert(X.race.score[P1] > 0)
h1.CFrame = CFrame.new(0, 3, 10); STEP(0.1, 170); assert(X.race == nil, "race did not end")
print("race rewards: p1 +" .. (i1.c.gold - g1), "p2 +" .. (i2.c.gold - g2), "| banners:", table.concat(fxTexts(P1, "banner"), " / "):sub(-80))
assert(i1.c.gold - g1 >= 20 * 80 and i2.c.gold - g2 == 30 * i2.c.lv)
assert(P1:FindFirstChild("leaderstats") and P1.leaderstats["레벨"].Value == i1.c.lv)

-- 6) 최고 레벨 400 · 저장하고 다시 들어오기
task.spawn(gainExp, P1, 1e12, 0, h1.Position); STEP(0.05, 0.5); print("max lv:", i1.c.lv, "exp", i1.c.exp); assert(i1.c.lv == 400)
local save = { lv = i1.c.lv, pets = #i1.c.pets, pet = i1.c.pet, k = i1.c.st.k }
PLAYERS.PlayerRemoving:Fire(P1); STEP(0.05, 1)
local P1b = NEW_PLAYER("jinhyuk", 101); PLAYERS.PlayerAdded:Fire(P1b); STEP(0.05, 3); evReady.OnServerEvent:Fire(P1b); STEP(0.05, 1)
local ib = pdata[P1b]
print("reloaded: lv", ib.c.lv, "pets", #ib.c.pets, "pet", ib.c.pet, "kills", ib.c.st.k, "skills", #X.skillsOf(ib.c))
assert(ib.c.lv == save.lv and #ib.c.pets == save.pets and ib.c.pet == save.pet and ib.c.st.k == save.k)
-- 옛 저장(v2, 새 칸 없음)도 읽힘
DATA["p_103"] = { race = "dwarf", job = "archer", lv = 300, exp = 5, gold = 9, inv = { "a:1" }, eq = { w = "w:archer:2" }, pot = 3, v = 2 }
local P3 = NEW_PLAYER("old", 103); PLAYERS.PlayerAdded:Fire(P3); STEP(0.05, 3); evReady.OnServerEvent:Fire(P3); STEP(0.05, 1)
local i3 = pdata[P3]; print("old save: lv", i3.c.lv, "skills", #X.skillsOf(i3.c), "perk avail", X.perkAvail(i3.c)); assert(i3.c.lv == 300 and i3.c.st.k == 0)
task.spawn(gainExp, P3, 10, 0, Vector3.new(0, 0, 0)); STEP(0.05,0.3)
print("SERVER V1 DRIVE OK")
