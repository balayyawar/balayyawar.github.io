// The arenas react to the fight: things standing behind the fighters shake, topple and break, and heavy blows shake something loose from above.
// Only a picture. What has been damaged is a number in the fight state (g.brk, three bits per thing), so both online players see the same things break;
// how the pieces fly is drawn from there and touches nothing.
window.makeArenaFx=({THREE,scene,R,cl,W,wx,libFile,inflate,puff,launch,chunk,sfx,unpackImage,lowGfx,rockGeo,crackTex,flatPlane,particles,plumes,fxReady,look})=>{
const HARD=4; // damage at which a thing breaks (0 to 7)
// thing: [kind, x and z in metres (the fight is on z 0), turn, size]
const PLACES=[
 [['barrier',-4.3,-2.5,.12],['drum',-2.95,-2.9,.6],['barrier',3.9,-2.6,-.2],['drum',5.6,-2.4,2]],
 [['suitcase',-4.4,-2.5,.5],['crate',4.3,-2.9,.25,.8],['suitcase',2.7,-2.6,-.7]],
 [['cask',-3.7,-2.6,.4],['cask',-4.7,-2.9,2,.92],['mil',4.2,-2.6,-.2]],
 [['vase',-3.6,-2.5,.3],['planter',4.2,-2.7,.15],['vase',5.5,-2.5,2.1,.8]],
 [['mil',-4.2,-2.6,.3],['crate',4.4,-2.9,-.2,.75]],
 [['bust',-3.4,-2.7,.25],['vase',3.5,-2.6,.4],['bust',5.1,-2.7,-.3]],
 [['vase',-4,-2.5,1.3,.9],['boulder',4.4,-2.9,.7,.8],['vase',2.9,-2.6,.2,.7]],
 [['drum',-3.4,-2.5,1],['drum',-4.3,-2.8,2.6],['cask',4,-2.6,.4]],
 [['boulder',-4.4,-2.9,.4,.9],['cask',4,-2.6,1.1,.9]],
 [['planter',-4.1,-2.7,0],['crate',4.3,-2.9,.2,.7],['planter',2.6,-2.8,.1]]];
const DUST={barrier:'#8d8a84',drum:'#5a4438',suitcase:'#6b5136',crate:'#8a6f4c',cask:'#6d5136',mil:'#5f6144',vase:'#a3917c',planter:'#7d6a52',bust:'#cfc9bf',boulder:'#8f7a66'},WOOD=new Set(['crate','cask','mil','planter','suitcase']),PLINTH={bust:.62};
// what comes down when the ground shakes: [from particle kind, colours, size, gravity, how many, puff colour]
const LOOSE=[[3,['#6f6a62','#4a4641','#8a8378'],.012,7,26,'#6b625a'],[3,['#c9c4ba','#a8a298'],.009,5,14,'#b9b2a6'],[0,['#ff8a3a','#ffb060'],.011,2.2,26,'#5a4a40'],[3,['#5f7a34','#83963f','#a58a3c','#3f5a2a'],.022,1.6,34,'#a9b8a4'],[0,['#bfe0ff','#ffffff','#7fb8ff'],.01,8,30,'#6d7684'],[3,['#e8dcc0','#c9b890'],.01,5,20,'#d8c9a8'],[3,['#d8b888','#c8a070'],.008,4,44,'#d2a878'],[0,['#ff7a2a','#ffd070'],.012,7,38,'#4a3a34'],[3,['#ffffff','#e6eef6'],.017,2.4,46,'#e8eef4'],[0,['#cfe2ff','#ffd9a0'],.011,8,24,'#5f6670']];
const hsh=(i,k)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s)}; // the same "chance" on both screens
const geo={},V=new THREE.Vector3(),Q=new THREE.Quaternion(),stone=new THREE.MeshStandardMaterial({color:'#b9b2a6',roughness:.55});
const kind=n=>geo[n]||(geo[n]=(async()=>{await libFile('p_'+n);const P=window.PROP[n],b=(await inflate(P.d)).buffer,v=P.v;let at=0;const take=(T,k)=>{const a=new T(b.slice(at,at+k*T.BYTES_PER_ELEMENT));at+=k*T.BYTES_PER_ELEMENT;return a},
  p=take(Uint16Array,v*3),u=take(Uint16Array,v*2),i=take(Uint16Array,P.t),q=take(Int8Array,v*3),c=take(Uint8Array,v),inn=take(Uint8Array,v),g=new THREE.BufferGeometry(),pos=new Float32Array(v*3),uv=new Float32Array(v*2),si=new Uint16Array(v*4),sw=new Float32Array(v*4);
  for(let k=0;k<v;k++){for(let j=0;j<3;j++)pos[k*3+j]=p[k*3+j]/65535*P.s+P.lo[j];uv[k*2]=u[k*2]/65535*P.m;uv[k*2+1]=u[k*2+1]/65535*P.m;si[k*4]=c[k];sw[k*4]=1}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('normal',new THREE.BufferAttribute(q,3,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(new THREE.BufferAttribute(i,1));
  const[map,normalMap]=await Promise.all([P.img,P.nrm].map((s,k)=>unpackImage(s,!k)));P.d=P.img=P.nrm=null;return{g,c:P.c,m:new THREE.MeshStandardMaterial({map,normalMap,roughness:Math.max(.25,P.r),metalness:P.me,envMapIntensity:.8}),h:P.s}})());
let set=null; // the things of the arena on screen
function build(i,kinds){const G=new THREE.Group();G.name='props';const L=PLACES[i].map(([n,x,z,ry,s=1],k)=>{const K=kinds[n],o=new THREE.Group(),y0=PLINTH[n]||0,bones=K.c.map(()=>new THREE.Bone()),m=new THREE.SkinnedMesh(K.g,K.m);bones.forEach(b=>o.add(b));m.bind(new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())),new THREE.Matrix4());
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false;o.add(m);if(y0){const b=new THREE.Mesh(new THREE.BoxGeometry(.44,y0-.06,.44),stone),t=new THREE.Mesh(new THREE.BoxGeometry(.54,.06,.54),stone);b.position.y=(y0-.06)/2;t.position.y=y0-.03;for(const q of[b,t]){q.castShadow=q.receiveShadow=true;G.add(q);q.position.x=x;q.position.z=z;q.rotation.y=ry}}
  o.position.set(x,y0,z);o.rotation.y=ry;o.scale.setScalar(s);G.add(o);return{n,k,o,m,K,x,z,ry,s,y0,bones,P:null,hit:0,wob:0,wd:1,live:0}});return{i,G,L}}
async function ready(i){const kinds={};await Promise.all([...new Set(PLACES[i].map(p=>p[0]))].map(async n=>kinds[n]=await kind(n)));return kinds}
const own={};const load=i=>own[i]||(own[i]=ready(i).then(k=>build(i,k)).catch(e=>{own[i]=null;console.warn('arena things off',e);return null}));
function use(i){if(set?.G.parent)set.G.parent.remove(set.G);set=null;cur=i;dip=0;if(i>=0)load(i).then(s=>{if(s&&cur===i){set=s;scene.add(s.G);s.L.forEach(whole)}})}
let cur=-1;
// put a thing back together
function whole(t){t.P=null;t.hit=0;t.wob=0;t.live=0;t.o.position.set(t.x,t.y0,t.z);t.o.rotation.set(0,t.ry,0);for(const b of t.bones){b.position.set(0,0,0);b.quaternion.identity()}}
// it flies apart, away from where the blow landed. Pieces keep behind the fighters
function shatter(t,from,pow){const d=Math.sign(t.x-from)||1,one=t.K.c.length===1,c0=Math.cos(t.ry),s0=Math.sin(t.ry);t.live=4;t.P=t.K.c.map(([x,y,z,r],j)=>{const h=k=>hsh(t.k*17+j,k)-.5,up=y/Math.max(.3,t.K.h),wv=[d*(1.1+pow*1.1)*(.4+up)+h(1)*2.4,(one?2.6:1.3)+up*2.6*pow+h(2)*1.6,-(.2+hsh(j,3)*1.5)];
   return{c:[x,y,z],r:Math.min(r,.3),p:new THREE.Vector3(x,y,z),v:new THREE.Vector3(wv[0]*c0-wv[2]*s0,wv[1],wv[0]*s0+wv[2]*c0),q:new THREE.Quaternion(),ax:new THREE.Vector3(h(4),h(5),h(6)).normalize(),w:(one?5:4+hsh(j,7)*9)*(h(8)>0?1:-1),rest:0}});
  const col=DUST[t.n],y=t.y0+.4;for(let i=0;i<7;i++)puff(t.x+R(-.4,.4),y+R(-.3,.4),t.z+R(-.1,.4),col,R(.7,1.4),R(.6,1.3),.5,d*R(.2,1.4),R(.1,.8));
  if(!one)for(let i=0;i<14;i++)chunk(t.x+R(-.3,.3),y+R(-.3,.5),t.z+R(-.2,.3),d*R(.3,3),R(1,4),R(-1.6,.4),R(.012,.035),col);sfx(one?'steel':WOOD.has(t.n)?'bone':'boom',{x:640+t.x*100});if(!one&&!WOOD.has(t.n))sfx('hhit',{x:640+t.x*100})}
function move(t,dt){const g=11/t.s;let on=0;t.P.forEach((q,j)=>{const b=t.bones[j];if(!q.rest){on=1;q.v.y-=g*dt;q.p.addScaledVector(q.v,dt);q.q.premultiply(Q.setFromAxisAngle(q.ax,q.w*dt));const floor=-t.y0/t.s+q.r*.42;
    if(q.p.y<floor){q.p.y=floor;if(q.v.y<-1.4){q.v.y*=-.28;q.w*=.55;q.v.x*=.6;q.v.z*=.6}else{q.v.y=0;q.v.x*=Math.max(0,1-9*dt);q.v.z*=Math.max(0,1-9*dt);q.w*=Math.max(0,1-10*dt);if(Math.abs(q.v.x)+Math.abs(q.v.z)<.04&&Math.abs(q.w)<.2)q.rest=1}}}
   b.quaternion.copy(q.q);b.position.copy(q.p).sub(V.set(...q.c).applyQuaternion(q.q))});if(!on||(t.live-=dt)<=0)t.live=0}
const at=(g,k)=>(g.brk|0)>>3*k&7;
let clock=0;function tick(g,dt){dip=Math.max(0,dip-dt*1.1);clock+=dt;moodTick(dt,clock);if(!set)return;for(const t of set.L){const n=g?at(g,t.k):0;if(n!==t.hit){if(n<HARD&&t.P)whole(t);else if(n>=HARD&&!t.P)shatter(t,wx(g.brkX||640),Math.min(2,.6+n*.18));else if(n>t.hit){t.wob=1;t.wd=Math.sign(t.x-wx(g.brkX||640))||1}t.hit=n}
   if(t.live>0)move(t,Math.min(dt,.03));else if(t.wob>0&&!t.P){t.wob=Math.max(0,t.wob-dt*1.6);const a=Math.sin((1-t.wob)*20)*t.wob*t.wob*.13;t.o.rotation.set(0,t.ry,0);t.o.rotateOnWorldAxis(V.set(0,0,1),-t.wd*a);t.o.position.y=t.y0+Math.abs(a)*.18}}}
// in the fight state: what a blow at x (fight units) of this strength does to the things near it
function wreck(g,x,pow){const L=PLACES[g.stage];if(!L)return;L.forEach((t,k)=>{const n=Math.round(pow*2.4*Math.max(0,1-Math.abs(640+t[1]*100-x)/(150+pow*105)));if(n>0){const s=3*k,o=(g.brk|0)>>s&7;g.brk=(g.brk|0)&~(7<<s)|Math.min(7,o+n)<<s;g.brkX=x}})}
// a heavy blow: the light dips and something is shaken loose
let dip=0;function jolt(x,pow){if(pow<.9||cur<0)return;const[k,cols,s,g,n,pc]=LOOSE[cur],X=wx(x);dip=Math.min(1,dip+pow*.4);const m=Math.round(n*Math.min(1.6,pow*.8)*(lowGfx()?.4:1));
  for(let i=0;i<m;i++)launch(k,X+R(-3.6,3.6),R(3.6,5.4),R(-2.6,.6),R(-.5,.5),R(-1.2,0),R(-.2,.2),s*R(.6,1.7),R(1.1,2.2),cols[i%cols.length],g,.5);for(let i=0;i<2+pow*2;i++)puff(X+R(-3.4,3.4),R(3.2,4.4),R(-2.8,-1),pc,R(.8,1.7),R(1,1.9),.24,R(-.2,.2),R(-1.5,-.5))}
// ----- the arena wears down over a Survival run: five steps, each adding to the last. One set of rubble, cracks, haze, ash and fire serves all ten arenas; only colours and places differ
const M={v:0,to:0},TONE=[['#6b625a','#ff8a3a',1,.035],['#7d7a75','#c9c4ba',0,-.02],['#5a4a40','#ff8a3a',1,.045],['#5f6b5c','#a9b87c',0,-.03],['#6d7684','#8fc4ff',1,-.05],['#7a6647','#ffc070',1,.05],['#94714a','#e8c088',0,.05],['#4a3a34','#ff7a2a',1,.06],['#8793a1','#ffffff',0,-.055],['#5f6670','#ff9a50',1,.025]]; // haze, ash or embers, burns, warmth
const FIRES=[[-5.2,-3.5,1.9,.55],[5.3,-3.8,2.2,1.5],[-2.1,-4.6,1.8,2.4],[2.3,-4.3,2.6,3.3]],RN=96,mt=new THREE.Matrix4(),pv=new THREE.Vector3(),sv=new THREE.Vector3();let rub=null,scar=null,haze=[],ash=null,fire=null,moodOf=-1;
function moodBuild(){rub=new THREE.InstancedMesh(rockGeo,new THREE.MeshStandardMaterial({roughness:.95}),RN);rub.castShadow=rub.receiveShadow=true;rub.frustumCulled=false;rub.items=Array.from({length:RN},(_,i)=>{const h=k=>hsh(i+40,k),front=h(1)<.16,c=(h(2)<.5?-1:1)*(2.2+h(3)*4.6);return{th:.35+3.4*(i/RN),x:front?(h(3)-.5)*13:c+(h(4)-.5),z:front?1.9+h(5)*.8:-1.7-h(5)*2.6,s:(front?.03+.06*h(6):.06+.3*h(6)**2),r:h(7)*6,q:new THREE.Quaternion().setFromEuler(new THREE.Euler(h(8)*6,h(9)*6,h(10)*6))}});
  scar=Array.from({length:11},(_,i)=>{const h=k=>hsh(i+7,k),m=new THREE.Mesh(flatPlane(),new THREE.MeshBasicMaterial({map:crackTex,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.position.set((i/10-.5)*11+(h(1)-.5)*1.4,.009,-1.6+h(2)*3);m.rotation.y=h(3)*6;m.scale.setScalar(2+h(4)*2.4);m.th=.4+3.3*hsh(i,5);m.renderOrder=1;return m});
  haze=Array.from({length:9},(_,i)=>{const s=puffHaze(i);return s})}
const puffTexH=(()=>{let t;return()=>t||(t=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<60;i++){const a=hsh(i,1)*6.28,q=hsh(i,2)*36,px=64+Math.cos(a)*q,py=64+Math.sin(a)*q*.7,r=12+hsh(i,3)*18,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}return new THREE.CanvasTexture(c)})())})();
function puffHaze(i){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTexH(),transparent:true,opacity:0,depthWrite:false}));s.k=i;s.scale.set(6+hsh(i,4)*4,2.6+hsh(i,5)*1.6,1);s.renderOrder=-1;return s}
function mood(k,now){M.to=k;if(now)M.v=k;if(k>0&&moodOf!==cur)moodDress();if(!k&&now&&moodOf>=0)moodOff()}
function moodOff(){for(const o of[rub,...(scar||[]),...haze,ash,fire])o?.parent?.remove(o);for(const o of[ash,fire])if(o){o.geometry.dispose();o.material.dispose()}ash=fire=null;moodOf=-1;look(0,0)}
function moodDress(){moodOff();if(!rub)moodBuild();const i=moodOf=cur,[hz,ac,burn]=TONE[i],low=lowGfx();const c=new THREE.Color(LOOSE[i][5]).multiplyScalar(.42);rub.material.color.copy(c.multiplyScalar(Math.min(1,.075/(.21*c.r+.72*c.g+.07*c.b))));
  ash=particles({n:low?40:120,box:[-8,8,0,5.5,-5,2.2],vel:burn?[.35,.55,.05]:[-.5,-.35,.05],sway:.35,size:burn?1.5:2,color:ac,opacity:0,additive:!!burn,flicker:burn?1:0});for(const s of haze)s.material.color.set(hz);
  scene.add(rub,...scar,...(low?haze.slice(0,4):haze),ash);if(burn)fxReady().then(()=>{if(moodOf!==i||fire)return;fire=plumes('fire',FIRES.map(([x,z,s,th],j)=>[x,-.04,z,s,1,j*.37]),{});fire.renderOrder=0;scene.add(fire)}).catch(()=>{})}
function moodTick(dt,s){if(moodOf<0)return;M.v+=Math.max(-dt*.7,Math.min(dt*.7,M.to-M.v));const v=M.v;rub.items.forEach((r,i)=>{const k=cl((v-r.th)*5+.0,0,1);pv.set(r.x,r.s*.45+(1-k*k)*4.6,r.z);sv.setScalar(k>0?r.s:.0001);rub.setMatrixAt(i,mt.compose(pv,r.q,sv))});rub.instanceMatrix.needsUpdate=true;
  for(const m of scar)m.material.opacity=.85*cl((v-m.th)*2.5,0,1);for(const h of haze){const a=s*.05*(h.k%2?1:-1)+h.k*1.7;h.position.set(((h.k/9*16+s*.22*(h.k%2?1:.6))%16)-8,.9+.25*Math.sin(a),-1.9-hsh(h.k,6)*2.8);h.material.opacity=Math.min(.8,.22*v)*(1-Math.abs(h.position.x/8)**4)}
  ash.userData.u.uTime.value=s;ash.userData.u.uOp.value=cl(v*.24,0,.9);if(fire){fire.userData.u.uTime.value=s;const a=fire.geometry.attributes.aS;FIRES.forEach(([x,z,q,th],j)=>a.setX(j,cl((v-th)*2,0,1)*(.88+.12*Math.sin(s*3+j*2))));a.needsUpdate=true}look(v,TONE[moodOf][3])}
// failing light: slow uneven dips, a little deeper with every step. Smooth and under three a second, never a flash
const flick=(v,s)=>{if(v<1.5)return 1;const n=.5+.5*Math.sin(s*1.7+Math.sin(s*.63)*3)*Math.sin(s*2.9+1.3);return 1-Math.max(0,n-.62)*(v-1)*.22};
return{load,use,tick,wreck,jolt,mood,light:s=>(dip>.01?1-dip*.34*(.5-.5*Math.cos(s*15)):1)*(moodOf<0?1:(1-.145*M.v)*flick(M.v,s))}}; // light: two or three soft dips a second at most, never a flash
