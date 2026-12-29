import numpy as np
def las(p):
    b=open(p,'rb').read(); i=b.index(b'\n\n')+2; j=b.index(b'\n',i); a=b[i:j].split(); H,W=int(a[1]),int(a[3]); d=np.frombuffer(b,np.uint8,offset=j+1); o=np.zeros((H,W,4),np.uint8); k=0
    for y in range(H):
        if not(d[k]==2 and d[k+1]==2): return np.frombuffer(b,np.uint8,offset=j+1)[:H*W*4].reshape(H,W,4)
        k+=4
        for c in range(4):
            x=0
            while x<W:
                n=int(d[k]); k+=1
                if n>128: n-=128; o[y,x:x+n,c]=d[k]; k+=1
                else: o[y,x:x+n,c]=d[k:k+n]; k+=n
                x+=n
    return o
def flyt(p):
    o=las(p); e=np.ldexp(1.0,o[...,3].astype(int)-136); return (o[...,:3]*e[...,None]).astype(np.float32)
