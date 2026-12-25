# Hjälp för att ändra filer säkert: varje ändring måste träffa exakt ett ställe.
import sys
class Fil:
    def __init__(self, vag):
        self.vag = vag; self.s = open(vag, encoding='utf8').read(); self.n = 0
    def byt(self, a, b, antal=1):
        c = self.s.count(a)
        assert c == antal, f'{self.vag}: väntade {antal} träff(ar) men fann {c} för: {a[:90]!r}'
        self.s = self.s.replace(a, b); self.n += 1; return self
    def byt_rad(self, borjan, ny):
        rader = self.s.split('\n'); t = [i for i, r in enumerate(rader) if r.startswith(borjan)]
        assert len(t) == 1, f'{self.vag}: väntade en rad som börjar med {borjan[:80]!r} men fann {len(t)}'
        rader[t[0]] = ny; self.s = '\n'.join(rader); self.n += 1; return self
    def efter_rad(self, borjan, ny):
        rader = self.s.split('\n'); t = [i for i, r in enumerate(rader) if r.startswith(borjan)]
        assert len(t) == 1, f'{self.vag}: väntade en rad som börjar med {borjan[:80]!r} men fann {len(t)}'
        rader.insert(t[0] + 1, ny); self.s = '\n'.join(rader); self.n += 1; return self
    def spara(self):
        open(self.vag, 'w', encoding='utf8').write(self.s); print(f'{self.vag}: {self.n} ändringar'); return self
