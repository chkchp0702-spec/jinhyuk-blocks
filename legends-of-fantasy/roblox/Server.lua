-- LEGENDS OF FANTASY — 로블록스 서버 스크립트 (ServerScriptService 안에 넣는 Script)
-- 개발 1~2단계: 종족·직업·전투 + 초보자 마을·몬스터 사냥
-- 숫자는 웹 앱 버전(game.js)과 같음. 길이는 웹 1 = 로블록스 2스터드.
-- 레벨·경험치·골드·종족·직업은 서버가 관리하고 DataStore에 저장함.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local DataStoreService = game:GetService("DataStoreService")
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")
local Lighting = game:GetService("Lighting")

local VERSION = "v0.3.1"

---------------------------------------------------------------- 데이터
-- 종족별 구체 수치는 기획서에서 "추후 밸런스 작업에서 결정" → 지금은 임시 값
local RACES = {
	human = { name = "인간", hp = 1.04, atk = 1.04, def = 1.04, spd = 1.04 },
	elf = { name = "엘프", hp = 0.92, atk = 1.12, def = 1.0, spd = 1.0 },
	dwarf = { name = "드워프", hp = 1.15, atk = 1.0, def = 1.2, spd = 0.95 },
	beast = { name = "수인족", hp = 1.0, atk = 1.08, def = 0.95, spd = 1.12 },
}
local JOBS = {
	warrior = { name = "전사", hp = 160, atk = 14, def = 6, range = 6.8, cd = 0.7, melee = true, arc = 1.9 },
	mage = { name = "마법사", hp = 95, atk = 20, def = 2, range = 32, cd = 1.0, proj = 44, splash = 6 },
	archer = { name = "궁수", hp = 110, atk = 13, def = 3, range = 40, cd = 0.55, proj = 76 },
	assassin = { name = "암살자", hp = 115, atk = 10, def = 3, range = 5.6, cd = 0.35, melee = true, arc = 1.4, crit = 0.25 },
}
-- 몬스터 이름·종류는 기획서의 몬스터 부분을 받기 전까지 임시
local MOBS = {
	slime = { name = "슬라임", lv = 1, hp = 40, atk = 5, exp = 12, gold = 5, spd = 5, aggro = 18, n = 28, r0 = 60, r1 = 112, reach = 5 },
	goblin = { name = "고블린", lv = 4, hp = 110, atk = 11, exp = 35, gold = 14, spd = 7, aggro = 24, n = 24, r0 = 124, r1 = 180, reach = 5.5 },
	wolf = { name = "늑대", lv = 8, hp = 220, atk = 20, exp = 80, gold = 30, spd = 10, aggro = 30, n = 20, r0 = 192, r1 = 244, reach = 7 },
}
local VILLAGE_R = 48
local WORLD_R = 256
local MAX_LV = 300
local BASE_SPEED = 15

local function expNeed(lv)
	return math.floor(50 * (lv ^ 1.4))
end

---------------------------------------------------------------- 아이템 (개발 3단계: 장비·인벤토리·상점)
-- 등급: 일반 → 고급 → 희귀 → 영웅 → 전설. 전설은 상점에서 팔지 않음(기획서의 최종 무기 자리)
local GRADE_NAMES = { "일반", "고급", "희귀", "영웅", "전설" }
local GRADE_COLORS = { Color3.fromRGB(223, 230, 242), Color3.fromRGB(111, 224, 122), Color3.fromRGB(79, 168, 255), Color3.fromRGB(176, 112, 255), Color3.fromRGB(243, 207, 107) }
local TIERS = { { lv = 1, price = 50 }, { lv = 5, price = 200 }, { lv = 10, price = 700 }, { lv = 20, price = 2500 } }
local W_NAMES = {
	warrior = { "낡은 검", "강철 검", "기사의 검", "용사의 대검" },
	mage = { "나무 지팡이", "수정 지팡이", "현자의 지팡이", "별빛 지팡이" },
	archer = { "사냥꾼의 활", "강화 활", "바람의 활", "달빛 활" },
	assassin = { "녹슨 단검", "강철 단검", "그림자 단검", "밤의 송곳니" },
}
local W_ATK = { 3, 8, 16, 30 }
local A_NAMES = { "천 옷", "가죽 갑옷", "강철 갑옷", "영웅의 갑옷" }
local A_DEF = { 2, 5, 10, 18 }
local A_HP = { 10, 30, 70, 150 }
local R_NAMES = { "구리 반지", "은 반지", "금 반지", "영웅의 목걸이" }
local R_SPD = { 3, 6, 9, 12 }
local POTION = { price = 30, heal = 0.5, max = 10, cd = 5 }
local INV_MAX = 30
local DROP_RATE = 0.08
local SLOT_NAME = { w = "무기", a = "갑옷", c = "장신구" }
local SHOP_POS = Vector3.new(19, 0, 19)
local DROP_T = { slime = { 0, 0, 0, 1 }, goblin = { 0, 0, 1, 1, 1, 2 }, wolf = { 0, 1, 1, 2, 2, 3 } }

-- 아이템 번호는 웹 버전과 같은 글자: "w:직업:등급", "a:등급", "c:등급" (등급 0~3)
local function item(id)
	if type(id) ~= "string" then
		return nil
	end
	local parts = string.split(id, ":")
	local t = tonumber(parts[#parts])
	if not t or t ~= math.floor(t) or not TIERS[t + 1] then
		return nil
	end
	local o
	if parts[1] == "w" and #parts == 3 and W_NAMES[parts[2]] then
		o = { slot = "w", job = parts[2], name = W_NAMES[parts[2]][t + 1], desc = "공격력 +" .. W_ATK[t + 1] .. " · " .. JOBS[parts[2]].name .. " 전용" }
	elseif parts[1] == "a" and #parts == 2 then
		o = { slot = "a", name = A_NAMES[t + 1], desc = "방어력 +" .. A_DEF[t + 1] .. " · 체력 +" .. A_HP[t + 1] }
	elseif parts[1] == "c" and #parts == 2 then
		o = { slot = "c", name = R_NAMES[t + 1], desc = "이동 속도 +" .. R_SPD[t + 1] .. "%" }
	else
		return nil
	end
	o.id = id
	o.t = t
	o.lv = TIERS[t + 1].lv
	o.price = TIERS[t + 1].price
	o.sell = math.floor(TIERS[t + 1].price * 0.4)
	o.gradeName = GRADE_NAMES[t + 1]
	return o
end

local function calcStats(c)
	local r = RACES[c.race]
	local j = JOBS[c.job]
	local g = c.lv - 1
	local eq = c.eq or {}
	local w, a, ac = item(eq.w), item(eq.a), item(eq.c)
	if w and w.job ~= c.job then
		w = nil
	end
	return {
		maxHp = math.floor(j.hp * r.hp * (1 + 0.10 * g) + 0.5) + (a and A_HP[a.t + 1] or 0),
		atk = j.atk * r.atk * (1 + 0.08 * g) + (w and W_ATK[w.t + 1] or 0),
		def = j.def * r.def + 0.6 * g + (a and A_DEF[a.t + 1] or 0),
		spd = BASE_SPEED * r.spd * (1 + (ac and R_SPD[ac.t + 1] or 0) / 100),
	}
end

local function weaponTier(c)
	local w = item(c.eq and c.eq.w)
	if w and w.job == c.job then
		return w.t
	end
	return 0
end

---------------------------------------------------------------- 통신
local folder = Instance.new("Folder")
folder.Name = "LOF"
local function remote(name)
	local e = Instance.new("RemoteEvent")
	e.Name = name
	e.Parent = folder
	return e
end
local evState = remote("State") -- 서버 → 나: 내 캐릭터 정보
local evFx = remote("Fx") -- 서버 → 나: 숫자·효과
local evReady = remote("Ready") -- 나 → 서버: 화면 준비됨
local evChoose = remote("Choose") -- 나 → 서버: 종족·직업 고름
local evAttack = remote("Attack") -- 나 → 서버: 공격
local evReset = remote("Reset") -- 나 → 서버: 캐릭터 새로 만들기
local evChangeJob = remote("ChangeJob") -- 나 → 서버: 직업만 바꾸기
local evBag = remote("Bag") -- 나 → 서버: 사기·팔기·입기·벗기·물약
folder.Parent = ReplicatedStorage

---------------------------------------------------------------- 세상 만들기
local rng = Random.new(20261225)

local function part(props)
	local p = Instance.new("Part")
	p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Material = Enum.Material.SmoothPlastic
	for k, v in pairs(props) do
		p[k] = v
	end
	return p
end

local function disc(radius, topY, color, material, parent)
	-- 눕힌 원기둥으로 둥근 땅을 만듦
	local p = part({
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(0.4, radius * 2, radius * 2),
		CFrame = CFrame.new(0, topY - 0.2, 0) * CFrame.Angles(0, 0, math.rad(90)),
		Color = color,
		Material = material,
		Name = "Ground",
	})
	p.Parent = parent
	return p
end

local function buildWorld()
	for _, name in ipairs({ "Baseplate", "SpawnLocation", "LOF_World", "LOF_Mobs" }) do
		local old = workspace:FindFirstChild(name)
		if old then
			old:Destroy()
		end
	end
	local world = Instance.new("Folder")
	world.Name = "LOF_World"

	-- 땅: 바깥(돌) → 늑대 언덕 → 고블린 숲 → 슬라임 들판 → 마을 돌바닥
	local base = part({ Size = Vector3.new(900, 4, 900), Position = Vector3.new(0, -2.2, 0), Color = Color3.fromRGB(63, 69, 64), Material = Enum.Material.Slate, Name = "Base" })
	base.Parent = world
	disc(WORLD_R, 0, Color3.fromRGB(88, 92, 80), Enum.Material.Slate, world)
	disc(186, 0.05, Color3.fromRGB(36, 90, 51), Enum.Material.Grass, world)
	disc(118, 0.1, Color3.fromRGB(70, 140, 66), Enum.Material.Grass, world)
	disc(VILLAGE_R, 0.15, Color3.fromRGB(150, 141, 124), Enum.Material.Cobblestone, world)

	-- 시작하는 곳
	local spawn = Instance.new("SpawnLocation")
	spawn.Name = "LOF_Spawn"
	spawn.Anchored = true
	spawn.Size = Vector3.new(10, 0.4, 10)
	spawn.Position = Vector3.new(0, 0.3, 18)
	spawn.Transparency = 1
	spawn.CanCollide = false
	spawn.Neutral = true
	spawn.Duration = 3
	spawn.Parent = world

	-- 분수와 떠 있는 수정
	local basin = part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(1.8, 15, 15), CFrame = CFrame.new(0, 1, 0) * CFrame.Angles(0, 0, math.rad(90)), Color = Color3.fromRGB(141, 143, 168), Material = Enum.Material.Marble, Name = "Fountain" })
	basin.Parent = world
	local water = part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(0.4, 12.5, 12.5), CFrame = CFrame.new(0, 1.9, 0) * CFrame.Angles(0, 0, math.rad(90)), Color = Color3.fromRGB(111, 214, 255), Material = Enum.Material.Neon, Transparency = 0.35, CanCollide = false, Name = "Water" })
	water.Parent = world
	local crystal = part({ Size = Vector3.new(2.6, 4.4, 2.6), CFrame = CFrame.new(0, 7, 0) * CFrame.Angles(math.rad(45), 0, math.rad(45)), Color = Color3.fromRGB(185, 168, 255), Material = Enum.Material.Neon, CanCollide = false, Name = "Crystal" })
	crystal.Parent = world
	local glow = Instance.new("PointLight")
	glow.Color = Color3.fromRGB(159, 139, 255)
	glow.Range = 60
	glow.Brightness = 2
	glow.Parent = crystal
	TweenService:Create(crystal, TweenInfo.new(6, Enum.EasingStyle.Linear, Enum.EasingDirection.InOut, -1), { Orientation = crystal.Orientation + Vector3.new(0, 360, 0) }):Play()

	-- 상점: 가판대 + 천막. 가까이 가면 "상점 열기"가 뜸
	local shopCf = CFrame.lookAt(SHOP_POS, Vector3.new(0, 0, 0))
	local stall = Instance.new("Model")
	stall.Name = "Shop"
	local tableP = part({ Size = Vector3.new(9, 2.2, 3.6), CFrame = shopCf * CFrame.new(0, 1.25, 0), Color = Color3.fromRGB(138, 90, 43), Material = Enum.Material.Wood, Name = "Table" })
	tableP.Parent = stall
	for _, o in ipairs({ { -4.2, -1.6 }, { 4.2, -1.6 }, { -4.2, 1.6 }, { 4.2, 1.6 } }) do
		part({ Size = Vector3.new(0.4, 7.4, 0.4), CFrame = shopCf * CFrame.new(o[1], 3.85, o[2]), Color = Color3.fromRGB(107, 74, 43), Material = Enum.Material.Wood, Name = "Pole" }).Parent = stall
	end
	for i = 0, 5 do
		part({ Size = Vector3.new(1.5, 0.3, 4.6), CFrame = shopCf * CFrame.new(-3.75 + i * 1.5, 7.6, 0), Color = i % 2 == 1 and Color3.fromRGB(243, 207, 107) or Color3.fromRGB(178, 58, 58), Material = Enum.Material.Fabric, Name = "Roof" }).Parent = stall
	end
	for i = 2, 4 do
		part({ Size = Vector3.new(0.8, 0.8, 0.8), CFrame = shopCf * CFrame.new(-7.2 + i * 2.4, 3.1, 0) * CFrame.Angles(math.rad(45), 0, math.rad(45)), Color = GRADE_COLORS[i], Material = Enum.Material.Neon, CanCollide = false, Name = "Gem" }).Parent = stall
	end
	local sign = Instance.new("BillboardGui")
	sign.Size = UDim2.new(0, 160, 0, 44)
	sign.StudsOffset = Vector3.new(0, 8.5, 0)
	sign.MaxDistance = 120
	sign.Adornee = tableP
	local signText = Instance.new("TextLabel")
	signText.BackgroundTransparency = 1
	signText.Size = UDim2.new(1, 0, 1, 0)
	signText.Font = Enum.Font.SourceSansBold
	signText.TextScaled = true
	signText.TextColor3 = Color3.fromRGB(243, 207, 107)
	signText.TextStrokeTransparency = 0.2
	signText.Text = "🛒 상점"
	signText.Parent = sign
	sign.Parent = tableP
	local prompt = Instance.new("ProximityPrompt")
	prompt.ActionText = "상점 열기"
	prompt.ObjectText = "상점"
	prompt.HoldDuration = 0
	prompt.MaxActivationDistance = 14
	prompt.RequiresLineOfSight = false
	prompt.Parent = tableP
	prompt.Triggered:Connect(function(player)
		evFx:FireClient(player, "shop", {})
	end)
	stall.Parent = world

	-- 집 8채
	local walls = { Color3.fromRGB(232, 216, 184), Color3.fromRGB(217, 199, 160), Color3.fromRGB(205, 184, 160), Color3.fromRGB(227, 207, 192) }
	local roofs = { Color3.fromRGB(168, 72, 58), Color3.fromRGB(63, 111, 176), Color3.fromRGB(122, 79, 168), Color3.fromRGB(58, 138, 106) }
	for i = 0, 7 do
		local a = i / 8 * math.pi * 2 + 0.39
		local pos = Vector3.new(math.cos(a) * 32, 0, math.sin(a) * 32)
		local cf = CFrame.lookAt(pos, Vector3.new(0, 0, 0)) -- 문이 분수 쪽을 봄
		local house = Instance.new("Model")
		house.Name = "House"
		part({ Size = Vector3.new(12, 8, 10), CFrame = cf * CFrame.new(0, 4.2, 0), Color = walls[i % 4 + 1], Material = Enum.Material.Plaster, Name = "Wall" }).Parent = house
		for _, side in ipairs({ 1, -1 }) do
			local w = Instance.new("WedgePart")
			w.Anchored = true
			w.Size = Vector3.new(12.8, 5, 5.6)
			w.Color = roofs[i % 4 + 1]
			w.Material = Enum.Material.Slate
			w.CFrame = cf * CFrame.new(0, 10.7, side * -2.8) * CFrame.Angles(0, side == -1 and math.pi or 0, 0)
			w.Parent = house
		end
		part({ Size = Vector3.new(2.6, 4.6, 0.4), CFrame = cf * CFrame.new(0, 2.5, -5.1), Color = Color3.fromRGB(90, 58, 28), Material = Enum.Material.Wood, Name = "Door" }).Parent = house
		for _, wx in ipairs({ -3.8, 3.8 }) do
			part({ Size = Vector3.new(2, 2, 0.3), CFrame = cf * CFrame.new(wx, 5, -5.1), Color = Color3.fromRGB(255, 224, 138), Material = Enum.Material.Neon, Name = "Window" }).Parent = house
		end
		house.Parent = world
	end

	-- 나무 울타리 (네 방향 문은 비워 둠) + 문 옆 횃불
	for k = 0, 95 do
		local b = k / 96 * math.pi * 2
		if math.abs(math.sin(b * 2)) >= 0.36 then
			part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(5.2, 1.2, 1.2), CFrame = CFrame.new(math.cos(b) * VILLAGE_R, 2.6, math.sin(b) * VILLAGE_R) * CFrame.Angles(0, 0, math.rad(90)), Color = Color3.fromRGB(122, 90, 54), Material = Enum.Material.Wood, Name = "Fence" }).Parent = world
		end
	end
	-- 울타리 사이로 빠져나가지 못하게 보이지 않는 벽
	for k = 0, 47 do
		local b = (k + 0.5) / 48 * math.pi * 2
		if math.abs(math.sin(b * 2)) >= 0.36 then
			part({ Size = Vector3.new(6.6, 14, 1), CFrame = CFrame.lookAt(Vector3.new(math.cos(b) * VILLAGE_R, 7, math.sin(b) * VILLAGE_R), Vector3.new(0, 7, 0)), Transparency = 1, Name = "FenceWall" }).Parent = world
		end
	end
	for q = 0, 3 do
		for _, off in ipairs({ -0.19, 0.19 }) do
			local c = q * math.pi / 2 + off
			local x, z = math.cos(c) * VILLAGE_R, math.sin(c) * VILLAGE_R
			part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(7.2, 0.9, 0.9), CFrame = CFrame.new(x, 3.6, z) * CFrame.Angles(0, 0, math.rad(90)), Color = Color3.fromRGB(122, 90, 54), Material = Enum.Material.Wood, Name = "TorchPost" }).Parent = world
			local fire = part({ Shape = Enum.PartType.Ball, Size = Vector3.new(1.7, 1.7, 1.7), Position = Vector3.new(x, 7.8, z), Color = Color3.fromRGB(255, 176, 74), Material = Enum.Material.Neon, CanCollide = false, Name = "Torch" })
			local l = Instance.new("PointLight")
			l.Color = Color3.fromRGB(255, 176, 74)
			l.Range = 24
			l.Parent = fire
			fire.Parent = world
		end
	end

	-- 숲과 바위
	for _ = 1, 150 do
		local a = rng:NextNumber() * math.pi * 2
		local R = 60 + rng:NextNumber() * 192
		local x, z = math.cos(a) * R, math.sin(a) * R
		local s = 0.9 + rng:NextNumber() * 0.7
		local roll = rng:NextNumber()
		if math.abs(x) > 9 and math.abs(z) > 9 then
			if R > 186 and roll < 0.6 then
				local size = 3 + rng:NextNumber() * 4
				part({ Shape = Enum.PartType.Ball, Size = Vector3.new(size, size, size), Position = Vector3.new(x, size * 0.3, z), Color = Color3.fromRGB(125, 130, 150), Material = Enum.Material.Slate, Name = "Rock" }).Parent = world
			elseif R > 118 or roll < 0.45 then
				local dark = R > 118
				local tree = Instance.new("Model")
				tree.Name = "Tree"
				part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(6 * s, 1.6 * s, 1.6 * s), CFrame = CFrame.new(x, 3 * s, z) * CFrame.Angles(0, 0, math.rad(90)), Color = Color3.fromRGB(107, 74, 43), Material = Enum.Material.Wood, Name = "Trunk" }).Parent = tree
				for i = 0, 2 do
					local d = (8 - i * 2) * s
					part({ Shape = Enum.PartType.Ball, Size = Vector3.new(d, d, d), Position = Vector3.new(x, (7 + i * 3.4) * s, z), Color = dark and Color3.fromRGB(31, 90, 52) or Color3.fromRGB(63, 154, 74), Material = Enum.Material.Grass, CanCollide = false, Name = "Leaf" }).Parent = tree
				end
				tree.Parent = world
			end
		end
	end

	-- 세상 끝 보이지 않는 벽
	for k = 0, 59 do
		local b = k / 60 * math.pi * 2
		part({ Size = Vector3.new(28, 60, 2), CFrame = CFrame.lookAt(Vector3.new(math.cos(b) * (WORLD_R + 2), 28, math.sin(b) * (WORLD_R + 2)), Vector3.new(0, 28, 0)), Transparency = 1, Name = "WorldWall" }).Parent = world
	end

	world.Parent = workspace

	-- 신비로운 해질녘 하늘
	Lighting.ClockTime = 18.1
	Lighting.Brightness = 2
	Lighting.Ambient = Color3.fromRGB(90, 84, 140)
	Lighting.OutdoorAmbient = Color3.fromRGB(120, 110, 170)
	Lighting.FogColor = Color3.fromRGB(42, 47, 110)
	Lighting.FogStart = 150
	Lighting.FogEnd = 700
end

---------------------------------------------------------------- 몬스터
local mobFolder
local mobs = {} -- 몬스터 기록
local mobByModel = {}

local function weldTo(root, p)
	p.Anchored = false
	p.CanCollide = false
	p.Massless = true
	local w = Instance.new("WeldConstraint")
	w.Part0 = root
	w.Part1 = p
	w.Parent = p
	p.Parent = root.Parent
end

local function mobPart(root, size, offset, color, name, shape)
	local p = Instance.new("Part")
	p.Size = size
	p.Color = color
	p.Material = Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Name = name or "Bit"
	if shape then
		p.Shape = shape
	end
	p.CFrame = root.CFrame * offset
	weldTo(root, p)
	return p
end

local function buildMobModel(kind, d, pos)
	local model = Instance.new("Model")
	model.Name = d.name
	local root = Instance.new("Part")
	root.Name = "HumanoidRootPart"
	root.TopSurface = Enum.SurfaceType.Smooth
	root.BottomSurface = Enum.SurfaceType.Smooth
	root.Material = Enum.Material.SmoothPlastic
	root.CFrame = CFrame.new(pos + Vector3.new(0, 4, 0))
	root.Parent = model
	model.PrimaryPart = root
	local hip = 0
	local black = Color3.fromRGB(21, 18, 31)
	if kind == "slime" then
		root.Shape = Enum.PartType.Ball
		root.Size = Vector3.new(3.6, 3.6, 3.6)
		root.Color = Color3.fromRGB(47, 196, 110)
		root.Transparency = 0.1
		mobPart(root, Vector3.new(0.5, 0.5, 0.5), CFrame.new(-0.6, 0.5, -1.55), black, "Eye", Enum.PartType.Ball)
		mobPart(root, Vector3.new(0.5, 0.5, 0.5), CFrame.new(0.6, 0.5, -1.55), black, "Eye", Enum.PartType.Ball)
		local head = mobPart(root, Vector3.new(1, 1, 1), CFrame.new(0, 1.6, 0), black, "Head")
		head.Transparency = 1
	elseif kind == "goblin" then
		local green = Color3.fromRGB(111, 154, 58)
		root.Size = Vector3.new(2.2, 2.4, 1.4)
		root.Color = Color3.fromRGB(107, 74, 43)
		hip = 1.6
		mobPart(root, Vector3.new(0.9, 1.6, 0.9), CFrame.new(-0.55, -2, 0), green, "Leg")
		mobPart(root, Vector3.new(0.9, 1.6, 0.9), CFrame.new(0.55, -2, 0), green, "Leg")
		mobPart(root, Vector3.new(2, 1.7, 1.8), CFrame.new(0, 2.05, 0), green, "Head")
		mobPart(root, Vector3.new(0.9, 0.5, 0.3), CFrame.new(-1.4, 2.2, 0), green, "Ear")
		mobPart(root, Vector3.new(0.9, 0.5, 0.3), CFrame.new(1.4, 2.2, 0), green, "Ear")
		mobPart(root, Vector3.new(0.4, 0.3, 0.1), CFrame.new(-0.45, 2.2, -0.92), Color3.fromRGB(255, 225, 74), "Eye")
		mobPart(root, Vector3.new(0.4, 0.3, 0.1), CFrame.new(0.45, 2.2, -0.92), Color3.fromRGB(255, 225, 74), "Eye")
		mobPart(root, Vector3.new(0.7, 2, 0.8), CFrame.new(1.5, 0, 0), green, "Arm")
		mobPart(root, Vector3.new(0.6, 0.6, 2.6), CFrame.new(1.5, -0.9, -1.2), Color3.fromRGB(90, 58, 28), "Club")
	else
		local gray = Color3.fromRGB(109, 113, 134)
		local dark = Color3.fromRGB(74, 77, 96)
		root.Size = Vector3.new(2.2, 2, 4.6)
		root.Color = gray
		hip = 1.5
		for _, o in ipairs({ { -0.75, -1.5 }, { 0.75, -1.5 }, { -0.75, 1.5 }, { 0.75, 1.5 } }) do
			mobPart(root, Vector3.new(0.7, 1.6, 0.7), CFrame.new(o[1], -1.7, o[2]), dark, "Leg")
		end
		mobPart(root, Vector3.new(1.9, 1.8, 2), CFrame.new(0, 0.9, -3), gray, "Head")
		mobPart(root, Vector3.new(1, 0.8, 1.2), CFrame.new(0, 0.5, -4.4), dark, "Snout")
		mobPart(root, Vector3.new(0.4, 0.8, 0.3), CFrame.new(-0.6, 2.1, -2.8), dark, "Ear")
		mobPart(root, Vector3.new(0.4, 0.8, 0.3), CFrame.new(0.6, 2.1, -2.8), dark, "Ear")
		mobPart(root, Vector3.new(0.3, 0.25, 0.1), CFrame.new(-0.5, 1.2, -4.02), Color3.fromRGB(255, 90, 74), "Eye")
		mobPart(root, Vector3.new(0.3, 0.25, 0.1), CFrame.new(0.5, 1.2, -4.02), Color3.fromRGB(255, 90, 74), "Eye")
		mobPart(root, Vector3.new(0.5, 0.5, 2), CFrame.new(0, 0.7, 3) * CFrame.Angles(math.rad(-30), 0, 0), dark, "Tail")
	end
	local hum = Instance.new("Humanoid")
	hum.RigType = Enum.HumanoidRigType.R15
	hum.RequiresNeck = false
	hum.BreakJointsOnDeath = false
	hum.HipHeight = hip
	hum.MaxHealth = d.hp
	hum.Health = d.hp
	hum.WalkSpeed = d.spd
	hum.DisplayName = "Lv." .. d.lv .. " " .. d.name
	hum.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOn
	hum.NameDisplayDistance = 70
	hum.HealthDisplayDistance = 70
	hum:SetStateEnabled(Enum.HumanoidStateType.FallingDown, false)
	hum:SetStateEnabled(Enum.HumanoidStateType.Ragdoll, false)
	hum:SetStateEnabled(Enum.HumanoidStateType.Climbing, false)
	hum.Parent = model
	return model, hum, root
end

local gainExp -- 아래에서 정의
local dropRoll -- 아래에서 정의

local function spawnMob(rec)
	local model, hum, root = buildMobModel(rec.kind, rec.d, rec.home)
	rec.model, rec.hum, rec.root = model, hum, root
	if rec.elite then
		pcall(function()
			model:ScaleTo(1.45) -- 정예는 더 큼
			hum.HipHeight = hum.HipHeight * 1.45
		end)
	end
	rec.state = "idle"
	rec.wanderT = 0
	rec.atkT = 0
	rec.lastHit = nil
	model.Parent = mobFolder
	mobByModel[model] = rec
	pcall(function()
		root:SetNetworkOwner(nil)
	end)
	hum.Died:Connect(function()
		rec.state = "dead"
		mobByModel[model] = nil
		local killer = rec.lastHit
		if killer and killer.Parent then
			gainExp(killer, rec.d.exp, rec.d.gold, root.Position)
			dropRoll(killer, rec, root.Position)
		end
		Debris:AddItem(model, 0.6)
		task.delay(8, function()
			spawnMob(rec)
		end)
	end)
end

local function spawnAllMobs()
	mobFolder = Instance.new("Folder")
	mobFolder.Name = "LOF_Mobs"
	mobFolder.Parent = workspace
	for _, kind in ipairs({ "slime", "goblin", "wolf" }) do
		local d = MOBS[kind]
		for _ = 1, d.n do
			local a = rng:NextNumber() * math.pi * 2
			local R = d.r0 + rng:NextNumber() * (d.r1 - d.r0)
			-- 정해진 자리의 몬스터는 ★ 정예 (웹 버전과 같은 규칙: 9마리마다 1마리)
			local elite = #mobs % 9 == 4
			local dd = d
			if elite then
				dd = table.clone(d)
				dd.name = "★ 정예 " .. d.name
				dd.hp = d.hp * 3
				dd.atk = math.floor(d.atk * 1.4 + 0.5)
				dd.exp = d.exp * 3
				dd.gold = d.gold * 3
				dd.reach = d.reach * 1.3
			end
			local rec = { kind = kind, d = dd, elite = elite, home = Vector3.new(math.cos(a) * R, 0, math.sin(a) * R) }
			table.insert(mobs, rec)
			spawnMob(rec)
		end
	end
end

---------------------------------------------------------------- 플레이어 정보·저장
local store = nil
pcall(function()
	store = DataStoreService:GetDataStore("LOF_v1")
end)
local pdata = {} -- [player] = { c = {race, job, lv, exp, gold} 또는 nil, loaded, canSave, stats, lastAtk, dirty }

local function validChar(c)
	return type(c) == "table" and RACES[c.race] ~= nil and JOBS[c.job] ~= nil
end

local function loadData(player)
	local info = { c = nil, loaded = false, canSave = false, lastAtk = 0, dirty = false }
	pdata[player] = info
	if store then
		for _ = 1, 3 do
			local ok, value = pcall(function()
				return store:GetAsync("p_" .. player.UserId)
			end)
			if ok then
				info.canSave = true
				if validChar(value) then
					info.c = {
						race = value.race,
						job = value.job,
						lv = math.clamp(math.floor(tonumber(value.lv) or 1), 1, MAX_LV),
						exp = math.max(0, math.floor(tonumber(value.exp) or 0)),
						gold = math.max(0, math.floor(tonumber(value.gold) or 0)),
						inv = {},
						eq = {},
						pot = math.clamp(math.floor(tonumber(value.pot) or 0), 0, POTION.max),
					}
					if type(value.inv) == "table" then
						for _, id in ipairs(value.inv) do
							if item(id) and #info.c.inv < INV_MAX + 10 then
								table.insert(info.c.inv, id)
							end
						end
					end
					if type(value.eq) == "table" then
						for _, slot in ipairs({ "w", "a", "c" }) do
							local it = item(value.eq[slot])
							if it and it.slot == slot then
								info.c.eq[slot] = it.id
							end
						end
					end
				end
				break
			end
			task.wait(1.5)
		end
	end
	info.loaded = true
end

local function saveData(player)
	local info = pdata[player]
	-- 불러오기에 실패했으면 저장하지 않음 (기록을 덮어써서 지우지 않도록)
	if not info or not info.canSave or not store or not info.dirty then
		return
	end
	local c = info.c
	local ok = pcall(function()
		if c then
			store:SetAsync("p_" .. player.UserId, { race = c.race, job = c.job, lv = c.lv, exp = c.exp, gold = c.gold, inv = c.inv, eq = c.eq, pot = c.pot, v = 2 })
		else
			store:RemoveAsync("p_" .. player.UserId)
		end
	end)
	if ok then
		info.dirty = false
	end
end

-- 화면에 그릴 목록 (클라이언트는 받은 대로 보여 주기만 함)
local bagList, eqList, shopList
local function view(it, c)
	local why = ""
	if it.slot == "w" and it.job ~= c.job then
		why = JOBS[it.job].name .. " 전용"
	elseif c.lv < it.lv then
		why = "Lv." .. it.lv .. "부터"
	end
	return { id = it.id, name = it.name, t = it.t, gradeName = it.gradeName, slot = it.slot, slotName = SLOT_NAME[it.slot], desc = it.desc, lv = it.lv, price = it.price, sell = it.sell, why = why }
end
function bagList(c)
	local out = {}
	for _, id in ipairs(c.inv) do
		table.insert(out, view(item(id), c))
	end
	return out
end
function eqList(c)
	local out = {}
	for _, slot in ipairs({ "w", "a", "c" }) do
		local it = item(c.eq[slot])
		table.insert(out, it and view(it, c) or { empty = true, slot = slot, slotName = SLOT_NAME[slot] })
	end
	return out
end
function shopList(c)
	local out = {}
	for t = 0, 3 do
		table.insert(out, view(item("w:" .. c.job .. ":" .. t), c))
	end
	for t = 0, 3 do
		table.insert(out, view(item("a:" .. t), c))
	end
	for t = 0, 3 do
		table.insert(out, view(item("c:" .. t), c))
	end
	return out
end

local function sendState(player)
	local info = pdata[player]
	if not info or not info.loaded then
		return
	end
	local c = info.c
	if not c then
		evState:FireClient(player, { none = true, version = VERSION })
		return
	end
	local st = info.stats or calcStats(c)
	local j = JOBS[c.job]
	evState:FireClient(player, {
		race = c.race, job = c.job, raceName = RACES[c.race].name, jobName = j.name,
		lv = c.lv, exp = c.exp, gold = c.gold, need = expNeed(c.lv), maxLv = MAX_LV,
		maxHp = st.maxHp, atk = st.atk, def = st.def, spd = st.spd,
		cd = j.cd, range = j.range, melee = j.melee == true, canSave = info.canSave, version = VERSION,
		pot = c.pot, potMax = POTION.max, potPrice = POTION.price, potCd = POTION.cd, invMax = INV_MAX,
		inv = bagList(c), eq = eqList(c), shop = shopList(c),
	})
end

---------------------------------------------------------------- 캐릭터 꾸미기
local function clearLOF(char)
	for _, ch in ipairs(char:GetDescendants()) do
		if ch:GetAttribute("LOF") then
			ch:Destroy()
		end
	end
end

local function attach(char, limb, size, offset, color, material)
	local p = Instance.new("Part")
	p.Size = size
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.CanCollide = false
	p.Massless = true
	p.Name = "LOF_Part"
	p:SetAttribute("LOF", true)
	p.CFrame = limb.CFrame * offset
	local w = Instance.new("WeldConstraint")
	w.Part0 = limb
	w.Part1 = p
	w.Parent = p
	p.Parent = char
	return p
end

local function applyCharacter(player)
	local info = pdata[player]
	local char = player.Character
	if not info or not info.c or not char then
		return
	end
	local hum = char:FindFirstChildOfClass("Humanoid")
	if not hum then
		return
	end
	local c = info.c
	local st = calcStats(c)
	info.stats = st
	local full = hum.Health >= hum.MaxHealth - 0.5
	hum.MaxHealth = st.maxHp
	if full then
		hum.Health = st.maxHp
	else
		hum.Health = math.min(hum.Health, st.maxHp)
	end
	hum.WalkSpeed = st.spd

	clearLOF(char)
	-- 종족 모습: 드워프는 작고 넓게, 엘프는 조금 크게 (R15 아바타만)
	local hs = hum:FindFirstChild("BodyHeightScale")
	local ws = hum:FindFirstChild("BodyWidthScale")
	local ds = hum:FindFirstChild("BodyDepthScale")
	if hs and ws and ds then
		if c.race == "dwarf" then
			hs.Value, ws.Value, ds.Value = 0.8, 1.15, 1.15
		elseif c.race == "elf" then
			hs.Value, ws.Value, ds.Value = 1.06, 0.95, 0.95
		else
			hs.Value, ws.Value, ds.Value = 1, 1, 1
		end
	end
	task.wait(0.1)
	local head = char:FindFirstChild("Head")
	if head then
		if c.race == "beast" then
			local fur = Color3.fromRGB(138, 98, 56)
			attach(char, head, Vector3.new(0.4, 0.7, 0.3), CFrame.new(-0.4, 0.8, 0), fur)
			attach(char, head, Vector3.new(0.4, 0.7, 0.3), CFrame.new(0.4, 0.8, 0), fur)
			local torso = char:FindFirstChild("LowerTorso") or char:FindFirstChild("Torso")
			if torso then
				attach(char, torso, Vector3.new(0.35, 0.35, 1.6), CFrame.new(0, 0, 0.9) * CFrame.Angles(math.rad(35), 0, 0), fur)
			end
		elseif c.race == "elf" then
			local skin = head.Color
			attach(char, head, Vector3.new(0.7, 0.25, 0.2), CFrame.new(-0.8, 0.15, 0) * CFrame.Angles(0, 0, math.rad(-25)), skin)
			attach(char, head, Vector3.new(0.7, 0.25, 0.2), CFrame.new(0.8, 0.15, 0) * CFrame.Angles(0, 0, math.rad(25)), skin)
		end
		-- 머리 위 이름표
		local bb = Instance.new("BillboardGui")
		bb.Name = "LOF_Tag"
		bb:SetAttribute("LOF", true)
		bb.Size = UDim2.new(0, 220, 0, 26)
		bb.StudsOffset = Vector3.new(0, 2.6, 0)
		bb.MaxDistance = 90
		bb.Adornee = head
		local t = Instance.new("TextLabel")
		t.BackgroundTransparency = 1
		t.Size = UDim2.new(1, 0, 1, 0)
		t.Font = Enum.Font.SourceSansBold
		t.TextScaled = true
		t.TextColor3 = Color3.fromRGB(243, 207, 107)
		t.TextStrokeTransparency = 0.3
		t.Text = "Lv." .. c.lv .. " " .. RACES[c.race].name .. " " .. JOBS[c.job].name
		t.Parent = bb
		bb.Parent = head
	end
	-- 직업 무기 (오른손)
	local hand = char:FindFirstChild("RightHand") or char:FindFirstChild("Right Arm")
	local wt = weaponTier(c)
	local tint = wt > 0 and GRADE_COLORS[wt + 1] or nil -- 좋은 무기일수록 등급 색으로 빛남
	if hand then
		local down = hand.Name == "Right Arm" and -1 or 0
		if c.job == "warrior" then
			attach(char, hand, Vector3.new(0.35, 0.12, 4), CFrame.new(0, down - 0.1, -2.2), tint or Color3.fromRGB(223, 230, 242), tint and Enum.Material.Neon or Enum.Material.Metal)
			attach(char, hand, Vector3.new(1.3, 0.25, 0.25), CFrame.new(0, down - 0.1, -0.35), Color3.fromRGB(243, 207, 107), Enum.Material.Metal)
		elseif c.job == "mage" then
			attach(char, hand, Vector3.new(0.25, 5.4, 0.25), CFrame.new(0, down + 1.2, -0.3), Color3.fromRGB(122, 90, 54), Enum.Material.Wood)
			local gem = attach(char, hand, Vector3.new(0.8, 0.8, 0.8), CFrame.new(0, down + 4.1, -0.3) * CFrame.Angles(math.rad(45), 0, math.rad(45)), tint or Color3.fromRGB(180, 155, 255), Enum.Material.Neon)
			local l = Instance.new("PointLight")
			l.Color = gem.Color
			l.Range = 10
			l.Parent = gem
		elseif c.job == "archer" then
			attach(char, hand, Vector3.new(0.2, 3.8, 0.25), CFrame.new(0, down, -0.5), tint or Color3.fromRGB(138, 90, 43), tint and Enum.Material.Neon or Enum.Material.Wood)
			attach(char, hand, Vector3.new(0.2, 0.25, 0.9), CFrame.new(0, down + 1.9, -0.1), Color3.fromRGB(138, 90, 43), Enum.Material.Wood)
			attach(char, hand, Vector3.new(0.2, 0.25, 0.9), CFrame.new(0, down - 1.9, -0.1), Color3.fromRGB(138, 90, 43), Enum.Material.Wood)
		else
			attach(char, hand, Vector3.new(0.2, 0.1, 1.8), CFrame.new(0, down - 0.1, -1.1), tint or Color3.fromRGB(207, 214, 230), tint and Enum.Material.Neon or Enum.Material.Metal)
			local left = char:FindFirstChild("LeftHand") or char:FindFirstChild("Left Arm")
			if left then
				attach(char, left, Vector3.new(0.2, 0.1, 1.8), CFrame.new(0, down - 0.1, -1.1), Color3.fromRGB(207, 214, 230), Enum.Material.Metal)
			end
		end
	end
end

---------------------------------------------------------------- 성장
gainExp = function(player, exp, gold, pos)
	local info = pdata[player]
	if not info or not info.c then
		return
	end
	local c = info.c
	c.gold = c.gold + gold
	local up = false
	if c.lv < MAX_LV then
		c.exp = c.exp + exp
		while c.lv < MAX_LV and c.exp >= expNeed(c.lv) do
			c.exp = c.exp - expNeed(c.lv)
			c.lv = c.lv + 1
			up = true
		end
	end
	info.dirty = true
	evFx:FireClient(player, "exp", { pos = pos, exp = exp, gold = gold })
	if up then
		applyCharacter(player)
		local char = player.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		if hum and hum.Health > 0 and info.stats then
			hum.Health = info.stats.maxHp -- 레벨이 오르면 체력을 가득 채움
		end
		evFx:FireClient(player, "lvup", { lv = c.lv })
		task.spawn(saveData, player)
	end
	sendState(player)
end

---------------------------------------------------------------- 가방·상점·물약
local function nearShop(player)
	local char = player.Character
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	return hrp ~= nil and (Vector3.new(hrp.Position.X, 0, hrp.Position.Z) - SHOP_POS).Magnitude < 22
end

evBag.OnServerEvent:Connect(function(player, act, arg)
	local info = pdata[player]
	if not info or not info.loaded or not info.c or type(act) ~= "string" then
		return
	end
	local c = info.c
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local changed = false
	if act == "buyPot" then
		if nearShop(player) and c.pot < POTION.max and c.gold >= POTION.price then
			c.gold = c.gold - POTION.price
			c.pot = c.pot + 1
			changed = true
		end
	elseif act == "buy" then
		local it = item(arg)
		if it and nearShop(player) and c.lv >= it.lv and c.gold >= it.price and #c.inv < INV_MAX and (it.slot ~= "w" or it.job == c.job) then
			c.gold = c.gold - it.price
			table.insert(c.inv, it.id)
			changed = true
		end
	elseif act == "sell" then
		local k = tonumber(arg)
		local it = k and item(c.inv[k])
		if it and nearShop(player) then
			table.remove(c.inv, k)
			c.gold = c.gold + it.sell
			changed = true
		end
	elseif act == "on" then
		local k = tonumber(arg)
		local it = k and item(c.inv[k])
		if it and c.lv >= it.lv and (it.slot ~= "w" or it.job == c.job) then
			local old = c.eq[it.slot]
			c.eq[it.slot] = it.id
			if old then
				c.inv[k] = old
			else
				table.remove(c.inv, k)
			end
			changed = true
		end
	elseif act == "off" then
		if (arg == "w" or arg == "a" or arg == "c") and c.eq[arg] and #c.inv < INV_MAX then
			table.insert(c.inv, c.eq[arg])
			c.eq[arg] = nil
			changed = true
		end
	elseif act == "potion" then
		if hum and hum.Health > 0 and hum.Health < hum.MaxHealth and c.pot > 0 and os.clock() - (info.lastPot or 0) >= POTION.cd then
			info.lastPot = os.clock()
			c.pot = c.pot - 1
			local heal = math.floor(hum.MaxHealth * POTION.heal + 0.5)
			hum.Health = math.min(hum.MaxHealth, hum.Health + heal)
			evFx:FireClient(player, "heal", { n = heal })
			info.dirty = true
			sendState(player)
		end
		return
	end
	if changed then
		info.dirty = true
		if act == "on" or act == "off" then
			applyCharacter(player)
		end
		sendState(player)
		task.spawn(saveData, player)
	end
end)

-- 몬스터가 가끔 장비를 떨어뜨림. 센 몬스터일수록 높은 등급, ★ 정예는 반드시 떨어뜨림
dropRoll = function(player, rec, pos)
	local info = pdata[player]
	if not info or not info.c then
		return
	end
	if not rec.elite and math.random() > DROP_RATE then
		return
	end
	local c = info.c
	local tb = DROP_T[rec.kind]
	local t = math.min(3, tb[math.random(1, #tb)] + (rec.elite and 1 or 0))
	local k = math.random()
	local it = item(k < 0.4 and ("w:" .. c.job .. ":" .. t) or k < 0.75 and ("a:" .. t) or ("c:" .. t))
	local beam = part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(30, 1.6, 1.6), CFrame = CFrame.new(pos.X, 15, pos.Z) * CFrame.Angles(0, 0, math.rad(90)), Color = GRADE_COLORS[t + 1], Material = Enum.Material.Neon, Transparency = 0.3, CanCollide = false, Name = "DropBeam" })
	beam.CanQuery = false
	beam.Parent = workspace
	TweenService:Create(beam, TweenInfo.new(1.4), { Transparency = 1 }):Play()
	Debris:AddItem(beam, 1.5)
	local text
	if #c.inv >= INV_MAX then
		c.gold = c.gold + it.sell
		text = "🎁 [" .. it.gradeName .. "] " .. it.name .. "\n가방이 가득 차서 " .. it.sell .. "🪙에 팔았음"
	else
		table.insert(c.inv, it.id)
		text = "🎁 [" .. it.gradeName .. "] " .. it.name .. " 을(를) 주웠음!\n🎒 가방에서 입을 수 있음"
	end
	info.dirty = true
	evFx:FireClient(player, "drop", { text = text, t = t })
	sendState(player)
end

---------------------------------------------------------------- 전투
local function flat(v)
	return Vector3.new(v.X, 0, v.Z)
end

local function nearestMob(pos, maxDist)
	local best, bestD = nil, maxDist
	for _, rec in ipairs(mobs) do
		if rec.state ~= "dead" and rec.root and rec.root.Parent and rec.hum.Health > 0 then
			local d = flat(rec.root.Position - pos).Magnitude - 1.2
			if d < bestD then
				best, bestD = rec, d
			end
		end
	end
	return best
end

local function rollDamage(info)
	local j = JOBS[info.c.job]
	local crit = j.crit ~= nil and math.random() < j.crit
	local dmg = info.stats.atk * (0.9 + math.random() * 0.2) * (crit and 2 or 1)
	return math.max(1, math.floor(dmg + 0.5)), crit
end

local function hurtMob(player, rec, dmg, crit)
	if rec.state == "dead" or not rec.hum or rec.hum.Health <= 0 then
		return
	end
	rec.lastHit = player
	if rec.state ~= "home" then
		rec.state = "chase"
		rec.target = player
	end
	evFx:FireClient(player, "dmg", { pos = rec.root.Position, n = dmg, crit = crit })
	rec.hum:TakeDamage(dmg)
end

local function fxPart(props, life)
	local p = part(props)
	p.CanCollide = false
	p.CanQuery = false
	p.Parent = workspace
	Debris:AddItem(p, life)
	return p
end

evAttack.OnServerEvent:Connect(function(player)
	local info = pdata[player]
	if not info or not info.c or not info.stats then
		return
	end
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if not hum or not hrp or hum.Health <= 0 then
		return
	end
	local j = JOBS[info.c.job]
	local now = os.clock()
	if now - info.lastAtk < j.cd * 0.9 then
		return -- 서버가 공격 속도를 확인함
	end
	info.lastAtk = now
	local pos = hrp.Position
	local target = nearestMob(pos, j.range * (j.melee and 1.5 or 1.05))
	local dir = flat(hrp.CFrame.LookVector)
	if target then
		local to = flat(target.root.Position - pos)
		if to.Magnitude > 0.1 then
			dir = to
		end
	end
	if dir.Magnitude < 0.01 then
		dir = Vector3.new(0, 0, -1)
	end
	dir = dir.Unit

	if j.melee then
		local color = info.c.job == "assassin" and Color3.fromRGB(185, 168, 255) or Color3.fromRGB(255, 255, 255)
		local mid = pos + dir * (j.range * 0.6)
		local slash = fxPart({ Size = Vector3.new(j.range * 1.5, 0.25, 1.1), CFrame = CFrame.lookAt(mid, mid + dir), Color = color, Material = Enum.Material.Neon, Transparency = 0.35, Name = "Slash" }, 0.18)
		TweenService:Create(slash, TweenInfo.new(0.18), { Transparency = 1, Size = Vector3.new(j.range * 2, 0.25, 2.2) }):Play()
		for _, rec in ipairs(mobs) do
			if rec.state ~= "dead" and rec.root and rec.root.Parent then
				local to = flat(rec.root.Position - pos)
				local d = to.Magnitude
				if d - 1.2 <= j.range then
					local ang = d > 0.1 and math.acos(math.clamp(to.Unit:Dot(dir), -1, 1)) or 0
					if ang <= j.arc / 2 or d <= 2.4 then
						local dmg, crit = rollDamage(info)
						hurtMob(player, rec, dmg, crit)
					end
				end
			end
		end
	else
		local isMage = info.c.job == "mage"
		local start = pos + dir * 2 + Vector3.new(0, 0.6, 0)
		local goal = target and (target.root.Position + Vector3.new(0, 0.3, 0)) or (start + dir * j.range)
		local t = math.max(0.05, (goal - start).Magnitude / j.proj)
		local shot
		if isMage then
			shot = fxPart({ Shape = Enum.PartType.Ball, Size = Vector3.new(1.5, 1.5, 1.5), Position = start, Color = Color3.fromRGB(180, 155, 255), Material = Enum.Material.Neon, Name = "Magic" }, t + 0.1)
		else
			shot = fxPart({ Size = Vector3.new(0.18, 0.18, 2.8), CFrame = CFrame.lookAt(start, goal), Color = Color3.fromRGB(255, 233, 176), Material = Enum.Material.Neon, Name = "Arrow" }, t + 0.1)
		end
		TweenService:Create(shot, TweenInfo.new(t, Enum.EasingStyle.Linear), { Position = goal }):Play()
		if target then
			task.delay(t, function()
				if not pdata[player] or not info.c or not info.stats then
					return
				end
				local dmg, crit = rollDamage(info)
				local hitPos = target.root and target.root.Parent and target.root.Position or goal
				hurtMob(player, target, dmg, crit)
				if j.splash then
					local ring = fxPart({ Shape = Enum.PartType.Ball, Size = Vector3.new(2, 2, 2), Position = hitPos, Color = Color3.fromRGB(180, 155, 255), Material = Enum.Material.Neon, Transparency = 0.5, Name = "Boom" }, 0.3)
					TweenService:Create(ring, TweenInfo.new(0.3), { Size = Vector3.new(j.splash * 2, j.splash * 2, j.splash * 2), Transparency = 1 }):Play()
					for _, rec in ipairs(mobs) do
						if rec ~= target and rec.state ~= "dead" and rec.root and rec.root.Parent and flat(rec.root.Position - hitPos).Magnitude < j.splash then
							hurtMob(player, rec, math.max(1, math.floor(dmg * 0.6 + 0.5)), false)
						end
					end
				end
			end)
		end
	end
end)

---------------------------------------------------------------- 몬스터 움직임
local function playerPos(player)
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if hum and hrp and hum.Health > 0 and pdata[player] and pdata[player].c then
		return hrp.Position, hum
	end
	return nil
end

local function outsideVillage(pos)
	local f = flat(pos)
	if f.Magnitude < VILLAGE_R + 5 then
		if f.Magnitude < 0.1 then
			f = Vector3.new(1, 0, 0)
		end
		f = f.Unit * (VILLAGE_R + 5)
	end
	return Vector3.new(f.X, pos.Y, f.Z)
end

local function mobLoop()
	local STEP = 0.25
	while true do
		task.wait(STEP)
		for _, rec in ipairs(mobs) do
			if rec.state ~= "dead" and rec.root and rec.root.Parent and rec.hum.Health > 0 then
				local d = rec.d
				local pos = rec.root.Position
				local homeDist = flat(pos - rec.home).Magnitude
				if rec.state == "idle" then
					-- 가까이 온 플레이어를 쫓아감 (마을 안은 안전)
					for _, player in ipairs(Players:GetPlayers()) do
						local pp = playerPos(player)
						if pp and flat(pp).Magnitude > VILLAGE_R + 2 and flat(pp - pos).Magnitude < d.aggro then
							rec.state = "chase"
							rec.target = player
							break
						end
					end
					if rec.state == "idle" then
						rec.wanderT = rec.wanderT - STEP
						if rec.wanderT <= 0 then
							rec.wanderT = 2 + math.random() * 3
							local a = math.random() * math.pi * 2
							local R = math.random() * 12
							rec.hum.WalkSpeed = d.spd * 0.4
							rec.hum:MoveTo(rec.home + Vector3.new(math.cos(a) * R, pos.Y, math.sin(a) * R))
						end
					end
				elseif rec.state == "chase" then
					local pp, phum = nil, nil
					if rec.target and rec.target.Parent then
						pp, phum = playerPos(rec.target)
					end
					if not pp or flat(pp).Magnitude < VILLAGE_R + 2 or homeDist > 68 then
						rec.state = "home"
						rec.target = nil
					else
						local dist = flat(pp - pos).Magnitude
						rec.hum.WalkSpeed = d.spd
						if dist > d.reach then
							rec.hum:MoveTo(outsideVillage(pp))
						else
							rec.hum:MoveTo(pos)
							if os.clock() - rec.atkT >= 1.2 then
								rec.atkT = os.clock()
								local info = pdata[rec.target]
								local def = info and info.stats and info.stats.def or 0
								local dmg = math.max(1, math.floor(d.atk * (0.9 + math.random() * 0.2) - def * 0.5 + 0.5))
								phum:TakeDamage(dmg)
								evFx:FireClient(rec.target, "hurt", { n = dmg })
							end
						end
					end
				elseif rec.state == "home" then
					if homeDist < 4 then
						rec.state = "idle"
						rec.hum.Health = rec.hum.MaxHealth
					else
						rec.hum.WalkSpeed = d.spd * 1.2
						rec.hum:MoveTo(Vector3.new(rec.home.X, pos.Y, rec.home.Z))
					end
				end
				-- 세상 밖으로 떨어졌으면 제자리로
				if pos.Y < -30 then
					rec.root.CFrame = CFrame.new(rec.home + Vector3.new(0, 5, 0))
				end
			end
		end
	end
end

---------------------------------------------------------------- 플레이어 드나듦
local function onCharacter(player, char)
	char:WaitForChild("Humanoid", 10)
	char:WaitForChild("HumanoidRootPart", 10)
	task.wait(0.3)
	if player.Character == char then
		applyCharacter(player)
		sendState(player)
	end
end

local function onPlayer(player)
	player.CharacterAdded:Connect(function(char)
		onCharacter(player, char)
	end)
	loadData(player)
	if player.Character then
		task.spawn(onCharacter, player, player.Character)
	end
	sendState(player)
end

evReady.OnServerEvent:Connect(function(player)
	for _ = 1, 100 do
		if pdata[player] and pdata[player].loaded then
			break
		end
		task.wait(0.1)
	end
	sendState(player)
end)

evChoose.OnServerEvent:Connect(function(player, race, job)
	local info = pdata[player]
	if not info or not info.loaded or info.c then
		return -- 이미 캐릭터가 있으면 바꿀 수 없음
	end
	if type(race) ~= "string" or type(job) ~= "string" or not RACES[race] or not JOBS[job] then
		return
	end
	info.c = { race = race, job = job, lv = 1, exp = 0, gold = 0, inv = {}, eq = {}, pot = 2 }
	info.dirty = true
	applyCharacter(player)
	local hum = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
	if hum and hum.Health > 0 and info.stats then
		hum.Health = info.stats.maxHp
	end
	sendState(player)
	task.spawn(saveData, player)
end)

-- 직업만 바꿈: 종족·레벨·경험치·골드는 그대로
evChangeJob.OnServerEvent:Connect(function(player, job)
	local info = pdata[player]
	if not info or not info.loaded or not info.c then
		return
	end
	if type(job) ~= "string" or not JOBS[job] or info.c.job == job then
		return
	end
	if os.clock() - (info.lastJobChange or 0) < 3 then
		return -- 너무 자주 바꾸지 못하게
	end
	info.lastJobChange = os.clock()
	info.c.job = job
	local oldW = item(info.c.eq.w)
	if oldW and oldW.job ~= job then
		table.insert(info.c.inv, oldW.id) -- 다른 직업 무기는 가방으로
		info.c.eq.w = nil
	end
	info.dirty = true
	applyCharacter(player)
	sendState(player)
	evFx:FireClient(player, "job", { name = JOBS[job].name })
	task.spawn(saveData, player)
end)

evReset.OnServerEvent:Connect(function(player)
	local info = pdata[player]
	if not info or not info.loaded or not info.c then
		return
	end
	info.c = nil
	info.stats = nil
	info.dirty = true
	if player.Character then
		clearLOF(player.Character)
	end
	sendState(player)
	task.spawn(saveData, player)
end)

Players.PlayerRemoving:Connect(function(player)
	saveData(player)
	pdata[player] = nil
end)

game:BindToClose(function()
	for _, player in ipairs(Players:GetPlayers()) do
		saveData(player)
	end
end)

---------------------------------------------------------------- 시작
buildWorld()
spawnAllMobs()
task.spawn(mobLoop)
task.spawn(function()
	while true do
		task.wait(60)
		for _, player in ipairs(Players:GetPlayers()) do
			saveData(player) -- 1분마다 자동 저장
		end
	end
end)
Players.PlayerAdded:Connect(onPlayer)
for _, player in ipairs(Players:GetPlayers()) do
	task.spawn(onPlayer, player)
end
print("[LEGENDS OF FANTASY] 서버 준비 끝 " .. VERSION)
