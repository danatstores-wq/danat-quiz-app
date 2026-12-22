import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';

const SAVE_KEY = 'danat_treasure_island_progress_v1';
const LABELS = {
  English: { title:'Treasure Island', subtitle:'Find the key, avoid traps, and reach the treasure!', level:'Level', lives:'Lives', moves:'Moves', key:'Key', collected:'Collected', locked:'Locked', play:'Play level', next:'Next level', restart:'Restart', back:'Back to Arcade', won:'Treasure found!', lost:'Out of lives', keyHint:'Find the golden key first', goalHint:'Reach the treasure chest', moveHint:'Use the arrows or swipe the island', map:'Choose a level', easy:'Explorer', normal:'Adventurer', hard:'Pathfinder', expert:'Master', master:'Legend' },
  'Français': { title:'Île au Trésor', subtitle:'Trouvez la clé, évitez les pièges et atteignez le trésor !', level:'Niveau', lives:'Vies', moves:'Coups', key:'Clé', collected:'Collecté', locked:'Verrouillé', play:'Jouer', next:'Niveau suivant', restart:'Recommencer', back:'Retour à l’arcade', won:'Trésor découvert !', lost:'Plus de vies', keyHint:'Trouvez d’abord la clé dorée', goalHint:'Atteignez le coffre au trésor', moveHint:'Utilisez les flèches ou faites glisser', map:'Choisir un niveau', easy:'Explorateur', normal:'Aventurier', hard:'Éclaireur', expert:'Maître', master:'Légende' },
  'العربية': { title:'جزيرة الكنز', subtitle:'اعثر على المفتاح وتجنب الفخاخ والوصول إلى الكنز!', level:'المستوى', lives:'المحاولات', moves:'الحركات', key:'المفتاح', collected:'تم الجمع', locked:'مقفل', play:'ابدأ المستوى', next:'المستوى التالي', restart:'إعادة', back:'العودة إلى الألعاب', won:'وجدت الكنز!', lost:'انتهت المحاولات', keyHint:'اعثر على المفتاح الذهبي أولاً', goalHint:'وصل إلى صندوق الكنز', moveHint:'استخدم الأسهم أو اسحب على الجزيرة', map:'اختر مستوى', easy:'مستكشف', normal:'مغامر', hard:'خبير مسارات', expert:'محترف', master:'أسطورة' }
};
const textFor = (language, key) => (LABELS[language] || LABELS.English)[key] || LABELS.English[key] || key;
const difficultyFor = (level) => level <= 10 ? 'easy' : level <= 20 ? 'normal' : level <= 30 ? 'hard' : level <= 40 ? 'expert' : 'master';
const seeded = (seed) => { let n = seed >>> 0; return () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; }; };
const createLevel = (level) => {
  const size = Math.min(11, 7 + Math.floor((level - 1) / 10));
  const random = seeded(level * 7919 + 41);
  const route = new Set();
  for (let x = 0; x < size; x++) route.add(x + ',0');
  for (let z = 1; z < size; z++) route.add((size - 1) + ',' + z);
  const walls = new Set(), traps = new Set(), coins = new Set();
  const wallRate = Math.min(0.34, 0.07 + level * 0.005);
  const trapRate = Math.min(0.19, Math.max(0, (level - 5) * 0.0035));
  for (let z = 0; z < size; z++) for (let x = 0; x < size; x++) {
    const id = x + ',' + z;
    if (route.has(id) || (x === 0 && z === 0)) continue;
    const roll = random();
    if (roll < wallRate) walls.add(id);
    else if (roll < wallRate + trapRate) traps.add(id);
    else if (roll < wallRate + trapRate + 0.10) coins.add(id);
  }
  const key = { x: Math.floor((size - 1) / 2), z: 0 };
  coins.delete(key.x + ',' + key.z);
  return { size, walls, traps, coins, key, goal:{ x:size-1, z:size-1 }, moveLimit: Math.max(14, size * 3 + Math.floor(level * 0.32)) };
};
function Tile({ position, color, height = 0.12, onClick }) {
  return <mesh position={position} onClick={onClick} receiveShadow castShadow>
    <boxGeometry args={[0.94, height, 0.94]} />
    <meshStandardMaterial color={color} roughness={0.88} />
  </mesh>;
}
function IslandScene({ level, player, onMove, won }) {
  const data = useMemo(() => createLevel(level), [level]);
  const offset = (data.size - 1) / 2;
  const cellClick = (x,z) => {
    const dx=x-player.x, dz=z-player.z;
    if (Math.abs(dx)+Math.abs(dz)===1) onMove(dx, dz);
  };
  return <Canvas shadows dpr={[1,1.5]} camera={{ position:[offset+0.2, data.size*1.15, offset+data.size*0.9], fov:42 }}>
    <ambientLight intensity={0.8} />
    <directionalLight position={[5,10,4]} intensity={1.5} castShadow />
    <hemisphereLight intensity={0.45} groundColor="#17432f" />
    <mesh rotation={[-Math.PI/2,0,0]} position={[offset,-0.3,offset]} receiveShadow>
      <planeGeometry args={[data.size+2,data.size+2]} />
      <meshStandardMaterial color="#164e3b" />
    </mesh>
    {Array.from({length:data.size*data.size},(_,i)=>{
      const x=i%data.size,z=Math.floor(i/data.size),id=x+','+z;
      const wall=data.walls.has(id),trap=data.traps.has(id),coin=data.coins.has(id);
      const color=wall?'#475569':trap?'#9f1239':coin?'#0e7490':'#c49a55';
      return <React.Fragment key={id}>
        <Tile position={[x-offset,-0.08,z-offset]} color={color} height={wall?0.72:0.12} />
        {wall && <mesh position={[x-offset,0.34,z-offset]} castShadow><boxGeometry args={[0.78,0.72,0.78]}/><meshStandardMaterial color="#64748b" roughness={1}/></mesh>}
        {trap && <mesh position={[x-offset,0.04,z-offset]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.18,0.36,6]}/><meshStandardMaterial color="#fb7185" emissive="#881337" emissiveIntensity={0.5}/></mesh>}
        {coin && <mesh position={[x-offset,0.3,z-offset]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.16,0.055,8,18]}/><meshStandardMaterial color="#fde047" metalness={0.75} roughness={0.2}/></mesh>}
        <mesh position={[x-offset,0.015,z-offset]} onClick={()=>cellClick(x,z)}><boxGeometry args={[0.9,0.04,0.9]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
      </React.Fragment>;
    })}
    <mesh position={[data.key.x-offset,0.28,-offset]} castShadow>
      <octahedronGeometry args={[0.23]}/><meshStandardMaterial color="#facc15" metalness={0.8} emissive="#a16207" emissiveIntensity={0.4}/>
    </mesh>
    <mesh position={[data.goal.x-offset,0.22,data.goal.z-offset]} castShadow>
      <boxGeometry args={[0.55,0.38,0.42]}/><meshStandardMaterial color={won?'#22c55e':'#92400e'} metalness={0.25}/>
    </mesh>
    <mesh position={[player.x-offset,0.32,player.z-offset]} castShadow>
      <sphereGeometry args={[0.25,24,18]}/><meshStandardMaterial color="#38bdf8" metalness={0.25} roughness={0.3}/>
    </mesh>
    <mesh position={[player.x-offset,0.58,player.z-offset]}>
      <sphereGeometry args={[0.09,16,12]}/><meshStandardMaterial color="#e0f2fe"/>
    </mesh>
  </Canvas>;
}
export default function TreasureIsland({ onBack, language='English' }) {
  const t=(key)=>textFor(language,key);
  const [progress,setProgress]=useState(()=>{try{return JSON.parse(localStorage.getItem(SAVE_KEY))||{unlocked:1,completed:[]};}catch{return {unlocked:1,completed:[]};}});
  const [level,setLevel]=useState(1);
  const [player,setPlayer]=useState({x:0,z:0});
  const [lives,setLives]=useState(3);
  const [moves,setMoves]=useState(0);
  const [hasKey,setHasKey]=useState(false);
  const [coins,setCoins]=useState(0);
  const [status,setStatus]=useState('playing');
  const data=useMemo(()=>createLevel(level),[level]);
  useEffect(()=>{localStorage.setItem(SAVE_KEY,JSON.stringify(progress));},[progress]);
  const startLevel=useCallback((next)=>{setLevel(next);setPlayer({x:0,z:0});setLives(3);setMoves(0);setHasKey(false);setCoins(0);setStatus('playing');},[]);
  const move=useCallback((dx,dz)=>{
    if(status!=='playing')return;
    const x=player.x+dx,z=player.z+dz;
    if(x<0||z<0||x>=data.size||z>=data.size)return;
    const id=x+','+z;
    if(data.walls.has(id))return;
    const nextMoves=moves+1; setMoves(nextMoves);
    if(data.traps.has(id)){
      const left=lives-1;setLives(left);setPlayer({x:0,z:0});setHasKey(false);
      if(left<=0||nextMoves>=data.moveLimit)setStatus('lost');
      return;
    }
    if(data.coins.has(id)){setCoins(v=>v+1);data.coins.delete(id);}
    setPlayer({x,z});
    const keyNow=hasKey||(x===data.key.x&&z===data.key.z);
    if(keyNow)setHasKey(true);
    if(x===data.goal.x&&z===data.goal.z){
      if(keyNow){setStatus('won');setProgress(p=>({unlocked:Math.max(p.unlocked,Math.min(50,level+1)),completed:p.completed.includes(level)?p.completed:[...p.completed,level]}));}
    }
    if(nextMoves>=data.moveLimit&&status==='playing'&&!(x===data.goal.x&&z===data.goal.z&&keyNow))setStatus('lost');
  },[status,player,data,moves,lives,hasKey,level]);
  useEffect(()=>{
    const onKey=(event)=>{const map={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};const delta=map[event.key];if(delta){event.preventDefault();move(delta[0],delta[1]);}};
    window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);
  },[move]);
  const difficulty=difficultyFor(level);
  const unlocked=progress.unlocked||1;
  return <div className="flex flex-col gap-3 text-white">
    <div className="flex items-center justify-between gap-2">
      <button onClick={onBack} className="rounded-xl border border-amber-300/50 px-3 py-2 text-sm font-bold text-amber-100">← {t('back')}</button>
      <div className="text-right"><div className="text-xl font-black text-amber-300">🏝️ {t('title')}</div><div className="text-xs text-slate-300">{t('subtitle')}</div></div>
    </div>
    <div className="grid grid-cols-4 gap-2 text-center">
      <div className="rounded-xl border border-amber-400/40 bg-slate-900/80 p-2"><div className="text-[10px] text-slate-300">{t('level')}</div><b>{level}/50</b></div>
      <div className="rounded-xl border border-rose-400/40 bg-slate-900/80 p-2"><div className="text-[10px] text-slate-300">{t('lives')}</div><b>❤️ {lives}</b></div>
      <div className="rounded-xl border border-sky-400/40 bg-slate-900/80 p-2"><div className="text-[10px] text-slate-300">{t('moves')}</div><b>{Math.max(0,data.moveLimit-moves)}</b></div>
      <div className="rounded-xl border border-yellow-400/40 bg-slate-900/80 p-2"><div className="text-[10px] text-slate-300">{t('key')}</div><b>{hasKey?'🔑':'—'}</b></div>
    </div>
    <div className="relative h-[min(58vh,520px)] min-h-[320px] overflow-hidden rounded-2xl border-2 border-amber-400/70 bg-[#123b35] shadow-xl">
      <IslandScene level={level} player={player} onMove={move} won={status==='won'} />
      {(status==='won'||status==='lost')&&<div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/85 p-5 text-center">
        <div className="text-5xl">{status==='won'?'🏆':'💔'}</div><h3 className="mt-3 text-2xl font-black text-amber-300">{status==='won'?t('won'):t('lost')}</h3>
        <p className="mt-2 text-sm text-slate-200">{status==='won'?t('collected')+': '+coins+' 🪙':t('restart')}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {status==='won'&&level<50&&<button onClick={()=>startLevel(level+1)} className="rounded-xl bg-amber-400 px-4 py-3 font-black text-slate-950">{t('next')}</button>}
          <button onClick={()=>startLevel(level)} className="rounded-xl border border-amber-300 px-4 py-3 font-bold">{t('restart')}</button>
          <button onClick={()=>setStatus('map')} className="rounded-xl border border-white/30 px-4 py-3 font-bold">{t('map')}</button>
        </div>
      </div>}
    </div>
    {status==='playing'&&<div className="flex items-center justify-between gap-2">
      <div className="text-xs text-amber-100">{hasKey?t('goalHint'):t('keyHint')} · 💰 {coins}</div>
      <div className="text-xs text-slate-300">{t(difficulty)} · {t('moveHint')}</div>
    </div>}
    <div className="mx-auto grid w-44 grid-cols-3 gap-2">
      <span/><button onClick={()=>move(0,-1)} aria-label="Move up" className="rounded-xl border border-amber-300/60 bg-slate-800 py-3 text-xl">▲</button><span/>
      <button onClick={()=>move(-1,0)} aria-label="Move left" className="rounded-xl border border-amber-300/60 bg-slate-800 py-3 text-xl">◀</button>
      <button onClick={()=>move(0,1)} aria-label="Move down" className="rounded-xl border border-amber-300/60 bg-slate-800 py-3 text-xl">▼</button>
      <button onClick={()=>move(1,0)} aria-label="Move right" className="rounded-xl border border-amber-300/60 bg-slate-800 py-3 text-xl">▶</button>
    </div>
    {status==='map'&&<div className="rounded-2xl border border-amber-400/50 bg-slate-900/95 p-3">
      <h3 className="mb-3 text-center font-black text-amber-300">{t('map')} · {unlocked}/50</h3>
      <div className="grid grid-cols-5 gap-2">{Array.from({length:50},(_,i)=>i+1).map(n=><button key={n} disabled={n>unlocked} onClick={()=>startLevel(n)} className={`rounded-lg border p-2 text-sm font-black ${n>unlocked?'border-slate-700 bg-slate-800 text-slate-500':'border-amber-400/60 bg-amber-400/10 text-amber-200'}`}>{n>unlocked?'🔒':progress.completed.includes(n)?'⭐ '+n:n}</button>)}</div>
      <button onClick={()=>setStatus('playing')} className="mt-3 w-full rounded-xl border border-white/30 py-2 font-bold">{t('back')}</button>
    </div>}
    {status==='playing'&&<button onClick={()=>setStatus('map')} className="self-center text-xs font-bold text-amber-200 underline">{t('map')} ({unlocked}/50)</button>}
  </div>;
}
