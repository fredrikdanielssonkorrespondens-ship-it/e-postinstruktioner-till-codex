import sys; sys.path.insert(0,'arbete')
from las import flyt; import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
D='arbete/'; n,ut,W,H=sys.argv[1],sys.argv[2],4096,1024
f=flyt(D+'4k/'+n+'.hdr'); h,w,_=f.shape; l=f.sum(2); y,x=np.unravel_index(l.argmax(),l.shape); el=90-180*(y+.5)/h; az=(x+.5)/w
# bilden täcker 0–90 graders höjd. Solen flyttas till u = 0,5 och 30 grader upp (spelets sol), mjukt så att molnen inte bryts
mal=30.1; e=90*(1-(np.arange(H)+.5)/H); k=el/mal; src=np.where(e<=mal,e*k,el+(90-el)*((e-mal)/(90-mal))); 
b=(e-mal)/22; mj=np.clip((b+1)/2,0,1); mj=mj*mj*(3-2*mj); src=(e*k)*(1-mj)+(el+(90-el)*((e-mal)/(90-mal)))*mj
src=np.clip(src,0.3,89.9); yy=(90-src)*h/180-.5; xx=((np.arange(W)+.5)/W-.5+az)*w-.5
Y,X=np.meshgrid(yy,xx,indexing='ij'); o=np.stack([map_coordinates(np.minimum(f[...,c],60),[Y,X],order=1,mode='grid-wrap') for c in range(3)],-1)
med=np.median(o.mean(2)); o=o/med*.42; print(n,'sol',round(el,1),'horisont',o[-40:].mean((0,1)).round(3),'zenit',o[:60].mean((0,1)).round(3),'95%',np.percentile(o,95).round(2))
# lagras som roten ur (ljus/4): 0–4 räcker, resten är solen som spelet ritar själv
Image.fromarray((np.clip(o/4,0,1)**.5*255+.5).astype('uint8')).save(D+ut+'.webp',quality=95,method=5)
np.save(D+ut+'.npy',np.sqrt(np.clip(o/4,0,1)).astype('f4'))      # full precision till tvalager.py, som gör filerna spelet läser
