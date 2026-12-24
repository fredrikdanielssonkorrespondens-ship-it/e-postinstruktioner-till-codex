# Gör exempel/lada.glb: en trälåda på 1,0 x 0,6 x 0,6 meter som klarar hela kontrollen i standard.js.
# Allt räknas fram här (inga hämtade bilder), så filen är fri att använda. Körs med: python3 gor_exempel.py
import json, struct, io, math, random, os
from PIL import Image, ImageFilter

N = 256; random.seed(7)
# höjdkarta: fem plankor med springor, ådring och några spikar
hojd = Image.new('L', (N, N), 0); hp = hojd.load(); farg = Image.new('RGB', (N, N)); fp = farg.load(); orm = Image.new('RGB', (N, N)); op = orm.load()
plankor = 5; ton = [random.uniform(0.82, 1.08) for _ in range(plankor)]
for y in range(N):
    for x in range(N):
        pl = min(plankor - 1, y * plankor // N); iy = y - pl * N // plankor; kant = min(iy, N // plankor - 1 - iy)
        adring = 0.5 + 0.5 * math.sin((x * 0.11 + 9 * math.sin(y * 0.05 + pl * 2.1) + pl * 13) * 1.7) * math.sin(y * 0.9 + pl)
        h = 0.72 + 0.18 * adring - (0.62 if kant < 2 else 0.0)
        spik = any((x - sx) ** 2 + (iy - N // plankor // 2) ** 2 < 14 for sx in (18, N - 18))
        if spik: h = 0.95
        hp[x, y] = max(0, min(255, int(h * 255)))
        t = ton[pl] * (0.78 + 0.3 * adring) * (0.55 if kant < 2 else 1.0)
        fp[x, y] = (60, 58, 56) if spik else tuple(max(0, min(255, int(c * t))) for c in (150, 112, 70))
        ao = 0.45 if kant < 2 else (0.8 if kant < 5 else 1.0)
        op[x, y] = (int(ao * 255), 95 if spik else int((0.72 + 0.2 * (1 - adring)) * 255), 255 if spik else 0)      # R = AO, G = råhet, B = metall
hojd = hojd.filter(ImageFilter.GaussianBlur(0.8)); hp = hojd.load()
normal = Image.new('RGB', (N, N)); nq = normal.load()
for y in range(N):
    for x in range(N):
        dx = (hp[(x + 1) % N, y] - hp[(x - 1) % N, y]) / 255 * 2.2; dy = (hp[x, (y + 1) % N] - hp[x, (y - 1) % N]) / 255 * 2.2
        l = math.sqrt(dx * dx + dy * dy + 1); nq[x, y] = (int((-dx / l * 0.5 + 0.5) * 255), int((dy / l * 0.5 + 0.5) * 255), int((1 / l * 0.5 + 0.5) * 255))      # OpenGL: +y uppåt i bilden
def png(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return b.getvalue()

# lådan: sex sidor med egna hörn, så att varje sida får hela bilden. Botten står på y = 0.
B, H, D = 1.0, 0.6, 0.6; pos, nor, uv, idx = [], [], [], []
def sida(o, u, v, n):
    i = len(pos); 
    for a, b in ((0, 0), (1, 0), (1, 1), (0, 1)): pos.append([o[k] + u[k] * a + v[k] * b for k in range(3)]); nor.append(n); uv.append([a, 1 - b])
    idx.extend([i, i + 1, i + 2, i, i + 2, i + 3])
x0, x1, z0, z1 = -B / 2, B / 2, -D / 2, D / 2
sida([x0, 0, z1], [B, 0, 0], [0, H, 0], [0, 0, 1]); sida([x1, 0, z0], [-B, 0, 0], [0, H, 0], [0, 0, -1])
sida([x1, 0, z1], [0, 0, -D], [0, H, 0], [1, 0, 0]); sida([x0, 0, z0], [0, 0, D], [0, H, 0], [-1, 0, 0])
sida([x0, H, z1], [B, 0, 0], [0, 0, -D], [0, 1, 0]); sida([x0, 0, z0], [B, 0, 0], [0, 0, D], [0, -1, 0])

bitar, vyer = [], []
def lagg(data, mal=None):
    start = sum(len(b) for b in bitar); bitar.append(data + b'\0' * (-len(data) % 4)); v = {'buffer': 0, 'byteOffset': start, 'byteLength': len(data)}
    if mal: v['target'] = mal
    vyer.append(v); return len(vyer) - 1
platt = lambda l: [c for r in l for c in r]
vp = lagg(struct.pack('<%df' % (len(pos) * 3), *platt(pos)), 34962); vn = lagg(struct.pack('<%df' % (len(nor) * 3), *platt(nor)), 34962)
vu = lagg(struct.pack('<%df' % (len(uv) * 2), *platt(uv)), 34962); vi = lagg(struct.pack('<%dH' % len(idx), *idx), 34963)
bilder = [lagg(png(farg)), lagg(png(normal)), lagg(png(orm))]
g = {
  'asset': {'version': '2.0', 'generator': 'Panorama 12 provscen, gor_exempel.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': 'lada'}],
  'meshes': [{'name': 'lada', 'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3, 'material': 0}]}],
  'materials': [{'name': 'tra_lada', 'extras': {'egnaYtor': True}, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicRoughnessTexture': {'index': 2}}, 'normalTexture': {'index': 1}, 'occlusionTexture': {'index': 2}}],
  'textures': [{'source': 0, 'sampler': 0, 'name': 'lada_farg'}, {'source': 1, 'sampler': 0, 'name': 'lada_normal'}, {'source': 2, 'sampler': 0, 'name': 'lada_orm'}],
  'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}],
  'images': [{'bufferView': b, 'mimeType': 'image/png', 'name': n} for b, n in zip(bilder, ('lada_farg', 'lada_normal', 'lada_orm'))],
  'accessors': [
    {'bufferView': vp, 'componentType': 5126, 'count': len(pos), 'type': 'VEC3', 'min': [min(p[k] for p in pos) for k in range(3)], 'max': [max(p[k] for p in pos) for k in range(3)]},
    {'bufferView': vn, 'componentType': 5126, 'count': len(nor), 'type': 'VEC3'}, {'bufferView': vu, 'componentType': 5126, 'count': len(uv), 'type': 'VEC2'},
    {'bufferView': vi, 'componentType': 5123, 'count': len(idx), 'type': 'SCALAR'}],
  'bufferViews': vyer, 'buffers': [{'byteLength': sum(len(b) for b in bitar)}]
}
j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); bin_ = b''.join(bitar)
ut = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lada.glb')
with open(ut, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(j) + 8 + len(bin_))); f.write(struct.pack('<II', len(j), 0x4E4F534A)); f.write(j); f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bin_)
print(ut, os.path.getsize(ut) // 1024, 'KB')
