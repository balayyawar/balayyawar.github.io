// The look of specials and supers in 3D: fire and smoke, beams, rock and crystal, lightning and silk, ghosts of a fighter.
// Drawing only. Everything here is read from the powers in play (game.proj) once per drawn frame and nothing is written back, so rewinding online play needs nothing from it.
window.makePowers=({R,cl,lerp,PI,W,wx,wy,scene,ghostMat,IMPACT,prismAim,prey,gfxQ,xray})=>{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),COL=new THREE.Color(),HS={},pure=c=>{COL.set(c).getHSL(HS);return HS.s>.12&&HS.l<.97?COL.setHSL(HS.h,1,Math.min(HS.l,.5)):COL},M=new THREE.Matrix4(),QT=new THREE.Quaternion(),E3=new THREE.Euler(),P=V(),S=V(),A=V(),B=V();
let T=0,DT=0,Q=1; // seconds, seconds since the last frame, share of particles this graphics level gets
// two layers of tiling noise, shared by everything below
const NOISE=(()=>{const n=128,d=new Uint8Array(n*n*4),lay=(per,sd)=>{const g=Array.from({length:per*per},(_,i)=>{const s=Math.sin(i*127.1+sd*311.7)*43758.5453;return s-Math.floor(s)}),e=x=>x*x*(3-2*x);
   return(x,y)=>{const X=x*per/n,Y=y*per/n,i=Math.floor(X),j=Math.floor(Y),u=e(X-i),v=e(Y-j),G=(a,b)=>g[(b%per)*per+a%per];return lerp(lerp(G(i,j),G(i+1,j),u),lerp(G(i,j+1),G(i+1,j+1),u),v)}},f=[0,1].map(k=>[4,8,16,32].map((p,i)=>lay(p,i+k*9+1)));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let k=0;k<2;k++)d[(y*n+x)*4+k]=cl((f[k][0](x,y)*.5+f[k][1](x,y)*.27+f[k][2](x,y)*.15+f[k][3](x,y)*.08-.5)*1.7+.5,0,1)*255;
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const GLOW={transparent:true,depthWrite:false,toneMapped:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}; // alpha 0 adds light, alpha 1 covers
const add=(m,o)=>{m.frustumCulled=false;m.renderOrder=o;m.visible=false;scene.add(m);return m};

// ----- clouds: 0 smoke, 1 fire, 2 orb of energy, 3 crescent of a blade
const CN=260,cl3=Array.from({length:CN},()=>({on:0}));let ci=0;
const clouds=(()=>{const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2);g.setIndex(q.index);g.setAttribute('position',q.attributes.position);
  for(const n of['aP','aC','aK']){const a=new THREE.InstancedBufferAttribute(new Float32Array(CN*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a)}g.instanceCount=0;
  return add(new THREE.Mesh(g,new THREE.ShaderMaterial({...GLOW,uniforms:{N:{value:NOISE}},
   vertexShader:`attribute vec4 aP,aC,aK;varying vec2 u;varying vec4 c,k;void main(){u=position.xy;c=aC;k=aK;vec4 p=viewMatrix*vec4(aP.xyz,1.);float a=aK.w,s=sin(a),o=cos(a);vec2 q=aK.x>2.5?vec2(position.x*sign(o)*.62,position.y):vec2(position.x*o-position.y*s,position.x*s+position.y*o);p.xy+=q*aP.w;gl_Position=projectionMatrix*p;}`,
   fragmentShader:`uniform sampler2D N;varying vec2 u;varying vec4 c,k;void main(){float r=length(u),age=k.y,sd=k.z;if(r>1.)discard;
    if(k.x<.5){vec2 a=texture2D(N,u*.22+sd+vec2(0.,-age*.12)).rg;float n=a.x,m=texture2D(N,u*.55-sd+age*.2).g,d=smoothstep(1.,.25,r+(n-.5)*.9+(m-.5)*.45);d*=smoothstep(age*.9-.25,age*.9+.3,n*.6+m*.4+.12);
     float e=texture2D(N,(u+vec2(-.1,.16))*.22+sd+vec2(0.,-age*.12)).r;float lit=clamp(.62+(n-e)*3.2+u.y*.25,.18,1.35);d*=c.a;if(d<.004)discard;gl_FragColor=vec4(c.rgb*lit*d,d);}
    else if(k.x<1.5){float n=texture2D(N,u*vec2(.3,.2)+sd+vec2(0.,-age*.75)).r,m=texture2D(N,u*.62-sd+vec2(0.,-age*1.3)).g,d=smoothstep(1.,.05,r+(n-.5)*1.05+(m-.5)*.6)*smoothstep(age-.3,age+.32,n*.55+m*.45+.08);float h=d*(1.-age*.55);h*=c.a;if(h<.005)discard;
     vec3 q=c.rgb*(h*1.5)+vec3(1.,.55,.16)*pow(h,2.5)*1.3+vec3(1.,.9,.6)*pow(h,6.)*1.6;gl_FragColor=vec4(q,h*.35);}
    else if(k.x<2.5){float w=age*6.2832;vec2 q=vec2(atan(u.y,u.x+1e-4)/6.2832*2.+r*.55-age*1.3,r*.55-age*.9+sd);float n=texture2D(N,q).r,f=pow(1.-min(1.,abs(n-.5)*3.2),3.),core=exp(-r*r*16.),fall=pow(1.-r,1.5);
     vec3 q3=c.rgb*(fall*.55+f*fall*1.9)+vec3(1.)*core*1.5+mix(c.rgb,vec3(1.),.5)*smoothstep(.09,0.,abs(r-.42-(n-.5)*.18))*.5*(1.-r);gl_FragColor=vec4(q3*c.a,fall*.5*c.a);}
    else{float an=atan(u.y,u.x),d=.93-r,w=.44*pow(max(0.,cos(an*.92)),.8);if(d<0.||d>w||abs(an)>1.62)discard;float n=texture2D(N,vec2(an*.5+sd,d*1.6-age*.4)).r,b=smoothstep(0.,.02,d)*pow(1.-d/w,1.3);b*=mix(1.,n*1.7,smoothstep(.04,.3,d));
     gl_FragColor=vec4((c.rgb*b*1.2+vec3(1.)*pow(b,3.)*smoothstep(.12,.01,d)*1.7)*c.a,b*.25*c.a);}}`})),6)})();
function cloud(k,x,y,z,s,life,col,a,vx=0,vy=0,grow=1.5){const c=cl3[ci++%CN];c.on=1;c.k=k;c.x=x;c.y=y;c.z=z;c.s=s;c.g=grow;c.life=life;c.t=0;c.a=a;c.vx=vx;c.vy=vy;c.sd=Math.random();c.r=k===3?(vx<0?PI:0):R(0,6);c.w=k===3?0:R(-.7,.7);c.c=col}
const emit=(rate,fn)=>{for(let k=rate*Q*DT;k>0;k--)if(k>=1||Math.random()<k)fn()};
// one that stays with a power and is placed afresh every frame
const held=[];const hold=(k,x,y,z,s,col,a,age=T%1,rot=0)=>held.push([k,x,y,z,s,col,a,age,rot]);
function drawClouds(){const g=clouds.geometry,p=g.attributes.aP.array,c=g.attributes.aC.array,k=g.attributes.aK.array;let n=0;const put=(K,x,y,z,s,col,a,age,sd,r)=>{if(n>=CN)return;const i=n++*4;p[i]=x;p[i+1]=y;p[i+2]=z;p[i+3]=s;K===2?pure(col):COL.set(col);c[i]=COL.r;c[i+1]=COL.g;c[i+2]=COL.b;c[i+3]=a;k[i]=K;k[i+1]=age;k[i+2]=sd;k[i+3]=r};
  for(const h of held)put(h[0],h[1],h[2],h[3],h[4],h[5],h[6],h[7],.37,h[8]);held.length=0;
  for(const o of cl3)if(o.on){o.t+=DT/o.life;if(o.t>=1){o.on=0;continue}const d=Math.exp(-2.2*DT);o.vx*=d;o.vy*=d;o.x+=o.vx*DT;o.y+=o.vy*DT;o.r+=o.w*DT;put(o.k,o.x,o.y,o.z,o.s*lerp(.55,o.g,Math.sqrt(o.t)),o.c,o.a*Math.min(1,o.t*9)*(1-o.t)**.6,o.t,o.sd,o.r)}
  g.instanceCount=n;clouds.visible=n>0;if(n)for(const a of['aP','aC','aK']){const q=g.attributes[a];q.updateRange.count=n*4;q.needsUpdate=true}}

// ----- beams: a flat strip that faces the fight, burning inside. rough: how torn its edges are; prism: seven colours side by side
const beams=Array.from({length:8},()=>add(new THREE.Mesh(new THREE.PlaneGeometry(2,1).translate(0,.5,0),new THREE.ShaderMaterial({...GLOW,side:THREE.DoubleSide,uniforms:{N:{value:NOISE},c:{value:new THREE.Color()},t:{value:0},L:{value:1},a:{value:1},rough:{value:.4},prism:{value:0},open:{value:.9},far:{value:0}},
  vertexShader:'varying vec2 u;uniform float L;void main(){u=vec2(position.x,position.y*L);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D N;uniform vec3 c;uniform float t,L,a,rough,prism,open,far;varying vec2 u;void main(){float n=texture2D(N,vec2(u.y*.16-t*1.9,u.x*.22+t*.1)).r-.5,m=texture2D(N,vec2(u.y*.42-t*3.7,u.x*.5)).g-.5,x=u.x/mix(.22,1.,smoothstep(0.,open,u.y));
    float w=max(.1,.8+(n*1.1+m*.6)*rough),q=abs(x)/w;if(q>1.25)discard;float s1=sin(u.y*3.4-t*26.)*.42,s2=-s1,e1=(x-s1)*11.,e2=(x-s2)*11.,st=exp(-e1*e1)+exp(-e2*e2);
    float body=pow(max(0.,1.-q),1.25),core=smoothstep(.3+n*.35*rough,.02,abs(x+n*.12));vec3 col=c*(body*1.25+st*.75*body*2.)+vec3(1.)*core*1.25;float al=body*.62;
    if(prism>.5){float h=clamp((x/w)*.5+.5+m*.03,0.,1.)*6.;vec3 k=clamp(abs(mod(h*.86+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);float sm=smoothstep(1.,.86,q);col=k*k*sm*(.85+n*.9)+vec3(1.)*(smoothstep(.2+n*.15,.0,abs(x))*.9+st*.35*sm);al=sm*.7;}
    float e=mix(1.,smoothstep(L,L*.35,u.y),far)*a;gl_FragColor=vec4(col*e,al*e);}`})),5));let bi=0;
function beam(ax,ay,bx,by,w,col,a,{rough=.4,prism=0,open=.9,far=0,z=.1}={}){const m=beams[bi];if(!m)return;bi++;const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,u=m.material.uniforms;m.visible=true;m.position.set(ax,ay,z);m.rotation.set(0,0,Math.atan2(dy,dx)-PI/2);m.scale.set(w,L,1);u.c.value.copy(pure(col));u.t.value=T%100;u.L.value=L;u.a.value=a;u.rough.value=rough;u.prism.value=prism;u.open.value=open;u.far.value=far}

// ----- solid pieces, each kind in one draw call: rock, crystal, meteor, missile, blade of light
const jag3=(g,k)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const s=Math.sin(Math.round(p.getX(i)*97)*12.9+Math.round(p.getY(i)*89)*78.2+Math.round(p.getZ(i)*83)*37.7)*43758.5,h=s-Math.floor(s);p.setXYZ(i,p.getX(i)*(1+(h-.5)*k),p.getY(i)*(1+(h-.5)*k*.4),p.getZ(i)*(1+(.5-h)*k))}return g};
const solid=(g,m,n)=>{const x=add(new THREE.InstancedMesh(g,m,n),0);x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);x.count=0;return x};
const lathe=(pts,n)=>new THREE.LatheGeometry(pts.reverse().map(([r,y])=>new THREE.Vector2(r,y)),n);
const KIT={rock:solid(jag3(lathe([[0,1],[.11,.78],[.24,.3],[.3,-.25]],6).toNonIndexed(),.7),new THREE.MeshStandardMaterial({color:'#b5a898',emissive:'#6a5644',emissiveIntensity:.34,roughness:.95,flatShading:true}),70),
 crystal:solid(lathe([[0,1],[.17,.72],[.21,0],[.15,-.25]],6).toNonIndexed(),new THREE.MeshStandardMaterial({color:'#7a3fe0',emissive:'#7a2cff',emissiveIntensity:.75,roughness:.08,metalness:.25,flatShading:true}),70),
 meteor:solid(jag3(new THREE.IcosahedronGeometry(1,2),.45),new THREE.MeshStandardMaterial({color:'#2a1712',emissive:'#ff3a08',emissiveIntensity:.22,roughness:1,flatShading:true}),10),
 missile:solid((()=>{const g=lathe([[0,.2],[.03,.13],[.045,.05],[.045,-.16],[.03,-.2],[0,-.2]],10).toNonIndexed(),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)c.set(p.getY(i)>.045?[.75,.06,.04]:[.55,.58,.62],i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})(),new THREE.MeshStandardMaterial({vertexColors:true,metalness:.5,roughness:.35}),14),
 blade:solid(lathe([[0,.5],[.055,.12],[.06,-.05],[0,-.4]],4).toNonIndexed().scale(1,1,.5),new THREE.MeshBasicMaterial({toneMapped:false}),24)};
KIT.rock.castShadow=KIT.crystal.castShadow=true;
function piece(k,x,y,z,sx,sy,sz,rx,ry,rz,col,hot=1){const m=KIT[k];if(m.count>=m.instanceMatrix.count)return;M.compose(P.set(x,y,z),QT.setFromEuler(E3.set(rx,ry,rz)),S.set(sx,sy,sz));m.setMatrixAt(m.count,M);if(col)m.setColorAt(m.count,COL.set(col).multiplyScalar(hot));m.count++}
// rock and crystal that burst out of the floor, stand a moment and sink back
const spikes=[];const spike=(k,x,h,wait=0,stay=.35)=>{if(spikes.length>120)spikes.shift();spikes.push({k,x,h,t:-wait,stay,z:R(-.45,.4),a:R(-.38,.38),r:R(0,6),w:R(.7,1.25)})};
function drawSpikes(){for(let i=spikes.length;i--;){const s=spikes[i],was=s.t;s.t+=DT;if(s.t<0)continue;const up=Math.min(1,s.t/.07),k=(up*(2.2-1.2*up))*(1-cl((s.t-s.stay)/.3,0,1)**2);if(s.t>s.stay+.3){spikes.splice(i,1);continue}
  if(was<=0&&Math.random()<Q)cloud(0,s.x,.15,s.z,.35+s.h*.3,R(.5,.9),s.k==='rock'?'#8a8078':'#6a4a9a',.38,R(-.6,.6),R(.4,1.2),1.6);piece(s.k,s.x,(k-1)*s.h*.9,s.z,s.h*.75*s.w,s.h,s.h*.75*s.w,s.z*.5,s.r,s.a)}}

// ----- ribbons: lightning (jagged, white hot) and silk (a smooth thread)
const RN=1500,rib={p:new Float32Array(RN*12),c:new Float32Array(RN*16),u:new Float32Array(RN*4),n:0};
const ribbons=(()=>{const g=new THREE.BufferGeometry(),ix=new Uint16Array(RN*6);for(let i=0;i<RN;i++)ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);for(let i=0;i<RN;i++)rib.u.set([-1,1,-1,1],i*4);
  g.setIndex(new THREE.BufferAttribute(ix,1));g.setAttribute('position',new THREE.BufferAttribute(rib.p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aC',new THREE.BufferAttribute(rib.c,4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aU',new THREE.BufferAttribute(rib.u,1));
  return add(new THREE.Mesh(g,new THREE.ShaderMaterial({...GLOW,side:THREE.DoubleSide,vertexShader:'attribute vec4 aC;attribute float aU;varying float u;varying vec4 c;void main(){u=aU;c=aC;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying float u;varying vec4 c;void main(){float a=min(1.,abs(u));if(c.a>1.5){float s=smoothstep(1.,.5,a);gl_FragColor=vec4(c.rgb*(.55+.45*u)*s,s)*(c.a-2.);}else gl_FragColor=vec4((c.rgb*pow(1.-a,2.2)*1.1+vec3(1.)*smoothstep(.17,.05,a)*1.4)*c.a,pow(1.-a,2.)*.55*c.a);}'})),6)})();
function strip(pts,w,col,a,silk){silk?COL.set(col):pure(col);const m=pts.length/3;let px=0,py=0;for(let i=0;i<m-1;i++){if(rib.n>=RN)return;const j=i*3,k=(i+1)*3,e=Math.min(m-1,i+2)*3;let nx=pts[k+1]-pts[j+1],ny=pts[j]-pts[k],l=Math.hypot(nx,ny)||1;if(!i){px=nx/l;py=ny/l}
   let qx=pts[e+1]-pts[j+1],qy=pts[j]-pts[e];l=Math.hypot(qx,qy)||1;qx/=l;qy/=l;const o=rib.n++,w0=Array.isArray(w)?lerp(w[0],w[1],i/(m-1)):w,w1=Array.isArray(w)?lerp(w[0],w[1],(i+1)/(m-1)):w;
   rib.p.set([pts[j]-px*w0,pts[j+1]-py*w0,pts[j+2],pts[j]+px*w0,pts[j+1]+py*w0,pts[j+2],pts[k]-qx*w1,pts[k+1]-qy*w1,pts[k+2],pts[k]+qx*w1,pts[k+1]+qy*w1,pts[k+2]],o*12);for(let v=0;v<4;v++)rib.c.set([COL.r,COL.g,COL.b,silk?2+a:a],o*16+v*4);px=qx;py=qy}}
// a bolt splits its middle again and again; branches leave it halfway. It is a new one twenty times a second
function bolt(ax,ay,bx,by,w,col,a=1,{z=.12,bend=.16,branch=2,deep=5}={}){let p=[ax,ay,z,bx,by,z],amp=Math.hypot(bx-ax,by-ay)*bend;for(let d=0;d<deep;d++){const q=[];for(let i=0;i<p.length-3;i+=3){q.push(p[i],p[i+1],p[i+2],(p[i]+p[i+3])/2+rs(-amp,amp),(p[i+1]+p[i+4])/2+rs(-amp,amp)*.5,z+rs(-amp,amp)*.5)}q.push(...p.slice(-3));p=q;amp*=.52}
  strip(p,[w,w*.7],col,a);for(let i=0;i<branch;i++){const j=Math.floor(rs(.15,.8)*(p.length/3-1))*3,L=Math.hypot(bx-ax,by-ay)*rs(.12,.34),an=Math.atan2(by-ay,bx-ax)+rs(.35,.9)*(rs(0,1)<.5?-1:1);bolt(p[j],p[j+1],p[j]+Math.cos(an)*L,p[j+1]+Math.sin(an)*L,w*.5,col,a*.7,{z,bend,branch:0,deep:3})}}
let seed=1;const rs=(a,b)=>{seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647)},flick=k=>{seed=(Math.floor(T*20)*7919+k*104729)%2147483646+1};

// ----- ghosts of a fighter: the same body and clothes, held in one moment of a move. Nothing is loaded twice
const shadeM=(c,dark)=>new THREE.ShaderMaterial({...GLOW,uniforms:{c:{value:new THREE.Color(c)},dark:{value:dark},a:{value:1}},vertexShader:ghostMat(c,1).vertexShader,
  fragmentShader:'uniform vec3 c;uniform float dark,a;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n+vec3(1e-5)),normalize(v)));gl_FragColor=vec4(c*(.05+pow(max(f,.0001),1.8)*1.5)*a,dark*a);}'});
const GHOSTS={clones:{dark:.86,clips:['Sword_Attack','MX_kick_side','MX_hook_rear'],n:4},cocoon:{dark:.7,clips:['MX_kick_side','MX_kick_hurricane'],n:4},quartet:{dark:.42,clips:['Sword_Attack','Sword_Regular_A'],n:8}},BLINK={ravenna:1,dt:1};
const bodies=new Set(); // every ghost there is
class Frozen extends THREE.Skeleton{update(){}} // keeps the bones it was given instead of following the fighter
function shades(f){const av=f.av;if(av.shades)return av.shades;const cfg=GHOSTS[f.ch.ult],src=[];av.wrap.traverse(o=>{if(o.isSkinnedMesh&&/^mp_(body|kit)/.test(o.name)||o.isSkinnedMesh&&o.name==='mp_beard'&&0)src.push(o)});
  const sks=[...new Set(src.map(o=>o.skeleton))],snap=()=>new Map(sks.map(s=>{const z=new Frozen(s.bones,s.boneInverses);z.boneMatrices=s.boneMatrices.slice();z.computeBoneTexture();return[s,z]})),
   body=(mat,pose)=>{const g=new THREE.Group();g.matrixAutoUpdate=false;g.visible=false;for(const o of src){const m=new THREE.SkinnedMesh(o.geometry,mat);m.bind(pose.get(o.skeleton),o.bindMatrix);m.bindMode='detached';m.bindMatrixInverse.identity();m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=4;g.add(m)}scene.add(g);bodies.add(g);return g};
  const out=av.shades={sks,ghosts:[],trail:[],ti:0,last:0};
  if(cfg){av.wrap.updateMatrixWorld(true);out.home=new THREE.Matrix4().copy(av.wrap.matrixWorld).invert();const poses=cfg.clips.filter(n=>av.clips[n]).map(n=>{const mx=new THREE.AnimationMixer(av.mixer.getRoot());mx.clipAction(av.clips[n]).play();mx.setTime(Math.min(IMPACT[n]??av.clips[n].duration*.42,av.clips[n].duration*.9));av.wrap.updateMatrixWorld(true);sks.forEach(s=>s.update());const p=snap();mx.stopAllAction();return p});
    av.wrap.updateMatrixWorld(true);sks.forEach(s=>s.update());if(poses.length)for(let i=0;i<cfg.n;i++)out.ghosts.push(body(shadeM(f.ch.accent,cfg.dark),poses[i%poses.length]))}
  if(src.length)for(let i=0;i<4;i++){const pose=snap();out.trail.push({g:body(shadeM(f.ch.accent,f.ch.id==='ravenna'?.6:.05),pose),pose,t:1})}
  return out}
function ghostAt(f,i,x,y,z,dir,a){const h=f.av.shades,g=h?.ghosts[i];if(!g)return;g.visible=true;g.matrix.compose(P.set(x,y,z),QT.setFromEuler(E3.set(0,dir*PI/2,0)),S.set(1,1,1)).multiply(h.home);g.matrixWorldNeedsUpdate=true;g.children[0].material.uniforms.a.value=a}
let film=false; // during a finisher no outlines are left behind
// a dash, on the ground or in the air, leaves the fighter's own outline behind, fading
function trails(f){const h=f.av?.shades;if(!h)return;for(const g of h.ghosts)g.visible=false;if(!h.trail.length)return;const m=f.mv,on=f.adT>0||f.state==='attack'&&(m?.dash||m?.fdash||m?.sp&&BLINK[f.ch.id])&&f.mt>=m.s-3&&f.mt<m.s+m.a+2;
  if(on&&DT>0&&T-h.last>.05){h.last=T;const s=h.trail[h.ti++%4];for(const[k,z]of s.pose){z.boneMatrices.set(k.boneMatrices);z.boneTexture.needsUpdate=true}s.t=0}
  for(const s of h.trail){s.t+=DT/.3;if(film)s.t=9;s.g.visible=s.t<1&&!xray();if(s.g.visible)s.g.children[0].material.uniforms.a.value=.75*(1-s.t)**1.5}}

// ----- what each power looks like
const hand=(f,s='Right')=>f.av.B[s+'Hand'].getWorldPosition(A),seen={}; // seen: the last place each fighter's ground wave broke the floor
const RISE=(p,g)=>{const k=p.o.pi+g+Math.sign(p.vx),l=seen[k];if(l&&T-l.t<.2&&Math.abs(p.x-l.x)<24)return 0;seen[k]={x:p.x,t:T};return 1};
const once=(p,k,wait=.4)=>{k+=p.o.pi+'/'+p.vi;if(T-(seen[k]?.t??-9)<wait)return 0;seen[k]={t:T};return 1};
const LOOK={
 fire(p,x,y,c){hold(2,x,y,.15,.42,'#ff7a1a',.9);emit(95,()=>cloud(1,x+R(-.08,.08),y+R(-.08,.08),R(0,.25),R(.26,.42),R(.22,.42),c,.95,p.vx*.12,R(.2,1.1),1.15));
  const w=Math.sin(T*15)*.5,d=Math.sign(p.vx);for(const s of[-1,1]){const pts=[];for(let i=0;i<=7;i++){const u=i/7;pts.push(x-d*u*.95,y+s*Math.sin(u*2.4)*(.42+w*.22)*(.55+.45*u),.1)}strip(pts,[.2,.02],c,.75)}}, // two beating wings: it is a phoenix
 meteor(p,x,y,c){piece('meteor',x,y,.05,.3,.3,.3,T*5,T*3,0);hold(1,x,y-.05,.32,.5,'#ff5a14',.75,(T*2)%.45);hold(2,x,y,.3,.6,'#ff5a14',.35);emit(84,()=>cloud(1,x+R(-.18,.18),y+R(0,.35),R(-.1,.35),R(.32,.6),R(.3,.55),c,1,R(-.5,.5),R(1.5,4),1.2));emit(16,()=>cloud(0,x+R(-.2,.2),y+.6,R(-.4,0),R(.4,.7),R(.6,1),'#2c211d',.5,R(-.4,.4),R(.6,1.6),1.9))},
 shock(p,x,y,c){if(!RISE(p,'s'))return;const cr=p.o.ch.id==='jamuni'||p.o.ch.id==='viridia';for(let i=0;i<3;i++)spike(cr?'crystal':'rock',x+R(-.16,.16),(cr?.75:.6)*R(.6,1.15)*(i?.65:1));if(!cr)hold(1,x,.12,.2,.5,c,.8)},
 quake(p,x,y,c){if(!once(p,'q',1))return;const cx=wx(p.o.x);for(let i=0;i<46*(.5+.5*Q);i++){const u=(i%2?1:-1)*(1.1+i*.13);spike('rock',cx+u,R(.45,1.05)*(1+(i%5===0)*.5),Math.abs(u)*.035,.55)}},
 bolt(p,x,y,c){flick(1);const d=Math.sign(p.vx);piece('blade',x,y,.15,1.5,2.4,1.5,0,0,-d*PI/2,'#dff6ff',1.6);hold(2,x+d*.5,y,.2,.34,c,.9);for(let i=0;i<3;i++)bolt(x-d*1.9,y+rs(-.18,.18),x+d*.8,y+rs(-.1,.1),.07,c,.9,{bend:.09,branch:1})},
 column(p,x,y,c){flick(p.x|0);const top=7.5,k=Math.min(1,p.life/7);beam(x,0,x,top,.7,c,.4*k,{rough:.6,open:.01});bolt(x+rs(-.6,.6),top,x,0,.2,c,k,{bend:.09,branch:4});bolt(x+rs(-.9,.9),top,x+rs(-.1,.1),0,.1,c,k*.8,{bend:.12});for(const s of[-1,1])bolt(x,.05,x+s*rs(.7,1.6),.06,.06,c,k,{bend:.12,branch:0,deep:4})},
 thunder(p,x,y,c){flick(p.big*31+7);const B=p.big,full=B>1?16:B?14:10,k=Math.min(1,p.life/full*1.7),top=7.5;beam(x,0,x,top,(B>1?1.5:B?1.1:.5)*(.5+.5*k),c,.5*k,{rough:.7,open:.01});const tx=x+rs(-.8,.8);bolt(tx,top,x,0,(B>1?.36:B?.28:.13),c,k,{bend:.08,branch:B?5:2});if(B)for(let i=0;i<2;i++)bolt(tx+rs(-.6,.6),top,x+rs(-.2,.2),0,.12,c,k*.8,{bend:.13});for(const s of[-1,1])for(let i=0;i<(B>1?3:1);i++)bolt(x,.06,x+s*rs(.8,B>1?4.5:1.6),rs(.03,.3),.07,c,k,{bend:.07,branch:0})},
 hammer(p,x,y,c){flick(3);hold(2,x,y,.05,.62,c,.55);for(let i=0;i<3;i++)bolt(x,y,x+rs(-.6,.6),y+rs(-.6,.6),.05,c,.9,{branch:0,deep:4});const w=p.o.av.extra.weapon;if(w&&p.o.state!=='ult'){w.position.set(x,y,.15);w.quaternion.setFromEuler(E3.set(0,0,-p.dir*T*24));w.updateMatrixWorld()}},
 beam(p,x,y,c){if(p.eye||p.volt)return;const f=p.o,on=f.ult!==0&&f.ch.ult==='corebeam',x0=wx(p.x0),d=p.dir,k=Math.min(1,p.life/10);beam(x0,y,x0+d*18,y,(on?.72:.5)*k*(1+.06*Math.sin(T*50)),c,1,{rough:on?1:.22,open:on?.5:1.4});hold(2,x0+d*.05,y,.25,(on?.75:.5)*k,c,.9);
  emit(on?34:16,()=>{const u=R(.6,9);cloud(on?1:2,x0+d*u,y+R(-.35,.35),.2,R(.1,.3),R(.2,.4),c,.7,d*5,R(-1,1),1)})},
 prism(p,x,y,c){const f=p.o;hand(f,'Left');const fx=A.x,fy=A.y,d=p.dir,a=prismAim(f),k=Math.min(1,p.life/10);beam(fx,fy,fx+d*Math.cos(a)*18,fy-Math.sin(a)*18,.62*k,'#ffffff',1,{rough:.18,prism:1,open:1.3});hold(2,fx,fy,.25,.7*k,'#cdb4ff',1);
  emit(26,()=>{const u=R(.5,8);cloud(2,fx+d*u,fy-Math.sin(a)*u+R(-.45,.45),.25,R(.08,.2),R(.2,.45),['#ff5a5a','#ffd04a','#5aff8a','#5ab4ff','#c86aff'][Math.random()*5|0],.9,d*4,R(-1.4,1.4),1)})},
 slam(p,x,y,c){const f=p.o,k=p.life/8;if(!p.heavy)beam(x,0,x,5,.42*k+.08,c,k,{rough:.5,open:.01,far:1});if(p.heavy){if(once(p,'h',.25))for(let i=0;i<8;i++){const sd=i%2?1:-1,q=R(.25,1.15);spikes.push({k:'rock',x:x+sd*q,h:R(.42,.72)*(1.25-q*.5),t:-q*.05,stay:.55,z:R(-.5,.35),a:-sd*R(.55,1.05),r:R(0,6),w:R(1.7,2.6)})}}
  else if(once(p,'m'+(p.off||0)+(p.x/60|0),.25)&&f.ch.id!=='dt'){for(let i=0;i<9;i++)spike(f.ch.id==='brakka'?'rock':'rock',x+R(-.9,.9),R(.35,.85),R(0,.05),.3)}},
 hexburst(p,x,y,c){const k=p.life/22;beam(x,0,x,5.6,.9*k+.1,c,k,{rough:.8,open:.01,far:1});for(let i=0;i<7;i++){const a=T*3+i*.9,h=(1-k)*3.2+i*.22;piece('blade',x+Math.cos(a)*.75,h,Math.sin(a)*.5,1.7,.6,1.7,0,a,0,c,1.5)}},
 hex(p,x,y,c){const a=T*3;piece('blade',x,y,.1,2.6,.55,2.6,.3,a,.2,c,1.3);hold(2,x,y,.05,.52,c,.85);emit(30,()=>cloud(2,x+R(-.12,.12),y+R(-.12,.12),.1,R(.08,.18),R(.25,.5),c,.7,-p.vx*.1,R(-.3,.3),1))},
 hexbolt(p,x,y,c){const an=Math.atan2(-p.vy,p.vx);piece('blade',x,y,.1,1.7,.75,1.7,0,0,an-PI/2,c,1.4);hold(2,x,y,.05,.3,c,.8);strip([x,y,.05,x-p.vx*.035,y+p.vy*.035,.05,x-p.vx*.07,y+p.vy*.07,.05],[.13,.01],c,.7)},
 dagger(p,x,y,c){const an=Math.atan2(-p.vy,p.vx);piece('blade',x,y,.12,1.35,.8,1.35,0,0,an-PI/2,'#d8ffe6',1.3);hold(2,x,y,.05,.2,c,.7);strip([x,y,.05,x-p.vx*.04,y+p.vy*.04,.05,x-p.vx*.08,y+p.vy*.08,.05],[.1,.01],c,.9)},
 missile(p,x,y,c){const an=Math.atan2(-p.vy,p.vx),bx=x-Math.cos(an)*.24,by=y-Math.sin(an)*.24;piece('missile',x,y,.12,1.25,1.25,1.25,0,0,an-PI/2,'#ffffff');hold(1,bx,by,.12,.2,'#ff8a2a',1,(T*3)%.5);emit(38,()=>cloud(0,bx,by,R(0,.2),R(.09,.16),R(.35,.7),'#a8a6a6',.42,R(-.2,.2),R(.05,.4),2.3))},
 pulse(p,x,y,c){const d=Math.sign(p.vx),kes=p.o.ch.id==='kestrel';hold(2,x,y,.12,kes?.36:.5,c,1);if(kes)for(let i=0;i<3;i++)hold(3,x-d*(i*.24-.05),y,.12,.36-i*.06,c,.9-i*.26,T%1,d<0?PI:0);else if(p.o.ch.id==='mohan')for(let i=0;i<6;i++){const a=T*4+i*PI/3;strip([x+Math.cos(a)*.16,y+Math.sin(a)*.16,.1,x+Math.cos(a)*.62,y+Math.sin(a)*.62,.1],[.06,.005],c,.9)}
  strip([x,y,.05,x-d*.7,y,.05,x-d*1.5,y,.05],[.2,.01],c,.7)},
 cleave(p,x,y,c){const d=p.dir;for(let i=0;i<3;i++)hold(3,x-d*(i*.42-.1),y,.2-i*.05,1.35-i*.16,i?c:'#ffffff',1-i*.32,T%1,d<0?PI:0);strip([x,y,.05,x-d*3,y,.05,x-d*6,y,.05],[.09,.005],c,.7);emit(40,()=>cloud(0,x-d*R(0,.6),.15,R(-.3,.3),R(.3,.5),R(.4,.8),'#8f8881',.35,d*2,R(.5,1.5),1.8))},
 slash(p,x,y,c,k){const d=Math.sign(p.vx);ghostAt(p.o,k,x,0,(k%3-1)*.16,d,1);hold(3,x+d*.35,1.05,.3,.95,c,.95,T%1,d<0?PI:0);emit(34,()=>cloud(0,x-d*R(0,.4),R(.1,1.6),R(-.2,.2),R(.3,.55),R(.35,.6),'#1c0f33',.62,-d*1.5,R(-.1,.5),1.5))},
 swing(p,x,y,c,k){const d=Math.sign(p.vx),h=.35+.0000022*(p.x-W/2)**2;ghostAt(p.o,k,x,h,(k%3-1)*.14,d,1);strip([x+d*.05,h+1.55,.1,x+d*.8,h+4,.05,x+d*1.6,9,0],.018,'#fff8dc',1,1);hold(3,x+d*.4,h+.95,.3,.7,c,.8,T%1,d<0?PI:0)},
 silk(p,x,y,c){hand(p.o);const ax=A.x,ay=A.y,pts=[];for(let i=0;i<=8;i++){const u=i/8;pts.push(lerp(ax,x,u),lerp(ay,y,u)-Math.sin(u*PI)*.1+Math.sin(u*14-T*30)*.03,.1)}strip(pts,.02,'#fff8dc',1,1);for(let k=0;k<4;k++){const a=k*PI/4+T*6;strip([x-Math.cos(a)*.24,y-Math.sin(a)*.24,.1,x,y,.12,x+Math.cos(a)*.24,y+Math.sin(a)*.24,.1],.014,'#fff8dc',1,1)}hold(2,x,y,.05,.3,c,.4)},
 cocoon(p){const o=prey(p),k=Math.min(1,p.age/22),s=o.ch.scale,X0=wx(o.x),Y0=wy(o.y);for(let i=0;i<13;i++){if(i>13*k)break;const h=(.2+i*.115)*s,r=(.27+.09*Math.sin(i*1.7))*s,ph=i*2.1,pts=[];for(let j=0;j<=10;j++){const a=ph+j/10*PI*1.9;pts.push(X0+Math.cos(a)*r,Y0+h+Math.sin(a+i)*.07,Math.sin(a)*r)}strip(pts,.02,'#fff8dc',1,1)}
  for(let i=0;i<8;i++){const a=.35+i*.36,l=5.5*k;strip([X0+Math.cos(a)*.25,Y0+1.05*s+Math.sin(a)*.3,0,X0+Math.cos(a)*l,Y0+1.05*s+(i%2?1:.9)*Math.sin(a)*l-(i%3===0?.3:0),-.2],.011,'#fff8dc',.85,1)}},
 smog(p,x,y,c){const full=p.n?1:0;emit(full?46:60,()=>cloud(0,x+R(-.75,.75)*(full?1:.3),(full?R(.15,2.1):y+R(-.25,.25)),R(-.7,.5),R(.55,.95)*(full?1:.55),R(.8,1.5),['#1d5c2a','#2f8a3e','#4a9a44','#79b85a'][Math.random()*4|0],.62,p.vx*.04+R(-.4,.4),R(.1,.6),1.5));if(full&&Math.random()<DT*5)hold(2,x+R(-.6,.6),R(.4,1.8),0,R(.4,.8),'#9dff6a',.7)},
 smogburst(p,x,y){if(once(p,'b',.6))for(let i=0;i<26*(.5+.5*Q);i++){const a=i*.62,v=R(2,6);cloud(0,x+Math.cos(a)*.4,1.1+Math.sin(a)*.5,R(-.5,.5),R(.5,.9),R(.7,1.3),i%3?'#2f8a3e':'#8fc860',.6,Math.cos(a)*v,Math.sin(a)*v*.7+.6,2.1)}hold(2,x,1.2,.3,2.2*(1-p.life/14)+.4,'#8fff7a',p.life/14)},
};
const SOLO_KINDS=new Set(['slash','swing']);
function tick(g,dt,t){DT=dt;T+=dt;Q=gfxQ().parts;bi=0;rib.n=0;for(const k in KIT){KIT[k].count=0;KIT[k].visible=false}for(const b of beams)b.visible=false;let k=0;
  film=g.phase==='finish'||g.phase==='fatal'||g.fk>=0;for(const f of g.F){trails(f)}
  if(!xray()&&!(g.fk>=0))for(const p of g.proj){if(!p.o?.av)continue;const early=p.kind==='slam'&&p.o.ch.id==='dt'&&p.delay<=9;if(early){const s=p.off<0||p.off===0&&p.life%2?-1:1;ghostAt(p.o,k%8,wx(p.x+s*95),0,.1*(k%3),-s,p.delay>0?1-p.delay/10:1.5);if(p.delay<=0)hold(3,wx(p.x+s*30),1.1,.35,.95,p.col,p.life/8,T%1,s>0?PI:0);k++}
    if(p.delay>0&&(p.kind==='beam'||p.kind==='prism')&&!p.eye&&!p.volt){const k=1-p.delay/20,pr=p.kind==='prism';if(pr)hand(p.o,'Left');const x=pr?A.x:wx(p.x0),y=pr?A.y:wy(p.y);hold(2,x,y,.3,.15+k*.6,pr?'#a070ff':p.col,1);if(pr)for(let i=0;i<7;i++){const a=T*7+i*.9,r=.85*(1-k);hold(2,x+Math.cos(a)*r,y+Math.sin(a)*r,.3,.13,['#ff3b3b','#ff9a2e','#ffe23b','#3bff6a','#3bc8ff','#5a6bff','#c43bff'][i],1)}} // the light gathers first
    if(p.delay>0||!LOOK[p.kind])continue;if(SOLO_KINDS.has(p.kind)&&(p.x<-60||p.x>W+60||k>=(Q<.5?2:4)))continue;LOOK[p.kind](p,wx(p.x),wy(p.y),p.col,k);if(SOLO_KINDS.has(p.kind))k++}
  finish()}
function finish(){drawSpikes();drawClouds();for(const k in KIT){const m=KIT[k];m.visible=m.count>0;if(m.visible){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
  const g=ribbons.geometry;ribbons.visible=rib.n>0;g.setDrawRange(0,rib.n*6);if(rib.n)for(const[a,z]of[['position',12],['aC',16]]){const q=g.attributes[a];q.updateRange.count=rib.n*z;q.needsUpdate=true}}
function clear(){for(const c of cl3)c.on=0;spikes.length=0;held.length=0;rib.n=0;for(const m of[clouds,ribbons,...beams,...Object.values(KIT),...bodies])m.visible=false;for(const k in seen)delete seen[k]}
// shown once behind the loading screen, so that the first special does not wait for its shaders
function warm(fs){T+=.1;DT=.016;Q=1;bi=0;for(const k in KIT){KIT[k].count=0;piece(k,0,1,0,.1,.1,.1,0,0,0,'#ffffff')}for(let k=0;k<4;k++)hold(k,0,1,0,.1,'#ffffff',1);beam(0,0,0,1,.1,'#ffffff',1);strip([0,0,0,0,1,0],.05,'#ffffff',1);for(const f of fs)if(f.av)shades(f);for(const q of bodies)q.visible=true;finish()}
function drop(av){const h=av.shades;if(!h)return;av.shades=null;for(const g of[...h.ghosts,...h.trail.map(s=>s.g)]){bodies.delete(g);g.parent?.remove(g);g.children[0]?.material.dispose();for(const m of g.children)m.skeleton.dispose()}}
return{tick,clear,warm,drop,has:k=>k in LOOK}};
