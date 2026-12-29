// Weapon swings made for this game: each cut is a short list of key poses (body, hands, blade), turned into a normal animation clip for each champion's own skeleton.
// Hands are placed from the shoulders in arm lengths, so long and short arms reach the same shape. The blade has its own path, and the wrist only follows it as far as a wrist can.
// Model space: +z towards the rival, +y up, -x the right hand's side. Only the picture: the frame data in game.js decides every hit.
window.makeSwings=THREE=>{
  const V=THREE.Vector3,Q=THREE.Quaternion,M=THREE.Matrix4,FPS=30,UPv=new V(0,1,0),D=Math.PI/180;
  // t seconds · hip: pelvis moved [side, up, forward] in leg lengths · yaw: turn of the chest (hips take part of it) · lean, side: chest forward, chest sideways, degrees
  // h: right hand from the middle of the shoulders, in arm lengths · b: where the blade points · l: left hand, or nothing when it holds the grip too · f: left and right foot [side, forward, heel up]
  const G={hip:[0,-.05,0],yaw:-24,lean:4,side:0,h:[-.12,-.44,.57],b:[.05,.80,.60],f:[[.13,.30,0],[-.16,-.28,.15]]},K=(t,o)=>({...G,t,...o});
  const CUT={
    // over the head and straight down through the rival
    CUT_down:{imp:.42,two:1,k:[K(0,{}),K(.13,{h:[-.16,.02,.42],b:[-.10,.98,.05],yaw:-30,lean:0}),K(.27,{hip:[0,-.03,-.05],h:[-.14,.50,.12],b:[-.10,.35,-.93],yaw:-34,lean:-9,f:[[.13,.26,.1],[-.17,-.28,0]]}),K(.36,{hip:[0,-.06,.06],h:[-.08,.46,.46],b:[-.05,.98,.10],yaw:-10,lean:2,f:[[.13,.42,.1],[-.17,-.28,.3]]}),
      K(.42,{hip:[0,-.10,.12],h:[-.02,.06,.86],b:[0,.30,.95],yaw:4,lean:14,f:[[.13,.46,0],[-.17,-.28,.6]]}),K(.50,{hip:[0,-.14,.14],h:[.04,-.46,.72],b:[.06,-.52,.85],yaw:12,lean:24,f:[[.13,.46,0],[-.17,-.28,.7]]}),K(.62,{hip:[0,-.15,.13],h:[.12,-.70,.44],b:[.22,-.70,.68],yaw:18,lean:25,f:[[.13,.46,0],[-.17,-.28,.7]]}),K(.82,{hip:[0,-.12,.08],h:[.06,-.66,.42],b:[.20,-.30,.93],yaw:6,lean:15,f:[[.13,.40,0],[-.17,-.28,.4]]}),K(1.1,{})]},
    // the same, dropping onto a deep knee: blade into the ground
    CUT_slam:{imp:.42,two:1,k:[K(0,{}),K(.13,{h:[-.16,.04,.40],b:[-.10,.98,.05],yaw:-28,lean:-2}),K(.28,{hip:[0,.02,-.06],h:[-.10,.56,.06],b:[-.06,.12,-.99],yaw:-30,lean:-13,f:[[.13,.24,.5],[-.17,-.28,.3]]}),K(.36,{hip:[0,-.02,.08],h:[-.06,.52,.44],b:[-.03,.98,.02],yaw:-8,lean:4,f:[[.13,.46,.2],[-.17,-.30,.6]]}),
      K(.42,{hip:[0,-.18,.17],h:[0,.02,.86],b:[0,.18,.98],yaw:4,lean:20,f:[[.14,.56,0],[-.17,-.34,.8]]}),K(.50,{hip:[0,-.34,.19],h:[.02,-.50,.66],b:[0,-.44,.90],yaw:8,lean:34,f:[[.14,.58,0],[-.17,-.38,1]]}),K(.72,{hip:[0,-.35,.18],h:[.03,-.54,.62],b:[0,-.46,.89],yaw:8,lean:33,f:[[.14,.58,0],[-.17,-.38,1]]}),K(.95,{hip:[0,-.16,.08],h:[-.02,-.56,.50],b:[.05,.25,.97],yaw:-8,lean:14,f:[[.13,.42,0],[-.17,-.30,.5]]}),K(1.15,{})]},
    // from low beside the right knee up through the chin
    CUT_rise:{imp:.32,two:1,k:[K(0,{}),K(.10,{hip:[0,-.12,-.03],h:[-.30,-.60,.34],b:[-.30,.10,.95],yaw:-42,lean:10}),K(.20,{hip:[0,-.18,-.04],h:[-.36,-.70,.10],b:[-.30,-.72,-.62],yaw:-54,lean:16,side:-6}),K(.27,{hip:[0,-.12,.05],h:[-.20,-.62,.44],b:[-.18,-.88,.44],yaw:-26,lean:10,f:[[.13,.40,0],[-.16,-.28,.4]]}),
      K(.32,{hip:[0,-.05,.10],h:[-.02,-.24,.84],b:[-.02,-.06,1],yaw:2,lean:3,f:[[.13,.42,0],[-.16,-.26,.6]]}),K(.39,{hip:[0,.0,.10],h:[.10,.30,.70],b:[.12,.78,.62],yaw:22,lean:-6,f:[[.13,.42,0],[-.16,-.22,.8]]}),K(.50,{hip:[0,.01,.08],h:[.18,.48,.42],b:[.30,.90,-.30],yaw:32,lean:-9,f:[[.13,.42,0],[-.16,-.22,.8]]}),K(.68,{hip:[0,-.02,.05],h:[.12,.26,.44],b:[.22,.97,-.06],yaw:16,lean:-3,f:[[.13,.38,0],[-.16,-.25,.5]]}),K(.95,{})]},
    // level, right to left, the whole body turning
    CUT_flat:{imp:.34,two:1,k:[K(0,{}),K(.11,{h:[-.36,-.24,.36],b:[-.55,.72,.42],yaw:-44}),K(.22,{hip:[-.02,-.09,-.05],h:[-.44,-.14,.12],b:[-.62,.24,-.75],yaw:-66,lean:2,side:-3}),K(.29,{hip:[0,-.10,.04],h:[-.36,-.14,.54],b:[-.96,.10,.26],yaw:-30,lean:6,f:[[.13,.40,0],[-.16,-.26,.4]]}),
      K(.34,{hip:[0,-.10,.09],h:[-.08,-.16,.84],b:[-.30,.03,.95],yaw:2,lean:9,f:[[.13,.42,0],[-.16,-.26,.6]]}),K(.40,{hip:[.01,-.10,.10],h:[.26,-.20,.72],b:[.72,-.02,.69],yaw:32,lean:9,f:[[.13,.42,0],[-.16,-.24,.8]]}),K(.52,{hip:[.02,-.09,.08],h:[.40,-.24,.44],b:[.96,-.04,-.26],yaw:50,lean:7,f:[[.13,.42,0],[-.16,-.24,.8]]}),K(.72,{hip:[.01,-.07,.05],h:[.20,-.36,.50],b:[.70,.55,.46],yaw:22,lean:5,f:[[.13,.38,0],[-.16,-.26,.4]]}),K(1.0,{})]},
    // back foot drives, point first
    CUT_thrust:{imp:.36,two:1,k:[K(0,{}),K(.12,{hip:[0,-.09,-.05],h:[-.30,-.42,.26],b:[.08,.30,.95],yaw:-46,lean:2}),K(.24,{hip:[0,-.13,-.11],h:[-.34,-.34,.02],b:[.10,.06,.99],yaw:-58,lean:-2,f:[[.12,.22,.1],[-.17,-.30,0]]}),K(.31,{hip:[0,-.16,.08],h:[-.22,-.28,.52],b:[.05,.04,1],yaw:-26,lean:10,f:[[.12,.50,.3],[-.17,-.34,.5]]}),
      K(.36,{hip:[0,-.24,.22],h:[-.03,-.17,.95],b:[0,.03,1],yaw:4,lean:20,f:[[.12,.68,0],[-.17,-.40,.8]]}),K(.50,{hip:[0,-.25,.23],h:[-.02,-.17,.95],b:[0,.02,1],yaw:5,lean:21,f:[[.12,.68,0],[-.17,-.40,.8]]}),K(.68,{hip:[0,-.17,.12],h:[-.10,-.38,.60],b:[.03,.20,.98],yaw:-12,lean:11,f:[[.12,.50,0],[-.17,-.34,.4]]}),K(.98,{})]},
    // a short one-handed cut that follows the jab
    CUT_short:{imp:.24,k:[K(0,{l:[.16,-.34,.52]}),K(.08,{h:[-.30,-.10,.34],b:[-.30,.95,.05],yaw:-36,l:[.12,-.30,.66]}),K(.15,{h:[-.32,.14,.24],b:[-.36,.70,-.62],yaw:-42,lean:1,l:[.10,-.24,.72]}),K(.24,{hip:[0,-.07,.05],h:[-.06,-.06,.88],b:[-.05,.30,.95],yaw:4,lean:9,l:[.24,-.44,.34],f:[[.13,.34,0],[-.16,-.26,.4]]}),K(.31,{hip:[0,-.08,.06],h:[.14,-.36,.70],b:[.42,-.24,.88],yaw:18,lean:12,l:[.30,-.50,.20],f:[[.13,.34,0],[-.16,-.26,.5]]}),K(.45,{h:[.06,-.48,.56],b:[.40,.10,.91],yaw:4,lean:9,l:[.24,-.44,.34]}),K(.66,{l:[.16,-.34,.52]})]},
    // left shoulder first, sword trailing low behind
    CUT_shoulder:{imp:.30,k:[K(0,{l:[.16,-.34,.52]}),K(.12,{hip:[0,-.12,-.06],h:[-.34,-.62,.18],b:[-.25,-.25,.93],yaw:-52,lean:8,l:[.10,-.30,.44]}),K(.22,{hip:[0,-.18,.0],h:[-.36,-.70,-.10],b:[-.20,-.30,-.93],yaw:-72,lean:16,l:[-.04,-.32,.40],f:[[.12,.40,.2],[-.17,-.28,.4]]}),K(.30,{hip:[0,-.18,.18],h:[-.34,-.66,-.24],b:[-.14,-.12,-.98],yaw:-82,lean:24,l:[-.10,-.30,.38],f:[[.12,.56,0],[-.17,-.38,.8]]}),K(.52,{hip:[0,-.17,.18],h:[-.34,-.66,-.22],b:[-.14,-.12,-.98],yaw:-80,lean:23,l:[-.10,-.30,.38],f:[[.12,.56,0],[-.17,-.38,.8]]}),K(.72,{hip:[0,-.09,.06],h:[-.34,-.60,.24],b:[-.40,-.20,.89],yaw:-46,lean:12,l:[.10,-.32,.46]}),K(1,{l:[.16,-.34,.52]})]}};
  const flat=k=>[...k.hip,k.yaw,k.lean,k.side,...k.h,...k.b,...(k.l||[9,9,9]),...k.f[0],...k.f[1]];
  // a smooth line through the keys that never overshoots a held pose
  function curve(ks){const T=ks.map(k=>k.t),X=ks.map(flat),n=T.length;return t=>{let i=0;while(i<n-2&&t>T[i+1])i++;const h=T[i+1]-T[i],u=Math.min(1,Math.max(0,(t-T[i])/h));return X[i].map((a,c)=>{const d=j=>(X[j+1][c]-X[j][c])/(T[j+1]-T[j]),m=j=>{if(j<=0||j>=n-1)return 0;const p=d(j-1),q=d(j);return p*q<=0?0:3*(T[j+1]-T[j-1])/((2*T[j+1]-T[j]-T[j-1])/p+(T[j+1]+T[j]-2*T[j-1])/q)},b=X[i+1][c];
    return(2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*h*m(i)+(3*u*u-2*u**3)*b+(u**3-u*u)*h*m(i+1)})}}
  const basis=(x,n)=>{const a=x.clone().normalize(),c=new V().crossVectors(a,n).normalize(),b=new V().crossVectors(c,a);return new Q().setFromRotationMatrix(new M().makeBasis(a,b,c))};
  const twist=(q,ax)=>{const p=q.x*ax.x+q.y*ax.y+q.z*ax.z,r=new Q(ax.x*p,ax.y*p,ax.z*p,q.w);return r.lengthSq()<1e-9?new Q():r.normalize()};
  // clips for one skeleton standing in its rest pose. hands: closed fists, taken from another clip
  function build(root,hands,o={}){const second=o.grip||.17; // o.one: the other hand is free · o.grip: how far down the shaft the second hand sits
    const B={};root.traverse(o=>{if(o.isBone)B[o.name]=o});root.updateMatrixWorld(true);
    const P={},R={},names=Object.keys(B);for(const n of names){P[n]=B[n].getWorldPosition(new V());R[n]=B[n].getWorldQuaternion(new Q())}
    const dir=(a,b)=>P[b].clone().sub(P[a]).normalize(),mid=P.upperarm_l.clone().add(P.upperarm_r).multiplyScalar(.5),fist={};for(const t of hands?.tracks||[]){const[b,p]=t.name.split('.');if(p==='quaternion'&&/^(index|middle|ring|pinky|thumb)_/.test(b))fist[b]=new Q().fromArray(t.values)}
    const L={};for(const s of'lr'){const e=new V(0,0,-1),k=new V(0,0,1),ua=dir('upperarm_'+s,'lowerarm_'+s),fa=dir('lowerarm_'+s,'hand_'+s),th=dir('thigh_'+s,'calf_'+s),sh=dir('calf_'+s,'foot_'+s),hd=dir('hand_'+s,'middle_01_'+s),tb=dir('pinky_01_'+s,'index_01_'+s);
      L[s]={a:P['upperarm_'+s].distanceTo(P['lowerarm_'+s]),b:P['lowerarm_'+s].distanceTo(P['hand_'+s]),c:P['thigh_'+s].distanceTo(P['calf_'+s]),d:P['calf_'+s].distanceTo(P['foot_'+s]),ua:basis(ua,e.clone().cross(ua)).invert(),fa:basis(fa,e.clone().cross(fa)).invert(),th:basis(th,k.clone().cross(th)).invert(),sh:basis(sh,k.clone().cross(sh)).invert(),hand:basis(hd,tb).invert(),grip:P['hand_'+s].distanceTo(P['middle_01_'+s])}}
    const arm=L.r.a+L.r.b,leg=L.r.c+L.r.d,floor=P.foot_l.y,out={},blades={},worst={};
    for(const[name,C]of Object.entries(CUT)){const two=C.two&&!o.one,at=curve(C.k.map(k=>k.l||two?k:{...k,l:[.24,-.44,.36]})),T=C.k[C.k.length-1].t,n=Math.round(T*FPS)+1,times=Float32Array.from({length:n},(_,i)=>i/FPS),tr={},pel=new Float32Array(n*3),bl=[];let bend=0;
      for(let f=0;f<n;f++){const x=at(f/FPS),W={},pos={},rad=x.map(v=>v*D),e=(a,b,c)=>new Q().setFromEuler(new THREE.Euler(b,a,c,'YXZ'));
        const hips=e(rad[3]*.45,rad[4]*.3,0),chest=e(rad[3],rad[4],rad[5]),look=e(rad[3]*.12,rad[4]*.25,0),put=(b,d)=>{W[b]=d.clone().multiply(R[b])},go=(b,p)=>{pos[b]=P[b].clone().sub(P[p]).applyQuaternion(W[p].clone().multiply(R[p].clone().invert())).add(pos[p])};
        pos.pelvis=P.pelvis.clone().add(new V(x[0],x[1],x[2]).multiplyScalar(leg));put('pelvis',hips);
        go('spine_01','pelvis');put('spine_01',hips.clone().slerp(chest,.34));go('spine_02','spine_01');put('spine_02',hips.clone().slerp(chest,.68));go('spine_03','spine_02');put('spine_03',chest);go('neck_01','spine_03');put('neck_01',chest.clone().slerp(look,.5));go('Head','neck_01');put('Head',look);
        const c0=mid.clone().sub(P.spine_03).applyQuaternion(chest).add(pos.spine_03),blade=new V(x[9],x[10],x[11]).normalize(),hr=new V(x[6],x[7],x[8]).multiplyScalar(arm).add(c0),hl=two?hr.clone().addScaledVector(blade,-second*arm):new V(x[12],x[13],x[14]).multiplyScalar(arm).applyQuaternion(C.k[0].l?new Q():e(rad[3]*.6,0,0)).add(c0);bl.push(blade.clone());
        for(const s of'rl'){const tgt=s==='r'?hr:hl,sg=s==='r'?-1:1,l=L[s],cl='clavicle_'+s,ua='upperarm_'+s,fa='lowerarm_'+s,hn='hand_'+s;go(cl,'spine_03');
          // the collar bone gives a little towards where the hand goes
          const cd=dir(cl,ua).applyQuaternion(chest),want=tgt.clone().sub(pos[cl]).normalize(),sw=new Q().slerp(new Q().setFromUnitVectors(cd,want),.20);put(cl,sw.multiply(chest));go(ua,cl);
          const line=tgt.clone().sub(pos[ua]),d=Math.min(line.length(),(l.a+l.b)*.985);line.normalize();const pole=new V(sg*.80,-.85,-.05).applyQuaternion(chest);if(tgt.y>pos[ua].y)pole.set(sg*1.1,-.25,.25).applyQuaternion(chest); // elbows hang down and out, and open sideways above the head
          pole.addScaledVector(line,-pole.dot(line)).normalize();const co=(l.a*l.a+d*d-l.b*l.b)/(2*l.a*d),si=Math.sqrt(Math.max(0,1-co*co)),u=line.clone().multiplyScalar(co).addScaledVector(pole,si),el=pos[ua].clone().addScaledVector(u,l.a),fd=pos[ua].clone().addScaledVector(line,d).sub(el).normalize(),nn=pole.clone().cross(line);
          put(ua,basis(u,nn).multiply(l.ua));pos[fa]=el;let q=basis(fd,nn).multiply(l.fa);
          if(s==='r'||two){ // the fist closes round the grip: fingers across it, the wrist bends towards the blade no further than a wrist can
            const ang=Math.acos(Math.min(1,Math.max(-1,fd.dot(blade)))),ax=fd.clone().cross(blade);if(ax.lengthSq()<1e-4)ax.copy(nn);ax.normalize();const w=Math.max(-32,Math.min(32,ang/D-78));bend=Math.max(bend,Math.abs(w));
            const h=fd.clone().applyAxisAngle(ax,w*D),th=ax.clone().cross(h),hq=basis(h,th).multiply(l.hand),tw=twist(hq.clone().multiply(q.clone().invert()),fd);if(tw.w<0)tw.set(-tw.x,-tw.y,-tw.z,-tw.w);
            q=new Q().slerp(tw,.6).multiply(q);put(fa,q);put(hn,hq)}
          else{put(fa,q);put(hn,q)}pos[hn]=el.clone().addScaledVector(fd,l.b)}
        for(const[s,i]of[['l',15],['r',18]]){const l=L[s],th='thigh_'+s,sh='calf_'+s,ft='foot_'+s,yaw=(s==='l'?8:-34)*D*(s==='l'?1:1-.6*x[i+2]);go(th,'pelvis');
          const lift=x[i+2]*.13*leg,tgt=new V(P.pelvis.x+x[i]*leg,floor+lift,P.pelvis.z+x[i+1]*leg+lift*.35),line=tgt.clone().sub(pos[th]),d=Math.min(line.length(),(l.c+l.d)*.992);line.normalize();const kn=new V(Math.sin(yaw)+(s==='l'?.12:-.12),0,Math.cos(yaw));kn.addScaledVector(line,-kn.dot(line)).normalize();
          const co=(l.c*l.c+d*d-l.d*l.d)/(2*l.c*d),si=Math.sqrt(Math.max(0,1-co*co)),u=line.clone().multiplyScalar(co).addScaledVector(kn,si),k=pos[th].clone().addScaledVector(u,l.c),sd=pos[th].clone().addScaledVector(line,d).sub(k).normalize(),nn=kn.clone().cross(line);
          put(th,basis(u,nn).multiply(l.th));put(sh,basis(sd,nn).multiply(l.sh));put(ft,e(yaw,x[i+2]*48*D,0));if(B['ball_'+s])put('ball_'+s,e(yaw,0,0))}
        const inv=new M().copy(B.pelvis.parent.matrixWorld).invert();pos.pelvis.clone().applyMatrix4(inv).toArray(pel,f*3);
        for(const b in W){const pr=B[b].parent,pq=W[pr.name]||pr.getWorldQuaternion(new Q()),q=pq.clone().invert().multiply(W[b]).normalize(),a=tr[b]||(tr[b]=new Float32Array(n*4)),o=f*4;if(f&&a[o-4]*q.x+a[o-3]*q.y+a[o-2]*q.z+a[o-1]*q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);q.toArray(a,o)}}
      const tracks=Object.entries(tr).map(([b,a])=>new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,a));tracks.push(new THREE.VectorKeyframeTrack('pelvis.position',times,pel));
      for(const b in fist)tracks.push(new THREE.QuaternionKeyframeTrack(b+'.quaternion',[0],fist[b].toArray()));
      out[name]=new THREE.AnimationClip(name,(n-1)/FPS,tracks);blades[name]=bl;worst[name]=bend}
    return{clips:out,blades,worst}}
  // where the blade points at a moment of a clip, in model space
  function blade(bl,t,o){const x=Math.min(bl.length-1.001,Math.max(0,t*FPS)),i=x|0;return o.copy(bl[i]).lerp(bl[i+1],x-i).normalize()}
  return{build,blade,impact:Object.fromEntries(Object.entries(CUT).map(([k,c])=>[k,c.imp]))}};
