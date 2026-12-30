// Panorama 12 – horisonten: bakgrundskulissen runt banan, med rök över staden och flyg långt borta. Fredriks leverans Horisont v4 (ChatGPT, mejl 27 december).
// Ändrat här: bilden skickas in (val.bild), så att den kan ligga i banans låsta paket. Riktningarna kommer från js/riktmarken.js.
// Grader medurs från norr (-Z). Kusten upptar en sektor inklusive uddarna.
export const profiler={
 falt:{hav:90,sektor:106,hojd:1,djup:1},
 byn:{hav:315,sektor:83,hojd:.89,djup:1.15},
 prick:{hav:270,sektor:119,hojd:1.12,djup:1.32},
 husbro:{hav:270,sektor:119,hojd:1.12,djup:1.32}
};
export async function skapaLandskap(T,scen,bana,grans,val={}){
 const typ=["berg","by","stad","kust"].includes(val.typ)?val.typ:"stad"; const bild=val.bild||await new T.TextureLoader().loadAsync(val.url);
 bild.colorSpace=T.SRGBColorSpace;bild.wrapS=T.RepeatWrapping;
 const geo=new T.PlaneGeometry(1,1,128,3),p=geo.attributes.position;
 const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,uniforms:{bild:{value:bild},px:{value:1/((bild.image&&bild.image.height)||1024)}},
 vertexShader:`varying vec2 st;
 void main(){st=uv;vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
 float kust=${typ==="kust"?"1.":"0."}*(1.-smoothstep(.102,.166,abs(fract(st.x+.359375)-.5)));
 vec3 delta=pos-cameraPosition;
 vec2 fram=-vec2(viewMatrix[0][2],viewMatrix[2][2]);
 float djup=max(dot(fram,delta.xz)/max(length(fram),.001),.2*length(delta.xz));
 delta.y=mix(delta.y,position.y*djup/length(position.xz),kust);
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*delta,1.);
 gl_Position.z=gl_Position.w;}`,
 fragmentShader:`varying vec2 st;uniform sampler2D bild;uniform float px;
 void main(){vec4 c=texture2D(bild,st);if(c.a<.2)discard;
 // Trädkronorna mot himlen hade en ljus rand från fotot: nära kanten tas färgen några bildpunkter längre ner, och kanten tonas i stället för att klippas
 float ovan=min(texture2D(bild,st+vec2(0.,2.5*px)).a,min(texture2D(bild,st+vec2(2.*px,1.*px)).a,texture2D(bild,st+vec2(-2.*px,1.*px)).a)),kant=1.-smoothstep(.55,.98,min(ovan,c.a));
 if(kant>.01){vec4 a=texture2D(bild,st-vec2(0.,4.*px)),b=texture2D(bild,st-vec2(0.,7.*px));vec3 u=min(a.a>.6?a.rgb:c.rgb,b.a>.6?b.rgb:c.rgb);c.rgb=mix(c.rgb,min(c.rgb,u),kant);}
 gl_FragColor=vec4(mix(c.rgb,vec3(.54,.62,.70),.045+.145*st.y),smoothstep(.3,.72,c.a));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const m=new T.Mesh(geo,mat);m.name="Landskap";m.renderOrder=-9;m.frustumCulled=false;m.raycast=()=>{};
 const g=grans||{x0:-60,x1:60,z0:-100,z1:100},rx=(g.x1-g.x0)/2,rz=(g.z1-g.z0)/2;
 m.position.set(g.x0+rx,0,g.z0+rz);
 const cfg={...profiler.falt,...profiler[bana],...val};
 m.anpassa=(ny={})=>{
 Object.assign(cfg,ny);const {hav,sektor,hojd,djup}=cfg;
 const span=T.MathUtils.clamp(sektor,65,136),s=36/128;
 for(let i=0;i<p.count;i++){
 const u=geo.attributes.uv.getX(i),v=geo.attributes.uv.getY(i);
 const a=(hav-span/2+(u<=s?span*u/s:span+(360-span)*(u-s)/(1-s)))*Math.PI/180;
 const land=typ!=="kust"?0:T.MathUtils.smoothstep(Math.min(Math.abs(u-s/2),1-Math.abs(u-s/2)),.118,.25);
 const r=(Math.max(500,Math.hypot(rx,rz)*3)+v*320)*T.MathUtils.clamp(djup,.8,2);
 const h=(typ==="kust"?1:T.MathUtils.clamp(hojd,.72,1.35))*.347*(1+land*(T.MathUtils.clamp(hojd,.72,1.35)-1))*(1+(1-land)*({berg:.42,by:0,stad:.08,kust:0}[typ]));
 p.setXYZ(i,r*Math.sin(a),r*(v*h-.052),-r*Math.cos(a));
 }
 p.needsUpdate=true;geo.computeBoundingSphere();return m;
 };
 scen.add(m);m.anpassa();
 const eff=[],rad=Math.PI/180,nav=new T.Group();nav.position.copy(m.position);scen.add(nav);
 const shader=(geo,fragmentShader,uniforms,order)=>{
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms,vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,fragmentShader});
 mat.forceSinglePass=true;const obj=new T.Mesh(geo,mat);obj.frustumCulled=false;obj.renderOrder=order;obj.raycast=()=>{};nav.add(obj);eff.push(obj);return obj;
 };
 const tid={value:0},rok=[];
 if(typ==='stad'&&val.rok!==false)for(const [u,v,size] of [[.42,.508,1],[.645,.48,.65],[.272,.53,.45]]){
 const o=shader(new T.PlaneGeometry(1,1),`varying vec2 st;uniform float t,seed;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){float y=st.y;vec2 q=vec2(st.x-.24-y*y*.39,y-t*.053)+seed;
 float b=.54*n(q*9.)+.27*n(q*19.)+.13*n(q*41.)+.06*n(q*85.);
 float x=st.x-.24-y*y*.39+(b-.5)*(.09+.33*y);
 float a=1.-smoothstep(.0,.049+y*.31,abs(x));
 a*=smoothstep(.0,.05,y)*(1.-smoothstep(.14,1.,y))*smoothstep(.12,.62,b)*.88;
 gl_FragColor=vec4(vec3(.048,.041,.039)+b*.15+y*.12,a);
 #include <colorspace_fragment>
 }`,{t:tid,seed:{value:u*61}},-7);
 rok.push({o,u,v,size});
 }
 // Ett sammanslaget flygplansnät. Längdaxel +X, spännvidd längs Z.
 const verts=[],tri=(a,b,c)=>verts.push(...a,...b,...c),quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
 const kropp=(x,y,z,l,h,w)=>{
 const ring=(i,a)=>[x+l*[-.5,-.06,.36,.5][i],y+h*[.14,1,.84,.32][i]*Math.sin(a),z+w*[.13,1,.86,.4][i]*Math.cos(a)];
 for(let j=0;j<3;j++)for(let k=0;k<8;k++){let a=k*Math.PI/4,b=a+Math.PI/4;quad(ring(j,a),ring(j,b),ring(j+1,b),ring(j+1,a))}
 };
 kropp(0,0,0,13,1,.87);kropp(1,.78,0,4,.72,.69);
 for(const d of [-1,1]){
 quad([-1,-.2,0],[2.5,-.2,0],[1.6,.33,8*d],[-.05,.33,8*d]);
 quad([-6.4,.15,0],[-4,.15,0],[-4.8,.26,3*d],[-6,.26,3*d]);
 kropp(1.7,-.05,3*d,4,.7,.62);
 }
 quad([-6.4,0,0],[-6.2,2.4,0],[-5.4,2.2,0],[-4,0,0]);
 const flyGeo=new T.BufferGeometry();flyGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 const fast=Number(val.flyg),auto=![0,1,2,3,4].includes(fast),antal=auto?4:fast,plan=[];
 const flyggrupp=new T.Group();nav.add(flyggrupp);
 let seed=(val.seed??Math.floor(Math.random()*4294967296))>>>0;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let bag=[],events=[];
 m.passage=index=>{
 while(events.length<=index){
 const prev=events.at(-1);
 if(!bag.length){
 bag=[1,2,3,4];
 for(let i=3;i>0;i--){let j=Math.floor(rnd()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
 if(bag[3]===prev?.antal)[bag[0],bag[3]]=[bag[3],bag[0]];
 }
 const n=auto?bag.pop():fast;
 const mitt=prev?prev.mitt+60+Math.floor(rnd()*61):25+Math.floor(rnd()*21);
 const vinkel=prev?(prev.vinkel+(rnd()<.5?1:-1)*(57+84*rnd())+360)%360:0;
 const sida=prev?-prev.sida:1;
 const dist=255+38*rnd();
 events.push({antal:n,mitt,vinkel,sida,dist,fart:87+25*rnd(),hojd:dist*(.365+.043*rnd()),bank:-.31+.14*rnd()});
 }
 return events[index]
 };
 let nr=0;
 for(let i=0;i<antal;i++)plan.push(shader(flyGeo,`uniform float syn;void main(){gl_FragColor=vec4(.054,.064,.071,syn);
 #include <colorspace_fragment>
 }`,{syn:{value:1}},-6));
 const form=m.anpassa;
 m.anpassa=ny=>{
 form(ny);nav.rotation.y=-cfg.hav*rad;
 for(const {o,u,v,size} of rok){
 const a=(u-.5)*T.MathUtils.clamp(cfg.sektor,65,136)*rad,r=(Math.max(500,Math.hypot(rx,rz)*3)+320*v)*T.MathUtils.clamp(cfg.djup,.8,2);
 const h=r*size*.34,w=h*1.14;
 o.rotation.y=-a;o.scale.set(w,h,1);
 o.position.set(Math.sin(a)*r+.26*w*Math.cos(a),r*(v*.347*1.08*T.MathUtils.clamp(cfg.hojd,.72,1.35)-.052)+h*.5,-Math.cos(a)*r+.26*w*Math.sin(a));
 }return m;
 };
 for(const o of plan)flyggrupp.add(o);
 m.steg=t=>{
 tid.value=t;if(!antal)return;
 while(nr>0&&t<m.passage(nr-1).mitt+9)nr--;
 while(t>=m.passage(nr).mitt+9)nr++;
 const e=m.passage(nr),s=t-e.mitt;
 flyggrupp.visible=Math.abs(s)<9;
 if(!flyggrupp.visible)return;
 flyggrupp.rotation.y=-e.vinkel*rad;
 plan.forEach((o,i)=>{
 o.visible=i<e.antal;if(!o.visible)return;
 const x=s*e.fart-[0,32,55,89][i],z=-e.dist+[0,21,-24,36][i];
 o.position.set(e.sida*x,e.hojd+1.5*i+.024*x,z+.065*x);
 o.rotation.set(e.bank+.1*Math.sin(.63*s),e.sida===1?-.065:Math.PI+.065,.024,'YZX');
 o.material.uniforms.syn.value=1-T.MathUtils.smoothstep(Math.abs(s),6,9);
 });
 };
 m.taBort=()=>{scen.remove(m,nav);for(const o of eff){if(o.geometry!==flyGeo)o.geometry.dispose();o.material.dispose()}flyGeo.dispose();geo.dispose();mat.dispose();bild.dispose()};
 m.steg(0);return m.anpassa();
}
