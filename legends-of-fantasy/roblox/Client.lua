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
local atkHint = label(hud, "공격: 버튼 · 마우스 왼쪽 · F", UDim2.new(0, 220, 0, 20), UDim2.new(1, -352, 1, -58), DIM, 14)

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
menu.Size = UDim2.new(0, 420, 0, 330)
menu.Position = UDim2.new(0.5, -210, 0.5, -165)
menu.BackgroundColor3 = PANEL
menu.Visible = false
menu.Active = true
menu.Parent = gui
corner(menu, 18)
label(menu, "메뉴", UDim2.new(1, 0, 0, 40), UDim2.new(0, 0, 0, 8), GOLD, 30)
local menuText = label(menu, "", UDim2.new(1, -30, 0, 130), UDim2.new(0, 15, 0, 52), PALE, 18)
local closeBtn = button(menu, "계속하기", UDim2.new(0, 390, 0, 44), UDim2.new(0.5, -195, 1, -112), GOLD, INK, 22)
local jobBtn = button(menu, "직업 바꾸기", UDim2.new(0, 190, 0, 44), UDim2.new(0.5, -195, 1, -58), INK, PALE, 18)
local resetBtn = button(menu, "캐릭터 새로 만들기", UDim2.new(0, 190, 0, 44), UDim2.new(0.5, 5, 1, -58), INK, PALE, 17)

---------------------------------------------------------------- 상태
local state = nil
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

local function refresh()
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
		.. "\n" .. (state.canSave and "저장: 켜짐 (자동 저장)" or "저장: 꺼짐 — 스튜디오 테스트이거나 저장소 연결 실패")
		.. "\n버전 " .. tostring(state.version)
end

local first = true
evState.OnClientEvent:Connect(function(s)
	local had = state and not state.none
	state = s
	refresh()
	if s and not s.none and (first or not had) then
		showMsg("🏘️ 초보자 마을\n문 밖으로 나가 몬스터를 사냥해 보기", 4)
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
	if not state or state.none or menu.Visible or jobFrame.Visible then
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
local function floatText(pos, text, color, size)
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

evFx.OnClientEvent:Connect(function(kind, data)
	if kind == "dmg" then
		if data.crit then
			floatText(data.pos, "치명타! " .. data.n, GOLD, 30)
		else
			floatText(data.pos, tostring(data.n), Color3.new(1, 1, 1), 24)
		end
	elseif kind == "exp" then
		floatText(data.pos + Vector3.new(0, 2, 0), "+" .. data.exp .. " 경험치 · +" .. data.gold .. "🪙", Color3.fromRGB(159, 220, 255), 19)
	elseif kind == "job" then
		showMsg("🔄 직업을 " .. data.name .. "(으)로 바꿨음\n레벨·골드는 그대로", 3)
	elseif kind == "lvup" then
		showMsg("✨ 레벨 업! Lv." .. data.lv .. "\n체력과 공격력이 올랐음", 3)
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
		end
	end
end)

evReady:FireServer()
