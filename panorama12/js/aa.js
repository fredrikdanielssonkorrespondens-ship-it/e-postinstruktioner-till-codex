// Panorama 12 – ån på Fältet: rinnande vatten med stenar i det norra diket. Fredriks leverans "Ekbron V2 med rinnande å" (ChatGPT, mejl 27 december).
// Anpassat till spelet: filerna läses av laddaren (de ligger i det låsta paketet), stenarna är samma granit som på övriga platser, vattnet syns i diset,
// och aMark gör vattnet verkligt för den som vadar: djup, plask och träffar i ytan (samma regler som på Stranden).
export const falt=[[-18.5,-1.48,-28.5],[-21.38,-1.49,-28.09],[-25.36,-1.505,-27.69],[-33.33,-1.54,-26.96],[-41.29,-1.57,-26.22],[-49.26,-1.62,-25.49],[-57.23,-1.68,-24.76],[-67.19,-1.73,-23.87]];
export async function skapaAa(T,{scen,laddare,hojd,punkter=falt,bredd=3.45,fart=.78,stenar=true}){
 const group=new T.Group();group.name='Ån';
 const bild=n=>laddare.textur('texturer/aa/'+n+'.webp');
 const [grus,flow,sidor,liten,...g]=await Promise.all([bild('grus'),bild('flow'),Promise.all([0,1,2,3,4,5].map(i=>bild('r'+i))),stenar?laddare.glb('modeller/sten/granit_b_liten.glb'):null,...(stenar?['a','b'].map(n=>laddare.glb('modeller/sten/granit_'+n+'_lod0.glb')):[])]);
 if(!grus.image||!(grus.image.width>8)||!flow.image||!(flow.image.width>8))return null;                 // filerna saknas i paketet: ingen å
 const env=new T.CubeTexture(sidor.map(s=>s.image));env.needsUpdate=true;
 for(let a of [grus,flow])a.wrapS=a.wrapT=T.RepeatWrapping;
 grus.colorSpace=env.colorSpace=T.SRGBColorSpace;
 const kurva=new T.CatmullRomCurve3(punkter.map(p=>new T.Vector3(...p))),L=kurva.getLength(),n=Math.ceil(L*7),b=24;
 function ram(s,u){
 const a=kurva.getPointAt(s/L),d=kurva.getTangentAt(s/L),norm=new T.Vector3(-d.z,0,d.x).normalize();return [a.addScaledVector(norm,u),norm]}
 let seed=217,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rocks=[],meshes=[],nara=[];
 if(stenar){
 for(let model of g)if(model)model.scene.traverse(o=>{if(o.isMesh)meshes.push(o)});
 for(let s=1.6;s<L-1;s+=2.2+r()*3.4){
 const u=(r()-.5)*bredd*.49;
 for(let j=0;j<5;j++){
 const z=s+(j?r()*1.8-.9:0),x=u+(j?r()*1.8-.9:0),scale=(j?.11+r()*.37:.56+r()*.46)*Math.min(1,bredd/3);
 const [p]=ram(z,x);if(hojd(p.x,p.z)>p.y-.04)continue;
 rocks.push({s:z,u:x,r:scale*.48,p,scale});
 }}
 for(let s=.7;s<L-.5;s+=.24+r()*.49){let side=r()<.5?1:-1;for(let j=0;j<3;j++){let z=Math.min(L,s+r()*.35),x=bredd*(.255+.158*r())*side,[p]=ram(z,x);let y=hojd(p.x,p.z);if(y<p.y-.13||y>p.y-.015)continue;let scale=(.12+.24*r());p.y=y+.31*scale;rocks.push({s:z,u:x,r:scale*.4,p,scale})}}
 if(!meshes.length)rocks.length=0;
 for(const m of meshes){m.material.color.multiplyScalar(.71);m.material.roughness=.56}
 // De stora stenarna har full form. De små lånar en lätt form (granit_b_liten), ligger i tre delar längs ån och syns bara på nära håll.
 let enkel=null;if(liten)liten.scene.traverse(o=>{if(o.isMesh)enkel=o.geometry});
 const lagg=(list,geometry,material,syns)=>{if(!list.length)return;
 const mesh=new T.InstancedMesh(geometry,material,list.length);
 list.forEach(({p,scale},i)=>{const a=new T.Object3D();a.position.copy(p);a.position.y-=scale*.45;a.scale.setScalar(scale);a.rotation.set(.16*r(),r()*6,.22*r());a.updateMatrix();mesh.setMatrixAt(i,a.matrix)});
 mesh.computeBoundingSphere();mesh.raycast=()=>{};group.add(mesh);nara.push([mesh,syns])};
 const stora=rocks.filter(q=>q.scale>=.5),sma=rocks.filter(q=>q.scale<.5);
 meshes.forEach((m,k)=>lagg(stora.filter((_,i)=>i%meshes.length===k),m.geometry,m.material,90));
 for(let k=0;k<3;k++)if(meshes.length)lagg(sma.filter(q=>Math.min(2,Math.floor(q.s/L*3))===k),enkel||meshes[0].geometry,meshes[meshes.length-1].material,34)}
 const pos=[],attr=[],field=[],idx=[];
 for(let i=0;i<=n;i++)for(let j=0;j<=b;j++){
 const s=L*i/n,u=(j/b-.5)*bredd,[p,side]=ram(s,u),depth=p.y-hojd(p.x,p.z);
 let wake=0,def=0,shadow=0;
 for(const rock of rocks){let x=u-rock.u,y=s-rock.s,R=rock.r;if(y< -1.3||y>3||Math.abs(x)>1.65)continue;
 let d=Math.hypot(x,y),k=Math.exp(-d*d/(R*R*3));
 shadow=Math.max(shadow,k);def+=k*x/R*.44;
 wake=Math.max(wake,Math.exp(-Math.abs(d-R)*8),y>0?Math.exp(-y*1.35-Math.abs(Math.abs(x)-R-y*.17)*5):0)}
 pos.push(...p.toArray());attr.push(u,s,depth,Math.min(s,L-s));field.push(wake,def,shadow,Math.atan2(side.z,side.x));
 let q=i*(b+1)+j;if(i*j)idx.push(q-b-2,q-b-1,q,q-b-2,q,q-1)}
 const geo=new T.BufferGeometry();for(let [name,v,k] of [['position',pos,3],['dataA',attr,4],['dataB',field,4]])geo.setAttribute(name,new T.Float32BufferAttribute(v,k));geo.setIndex(idx);
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{dis:{value:new T.Vector2(scen.fog?scen.fog.near:1e6,scen.fog?scen.fog.far:2e6)},disf:{value:scen.fog?scen.fog.color:new T.Color()},grus:{value:grus},flow:{value:flow},env:{value:env},t:{value:0}},vertexShader:`
 attribute vec4 dataA,dataB;varying vec4 a,b;varying vec3 wp;uniform float t;
 void main(){a=dataA;b=dataB;wp=position;wp.y+=.008*sin(a.y*8.-t*8.+a.x*2.)*(.25+b.x);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`
 uniform vec2 dis;uniform vec3 disf;uniform sampler2D grus,flow;uniform samplerCube env;uniform float t;varying vec4 a,b;varying vec3 wp;
 void main(){
 float dep=max(0.,a.z);if(a.z<-.018)discard;
 vec2 p=a.xy;float w=b.x;
 vec2 f=vec2(b.y, .46+.54*smoothstep(.0,.56,dep)-b.z*.43);
 vec2 uv=p*vec2(.55,.36);
 vec2 drift=f*vec2(.55,.36);
 float phase=fract(t*.48);
 vec4 A=texture2D(flow,uv-drift*phase/.48);
 vec4 B=texture2D(flow,uv-drift*fract(phase+.5)/.48+vec2(.31,.67));
 vec4 m=mix(B,A,1.-abs(phase*2.-1.));
 vec4 d=texture2D(flow,p*vec2(.81,.64)+vec2(.05*sin(p.y*2.-t),-t*.43));
 vec2 slope=((m.rg-.5)*.49+(d.rg-.5)*.22)*( .65+w*1.85);
 slope.y+=.018*sin(p.y*18.-t*16.+d.b*6.)+.065*w*sin(p.y*32.-t*26.);
 vec2 side=vec2(cos(b.w),sin(b.w)),dir=vec2(side.y,-side.x),q=side*slope.x+dir*slope.y;
 vec3 N=normalize(vec3(q.x,1.,q.y)),V=normalize(cameraPosition-wp),R=reflect(-V,N);
 vec3 refl=textureCube(env,vec3(R.x,max(.015,R.y),R.z)).rgb;
 float fres=.055+.945*pow(1.-clamp(dot(N,V),.0,1.),4.);
 vec2 bed=wp.xz*.65+q*.17*dep-V.xz*.27*dep;
 vec3 bottom=texture2D(grus,bed).rgb;
 float light=smoothstep(.28,.65,texture2D(flow,wp.xz*.034).b);
 vec3 water=mix(bottom*vec3(.59,.76,.62),vec3(.021,.088,.079),1.-exp(-dep*2.35));
 water*=.52+.44*light+.16*d.b;
 vec3 col=mix(water,refl,.12+.84*fres);
 col*=1.-.7*b.z;col*=.44+.56*smoothstep(.0,.21,dep);
 float foam=smoothstep(.535,.94,w*.72+(m.b-.5)*.85+(d.b-.5)*.8+.16*d.a);
 col=mix(col,vec3(.71,.78,.74),foam*.82);
 vec3 H=normalize(V+normalize(vec3(-.56,.5,.66)));
 col+=vec3(1.,.92,.76)*pow(max(dot(H,N),0.),650.)*1.9;
 col=mix(col,disf,smoothstep(dis.x,dis.y,distance(cameraPosition,wp)));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const water=new T.Mesh(geo,mat);water.raycast=()=>{};group.add(water);scen.add(group);
 return {group,water,steg(t,kam){mat.uniforms.t.value=t*fart;if(kam)for(const [m,d] of nara){const c=m.boundingSphere;m.visible=Math.hypot(c.center.x-kam.x,c.center.z-kam.z)-c.radius<d}},taBort(){scen.remove(group);group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});for(let m of meshes){m.geometry.dispose();m.material.map?.dispose();m.material.normalMap?.dispose();m.material.dispose()}for(let item of [geo,mat,grus,flow,env])item.dispose()}};
}

// Vattnets djup längs ån, inlagt i banans mark. Görs innan kollisionen byggs, så att kulor vet att de slår i vatten.
export function aMark(mark,punkter=falt,bredd=3.45){
 const P=punkter,x0=Math.min(...P.map(p=>p[0]))-3,x1=Math.max(...P.map(p=>p[0]))+3,z0=Math.min(...P.map(p=>p[2]))-3,z1=Math.max(...P.map(p=>p[2]))+3,botten=mark.hojd;
 function djup(x,z){
 if(x<x0||x>x1||z<z0||z>z1)return 0;let b=1e9,y=0;
 for(let i=1;i<P.length;i++){const [ax,ay,az]=P[i-1],[bx,by,bz]=P[i],dx=bx-ax,dz=bz-az,t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz);if(t<0&&i===1||t>1&&i===P.length-1)continue;const u=Math.max(0,Math.min(1,t)),d=Math.hypot(ax+dx*u-x,az+dz*u-z);if(d<b){b=d;y=ay+(by-ay)*u}}
 return b>bredd/2?0:Math.max(0,y-botten(x,z))}
 const forr={vattendjup:mark.vattendjup,stegunderlag:mark.stegunderlag,underlag:mark.underlag,markslag:mark.markslag},vat=(x,z)=>djup(x,z)>.05;
 mark.vattendjup=(x,z)=>Math.max(djup(x,z),forr.vattendjup?forr.vattendjup(x,z):0);
 mark.stegunderlag=(x,z)=>vat(x,z)?'vatten':forr.stegunderlag(x,z);
 mark.underlag=(x,z)=>vat(x,z)?'vatten':forr.underlag(x,z);
 mark.markslag=(x,z)=>vat(x,z)?'vatten':forr.markslag?forr.markslag(x,z):'jord';
 // brynet: var ån hörs ifrån (samma form som i banmark.js)
 const bryn=[];for(let i=1;i<P.length;i++){const [ax,,az]=P[i-1],[bx,,bz]=P[i],n=Math.ceil(Math.hypot(bx-ax,bz-az)/2);for(let k=0;k<n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;if(vat(x,z))bryn.push([x,z])}}
 mark.bryn=()=>bryn;
 return {djup,botten,punkter:P,bredd}
}
