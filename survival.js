// Survival: one life against fifteen opponents, one round each, every one a little better than the last and in another arena.
// This part holds the rules (who comes, how well they play, what health comes back) and the screens between fights; the fight itself is the normal game.
window.makeSurvival=({$,ROSTER,rangeOf,cl,sfx,show,VER})=>{
const N=15,PER=3,STAGE=['Easy','Normal','Challenging','Hard','Very hard'];
// How well the computer plays at the start of each stage. Only its decisions change, never its health or damage. Between stages it is a mix of two rows.
// react: frames between decisions (never under 8, so 0.13 to 0.27 seconds, and it decides on what it sees now) · turn: frames to notice someone behind · block, punish, aa: how often it answers an attack, a miss, a jump
// agg: how readily it attacks · combo: how often it follows up · ult: how soon it uses a full bar · bait: how often it steps back to make you miss
// wise: how often it keeps a super for a blow that has landed · oki: how often it waits out of reach over someone lying down instead of swinging at nothing · read: how well it learns what you do most (doing something else beats it)
const ROWS=[{turn:30,react:27,block:.12,punish:.08,aa:.06,agg:.24,combo:.03,ult:.2,bait:0,wise:0,oki:0,read:0},{turn:20,react:17,block:.34,punish:.3,aa:.23,agg:.43,combo:.09,ult:.45,bait:.03,wise:.15,oki:.2,read:.1},{turn:14,react:13,block:.49,punish:.48,aa:.41,agg:.54,combo:.15,ult:.65,bait:.07,wise:.35,oki:.4,read:.25},{turn:11,react:10,block:.61,punish:.64,aa:.57,agg:.63,combo:.2,ult:.8,bait:.11,wise:.55,oki:.6,read:.42},{turn:9,react:8,block:.72,punish:.78,aa:.7,agg:.73,combo:.26,ult:.9,bait:.15,wise:.75,oki:.8,read:.6}];
// What makes each fighting style feel different, from its weakest to its strongest form
const LEAN={Rushdown:{rush:.42,agg:.08,block:-.08},Grappler:{grab:.55,agg:.04},Zoner:{zone:.95},Balanced:{punish:.05,block:.03},Technical:{punish:.1,bait:.18,agg:-.05},'Mix-up':{mix:.45},'Weapon specialist':{poke:.55}};
const boss=i=>i%PER===PER-1,stage=i=>Math.floor(i/PER);
function brain(i,ch){const t=cl(i/(N-1)*4+(boss(i)?.2:0),0,4),k=Math.min(3,Math.floor(t)),q=t-k,D={};for(const n in ROWS[0])D[n]=ROWS[k][n]+(ROWS[k+1][n]-ROWS[k][n])*q;
  const s=LEAN[ch.play[0]]||{};for(const n in s)D[n]=cl((D[n]||0)+s[n]*(.4+.15*t),0,.95);return D}
// A boss that has lost more than half its health fights on harder: quicker and bolder, never stronger or tougher
const WIND=.45,rage=D=>({...D,react:Math.max(8,D.react-2),agg:Math.min(.88,D.agg+.11),combo:Math.min(.4,D.combo+.05),bait:0});
// Fifteen different champions, never the player's own. Neighbours fight in different styles; the last of each stage is one of the big names.
const BIG=['brakka','onyx','bulwark','thunraz','mayavi','volkar','mohan','abra','dhamaka','jamuni'];
function shuffle(a,r){a=[...a];for(let i=a.length;i>1;){const j=Math.floor(r()*i--);[a[i],a[j]]=[a[j],a[i]]}return a}
function ladder(me,last=[],r=Math.random){const all=ROSTER.filter(c=>c.id!==me),big=shuffle(all.filter(c=>BIG.includes(c.id)),r).slice(0,N/PER),rest=shuffle(all.filter(c=>!big.includes(c)),r);
  rest.sort((a,b)=>last.slice(0,4).includes(a.id)-last.slice(0,4).includes(b.id)); // a new run opens with other faces than the last one
  const out=[];for(let i=0;i<N;i++){if(boss(i)){out.push(big.shift());continue}const p=out[i-1],n=rest.findIndex(c=>!p||c.play[0]!==p.play[0]);out.push(rest.splice(Math.max(0,n),1)[0])}return out.map(c=>c.id)}
// Health carries over. Every win gives some back, a win with little damage a bit more, and a boss much more. Never over the full bar.
const HEAL={win:.4,clean:.1,boss:.75,little:.25};
function heal(hp,lost,i){const parts=[[boss(i)?HEAL.boss:HEAL.win,boss(i)?'Boss beaten':'Win']];if(lost<=HEAL.little)parts.push([HEAL.clean,'Little damage taken']);let left=1-hp;const got=parts.map(([v,t])=>{v=Math.min(v,left);left-=v;return[v,t]}).filter(p=>p[0]>.004);return{hp:1-left,got}}

// ----- a run, and what is remembered between runs (this browser only)
const KEY='balayyawar.survival',load=()=>{try{const m=JSON.parse(localStorage.getItem(KEY))||{};return m&&typeof m==='object'?m:{}}catch(e){return{}}},save=m=>{try{localStorage.setItem(KEY,JSON.stringify(m))}catch(e){}};
const best=()=>{const b=load().best;return b&&Number.isInteger(b.n)&&b.n>0&&b.n<=N&&ROSTER.some(c=>c.id===b.ch)?b:null};
// an arena for every fight: all of them once in a random order, then again in another; never the same one twice running, and a new run starts somewhere else
function tour(n,last,r=Math.random){const out=[];while(out.length<N){const a=shuffle([...Array(n).keys()],r),p=out.length?out[out.length-1]:last;if(n>1&&a[0]===p)a.push(a.shift());out.push(...a)}return out.slice(0,N)}
function begin(me,arenas){const m=load(),ids=ladder(me,Array.isArray(m.last)?m.last:[]);const route=tour(arenas,m.arena);save({...m,last:ids,arena:route[0]});
  return{me,ids,route,arena:route[0],i:0,boss:false,hp:1,hp0:1,from:1,meter:0,beaten:0,clean:0,bosses:0,t:0,combo:0,record:false,old:best()}}
// books a finished fight; true when another opponent is waiting. The best run is saved after every win, so leaving early keeps it
function book(sv,won,left){sv.lost=sv.hp0-left;if(!won){sv.hp=0;return false}
  sv.beaten++;if(sv.lost<=HEAL.little)sv.clean++;if(boss(sv.i))sv.bosses++;const b=best();if(!b||sv.beaten>b.n||sv.beaten===b.n&&sv.t<b.t){save({...load(),best:{n:sv.beaten,t:Math.round(sv.t),ch:sv.me}});sv.record=true}
  const h=heal(left,sv.lost,sv.i);sv.from=left;sv.hp=h.hp;sv.got=h.got;if(sv.i===N-1)return false;sv.i++;sv.boss=boss(sv.i);sv.arena=sv.route[sv.i];return true}
// ----- screens
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},who=id=>ROSTER.find(c=>c.id===id),face=id=>{const im=el('img');im.alt='';im.src=`lib/pics/${id}_face.webp?${VER}`;return im},pc=v=>Math.round(v*100)+'%',clock=s=>`${s/60|0}:${String(Math.round(s)%60).padStart(2,'0')}`;
// the whole run at a glance: five groups of three. Beaten ones are dimmed and struck through, those to come stay hidden
function strip(box,sv,over){box.textContent='';box.setAttribute('aria-label',`${sv.beaten} of ${N} opponents beaten`);for(let k=0;k<N/PER;k++){const g=el('div','svG'),r=el('div','svF');for(let i=k*PER;i<k*PER+PER;i++){const c=el('span',(i<sv.beaten?'won':i===sv.i&&(!over||sv.beaten<N)?over?'lost':'now':'')+(boss(i)?' big':''));if(i<=sv.i)c.append(face(sv.ids[i]));r.append(c)}g.append(r,el('b','',STAGE[k]));g.classList.toggle('on',k===stage(sv.i));box.append(g)}}
let done=null,opened=0;
// between two fights: what came back, and who is next. Goes on by itself; any attack key or the button goes on at once
function between(sv,place){const foe=who(sv.ids[sv.i]),was=who(sv.ids[sv.i-1]);$('svK').textContent=`${was.name} is beaten`;$('svHp').textContent=pc(sv.hp);
  const bar=$('svBar');bar.style.setProperty('--a',pc(sv.from));bar.style.setProperty('--b',pc(sv.hp));bar.classList.remove('go');bar.offsetWidth;bar.classList.add('go');
  $('svGot').textContent='';for(const[v,t]of sv.got){const p=el('p');p.append(el('b','','+'+pc(v)),t);$('svGot').append(p)}if(!sv.got.length)$('svGot').append(el('p','','Full health, nothing to recover'));
  $('svFace').src=`lib/pics/${foe.id}_face.webp?${VER}`;$('svNo').textContent=(sv.i===N-1?'The last opponent':`Next, opponent ${sv.i+1} of ${N}`)+`, at ${place}`;$('sv').style.setProperty('--pic',`url("lib/pics/arena${sv.arena}.webp?${VER}")`);$('svName').textContent=foe.name;$('svHow').textContent=`${foe.play.join(' and ')}, ${rangeOf(foe.id)} range`;$('svLv').textContent=sv.boss?`Boss of the ${STAGE[stage(sv.i)].toLowerCase()} stage`:STAGE[stage(sv.i)];
  $('sv').classList.toggle('boss',sv.boss);$('sv').classList.remove('out');strip($('svRun'),sv);show('sv');opened=performance.now();const wait=new Promise(ok=>{done=ok;setTimeout(ok,6500)});$('svGo').classList.remove('run');$('svGo').offsetWidth;$('svGo').classList.add('run');setTimeout(()=>$('svGo').focus({preventScroll:true}),30);
  return{wait,black:()=>new Promise(ok=>{$('sv').classList.add('out');setTimeout(ok,260)})}}
const goOn=()=>{if(performance.now()-opened>700&&done){sfx('ui');done();done=null}}; // not while the last blow is still being mashed
if($('svGo')){$('svGo').onclick=goOn;addEventListener('keydown',e=>{if(!e.repeat&&$('sv').classList.contains('on')&&['ArrowLeft','ArrowRight','ArrowUp','ShiftLeft'].includes(e.code)){e.preventDefault();goOn()}})}
const best1=b=>b?`Best run: ${b.n} beaten with ${who(b.ch).name}, ${clock(b.t)}`:'';
function results(sv,stat){const all=sv.beaten===N;$('end').classList.toggle('lost',!all);$('endK').textContent=all?'Run complete':'Run over';$('endT').textContent=all?'Survivor':sv.beaten?`${sv.beaten} beaten`:'None beaten';$('endS').textContent='';
  for(const[v,k]of[[STAGE[stage(sv.i)],'Highest stage'],[who(sv.ids[sv.i]).name,all?'Final opponent':'Beaten by'],[clock(sv.t),'Time survived'],[sv.combo,'Best combo'],[sv.clean,'Little-damage wins'],[`${sv.bosses} of ${N/PER}`,'Bosses beaten']])$('endS').append(stat(v,k));
  $('endBest').textContent=sv.record?`New best run${sv.old?`, before: ${sv.old.n} beaten in ${clock(sv.old.t)}`:''}`:best1(best());$('endBest').classList.toggle('new',sv.record);$('endBest').hidden=false;$('endRun').hidden=false;strip($('endRun'),sv,true);show('end')}
return{N,PER,STAGE,boss,stage,brain,WIND,rage,ladder,tour,heal,HEAL,begin,book,between,results,best,best1}};
