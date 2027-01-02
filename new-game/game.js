const T=THREE,$=id=>document.getElementById(id),R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let S={coins:0,max:1,gun:0,msl:0,arm:0,eng:0};
try{Object.assign(S,JSON.parse(localStorage.ds50||'{}'))}catch(e){}
const save=()=>{try{localStorage.ds50=JSON.stringify(S)}catch(e){}};

const ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.appendChild(ren.domElement);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(70,1,1,900);
sc.fog=new T.Fog(0xc9744c,150,560);sc.background=new T.Color(0xc9744c);
function size(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}onresize=size;size();
sc.add(new T.HemisphereLight(0x8a78c0,0x7a3a20,.8));
const sun=new T.DirectionalLight(0xffa850,1.5);sc.add(sun,sun.target);
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-130,right:130,top:130,bottom:-130,near:1,far:500});sun.shadow.bias=-.0008;sun.shadow.normalBias=.6;

const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),gr=c.createRadialGradient(32,32,0,32,32,32);
gr.addColorStop(0,'#fff');gr.addColorStop(.35,'#fffa');gr.addColorStop(1,'#fff0');c.fillStyle=gr;c.fillRect(0,0,64,64);
const tex=new T.CanvasTexture(cv);
const glow=(col,s,add=true)=>{const p=new T.Sprite(new T.SpriteMaterial({map:tex,color:col,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));p.scale.set(s,s,1);return p};
const sunS=glow(0xffc060,190);sunS.material.fog=false;sc.add(sunS);

let fxc=null;if(T.UnrealBloomPass){fxc=new T.EffectComposer(ren);fxc.addPass(new T.RenderPass(sc,cam));fxc.addPass(new T.UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.9,.55,.82));var post=new T.ShaderPass({uniforms:{tDiffuse:{value:null},k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform sampler2D tDiffuse;uniform float k;varying vec2 u;void main(){vec2 d=u-.5;float e=dot(d,d);vec3 c=vec3(0.);for(int i=0;i<8;i++)c+=texture2D(tDiffuse,u-d*float(i)*k*e).rgb;c/=8.;c=(c-.5)*1.08+.5;c*=vec3(1.05,1.,.93);gl_FragColor=vec4(c*(1.-e*.7),1.);}'});fxc.addPass(post);onresize=()=>{size();fxc.setSize(innerWidth,innerHeight)}}

let ac,out,nb,eng,muted=false;
function audio(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.gain.value=muted?0:.6;out.connect(ac.destination);
nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
const s=ac.createBufferSource(),f=ac.createBiquadFilter();eng=ac.createGain();s.buffer=nb;s.loop=true;f.frequency.value=260;eng.gain.value=0;s.connect(f);f.connect(eng);eng.connect(out);s.start()}
function env(v,len){const g=ac.createGain(),n=ac.currentTime;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+len);g.connect(out);return g}
function noise(v,len,f0,f1){if(!ac)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),n=ac.currentTime;s.buffer=nb;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(f1,n+len);s.connect(f);f.connect(env(v,len));s.loop=true;s.start(n,Math.random());s.stop(n+len)}
function tone(a,b,v,len,type='sine'){if(!ac)return;const o=ac.createOscillator(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(b,n+len);o.connect(env(v,len));o.start(n);o.stop(n+len)}
$('snd').onclick=()=>{muted=!muted;audio();if(out)out.gain.value=muted?0:.6;$('snd').textContent=muted?'Sound off':'Sound on'};

// terrain
const W=500,L=240,tm=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,envMapIntensity:.35});
const hs=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
function N(x,z){const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a*=a*(3-2*a);b*=b*(3-2*b);return(hs(i,j)*(1-a)+hs(i+1,j)*a)*(1-b)+(hs(i,j+1)*(1-a)+hs(i+1,j+1)*a)*b}
function H(x,z){const m=cl((Math.abs(x)-42)/45,0,1),d=1-Math.abs(Math.sin(z*.06+N(x*.03,z*.02)*6));return d*d*5+N(x*.08,z*.08)*2-7+m*(14+46*N(x*.025,z*.018)+16*N(x*.08,z*.07))}
const chunks=[0,1,2].map(i=>{const g=new T.PlaneGeometry(W,L,64,32);g.rotateX(-Math.PI/2);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));const m=new T.Mesh(g,tm);m.castShadow=m.receiveShadow=true;sc.add(m);build(m,-i*L);return m});
function build(m,z){m.position.z=z;const p=m.geometry.attributes.position,col=m.geometry.attributes.color,k=new T.Color();
for(let i=0;i<p.count;i++){const x=p.getX(i),wz=p.getZ(i)+z,h=H(x,wz);p.setY(i,h);k.set(h<8?0xd8955a:Math.floor(h/7)%2?0x8c3f28:0xb55c32);col.setXYZ(i,k.r,k.g,k.b)}
p.needsUpdate=col.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere()}

const kv=document.createElement('canvas');kv.width=4;kv.height=256;const kc=kv.getContext('2d'),kg=kc.createLinearGradient(0,0,0,256);
[[0,'#241a4a'],[.3,'#6a3f6e'],[.45,'#f29a55'],[.5,'#ffc27a'],[.56,'#a85c3a'],[1,'#4a2418']].forEach(s=>kg.addColorStop(...s));kc.fillStyle=kg;kc.fillRect(0,0,4,256);
const sky=new T.CanvasTexture(kv),dome=new T.Mesh(new T.SphereGeometry(800,24,32),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false}));sc.add(dome);
sc.environment=new T.PMREMGenerator(ren).fromEquirectangular(sky).texture;

// F-16-inspired fighter: single engine, swept wings, single vertical tail and bubble canopy.
function jet(col){
 const g=new T.Group();
 const body=new T.MeshStandardMaterial({color:col,metalness:.72,roughness:.34});
 const dark=new T.MeshStandardMaterial({color:0x202a34,metalness:.72,roughness:.3});
 const glass=new T.MeshStandardMaterial({color:0x5b9eae,metalness:.72,roughness:.16,transparent:true,opacity:.88});
 const trim=new T.MeshStandardMaterial({color:0xd5b36a,metalness:.9,roughness:.22});
 const add=(geo,mat,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
 const plate=(pts,mat,y=0)=>{const sh=new T.Shape();pts.forEach((p,i)=>sh[i?'lineTo':'moveTo'](p[0],p[1]));const o=add(new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.035,bevelThickness:.025}),mat,0,y);o.rotation.x=Math.PI/2;return o};
 // Fuselage and pointed nose (nose faces -Z, the direction of travel).
 const fus=add(new T.CylinderGeometry(.48,.62,7.2,18,1),body);fus.rotation.x=Math.PI/2;
 const nose=add(new T.ConeGeometry(.48,2.2,18),body,0,0,-4.65);nose.rotation.x=-Math.PI/2;
 const rear=add(new T.CylinderGeometry(.62,.43,.65,18),dark,0,0,3.75);rear.rotation.x=Math.PI/2;
 // Bubble canopy and dark cockpit rim.
 const rim=add(new T.SphereGeometry(.48,20,12),dark,0,.38,-1.65);rim.scale.set(.82,.55,1.85);
 const canopy=add(new T.SphereGeometry(.43,24,16),glass,0,.48,-1.72);canopy.scale.set(.78,.52,1.72);
 // Swept main wings, horizontal stabilizers and the single canted vertical fin.
 const wing=[[-.48,-1.15],[-3.75,1.15],[-3.35,2.15],[-.48,.75]];
 plate(wing,body,.02);plate(wing.map(([x,z])=>[-x,z]),body,.02);
 const tail=[[-.42,2.25],[-1.75,3.45],[-1.55,3.85],[-.42,3.45]];
 plate(tail,body,.01);plate(tail.map(([x,z])=>[-x,z]),body,.01);
 const fin=plate([[-.42,1.25],[-.55,3.55],[.42,3.05],[.42,1.2]],body,.16);
 fin.rotation.x=0;fin.rotation.y=0;
 // Engine intake beneath the fuselage and exhaust nozzle at the rear.
 const intake=add(new T.BoxGeometry(.72,.28,.9),dark,0,-.42,1.55);
 const nozzle=add(new T.CylinderGeometry(.34,.42,.42,20),dark,0,0,4.12);nozzle.rotation.x=Math.PI/2;
 const inner=add(new T.CircleGeometry(.29,20),trim,0,0,4.35);
 // Wingtip stores / missiles.
 for(const side of [-1,1]){
  const rail=add(new T.CylinderGeometry(.075,.075,1.25,8),dark,side*3.42,.02,.95);rail.rotation.z=Math.PI/2;
  const missile=add(new T.ConeGeometry(.095,.55,10),trim,side*3.42,.02,.05);missile.rotation.x=-Math.PI/2;
 }
 const exhaust=glow(0xff7a20,2.2);exhaust.position.set(0,0,4.35);g.add(exhaust);
 sc.add(g);return g;
}
const me=jet(0xaab4c4);

let mode='menu',lvl=1,hp,max,kills,need,got,foes=[],shots=[],coins=[],obs=[],ot=3,fx=[],tx=0,ty=16,firing=false,time=0,bossOut=false,bossDown=false,hurt=0,sta=100,tired=false,gt=0,mt=0,st=0,ct=0,t=0;
// Custom embossed DANAT coin texture, used on both faces of the collectible.
const coinCanvas=document.createElement('canvas');coinCanvas.width=coinCanvas.height=256;
const coinCtx=coinCanvas.getContext('2d');
const coinGrad=coinCtx.createRadialGradient(92,76,12,128,128,150);
coinGrad.addColorStop(0,'#fff3a6');coinGrad.addColorStop(.45,'#e7ad24');coinGrad.addColorStop(1,'#81500c');
coinCtx.fillStyle=coinGrad;coinCtx.fillRect(0,0,256,256);
coinCtx.strokeStyle='#fff0a0';coinCtx.lineWidth=9;coinCtx.beginPath();coinCtx.arc(128,128,108,0,Math.PI*2);coinCtx.stroke();
coinCtx.strokeStyle='#8b5b12';coinCtx.lineWidth=4;coinCtx.beginPath();coinCtx.arc(128,128,91,0,Math.PI*2);coinCtx.stroke();
coinCtx.fillStyle='#fff1a0';coinCtx.font='bold 43px system-ui';coinCtx.textAlign='center';coinCtx.textBaseline='middle';coinCtx.fillText('DANAT',128,123);
coinCtx.font='bold 19px system-ui';coinCtx.fillText('GOLD COIN',128,163);
const coinTex=new T.CanvasTexture(coinCanvas);
const coinEdge=new T.MeshStandardMaterial({color:0xb47a18,metalness:.9,roughness:.22});
const coinFace=new T.MeshStandardMaterial({map:coinTex,metalness:.72,roughness:.25,emissive:0x241500});
const coinG=new T.CylinderGeometry(1.05,1.05,.22,40);
const coinM=[coinEdge,coinFace,coinFace];
function boom(p,n,col,s){for(let i=0;i<n;i++){const spark=i%2,o=glow(spark?0xffe6a0:col,spark?.8:R(1,s)),k=spark?3:1;o.position.copy(p);sc.add(o);fx.push({o,v:new T.Vector3(R(-15,15)*k,R(-10,18)*k,R(-15,15)*k),l:R(.3,.9),g:spark?0:4,w:spark?45:0})}}
function puff(p,col,s,l,add,g=0,vz=0){const o=glow(col,s,add);o.position.copy(p);sc.add(o);fx.push({o,v:new T.Vector3(R(-1,1),R(0,2),vz),l,g,w:0})}
const rockM=new T.MeshStandardMaterial({color:0x7a3422,flatShading:true,roughness:1}),mineM=new T.MeshStandardMaterial({color:0x222228,metalness:.9,roughness:.3,flatShading:true});
function obstacle(z){const mine=Math.random()<.35,x=cl(me.position.x+R(-14,14),-34,34);let o,rad=2.8,top=0;
if(mine){o=new T.Mesh(new T.IcosahedronGeometry(2.4,0),mineM);o.position.set(x,R(10,30),z);const l=glow(0xff2020,5);o.add(l)}
else{top=R(14,30);rad=R(2.5,4);o=new T.Mesh(new T.CylinderGeometry(rad*.6,rad*1.3,top+8,7,3),rockM);o.position.set(x,(top-8)/2,z)}
o.castShadow=true;sc.add(o);obs.push({o,mine,rad,top})}
const drop=(a,i)=>{sc.remove(a[i].o);a.splice(i,1)};
function clear(){for(const a of[foes,shots,coins,obs,fx])while(a.length)drop(a,0)}
function hud(){$('lv').textContent=lvl;$('co').textContent=S.coins;const left=Math.max(0,Math.ceil(240-time));$('goal').textContent=(left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'Destroy the boss')+', '+kills+' kills';$('hp').firstChild.style.width=cl(hp/max*100,0,100)+'%'}
function start(){audio();clear();max=hp=100+S.arm*30;kills=got=0;time=0;bossOut=bossDown=false;hurt=0;sta=100;tired=false;st=1;ct=0;mt=0;firing=false;tx=0;ty=16;mode='play';$('menu').style.display='none';hud()}

function menu(msg=''){mode='menu';save();const m=$('menu');m.style.display='block';
const U={gun:'Machine gun',msl:'Missiles',arm:'Armor',eng:'Engine'};
m.innerHTML=`<h1>Desert Strike 50</h1><p>${msg||'Survive 4 minutes. Drag to fly, hold GUNS, tap MISSILE, hold BOOST.'}</p><button class="go">Fly level ${lvl}</button><p>Upgrade your jet. You have 🪙 ${S.coins}</p><div class="u">${Object.keys(U).map(k=>{const cost=(S[k]+1)*60;return`<button data-u="${k}" ${S[k]>=5||S.coins<cost?'disabled':''}>${U[k]} ${S[k]}/5<br>${S[k]>=5?'Maxed':'🪙 '+cost}</button>`}).join('')}</div><div class="g">${Array.from({length:50},(_,i)=>`<button data-l="${i+1}" class="${i+1==lvl?'s':''}" ${i+1>S.max?'disabled':''}>${i+1}</button>`).join('')}</div>`;
m.querySelector('.go').onclick=start;
m.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const k=b.dataset.u;S.coins-=(S[k]+1)*60;S[k]++;menu(msg)});
m.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{lvl=+b.dataset.l;menu(msg)})}

function shoot(p,v,dmg,mine,homing){const o=glow(homing?0xffffff:mine?0xffee70:0xff3050,homing?2.2:mine?1.4:2.4);o.position.copy(p);sc.add(o);shots.push({o,v,dmg,mine,homing,l:3})}
function missile(){if(mode!='play'||mt>0||sta<10)return;sta-=10;mt=2-S.msl*.25;noise(.5,.8,3000,300);tone(200,700,.12,.5,'sawtooth');for(const s of S.msl>2?[-2,2]:[2]){const p=me.position.clone();p.x+=s;const tg=foes.concat(obs.filter(b=>b.o.position.z<p.z-5&&Math.abs(b.o.position.x-p.x)<12)).sort((a,b)=>p.distanceTo(a.o.position)-p.distanceTo(b.o.position))[0];shoot(p,new T.Vector3(0,0,-150),4+S.msl*2,true,tg||true)}}
let px,py,pid=null;const el=ren.domElement;
el.onpointerdown=e=>{pid=e.pointerId;px=e.clientX;py=e.clientY};
el.onpointermove=e=>{if(e.pointerId!==pid)return;tx=cl(tx+(e.clientX-px)*.14,-38,38);ty=cl(ty-(e.clientY-py)*.12,7,40);px=e.clientX;py=e.clientY};
el.onpointerup=el.onpointercancel=()=>pid=null;
$('gun').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);firing=true};
$('gun').onpointerup=$('gun').onpointercancel=()=>firing=false;
$('msl').onpointerdown=missile;let boosting=false;$('bst').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);boosting=true};$('bst').onpointerup=$('bst').onpointercancel=()=>boosting=false;
const keys={};onkeydown=e=>{keys[e.code]=1;if(e.code=='KeyM')missile()};onkeyup=e=>keys[e.code]=0;

let last=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;t+=dt;
const boost=mode=='play'&&!tired&&(boosting||keys.ShiftLeft),sp=mode=='play'?(55+S.eng*6)*(boost?1.8:1):25,P=me.position;
P.z-=sp*dt;
if(mode=='play'){tx=cl(tx+((keys.ArrowRight|0)-(keys.ArrowLeft|0))*40*dt,-38,38);ty=cl(ty+((keys.ArrowUp|0)-(keys.ArrowDown|0))*28*dt,7,40)}
const dx=tx-P.x,k=1-Math.exp(-dt*(4+S.eng));P.x+=dx*k;P.y+=(ty-P.y)*k;
me.rotation.z+=(cl(-dx*.12,-1,1)-me.rotation.z)*k;me.rotation.x=cl((ty-P.y)*.05,-.4,.4);
const cp=1-Math.exp(-dt*5);cam.position.x+=(P.x*.85-cam.position.x)*cp;cam.position.y+=(P.y+5-cam.position.y)*cp;cam.position.z=P.z+17;
cam.lookAt(cam.position.x,cam.position.y-3,P.z-15);cam.rotateZ(me.rotation.z*.5);dome.position.copy(cam.position);
cam.fov+=(65+sp*.18+(cam.aspect<1?8:0)-cam.fov)*cp;cam.updateProjectionMatrix();
sunS.position.set(-150,85,P.z-520);sun.target.position.set(P.x,0,P.z-70);sun.position.set(P.x-130,75,P.z-180);
for(const m of chunks)if(m.position.z-L/2>P.z+40)build(m,m.position.z-3*L);
for(const s of[0]){me.updateMatrixWorld();puff(me.localToWorld(new T.Vector3(s,0,3.6)),boost?0x80b0ff:0xff8a20,boost?2:1.3,.16,true,-4,-sp+(boost?40:22))}
if(eng)eng.gain.value=mode=='play'?.35:0;
if(mode=='play'){
 gt-=dt;mt-=dt;st-=dt;ct-=dt;$('msl').disabled=mt>0;
 const gun=!tired&&(firing||keys.Space);
 sta=cl(sta+(boost||gun?-((boost?25:0)+(gun?9:0)):14+S.eng*2)*dt,0,100);if(sta<=0)tired=true;else if(sta>25)tired=false;
 $('sta').firstChild.style.width=sta+'%';$('sta').firstChild.style.background=tired?'#ff5a3a':'#4fd0ff';
 if(gun&&gt<=0){gt=.14-S.gun*.012;noise(.25,.07,2500,600);tone(160,60,.2,.07,'square');for(const s of[-1,1])shoot(new T.Vector3(P.x+s*1.6,P.y,P.z-2),new T.Vector3(0,0,-260),1+S.gun*.35,true)}
 time+=dt;hurt-=dt;if(hurt<=0)hp=Math.min(max,hp+3*dt);hud();
 const boss=!(lvl%10)&&time>180&&!bossOut;
 if(boss||st<=0&&foes.length<Math.min(2+Math.floor(lvl/12),6)&&time<235){st=Math.max(5-lvl*.07,1.5);if(boss)bossOut=true;const o=jet(boss?0x501018:0x7a3030);o.rotation.y=Math.PI;o.scale.setScalar(boss?3:1.3);o.position.set(R(-28,28),R(10,32),P.z-(boss?260:380));foes.push({o,hp:boss?40+lvl*3:3+lvl*.25,cd:R(1,2),ph:R(0,9),boss})}
 if(ct<=0){ct=3;const x=R(-28,28),y=R(9,30);for(let i=0;i<6;i++){const o=new T.Mesh(coinG,coinM);o.castShadow=true;o.rotation.x=Math.PI/2;o.position.set(x+Math.sin(i*.6)*3,y,P.z-200-i*7);sc.add(o);coins.push({o})}}
 for(let i=coins.length-1;i>=0;i--){const o=coins[i].o;o.rotation.z+=dt*4;if(o.position.distanceTo(P)<4){S.coins+=5;got+=5;tone(988,988,.2,.08);setTimeout(()=>tone(1319,1319,.2,.18),70);puff(o.position,0xffe080,5,.2,true);drop(coins,i);hud()}else if(o.position.z>P.z+20)drop(coins,i)}
 ot-=dt;if(ot<=0){ot=Math.max(3.2-lvl*.04,1.3);obstacle(P.z-240)}
 for(let i=obs.length-1;i>=0;i--){const b=obs[i],bp=b.o.position;if(b.mine)b.o.rotation.y+=dt;
  if(b.mine?bp.distanceTo(P)<4:Math.hypot(P.x-bp.x,P.z-bp.z)<b.rad+1.5&&P.y<b.top){hp-=22;hurt=5;boom(P,30,0xff6020,6);noise(.9,.8,900,50);drop(obs,i);hud()}else if(bp.z>P.z+25)drop(obs,i)}
 for(const f of foes){const p=f.o.position,gap=P.z-p.z;p.z+=(f.boss?(gap>75?20:-sp):30+lvl*.6)*dt;p.x=cl(p.x+Math.sin(t+f.ph)*(8+lvl*.2)*dt,-36,36);p.y=cl(p.y+Math.cos(t*.8+f.ph)*5*dt,9,38);
  f.cd-=dt;if(f.cd<=0&&gap>35){f.cd=Math.max(2.4-lvl*.032,.65);for(const a of f.boss?[-12,0,12]:[0]){const v=P.clone().sub(p);v.z-=sp*v.length()/(70+lvl);v.x+=a;v.setLength(70+lvl);v.z-=0;shoot(p.clone(),v,5+lvl*.25,false)}}}
 for(let i=foes.length-1;i>=0;i--){const f=foes[i],p=f.o.position;if(!f.boss&&p.distanceTo(P)<4.5){hp-=25;hurt=5;boom(p,35,0xff7020,7);noise(1,1,1200,50);drop(foes,i);hud()}else if(p.z>P.z+25)drop(foes,i)}
 for(let i=shots.length-1;i>=0;i--){const s=shots[i],p=s.o.position;let dead=(s.l-=dt)<0;
  if(s.homing){if(foes.includes(s.homing)||obs.includes(s.homing))s.v.copy(s.homing.o.position).sub(p).setLength(170);puff(p,0xb9aca4,1.4,1.3,false,4)}
  const a=p.clone();p.addScaledVector(s.v,dt);const seg=new T.Line3(a,p),q=new T.Vector3();
  const hit=o=>seg.closestPointToPoint(o,true,q).distanceTo(o);
  for(let j=obs.length-1;j>=0&&!dead;j--){const b=obs[j],bp=b.o.position;seg.closestPointToPoint(bp,true,q);
   if(b.mine?q.distanceTo(bp)<3:Math.hypot(q.x-bp.x,q.z-bp.z)<b.rad&&q.y<b.top+1){dead=true;
    if(s.mine&&s.homing){boom(q,45,0xff8020,9);noise(.8,1,1400,60);S.coins+=8;got+=8;drop(obs,j);hud()}else boom(q,3,0xffc080,2)}}
  if(!dead&&s.mine){for(const f of foes)if(!dead&&hit(f.o.position)<(f.boss?11:4.5)){f.hp-=s.dmg;dead=true;boom(p,s.homing?14:2,0xff9030,s.homing?6:2)}}
  else if(!dead&&hit(P)<2.6){hp-=s.dmg;hurt=5;dead=true;tone(120,40,.5,.2,'triangle');boom(p,6,0xff5030,3);hud()}
  if(dead)drop(shots,i)}
 for(let i=foes.length-1;i>=0;i--)if(foes[i].hp<=0){const f=foes[i];boom(f.o.position,f.boss?80:35,0xff8020,f.boss?16:8);noise(f.boss?1:.8,f.boss?1.8:1,1400,60);const r=f.boss?100:10;S.coins+=r;got+=r;kills++;if(f.boss)bossDown=true;drop(foes,i);hud()}
 if(P.y<H(P.x,P.z)+2){hp-=50*dt;ty=Math.max(ty,H(P.x,P.z)+5);hud()}
 if(hp<=0){noise(1,2,1000,40);boom(P,50,0xff6020,9);menu('Shot down. You kept 🪙 '+got+'. Upgrade and try again.')}
 else if(time>=240&&(lvl%10||bossDown)){const b=20+lvl*5;S.coins+=b;S.max=Math.max(S.max,Math.min(50,lvl+1));const m=lvl==50?'You cleared all 50 levels!':'Level '+lvl+' cleared. Bonus 🪙 '+b;lvl=Math.min(50,lvl+1);menu(m)}
}
for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.l-=dt;f.v.y-=(f.w||0)*dt;f.o.position.addScaledVector(f.v,dt);f.o.scale.addScalar((f.g||0)*dt);f.o.material.opacity=cl(f.l*2,0,1);if(f.l<=0)drop(fx,i)}
if(post)post.uniforms.k.value=boost?.09:.035;
fxc?fxc.render():ren.render(sc,cam)}
lvl=S.max;menu();requestAnimationFrame(loop);
