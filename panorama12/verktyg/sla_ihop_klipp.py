#!/usr/bin/env python3
# Lägger ihop rörelser (klipp) från flera GLB-filer med samma skelett till en fil. Bara rörelserna läggs till, resten kommer ur den första filen.
#   python3 -I sla_ihop_klipp.py <ut.glb> <första.glb> <nästa.glb> [<fler.glb> …]
# Avbryter om skeletten skiljer sig (namn, ordning eller vilolägen) eller om två klipp heter likadant.
import json, struct, sys

def las(fil):
    b = open(fil, 'rb').read(); m, v, langd = struct.unpack('<III', b[:12])
    if m != 0x46546C67 or v != 2 or langd != len(b): sys.exit(f'{fil}: inte en hel GLB-fil (version 2)')
    n, _ = struct.unpack('<II', b[12:20]); j = json.loads(b[20:20 + n]); p = 20 + n; bin_ = b''
    if p < len(b): l, t = struct.unpack('<II', b[p:p + 8]); bin_ = b[p + 8:p + 8 + l] if t == 0x004E4942 else b''
    if len(j.get('buffers', [])) > 1 or any('uri' in x for x in j.get('buffers', [])): sys.exit(f'{fil}: datan måste ligga inne i filen, i ett stycke')
    return j, bin_[:j['buffers'][0]['byteLength']] if j.get('buffers') else b''

def skelett(j):
    rund = lambda x: [round(v, 5) for v in x] if x else None
    return [(n.get('name'), n.get('children'), rund(n.get('translation')), rund(n.get('rotation')), rund(n.get('scale'))) for n in j['nodes']]

def lagg_till(j, bas, k, extra, fil):
    if skelett(j) != skelett(k):
        skiljer = [a[0] for a, b in zip(skelett(j), skelett(k)) if a != b][:5]; sys.exit(f'{fil}: skelettet är inte detsamma ({len(j["nodes"])} mot {len(k["nodes"])} leder, skiljer: {skiljer})')
    har = {a['name'] for a in j.get('animations', [])}; dubbla = [a['name'] for a in k.get('animations', []) if a['name'] in har]
    if dubbla: sys.exit(f'{fil}: klippen finns redan: {dubbla}')
    bas += b'\0' * (-len(bas) % 4); start, vy0, acc0 = len(bas), len(j['bufferViews']), len(j['accessors'])
    for v in k['bufferViews']: j['bufferViews'].append({**v, 'buffer': 0, 'byteOffset': v.get('byteOffset', 0) + start})
    for a in k['accessors']: j['accessors'].append({**a, **({'bufferView': a['bufferView'] + vy0} if 'bufferView' in a else {})})
    for a in k.get('animations', []): j.setdefault('animations', []).append({**a, 'samplers': [{**s, 'input': s['input'] + acc0, 'output': s['output'] + acc0} for s in a['samplers']]})
    return bas + extra

if len(sys.argv) < 4: sys.exit(__doc__ or 'python3 -I sla_ihop_klipp.py <ut.glb> <första.glb> <nästa.glb> …')
ut, forsta, resten = sys.argv[1], sys.argv[2], sys.argv[3:]
j, data = las(forsta)
for f in resten: k, extra = las(f); data = lagg_till(j, data, k, extra, f)
data += b'\0' * (-len(data) % 4); j['buffers'] = [{'byteLength': len(data)}]
t = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
open(ut, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(data)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(data), 0x004E4942) + data)
print(f'{ut.split("/")[-1]}: {len(j["animations"])} klipp, {28 + len(t) + len(data)} byte')
