-- LEGENDS OF FANTASY — 로블록스 클라이언트 스크립트 (StarterPlayer > StarterPlayerScripts 안에 넣는 LocalScript)
-- 화면(종족·직업 고르기, 레벨·경험치·골드 표시, 공격 버튼)을 맡음. 계산은 모두 서버가 함.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")

local player = Players.LocalPlayer
local remotes = ReplicatedStorage:WaitForChild("LOF")
local evState = remotes:WaitForChild("State")
local evFx = remotes:WaitForChild("Fx")
local evReady = remotes:WaitForChild("Ready")
local evChoose = remotes:WaitForChild("Choose")
local evAttack = remotes:WaitForChild("Attack")
local evReset = remotes:WaitForChild("Reset")
local evChangeJob = remotes:WaitForChild("ChangeJob")
local evBag = remotes:WaitForChild("Bag")

local VILLAGE_R = 48
local GOLD = Color3.fromRGB(243, 207, 107)
local INK = Color3.fromRGB(13, 18, 48)
local PANEL = Color3.fromRGB(28, 35, 88)
local PALE = Color3.fromRGB(238, 240, 255)
local DIM = Color3.fromRGB(163, 171, 214)

local RACE_CARDS = {
	{ id = "human", icon = "🧑", name = "인간", desc = "균형 잡힌 종족", tip = "모든 능력 +4%" },
	{ id = "elf", icon = "🧝", name = "엘프", desc = "마법과 자연에 능숙", tip = "공격력 +12% · 체력 -8%" },
	{ id = "dwarf", icon = "🧔", name = "드워프", desc = "강인한 신체", tip = "체력 +15% · 방어력 +20% · 속도 -5%" },
	{ id = "beast", icon = "🐺", name = "수인족", desc = "뛰어난 신체 능력", tip = "공격력 +8% · 속도 +12% · 방어력 -5%" },
}
local JOB_CARDS = {
	{ id = "warrior", icon = "⚔️", name = "전사", desc = "높은 공격력과 체력의 근접 직업", tip = "검 · 앞의 적을 한꺼번에 벰" },
	{ id = "mage", icon = "🔮", name = "마법사", desc = "멀리서 강한 마법을 쏨", tip = "지팡이 · 마법이 터지며 주변도 맞음" },
	{ id = "archer", icon = "🏹", name = "궁수", desc = "가장 멀리서 빠르게 쏨", tip = "활 · 사거리가 가장 김" },
	{ id = "assassin", icon = "🗡️", name = "암살자", desc = "아주 빠른 근접 공격", tip = "단검 · 25% 확률로 치명타 2배" },
}
local GRADE_COLORS = { Color3.fromRGB(223, 227, 238), Color3.fromRGB(127, 212, 122), Color3.fromRGB(91, 176, 255), Color3.fromRGB(192, 139, 255), Color3.fromRGB(243, 207, 107) }
local JOB_ICON = { warrior = "⚔️", mage = "🔮", archer = "🏹", assassin = "🗡️" }

---------------------------------------------------------------- 화면 만들기
local gui = Instance.new("ScreenGui")
gui.Name = "LOF_Gui"
gui.ResetOnSpawn = false
gui.IgnoreGuiInset = true
gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
gui.Parent = player:WaitForChild("PlayerGui")

local function corner(obj, r)
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0, r)
	c.Parent = obj
end

local function label(parent, text, size, pos, color, textSize)
	local l = Instance.new("TextLabel")
	l.BackgroundTransparency = 1
	l.Size = size
	l.Position = pos
	l.Font = Enum.Font.SourceSansBold
	l.Text = text
	l.TextColor3 = color or PALE
	l.TextSize = textSize or 20
	l.TextStrokeTransparency = 0.5
	l.TextWrapped = true
	l.Parent = parent
	return l
end

local function button(parent, text, size, pos, bg, color, textSize)
	local b = Instance.new("TextButton")
	b.Size = size
	b.Position = pos
	b.BackgroundColor3 = bg
	b.TextColor3 = color or PALE
	b.Font = Enum.Font.SourceSansBold
	b.Text = text
	b.TextSize = textSize or 22
	b.TextWrapped = true
	b.AutoButtonColor = true
	b.Parent = parent
	corner(b, 14)
	return b
end

-- 위쪽 정보: 레벨·종족·직업, 경험치, 골드
local hud = Instance.new("Frame")
hud.BackgroundTransparency = 1
hud.Size = UDim2.new(1, 0, 1, 0)
hud.Visible = false
hud.Parent = gui

local info = Instance.new("Frame")
info.Size = UDim2.new(0, 270, 0, 62)
info.Position = UDim2.new(0, 12, 0, 64)
info.BackgroundColor3 = INK
info.BackgroundTransparency = 0.3
info.Parent = hud
corner(info, 12)
local who = label(info, "", UDim2.new(1, -16, 0, 24), UDim2.new(0, 8, 0, 4), GOLD, 20)
who.TextXAlignment = Enum.TextXAlignment.Left
local xpBack = Instance.new("Frame")
xpBack.Size = UDim2.new(1, -16, 0, 16)
xpBack.Position = UDim2.new(0, 8, 0, 34)
xpBack.BackgroundColor3 = Color3.fromRGB(8, 10, 30)
xpBack.Parent = info
corner(xpBack, 8)
local xpFill = Instance.new("Frame")
xpFill.Size = UDim2.new(0, 0, 1, 0)
xpFill.BackgroundColor3 = Color3.fromRGB(143, 123, 255)
xpFill.BorderSizePixel = 0
xpFill.Parent = xpBack
corner(xpFill, 8)
local xpText = label(xpBack, "", UDim2.new(1, 0, 1, 0), UDim2.new(0, 0, 0, 0), PALE, 13)

local goldBox = label(hud, "🪙 0", UDim2.new(0, 130, 0, 34), UDim2.new(0, 12, 0, 132), PALE, 20)
goldBox.BackgroundTransparency = 0.3
goldBox.BackgroundColor3 = INK
corner(goldBox, 12)

local zone = label(hud, "", UDim2.new(0, 280, 0, 32), UDim2.new(0.5, -140, 0, 64), PALE, 19)
zone.BackgroundTransparency = 0.4
zone.BackgroundColor3 = INK
corner(zone, 12)

local msg = label(gui, "", UDim2.new(0.8, 0, 0, 80), UDim2.new(0.1, 0, 0.2, 0), GOLD, 28)
msg.TextTransparency = 1
msg.TextStrokeTransparency = 1

local menuBtn = button(hud, "☰", UDim2.new(0, 46, 0, 46), UDim2.new(1, -58, 0, 64), INK, PALE, 26)
menuBtn.BackgroundTransparency = 0.25

-- 공격 버튼 (점프 버튼 왼쪽 위)
local atkBtn = button(hud, "⚔️", UDim2.new(0, 96, 0, 96), UDim2.new(1, -290, 1, -160), GOLD, INK, 44)
corner(atkBtn, 48)
local cdCover = Instance.new("Frame")
cdCover.Size = UDim2.new(1, 0, 0, 0)
cdCover.BackgroundColor3 = Color3.new(0, 0, 0)
cdCover.BackgroundTransparency = 0.55
cdCover.BorderSizePixel = 0
cdCover.Active = false
cdCover.Parent = atkBtn
corner(cdCover, 48)
local atkHint = label(hud, "공격: 마우스 왼쪽·F · 스킬: 1~5 · 물약: Q · 가방: B", UDim2.new(0, 300, 0, 20), UDim2.new(1, -392, 1, -58), DIM, 14)

-- 물약 버튼 (공격 버튼 왼쪽) · 가방 버튼 (메뉴 버튼 왼쪽)
local potBtn = button(hud, "🧪", UDim2.new(0, 64, 0, 64), UDim2.new(1, -366, 1, -130), Color3.fromRGB(178, 58, 58), PALE, 28)
corner(potBtn, 32)
local potCount = label(potBtn, "0", UDim2.new(0, 26, 0, 20), UDim2.new(1, -18, 0, -6), PALE, 15)
potCount.BackgroundTransparency = 0
potCount.BackgroundColor3 = INK
corner(potCount, 10)
local bagBtn = button(hud, "🎒", UDim2.new(0, 46, 0, 46), UDim2.new(1, -110, 0, 64), INK, PALE, 24)
bagBtn.BackgroundTransparency = 0.25

-- 가방·상점 창
local bag = Instance.new("Frame")
bag.Size = UDim2.new(0, 520, 0.84, 0)
bag.Position = UDim2.new(0.5, -260, 0.08, 0)
bag.BackgroundColor3 = PANEL
bag.Visible = false
bag.Active = true
bag.Parent = gui
corner(bag, 18)
local bagTitle = label(bag, "", UDim2.new(1, 0, 0, 34), UDim2.new(0, 0, 0, 6), GOLD, 28)
local bagGold = label(bag, "", UDim2.new(1, 0, 0, 20), UDim2.new(0, 0, 0, 40), DIM, 15)
local tabBuy = button(bag, "사기", UDim2.new(0, 90, 0, 32), UDim2.new(0.5, -200, 0, 64), INK, PALE, 17)
local tabSell = button(bag, "팔기", UDim2.new(0, 90, 0, 32), UDim2.new(0.5, -100, 0, 64), INK, PALE, 17)
local tabBag = button(bag, "내 장비·가방", UDim2.new(0, 120, 0, 32), UDim2.new(0.5, 0, 0, 64), INK, PALE, 16)
local list = Instance.new("ScrollingFrame")
list.Size = UDim2.new(1, -24, 1, -160)
list.Position = UDim2.new(0, 12, 0, 104)
list.BackgroundTransparency = 1
list.BorderSizePixel = 0
list.ScrollBarThickness = 8
list.CanvasSize = UDim2.new(0, 0, 0, 0)
list.AutomaticCanvasSize = Enum.AutomaticSize.Y
list.Parent = bag
local listLayout = Instance.new("UIListLayout")
listLayout.Padding = UDim.new(0, 4)
listLayout.SortOrder = Enum.SortOrder.LayoutOrder
listLayout.Parent = list
local bagClose = button(bag, "닫기", UDim2.new(1, -24, 0, 42), UDim2.new(0, 12, 1, -50), GOLD, INK, 22)

-- 다친 화면
local flash = Instance.new("Frame")
flash.Size = UDim2.new(1, 0, 1, 0)
flash.BackgroundColor3 = Color3.fromRGB(200, 20, 20)
flash.BackgroundTransparency = 1
flash.BorderSizePixel = 0
flash.Active = false
flash.Parent = gui

-- 고르기 화면
local function chooser(title, sub)
	local f = Instance.new("Frame")
	f.Size = UDim2.new(1, 0, 1, 0)
	f.BackgroundColor3 = Color3.fromRGB(6, 8, 26)
	f.BackgroundTransparency = 0.12
	f.Visible = false
	f.Active = true
	f.Parent = gui
	label(f, "LEGENDS OF FANTASY", UDim2.new(1, 0, 0.1, 0), UDim2.new(0, 0, 0.05, 0), GOLD, 20).TextScaled = true
	label(f, title, UDim2.new(1, 0, 0.09, 0), UDim2.new(0, 0, 0.16, 0), PALE, 30).TextScaled = true
	label(f, sub, UDim2.new(1, 0, 0.06, 0), UDim2.new(0, 0, 0.25, 0), DIM, 18)
	return f
end

local function cards(frame, list, onPick)
	for i, c in ipairs(list) do
		local b = button(frame, "", UDim2.new(0.22, 0, 0.5, 0), UDim2.new(0.03 + (i - 1) * 0.24, 0, 0.34, 0), PANEL, PALE, 20)
		local stroke = Instance.new("UIStroke")
		stroke.Color = Color3.fromRGB(58, 69, 144)
		stroke.Thickness = 2
		stroke.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
		stroke.Parent = b
		label(b, c.icon, UDim2.new(1, 0, 0.34, 0), UDim2.new(0, 0, 0.04, 0), PALE, 40).TextScaled = true
		label(b, c.name, UDim2.new(1, 0, 0.16, 0), UDim2.new(0, 0, 0.4, 0), PALE, 26).TextScaled = true
		label(b, c.desc, UDim2.new(0.92, 0, 0.18, 0), UDim2.new(0.04, 0, 0.57, 0), DIM, 16)
		label(b, c.tip, UDim2.new(0.92, 0, 0.2, 0), UDim2.new(0.04, 0, 0.76, 0), GOLD, 15)
		b.Activated:Connect(function()
			onPick(c.id)
		end)
	end
end

local raceFrame = chooser("종족 고르기", "어느 종족으로 모험을 시작할지 고르기")
local jobFrame = chooser("직업 고르기", "직업마다 무기와 싸우는 방법이 다름")
local pickedRace = nil
local changeMode = false -- true면 직업만 바꾸는 중
cards(raceFrame, RACE_CARDS, function(id)
	pickedRace = id
	raceFrame.Visible = false
	jobFrame.Visible = true
end)
cards(jobFrame, JOB_CARDS, function(id)
	if changeMode then
		changeMode = false
		jobFrame.Visible = false
		evChangeJob:FireServer(id)
	elseif pickedRace then
		jobFrame.Visible = false
		evChoose:FireServer(pickedRace, id)
	end
end)
local backBtn = button(jobFrame, "← 종족 다시 고르기", UDim2.new(0, 220, 0, 40), UDim2.new(0.5, -110, 0.88, 0), PANEL, PALE, 18)
backBtn.Activated:Connect(function()
	jobFrame.Visible = false
	if changeMode then
		changeMode = false
	else
		raceFrame.Visible = true
	end
end)

-- 메뉴
local menu = Instance.new("Frame")
menu.Size = UDim2.new(0, 420, 0, 420)
menu.Position = UDim2.new(0.5, -210, 0.5, -210)
menu.BackgroundColor3 = PANEL
menu.Visible = false
menu.Active = true
menu.Parent = gui
corner(menu, 18)
label(menu, "메뉴", UDim2.new(1, 0, 0, 40), UDim2.new(0, 0, 0, 8), GOLD, 30)
local menuText = label(menu, "", UDim2.new(1, -30, 0, 220), UDim2.new(0, 15, 0, 52), PALE, 17)
local closeBtn = button(menu, "계속하기", UDim2.new(0, 390, 0, 44), UDim2.new(0.5, -195, 1, -112), GOLD, INK, 22)
local jobBtn = button(menu, "직업 바꾸기", UDim2.new(0, 190, 0, 44), UDim2.new(0.5, -195, 1, -58), INK, PALE, 18)
local resetBtn = button(menu, "캐릭터 새로 만들기", UDim2.new(0, 190, 0, 44), UDim2.new(0.5, 5, 1, -58), INK, PALE, 17)

---------------------------------------------------------------- 상태
local state = nil
local bagMode = "bag" -- buy · sell · bag
local shopOpen = false
local lastPotion = 0
local lastAttack = 0
local holding = false

local function showMsg(text, seconds)
	msg.Text = text
	msg.TextTransparency = 0
	msg.TextStrokeTransparency = 0.3
	task.delay(seconds or 2.5, function()
		if msg.Text == text then
			TweenService:Create(msg, TweenInfo.new(0.4), { TextTransparency = 1, TextStrokeTransparency = 1 }):Play()
		end
	end)
end

local U -- v1.0 화면 (아래에서 만듦)
local function refresh()
	if U then
		U.refresh()
	end
	if not state or state.none then
		hud.Visible = false
		menu.Visible = false
		if not jobFrame.Visible then
			raceFrame.Visible = true
		end
		return
	end
	raceFrame.Visible = false
	if not changeMode then
		jobFrame.Visible = false
	end
	hud.Visible = true
	who.Text = "Lv." .. state.lv .. " " .. state.raceName .. " " .. state.jobName
	if state.lv >= state.maxLv then
		xpFill.Size = UDim2.new(1, 0, 1, 0)
		xpText.Text = "최고 레벨"
	else
		xpFill.Size = UDim2.new(math.clamp(state.exp / state.need, 0, 1), 0, 1, 0)
		xpText.Text = "경험치 " .. state.exp .. " / " .. state.need
	end
	goldBox.Text = "🪙 " .. state.gold
	atkBtn.Text = JOB_ICON[state.job] or "⚔️"
	menuText.Text = "Lv." .. state.lv .. " " .. state.raceName .. " " .. state.jobName
		.. "\n❤️ 체력 " .. state.maxHp .. "  ⚔️ 공격력 " .. string.format("%.1f", state.atk)
		.. "\n🛡️ 방어력 " .. string.format("%.1f", state.def) .. "  👟 속도 " .. string.format("%.1f", state.spd)
		.. "\n🪙 골드 " .. state.gold
		.. "\n🃏 능력 " .. #(state.perks or {}) .. "가지 · 🐾 펫 " .. #(state.pets or {}) .. "마리 · 🥚 알 " .. (state.eggs or 0) .. "개"
		.. "\n⚔️ 잡은 몬스터 " .. (state.kills or 0) .. " · 🏁 대결 최고 " .. (state.best or 0) .. "점"
		.. (state.nextSkill and state.nextSkill ~= "" and ("\n" .. state.nextSkill) or "")
		.. "\n" .. (state.canSave and "저장: 켜짐 (자동 저장)" or "저장: 꺼짐 — 스튜디오 테스트이거나 저장소 연결 실패")
		.. "\n버전 " .. tostring(state.version)
end

-- 가방·상점 목록 그리기 (내용은 서버가 보내 준 그대로)
local rowOrder = 0
local function addRow(title, titleColor, sub, btnText, enabled, onClick)
	rowOrder = rowOrder + 1
	local row = Instance.new("Frame")
	row.Size = UDim2.new(1, -10, 0, 50)
	row.BackgroundColor3 = INK
	row.BackgroundTransparency = 0.5
	row.LayoutOrder = rowOrder
	row.Parent = list
	corner(row, 10)
	local t = label(row, title, UDim2.new(1, -150, 0, 24), UDim2.new(0, 10, 0, 3), titleColor, 18)
	t.TextXAlignment = Enum.TextXAlignment.Left
	t.TextWrapped = false
	local d = label(row, sub, UDim2.new(1, -150, 0, 18), UDim2.new(0, 10, 0, 28), DIM, 13)
	d.TextXAlignment = Enum.TextXAlignment.Left
	d.TextWrapped = false
	if btnText then
		local b = button(row, btnText, UDim2.new(0, 126, 0, 36), UDim2.new(1, -134, 0, 7), enabled and GOLD or Color3.fromRGB(42, 48, 104), enabled and INK or DIM, 15)
		if enabled and onClick then
			b.Activated:Connect(onClick)
		end
	end
end

local function renderBag()
	if not state or state.none or not bag.Visible then
		return
	end
	for _, ch in ipairs(list:GetChildren()) do
		if ch:IsA("Frame") then
			ch:Destroy()
		end
	end
	rowOrder = 0
	bagTitle.Text = shopOpen and "🛒 상점" or "🎒 가방"
	bagGold.Text = "🪙 " .. state.gold .. " · 🧪 " .. state.pot .. "/" .. state.potMax .. " · 가방 " .. #state.inv .. "/" .. state.invMax
	tabBuy.Visible = shopOpen
	tabSell.Visible = shopOpen
	tabBuy.BackgroundColor3 = bagMode == "buy" and GOLD or INK
	tabBuy.TextColor3 = bagMode == "buy" and INK or PALE
	tabSell.BackgroundColor3 = bagMode == "sell" and GOLD or INK
	tabSell.TextColor3 = bagMode == "sell" and INK or PALE
	tabBag.BackgroundColor3 = bagMode == "bag" and GOLD or INK
	tabBag.TextColor3 = bagMode == "bag" and INK or PALE
	U.tabPet.BackgroundColor3 = bagMode == "pet" and GOLD or INK
	U.tabPet.TextColor3 = bagMode == "pet" and INK or PALE
	if bagMode == "pet" then
		U.petRows()
		return
	end
	if bagMode == "buy" then
		local why = state.pot >= state.potMax and "가득 참" or state.gold < state.potPrice and "골드 부족" or nil
		addRow("🧪 체력 물약", Color3.fromRGB(255, 138, 138), "체력을 절반 채움 · 최대 " .. state.potMax .. "개", why or ("사기 " .. state.potPrice .. "🪙"), why == nil, function()
			evBag:FireServer("buyPot")
		end)
		for _, it in ipairs(state.shop) do
			local no = it.why ~= "" and it.why or state.gold < it.price and "골드 부족" or #state.inv >= state.invMax and "가방 가득" or nil
			addRow("[" .. it.gradeName .. "] " .. it.name, GRADE_COLORS[it.t + 1], it.slotName .. " · " .. it.desc .. " · Lv." .. it.lv .. "부터", no or ("사기 " .. it.price .. "🪙"), no == nil, function()
				evBag:FireServer("buy", it.id)
			end)
		end
	elseif bagMode == "sell" then
		if #state.inv == 0 then
			addRow("가방에 팔 물건이 없음", DIM, "몬스터를 잡으면 가끔 장비를 떨어뜨림", nil, false, nil)
		end
		for k, it in ipairs(state.inv) do
			addRow("[" .. it.gradeName .. "] " .. it.name, GRADE_COLORS[it.t + 1], it.slotName .. " · " .. it.desc, "팔기 +" .. it.sell .. "🪙", true, function()
				evBag:FireServer("sell", k)
			end)
		end
	else
		addRow("입고 있는 장비", GOLD, "무기 · 갑옷 · 장신구", nil, false, nil)
		for _, it in ipairs(state.eq) do
			if it.empty then
				addRow(it.slotName .. " 없음", DIM, "상점에서 사거나 몬스터에게서 얻기", nil, false, nil)
			else
				addRow("[" .. it.gradeName .. "] " .. it.name, GRADE_COLORS[it.t + 1], it.slotName .. " · " .. it.desc, "벗기", true, function()
					evBag:FireServer("off", it.slot)
				end)
			end
		end
		addRow("가방 속 (" .. #state.inv .. "/" .. state.invMax .. ")", GOLD, #state.inv == 0 and "비어 있음" or "입기를 누르면 바로 장착", nil, false, nil)
		for k, it in ipairs(state.inv) do
			addRow("[" .. it.gradeName .. "] " .. it.name, GRADE_COLORS[it.t + 1], it.slotName .. " · " .. it.desc, it.why ~= "" and it.why or "입기", it.why == "", function()
				evBag:FireServer("on", k)
			end)
		end
	end
end

---------------------------------------------------------------- v1.0: 스킬·필살기 · 능력 카드 · 펫 · 사냥 대결 · 길잡이
-- 새 화면은 표 U 하나에 모음 (스크립트 하나에 지역 변수는 200개까지만 쓸 수 있어서)
U = { skillBtns = {}, skillAt = {}, carry = false, raceOn = false, tips = {} }
U.evSkill = remotes:WaitForChild("Skill")
U.evPerk = remotes:WaitForChild("Perk")
U.evPlay = remotes:WaitForChild("Play")

-- 스킬 단추 5칸 (공격 단추 왼쪽 위에 한 줄). 숫자 1~5 키로도 씀
function U.flat(v)
	return Vector3.new(v.X, 0, v.Z)
end
U.SKILL_POS = { { -520, -238 }, { -450, -238 }, { -380, -238 }, { -310, -238 }, { -240, -238 } } -- 점프 단추(폰·태블릿)와 겹치지 않는 자리
for i = 1, 5 do
	local b = button(hud, "", UDim2.new(0, 62, 0, 62), UDim2.new(1, U.SKILL_POS[i][1], 1, U.SKILL_POS[i][2]), PANEL, PALE, 28)
	corner(b, 31)
	b.Visible = false
	local stroke = Instance.new("UIStroke")
	stroke.Thickness = 2
	stroke.Color = Color3.fromRGB(58, 69, 144)
	stroke.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	stroke.Parent = b
	local cover = Instance.new("Frame")
	cover.Size = UDim2.new(1, 0, 0, 0)
	cover.BackgroundColor3 = Color3.new(0, 0, 0)
	cover.BackgroundTransparency = 0.45
	cover.BorderSizePixel = 0
	cover.Active = false
	cover.Parent = b
	corner(cover, 31)
	local key = label(b, tostring(i), UDim2.new(0, 18, 0, 16), UDim2.new(0, -4, 0, -4), DIM, 13)
	key.Visible = not UserInputService.TouchEnabled
	U.skillBtns[i] = { b = b, cover = cover, stroke = stroke }
	b.Activated:Connect(function()
		U.useSkill(i)
	end)
end

function U.useSkill(i)
	if not state or state.none or menu.Visible or jobFrame.Visible or bag.Visible or U.perkFrame.Visible then
		return
	end
	local s = state.skills and state.skills[i]
	if not s then
		return
	end
	local at = U.skillAt[s.n]
	if at and os.clock() - at < s.cd then
		return
	end
	U.evSkill:FireServer(i)
end

function U.skillRefresh()
	local list = state and state.skills or {}
	for i = 1, 5 do
		local o = U.skillBtns[i]
		local s = list[i]
		o.b.Visible = s ~= nil
		if s then
			o.b.Text = s.i
			o.b.BackgroundColor3 = s.ult and Color3.fromRGB(120, 84, 20) or PANEL
			o.stroke.Color = s.ult and GOLD or Color3.fromRGB(58, 69, 144)
			local at = U.skillAt[s.n]
			local left = at and (s.cd - (os.clock() - at)) or 0
			if left > 0.05 then
				o.cover.Size = UDim2.new(1, 0, left / s.cd, 0)
				TweenService:Create(o.cover, TweenInfo.new(left, Enum.EasingStyle.Linear), { Size = UDim2.new(1, 0, 0, 0) }):Play()
			else
				o.cover.Size = UDim2.new(1, 0, 0, 0)
			end
		end
	end
end

-- 큰 알림 글씨 (필살기 · 알 · 대결)
U.banner = label(gui, "", UDim2.new(0.9, 0, 0, 64), UDim2.new(0.05, 0, 0.11, 0), GOLD, 44)
U.banner.TextTransparency = 1
U.banner.TextStrokeTransparency = 1
U.banner.TextScaled = true
function U.showBanner(text, big)
	U.banner.Text = text
	U.banner.TextColor3 = big and Color3.fromRGB(255, 236, 150) or GOLD
	U.banner.TextTransparency = 0
	U.banner.TextStrokeTransparency = 0.2
	task.delay(big and 2.6 or 1.8, function()
		if U.banner.Text == text then
			TweenService:Create(U.banner, TweenInfo.new(0.5), { TextTransparency = 1, TextStrokeTransparency = 1 }):Play()
		end
	end)
end

-- 🃏 능력 카드: 단추를 누르면 3장이 나오고 1장을 고름
U.perkBtn = button(hud, "🃏", UDim2.new(0, 130, 0, 36), UDim2.new(0, 12, 0, 172), GOLD, INK, 18)
U.perkBtn.Visible = false
U.perkFrame = chooser("능력 카드 고르기", "셋 중 하나를 고르면 바로 강해짐")
U.perkCards = {}
for i = 1, 3 do
	local b = button(U.perkFrame, "", UDim2.new(0.28, 0, 0.5, 0), UDim2.new(0.05 + (i - 1) * 0.31, 0, 0.34, 0), PANEL, PALE, 20)
	local stroke = Instance.new("UIStroke")
	stroke.Color = GOLD
	stroke.Thickness = 2
	stroke.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	stroke.Parent = b
	local o = { b = b, stroke = stroke }
	o.rare = label(b, "", UDim2.new(1, 0, 0.08, 0), UDim2.new(0, 0, 0.01, 0), DIM, 14)
	o.icon = label(b, "", UDim2.new(1, 0, 0.3, 0), UDim2.new(0, 0, 0.08, 0), PALE, 40)
	o.icon.TextScaled = true
	o.name = label(b, "", UDim2.new(1, 0, 0.15, 0), UDim2.new(0, 0, 0.4, 0), GOLD, 24)
	o.name.TextScaled = true
	o.desc = label(b, "", UDim2.new(0.9, 0, 0.26, 0), UDim2.new(0.05, 0, 0.57, 0), PALE, 17)
	o.lv = label(b, "", UDim2.new(1, 0, 0.1, 0), UDim2.new(0, 0, 0.86, 0), DIM, 15)
	U.perkCards[i] = o
	b.Activated:Connect(function()
		if o.id then
			U.perkFrame.Visible = false
			U.evPerk:FireServer(o.id)
		end
	end)
end
U.RARE_COLOR = { Color3.fromRGB(154, 163, 216), Color3.fromRGB(79, 168, 255), Color3.fromRGB(176, 112, 255), Color3.fromRGB(243, 207, 107) }
U.perkLater = button(U.perkFrame, "나중에 고르기", UDim2.new(0, 200, 0, 40), UDim2.new(0.5, 10, 0.88, 0), PANEL, PALE, 18)
U.perkRe = button(U.perkFrame, "🔄 다시 뽑기", UDim2.new(0, 200, 0, 40), UDim2.new(0.5, -210, 0.88, 0), PANEL, GOLD, 17)
U.perkRe.Activated:Connect(function()
	if state and state.pc and state.gold >= (state.reroll or 0) then
		U.evPerk:FireServer("!reroll")
	end
end)
U.perkLater.Activated:Connect(function()
	U.perkFrame.Visible = false
end)
U.perkBtn.Activated:Connect(function()
	if state and state.pc then
		U.perkFill()
		U.perkFrame.Visible = true
	end
end)
function U.perkFill()
	local pc = state and state.pc or {}
	U.perkRe.Text = "🔄 다시 뽑기 (" .. (state and state.reroll or 0) .. "🪙)"
	U.perkRe.TextColor3 = state and state.gold >= (state.reroll or 0) and GOLD or DIM
	for i = 1, 3 do
		local o = U.perkCards[i]
		local c = pc[i]
		o.b.Visible = c ~= nil
		o.id = c and c.id or nil
		if c then
			o.icon.Text = c.i
			o.rare.Text = c.rn or ""
			o.rare.TextColor3 = U.RARE_COLOR[(c.r or 0) + 1]
			o.stroke.Color = U.RARE_COLOR[(c.r or 0) + 1]
			o.stroke.Thickness = (c.r or 0) >= 2 and 4 or 2
			o.name.Text = c.n
			o.desc.Text = c.d
			o.lv.Text = c.lv == 0 and "새 능력" or ("Lv." .. c.lv .. " → Lv." .. (c.lv + 1) .. " (최대 " .. c.max .. ")")
		end
	end
end
function U.perkRefresh()
	local has = state and not state.none and state.pc ~= nil
	U.perkBtn.Visible = has == true
	if has then
		U.perkBtn.Text = "🃏 능력 카드 " .. (state.pa or 1)
		if U.perkFrame.Visible then
			U.perkFill()
		end
	else
		U.perkFrame.Visible = false
	end
end

-- 🏁 사냥 대결
U.raceBtn = button(hud, "🏁 3분 대결", UDim2.new(0, 130, 0, 34), UDim2.new(0.5, -65, 0, 102), INK, PALE, 17)
U.raceBtn.BackgroundTransparency = 0.25
U.raceBox = label(hud, "", UDim2.new(0, 230, 0, 96), UDim2.new(1, -242, 0, 118), PALE, 16)
U.raceBox.BackgroundTransparency = 0.35
U.raceBox.BackgroundColor3 = INK
U.raceBox.TextYAlignment = Enum.TextYAlignment.Top
U.raceBox.Visible = false
corner(U.raceBox, 12)
U.raceBtn.Activated:Connect(function()
	if not U.raceOn then
		U.evPlay:FireServer("race")
	end
end)
function U.raceShow(data)
	if data.done then
		U.raceOn = false
		U.raceBtn.Text = "🏁 3분 대결"
		task.delay(6, function()
			if not U.raceOn then
				U.raceBox.Visible = false
			end
		end)
	else
		U.raceOn = true
		U.raceBtn.Text = string.format("🏁 %d:%02d", math.floor(data.left / 60), data.left % 60)
	end
	local rows = { data.done and "🏁 대결 끝!" or "🏁 사냥 대결" }
	for i, o in ipairs(data.list) do
		if i <= 4 then
			table.insert(rows, i .. "등 " .. o.name .. "  " .. o.n .. "점")
		end
	end
	U.raceBox.Text = table.concat(rows, "\n")
	U.raceBox.Visible = true
end

-- ➤ 길잡이: 어디로 가면 좋을지 발밑 화살표와 글씨로 알려 줌
U.guideText = label(hud, "", UDim2.new(0, 280, 0, 26), UDim2.new(0.5, -140, 0, 140), GOLD, 18)
U.arrow = Instance.new("Part")
U.arrow.Anchored = true
U.arrow.CanCollide = false
U.arrow.CanQuery = false
U.arrow.CastShadow = false
U.arrow.Material = Enum.Material.Neon
U.arrow.Color = Color3.fromRGB(255, 225, 74)
U.arrow.Size = Vector3.new(1.2, 0.3, 3.2)
U.arrow.Transparency = 1
U.arrow.Name = "LOF_Guide"
U.arrow.Parent = workspace
function U.guideStep(hrp)
	local pos = hrp.Position
	local goal, text = nil, nil
	if U.carry then
		goal, text = Vector3.new(0, pos.Y, 0), "🥚 마을 안으로!"
	else
		local mobFolder = workspace:FindFirstChild("LOF_Mobs")
		local best, bestScore = nil, nil
		if mobFolder then
			for _, m in ipairs(mobFolder:GetChildren()) do
				local root = m:FindFirstChild("HumanoidRootPart")
				local mh = m:FindFirstChildOfClass("Humanoid")
				local lv = m:GetAttribute("Lv")
				if root and mh and mh.Health > 0 and type(lv) == "number" and (lv <= state.lv + 1 or lv <= 1) then
					-- 내 레벨에 맞는 가장 센 몬스터 가운데 가까운 것
					local score = U.flat(root.Position - pos).Magnitude - lv * 1000
					if not bestScore or score < bestScore then
						best, bestScore = m, score
					end
				end
			end
		end
		if best then
			goal = best.HumanoidRootPart.Position
			text = string.gsub(best.Name, "★ 정예 ", "★")
		end
	end
	if not goal then
		U.arrow.Transparency = 1
		U.guideText.Text = ""
		return
	end
	local to = U.flat(goal - pos)
	local dist = to.Magnitude
	if dist < 14 and not U.carry then
		U.arrow.Transparency = 1
		U.guideText.Text = ""
		return
	end
	local dir = to.Unit
	local at = Vector3.new(pos.X, pos.Y - 2.4, pos.Z) + dir * 5
	U.arrow.CFrame = CFrame.lookAt(at, at + dir)
	U.arrow.Transparency = 0.15
	U.guideText.Text = "➤ " .. text .. " · " .. math.floor(dist / 2 + 0.5) .. "m"
end

-- 처음 하는 아이를 위한 한 줄 도움말 (한 번씩만)
function U.tip(key, text, seconds)
	if U.tips[key] then
		return
	end
	U.tips[key] = true
	showMsg(text, seconds or 4)
end

-- 🐾 펫 칸 (가방 창 안)
U.tabPet = button(bag, "🐾 펫", UDim2.new(0, 80, 0, 32), UDim2.new(0.5, 130, 0, 64), INK, PALE, 17)
U.tabPet.Activated:Connect(function()
	bagMode = "pet"
	renderBag()
end)
function U.petRows()
	local pets = state.pets or {}
	if #pets == 0 then
		addRow("아직 펫이 없음", DIM, "🥚 용의 둥지에서 알을 훔쳐 마을까지 가져오면 펫이 나옴", nil, false, nil)
	end
	for _, p in ipairs(pets) do
		addRow(p.i .. " " .. p.n .. " " .. string.rep("★", p.stars), p.on and GOLD or PALE, p.d .. (p.stars > 1 and (" (별 보너스 +" .. (p.stars - 1) * 20 .. "%)") or ""), p.on and "쉬게 하기" or "데려가기", true, function()
			if p.on then
				U.evPlay:FireServer("pet", false)
			else
				U.evPlay:FireServer("pet", p.k)
			end
		end)
	end
end

function U.fx(kind, data)
	if kind == "say" then
		showMsg(data.text, data.t or 3)
	elseif kind == "tag" then
		local hrp0 = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if hrp0 and U.floatText then
			U.floatText(hrp0.Position, data.text, Color3.fromRGB(159, 220, 255), 24)
		end
	elseif kind == "banner" then
		U.showBanner(data.text, data.big)
	elseif kind == "skill" then
		U.skillAt[data.n] = os.clock()
		U.skillRefresh()
		if data.ult then
			U.showBanner("🌟 " .. data.n .. " " .. data.i, true)
		end
	elseif kind == "egg" then
		U.carry = data.carry == true
	elseif kind == "race" then
		U.raceShow(data)
	end
end

U.orbs = {}
function U.orbStep()
	local n = state and not state.none and state.orb or 0
	local hrp = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
	for i = 1, math.max(n, #U.orbs) do
		local o = U.orbs[i]
		if i <= n and hrp then
			if not o then
				o = Instance.new("Part")
				o.Shape = Enum.PartType.Ball
				o.Size = Vector3.new(1.3, 1.3, 1.3)
				o.Anchored = true
				o.CanCollide = false
				o.CanQuery = false
				o.CastShadow = false
				o.Material = Enum.Material.Neon
				o.Color = Color3.fromRGB(143, 123, 255)
				o.Name = "LOF_Orb"
				o.Parent = workspace
				U.orbs[i] = o
			end
			local a = os.clock() * 2.2 + (i - 1) * math.pi * 2 / n
			o.Position = hrp.Position + Vector3.new(math.cos(a) * 6.2, -0.4 + math.sin(os.clock() * 3 + i) * 0.4, math.sin(a) * 6.2)
			o.Transparency = 0
		elseif o then
			o.Transparency = 1
		end
	end
end
game:GetService("RunService").Heartbeat:Connect(function()
	U.orbStep()
end)

function U.refresh()
	U.skillRefresh()
	U.perkRefresh()
	if state and not state.none then
		U.carry = state.carry == true
		if state.pc then
			U.tip("perk", "🃏 능력 카드가 생겼음!\n왼쪽의 🃏 단추를 눌러 하나 고르기", 4)
		end
	end
end

local function openBag(shop)
	if not state or state.none then
		return
	end
	shopOpen = shop
	bagMode = shop and "buy" or "bag"
	menu.Visible = false
	bag.Visible = true
	renderBag()
end
tabBuy.Activated:Connect(function()
	bagMode = "buy"
	renderBag()
end)
tabSell.Activated:Connect(function()
	bagMode = "sell"
	renderBag()
end)
tabBag.Activated:Connect(function()
	bagMode = "bag"
	renderBag()
end)
bagClose.Activated:Connect(function()
	bag.Visible = false
end)
bagBtn.Activated:Connect(function()
	if bag.Visible then
		bag.Visible = false
	else
		openBag(false)
	end
end)

local function usePotion()
	if not state or state.none then
		return
	end
	if state.pot <= 0 then
		showMsg("🧪 물약이 없음 · 마을 상점에서 살 수 있음", 2)
		return
	end
	if os.clock() - lastPotion < state.potCd then
		return
	end
	lastPotion = os.clock()
	evBag:FireServer("potion")
end
potBtn.Activated:Connect(usePotion)

local first = true
evState.OnClientEvent:Connect(function(s)
	local had = state and not state.none
	state = s
	refresh()
	if s and not s.none then
		potCount.Text = tostring(s.pot)
		renderBag()
	else
		bag.Visible = false
	end
	if s and not s.none and (first or not had) then
		showMsg("🏘️ 초보자 마을\n노란 화살표 ➤ 를 따라가서 몬스터를 사냥해 보기", 4)
	end
	first = false
end)

menuBtn.Activated:Connect(function()
	menu.Visible = not menu.Visible
end)
closeBtn.Activated:Connect(function()
	menu.Visible = false
end)
jobBtn.Activated:Connect(function()
	menu.Visible = false
	changeMode = true
	backBtn.Text = "← 그만두기"
	jobFrame.Visible = true
end)
local resetArmed = 0
resetBtn.Activated:Connect(function()
	if os.clock() - resetArmed > 3 then
		resetArmed = os.clock()
		resetBtn.Text = "정말? 한 번 더 누르면 사라짐"
		task.delay(3, function()
			resetBtn.Text = "캐릭터 새로 만들기"
		end)
		return
	end
	resetArmed = 0
	menu.Visible = false
	pickedRace = nil
	changeMode = false
	backBtn.Text = "← 종족 다시 고르기"
	evReset:FireServer()
end)

---------------------------------------------------------------- 공격
local function flat(v)
	return Vector3.new(v.X, 0, v.Z)
end

local function tryAttack()
	if not state or state.none or menu.Visible or jobFrame.Visible or bag.Visible or U.perkFrame.Visible then
		return
	end
	local now = os.clock()
	if now - lastAttack < state.cd then
		return
	end
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if not hum or not hrp or hum.Health <= 0 then
		return
	end
	lastAttack = now
	-- 붙어서 누르면 알아서 가까운 적 쪽으로 몸을 돌림
	local mobFolder = workspace:FindFirstChild("LOF_Mobs")
	if mobFolder then
		local best, bestD = nil, state.range * (state.melee and 1.5 or 1.05)
		for _, m in ipairs(mobFolder:GetChildren()) do
			local root = m:FindFirstChild("HumanoidRootPart")
			local mh = m:FindFirstChildOfClass("Humanoid")
			if root and mh and mh.Health > 0 then
				local d = flat(root.Position - hrp.Position).Magnitude - 1.2
				if d < bestD then
					best, bestD = root, d
				end
			end
		end
		if best then
			local to = flat(best.Position - hrp.Position)
			if to.Magnitude > 0.1 then
				hrp.CFrame = CFrame.lookAt(hrp.Position, hrp.Position + to)
			end
		end
	end
	evAttack:FireServer()
	-- 다시 쓸 수 있을 때까지 버튼을 어둡게
	cdCover.Size = UDim2.new(1, 0, 1, 0)
	TweenService:Create(cdCover, TweenInfo.new(state.cd, Enum.EasingStyle.Linear), { Size = UDim2.new(1, 0, 0, 0) }):Play()
end

atkBtn.InputBegan:Connect(function(input)
	if input.UserInputType == Enum.UserInputType.Touch or input.UserInputType == Enum.UserInputType.MouseButton1 then
		holding = true
		tryAttack()
	end
end)
atkBtn.InputEnded:Connect(function(input)
	if input.UserInputType == Enum.UserInputType.Touch or input.UserInputType == Enum.UserInputType.MouseButton1 then
		holding = false
	end
end)
UserInputService.InputBegan:Connect(function(input, processed)
	if processed then
		return
	end
	if input.KeyCode == Enum.KeyCode.F or input.UserInputType == Enum.UserInputType.MouseButton1 then
		holding = true
		tryAttack()
	elseif input.KeyCode == Enum.KeyCode.One then
		U.useSkill(1)
	elseif input.KeyCode == Enum.KeyCode.Two then
		U.useSkill(2)
	elseif input.KeyCode == Enum.KeyCode.Three then
		U.useSkill(3)
	elseif input.KeyCode == Enum.KeyCode.Four then
		U.useSkill(4)
	elseif input.KeyCode == Enum.KeyCode.Five then
		U.useSkill(5)
	elseif input.KeyCode == Enum.KeyCode.Q then
		usePotion()
	elseif input.KeyCode == Enum.KeyCode.B then
		if bag.Visible then
			bag.Visible = false
		else
			openBag(false)
		end
	end
end)
UserInputService.InputEnded:Connect(function(input)
	-- 손가락이 버튼 밖으로 미끄러진 채 떼어도 공격이 멈추도록 터치도 함께 확인
	if input.KeyCode == Enum.KeyCode.F or input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
		holding = false
	end
end)
if not UserInputService.TouchEnabled then
	atkHint.Visible = true
else
	atkHint.Visible = false
end

---------------------------------------------------------------- 숫자·효과
local floatText
floatText = function(pos, text, color, size)
	local anchor = Instance.new("Part")
	anchor.Anchored = true
	anchor.CanCollide = false
	anchor.CanQuery = false
	anchor.Transparency = 1
	anchor.Size = Vector3.new(0.2, 0.2, 0.2)
	anchor.Position = pos + Vector3.new(math.random() * 2 - 1, 3, math.random() * 2 - 1)
	anchor.Parent = workspace
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.new(0, 240, 0, 40)
	bb.AlwaysOnTop = true
	bb.Adornee = anchor
	bb.Parent = anchor
	local t = label(bb, text, UDim2.new(1, 0, 1, 0), UDim2.new(0, 0, 0, 0), color, size)
	t.TextStrokeTransparency = 0.2
	TweenService:Create(anchor, TweenInfo.new(0.8), { Position = anchor.Position + Vector3.new(0, 4, 0) }):Play()
	TweenService:Create(t, TweenInfo.new(0.8), { TextTransparency = 1, TextStrokeTransparency = 1 }):Play()
	Debris:AddItem(anchor, 0.9)
end

U.floatText = floatText
evFx.OnClientEvent:Connect(function(kind, data)
	U.fx(kind, data)
	if kind == "dmg" then
		if data.crit then
			floatText(data.pos, "치명타! " .. data.n, GOLD, 30)
		else
			floatText(data.pos, tostring(data.n), Color3.new(1, 1, 1), 24)
		end
	elseif kind == "exp" then
		floatText(data.pos + Vector3.new(0, 2, 0), "+" .. data.exp .. " 경험치 · +" .. data.gold .. "🪙", Color3.fromRGB(159, 220, 255), 19)
	elseif kind == "shop" then
		openBag(true)
	elseif kind == "drop" then
		showMsg(data.text, 3.2)
	elseif kind == "heal" then
		local char = player.Character
		local hrp = char and char:FindFirstChild("HumanoidRootPart")
		if hrp then
			floatText(hrp.Position, "+" .. data.n, Color3.fromRGB(159, 220, 255), 22)
		end
	elseif kind == "job" then
		showMsg("🔄 직업을 " .. data.name .. "(으)로 바꿨음\n레벨·골드는 그대로", 3)
	elseif kind == "lvup" then
		showMsg("✨ 레벨 업! Lv." .. data.lv .. "\n체력과 공격력이 올랐음", 2.2)
	elseif kind == "hurt" then
		flash.BackgroundTransparency = 0.6
		TweenService:Create(flash, TweenInfo.new(0.3), { BackgroundTransparency = 1 }):Play()
		local char = player.Character
		local hrp = char and char:FindFirstChild("HumanoidRootPart")
		if hrp then
			floatText(hrp.Position, "-" .. data.n, Color3.fromRGB(255, 122, 112), 24)
		end
	end
end)

---------------------------------------------------------------- 계속 도는 일
task.spawn(function()
	local lastZone = ""
	while true do
		task.wait(0.15)
		if holding then
			tryAttack()
		end
		local char = player.Character
		local hrp = char and char:FindFirstChild("HumanoidRootPart")
		if hrp and state and not state.none then
			local r = flat(hrp.Position).Magnitude
			local z
			if r < VILLAGE_R then
				z = "🏘️ 초보자 마을 · 안전한 곳"
			elseif r < 118 then
				z = "🌿 슬라임 들판 · Lv.1"
			elseif r < 186 then
				z = "🌲 고블린 숲 · Lv.4"
			else
				z = "⛰️ 늑대 언덕 · Lv.8"
			end
			if z ~= lastZone then
				lastZone = z
				zone.Text = z
			end
			U.guideStep(hrp)
			if r > VILLAGE_R + 6 then
				U.tip("skill", "스킬 단추(🌀 같은 그림)를 누르면 센 기술이 나감\n빨간 바닥 표시는 피하기!", 4)
			end
			if state.nest and (flat(hrp.Position) - Vector3.new(state.nest.x, 0, state.nest.z)).Magnitude < 60 and not U.carry then
				U.tip("egg", "🥚 용의 둥지!\n알을 훔쳐서 마을까지 달아나면 펫이 나옴 (어미 용 조심)", 5)
			end
		else
			U.arrow.Transparency = 1
		end
	end
end)

evReady:FireServer()
