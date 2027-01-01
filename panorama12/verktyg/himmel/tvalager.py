# Himlen i två lager: <namn>_ton.bin = den mjuka tonen (256 x 64 rutor, tre 16-bitars flyttal), <namn>_moln.webp = molnen ovanpå, som avvikelse från tonen.
# 8 bitar räcker inte till hela himlens ljusomfång: den jämna blå tonen blev trappsteg och packningsrutor. python3 tvalager.py <npy> <namn> <utmapp>
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D=os.path.dirname(os.path.abspath(__file__))+'/';s=np.load(D+sys.argv[1]+'.npy').astype('f8');namn=sys.argv[2];ut=sys.argv[3];os.makedirs(ut,exist_ok=True)
H,W,_=s.shape;TW,TH=256,64;S=W//TW;K=.4;B=.3;SP=1.15          # t = q·SP − B, avvikelsen = t·(K + (1−K)·|t|)
mork=lambda a,g:gaussian_filter(a,(g,g),mode=('nearest','wrap'))
# klar himmel = mättad blå och slät; där ska tonen följa exakt, under molnen bara fortsätta mjukt
lum=s@np.array([.3,.59,.11]);bla=(s[...,2]-s[...,0])/np.maximum(s[...,2],1e-4);jamn=np.sqrt(np.maximum(mork(lum**2,3)-mork(lum,3)**2,0))
rad=np.array([np.percentile(bla[y],80) for y in range(H)])[:,None];w=np.clip((bla/np.maximum(rad,.02)-.72)/.2,0,1)*np.clip((.012-jamn)/.008,0,1);w=mork(w,2)**2
ton=np.zeros_like(s);kvar=np.ones((H,W));                          # grovt till fint: hål fylls av den grövre nivån
for g in(220,90,40,18):
    vg=mork(w,g);k=np.clip(vg/.12,0,1)[...,None] if g<220 else 1
    lag=np.stack([mork(w*s[...,c],g) for c in range(3)],-1)/np.maximum(vg,1e-6)[...,None];ton=ton*(1-k)+lag*k
# tabellens rutor: medel över varje ruta, sedan samma linjära läsning som grafikkortet gör
T=ton.reshape(TH,H//TH,TW,S,3).mean((1,3)).astype('<f2')
def las(T):
    Tf=T.astype('f8');y=np.clip((np.arange(H)+.5)/H*TH-.5,0,TH-1);x=(np.arange(W)+.5)/W*TW-.5;y0=np.minimum(np.floor(y).astype(int),TH-2);fy=(y-y0)[:,None,None];x0=np.floor(x).astype(int);fx=(x-x0)[None,:,None]
    r=lambda yy:Tf[yy][:,x0%TW]*(1-fx)+Tf[yy][:,(x0+1)%TW]*fx;return r(y0)*(1-fy)+r(y0+1)*fy
L=las(T);d=s-L
slat=np.clip((np.abs(np.stack([mork(d[...,c],2.5) for c in range(3)],-1)).max(-1)-.0025)/.006,0,1);slat=mork(slat,2)[...,None];d=np.stack([mork(d[...,c],3) for c in range(3)],-1)*(1-slat)*.35+d*slat      # fotots brus i den klara himlen tas bort
inv=lambda r:np.sign(r)*(-K+np.sqrt(K*K+4*(1-K)*np.abs(r)))/(2*(1-K));q=np.clip((inv(d)+B)/SP,0,1);print(namn,'klippt',round(float(((q<=0)|(q>=1)).mean()*100),3),'%','avvikelse',np.percentile(d,[0,50,100]).round(3))
I=Image.fromarray((q*255+.5).astype('uint8'));I.save(f'{ut}/{namn}_moln.webp',quality=int(sys.argv[4]) if len(sys.argv)>4 else 92,method=6,use_sharp_yuv=True)
T[::-1].tofile(f'{ut}/{namn}_ton.bin')                             # nedersta raden (horisonten) först, som grafikkortet läser
