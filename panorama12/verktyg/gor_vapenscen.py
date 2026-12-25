#!/usr/bin/env python3
# Skriver provscenerna som går igenom alla vapen: byta, stå, sikta, skjuta och ladda, med en bild av varje.
#   python3 verktyg/gor_vapenscen.py        (skriver tester/prov/scener/vapen_alla_staende.json och vapen_alla_liggande.json)
# Scenerna körs med tester/prov/spel.js. Vapnen läses ur js/vapenlista.js, så att ett nytt vapen kommer med av sig självt.
import json, os, re

har = os.path.dirname(os.path.abspath(__file__))
lista = open(os.path.join(har, '..', 'js', 'vapenlista.js'), encoding='utf8').read()
vapen = re.findall(r'^  ([a-z0-9]+): \{ \.\.\.', lista, re.M)
assert len(vapen) >= 6, vapen

FORST = ("G.I.ododlig = true; G.I.andningPa = false; G.spelare.P.utanSvaj = true; G.I.fiendeTraff = 0; G.bana('t'); G.stega(60);"
         " window.klar = async () => { for (let i = 0; i < 40 && !G.vapen.T.kanSkjuta; i++) { await G.vapen.nya.vantaKlar(); G.stega(20); } };"
         " window.v = async id => { if (G.vapen.T.sikta) { G.handling('sikta'); G.stega(40); } if (G.hamtaOchValj) await G.hamtaOchValj(id); else G.valjVapen(id); G.stega(20); await klar(); G.stega(60); };")

def steg_for(nr, vid):
    n = '%02d_%s' % (nr, vid)
    return [
        {"namn": vid + " byte", "gor": "await v('%s'); const T = G.vapen.T, D = G.vapen.D, r = G.kor(1); return { vapen: G.vapen.id, nyModell: G.vapen.nya.pa, kanSkjuta: T.kanSkjuta, skott: T.skott, magasin: D.magasin, ritanrop: r.calls, trianglar: r.triangles, bilder: G.renderer.info.memory.textures };" % vid, "kor": 1, "bild": n + "_a_hoft"},
        {"namn": vid + " sikte", "gor": "G.handling('sikta'); G.stega(70); const T = G.vapen.T, s = G.vapen.sikte; return { ads: +T.ads.toFixed(2), kikare: !!G.vapen.D.lins, zoom: s.zoomId ? G.I[s.zoomId] : 1 };", "kor": 1, "bild": n + "_b_sikte"},
        {"namn": vid + " skott", "gor": "const T = G.vapen.T, D = G.vapen.D, a = T.skott; G.handling('eld-ner'); G.stega(D.auto ? 30 : 2); G.handling('eld-upp'); G.stega(8); const direkt = T.skott; await klar(); return { fore: a, efter: direkt, auto: !!D.auto, skottPerSekund: D.auto ? +((a - direkt) / 0.5).toFixed(1) : null, klarIgen: T.kanSkjuta };"},
        {"namn": vid + " laddar", "gor": "const T = G.vapen.T, D = G.vapen.D; if (T.sikta) { G.handling('sikta'); G.stega(40); } G.handling('ladda'); G.stega(Math.round(D.laddTid * 60 * 0.45)); return { laddar: T.laddar >= 0, tid: D.laddTid };", "kor": 1, "bild": n + "_c_laddar"},
        {"namn": vid + " laddat", "gor": "const T = G.vapen.T, D = G.vapen.D; G.stega(Math.round(D.laddTid * 60 * 0.6) + 30); await klar(); return { skott: T.skott, fullt: T.skott === D.magasin, kanSkjuta: T.kanSkjuta, varfor: T.varfor };"},
    ]

for namn, w, h in (('staende', 390, 844), ('liggande', 844, 390)):
    steg = [{"gor": FORST, "kor": 1}]
    for i, vid in enumerate(vapen): steg += steg_for(i + 1, vid)
    ut = os.path.join(har, '..', 'tester', 'prov', 'scener', 'vapen_alla_%s.json' % namn)
    with open(ut, 'w', encoding='utf8') as f: f.write('{ "w": %d, "h": %d, "steg": [\n  ' % (w, h) + ',\n  '.join(json.dumps(s, ensure_ascii=False) for s in steg) + '\n] }\n')
    print(os.path.relpath(ut, os.path.join(har, '..')), len(steg), 'steg,', len(vapen), 'vapen')
