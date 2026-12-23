// World space coordinates. Each Gaussian has covariance s²I + aaᵀ.
const {sin,cos,sqrt,abs,PI,pow,max,min,exp,floor,hypot}=Math, TAU=2*PI;
let seed=71827;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const jitter=()=>2*rand()-1, clamp=x=>max(0,min(1,x)), mix=(a,b,k)=>a+(b-a)*k;
const plus=([x,y,z],[a,b,c])=>[x+a,y+b,z+c], mul=(v,k)=>v.map(q=>q*k);
const lerp=(p,q,k)=>p.map((x,i)=>mix(x,q[i],k)), dist=(u,v)=>hypot(...plus(u,mul(v,-1)));
const unit=v=>mul(v,1/(hypot(...v)||1)), X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const rgb=h=>[(h>>16)/255,((h>>8)&255)/255,(h&255)/255];
const cream=rgb(0xfff4df),red=rgb(0xd41c34),velvet=rgb(0x9e152b),gilt=rgb(0xffb536),gold=rgb(0xffd86b),champagne=rgb(0xffe9b5),ice=rgb(0xe8f5ff),mint=rgb(0x167c6e),black=rgb(0x231420),pink=rgb(0xff9a92);
let buffer=new Float32Array(320000*12),count=0,group=0;
const lamps=[];
function splat(p,s,c,a=1,d=Y,l=s,kind=group){
 if(count*12===buffer.length){let b=new Float32Array(buffer.length*2);b.set(buffer);buffer=b}
 let i=count++*12, k=sqrt(max(0,l*l-s*s))/(hypot(...d)||1);
 buffer[i]=p[0];buffer[i+1]=p[1];buffer[i+2]=p[2];buffer[i+3]=kind;
 buffer[i+4]=k*d[0];buffer[i+5]=k*d[1];buffer[i+6]=k*d[2];buffer[i+7]=s;
 buffer[i+8]=c[0];buffer[i+9]=c[1];buffer[i+10]=c[2];buffer[i+11]=a;
}
function glow(p,r,c=0xffb946,strength=1,kind=group){
 lamps.push({p,r,c,strength,kind,phase:TAU*rand()});
}
// Warm directional + golden rim light + soft tree-center bounce
function lit(c,[x,y,z],v=1,metal=0,pos=null){
 let dot=max(0,-.42*x+.74*y+.52*z);
 let rim=pow(max(0,1-abs(z)),2.6);
 let b=.56+dot*.48+.12*y+.12*rim;
 let shine=metal*(pow(max(0,-.4*x+.56*y+.72*z),24)*.95+.68*rim+.24*pow(max(0,.92*x+.39*z),10));
 let warm=0;
 if(pos){
  let dTree=hypot(pos[0],pos[1]-2.4,pos[2]+.28);
  warm=exp(-dTree*dTree/8.5)*.22;
 }
 return [
  v*c[0]*(b+.08*y+warm*.95)+shine+rim*.09,
  v*c[1]*(b+warm*.62)+shine*.93+rim*.065,
  v*c[2]*(b-.08*y+.09*(1-dot)+warm*.18)+shine*.74+rim*.03
 ];
}
// Fibonacci distribution on the sphere, then shape into wool, glass, or wood.
function oval(p,r,c,step=.036,angle=0,style='',shape=null){
 let [a,b,h]=r, ca=cos(angle),sa=sin(angle);
 let n=max(55,Math.ceil(4.3*(a*b+a*h+b*h)/(step*step)));
 let w=min(step,sqrt(4.3*(a*b+a*h+b*h)/n)), fur=style==='fur',shine=style==='metal';
 for(let i=0;i<n;i++){
  let y=1-2*(i+.5)/n,rad=sqrt(1-y*y),u=i*2.39996323,x=rad*cos(u),z=rad*sin(u);
  let normal=unit([x/a*ca-y/b*sa,y/b*ca+x/a*sa,z/h]);
  let local=shape?shape(x,y,z):[x,y,z], dx=a*local[0],dy=b*local[1];
  let pos=plus(p,[dx*ca-dy*sa,dy*ca+dx*sa,h*local[2]]);
  let col=typeof c==='function'?c(x,y,z):c;
  let color=lit(col,normal,1+jitter()*(fur?.085:shine?.025:.05),shine?1:0,pos);
  if(fur){
   let dir=[normal[0]*.62+jitter()*.28,normal[1]*.57-.62+jitter()*.34,normal[2]*.56];
   splat(pos,w*.54,color,.98,dir,w*(.82+.36*rand()));
  }else splat(pos,w*.7,color);
 }
}
function line(p,q,r,c,end=r,a=1){
 let vec=plus(q,mul(p,-1)),len=hypot(...vec),n=max(1,Math.ceil(len/(1.6*min(r,end))));
 for(let i=0;i<n;i++){
  let t=(i+.5)/n,s=mix(r,end,t);
  splat(lerp(p,q,t),s,typeof c==='function'?c(t):c,a,vec,max(s,len/n*.82));
 }
}
function path(fn,n,r,c){
 let p=fn(0);
 for(let i=1;i<=n;i++){let t=i/n,q=fn(t);line(p,q,r,typeof c==='function'?c(t):c);p=q}
}
function star(center,r,turn=0){
 const pp=(i,s,z)=>plus(center,[sin(i*PI/5+turn)*r*s,cos(i*PI/5+turn)*r*s,z*r]);
 let w=r*.045;
 for(let face of [-1,1]){
  for(let i=0;i<10;i++){
   let a=pp(i,i%2?.48:1,0),b=pp(i+1,i%2?1:.48,0),o=pp(0,0,face*.33);
   let color=lerp(rgb(0xffa724),rgb(0xfff8b8),.46+.24*cos(i*.628+1)+(i%2?.22:-.18));
   for(let j=0;j<=18;j++){
    let m=Math.ceil((j+1)*.68);
    for(let k=0;k<=m;k++)splat(lerp(o,lerp(a,b,k/m),j/18),w,mul(color,1.16-.18*j/18));
   }
   line(a,b,w*.88,rgb(0xfff0b2));
  }
 }
 glow(center,r*2.6,0xffbe3b,.92);
}
