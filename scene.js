let ornamentsStart,topperStart;
const pineRadius=y=>max(.14,2.06-.412*(y-.73));
const polar=(a,y,r=pineRadius(y))=>[r*sin(a),y,r*cos(a)-.28];

function spruce(){
 group=1;
 // Trunk
 oval([0,.48,-.28],[.24,.64,.24],rgb(0x5b2e22),.052);
 // Lush layered pine boughs
 for(let k=0;k<12;k++){
  let y=.72+k*.372,R=pineRadius(y),N=floor(9+R*7.2),phase=rand()*TAU;
  for(let j=0;j<N;j++){
   let a=phase+TAU*(j+.2*jitter())/N,rad=R*(1+.068*jitter()),yy=y+.085*jitter(),h=.38+.12*rand();
   let snowcap=rand()<.74, light=.8+.26*rand();
   let branch=(t,b=0)=>plus(polar(a,yy+h*(1-t)**2+.16*t**8,rad*t),[cos(a)*b,0,-sin(a)*b]);
   let width=.145+.13*R;
   for(let l=0;l<20;l++){
    let t=l/20,f=.46+.54*t,q=branch(t),v=branch(t+.12);
    splat(q,width*(.31-.18*t),mul(rgb(0x0a382c),f),1,plus(v,mul(q,-1)),.19);
   }
   for(let b=0;b<15;b++){
    let t=.17+b*.05,side=b%2?1:-1,base=branch(t),end=branch(t+.13,side*width*(1-t**3));
    end[1]+=.088+.072*rand();
    let dir=plus(end,mul(base,-1)),m=.46+.54*t;
    splat(lerp(base,end,.47),.046*m,mul(rgb(0x114d39),m*.88),1,dir,.18*m);
    for(let n=0;n<30;n++){
     let f=rand(),u=jitter(),p=lerp(base,end,f),d=unit([dir[0]+.2*jitter(),.18+.16*u,dir[2]+.2*jitter()]);
     p=plus(p,mul(d,(.02+.095*rand())*m));
     let c=lerp(rgb(0x094433),rgb(0x3a8f63),rand()*.7+.2*f);
     // Subtle warm interior bounce from fairy lights
     let warmTint=lerp(c,rgb(0x6e8f48),.14*(1-t));
     let intensity=light*(.42+.58*t)*(.7+.26*f+.18*u);
     splat(p,.009+.008*rand(),mul(warmTint,intensity),.98,d,.047+.035*rand());
    }
    if(snowcap&&b>7&&rand()<.8){
     for(let n=0;n<14;n++){
      let p=lerp(base,end,rand());p[1]+=.086+.042*rand();p[0]+=.032*jitter();p[2]+=.034*jitter();
      let snowCol=lerp(ice,champagne,.16+.12*rand());
      splat(p,.016+rand()*.014,mul(snowCol,.74+.24*rand()),.96,dir,.052);
     }
    }
   }
  }
 }
 ornamentsStart=count;
 // Refined warm fairy light strands + champagne-gold pearl garlands (removed garish cyan/orange paper chains)
 for(let i=0;i<6;i++){
  let y=1.02+i*.71,loops=8-floor(i*.85),offset=.52*i;
  function drape(t,r=0){
   let a=TAU*t,v=y+.155*cos(a*loops+offset)+.09*sin(a*2+i);
   return polar(a,v,pineRadius(v)+r);
  }
  path(t=>drape(t,.125),160,.012,rgb(0xc89a46));
  let nLamps=26-i*3;
  for(let n=0;n<nLamps;n++){
   let p=drape(n/nLamps,.15);
   let warmCol=n%3===0?rgb(0xffd27a):rgb(0xffb43b);
   splat(p,.036,warmCol);splat(plus(p,[0,.01,.017]),.022,rgb(0xfffde8));
   glow(p,.32+rand()*.16,n%3===0?0xffcf6b:0xffae34,1.22);
  }
  // Delicate champagne & pearl bead strand
  if(i%2===0){
   let beads=nLamps*4;
   for(let n=0;n<beads;n++){
    let p=drape(n/beads,.105);
    p[1]+=.17+.048*sin(12*PI*n/beads);
    splat(p,.022,n%2?champagne:gold);
    splat(plus(p,[0,.01,.01]),.011,cream);
   }
  }
 }
 // Ribbon swags in velvet red & brushed gold (classy festive palette)
 for(let i=0;i<2;i++){
  let yBase=1.65+i*1.68;
  path(t=>{
   let a=t*TAU*2+i*1.4,y=yBase+.22*sin(a*3+i)+.14*t;
   return polar(a,y,pineRadius(y)+.165);
  },140,.028,t=>lerp(velvet,red,.45+.45*sin(t*28)));
 }
 // Curated metallic baubles: velvet red, warm gold, champagne, pearl white, ruby
 const baubles=[rgb(0xcf1930),rgb(0xf6b83b),rgb(0xffe09a),rgb(0x9f1428),rgb(0xf8efe0),rgb(0xe89a2c)];
 for(let k=0;k<6;k++){
  let y=.96+.69*k,n=floor(5+pineRadius(y)*3.8);
  for(let j=0;j<n;j++){
   let a=TAU*(j+.47*(k%2)+.12*jitter())/n,yy=y+.13*jitter(),p=polar(a,yy,pineRadius(yy)+.152);
   let r=.108+.048*rand()-.005*k;
   line(plus(p,[0,r,0]),plus(p,[0,r+.11,0]),.008,gilt);
   if((j+2*k)%7===3||k===2&&j===0)star(p,r*1.42,a);
   else if((j+3*k)%9===1){
    for(let e=0;e<6;e++){
     let u=PI*e/3,D=[cos(u),sin(u),0],end=plus(p,mul(D,.17));
     line(p,end,.013,ice);
     for(let sign of [-1,1])line(lerp(p,end,.54),plus(lerp(p,end,.54),[.068*cos(u+sign*.84),.068*sin(u+sign*.84),0]),.011,cream);
    }
   }else{
    line(plus(p,[0,r*.88,0]),plus(p,[0,r+.036,0]),r*.22,gilt);
    oval(p,[r,r*1.02,r],baubles[(j+3*k+floor(j/2))%baubles.length],r*.185,0,'metal');
   }
  }
 }
 // Classic candy canes
 for(let [a,y] of [[-.64,2.19],[.79,2.84],[-.47,3.86],[.61,1.35],[-1.49,1.28],[1.57,1.92]]){
  let p=polar(a,y,pineRadius(y)+.24);
  path(t=>{
   let h=t<.62?0:(t-.62)/.38*PI,x=.083*(cos(h)-1),v=min(.367,t*.592)+.083*sin(h);
   return plus(p,[x+.32*v,v-.23,0]);
  },40,.034,t=>floor(t*10)%2?red:cream);
 }
 topperStart=count;
 star([0,5.54,-.28],.46);
 glow([0,5.54,-.28],1.5,0xffc247,.95);
}

function friend(fox){
 group=fox?3:2;
 const origin=[fox?2.45:-2.45,.03,1.22],yaw=fox?-.34:.3,cs=cos(yaw),sn=sin(yaw);
 const at=([x,y,z])=>plus(origin,[cs*x+sn*z,y,cs*z-sn*x]);
 const rust=rgb(0xf27927), fur=fox?rust:cream, h=fox?1.39:1.59;
 const ball=(p,r,c=fur,angle=0,w=.023,style='fur',shape=null)=>oval(at(p),r,c,w,angle,style,shape);
 const thread=(p,q,r,c)=>line(at(p),at(q),r,c);
 const moss=rgb(0x167d5e);
 if(fox){
  // Fluffy curved fox tail with cream tip
  for(let j=0;j<27;j++){
   let t=j/26,q=[.25+1.09*t,.29-.15*sin(t*PI)+.9*t**3,-.17+.11*t];
   let r=.088+.215*sin(PI*t)**.7-.05*t;
   for(let i=0;i<120;i++){
    let a=TAU*i/120,v=r*cos(a),u=1.12*t*t-.13;
    let p=at(plus(q,[-u*v,v*(1-.33*u),r*sin(a)]));
    let col=t>.66+.024*sin(10*a)?cream:rust;
    splat(p,.023,mul(col,.82+.22*cos(a)+.1*jitter()),1,[1+jitter()*.35,u+.48*jitter(),sin(a)*.56],.064);
   }
  }
 }else ball([-.43,.38,-.18],[.245,.225,.23]);
 for(let side of [-1,1]){
  ball([side*.216,.158,.115],[.205,.158,.244],fox?rgb(0x763526):cream);
  if(!fox)ball([side*.21,.155,.33],[.118,.085,.021],rgb(0xffbcaf),0,.017);
 }
 ball([0,.626,0],[.464,.589,.412]);
 if(fox)ball([0,.602,.292],[.298,.397,.142],cream);
 // Cozy knitted scarves
 const knit=fox?rgb(0xf4b234):rgb(0xc61b36);
 for(let i=0;i<2;i++){
  let x=fox?.26:-.3,y=h-.69-i*.129;
  ball([x+(fox?1:-1)*.08*i,y,.385],[.121,.266,.066],knit,fox?.36:-.36,.018);
  for(let j=0;j<6;j++){
   let dx=x+(fox?1:-1)*.08*i+(j-2.5)*.033;
   thread([dx,y-.2,.397],[dx+jitter()*.02,y-.305,.412],.014,knit);
  }
  thread([x-.089+(fox?1:-1)*.12*i,y-.15,.447],[x+.09+(fox?1:-1)*.12*i,y-.15,.447],.018,cream);
 }
 for(let j=0;j<94;j++){
  let a=j*TAU/94;
  ball([.456*sin(a),h-.511+.042*sin(a),.41*cos(a)],[.074,.137,.07],mul(knit,.92+.09*(j%2)),.15,.03);
 }
 if(!fox){
  // Clean, adorable pair of plush bunny ears
  ball([.27,2.30,-.04],[.185,.56,.17],cream,-.16);
  ball([.29,2.32,.10],[.098,.40,.04],rgb(0xf9ad9e),-.16);
  ball([-.29,2.28,-.04],[.185,.55,.17],cream,.22);
  ball([-.31,2.30,.10],[.098,.39,.04],rgb(0xf9ad9e),.22);
 }else{
  for(let s of [-1,1]){
   let taper=(x,y,z)=>[x*(.79-.64*y),y,z*(1-.54*y)];
   ball([.486*s,1.81,-.03],[.262,.425,.173],(x,y)=>y>.58?rgb(0x6e2f22):rust,-s*.36,.018,'fur',taper);
   ball([.496*s,1.811,.105],[.164,.262,.043],rgb(0xffb09a),-s*.36,.017,'fur',taper);
  }
 }
 ball([0,h,0],[.663,.585,.552],fur,0,.021,'fur',fox?(x,y,z)=>[x*(1-.21*y),y,z]:null);
 for(let s of [-1,1]){
  if(fox)ball([s*.294,h-.175,.322],[.362,.209,.166],cream,.28*s,.018);
  let x=s*.238;
  ball([x,h+.021,.515],[.057,.073,.047],black,0,.009,'');
  splat(at([x-.013,h+.053,.557]),.017,cream);
  splat(at([x+.018,h+.005,.56]),.008,ice);
  ball([s*.376,h-.084,.46],[.086,.044,.029],fox?rgb(0xff9365):rgb(0xffa59d),s*.12,.014,'');
  if(!fox)thread([s*.206,h+.163,.491],[s*.264,h+.171,.47],.011,rgb(0x885142));
 }
 if(fox){
  ball([0,h-.14,.502],[.216,.151,.129],cream,0,.014);
  ball([0,h-.057,.631],[.073,.05,.04],black,0,.009,'metal');
  ball([-.034,2.015,-.034],[.437,.303,.382],moss,.18,.022);
  for(let j=0;j<76;j++){
   let a=TAU*j/76;
   ball([.416*sin(a),1.913+.065*sin(a),.354*cos(a)],[.058,.107,.063],mul(moss,j%2?.8:1.1),.18,.026);
  }
  ball([-.173,2.344,-.04],[.158,.158,.156],cream,0,.017);
 }else ball([0,h-.074,.556],[.051,.035,.031],rgb(0x813c39),0,.009,'');
 let front=fox?.664:.585;
 thread([0,h-.078,front],[0,h-.135,front],.009,black);
 for(let s of [-1,1])path(t=>at([s*.085*t,h-.134-.024*sin(PI*t)+.008*t,front-.016*t*t]),9,.009,black);
 for(let s of [-1,1]){
  ball([.405*s,.666,.296],[.14,.284,.15],fur,.51*s);
  ball([.277*s,.666,.499],[.129,.144,.123],fox?rgb(0x733421):cream);
 }
 if(!fox)star(at([0,.647,.586]),.316,.145);
 else{
  let cord=t=>at([t*1.16-.65,.532+.197*(1+cos(4*PI*t)),.683-.06*t]);
  path(cord,48,.014,rgb(0x513822));
  for(let j=0;j<=6;j++){
   let p=cord(j/6);
   splat(p,.051,[cream,gilt,rgb(0xff4627)][j%3]);
   glow(p,.3,0xffb42d,1.15);
  }
 }
}

function parcel(x,z,w,h,c,ribbon,yaw,pattern){
 const at=(u,v,d)=>[x+u*cos(yaw)+d*sin(yaw),v,z-u*sin(yaw)+d*cos(yaw)];
 let deep=w*.76,steps=22;
 for(let side of [-1,1]){
  for(let i=0;i<=steps;i++)for(let j=0;j<=steps;j++){
   // Subtle stochastic jitter removes harsh grid moire when zoomed in
   let a=(i+.32*jitter())/steps-.5,b=(j+.32*jitter())/steps-.5;
   function paint(stripe,light){
    let print=pattern===1&&i%6===2&&j%6===3?cream:pattern===2&&(i+j)%7<2?mul(c,1.28):c;
    return mul(stripe?ribbon:print,light*(1+.048*jitter())*(j===17?.72:1));
   }
   let s=w*.036;
   splat(at(a*w,(.5+b)*h,side*deep/2),s,paint(abs(a)<.084||abs(b-.06)<.051,.92+.16*b));
   splat(at(side*w/2,(.5+b)*h,a*deep),s,paint(abs(a)<.084||abs(b-.06)<.051,.68+.14*b));
   if(side>0)splat(at(a*w,h,b*deep),s,paint(abs(a)<.084||abs(b)<.084,1.15));
  }
  path(t=>at(side*.29*w*sin(PI*t),h+w*(.06+.12*sin(PI*t)+.087*sin(t*TAU)),.056*cos(PI*t)),28,w*.033,ribbon);
 }
 splat(at(0,h+.052,0),w*.075,ribbon);
}

// Sculpted snow mound + warm mahogany & brushed-gold snow-globe pedestal
function snowfield(){
 group=0;
 const R_BASE=4.12, Z_RATIO=.76;
 // Plush snow top with warm golden bounce light around the tree & characters
 for(let i=0;i<15500;i++){
  let a=rand()*TAU,r=sqrt(rand()),x=R_BASE*r*sin(a),z=R_BASE*Z_RATIO*r*cos(a);
  let y=.02-.18*r**6+.036*cos(3.5*x+z)+.016*sin(x+5*z);
  let shade=1;
  for(let [u,v,s] of [[-2.45,1.22,.56],[2.45,1.22,.58],[0,-.28,1.72],[.1,1.62,.85],[3.35,1.2,.42]]){
   shade*=1-.58*exp(-((x-u)**2+(z-v)**2)/(s*s));
  }
  // Warm golden tree-light glow reflected on snow
  let dCenter=hypot(x,z+.15);
  let warmBounce=exp(-dCenter*dCenter/5.5)*.48;
  let baseSnow=lerp(rgb(0xaec6ea),ice,.52+.26*cos(a*3)+.16*jitter());
  let litSnow=lerp(baseSnow,champagne,warmBounce);
  splat([x,y,z],.04+.025*rand(),mul(litSnow,(.38+.72*shade)*(1-.22*r**10)),.97,X,.135);
 }
 // Sparkling snow crystals on surface
 for(let i=0;i<720;i++){
  let a=rand()*TAU,r=sqrt(rand());
  splat([3.65*r*sin(a),.05-.16*r**6+rand()*.06,3.65*Z_RATIO*r*cos(a)],.009+.015*rand(),champagne,.88);
 }
 // Pedestal rim (brushed gold trim + warm mahogany wood base)
 group=5;
 const woodDark=rgb(0x3a1914), woodMid=rgb(0x632a1d), brass=rgb(0xdca244), brassHi=rgb(0xffe198);
 // Upper gold trim ring
 for(let i=0;i<420;i++){
  let a=i*TAU/420,ca=cos(a),sa=sin(a);
  let r=R_BASE*.992;
  let normal=unit([sa,.38,ca]);
  let c=lit(lerp(brass,brassHi,.38+.35*sin(a*2+1)),normal,1,1);
  splat([r*sa,-.15,r*Z_RATIO*ca],.042,c,1,[ca,0,-sa*Z_RATIO],.11);
 }
 // Sleek curved mahogany pedestal wall
 for(let row=0;row<16;row++){
  let v=row/15;
  let y=-.20-v*.38;
  let bulge=1+.035*sin(v*PI)+.045*v*v;
  let r=R_BASE*.985*bulge;
  let n=280;
  for(let i=0;i<n;i++){
   let a=(i+.5*rand())*TAU/n,ca=cos(a),sa=sin(a);
   let grain=.85+.15*sin(a*18+v*5)+.05*jitter();
   let col=lit(lerp(woodDark,woodMid,.34+.46*(1-v)),unit([sa,-.12,ca]),grain,.2);
   splat([r*sa,y,r*Z_RATIO*ca],.042,col,1,[ca,0,-sa*Z_RATIO],.11);
  }
 }
 // Lower gold base ring
 for(let i=0;i<420;i++){
  let a=i*TAU/420,ca=cos(a),sa=sin(a);
  let r=R_BASE*1.042;
  let normal=unit([sa,.25,ca]);
  let c=lit(lerp(brass,brassHi,.42+.3*cos(a*2)),normal,1,1);
  splat([r*sa,-.60,r*Z_RATIO*ca],.044,c,1,[ca,0,-sa*Z_RATIO],.12);
 }
}

function makeScene(){
 snowfield();spruce();friend(false);friend(true);group=4;
 parcel(-.888,1.37,.572,.613,mint,gold,.19,1);
 parcel(-.292,1.638,.52,.425,red,gold,-.12,0);
 parcel(.45,1.35,.746,.691,velvet,gold,-.112,1);
 parcel(.94,1.686,.46,.417,gold,red,.21,0);
 parcel(.223,1.998,.49,.352,rgb(0x166e64),champagne,.16,2);
 parcel(-1.23,1.832,.366,.353,gilt,red,-.32,2);
}
