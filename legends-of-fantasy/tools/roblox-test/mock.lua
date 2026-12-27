-- 로블록스 흉내 (작업 환경에서 Server.lua / Client.lua 를 실제로 돌려 보기 위한 가짜 API). 게임에는 들어가지 않음.
NOW = 0
local realOs = os
os = setmetatable({ clock = function() return NOW end, time = function() return math.floor(NOW) + 1700000000 end }, { __index = realOs })

-- Vector3
local V = {}
V.__index = function(v, k)
	if k == "Magnitude" then return math.sqrt(v.X * v.X + v.Y * v.Y + v.Z * v.Z) end
	if k == "Unit" then local m = math.sqrt(v.X * v.X + v.Y * v.Y + v.Z * v.Z); if m == 0 then return Vector3.new(0, 0, 0) end; return Vector3.new(v.X / m, v.Y / m, v.Z / m) end
	return V[k]
end
V.__add = function(a, b) return Vector3.new(a.X + b.X, a.Y + b.Y, a.Z + b.Z) end
V.__sub = function(a, b) return Vector3.new(a.X - b.X, a.Y - b.Y, a.Z - b.Z) end
V.__unm = function(a) return Vector3.new(-a.X, -a.Y, -a.Z) end
V.__mul = function(a, b) if type(a) == "number" then return Vector3.new(a * b.X, a * b.Y, a * b.Z) elseif type(b) == "number" then return Vector3.new(a.X * b, a.Y * b, a.Z * b) else return Vector3.new(a.X * b.X, a.Y * b.Y, a.Z * b.Z) end end
V.__div = function(a, b) if type(b) == "number" then return Vector3.new(a.X / b, a.Y / b, a.Z / b) else return Vector3.new(a.X / b.X, a.Y / b.Y, a.Z / b.Z) end end
V.__eq = function(a, b) return a.X == b.X and a.Y == b.Y and a.Z == b.Z end
function V.Dot(a, b) return a.X * b.X + a.Y * b.Y + a.Z * b.Z end
function V.Cross(a, b) return Vector3.new(a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z, a.X * b.Y - a.Y * b.X) end
function V.Lerp(a, b, t) return a + (b - a) * t end
Vector3 = { new = function(x, y, z) assert(x == nil or type(x) == "number", "Vector3.new: x must be number"); assert(y == nil or type(y) == "number", "Vector3.new: y"); assert(z == nil or type(z) == "number", "Vector3.new: z"); return setmetatable({ X = x or 0, Y = y or 0, Z = z or 0, __v3 = true }, V) end }
Vector3.zero = Vector3.new(0, 0, 0); Vector3.one = Vector3.new(1, 1, 1); Vector3.yAxis = Vector3.new(0, 1, 0); Vector3.xAxis = Vector3.new(1, 0, 0); Vector3.zAxis = Vector3.new(0, 0, 1)
local function isV(x) return type(x) == "table" and x.__v3 == true end

-- CFrame (위치와 바라보는 방향만 흉내)
local CF = {}
CF.__index = function(c, k)
	if k == "Position" or k == "p" then return c.pos end
	if k == "LookVector" then return c.look end
	if k == "RightVector" then return Vector3.new(-c.look.Z, 0, c.look.X) end
	if k == "UpVector" then return Vector3.new(0, 1, 0) end
	if k == "X" then return c.pos.X elseif k == "Y" then return c.pos.Y elseif k == "Z" then return c.pos.Z end
	if k == "Rotation" then return CFrame.new() end
	return CF[k]
end
CF.__mul = function(a, b)
	if isV(b) then return a.pos + b end
	assert(type(b) == "table" and b.__cf, "CFrame * (CFrame expected)")
	local r = CFrame.new(a.pos + b.pos); r.look = a.look; return r
end
CF.__add = function(a, b) assert(isV(b), "CFrame + Vector3"); local r = CFrame.new(a.pos + b); r.look = a.look; return r end
CF.__sub = function(a, b) assert(isV(b), "CFrame - Vector3"); local r = CFrame.new(a.pos - b); r.look = a.look; return r end
function CF.Lerp(a, b, t) local r = CFrame.new(a.pos:Lerp(b.pos, t)); r.look = b.look; return r end
function CF.ToWorldSpace(a, b) return a * b end
function CF.Inverse(a) return CFrame.new(-a.pos) end
function CF.PointToWorldSpace(a, v) return a.pos + v end
CFrame = {
	new = function(a, b, c)
		local cf = setmetatable({ __cf = true, look = Vector3.new(0, 0, -1) }, CF)
		if isV(a) then cf.pos = a; if isV(b) then local d = b - a; if d.Magnitude > 0 then cf.look = d.Unit end end
		else assert(a == nil or type(a) == "number", "CFrame.new arg"); cf.pos = Vector3.new(a or 0, b or 0, c or 0) end
		return cf
	end,
	lookAt = function(a, b) assert(isV(a) and isV(b), "CFrame.lookAt needs Vector3"); return CFrame.new(a, b) end,
	Angles = function(x, y, z) assert(type(x) == "number" and type(y) == "number" and type(z) == "number", "CFrame.Angles needs 3 numbers"); return CFrame.new() end,
	fromEulerAnglesXYZ = function() return CFrame.new() end,
	fromEulerAnglesYXZ = function() return CFrame.new() end,
}
CFrame.identity = CFrame.new()

Color3 = { new = function(r, g, b) return { R = r or 0, G = g or 0, B = b or 0, __c3 = true, Lerp = function(s, o, t) return s end } end }
Color3.fromRGB = function(r, g, b) assert(type(r) == "number" and type(g) == "number" and type(b) == "number", "Color3.fromRGB needs 3 numbers"); return Color3.new(r / 255, g / 255, b / 255) end
Color3.fromHSV = function(h, s, v) return Color3.new(v, v, v) end
UDim = { new = function(s, o) return { Scale = s or 0, Offset = o or 0 } end }
UDim2 = { new = function(a, b, c, d) return { X = UDim.new(a, b), Y = UDim.new(c, d) } end, fromScale = function(a, b) return UDim2.new(a, 0, b, 0) end, fromOffset = function(a, b) return UDim2.new(0, a, 0, b) end }
Vector2 = { new = function(x, y) return { X = x or 0, Y = y or 0 } end }
TweenInfo = { new = function(t) return { Time = t or 1 } end }
NumberRange = { new = function(a, b) return { Min = a, Max = b or a } end }
NumberSequence = { new = function(...) return { ... } end }
NumberSequenceKeypoint = { new = function(...) return { ... } end }
ColorSequence = { new = function(...) return { ... } end }
Random = { new = function() return { NextNumber = function(_, a, b) local r = math.random(); if a then return a + (b - a) * r end; return r end, NextInteger = function(_, a, b) return math.random(a, b) end } end }
local enumMT; enumMT = { __index = function(t, k) local v = setmetatable({ __enum = (rawget(t, "__enum") or "Enum") .. "." .. k }, enumMT); rawset(t, k, v); return v end, __tostring = function(t) return rawget(t, "__enum") or "Enum" end }
Enum = setmetatable({}, enumMT)

-- 일정 관리 (task)
local threads = {}
local function runCo(co, ...)
	local ok, wake = coroutine.resume(co, ...)
	if not ok then error("[script error] " .. tostring(wake) .. "\n" .. debug.traceback(co), 0) end
	if coroutine.status(co) ~= "dead" then table.insert(threads, { co = co, at = NOW + (tonumber(wake) or 0) }) end
end
task = {
	wait = function(t) local t0 = NOW; coroutine.yield(t or 0.03); return NOW - t0 end,
	spawn = function(f, ...) local co = coroutine.create(f); runCo(co, ...); return co end,
	defer = function(f, ...) local a = table.pack(...); table.insert(threads, { co = coroutine.create(function() f(table.unpack(a, 1, a.n)) end), at = NOW }) end,
	delay = function(t, f, ...) local a = table.pack(...); table.insert(threads, { co = coroutine.create(function() f(table.unpack(a, 1, a.n)) end), at = NOW + (t or 0) }) end,
	cancel = function() end,
}
wait = task.wait; spawn = task.spawn; delay = task.delay
tick = function() return NOW end; time = function() return NOW end
warn = function(...) print("[warn]", ...) end
function STEP(dt, seconds) -- 가짜 시간을 흘려보냄
	local endT = NOW + seconds
	while NOW < endT do
		NOW = NOW + dt
		HEARTBEAT:Fire(dt)
		local due = {}
		for i = #threads, 1, -1 do if threads[i].at <= NOW then table.insert(due, table.remove(threads, i)) end end
		for i = #due, 1, -1 do runCo(due[i].co, dt) end
	end
end

-- 신호
local Signal = {}
Signal.__index = Signal
local function newSignal() return setmetatable({ handlers = {} }, Signal) end
function Signal:Connect(f) assert(type(f) == "function", "Connect needs function"); local h = { f = f, on = true }; table.insert(self.handlers, h); return { Disconnect = function() h.on = false end, Connected = true } end
function Signal:Once(f) local c; c = self:Connect(function(...) c.Disconnect(); f(...) end); return c end
function Signal:Wait() return task.wait(0.03) end
function Signal:Fire(...) for _, h in ipairs({ table.unpack(self.handlers) }) do if h.on then task.spawn(h.f, ...) end end end
HEARTBEAT = newSignal()

-- Instance
local SIGNALS = { Died = 1, Touched = 1, TouchEnded = 1, Triggered = 1, Activated = 1, CharacterAdded = 1, CharacterRemoving = 1, Changed = 1, PlayerAdded = 1, PlayerRemoving = 1, OnServerEvent = 1, OnClientEvent = 1, InputBegan = 1, InputEnded = 1, InputChanged = 1, MouseButton1Click = 1, MouseButton1Down = 1, MouseButton1Up = 1, Heartbeat = 1, RenderStepped = 1, Stepped = 1, ChildAdded = 1, ChildRemoved = 1, HealthChanged = 1, MoveToFinished = 1, Completed = 1, FocusLost = 1, AncestryChanged = 1, Destroying = 1, TouchTap = 1, MouseEnter = 1, MouseLeave = 1, Running = 1, StateChanged = 1, Jumping = 1, Event = 1 }
local I = {}
local function inst(class, name)
	local o = { ClassName = class, Name = name or class, __children = {}, __attr = {}, __sig = {}, __inst = true }
	if class == "Humanoid" then o.__hp = 100; o.MaxHealth = 100; o.WalkSpeed = 16; o.HipHeight = 2; o.JumpPower = 50; o.MoveDirection = Vector3.new() end
	if class == "Part" or class == "WedgePart" or class == "SpawnLocation" or class == "MeshPart" or class == "TrussPart" or class == "CornerWedgePart" then o.__pos = Vector3.new(); o.__cf = CFrame.new(); o.Size = Vector3.new(4, 1, 2); o.Transparency = 0; o.AssemblyLinearVelocity = Vector3.new(); o.Anchored = false; o.Orientation = Vector3.new(); o.Rotation = Vector3.new(); o.Color = Color3.new(1, 1, 1) end
	if class == "Model" then o.__pivot = CFrame.new() end
	return setmetatable(o, I)
end
I.__index = function(o, k)
	if k == "Position" then return rawget(o, "__pos") or rawget(o, "__gpos") end
	if k == "CFrame" then return rawget(o, "__cf") end
	if k == "Parent" then return rawget(o, "__parent") end
	if k == "Health" then return rawget(o, "__hp") end
	if SIGNALS[k] then local s = o.__sig[k]; if not s then s = newSignal(); o.__sig[k] = s end; return s end
	local m = I[k]; if m ~= nil then return m end
	for _, c in ipairs(o.__children) do if c.Name == k then return c end end
	if k == "PrimaryPart" or k == "Adornee" or k == "Character" or k == "Text" or k == "Visible" or k == "Value" or k == "Enabled" or k == "LocalPlayer" or k == "CurrentCamera" or k == "Part0" or k == "Part1" or k == "Attachment0" or k == "Attachment1" or k == "SoundId" or k == "Texture" or k == "Image" or k == "PlatformStand" or k == "AutoRotate" or k == "RootPart" or k == "LayoutOrder" then return nil end
	return nil
end
I.__newindex = function(o, k, v)
	if k == "Parent" then
		local old = rawget(o, "__parent")
		if old then for i, c in ipairs(old.__children) do if c == o then table.remove(old.__children, i); break end end end
		assert(v == nil or (type(v) == "table" and v.__inst), "Parent must be an Instance, got " .. type(v))
		rawset(o, "__parent", v); if v then table.insert(v.__children, o); if v.__sig.ChildAdded then v.__sig.ChildAdded:Fire(o) end end
	elseif k == "Position" and rawget(o, "__pos") == nil then rawset(o, "__gpos", v)
	elseif k == "Position" then assert(isV(v), o.ClassName .. ".Position must be Vector3 (got " .. type(v) .. ")"); rawset(o, "__pos", v); local c = CFrame.new(v); c.look = rawget(o, "__cf") and rawget(o, "__cf").look or c.look; rawset(o, "__cf", c)
	elseif k == "CFrame" then assert(type(v) == "table" and v.__cf, o.ClassName .. ".CFrame must be CFrame"); rawset(o, "__cf", v); rawset(o, "__pos", v.pos)
	elseif k == "Size" and rawget(o, "__pos") then assert(isV(v), "Part.Size must be Vector3"); rawset(o, k, v)
	elseif k == "Health" then assert(type(v) == "number", "Health must be number"); rawset(o, "__hp", math.min(v, rawget(o, "MaxHealth") or v)); if v <= 0 and not rawget(o, "__died") and o.__sig then rawset(o, "__died", true); local s = o.__sig.Died; if s then s:Fire() end end
	else rawset(o, k, v) end
end
function I:FindFirstChild(n, rec) for _, c in ipairs(self.__children) do if c.Name == n then return c end end; if rec then for _, c in ipairs(self.__children) do local r = c:FindFirstChild(n, true); if r then return r end end end; return nil end
function I:FindFirstChildOfClass(n) for _, c in ipairs(self.__children) do if c.ClassName == n then return c end end; return nil end
function I:FindFirstChildWhichIsA(n) return self:FindFirstChildOfClass(n) end
function I:FindFirstAncestorOfClass(n) local p = self.Parent; while p do if p.ClassName == n then return p end; p = p.Parent end; return nil end
function I:WaitForChild(n) local c = self:FindFirstChild(n); if not c then error("WaitForChild: '" .. tostring(n) .. "' not found in " .. self.Name, 2) end; return c end
function I:GetChildren() return { table.unpack(self.__children) } end
function I:GetDescendants() local out = {}; local function walk(x) for _, c in ipairs(x.__children) do table.insert(out, c); walk(c) end end; walk(self); return out end
function I:IsA(c) return self.ClassName == c or (c == "BasePart" and rawget(self, "__pos") ~= nil) or (c == "GuiObject" and (self.ClassName == "Frame" or self.ClassName == "TextLabel" or self.ClassName == "TextButton")) or c == "Instance" end
function I:IsDescendantOf(a) local p = self.Parent; while p do if p == a then return true end; p = p.Parent end; return false end
function I:Destroy() self.Parent = nil; for _, c in ipairs(self:GetChildren()) do c:Destroy() end; rawset(self, "__destroyed", true) end
function I:ClearAllChildren() for _, c in ipairs(self:GetChildren()) do c:Destroy() end end
function I:Clone() local o = inst(self.ClassName, self.Name); for k, v in pairs(self) do if type(k) == "string" and k:sub(1, 2) ~= "__" then rawset(o, k, v) end end; rawset(o, "__pos", rawget(self, "__pos")); rawset(o, "__cf", rawget(self, "__cf")); for _, c in ipairs(self.__children) do c:Clone().Parent = o end; return o end
function I:SetAttribute(k, v) self.__attr[k] = v end
function I:GetAttribute(k) return self.__attr[k] end
function I:SetNetworkOwner() end
function I:ScaleTo(s) assert(type(s) == "number") end
function I:GetScale() return 1 end
function I:PivotTo(cf) assert(type(cf) == "table" and cf.__cf, "PivotTo needs CFrame"); rawset(self, "__pivot", cf); local pp = self:FindFirstChild("HumanoidRootPart") or self.PrimaryPart; if pp then pp.CFrame = cf end end
function I:GetPivot() local pp = self:FindFirstChild("HumanoidRootPart"); return pp and pp.CFrame or rawget(self, "__pivot") or rawget(self, "__cf") or CFrame.new() end
function I:MoveTo(v) assert(isV(v), "MoveTo needs Vector3"); if self.ClassName == "Humanoid" then rawset(self, "__goal", v) else self:PivotTo(CFrame.new(v)) end end
function I:Move(v) assert(isV(v)) end
function I:TakeDamage(d) assert(type(d) == "number", "TakeDamage needs number"); if self.Health > 0 then self.Health = math.max(0, self.Health - d) end end
function I:SetStateEnabled() end
function I:ChangeState() end
function I:GetState() return Enum.HumanoidStateType.Running end
function I:LoadAnimation() return { Play = function() end, Stop = function() end } end
function I:ApplyImpulse(v) assert(isV(v)) end
function I:GetMass() return 1 end
function I:BreakJoints() end
function I:Play() end
function I:Stop() end
function I:Emit() end
function I:GetPlayers() local out = {}; for _, c in ipairs(self.__children) do if c.ClassName == "Player" then table.insert(out, c) end end; return out end
function I:GetPlayerFromCharacter(ch) for _, p in ipairs(self:GetPlayers()) do if p.Character == ch then return p end end; return nil end
function I:LoadCharacter() end
function I:Kick() end
function I:FireClient(pl, ...) assert(type(pl) == "table" and pl.ClassName == "Player", "FireClient: first argument must be a Player"); FIRED = FIRED or {}; table.insert(FIRED, { ev = self.Name, to = pl, args = table.pack(...) }); if CLIENT_OF and CLIENT_OF == pl and self.__sig.OnClientEvent then self.__sig.OnClientEvent:Fire(...) end end
function I:FireAllClients(...) for _, p in ipairs(PLAYERS:GetPlayers()) do self:FireClient(p, ...) end end
function I:FireServer(...) SENT = SENT or {}; table.insert(SENT, { ev = self.Name, args = table.pack(...) }); if SERVER_HOOK then SERVER_HOOK(self.Name, ...) end end
function I:Fire(...) if self.__sig.Event then self.__sig.Event:Fire(...) end end
function I:Create(obj, info, goal) assert(type(obj) == "table" and obj.__inst, "TweenService:Create needs Instance"); assert(type(info) == "table" and info.Time, "TweenService:Create needs TweenInfo"); assert(type(goal) == "table", "TweenService:Create needs goal table"); return { Play = function() task.delay(info.Time, function() if not rawget(obj, "__destroyed") then for k, v in pairs(goal) do obj[k] = v end end end) end, Cancel = function() end, Completed = newSignal() } end
function I:AddItem(o, t) assert(type(o) == "table" and o.__inst, "Debris:AddItem needs Instance"); task.delay(t or 10, function() o:Destroy() end) end
function I:GetDataStore() DATA = DATA or {}; return { GetAsync = function(_, k) return DATA[k] end, SetAsync = function(_, k, v) assert(type(k) == "string"); DATA[k] = v end, RemoveAsync = function(_, k) DATA[k] = nil end, UpdateAsync = function(_, k, f) DATA[k] = f(DATA[k]) end } end
function I:BindToClose(f) CLOSE = f end
function I:GetMouse() return inst("Mouse") end
function I:GetService(n) local s = SERVICES[n]; if not s then s = inst(n, n); SERVICES[n] = s end; return s end
function I:WorldToViewportPoint() return Vector3.new(), true end
function I:Raycast() return nil end
function I:GetPartBoundsInRadius() return {} end
function I:JumpRequest() end
function I:SetCore() end
function I:SetCoreGuiEnabled() end
function I:IsLoaded() return true end
function I:GetFullName() return self.Name end
function I:GetTouchingParts() return {} end
function I:Disconnect() end
function I:TweenSize() end
function I:TweenPosition() end
function I:CaptureFocus() end
function I:GetGuiInset() return Vector2.new(0, 36) end
function I:BindAction() end
function I:UnbindAction() end
Instance = { new = function(class, parent) assert(type(class) == "string", "Instance.new needs class name"); local o = inst(class); if parent then o.Parent = parent end; return o end }
SERVICES = {}
game = inst("DataModel", "game")
workspace = inst("Workspace", "Workspace"); SERVICES.Workspace = workspace; workspace.Parent = game
workspace.CurrentCamera = inst("Camera", "Camera"); workspace.CurrentCamera.ViewportSize = Vector2.new(1280, 720); workspace.CurrentCamera.CFrame = CFrame.new()
workspace.Gravity = 196.2
PLAYERS = inst("Players", "Players"); SERVICES.Players = PLAYERS
SERVICES.RunService = inst("RunService", "RunService"); SERVICES.RunService.__sig.Heartbeat = HEARTBEAT; SERVICES.RunService.__sig.RenderStepped = HEARTBEAT; SERVICES.RunService.__sig.Stepped = HEARTBEAT
function I:IsClient() return CLIENT_OF ~= nil end
function I:IsServer() return CLIENT_OF == nil end
function I:IsStudio() return true end
SERVICES.UserInputService = inst("UserInputService", "UserInputService"); SERVICES.UserInputService.TouchEnabled = false; SERVICES.UserInputService.KeyboardEnabled = true
function NEW_PLAYER(name, id)
	local p = inst("Player", name); p.UserId = id; p.DisplayName = name
	local gui = inst("PlayerGui", "PlayerGui"); gui.Parent = p
	local ch = inst("Model", name)
	local hum = inst("Humanoid", "Humanoid"); hum.Parent = ch
	for _, n in ipairs({ "HumanoidRootPart", "Head", "UpperTorso", "LowerTorso", "Torso", "RightHand", "LeftHand", "Right Arm", "Left Arm", "RightUpperArm", "LeftUpperArm", "RightFoot", "LeftFoot" }) do local part = inst("Part", n); part.Parent = ch end
	ch.Parent = workspace; p.Character = ch; p.Parent = PLAYERS
	return p
end
