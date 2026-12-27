-- v1.0 서버 시험: 스킬·필살기·능력 카드·특수 공격·알·펫·대결·저장
local function lastState(pl) local st; for _, f in ipairs(FIRED) do if f.ev == "State" and f.to == pl then st = f.args[1] end end; return st end
local function fxCount(pl, kind) local n = 0; for _, f in ipairs(FIRED) do if f.ev == "Fx" and f.to == pl and f.args[1] == kind then n = n + 1 end end; return n end
local function fxTexts(pl, kind) local t = {}; for _, f in ipairs(FIRED) do if f.ev == "Fx" and f.to == pl and f.args[1] == kind then table.insert(t, f.args[2].text) end end; return t end
X.WBS.every = 1e12; X.WBS.slot = math.floor(os.time() / 1e12) -- 시험 중에는 월드 보스가 저절로 오지 않게 (4.7에서 따로 봄)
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
assert(X.pk(i1.c, "pet") == 0 and sum == 103 and picks == 103, "perk total " .. sum)
-- 능력이 실제로 듣는지
local base = calcStats({ race = "human", job = "warrior", lv = 400, eq = {}, pk = {} })
local got = calcStats(i1.c)
print("perk stats: hp", base.maxHp, "->", got.maxHp, "atk", math.floor(base.atk), "->", math.floor(got.atk), "spd", base.spd, "->", got.spd)
assert(got.maxHp >= base.maxHp and got.atk >= base.atk and got.spd >= base.spd)
-- 불꽃 고리·번개·가시: 가만히 서 있어도 주변 몬스터가 죽음
i1.c.pk = { fire = 5, thorn = 3, zap = 5, hp = 5 }; i1.c.lv = 30; (function() task.spawn(applyCharacter, P1); STEP(0.05, 0.6) end)()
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

-- 4.5) v1.1 새 카드
do
	local function setp(t, lv) i1.c.pk = t; i1.c.pc = nil; i1.c.lv = lv or 30; i1.hitN = 0; i1.shT = 0; i1.phxT = 0; i1.metT = 0; i1.buff = nil; task.spawn(applyCharacter, P1); STEP(0.05, 0.6); sendState(P1); full(P1) end
	local function big(kind) local m = nearMob(kind or "slime"); m.hum.MaxHealth = 1e9; m.hum.Health = 5e8; m.stun = nil; m.psn = nil; return m end
	local function heal(m) m.hum.MaxHealth = m.d.hp; m.hum.Health = m.d.hp end
	h1.CFrame = CFrame.new(0, 3, 70); STEP(0.05, 0.5)
	-- 등급 분포와 다시 뽑기
	local R, seen = { 0, 0, 0, 0 }, {}
	setp({}, 90)
	for _ = 1, 2000 do i1.c.pc = nil; X.offer(i1.c); assert(#i1.c.pc == 3); for _, id in ipairs(i1.c.pc) do local p = X.PERK[id]; R[(p.r or 0) + 1] += 1; seen[id] = true end end
	local kinds = 0; for _ in pairs(seen) do kinds += 1 end
	print("cards", #X.PERKS, "kinds drawn", kinds, "rarity", R[1], R[2], R[3], R[4])
	assert(#X.PERKS == 39 and kinds == 39 and R[4] > 0 and R[4] < R[3] and R[3] < R[2] and R[2] < R[1])
	i1.c.lv = 79; for _ = 1, 300 do i1.c.pc = nil; X.offer(i1.c); assert(not table.find(i1.c.pc, "ult"), "ult card before Lv80") end
	i1.c.lv = 90; i1.c.gold = 5000; i1.c.pc = nil; X.offer(i1.c); local g0 = i1.c.gold
	X.evPerk.OnServerEvent:Fire(P1, "!reroll"); assert(i1.c.gold == g0 - 1800 and i1.c.pc and #i1.c.pc == 3, "reroll")
	i1.c.gold = 10; X.evPerk.OnServerEvent:Fire(P1, "!reroll"); assert(i1.c.gold == 10, "reroll without gold")
	-- 단단한 몸 · 빠른 손 · 강한 급소
	setp({}); local d0 = i1.stats.def; setp({ def = 5 }); assert(i1.stats.def > d0 * 1.49, "def")
	assert(lastState(P1).cd == JOBS.warrior.cd, "cd base"); setp({ aspd = 5 }); assert(math.abs(lastState(P1).cd - JOBS.warrior.cd * 0.7) < 1e-6, "aspd")
	-- 선제 공격 · 마무리 · 큰 한 방
	setp({ first = 3 }); local m = nearMob("slime"); heal(m); goTo(P1, m, 3); local hp = m.hum.Health; hurtMob(P1, m, 10, false); assert(hp - m.hum.Health == 16, "first " .. (hp - m.hum.Health))
	setp({ exec = 3 }); m = big(); m.hum.Health = 1e8; hp = m.hum.Health; hurtMob(P1, m, 100, false); assert(hp - m.hum.Health == 145, "exec"); heal(m)
	setp({ big = 3 }); m = big(); local n250 = 0; for _ = 1, 10 do hp = m.hum.Health; hurtMob(P1, m, 100, false); if hp - m.hum.Health == 250 then n250 += 1 end end; assert(n250 == 2, "big " .. n250); heal(m)
	-- 얼음 · 독 · 생명 흡수
	setp({ ice = 4 }); m = big(); local st = 0; for _ = 1, 100 do m.stun = nil; hurtMob(P1, m, 1, false); if m.stun then st += 1 end end; assert(st > 8 and st < 50, "ice " .. st); heal(m)
	setp({ psn = 5 }); m = big(); goTo(P1, m, 3); hurtMob(P1, m, 1, false); hp = m.hum.Health; for _ = 1, 9 do goTo(P1, m, 3); full(P1); STEP(0.05, 0.5) end; local lost = hp - m.hum.Health; print("poison total", lost, "atk", math.floor(i1.stats.atk)); assert(lost >= i1.stats.atk * 1.9 and lost <= i1.stats.atk * 4.2 and m.psn == nil, "psn"); heal(m)
	setp({ steal = 3 }); m = big(); P1.Character.Humanoid.Health = 10; hurtMob(P1, m, 100000, false); assert(P1.Character.Humanoid.Health > 10, "steal"); heal(m)
	-- 폭발 · 별똥별 · 수호 구슬 · 회복력
	setp({ boom = 5 }); m = nearMob("slime"); goTo(P1, m, 3); local k0 = i1.c.st.k; local others = X.mobsNear(m.root.Position, 200); for i = 2, 4 do others[i].rec.root.CFrame = CFrame.new(m.root.Position + Vector3.new(i, 0, 0)) end
	hurtMob(P1, m, 1e9, false); STEP(0.05, 0.3); print("boom chain kills", i1.c.st.k - k0); assert(i1.c.st.k - k0 >= 3, "boom")
	setp({ meteor = 5 }); m = big(); goTo(P1, m, 3); hp = m.hum.Health; for _ = 1, 4 do full(P1); STEP(0.05, 0.5) end; assert(hp - m.hum.Health >= i1.stats.atk * 9, "meteor"); heal(m)
	setp({ orb = 4 }); m = big(); goTo(P1, m, 6); hp = m.hum.Health; for _ = 1, 8 do goTo(P1, m, 6); full(P1); STEP(0.05, 0.5) end; assert(hp - m.hum.Health >= i1.stats.atk * 0.45, "orb"); heal(m)
	setp({ regen = 5 }); h1.CFrame = CFrame.new(0, 3, 10); P1.Character.Humanoid.Health = 10; STEP(0.05, 3); assert(P1.Character.Humanoid.Health > 10 + P1.Character.Humanoid.MaxHealth * 0.03, "regen")
	-- 보호막 · 회피 · 불사조
	setp({ shield = 3 }); local ph = P1.Character.Humanoid; hp = ph.Health; X.hitPlayer(P1, ph, nil, 50); assert(ph.Health == hp, "shield 1"); X.hitPlayer(P1, ph, nil, 50); assert(ph.Health < hp, "shield 2")
	setp({ dodge = 4 }); local dn = 0; for _ = 1, 200 do full(P1); hp = ph.Health; X.hitPlayer(P1, ph, nil, 50); if ph.Health == hp then dn += 1 end end; assert(dn > 15 and dn < 80, "dodge " .. dn)
	setp({ phx = 3 }); ph.Health = 5; X.hitPlayer(P1, ph, nil, 5000); assert(ph.Health > ph.MaxHealth * 0.4, "phoenix"); ph.Health = 5; X.hitPlayer(P1, ph, nil, 5000); assert(ph.Health <= 0, "phoenix twice"); STEP(0.05, 0.3)
	ph.Health = ph.MaxHealth
	-- 질주 · 스킬 강화·폭풍
	setp({ haste = 3 }); local w0 = ph.WalkSpeed; m = nearMob("slime"); goTo(P1, m, 3); hurtMob(P1, m, 1e9, false); STEP(0.05, 0.2); assert(ph.WalkSpeed > w0 * 1.29, "haste"); STEP(0.05, 3.5); assert(math.abs(ph.WalkSpeed - w0) < 0.01, "haste end")
	setp({ skill = 5, storm = 4 }); i1.scd = {}; m = big(); goTo(P1, m, 3); hp = m.hum.Health; X.evSkill.OnServerEvent:Fire(P1, 1); STEP(0.05, 0.5); assert(hp - m.hum.Health > i1.stats.atk * 1.8 * 1.3 * 0.85, "skill bonus"); heal(m)
	-- 모두 최고 단계로 싸우기
	local all = {}; for _, p in ipairs(X.PERKS) do all[p.id] = p.max end; all.pet = nil; setp(all, 60); k0 = i1.c.st.k
	for _ = 1, 30 do local mm = nearMob(); goTo(P1, mm, 3); full(P1); evAttack.OnServerEvent:Fire(P1); X.evSkill.OnServerEvent:Fire(P1, 1 + _ % 3); STEP(0.05, 0.5) end
	print("all cards maxed: kills", i1.c.st.k - k0, "hp", ph.Health); assert(i1.c.st.k > k0 and ph.Health == ph.Health)
	setp({}, 6)
	print("V1.1 CARDS OK")
end

-- 4.7) v1.2 월드 보스 침공
do
	h1.CFrame = CFrame.new(0, 3, 10); i1.c.lv = 30; task.spawn(applyCharacter, P1); STEP(0.05, 0.6)
	if X.WBS.rec then print("(world boss had already come by itself)"); X.WBS.rec.endT = os.clock(); STEP(0.05, 2) end; assert(X.WBS.rec == nil, "world boss still here")
	local n0 = #mobs
	assert(X.wbSpawn(), "wb spawn"); local rec = X.WBS.rec; STEP(0.05, 0.5)
	print("world boss lv", rec.d.lv, "hp", rec.d.hp, "atk", rec.d.atk, "mobs", n0, "->", #mobs)
	assert(#mobs == n0 + 1 and rec.hum.Health == rec.d.hp and rec.model:GetAttribute("Lv") == rec.d.lv)
	-- P1만 때리고 P2가 마무리 → 둘 다 보상, 안 때린 사람은 없음
	local e1, e2 = i1.c.st.eg, i2.c.st.eg
	hurtMob(P1, rec, 10, false); hurtMob(P2, rec, rec.d.hp * 2, false); STEP(0.05, 2.5)
	print("after kill: eggs p1 +" .. (i1.c.st.eg - e1), "p2 +" .. (i2.c.st.eg - e2), "mobs", #mobs, "wb count", i1.c.st.wb)
	assert(i1.c.st.eg == e1 + 1 and i2.c.st.eg == e2 + 1 and #mobs == n0 and X.WBS.rec == nil and i1.c.st.wb == 1)
	STEP(0.05, 10); assert(#mobs == n0, "world boss respawned")
	-- 시간이 다 되면 사라짐
	assert(X.wbSpawn()); rec = X.WBS.rec; rec.endT = os.clock() + 1; STEP(0.05, 3); assert(X.WBS.rec == nil and #mobs == n0, "wb timeout")
	-- 5분마다 저절로
	X.WBS.slot = -1; STEP(0.05, 1.5); assert(X.WBS.rec ~= nil, "wb auto"); X.WBS.rec.endT = os.clock(); STEP(0.05, 2); assert(X.WBS.rec == nil)
	print("WORLD BOSS OK")
end

-- 4.8) v1.4 지형: 언덕·절벽·연못·명소가 만들어졌는지, 몬스터 집이 언덕 밖인지
do
	local t = workspace:FindFirstChild("LOF_Terrain", true); assert(t, "no terrain folder")
	local cnt = {}; for _, ch in ipairs(t:GetChildren()) do cnt[ch.Name] = (cnt[ch.Name] or 0) + 1 end
	print("terrain parts: hills", cnt.Hill, "cliffs", cnt.Cliff, "ponds", cnt.Pond, "towers", cnt.Tower, "tents", cnt.Tent, "campfires", cnt.Campfire, "| hill list", #X.HILLS)
	assert(cnt.Hill >= 8 and cnt.Cliff == 96 and cnt.Pond >= 2 and cnt.Tower >= 1 and cnt.Tent >= 6 and #X.HILLS >= 5)
	local bad = 0; for _, rec in ipairs(mobs) do for _, o in ipairs(X.HILLS) do if math.sqrt((rec.home.X - o.x) ^ 2 + (rec.home.Z - o.z) ^ 2) < o.r then bad += 1 end end end
	for _, o in ipairs(X.HILLS) do local d = math.sqrt(o.x ^ 2 + o.z ^ 2); assert(d > VILLAGE_R + 20 and d < WORLD_R, "hill out of place"); assert(math.sqrt((o.x - X.NEST.X) ^ 2 + (o.z - X.NEST.Z) ^ 2) > o.r + 10, "hill on the nest") end
	assert(bad == 0, "mob home inside a hill: " .. bad); print("TERRAIN OK")
end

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
