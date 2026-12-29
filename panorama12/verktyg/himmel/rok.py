# Rökpelare: rökbollar som stiger, växer och driver med vinden. Varje boll har egen ojämnhet, så serien går runt utan skarv.
import numpy as np, sys
from PIL import Image
D='arbete/rok/'
F=24; W,H=192,384; X,Y,Z=128,256,72         # bildrutor, bildens storlek, rutnät
rs=np.random.RandomState(7)
def brus3(n,s): 
    from numpy.fft import fftn,ifftn
    r=np.random.RandomState(s).randn(n,n,n); k=np.fft.fftfreq(n)*n; K=np.sqrt(k[:,None,None]**2+k[None,:,None]**2+k[None,None,:]**2); K[0,0,0]=1
    f=np.where(K<2,0,K**-2.15); g=np.real(ifftn(fftn(r)*f)); return ((g-g.mean())/g.std()).astype(np.float32)
B=brus3(96,3)
K=9; PER=5; N=K*PER                             # K olika sorters bollar, serien = K utsläpp
fro=[(rs.rand(3)*96,rs.rand()*6.28,np.clip(rs.randn(2),-1.5,1.5),[1.35,.7,1.1,.6,1.5,.85,.65,1.25,.8][i]) for i in range(K)]
gx,gy,gz=[a.astype(np.float32) for a in np.meshgrid((np.arange(X)+.5)/X*1.0,(np.arange(Y)+.5)/Y*2.0,((np.arange(Z)+.5)/Z-.5)*.56,indexing='ij')]
def bana(p): h=1.93*p**.8; return .17+.47*(h/1.93)**1.6, h, .024+.17*p**.9
def tathet(t):
    d=np.zeros((X,Y,Z),np.float32)
    for j in range(-K-1,N+1):
        a=j+t*K; p=a/N
        if not 0<p<1: continue
        s=(-j)%K; off,rot,ry,st=fro[s]; x,h,r=bana(p); x+=ry[0]*r*.62; h+=ry[1]*r*.35; z=ry[1]*r*.45; r*=.72+.4*st*min(1,p*4)
        x0,x1=int(max(0,(x-1.7*r)*X)),int(min(X,(x+1.7*r)*X+1)); y0,y1=int(max(0,(h-1.7*r)*Y/2)),int(min(Y,(h+1.7*r)*Y/2+1))
        if x1<=x0 or y1<=y0: continue
        sl=(slice(x0,x1),slice(y0,y1)); ux,uy,uz=(gx[sl]-x)/r,(gy[sl]-h)/r,(gz[sl]-z)/r
        c,q=np.cos(rot-p*3.0),np.sin(rot-p*3.0); vx,vy=c*ux-q*uy,q*ux+c*uy; m=14.; e=p*7
        i=lambda f,o:B[((vx*m*f+off[0]+o).astype(int))%96,((vy*m*f+off[1]+e+o).astype(int))%96,((uz*m*f+off[2]+o).astype(int))%96]
        n=.62*i(1,0)+.38*i(2.3,31); R=np.sqrt(ux*ux+uy*uy+uz*uz)
        d[sl]=np.maximum(d[sl],np.clip((.92-R+(.3+.16*p)*n)*(3.2-1.9*p),0,1)*(1-p)**.9*min(1,(1-p)*3.5)*min(1,p*14+.25))
    return d
def bild(k):
    from scipy.ndimage import gaussian_filter,zoom,shift
    d=gaussian_filter(tathet(k/F),.7); s=34./Z
    # ljus från vänster, uppifrån och framifrån: gå mot solen genom röken
    L=np.zeros_like(d); 
    for u in range(1,15):
        g=u*2.1; ix=np.clip(np.arange(X)-int(g*.62),-1,X); iy=np.clip(np.arange(Y)+int(g*.62),-1,Y); iz=np.clip(np.arange(Z)-int(g*.45),-1,Z)
        P=np.pad(d,1); L+=P[np.ix_(ix+1,iy+1,iz+1)]*2.1
    sol=np.exp(-L*.2); up=np.exp(-gaussian_filter(np.cumsum(d[:,::-1],1)[:,::-1],2)*.045)
    a=1-np.exp(-d*s); T=np.cumprod(np.concatenate([np.ones((X,Y,1),np.float32),1-a[:,:,:-1]],2),2); w=T*a; A=w.sum(2); 
    S=(w*sol).sum(2)/np.maximum(A,1e-3); U=(w*up).sum(2)/np.maximum(A,1e-3)
    ut=np.stack([S,U,np.zeros_like(S),A],-1); ut=np.stack([zoom(ut[...,c],(W/X,H/Y),order=1) for c in range(4)],-1)
    kant=np.minimum(1,np.minimum(np.arange(W),W-1-np.arange(W))/10)[:,None]; ut[...,3]*=kant
    im=np.clip(ut.transpose(1,0,2)[::-1]*255,0,255).astype('uint8'); Image.fromarray(im,'RGBA').save(D+'r%02d.png'%k)
if __name__=='__main__':
    for k in range(int(sys.argv[1]),F,int(sys.argv[2])): bild(k)
