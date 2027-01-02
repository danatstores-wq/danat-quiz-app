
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

// jets
function pmap(base,line,vary){const v=document.createElement('canvas');v.width=v.height=256;const x=v.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
for(let i=0;i<260;i++){x.fillStyle=i%2?'rgba(255,255,255,'+vary+')':'rgba(0,0,0,'+vary+')';x.fillRect(R(0,256),R(0,256),R(4,40),R(1,14))}
x.strokeStyle=line;x.lineWidth=2;for(let i=0;i<=256;i+=64){x.strokeRect(i,-2,64,260);x.strokeRect(-2,i+20,260,64)}
const q=new T.CanvasTexture(v);q.wrapS=q.wrapT=T.RepeatWrapping;q.anisotropy=4;return q}
const albedo=pmap('#e8e8e8','#777',.06),roughTex=pmap('#999','#eee',.18),metalTex=pmap('#eee','#555',.1);
function loft(st,e){const N=28,p=[],u=[],ix=[],sg=v=>Math.sign(v)*Math.pow(Math.abs(v),e);
st.forEach(([z,w,h,y=0],i)=>{for(let j=0;j<=N;j++){const a=j/N*Math.PI*2;p.push(sg(Math.cos(a))*w,y+sg(Math.sin(a))*h,z);u.push(j/N*8,z*.8);
if(i<st.length-1&&j<N){const q=i*(N+1)+j,b=q+N+1;ix.push(q,q+1,b,q+1,b+1,b)}}});
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
function jet(col){const g=new T.Group(),M=(c,m,r,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,metalness:m,roughness:r,envMapIntensity:1.4},o));
const maps={map:albedo,metalnessMap:metalTex,roughnessMap:roughTex,side:2},mt=M(col,.85,.6,maps),m2=M(new T.Color(col).multiplyScalar(.72),.85,.65,maps),dk=M(0x2a2d33,.95,.35,{side:2}),blk=M(0x050506,.2,.9,{side:2}),white=M(0xd8d8d0,.4,.4),red=M(0xb01818,.3,.5),
glass=new T.MeshPhysicalMaterial({color:0x8a6a28,metalness:.9,roughness:.04,clearcoat:1,envMapIntensity:2.2});
const add=(geo,m,x=0,y=0,z=0,par=g)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o};
const plate=(pts,d=.03,b=.045)=>{const s=new T.Shape();pts.forEach((q,i)=>s[i?'lineTo':'moveTo'](...q));return new T.ExtrudeGeometry(s,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:2})};
const tube=(r1,r2,l,m,x,y,z,open=false)=>{const o=add(new T.CylinderGeometry(r1,r2,l,20,1,open),m,x,y,z);o.rotation.x=Math.PI/2;return o};
add(loft([[-5.6,.01,.01],[-4.9,.17,.15],[-4,.34,.3],[-3,.47,.44,.03],[-1.8,.6,.52,.05],[-.5,.9,.48],[1,1,.42],[2.3,.95,.38],[3.2,.85,.3]],.85),mt);
add(loft([[-5.65,.005,.005],[-4.9,.175,.155]],1),m2);
add(loft([[-3.7,.02,.02,.28],[-3,.3,.3,.4],[-2.2,.37,.42,.46],[-1.3,.3,.33,.46],[-.3,.1,.1,.42]],1),glass);
add(loft([[-1.5,.2,.15,.5],[0,.3,.18,.4],[2.5,.16,.1,.38],[3.4,.03,.03,.3]],1),m2);
for(const s of[-1,1]){
const P=pts=>pts.map(q=>[q[0]*s,q[1]]),flat=(pts,y,m=mt)=>add(plate(P(pts)),m,0,y).rotation.x=Math.PI/2;
const io=add(loft([[-1.9,.31,.34],[-.6,.36,.38],[1.5,.33,.33],[3,.38,.34]],.4),m2,s*.86,-.1);
add(new T.PlaneGeometry(.52,.58),blk,s*.86,-.1,-1.89);
flat([[.3,-3.4],[.95,-1.7],[1.25,-.6],[.5,-.4]],.08);
flat([[.9,-.9],[3.7,1.15],[3.7,1.85],[2.4,1.95],[.9,2.15]],.04);
flat([[1.5,1.72],[3.4,1.6],[3.4,1.78],[1.5,1.98]],.095,m2);
flat([[.9,2.3],[2.35,3.35],[2.35,3.95],[1.5,4.05],[.9,3.6]],-.02);
const fin=new T.Group();fin.position.set(s*.78,.2,0);fin.rotation.z=-s*.42;g.add(fin);
add(plate([[.9,0],[2.45,1.85],[3.15,1.85],[3.05,0]]),mt,0,0,0,fin).rotation.y=-Math.PI/2;
add(plate([[2.3,1.5],[2.9,1.5],[2.95,1.7],[2.45,1.7]],.09,.01),red,.045,0,0,fin).rotation.y=-Math.PI/2;
tube(.35,.4,.35,m2,s*.45,0,3.25);
tube(.28,.36,.6,dk,s*.45,0,3.65,true);
for(let i=0;i<12;i++){const a=i*Math.PI/6,o=add(new T.BoxGeometry(.06,.025,.5),m2,s*.45+Math.cos(a)*.33,Math.sin(a)*.33,3.68);o.rotation.z=a+Math.PI/2}
add(new T.CircleGeometry(.24,20),new T.MeshBasicMaterial({color:0xff8a30,side:2}),s*.45,0,3.55);
const fl=glow(0xff7a20,1.2);fl.position.set(s*.45,0,3.95);g.add(fl);
for(const x of[1.7,2.6]){const z=x*.35;add(new T.BoxGeometry(.07,.16,.8),dk,s*x,-.1,z+.4);tube(.085,.085,1.7,white,s*x,-.24,z+.3);add(new T.ConeGeometry(.085,.32,12),dk,s*x,-.24,z-.71).rotation.x=-Math.PI/2;
for(const a of[0,Math.PI/2])add(new T.BoxGeometry(.4,.015,.22),white,s*x,-.24,z+1.05).rotation.z=a+.78}
[[.34,white],[.24,red],[.12,white]].forEach(([r,m],i)=>add(new T.CircleGeometry(r,24),m,s*2.5,.1+i*.003,1.25).rotation.x=-Math.PI/2);
const nav=glow(s<0?0xff2020:0x20ff60,.5);nav.position.set(s*3.75,.05,1.5);g.add(nav)}
sc.add(g);return g}
albedo.repeat.set(.5,.5);roughTex.repeat.set(.5,.5);metalTex.repeat.set(.5,.5);const me=jet(0x9aa6b6);

let mode='menu',lvl=1,hp,max,kills,need,got,foes=[],shots=[],coins=[],obs=[],ot=3,fx=[],tx=0,ty=16,firing=false,time=0,bossOut=false,bossDown=false,hurt=0,sta=100,tired=false,gt=0,mt=0,st=0,ct=0,t=0;
const coinTexture=new T.TextureLoader().load('../assets/danat-coin.png');coinTexture.encoding=T.sRGBEncoding;coinTexture.anisotropy=ren.capabilities.getMaxAnisotropy();
const coinEdgeM=new T.MeshStandardMaterial({color:0xffc83d,metalness:.82,roughness:.22,emissive:0x5b3500});
const coinFaceM=new T.MeshStandardMaterial({map:coinTexture,color:0xffffff,metalness:.25,roughness:.38,emissive:0x332000,emissiveMap:coinTexture});
const coinG=new T.CylinderGeometry(2.5,2.5,.55,40,1,false);
function boom(p,n,col,s){for(let i=0;i<n;i++){const spark=i%2,o=glow(spark?0xffe6a0:col,spark?.8:R(1,s)),k=spark?3:1;o.position.copy(p);sc.add(o);fx.push({o,v:new T.Vector3(R(-15,15)*k,R(-10,18)*k,R(-15,15)*k),l:R(.3,.9),g:spark?0:4,w:spark?45:0})}}
function puff(p,col,s,l,add,g=0,vz=0){const o=glow(col,s,add);o.position.copy(p);sc.add(o);fx.push({o,v:new T.Vector3(R(-1,1),R(0,2),vz),l,g,w:0})}
const rockM=new T.MeshStandardMaterial({color:0x7a3422,flatShading:true,roughness:1}),mineM=new T.MeshStandardMaterial({color:0x222228,metalness:.9,roughness:.3,flatShading:true});
function obstacle(z){const mine=Math.random()<.35,x=cl(me.position.x+R(-14,14),-34,34);let o,rad=2.8,top=0;
if(mine){o=new T.Mesh(new T.IcosahedronGeometry(2.4,0),mineM);o.position.set(x,R(10,30),z);const l=glow(0xff2020,5);o.add(l)}
else{top=R(14,30);rad=R(2.5,4);o=new T.Mesh(new T.CylinderGeometry(rad*.6,rad*1.3,top+8,7,3),rockM);o.position.set(x,(top-8)/2,z)}
o.castShadow=true;sc.add(o);obs.push({o,mine,rad,top})}
const drop=(a,i)=>{sc.remove(a[i].o);a.splice(i,1)};
let base=null;
function makeBase(z){const g=new T.Group(),st=(c,m,ro)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:ro}),con=st(0x8d8478,.1,.9),steel=st(0x59616b,.9,.35),red=st(0xb02a20,.5,.4);
const add=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
add(new T.CylinderGeometry(16,20,18,8),con,0,-9,0);
add(new T.BoxGeometry(13,6,10),steel,0,3,0);add(new T.SphereGeometry(4,16,10),red,0,6,0);
add(new T.CylinderGeometry(.5,.9,12,6),steel,-9,6,-4);add(new T.SphereGeometry(3,14,8,0,7,0,1.2),steel,-9,13,-4).rotation.x=2.2;
for(const s of[-10,10]){add(new T.CylinderGeometry(2,2.5,3,10),con,s,1.5,6);add(new T.CylinderGeometry(.4,.4,6,8),red,s,3.5,9).rotation.x=1.4}
const l=glow(0xff2020,9);l.position.set(0,12,0);g.add(l);g.position.set(0,8,z);g.children.forEach(o=>o.position.y-=8);l.position.y=4;sc.add(g);return g}
const dropBase=()=>{if(base){sc.remove(base.o);base=null}};
function clear(){dropBase();setBoost(false);for(const a of[foes,shots,coins,obs,fx])while(a.length)drop(a,0)}
function hud(){$('lv').textContent=lvl;$('co').textContent=S.coins;const km=Math.max(0,(240-time)*.055);$('goal').textContent=base?'Enemy base '+Math.ceil(cl(base.hp/base.max,0,1)*100)+'%':km?'Base in '+km.toFixed(1)+' km':'Destroy the boss';$('hp').firstChild.style.width=cl(hp/max*100,0,100)+'%'}
function start(){audio();clear();max=hp=100+S.arm*30;kills=got=0;time=0;bossOut=bossDown=false;hurt=0;sta=100;tired=false;st=1;ct=0;mt=0;firing=false;tx=0;ty=16;mode='play';$('menu').style.display='none';hud()}

const coinIcon='<img class="coin-ui" src="../assets/danat-coin.png" alt="Danat coin">';
function menu(msg=''){mode='menu';save();const m=$('menu');m.style.display='block';
const U={gun:'Machine gun',msl:'Missiles',arm:'Armor',eng:'Engine'};
m.innerHTML=`<h1>Desert Strike 50</h1><p>${(msg||'Reach the enemy base and destroy it with missiles. Drag to fly, hold GUNS, tap MISSILE, tap BOOST to turn it on or off.').replaceAll('🪙',coinIcon)}</p><button class="go">Fly level ${lvl}</button><p>Upgrade your jet. You have ${coinIcon} ${S.coins}</p><div class="u">${Object.keys(U).map(k=>{const cost=(S[k]+1)*60;return`<button data-u="${k}" ${S[k]>=5||S.coins<cost?'disabled':''}>${U[k]} ${S[k]}/5<br>${S[k]>=5?'Maxed' :coinIcon+' '+cost}</button>`}).join('')}</div><div class="g">${Array.from({length:50},(_,i)=>`<button data-l="${i+1}" class="${i+1==lvl?'s':''}" ${i+1>S.max?'disabled':''}>${i+1}</button>`).join('')}</div>`;
m.querySelector('.go').onclick=start;
m.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const k=b.dataset.u;S.coins-=(S[k]+1)*60;S[k]++;menu(msg)});
m.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{lvl=+b.dataset.l;menu(msg)})}

function shoot(p,v,dmg,mine,homing){const o=glow(homing?0xffffff:mine?0xffee70:0xff3050,homing?2.2:mine?1.4:2.4);o.position.copy(p);sc.add(o);shots.push({o,v,dmg,mine,homing,l:3})}
function missile(){if(mode!='play'||mt>0||sta<10)return;sta-=10;mt=2-S.msl*.25;noise(.5,.8,3000,300);tone(200,700,.12,.5,'sawtooth');for(const s of S.msl>2?[-2,2]:[2]){const p=me.position.clone();p.x+=s;const near=a=>a.filter(b=>b.o.position.z<p.z-5).sort((a,b)=>p.distanceTo(a.o.position)-p.distanceTo(b.o.position))[0];const tg=near(foes)||((base&&base.o.position.z<p.z-10&&p.z-base.o.position.z<450)?base:near(obs.filter(b=>Math.abs(b.o.position.x-p.x)<12)));shoot(p,new T.Vector3(0,0,-150),4+S.msl*2,true,tg||true)}}
let px,py,pid=null;const el=ren.domElement;
el.onpointerdown=e=>{pid=e.pointerId;px=e.clientX;py=e.clientY};
el.onpointermove=e=>{if(e.pointerId!==pid)return;tx=cl(tx+(e.clientX-px)*.14,-38,38);ty=cl(ty-(e.clientY-py)*.12,7,40);px=e.clientX;py=e.clientY};
el.onpointerup=el.onpointercancel=()=>pid=null;
$('gun').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);firing=true};
$('gun').onpointerup=$('gun').onpointercancel=()=>firing=false;
$('msl').onpointerdown=missile;let boosting=false;const setBoost=v=>{boosting=v;$('bst').classList.toggle('on',v);$('bst').textContent=v?'BOOST ON':'BOOST'};$('bst').onpointerdown=()=>setBoost(!boosting);
const keys={};onkeydown=e=>{keys[e.code]=1;if(e.code=='KeyM')missile();if(e.code.startsWith('Shift')&&!e.repeat&&mode=='play')setBoost(!boosting)};onkeyup=e=>keys[e.code]=0;

let last=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;t+=dt;
const boost=mode=='play'&&boosting,sp=mode=='play'?(55+S.eng*6)*(boost?1.8:1):25,P=me.position;
P.z-=sp*dt;
if(mode=='play'){tx=cl(tx+((keys.ArrowRight|0)-(keys.ArrowLeft|0))*40*dt,-38,38);ty=cl(ty+((keys.ArrowUp|0)-(keys.ArrowDown|0))*28*dt,7,40)}
const dx=tx-P.x,k=1-Math.exp(-dt*(4+S.eng));P.x+=dx*k;P.y+=(ty-P.y)*k;
me.rotation.z+=(cl(-dx*.12,-1,1)-me.rotation.z)*k;me.rotation.x=cl((ty-P.y)*.05,-.4,.4);
const cp=1-Math.exp(-dt*5);cam.position.x+=(P.x*.85-cam.position.x)*cp;cam.position.y+=(P.y+4.6-cam.position.y)*cp;cam.position.z=P.z+14.5;
cam.lookAt(cam.position.x,cam.position.y-3,P.z-15);cam.rotateZ(me.rotation.z*.5);dome.position.copy(cam.position);
cam.fov+=(65+sp*.18+(cam.aspect<1?8:0)-cam.fov)*cp;cam.updateProjectionMatrix();
sunS.position.set(-150,85,P.z-520);sun.target.position.set(P.x,0,P.z-70);sun.position.set(P.x-130,75,P.z-180);
for(const m of chunks)if(m.position.z-L/2>P.z+40)build(m,m.position.z-3*L);
for(const s of[-.45,.45]){me.updateMatrixWorld();puff(me.localToWorld(new T.Vector3(s,0,3.6)),boost?0x80b0ff:0xff8a20,boost?1.3:.8,.14,true,-4,-sp+(boost?40:22))}
if(eng)eng.gain.value=mode=='play'?.35:0;
if(mode=='play'){
 gt-=dt;mt-=dt;st-=dt;ct-=dt;$('msl').disabled=mt>0;
 const gun=!tired&&(firing||keys.Space);
 sta=cl(sta+(gun?-9:14+S.eng*2)*dt,0,100);if(sta<=0)tired=true;else if(sta>25)tired=false;
 $('sta').firstChild.style.width=sta+'%';$('sta').firstChild.style.background=tired?'#ff5a3a':'#4fd0ff';
 if(gun&&gt<=0){gt=.14-S.gun*.012;noise(.25,.07,2500,600);tone(160,60,.2,.07,'square');for(const s of[-1,1])shoot(new T.Vector3(P.x+s*1.6,P.y,P.z-2),new T.Vector3(0,0,-260),1+S.gun*.35,true)}
 time+=dt*(boost?1.8:1);hurt-=dt;if(hurt<=0)hp=Math.min(max,hp+3*dt);hud();
 const boss=!(lvl%10)&&time>180&&!bossOut;
 if(boss||st<=0&&foes.length<Math.min(2+Math.floor(lvl/12),6)&&time<235&&!base){st=Math.max(5-lvl*.07,1.5);if(boss)bossOut=true;const waveCount=boss?1:(lvl>=2?2:1);for(let wi=0;wi<waveCount;wi++){const o=jet(boss?0x501018:0x7a3030);o.rotation.y=Math.PI;o.scale.setScalar(boss?3:1.3);o.position.set(wi===0?R(-28,28):R(-28,28),R(10,32),P.z-(boss?260:380)-wi*18);foes.push({o,hp:boss?40+lvl*3:3+lvl*.25,cd:R(1,2),ph:R(0,9),boss})}}
 if(ct<=0){ct=3;const x=R(-28,28),y=R(9,30);for(let i=0;i<6;i++){const o=new T.Mesh(coinG,[coinEdgeM,coinFaceM,coinFaceM]);o.rotation.x=Math.PI/2;o.castShadow=true;o.position.set(x+Math.sin(i*.6)*4.5,y,P.z-200-i*7);const aura=glow(0xffc83d,7,false);aura.position.z=.34;o.add(aura);sc.add(o);coins.push({o,baseY:y,phase:i*.7})}}
 for(let i=coins.length-1;i>=0;i--){const c=coins[i],o=c.o;o.rotation.y+=dt*1.5;o.position.y=c.baseY+Math.sin(t*2+c.phase)*.7;if(o.position.distanceTo(P)<5.5){S.coins+=5;got+=5;tone(988,988,.2,.08);setTimeout(()=>tone(1319,1319,.2,.18),70);puff(o.position,0xffe080,5,.2,true);drop(coins,i);hud()}else if(o.position.z>P.z+20)drop(coins,i)}
 ot-=dt;if(ot<=0&&!base){ot=Math.max(3.2-lvl*.04,1.3);obstacle(P.z-240)}
 for(let i=obs.length-1;i>=0;i--){const b=obs[i],bp=b.o.position;if(b.mine)b.o.rotation.y+=dt;
  if(b.mine?bp.distanceTo(P)<4:Math.hypot(P.x-bp.x,P.z-bp.z)<b.rad+1.5&&P.y<b.top){hp-=22;hurt=5;boom(P,30,0xff6020,6);noise(.9,.8,900,50);drop(obs,i);hud()}else if(bp.z>P.z+25)drop(obs,i)}

 if(!base&&time>=240&&(lvl%10||bossDown)){const m=12+lvl*.6;base={o:makeBase(P.z-420),hp:m,max:m,cd:2};for(let i=obs.length-1;i>=0;i--)drop(obs,i)}
 if(base){const bp=base.o.position,gap=P.z-bp.z;if(gap<-40){bp.z=P.z-420;base.cd=2}
  base.cd-=dt;if(base.cd<=0&&gap>50&&gap<260){base.cd=Math.max(2.2-lvl*.025,.9);const a=bp.clone();a.y+=5;const v=P.clone().sub(a);v.z-=sp*v.length()/(70+lvl);v.setLength(70+lvl);shoot(a,v,5+lvl*.25,false)}
  if(Math.abs(gap)<18&&Math.abs(P.x)<18&&P.y<24){P.y=24;ty=Math.max(ty,24)}}
 for(const f of foes){const p=f.o.position,gap=P.z-p.z;p.z+=(f.boss?(gap>75?20:-sp):30+lvl*.6)*dt;p.x=cl(p.x+Math.sin(t+f.ph)*(8+lvl*.2)*dt,-36,36);p.y=cl(p.y+Math.cos(t*.8+f.ph)*5*dt,9,38);
  f.cd-=dt;if(f.cd<=0&&gap>35){f.cd=Math.max(2.4-lvl*.032,.65);for(const a of f.boss?[-12,0,12]:[0]){const v=P.clone().sub(p);v.z-=sp*v.length()/(70+lvl);v.x+=a;v.setLength(70+lvl);v.z-=0;shoot(p.clone(),v,5+lvl*.25,false)}}}
 for(let i=foes.length-1;i>=0;i--){const f=foes[i],p=f.o.position;if(!f.boss&&p.distanceTo(P)<4.5){hp-=25;hurt=5;boom(p,35,0xff7020,7);noise(1,1,1200,50);drop(foes,i);hud()}else if(p.z>P.z+25)drop(foes,i)}
 for(let i=shots.length-1;i>=0;i--){const s=shots[i],p=s.o.position;let dead=(s.l-=dt)<0;
  if(s.homing){if(foes.includes(s.homing)||obs.includes(s.homing)||(base&&s.homing===base))s.v.copy(s.homing.o.position).sub(p).setLength(170);puff(p,0xb9aca4,1.4,1.3,false,4)}
  const a=p.clone();p.addScaledVector(s.v,dt);const seg=new T.Line3(a,p),q=new T.Vector3();
  const hit=o=>seg.closestPointToPoint(o,true,q).distanceTo(o);
  for(let j=foes.includes(s.homing)?-1:obs.length-1;j>=0&&!dead;j--){const b=obs[j],bp=b.o.position;seg.closestPointToPoint(bp,true,q);
   if(b.mine?q.distanceTo(bp)<3:Math.hypot(q.x-bp.x,q.z-bp.z)<b.rad&&q.y<b.top+1){dead=true;
    if(s.mine&&s.homing){boom(q,45,0xff8020,9);noise(.8,1,1400,60);S.coins+=8;got+=8;drop(obs,j);hud()}else boom(q,3,0xffc080,2)}}
  if(!dead&&s.mine&&base&&hit(base.o.position)<15){dead=true;if(s.homing){base.hp-=s.dmg;boom(q,30,0xff8020,10);noise(.9,1,1400,60);hud()}else boom(q,3,0xffc080,2)}
  if(!dead&&s.mine){for(const f of foes)if(!dead&&hit(f.o.position)<(f.boss?11:4.5)){f.hp-=s.homing?(f.boss?s.dmg*3:f.hp):s.dmg;dead=true;boom(p,s.homing?14:2,0xff9030,s.homing?6:2)}}
  else if(!dead&&hit(P)<2.6){hp-=s.dmg;hurt=5;dead=true;tone(120,40,.5,.2,'triangle');boom(p,6,0xff5030,3);hud()}
  if(dead)drop(shots,i)}
 for(let i=foes.length-1;i>=0;i--)if(foes[i].hp<=0){const f=foes[i];boom(f.o.position,f.boss?80:35,0xff8020,f.boss?16:8);noise(f.boss?1:.8,f.boss?1.8:1,1400,60);const r=f.boss?100:10;S.coins+=r;got+=r;kills++;if(f.boss)bossDown=true;drop(foes,i);hud()}
 if(P.y<H(P.x,P.z)+2){hp-=50*dt;ty=Math.max(ty,H(P.x,P.z)+5);hud()}
 if(hp<=0){noise(1,2,1000,40);boom(P,50,0xff6020,9);menu('Shot down. You kept 🪙 '+got+'. Upgrade and try again.')}
 else if(base&&base.hp<=0){boom(base.o.position,140,0xff7020,22);noise(1,2.5,1600,40);const b=20+lvl*5;S.coins+=b;S.max=Math.max(S.max,Math.min(50,lvl+1));const m=lvl==50?'You cleared all 50 levels!':'Enemy base destroyed! Level '+lvl+' cleared. Bonus 🪙 '+b;lvl=Math.min(50,lvl+1);menu(m)}
}
for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.l-=dt;f.v.y-=(f.w||0)*dt;f.o.position.addScaledVector(f.v,dt);f.o.scale.addScalar((f.g||0)*dt);f.o.material.opacity=cl(f.l*2,0,1);if(f.l<=0)drop(fx,i)}
if(post)post.uniforms.k.value=boost?.09:.035;
fxc?fxc.render():ren.render(sc,cam)}
lvl=S.max;menu();requestAnimationFrame(loop);
