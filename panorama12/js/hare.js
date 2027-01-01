// Panorama 12 – haren som ledtråd: den springer undan när någon kommer för nära, så den som spanar ser att det rör sig där.
// Modell och kod: Spelstudion (CU V2, CW V1). Bara i den egna bilden: den skickas aldrig mellan telefonerna och ger inga poäng.
export const HARFIL = 'modeller/hare/Hare_V2.glb';
// Var den sitter och inom vilken månghörning den får röra sig. Öppet, kort gräs mellan de sidor som möts, aldrig på vägen, i diket eller i säden.
export const HARPLATSER = {
  falt: [
    { x: 41, z: 29.5, hage: [[1.5, 35.4], [1, 22.6], [54.6, 23], [54.6, 36.2]] },                                    // betet mellan häckarna öster om vägen
    { x: -28, z: -58.5, hage: [[-17, -52.6], [-13.5, -61], [-12, -67.6], [-54.6, -66.6], [-54.6, -51.2]] }          // betet väster om vägen, norr om slåtterängen
  ],
  prick: [
    { x: 35, z: 57, hage: [[1.5, 52.3], [62, 52.3], [62, 61.3], [1.5, 61.3]] },                                  // det slåttrade stråket mellan åkrarna i söder
    { x: -27, z: -57, hage: [[-62, -61.3], [-3.5, -61.3], [-3.5, -52.3], [-62, -52.3]] }                            // och i norr
  ]
};
// En enkel polygon per hare, i världsmetrar. Kontrollera även avståndet till
// alla kantsegment så att en sväng i en konkav hage aldrig skär över ett hörn.
function inne(p,x,z) {
  let ja=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++) {
    const a=p[j],b=p[i],u=b[0]-a[0],v=b[1]-a[1],dx=x-a[0],dz=z-a[1];
    if((a[1]>z)!==(b[1]>z) && dx<u*dz/v) ja=!ja;
    const t=Math.max(0,Math.min(1,(dx*u+dz*v)/(u*u+v*v||1)));
    if((dx-t*u)**2+(dz-t*v)**2<0.36**2) return false;
  }
  return ja;
}

// Kopiera leder och bind om de tre näten till samma egna skelett.
// Nodordningen i kopian är densamma som i originalet före LOD-installation.
function kopia(T,original) {
  const rot=original.clone(true), noder=new Map();
  function para(a,b) {
    noder.set(a,b);
    for(let i=0;i<a.children.length;i++) para(a.children[i],b.children[i]);
  }
  para(original,rot);
  const kloner=new Map();
  original.traverse(o=>{
    if(!o.isSkinnedMesh) return;
    if(!kloner.has(o.skeleton)) {
      const ben=o.skeleton.bones.map(b=>noder.get(b));
      kloner.set(o.skeleton,new T.Skeleton(ben,o.skeleton.boneInverses.map(m=>m.clone())));
    }
    noder.get(o).bind(kloner.get(o.skeleton),o.bindMatrix);
  });
  return rot;
}

const KLOT=[['Kropp',0,-0.071,0.102,'kropp'],['Kropp',0,0.064,0.083,'kropp'],
            ['Huvud',0.013,0.052,0.063,'huvud'],['Huvud',-0.003,0.113,0.045,'huvud']];
const BAK=0.09;

// K.blockerad som i betesdjur. I G kommer höjden från mark.js via huvud.js.
// Spelaren kan lämna sin fart som sjätte argument, annars mäts den från position.
export function skapaHare(THREE,{scen,K,modell,platser=[],fro=1944,pa=true,ljud=null,hojd=null}) {
  const mark=hojd || ((x,z)=>K.hojd(x,z));
  const grupp=new THREE.Group(), A=new THREE.Vector3(), B=new THREE.Vector3();
  const lista=[],djur=[];
  let tid=0, aktiv=!!pa, sistX=NaN,sistZ=NaN,siktkam=null,zoom=1;
  grupp.name='harar'; grupp.visible=aktiv;
  function fri(h,x,z) {
    if(!inne(h,x,z)) return false;
    const y=mark(x,z);
    return y>(K.vatten??-99)+0.15 && !K.blockerad(x,z,0.36,y+0.03,y+0.44);
  }
  function slum(k) {
    k.fro=(Math.imul(k.fro,1664525)+1013904223)>>>0;
    return k.fro/4294967296;
  }
  function bygg(p,id) {
    if(!Array.isArray(p.hage)||p.hage.length<3||!fri(p.hage,p.x,p.z)) return;
    const kropp=kopia(THREE,modell.scene), yttre=new THREE.Group(), lod=new THREE.LOD();
    const mixer=new THREE.AnimationMixer(kropp),klipp={},ben={},nat=[], fot=[];
    kropp.traverse(o=>{
      if(o.isBone) ben[o.name]=o;
      if(o.isSkinnedMesh) nat[Number(o.name.slice(-1))]=o;
    });
    nat[0].parent.add(lod);
    for(let i=0;i<3;i++) {
      const o=nat[i]; lod.add(o); o.visible=i===0; o.receiveShadow=true; o.castShadow=false;
      o.userData.roll='rorlig'; o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,0.2,0),0.85);
    }
    const led=nat[0].geometry.attributes.skinIndex;
    for(let i=0;i<led.count;i++) if([7,8,10,11,13,14,16,17].includes(led.getX(i))) fot.push(i);
    for(const a of modell.animations) klipp[a.name]=mixer.clipAction(a);
    yttre.name='hare';yttre.rotation.order='YXZ';yttre.add(kropp);grupp.add(yttre);
    lod.update=kam=>{
      const r=A.setFromMatrixPosition(yttre.matrixWorld).distanceTo(B.setFromMatrixPosition(kam.matrixWorld));
      const d=r/(kam===siktkam?zoom:1), n=d<25?0:d<60?1:2;
      for(let j=0;j<3;j++) nat[j].visible=j===n;
    };
    const k={id,plats:p};
    lista.push(k);djur.push({k,kropp,yttre,nat,ben,mixer,klipp,fot,lod,nu:null});
  }
  if(modell && platser) for(let i=0;i<platser.length && djur.length<2;i++) bygg(platser[i],i);
  if(djur.length) scen.add(grupp);
  function lugn(k) {
    k.lage='lugn'; k.fart=0;
    const r=slum(k);
    k.klipp=r<0.48?'Ata':r<0.86?'Sitt':'Lyssna';
    k.lyssnaOm=k.klipp==='Lyssna';
    k.kvar=k.klipp==='Lyssna'?1.4:1.9+slum(k)*4.7;
  }
  function start(k) {
    k.x=k.plats.x;k.z=k.plats.z;k.fro=(fro+Math.imul(k.id+1,0x9e3779b9))>>>0;
    k.rikt=k.v=slum(k)*Math.PI*2;k.dod=false;k.krypTid=-1e9;k.flykter=0;
    k.fas=0;k.lyssnaOm=false;k.markX=NaN;k.markZ=NaN;k.stracka=0;k.lyft=0;k.stopp=false;k.orsak='';k.lage='lugn';k.klipp='Sitt';
    k.kvar=1.1+slum(k)*2.5;k.fart=0;
  }
  // Högst 15 cm mellan kontrollerna. 36 cm fri radie, även vid ändpunkten.
  function vag(k,dx,dz,d) {
    const n=Math.ceil(d/0.15);
    let y=mark(k.x,k.z);
    for(let i=1;i<=n;i++) {
      const x=k.x+dx*d*i/n,z=k.z+dz*d*i/n;
      if(!fri(k.plats.hage,x,z)) return false;
      const next=mark(x,z);
      if(Math.abs(next-y)>0.62*d/n) return false;
      // Inte heller längs en brant kant (gropar och jordvallar): då skulle den springa på sidan.
      if(Math.abs(mark(x+0.2,z)-mark(x-0.2,z))>0.24 || Math.abs(mark(x,z+0.2)-mark(x,z-0.2))>0.24) return false;
      y=next;
    }
    return true;
  }
  // Hela språng om 1,20 m. Prova åt båda håll runt ett hinder och
  // korta vid behov. En instängd hare trycker hellre än att gå genom en vägg.
  function kurs(k) {
    const flyr=k.lage==='flykt';
    const bas=flyr?Math.atan2(k.x-k.hx,k.z-k.hz):k.v;
    const val=flyr?bas+k.sida*(0.39+0.25*slum(k)):bas+1.6*slum(k)-0.8;
    let hopp=flyr?Math.min(k.hopp,3+Math.floor(slum(k)*3)):1+Math.floor(2*slum(k));
    for(;hopp>=1;hopp--) {
      for(let i=0;i<24;i++) {
        const v=val+((i+1)>>1)*(i%2?1:-1)*Math.PI/12;
        if(flyr && hopp>1 && Math.cos(v-bas)<-0.14) continue;
        const dx=Math.sin(v),dz=Math.cos(v);
        if(!vag(k,dx,dz,1.2*hopp)) continue;
        k.v=v;k.dx=dx;k.dz=dz;k.etapp=1.2*hopp;
        if(!k.fart) k.fas=0;
        k.sida=-k.sida;k.fart=flyr?6.6+slum(k)*2.4:3;
        k.hopp-=hopp;k.klipp='Spring';
        return true;
      }
    }
    return false;
  }
  function tryck(k) {
    k.lage='tryck';k.klipp='Tryck';k.fart=0;k.kvar=10+15*slum(k);
  }
  function skram(k,x,z,orsak) {
    if(k.dod||k.lage==='varsel'||k.lage==='flykt') return;
    if(orsak==='kryp' && tid-k.krypTid<40-1e-9) return;
    k.hx=x;k.hz=z;k.orsak=orsak;k.lage='varsel';k.klipp='Lyssna';k.fart=0;
    k.lyssnaOm=true;k.kvar=0.4+slum(k)*0.6;k.stracka=0;k.stopp=false;
  }
  function folk(k,px,pz,soldater,stallning,fart) {
    let nara=Infinity,hx=0,hz=0,orsak='';
    for(let i=-1;i<(soldater?soldater.length:0);i++) {
      const s=i<0?null:soldater[i];
      if(i>=0 && (!s||s.lever===false||s.synlig===false)) continue;
      const x=s?s.x:px,z=s?s.z:pz,ligg=(s?s.stallning:stallning)==='ligg';
      if(ligg && tid-k.krypTid<40-1e-9) continue;
      const spring=(s?s.fart:fart)>3,r=ligg?9:spring?26:16;
      const d=(x-k.x)**2+(z-k.z)**2;
      if(d<=r*r && d<nara) { nara=d;hx=x;hz=z;orsak=ligg?'kryp':spring?'spring':'gang'; }
    }
    if(orsak) skram(k,hx,hz,orsak);
  }
  function steg(k,dt) {
    if(k.dod) return;
    if(k.fart>0) {
      let rest=dt;
      while(rest>1e-10) {
        const d=Math.min(k.etapp,rest*k.fart);
        if(!vag(k,k.dx,k.dz,d)) {
          if(k.lage==='flykt') {
            // Ändrat hinder sedan förra steget. Välj en ny rörelse
            // från den aktuella punkten utan att fylla på flyktbudgeten.
            k.hopp+=Math.round(k.etapp/1.2);
            k.hopp=Math.min(k.hopp,Math.floor((45-k.stracka)/1.2));
            if(!k.hopp || !kurs(k)) { k.stopp=k.stracka<25;tryck(k); }
          } else lugn(k);
          return;
        }
        k.fas=(k.fas+d/3)%0.4;
        k.x+=d*k.dx;k.z+=d*k.dz;k.etapp-=d;rest-=d/k.fart;
        if(k.lage==='flykt') k.stracka+=d;
        if(k.etapp>1e-8) return;
        if(k.lage==='hopp') { lugn(k);return; }
        if(!k.hopp) { tryck(k);return; }
        if(!kurs(k)) { k.stopp=true;tryck(k);return; }
      }
      return;
    }
    k.kvar-=dt;
    if(k.kvar>1e-9) return;
    if(k.lage==='varsel') {
      k.lage='flykt';k.hopp=22+Math.floor(slum(k)*16);k.sida=slum(k)<0.5?1:-1;
      if(!kurs(k)) { k.stopp=true;tryck(k);return; }
      if(k.orsak==='kryp') k.krypTid=tid;
      k.flykter++;
    } else if(k.lage==='lugn' && slum(k)<0.38) {
      k.lage='hopp'; k.hopp=2; k.sida=1;
      if(!kurs(k)) lugn(k);
    } else lugn(k);
  }
  function pose(d,dt,px,pz) {
    const k=d.k,a=d.klipp[k.klipp];
    if(k.lyssnaOm && a===d.nu) a.reset().play();
    k.lyssnaOm=false;
    if(a!==d.nu) {
      a.reset(); const en=k.klipp==='Fall'||k.klipp==='Lyssna';
      a.setLoop(en?THREE.LoopOnce:THREE.LoopRepeat,en?1:Infinity);a.clampWhenFinished=en;
      if(d.nu) { if(d.nu===d.klipp.Spring) d.nu.timeScale=1; d.nu.fadeOut(BAK);a.fadeIn(BAK); }
      a.play();d.nu=a;
    }
    // Rubba inte gångfasen vid ett hörn. 3 m/s i källklippet.
    if(k.klipp==='Spring') {a.timeScale=0;a.time=k.fas;}
    else a.timeScale=1;
    d.mixer.update(dt);
    if(k.x!==k.markX || k.z!==k.markZ) {
      k.markX=k.x;k.markZ=k.z; k.y=mark(k.x,k.z);
      k.sx=(mark(k.x+0.15,k.z)-mark(k.x-0.15,k.z))/0.3;
      k.sz=(mark(k.x,k.z+0.15)-mark(k.x,k.z-0.15))/0.3;
    }
    const sx=k.sx,sz=k.sz;
    // Vrid genom svängen, som mest en tiondels sekund för 90 grader.
    const delta=Math.atan2(Math.sin(k.v-k.rikt),Math.cos(k.v-k.rikt));
    if(!k.dod) k.rikt+=Math.max(-16*dt,Math.min(16*dt,delta));
    const c=Math.cos(k.rikt),s=Math.sin(k.rikt);
    d.yttre.rotation.set(-Math.atan(sx*s+sz*c),k.rikt,Math.atan(sx*c-sz*s));
    d.yttre.position.set(k.x,k.y,k.z);
    k.lyft=0;
    if(k.dod && a.time<=BAK+1e-8) {
      d.yttre.updateMatrixWorld(true);
      for(let j=0;j<d.fot.length;j++) {
        d.nat[0].getVertexPosition(d.fot[j],A);
        k.lyft=Math.max(k.lyft,-A.y);
      }
      d.yttre.position.y+=k.lyft;
    }
    const nara=(px-k.x)**2+(pz-k.z)**2<625;
    for(let i=0;i<3;i++) d.nat[i].castShadow=nara;
  }
  function uppdatera(dt,px,pz,soldater=null,stallning='sta',fart=NaN) {
    if(!aktiv || !(dt>=0 && Number.isFinite(dt))) return;
    if(!Number.isFinite(fart)) fart=dt>0 && Number.isFinite(sistX)?Math.hypot(px-sistX,pz-sistZ)/dt:0;
    sistX=px;sistZ=pz;
    tid+=dt;
    for(let i=0;i<djur.length;i++) {
      const d=djur[i],k=d.k;
      if(k.lage==='lugn'||k.lage==='hopp') folk(k,px,pz,soldater,stallning,fart);
      steg(k,dt);pose(d,dt,px,pz);
    }
  }
  function small(x,z,sort='skott') {
    if(!aktiv || (sort!=='skott' && sort!=='granat')) return;
    const r=sort==='granat'?90:40;
    for(let i=0;i<lista.length;i++) {
      const k=lista[i];
      if((x-k.x)**2+(z-k.z)**2<=r*r) skram(k,x,z,sort);
    }
  }
  function sprang(x,z) { small(x,z,'granat');return 0; }
  function strale(o,r,langd) {
    if(!aktiv) return null;
    let dj=null,del=null,t=langd;
    for(let i=0;i<djur.length;i++) {
      const d=djur[i];
      if(d.k.dod) continue;
      d.yttre.updateWorldMatrix(true,true);
      for(let j=0;j<KLOT.length;j++) {
        const q=KLOT[j];
        A.set(0,q[1],q[2]).applyMatrix4(d.ben[q[0]].matrixWorld).sub(o);
        const b=A.dot(r),c=A.lengthSq()-q[3]*q[3],u=b*b-c;
        if(u<0 || (b<0 && c>0)) continue;
        const a=Math.max(0,b-Math.sqrt(u));
        if(a<t) { t=a;dj=d.k;del=q[4]; }
      }
    }
    return dj?{djur:dj,t,del}:null;
  }
  function traffad(k,dx=0,dz=0,h=null) {
    if(!aktiv || !k || k.dod || !lista.includes(k)) return false;
    k.dod=true;k.lage='fall';k.klipp='Fall';k.fart=0;
    return true;
  }
  function satt(nu) { grupp.visible=aktiv=!!nu; }
  function sikte(k,z) { siktkam=k;zoom=Math.max(1,z||1); }
  function nollstall() {
    tid=0;sistX=sistZ=NaN;
    for(let i=0;i<djur.length;i++) {
      const d=djur[i]; d.mixer.stopAllAction();d.nu=null;
      start(d.k);pose(d,0,1e6,1e6);
    }
  }
  nollstall();
  return {art:'hare',lista,djur,grupp,uppdatera,small,sprang,strale,traffad,satt,nollstall,sikte};
}
