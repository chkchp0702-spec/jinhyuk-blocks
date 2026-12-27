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

local VERSION = "v1.4"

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
	slime = { name = "슬라임", lv = 1, hp = 40, atk = 5, exp = 30, gold = 5, spd = 5, aggro = 18, n = 28, r0 = 60, r1 = 112, reach = 5 },
	goblin = { name = "고블린", lv = 4, hp = 110, atk = 11, exp = 85, gold = 14, spd = 7, aggro = 24, n = 24, r0 = 124, r1 = 180, reach = 5.5 },
	wolf = { name = "늑대", lv = 8, hp = 220, atk = 20, exp = 190, gold = 30, spd = 10, aggro = 30, n = 20, r0 = 192, r1 = 244, reach = 7 },
}
local VILLAGE_R = 48
local WORLD_R = 256
local MAX_LV = 400
local BASE_SPEED = 15

local function expNeed(lv)
	return math.floor(50 * (lv ^ 1.4))
end

---------------------------------------------------------------- v1.0 추가 데이터 (웹 v0.9~v1.0과 같은 내용)
-- 새 기능은 표 X 하나에 모음 (스크립트 하나에 지역 변수는 200개까지만 쓸 수 있어서)
local X = {}
-- 무기 공격력 배율: 느리게 치는 직업일수록 한 방이 세게 (웹 v0.8.2와 같음)
X.W_MULT = { warrior = 1.7, mage = 2.6, archer = 1.35, assassin = 1 }
-- 스킬: Lv.1 · 4 · 8에 배움. 길이는 스터드(웹의 2배). k: nova 내 주변 · blast 적이 있는 곳 · chain 여러 발 · dash 돌진 · blink 순간이동 · buff 한동안 강해짐
X.SKILLS = {
	warrior = {
		{ n = "회전 베기", i = "🌀", lv = 1, cd = 6, k = "nova", r = 9, m = 1.8 },
		{ n = "방패 돌진", i = "🛡️", lv = 4, cd = 9, k = "dash", d = 18, m = 2.2, stun = 1.5 },
		{ n = "전투의 함성", i = "📣", lv = 8, cd = 25, k = "buff", t = 8, atk = 1.4, def = 1.5, heal = 0.15 },
	},
	mage = {
		{ n = "화염구", i = "🔥", lv = 1, cd = 5, k = "blast", r = 8, m = 2.4 },
		{ n = "얼음 폭풍", i = "❄️", lv = 4, cd = 10, k = "nova", r = 14, m = 1.6, stun = 2.5 },
		{ n = "번개 사슬", i = "⚡", lv = 8, cd = 14, k = "chain", c = 6, r = 32, m = 2.6 },
	},
	archer = {
		{ n = "연속 사격", i = "🎯", lv = 1, cd = 5, k = "chain", c = 5, r = 40, m = 1.1 },
		{ n = "바람 걸음", i = "💨", lv = 4, cd = 12, k = "buff", t = 6, spd = 1.6, atk = 1.3 },
		{ n = "화살비", i = "🌧️", lv = 8, cd = 14, k = "blast", r = 12, m = 3 },
	},
	assassin = {
		{ n = "그림자 찌르기", i = "👤", lv = 1, cd = 4, k = "blink", r = 28, m = 2.5 },
		{ n = "연막", i = "🌫️", lv = 4, cd = 12, k = "nova", r = 10, m = 0.8, stun = 3 },
		{ n = "칼날 폭풍", i = "🌪️", lv = 8, cd = 14, k = "nova", r = 9.6, m = 4.5 },
	},
}
-- 🌟 필살기: Lv.80부터 20레벨마다 하나씩 (Lv.400까지 17개). 스킬 칸에는 가장 새 것 2개. 이름 끝의 !는 오래 기절
X.ULT = {
	warrior = { { "대지 가르기", "⛰️", "nova" }, { "용사의 포효", "🦁", "buff" }, { "천둥 망치", "🔨", "blast" }, { "강철 회오리", "🌪️", "nova" }, { "수호신의 방패", "🛡️", "buff" }, { "대지진", "🌋", "nova!" }, { "뮬리르 강림", "⚡", "blast" }, { "용 베기", "🐉", "blink" }, { "불멸의 투지", "🔥", "buff" }, { "하늘 가르기", "☄️", "nova" }, { "거인의 일격", "👊", "blast" }, { "폭풍의 군주", "🌩️", "nova" }, { "전쟁신의 축복", "⚔️", "buff" }, { "별 부수기", "💫", "blast" }, { "라그나로크", "🌑", "nova" }, { "신들의 심판", "⚖️", "blast" }, { "전설의 종결", "👑", "nova" } },
	mage = { { "불새", "🦅", "blast" }, { "대눈보라", "🌨️", "nova!" }, { "별똥별 비", "🌠", "blast" }, { "마력 폭주", "🔮", "buff" }, { "번개 폭풍", "🌩️", "chain" }, { "블랙홀", "🕳️", "blast!" }, { "용의 숨결", "🐲", "nova" }, { "시간 정지", "⏳", "nova!" }, { "태양 낙하", "☀️", "blast" }, { "대마법사의 각성", "🧙", "buff" }, { "얼음 혜성", "🧊", "blast!" }, { "무한 번개", "⚡", "chain" }, { "차원 붕괴", "🌀", "nova" }, { "은하수", "🌌", "blast" }, { "창세의 빛", "✨", "nova" }, { "종말의 불꽃", "🔥", "blast" }, { "10서클: 빅뱅", "💥", "nova" } },
	archer = { { "독수리의 눈", "🦅", "buff" }, { "폭발 화살", "💣", "blast" }, { "천 개의 화살", "🏹", "chain" }, { "회오리 사격", "🌪️", "nova" }, { "얼음 화살비", "❄️", "blast!" }, { "사냥꾼의 본능", "🐺", "buff" }, { "태양의 화살", "☀️", "blast" }, { "그림자 화살", "🌑", "chain" }, { "폭풍우", "⛈️", "nova" }, { "별빛 관통", "🌟", "blast" }, { "바람의 화신", "🍃", "buff" }, { "유성 사격", "🌠", "chain" }, { "달빛 폭격", "🌙", "blast" }, { "하늘의 그물", "🕸️", "nova!" }, { "불사조의 화살", "🔥", "blast" }, { "아폴론의 심판", "🎯", "chain" }, { "은하 관통", "🌌", "blast" } },
	assassin = { { "그림자 습격", "🌑", "blink" }, { "독 폭풍", "☠️", "nova" }, { "천 번의 칼날", "🗡️", "nova" }, { "암살자의 집중", "🎭", "buff" }, { "그림자 폭발", "💥", "blast" }, { "유령 걸음", "👻", "blink" }, { "피의 달", "🩸", "nova" }, { "어둠의 장막", "🌫️", "nova!" }, { "사신의 춤", "💃", "nova" }, { "밤의 화신", "🦇", "buff" }, { "차원 베기", "🌀", "blast" }, { "영혼 수확", "💀", "nova" }, { "순간 처형", "⚰️", "blink" }, { "그림자 군단", "👥", "chain" }, { "크라노스의 일격", "⏳", "blast" }, { "암흑 성운", "🌌", "nova!" }, { "죽음의 지배자", "👑", "nova" } },
}
-- 🃏 능력 카드 (레벨이 오르면 3장 중 1장. Lv.30까지 레벨마다, 그 뒤 5레벨마다)
X.PERKS = {
	{ id = "atk", i = "🗡️", n = "힘", max = 5, d = function(l) return "공격력 +" .. 8 * l .. "%" end },
	{ id = "hp", i = "❤️", n = "튼튼", max = 5, d = function(l) return "체력 +" .. 10 * l .. "%" end },
	{ id = "spd", i = "👟", n = "날쌘 발", max = 4, d = function(l) return "이동 속도 +" .. 5 * l .. "%" end },
	{ id = "crit", i = "💥", n = "급소 찌르기", max = 5, d = function(l) return "치명타 확률 +" .. 6 * l .. "%" end },
	{ id = "leech", i = "🩸", n = "흡혈", r = 1, max = 3, d = function(l) return "몬스터를 잡으면 체력 " .. 3 * l .. "% 회복" end },
	{ id = "zap", i = "⚡", n = "번개", r = 1, max = 5, d = function(l) return "때릴 때 가끔 번개가 주변 적 " .. (1 + l) .. "마리에게 튐" end },
	{ id = "fire", i = "🔥", n = "불꽃 고리", r = 1, max = 5, d = function(l) return "2초마다 내 주변 적이 불에 탐 (공격력 " .. 30 * l .. "%)" end },
	{ id = "gold", i = "🧲", n = "황금 손", max = 5, d = function(l) return "골드 +" .. 10 * l .. "%" end },
	{ id = "exp", i = "📚", n = "빠른 배움", max = 5, d = function(l) return "경험치 +" .. 5 * l .. "%" end },
	{ id = "cd", i = "⏱️", n = "빠른 스킬", r = 1, max = 4, d = function(l) return "스킬을 " .. 8 * l .. "% 더 자주 씀" end },
	{ id = "thorn", i = "🛡️", n = "가시 갑옷", r = 1, max = 3, d = function(l) return "나를 때린 적이 아픔 (공격력 " .. 150 * l .. "%)" end },
	{ id = "pet", i = "🐾", n = "펫의 공격", r = 1, max = 5, need = "pet", d = function(l) return "펫이 3초마다 적을 공격 (공격력 " .. 60 * l .. "%)" end },
	{ id = "dbl", i = "🎯", n = "두 번 치기", max = 4, r = 2, d = function(l) return 12 * l .. "% 확률로 피해가 두 배" end },
	-- v1.1에서 더한 카드 26장 (r: 0 일반 · 1 희귀 · 2 영웅 · 3 전설 — 귀할수록 덜 나옴)
	{ id = "def", i = "🧱", n = "단단한 몸", max = 5, d = function(l) return "방어력 +" .. 10 * l .. "%" end },
	{ id = "regen", i = "💗", n = "회복력", max = 5, d = function(l) return "1초마다 체력 " .. string.format("%.1f", 0.4 * l) .. "% 회복" end },
	{ id = "aspd", i = "🤺", n = "빠른 손", max = 5, r = 1, d = function(l) return "공격 속도 +" .. 6 * l .. "%" end },
	{ id = "pot", i = "🧪", n = "물약 달인", max = 3, d = function(l) return "물약 회복량 +" .. 20 * l .. "%" end },
	{ id = "critd", i = "🔪", n = "강한 급소", max = 4, r = 1, d = function(l) return "치명타 피해 +" .. 25 * l .. "%" end },
	{ id = "boss", i = "👑", n = "거인 사냥꾼", max = 5, r = 1, d = function(l) return "정예·보스에게 피해 +" .. 8 * l .. "%" end },
	{ id = "exec", i = "🪓", n = "마무리", max = 3, r = 1, d = function(l) return "체력이 30% 아래인 적에게 피해 +" .. 15 * l .. "%" end },
	{ id = "first", i = "🥇", n = "선제 공격", max = 3, d = function(l) return "체력이 가득 찬 적에게 피해 +" .. 20 * l .. "%" end },
	{ id = "berserk", i = "😡", n = "분노", max = 3, r = 1, d = function(l) return "내 체력이 절반 아래면 공격력 +" .. 10 * l .. "%" end },
	{ id = "friend", i = "🤝", n = "우정", max = 3, d = function(l) return "친구가 가까이 있으면 피해 +" .. 6 * l .. "%" end },
	{ id = "big", i = "💢", n = "큰 한 방", max = 3, r = 2, d = function(l) return "다섯 번째 타격마다 피해 +" .. 50 * l .. "%" end },
	{ id = "ice", i = "🧊", n = "얼음 손길", max = 4, r = 1, d = function(l) return "때릴 때 " .. 6 * l .. "% 확률로 적이 얼어붙음" end },
	{ id = "psn", i = "☠️", n = "독 칼날", max = 5, r = 1, d = function(l) return "때린 적이 3초 동안 독에 걸림 (초당 공격력 " .. 20 * l .. "%)" end },
	{ id = "steal", i = "🧛", n = "생명 흡수", max = 3, r = 2, d = function(l) return "준 피해의 " .. l .. "%만큼 체력 회복" end },
	{ id = "boom", i = "💣", n = "폭발", max = 5, r = 2, d = function(l) return "잡은 몬스터가 터져 주변 적에게 공격력 " .. 80 * l .. "% 피해" end },
	{ id = "meteor", i = "☄️", n = "별똥별", max = 5, r = 2, d = function(l) return "6초마다 가까운 적에게 별똥별 (공격력 " .. 200 * l .. "%)" end },
	{ id = "orb", i = "🔮", n = "수호 구슬", max = 4, r = 3, d = function(l) return "구슬 " .. l .. "개가 내 둘레를 돌며 닿는 적을 때림 (공격력 50%)" end },
	{ id = "shield", i = "🫧", n = "보호막", max = 3, r = 2, d = function(l) return (15 - 3 * l) .. "초마다 공격 한 번을 막아 줌" end },
	{ id = "phx", i = "🦅", n = "불사조", max = 3, r = 3, d = function(l) return "쓰러질 때 체력 절반으로 다시 일어남 (" .. ({ 180, 120, 60 })[l] .. "초마다)" end },
	{ id = "dodge", i = "🍃", n = "회피 본능", max = 4, r = 1, d = function(l) return 5 * l .. "% 확률로 공격을 피함" end },
	{ id = "luck", i = "🍀", n = "행운", max = 4, d = function(l) return "장비를 떨어뜨릴 확률 +" .. 25 * l .. "%" end },
	{ id = "skill", i = "📖", n = "스킬 강화", max = 5, r = 1, d = function(l) return "스킬 피해 +" .. 6 * l .. "%" end },
	{ id = "ult", i = "🌟", n = "필살기 달인", max = 5, r = 2, need = "ult", d = function(l) return "필살기 피해 +" .. 8 * l .. "%" end },
	{ id = "storm", i = "🌩️", n = "폭풍", max = 4, r = 2, d = function(l) return "스킬을 쓸 때마다 번개 " .. l .. "줄기가 주변 적에게 떨어짐" end },
	{ id = "haste", i = "💨", n = "질주", max = 3, d = function(l) return "몬스터를 잡으면 3초 동안 속도 +" .. 10 * l .. "%" end },
	{ id = "eggrun", i = "🥚", n = "알 도둑의 발", max = 3, d = function(l) return "알을 들고 있을 때 속도 +" .. 6 * l .. "%" end },
}
X.RARE = { { n = "일반", w = 10 }, { n = "희귀", w = 6 }, { n = "영웅", w = 4 }, { n = "전설", w = 2.5 } }
X.PERK = {}
for _, p in ipairs(X.PERKS) do
	X.PERK[p.id] = p
end
-- 🐾 알에서 나오는 펫. b: 보너스 (별 하나에 20%씩 더 좋아짐)
X.PETS = {
	bat = { n = "꼬마 박쥐", i = "🦇", d = "치명타 +5%", b = { crit = 0.05 } },
	crab = { n = "집게 게", i = "🦀", d = "체력 +10%", b = { hp = 0.1 } },
	imp = { n = "꼬마 도깨비", i = "👺", d = "골드 +15%", b = { gold = 0.15 } },
	wolf = { n = "아기 늑대", i = "🐺", d = "이동 속도 +6%", b = { spd = 0.06 } },
	tree = { n = "새싹 정령", i = "🌱", d = "체력 +15%", b = { hp = 0.15 } },
	yeti = { n = "꼬마 예티", i = "⛄", d = "공격력 +6%", b = { atk = 0.06 } },
	skel = { n = "해골 친구", i = "💀", d = "경험치 +12%", b = { exp = 0.12 } },
	cyc = { n = "외눈이", i = "👁️", d = "공격력 +4% · 체력 +8%", b = { atk = 0.04, hp = 0.08 } },
	demon = { n = "꼬마 악마", i = "😈", d = "공격력 +10% · 치명타 +5%", b = { atk = 0.1, crit = 0.05 } },
}
X.EGG_POOL = { { "bat", "crab", "imp", "wolf" }, { "tree", "yeti", "skel", "cyc" }, { "demon" } }

function X.pk(c, id)
	return c and c.pk and c.pk[id] or 0
end
function X.perkPts(lv)
	return math.min(lv - 1, 29) + math.floor(math.max(0, lv - 30) / 5)
end
function X.perkAvail(c)
	local s = 0
	for _, v in pairs(c.pk or {}) do
		s = s + v
	end
	return math.max(0, X.perkPts(c.lv) - s)
end
function X.stars(c, k)
	return math.clamp(c.ps and c.ps[k] or 1, 1, 5)
end
function X.petB(c, t)
	local p = c and c.pet and X.PETS[c.pet]
	if not p or not p.b[t] then
		return 0
	end
	return p.b[t] * (1 + 0.2 * (X.stars(c, c.pet) - 1))
end
function X.ultTier(lv)
	return math.clamp(math.floor((lv - 60) / 20), 0, 17)
end
X.ultCache = {}
function X.ultOf(job, t)
	local key = job .. t
	if X.ultCache[key] then
		return X.ultCache[key]
	end
	local q = X.ULT[job][t]
	local stun = string.sub(q[3], -1) == "!"
	local kd = stun and string.sub(q[3], 1, -2) or q[3]
	local s = { n = q[1], i = q[2], lv = 60 + t * 20, ult = t, k = kd, cd = kd == "buff" and 45 or 30 }
	if kd == "nova" then
		s.r = math.min(26, 16 + t * 0.6)
		s.m = 7 + t * 1.4
	elseif kd == "blast" then
		s.r = math.min(24, 14 + t * 0.6)
		s.m = 8 + t * 1.5
	elseif kd == "chain" then
		s.c = 10 + t
		s.r = 52
		s.m = 2.6 + t * 0.35
	elseif kd == "blink" then
		s.r = 44
		s.m = 14 + t * 2.5
	else
		s.t = 12
		s.atk = 1.5 + t * 0.04
		s.def = 1.6
		s.spd = 1.2
		s.heal = 0.5
	end
	if stun then
		s.stun = 4.5
		s.m = s.m * 0.6
	end
	X.ultCache[key] = s
	return s
end
function X.skillsOf(c)
	local out = {}
	for _, s in ipairs(X.SKILLS[c.job]) do
		if c.lv >= s.lv then
			table.insert(out, s)
		end
	end
	local t = X.ultTier(c.lv)
	if t >= 2 then
		table.insert(out, X.ultOf(c.job, t - 1))
	end
	if t >= 1 then
		table.insert(out, X.ultOf(c.job, t))
	end
	return out
end
-- 저장된 값에서 새 칸(능력 카드·펫·기록)을 안전하게 읽음
function X.loadExtra(c, value)
	c.pk, c.ps, c.pets, c.st, c.pc, c.pet = {}, {}, {}, { k = 0, eg = 0, cr = 0, wb = 0 }, nil, nil
	if type(value) ~= "table" then
		return
	end
	if type(value.pk) == "table" then
		for _, p in ipairs(X.PERKS) do
			local v = tonumber(value.pk[p.id])
			if v and v >= 1 then
				c.pk[p.id] = math.min(p.max, math.floor(v))
			end
		end
	end
	if type(value.pets) == "table" then
		for _, k in ipairs(value.pets) do
			if X.PETS[k] and not table.find(c.pets, k) then
				table.insert(c.pets, k)
				c.ps[k] = math.clamp(math.floor(tonumber(type(value.ps) == "table" and value.ps[k]) or 1), 1, 5)
			end
		end
	end
	if type(value.pet) == "string" and table.find(c.pets, value.pet) then
		c.pet = value.pet
	end
	if type(value.st) == "table" then
		for _, k in ipairs({ "k", "eg", "cr", "wb" }) do
			c.st[k] = math.max(0, math.floor(tonumber(value.st[k]) or 0))
		end
	end
	if type(value.pc) == "table" then
		c.pc = {}
		for _, id in ipairs(value.pc) do
			if X.PERK[id] and #c.pc < 3 then
				table.insert(c.pc, id)
			end
		end
	end
end
-- 걷는 속도: 기본 × 버프 × 질주(몬스터를 잡은 뒤 3초) × 알 도둑의 발(알을 든 동안)
function X.walk(player, info, hum)
	hum = hum or (player.Character and player.Character:FindFirstChildOfClass("Humanoid"))
	if not hum or not info or not info.stats or not info.c then
		return
	end
	local b = X.buffOf(info)
	local m = b and b.spd or 1
	if info.hasteT and os.clock() < info.hasteT then
		m = m * (1 + 0.1 * X.pk(info.c, "haste"))
	end
	if X.EG and X.EG.carrier == player then
		m = m * (1 + 0.06 * X.pk(info.c, "eggrun"))
	end
	hum.WalkSpeed = info.stats.spd * m
end
-- 한동안 강해지는 스킬(버프)이 켜져 있으면 그 내용을 돌려줌
function X.buffOf(info)
	local b = info and info.buff
	if b and os.clock() < b.t then
		return b
	end
	return nil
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
		o = { slot = "w", job = parts[2], name = W_NAMES[parts[2]][t + 1], desc = "공격력 +" .. math.floor(W_ATK[t + 1] * X.W_MULT[parts[2]] + 0.5) .. " · " .. JOBS[parts[2]].name .. " 전용" }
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
	-- 능력 카드와 펫 보너스 (웹 버전과 같은 규칙)
	return {
		maxHp = math.floor((j.hp * r.hp * (1 + 0.10 * g) + (a and A_HP[a.t + 1] or 0)) * (1 + 0.10 * X.pk(c, "hp") + X.petB(c, "hp")) + 0.5),
		atk = (j.atk * r.atk * (1 + 0.08 * g) + (w and math.floor(W_ATK[w.t + 1] * X.W_MULT[c.job] + 0.5) or 0)) * (1 + 0.08 * X.pk(c, "atk") + X.petB(c, "atk")),
		def = (j.def * r.def + 0.6 * g + (a and A_DEF[a.t + 1] or 0)) * (1 + 0.10 * X.pk(c, "def")),
		spd = BASE_SPEED * r.spd * (1 + (ac and R_SPD[ac.t + 1] or 0) / 100) * (1 + 0.05 * X.pk(c, "spd") + X.petB(c, "spd")),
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
	rec.sp, rec.spT, rec.stun, rec.psn = nil, nil, nil, nil
	model:SetAttribute("Lv", rec.d.lv) -- 길잡이 화살표가 내 레벨에 맞는 몬스터를 찾을 때 씀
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
			X.killed(killer, rec)
			gainExp(killer, rec.d.exp, rec.d.gold, root.Position)
			dropRoll(killer, rec, root.Position)
		end
		Debris:AddItem(model, 0.6)
		if rec.wb then
			X.wbDead(rec) -- 월드 보스는 다시 나오지 않고, 때린 사람 모두에게 보상
			return
		end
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
			local rec = { kind = kind, d = dd, elite = elite, home = X.outHill(Vector3.new(math.cos(a) * R, 0, math.sin(a) * R)) }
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
					X.loadExtra(info.c, value)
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
			store:SetAsync("p_" .. player.UserId, { race = c.race, job = c.job, lv = c.lv, exp = c.exp, gold = c.gold, inv = c.inv, eq = c.eq, pot = c.pot, pk = c.pk, ps = c.ps, pets = c.pets, pet = c.pet, st = c.st, pc = c.pc, v = 3 })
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
	local t = {
		race = c.race, job = c.job, raceName = RACES[c.race].name, jobName = j.name,
		lv = c.lv, exp = c.exp, gold = c.gold, need = expNeed(c.lv), maxLv = MAX_LV,
		maxHp = st.maxHp, atk = st.atk, def = st.def, spd = st.spd,
		cd = j.cd * (1 - 0.06 * X.pk(c, "aspd")), range = j.range, melee = j.melee == true, canSave = info.canSave, version = VERSION,
		pot = c.pot, potMax = POTION.max, potPrice = POTION.price, potCd = POTION.cd, invMax = INV_MAX,
		inv = bagList(c), eq = eqList(c), shop = shopList(c),
	}
	X.stateExtra(player, info, c, t)
	evState:FireClient(player, t)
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
	X.walk(player, info, hum)

	clearLOF(char)
	info.dressN = (info.dressN or 0) + 1
	local dressN = info.dressN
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
	if info.dressN ~= dressN or pdata[player] ~= info or not info.c then
		return -- 그 사이에 다시 꾸미기 시작했으면 이번 것은 그만둠 (장식이 두 번 붙지 않게)
	end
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
	X.dress(char, c)
end

---------------------------------------------------------------- 성장
gainExp = function(player, exp, gold, pos)
	local info = pdata[player]
	if not info or not info.c then
		return
	end
	local c = info.c
	local lv0 = c.lv
	exp = math.floor(exp * (1 + 0.05 * X.pk(c, "exp") + X.petB(c, "exp")) + 0.5)
	gold = math.floor(gold * (1 + 0.10 * X.pk(c, "gold") + X.petB(c, "gold")) + 0.5)
	c.gold = c.gold + gold
	local up = false
	if c.lv < MAX_LV then
		c.exp = c.exp + exp
		while c.lv < MAX_LV and c.exp >= expNeed(c.lv) do
			c.exp = c.exp - expNeed(c.lv)
			c.lv = c.lv + 1
			up = true
		end
		if c.lv >= MAX_LV then
			c.exp = 0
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
		X.onLevelUp(player, info, lv0)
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
			local heal = math.floor(hum.MaxHealth * POTION.heal * (1 + 0.2 * X.pk(c, "pot")) + 0.5)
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
	if not rec.elite and math.random() > DROP_RATE * (1 + 0.25 * X.pk(pdata[player] and pdata[player].c, "luck")) then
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
	local c = info.c
	local crit = math.random() < (j.crit or 0) + 0.06 * X.pk(c, "crit") + X.petB(c, "crit")
	local buff = X.buffOf(info)
	local dmg = info.stats.atk * (buff and buff.atk or 1) * (0.9 + math.random() * 0.2) * (crit and (2 + 0.25 * X.pk(c, "critd")) or 1)
	return math.max(1, math.floor(dmg + 0.5)), crit
end

local function hurtMob(player, rec, dmg, crit, quiet)
	if rec.state == "dead" or not rec.hum or rec.hum.Health <= 0 then
		return
	end
	if not quiet and X.perkHit then
		dmg = X.perkHit(player, rec, dmg) -- 두 번 치기 · 번개
	end
	if not (dmg > 0) then
		dmg = 1
	end
	rec.lastHit = player
	if rec.hitters then
		rec.hitters[player] = true
	end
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
	if now - info.lastAtk < j.cd * (1 - 0.06 * X.pk(info.c, "aspd")) * 0.9 then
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

---------------------------------------------------------------- v1.0: 스킬·필살기 · 능력 카드 · 몬스터 특수 공격 · 알 훔치기·펫 · 3분 사냥 대결
X.evSkill = remote("Skill") -- 나 → 서버: 스킬 쓰기 (몇 번째 칸)
X.evPerk = remote("Perk") -- 나 → 서버: 능력 카드 고름
X.evPlay = remote("Play") -- 나 → 서버: 펫 데려가기 · 사냥 대결 시작
X.GY = 0.35 -- 땅 높이 (바닥 표시를 그릴 높이)
X.PET_COLOR = { bat = Color3.fromRGB(122, 90, 160), crab = Color3.fromRGB(230, 96, 70), imp = Color3.fromRGB(90, 170, 90), wolf = Color3.fromRGB(150, 150, 165), tree = Color3.fromRGB(110, 200, 100), yeti = Color3.fromRGB(220, 235, 255), skel = Color3.fromRGB(235, 232, 215), cyc = Color3.fromRGB(120, 170, 220), demon = Color3.fromRGB(200, 60, 80) }

function X.alive(player)
	local info = pdata[player]
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if info and info.c and info.stats and hum and hrp and hum.Health > 0 then
		return info, hum, hrp
	end
	return nil
end

function X.mobsNear(pos, r)
	local out = {}
	for _, rec in ipairs(mobs) do
		if rec.state ~= "dead" and rec.root and rec.root.Parent and rec.hum.Health > 0 then
			local d = flat(rec.root.Position - pos).Magnitude - 1.2
			if d <= r then
				table.insert(out, { rec = rec, d = d })
			end
		end
	end
	table.sort(out, function(a, b)
		return a.d < b.d
	end)
	return out
end

-- 바닥에 퍼지는 둥근 빛
function X.ring(pos, r, color, life)
	local p = fxPart({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(0.3, 2, 2), CFrame = CFrame.new(pos.X, X.GY, pos.Z) * CFrame.Angles(0, 0, math.rad(90)), Color = color, Material = Enum.Material.Neon, Transparency = 0.35, Name = "Ring" }, life + 0.05)
	TweenService:Create(p, TweenInfo.new(life), { Size = Vector3.new(0.3, r * 2, r * 2), Transparency = 1 }):Play()
end
-- 곧 공격이 떨어질 자리를 빨갛게 미리 보여 줌 (보고 피할 수 있게)
function X.tele(pos, r, life)
	local p = fxPart({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(0.25, r * 2, r * 2), CFrame = CFrame.new(pos.X, X.GY, pos.Z) * CFrame.Angles(0, 0, math.rad(90)), Color = Color3.fromRGB(255, 60, 50), Material = Enum.Material.Neon, Transparency = 0.75, Name = "Warn" }, life)
	TweenService:Create(p, TweenInfo.new(life, Enum.EasingStyle.Linear), { Transparency = 0.3 }):Play()
end
function X.bolt(a, b, color)
	local mid = (a + b) / 2
	local len = (b - a).Magnitude
	if len < 0.2 then
		return
	end
	local p = fxPart({ Size = Vector3.new(0.35, 0.35, len), CFrame = CFrame.lookAt(mid, b), Color = color, Material = Enum.Material.Neon, Name = "Bolt" }, 0.2)
	TweenService:Create(p, TweenInfo.new(0.2), { Transparency = 1 }):Play()
end
function X.pillar(pos, r, color)
	local p = fxPart({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(60, r * 0.5, r * 0.5), CFrame = CFrame.new(pos.X, 30, pos.Z) * CFrame.Angles(0, 0, math.rad(90)), Color = color, Material = Enum.Material.Neon, Transparency = 0.45, Name = "Pillar" }, 0.6)
	TweenService:Create(p, TweenInfo.new(0.55), { Size = Vector3.new(60, r * 1.6, r * 1.6), Transparency = 1 }):Play()
end

---------------------------------------------------------------- 스킬·필살기
function X.skillHit(player, info, rec, s, mul)
	local dmg, crit = rollDamage(info)
	local c = info.c
	local bonus = (1 + 0.06 * X.pk(c, "skill")) * (s.ult and (1 + 0.08 * X.pk(c, "ult")) or 1)
	hurtMob(player, rec, math.max(1, math.floor(dmg * s.m * (mul or 1) * bonus + 0.5)), crit)
	if s.stun and rec.state ~= "dead" then
		rec.stun = os.clock() + s.stun
	end
end

X.evSkill.OnServerEvent:Connect(function(player, idx)
	local info, hum, hrp = X.alive(player)
	if not info or type(idx) ~= "number" then
		return
	end
	local c = info.c
	local s = X.skillsOf(c)[idx]
	if not s then
		return
	end
	info.scd = info.scd or {}
	local now = os.clock()
	local cd = s.cd * (1 - 0.08 * X.pk(c, "cd"))
	if now - (info.scd[s.n] or -999) < cd * 0.95 then
		return -- 서버가 다시 쓰는 시간을 확인함
	end
	local pos = hrp.Position
	local reach = (s.k == "blink" or s.k == "chain") and s.r or s.k == "blast" and 44 or s.k == "dash" and 30 or 0
	local near = X.mobsNear(pos, reach)
	local target = near[1] and near[1].rec
	if (s.k == "blink" or s.k == "chain") and not target then
		evFx:FireClient(player, "say", { text = "가까이에 적이 없음" })
		return
	end
	info.scd[s.n] = now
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
	local color = s.ult and Color3.fromRGB(255, 214, 90) or c.job == "mage" and Color3.fromRGB(180, 155, 255) or c.job == "archer" and Color3.fromRGB(255, 233, 176) or c.job == "assassin" and Color3.fromRGB(185, 168, 255) or Color3.fromRGB(255, 255, 255)

	if s.k == "nova" then
		X.ring(pos, s.r, color, 0.35)
		if s.ult then
			X.pillar(pos, s.r, color)
		end
		for _, o in ipairs(X.mobsNear(pos, s.r)) do
			X.skillHit(player, info, o.rec, s)
		end
	elseif s.k == "blast" then
		local center = target and target.root.Position or (pos + dir * 16)
		local ball = fxPart({ Shape = Enum.PartType.Ball, Size = Vector3.new(3, 3, 3), Position = center + Vector3.new(0, 26, 0), Color = color, Material = Enum.Material.Neon, Name = "Blast" }, 0.3)
		TweenService:Create(ball, TweenInfo.new(0.22, Enum.EasingStyle.Linear), { Position = center }):Play()
		task.delay(0.22, function()
			if not pdata[player] or pdata[player] ~= info or not info.c or not info.stats then
				return
			end
			X.ring(center, s.r, color, 0.4)
			if s.ult then
				X.pillar(center, s.r, color)
			end
			for _, o in ipairs(X.mobsNear(center, s.r)) do
				X.skillHit(player, info, o.rec, s)
			end
		end)
	elseif s.k == "chain" then
		for i = 1, s.c do
			local rec = near[((i - 1) % #near) + 1].rec
			task.delay(0.07 * i, function()
				if pdata[player] ~= info or not info.c or not info.stats then
					return
				end
				if rec.state ~= "dead" and rec.root and rec.root.Parent and rec.hum.Health > 0 and hrp.Parent then
					X.bolt(hrp.Position, rec.root.Position, color)
					X.skillHit(player, info, rec, s)
				end
			end)
		end
	elseif s.k == "dash" then
		local len = s.d
		if target then
			len = math.min(s.d, near[1].d + 3)
		end
		local dest = pos + dir * len
		local f = flat(dest)
		if f.Magnitude > WORLD_R - 6 then
			f = f.Unit * (WORLD_R - 6)
			dest = Vector3.new(f.X, pos.Y, f.Z)
		end
		X.bolt(pos, dest, color)
		for _, o in ipairs(X.mobsNear(pos, len + 6)) do
			local to = flat(o.rec.root.Position - pos)
			local along = math.clamp(to:Dot(dir), 0, len)
			if (to - dir * along).Magnitude <= 6 then
				X.skillHit(player, info, o.rec, s)
			end
		end
		hrp.CFrame = CFrame.lookAt(dest, dest + dir)
	elseif s.k == "blink" then
		local tp = target.root.Position
		local dest = Vector3.new(tp.X, pos.Y, tp.Z) - dir * 3.5
		X.bolt(pos, dest, color)
		hrp.CFrame = CFrame.lookAt(dest, dest + dir)
		X.skillHit(player, info, target, s)
		if s.ult then
			X.ring(tp, 9, color, 0.35)
			X.pillar(tp, 9, color)
			for _, o in ipairs(X.mobsNear(tp, 9)) do
				if o.rec ~= target then
					X.skillHit(player, info, o.rec, s, 0.5)
				end
			end
		end
	else -- buff
		info.buff = { t = now + s.t, atk = s.atk or 1, def = s.def or 1, spd = s.spd or 1 }
		if s.heal then
			local add = math.floor(info.stats.maxHp * s.heal)
			hum.Health = math.min(hum.MaxHealth, hum.Health + add)
			evFx:FireClient(player, "heal", { n = add })
		end
		X.walk(player, info, hum)
		X.ring(pos, 7, color, 0.5)
		if s.ult then
			X.pillar(pos, 8, color)
		end
		local mine = info.buff
		task.delay(s.t, function()
			if info.buff == mine then
				info.buff = nil
				X.walk(player, info)
			end
		end)
	end
	X.ring(pos, 4.6, color, 0.7)
	X.ring(pos, 3, color, 0.55)
	X.storm(player, info, hrp)
	evFx:FireClient(player, "skill", { idx = idx, n = s.n, i = s.i, cd = cd, ult = s.ult ~= nil })
end)

---------------------------------------------------------------- 능력 카드
function X.perkOk(c, p)
	return X.pk(c, p.id) < p.max and (not p.need or (p.need == "pet" and c.pet ~= nil) or (p.need == "ult" and c.lv >= 80))
end
function X.offer(c)
	if c.pc or X.perkAvail(c) <= 0 then
		return
	end
	local pool = {}
	for _, p in ipairs(X.PERKS) do
		if X.perkOk(c, p) then
			table.insert(pool, p)
		end
	end
	if #pool == 0 then
		return
	end
	c.pc = {}
	while #c.pc < 3 and #pool > 0 do -- 귀한 카드일수록 덜 나옴
		local tot = 0
		for _, p in ipairs(pool) do
			tot = tot + X.RARE[(p.r or 0) + 1].w
		end
		local x = math.random() * tot
		local pick = #pool
		for k, p in ipairs(pool) do
			x = x - X.RARE[(p.r or 0) + 1].w
			if x <= 0 then
				pick = k
				break
			end
		end
		table.insert(c.pc, table.remove(pool, pick).id)
	end
end

X.evPerk.OnServerEvent:Connect(function(player, id)
	local info = pdata[player]
	local c = info and info.c
	if c and id == "!reroll" and c.pc then -- 🔄 다시 뽑기 (골드 20 × 레벨)
		local cost = 20 * c.lv
		if c.gold >= cost then
			c.gold = c.gold - cost
			c.pc = nil
			X.offer(c)
			info.dirty = true
			sendState(player)
		end
		return
	end
	if not c or type(id) ~= "string" or not c.pc or not table.find(c.pc, id) then
		return
	end
	local p = X.PERK[id]
	if not p or X.pk(c, id) >= p.max or X.perkAvail(c) <= 0 then
		c.pc = nil
		X.offer(c)
		sendState(player)
		return
	end
	c.pk[id] = X.pk(c, id) + 1
	local lvNow = c.pk[id]
	c.pc = nil
	X.offer(c)
	info.dirty = true
	applyCharacter(player)
	sendState(player)
	evFx:FireClient(player, "say", { text = p.i .. " " .. p.n .. " Lv." .. lvNow .. "\n" .. p.d(lvNow) })
	task.spawn(saveData, player)
end)

-- 내가 준 피해에 붙는 능력: 두 번 치기 · 번개
function X.perkHit(player, rec, dmg)
	local info = pdata[player]
	local c = info and info.c
	if not c then
		return dmg
	end
	local l
	local mul = 1 -- 여러 카드의 보너스는 서로 더해짐
	local phum = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
	l = X.pk(c, "boss")
	if l > 0 and rec.elite then
		mul = mul + 0.08 * l
	end
	l = X.pk(c, "exec")
	if l > 0 and rec.hum.Health < rec.hum.MaxHealth * 0.3 then
		mul = mul + 0.15 * l
	end
	l = X.pk(c, "first")
	if l > 0 and rec.hum.Health >= rec.hum.MaxHealth then
		mul = mul + 0.2 * l
	end
	l = X.pk(c, "berserk")
	if l > 0 and phum and phum.Health < phum.MaxHealth * 0.5 then
		mul = mul + 0.1 * l
	end
	l = X.pk(c, "friend")
	if l > 0 and X.friendNear(player) then
		mul = mul + 0.06 * l
	end
	l = X.pk(c, "big")
	if l > 0 then
		info.hitN = (info.hitN or 0) + 1
		if info.hitN % 5 == 0 then
			mul = mul + 0.5 * l
		end
	end
	dmg = math.floor(dmg * mul + 0.5)
	l = X.pk(c, "ice")
	if l > 0 and math.random() < 0.06 * l then
		rec.stun = math.max(rec.stun or 0, os.clock() + 1.5)
	end
	l = X.pk(c, "psn")
	if l > 0 and info.stats then
		rec.psn = { t = os.clock() + 3.5, d = info.stats.atk * 0.2 * l, by = player }
	end
	l = X.pk(c, "steal")
	if l > 0 and phum and phum.Health > 0 then
		phum.Health = math.min(phum.MaxHealth, phum.Health + math.min(dmg * 0.01 * l, phum.MaxHealth * 0.03))
	end
	l = X.pk(c, "dbl")
	if l > 0 and math.random() < 0.12 * l then
		dmg = dmg * 2
	end
	l = X.pk(c, "zap")
	if l > 0 and math.random() < 0.22 then
		local n = 1 + l
		local from = rec.root.Position
		for _, o in ipairs(X.mobsNear(rec.root.Position, 18)) do
			if n <= 0 then
				break
			end
			if o.rec ~= rec then
				X.bolt(from, o.rec.root.Position, Color3.fromRGB(255, 242, 122))
				from = o.rec.root.Position
				hurtMob(player, o.rec, math.max(1, math.floor(dmg * 0.6 + 0.5)), false, true)
				n = n - 1
			end
		end
	end
	return dmg
end

function X.friendNear(player)
	local a = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
	if not a then
		return false
	end
	for _, o in ipairs(Players:GetPlayers()) do
		local b = o ~= player and pdata[o] and pdata[o].c and o.Character and o.Character:FindFirstChild("HumanoidRootPart")
		if b and (b.Position - a.Position).Magnitude < 50 then
			return true
		end
	end
	return false
end
-- 스킬을 썼을 때: 폭풍 (번개가 주변 적에게 떨어짐)
function X.storm(player, info, hrp)
	local l = X.pk(info.c, "storm")
	if l <= 0 or not info.stats then
		return
	end
	local near = X.mobsNear(hrp.Position, 28)
	if #near == 0 then
		return
	end
	for _ = 1, l do
		local rec = near[math.random(#near)].rec
		if rec.state ~= "dead" and rec.root and rec.root.Parent and rec.hum.Health > 0 then
			X.bolt(rec.root.Position + Vector3.new(0, 30, 0), rec.root.Position, Color3.fromRGB(255, 242, 122))
			hurtMob(player, rec, math.max(1, math.floor(info.stats.atk + 0.5)), false, true)
		end
	end
end
-- 몬스터가 플레이어를 때림 (방어력·버프·회피·보호막·불사조·가시 갑옷 계산)
function X.hitPlayer(player, phum, rec, raw)
	local info = pdata[player]
	if not info or not info.c or not phum or phum.Health <= 0 then
		return
	end
	local now0 = os.clock()
	local lg = X.pk(info.c, "dodge")
	if lg > 0 and math.random() < 0.05 * lg then
		evFx:FireClient(player, "tag", { text = "회피!" })
		return
	end
	lg = X.pk(info.c, "shield")
	if lg > 0 and now0 >= (info.shT or 0) then
		info.shT = now0 + 15 - 3 * lg
		evFx:FireClient(player, "tag", { text = "🫧 막음!" })
		return
	end
	local def = info.stats and info.stats.def or 0
	local b = X.buffOf(info)
	if b then
		def = def * b.def
	end
	local dmg = math.max(1, math.floor(raw * (0.9 + math.random() * 0.2) - def * 0.5 + 0.5))
	lg = X.pk(info.c, "phx")
	if lg > 0 and dmg >= phum.Health and now0 >= (info.phxT or 0) then -- 🦅 불사조
		info.phxT = now0 + ({ 180, 120, 60 })[lg]
		phum.Health = math.floor(phum.MaxHealth * 0.5)
		evFx:FireClient(player, "banner", { text = "🦅 불사조! 다시 일어남", big = true })
		return
	end
	phum:TakeDamage(dmg)
	evFx:FireClient(player, "hurt", { n = dmg })
	local l = X.pk(info.c, "thorn")
	if rec and l > 0 and info.stats and rec.state ~= "dead" and rec.hum and rec.hum.Health > 0 then
		hurtMob(player, rec, math.max(1, math.floor(info.stats.atk * 1.5 * l + 0.5)), false, true)
	end
end

-- 몬스터를 잡았을 때: 기록 · 흡혈 · 대결 점수
function X.killed(player, rec)
	local info = pdata[player]
	local c = info and info.c
	if not c then
		return
	end
	c.st.k = c.st.k + 1
	local l = X.pk(c, "leech")
	local hum = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
	if l > 0 and hum and hum.Health > 0 then
		hum.Health = math.min(hum.MaxHealth, hum.Health + hum.MaxHealth * 0.03 * l)
	end
	if X.race then
		X.race.score[player] = (X.race.score[player] or 0) + (rec.elite and 3 or 1)
	end
	l = X.pk(c, "haste")
	if l > 0 then -- 💨 질주
		info.hasteT = os.clock() + 3
		X.walk(player, info)
		task.delay(3.05, function()
			if pdata[player] == info then
				X.walk(player, info)
			end
		end)
	end
	l = X.pk(c, "boom")
	if l > 0 and info.stats and (X.boomD or 0) < 3 and rec.root then -- 💣 폭발
		X.boomD = (X.boomD or 0) + 1
		local pos = rec.root.Position
		X.ring(pos, 10, Color3.fromRGB(255, 122, 42), 0.3)
		for _, o in ipairs(X.mobsNear(pos, 10)) do
			if o.rec ~= rec then
				hurtMob(player, o.rec, math.max(1, math.floor(info.stats.atk * 0.8 * l + 0.5)), false, true)
			end
		end
		X.boomD = X.boomD - 1
	end
end

-- 레벨이 올랐을 때: 능력 카드 · 새 스킬 · 새 필살기 알림
function X.onLevelUp(player, info, lv0)
	local c = info.c
	X.offer(c)
	for _, s in ipairs(X.SKILLS[c.job]) do
		if lv0 < s.lv and c.lv >= s.lv then
			evFx:FireClient(player, "banner", { text = "✨ 새 스킬 「" .. s.n .. "」 " .. s.i })
		end
	end
	local t = X.ultTier(c.lv)
	if t > X.ultTier(lv0) then
		local u = X.ultOf(c.job, t)
		evFx:FireClient(player, "banner", { text = "🌟 새 필살기 「" .. u.n .. "」 " .. u.i, big = true })
	end
end

---------------------------------------------------------------- 몬스터 특수 공격 (빨간 표시를 보고 피하기)
X.SP = { slime = { cd = 7, min = 8, max = 26 }, goblin = { cd = 5, min = 12, max = 38 }, wolf = { cd = 7, min = 10, max = 30 } }
function X.special(rec, player, pp, dist)
	if rec.sp then
		rec.hum:MoveTo(rec.root.Position)
		return true
	end
	local sp = X.SP[rec.kind]
	local now = os.clock()
	if not sp then
		return false
	end
	if not rec.spT then
		rec.spT = now + 2 + math.random() * 3
		return false
	end
	if dist < sp.min or dist > sp.max or now < rec.spT then
		return false
	end
	rec.spT = now + sp.cd + math.random() * 3
	rec.sp = true
	local d = rec.d
	local from = rec.root.Position
	local spot = outsideVillage(pp)
	local function ok()
		return rec.state ~= "dead" and rec.root and rec.root.Parent and rec.hum.Health > 0
	end
	local function hitAt(center, r, mul)
		local p2, h2 = playerPos(player)
		if p2 and flat(p2).Magnitude > VILLAGE_R + 2 and flat(p2 - center).Magnitude <= r then
			X.hitPlayer(player, h2, rec, d.atk * mul)
		end
	end
	rec.hum:MoveTo(from)
	if rec.kind == "slime" then -- 펄쩍 뛰어 덮치기
		X.tele(spot, 6, 0.9)
		task.delay(0.9, function()
			rec.sp = nil
			if ok() then
				rec.root.CFrame = CFrame.new(spot.X, from.Y + 0.5, spot.Z)
				X.ring(spot, 6, Color3.fromRGB(120, 220, 120), 0.3)
				hitAt(spot, 6, 1.5)
			end
		end)
	elseif rec.kind == "goblin" then -- 돌 던지기
		X.tele(spot, 5, 1.0)
		local rock = fxPart({ Shape = Enum.PartType.Ball, Size = Vector3.new(1.6, 1.6, 1.6), Position = from + Vector3.new(0, 3, 0), Color = Color3.fromRGB(120, 110, 100), Material = Enum.Material.Slate, Name = "Rock" }, 1.05)
		TweenService:Create(rock, TweenInfo.new(1.0, Enum.EasingStyle.Linear), { Position = Vector3.new(spot.X, X.GY + 0.6, spot.Z) }):Play()
		task.delay(0.5, function()
			rec.sp = nil
		end)
		task.delay(1.0, function()
			X.ring(spot, 5, Color3.fromRGB(200, 180, 150), 0.25)
			if ok() then
				hitAt(spot, 5, 1.3)
			end
		end)
	else -- 늑대: 한 줄로 달려들기
		local dir = flat(pp - from)
		dir = dir.Magnitude > 0.1 and dir.Unit or Vector3.new(1, 0, 0)
		local len = math.min(dist + 8, 34)
		local dest = outsideVillage(from + dir * len)
		local mid = Vector3.new((from.X + dest.X) / 2, X.GY, (from.Z + dest.Z) / 2)
		local line = fxPart({ Size = Vector3.new(4, 0.25, len), CFrame = CFrame.lookAt(mid, Vector3.new(dest.X, X.GY, dest.Z)), Color = Color3.fromRGB(255, 60, 50), Material = Enum.Material.Neon, Transparency = 0.7, Name = "Warn" }, 0.7)
		TweenService:Create(line, TweenInfo.new(0.7, Enum.EasingStyle.Linear), { Transparency = 0.3 }):Play()
		task.delay(0.7, function()
			rec.sp = nil
			if ok() then
				local p2, h2 = playerPos(player)
				if p2 and flat(p2).Magnitude > VILLAGE_R + 2 then
					local to = flat(p2 - from)
					local along = math.clamp(to:Dot(dir), 0, len)
					if (to - dir * along).Magnitude <= 4.5 then
						X.hitPlayer(player, h2, rec, d.atk * 1.6)
					end
				end
				rec.root.CFrame = CFrame.lookAt(Vector3.new(dest.X, from.Y, dest.Z), Vector3.new(dest.X, from.Y, dest.Z) + dir)
			end
		end)
	end
	return true
end

---------------------------------------------------------------- 🥚 알 훔치기 · 🐾 펫
X.NEST = Vector3.new(math.cos(1.1) * 124, 0, math.sin(1.1) * 124)
X.EG = { carrier = nil, cd = 0, awake = false, wake = 0, fireT = 0, biteT = 0, pos = X.NEST + Vector3.new(7, 0, 3) }
function X.eggBuild()
	local m = Instance.new("Model")
	m.Name = "LOF_Nest"
	for i = 0, 7 do
		local a = i * math.pi / 4
		part({ Shape = Enum.PartType.Ball, Size = Vector3.new(2.6, 2.6, 2.6), Position = X.NEST + Vector3.new(math.cos(a) * 4.4, 0.9, math.sin(a) * 4.4), Color = Color3.fromRGB(107, 90, 72), Material = Enum.Material.Slate, Name = "NestRock" }).Parent = m
	end
	part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(0.6, 7.6, 7.6), CFrame = CFrame.new(X.NEST + Vector3.new(0, 0.5, 0)) * CFrame.Angles(0, 0, math.rad(90)), Color = Color3.fromRGB(201, 164, 74), Material = Enum.Material.Grass, Name = "Straw" }).Parent = m
	local egg = part({ Shape = Enum.PartType.Ball, Size = Vector3.new(2.6, 3.4, 2.6), Position = X.NEST + Vector3.new(0, 2.4, 0), Color = Color3.fromRGB(255, 233, 168), Material = Enum.Material.Neon, CanCollide = false, Name = "Egg" })
	egg.Parent = m
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.new(0, 200, 0, 40)
	bb.StudsOffset = Vector3.new(0, 5, 0)
	bb.AlwaysOnTop = false
	bb.MaxDistance = 160
	bb.Parent = egg
	local tl = Instance.new("TextLabel")
	tl.BackgroundTransparency = 1
	tl.Size = UDim2.new(1, 0, 1, 0)
	tl.Font = Enum.Font.SourceSansBold
	tl.TextSize = 24
	tl.TextColor3 = Color3.fromRGB(255, 233, 168)
	tl.TextStrokeTransparency = 0.2
	tl.Text = "🥚 용의 둥지"
	tl.Parent = bb
	m.Parent = workspace
	X.EG.egg = egg
	-- 어미 용 (움직이는 건 서버가 직접 옮김)
	local dm = Instance.new("Model")
	dm.Name = "어미 용"
	local red = Color3.fromRGB(208, 74, 58)
	local body = part({ Size = Vector3.new(5, 4.4, 9), CFrame = CFrame.new(X.EG.pos + Vector3.new(0, 3.4, 0)), Color = red, CanCollide = false, Name = "Body" })
	body.Parent = dm
	dm.PrimaryPart = body
	local function add(size, off, color, mat)
		local p = part({ Size = size, CFrame = body.CFrame * off, Color = color or red, Material = mat or Enum.Material.SmoothPlastic, CanCollide = false, Name = "DragonPart" })
		p.Parent = dm
		return p
	end
	add(Vector3.new(3.2, 3, 4), CFrame.new(0, 2.2, -5.6))
	add(Vector3.new(0.7, 0.7, 0.4), CFrame.new(-0.9, 2.8, -7.6), Color3.fromRGB(255, 230, 90), Enum.Material.Neon)
	add(Vector3.new(0.7, 0.7, 0.4), CFrame.new(0.9, 2.8, -7.6), Color3.fromRGB(255, 230, 90), Enum.Material.Neon)
	add(Vector3.new(8, 0.4, 5), CFrame.new(-5.6, 2.6, 0) * CFrame.Angles(0, 0, math.rad(-20)), Color3.fromRGB(150, 40, 40))
	add(Vector3.new(8, 0.4, 5), CFrame.new(5.6, 2.6, 0) * CFrame.Angles(0, 0, math.rad(20)), Color3.fromRGB(150, 40, 40))
	add(Vector3.new(1.8, 1.8, 7), CFrame.new(0, -0.4, 7.4), Color3.fromRGB(170, 55, 45))
	for _, sx in ipairs({ -1.8, 1.8 }) do
		for _, sz in ipairs({ -3, 3 }) do
			add(Vector3.new(1.4, 2.6, 1.4), CFrame.new(sx, -2.6, sz), Color3.fromRGB(170, 55, 45))
		end
	end
	dm.Parent = workspace
	X.EG.dragon = dm
end

function X.eggDrop(text)
	local e = X.EG
	local who = e.carrier
	e.carrier = nil
	e.awake = false
	e.cd = os.clock() + 6
	if e.held then
		e.held:Destroy()
		e.held = nil
	end
	if who and who.Parent and pdata[who] then
		X.walk(who, pdata[who])
		evFx:FireClient(who, "egg", { carry = false })
		evFx:FireClient(who, "say", { text = text })
	end
end

function X.hatch(player)
	local info = pdata[player]
	local c = info and info.c
	if not c then
		return
	end
	local r = math.random()
	local tier = r < 0.05 and 3 or r < 0.32 and 2 or 1
	local pool = X.EGG_POOL[tier]
	local k = pool[math.random(#pool)]
	local p = X.PETS[k]
	local gold = 40 * c.lv
	local text
	c.st.eg = c.st.eg + 1
	if not table.find(c.pets, k) then
		table.insert(c.pets, k)
		c.ps[k] = 1
		if not c.pet then
			c.pet = k
		end
		text = "🐣 알에서 새 펫 「" .. p.n .. "」이(가) 나왔음!\n" .. p.d .. " · 🎒 가방의 펫 칸에서 데려가기"
	elseif X.stars(c, k) < 5 then
		c.ps[k] = X.stars(c, k) + 1
		text = "🐣 「" .. p.n .. "」 별이 올랐음! " .. string.rep("★", c.ps[k]) .. "\n능력이 더 좋아짐"
	else
		gold = gold * 5
		text = "🐣 「" .. p.n .. "」은(는) 이미 ★★★★★ → 골드를 더 받음"
	end
	c.gold = c.gold + gold
	info.dirty = true
	X.offer(c)
	applyCharacter(player)
	sendState(player)
	evFx:FireClient(player, "banner", { text = ({ "🥚 알 훔치기 성공!", "💎 희귀한 알!", "🌟 영웅의 알!!" })[tier], big = tier > 1 })
	evFx:FireClient(player, "say", { text = text .. "\n+" .. gold .. "🪙", t = 5 })
	task.spawn(saveData, player)
end

function X.eggStep(dt)
	local e = X.EG
	if not e.egg or not e.dragon then
		return
	end
	local now = os.clock()
	local here = not e.carrier and now >= e.cd
	e.egg.Transparency = here and 0 or 1
	if here then
		for _, player in ipairs(Players:GetPlayers()) do
			local info, _, hrp = X.alive(player)
			if info and flat(hrp.Position - X.NEST).Magnitude < 7 then
				e.carrier = player
				e.awake = true
				e.wake = now + 1.4 -- 어미 용이 깨어나는 동안 달아날 틈
				e.fireT = now + 3
				local held = Instance.new("Part")
				held.Shape = Enum.PartType.Ball
				held.Size = Vector3.new(2, 2.6, 2)
				held.Color = Color3.fromRGB(255, 233, 168)
				held.Material = Enum.Material.Neon
				held.CanCollide = false
				held.Massless = true
				held.Name = "LOF_Egg"
				held.CFrame = hrp.CFrame * CFrame.new(0, 4.6, 0)
				local w = Instance.new("WeldConstraint")
				w.Part0 = hrp
				w.Part1 = held
				w.Parent = held
				held.Parent = player.Character
				e.held = held
				X.walk(player, info)
				evFx:FireClient(player, "egg", { carry = true })
				evFx:FireClient(player, "banner", { text = "🥚 알을 훔쳤다! 달려!" })
				evFx:FireClient(player, "say", { text = "어미 용이 쫓아옴! 마을 안까지 달아나기", t = 3 })
				for _, other in ipairs(Players:GetPlayers()) do
					if other ~= player and pdata[other] and pdata[other].c then
						evFx:FireClient(other, "say", { text = "🥚 " .. player.Name .. " 이(가) 알을 훔쳤음! 어미 용을 막아 주기" })
					end
				end
				break
			end
		end
	end
	local target = nil
	if e.carrier then
		local info, hum, hrp = nil, nil, nil
		if e.carrier.Parent then
			info, hum, hrp = X.alive(e.carrier)
		end
		if not info then
			X.eggDrop("💫 알을 떨어뜨렸음… 알은 둥지로 돌아감")
		elseif flat(hrp.Position).Magnitude < VILLAGE_R - 2 then
			local who = e.carrier
			e.carrier = nil
			e.awake = false
			e.cd = now + 75
			if e.held then
				e.held:Destroy()
				e.held = nil
			end
			X.walk(who, pdata[who])
			evFx:FireClient(who, "egg", { carry = false })
			X.hatch(who)
		else
			target = hrp.Position
			-- 어미 용: 물기 · 불덩이
			local d = flat(target - e.pos).Magnitude
			if now >= e.wake then
				if d < 6 and now >= e.biteT then
					e.biteT = now + 1.2
					X.hitPlayer(e.carrier, hum, nil, 15 * 1.5)
				end
				if now >= e.fireT and d > 6 and d < 52 then
					e.fireT = now + 2.3
					local spot = Vector3.new(target.X, 0, target.Z)
					local who = e.carrier
					X.tele(spot, 5, 1.1)
					local fb = fxPart({ Shape = Enum.PartType.Ball, Size = Vector3.new(2.2, 2.2, 2.2), Position = e.pos + Vector3.new(0, 6, 0), Color = Color3.fromRGB(255, 122, 42), Material = Enum.Material.Neon, Name = "Fireball" }, 1.15)
					TweenService:Create(fb, TweenInfo.new(1.1, Enum.EasingStyle.Linear), { Position = spot + Vector3.new(0, 1, 0) }):Play()
					task.delay(1.1, function()
						X.ring(spot, 5, Color3.fromRGB(255, 122, 42), 0.3)
						local p2, h2 = playerPos(who)
						if p2 and flat(p2).Magnitude > VILLAGE_R and flat(p2 - spot).Magnitude <= 5 then
							X.hitPlayer(who, h2, nil, 15 * 1.2)
						end
					end)
				end
			end
		end
	end
	-- 어미 용 움직임: 깨어 있으면 알 도둑을 쫓고, 아니면 둥지 옆으로 돌아감
	local goal = target or (X.NEST + Vector3.new(7, 0, 3))
	local spd = target and (now >= e.wake and 12 or 0) or 16
	local to = flat(goal - e.pos)
	local d = to.Magnitude
	if spd > 0 and d > (target and 3.5 or 0.6) then
		local step = math.min(spd * dt, d)
		local np = e.pos + to.Unit * step
		local f = flat(np)
		if f.Magnitude < VILLAGE_R + 6 then
			f = f.Unit * (VILLAGE_R + 6)
		end
		e.pos = Vector3.new(f.X, 0, f.Z)
		local at = e.pos + Vector3.new(0, 3.4 + (target and 2 or 0), 0)
		e.dragon:PivotTo(CFrame.lookAt(at, at + to.Unit))
	end
end

-- 캐릭터 옆에 펫을 붙임 (applyCharacter 끝에서 부름)
function X.dress(char, c)
	local hrp = char:FindFirstChild("HumanoidRootPart")
	local p = c.pet and X.PETS[c.pet]
	if not hrp or not p then
		return
	end
	local body = attach(char, hrp, Vector3.new(1.6, 1.6, 1.6), CFrame.new(2.6, 1.4, 1.4), X.PET_COLOR[c.pet] or Color3.fromRGB(255, 255, 255), Enum.Material.SmoothPlastic)
	body.Shape = Enum.PartType.Ball
	body.Name = "LOF_Pet"
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.new(0, 60, 0, 60)
	bb.StudsOffset = Vector3.new(0, 1.6, 0)
	bb.MaxDistance = 80
	bb.Parent = body
	local tl = Instance.new("TextLabel")
	tl.BackgroundTransparency = 1
	tl.Size = UDim2.new(1, 0, 1, 0)
	tl.TextSize = 34
	tl.Font = Enum.Font.SourceSansBold
	tl.Text = p.i
	tl.Parent = bb
end

---------------------------------------------------------------- 🏁 3분 사냥 대결 (같은 서버의 모두가 함께)
function X.raceList()
	local l = {}
	for player, n in pairs(X.race.score) do
		if player.Parent then
			table.insert(l, { p = player, name = player.Name, n = n })
		end
	end
	table.sort(l, function(a, b)
		if a.n ~= b.n then
			return a.n > b.n
		end
		return a.name < b.name
	end)
	return l
end
function X.raceSend(final)
	local l = X.raceList()
	local out = {}
	for _, o in ipairs(l) do
		table.insert(out, { name = o.name, n = o.n })
	end
	local left = math.max(0, math.ceil(X.race.endT - os.clock()))
	for _, player in ipairs(Players:GetPlayers()) do
		if pdata[player] and pdata[player].c then
			evFx:FireClient(player, "race", { left = left, list = out, done = final == true, me = X.race.score[player] or 0 })
		end
	end
	return l
end
function X.raceStep()
	local r = X.race
	if not r then
		return
	end
	if os.clock() < r.endT then
		X.raceSend(false)
		return
	end
	local l = X.raceSend(true)
	local solo = #l < 2
	for i, o in ipairs(l) do
		local info = pdata[o.p]
		local c = info and info.c
		if c then
			local win = i == 1
			local g = c.lv * (solo and 20 or win and 80 or 30)
			local best = o.n > c.st.cr
			if best then
				c.st.cr = o.n
			end
			c.gold = c.gold + g
			info.dirty = true
			local head = solo and (best and ("🏁 새 기록! " .. o.n .. "점") or ("🏁 " .. o.n .. "점")) or win and "🏆 사냥 대결 우승!" or "🏁 대결 끝!"
			local rows = {}
			for k, q in ipairs(l) do
				table.insert(rows, k .. "등 " .. q.name .. " " .. q.n .. "점")
			end
			evFx:FireClient(o.p, "banner", { text = head, big = win and not solo })
			evFx:FireClient(o.p, "say", { text = (solo and "" or table.concat(rows, " · ") .. "\n") .. "+" .. g .. "🪙", t = 5 })
			sendState(o.p)
		end
	end
	X.race = nil
	X.raceDone = os.clock()
end

X.evPlay.OnServerEvent:Connect(function(player, act, arg)
	local info = pdata[player]
	local c = info and info.c
	if not c or type(act) ~= "string" then
		return
	end
	if act == "race" then
		if X.race or os.clock() - (X.raceDone or -99) < 4 then
			return
		end
		X.race = { endT = os.clock() + 180, score = {} }
		for _, p in ipairs(Players:GetPlayers()) do
			if pdata[p] and pdata[p].c then
				X.race.score[p] = 0
				evFx:FireClient(p, "banner", { text = "🏁 3분 사냥 대결 시작!" })
				evFx:FireClient(p, "say", { text = player.Name .. " 이(가) 대결을 열었음 · 3분 동안 몬스터를 더 많이 잡기 (★ 정예는 3점)", t = 4 })
			end
		end
		X.raceSend(false)
	elseif act == "pet" then
		if arg == nil or arg == false then
			c.pet = nil
		elseif type(arg) == "string" and table.find(c.pets, arg) then
			c.pet = arg
		else
			return
		end
		info.dirty = true
		applyCharacter(player)
		sendState(player)
	end
end)

---------------------------------------------------------------- 계속 도는 일 (불꽃 고리 · 펫 공격 · 알 · 대결)
function X.loop()
	local DT = 0.1
	local acc = 0
	while true do
		task.wait(DT)
		X.eggStep(DT)
		acc = acc + DT
		if acc >= 1 then
			acc = 0
			X.raceStep()
			X.wbStep()
			local now = os.clock()
			for _, rec in ipairs(mobs) do -- ☠️ 독
				local ps = rec.psn
				if ps then
					if now >= ps.t or rec.state == "dead" or not ps.by.Parent or not pdata[ps.by] then
						rec.psn = nil
					elseif rec.root and rec.root.Parent and rec.hum.Health > 0 then
						hurtMob(ps.by, rec, math.max(1, math.floor(ps.d + 0.5)), false, true)
					end
				end
			end
			for _, player in ipairs(Players:GetPlayers()) do
				local info, _, hrp = X.alive(player)
				if info then
					local c = info.c
					local l = X.pk(c, "fire")
					if l > 0 and now >= (info.fireT or 0) then
						info.fireT = now + 2
						local list = X.mobsNear(hrp.Position, 10)
						if #list > 0 then
							X.ring(hrp.Position, 10, Color3.fromRGB(255, 122, 42), 0.35)
							for _, o in ipairs(list) do
								hurtMob(player, o.rec, math.max(1, math.floor(info.stats.atk * 0.3 * l + 0.5)), false, true)
							end
						end
					end
					l = X.pk(c, "regen")
					local hum2 = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
					if l > 0 and hum2 and hum2.Health > 0 and hum2.Health < hum2.MaxHealth then
						hum2.Health = math.min(hum2.MaxHealth, hum2.Health + hum2.MaxHealth * 0.004 * l)
					end
					l = X.pk(c, "meteor")
					if l > 0 and now >= (info.metT or 0) then
						local o = X.mobsNear(hrp.Position, 30)[1]
						if o then
							info.metT = now + 6
							local spot = o.rec.root.Position
							local ball = fxPart({ Shape = Enum.PartType.Ball, Size = Vector3.new(3, 3, 3), Position = spot + Vector3.new(6, 40, 0), Color = Color3.fromRGB(255, 176, 74), Material = Enum.Material.Neon, Name = "Meteor" }, 0.3)
							TweenService:Create(ball, TweenInfo.new(0.25, Enum.EasingStyle.Linear), { Position = spot }):Play()
							X.ring(spot, 8, Color3.fromRGB(255, 176, 74), 0.4)
							for _, q in ipairs(X.mobsNear(spot, 8)) do
								hurtMob(player, q.rec, math.max(1, math.floor(info.stats.atk * 2 * l + 0.5)), false, true)
							end
						end
					end
					l = X.pk(c, "orb")
					if l > 0 then -- 구슬이 도는 띠(4~9스터드) 안의 적이 맞음
						for _, q in ipairs(X.mobsNear(hrp.Position, 9)) do
							if q.d >= 2.5 and math.random() < math.min(1, 0.35 * l) then
								hurtMob(player, q.rec, math.max(1, math.floor(info.stats.atk * 0.5 + 0.5)), false, true)
							end
						end
					end
					l = X.pk(c, "pet")
					if l > 0 and c.pet and now >= (info.petT or 0) then
						local o = X.mobsNear(hrp.Position, 24)[1]
						if o then
							info.petT = now + 3
							X.bolt(hrp.Position + Vector3.new(2.6, 1.4, 1.4), o.rec.root.Position, Color3.fromRGB(127, 224, 255))
							hurtMob(player, o.rec, math.max(1, math.floor(info.stats.atk * 0.6 * l + 0.5)), false, true)
						end
					end
				end
			end
		end
	end
end

---------------------------------------------------------------- ⛰️ 언덕·절벽·연못·명소 (웹 v1.4의 지형을 블록으로)
X.HILLS = {}
function X.outHill(v) -- 언덕·탑 안이면 바깥으로 밀어냄 (몬스터가 바위 속에서 나오지 않게)
	for _, o in ipairs(X.HILLS) do
		local dx, dz = v.X - o.x, v.Z - o.z
		local d = math.sqrt(dx * dx + dz * dz)
		if d < o.r + 4 then
			if d < 0.01 then
				dx, dz, d = 1, 0, 1
			end
			v = Vector3.new(o.x + dx / d * (o.r + 4), v.Y, o.z + dz / d * (o.r + 4))
		end
	end
	return v
end
function X.terrain()
	local world = workspace:FindFirstChild("LOF_World") or workspace
	local f = Instance.new("Folder")
	f.Name = "LOF_Terrain"
	f.Parent = world
	local tr = Random.new(20261227)
	local taken = { { x = X.NEST.X, z = X.NEST.Z, r = 22 }, { x = SHOP_POS.X, z = SHOP_POS.Z, r = 10 } }
	local function free(x, z, r)
		local d = math.sqrt(x * x + z * z)
		if d < VILLAGE_R + 24 + r or d > WORLD_R - 14 - r then
			return false
		end
		if math.abs(x) < 12 + r or math.abs(z) < 12 + r then
			return false -- 네 방향 길은 비워 둠
		end
		for _, o in ipairs(taken) do
			if math.sqrt((x - o.x) ^ 2 + (z - o.z) ^ 2) < r + o.r + 6 then
				return false
			end
		end
		return true
	end
	local function pick(r)
		for _ = 1, 80 do
			local a = tr:NextNumber() * math.pi * 2
			local d = VILLAGE_R + 24 + r + tr:NextNumber() * (WORLD_R - VILLAGE_R - 40 - 2 * r)
			local x, z = math.cos(a) * d, math.sin(a) * d
			if free(x, z, r) then
				table.insert(taken, { x = x, z = z, r = r })
				return x, z
			end
		end
		return nil
	end
	local function cyl(x, y, z, r, h, color, material, name)
		local p = part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(h, r * 2, r * 2), CFrame = CFrame.new(x, y + h / 2, z) * CFrame.Angles(0, 0, math.rad(90)), Color = color, Material = material, Name = name })
		p.Parent = f
		return p
	end
	local function blk(cf, size, color, material, name)
		local p = part({ Size = size, CFrame = cf, Color = color, Material = material or Enum.Material.SmoothPlastic, Name = name or "Block" })
		p.Parent = f
		return p
	end
	local ROCK, GRASS, WOOD = Color3.fromRGB(96, 92, 104), Color3.fromRGB(79, 154, 70), Color3.fromRGB(122, 90, 54)
	local function tree(x, y, z, sc)
		blk(CFrame.new(x, y + 2.2 * sc, z), Vector3.new(1.2 * sc, 4.4 * sc, 1.2 * sc), WOOD, Enum.Material.Wood, "Trunk")
		for i = 0, 2 do
			local b = part({ Shape = Enum.PartType.Ball, Size = Vector3.new(1, 1, 1) * (6.4 - i * 1.5) * sc, Position = Vector3.new(x, y + (5.4 + i * 2.6) * sc, z), Color = Color3.fromRGB(47, 122, 58), Material = Enum.Material.Grass, Name = "Leaves", CanCollide = false })
			b.Parent = f
		end
	end
	-- 언덕 7개: 2단 바위 + 풀 덮인 꼭대기 + 나무
	local n = 0
	for _ = 1, 7 do
		local r = 13 + tr:NextNumber() * 11
		local x, z = pick(r + 2)
		if x then
			n = n + 1
			table.insert(X.HILLS, { x = x, z = z, r = r })
			local h = 10 + tr:NextNumber() * 11
			cyl(x, 0, z, r, h * 0.55, ROCK, Enum.Material.Slate, "Hill")
			cyl(x, h * 0.55, z, r * 0.96, 0.6, GRASS, Enum.Material.Grass, "HillGrass")
			cyl(x, h * 0.55, z, r * 0.66, h * 0.45, ROCK, Enum.Material.Slate, "Hill")
			cyl(x, h, z, r * 0.64, 0.6, GRASS, Enum.Material.Grass, "HillGrass")
			tree(x + (tr:NextNumber() - 0.5) * r * 0.4, h + 0.6, z + (tr:NextNumber() - 0.5) * r * 0.4, 1 + tr:NextNumber() * 0.5)
		end
	end
	-- 가장자리 절벽 (2단)
	local R0 = WORLD_R + 16
	for k = 0, 47 do
		local a = k / 48 * math.pi * 2
		local h1 = 12 + tr:NextNumber() * 6
		local h2 = h1 + 10 + tr:NextNumber() * 8
		local cf = CFrame.lookAt(Vector3.new(math.cos(a) * R0, 0, math.sin(a) * R0), Vector3.new(0, 0, 0))
		blk(cf * CFrame.new(0, h1 / 2, 0), Vector3.new(R0 * 0.14 + 4, h1, 18), ROCK, Enum.Material.Slate, "Cliff")
		blk(cf * CFrame.new(0, h1 + 0.3, 0), Vector3.new(R0 * 0.14 + 4, 0.6, 18), GRASS, Enum.Material.Grass, "CliffGrass")
		blk(cf * CFrame.new(0, h2 / 2, 16), Vector3.new(R0 * 0.16 + 6, h2, 18), ROCK, Enum.Material.Slate, "Cliff")
		blk(cf * CFrame.new(0, h2 + 0.3, 16), Vector3.new(R0 * 0.16 + 6, 0.6, 18), GRASS, Enum.Material.Grass, "CliffGrass")
	end
	-- 연못 3곳 (얕은 물: 지나갈 수 있음)
	for _ = 1, 3 do
		local r = 13 + tr:NextNumber() * 8
		local x, z = pick(r)
		if x then
			local w = cyl(x, 0.12, z, r, 0.3, Color3.fromRGB(90, 170, 235), Enum.Material.Glass, "Pond")
			w.CanCollide = false
			w.Transparency = 0.25
			for i = 1, 4 do
				local a = tr:NextNumber() * math.pi * 2
				local d = tr:NextNumber() * r * 0.6
				local l = cyl(x + math.cos(a) * d, 0.42, z + math.sin(a) * d, 1.4, 0.15, Color3.fromRGB(70, 150, 70), Enum.Material.Grass, "Lily")
				l.CanCollide = false
			end
		end
	end
	-- 망루 2곳: 돌탑 + 성벽 + 깃발
	for q = 1, 2 do
		local x, z = pick(16)
		if x then
			local base = CFrame.new(x, 0, z) * CFrame.Angles(0, tr:NextNumber() * math.pi * 2, 0)
			table.insert(X.HILLS, { x = x, z = z, r = 6 })
			cyl(x, 0, z, 5, 18, Color3.fromRGB(150, 150, 165), Enum.Material.Brick, "Tower")
			cyl(x, 18, z, 6, 1.2, Color3.fromRGB(120, 120, 135), Enum.Material.Slate, "TowerTop")
			for i = 0, 7 do
				local a = i / 8 * math.pi * 2
				blk(CFrame.new(x + math.cos(a) * 5.2, 20.2, z + math.sin(a) * 5.2) * CFrame.Angles(0, -a, 0), Vector3.new(1.6, 2, 2.2), Color3.fromRGB(120, 120, 135), Enum.Material.Slate, "Merlon")
			end
			for _, sx in ipairs({ -1, 1 }) do
				blk(base * CFrame.new(sx * 13, 4, 0), Vector3.new(16, 8, 3), Color3.fromRGB(140, 140, 155), Enum.Material.Brick, "Wall")
				for i = -2, 2 do
					blk(base * CFrame.new(sx * 13 + i * 3.2, 9, 0), Vector3.new(1.8, 2, 3), Color3.fromRGB(120, 120, 135), Enum.Material.Slate, "Merlon")
				end
				blk(base * CFrame.new(sx * 21.5, 7, 0), Vector3.new(0.5, 14, 0.5), WOOD, Enum.Material.Wood, "Pole")
				local fl = blk(base * CFrame.new(sx * 21.5 + 2, 12.2, 0), Vector3.new(4, 2.6, 0.2), q == 1 and Color3.fromRGB(200, 60, 60) or Color3.fromRGB(70, 110, 220), Enum.Material.Fabric, "Flag")
				fl.CanCollide = false
			end
		end
	end
	-- 야영지 2곳: 천막 3개 + 모닥불
	for _ = 1, 2 do
		local x, z = pick(14)
		if x then
			for i = 0, 2 do
				local a = i * 2.1 + 0.4
				local cf = CFrame.lookAt(Vector3.new(x + math.cos(a) * 9, 3, z + math.sin(a) * 9), Vector3.new(x, 3, z))
				for _, sx in ipairs({ -1, 1 }) do
					local w = Instance.new("WedgePart")
					w.Anchored = true
					w.Size = Vector3.new(8, 6, 4)
					w.Color = i % 2 == 0 and Color3.fromRGB(200, 170, 120) or Color3.fromRGB(190, 110, 80)
					w.Material = Enum.Material.Fabric
					w.Name = "Tent"
					w.CFrame = cf * CFrame.new(sx * 2, 0, 0) * CFrame.Angles(0, sx > 0 and math.rad(-90) or math.rad(90), 0)
					w.Parent = f
				end
			end
			local fire = part({ Shape = Enum.PartType.Ball, Size = Vector3.new(2.2, 2.2, 2.2), Position = Vector3.new(x, 1.3, z), Color = Color3.fromRGB(255, 150, 60), Material = Enum.Material.Neon, Name = "Campfire", CanCollide = false })
			fire.Parent = f
			local pl = Instance.new("PointLight")
			pl.Color = Color3.fromRGB(255, 160, 80)
			pl.Range = 26
			pl.Brightness = 2
			pl.Parent = fire
			for i = 0, 4 do
				blk(CFrame.new(x + math.cos(i * 1.257) * 1.2, 0.35, z + math.sin(i * 1.257) * 1.2) * CFrame.Angles(0, -i * 1.257, 0), Vector3.new(2.6, 0.6, 0.6), WOOD, Enum.Material.Wood, "Log")
			end
		end
	end
	return n
end

---------------------------------------------------------------- 🐲 월드 보스 침공 (5분마다, 같은 서버의 모두가 함께)
X.WBS = { every = 300, stay = 150, rec = nil, slot = math.floor(os.time() / 300) }
function X.wbRemove(rec)
	local k = table.find(mobs, rec)
	if k then
		table.remove(mobs, k)
	end
	if X.WBS.rec == rec then
		X.WBS.rec = nil
	end
end
function X.wbSpawn()
	local n, sum = 0, 0
	for _, player in ipairs(Players:GetPlayers()) do
		local info = pdata[player]
		if info and info.c then
			n = n + 1
			sum = sum + info.c.lv
		end
	end
	if n == 0 or sum / n < 3 or X.race then
		return false
	end
	local lv = math.max(5, math.floor(sum / n + 0.5))
	local d = table.clone(MOBS.wolf)
	d.name = "🐲 침공한 용"
	d.lv = lv
	d.hp = math.floor((30 + 13 * lv) * 40 * 0.55)
	d.atk = math.floor((4 + 1.9 * lv) * 1.5 + 0.5)
	d.exp = math.floor(expNeed(lv) / (10 + lv * 0.03)) * 35
	d.gold = (4 + 3 * lv) * 35
	d.reach = MOBS.wolf.reach * 2.4
	d.aggro = 70
	local a = math.random() * math.pi * 2
	local rec = { kind = "wolf", d = d, elite = true, wb = true, hitters = {}, home = X.outHill(Vector3.new(math.cos(a) * 130, 0, math.sin(a) * 130)), endT = os.clock() + X.WBS.stay }
	table.insert(mobs, rec)
	spawnMob(rec)
	pcall(function()
		rec.model:ScaleTo(3.2)
		rec.hum.HipHeight = rec.hum.HipHeight * 2.2
	end)
	for _, ch in ipairs(rec.model:GetDescendants()) do
		if ch:IsA("BasePart") and ch.Name ~= "HumanoidRootPart" then
			ch.Color = Color3.fromRGB(176, 42, 58)
		end
	end
	X.WBS.rec = rec
	for _, player in ipairs(Players:GetPlayers()) do
		if pdata[player] and pdata[player].c then
			evFx:FireClient(player, "banner", { text = "🐲 월드 보스 침공!", big = true })
			evFx:FireClient(player, "say", { text = "마을 밖에 큰 용이 내려왔음! (노란 화살표를 따라가기)\n한 번이라도 때리면 잡혔을 때 모두 알을 받음 · " .. X.WBS.stay .. "초", t = 5 })
		end
	end
	return true
end
function X.wbDead(rec)
	X.wbRemove(rec)
	for player in pairs(rec.hitters) do
		local info = player.Parent and pdata[player]
		if info and info.c then
			local g = 150 * info.c.lv
			info.c.gold = info.c.gold + g
			info.c.st.wb = (info.c.st.wb or 0) + 1
			info.dirty = true
			evFx:FireClient(player, "banner", { text = "🐲 월드 보스 처치!", big = true })
			task.delay(1.2, function()
				if pdata[player] == info and info.c then
					X.hatch(player)
				end
			end)
		end
	end
end
function X.wbStep()
	local W = X.WBS
	local rec = W.rec
	if rec then
		if rec.state == "dead" then
			X.wbRemove(rec)
		elseif os.clock() >= rec.endT then -- 시간이 다 되면 날아가 버림
			rec.state = "dead"
			if rec.model then
				mobByModel[rec.model] = nil
				rec.model:Destroy()
			end
			X.wbRemove(rec)
			for _, player in ipairs(Players:GetPlayers()) do
				if pdata[player] and pdata[player].c then
					evFx:FireClient(player, "say", { text = "🐲 침공한 용이 날아가 버렸음…" })
				end
			end
		end
		return
	end
	local slot = math.floor(os.time() / W.every)
	if slot ~= W.slot then
		if X.wbSpawn() then
			W.slot = slot
		end
	end
end

-- 화면에 보낼 내용에 새 칸을 더함
function X.stateExtra(player, info, c, t)
	local cdMul = 1 - 0.08 * X.pk(c, "cd")
	t.skills = {}
	for _, s in ipairs(X.skillsOf(c)) do
		table.insert(t.skills, { n = s.n, i = s.i, cd = s.cd * cdMul, ult = s.ult ~= nil })
	end
	t.nextSkill = ""
	for _, s in ipairs(X.SKILLS[c.job]) do
		if s.lv > c.lv then
			t.nextSkill = "다음 스킬: Lv." .. s.lv .. " " .. s.i .. " " .. s.n
			break
		end
	end
	if t.nextSkill == "" and X.ultTier(c.lv) < 17 then
		local nt = X.ultTier(c.lv) + 1
		local u = X.ultOf(c.job, nt)
		t.nextSkill = "다음 필살기: Lv." .. u.lv .. " " .. u.i .. " " .. u.n
	end
	t.pa = X.perkAvail(c)
	if c.pc then
		t.pc = {}
		for _, id in ipairs(c.pc) do
			local p = X.PERK[id]
			local l = X.pk(c, id)
			table.insert(t.pc, { id = id, i = p.i, n = p.n, d = p.d(l + 1), lv = l, max = p.max, r = p.r or 0, rn = X.RARE[(p.r or 0) + 1].n })
		end
	end
	t.perks = {}
	for _, p in ipairs(X.PERKS) do
		local l = X.pk(c, p.id)
		if l > 0 then
			table.insert(t.perks, p.i .. " " .. p.n .. " Lv." .. l)
		end
	end
	t.pets = {}
	for _, k in ipairs(c.pets) do
		local p = X.PETS[k]
		table.insert(t.pets, { k = k, n = p.n, i = p.i, d = p.d, stars = X.stars(c, k), on = c.pet == k })
	end
	t.reroll = 20 * c.lv
	t.cards = #X.PERKS
	t.orb = X.pk(c, "orb")
	t.shield = X.pk(c, "shield") > 0
	t.kills = c.st.k
	t.eggs = c.st.eg
	t.best = c.st.cr
	t.carry = X.EG.carrier == player
	t.nest = { x = X.NEST.X, z = X.NEST.Z }
	-- 로블록스 순위표 (오른쪽 위)
	local ls = player:FindFirstChild("leaderstats")
	if not ls then
		ls = Instance.new("Folder")
		ls.Name = "leaderstats"
		local a = Instance.new("IntValue")
		a.Name = "레벨"
		a.Parent = ls
		local b = Instance.new("IntValue")
		b.Name = "처치"
		b.Parent = ls
		ls.Parent = player
	end
	local a, b = ls:FindFirstChild("레벨"), ls:FindFirstChild("처치")
	if a then
		a.Value = c.lv
	end
	if b then
		b.Value = c.st.k
	end
end

local function mobLoop()
	local STEP = 0.25
	while true do
		task.wait(STEP)
		for _, rec in ipairs(mobs) do
			if rec.state ~= "dead" and rec.root and rec.root.Parent and rec.hum.Health > 0 and rec.stun and os.clock() < rec.stun then
				rec.hum:MoveTo(rec.root.Position) -- 기절: 잠깐 못 움직임
			elseif rec.state ~= "dead" and rec.root and rec.root.Parent and rec.hum.Health > 0 then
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
						if X.special(rec, rec.target, pp, dist) then
							-- 특수 공격 중
						elseif dist > d.reach then
							rec.hum:MoveTo(outsideVillage(pp))
						else
							rec.hum:MoveTo(pos)
							if os.clock() - rec.atkT >= 1.2 then
								rec.atkT = os.clock()
								X.hitPlayer(rec.target, phum, rec, d.atk)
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
	X.loadExtra(info.c, nil)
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
	if X.EG.carrier == player then
		X.eggDrop("")
	end
	if X.race then
		X.race.score[player] = nil
	end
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
X.terrain()
spawnAllMobs()
X.eggBuild()
task.spawn(mobLoop)
task.spawn(X.loop)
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
