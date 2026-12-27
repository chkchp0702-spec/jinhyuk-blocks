EXTRA_STATE = function(st)
	st.maxLv = 400; st.lv = 120
	st.skills = { { n = "회전 베기", i = "🌀", cd = 6, ult = false }, { n = "방패 돌진", i = "🛡️", cd = 9, ult = false }, { n = "전투의 함성", i = "📣", cd = 25, ult = false }, { n = "용사의 포효", i = "🦁", cd = 45, ult = true }, { n = "천둥 망치", i = "🔨", cd = 30, ult = true } }
	st.nextSkill = "다음 필살기: Lv.140 🌪️ 강철 회오리"; st.pa = 4
	st.reroll = 2400; st.orb = 3; st.cards = 39; st.gold = 99999
	st.pc = { { id = "atk", i = "🗡️", n = "힘", d = "공격력 +8%", lv = 0, max = 5, r = 0, rn = "일반" }, { id = "orb", i = "🔮", n = "수호 구슬", d = "z", lv = 0, max = 4, r = 3, rn = "전설" }, { id = "zap", i = "⚡", n = "번개", d = "x", lv = 2, max = 5 }, { id = "hp", i = "❤️", n = "튼튼", d = "y", lv = 1, max = 5 } }
	st.perks = { "🗡️ 힘 Lv.1" }; st.pets = { { k = "bat", n = "꼬마 박쥐", i = "🦇", d = "치명타 +5%", stars = 3, on = true }, { k = "imp", n = "꼬마 도깨비", i = "👺", d = "골드 +15%", stars = 1, on = false } }
	st.kills = 12; st.eggs = 2; st.best = 9; st.carry = false; st.nest = { x = 56, z = 110 }
end
CLIENT_EXTRA = function(R, st)
	local gui = CLIENT_OF.PlayerGui
	-- 몬스터 폴더와 내 캐릭터 위치: 길잡이 화살표
	local f = Instance.new("Folder"); f.Name = "LOF_Mobs"; f.Parent = workspace
	for i, lv in ipairs({ 1, 4, 8, 200 }) do local m = Instance.new("Model"); m.Name = i == 2 and "★ 정예 고블린" or "몹" .. i; local r = Instance.new("Part"); r.Name = "HumanoidRootPart"; r.CFrame = CFrame.new(60 * i, 3, 20); r.Parent = m; local h = Instance.new("Humanoid"); h.Parent = m; m:SetAttribute("Lv", lv); m.Parent = f end
	CLIENT_OF.Character.HumanoidRootPart.CFrame = CFrame.new(70, 3, 0)
	STEP(0.05, 1)
	local arrow = workspace:FindFirstChild("LOF_Guide"); assert(arrow, "no guide arrow")
	local texts = {}
	for _, d in ipairs(gui:GetDescendants()) do if d.ClassName == "TextLabel" and type(d.Text) == "string" and d.Text ~= "" then table.insert(texts, d.Text) end end
	local all = table.concat(texts, " | ")
	assert(string.find(all, "➤ 몹3", 1, true), "guide should point at the Lv.8 mob, got: " .. (string.match(all, "➤[^|]*") or "none"))
	print("guide:", string.match(all, "➤[^|]*"), "arrow visible:", arrow.Transparency < 1)
	-- 효과들
	R.Fx.OnClientEvent:Fire("skill", { idx = 4, n = "용사의 포효", i = "🦁", cd = 45, ult = true })
	R.Fx.OnClientEvent:Fire("tag", { text = "회피!" }); game:GetService("RunService").Heartbeat:Fire(0.03); STEP(0.05, 0.2); local no = 0; for _, ch in ipairs(workspace:GetChildren()) do if ch.Name == "LOF_Orb" then no += 1 end end; assert(no == 3, "orbs " .. no); print("orbs shown", no)
	R.Fx.OnClientEvent:Fire("say", { text = "말", t = 1 }); R.Fx.OnClientEvent:Fire("banner", { text = "큰 알림", big = true })
	R.Fx.OnClientEvent:Fire("race", { left = 125, list = { { name = "a", n = 3 }, { name = "b", n = 1 } }, done = false, me = 3 }); STEP(0.05, 0.3)
	R.Fx.OnClientEvent:Fire("race", { left = 0, list = { { name = "a", n = 3 } }, done = true, me = 3 })
	R.Fx.OnClientEvent:Fire("egg", { carry = true }); STEP(0.05, 0.5)
	texts = {}; for _, d in ipairs(gui:GetDescendants()) do if d.ClassName == "TextLabel" and type(d.Text) == "string" and d.Text ~= "" then table.insert(texts, d.Text) end end
	assert(string.find(table.concat(texts, "|"), "마을 안으로", 1, true), "egg guide missing")
	R.Fx.OnClientEvent:Fire("egg", { carry = false })
	-- 숫자 키
	local UIS = game:GetService("UserInputService")
	for _, d in ipairs(gui:GetDescendants()) do if d.ClassName == "Frame" and d.Active == true and d.Visible == true then d.Visible = false end end
	local before = #SENT
	for _, k in ipairs({ "One", "Two", "Three", "Four", "Five" }) do UIS.InputBegan:Fire({ KeyCode = Enum.KeyCode[k], UserInputType = Enum.UserInputType.Keyboard }, false); STEP(0.05, 0.1) end
	local names = {}; for i = before + 1, #SENT do table.insert(names, SENT[i].ev .. ":" .. tostring(SENT[i].args[1])) end
	print("keys 1-5 sent:", table.concat(names, " "))
	-- 능력 카드가 없어지면 단추도 사라짐
	st.pc = nil; st.pa = 0; st.skills = { st.skills[1] }; R.State.OnClientEvent:Fire(st); STEP(0.05, 0.3)
	local kinds = {}; for _, m in ipairs(SENT) do kinds[m.ev] = (kinds[m.ev] or 0) + 1 end
	local o = ""; for k, n in pairs(kinds) do o = o .. k .. "=" .. n .. " " end; print("sent by kind:", o)
	assert(kinds.Skill and kinds.Perk and kinds.Play, "new remotes not used")
end
