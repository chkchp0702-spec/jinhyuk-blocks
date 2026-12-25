# Server.lua + Client.lua → LegendsOfFantasy.rbxlx (로블록스 스튜디오에서 바로 여는 게임 파일)
# 쓰는 법: python3 build.py
import os, xml.dom.minidom
D = os.path.dirname(os.path.abspath(__file__))
def src(name):
    s = open(os.path.join(D, name), encoding='utf-8').read()
    assert ']]>' not in s
    return s
n = [0]
def item(cls, name, inner='', source=None):
    n[0] += 1
    props = '<string name="Name">%s</string>' % name
    if source is not None:
        props += '<bool name="Disabled">false</bool><ProtectedString name="Source"><![CDATA[%s]]></ProtectedString>' % source
    return '<Item class="%s" referent="RBX%d"><Properties>%s</Properties>%s</Item>\n' % (cls, n[0], props, inner)
body = (item('Workspace', 'Workspace') + item('Lighting', 'Lighting') + item('ReplicatedStorage', 'ReplicatedStorage')
        + item('ServerScriptService', 'ServerScriptService', item('Script', 'LOF_Server', source=src('Server.lua')))
        + item('StarterPlayer', 'StarterPlayer', item('StarterPlayerScripts', 'StarterPlayerScripts', item('LocalScript', 'LOF_Client', source=src('Client.lua')))))
out = ('<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" '
       'xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">\n<External>null</External>\n<External>nil</External>\n' + body + '</roblox>\n')
xml.dom.minidom.parseString(out.encode('utf-8'))  # 문법 확인
p = os.path.join(D, 'LegendsOfFantasy.rbxlx')
open(p, 'w', encoding='utf-8', newline='\n').write(out)
print('ok', p, len(out))
