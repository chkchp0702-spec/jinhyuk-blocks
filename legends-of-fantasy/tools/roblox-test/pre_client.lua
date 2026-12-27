-- 클라이언트 시험 준비: 내 플레이어와 서버가 만든 통신 폴더
CLIENT_OF = NEW_PLAYER("jinhyuk", 101); PLAYERS.LocalPlayer = CLIENT_OF
do local f = Instance.new("Folder"); f.Name = "LOF"; for _, n in ipairs(REMOTE_NAMES) do local e = Instance.new("RemoteEvent"); e.Name = n; e.Parent = f end; f.Parent = game:GetService("ReplicatedStorage") end
