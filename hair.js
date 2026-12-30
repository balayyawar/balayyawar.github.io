// Hair physics. Every hairstyle is a few hundred guide strands of six points, and hairGeo in game.js grows the visible hair along them.
// drape(): once per champion, lets the combed strands fall under gravity until they rest on the skull, collar and shoulders. That is the shape the hair returns to.
// tick(): each frame every strand is a small hanging chain: it lags behind the head, swings, falls when the head tilts and slides over head and shoulders.
// Only the picture uses this. Nothing here touches the fight, so online play stays in step.
window.makeHair=THREE=>{
  const N=24,V3=THREE.Vector3,M4=THREE.Matrix4;
  // hold: how far from the root a hairstyle keeps its shape (metres). fall: how much of the rest gives in to gravity
  const STYLE={dhamaka:{hold:9,fall:0},ember:{hold:9,fall:0,long:.2},dt:{hold:.055,fall:.95},kade:{hold:.10,fall:.5},brakka:{hold:.07,fall:.7},ravenna:{hold:.05,fall:0},viridia:{hold:.06,fall:0},mohan:{hold:.07,fall:.4}},PLAIN={hold:.055,fall:.95};
  const styleOf=(id,len)=>{const s=STYLE[id]||PLAIN;return s.long&&len>s.long?{hold:.05,fall:.6,arch:.8}:s};
  // a surface as seen from a point inside it: how far it reaches in every direction (an octahedral map, so a look-up needs no trigonometry)
  function shell(c,rmax,parts){const r=new Float32Array(N*N),all=Array.from({length:N*N},()=>[]);
    for(const[g,bones]of parts){const P=g.attributes.position.array,I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array;for(let i=0,n=P.length/3;i<n;i++){let b=0;for(let k=1;k<4;k++)if(W[i*4+k]>W[i*4+b])b=k;if(!bones.has(I[i*4+b]))continue;
      const x=P[i*3]-c[0],y=P[i*3+1]-c[1],z=P[i*3+2]-c[2],d=Math.hypot(x,y,z);if(d>rmax||d<.01)continue;const[u,v]=uv(x,y,z),k=Math.round(v)*N+Math.round(u);all[k].push(d)}}
    all.forEach((a,k)=>{if(a.length){a.sort((x,y)=>x-y);r[k]=a[Math.floor((a.length-1)*.8)]}});
    for(let q=0;q<N;q++){const o=r.slice();let left=0;for(let v=0;v<N;v++)for(let u=0;u<N;u++){if(o[v*N+u])continue;let s=0,m=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=u+a,y=v+b;if(x>=0&&y>=0&&x<N&&y<N&&o[y*N+x]){s+=o[y*N+x];m++}}if(m)r[v*N+u]=s/m;else left++}if(!left)break}
    for(let q=0;q<2;q++){const o=r.slice();for(let v=0;v<N;v++)for(let u=0;u<N;u++){let s=0,m=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const a=u+x,b=v+y;if(a<0||b<0||a>=N||b>=N)continue;const w=(2-Math.abs(x))*(2-Math.abs(y));s+=o[b*N+a]*w;m+=w}r[v*N+u]=s/m}}
    // directions no point fell into
    return{c,r,max:Math.max(...r)}}
  const _uv=[0,0];
  function uv(x,y,z){const a=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;let u=x/a,v=z/a;if(y<0){const t=u;u=(1-Math.abs(v))*(t<0?-1:1);v=(1-Math.abs(t))*(v<0?-1:1)}_uv[0]=(u*.5+.5)*(N-1);_uv[1]=(v*.5+.5)*(N-1);return _uv}
  function reach(S,x,y,z){const q=uv(x,y,z),u=Math.min(q[0]|0,N-2),v=Math.min(q[1]|0,N-2),a=q[0]-u,b=q[1]-v,k=v*N+u,r=S.r;return(r[k]*(1-a)+r[k+1]*a)*(1-b)+(r[k+N]*(1-a)+r[k+N+1]*a)*b}
  const _p=new Float64Array(3); // the point being moved
  const depth=(S,x,y,z)=>{x-=S.c[0];y-=S.c[1];z-=S.c[2];return Math.hypot(x,y,z)-reach(S,x,y,z)};
  function push(S,gap){const x=_p[0]-S.c[0],y=_p[1]-S.c[1],z=_p[2]-S.c[2],d2=x*x+y*y+z*z,m=S.max+gap;if(d2>m*m||d2<1e-6)return false;const d=Math.sqrt(d2),r=reach(S,x,y,z)+gap;if(d>=r)return false;const k=r/d;_p[0]=S.c[0]+x*k;_p[1]=S.c[1]+y*k;_p[2]=S.c[2]+z*k;return true}
  // names: the skeleton's bone names in order; heads: where each joint sits; body, kit: the meshes the hair may rest on
  function shells(names,heads,body,kit){const at=q=>new Set(q.map(n=>names.indexOf(n))),h=heads.Head,ch=heads.spine_03,ar=heads.upperarm_l;
    return{head:shell([0,h[1]+.085,h[2]+.012],.2,[[body,at(['Head'])]]),chest:shell([0,ar[1]-.10,ch[2]],.29,[[body,at(['spine_03','neck_01','clavicle_l','clavicle_r','upperarm_l','upperarm_r'])],...(kit?[[kit,at(['spine_03','neck_01','clavicle_l','clavicle_r','upperarm_l','upperarm_r'])]]:[])])}}
  const rand=g=>{const s=Math.sin(g*127.1+3.7)*43758.5453;return s-Math.floor(s)},gapOf=g=>.007+.008*rand(g);
  function drape(id,C,U,n,S){const O=new Float32Array(C),o=new V3(),d=new V3(),last=new V3(),a=new V3(),T=new V3();
    for(let g=0;g<n;g++){const at=i=>(g*6+i)*3;let len=0;for(let i=1;i<6;i++)len+=Math.hypot(C[at(i)]-C[at(i-1)],C[at(i)+1]-C[at(i-1)+1],C[at(i)+2]-C[at(i-1)+2]);const st=styleOf(id,len),gap=gapOf(g);let arc=0;
      if(st.fall)for(let i=1;i<6;i++){const j=at(i),q=at(i-1);o.set(C[j]-C[q],C[j+1]-C[q+1],C[j+2]-C[q+2]);const L=o.length()||1e-4;arc+=L;o.divideScalar(L);if(i===1){last.copy(o);continue}
        const b=st.fall*(1-Math.exp(-((arc/Math.min(st.hold,len*.32))**1.5)));a.set(O[q],O[q+1],O[q+2]);d.copy(o).multiplyScalar(1-b).addScaledVector(last,.35);d.y-=b;
        {const x=a.x-S.head.c[0],z=a.z-S.head.c[2],r=Math.hypot(x,z)||1,k=.55*b*Math.min(1,r/.07);d.x-=x/r*k;d.z-=z/r*k}d.normalize(); // hair lies in against the head and nape, not straight down from where it leaves the skull
        for(let k=0;k<4;k++){_p[0]=a.x+d.x*L;_p[1]=a.y+d.y*L;_p[2]=a.z+d.z*L;const h=push(S.head,gap),c=push(S.chest,gap);if(!h&&!c)break;d.set(_p[0]-a.x,_p[1]-a.y,_p[2]-a.z).normalize()}
        for(let k=0;k<6&&d.dot(last)<(st.arch||.5);k++)d.addScaledVector(last,st.arch?.35:.6).normalize();
        O[j]=a.x+d.x*L;O[j+1]=a.y+d.y*L;O[j+2]=a.z+d.z*L;last.copy(d)}
      if(st.fall)for(let i=0;i<6;i++){const j=at(i),p=at(Math.max(0,i-1)),q=at(Math.min(5,i+1));T.set(O[q]-O[p],O[q+1]-O[p+1],O[q+2]-O[p+2]).normalize();o.set(O[j]-S.head.c[0],Math.max(0,O[j+1]-S.head.c[1]),O[j+2]-S.head.c[2]);o.addScaledVector(T,-o.dot(T));if(o.lengthSq()<1e-5)continue;o.normalize();U[j]=o.x;U[j+1]=o.y;U[j+2]=o.z}} // which side of each strand faces out
    return O}
  // one hairstyle on one fighter
  function strands(id,C,n,S,bones){const t=new THREE.DataTexture(new Float32Array(n*6*4),n,6,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;const L=new Float32Array(n*6),K=new Float32Array(n*6),D=t.image.data;
    for(let g=0;g<n;g++){let arc=0;const len=[0];for(let i=1;i<6;i++){const j=(g*6+i)*3;L[g*6+i]=Math.hypot(C[j]-C[j-3],C[j+1]-C[j-2],C[j+2]-C[j-1]);len.push(L[g*6+i])}const st=styleOf(id,len.reduce((a,b)=>a+b)),h=st.hold>1?.6:st.hold;for(let i=1;i<6;i++){arc+=len[i];K[g*6+i]=850*Math.exp(-arc/h)+36}
      for(let i=0;i<6;i++)D[(i*n+g)*4+3]=L[g*6+Math.min(5,i+1)]}
    const GH=new Float32Array(n*6),GC=new Float32Array(n*6);for(let k=0;k<n*6;k++){const g=gapOf(k/6|0)*.8,p=[C[k*3],C[k*3+1],C[k*3+2]];GH[k]=Math.min(g,depth(S.head,...p));GC[k]=Math.min(g,depth(S.chest,...p))}
    const T=new Float32Array(n*18);for(let k=0;k<n*6;k++){if(k%6===0)continue;const j=k*3,l=L[k]||1e-4,a=[0,1,2].map(q=>C[j+q]-C[j-3+q]),y=a[1]/l;for(let q=0;q<3;q++)T[j+q]=a[q]+9.8*((q===1?1:0)-y*a[q]/l)/K[k]} // the pull along the strand is only tension, so it is left out
    return{tex:t,C,T,n,L,K,S,GH,GC,bones,d:new Float32Array(n*18),w:new Float32Array(n*18),on:0,sign:0,at:new V3(),v:new V3(),a:new V3()}}
  const M=new M4(),MI=new M4(),B=new M4(),BI=new M4(),_a=new V3(),_v=new V3();
  // each segment is a small pendulum: it swings towards where its own shape, gravity, the wind of moving and the head's jolts would point it, slower towards the tip.
  // A segment may bend only so far away from the one before it, so hair can never fold up or tangle, and neighbours move together
  function tick(H,dt,time){const{C,T,n,L,K,S,GH,GC,d,w,bones,tex}=H,D=tex.image.data;
    bones.head.updateWorldMatrix(true,false);bones.chest.updateWorldMatrix(true,false);M.multiplyMatrices(bones.head.matrixWorld,bones.headInv);const det=M.determinant(),s=Math.cbrt(Math.abs(det));if(s<.05)return;const m=M.elements;
    _a.set(S.head.c[0],S.head.c[1],S.head.c[2]).applyMatrix4(M);const jump=!H.on||Math.sign(det)!==H.sign||_a.distanceTo(H.at)>.7;if(jump){H.on=1;H.sign=Math.sign(det);H.at.copy(_a);H.v.set(0,0,0);H.a.set(0,0,0)}
    if(jump)for(let g=0;g<n;g++)for(let i=1;i<6;i++){const k=(g*6+i)*3,a=C[k]-C[k-3],y=C[k+1]-C[k-2],c=C[k+2]-C[k-1],l=1/((L[g*6+i]||1e-4)*s);d[k]=(m[0]*a+m[4]*y+m[8]*c)*l;d[k+1]=(m[1]*a+m[5]*y+m[9]*c)*l;d[k+2]=(m[2]*a+m[6]*y+m[10]*c)*l;w[k]=w[k+1]=w[k+2]=0}
    if(!(dt>0))return;dt=Math.min(dt,.034);
    _v.copy(_a).sub(H.at).divideScalar(dt*s).clampLength(0,6);H.at.copy(_a);_a.copy(_v).sub(H.v).divideScalar(dt).clampLength(0,40);H.a.lerp(_a,1-Math.exp(-22*dt));H.v.lerp(_v,1-Math.exp(-30*dt));
    MI.copy(M).invert();B.multiplyMatrices(bones.chest.matrixWorld,bones.chestInv);BI.copy(B).invert();const e=MI.elements,b=B.elements,q=BI.elements,fx=-H.a.x*.35-H.v.x*1.7,fy=-9.8-H.a.y*.35-H.v.y*1.7,fz=-H.a.z*.35-H.v.z*1.7;
    for(let g=0;g<n;g++){const r=g*18,wx=Math.sin(time*1.3+C[r]*9+C[r+1]*5)*.5,wz=Math.cos(time*1.1+C[r+2]*9)*.5;let k=r+3,X=m[0]*C[k]+m[4]*C[k+1]+m[8]*C[k+2]+m[12],Y=m[1]*C[k]+m[5]*C[k+1]+m[9]*C[k+2]+m[13],Z=m[2]*C[k]+m[6]*C[k+1]+m[10]*C[k+2]+m[14],ex=0,ey=0,ez=0;
      for(let i=2;i<6;i++){k=r+i*3;const j=g*6+i,kk=K[j]/s,l=L[j]*s||1e-5,om=30-4.2*i,ta=T[k],tb=T[k+1],tc=T[k+2];
        let ax=(m[0]*ta+m[4]*tb+m[8]*tc)*kk+fx+wx,ay=(m[1]*ta+m[5]*tb+m[9]*tc)*kk+fy,az=(m[2]*ta+m[6]*tb+m[10]*tc)*kk+fz+wz;const al=1/(Math.sqrt(ax*ax+ay*ay+az*az)||1);ax*=al;ay*=al;az*=al;
        const f=om*om*dt,c=1/(1+1.3*om*dt+f*dt);let vx=(w[k]+(ax-d[k])*f)*c,vy=(w[k+1]+(ay-d[k+1])*f)*c,vz=(w[k+2]+(az-d[k+2])*f)*c,nx=d[k]+vx*dt,ny=d[k+1]+vy*dt,nz=d[k+2]+vz*dt; // solved for the end of the step, so any frame rate is stable
        const a=C[k]-C[k-3],y=C[k+1]-C[k-2],o=C[k+2]-C[k-1],rl=1/l,rx=(m[0]*a+m[4]*y+m[8]*o)*rl,ry=(m[1]*a+m[5]*y+m[9]*o)*rl,rz=(m[2]*a+m[6]*y+m[10]*o)*rl; // its resting direction
        let gx=nx-rx-ex,gy=ny-ry-ey,gz=nz-rz-ez;const gl=Math.sqrt(gx*gx+gy*gy+gz*gz);if(gl>.42){const u=.42/gl;nx=rx+ex+gx*u;ny=ry+ey+gy*u;nz=rz+ez+gz*u}
        const nl=l/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);let x=X+nx*nl,yy=Y+ny*nl,z=Z+nz*nl;
        _p[0]=q[0]*x+q[4]*yy+q[8]*z+q[12];_p[1]=q[1]*x+q[5]*yy+q[9]*z+q[13];_p[2]=q[2]*x+q[6]*yy+q[10]*z+q[14];
        if(push(S.chest,GC[j])){x=b[0]*_p[0]+b[4]*_p[1]+b[8]*_p[2]+b[12];yy=b[1]*_p[0]+b[5]*_p[1]+b[9]*_p[2]+b[13];z=b[2]*_p[0]+b[6]*_p[1]+b[10]*_p[2]+b[14]}
        _p[0]=e[0]*x+e[4]*yy+e[8]*z+e[12];_p[1]=e[1]*x+e[5]*yy+e[9]*z+e[13];_p[2]=e[2]*x+e[6]*yy+e[10]*z+e[14];
        if(push(S.head,GH[j])){x=m[0]*_p[0]+m[4]*_p[1]+m[8]*_p[2]+m[12];yy=m[1]*_p[0]+m[5]*_p[1]+m[9]*_p[2]+m[13];z=m[2]*_p[0]+m[6]*_p[1]+m[10]*_p[2]+m[14]}
        nx=x-X;ny=yy-Y;nz=z-Z;const u=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=u;ny*=u;nz*=u;w[k]=(nx-d[k])/dt;w[k+1]=(ny-d[k+1])/dt;w[k+2]=(nz-d[k+2])/dt;d[k]=nx;d[k+1]=ny;d[k+2]=nz;ex=nx-rx;ey=ny-ry;ez=nz-rz;
        X+=nx*l;Y+=ny*l;Z+=nz*l;const h=(i*n+g)*4;D[h]=e[0]*X+e[4]*Y+e[8]*Z+e[12]-C[k];D[h+1]=e[1]*X+e[5]*Y+e[9]*Z+e[13]-C[k+1];D[h+2]=e[2]*X+e[6]*Y+e[10]*Z+e[14]-C[k+2]}}
    tex.needsUpdate=true}
  return{shells,drape,strands,tick}};
