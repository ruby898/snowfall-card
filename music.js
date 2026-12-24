// Cheerful festive Christmas music synthesizer (Jingle Bells & We Wish You a Merry Christmas)
// Pure Web Audio offline synthesis in a Web Worker — zero external audio files.
const SONGS=[
 {name:'铃儿响叮当',id:0},
 {name:'圣诞快乐歌',id:1}
];

function composeSong(songId){
 const {sin,min,exp,PI}=Math,TAU=2*PI;
 let seed=songId?2026:1225;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
 const rate=24000;
 const isWaltz=songId===1;
 const beat=isWaltz?.21:.215; // ~142 BPM waltz / ~139 BPM march
 const stepsPerBar=isWaltz?6:8;
 const bars=16;
 const N=Math.round(bars*stepsPerBar*beat*rate);
 const L=new Float32Array(N),R=new Float32Array(N);

 function note(at,pitch,vol,pan,voice){
  const f=440*2**((pitch-69)/12),u=TAU*f/rate;
  const start=Math.round((at*beat+rand()*.005)*rate);
  // voice 0: sparkling celesta/music-box lead
  // voice 1: bright glockenspiel chime
  // voice 2: bouncy pizzicato bass
  // voice 3: warm festive chord pluck
  const sustain=voice===1?1.4:voice===2?.65:voice===3?.95:1.15;
  const decay=voice===1?.32:voice===2?.16:voice===3?.26:.34;
  const k=exp(-1/(rate*decay));
  let e=1;
  const len=Math.floor(rate*sustain);
  for(let i=0;i<len;i++){
   let t=i/rate,p=u*i,s;
   if(voice===1){
    s=(sin(p)+.42*e*sin(p*2.756)+.18*e*e*sin(p*5.404))*min(1,t*240)*e;
   }else if(voice===2){
    s=(sin(p)+.48*e*sin(p*2)+.18*e*e*sin(p*3))*min(1,t*120)*e;
   }else if(voice===3){
    s=(sin(p)+.3*sin(p*2.002)+.12*e*sin(p*3.005))*min(1,t*90)*e;
   }else{
    s=(sin(p)+.35*sin(p*1.0018)+.42*e*sin(p*2)+.16*e*e*sin(p*3.003)+.08*e**3*sin(p*4))*min(1,t*180)*e;
   }
   let j=(start+i)%N;
   s*=vol*min(1,(sustain-t)*10);
   L[j]+=s*(1-pan);R[j]+=s*(1+pan);
   e*=k;
  }
 }

 // Crisp sleigh bells (metallic high-frequency jingle burst)
 function sleighBell(at,vol,pan){
  const start=Math.round((at*beat)*rate);
  const len=Math.floor(rate*.11);
  let y1=0,y2=0;
  for(let i=0;i<len;i++){
   let t=i/rate;
   let env=min(1,t*260)*exp(-t*32);
   let n=(rand()*2-1);
   // Simple resonant metallic ring + airy shimmer
   let ring=sin(TAU*4180*t)*.35+sin(TAU*5640*t)*.28+sin(TAU*7210*t)*.22;
   let hp=n-y1*.72;y1=n;
   let bp=hp-y2*.45;y2=hp;
   let s=(bp*.55+ring*bp*.9)*env*vol;
   let j=(start+i)%N;
   L[j]+=s*(1-pan);R[j]+=s*(1+pan);
  }
 }

 if(!isWaltz){
  // Jingle Bells (G Major, 16 bars, 8 eighth-notes per bar)
  const chords=[
   [43,55,59,62],[43,55,59,62],[43,55,59,62],[43,55,59,62],
   [48,55,60,64],[43,55,59,62],[45,55,57,61],[50,54,57,60],
   [43,55,59,62],[43,55,59,62],[43,55,59,62],[43,55,59,62],
   [48,55,60,64],[43,55,59,62],[50,54,57,60],[43,55,59,62]
  ];
  const melody=[
   [71,0,71,0,71,0,0,0],[71,0,71,0,71,0,0,0],[71,0,74,0,67,0,0,69],[71,0,0,0,0,0,0,0],
   [72,0,72,0,72,0,0,72],[72,0,71,0,71,0,71,71],[71,0,69,0,69,0,71,0],[69,0,0,0,74,0,0,0],
   [71,0,71,0,71,0,0,0],[71,0,71,0,71,0,0,0],[71,0,74,0,67,0,0,69],[71,0,0,0,0,0,0,0],
   [72,0,72,0,72,0,0,72],[72,0,71,0,71,0,71,71],[74,0,74,0,72,0,69,0],[67,0,0,0,0,0,0,0]
  ];
  chords.forEach(([bass,a,b,c],i)=>{
   let t=i*8;
   // Bouncy oom-pah bass (root on beat 1, fifth on beat 3)
   note(t,bass,.12,-.18,2);
   note(t+4,bass+7,.1,-.12,2);
   // Cheerful off-beat chord stabs on beats 2 & 4
   for(let st of [2,6]){
    note(t+st,a,.04,-.24,3);note(t+st,b,.038,.0,3);note(t+st,c,.038,.24,3);
   }
   // Sleigh bells on every quarter note + crisp upbeat
   for(let s=0;s<8;s+=2){
    sleighBell(t+s,s%4===0?.052:.034,s%4===0?.28:-.28);
    if(s===2||s===6)sleighBell(t+s+1,.018,0);
   }
   // Lead melody (+12 bright celesta + subtle glockenspiel sparkle)
   melody[i].forEach((m,j)=>{
    if(!m)return;
    note(t+j,m+12,j%2===0?.105:.082,.08,0);
    if(j===0||j===4)note(t+j+.01,m+24,.028,(j?-.26:.26),1);
   });
   // Little festive turnaround fill at bar 4 & 12 & 16
   if(i===3||i===11){
    [74,76,78,79].forEach((m,k)=>note(t+4+k,m+12,.042,-.2+.13*k,1));
   }else if(i===15){
    [71,74,79,83].forEach((m,k)=>note(t+4+k,m,.045,-.22+.15*k,1));
   }
  });
 }else{
  // We Wish You a Merry Christmas (G Major, 3/4 waltz, 16 bars, 6 eighth-notes per bar)
  const chords=[
   [43,55,59,62],[48,55,60,64],[45,55,57,61],[50,54,57,60],
   [47,54,59,63],[40,55,59,64],[48,55,60,64],[43,55,59,62],
   [43,55,59,62],[50,54,57,62],[40,55,59,64],[50,54,57,62],
   [43,55,59,62],[50,54,57,60],[48,55,60,64],[43,55,59,62]
  ];
  const melody=[
   [67,0,67,69,67,66],[64,0,64,0,64,0],[69,0,69,71,69,67],[66,0,62,0,62,0],
   [71,0,71,72,71,69],[67,0,64,0,62,62],[64,0,69,0,66,0],[67,0,0,0,62,0],
   [67,0,67,0,67,0],[66,0,0,0,66,0],[67,0,66,0,64,0],[62,0,0,0,69,0],
   [71,0,69,0,67,0],[74,0,62,0,62,62],[64,0,69,0,66,0],[67,0,0,0,62,0]
  ];
  chords.forEach(([bass,a,b,c],i)=>{
   let t=i*6;
   // Waltz oom-pah-pah
   note(t,bass,.12,-.16,2);
   for(let st of [2,4]){
    note(t+st,a,.04,-.22,3);note(t+st,b,.038,0,3);note(t+st,c,.038,.22,3);
   }
   // Sleigh bells on 1-2-3
   sleighBell(t,.048,.24);sleighBell(t+2,.028,-.22);sleighBell(t+4,.028,.18);
   melody[i].forEach((m,j)=>{
    if(!m)return;
    note(t+j,m+12,j===0?.105:.084,.08,0);
    if(j===0)note(t+j+.01,m+24,.028,-.24,1);
   });
  });
 }

 // Crisp festive room ambience (short reflections so rhythm stays punchy)
 for(let [d,g] of [[.053,.13],[.109,.10],[.179,.075]]){
  let n=Math.round(d*rate);
  for(let i=0;i<N;i++){let j=(i+n)%N;L[j]+=g*R[i];R[j]+=g*L[i]}
 }
 return [L,R];
}

function encodeWav(left,right,rate=24000){
 const n=left.length,dataSize=n*4,buf=new ArrayBuffer(44+dataSize),v=new DataView(buf);
 const str=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 str(0,'RIFF');v.setUint32(4,36+dataSize,true);str(8,'WAVE');
 str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
 v.setUint32(24,rate,true);v.setUint32(28,rate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);
 str(36,'data');v.setUint32(40,dataSize,true);
 let off=44;
 for(let i=0;i<n;i++){
  let l=Math.max(-1,Math.min(1,left[i]*1.15)),r=Math.max(-1,Math.min(1,right[i]*1.15));
  v.setInt16(off,l<0?l*32768:l*32767,true);off+=2;
  v.setInt16(off,r<0?r*32768:r*32767,true);off+=2;
 }
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
}

function synthInWorker(songId){
 return new Promise(resolve=>{
  let worker,url;
  function finish(samples){
   worker?.terminate();if(url)URL.revokeObjectURL(url);
   const pair=samples||composeSong(songId);
   resolve(encodeWav(pair[0],pair[1],24000));
  }
  try{
   const script='const composeSong='+composeSong.toString()+';const data=composeSong('+songId+');postMessage(data,data.map(a=>a.buffer));';
   url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
   worker=new Worker(url);worker.onmessage=e=>finish(e.data);worker.onerror=()=>finish();
  }catch{finish()}
 });
}

// HTML5 <audio> plays through the media channel on iOS even when the hardware mute switch is on!
const player=new Audio();
player.loop=true;player.playsInline=true;player.preload='auto';player.volume=.88;
const wavUrls=[null,null];
const songCache=[synthInWorker(0),null];
songCache[0].then(u=>{wavUrls[0]=u;if(!player.src&&songIndex===0)player.src=u;});

const audioBtn=document.getElementById('audio'),nextSongBtn=document.getElementById('next-song');
let ctx,master,source=player,songStart=0,playing=false,muted=false,songIndex=0,unlocked=false;

function ensureAudio(){
 if(navigator.audioSession){try{navigator.audioSession.type='playback'}catch{}}
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!ctx&&AC){
  ctx=new AC();
  master=ctx.createGain();
  master.gain.value=.88;
  master.connect(ctx.destination);
 }
 if(ctx&&!unlocked){
  unlocked=true;
  try{
   const b=ctx.createBuffer(1,1,22050),s=ctx.createBufferSource();
   s.buffer=b;s.connect(ctx.destination);s.start(0);
  }catch{}
 }
}

function playTrack(idx){
 songIndex=idx;
 if(!songCache[idx])songCache[idx]=synthInWorker(idx);
 ensureAudio();
 if(wavUrls[idx]){
  if(player.src!==wavUrls[idx])player.src=wavUrls[idx];
  player.currentTime=0;
  if(playing)player.play().catch(()=>{});
 }else{
  songCache[idx].then(u=>{
   wavUrls[idx]=u;
   if(songIndex!==idx)return;
   player.src=u;
   if(playing)player.play().catch(()=>{});
  });
 }
 if(nextSongBtn){
  nextSongBtn.title='切换曲目（当前：'+SONGS[idx].name+'）';
  nextSongBtn.setAttribute('aria-label',nextSongBtn.title);
 }
}

function setSound(on){
 playing=on;
 if(on){
  ensureAudio();
  if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});
  if(master)master.gain.setTargetAtTime(.88,ctx.currentTime,.06);
  if(wavUrls[songIndex]){
   if(player.src!==wavUrls[songIndex])player.src=wavUrls[songIndex];
   const p=player.play();
   if(p)p.catch(()=>{});
  }else{
   // Synchronously unlock <audio> inside user gesture, then start real track once ready
   player.src='data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
   player.play().catch(()=>{});
   playTrack(songIndex);
  }
  songStart=ctx?ctx.currentTime:performance.now()/1000;
 }else{
  player.pause();
  if(ctx&&master)master.gain.setTargetAtTime(0,ctx.currentTime,.06);
 }
 audioBtn.setAttribute('aria-pressed',String(on));
 audioBtn.title=on?'关闭音乐（'+SONGS[songIndex].name+'）':'播放圣诞音乐';
 audioBtn.setAttribute('aria-label',audioBtn.title);
}

audioBtn.onclick=()=>{muted=playing;setSound(!playing)};
if(nextSongBtn){
 nextSongBtn.onclick=()=>{
  const next=(songIndex+1)%SONGS.length;
  muted=false;
  playing=true;
  playTrack(next);
  setSound(true);
  sfxStar();
 };
}

// Interactive festive sound effects
function tone(midi,delay,dur,vol,type='sine'){
 if(!ctx||!playing)return;
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 let osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
 osc.type=type;
 osc.frequency.value=440*2**((midi-69)/12);
 g.gain.setValueAtTime(0,t);
 g.gain.linearRampToValueAtTime(vol,t+.008);
 g.gain.exponentialRampToValueAtTime(.00001,t+dur);
 osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+dur+.04);
}

function sfxStar(){
 [79,83,86,91,95].forEach((m,i)=>tone(m,i*.065,1.6,.048,'triangle'));
}
function sfxTree(){
 [74,79,83,86,91].forEach((m,i)=>tone(m,i*.075,1.8,.045,'sine'));
}
function sfxCritter(fox){
 const notes=fox?[76,81,84]:[79,83,86];
 notes.forEach((m,i)=>tone(m,i*.06,.42,.055,'triangle'));
}
function sfxGift(){
 [72,76,79,84].forEach((m,i)=>tone(m,i*.045,.65,.05,'triangle'));
}
function sfxSky(){
 [91,95,98].forEach((m,i)=>tone(m,i*.05,.9,.032,'sine'));
}

document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  player.pause();
  if(ctx)ctx.suspend();
 }else if(playing){
  if(ctx)ctx.resume().catch(()=>{});
  player.play().catch(()=>{});
 }
});
