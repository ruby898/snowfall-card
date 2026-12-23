const main=document.querySelector('main'),sky=document.getElementById('sky'),snow=document.getElementById('snow');
const bg=sky.getContext('2d'),fg=snow.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const heading=document.querySelector('header h1'),wish=document.querySelector('footer'),tips=document.querySelector('.tips');
const replay=document.getElementById('replay'),blizzardBtn=document.getElementById('blizzard');

let baseScale,midY,fontSize,headingY;
let drawGL,dirty=true;
let burstAt=-100,showerAt=-100,bunnyAt=-100,foxAt=-100,giftsAt=-100;
let drag=null,targetYaw=0,targetPitch=.18,targetZoom=1,speedYaw=0,speedPitch=0;
let blizzard=false,interacted=false,windX=0,lastPtrX=null;
const pointers=new Map();
let pinchDist=0,pinchZoom=1;

// Dynamic 2D particles: cursor stardust trail, popups (confetti/hearts), shooting stars
const trail=[],popups=[],comets=[];

function fallback(){
 main.style.cursor='default';replay.style.display='none';
 tips.textContent='点击画面触发金色星雨与音乐';
 main.setAttribute('aria-label','雪团和栗子的圣诞贺卡。点击画面触发金色星雨。');
 yaw=targetYaw=0;drawGL=null;stage.hidden=true;poster.src=poster.dataset.src;poster.hidden=false;
}
makeScene();
try{drawGL=setupGL()}catch(e){console.warn(e);fallback()}
stage.addEventListener('webglcontextlost',()=>{fallback();resetOpening(true);resize()});

const dots=Array.from({length:280},()=>[rand(),rand(),rand(),rand(),rand()]);
const flakes=Array.from({length:360},()=>[rand(),rand(),rand(),rand(),rand()]);
const sparks=Array.from({length:140},()=>[rand(),rand(),rand(),rand()]);
const bokehs=Array.from({length:26},()=>[rand(),rand(),.4+rand()*.6,rand(),rand()]);

if(reduced){
 tips.textContent=drawGL?'拖动旋转视角 · 滚轮缩放':'点击画面播放音乐';
 replay.style.display='none';
}

const color=h=>'#'+h.toString(16).padStart(6,'0');
function light(ctx,x,y,r,h,v){
 if(v<=.002||r<=.5)return;
 let g=ctx.createRadialGradient(x,y,0,x,y,r),c=color(h);
 g.addColorStop(0,c);g.addColorStop(.18,c+'88');g.addColorStop(.49,c+'2c');g.addColorStop(1,c+'00');
 ctx.globalAlpha=clamp(v);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
}
function dot(ctx,x,y,r,c,opacity=1){
 if(opacity<=.002)return;
 ctx.globalAlpha=clamp(opacity);ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill();ctx.globalAlpha=1;
}
function glint(ctx,x,y,r,c,opacity){
 if(opacity<=.002||r<=.4)return;
 ctx.globalAlpha=clamp(opacity);ctx.fillStyle=c;ctx.beginPath();
 ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+.08*r,y-.09*r,x+.72*r,y);
 ctx.quadraticCurveTo(x+.08*r,y+.08*r,x,y+r);ctx.quadraticCurveTo(x-.08*r,y+.08*r,x-.72*r,y);
 ctx.quadraticCurveTo(x-.08*r,y-.09*r,x,y-r);ctx.fill();ctx.globalAlpha=1;
}
function heart(ctx,x,y,r,c,opacity){
 if(opacity<=.002)return;
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=clamp(opacity);ctx.fillStyle=c;
 ctx.beginPath();ctx.moveTo(0,r*.35);
 ctx.bezierCurveTo(r*.55,-r*.35,r*1.15,r*.2,0,r);
 ctx.bezierCurveTo(-r*1.15,r*.2,-r*.55,-r*.35,0,r*.35);
 ctx.fill();ctx.restore();
}

function backdrop(){
 bg.clearRect(0,0,W,H);
 bg.globalCompositeOperation='lighter';
 // Warm golden aura behind the Christmas tree & subtle emerald-teal aurora band
 light(bg,cx,cy-scale*3.2,scale*2.6,0xffbd59,.28);
 light(bg,cx,cy-scale*.2,scale*4.8,0x34648c,.26);
 light(bg,W*.26,H*.24,min(W,H)*.48,0x278a7c,.11);
 light(bg,W*.76,H*.28,min(W,H)*.44,0x8f4e78,.09);

 // Warm out-of-focus Christmas bokeh circles in the distance
 for(let [u,v,s,o,k] of bokehs){
  let x=W*u,y=H*v;
  if(hypot(x-cx,y-cy)<scale*2.2)continue;
  let r=(12+s*34)*min(1.2,W/860+.25);
  let col=k<.45?0xffc66d:k<.75?0xff8c69:0x7ac7ff;
  light(bg,x,y,r*1.5,col,.045+.04*o);
  dot(bg,x,y,r*.55,color(col),.025+.03*o);
 }

 // Crisp starfield
 for(let [u,v,r,o,k] of dots){
  let x=W*u,y=v*H;
  let size=.35+r**4*1.7;
  dot(bg,x,y,size,k<.28?'#ffd98a':'#d9f0ff',.2+.54*o);
  if(r>.88)light(bg,x,y,size*5.5,k<.3?0xffcf77:0x9dd8ff,.22);
 }
 bg.globalCompositeOperation='source-over';
 // Fine stationary grain to prevent banding
 const grain=document.createElement('canvas');grain.width=grain.height=160;
 const gc=grain.getContext('2d'),im=gc.createImageData(160,160);
 for(let i=0;i<im.data.length;i+=4){
  im.data[i]=im.data[i+1]=im.data[i+2]=rand()>.5?255:0;im.data[i+3]=rand()*6;
 }
 gc.putImageData(im,0,0);bg.fillStyle=bg.createPattern(grain,'repeat');bg.fillRect(0,0,W,H);
}

function sizeStage(){
 let density=lightweight?min(D,W<640?1.65:1,1200/max(W,H)):D;
 stage.width=Math.round(W*density);stage.height=Math.round(H*density);
}

function resize(){
 W=main.clientWidth;H=main.clientHeight;D=min(2.5,max(1.5,devicePixelRatio),2500/max(H,W));
 sizeStage();
 for(let el of [sky,snow]){el.width=Math.round(W*D);el.height=Math.round(H*D)}
 for(let ctx of [bg,fg])ctx.setTransform(D,0,0,D,0,0);
 const portrait=H>W*1.15;
 const reserved=H<520?30:portrait?max(38,H*.046):min(48,H*.055),area=H-reserved;
 baseScale=portrait?min(W/9.1,area/12.2):min(W/9.8,area/12.6);
 midY=area*.50;
 scale=baseScale*zoom;cx=W/2;cy=midY;
 let starTop=midY-3.55*baseScale;
 let pedestalBottom=midY+4.25*baseScale;
 let safeTop=portrait?56:20;
 fontSize=min(W*.13,area*.088,max(28,(starTop-safeTop)*.56));
 if(!portrait&&W<710)fontSize=min(fontSize,(W-210)/6.4);
 headingY=portrait
  ?max(safeTop+fontSize*.58,mix(safeTop+fontSize*.55,starTop-fontSize*.75,.48))
  :max(safeTop+fontSize*.52,starTop-max(fontSize*.85,min(68,(starTop-safeTop)*.46)));
 main.style.setProperty('--type',fontSize+'px');
 main.style.setProperty('--heading',headingY+'px');
 let footY=portrait
  ?mix(pedestalBottom+34,area-28,.54)
  :pedestalBottom+max(28,min(68,(area-pedestalBottom)*.44));
 let foot=max(reserved+14,H-footY);
 main.style.setProperty('--foot',foot+'px');
 poster.style.width=poster.style.height=scale*8.8+'px';
 poster.style.top=cy+'px';
 backdrop();dirty=true;
}

function illumination(t,b,revealAge){
 fg.globalCompositeOperation='lighter';
 for(let {p,r,c,strength,phase,kind} of lamps){
  if(kind===1&&b>.24)continue;
  let [x,y,z,persp]=project(p);
  let alpha=clamp((z-.08*(p[1]-PIVOT_Y)+.35)*2.4);
  if(p[1]>5)alpha=1;
  if(kind===1&&p[1]<3.2){
   for(let side of [-1,1]){
    const [u,v,d,sp]=project([side*2.45,1.26,1.22]);
    if(z<d+.42&&((x-u)/(.72*scale*sp))**2+((y-v)/(1.38*scale*sp))**2<1)alpha=0;
   }
  }
  // Fairy lights brighten softly together as the unified particle cloud locks in
  if(revealAge<OPENING){
   let cue=p[1]>5?3.2:2.45+.11*p[1];
   alpha*=ramp(revealAge,cue-.28,cue+.45);
  }
  if(alpha<=.01)continue;
  let v=(.8+.2*sin(2.8*t+phase))*strength*alpha*(kind===1?1-b*3.8:1);
  let sr=r*scale*persp;
  if(phase<2.8&&r<.52&&kind===1)glint(fg,x,y,sr*.26,'#ffe196',v);
  light(fg,x,y,sr,c,.58*v);
  if(r<.52)dot(fg,x,y,.024*scale*persp,'#fff6d1',v);
 }
 // Twinkling background stars
 for(let i=0;i<dots.length;i+=12){
  let [u,v,r,k,o]=dots[i],x=u*W,y=v*H;
  if(y>H*.9)continue;
  if(abs(x-cx)<scale*2.8&&y>cy-3.8*scale&&y<cy+3.1*scale)continue;
  let a=.48+.46*sin(t*2.1+o*25),size=(.048+.085*k)*baseScale;
  light(fg,x,y,size*2.1,0xffc359,a*.42);glint(fg,x,y,size,'#ffe2a1',a);
 }
 fg.globalCompositeOperation='source-over';
}

function snowfall(t){
 const countF=floor(flakes.length*(blizzard?1:.55)*(W<620?.68:1));
 const speedMul=blizzard?1.85:1;
 for(let i=0;i<countF;i++){
  let [u,v,r,k,o]=flakes[i];
  let drift=windX*(.4+.8*k);
  let x=((u+t*(.008*speedMul+drift*.02)+1+.028*sin(t*.65*speedMul+k*30))%1.12-.06)*W;
  let y=((v+t*(.02+.048*k)*speedMul)%1.08-.04)*H;
  let size=(.45+2.85*r**4)*min(1.05,H/720)*(blizzard?1.12:1);
  let a=(.24+.52*o)*(.8+.2*sin(t*1.4+26*v));
  if(abs(x-cx)<scale*2.7&&y>cy-3.4*scale&&y<cy+2.8*scale)a*=.58;
  if(r>.91)light(fg,x,y,size*3.2,0xd8ecff,a*.62);
  else dot(fg,x,y,size,'#eef8ff',a);
 }
}

function shower(t){
 let [x,y,,persp]=project([0,5.54,-.28]);
 let sc=scale*persp;
 fg.globalCompositeOperation='lighter';
 for(let [u,v,r,k] of sparks){
  let a=(t-.62*u)/2.1;
  if(a<0||a>1)continue;
  let dx=(v-.5)*10.5*a,dy=(k*3.2+5.2)*a*a-a*(1.2+3.2*r);
  let q=x+dx*sc,h=y+dy*sc,brightness=sin(a*PI);
  light(fg,q,h,sc*.12,0xffbe3d,brightness*.64);
  glint(fg,q,h,sc*(.02+r*.062),'#ffea9f',brightness);
 }
 fg.globalCompositeOperation='source-over';
}

function spawnPopups(worldPos,mode){
 let [x,y,,persp]=project(worldPos);
 let sc=scale*persp;
 const palette=mode==='gift'?['#ff4757','#ffd166','#2ec4b6','#ffe8a3','#ff9ff3']:
  mode==='bunny'?['#ff9eb5','#ffe399','#fff4df']:['#ffb74d','#ffe082','#ff7043'];
 let n=mode==='gift'?34:16;
 for(let i=0;i<n;i++){
  let ang=-PI/2+(rand()-.5)*(mode==='gift'?2.4:1.8);
  let spd=(.9+rand()*2.1)*sc*(mode==='gift'?1.3:1);
  popups.push({
   x:x+(rand()-.5)*sc*.5,y:y+(rand()-.5)*sc*.3,
   vx:cos(ang)*spd,vy:sin(ang)*spd-sc*.6,
   life:0,maxLife:.9+rand()*.7,
   size:(.04+rand()*.055)*sc,
   col:palette[i%palette.length],
   kind:mode==='bunny'&&i%2===0?'heart':mode==='gift'?'confetti':'glint',
   rot:rand()*TAU,vrot:(rand()-.5)*8
  });
 }
}

function spawnComet(startX,startY){
 let goRight=startX<W*.5;
 let vx=(goRight?1:-1)*(260+rand()*220);
 let vy=110+rand()*120;
 comets.push({x:startX,y:startY,vx,vy,life:0,maxLife:.75+rand()*.45});
}

function drawFX(dt){
 fg.globalCompositeOperation='lighter';
 // Cursor stardust trail
 for(let i=trail.length-1;i>=0;i--){
  let p=trail[i];p.life+=dt;
  if(p.life>=p.maxLife){trail.splice(i,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=26*dt;
  let a=(1-p.life/p.maxLife);
  light(fg,p.x,p.y,p.r*2.8,0xffcf6e,a*.38);
  glint(fg,p.x,p.y,p.r*a,'#fff3c4',a*.9);
 }
 // Interactive popups (confetti, hearts, sparkles)
 for(let i=popups.length-1;i>=0;i--){
  let p=popups[i];p.life+=dt;
  if(p.life>=p.maxLife){popups.splice(i,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  p.vy+=(p.kind==='heart'?-18:220)*dt;
  p.vx*=.985;p.rot+=p.vrot*dt;
  let u=p.life/p.maxLife,a=sin(u*PI)**.6;
  if(p.kind==='heart'){
   fg.globalCompositeOperation='source-over';
   heart(fg,p.x,p.y,p.size,p.col,a);
   fg.globalCompositeOperation='lighter';
  }else if(p.kind==='confetti'){
   fg.save();fg.translate(p.x,p.y);fg.rotate(p.rot);
   fg.globalAlpha=a;fg.fillStyle=p.col;
   fg.fillRect(-p.size*.7,-p.size*.35,p.size*1.4,p.size*.7);
   fg.restore();
  }else{
   glint(fg,p.x,p.y,p.size*1.4,p.col,a);
  }
 }
 // Shooting stars
 for(let i=comets.length-1;i>=0;i--){
  let c=comets[i];c.life+=dt;
  if(c.life>=c.maxLife){comets.splice(i,1);continue}
  c.x+=c.vx*dt;c.y+=c.vy*dt;
  let a=sin(c.life/c.maxLife*PI);
  let tailX=c.x-c.vx*.18,tailY=c.y-c.vy*.18;
  let g=fg.createLinearGradient(c.x,c.y,tailX,tailY);
  g.addColorStop(0,'rgba(255,248,214,'+a+')');
  g.addColorStop(.4,'rgba(255,204,102,'+(a*.55)+')');
  g.addColorStop(1,'rgba(255,204,102,0)');
  fg.strokeStyle=g;fg.lineWidth=2.4;fg.lineCap='round';
  fg.beginPath();fg.moveTo(c.x,c.y);fg.lineTo(tailX,tailY);fg.stroke();
  glint(fg,c.x,c.y,11*a,'#fff7d6',a);
 }
 fg.globalCompositeOperation='source-over';
}

let prev=0,prevBurst=0,autoAfter=6.2,slowFrames=0,nextAutoComet=7;
let age=reduced||!drawGL?OPENING:0,zoom=1;

function resetOpening(skip){
 age=skip?OPENING:0;
 burstAt=showerAt=bunnyAt=foxAt=giftsAt=-100;
 speedYaw=speedPitch=0;
 if(!skip){targetYaw=0;targetPitch=.18;targetZoom=1;yaw=-.28}
 dirty=true;autoAfter=0;
}

replay.onclick=()=>{
 if(!playing&&!muted)setSound(true);
 resetOpening(false);
};

if(blizzardBtn){
 blizzardBtn.onclick=()=>{
  blizzard=!blizzard;
  blizzardBtn.setAttribute('aria-pressed',String(blizzard));
  blizzardBtn.title=blizzard?'切换轻柔飘雪':'切换漫天大雪';
  sfxSky();
 };
}

function lettering(time){
 let w=ramp(time,2.6,3.55);
 heading.style.opacity=String(w);
 heading.style.transform='translateY('+(1-w)*10+'px)';
 wish.style.opacity=String(ramp(time,2.9,3.75));
 if(!interacted)tips.style.opacity=String(ramp(time,3.1,3.85));
}

function bounceCurve(now,at,dur=.75){
 let u=(now-at)/dur;
 if(u<=0||u>=1)return 0;
 return sin(u*PI)*(1-u*.35);
}

function frame(ms){
 let now=ms/1000,dt=prev?min(.1,max(0,now-prev)):0,t=reduced?0:now;
 let interval=prev?max(0,now-prev):0;
 prev=now;

 if(drawGL&&!lightweight&&interval>0&&!document.hidden&&!reduced&&age>=OPENING){
  slowFrames=interval>.11?slowFrames+1:0;
  if(slowFrames>=12){lightweight=true;sizeStage();dirty=true}
 }

 let lastAge=age;
 if(age<OPENING){
  age=min(OPENING,age+interval);
  if(lastAge<IGNITION&&age>=IGNITION){
   showerAt=now;sfxStar();
  }
 }

 // Gentle auto shooting star in the distance
 if(!reduced&&now>nextAutoComet&&comets.length<2){
  spawnComet(W*(.12+rand()*.76),H*(.08+rand()*.24));
  nextAutoComet=now+9+rand()*12;
 }

 // Wind decays smoothly back to 0
 windX*=exp(-3.2*dt);

 if(drawGL){
  if(!drag){
   if(abs(speedYaw)>.001){targetYaw+=speedYaw*dt;speedYaw*=exp(-5.2*dt)}
   if(abs(speedPitch)>.001){targetPitch=max(.02,min(.56,targetPitch+speedPitch*dt));speedPitch*=exp(-6.5*dt)}
   if(!reduced&&age>=OPENING&&now>autoAfter){
    targetYaw+=dt*TAU/75*ramp(now,autoAfter,autoAfter+1.2);
   }
  }
  if(abs(targetYaw-yaw)>.0001||abs(targetPitch-pitch)>.0001){
   let k=1-exp(-dt*(drag?26:age<OPENING?2.8:12));
   yaw=mix(yaw,targetYaw,k);
   pitch=mix(pitch,targetPitch,k);
   dirty=true;
  }
  // Smooth zoom + subtle breathing with music
  let desiredZoom=targetZoom;
  if(!reduced&&age>=OPENING){
   let clock=playing&&source?ctx.currentTime-songStart:now;
   desiredZoom+=.008*sin(TAU*clock/3.52);
  }
  let nextZoom=mix(zoom,desiredZoom,1-exp(-dt*10));
  if(abs(nextZoom-zoom)>.00005||dirty){
   zoom=nextZoom;scale=baseScale*zoom;dirty=true;
  }
 }

 let progress=clamp((now-burstAt)/2.45),b=progress<1?sin(progress*PI)**2:0;
 let bBunny=bounceCurve(now,bunnyAt,.72);
 let bFox=bounceCurve(now,foxAt,.72);
 let bGifts=bounceCurve(now,giftsAt,.62);
 let revealAmt=reduced?1:easeOut(age/1.25);

 // Keep rendering smoothly when any animation or idle sway is active
 if(drawGL&&(dirty||b!==prevBurst||age<OPENING||bBunny>0||bFox>0||bGifts>0||!reduced)){
  drawGL(b,progress,age,revealAmt,bBunny,bFox,bGifts,t);
  dirty=false;prevBurst=b;
 }

 fg.clearRect(0,0,W,H);
 illumination(t,b,age);
 snowfall(t);
 if(age<=OPENING&&lastAge<OPENING)lettering(age);
 else if(lastAge===0)lettering(age);

 // Star ignition glow peak
 if(age>3.0&&age<3.9){
  let [x,y,,persp]=project([0,5.54,-.28]),peak=exp(-((age-3.35)**2)/.05);
  fg.globalCompositeOperation='lighter';
  light(fg,x,y,2.4*scale*persp,0xffc048,.88*peak);
  glint(fg,x,y,.65*scale*persp,'#fff7d6',peak*.85);
  fg.globalCompositeOperation='source-over';
 }

 // Tree stardust swirl sparkles
 if(b>.2){
  fg.globalCompositeOperation='lighter';
  for(let [u,v,r,k] of sparks){
   let h=.71+4.81*u,a=h*1.83+floor(v*3)*TAU/3+progress*6,radius=(3.09-.425*h);
   let [x,y,,persp]=project([sin(a)*radius,h,cos(a)*radius*.51-.23]);
   let intensity=clamp((b-.45)*2.4)*(.6+.37*sin(now*7+k*31));
   if(intensity>.08){
    light(fg,x,y,scale*persp*.18,0xffbe3b,intensity*.72);
    glint(fg,x,y,(.025+.062*r)*scale*persp,'#fff4be',intensity);
   }
  }
  fg.globalCompositeOperation='source-over';
 }

 if(now-showerAt<2.8)shower(now-showerAt);
 drawFX(dt);
 requestAnimationFrame(frame);
}

// Accurate 3D-projected hit testing for every element in the scene
function hitTest(mx,my){
 let [sx,sy,,sp]=project([0,5.54,-.28]);
 if(hypot(mx-sx,my-sy)<.62*scale*sp)return 'star';
 let [bx,by,,bp]=project([-2.45,1.15,1.22]);
 if(hypot(mx-bx,my-by)<.92*scale*bp)return 'bunny';
 let [fx,fy,,fp]=project([2.45,1.05,1.22]);
 if(hypot(mx-fx,my-fy)<.95*scale*fp)return 'fox';
 let [gx,gy,,gp]=project([0,.48,1.55]);
 if(abs(mx-gx)<1.52*scale*gp&&abs(my-gy)<.65*scale*gp)return 'gifts';
 let [tx,ty,,tp]=project([0,2.75,-.28]);
 if(my>sy&&my<cy+2.2*scale&&abs(mx-tx)<scale*tp*2.15)return 'tree';
 return 'sky';
}

function markInteracted(){
 if(!interacted){
  interacted=true;
  tips.classList.add('faded');
 }
}

function triggerTarget(hit,clientX,clientY){
 markInteracted();
 if(!playing&&!muted){
  setSound(true);
 }
 let t=performance.now()/1000;
 if(hit==='star'){
  showerAt=t;sfxStar();
 }else if(hit==='bunny'){
  bunnyAt=t;spawnPopups([-2.45,1.9,1.22],'bunny');sfxCritter(false);
 }else if(hit==='fox'){
  foxAt=t;spawnPopups([2.45,1.8,1.22],'fox');sfxCritter(true);
 }else if(hit==='gifts'){
  giftsAt=t;spawnPopups([0,.9,1.55],'gift');sfxGift();
 }else if(hit==='tree'){
  if(!reduced&&drawGL){
   if(t-burstAt>2.45)burstAt=t;
   else spawnPopups([0,2.9,-.28],'fox'); // Immediate sparkle feedback even during swirl
  }else showerAt=t;
  sfxTree();
 }else{
  spawnComet(clientX,clientY);
  sfxSky();
 }
}

main.onpointerdown=e=>{
 if(e.button!==0&&e.pointerType==='mouse')return;
 main.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){
  let [p1,p2]=[...pointers.values()];
  pinchDist=hypot(p1.x-p2.x,p1.y-p2.y);
  pinchZoom=targetZoom;
  drag=null;
  return;
 }
 if(e.isPrimary){
  drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,time:e.timeStamp,moved:false};
  speedYaw=speedPitch=0;
  main.style.cursor='grabbing';
 }
};

main.onpointermove=e=>{
 // Update multi-touch pinch zoom
 if(pointers.has(e.pointerId)){
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===2&&drawGL){
   let [p1,p2]=[...pointers.values()];
   let d=hypot(p1.x-p2.x,p1.y-p2.y);
   if(pinchDist>10){
    targetZoom=max(.72,min(1.55,pinchZoom*(d/pinchDist)));
    autoAfter=performance.now()/1000+4;
   }
   return;
  }
 }

 // Gentle wind + stardust trail on pointer move
 if(!reduced&&lastPtrX!==null){
  let vx=e.clientX-lastPtrX;
  windX=max(-2.5,min(2.5,windX+vx*.012));
  if(abs(vx)>2&&trail.length<70&&rand()<.65){
   trail.push({
    x:e.clientX+(rand()-.5)*8,y:e.clientY+(rand()-.5)*8,
    vx:(rand()-.5)*18,vy:(rand()-.5)*18-10,
    r:2.4+rand()*3.8,life:0,maxLife:.45+rand()*.35
   });
  }
 }
 lastPtrX=e.clientX;

 // Hover cursor feedback when not dragging
 if(!drag){
  if(e.pointerType==='mouse'&&drawGL){
   let hit=hitTest(e.clientX,e.clientY);
   main.style.cursor=hit==='sky'?'grab':'pointer';
  }
  return;
 }
 if(!e.isPrimary)return;

 let dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;
 if(hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
 if(drag.moved&&drawGL){
  markInteracted();
  let dtMs=max(8,e.timeStamp-drag.time);
  let daYaw=dx/(scale*2.2),daPitch=dy/(scale*3.2);
  targetYaw+=daYaw;
  targetPitch=max(.02,min(.56,targetPitch+daPitch));
  speedYaw=max(-2.4,min(2.4,daYaw*1000/dtMs));
  speedPitch=max(-1.2,min(1.2,daPitch*1000/dtMs));
 }
 drag.lastX=e.clientX;drag.lastY=e.clientY;drag.time=e.timeStamp;
};

main.onpointerup=e=>{
 pointers.delete(e.pointerId);
 if(!drag||!e.isPrimary)return;
 let click=!drag.moved;
 if(e.timeStamp-drag.time>80){speedYaw=0;speedPitch=0}
 drag=null;
 main.style.cursor=drawGL?'grab':'default';
 if(!click)autoAfter=performance.now()/1000+4;
 if(click){
  let hit=drawGL?hitTest(e.clientX,e.clientY):'star';
  triggerTarget(hit,e.clientX,e.clientY);
 }
};

main.onpointercancel=e=>{
 pointers.delete(e.pointerId);
 drag=null;speedYaw=speedPitch=0;
 autoAfter=performance.now()/1000+4;
 main.style.cursor=drawGL?'grab':'default';
};

// Smooth mouse-wheel zoom
main.addEventListener('wheel',e=>{
 if(!drawGL)return;
 e.preventDefault();
 markInteracted();
 targetZoom=max(.72,min(1.55,targetZoom*exp(-e.deltaY*.0012)));
 autoAfter=performance.now()/1000+4;
},{passive:false});

window.onkeydown=e=>{
 if(e.target instanceof HTMLButtonElement)return;
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home',' ','Enter','+','=','-'].includes(e.key)){
  markInteracted();
  autoAfter=performance.now()/1000+4;
 }
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')targetYaw+=e.key==='ArrowLeft'?-.24:.24;
 if(e.key==='ArrowUp'||e.key==='ArrowDown')targetPitch=max(.02,min(.56,targetPitch+(e.key==='ArrowUp'?-.08:.08)));
 if(e.key==='+'||e.key==='=')targetZoom=min(1.55,targetZoom+.12);
 if(e.key==='-')targetZoom=max(.72,targetZoom-.12);
 if(e.key==='Home'){targetYaw=0;targetPitch=.18;targetZoom=1;speedYaw=speedPitch=0}
 if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)triggerTarget('tree',cx,cy)}
};

const WISHES=[
 '祝你平安喜乐，顺便一夜暴富',
 '愿今年所有烦恼，都被这场大雪埋得严严实实',
 '圣诞老人已发货：好运翻倍，水逆退散',
 '今日限定许愿：钱包变鼓，人不变胖',
 '雪团和栗子祝你：日子滚烫，万事胜意'
];
let wishIdx=0;
wish.onpointerdown=e=>e.stopPropagation();
wish.onclick=e=>{
 e.stopPropagation();
 wishIdx=(wishIdx+1)%WISHES.length;
 wish.style.opacity='0';
 setTimeout(()=>{wish.textContent=WISHES[wishIdx];wish.style.opacity='1'},220);
 if(!playing&&!muted)setSound(true);
 sfxSky();
};

if(!reduced&&drawGL)yaw=-.32;
document.addEventListener('visibilitychange',()=>{prev=0});
window.addEventListener('resize',resize);resize();lettering(age);requestAnimationFrame(frame);
