# Panorama 12 – plockar enstaka rörelser ur figurchattens klippfiler, glesar dem och sparar vridningarna som heltal i EN liten fil
# (modeller/soldatklipp.glb). Lederna hittas på namnet, så källfilerna får ha dem i olika ordning.
#   python3 -I verktyg/packa_klipp.py <utfil> <källa.glb>:Klipp[=steg],Klipp… [<källa2.glb>:…]
# steg = var tredje bildruta (3) eller tätare. Skriver ut det största vinkelfelet mot originalet för varje klipp.
import json,struct,sys,math
def oppna(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]), b[20+n+8:]
def las(g,bn,i):
    a=g['accessors'][i]; bv=g['bufferViews'][a['bufferView']]; o=bv.get('byteOffset',0)+a.get('byteOffset',0); k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]; assert not bv.get('byteStride')
    if a['componentType']==5122: v=[max(-1,x/32767) for x in struct.unpack('<%dh'%(a['count']*k),bn[o:o+2*a['count']*k])]
    else: assert a['componentType']==5126; v=struct.unpack('<%df'%(a['count']*k),bn[o:o+4*a['count']*k])
    return [v[j*k:j*k+k] for j in range(a['count'])]
utfil,*kallor=sys.argv[1:]; hel=bytearray(); fly=bytearray(); acc=[]; anim=[]; nod=None; nr={}; tider={}; lika={}
def lagg(buf,vy,d,**f):
    nyckel=(vy,d)
    if nyckel in lika: return lika[nyckel]
    acc.append({'bufferView':vy,'byteOffset':len(buf),**f}); buf.extend(d); lika[nyckel]=len(acc)-1; return len(acc)-1
for kalla in kallor:
    fil,vilka=kalla.rsplit(':',1); g,bn=oppna(fil)
    if nod is None:
        nod=[{k:v for k,v in x.items() if k in ('name','children','translation','rotation','scale')} for x in g['nodes']]; scener=g['scenes']; nr={x['name']:i for i,x in enumerate(nod)}
    for v in vilka.split(','):
        namn,_,st=v.partition('='); st=int(st or 3); an=[x for x in g['animations'] if x['name']==namn]
        if not an: sys.exit('hittar inte klippet '+namn+' i '+fil)
        an=an[0]; sam=[]; kan=[]; fel=0
        for c in an['channels']:
            s=an['samplers'][c['sampler']]; t=[x[0] for x in las(g,bn,s['input'])]; w=las(g,bn,s['output']); m=len(t); val=sorted(set(list(range(0,m,st))+[m-1])); still=all(max(abs(p-q) for p,q in zip(x,w[0]))<2e-4 for x in w)
            if still: val=[0]
            nyckel=(tuple(round(t[i],5) for i in val))
            if nyckel not in tider: tider[nyckel]=lagg(fly,1,struct.pack('<%df'%len(nyckel),*nyckel),componentType=5126,count=len(nyckel),type='SCALAR',min=[nyckel[0]],max=[nyckel[-1]])
            if c['target']['path']=='rotation':
                o=lagg(hel,0,b''.join(struct.pack('<4h',*[max(-32767,min(32767,round(q*32767))) for q in w[i]]) for i in val),componentType=5122,normalized=True,count=len(val),type='VEC4')
                if not still:
                    for i in range(m):
                        j=max(k for k in range(len(val)) if val[k]<=i); k=min(j+1,len(val)-1); u=0 if k==j else (t[i]-t[val[j]])/(t[val[k]]-t[val[j]]); A,B=w[val[j]],w[val[k]]; sg=1 if sum(p*q for p,q in zip(A,B))>=0 else -1; C=[p*(1-u)+sg*q*u for p,q in zip(A,B)]; L=math.sqrt(sum(p*p for p in C)); d0=min(1,abs(sum(p*q for p,q in zip(C,w[i])))/L); fel=max(fel,2*math.degrees(math.acos(d0)))
            else: o=lagg(fly,1,b''.join(struct.pack('<%df'%len(w[i]),*w[i]) for i in val),componentType=5126,count=len(val),type='VEC3')
            sam.append({'input':tider[nyckel],'output':o}); kan.append({'sampler':len(sam)-1,'target':{'node':nr[g['nodes'][c['target']['node']]['name']],'path':c['target']['path']}})
        # en rörelse där allt råkar stå still i slutet ska ändå vara lika lång som originalet
        anim.append({'name':namn,'channels':kan,'samplers':sam}); print(f'{namn}: {t[-1]:.2f} s, var {st}:e bildruta, {len(kan)} spår, största vinkelfel {fel:.1f} grader')
hel+=b'\0'*(-len(hel)%4); vyer=[{'buffer':0,'byteOffset':0,'byteLength':len(hel)},{'buffer':0,'byteOffset':len(hel),'byteLength':len(fly)}]; ut=hel+fly
ny={'asset':{'version':'2.0','generator':'packa_klipp.py'},'scene':0,'scenes':scener,'nodes':nod,'animations':anim,'accessors':acc,'bufferViews':vyer,'buffers':[{'byteLength':len(ut)}]}
j=json.dumps(ny,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); ut+=b'\0'*(-len(ut)%4)
f=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(ut))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(ut),b'BIN\0')+ut
open(utfil,'wb').write(f); print(len(f)//1024,'kB,',len(anim),'klipp')
