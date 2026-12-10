{
const $=s=>document.querySelector(s);
const fail=t=>{const e=$('#err');e.hidden=false;e.textContent=t;for(const k of ['#gps','.lbl','#spots'])$(k).hidden=true};
if(!window.THREE)fail("The 3D engine didn't load. Check the connection and reload.");
else try{main()}catch(err){fail('This device could not start the 3D view: '+err.message)}

function main(){
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const norm=(x,z)=>{const l=Math.hypot(x,z);return l<1e-6?null:[x/l,z/l]};

// ---- Campus data comes from js/campus.js ----
const C=window.CAMPUS,N=C.nodes,B=C.buildings,D=C.places,SPOTS=C.spots,ORIGIN=C.origin,BX=C.bounds.x,BZ=C.bounds.z;
const WIDE=new Set(C.wide);
const E=C.edges.trim().split(/\s+/).map(s=>{const [a,b]=s.split('-');return [a,b,WIDE.has(s)?8:4]});
const DN=Object.fromEntries(D.map(d=>[d[2],d[0]]));
// a phone's GPS position, turned into metres east (x) and south (z) of the campus origin
const toLocal=(lat,lon)=>[(lon-ORIGIN.lon)*111320*Math.cos(ORIGIN.lat*Math.PI/180),-(lat-ORIGIN.lat)*110540];

// ---- Renderer, sky, light ----
const cv=$('#c');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.fog=new THREE.Fog(0xcfe3f2,110,330);
const cam=new THREE.PerspectiveCamera(70,1,.3,900);cam.rotation.order='YXZ';
S.add(new THREE.HemisphereLight(0xe4f1ff,0x5d7a3a,.72));
const sun=new THREE.DirectionalLight(0xfff0d4,.95);sun.position.set(-80,120,60);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-130,right:130,top:130,bottom:-130,near:10,far:420});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;S.add(sun);
const sky=new THREE.Mesh(new THREE.SphereGeometry(700,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(vec3(.81,.89,.95),vec3(.33,.58,.9),smoothstep(0.,.45,h)),1.);}'}));
S.add(sky);
const lam=c=>new THREE.MeshLambertMaterial({color:c});
const off=(m,u)=>Object.assign(m,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:u});
function flat(w,d,x,z,y,mat,rot=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.set(-Math.PI/2,0,rot);m.position.set(x,y,z);m.receiveShadow=true;S.add(m);return m}
function box(w,h,d,x,y,z,mat,ry=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;S.add(m);return m}

// ---- Ground and walkways (walkways are drawn from the campus data) ----
const gc=document.createElement('canvas');gc.width=gc.height=128;
{const g=gc.getContext('2d');g.fillStyle='#6fa64c';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){g.fillStyle=['#78b054','#669c45','#80b95b','#5f9541'][i%4];g.fillRect(rnd()*128,rnd()*128,2,2)}}
const gt=new THREE.CanvasTexture(gc);gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(170,170);
flat(1400,1400,0,0,0,new THREE.MeshLambertMaterial({map:gt}));
const asphalt=off(lam('#5d6166'),-2),white=off(lam('#f4f4f0'),-6);
flat(1400,12,0,110,.02,asphalt);
const pathM=off(lam('#bcb09a'),-4),nodeW={};
for(const [a,b,w] of E){const A=N[a],C=N[b];flat(dist(A,C),w,(A[0]+C[0])/2,(A[1]+C[1])/2,.03,pathM,Math.atan2(-(C[1]-A[1]),C[0]-A[0]));nodeW[a]=Math.max(nodeW[a]||0,w);nodeW[b]=Math.max(nodeW[b]||0,w)}
for(const k in N){const m=new THREE.Mesh(new THREE.CircleGeometry(nodeW[k]/2,20),pathM);m.rotation.x=-Math.PI/2;m.position.set(N[k][0],.03,N[k][1]);m.receiveShadow=true;S.add(m)}
// ---- Sample scenery: plaza, fountain, parking, sports ground, wall and gate. The real campus scan replaces all of it ----
const plaza=new THREE.Mesh(new THREE.CircleGeometry(25,48),off(lam('#c9bea8'),-2));plaza.rotation.x=-Math.PI/2;plaza.position.y=.02;plaza.receiveShadow=true;S.add(plaza);
const stone=lam('#cfc7b8');
const fb=new THREE.Mesh(new THREE.CylinderGeometry(6,6.3,.8,40),stone);fb.position.y=.4;fb.castShadow=fb.receiveShadow=true;S.add(fb);
const wat=new THREE.Mesh(new THREE.CircleGeometry(5.5,40),lam('#5fa8d8'));wat.rotation.x=-Math.PI/2;wat.position.y=.72;S.add(wat);
const col=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,3,16),stone);col.position.y=1.5;col.castShadow=true;S.add(col);
const bowl=new THREE.Mesh(new THREE.CylinderGeometry(2,1,.6,24),stone);bowl.position.y=3;bowl.castShadow=true;S.add(bowl);

flat(52,30,-70,80,.02,asphalt);
const carC=['#c8ccd2','#a52a2a','#1d3557','#f1f1f1','#3a3a3a','#d4a017','#5a7d9a'],glass=lam('#2b3a48');
for(const z of [72,88])for(let x=-94;x<=-46;x+=5.5){flat(.18,5,x,z,.04,white);const cx=x+2.75;if(cx<-46&&rnd()>.35){box(2,1.2,4.3,cx,.8,z,lam(carC[(rnd()*carC.length)|0]));box(1.8,.75,2.3,cx,1.75,z+.2,glass)}}
flat(60,44,72,62,.02,off(lam('#b85a3f'),-2));
flat(50,34,72,62,.035,off(lam('#5fa246'),-4));
flat(.25,34,72,62,.05,white);
const cr=new THREE.Mesh(new THREE.RingGeometry(4.6,4.9,40),white);cr.rotation.x=-Math.PI/2;cr.position.set(72,.05,62);S.add(cr);
const postM=lam('#ffffff');
for(const x of [47.5,96.5]){box(.2,2.4,.2,x,1.2,58.3,postM);box(.2,2.4,.2,x,1.2,65.7,postM);box(.2,.2,7.6,x,2.4,62,postM)}

const wallM=lam('#e7d9bd'),trimM=lam('#c25b3c');
for(const [x1,z1,x2,z2] of [[-110,-100,110,-100],[110,-100,110,100],[-110,-100,-110,100],[-110,100,-8.5,100],[8.5,100,110,100]]){const L=Math.hypot(x2-x1,z2-z1);box(L,2.4,.6,(x1+x2)/2,1.2,(z1+z2)/2,wallM,-Math.atan2(z2-z1,x2-x1))}
box(1.8,6.6,1.8,-8,3.3,100,trimM);box(1.8,6.6,1.8,8,3.3,100,trimM);box(18,1.3,1.5,0,6.9,100,wallM);

// ---- Buildings: coloured blocks for the demo. With the real scan they become invisible walls the visitor can't walk through ----
function winTex(wall,trim,cols,floors){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 g.fillStyle=wall;g.fillRect(0,0,256,256);const fh=256/floors,cw=256/cols;
 for(let f=0;f<floors;f++){g.fillStyle=trim;g.fillRect(0,f*fh,256,Math.max(2,fh*.1));
  for(let i=0;i<cols;i++){g.fillStyle='#2f4255';g.fillRect(i*cw+cw*.22,f*fh+fh*.34,cw*.56,fh*.46);g.fillStyle='rgba(190,215,240,.4)';g.fillRect(i*cw+cw*.22,f*fh+fh*.34,cw*.56,fh*.14)}}
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
}
const roofM=lam('#bdb6a8'),doorM=lam('#3b2c22');
for(const b of B){
 const fl=Math.max(1,Math.round(b.h/3.6));
 const mx=new THREE.MeshLambertMaterial({map:winTex(b.wall,b.trim,Math.max(1,Math.round(b.d/3.6)),fl)});
 const mz=new THREE.MeshLambertMaterial({map:winTex(b.wall,b.trim,Math.max(1,Math.round(b.w/3.6)),fl)});
 const m=new THREE.Mesh(new THREE.BoxGeometry(b.w,b.h,b.d),[mx,mx,roofM,roofM,mz,mz]);m.position.set(b.x,b.h/2,b.z);m.castShadow=m.receiveShadow=true;S.add(m);
 box(b.w+.6,.7,b.d+.6,b.x,b.h+.35,b.z,lam(b.trim));
 const [nx,nz]=N[b.door],dx=nx-b.x,dz=nz-b.z,onX=Math.abs(dx)/(b.w/2)>Math.abs(dz)/(b.d/2);
 const dw=b.small?1.4:3.2,dh=b.small?2.2:3,face=onX?b.d:b.w;
 const px=onX?b.x+Math.sign(dx)*(b.w/2+.15):b.x,pz=onX?b.z:b.z+Math.sign(dz)*(b.d/2+.15);
 box(onX?.3:Math.min(dw,face*.6),dh,onX?Math.min(dw,face*.6):.3,px,dh/2,pz,doorM);
 if(!b.small)box(onX?2:5.5,.3,onX?5.5:2,onX?px+Math.sign(dx):px,dh+.5,onX?pz:pz+Math.sign(dz),lam(b.trim));
}

// ---- Trees (one instanced mesh for trunks, one for crowns) ----
const segD=(px,pz,A,C)=>{const vx=C[0]-A[0],vz=C[1]-A[1],t=clamp(((px-A[0])*vx+(pz-A[1])*vz)/(vx*vx+vz*vz),0,1);return Math.hypot(px-A[0]-vx*t,pz-A[1]-vz*t)};
const inR=(x,z,x1,z1,x2,z2)=>x>x1&&x<x2&&z>z1&&z<z2;
const trees=[];
function free(x,z){
 if(Math.abs(x)>104||Math.abs(z)>95||Math.hypot(x,z)<28)return false;
 if(inR(x,z,-98,62,-42,98)||inR(x,z,38,36,106,88)||inR(x,z,-12,90,12,104))return false;
 for(const b of B)if(Math.abs(x-b.x)<b.w/2+4&&Math.abs(z-b.z)<b.d/2+4)return false;
 for(const [a,c,w] of E)if(segD(x,z,N[a],N[c])<w/2+2.5)return false;
 for(const t of trees)if(Math.hypot(t[0]-x,t[1]-z)<4.5)return false;
 return true;
}
for(let z=26;z<=88;z+=8)for(const x of [-8.5,8.5])if(free(x,z))trees.push([x,z,1.1]);
for(let i=0;i<4000&&trees.length<190;i++){const x=(rnd()*2-1)*104,z=(rnd()*2-1)*95;if(free(x,z))trees.push([x,z,.8+rnd()*.6])}
const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.32,3,6),lam('#7a5a3c'),trees.length);
const crown=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.4,1),lam('#ffffff'),trees.length);
{const o=new THREE.Object3D(),tc=new THREE.Color(),greens=['#3f7d3a','#4c8c3f','#2f6b35','#5a9a44'];
 trees.forEach(([x,z,s],i)=>{o.position.set(x,1.5*s,z);o.scale.setScalar(s);o.rotation.set(0,0,0);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);
  o.position.set(x,4.6*s,z);o.scale.set(s,s*1.15,s);o.rotation.y=rnd()*TAU;o.updateMatrix();crown.setMatrixAt(i,o.matrix);crown.setColorAt(i,tc.set(greens[i%4]))});}
trunk.castShadow=crown.castShadow=true;S.add(trunk,crown);

// ---- Name signs over buildings (drawn once the sign font has loaded) ----
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function sign(t,sub,x,y,z,h){
 const c=document.createElement('canvas'),g=c.getContext('2d'),F='Overpass, system-ui, sans-serif';
 g.font=`800 64px ${F}`;let w=g.measureText(t).width;if(sub){g.font=`600 40px ${F}`;w=Math.max(w,g.measureText(sub).width)}
 c.width=Math.ceil(w+64);c.height=sub?156:104;
 g.fillStyle='rgba(255,255,255,.95)';rr(g,0,0,c.width,c.height,24);g.fill();
 g.textBaseline='middle';g.fillStyle='#122030';g.font=`800 64px ${F}`;g.fillText(t,32,56);
 if(sub){g.fillStyle='#4d5b6a';g.font=`600 40px ${F}`;g.fillText(sub,32,118)}
 const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx}));sp.scale.set(h*c.width/c.height,h,1);sp.position.set(x,y,z);S.add(sp);
}
Promise.race([document.fonts?document.fonts.load('800 64px Overpass'):0,new Promise(r=>setTimeout(r,1500))]).catch(()=>0).then(()=>{
 for(const b of B){const h=b.small?2.2:(b.sub?7:5.2);sign(b.n,b.sub,b.x,b.h+h/2+1.2,b.z,h)}
 sign('Main Gate','',0,10.5,100,3.4);sign('Parking','',-70,4.5,80,4.2);sign('Sports Ground','',72,5.5,62,4.6);
});

// ---- Route finding: shortest path along the walkways ----
const adj={};for(const k in N)adj[k]=[];
for(const [a,b] of E){const L=dist(N[a],N[b]);adj[a].push([b,L]);adj[b].push([a,L])}
function route(px,pz,to){
 let best=null;
 for(const [a,b] of E){const A=N[a],C=N[b],vx=C[0]-A[0],vz=C[1]-A[1],t=clamp(((px-A[0])*vx+(pz-A[1])*vz)/(vx*vx+vz*vz),0,1),q=[A[0]+vx*t,A[1]+vz*t],d=Math.hypot(px-q[0],pz-q[1]);if(!best||d<best.d)best={d,a,b,q}}
 const Dd={},P={},done={};for(const k in N)Dd[k]=Infinity;
 Dd[best.a]=dist(best.q,N[best.a]);P[best.a]='@';Dd[best.b]=dist(best.q,N[best.b]);P[best.b]='@';
 for(;;){let u=null;for(const k in N)if(!done[k]&&Dd[k]<Infinity&&(u===null||Dd[k]<Dd[u]))u=k;if(u===null||u===to)break;done[u]=1;for(const [v,L] of adj[u])if(Dd[u]+L<Dd[v]){Dd[v]=Dd[u]+L;P[v]=u}}
 const pts=[];let k=to;while(k&&k!=='@'){pts.unshift(N[k]);k=P[k]}
 if(k!=='@')return null;
 pts.unshift(best.q);pts.unshift([px,pz]);
 return {pts,len:best.d+Dd[to]};
}

// ---- The blue line: a flat ribbon with arrows that flow towards the destination ----
const ch=document.createElement('canvas');ch.width=ch.height=64;
{const g=ch.getContext('2d');g.fillStyle='rgba(31,107,255,.93)';g.fillRect(0,0,64,64);g.strokeStyle='#fff';g.lineWidth=9;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(17,44);g.lineTo(32,27);g.lineTo(47,44);g.stroke()}
const ct=new THREE.CanvasTexture(ch);ct.wrapS=ct.wrapT=THREE.RepeatWrapping;ct.anisotropy=8;
const routeM=new THREE.MeshBasicMaterial({map:ct,transparent:true,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-10});
const glowM=new THREE.MeshBasicMaterial({color:'#5b95ff',transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
function strip(p,w,y){
 const pos=[],uv=[],idx=[];let v=0;
 for(let i=0;i<p.length;i++){
  const a=p[i-1],b=p[i],c=p[i+1],u1=a&&norm(b[0]-a[0],b[1]-a[1]),u2=c&&norm(c[0]-b[0],c[1]-b[1]);
  let dx,dz,m=1;
  if(u1&&u2){const s=norm(u1[0]+u2[0],u1[1]+u2[1])||u2;dx=s[0];dz=s[1];m=1/Math.max(.4,dx*u1[0]+dz*u1[1])}else{const s=u1||u2;dx=s[0];dz=s[1]}
  if(a)v+=dist(a,b);
  const nx=-dz*w/2*m,nz=dx*w/2*m;
  pos.push(b[0]+nx,y,b[1]+nz,b[0]-nx,y,b[1]-nz);uv.push(0,v/w,1,v/w);
  if(i)idx.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;
}
let line=null,glow=null;
function drawRoute(pts){
 if(line){S.remove(line,glow);line.geometry.dispose();glow.geometry.dispose();line=glow=null}
 const p=[];for(const q of pts)if(!p.length||dist(q,p[p.length-1])>.3)p.push(q);
 if(p.length<2)return;
 glow=new THREE.Mesh(strip(p,2.6,.05),glowM);line=new THREE.Mesh(strip(p,1.4,.07),routeM);glow.renderOrder=1;line.renderOrder=2;S.add(glow,line);
}

// ---- Destination marker ----
const coral=new THREE.MeshLambertMaterial({color:'#ff5a4e'}),mk=new THREE.Group(),pin=new THREE.Group();
const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,36,24,1,true),new THREE.MeshBasicMaterial({color:'#ff5a4e',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));beam.position.y=18;
const ring=new THREE.Mesh(new THREE.RingGeometry(1.6,2.3,32),new THREE.MeshBasicMaterial({color:'#ff5a4e',side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-12}));ring.rotation.x=-Math.PI/2;ring.position.y=.08;
const head=new THREE.Mesh(new THREE.SphereGeometry(.9,20,14),coral);head.position.y=1.4;
const tip=new THREE.Mesh(new THREE.ConeGeometry(.7,1.6,20),coral);tip.rotation.x=Math.PI;tip.position.y=.3;
pin.add(head,tip);pin.position.y=3;mk.add(beam,ring,pin);mk.visible=false;S.add(mk);

// ---- Player state, movement and collisions ----
const P={x:C.start.x,z:C.start.z,yaw:C.start.yaw,pitch:-.06},SPEED=4.2;
let started=false,dest=null,rt=null,arrived=false,home={x:C.start.x,z:C.start.z},lastR={x:1e9,z:0};
function collide(){
 for(const b of B){const hx=b.w/2+.6,hz=b.d/2+.6,dx=P.x-b.x,dz=P.z-b.z;if(Math.abs(dx)<hx&&Math.abs(dz)<hz){if(hx-Math.abs(dx)<hz-Math.abs(dz))P.x=b.x+Math.sign(dx||1)*hx;else P.z=b.z+Math.sign(dz||1)*hz}}
 const fd=Math.hypot(P.x,P.z);if(fd<6.8&&fd>0){P.x*=6.8/fd;P.z*=6.8/fd}
 P.x=clamp(P.x,-BX,BX);P.z=clamp(P.z,-BZ,BZ);
}
function along(L){const p=rt.pts;for(let i=1;i<p.length;i++){const s=dist(p[i-1],p[i]);if(L<=s){const t=s?L/s:0;return [p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t]}L-=s}return p[p.length-1]}
function faceYaw(){const t=rt&&!arrived?along(6):[0,0],dx=t[0]-P.x,dz=t[1]-P.z;return Math.hypot(dx,dz)<.5?P.yaw:Math.atan2(-dx,-dz)}
const fmt=m=>m>=1000?(m/1000).toFixed(1)+' km':(m<50?Math.round(m):Math.round(m/5)*5)+' m';

function updRoute(){
 if(!dest)return;
 lastR={x:P.x,z:P.z};
 const t=N[dest];
 if(Math.hypot(P.x-t[0],P.z-t[1])<4){if(!arrived){arrived=true;rt=null;drawRoute([]);hud()}return}
 if(arrived)return;
 rt=route(P.x,P.z,dest);if(rt)drawRoute(rt.pts);hud();
}
function guideText(){
 let p=rt.pts;if(p.length>2&&dist(p[0],p[1])<3)p=p.slice(1);
 let acc=0;
 for(let i=1;i<p.length-1;i++){
  acc+=dist(p[i-1],p[i]);
  const u1=norm(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),u2=norm(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);if(!u1||!u2)continue;
  const dot=u1[0]*u2[0]+u1[1]*u2[1];if(dot>.87)continue;
  const side=u1[0]*u2[1]-u1[1]*u2[0]>0?'right':'left',verb=dot>.5?'Bear':'Turn';
  return {t:acc<6?`${verb} ${side} now`:`In ${fmt(acc)}, ${verb.toLowerCase()} ${side}`,a:(side==='left'?-1:1)*(dot>.5?45:90)};
 }
 return {t:`Go straight to ${DN[dest]}`,a:0};
}
function hud(){
 $('#where').hidden=!!dest;$('#nav').hidden=!dest;
 if(!dest)return;
 $('#ar').hidden=arrived;$('#ok').hidden=!arrived;
 if(arrived){$('#instr').textContent="You've arrived";$('#meta').textContent=DN[dest];$('#change').textContent='Go somewhere else';return}
 const g=guideText();
 $('#change').textContent='Change';$('#instr').textContent=g.t;$('#ar').style.transform=`rotate(${g.a}deg)`;
 $('#meta').textContent=`${DN[dest]} · ${fmt(rt.len)} · ${Math.max(1,Math.round(rt.len/78))} min`;
}
function setDest(k){
 if(!k||!N[k]){dest=null;rt=null;arrived=false;drawRoute([]);mk.visible=false;$('#behind').hidden=true;hud();return}
 dest=k;arrived=false;mk.position.set(N[k][0],0,N[k][1]);mk.visible=true;updRoute();
}

// ---- Destination list ----
function renderList(){
 const f=$('#q').value.trim().toLowerCase(),box=$('#items');box.textContent='';
 const rows=D.filter(d=>(d[0]+' '+d[1]).toLowerCase().includes(f));
 if(!rows.length){const e=document.createElement('p');e.className='empty';e.textContent='No place matches that. Try "library" or "canteen".';box.append(e);return}
 for(const d of rows){const r=route(P.x,P.z,d[2]),b=document.createElement('button');b.className='it';b.innerHTML='<span class="dot"></span><span><b></b><small></small></span><span class="d"></span>';
  b.querySelector('b').textContent=d[0];b.querySelector('small').textContent=d[1];b.querySelector('.d').textContent=r?fmt(r.len):'';
  b.onclick=()=>{setDest(d[2]);closeList();P.yaw=faceYaw()};box.append(b)}
}
function openList(){$('#q').value='';renderList();$('#list').hidden=false;if(matchMedia('(pointer:fine)').matches)$('#q').focus()}
function closeList(){$('#list').hidden=true}
$('#q').addEventListener('input',renderList);
$('#where').onclick=openList;$('#change').onclick=openList;$('#clear').onclick=()=>setDest(null);

// ---- Starting point: the phone's location, or a spot the visitor picks ----
function toast(t){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>el.hidden=true,6500)}
function startAt(x,z,yaw){
 P.x=x;P.z=z;collide();home={x:P.x,z:P.z};P.pitch=-.05;
 started=true;document.body.classList.add('playing');$('#start').hidden=true;
 arrived=false;updRoute();P.yaw=yaw!=null?yaw:faceYaw();
 $('#hint').hidden=false;clearTimeout(startAt.h);startAt.h=setTimeout(()=>$('#hint').hidden=true,5000);
}
for(const [name,k] of SPOTS){const b=document.createElement('button');b.textContent=name;b.onclick=()=>startAt(N[k][0],N[k][1]+(k==='G'?-3:0));$('#spots').append(b)}
$('#gps').onclick=()=>{
 const fall=t=>{if(!started){startAt(C.start.x,C.start.z);toast(t)}};
 if(!navigator.geolocation)return fall('This browser cannot share your location, so you start at the Main Gate.');
 $('#gps').textContent='Finding you…';
 const safety=setTimeout(()=>fall("Couldn't get your location in time, so you start at the Main Gate."),10000);
 navigator.geolocation.getCurrentPosition(p=>{clearTimeout(safety);const [x,z]=toLocal(p.coords.latitude,p.coords.longitude);
   if(Math.abs(x)>BX||Math.abs(z)>BZ)return fall("You aren't on campus right now, so you start at the Main Gate.");
   startAt(x,z);navigator.geolocation.watchPosition(q=>{const [a,b]=toLocal(q.coords.latitude,q.coords.longitude);if(Math.abs(a)<BX&&Math.abs(b)<BZ)home={x:a,z:b}})},
  ()=>{clearTimeout(safety);fall('Location is turned off in this preview, so you start at the Main Gate. In the real app you start where you are standing.')},
  {enableHighAccuracy:true,timeout:8000,maximumAge:5000});
};
$('#me').onclick=()=>{P.x=home.x;P.z=home.z;collide();lastR.x=1e9;arrived=false;updRoute();P.yaw=faceYaw();toast('Back at your location.')};

// ---- Controls: joystick, drag to look, keyboard ----
const joy={x:0,y:0,id:null},jb=$('#joy'),jk=$('#knob');
function moveJoy(e){const r=jb.getBoundingClientRect(),Rr=r.width/2;let x=(e.clientX-r.left-Rr)/Rr,y=(e.clientY-r.top-Rr)/Rr;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
 jk.style.transform=`translate(${x*Rr*.62}px,${y*Rr*.62}px)`;if(m<.12){x=y=0}joy.x=x;joy.y=y;$('#hint').hidden=true}
jb.addEventListener('pointerdown',e=>{joy.id=e.pointerId;jb.setPointerCapture(e.pointerId);moveJoy(e);e.preventDefault()});
jb.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)moveJoy(e)});
const endJoy=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;jk.style.transform=''}};
jb.addEventListener('pointerup',endJoy);jb.addEventListener('pointercancel',endJoy);
let look=null;
cv.addEventListener('pointerdown',e=>{closeList();if(look)return;look={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
cv.addEventListener('pointermove',e=>{if(!look||e.pointerId!==look.id)return;P.yaw-=(e.clientX-look.x)*.005;P.pitch=clamp(P.pitch-(e.clientY-look.y)*.004,-.7,.5);look.x=e.clientX;look.y=e.clientY;$('#hint').hidden=true});
const endLook=e=>{if(look&&e.pointerId===look.id){look=null;cv.style.cursor=''}};
cv.addEventListener('pointerup',endLook);cv.addEventListener('pointercancel',endLook);
const keys={};
addEventListener('keydown',e=>{if(e.key==='Escape')closeList();if(e.target.tagName==='INPUT')return;keys[e.code]=1;if(started&&e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});

// ---- Minimap: turns with you, so straight ahead is always up ----
const mm=$('#mm'),mg=mm.getContext('2d');
function drawMap(){
 const W=mm.clientWidth,dpr=Math.min(devicePixelRatio||1,2);if(!W)return;
 if(mm.width!==Math.round(W*dpr)){mm.width=mm.height=Math.round(W*dpr)}
 const s=W/150;mg.setTransform(dpr,0,0,dpr,0,0);mg.fillStyle='#86b866';mg.fillRect(0,0,W,W);
 mg.save();mg.translate(W/2,W/2);mg.rotate(P.yaw);mg.scale(s,s);mg.translate(-P.x,-P.z);
 mg.fillStyle='#6b7075';mg.fillRect(-96,65,52,30);mg.fillStyle='#b85a3f';mg.fillRect(42,40,60,44);
 mg.lineCap='round';mg.strokeStyle='#ece3cf';for(const [a,b,w] of E){mg.lineWidth=w;mg.beginPath();mg.moveTo(N[a][0],N[a][1]);mg.lineTo(N[b][0],N[b][1]);mg.stroke()}
 mg.fillStyle='#ddd2bd';mg.beginPath();mg.arc(0,0,25,0,TAU);mg.fill();
 for(const b of B){mg.fillStyle=b.wall;mg.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d);mg.strokeStyle=b.trim;mg.lineWidth=1.5/s;mg.strokeRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)}
 if(rt&&!arrived){mg.strokeStyle='#1f6bff';mg.lineWidth=4/s;mg.lineJoin='round';mg.beginPath();rt.pts.forEach((p,i)=>i?mg.lineTo(p[0],p[1]):mg.moveTo(p[0],p[1]));mg.stroke()}
 if(dest){mg.fillStyle='#ff5a4e';mg.strokeStyle='#fff';mg.lineWidth=2/s;mg.beginPath();mg.arc(N[dest][0],N[dest][1],5/s,0,TAU);mg.fill();mg.stroke()}
 mg.restore();
 mg.fillStyle='#1f6bff';mg.strokeStyle='#fff';mg.lineWidth=2;mg.beginPath();mg.moveTo(W/2,W/2-9);mg.lineTo(W/2+7,W/2+7);mg.lineTo(W/2,W/2+3);mg.lineTo(W/2-7,W/2+7);mg.closePath();mg.fill();mg.stroke();
 const r=W/2-11;mg.font='800 12px Overpass, sans-serif';mg.textAlign='center';mg.textBaseline='middle';mg.lineWidth=3;mg.strokeStyle='rgba(0,0,0,.45)';mg.fillStyle='#fff';
 mg.strokeText('N',W/2+Math.sin(P.yaw)*r,W/2-Math.cos(P.yaw)*r);mg.fillText('N',W/2+Math.sin(P.yaw)*r,W/2-Math.cos(P.yaw)*r);
}

// ---- Main loop ----
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?76:66;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
let last=performance.now(),behind=false;
function frame(t){
 const dt=Math.min(.05,(t-last)/1000);last=t;
 let f=-joy.y,s=joy.x;
 if(keys.KeyW||keys.ArrowUp)f+=1;if(keys.KeyS||keys.ArrowDown)f-=1;if(keys.KeyA)s-=1;if(keys.KeyD)s+=1;
 if(keys.ArrowLeft||keys.KeyQ)P.yaw+=1.8*dt;if(keys.ArrowRight||keys.KeyE)P.yaw-=1.8*dt;
 const m=Math.hypot(f,s);if(m>1){f/=m;s/=m}
 if(started&&m>0){const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);P.x+=(-sy*f+cy*s)*SPEED*dt;P.z+=(-cy*f-sy*s)*SPEED*dt;collide()}
 if(dest&&Math.hypot(P.x-lastR.x,P.z-lastR.z)>.5)updRoute();
 let back=false;
 if(started&&rt&&!arrived){const p=along(6),dx=p[0]-P.x,dz=p[1]-P.z,l=Math.hypot(dx,dz);back=l>1&&(-Math.sin(P.yaw)*dx-Math.cos(P.yaw)*dz)/l<-.25}
 if(back!==behind){behind=back;$('#behind').hidden=!back}
 if(!reduce){ct.offset.y-=dt*1.1;pin.position.y=3+Math.sin(t/380)*.4}
 cam.position.set(P.x,1.65,P.z);cam.rotation.set(P.pitch,P.yaw,0);sky.position.copy(cam.position);
 R.render(S,cam);drawMap();requestAnimationFrame(frame);
}

// ---- Boot: the opening view stands at the gate with a route to the library already drawn ----
window.claude?.hot?.snapshot?.(()=>({x:P.x,z:P.z,yaw:P.yaw,dest,started}));
const boot=st=>{st=st||{};setDest(st.dest!==undefined?st.dest:C.firstDestination);if(st.started)startAt(st.x,st.z,st.yaw);requestAnimationFrame(frame)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
}
