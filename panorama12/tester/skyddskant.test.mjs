// Kanten på ett skydd (underlag: ChatGPT:s granskning CI, 1 januari).
// Del 1: pricken i kikaren. Nuddar den en fiende som syns är det en träff, också när mitten ligger en hårsmån in på muren bredvid (högst 1,4 punkter: 4 cm på 300 meter).
//   Det är meningen: på en man som tittar upp ur en skyttegrav är den kanten upp till en åttondel av det man kan träffa.
{
 const {readFileSync}=await import('node:fs'), {skapaKollision}=await import('../js/kollision.js');
 const read=n=>readFileSync(new URL('../js/'+n+'.js',import.meta.url),'utf8'), sk=read('siktbild'),va=read('vapen');
 const snip=(s,start,end)=>{let i=s.indexOf(start),j=s.indexOf(end,i+1);if(i<0||j<i)throw Error(start);return s.slice(i,j)};
 const under=snip(sk,'function under(','\n  return {');
 const sikt=snip(va,'const underPunkten =','function skjut(');
 const val=snip(va,va.includes('const provInfo = {}')?'const provInfo = {}':'const sedd = underPunkten','    if (traff) {');
 for(const [namn,offset,stopp,vantat] of [['mitten en hårsmån in på muren',1,10,'soldat'],['helt täckt',8,10,'form'],['synlig mitt, grov låda',0,10,'soldat'],['fri kant',1,null,'soldat'],['bakre vägg',1,21,'soldat']]){
  const K=skapaKollision({hojd:()=>-2});if(stopp)K.laggLada({x:0,z:-stopp-.1,bx:1,bz:.1,y0:-1,y1:1});
  const tr=K.strale(0,0,0,0,0,-1,22,'kula'), soldat={};
  const renderer={shadowMap:{},info:{render:{frame:0}},setRenderTarget(){},render(){},readRenderTargetPixels(_,x,y,w,h,buf){if(offset<=5)buf[4*(60+offset)]=4}};
  const env={renderer,stall(){},rt:{width:256},RUTA:11,prov:new Uint8Array(484),provrt:{},kam:{setViewOffset(){},clearViewOffset(){}},SIKTNARA:{},naraFor:()=>1,scen:{},T:{hel:true},D:{auto:false},siktRiktning:()=>null,sikV:{},helvinkel:()=>1,verklig:()=>20,I:{},sikte:{},rigg:{visible:true},soldater:{maska:()=>red=>red===4?soldat:null,narmastDel:()=>({del:'kropp',t:19.84})},oga:{x:0,y:0,z:0},rikt:{x:0,y:0,z:-1},sr:{copy(){}},malLista:null,banan:()=>({traff:tr&&{typ:'form',t:tr.t}})};
  const typ=Function(...Object.keys(env),under+'\nconst siktbild={under,pixelkvot:2};'+sikt+val+'\nreturn traff?.typ')(...Object.values(env));
  console.log(typ===vantat?'ok  ':'FEL ','pricken:',namn,'→',typ);if(typ!==vantat)process.exitCode=1;
 }
}
// Del 2: datorns kula mot spelaren. Den måste nå in i kroppens träffyta innan den tar stopp. Förr gav den skada också när den hade stannat i ett hörn upp till 30 cm framför.
{
 const {readFileSync:las}=await import('node:fs'), {strict:krav}=await import('node:assert');
 const {skapaKollision}=await import('../js/kollision.js'), {TRAFFREGLER,traffskada}=await import('../js/traffregler.js');
 const js=n=>las(new URL('../js/'+n+'.js',import.meta.url),'utf8');
 function del(n,start){const s=js(n), i=s.indexOf(start), j=s.indexOf('\n  }',i);krav(i>=0&&j>i);return s.slice(i,j+4)}
 const motStracka=Function('return '+js('traffyta').match(/function motStracka\([\s\S]*?\n\}/)[0])();
 const HUVUDRADIE=+js('lag').match(/const HUVUDRADIE = ([.0-9]+)/)[1];
 class V{
  constructor(x=0,y=0,z=0){this.set(x,y,z)}
  set(x,y,z){Object.assign(this,{x,y,z});return this}
  clone(){return new V().copy(this)}
  copy(p){return this.set(p.x,p.y,p.z)}
  add(p){return this.addScaledVector(p,1)}
  addScaledVector(p,w){return this.set(this.x+p.x*w,this.y+p.y*w,this.z+p.z*w)}
  crossVectors(p,q){return this.set(p.y*q.z-p.z*q.y,p.z*q.x-p.x*q.z,p.x*q.y-p.y*q.x)}
  applyQuaternion(){return this} // identitet
  length(){return Math.hypot(this.x,this.y,this.z)}
  normalize(){return this.multiplyScalar(1/this.length())}
  multiplyScalar(w){return this.set(this.x*w,this.y*w,this.z*w)}
 }
 const noop=()=>{};
 function prova(namn,lag,typ,mal=0.26){
  const horn=typ.startsWith('horn'), h=horn?1.485:.62*1.6;
  if(horn)mal=.169;
  const K=skapaKollision({hojd:()=>0}), P={x:mal,y:0,z:10,oga:1.6,arSpelare:true,sida:0,lever:true};
  if(horn){
   P.huvud={x:mal,y:h,z:10};P.x+=.46;P.z+=.15;
   K.laggLada({x:.68,z:9.4,bx:.25,bz:.2,y0:0,y1:3});
   krav(!K.fritt(0,h,0,P.x,.62*P.oga,P.z,'kula'));
   if(typ==='horn')K.laggLada({x:.001-2*Math.SQRT2,z:9.954,bx:2,bz:2,rot:Math.PI/4,y0:0,y1:3});
  }
  if(typ==='yta')K.laggLada({x:0,z:10,bx:1,bz:.03,ga:false,y0:0,y1:3}); // tunn kulspärr när kroppen sticker fram
  if(typ==='stam')K.laggCylinder({x:-.3499,z:9.71,r:.35,y0:0,y1:5,material:'tra'});
  if(typ==='mur'||typ==='hus'){
   const v=typ==='mur'?.18:2;
   K.laggLada({x:.003-(2+v)/Math.SQRT2,z:9.71+(2-v)/Math.SQRT2,rot:Math.PI/4,bx:2,bz:v,y0:0,y1:typ==='hus'?5:1.2});
  }
  if(typ==='tatt')K.laggLada({x:0,z:6,bx:2,bz:.25,y0:0,y1:3});
  if(typ==='bakom')K.laggLada({x:0,z:11,bx:2,bz:.25,y0:0,y1:3});
  krav(!K.blockerad(P.x,P.z,.32,0,1.8));
  if(!['tatt','yta'].includes(typ))krav(K.fritt(0,h,0,mal,h,10,'kula'));
  const stopp=K.strale(0,h,0,0,0,1,70,'kula')?.t??Infinity;
  const vantat=stopp<10-Math.sqrt((horn?.17:.27)**2-mal**2)?0:20;
  let skada=0,stoppTraff=false,anrop=0;
  // Styr bara spridningen så skottet går längs +Z vid X=0 trots att spelaren står vid X=0,26.
  const a=new V(0,h,0),s={def:{},vap:{myn:a.clone()},gp:new V(),sida:1,halsa:100,ensam:true};
  P.skada=m=>{skada+=m};
  const env={K,a,P,s,spelare:P,V,UPP:new V(0,1,0),motStracka,HUVUDRADIE,TRAFFREGLER,traffskada,
   gauss:()=>anrop++?0:mal/10/.02,grundfel:()=>.01,riktfel:()=>({faktor:1}),lardeAvSkott:noop,
   b:new V(),c:new V(),d:new V(),p0:new V(),p1:new V(),RS:{},S:{takt:1,traff:1},I:{fiendeTraff:1,fiendeTakt:1},
   fx:{mynning:noop,traff:()=>{stoppTraff=true}},ljud:{S:{skott:noop,traff:noop}},larmaNara:noop,vid:noop,
   tur:new Map(),lista:[P],L:{traff:[1,1],takt:[1,1]},INRIKTNING:{},val:{tur:{spelare:[1,1]}},mellan:()=>1,slump:()=>.5,hyp:Math.hypot};
  const f=lag?del('lag','function skott(s, a, p)'):del('soldat','function skjut(s)');
  const fn=Function(...Object.keys(env),'return '+f)(...Object.values(env));
  if(lag){const q=fn(s,a,{mal:P,x:mal,y:h,z:10});krav(Math.abs(q.r[0])<1e-10);stoppTraff=!!q.tr}
  else {fn(s);krav(Math.abs(env.b.x)<1e-10)}
  const ok=skada===vantat && stoppTraff===(vantat===0);
  console.log(ok?'ok  ':'FEL ','datorns skott ('+namn+'):',typ,'stopp',stopp.toFixed(2),'m, skada',skada,'väntat',vantat);if(!ok)process.exitCode=1;
 }
 for(const lag of [false,true])for(const typ of ['mur','hus','stam','horn','hornFritt','fri','bakom','tatt','yta'])prova(lag?'lag':'soldat',lag,typ);
}
