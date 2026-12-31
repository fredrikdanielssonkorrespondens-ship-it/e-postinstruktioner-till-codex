// Panorama 12 – ekbron: gångbro av ek över ån på Fältet. Fredriks leverans "Ekbron V2" (ChatGPT, mejl 27 december).
// Anpassat till spelet: träbilden läses av laddaren, planken och räcket stoppar kulor, och man kan inte gå eller krypa in under bron
// (där är det bara en meter fritt, och då hamnade man plötsligt uppe på planken).
let T=null;const V=(...a)=>new T.Vector3(...a);
// grov = samma bro på långt håll: raka plankor utan fasade kanter, bultar och järn (slumpen är densamma, så allt ligger på samma plats)
export function byggBro(THREE,L=5.4,W=1.88,grov=false){
 T=THREE;
 const P=[],C=[],UV=[],I=[];let seed=71;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function bolt(x,y,z,axis,radius,length){
 const org=V(x,y,z),d=V(...axis),a=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),b=d.clone().cross(a);
 const n=6,k=P.length/3,phi=r()*.9;if(grov)return;
 for(let j=0;j<2;j++)for(let i=0;i<n;i++){
 let ang=phi+i*Math.PI/3,p=org.clone().addScaledVector(d,j*length).addScaledVector(a,Math.cos(ang)*radius).addScaledVector(b,Math.sin(ang)*radius);
 P.push(...p.toArray());UV.push(.53+.015*Math.cos(ang),.93+.014*Math.sin(ang));C.push(...(j?[.24,.15,.105]:[.052,.035,.02]))}
 for(let i=0;i<n;i++){let p=k+i,q=k+(i+1)%n;I.push(p,q,q+n,p,q+n,p+n)}
 for(let i=1;i<5;i++)I.push(k+n,k+n+i,k+n+i+1)
 }
 function beam(A,B,w,h,shade=1,iron=false){
 const a=V(...A),b=V(...B),d=b.clone().sub(a).normalize(),u=V(0,1,0);
 if(Math.abs(d.y)>.96)u.set(0,0,1);
 const v=d.clone().cross(u).normalize();u.copy(v).cross(d);
 const len=b.distanceTo(a),n=Math.max(1,Math.ceil(len/.84)),track=Math.floor(8*r()),off=r()*.14,flip=r()<.5,tint=.76+.31*r(),rad=Math.min(.009,h*.12,w*.11);
 w*=.5;h*=.5;
 const pts=[[h-rad,w],[-h+rad,w],[-h,w-rad],[-h,-w+rad],[-h+rad,-w],[h-rad,-w],[h,-w+rad],[h,w-rad]];
 let rings=[];
 for(let i=0;i<=n;i++){
 const c=a.clone().lerp(b,i/n);if(!iron)c.addScaledVector(u,(r()-.5)*.006);
 rings.push(pts.map(([y,z])=>c.clone().addScaledVector(u,y+(r()-.5)*rad*.28).addScaledVector(v,z+(r()-.5)*rad*.28)))}
 function face(ps,us,vs,col){
 let j=P.length/3;
 ps.forEach((p,i)=>{P.push(...p.toArray());UV.push(off+.83*(flip?1-us[i]:us[i]),1-(track+.064+vs[i]*.87)/8);let k=col*shade*tint;
 const damp=Math.max(0,Math.min(1,(.22-p.y)*1.7)),moss=damp*(.58+.32*Math.sin(p.z*6+p.x*4)+.09*Math.sin(p.x*19));
 if(Math.abs(p.y)<.06)k*=1-.37*Math.pow(Math.min(1,Math.abs(p.x)/(W*.5)),3);
 if(len>1.3&&Math.abs(d.y)>.8)k*=.8+.16*us[i];
 if(len>1.3&&Math.abs(d.z)>.8)k*=.85+.14*Math.sin(Math.PI*us[i]);
 C.push(...(iron?[.22,.14,.085]:[k*(1-.66*moss),k*(.99-.34*moss),k*(.94-.64*moss)]))});
 I.push(j,j+1,j+2,j,j+2,j+3)}
 if(grov){if(!iron)for(const j of [0,2,4,6])face([rings[0][j],rings[0][j+1],rings[n][j+1],rings[n][j]],[0,0,1,1],[0,1,1,0],j===2?.54:j===6?1:.9);return}
 for(let i=0;i<n;i++)for(let j=0;j<8;j++){
 const k=(j+1)%8;
 face([rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]],[i/n,i/n,(i+1)/n,(i+1)/n],[0,1,1,0],j===2?.54:j===6?1:j%2?1.12:.9)}
 for(let t of [0,n]){
 const p=rings[t];for(let j=1;j<7;j++){
 let q=[p[0],p[j],p[j+1]];if(!t)q.reverse();let k=P.length/3;
 q.forEach((x,i)=>{P.push(...x.toArray());UV.push(.38+.07*Math.cos(p.indexOf(x)*.785),.94+.045*Math.sin(p.indexOf(x)*.785));C.push(.67*shade,.59*shade,.51*shade)});I.push(k,k+1,k+2)}}
 }
 const e=L/2,f=W/2-.13,n=Math.round(L/.207);
 for(let x of [-f,0,f])beam([x,-.18,-e],[x,-.18,e],.175,.235,.71);
 for(let i=0;i<n;i++){
 let z=(i+.5)*L/n-e, y=-.034+(r()-.5)*.009;
 beam([-W/2-r()*.04,y,z],[W/2+r()*.04,y,z+.004*r()],L/n-.009-r()*.006,.067,.78+.3*r());
 for(let x of [-f+.055,f-.055])bolt(x,y+.032,z+(r()-.5)*.045,[0,1,0],.014,.007)
 }
 const count=Math.ceil((L-.42)/1.82),step=(L-.42)/count;
 for(let sign of [-1,1]){
 const x=f*sign;
 for(let i=0;i<=count;i++){
 let z=-e+.21+i*step;
 beam([x,-.29,z],[x,1.05+r()*.035,z],.137,.135,.9);
 if(i===0||i===count){
 if(sign===1)beam([-W*.54,-.35,z],[W*.54,-.35,z],.23,.15,.61);
 beam([x,-1.25,z],[x,-.36,z],.20,.20,.46)}
 for(let y of [.48,.91]){
 beam([x+sign*.114,y,z],[x+sign*.119,y,z],.065,.077,1,true);
 bolt(x+sign*.118,y,z,[sign,0,0],.022,.017);
 bolt(x-sign*.067,y,z,[-sign,0,0],.023,.01)
 }
 if(i<count){
 beam([x-sign*.022,i%2?.86:.06,z+.075],[x-sign*.022,i%2?.06:.86,z+step-.076],.076,.105,.76)
 for(let y of [.48,.91])beam([x+sign*.087,y,i?z+.003:-e+.08],[x+sign*.087,y,i===count-1?e-.08:z+step-.003],.057,.122,.94)
 }
 }
 beam([x,.99,-e+.045],[x,.99,e-.045],.15,.058,.98)
 beam([x,.061,-e],[x,.061,e],.14,.12,.65)
 }
 const geo=new T.BufferGeometry();for(let [name,v,k] of [['position',P,3],['uv',UV,2],['color',C,3]])geo.setAttribute(name,new T.Float32BufferAttribute(v,k));geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingBox();return geo;
}
export async function laggBro(THREE,{scen,laddare,mark,K,punkter,meter=12.5,langd=5.4,bredd=1.88}){
 T=THREE;
 const path=new T.CatmullRomCurve3(punkter.map(p=>V(...p))),total=path.getLength();
 if(meter<0||meter>total||langd<3||langd>10||bredd<1.3||bredd>3.5)throw Error('Kontrollera läge och bromått');
 const c=path.getPointAt(meter/total),d=path.getTangentAt(meter/total),rot=Math.atan2(d.z,-d.x),s=Math.sin(rot),k=Math.cos(rot),e=langd/2;
 const H=mark.hojd,xy=(x,z)=>[c.x+x*k+z*s,c.z-x*s+z*k];
 const bank=z=>Math.max(...[-.4,0,.4].map(f=>H(...xy(f*bredd,z))))+.084;
 const A=bank(-e),B=bank(e),y=(A+B)/2,fall=(B-A)/langd;
 if(Math.abs(fall)>.22||Math.min(A,B)<c.y+.25)throw Error('Välj längre bro eller flackare stränder');
 const tex=await laddare.textur('texturer/aa/ek.webp');if(!tex.image||!(tex.image.width>8))return null;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const obj=new T.Mesh(byggBro(T,langd,bredd),new T.MeshStandardMaterial({name:'ekbro',map:tex,bumpMap:tex,bumpScale:.004,vertexColors:true,roughness:.92,side:T.DoubleSide}));
 obj.name='Ekbro';obj.rotation.y=rot;obj.position.set(c.x,y,c.z);obj.geometry.applyMatrix4(new T.Matrix4().set(1,0,0,0,0,1,fall,0,0,0,1,0,0,0,0,1));const geo=obj.geometry;
 for(const [name,Cls,max] of [['normal',Int8Array,127],['uv',Uint16Array,65535],['color',Uint8Array,255]]){
 const att=geo.attributes[name];geo.setAttribute(name,new T.BufferAttribute(Cls.from(att.array,x=>Math.round(Math.min(1,x)*max)),att.itemSize,true))}
 obj.castShadow=obj.receiveShadow=true;scen.add(obj);
 function pa(x,z){const a=x-c.x,b=z-c.z;return Math.abs(a*k-b*s)<=bredd/2&&Math.abs(a*s+b*k)<=e}
 mark.hojd=(x,z)=>pa(x,z)?Math.max(H(x,z),y+fall*((x-c.x)*s+(z-c.z)*k)):H(x,z);
 for(const [n,v] of [['stegunderlag','trabro'],['underlag','sten'],['markslag','tra'],['vattendjup',0]]){const forr=mark[n];mark[n]=(x,z)=>pa(x,z)?v:forr?forr(x,z):'jord'}
 if(K)for(let j=0;j<6;j++){
 const l=(j-2.5)*langd/6,m=y+fall*l,del=langd/12;
 {const [x,z]=xy(0,l);K.laggLada({namn:'Broplank',material:'tra',x,z,rot,bx:bredd/2,bz:del,y0:m-.3,y1:m-.01,ga:false})}
 for(const side of [-1,1]){
 const [x,z]=xy(side*(bredd/2-.13),l),lada=o=>K.laggLada({namn:'Broräcke',material:'tra',x,z,rot,bx:.063,bz:del,...o});
 lada({y0:c.y-1,y1:m+1.01,kula:false,sikt:false});                    // stoppar den som går, uppe på bron och nere i ån
 lada({y0:m+.42,y1:m+.54,ga:false,sikt:false});lada({y0:m+.85,y1:m+1.02,ga:false,sikt:false})}      // ledstången och mellanslån stoppar kulor
 }
 return {obj,xy,pa,fall,y,langd,bredd}
}
export function klippGras(THREE,grupp,bro){
 T=THREE;
 const seen=new Set(),h=bro.obj.rotation.y,xy=new T.Vector4(bro.obj.position.x,bro.obj.position.z,Math.cos(h),Math.sin(h));
 grupp.traverse(o=>{
 const m=o.material;if(!m||!/grastuva|vete/.test(m.name)||seen.has(m))return;seen.add(m);
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.customProgramCacheKey=function(){return key.call(this)+'|ekbro1'};
 m.onBeforeCompile=function(shader,renderer){
 before.call(this,shader,renderer);
 shader.uniforms.broPos={value:xy};shader.uniforms.broSize={value:new T.Vector2(bro.bredd*.5+.09,bro.langd*.5+.37)};
 shader.vertexShader='uniform vec4 broPos; uniform vec2 broSize;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 vec4 broP=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 broP=instanceMatrix*broP;
 #endif
 vec2 bd=(modelMatrix*broP).xz-broPos.xy;
 if(all(lessThan(abs(vec2(dot(bd,vec2(broPos.z,-broPos.w)),dot(bd,broPos.wz))),broSize))) transformed.y-=1.55;
 #include <project_vertex>`);
 };m.needsUpdate=true;
 })
}
