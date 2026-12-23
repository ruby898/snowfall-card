const stage=document.getElementById('stage'),poster=document.getElementById('poster');
const PIVOT_Y=2.15, CAM_DIST=16.0;
let W,H,D,scale,cx,cy,yaw=0,pitch=.18,lightweight=false;
const view=()=>[cos(yaw),sin(yaw),cos(pitch),sin(pitch)];

// Perspective projection matching the vertex shader pixel-for-pixel.
function project([x,y,z]){
 const [c,s,b,a]=view();
 const dy=y-PIVOT_Y;
 const rx=x*c+z*s, rz=z*c-x*s;
 const ry=dy*b-rz*a, camZ=rz*b+dy*a;
 const persp=CAM_DIST/max(2.0,CAM_DIST-camZ);
 return [cx+scale*(rx*persp),cy-scale*(ry*persp),camZ,persp];
}

const vertex=`#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D source;
uniform vec4 camera, layoutInfo, bounce;
uniform vec2 pixel, turn;
uniform float burst, age, detail, reveal;
uniform highp usampler2D order;
out vec2 uv;
out vec4 rgba;

vec4 readData(int n){
 return texelFetch(source,ivec2(n%2048,n/2048),0);
}
vec3 hash3(float n){
 vec3 p=fract(vec3(n)*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.xxy+p.yzz)*p.zyx);
}
vec3 toCam(vec3 p){
 float rx=p.x*camera.x+p.z*camera.y;
 float rz=p.z*camera.x-p.x*camera.y;
 float ry=p.y*camera.z-rz*camera.w;
 float cz=rz*camera.z+p.y*camera.w;
 return vec3(rx,ry,cz);
}
void main(){
 int i=gl_VertexID>>2;
 int splatId=int(texelFetch(order,ivec2(i%2048,i/2048),0).r);
 int idx=splatId*4;
 vec4 center=readData(idx), axis=readData(idx+1);
 rgba=readData(idx+2);
 float grp=floor(center.w+.01);

 // Lively rhythmic Christmas dance + interactive jump for bunny (2), fox (3), gifts (4)
 if(grp==2.||grp==3.){
  float clickHop=grp==2.?bounce.x:bounce.y;
  float danceOn=smoothstep(3.0,3.8,age);
  vec3 basePos=grp==2.?vec3(-2.45,.03,1.22):vec3(2.45,.03,1.22);
  vec3 rel=center.xyz-basePos;
  float phase=bounce.w*4.6+(grp==3.?3.14159:0.);
  float hop=abs(sin(phase))*danceOn;
  // Extra playful tail wag for fox & ear bob for bunny
  if(grp==3.&&rel.x>.35){
   rel.z+=sin(phase*2.-.4)*.18*(rel.x-.35)*danceOn;
  }
  // 3D shoulder shimmy twist around Y
  float twist=cos(phase)*.2*clamp(rel.y*.65,0.,1.)*danceOn;
  float ct=cos(twist),st=sin(twist);
  rel.xz=vec2(rel.x*ct-rel.z*st,rel.x*st+rel.z*ct);
  // Rhythmic side-to-side sway + ear bob
  float sway=sin(phase)*.13*danceOn+(grp==2.?sin(clickHop*6.28318)*.15:-sin(clickHop*6.28318)*.15);
  if(grp==2.&&rel.y>1.75)sway+=sin(phase-.55)*.11*(rel.y-1.75)*danceOn;
  float hFac=clamp(rel.y/1.45,0.,1.35);
  float ang=sway*hFac;
  float ca=cos(ang),sa=sin(ang);
  rel.xy=vec2(rel.x*ca-rel.y*sa,rel.x*sa+rel.y*ca);
  // Subtle squash-and-stretch on the beat + vertical hop
  rel.y*=1.+.048*(hop-.45);
  rel.xz*=1.-.024*(hop-.45);
  center.xyz=basePos+rel+vec3(0.,hop*.13+clickHop*.52,0.);
 }else if(grp==4.&&bounce.z>0.){
  float h=bounce.z;
  center.y+=h*.34;
  center.xz*=1.+.07*h;
 }

 // Unified 3D Gaussian particle cloud coalescing together into the full scene
 if(age<3.8){
  vec3 h=hash3(float(splatId));
  // All objects share the same unified cloud timing (only tiny organic per-particle drift)
  float tStart=.22+h.z*.38;
  float dur=2.65+h.x*.35;
  float u=clamp((age-tStart)/dur,0.,1.);
  // Smooth S-curve with silky landing
  float s=u*u*(3.-2.*u);
  s=mix(s,1.-pow(1.-u,3.),.45);
  float inv=1.-s;

  // One unified airy swirling stardust galaxy centered around the scene
  float r=.35+pow(h.x,.72)*4.9;
  float spin=age*(.52+.36*(1.-r/5.5))+inv*inv*1.8;
  float theta=h.y*6.28318+r*.55+spin;
  float elev=(h.z-.5)*2.6;
  vec3 cloudPos=vec3(0.,2.25,0.)+vec3(
   r*cos(elev)*cos(theta),
   r*sin(elev)*.68+.2*sin(age*1.5+h.y*6.28),
   r*cos(elev)*sin(theta)*.85
  );

  center.xyz=mix(cloudPos,center.xyz,s);
  float glitter=smoothstep(.84,1.,fract(h.x*13.7+h.y*7.3));
  axis.xyz*=mix(.03,1.,s);
  axis.w=mix(.0055+.015*glitter,axis.w,s);
  vec3 dust=mix(vec3(1.,.82,.44),vec3(.78,.93,1.),step(.65,h.y));
  vec3 starCol=mix(rgba.rgb*1.15,dust,mix(.42,.88,glitter));
  rgba.rgb=mix(starCol,rgba.rgb,smoothstep(.2,.92,s));
  float introFade=smoothstep(0.,.35,age);
  float cloudAlpha=.045+.62*glitter*(.7+.3*sin(age*6.+h.y*25.));
  rgba.a*=introFade*mix(cloudAlpha,1.,s*s);
 }

 // Tree stardust swirl burst
 float b=grp==1.?burst:0.;
 if(b>0.){
  vec4 delta=readData(idx+3);
  vec3 dest=vec3(delta.x*turn.x+delta.z*turn.y,delta.y,delta.z*turn.x-delta.x*turn.y);
  center.xyz=mix(center.xyz,dest,b);
  float glitter=smoothstep(.945,1.,delta.w);
  axis.xyz*=1.-.98*b;
  axis.w=mix(axis.w,.005+.015*glitter,b);
  vec3 light=mix(rgba.rgb*1.25,vec3(1.,.78,.32),delta.w);
  rgba.rgb=mix(rgba.rgb,mix(light,vec3(1.,.98,.78),glitter),b);
  rgba.a*=1.-b*(.7-.68*glitter);
 }

 if(detail<1.){
  axis.w*=axis.w<.009?1.18:1.38;
  axis.xyz*=1.12;
 }

 vec3 cPos=toCam(center.xyz-vec3(0.,2.15,0.));
 float persp=16.0/max(2.0,16.0-cPos.z);
 vec2 u=toCam(axis.xyz).xy*persp;
 float sw=axis.w*persp;
 float t=dot(u,u), S=sw*sw;
 vec2 e=t>1e-12?u*inversesqrt(t):vec2(1.,0.);
 float low=.28*pixel.x*pixel.x;
 vec2 sigma=sqrt(vec2(S+t,S)+low);
 rgba.a*=sqrt(S*(S+t))/(sigma.x*sigma.y);
 uv=vec2((gl_VertexID&1)==0?-1.:1.,(gl_VertexID&2)==0?-1.:1.)*mix(2.43,2.85,detail);
 vec2 loc=cPos.xy*persp+mat2(e,vec2(-e.y,e.x))*(uv*sigma);
 gl_Position=vec4(loc*layoutInfo.xy+layoutInfo.zw,0.,1.);
}`;

const fragment=`#version 300 es
precision highp float;
in vec2 uv;
in vec4 rgba;
out vec4 color;
void main(){
 float d=dot(uv,uv);
 if(d>8.)discard;
 float a=rgba.a*exp(-.5*d);
 // Soft warm filmic highlight roll-off to avoid chalky clipping
 vec3 col=rgba.rgb/(1.+rgba.rgb*.14)*1.08;
 color=vec4(col*a,a);
}`;

function setupGL(){
 const gl=stage.getContext('webgl2',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true,preserveDrawingBuffer:true});
 if(!gl)throw Error('WebGL 2 unavailable');
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  let shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);

 const height=Math.ceil(count/512), data=new Float32Array(height*2048*4);
 for(let i=0;i<count;i++){
  let j=i*16;
  for(let k=0;k<12;k++)data[j+k]=buffer[12*i+k];
  if(data[j+3]===1){
   let y=.71+4.81*rand(),band=floor(3*rand());
   let fuzz=.048+.32*rand()**4;
   let a=y*1.83+band*TAU/3+fuzz*jitter();
   let radius=(3.09-.425*y)*(1+fuzz*jitter());
   data[j+12]=sin(a)*radius;
   data[j+13]=y+fuzz*jitter();
   data[j+14]=cos(a)*radius*.51-.23;
   data[j+15]=rand();
  }
 }
 buffer=null;

 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,2048,height,0,gl.RGBA,gl.FLOAT,data);

 const elements=new Uint32Array(count*6);
 for(let i=0,j=0;i<count;i++){
  let k=i*4;
  elements[j++]=k;elements[j++]=k+1;elements[j++]=k+2;
  elements[j++]=k+2;elements[j++]=k+1;elements[j++]=k+3;
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,elements,gl.STATIC_DRAW);

 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.uniform1i(gl.getUniformLocation(program,'order'),1);
 const rows=Math.ceil(count/2048);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.R32UI,2048,rows);

 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const loc=n=>gl.getUniformLocation(program,n);
 const uCamera=loc('camera'),uLayout=loc('layoutInfo'),uPixel=loc('pixel'),uBurst=loc('burst');
 const uTurn=loc('turn'),uAge=loc('age'),uDetail=loc('detail'),uReveal=loc('reveal'),uBounce=loc('bounce');

 const ids=new Uint32Array(rows*2048),keys=new Uint16Array(count),hist=new Uint32Array(16384);
 const sparse=new Uint32Array(count);
 let sparseCount=0;
 for(let i=0;i<count;i++){
  let j=i*16,k=floor(data[j+3]);
  let keep=data[j+7]<.009?.8:k===2||k===3?.62:k===1?(i<ornamentsStart?.2:.42):.32;
  if(rand()<keep)sparse[sparseCount++]=i;
 }

 return function render(t,progress,time,revealAmt,bBunny,bFox,bGifts,clock){
  gl.uniform1f(uAge,time);
  gl.uniform1f(uDetail,lightweight?0:1);
  gl.uniform1f(uReveal,revealAmt);
  gl.uniform4f(uBounce,bBunny,bFox,bGifts,clock);
  const ca=cos(progress*6),sa=sin(progress*6);
  gl.uniform2f(uTurn,ca,sa);
  const [c,s,b,a]=view();
  hist.fill(0);
  const size=lightweight?sparseCount:count;
  for(let q=0;q<size;q++){
   let i=lightweight?sparse[q]:q,j=i*16;
   let x=data[j],y=data[j+1],z=data[j+2];
   if(t&&floor(data[j+3])===1){
    x=mix(x,ca*data[j+12]+sa*data[j+14],t);
    y=mix(y,data[j+13],t);
    z=mix(z,ca*data[j+14]-sa*data[j+12],t);
   }
   let key=8192+floor(((z*c-x*s)*b+(y-PIVOT_Y)*a)*1024);
   key=max(0,min(16383,key));keys[i]=key;hist[key]++;
  }
  let n=0;
  for(let i=0;i<hist.length;i++){let m=hist[i];hist[i]=n;n+=m}
  for(let q=0;q<size;q++){
   let i=lightweight?sparse[q]:q;
   ids[hist[keys[i]]++]=i;
  }
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,2048,Math.ceil(size/2048),gl.RED_INTEGER,gl.UNSIGNED_INT,ids);
  gl.viewport(0,0,stage.width,stage.height);
  gl.uniform4f(uCamera,c,s,b,a);
  gl.uniform1f(uBurst,t);
  gl.uniform4f(uLayout,2*scale/W,2*scale/H,2*cx/W-1,1-2*cy/H);
  gl.uniform2f(uPixel,W/(scale*stage.width),0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawElements(gl.TRIANGLES,6*size,gl.UNSIGNED_INT,0);
 };
}
