'use strict';
{
const W=1280,H=720,G=610,PI=Math.PI;
const $=id=>document.getElementById(id);
const R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const rgba=(hex,a)=>`rgba(${[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))},${a})`;
function shade(hex,a){const n=parseInt(hex.slice(1),16),f=a<0?0:255,t=Math.abs(a),m=v=>Math.round(v+(f-v)*t);return`rgb(${m(n>>16)},${m(n>>8&255)},${m(n&255)})`}
const wx=x=>(x-640)/100,wy=y=>(G-y)/100;          // sim pixels -> world metres
const sx=v=>v*100+640,sy=v=>G-v*100;               // world -> sim pixels

// ================= Balayya War champions (original characters) =================
// How a champion looks (body, tint, costume trim), the numbers of their fight, and the names of their moves.
const ROSTER=[
{id:'volkar',name:'Volkar',title:'Stormshard Warden',style:'Glaive warrior of the thunder shard. Slow, longest reach, hits like a storm.',
 body:'male',scale:1.08,mp:{skin:'m1',tone:'#fff4ec',stub:.25,brow:'#8a8f98',eye:'blue'},hairColor:'#dfe3ea',
 trim:'#e8c060',hp:1000,spd:4.2,jump:17,accent:'#8fdcff',weapon:'glaive',light:{dmg:35,reach:80,s:6,r:12},heavy:{dmg:68,reach:140,s:16,r:27,pose:'swing',clip:'Sword_Attack'},
 fin:'upper',finName:'Storm Cleave',finClip:'Sword_Regular_A',special:'bolt',sname:'Thunder Spear',ult:'storm',uname:'SKYFALL'},
{id:'kade',name:'Kade',title:'Plasma Ronin',style:'Fastest fighter. Plasma blades, rushes in and out.',
 body:'male',scale:1,mp:{skin:'m1',tone:'#f1e2d4',stub:.15},hairColor:'#1d1d24',
 hp:1195,spd:6.2,jump:19,accent:'#5ff4ff',weapon:'blades',light:{dmg:40,reach:92,s:5,r:9},heavy:{dmg:70,reach:115,s:10,r:17,pose:'swing',clip:'Sword_Regular_B'},
 fin:'hook',finName:'Plasma Hook',finClip:'Melee_Hook',special:'dash',sname:'Phase Rush',ult:'beam',uname:'ORBITAL LANCE'},
{id:'ravenna',name:'Ravenna',title:'Umbral Veil',style:'Shadow assassin. Chain whip with huge reach, teleports behind you.',
 body:'female',scale:.98,mp:{skin:'f1',tone:'#ffeee6',lip:'#7a1f3d',lid:'#5a3a6a',eye:'green'},hairColor:'#2c1c40',
 trim:'#8a4dff',hp:1280,spd:5.6,jump:20,accent:'#c693ff',weapon:'whip',light:{dmg:30,reach:78,s:5,r:10},heavy:{dmg:46,reach:150,s:18,r:28,pose:'swing',clip:'Sword_Regular_A'},
 fin:'kick',finName:'Shadow Kick',special:'blink',sname:'Shade Step',ult:'clones',uname:'HUNDRED SHADOWS'},
{id:'bulwark',name:'Bulwark',title:'Living Mountain',style:'Stone giant. Most health, ground shockwaves.',
 body:'male',scale:1.16,mp:{skin:'m2',tone:'#a39686',recol:1,beard:3.2,stub:.8,eye:'brownlight'},hairColor:'#3a3430',
 hp:1100,spd:3.7,jump:15,accent:'#ffae4a',weapon:'fists',light:{dmg:46,reach:75,s:6,r:11},heavy:{dmg:95,reach:110,s:15,r:25,pose:'swing',clip:'Sword_Attack'},
 fin:'hook',finName:'Boulder Hook',finClip:'Melee_Hook',special:'shock',sname:'Rift Slam',ult:'quake',uname:'TECTONIC RAGE'},
{id:'chris',name:'Prajwalas Chris',title:'The Executive',style:'Shirtless swordsman in suit trousers and a tie. Slow, huge reach, every slash a board decision.',
 body:'male',scale:1.15,mp:{skin:'m1',tone:'#f6e8dc',eye:'blue'},hairColor:'#3a2a1e',
 hp:950,spd:4.0,jump:16,accent:'#d6e2f0',weapon:'sword',light:{dmg:36,reach:82,s:6,r:12},heavy:{dmg:77,reach:146,s:18,r:28,pose:'swing',clip:'CUT_down'},
 fin:'upper',finName:'Hostile Takeover',finClip:'CUT_rise',special:'charge',sname:'Shoulder Merger',ult:'verdict',uname:'EXECUTIVE DECISION'},
{id:'dt',name:'Double Trouble',title:'The Twin Storm',style:'Big-bellied trishul warrior with his own echo. Slow and tough; every strike lands twice.',
 body:'male',scale:1.1,echo:true,mp:{skin:'m2',tone:'#c3af99'},hairColor:'#15110f',
 hp:735,spd:4.1,jump:16,accent:'#7aa8ff',weapon:'trishul',light:{dmg:33,reach:85,s:6,r:12},heavy:{dmg:70,reach:148,s:17,r:28,pose:'swing',clip:'Sword_Attack'},
 fin:'upper',finName:'Trident Whirl',finClip:'Sword_Regular_A',special:'blink',sname:'Echo Step',ult:'quartet',uname:'TWICE THE PROBLEM'},
{id:'ember',name:'Ember',title:'Pyre Queen',style:'Fire caster. Keeps you away, then burns.',
 body:'female',scale:1,mp:{skin:'f1',tone:'#ead4c4',lip:'#b3262a',lid:'#a0522a',brow:'#7a2a10',eye:'brownlight'},hairColor:'#e0481c',
 trim:'#ffb020',hp:1375,spd:5.8,jump:19,accent:'#ff7a1a',weapon:'flame',light:{dmg:40,reach:84,s:5,r:9},heavy:{dmg:84,reach:118,s:11,r:18,pose:'kick'},
 fin:'round',finName:'Flame Kick',special:'fireball',sname:'Phoenix Orb',ult:'meteor',uname:'CINDERFALL'},
{id:'viridia',name:'Viridia',title:'The Emerald Hex',style:'Masked witch of green hex magic. Lifts you off your feet and hunts you with homing hexes.',
 body:'female',scale:1,mp:{skin:'f1',tone:'#fff0e6',lip:'#c23a55',lid:'#4a7a5a',brow:'#a5823c',eye:'green'},hairColor:'#e9c76a',
 trim:'#39ff88',hp:1140,spd:5.5,jump:19,accent:'#3dff8a',weapon:'hex',light:{dmg:36,reach:88,s:5,r:9},heavy:{dmg:76,reach:134,s:11,r:19,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'round',finName:'Hex Spin',special:'lift',sname:'Chaos Lift',ult:'hex',uname:'EMERALD ASCENSION'},
{id:'thunraz',name:'Odinson',title:'Hammer of the North',style:'Bearded Norse thunder god. His hammer flies out and comes back; his super calls down a storm.',
 body:'male',scale:1.15,mp:{skin:'m1',tone:'#ffe6d8',beard:1.0,stub:.5,eye:'blue',brow:'#8a683c'},hairColor:'#96733f',
 trim:'#d4a843',hp:1055,spd:4.3,jump:17,accent:'#ffb020',weapon:'hammer',light:{dmg:40,reach:80,s:6,r:12},heavy:{dmg:86,reach:118,s:15,r:26,pose:'swing',clip:'Sword_Attack'},
 fin:'upper',finName:'Thunder Uppercut',finClip:'Sword_Regular_A',special:'hammer',sname:'Hammer Throw',ult:'thunder',uname:'BRING THE THUNDER'},
{id:'kestrel',name:'Kestrel',title:'The Sky Forge',style:'Armoured flyer with palm repulsors. Her super takes off and rains homing micro-missiles.',
 body:'female',scale:1.02,mp:{skin:'f1',hood:1},hairColor:'#222',
 hp:1075,spd:5.3,jump:19,accent:'#ffb43a',weapon:'palms',light:{dmg:37,reach:82,s:5,r:9},heavy:{dmg:78,reach:132,s:11,r:20,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'hook',finName:'Thruster Hook',finClip:'Melee_Hook',special:'repulsor',sname:'Repulsor Blast',ult:'barrage',uname:'SKY BARRAGE'},
{id:'mohan',name:'Captain Mohan',title:'The Lighthouse',style:'Veteran guardian of the coast. Fires a beacon; his super hurls his shield into you three times.',
 body:'male',scale:1.12,mp:{skin:'m2',tone:'#f0dfd0',stub:.3,brow:'#8f6f30',eye:'blue'},hairColor:'#e0bf62',
 hp:1210,spd:4.7,jump:18,accent:'#ffc21a',weapon:'disc',light:{dmg:40,reach:82,s:6,r:11},heavy:{dmg:86,reach:114,s:14,r:24,pose:'swing',clip:'Melee_Hook'},
 fin:'hook',finName:'Shield Breaker',finClip:'Melee_Hook',special:'beacon',sname:'Beacon Flash',ult:'discshot',uname:'TRIPLE RETURN'},
{id:'brakka',name:'Bulky',title:'The Unchained',style:'Giant green brute who broke his chains. Slow, huge, and hits harder the more you hurt him.',
 body:'male',scale:1.15,rscale:1.1,mp:{skin:'m2',tone:'#6f9e4c',recol:1,stub:.15,eye:'green'},hairColor:'#1d2414',rage:1,
 hp:820,spd:3.6,jump:15,accent:'#9dff4a',weapon:'fists',light:{dmg:41,reach:97,s:7,r:13},heavy:{dmg:91,reach:134,s:17,r:28,pose:'swing',clip:'Melee_Hook'},
 fin:'hook',finName:'Chain Breaker',finClip:'Melee_Hook',special:'leap',sname:'Crater Leap',ult:'smash',uname:'GROUND BREAKER'},
{id:'skein',name:'Chipkali',title:'Silk Striker',style:'Masked acrobat with silk lines. Yanks you in, jumps highest; her super cocoons you.',
 body:'female',scale:.97,mp:{skin:'f2',hood:1},hairColor:'#222',
 hp:1400,spd:6.1,jump:23,accent:'#ffe14a',weapon:'silk',light:{dmg:33,reach:80,s:4,r:9},heavy:{dmg:66,reach:120,s:9,r:17,pose:'kick'},
 fin:'round',finName:'Silk Spin Kick',special:'silk',sname:'Silk Yank',ult:'cocoon',uname:'CAUGHT IN SILK'},
{id:'abra',name:'Dr Abracadabra',title:'Keeper of the Last Hour',style:'Field magician with a sharply trimmed goatee. Throws spinning seconds; his super buries you in butterflies.',
 body:'male',scale:1.08,mp:{skin:'m1',tone:'#f4e0d2',beard:.5,goat:2,eye:'brownlight'},hairColor:'#2c1b11',
 hp:990,spd:5.2,jump:20,accent:'#ffa040',weapon:'shell',light:{dmg:37,reach:86,s:5,r:10},heavy:{dmg:74,reach:128,s:11,r:19,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'upper',finName:'Pendulum Swing',finClip:'Sword_Regular_A',special:'seconds',sname:'Three Seconds',ult:'swarm',uname:'A THOUSAND WINGS'},
{id:'dhamaka',name:'Dr Dhamaka',title:'Maestro of Mayhem',style:'Mad fireworks inventor. Sends chakris down the floor; his super buries you in green smoke.',
 body:'male',scale:1.15,mp:{skin:'m2',tone:'#cbb09c',stub:.2,brow:'#d8d8da'},hairColor:'#f2f2f4',
 trim:'#e6b93e',hp:995,spd:3.9,jump:15,accent:'#ffd34a',weapon:'baton',light:{dmg:41,reach:84,s:7,r:13},heavy:{dmg:88,reach:124,s:16,r:27,pose:'swing',clip:'Sword_Attack'},
 fin:'upper',finName:'Crescendo',finClip:'Sword_Regular_A',special:'chakri',sname:'Chakri Spin',ult:'smog',uname:'THE GREEN CURTAIN'},
{id:'onyx',name:'Vendiman',title:'Heart of the Furnace',style:'Black-armoured powerhouse. Twin rockets that fly dead straight; his super fires a beam from his red core.',
 body:'male',scale:1.1,mp:{skin:'m1',hood:1},hairColor:'#111',
 hp:1315,spd:4.6,jump:18,accent:'#ff3355',weapon:'fists',light:{dmg:38,reach:80,s:6,r:11},heavy:{dmg:80,reach:112,s:14,r:24,pose:'swing',clip:'Melee_Hook'},
 fin:'hook',finName:'Piston Hook',finClip:'Melee_Hook',special:'micro',sname:'Twin Missiles',ult:'corebeam',uname:'CORE BURN'},
{id:'mayavi',name:'Mayavi',title:'The Trickster',style:'Horned illusionist with phantom daggers. His super drops you out of the sky by trapdoor.',
 body:'male',scale:1.04,mp:{skin:'m1',tone:'#ffe9dc',stub:.12,eye:'green'},hairColor:'#0c0c10',
 trim:'#e8b848',hp:1135,spd:5.1,jump:19,accent:'#3dff7a',weapon:'hex',light:{dmg:36,reach:84,s:5,r:10},heavy:{dmg:74,reach:128,s:11,r:19,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'upper',finName:'Sleight of Hand',special:'daggers',sname:'Phantom Daggers',ult:'portal',uname:'TRAPDOOR OF ILLUSIONS'},
{id:'jamuni',name:'Baingan Baba',title:'The Prism Fist',style:'Purple giant with a golden gauntlet that shakes the ground. His super is a rainbow beam.',
 body:'male',scale:1.15,rscale:1.1,mp:{skin:'m2',tone:'#7e569c',recol:1,eye:'brownlight'},hairColor:'#1a1420',sss:'#9a70ff',
 hp:780,spd:3.5,jump:15,accent:'#c890ff',weapon:'fists',light:{dmg:36,reach:98,s:7,r:13},heavy:{dmg:80,reach:136,s:17,r:28,pose:'swing',clip:'Melee_Hook'},
 fin:'upper',finName:'Gauntlet Uppercut',special:'shock',sname:'Gauntlet Quake',ult:'prism',uname:'PRISM CANNON'},
{id:'lucy',name:'Suzie',title:'The Spectrum Shield',style:'Guardian with a lens in her palm. Raises a rainbow force field; her super hurls it at you.',
 body:'female',model:'lucy',scale:1,
 hp:1250,spd:5,jump:19,accent:'#5aa0ff',weapon:'fists',light:{dmg:36,reach:92,s:6,r:11},heavy:{dmg:78,reach:126,s:14,r:24,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'upper',finName:'Prism Uppercut',special:'repulsor',sname:'Spectrum Pulse',ult:'field',uname:'SPECTRUM SHIELD'},
{id:'clawman',name:'Clawman',title:'The Night Hunter',style:'Hunter with black cat ears. Hurls an obsidian claw; his super throws twelve blades into you.',
 body:'male',model:'clawman',scale:1,
 hp:1325,spd:4.6,jump:17,accent:'#ff8a1e',weapon:'fists',light:{dmg:40,reach:92,s:6,r:12},heavy:{dmg:84,reach:126,s:15,r:25,pose:'swing',clip:'Melee_Hook'},
 fin:'upper',finName:'Fur Hook',special:'clawshot',sname:'Claw Shot',ult:'claws',uname:'CLAW STORM'},
{id:'pandaman',name:'Pandaman',title:'The Panda Keeper',style:'Caped hero with cat ears. Bowls a panda at you; his super sends five out of his cape.',
 body:'male',model:'pandaman',scale:1,
 hp:1220,spd:4.9,jump:18,accent:'#e8b04a',weapon:'fists',light:{dmg:38,reach:92,s:6,r:11},heavy:{dmg:80,reach:126,s:14,r:24,pose:'swing',clip:'Melee_Hook'},
 fin:'upper',finName:'Panda Palm',special:'pandaroll',sname:'Panda Roll',ult:'pandas',uname:'PANDA PARADE'},
{id:'yellowman',name:'Yellowman',title:'The Golden Line',style:'Lean hero with a web reel on each wrist. Snags you with a web; his super ties you up.',
 body:'male',model:'yellowman',scale:1,
 hp:1220,spd:5.6,jump:21,accent:'#ff3b30',weapon:'fists',light:{dmg:35,reach:92,s:5,r:10},heavy:{dmg:74,reach:126,s:12,r:21,pose:'kick'},
 fin:'round',finName:'Spin Kick',special:'webshot',sname:'Web Shot',ult:'webs',uname:'SIX-WEB SNARE'},
{id:'glint',name:'Glint',title:'The Dockside Star',style:'Street hero with a visor over glowing eyes. Quick eye shots; his super is one long laser.',
 body:'male',scale:1.06,mp:{skin:'m1',tone:'#bd9a82',stub:.1,brow:'#1c120c',eye:'brown',fade:[-.05,.05],curl:.017},hairColor:'#2a1a12',
 hp:1225,spd:5.4,jump:20,accent:'#ff4fd0',rimI:1.6,weapon:'fists',light:{dmg:35,reach:86,s:5,r:10},heavy:{dmg:72,reach:112,s:14,r:25,pose:'kick'},
 fin:'hook',finName:'Star Hook',finClip:'Melee_Hook',special:'eyeshot',sname:'Eye Shot',ult:'eyebeam',uname:'STARLIGHT GAZE'},
{id:'pole',name:'Electric Pole',title:'The Live Wire',style:'A walking power line in red armour. Slow and hard-hitting; his super is raw current.',
 body:'male',scale:1.14,mp:{skin:'m2',tone:'#201c1c',hood:1,as:'brakka'},hairColor:'#111111',
 hp:1110,spd:4.2,jump:16,accent:'#ff9a4a',rimI:2.5,weapon:'fists',light:{dmg:42,reach:80,s:6,r:11},heavy:{dmg:86,reach:114,s:15,r:25,pose:'swing',clip:'Sword_Attack'},
 fin:'hook',finName:'Breaker Hook',finClip:'Melee_Hook',special:'bolt',sname:'Spark Shot',ult:'fingers',uname:'HIGH VOLTAGE'}];
const SUPER_LINE={volkar:'The sky answers to me!',kade:'Target locked. Lance away!',ravenna:'Can you count my shadows?',bulwark:'The mountain moves!',
  ember:'Burn, little star!',onyx:'Core at full burn!',mayavi:'Mind the gap!',pandaman:'Get them, little ones!',clawman:'Every claw finds you!',lucy:'Every colour, all at once!',jamuni:'Every colour of pain!',kestrel:'Targets painted. Firing everything!',skein:'All tied up!',yellowman:'Three from each hand!',glint:'Look me in the eyes!',pole:'Danger! High voltage!'}; // Double Trouble uses the creator's recorded line; Prajwalas Chris and Odinson have no spoken line
const SPECIAL={charge:{s:12,a:10,r:25,pose:'jab',dash:1,dmg:62,reach:64,kb:13,stun:24,kd:1,clip:'Sword_Regular_B'},dash:{s:8,a:14,r:16,pose:'jab',dash:1,dmg:76,reach:60,kb:9,stun:22,clip:'Sword_Regular_B'},blink:{s:14,a:6,r:22,pose:'swing',dmg:55,reach:100,kb:9,stun:22,clip:'Sword_Regular_A'},leap:{s:12,a:2,r:36,pose:'swing',leap:1}};
for(const c of ROSTER)c.mv={
  light:{kchain:'fheavy',s:c.light.s,a:4,r:c.light.r,dmg:c.light.dmg,reach:c.light.reach,kb:4,stun:16,pose:'jab',chain:'light2',name:'Jab',mx:'jab'},
  light2:{kchain:'fheavy',s:6,a:4,r:11,dmg:Math.round(c.light.dmg*1.1),reach:c.light.reach+5,kb:5,stun:17,pose:'cross',chain:'light3',name:'Cross',mx:'cross'},
  light3:{lunge:6,s:8,a:5,r:20,dmg:Math.round(c.light.dmg*1.4),reach:c.light.reach+15,kb:11,stun:26,pose:c.fin,name:c.finName,heavyish:1,clip:c.finClip,lean:!c.finClip},
  heavy:{s:c.heavy.s,a:5,r:c.heavy.r,dmg:c.heavy.dmg,reach:c.heavy.reach,kb:11,stun:24,pose:c.heavy.pose,name:'Heavy '+(c.weapon==='glaive'?'cleave':c.weapon==='whip'?'lash':'strike'),heavyish:1,clip:c.heavy.clip,lean:!c.heavy.clip},
  fheavy:{kchain:'heavy',lunge:3,s:13,a:5,r:22,dmg:Math.round(64+(c.heavy.dmg-80)*.3),reach:110,kb:15,stun:26,pose:'round',name:'Roundhouse',heavyish:1,mx:'kick_round',lean:1},
  bheavy:{low:1,chain:'light',kchain:'fheavy',s:10,a:5,r:24,dmg:50,reach:80,kb:2,stun:34,pose:'upper',launch:15,name:'Launcher',heavyish:1,mx:'uppercut',lean:1},
  sweep:{low:1,s:9,a:5,r:22,dmg:42,reach:115,kb:3,stun:20,pose:'sweep',kd:1,name:'Slide Sweep',heavyish:1,mx:'sweep'},
  throw:{s:6,a:3,r:28,dmg:72,reach:120,kb:6,stun:20,pose:'grab',throwIt:1,kd:1,name:'Throw',heavyish:1},
  roll:{s:2,a:0,r:24,roll:1,clip:'Roll',name:'Roll'},
  fdash:{s:1,a:0,r:14,fdash:1,clip:'Sprint_Loop',name:'Dash'},
  air:{s:7,a:6,r:8,dmg:42,reach:90,kb:6,stun:18,pose:'akick',air:1,name:'Flying Kick',mx:'kick_bicycle',lean:1},
  stomp:{s:6,a:14,r:12,dmg:58,reach:75,kb:8,stun:22,pose:'stomp',air:1,dive:1,name:'Dive Stomp',heavyish:1,lean:1},
  special:{s:12,a:4,r:22,pose:'cast',clip:'Spell_Simple_Enter',...SPECIAL[c.special],sp:1,name:c.sname,heavyish:1}};
// Back + punch and back + kick: two moves of their own for every champion. The punch is slow, hits hard and goes through a crouching block; the kick gets people away from you.
// two: more hits, frames after the first · go: [frame, speed, lift] the attacker moves · round: hits both sides · tele: vanishes and strikes from behind, or leaves after the kick · shot: throws something too · fx: what it looks and sounds like · flip: turns over backwards
const BACK={
 volkar:[{name:'Stormfall',clip:'Sword_Attack',s:17,dmg:80,reach:140,kd:1,fx:'zap gr'},{name:'Gale Kick',mx:'kick_side',kb:25,fx:'zap'}],
 kade:[{name:'Cross Cut',clip:'Sword_Regular_C',s:10,a:12,r:20,dmg:42,two:[8],go:[8,9],fx:'steel'},{name:'Phase Heel',mx:'kick_spin',go:[1,-10],s:13,reach:165,dmg:56,fx:'zap'}],
 ravenna:[{name:'Reel In',clip:'Sword_Regular_B',pose:'swing',s:15,dmg:48,reach:195,kb:-15,stun:32,fx:'shadow'},{name:'Shadow Wheel',mx:'kick_hurricane',a:11,dmg:34,two:[7],go:[6,12],fx:'shadow'}],
 bulwark:[{name:'Rockslide',pose:'dbl',s:18,dmg:84,reach:120,round:1,kd:1,fx:'gr'},{name:'Faultline Stomp',pose:'qs',s:13,dmg:60,reach:125,round:1,low:1,kd:1,kb:12,fx:'gr'}],
 chris:[{name:'Hostile Takeover',clip:'CUT_thrust',s:16,dmg:78,reach:140,go:[13,15],kd:1,fx:'steel'},{name:"You're Fired",mx:'kick_front',dmg:62,kb:29}],
 dt:[{name:'Trident Toss',clip:'Sword_Regular_A',s:14,dmg:62,reach:130,kb:4,stun:34,launch:13,fx:'zap'},{name:'Thunder Knee',mx:'knee',s:12,dmg:60,reach:92,go:[7,15],fx:'zap'}],
 ember:[{name:'Flare Burst',pose:'push',s:14,dmg:72,reach:125,kb:23,fx:'fire'},{name:'Phoenix Wheel',mx:'kick_spin',s:12,dmg:56,kb:5,stun:32,launch:12,fx:'fire'}],
 viridia:[{name:'Hex Drop',pose:'drop',s:16,dmg:68,reach:160,kd:1,fx:'shadow gr'},{name:'Hex Heel',mx:'kick_high',s:12,kd:1,kb:14,fx:'shadow'}],
 thunraz:[{name:'Anvil Drop',clip:'Sword_Attack',s:18,dmg:62,reach:118,kb:8,shot:{kind:'shock',y:580,vx:12,w:56,h:60,dmg:34,kb:9,stun:26,life:34,over:1},fx:'gr zap'},{name:'Longship Boot',mx:'kick_front',s:13,dmg:62,go:[9,15],kd:1,kb:16}],
 kestrel:[{name:'Rocket Hook',mx:'hook_rear',s:14,dmg:72,reach:100,go:[8,19],kb:17,fx:'fire'},{name:'Thruster Kick',mx:'kick_side',go:[18,-15],kb:22,fx:'fire'}],
 mohan:[{name:'Shield Bash',clip:'Shield_OneShot',s:13,dmg:66,reach:100,go:[9,15],kb:13,stun:36,fx:'steel'},{name:'Anchor Drag',mx:'kick_low',s:10,reach:125,low:1,kd:1,kb:-9}],
 brakka:[{name:'Wrecking Fists',pose:'dbl',s:19,dmg:88,reach:128,kd:1,fx:'gr'},{name:'Boulder Boot',mx:'kick_side',s:14,dmg:70,reach:130,kb:30}],
 skein:[{name:'Silk Slingshot',mx:'elbow',s:13,dmg:64,reach:95,go:[6,21],kb:13},{name:'Silk Flip',mx:'kick_high',s:10,dmg:54,kb:5,stun:32,launch:13,go:[7,-5,-9],flip:1}],
 abra:[{name:'Stopped Clock',clip:'Spell_Simple_Shoot',s:14,dmg:46,reach:150,kb:1,stun:48,fx:'light'},{name:'Rewind Kick',mx:'kick_round',go:[17,-18],kb:18,fx:'light'}],
 dhamaka:[{name:'Short Fuse',clip:'Sword_Regular_A',s:14,dmg:74,reach:125,kb:20,go:[17,-13],fx:'fire'},{name:'Rocket Boot',mx:'kick_front',s:14,dmg:60,go:[7,20],kb:22,fx:'fire'}],
 onyx:[{name:'Furnace Fist',mx:'hook',s:16,dmg:84,reach:105,go:[11,11],kb:15,fx:'fire'},{name:'Piston Kick',mx:'knee',a:12,dmg:36,reach:98,two:[8],go:[7,10],fx:'steel'}],
 mayavi:[{name:'Mirror Trick',mx:'hook_rear',s:17,dmg:58,reach:95,tele:1,fx:'shadow'},{name:'Vanishing Heel',mx:'kick_high',s:12,dmg:56,tele:-1,fx:'shadow'}],
 jamuni:[{name:'Golden Backhand',mx:'hook',s:17,dmg:76,reach:135,kb:29,fx:'light'},{name:'Royal Stomp',pose:'qs',s:14,dmg:56,reach:140,kb:4,stun:34,launch:12,fx:'gr light'}],
 lucy:[{name:'Prism Push',pose:'push',s:14,dmg:68,reach:135,kb:26,fx:'light'},{name:'Spectrum Spin',mx:'kick_spin',a:11,dmg:34,two:[7],go:[8,8],fx:'light'}],
 clawman:[{name:'Claw Rake',clip:'Sword_Regular_A',s:12,a:15,r:20,dmg:32,reach:112,two:[6,12],go:[9,9],fx:'steel'},{name:'Night Pounce',mx:'knee',s:13,dmg:62,reach:100,go:[4,11,-8],kd:1,kb:12}],
 pandaman:[{name:'Panda Paws',mx:'jabcross',s:11,a:13,r:20,dmg:42,reach:112,two:[9],go:[8,8]},{name:'Panda Tumble',clip:'Roll',s:10,a:8,dmg:54,reach:80,go:[3,17],low:1,kd:1,kb:12}],
 yellowman:[{name:'Golden Yank',pose:'yank',s:12,shot:{kind:'silk',vx:23,w:46,h:40,dmg:58,kb:0,stun:32,life:22,pull:1,over:1}},{name:'Swing Kick',mx:'kick_hurricane',s:12,dmg:60,go:[4,15,-6]}],
 glint:[{name:'Visor Crash',pose:'butt',s:13,dmg:68,reach:82,go:[9,13],kb:6,stun:42,fx:'light'},{name:'Dockside Dropkick',mx:'kick_front',s:12,dmg:64,go:[4,12,-7],kd:1,kb:18}],
 pole:[{name:'Short Circuit',pose:'clap',s:15,dmg:66,reach:118,kb:5,stun:42,fx:'zap'},{name:'Live Wire Kick',mx:'kick_round',s:12,dmg:60,stun:36,kb:14,fx:'zap'}]};
for(const c of ROSTER){const[p,k]=BACK[c.id];c.mv.bpunch={s:15,a:5,r:24,dmg:p.shot&&!p.dmg?0:70,reach:110,kb:11,stun:28,pose:'hand',over:1,heavyish:1,...p};c.mv.bkick={s:11,a:5,r:22,dmg:58,reach:118,kb:20,stun:24,pose:'kick',heavyish:1,...k}}
// Combo enders, two per champion: Punch Punch Kick and Punch Kick Punch (or Kick Punch). They only come out of a hit that landed, and nothing chains after them. Same fields as BACK
const ENDS={
 volkar:[{name:'Thunder Reap',clip:'Sword_Regular_C',dmg:58,reach:140,fx:'zap'},{name:'Sky Splitter',clip:'Sword_Attack',dmg:64,reach:135,kd:1,fx:'zap gr'}],
 kade:[{name:'Plasma Flurry',mx:'kick_hurricane',a:11,dmg:30,two:[7],go:[5,12],fx:'steel'},{name:'Overclock',clip:'Sword_Regular_C',a:12,dmg:32,two:[8],go:[3,14],fx:'zap'}],
 ravenna:[{name:'Umbral Snare',clip:'Sword_Regular_B',pose:'swing',dmg:46,reach:190,kb:-9,stun:30,fx:'shadow'},{name:'Nightfall',mx:'kick_high',dmg:56,tele:-1,fx:'shadow'}],
 bulwark:[{name:'Landslide',pose:'qs',dmg:62,reach:125,round:1,kd:1,fx:'gr'},{name:'Mountain Fall',pose:'dbl',dmg:70,kd:1,fx:'gr'}],
 chris:[{name:'Quarterly Cut',clip:'CUT_flat',dmg:60,reach:140,fx:'steel'},{name:'Final Notice',clip:'CUT_slam',dmg:68,reach:140,kd:1,fx:'steel gr'}],
 dt:[{name:'Double Dose',mx:'knee',dmg:48,kb:4,stun:30,launch:11,fx:'zap'},{name:'Trishul Spin',clip:'Sword_Regular_C',a:12,dmg:32,reach:135,two:[8],fx:'zap'}],
 ember:[{name:'Scorch Heel',mx:'kick_high',dmg:56,kb:20,fx:'fire'},{name:'Cinder Palm',pose:'push',dmg:58,kb:24,fx:'fire'}],
 viridia:[{name:'Hex Spiral',mx:'kick_spin',dmg:50,kb:4,stun:30,launch:12,fx:'shadow'},{name:'Witch Slam',pose:'drop',dmg:60,reach:150,kd:1,fx:'shadow gr'}],
 thunraz:[{name:'Boar Rush',mx:'knee',dmg:56,go:[4,15],kd:1},{name:'Storm Anvil',clip:'Sword_Attack',dmg:68,kd:1,fx:'zap gr'}],
 kestrel:[{name:'Afterburner',mx:'kick_side',dmg:56,kb:24,fx:'fire'},{name:'Rocket Uppercut',mx:'uppercut',dmg:54,kb:4,stun:30,launch:13,fx:'fire'}],
 mohan:[{name:'Harbour Sweep',mx:'kick_low',low:1,kd:1,dmg:52},{name:'Shield Crush',clip:'Shield_OneShot',dmg:60,stun:32,kb:6,fx:'steel'}],
 brakka:[{name:'Quake Kick',mx:'kick_side',dmg:64,kb:26},{name:'Rampage',pose:'dbl',dmg:74,kd:1,fx:'gr'}],
 skein:[{name:'Web Whirl',mx:'kick_hurricane',a:11,dmg:28,two:[7],go:[5,13]},{name:'Silk Snap',mx:'elbow',dmg:50,go:[4,18],kb:4,stun:30,launch:11}],
 abra:[{name:'Second Hand',mx:'kick_round',dmg:52,stun:32,kb:6,fx:'light'},{name:'Time Skip',clip:'Spell_Simple_Shoot',dmg:54,reach:140,tele:-1,fx:'light'}],
 dhamaka:[{name:'Catherine Wheel',mx:'kick_spin',dmg:56,kb:20,fx:'fire'},{name:'Grand Finale',clip:'Sword_Regular_A',dmg:64,kd:1,fx:'fire'}],
 onyx:[{name:'Piston Rush',mx:'knee',a:12,dmg:30,two:[8],go:[5,11],fx:'steel'},{name:'Reactor Hook',mx:'hook',dmg:64,kb:18,fx:'fire'}],
 mayavi:[{name:'False Step',mx:'kick_low',low:1,kd:1,dmg:50,fx:'shadow'},{name:'Now You See Me',mx:'hook_rear',s:13,dmg:52,tele:1,fx:'shadow'}],
 jamuni:[{name:'Titan Boot',mx:'kick_front',dmg:62,kb:24,fx:'light'},{name:'Royal Decree',mx:'uppercut',dmg:60,kb:3,stun:30,launch:14,fx:'light'}],
 lucy:[{name:'Rainbow Heel',mx:'kick_high',dmg:52,kb:4,stun:30,launch:12,fx:'light'},{name:'Colour Burst',pose:'push',dmg:58,kb:22,fx:'light'}],
 clawman:[{name:'Moon Kick',mx:'kick_spin',dmg:54,go:[3,12],kb:12},{name:'Triple Rake',clip:'Sword_Regular_A',a:15,dmg:24,two:[6,12],go:[4,11],fx:'steel'}],
 pandaman:[{name:'Bamboo Break',mx:'sweep',pose:'sweep',low:1,kd:1,dmg:52},{name:'Hundred Paws',mx:'jabcross',a:13,dmg:34,two:[9],go:[4,11]}],
 yellowman:[{name:'Swing Through',mx:'kick_hurricane',dmg:54,go:[3,14,-6]},{name:'Web Snatch',pose:'yank',dmg:46,reach:170,kb:-9,stun:30}],
 glint:[{name:'Dock Kick',mx:'kick_front',dmg:56,kd:1,kb:16},{name:'Laser Elbow',mx:'elbow',dmg:60,go:[4,15],kb:14,fx:'light'}],
 pole:[{name:'Grounded',mx:'kick_low',low:1,kd:1,dmg:50,fx:'zap'},{name:'High Voltage',pose:'clap',dmg:58,stun:32,kb:6,fx:'zap'}]};
for(const c of ROSTER){const[k,p]=ENDS[c.id];c.mv.endk={s:9,a:5,r:22,reach:125,kb:14,stun:26,pose:'kick',heavyish:1,lunge:5,...k};c.mv.endp={s:10,a:5,r:23,reach:125,kb:14,stun:26,pose:'hand',heavyish:1,go:[3,12],...p};c.mv.light2.kchain='endk';c.mv.fheavy.chain='endp'}
// How each champion is meant to be played: one or two styles, the range they want, what they are good and bad at, and a way in. Every style gives a small real edge (STYLES)
const STYLES={Rushdown:'jab and cross recover faster',Grappler:'throws reach further and hurt more',Zoner:'specials that land fill the super meter faster',Balanced:'the super meter fills faster',Technical:'counters and punishes hurt more','Mix-up':'the sweep and launcher come out faster','Weapon specialist':'heavy blows wear a guard down faster'};
const PLAY={
 volkar:[['Weapon specialist','Zoner'],'Long','a very long reach','slow, open when a swing misses','Stay at the tip of the glaive and throw the Thunder Spear at anyone who backs off.'],
 kade:[['Rushdown'],'Close','the fastest feet, moves that travel','light damage per hit','Dash in, start with the jab, leave with Phase Heel before they answer.'],
 ravenna:[['Mix-up','Technical'],'Middle','a whip that pulls them in, a strike from behind','small rewards without a combo','Reel them in, then make them guess between the sweep and the throw.'],
 bulwark:[['Grappler'],'Close','hits both sides, shrugs off light blows','a slow walk','Walk them to the wall behind your guard, then throw or slam.'],
 chris:[['Weapon specialist','Balanced'],'Long','big sword blows that carry him forward','slow to start','Let them miss, then answer with Hostile Takeover.'],
 dt:[['Balanced','Grappler'],'Middle','every blow lands twice','little health, slow feet','Launch with Trident Toss and let the echo do the rest.'],
 ember:[['Zoner'],'Far','fireballs and kicks that push away','weak when cornered','Make them jump or block a fireball, and meet them with Phoenix Wheel.'],
 viridia:[['Technical','Zoner'],'Middle','specials and enders that lift','slow back punch','Lift them with a hex, then juggle: that is where the damage is.'],
 thunraz:[['Weapon specialist','Zoner'],'Middle','a hammer that hits on the way out and back','slow swings','Throw the hammer and walk in behind it.'],
 kestrel:[['Rushdown','Balanced'],'Middle','closes any gap, leaves just as fast','short jab','Rocket Hook in, Thruster Kick out, never stand still.'],
 mohan:[['Balanced','Technical'],'Middle','an answer to everything, long stuns','no single big weapon','Block, punish with Shield Bash, and follow up while they reel.'],
 brakka:[['Grappler'],'Close','hits harder the more he is hurt','slow, easy to keep out','Take a hit to give one, and throw anyone who only blocks.'],
 skein:[['Rushdown','Mix-up'],'Close','jumps highest, pulls them in','low damage per hit','Yank them in with silk, then sweep or launch.'],
 abra:[['Technical','Zoner'],'Far','the longest stun: Stopped Clock','poor up close','Keep them out with seconds; a Stopped Clock is a free combo.'],
 dhamaka:[['Zoner','Weapon specialist'],'Far','floor chakris, blasts that push away','slow feet','Make them jump the chakri and meet them with the launcher.'],
 onyx:[['Grappler','Zoner'],'Middle','two rockets at once, shrugs off light blows','heavy, slow recovery; the rockets can be jumped','Follow the rockets in: they must block or jump, so throw them.'],
 mayavi:[['Mix-up'],'Close','vanishes, strikes from behind','weak if they guess right','Show them the front, then hit the back.'],
 jamuni:[['Grappler','Balanced'],'Middle','ground-shaking blows, shrugs off light ones','the slowest feet','Royal Stomp to lift them, Golden Backhand to send them off.'],
 lucy:[['Balanced','Zoner'],'Middle','a shield that pushes everyone back','needs space','Prism Push for room, then a light pulse as they come back in.'],
 clawman:[['Rushdown','Weapon specialist'],'Close','claws that hit three times','short reach','Get in and stay in: Claw Rake wears a guard down.'],
 pandaman:[['Mix-up','Balanced'],'Close','low tumbles and rolling pandas','no long moves','Bowl a panda, then tumble in low while they stand.'],
 yellowman:[['Technical','Mix-up'],'Far','pulls them in from half the screen','little damage at range','Golden Yank, then the launcher before they recover.'],
 glint:[['Rushdown','Zoner'],'Middle','quick eye shots, a dropkick that closes in','few big hits','Poke with eye shots, dropkick when they stop to block.'],
 pole:[['Technical'],'Middle','long stuns on every big blow','slow, few ways in','Wait for a miss: Short Circuit leaves time for a full combo.']};
for(const c of ROSTER){const m=c.mv,is=c.play=PLAY[c.id][0];if(is.includes('Rushdown')){m.light.r-=1;m.light2.r-=2}if(is.includes('Grappler')){m.throw.reach+=12;m.throw.dmg+=10}if(is.includes('Mix-up')){m.sweep.s-=1;m.bheavy.s-=1}}
// the big bruisers shrug off one light blow while they wind up their heavy strike
const TOUGH=new Set(['bulwark','brakka','jamuni','thunraz','onyx']);
for(const c of ROSTER)for(const k in c.mv)c.mv[k].key=k;
// A move plays a motion-captured fighting clip (mx, Mixamo) or a library clip (clip). Display only: the frame data above decides every hit.
// Weapon users keep their weapon swings; everything thrown with fists or feet uses the fight capture. lean: the clip does not throw the body into the blow itself.
const SWORDS=new Map([['chris',{}],['volkar',{grip:.42}],['dt',{grip:.42}],['thunraz',{one:1}],['dhamaka',{one:1}]]); // who swings a weapon with the clips of swings.js, and how it is held
for(const c of ROSTER)if(SWORDS.has(c.id))for(const k in c.mv){const m=c.mv[k];if(/^Sword/.test(m.clip||''))m.clip=m.clip==='Sword_Attack'?(/gr/.test(m.fx||'')?'CUT_slam':'CUT_down'):k==='light3'?'CUT_rise':m.clip==='Sword_Regular_B'?'CUT_thrust':'CUT_flat'}
const ARMED=c=>!['fists','palms','flame','silk','hex','shell'].includes(c.weapon);
for(const c of ROSTER){const armed=ARMED(c),sword=n=>/^(Sword|CUT)/.test(n||''),mocap=(m,n)=>{m.mx=n;m.clip=undefined},{light3,heavy,special}=c.mv;
  if(c.id==='chris'){c.mv.light2.mx=undefined;c.mv.light2.clip='CUT_short';special.clip='CUT_shoulder'}
  if(!armed||!sword(c.finClip))mocap(light3,c.fin==='upper'?'uppercut':'hook_rear');
  if(heavy.pose==='kick')mocap(heavy,'kick_high');else if(heavy.clip==='Melee_Hook')mocap(heavy,c.weapon==='fists'?'hook':'hook_rear');else if(!armed&&sword(heavy.clip))mocap(heavy,'elbow');
  if(special.clip==='Spell_Simple_Enter'&&!['hammer','beacon','shock'].includes(c.special))mocap(special,'cast')}
// What each champion strikes with. Names from swings.js, or a captured clip after "mx." (os_: Ohio State University, the rest Mixamo). Only the picture: speed, reach and damage come from the tables above
const OWN={
 volkar:{light:'CUT_poke',light2:'CUT_butt',light3:'CUT_thrust',bheavy:'CUT_rise',fheavy:'mx.os_side',sweep:'CUT_low',special:'CAST_throw',bkick:'mx.os_push'},
 kade:{light2:'CLAW_r',light3:'CLAW_x',heavy:'TWIN_stab',special:'TWIN_stab',bpunch:'TWIN_two',endp:'TWIN_two',fheavy:'mx.os_crescent',sweep:'LOW_slide',bkick:'mx.os_spinback'},
 ravenna:{light:'HIT_backfist',light2:'mx.elbow',light3:'WHIP_side',heavy:'WHIP_crack',special:'WHIP_side',bpunch:'WHIP_reel',endk:'WHIP_reel',bheavy:'mx.knee',fheavy:'mx.os_spincrescent',sweep:'LOW_sweep'},
 bulwark:{light2:'HIT_haymaker',light3:'mx.elbow',heavy:'HIT_over',bheavy:'HIT_scoop',fheavy:'mx.os_push',sweep:'LOW_swipe',special:'HIT_club',bpunch:'HIT_club',bkick:'HIT_stomp',endk:'HIT_stomp',endp:'HIT_club',roll:'mx.os_retreat'},
 chris:{light3:'CUT_flat',bheavy:'CUT_rise',endk:'CUT_down',fheavy:'mx.kick_front',sweep:'CUT_low',bkick:'mx.os_push'},
 dt:{light:'CUT_poke',light2:'CUT_butt',light3:'CUT_flat',special:'CUT_thrust',bpunch:'CUT_rise',sweep:'CUT_low',fheavy:'mx.os_axe',roll:'mx.os_retreat'},
 ember:{light:'HIT_palmL',light2:'HIT_palmR',light3:'mx.elbow',special:'CAST_push',bpunch:'HIT_shove',endp:'HIT_shove',bheavy:'HIT_lift',fheavy:'mx.kick_spin',sweep:'LOW_sweep',bkick:'mx.os_spincrescent'},
 viridia:{light:'HIT_backfist',light2:'HIT_palmR',light3:'HIT_lift',heavy:'CAST_push',special:'CAST_lift',bheavy:'CAST_lift',bpunch:'CAST_drop',endp:'CAST_drop',fheavy:'mx.os_crescent',sweep:'LOW_sweep',roll:'mx.os_dodge'},
 thunraz:{light2:'CUT_short',light3:'CUT_flat',bheavy:'CUT_rise',special:'CAST_throw',fheavy:'mx.os_push',sweep:'CUT_low'},
 kestrel:{light3:'mx.elbow',heavy:'HIT_shove',special:'HIT_palmR',fheavy:'mx.os_spinback',sweep:'LOW_slide',endk:'mx.os_side'},
 mohan:{light3:'mx.elbow',bpunch:'HIT_shield',endp:'HIT_shield',special:'CAST_lift',fheavy:'mx.kick_front',sweep:'LOW_sweep'},
 brakka:{light:'HIT_backfist',light2:'mx.hook_rear',light3:'HIT_over',heavy:'HIT_haymaker',bheavy:'HIT_scoop',bpunch:'HIT_club',endp:'HIT_club',fheavy:'mx.kick_front',sweep:'LOW_swipe',roll:'mx.os_retreat'},
 skein:{light2:'mx.elbow',light3:'mx.knee',special:'HIT_palmL',fheavy:'mx.kick_hurricane',sweep:'LOW_slide',heavy:'mx.os_crescent'},
 abra:{light:'HIT_palmL',light2:'HIT_palmR',light3:'HIT_lift',heavy:'CAST_point',special:'CAST_clock',bpunch:'CAST_clock',endp:'HIT_shove',bheavy:'HIT_lift',sweep:'LOW_sweep',fheavy:'mx.os_roundbody',endk:'mx.os_back',roll:'mx.os_dodge'},
 dhamaka:{light2:'CUT_short',special:'CAST_bowl',bheavy:'mx.knee',fheavy:'mx.kick_front',endp:'CUT_slam',sweep:'CUT_low',roll:'mx.os_retreat'},
 onyx:{light2:'HIT_over',heavy:'HIT_haymaker',special:'CAST_brace',fheavy:'mx.os_side',sweep:'LOW_swipe',light3:'mx.hook_rear',roll:'mx.os_retreat'},
 mayavi:{light2:'HIT_backfist',light3:'HIT_lift',heavy:'CAST_point',special:'CAST_throw',bheavy:'mx.knee',fheavy:'mx.kick_spin',sweep:'LOW_sweep',bkick:'mx.os_spinback',roll:'mx.os_dodge'},
 jamuni:{light:'HIT_backfist',light2:'mx.hook',light3:'HIT_over',heavy:'HIT_haymaker',special:'HIT_club',bheavy:'HIT_scoop',bkick:'HIT_stomp',fheavy:'mx.os_side',sweep:'LOW_swipe',roll:'mx.os_retreat'},
 lucy:{light:'HIT_palmL',heavy:'HIT_shove',special:'HIT_palmR',bpunch:'HIT_shove',endp:'CAST_lift',fheavy:'mx.kick_high',sweep:'LOW_sweep',endk:'mx.os_axe'},
 clawman:{light:'CLAW_l',light2:'CLAW_r',light3:'CLAW_rise',heavy:'CLAW_x',bpunch:'CLAW_rake',endp:'CLAW_rake',special:'CAST_throw',bheavy:'mx.knee',fheavy:'mx.kick_side',sweep:'LOW_slide',endk:'mx.os_spincrescent'},
 pandaman:{light2:'mx.hook',light3:'HIT_over',heavy:'mx.elbow',special:'CAST_bowl',bheavy:'HIT_scoop',endk:'LOW_slide',sweep:'LOW_sweep',fheavy:'mx.os_roundbody'},
 yellowman:{light2:'mx.hook_rear',light3:'mx.knee',special:'HIT_palmL',bpunch:'WHIP_reel',endp:'WHIP_reel',fheavy:'mx.os_double',sweep:'LOW_slide'},
 glint:{light3:'mx.elbow',special:'CAST_temple',bpunch:'HIT_butt',fheavy:'mx.os_side',sweep:'LOW_slide',heavy:'mx.os_axe'},
 pole:{light2:'HIT_over',light3:'mx.hook',special:'CAST_push',bpunch:'HIT_clap',endp:'HIT_clap',bheavy:'HIT_scoop',sweep:'LOW_swipe',fheavy:'mx.os_axe',roll:'mx.os_retreat'}};
const KICK_NAME={kick_side:'Side Kick',kick_front:'Front Kick',kick_high:'High Kick',kick_spin:'Spinning Kick',kick_hurricane:'Hurricane Kick',os_side:'Side Kick',os_push:'Push Kick',os_crescent:'Crescent Kick',os_spincrescent:'Spinning Crescent',os_spinback:'Spinning Back Kick',os_axe:'Axe Kick',os_roundbody:'Body Roundhouse',os_double:'Double Kick'};
for(const c of ROSTER)for(const[k,n]of Object.entries(OWN[c.id])){const m=c.mv[k],mx=n.startsWith('mx.');m.mx=mx?n.slice(3):undefined;m.clip=mx?undefined:n;if(k==='fheavy')m.name=KICK_NAME[m.mx]}
// how high above the feet each kind of attack hits (sim pixels, before scale)
const HY={qs:35,dbl:90,kick:95,round:118,upper:140,sweep:25,stomp:55,akick:95};
// seconds into each animation where the blow lands (measured offline from the clips)
const SWINGS=makeSwings(THREE),IMPACT={...SWINGS.impact,Sword_Regular_C:.5,Shield_OneShot:.3,Roll:.35,Sword_Attack:.433,Sword_Regular_A:.233,Sword_Regular_B:.233,Spell_Simple_Enter:.5};

//<pose>
// Hand-made poses for what no clip covers: blocks, the dive stomp, supers, finishers.
// Each entry: the direction a bone points, in the model's own space (+Z forward, +Y up, -X = its right side).
const STANCE={Spine:[0,1,.12],RightUpLeg:[-.15,-1,.28],RightLeg:[-.08,-1,-.12],LeftUpLeg:[.15,-1,-.22],LeftLeg:[.08,-1,-.05]};
const mp=(...o)=>Object.assign({},...o);
const P3={
 block:{Spine:[0,1,.05],RightArm:[-.35,-.35,.85],RightForeArm:[.45,.85,.25],LeftArm:[.35,-.35,.85],LeftForeArm:[-.45,.85,.25]},
 swing0:mp(STANCE,{Spine:[0,.97,-.25],RightArm:[-.25,.9,-.35],RightForeArm:[-.1,.85,-.5],LeftArm:[.25,.9,-.3],LeftForeArm:[.1,.85,-.45]}),
 swing1:mp(STANCE,{Spine:[0,.8,.6],RightArm:[-.15,-.25,1],RightForeArm:[-.05,-.45,.9],LeftArm:[.15,-.25,1],LeftForeArm:[.05,-.45,.9],RightUpLeg:[-.15,-1,.45],RightLeg:[-.1,-1,-.1]}),
 stomp0:{Spine:[0,1,-.2],RightArm:[-.4,.85,.1],RightForeArm:[-.2,1,.1],LeftArm:[.4,.85,.1],LeftForeArm:[.2,1,.1],RightUpLeg:[-.12,-.2,.95],RightLeg:[-.1,-.95,.1],LeftUpLeg:[.12,-.5,.8],LeftLeg:[.1,-.95,-.1]},
 stomp1:{Spine:[0,.9,.4],RightArm:[-.35,-.6,.7],LeftArm:[.35,-.6,.7],RightUpLeg:[-.12,-.85,.5],RightLeg:[-.1,-1,.2],LeftUpLeg:[.12,-.9,-.1],LeftLeg:[.1,-1,-.3]},
 stomp2:{Spine:[0,.85,.45],RightUpLeg:[-.15,-.4,.9],RightLeg:[-.1,-1,-.1],LeftUpLeg:[.15,-.5,.85],LeftLeg:[.1,-1,-.15],dy:-.25},
 cguard:{RightArm:[-.35,-.4,.85],RightForeArm:[.4,.85,.3],LeftArm:[.35,-.4,.85],LeftForeArm:[-.4,.85,.3]},
 raise:mp(STANCE,{Spine:[0,1,-.14],Neck:[0,1,-.25],RightArm:[-.2,1,.06],RightForeArm:[-.04,1,.02],LeftArm:[.5,-.8,.15],LeftForeArm:[.3,-.85,.45]}),
 webL:mp(STANCE,{Spine:[.1,.97,.2],LeftArm:[.1,.06,1],LeftForeArm:[.02,.05,1],RightArm:[-.45,-.55,.25],RightForeArm:[-.05,.35,1]}),webR:mp(STANCE,{Spine:[-.1,.97,.2],RightArm:[-.1,.06,1],RightForeArm:[-.02,.05,1],LeftArm:[.45,-.55,.25],LeftForeArm:[.05,.35,1]}),
 send:mp(STANCE,{Spine:[0,.96,.24],RightArm:[-.22,.06,1],RightForeArm:[-.08,.14,1],LeftArm:[.22,.06,1],LeftForeArm:[.08,.14,1]}),
 sWind:mp(STANCE,{Spine:[-.12,1,-.04],LeftArm:[-.45,-.15,.55],LeftForeArm:[-.9,.15,.15],RightArm:[-.35,-.8,.45],RightForeArm:[-.15,.75,.65]}),
 sThrow:mp(STANCE,{Spine:[.1,1,.18],LeftArm:[.55,.05,1],LeftForeArm:[.45,.08,1],RightArm:[-.4,-.85,.1],RightForeArm:[-.2,.4,.6]}),
 sWait:mp(STANCE,{LeftArm:[.3,-.35,.9],LeftForeArm:[.12,.25,1],RightArm:[-.35,-.8,.45],RightForeArm:[-.15,.75,.65]}),
 sCatch:mp(STANCE,{Spine:[0,1,.12],LeftArm:[.2,.15,1],LeftForeArm:[.06,.4,1],RightArm:[-.35,-.8,.45],RightForeArm:[-.15,.75,.65]}),
 corePress:mp(STANCE,{Spine:[0,1,-.05],RightArm:[-.3,-.75,.45],RightForeArm:[.55,.35,.75],LeftArm:[.35,-.85,.25],LeftForeArm:[.2,.6,.6]}),
 eyeCharge:mp(STANCE,{Spine:[0,1,-.04],Neck:[0,1,.3],RightArm:[-.55,-.82,.12],RightForeArm:[-.15,-.45,.85],LeftArm:[.55,-.82,.12],LeftForeArm:[.15,-.45,.85]}),
 volt:mp(STANCE,{Spine:[0,1,-.12],Neck:[0,1,.08],RightArm:[-.85,-.6,.05],RightForeArm:[-.8,.35,.5],LeftArm:[.85,-.6,.05],LeftForeArm:[.8,.35,.5]}),
 voltOut:mp(STANCE,{Spine:[0,.97,.2],RightArm:[-.25,.38,1],RightForeArm:[-.05,.12,1],LeftArm:[.3,-.42,1],LeftForeArm:[.05,.02,1]}),
 eyeBlast:mp(STANCE,{Spine:[0,1,.13],Neck:[0,1,.16],RightArm:[-.42,-.9,-.22],RightForeArm:[-.22,-.95,.2],LeftArm:[.42,-.9,-.22],LeftForeArm:[.22,-.95,.2]}),
 coreBrace:mp(STANCE,{Spine:[0,1,-.28],Neck:[0,1,.1],RightArm:[-.85,-.35,-.25],RightForeArm:[-.8,-.25,-.2],LeftArm:[.85,-.35,-.25],LeftForeArm:[.8,-.25,-.2],dy:-.05}),
 overhead:mp(STANCE,{Spine:[0,1,-.16],Neck:[0,1,.1],RightArm:[-.92,.42,-.05],RightForeArm:[.3,1,-.12],LeftArm:[.92,.42,-.05],LeftForeArm:[-.3,1,-.12]}), // like fists, with the elbows out so that the face shows
 fists:mp(STANCE,{Spine:[0,1,-.18],Neck:[0,1,-.2],RightArm:[-.18,1,.1],RightForeArm:[-.03,1,.12],LeftArm:[.18,1,.1],LeftForeArm:[.03,1,.12]}),
 pound:mp(STANCE,{Spine:[0,.9,.4],Neck:[0,.85,.5],RightArm:[-.25,-.75,.6],RightForeArm:[-.05,-1,.2],LeftArm:[.25,-.75,.6],LeftForeArm:[.05,-1,.2],dy:-.1}),
 slam:mp(STANCE,{Spine:[0,.82,.55],RightArm:[-.15,-.3,1],RightForeArm:[-.05,-.6,.85],LeftArm:[.4,-.7,.3],LeftForeArm:[.2,-.6,.7],dy:-.08}),
 prismAim:mp(STANCE,{Spine:[.08,1,.06],Spine2:[.1,1,0],LeftArm:[.04,.02,1],LeftForeArm:[.0,.02,1],RightArm:[-.35,-.8,.45],RightForeArm:[-.15,.75,.65],dy:-.05}),
 choke:mp(STANCE,{Spine:[0,1,.1],RightArm:[-.1,.42,1],RightForeArm:[-.02,.5,1],LeftArm:[.4,-.85,-.1],LeftForeArm:[.2,-.5,.6]}),
 spread:mp(STANCE,{Spine:[0,1,-.12],Neck:[0,1,-.1],RightArm:[-1,.18,.2],RightForeArm:[-.8,.55,.35],LeftArm:[1,.18,.2],LeftForeArm:[.8,.55,.35]}),
 // a dash in mid-air. Towards the opponent: chest first, one leg trailing. Away: the chest stays behind the guard and the feet follow
 dashF:mp(STANCE,{Spine:[0,.8,.6],Neck:[0,.95,.3],RightArm:[-.5,-.5,-.7],RightForeArm:[-.3,-.35,-.88],LeftArm:[.4,-.45,.8],LeftForeArm:[-.05,.35,.93],RightUpLeg:[-.12,-.3,.95],RightLeg:[-.06,-.9,-.42],LeftUpLeg:[.1,-.66,-.74],LeftLeg:[.05,-.28,-.96]}),
 dashB:mp(STANCE,{Spine:[0,.93,-.36],Neck:[0,1,.12],RightArm:[-.4,-.35,.85],RightForeArm:[.25,.8,.55],LeftArm:[.4,-.3,.87],LeftForeArm:[-.2,.7,.68],RightUpLeg:[-.16,-.4,.9],RightLeg:[-.08,-.72,.68],LeftUpLeg:[.16,-.78,.6],LeftLeg:[.08,-.86,.5]}),
 level:{Blade:[0,-.1,1]}, // a long shaft stays level in a sprint
 none:{}};
// back + punch and back + kick moves no clip covers: 0 wind-up, 1 the blow, 2 after it
Object.assign(P3,{dbl0:P3.fists,dbl1:P3.pound,dbl2:P3.pound,drop0:P3.raise,drop1:P3.slam,drop2:P3.slam,clap0:P3.spread,clap1:P3.send,clap2:P3.send,yank0:P3.webR,yank1:P3.webR,push1:P3.send,push2:P3.send,
 yank2:mp(STANCE,{Spine:[0,1,-.22],RightArm:[-.4,-.7,-.35],RightForeArm:[-.1,.35,.9],LeftArm:[.4,-.7,-.2],LeftForeArm:[.1,.35,.9]}),
 push0:mp(STANCE,{Spine:[0,1,-.16],RightArm:[-.45,-.75,-.4],RightForeArm:[-.05,.35,.9],LeftArm:[.45,-.75,-.4],LeftForeArm:[.05,.35,.9]}),
 butt0:mp(STANCE,{Spine:[0,1,-.38],Neck:[0,1,-.4],RightArm:[-.6,-.7,-.2],RightForeArm:[-.2,-.2,.95],LeftArm:[.6,-.7,-.2],LeftForeArm:[.2,-.2,.95]}),
 butt1:mp(STANCE,{Spine:[0,.72,.7],Neck:[0,.5,.85],RightArm:[-.5,-.7,-.45],RightForeArm:[-.2,-.8,.4],LeftArm:[.5,-.7,-.45],LeftForeArm:[.2,-.8,.4]}),
 qs0:mp(STANCE,{Spine:[0,1,-.16],RightUpLeg:[-.14,.12,1],RightLeg:[-.08,-1,.12],RightArm:[-.8,.1,.3],RightForeArm:[-.4,.75,.4],LeftArm:[.8,.1,.3],LeftForeArm:[.4,.75,.4]}),
 qs1:mp(STANCE,{Spine:[0,.92,.34],RightUpLeg:[-.2,-.78,.62],RightLeg:[-.08,-1,-.18],LeftUpLeg:[.2,-.85,.3],LeftLeg:[.1,-.9,-.5],RightArm:[-.75,-.55,.2],RightForeArm:[-.4,-.7,.5],LeftArm:[.75,-.55,.2],LeftForeArm:[.4,-.7,.5],dy:-.13})});
// the loser in a finisher: vp names the pose they are left in
Object.assign(P3,{vLie:{Spine:[.03,1,-.02],Neck:[.22,1,.02],RightUpLeg:[-.13,-1,.05],RightLeg:[-.07,-1,-.07],LeftUpLeg:[.2,-1,.20],LeftLeg:[.16,-.92,-.40],RightArm:[-.78,-.60,-.12],RightForeArm:[-.42,-.86,.12],LeftArm:[.93,-.10,-.16],LeftForeArm:[.72,.62,-.06]},vKneel:{Spine:[0,.9,.42],Neck:[0,.7,.7],RightUpLeg:[-.2,-1,.1],RightLeg:[-.06,-.12,-1],LeftUpLeg:[.2,-1,.1],LeftLeg:[.06,-.12,-1],RightArm:[-.4,-.9,.15],RightForeArm:[-.15,-.95,.3],LeftArm:[.4,-.9,.15],LeftForeArm:[.15,-.95,.3],dy:-.42},
 vClutch:{Spine:[0,.86,.52],Neck:[0,.75,.65],RightArm:[-.35,-.8,.5],RightForeArm:[.75,.1,.65],LeftArm:[.35,-.75,.55],LeftForeArm:[-.75,-.05,.65],RightUpLeg:[-.2,-.92,.45],RightLeg:[-.1,-1,-.3],LeftUpLeg:[.2,-.95,.2],LeftLeg:[.1,-1,-.35],dy:-.09},
 vPlead:{Spine:[0,1,-.1],Neck:[0,.85,-.5],RightUpLeg:[-.2,-1,.1],RightLeg:[-.06,-.12,-1],LeftUpLeg:[.2,-1,.1],LeftLeg:[.06,-.12,-1],RightArm:[-.55,-.8,.3],RightForeArm:[-.35,-.1,.9],LeftArm:[.5,-.85,.2],LeftForeArm:[.3,-.7,.6],dy:-.42},
 vBrace:{Spine:[0,.86,.5],Neck:[0,.9,.35],RightArm:[-.3,.12,.95],RightForeArm:[-.08,.35,.93],LeftArm:[.3,.12,.95],LeftForeArm:[.08,.35,.93],RightUpLeg:[-.16,-.8,.6],RightLeg:[-.08,-1,-.25],LeftUpLeg:[.18,-.9,-.4],LeftLeg:[.08,-.8,-.6],dy:-.12},
 vLookUp:{Spine:[0,1,-.16],Neck:[0,.8,-.6],RightArm:[-.6,-.75,.25],RightForeArm:[-.35,-.2,.9],LeftArm:[.6,-.75,.25],LeftForeArm:[.35,-.2,.9]},
 vArch:{Spine:[0,1,-.4],Neck:[0,.55,-.85],RightArm:[-.95,-.15,-.3],RightForeArm:[-.8,-.3,-.5],LeftArm:[.95,-.15,-.3],LeftForeArm:[.8,-.3,-.5],RightUpLeg:[-.16,-1,-.2],RightLeg:[-.06,-.9,-.45],LeftUpLeg:[.16,-1,.06],LeftLeg:[.06,-.9,-.5]}});
// the grab: who is held, and how. Hands are laid on the body by holdOn
Object.assign(P3,{
 grab0:mp(STANCE,{Spine:[0,1,.1],RightArm:[-.8,-.45,.25],RightForeArm:[-.35,.2,.9],LeftArm:[.8,-.45,.25],LeftForeArm:[.35,.2,.9]}),
 grab1:mp(STANCE,{Spine:[0,.9,.42],LeftUpLeg:[.12,-.75,.66],LeftLeg:[.06,-1,-.16],RightUpLeg:[-.14,-.9,-.42],RightLeg:[-.06,-.85,-.5],RightArm:[-.3,-.05,1],RightForeArm:[.06,.1,1],LeftArm:[.3,-.05,1],LeftForeArm:[-.06,.1,1],dy:-.07}),
 clinch:mp(STANCE,{Spine:[0,1,.06],RightArm:[-.55,-.6,.55],RightForeArm:[.15,.35,.9],LeftArm:[.55,-.6,.55],LeftForeArm:[-.15,.35,.9]}),
 scoop:mp(STANCE,{Spine:[0,.72,.7],Neck:[0,.85,.5],RightUpLeg:[-.42,-.62,.66],RightLeg:[-.1,-.85,-.5],LeftUpLeg:[.42,-.62,.66],LeftLeg:[.1,-.85,-.5],RightArm:[-.5,-.6,.6],RightForeArm:[.1,-.2,1],LeftArm:[.5,-.6,.6],LeftForeArm:[-.1,-.2,1],dy:-.24}),
 hoist:mp(STANCE,{Spine:[0,1,-.1],Neck:[0,1,-.2],RightUpLeg:[-.34,-1,.16],RightLeg:[-.1,-1,-.1],LeftUpLeg:[.34,-1,-.1],LeftLeg:[.1,-1,-.12],RightArm:[-.5,.85,.1],RightForeArm:[-.1,1,.06],LeftArm:[.5,.85,.1],LeftForeArm:[.1,1,.06]}),
 hurl:mp(STANCE,{Spine:[0,.66,.75],Neck:[0,.8,.6],RightUpLeg:[-.3,-.66,.7],RightLeg:[-.08,-.92,-.4],LeftUpLeg:[.3,-.9,-.3],LeftLeg:[.08,-.8,-.6],RightArm:[-.3,-.6,.75],RightForeArm:[-.05,-.75,.65],LeftArm:[.3,-.6,.75],LeftForeArm:[.05,-.75,.65],dy:-.2}),
 throat:mp(STANCE,{Spine:[0,1,-.05],Neck:[0,1,-.12],RightArm:[-.6,-.75,-.3],RightForeArm:[-.2,.1,1],LeftArm:[.25,.3,1],LeftForeArm:[.05,.3,1]}),
 cock:mp(STANCE,{Spine:[0,1,-.14],Neck:[0,1,-.05],RightArm:[-.65,.35,-.65],RightForeArm:[-.3,.95,.1],LeftArm:[.25,.3,1],LeftForeArm:[.05,.3,1]}),
 smite:mp(STANCE,{Spine:[0,.86,.5],LeftUpLeg:[.12,-.8,.6],LeftLeg:[.06,-1,-.1],RightUpLeg:[-.14,-.9,-.4],RightLeg:[-.06,-.88,-.45],RightArm:[-.1,-.1,1],RightForeArm:[.1,-.1,1],LeftArm:[.6,-.7,-.2],LeftForeArm:[.3,-.3,.8],dy:-.08}),
 // the one who is held
 held0:mp(STANCE,{Spine:[0,1,-.12],Neck:[0,1,-.3],RightArm:[-.6,-.3,.7],RightForeArm:[.3,.35,.85],LeftArm:[.6,-.3,.7],LeftForeArm:[-.3,.35,.85]}),
 hung:{Spine:[0,1,-.14],Neck:[0,.9,-.45],RightArm:[-.45,.1,.85],RightForeArm:[.45,.6,.65],LeftArm:[.45,.1,.85],LeftForeArm:[-.45,.6,.65],RightUpLeg:[-.12,-1,.12],RightLeg:[-.04,-.9,-.42],LeftUpLeg:[.12,-1,-.08],LeftLeg:[.04,-.95,-.3]},
 gut:mp(STANCE,{Spine:[0,.62,.78],Neck:[0,.35,.9],RightUpLeg:[-.16,-.85,.5],RightLeg:[-.06,-.92,-.38],LeftUpLeg:[.16,-.85,.5],LeftLeg:[.06,-.92,-.38],RightArm:[-.3,-.6,.7],RightForeArm:[.3,-.5,.8],LeftArm:[.3,-.6,.7],LeftForeArm:[-.3,-.5,.8],dy:-.1}),
 limp:{RightArm:[-.6,.35,-.75],RightForeArm:[-.25,.3,-.95],LeftArm:[.6,.35,-.75],LeftForeArm:[.25,.3,-.95],RightUpLeg:[-.14,-.95,-.05],RightLeg:[-.05,-.55,-.85],LeftUpLeg:[.14,-.9,.3],LeftLeg:[.05,-.7,-.7],Neck:[0,.75,-.7]}});
// carried overhead: the model itself stays upright while the clip lies down, so +z is towards the thrower: legs trail level behind the hands, arms and head hang
P3.fold=mp(P3.gut,{Spine:[0,.84,.54],Neck:[0,.7,.7]});
P3.carried={RightArm:[-.55,-.62,-.5],RightForeArm:[-.25,-.9,-.3],LeftArm:[.55,-.62,-.5],LeftForeArm:[.25,-.9,-.3],RightUpLeg:[-.13,-.16,1],RightLeg:[-.04,-.42,.9],LeftUpLeg:[.13,-.30,.95],LeftLeg:[.05,-.62,.78],Neck:[0,-.35,-.9]};
// Ground Breaker, start to finish: gathers, roars, crouches, leaps with one knee up, cocks both fists behind the head, comes down on them, kneels in the crater
Object.assign(P3,{
 gbGather:mp(STANCE,{Spine:[0,.88,.48],Neck:[0,.72,.7],RightArm:[-.8,-.6,.3],RightForeArm:[.5,-.45,.75],LeftArm:[.8,-.6,.3],LeftForeArm:[-.5,-.45,.75],RightUpLeg:[-.42,-.86,-.1],RightLeg:[-.12,-.88,-.46],LeftUpLeg:[.34,-.76,.55],LeftLeg:[.06,-1,-.3],dy:-.08}),
 gbRoar:mp(STANCE,{Spine:[0,1,-.16],Neck:[0,1,-.02],RightArm:[-.93,-.34,-.16],RightForeArm:[-.42,.78,.46],LeftArm:[.93,-.34,-.16],LeftForeArm:[.42,.78,.46],RightUpLeg:[-.42,-.9,-.12],RightLeg:[-.14,-.95,-.3],LeftUpLeg:[.4,-.84,.4],LeftLeg:[.1,-1,-.16]}),
 gbLoad:mp(STANCE,{Spine:[0,.76,.65],Neck:[0,.92,.4],RightArm:[-.5,-.5,-.7],RightForeArm:[-.3,-.8,-.3],LeftArm:[.5,-.5,-.7],LeftForeArm:[.3,-.8,-.3],RightUpLeg:[-.42,-.62,.66],RightLeg:[-.12,-.8,-.6],LeftUpLeg:[.42,-.55,.72],LeftLeg:[.12,-.88,-.46],dy:-.22}),
 gbLeap:mp(STANCE,{Spine:[0,1,.2],Neck:[0,1,.06],RightArm:[-.62,.35,.7],RightForeArm:[-.1,.95,.3],LeftArm:[.62,.35,.7],LeftForeArm:[.1,.95,.3],RightUpLeg:[-.2,-.9,-.4],RightLeg:[-.1,-.72,-.7],LeftUpLeg:[.22,-.35,.9],LeftLeg:[.08,-.95,-.3]}),
 gbCock:mp(STANCE,{Spine:[0,1,-.3],Neck:[0,1,.3],RightArm:[-.7,.68,.14],RightForeArm:[.5,.7,-.5],LeftArm:[.7,.68,.14],LeftForeArm:[-.5,.7,-.5],RightUpLeg:[-.26,-.66,.7],RightLeg:[-.1,-.55,-.83],LeftUpLeg:[.26,-.36,.9],LeftLeg:[.1,-.72,-.7]}),
 gbDrop:mp(STANCE,{Spine:[0,.9,.44],Neck:[0,.86,.5],RightArm:[-.42,.2,.9],RightForeArm:[.24,-.1,.97],LeftArm:[.42,.2,.9],LeftForeArm:[-.24,-.1,.97],RightUpLeg:[-.3,-.8,.5],RightLeg:[-.1,-.8,-.6],LeftUpLeg:[.3,-.55,.8],LeftLeg:[.1,-1,-.12]}),
 gbHit:mp(STANCE,{Spine:[0,.52,.85],Neck:[0,.62,.78],RightArm:[-.42,-.82,.42],RightForeArm:[.16,-.97,.2],LeftArm:[.42,-.82,.42],LeftForeArm:[-.16,-.97,.2],RightUpLeg:[-.36,-.9,.05],RightLeg:[-.1,-.22,-.97],LeftUpLeg:[.42,-.08,.9],LeftLeg:[.08,-1,-.06],dy:-.42}),
 // Crater Leap: sinks and winds up, throws both arms high to lift his weight, right fist drawn back at the top, legs reaching for the floor, lands in a deep squat with that fist in the ground
 clLoad:mp(STANCE,{Spine:[0,.62,.78],Neck:[0,.86,.5],RightArm:[-.55,-.35,-.75],RightForeArm:[-.35,-.55,-.75],LeftArm:[.55,-.35,-.75],LeftForeArm:[.35,-.55,-.75],RightUpLeg:[-.50,-.42,.76],RightLeg:[-.08,-.80,-.60],LeftUpLeg:[.50,-.40,.77],LeftLeg:[.10,-.82,-.56],dy:-.34}),
 clRise:mp(STANCE,{Spine:[0,1,-.06],Neck:[0,1,.18],RightArm:[-.50,.80,.35],RightForeArm:[-.12,1,.10],LeftArm:[.50,.80,.35],LeftForeArm:[.12,1,.10],RightUpLeg:[-.20,-.95,-.24],RightLeg:[-.08,-.80,-.60],LeftUpLeg:[.22,-.98,.05],LeftLeg:[.08,-.90,-.44]}),
 clCock:mp(STANCE,{Spine:[-.10,1,-.10],Neck:[0,.92,.4],RightArm:[-.78,.46,-.42],RightForeArm:[.10,.92,-.38],LeftArm:[.45,.10,.90],LeftForeArm:[.10,.05,1],RightUpLeg:[-.42,-.20,.90],RightLeg:[-.12,-.72,-.70],LeftUpLeg:[.42,-.05,.92],LeftLeg:[.12,-.85,-.50]}),
 clDrop:mp(STANCE,{Spine:[.05,.86,.50],Neck:[0,.84,.54],RightArm:[-.45,.30,.84],RightForeArm:[.12,-.20,.97],LeftArm:[.85,.05,-.30],LeftForeArm:[.55,.10,-.60],RightUpLeg:[-.34,-.72,.62],RightLeg:[-.08,-1,-.06],LeftUpLeg:[.36,-.66,.66],LeftLeg:[.10,-1,.02]}),
 clHit:mp(STANCE,{Spine:[-.06,.46,.89],Neck:[0,.74,.67],RightArm:[-.22,-.86,.46],RightForeArm:[.12,-1,.05],LeftArm:[.80,.42,-.52],LeftForeArm:[.38,.80,-.48],RightUpLeg:[-.62,-.20,.76],RightLeg:[-.06,-.92,-.40],LeftUpLeg:[.62,-.14,.77],LeftLeg:[.10,-.94,-.34],dy:-.46})});
P3.grab2=P3.clinch;
// from one direction to the other along an arc: straight through the middle, opposite directions would snap round in a single frame. Nearly opposite ones go round by the front
const dirMix=(u,v,k)=>{const a=Math.hypot(...u)||1,b=Math.hypot(...v)||1,c=(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/a/b;if(c<-.92){const f=[(u[0]/a+v[0]/b)*.5,.12,1];return k<.5?dirMix(u,f,k*2):dirMix(f,v,k*2-1)}const w=Math.acos(Math.min(1,c)),s=Math.sin(w);if(s<.02)return u.map((x,i)=>x+(v[i]-x)*k);const p=Math.sin((1-k)*w)/s/a,q=Math.sin(k*w)/s/b;return u.map((x,i)=>x*p+v[i]*q)};
const poseMix=(a,b,k)=>{const o={};for(const n of new Set([...Object.keys(a),...Object.keys(b)])){const u=a[n],v=b[n];if(n==='dy')o.dy=lerp(u||0,v||0,k);else if(u&&v)o[n]=u.length===3?dirMix(u,v,k):u.map((x,i)=>x+(v[i]-x)*k);else if(k<.5?u:v)o[n]=u||v}if(!('dy'in o))o.dy=0;return o};
P3.butt2=P3.butt1;P3.qs2=P3.qs1;
const CTRL=['Spine','Spine1','Spine2','Neck','RightArm','RightForeArm','LeftArm','LeftForeArm','RightUpLeg','RightLeg','LeftUpLeg','LeftLeg'];
const _pq=new THREE.Quaternion(),_wq=new THREE.Quaternion(),_dq=new THREE.Quaternion(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3();
// Bend bones toward a pose on top of the playing animation; w fades each bone's override in and out. All in the model's own space: a champion facing left is mirrored, and world rotations go wrong there.
function applyPose(av,pose,k){
  for(const n of CTRL){const b=av.B[n],d=pose[n];let w=av.pw[n]||0;w+=((d?1:0)-w)*k;av.pw[n]=w;
    if(d){_pq.identity();for(let p=b.parent;p&&p!==av.model;p=p.parent)_pq.premultiply(p.quaternion);_wq.copy(_pq).multiply(b.quaternion);
      _v1.copy(av.axis[n]).applyQuaternion(_wq);_v2.set(d[0],d[1],d[2]).normalize();
      _dq.setFromUnitVectors(_v1,_v2).multiply(_wq);(av.aim[n]||(av.aim[n]=new THREE.Quaternion())).copy(_pq.invert().multiply(_dq))}
    if(av.aim[n]&&w>.002)b.quaternion.slerp(av.aim[n],w)}}
//</pose>

// ================= renderer =================
THREE.ColorManagement.legacyMode=false; // treat hex colors as sRGB so the final gamma pass doesn't wash them out
const glc=$('gl'),hc=$('hud');let X=hc.getContext('2d'),HR=1; // HR: overlay pixels per game unit, sharper text on the higher quality levels
// hair and fur thin out by coverage; the picture keeps the higher opacity, or the page behind a see-through canvas (select screen, portraits) shows as speckles in the hair
const STRANDS={alphaToCoverage:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.ZeroFactor,blendEquationAlpha:THREE.MaxEquation};
const renderer=new THREE.WebGLRenderer({canvas:glc,antialias:false,powerPreference:'high-performance'}); // the post chain smooths edges itself; laptops with two graphics chips should use the fast one
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(W,H,false);
renderer.domElement.addEventListener('webglcontextrestored',()=>location.reload()); // after a driver reset the costumes, light and arena pictures are gone: they lived only on the graphics chip
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
// rough cloth and skin do not turn into mirrors when the light comes from behind them at a flat angle
THREE.ShaderChunk.bsdfs=THREE.ShaderChunk.bsdfs.replace('F_Schlick( f0, f90, dotVH )','F_Schlick( f0, max( f90 * mix( 1., .15, smoothstep( .3, .7, roughness ) ), max( f0.r, max( f0.g, f0.b ) ) ), dotVH )');
// The sky behind the fight draws an edge of light along every outline, worked out at each pixel: a plain lamp behind them hardly shows on the bodies and smears over polished floors.
// The only spot lamp in the scene carries its colour, strength and side (skyEdge, set by useStage) and lights nothing by itself. Floors opt out with NO_EDGE, hair (STRAND) and skin keep their own colour.
{const C=THREE.ShaderChunk,L=C.lights_fragment_begin,k='#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )';if(!L.includes(k))console.warn('edge light: shader changed');C.lights_fragment_begin=L.replace(k,'#if 0');
 C.lights_fragment_end+=`
#if NUM_SPOT_LIGHTS > 0 && !defined( NO_EDGE )
{float up=inverseTransformDirection(geometry.normal,viewMatrix).y,sd=smoothstep(-.35,.75,dot(geometry.normal.xy,normalize(spotLights[0].direction.xy)));
vec3 k=material.diffuseColor,q=cross(dFdx(vViewPosition),dFdy(vViewPosition)); // q: the real surface has its say too, the stored direction alone lights up whole folds, thighs and locks of hair
float e=max(0.,1.-max(saturate(dot(geometry.normal,geometry.viewDir)),abs(dot(q,geometry.viewDir))/(length(q)+1e-12)));
#ifdef STRAND
k=(.01+.8*k)*pow(e,2.6);
#elif defined( SOFT_SKIN )
k=(.04+.95*k)*pow(e,5.);
#else
k=(.23+k)*pow(e,4.);
#endif
reflectedLight.directSpecular+=spotLights[0].color*k*sd*mix(1.,.2,smoothstep(.4,.9,up))*(1.-smoothstep(.93,.98,up));}
#endif
`}
// Skin (materials marked SOFT_SKIN): light seeps round the border of the lit side, red furthest, so it ends softly and warmly instead of at a hard line. The lit side itself is unchanged
{const C=THREE.ShaderChunk,put=(k,a,b)=>{if(!C[k].includes(a))console.warn('soft skin: shader changed',k);C[k]=C[k].replace(a,b)},sh=C.lights_fragment_begin.match(/directLight\.color \*= (all\([^?]*\? getShadow\( directionalShadowMap[^;]*);/);
 if(sh)put('lights_fragment_begin',sh[0],`#ifndef SOFT_SKIN\n${sh[0]}\n#else\n{float s=${sh[1]};s=max(s,1.-smoothstep(0.,.2,dot(geometry.normal,directLight.direction)));directLight.color*=vec3(pow(s,.75),s,s);}\n#endif`);
 put('lights_physical_pars_fragment','reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',`#ifdef SOFT_SKIN
	{vec3 W=vec3(.36,.19,.13);float nl=dot(geometry.normal,directLight.direction);vec3 q=max(vec3(nl)+W,0.);irradiance=directLight.color*mix(q*q/(4.*W),vec3(max(nl,0.)),step(W,vec3(nl)));}
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );`)}
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,W/H,.1,600);
const skyEdge=new THREE.SpotLight(),bounce=new THREE.HemisphereLight(0,0xffffff,1);scene.add(skyEdge,skyEdge.target,bounce); // bounce: light the floor throws back up at the fighters
const pr=renderer.getPixelRatio(),rt=new THREE.WebGLRenderTarget(W*pr,H*pr,{samples:4,type:THREE.HalfFloatType}); // multisampled, so edges stay smooth through the post effects
const composer=new THREE.EffectComposer(renderer,rt);composer.renderTarget1.samples=0; // the scene is always drawn into target 2
composer.renderTarget2.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType); // the later steps need to know how far away each pixel is
composer.addPass(new THREE.RenderPass(scene,camera));
// After the scene: contact shading, background blur and glow, all at half size or smaller, then one full-size pass that puts everything together.
const HALF=[0,1,2,3,4,5,6,7,8].map(()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false})),[aoA,aoB,dofA,dofB,...GLOW]=HALF;
const screenPass=(uniforms,fragmentShader,o={})=>{const p=new THREE.ShaderPass(new THREE.ShaderMaterial({uniforms,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader,depthTest:false,depthWrite:false,...o}),'-');p.renderToScreen=false;return p};
const uDepth={value:null},uScene={value:null},uLens={value:new THREE.Vector4()},uFocus={value:new THREE.Vector4(12,30,1,1)}; // lens: half width and height at 1 m, near, far. focus: where the blur starts, how fast it grows, how strong, background brightness
const DEPTH_GL=`uniform sampler2D tDepth;uniform vec4 uLens,uFocus;varying vec2 vUv;
float far(vec2 u){return uLens.z*uLens.w/(uLens.w-(uLens.w-uLens.z)*texture2D(tDepth,u).r);}
float blurAt(float z){return clamp((z-uFocus.x)/uFocus.y,0.,1.);}`;
const aoPass=screenPass({tDepth:uDepth,uLens,uFocus,uPx:{value:new THREE.Vector2()},uN:{value:8}},`${DEPTH_GL}uniform vec2 uPx;uniform int uN;
  vec3 P(vec2 u){float z=far(u);return vec3((u*2.-1.)*uLens.xy*z,z);}
  void main(){vec3 p=P(vUv);if(p.z>45.){gl_FragColor=vec4(1.,p.z,0.,1.);return;}
   vec3 r=P(vUv+vec2(uPx.x,0.))-p,l=p-P(vUv-vec2(uPx.x,0.)),t=P(vUv+vec2(0.,uPx.y))-p,b=p-P(vUv-vec2(0.,uPx.y));
   vec3 n=normalize(cross(abs(t.z)<abs(b.z)?t:b,abs(r.z)<abs(l.z)?r:l));
   float R=.5,a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;vec2 k=R/(p.z*uLens.xy)*.5;
   for(int i=0;i<16;i++){if(i>=uN)break;float q=(float(i)+.5)/float(uN),a=a0+float(i)*2.39996;vec3 v=P(vUv+vec2(cos(a),sin(a))*k*(.06+.94*q*q))-p;float vv=dot(v,v);o+=max(0.,dot(v,n)-.004*p.z*.3)/(vv+.006)*max(0.,1.-vv/(R*R))*(.08+.5*q);}
   gl_FragColor=vec4(clamp(1.-o*.62/float(uN),0.,1.),p.z,0.,1.);}`);
const aoBlur=screenPass({tAo:{value:null},uDir:{value:new THREE.Vector2()}},`uniform sampler2D tAo;uniform vec2 uDir;varying vec2 vUv;
  void main(){vec2 c=texture2D(tAo,vUv).rg;float s=c.r*.25,w=.25;for(int i=1;i<4;i++)for(int k=0;k<2;k++){vec2 q=texture2D(tAo,vUv+uDir*(k==0?float(i):-float(i))).rg;float g=(.22-.05*float(i))*max(0.,1.-abs(q.g-c.g)*3.5);s+=q.r*g;w+=g;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`);
// only what is behind the fight is blurred, and the fighters never smear into it
const dofPick=screenPass({tDiffuse:uScene,tDepth:uDepth,uLens,uFocus,uPx:{value:new THREE.Vector2()}},`uniform sampler2D tDiffuse;uniform vec2 uPx;${DEPTH_GL}
  void main(){vec3 c=vec3(0.);float w=0.,m=0.;for(int i=0;i<4;i++){vec2 u=vUv+uPx*vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5);float b=blurAt(far(u));c+=clamp(texture2D(tDiffuse,u).rgb,0.,6.)*(b+.0005);w+=b+.0005;m+=b;}gl_FragColor=vec4(c/w,m*.25);}`);
const dofBlur=screenPass({tDof:{value:null},uPx:{value:new THREE.Vector2()},uN:{value:12}},`uniform sampler2D tDof;uniform vec2 uPx;uniform int uN;varying vec2 vUv;
  void main(){vec4 c=texture2D(tDof,vUv);vec3 s=c.rgb*(c.a+.01);float w=c.a+.01;for(int i=0;i<22;i++){if(i>=uN)break;float r=sqrt((float(i)+.5)/float(uN)),a=float(i)*2.39996;vec4 q=texture2D(tDof,vUv+vec2(cos(a),sin(a))*r*uPx*max(c.a,.35));s+=q.rgb*q.a;w+=q.a;}gl_FragColor=vec4(s/w,c.a);}`);
// glow: shrink the bright parts step by step, then add the steps back together, which gives a tight core with a wide soft halo
const glowDown=screenPass({tIn:{value:null},uPx:{value:new THREE.Vector2()},uCut:{value:0}},`uniform sampler2D tIn;uniform vec2 uPx;uniform float uCut;varying vec2 vUv;
  vec3 S(float x,float y){return clamp(texture2D(tIn,vUv+uPx*vec2(x,y)).rgb,0.,8.);}
  void main(){vec3 c=S(0.,0.)*.2+(S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.125+(S(-2.,0.)+S(2.,0.)+S(0.,-2.)+S(0.,2.))*.075;
   if(uCut>0.){float l=max(c.r,max(c.g,c.b)),k=clamp(l-uCut+.12,0.,.24);c*=max(k*k/.96,l-uCut)/max(l,.001);}gl_FragColor=vec4(c,1.);}`);
const glowUp=screenPass({tIn:{value:null},uPx:{value:new THREE.Vector2()},uK:{value:1}},`uniform sampler2D tIn;uniform vec2 uPx;uniform float uK;varying vec2 vUv;
  vec3 S(float x,float y){return texture2D(tIn,vUv+uPx*vec2(x,y)).rgb;}
  void main(){gl_FragColor=vec4((S(0.,0.)*4.+(S(-1.,0.)+S(1.,0.)+S(0.,-1.)+S(0.,1.))*2.+S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))/16.*uK,1.);}`,{blending:THREE.AdditiveBlending,transparent:true});
// final grade: to sRGB, a touch of contrast and saturation, vignette, and a flash used on big hits
const grade=screenPass({tDiffuse:uScene,tDepth:uDepth,uLens,uFocus,tAo:{value:null},tDof:{value:null},tGlow:{value:null},uAoFar:{value:1},uSideL:{value:new THREE.Color()},uSideR:{value:new THREE.Color()},uSide:{value:new THREE.Vector2()},uOn:{value:new THREE.Vector3(1,1,1)},uLook:{value:new THREE.Vector4(1,1.06,1,0)},uDark:{value:new THREE.Vector3(-.014,0,.018)},uLite:{value:new THREE.Vector3(.018,.006,-.014)},uFlash:{value:0},uVig:{value:.9},uShock:{value:new THREE.Vector4()},uFx:{value:new THREE.Vector4()},uTime:{value:0},uPx:{value:new THREE.Vector2(1/W,1/H)}},
  // uShock: centre, radius, strength of an expanding pressure wave. uFx: colour fringing, radial blur, finisher grade, X-ray tint. uOn: contact shading, blur, glow. uLook: exposure, contrast, saturation, warmth
  `uniform sampler2D tDiffuse,tAo,tDof,tGlow;uniform float uFlash,uVig,uTime;uniform vec4 uShock,uFx,uLook;uniform vec3 uDark,uLite;uniform vec2 uPx;uniform vec3 uOn;uniform float uAoFar;uniform vec3 uSideL,uSideR;uniform vec2 uSide;${DEPTH_GL}
  vec3 T0(vec2 u){return clamp(texture2D(tDiffuse,u).rgb,0.,4.);} // never below zero: the glow would spread one bad pixel into a black hole
  vec3 T(vec2 u){vec3 c=T0(u);if(uOn.y>0.){vec4 b=texture2D(tDof,u);c=mix(c,b.rgb,b.a*uOn.y);}return c;}
  void main(){vec2 uv=vUv,asp=vec2(1.7778,1.),q=(uv-uShock.xy)*asp;float r=length(q);vec2 dir=q/max(r,.0001)/asp;
   if(uShock.w>.001){float b=(r-uShock.z)/.06,w=exp(-b*b)*uShock.w;uv-=dir*w*.045;}
   vec3 c;float ca=uFx.x*(.004+.012*r),z=uOn.x+uOn.y>0.?far(uv):1.,bl=blurAt(z);
   if(uFx.y>.004){c=vec3(0.);for(int i=0;i<8;i++){float k=float(i)/8.;vec2 u=uv-dir*r*k*uFx.y*.16;c+=vec3(T(u+dir*ca).r,T(u).g,T(u-dir*ca).b);}c/=8.;}
   else if(ca>.0004)c=vec3(T(uv+dir*ca).r,T(uv).g,T(uv-dir*ca).b);
   else{c=T0(uv);vec3 n=T0(uv+vec2(uPx.x,0.))+T0(uv-vec2(uPx.x,0.))+T0(uv+vec2(0.,uPx.y))+T0(uv-vec2(0.,uPx.y));c=max(c+(min(c,vec3(1.))-min(n*.25,vec3(1.)))*.3*(1.-bl),vec3(0.));if(uOn.y>0.)c=mix(c,texture2D(tDof,uv).rgb,smoothstep(0.,.25,bl)*uOn.y);} // a light sharpen for crisp fabric and stone
   if(uOn.x>0.){float ao=texture2D(tAo,uv).r,l=max(c.r,max(c.g,c.b));c*=mix(1.,ao,uOn.x*(1.-smoothstep(.75,1.4,l)*.85)*mix(1.,uAoFar,smoothstep(uFocus.x,uFocus.x+4.,z)));} // light sources are not darkened
   c*=mix(1.,uFocus.w,smoothstep(0.,.35,bl))*uLook.x; // the place stays a little darker than the fighters
   if(uOn.z>0.)c+=texture2D(tGlow,uv).rgb*uOn.z;
   if(uSide.x>0.){float e=uv.x-.5-uSide.y*(uv.y-.5),k=smoothstep(0.,.35,bl)*uSide.x;c=mix(c,(e<0.?uSideL:uSideR)*(.10+.5*abs(e)+dot(c,vec3(.3,.6,.1))*.9),k*(.4+abs(e)*.75));} // versus screen: each half of the place in its champion's colour
   vec3 col=LinearTosRGB(vec4(c,1.)).rgb;col=(col-.5)*uLook.y+.5;float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,uLook.z);
   col+=mix(uDark,uLite,smoothstep(.12,.8,l))+vec3(1.,.15,-1.)*uLook.w*.05; // each arena has its own tint in the shadows and in the lights
   float red=clamp((col.r-max(col.g,col.b))*3.2,0.,1.);float back=uOn.x+uOn.y>0.?smoothstep(uFocus.x-.3,uFocus.x+1.4,z):.5;col=mix(col,mix(vec3(l)*mix(1.,.6,back),col,mix(.82,.2,back)+(1.-mix(.82,.2,back))*red),uFx.z); // finishers drain the place; the fighters and the blood keep their colour (without depth, everything loses half)
   vec2 d=vUv-.5;col*=1.-(uVig+uFx.z*.9)*dot(d,d)*.9;col+=(fract(sin(dot(vUv+fract(uTime),vec2(12.99,78.23)))*43758.5)-.5)*.018;
   if(uFx.w>0.)col+=vec3(.0,.05,.1)*uFx.w*(.5+.5*sin(vUv.y*900.))*.35;
   col=mix(col,vec3(1.),uFlash);gl_FragColor=vec4(col,1.);}`);
const seesDepth=()=>{const q=gfxQ();return!!(q.ao||q.dof)}; // on Low nothing knows what is near and what is far
const post={enabled:true,needsSwap:false,setSize(){},render(r,_,src){const q=gfxQ(),U=grade.uniforms,w=src.width,h=src.height,run=(p,to,inp)=>{if(inp)p.uniforms.tIn.value=inp.texture;p.render(r,to)};
  uScene.value=src.texture;uDepth.value=src.depthTexture;uLens.value.set(Math.tan(camera.fov*PI/360)*camera.aspect,Math.tan(camera.fov*PI/360),camera.near,camera.far);
  U.uOn.value.set(q.ao?1:0,q.dof?Math.max(uFocus.value.z,q.ao?0:1e-4):0,q.bloom*.55);
  if(q.ao){aoPass.uniforms.uPx.value.set(1/w,1/h);aoPass.uniforms.uN.value=q.ao;run(aoPass,aoA);aoBlur.uniforms.tAo.value=aoA.texture;aoBlur.uniforms.uDir.value.set(1/aoA.width,0);run(aoBlur,aoB);aoBlur.uniforms.tAo.value=aoB.texture;aoBlur.uniforms.uDir.value.set(0,1/aoA.height);run(aoBlur,aoA);U.tAo.value=aoA.texture}
  if(q.dof&&uFocus.value.z>0){dofPick.uniforms.uPx.value.set(1/w,1/h);run(dofPick,dofA);const R=3.4*uFocus.value.z;dofBlur.uniforms.tDof.value=dofA.texture;dofBlur.uniforms.uPx.value.set(R/640,R/360);dofBlur.uniforms.uN.value=q.dof;run(dofBlur,dofB);dofBlur.uniforms.tDof.value=dofB.texture;dofBlur.uniforms.uPx.value.multiplyScalar(.42);dofBlur.uniforms.uN.value=7;run(dofBlur,dofA);U.tDof.value=dofA.texture} // the second, small round closes the gaps between the samples of the first
  if(q.bloom){const D=glowDown.uniforms,V=glowUp.uniforms;let from=src;for(const g of GLOW){D.uCut.value=from===src?.86:0;D.uPx.value.set(1/from.width,1/from.height);run(glowDown,g,from);from=g}
    for(let i=GLOW.length-1;i>0;i--){V.uPx.value.set(1/GLOW[i].width,1/GLOW[i].height);V.uK.value=.8;run(glowUp,GLOW[i-1],GLOW[i])}U.tGlow.value=GLOW[0].texture}
  grade.renderToScreen=true;grade.render(r,null)}};
composer.addPass(post);
// ================= graphics quality =================
// Display only, so players on different levels stay in sync online. Auto walks down GFX_STEPS until the game runs smoothly.
// ao and dof are how many samples the contact shading and the background blur take
const SURF={uSurf:{value:null},uDet:{value:0}}; // surface detail for bodies, props and arenas, see SURF_GL
const QUALITY={ultra:{msaa:4,shadow:4096,soft:1,bloom:1,ao:16,dof:22,parts:1,mirror:1,lights:1,det:1},high:{msaa:4,shadow:2048,soft:1,bloom:1,ao:10,dof:14,parts:1,mirror:1,lights:1,det:1},medium:{msaa:2,shadow:1024,soft:1,bloom:.6,ao:6,dof:8,parts:.65,mirror:.5,lights:1,det:1},low:{msaa:0,shadow:1024,soft:0,bloom:0,ao:0,dof:0,parts:.35,mirror:0,lights:0,det:0}};
const GFX_STEPS=[['high',1.5],['high',1],['medium',1],['medium',.85],['low',.75],['low',.6],['ultra',2]],AUTO_LAST=5,GFX_FIXED={high:0,medium:2,low:4,ultra:6},GFX_RES={value:1};
const GPU=(()=>{try{const gl=renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch(e){return''}})();
const SOFT_GPU=/swiftshader|llvmpipe|softpipe|basic render|software/i.test(GPU);
const gfx={off:new Set(),mode:'auto',step:SOFT_GPU?5:/intel|mali|adreno|powervr|radeon\(tm\) graphics|vega \d/i.test(GPU)?(/iris|arc/i.test(GPU)?3:4):1,floor:0,fps:0,was:0,fails:0,hits:3};
try{(localStorage.getItem('balayyawar.gfxOff')||'').split(',').filter(Boolean).forEach(k=>gfx.off.add(k))}catch(e){}
try{const m=localStorage.getItem('balayyawar.gfx');if(QUALITY[m])gfx.mode=m;else{const n=parseInt(localStorage.getItem('balayyawar.gfxStep'));if(n>=0&&n<=AUTO_LAST&&!SOFT_GPU)gfx.step=n}}catch(e){}
const gfxStep=()=>GFX_STEPS[gfx.mode==='auto'?gfx.step:GFX_FIXED[gfx.mode]],gfxQ=()=>{const q=QUALITY[gfxStep()[0]];return gfx.off.size?{...q,bloom:has('glow')&&q.bloom,dof:has('blur')?q.dof:0,ao:has('shade')?q.ao:0,mirror:has('mirror')?q.mirror:0}:q},has=k=>!gfx.off.has(k); // single effects can be switched off by hand on any level
// everything in an arena that depends on the graphics level
function stageGfx(g){const q=gfxQ();g.traverse(o=>{const u=o.userData.u;
  if(o.isDirectionalLight&&o.castShadow&&o.shadow.mapSize.x!==q.shadow){o.shadow.mapSize.set(q.shadow,q.shadow);o.shadow.map?.dispose();o.shadow.map=null}
  if(u?.uPt){const big=o.isPoints&&(u.base=u.base||[u.uPt.value,u.uOp.value])[0]>=200,k=big&&q.parts<.5?q.parts*.7:q.parts,c=o.geometry.attributes.position.count; // the huge soft smoke puffs cost the most: fewer and smaller, but a little denser
    o.geometry.setDrawRange(0,Math.ceil(c*k/2)*2);if(big){u.uPt.value=u.base[0]*(q.parts<.5?.75:1);u.uOp.value=u.base[1]*(q.parts<.5?1.7:1)}}
  if(o.getRenderTarget){o.visible=q.mirror>0;if(q.mirror)o.getRenderTarget().setSize(W*.6*q.mirror,H*.6*q.mirror)}})}
const shownSize=()=>(glc.clientHeight||H)*(devicePixelRatio||1)/H; // real screen pixels per picture line of the game
let resizeT=0;addEventListener('resize',()=>{clearTimeout(resizeT);resizeT=setTimeout(()=>applyGfx(),300)});
function applyGfx(full){const[l,res]=gfxStep(),q=QUALITY[l],p=l==='ultra'||res<=1?res:cl(Math.round(shownSize()*20)/20,1,res),rt2=composer.renderTarget2;
  if(renderer.getPixelRatio()!==p||gfx.ms!==q.msaa){gfx.ms=rt2.samples=q.msaa;rt2.dispose();renderer.setPixelRatio(p);renderer.setSize(W,H,false);composer.setSize(W*p,H*p)}
  GFX_RES.value=Math.min(1,p);if(SURF.uSurf.value)SURF.uDet.value=q.det;HALF.forEach((t,i)=>{const d=i<4?2:2**(i-3);t.setSize(Math.ceil(W*p/d),Math.ceil(H*p/d))});grade.uniforms.uPx.value.set(1/W,1/H);
  {const r=l==='low'?1:Math.min(l==='medium'?1.25:l==='high'?1.5:2,Math.max(1,(hc.clientHeight||H)*(devicePixelRatio||1)/H));if(r!==HR){HR=r;hc.width=W*r;hc.height=H*r}}
  if(l==='low')Object.defineProperty(X,'shadowBlur',{configurable:true,get:()=>0,set(){}});else delete X.shadowBlur; // blurred 2D glows are slow on weak PCs
  document.body.classList.toggle('lowfx',l==='low');
  hairRounds(l);
  if(full){const ty=q.soft?THREE.PCFSoftShadowMap:THREE.BasicShadowMap;gfx.hits=q.lights?3:1;hitLights.forEach((h,i)=>h.visible=i<gfx.hits);
    if(renderer.shadowMap.type!==ty){renderer.shadowMap.type=ty;const mark=o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true};scene.traverse(mark)}}
  if(curStage>=0)stageGfx(STAGES[curStage].g);gfxLabel()}
function setGfx(mode){gfx.mode=mode;gfx.floor=gfx.fails=0;try{localStorage.setItem('balayyawar.gfx',mode)}catch(e){}applyGfx(true)}
const gfxMove=n=>{gfx.step=n;try{localStorage.setItem('balayyawar.gfxStep',n)}catch(e){}};
// behind the loading screen: time a few real frames and pick the level to start on
function gfxCalibrate(){if(gfx.mode!=='auto')return;const gl=renderer.getContext(),px=new Uint8Array(4),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  const cost=()=>{composer.render();composer.render();fin();const s=performance.now();for(let i=0;i<3;i++)composer.render();fin();return(performance.now()-s)/3};
  // how long a frame may take: Medium looks much better than Low, so it is kept as long as it runs near 60 FPS; should a fight turn out slower than ~49, perfWatch still steps down
  const most=()=>gfxStep()[0]==='medium'?18:12,go=n=>{gfxMove(n);applyGfx(true);return cost()};
  let c=cost();if(c>most()){while(c>most()&&gfx.step<AUTO_LAST)c=go(gfx.step+1);return}
  while(c<10&&gfx.step>Math.max(gfx.floor,shownSize()>1.05?0:1)){const n=gfx.step;c=go(n-1);if(c>most()){go(n);break}}} // room to spare: try one level up, and go back if that is too much
function gfxLabel(){document.querySelectorAll('.gfx:not(#fxSw)').forEach(b=>{b.querySelectorAll('button').forEach(x=>{const on=x.dataset.g===gfx.mode;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on)});
  const chip=(GPU.match(/ANGLE \([^,]*, (?:ANGLE \w+ Renderer: )?([^,(]+(?:\([^)]*\)[^,(]*)*)/)||[,GPU])[1].replace(/ (Direct3D|OpenGL|Vulkan).*/,'').trim();
  b.querySelector('small').textContent=SOFT_GPU?'Your browser is not using your graphics chip, so the game will be slow. Turn on "graphics acceleration" (or "hardware acceleration") in the browser settings, then restart it.'
    :`${gfx.mode==='auto'?'Now on '+gfxStep()[0]+' · ':''}${gfx.fps?gfx.fps+' FPS · ':''}${chip||'unknown graphics chip'}${gfx.fps>=28&&gfx.fps<=31&&gfx.fails>1?' · Locked to 30? Turn off the browser\'s Energy Saver':''}`})}
document.querySelectorAll('.gfx:not(#fxSw) button').forEach(b=>b.onclick=()=>setGfx(b.dataset.g));
document.querySelectorAll('#fxSw button').forEach(b=>{const k=b.dataset.f,mark=()=>{b.classList.toggle('sel',has(k));b.setAttribute('aria-pressed',has(k))};mark();
  b.onclick=()=>{gfx.off.delete(k)||gfx.off.add(k);mark();try{localStorage.setItem('balayyawar.gfxOff',[...gfx.off])}catch(e){}applyGfx()}});
const UP=new THREE.Vector3(0,1,0),BOX=new THREE.BoxGeometry(1,1,1),SPH=new THREE.SphereGeometry(1,24,16),DOD=new THREE.DodecahedronGeometry(1,0),CYL=new THREE.CylinderGeometry(1,1,1,16);
const ctex=(w,h,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
const unb64=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
// Big pictures (webp): unpacked in the background and handed to the graphics chip ready to use. An <img> is unpacked a second time on its way there, with the
// game standing still. The unpacked copy is let go once the chip has it, so a texture made here is finished for good when it is disposed.
const flips=(async()=>{try{const c=document.createElement('canvas');c.width=1;c.height=2;const x=c.getContext('2d');x.fillRect(0,0,1,1);const b=await createImageBitmap(c,{imageOrientation:'flipY'});x.clearRect(0,0,1,2);x.drawImage(b,0,0);return x.getImageData(0,1,1,1).data[3]>0}catch(e){return false}})(); // older browsers ignore the option
async function picture(b64){const file=new Blob([unb64(b64)],{type:'image/webp'}),t=new THREE.Texture();t.needsUpdate=true;
  if(await flips){const im=t.image=await createImageBitmap(file,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});t.flipY=false;t.onUpdate=()=>im.close()}
  else{const im=t.image=new Image();im.src=URL.createObjectURL(file);await im.decode();URL.revokeObjectURL(im.src)}
  return t}
const glowTex=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,...o});
const emis=(color,i=2)=>new THREE.MeshStandardMaterial({color:0x000000,emissive:new THREE.Color(color),emissiveIntensity:i});
const spriteM=(color,op=1)=>new THREE.SpriteMaterial({map:glowTex,color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});

// ================= hero models =================
// Skeletons and animations (Quaternius, CC0) and motion capture (Mixamo); the bodies come from lib/bodies.js, the modelled costumes from lib/f_<id>.js.
const BN={Hips:'pelvis',Spine:'spine_01',Spine1:'spine_02',Spine2:'spine_03',Neck:'neck_01',Head:'Head',RightArm:'upperarm_r',RightForeArm:'lowerarm_r',RightHand:'hand_r',LeftArm:'upperarm_l',LeftForeArm:'lowerarm_l',LeftHand:'hand_l',
  RightUpLeg:'thigh_r',RightLeg:'calf_r',RightFoot:'foot_r',LeftUpLeg:'thigh_l',LeftLeg:'calf_l',LeftFoot:'foot_l'};
const NEXT={Spine:'Spine1',Spine1:'Spine2',Spine2:'Neck',Neck:'Head',RightArm:'RightForeArm',RightForeArm:'RightHand',LeftArm:'LeftForeArm',LeftForeArm:'LeftHand',RightUpLeg:'RightLeg',RightLeg:'RightFoot',LeftUpLeg:'LeftLeg',LeftLeg:'LeftFoot'};
const BODYH={male:1.81,female:1.767};
const BUFS={};
const assetBuf=k=>BUFS[k]||(BUFS[k]=unb64(window.ASSETS[k]).buffer);
const loader=new THREE.GLTFLoader();
const loadModel=k=>new Promise((res,rej)=>loader.parse(assetBuf(k).slice(0),'',res,rej));
// finds the skeleton's joints by name and moves the listed ones to a character's own places, parents first
function placeBones(scn,names,head){const bones={};scn.traverse(o=>{if(o.isBone)bones[o.name]=o});scn.updateMatrixWorld(true);
  for(const n of names){const b=bones[n];b.parent.updateMatrixWorld(true);b.position.copy(b.parent.worldToLocal(new THREE.Vector3(...head(n))));b.updateMatrixWorld(true)}
  scn.updateMatrixWorld(true);return bones}
const paint=(w,h,draw,repeat,srgb)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
const blinkEyes=(H,s,t)=>{const b=s-H.blink;H.u.uBlink.value=b>0?Math.max(0,1-Math.abs(b-.085)/.085)**.7:0;if(b>.2)H.blink=s+2+((t*7919)%36)/10};
// adds the motion-capture clips, and for each strike finds its wind-up start, contact and settle times by tracking
// which hand or foot travels furthest from where it started (contact = furthest point)
const MX_FALL=new Set(['MX_knockdown','MX_ko','MX_launched']),MX_AIR=new Set(['MX_kick_bicycle','MX_launched']),MX_META={};
function withFight(clips,ch,root){const body=ch.body,F=window.FIGHT_ANIMS?.[body];if(!F)return clips;
  const own=new Set([...Object.values(ch.mv).map(m=>'MX_'+m.mx),'MX_os_blockhigh','MX_os_blockhigh2']),data={fps:F.fps,clips:{}};for(const [k,c] of Object.entries({...F.clips,...window.OS_ANIMS}))if(!k.startsWith('MX_os_')||own.has(k))data.clips[k]={...c,pel:c.pel.map((v,i)=>i%3===0?0:i%3===1?(MX_AIR.has(k)?0:v):(k==='MX_throw'?0:MX_FALL.has(k)?v:cl(v,-.1,.1)))}; // no sideways drift toward the camera; air clips take their arc from the game; the throw stays planted
  const mc=buildClips(data,root);Object.assign(clips,mc);
  const fist=mc.MX_fight_idle.tracks.filter(t=>/^(index|middle|ring|pinky|thumb)_/.test(t.name)).map(t=>new THREE.QuaternionKeyframeTrack(t.name,[0],t.values.slice(0,4)));for(const k in mc)if(k.startsWith('MX_os_'))mc[k].tracks.push(...fist); // these were captured without fingers
  const by={};root.traverse(o=>{if(o.isBone)by[o.name]=o});const ends=['hand_l','hand_r','foot_l','foot_r'].map(n=>by[n]),mixer=new THREE.AnimationMixer(root),v=new THREE.Vector3(),pv=new THREE.Vector3();
  for(const [k,clip] of Object.entries(mc)){if(MX_META[body+k])continue;const a=mixer.clipAction(clip);a.play();const n=Math.round(clip.duration*30)+1,tr=ends.map(()=>[]);
    for(let f=0;f<n;f++){mixer.setTime(f/30);root.updateMatrixWorld(true);by.pelvis.getWorldPosition(pv);ends.forEach((b,i)=>tr[i].push(b.getWorldPosition(v.clone()).sub(pv)))}
    let best=0,bi=0,bf=0;tr.forEach((t,i)=>t.forEach((p,f)=>{const d=p.distanceTo(t[0]);if(d>best){best=d;bi=i;bf=f}}));
    if(k==='MX_os_axe')bf=Math.min(n-6,bf+6); // the heel lands on the way down
    const T=tr[bi],q=best*.18;let s0=bf;while(s0>0&&T[s0].distanceTo(T[0])>q)s0--;let e=bf;while(e<n-1&&T[e].distanceTo(T[0])>q)e++;
    MX_META[body+k]={start:s0/30,imp:bf/30,end:Math.max(bf+3,e)/30};a.stop();mixer.uncacheAction(clip)}
  mixer.stopAllAction();mixer.uncacheRoot(root);return clips}
// this champion's own strikes and swings, from swings.js
const BLADES={};
const KIPS=new Set(['kade','ravenna','kestrel','skein','clawman','pandaman','yellowman','glint']),SLOW=new Set([...TOUGH,'dt','dhamaka']),riseOf=ch=>KIPS.has(ch.id)?'kip':SLOW.has(ch.id)?'slow':'mid'; // back on their feet: a spring from the shoulders, a knee first, or in between
function withSwings(clips,ch,root){const own=[...new Set(Object.values(ch.mv).map(m=>m.clip))].filter(n=>SWINGS.impact[n]).concat(Object.keys(SWINGS.impact).filter(n=>/^RE_|^FALL_front/.test(n)),'FALL_back_'+riseOf(ch),'FALL_sweep_'+riseOf(ch)),s=SWINGS.build(root,clips.MX_fight_idle,{...SWORDS.get(ch.id),amp:TOUGH.has(ch.id)?.68:KIPS.has(ch.id)?1.1:1},own);BLADES[ch.id]=s.blades;return Object.assign(clips,s.clips)}
// The run: the sprint clip with shorter strides and less flight, its body carried at the height that puts every step on the floor
const RUN_PACE=6.4; // metres a second at normal clip speed, for a body of scale 1
function withRun(clips,root,amp=.66,hop=.45){const S=clips.Sprint_Loop,by={},v=new THREE.Vector3(),q0=new THREE.Quaternion(),q=new THREE.Quaternion();root.traverse(o=>{if(o.isBone)by[o.name]=o});root.updateMatrixWorld(true);
  const ends=['foot_l','foot_r','ball_l','ball_r'].map(n=>by[n]),flat=ends.map(b=>b.getWorldPosition(v).y),pinv=new THREE.Matrix4().copy(by.pelvis.parent.matrixWorld).invert(),up=new THREE.Vector3(0,1,0).applyMatrix4(pinv).sub(new THREE.Vector3().applyMatrix4(pinv)),R=clips.Run_Loop=S.clone();R.name='Run_Loop';
  for(const t of R.tracks){const b=t.name.split('.')[0];if(/^(thigh|calf|foot|ball)_/.test(b))for(let i=0;i<t.values.length;i+=4)q0.copy(by[b].quaternion).slerp(q.fromArray(t.values,i),amp).toArray(t.values,i)}
  const P=R.tracks.find(t=>t.name==='pelvis.position'),low=c=>{const m=new THREE.AnimationMixer(root),o=[];m.clipAction(c).play();for(const t of P.times){m.setTime(Math.min(t,c.duration-1e-4));root.updateMatrixWorld(true);o.push(Math.min(...ends.map((b,i)=>b.getWorldPosition(v).y-flat[i])))}m.stopAllAction();m.uncacheRoot(root);return o},a=low(S),b=low(R),a0=Math.min(...a);
  a.forEach((h,i)=>{const d=(h-a0)*hop-b[i];P.values[i*3]+=up.x*d;P.values[i*3+1]+=up.y*d;P.values[i*3+2]+=up.z*d});return clips}
// turn the compact retargeted animation data into clips for one body
function buildClips(data,root){
  const by={};root.traverse(o=>{if(o.isBone)by[o.name]=o});const pel=by.pelvis;root.updateMatrixWorld(true);
  const pinv=new THREE.Matrix4().copy(pel.parent.matrixWorld).invert(),restW=pel.getWorldPosition(new THREE.Vector3()),clips={};
  for(const [name,c] of Object.entries(data.clips)){
    const times=Float32Array.from({length:c.n},(_,i)=>i/data.fps),tracks=[];
    c.bones.forEach((b,i)=>{if(!by[b])return;const q=new Int16Array(unb64(c.q[i]).buffer),v=new Float32Array(q.length);for(let j=0;j<q.length;j++)v[j]=q[j]/32767;
      tracks.push(new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,v))});
    const pv=new Float32Array(c.n*3),v=new THREE.Vector3();
    const walk=name.startsWith('Sword_Regular'); // recorded as one walking combo: the body stays where the fighter is, the game does the lunging
    for(let f=0;f<c.n;f++){v.set(walk?0:c.pel[f*3],c.pel[f*3+1],walk?cl(c.pel[f*3+2]-c.pel[2],-.1,.15):c.pel[f*3+2]).add(restW).applyMatrix4(pinv);pv.set([v.x,v.y,v.z],f*3)}
    tracks.push(new THREE.VectorKeyframeTrack('pelvis.position',times,pv));
    clips[name]=new THREE.AnimationClip(name,(c.n-1)/data.fps,tracks)}
  return clips}

// Surface detail from lib/surf.js: tiles of normal + height, laid on from three sides in the body's own space.
// Layers: 0 skin, 1 cloth, 2 leather, 3 metal, 4 folds, 5 chain mail, 6 rock, 7 tech mesh
// how well the stored surface direction fits the real surface: where a pose squashes the body the two disagree, and any relief there would blow up into speckles
THREE.ShaderChunk.common+='\nfloat fit(float d,vec3 a,vec3 b){return smoothstep(.25,.7,abs(d)/(length(cross(a,b))+1e-12));}\n';
const SURF_GL=`
precision mediump sampler2DArray;uniform sampler2DArray uSurf;uniform float uDet;vec3 dX,dY;
vec3 tap(vec2 u,vec2 a,vec2 b,float L){return textureGrad(uSurf,vec3(u,L),a,b).xyz*vec3(2.,2.,1.)-vec3(1.004,1.004,0.);}
vec4 detail(vec3 p,vec3 n,float L,float k){ // xyz: slope in body space, w: height
 vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec4 o=vec4(0.);vec3 t,a=dX*k,b=dY*k;p*=k;
 if(w.x>.08){t=tap(p.zy,a.zy,b.zy,L);o+=w.x*vec4(0.,t.y,t.x,t.z);}
 if(w.y>.08){t=tap(p.xz,a.xz,b.xz,L);o+=w.y*vec4(t.x,0.,t.y,t.z);}
 if(w.z>.08){t=tap(p.xy,a.xy,b.xy,L);o+=w.z*vec4(t.x,t.y,0.,t.z);}
 return o;}
vec3 bump(vec3 N,vec3 slope,vec2 lift){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,N),r2=cross(N,sx);float d=dot(sx,r1);
 vec2 h=(lift-vec2(dot(slope,dX),dot(slope,dY)))*fit(d,sx,sy);return normalize(abs(d)*N-sign(d)*(h.x*r1+h.y*r2));}
`;
// the same for props and armour pieces: scale is read from the object, so a stretched box keeps an even grain
// three plaited cords along the border of a cloak, a hand's width inside the hem
const KNOT_GL=`float kv=(e-.105)/.040;if(abs(kv)<1.35){float ks=(e<vGp.x-1e-4&&e<U_-vGp.x-1e-4?vGp.x:vGp.y)/.17,kt=-9.,kd=9.;for(int k=0;k<3;k++){float a=6.2832*(ks+float(k)/3.),z=sin(2.*a),q=abs(kv-.66*sin(a));if(q<.33&&z>kt){kt=z;kd=q;}}
float kh=max(1.-smoothstep(.15,.22,kd),smoothstep(1.08,1.13,abs(kv))-smoothstep(1.26,1.31,abs(kv)));diffuseColor.rgb=mix(diffuseColor.rgb*.8,vec3(.50,.27,.07),kh);roughnessFactor=mix(roughnessFactor,.45,kh);}`;
function grain(m,L,rep,k=.5,o={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,SURF);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGp,vGn;').replace('#include <begin_vertex>',`#include <begin_vertex>
${o.uv?`vGp=vec3(uv*vec2(${o.uv}),0.);vGn=vec3(0.,0.,1.);`:o.world?'vec4 gp=vec4(position,1.);vec3 gn=normal;\n#ifdef USE_INSTANCING\ngp=instanceMatrix*gp;gn=mat3(instanceMatrix)*gn;\n#endif\nvGp=(modelMatrix*gp).xyz;vGn=mat3(modelMatrix)*gn;':'vec3 gs=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vGp=position*gs;vGn=normal/gs;'}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGp,vGn;'+SURF_GL).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(uDet>0.){dX=dFdx(vGp);dY=dFdy(vGp);vec4 g=detail(vGp,normalize(vGn),${L.toFixed(1)},${rep.toFixed(2)});normal=bump(normal,g.xyz*${k.toFixed(2)},vec2(0.));roughnessFactor=clamp(roughnessFactor+(.5-g.w)*${(o.rough??.3).toFixed(2)},.05,1.);diffuseColor.rgb*=${(1-(o.cav??.35)).toFixed(2)}+${(o.cav??.35).toFixed(2)}*2.*g.w;}${o.hem?`{float e=min(min(vGp.x,${o.uv[0].toFixed(3)}-vGp.x),${o.uv[1].toFixed(3)}-vGp.y),h=1.-smoothstep(.022,.025,e);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${new THREE.Color(o.hem).toArray().map(c=>(c*.7).toFixed(3))}),h);metalnessFactor=h*.8;roughnessFactor=mix(roughnessFactor,.4,h);${o.knot?KNOT_GL.replace('U_',o.uv[0].toFixed(3)):''}if(!gl_FrontFacing)diffuseColor.rgb*=.45;}`:''}`)};
  m.customProgramCacheKey=()=>['grain',L,rep,k,JSON.stringify(o)].join();return m}
// cloth: hardly any shine, a faint light edge where fibres stand up, and black that is as dark as real black cloth, so its folds can be seen. c: how much of this pixel is cloth
const CLOTH_GL=['float cl=C_;{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb+=max(0.,.022-l)*vec3(.92,.96,1.1)*D_;}','#include <lights_physical_fragment>\nmaterial.specularColor*=1.-.55*cl;',
 '{float fz=pow(1.-saturate(dot(geometry.normal,geometry.viewDir)),3.)*cl;reflectedLight.indirectDiffuse+=(irradiance+iblIrradiance)*RECIPROCAL_PI*(material.diffuseColor*.8+.012)*fz;reflectedLight.directDiffuse*=1.+.5*fz;}'];
const N3_GL=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// wounds: dark, wet patches that spread as health runs out. Shared by skin and costumes
const BLOOD_GL=`if(uBlood>.01){float bn=n3(vBind*11.)*.55+n3(vBind*37.)*.3+n3(vec3(vBind.x*60.,vBind.y*7.,vBind.z*60.))*.15+.07*smoothstep(uWaist,uNeck+.1,vBind.y),th=.86-uBlood*.25;bloodM=smoothstep(th,th+.03,bn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.003,.005),bloodM*.92);}`;
// bare skin: a photo times a tint, or fully recoloured for the green and purple giants; then lips, eyelids, blush, stubble, creases and pores
const SKIN_GL=`
uniform vec3 uGlow,uSss,uTone,uLip,uLid,uHairC;uniform float uNeck,uWaist,uShoulder,uWrist,uGlowK,uBlood,uRecol,uLipK,uLidK,uStub;
varying vec3 vBind,vBn;varying vec4 vFace;varying float vDip;float bloodM=0.;
vec3 skinTone(vec3 t){float l=dot(t,vec3(.3,.6,.1)),red=clamp((t.r-t.g)*2.2-.25,0.,1.);vec3 c=mix(t*uTone,uTone*(.12+l*1.7)*mix(vec3(1.),vec3(1.25,.7,.78),red*.5),uRecol);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.86+.14*uRecol); // photographed skin is too orange once the sun is on it
 
 c=mix(c,uLip*(.35+l*1.5),vFace.x*uLipK);c=mix(c,c*uLid,vFace.y*uLidK);c=mix(c,c*vec3(1.12,.72,.7),vFace.w*uLipK*.45);return mix(c,uHairC*.6+c*.12,vFace.z*uStub);}
`;
// what only one champion's skin does: Glint's is cut away where the jacket covers it, Double Trouble's carries glowing rune lines
// what you can see never faces away from you: deep in a fold it would catch the sun from behind. The fold itself gets little light
const FACING='float foldM;{vec3 V=normalize(vViewPosition);float nv=dot(normal,V);foldM=1.-.85*clamp(-nv*2.5-.25,0.,1.);if(nv<.02)normal=normalize(normal-(nv-.02)*V);}',FOLDED='reflectedLight.directDiffuse*=foldM;reflectedLight.directSpecular*=foldM;reflectedLight.indirectDiffuse*=foldM;reflectedLight.indirectSpecular*=foldM;';
const SKIN_EXTRA={glint:['float ax=abs(vBind.x),y=vBind.y;if((ax>uShoulder+.03&&ax<uWrist-.075)||(ax<=uShoulder+.03&&y>uWaist+.13&&y<uNeck-.03&&(vBind.z<0.||ax>.078+.024*smoothstep(uWaist+.1,uNeck-.02,y))))discard;',''],
 dt:['','{float y=vBind.y,rune=step(uWaist+.07,y)*(1.-step(uNeck,y)*(1.-step(uShoulder*.9,abs(vBind.x))))*(1.-smoothstep(.025,.05,abs(fract(y*7.+sin(vBind.x*11.)*.2)-.5)));totalEmissiveRadiance+=uGlow*rune*1.6*uGlowK;}'],
 jamuni:['','{float cx=vBind.x*(1.+(1.59-vBind.y)*1.5)/.0088,cm=smoothstep(1.607,1.597,vBind.y)*smoothstep(1.525,1.545,vBind.y)*smoothstep(-.035,-.005,vBind.z)*smoothstep(3.75,3.3,abs(cx)),cd=(fract(cx)-.5)*2.,cg=exp(-cd*cd*9.);normal=bump(normal,vec3(-cd*cg*2.6*cm,0.,0.),vec2(0.));diffuseColor.rgb*=1.-.62*cg*cm;roughnessFactor=mix(roughnessFactor,1.,cg*cm);}']}; // Baingan Baba: the deep cuts down his chin
function skinMaterial(m,ch,av,bones){
  const M=ch.mp,lin=c=>new THREE.Color(c).convertSRGBToLinear(),v=n=>bones[n].getWorldPosition(new THREE.Vector3()),[cut,runes]=SKIN_EXTRA[ch.id]||['',''];
  const U={uGlow:new THREE.Color(ch.accent),uSss:ch.sss?new THREE.Color(ch.sss):new THREE.Color(1,.56,.45),uTone:lin(M.tone||'#fff'),uRecol:M.recol?1:0,uLip:lin(M.lip||'#b0606a'),uLipK:M.lip?.75:0,uLid:lin(M.lid||'#8a6a70'),uLidK:M.lip?.8:0,uHairC:lin(M.brow||ch.hairColor),uStub:Math.max(M.stub||0,M.beard&&!M.goat?.92:0),
    uNeck:v('upperarm_r').y+(ch.body==='male'?.075:.07),uWaist:v('pelvis').y-.03,uShoulder:Math.abs(v('upperarm_r').x),uWrist:Math.abs(v('hand_r').x),uGlowK:1,uBlood:0};
  for(const k in U)U[k]={value:U[k]};av.lookU=U;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,SURF);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aFace;attribute float aDip;uniform float uNeck;varying float vDip;varying vec4 vFace;varying vec3 vBind,vBn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBind=position;vBn=normal;vFace=aFace;vDip=aDip;')
      .replace('#include <project_vertex>','#include <project_vertex>\nif(aDip>.998&&position.y<uNeck){vec4 b=projectionMatrix*vec4(mvPosition.xyz+normalize(mvPosition.xyz)*.014,1.);gl_Position.z=b.z/b.w*gl_Position.w;}'); // skin that clothes cover stays under them, like the layers in kitMaterial
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SURF_GL+N3_GL+SKIN_GL)
      .replace('#include <map_fragment>',`${cut}\n#include <map_fragment>\ndiffuseColor.rgb=skinTone(diffuseColor.rgb);if(uDet>0.){float ax=abs(vBind.x),v=n3(vBind*vec3(17.,13.,17.))*.6+n3(vBind*41.)*.4-.5,j=exp(-pow((ax-(uShoulder+uWrist)*.5)/.035,2.))*step(uShoulder+.05,ax)*smoothstep(.2,-.6,vBn.z)+smoothstep(uWrist+.02,uWrist+.10,ax)*.8;diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.05,.93,.90),vec3(.96,1.01,1.03),smoothstep(-.28,.28,v)),.8-.5*uRecol)*mix(vec3(1.),vec3(1.02,.84,.80),j*.55*(1.-uRecol));}if(vBind.y<uNeck)diffuseColor.rgb*=1.-vDip*.5;else diffuseColor.rgb=vDip>.55?diffuseColor.rgb*vec3(.1,.05,.05):mix(diffuseColor.rgb,(uHairC*.34+diffuseColor.rgb*.05)*(.35+1.3*n3(vBind*vec3(1500.,90.,90.))),min(1.,vDip*1.9));${BLOOD_GL}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.2,bloodM);float scalp=step(uNeck,vBind.y)*step(vDip,.55)*min(1.,vDip*1.9);roughnessFactor=mix(roughnessFactor,1.,scalp);')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(uDet>0.){dX=dFdx(vBind);dY=dFdy(vBind);vec4 g=detail(vBind,normalize(vBn),0.,9.);float low=1.-smoothstep(uNeck+.02,uNeck+.05,vBind.y);
 roughnessFactor=clamp(roughnessFactor+(.5-g.w)*.3,.2,1.);diffuseColor.rgb*=.9+.2*g.w;normal=bump(normal,g.xyz*(.17+.1*low)*(1.-bloodM*.6),vec2(0.));}
else{vec3 q=vBind*720.;float fw=clamp(1.-length(fwidth(q))*.35,0.,1.);
 normal=normalize(normal+vec3(sin(q.x*1.7+sin(q.y*2.3)),sin(q.y*1.9+sin(q.z*1.3)),sin(q.z*2.1+sin(q.x*1.1)))*.018*fw*fw);}${FACING}`)
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.directSpecular*=1.-.92*scalp;reflectedLight.indirectSpecular*=1.-.92*scalp;'+FOLDED) // hair roots do not shine like skin
      // light scatters under the skin: warm where it grazes, and a little warmth left in the shadows
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n${runes}{float fres=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*(1.-scalp)*uSss*(fres*.15+vec3(.9,1.2,1.35)*.03);}`)};
  m.defines={...m.defines,SOFT_SKIN:1};m.customProgramCacheKey=()=>'skin'+cut.length+runes.length;return m}
// ----- Lucy: the creator's own sculpted model and materials (lib/lucy.js), fitted onto the female skeleton.
// Her parts were posed into the skeleton's rest pose offline; geometry, shading and textures follow her viewer page.
const LUCY={},LUCY_CAST=new Set(['skin','suit','jacket','coat','boots','handL','handR','gauntlet','panels']),CLAW_CAST=new Set(['skin','suit','boots','greaves','gauntlet','fistL','fistR','blaze']);
const LSPEC=`
vec3 spectrum(float h){ // 0 red .. 1 violet
  h=clamp(h,0.,1.)*6.; vec3 c=vec3(1.,.045,.09);
  c=mix(c,vec3(1.,.26,.02),smoothstep(0.,1.,h)); c=mix(c,vec3(1.,.70,.03),smoothstep(1.,2.,h)); c=mix(c,vec3(.07,.80,.20),smoothstep(2.,3.,h));
  c=mix(c,vec3(.02,.62,.92),smoothstep(3.,4.,h)); c=mix(c,vec3(.06,.17,1.),smoothstep(4.,5.,h)); return mix(c,vec3(.47,.08,1.),smoothstep(5.,6.,h)); }`;
function lucyTex(){if(LUCY.tex)return LUCY.tex;
  let seed=9;const rnd=LUCY.rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const strandTex=paint(256,128,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);
    for(let i=0;i<620;i++){const x=rnd()*w,l=h*(.4+rnd()),y=rnd()*h,v=rnd()*255|0,q=rnd()*255|0;g.fillStyle=`rgba(${v},${q},${v},.3)`;const s=.7+rnd()*1.6;for(const dx of[0,-w])for(const dy of[0,-h])g.fillRect(x+dx,y+dy,s,l)}},true);
  const weaveTex=paint(128,128,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=Math.PI*2/128,a=.5+.5*Math.sin((x+y)*k*10),b=.5+.5*Math.sin((x-y)*k*20),v=255*(.68*a+.2*b+.12*rnd()),i=4*(y*w+x);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0)},true);
  const FACE=LUCY.FACE={x:8.5,y0:-12,y1:9};
  const faceTex=paint(1024,1264,(g,w,h)=>{g.fillStyle='#efc3a4';g.fillRect(0,0,w,h);
    const X=x=>(x+FACE.x)/(2*FACE.x)*w,Y=y=>(FACE.y1-y)/(FACE.y1-FACE.y0)*h,k=w/(2*FACE.x);
    const blot=(x,y,rx,ry,c,a,rot=0)=>{g.save();g.translate(X(x),Y(y));g.rotate(rot);g.scale(rx*k,ry*k);const q=g.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=8;i++){const t=i/8;q.addColorStop(t,`rgba(${c},${a*(1-t*t)**2})`)}g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
    for(const s of[-1,1]){blot(4.3*s,-3.5,3.4,2.5,'206,64,52',.34,-.35*s);blot(3.4*s,1.15,2.7,1.25,'132,62,46',.42);blot(4.7*s,.5,1.7,1.2,'112,46,38',.36,-.5*s);blot(3.3*s,-1.25,2,.7,'170,74,58',.24);blot(5.2*s,-7.4,2.6,3,'176,92,66',.16)}
    blot(0,-3.7,1.5,1.1,'208,80,62',.24);blot(0,-9.6,2.2,1.4,'204,96,76',.14);
    for(let i=0;i<90;i++){const s=rnd()<.5?-1:1,x=s*(.4+rnd()*5),y=-1.9-rnd()*2.6+Math.abs(x)*.08,r=.035+rnd()*.055;g.fillStyle=`rgba(150,84,50,${.08+rnd()*.17})`;g.beginPath();g.arc(X(x),Y(y),r*k,0,7);g.fill()}
    const lip=(grow,fill)=>{g.fillStyle=fill;g.beginPath();g.moveTo(X(-2.36-grow),Y(-6.7));g.bezierCurveTo(X(-1.5),Y(-6.44+grow),X(-.95),Y(-6.14+grow),X(-.5),Y(-6.14+grow));g.quadraticCurveTo(X(-.2),Y(-6.14+grow),X(0),Y(-6.3+grow));g.quadraticCurveTo(X(.2),Y(-6.14+grow),X(.5),Y(-6.14+grow));g.bezierCurveTo(X(.95),Y(-6.14+grow),X(1.5),Y(-6.44+grow),X(2.36+grow),Y(-6.7));g.bezierCurveTo(X(1.75),Y(-7.68-grow),X(.95),Y(-8.26-grow),X(0),Y(-8.26-grow));g.bezierCurveTo(X(-.95),Y(-8.26-grow),X(-1.75),Y(-7.68-grow),X(-2.36-grow),Y(-6.7));g.fill()};
    for(let i=5;i>=0;i--)lip(i*.035-.03,'rgba(188,52,56,.27)');
    g.strokeStyle='rgba(92,16,24,.75)';g.lineWidth=.1*k;g.lineCap='round';g.beginPath();for(let x=-2.25;x<=2.26;x+=.1)g.lineTo(X(x),Y(-7.12+.078*x*x-.06*Math.exp(-((x/.45)**2))));g.stroke()},false,true);
  const eyeTex=paint(512,512,(g,w)=>{const c=w/2,q=g.createRadialGradient(c,c,w*.12,c,c,w*.5);q.addColorStop(0,'#f7f1ea');q.addColorStop(.62,'#efe4db');q.addColorStop(1,'#c98f80');g.fillStyle=q;g.fillRect(0,0,w,w);
    const R=w*.282;let r=g.createRadialGradient(c,c,0,c,c,R);r.addColorStop(0,'#5b2c10');r.addColorStop(.42,'#a4662a');r.addColorStop(.74,'#6d7a44');r.addColorStop(.9,'#2c4a44');r.addColorStop(1,'rgba(18,20,22,.0)');g.fillStyle=r;g.beginPath();g.arc(c,c,R,0,7);g.fill();
    for(let i=0;i<230;i++){const a=i/230*Math.PI*2+rnd()*.03,r0=R*(.36+rnd()*.1),r1=R*(.66+rnd()*.28);g.strokeStyle=rnd()<.55?`rgba(255,214,140,${.1+rnd()*.26})`:`rgba(40,16,6,${.14+rnd()*.3})`;g.lineWidth=.8+rnd()*1.6;g.beginPath();g.moveTo(c+Math.cos(a)*r0,c+Math.sin(a)*r0);g.lineTo(c+Math.cos(a+.03)*r1,c+Math.sin(a+.03)*r1);g.stroke()}
    g.strokeStyle='rgba(14,12,14,.72)';g.lineWidth=w*.018;g.beginPath();g.arc(c,c,R*.955,0,7);g.stroke();
    g.fillStyle='#070405';g.beginPath();g.arc(c,c,R*.4,0,7);g.fill();
    const t=g.createLinearGradient(0,w*.18,0,w*.52);t.addColorStop(0,'rgba(40,12,10,.85)');t.addColorStop(.55,'rgba(40,12,10,.32)');t.addColorStop(1,'rgba(40,12,10,0)');g.fillStyle=t;g.fillRect(0,0,w,w*.52)},false,true);
  const glowTex=paint(128,128,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.16,'rgba(225,240,255,.7)');q.addColorStop(.45,'rgba(150,170,255,.16)');q.addColorStop(1,'rgba(120,120,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w)},false,true);
  return LUCY.tex={strandTex,weaveTex,faceTex,eyeTex,glowTex}}
// decode lib/lucy.js: per part, byte planes of zig-zag deltas (position, octahedral normal), shadow + looseness, hair tags, triangles, then skin
async function lucyGeo(key='LUCY'){const ck='geo_'+key;if(LUCY[ck])return LUCY[ck];
  const out={};
  for(const p of window[key].parts){
    const n=p.vertices,b=await inflate(p.data),pos=new Float32Array(n*3),nor=new Int16Array(n*3),aux=new Uint8Array(n*2),tag=new Uint8Array(n*3),idx=new Uint32Array(p.indices),si=new Uint16Array(n*4),sw=new Uint8Array(n*4),s=p.size/65535;let at=0;
    const wide=f=>{let v=0;for(let i=0;i<n;i++){const z=b[at+i]|b[at+n+i]<<8;v=v+(z&1?-(z+1>>1):z>>1)&65535;f(i,v)}at+=2*n},slim=(a,k,o)=>{let v=0;for(let i=0;i<n;i++)a[i*k+o]=v=v+b[at+i]&255;at+=n};
    for(let k=0;k<3;k++)wide((i,v)=>pos[i*3+k]=p.origin[k]+v*s);
    const ou=new Float32Array(n);wide((i,v)=>ou[i]=v/1023.5-1);wide((i,v)=>{let x=ou[i],y=v/1023.5-1;const z=1-Math.abs(x)-Math.abs(y);if(z<0){const q=x;x=(1-Math.abs(y))*(q>=0?1:-1);y=(1-Math.abs(q))*(y>=0?1:-1)}const l=32767/Math.hypot(x,y,z);nor[i*3]=x*l;nor[i*3+1]=y*l;nor[i*3+2]=z*l});
    slim(aux,2,0);slim(aux,2,1);if(p.tagged)for(let k=0;k<3;k++)slim(tag,3,k);
    for(let i=0,top=0;i<p.indices;i++){let v=0,sh=0,c;do{c=b[at++];v|=(c&127)<<sh;sh+=7}while(c&128);idx[i]=top-v;if(!v)top++}
    for(let k=0;k<4;k++){let v=0;for(let i=0;i<n;i++)si[i*4+k]=v=v+b[at+i]&255;at+=n}
    for(let k=0;k<4;k++)slim(sw,4,k);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3,true));g.setAttribute('aux',new THREE.BufferAttribute(aux,2,true));g.setAttribute('tag',new THREE.BufferAttribute(tag,3,true));
    g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeBoundingSphere();
    SHARED_GEO.add(g);out[p.name]=g}
  return LUCY[ck]=out}
// her materials, one set per fighter (so two Lucys blink and glow on their own)
// The creator's own models wear the same scanned surfaces as everyone else (lib/surf.js), laid on in their rest pose (vRest, centimetres).
// layer, tiles per metre, relief, how much roughness and colour follow it, cloth folds
const WORN_CLOTH={cloth:1,tech:1,leather:0},WORN={skin:[0,9,.2,.3,.2,0],cloth:[1,7,.55,.4,.5,.4],tech:[7,9,.55,.35,.5,.3],leather:[2,4.5,.8,.5,.7,0],metal:[3,3.2,.5,.4,.45,0]};
function worn(look,kinds){for(const k in kinds)for(const n of kinds[k].split(' ')){const m=look[n],f=m.onBeforeCompile,key=m.customProgramCacheKey,[L,rep,k1,k2,k3,fold]=WORN[k].map(v=>v.toFixed(2));
  m.onBeforeCompile=s=>{f(s);Object.assign(s.uniforms,SURF);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+SURF_GL).replace('#include <clearcoat_normal_fragment_begin>',`
if(uDet>0.){vec3 wp=vRest*.01,wn=normalize(vRestN);dX=dFdx(wp);dY=dFdy(wp);vec4 g=detail(wp,wn,${L},${rep});g.xyz*=${k1};diffuseColor.rgb*=1.+(g.w-.5)*${k3};roughnessFactor=clamp(roughnessFactor+(.5-g.w)*${k2},.08,1.);
#if ${+fold?1:0}
vec4 wf=detail(wp+.13,wn,4.,1.5);g.xyz+=wf.xyz*${fold};diffuseColor.rgb*=1.+(wf.w-.55)*${fold};
#endif
diffuseColor.rgb*=.72+.28*smoothstep(.0,.32,wp.y);normal=bump(normal,g.xyz*faceDirection,vec2(0.));}
#include <clearcoat_normal_fragment_begin>`);if(k in WORN_CLOTH)s.fragmentShader=s.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>',CLOTH_GL[0].replace('C_',WORN_CLOTH[k].toFixed(1)).replace('D_','1.')+'\n#include <clearcoat_normal_fragment_begin>').replace('#include <lights_physical_fragment>',CLOTH_GL[1]).replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+CLOTH_GL[2])};if(k==='skin')m.defines={...m.defines,SOFT_SKIN:1};m.customProgramCacheKey=()=>key()+k}return look}
// Body proportions of the creator's own models: each limb longer or shorter along its bone, the trunk by height and by width at hip, waist, chest and shoulder; W = how thick a segment is.
// Their files stay as made: every point keeps its first place in `rest`, and that is what the materials are painted by. The head only moves, so faces are untouched.
const SHAPE={lucy:{torso:.955,sho:1.05,armL:1.22,armR:.95,foreL:.98,foreR:1.09,leg:1.07},clawman:{torso:.90,hip:.98,waist:.96,chest:.94,sho:.96,arm:1.08,fore:1.08,leg:1.09,upperarmW:.95,thighW:.93},pandaman:{torso:.90,chest:.98,sho:1.03,fore:1.16,leg:1.09},yellowman:{torso:.97,waist:1.02,chest:1.13,sho:1.11,arm:1.07,fore:1.06,leg:1.06,upperarmW:1.24,lowerarmW:1.20,thighW:1.09,calfW:1.24}};
const SEGS={upperarm:['lowerarm','arm'],lowerarm:['hand','fore'],thigh:['calf','leg'],calf:['foot','leg']};
function shaper(id,H){const k=SHAPE[id],V=THREE.Vector3,N={},hy=H.pelvis.y,ny=H.neck_01.y,sy=H.upperarm_l.y,cx=H.pelvis.x,cz=H.spine_02.z,Y=[hy,hy+(sy-hy)*.38,sy-(sy-hy)*.16,sy,ny],W=['hip','waist','chest','sho'].map(n=>k[n]??1).concat(1),g=(n,s)=>k[n+s.toUpperCase()]??k[n]??1;
  const wide=y=>{if(y<=Y[0])return W[0];for(let i=1;i<5;i++)if(y<Y[i])return lerp(W[i-1],W[i],THREE.MathUtils.smoothstep(y,Y[i-1],Y[i]));return 1};
  const trunk=(v,o)=>{const w=wide(v.y);return o.set(cx+(v.x-cx)*w,v.y>hy?hy+(Math.min(v.y,ny)-hy)*k.torso+Math.max(0,v.y-ny):v.y,cz+(v.z-cz)*w)},shift=(b,v,o)=>o.copy(v).sub(H[b]).add(N[b]);
  for(const b of['pelvis','spine_01','spine_02','spine_03','neck_01','Head','clavicle_l','clavicle_r','upperarm_l','upperarm_r','thigh_l','thigh_r'])N[b]=trunk(H[b],new V());
  for(const s of['l','r'])for(const a of['upperarm','lowerarm','thigh','calf']){const[b,n]=SEGS[a];N[b+'_'+s]=H[b+'_'+s].clone().sub(H[a+'_'+s]).multiplyScalar(g(n,s)).add(N[a+'_'+s])}
  const lift=(H.foot_l.y+H.foot_r.y-N.foot_l.y-N.foot_r.y)/2;for(const b in N)N[b].y+=lift; // the soles stay on the floor
  const map=b=>{const s=b.slice(-1),q=b.slice(0,-2),S=SEGS[q];if(S){const A=H[b],d=H[S[0]+'_'+s].clone().sub(A).normalize(),l=g(S[1],s),w=k[q+'W']??1,B=N[b];return(v,o)=>{o.copy(v).sub(A);const t=o.dot(d);return o.multiplyScalar(w).addScaledVector(d,t*(l-w)).add(B)}}
    if(b==='Head')return(v,o)=>shift(b,v,o);if(/^(foot|ball)$/.test(q))return(v,o)=>shift('foot_'+s,v,o);if(/^(hand|index|middle|ring|pinky|thumb)/.test(q))return(v,o)=>shift('hand_'+s,v,o);return(v,o)=>{trunk(v,o).y+=lift;return o}};
  for(const b in H)N[b]||(N[b]=map(b)(H[b],new V()));return{N,map}}
function shapeGeo(g,maps){if(g.attributes.rest)return;const p=g.attributes.position,I=g.attributes.skinIndex,w=g.attributes.skinWeight,q=p.clone(),v=new THREE.Vector3(),o=new THREE.Vector3(),t=new THREE.Vector3(),n=w.normalized?255:1;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);t.set(0,0,0);let sum=0;for(let j=0;j<4;j++){const k=w.array[i*4+j]/n;if(k){t.addScaledVector(maps[I.array[i*4+j]](v,o),k);sum+=k}}p.setXYZ(i,t.x/sum,t.y/sum,t.z/sum)}
  g.setAttribute('rest',q);g.computeBoundingSphere()}
// keeps one layer of a model under the layer worn over it: where its skin comes closer than gap to the outer one, or through it, it is pushed in. Done once per model
function tuckUnder(inner,outer,gap,where){const d=inner.userData.under||(inner.userData.under=new Set());if(d.has(outer))return;d.add(outer);const p=inner.attributes.position,n=inner.attributes.normal,P=outer.attributes.position.array,N=outer.attributes.normal.array,q=outer.attributes.normal.normalized?32767:1,m=inner.attributes.normal.normalized?32767:1,A=p.array,B=n.array;
  for(let i=0;i<A.length;i+=3){const x=A[i],y=A[i+1],z=A[i+2];if(!where(x,y,z))continue;let best=(gap*6)**2,k=-1;for(let j=0;j<P.length;j+=3){const a=x-P[j],b=y-P[j+1],c=z-P[j+2],e=a*a+b*b+c*c;if(e<best&&N[j]*B[i]+N[j+1]*B[i+1]+N[j+2]*B[i+2]>.3*q*m){best=e;k=j}}if(k<0)continue;
    const a=N[k]/q,b=N[k+1]/q,c=N[k+2]/q,h=(x-P[k])*a+(y-P[k+1])*b+(z-P[k+2])*c;if(h>-gap){A[i]-=a*(h+gap);A[i+1]-=b*(h+gap);A[i+2]-=c*(h+gap)}}p.needsUpdate=true}
function reshape(id,scn,bones,skel){const H={},names=skel.bones.map(b=>b.name);for(const n of names)H[n]=bones[n].getWorldPosition(new THREE.Vector3());const S=shaper(id,H),maps=names.map(S.map);
  scn.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton===skel)shapeGeo(o.geometry,maps)});for(const n of names){const b=bones[n];b.parent.updateMatrixWorld(true);b.position.copy(b.parent.worldToLocal(S.N[n].clone()))}scn.updateMatrixWorld(true);skel.calculateInverses()}
function lucyLook(u,flash){
  const T=lucyTex(),HS=1.065,FACE=LUCY.FACE;
  const LIVE=`
uniform float uTime;
vec3 live(vec3 p,float flex){ // wind in the hair and coat; the game's own idle supplies the breathing
  float w=uTime*1.7+p.x*.055+p.y*.03;
  return p+flex*vec3(sin(w)*1.5,sin(w*1.13+p.x*.05+1.)*2.4,cos(w*.9+p.y*.04)*1.9);}`;
  const SHADE=`
uniform sampler2D uTex; uniform vec3 hO,hX,hY,hZ; uniform float uGlow;
varying vec2 vAux; varying vec3 vTag,vRest,vRestN; vec3 hairT; float hairN;`+LSPEC;
  const DIRECT=`
#if defined(HAIR)
  vec3 H=normalize(directLight.direction+geometry.viewDir); float nl=dot(geometry.normal,directLight.direction), sh=(hairN-.5)*.34;
  float d1=dot(normalize(hairT+geometry.normal*(.10+sh)),H), d2=dot(normalize(hairT+geometry.normal*(-.10+sh)),H);
  float s1=pow(max(0.,1.-d1*d1),70.), s2=pow(max(0.,1.-d2*d2),13.);
  reflectedLight.directDiffuse+=directLight.color*saturate(nl*.72+.28)*BRDF_Lambert(material.diffuseColor);
  reflectedLight.directSpecular+=directLight.color*saturate(nl*1.4+.25)*(vec3(1.,.93,.80)*s1*.085+material.diffuseColor*s2*.13);
#elif defined(SKIN)
  float nl=dot(geometry.normal,directLight.direction); vec3 wr=vec3(.30,.11,.07), lit=saturate((vec3(nl)+wr)/(1.+wr)); lit*=lit*.35+.65;
  reflectedLight.directSpecular+=saturate(nl)*directLight.color*BRDF_GGX(directLight.direction,geometry.viewDir,geometry.normal,material.specularColor,material.specularF90,material.roughness);
  reflectedLight.directDiffuse+=lit*directLight.color*BRDF_Lambert(material.diffuseColor);
#else`;
  const vertexPatch=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux; attribute vec3 tag,rest; varying vec2 vAux; varying vec3 vTag,vRest,vRestN; uniform float uBlink; uniform vec3 hO,hX,hY,hZ;'+LIVE)
    .replace('#include <begin_vertex>',`vec3 q0=rest*100.;
#ifdef LID
      { vec3 h=q0-hO; h=vec3(dot(h,hX),dot(h,hY),dot(h,hZ))/${HS}; float sd=h.x<0.?-1.:1.; vec3 e=vec3(h.x*sd,h.y,h.z)-vec3(3.18,-.25,5.92); float r=length(e), s=(e.x+1.62)/3.42;
        if(r<2.75&&e.z>0.&&s>0.&&s<1.2){ float a=atan(e.y,e.z), k=pow(max(0.,4.*s*(1.-s)),.6), w=LID; if(w<.5) w=smoothstep(.02,.2,a)*(1.-smoothstep(.42,1.05,a))*smoothstep(2.75,2.2,r); else w=step(-.27+.46*s-.02,e.y);
          a-=uBlink*w*k*.66; float l=length(e.yz); e.y=sin(a)*l; e.z=cos(a)*l; h=(e+vec3(3.18,-.25,5.92))*vec3(sd,1.,1.)*${HS}; q0=hO+hX*h.x+hY*h.y+hZ*h.z; } }
#endif
      vec3 transformed=live(q0,aux.y)*.01+position-rest; vAux=aux; vTag=tag; vRest=rest*100.; vRestN=normal;`)};
  const lin=c=>new THREE.Color(c).convertSRGBToLinear();
  const material=(kind,props,extra={})=>{
    const M=extra.physical?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial,pr={roughness:.5,metalness:0,envMapIntensity:.8,...props};
    for(const k of['color','emissive'])if(k in pr)pr[k]=lin(pr[k]);
    const m=new M(pr);if(!('emissive' in props))m.emissive=flash; // hit flash shared by every part
    m.defines={...m.defines,...(kind?{[kind]:''}:{}),...(extra.lid!==undefined?{LID:extra.lid.toFixed(1)}:{})};
    m.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,u,{uTex:{value:kind==='HAIR'?T.strandTex:kind==='SKIN'?T.faceTex:T.weaveTex}});vertexPatch(sh);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>'+SHADE)
        .replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace(/(void RE_Direct_Physical\([^{]*\{)([\s\S]*?)(\n\}\nvoid RE_IndirectDiffuse_Physical)/,(_,a,b,c)=>a+DIRECT+b+'\n#endif'+c))
        .replace('#include <color_fragment>',`
#if defined(HAIR)
        float v=vTag.y, rn=vTag.z, dh=length(vRest-hO); vec4 st=texture2D(uTex,vec2(vTag.x*1.5+rn*7.3,v*1.6+rn*3.1)); hairN=st.r;
        vec3 hc=mix(vec3(.33,.165,.055),vec3(.74,.475,.185),smoothstep(8.6,15.,dh+(st.g-.5)*5.)); hc=mix(hc,vec3(.96,.77,.45),smoothstep(13.,44.,dh+(st.g-.5)*17.+(rn-.5)*7.)); hc*=mix(.86,1.10,rn)*mix(.70,1.24,st.r);
        diffuseColor.rgb=mix(hc,spectrum(clamp((vRest.y>112.?(168.-vRest.y)/44.:1.)+(rn-.5)*.16,0.,1.))*.95+.05,smoothstep(.83,1.03,v+(st.g-.5)*.08)*uGlow*.62);
#elif defined(SKIN)
        vec3 h=(vRest-hO); h=vec3(dot(h,hX),dot(h,hY),dot(h,hZ))/${HS}; vec4 mk=texture2D(uTex,vec2((h.x+${FACE.x})/${2*FACE.x}.,(h.y-(${FACE.y0}.))/${FACE.y1-FACE.y0}.)); float on=smoothstep(1.2,3.6,h.z)*smoothstep(-11.9,-11.,h.y)*smoothstep(8.9,8.,h.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,mk.rgb,on); roughnessFactorLip=1.-.40*on*smoothstep(.55,.78,(mk.r-mk.g)/mk.r)*step(h.y,-5.7);
#elif defined(TAGGED)
        diffuseColor.rgb=vTag*vTag;
#endif`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n#ifdef SKIN\nroughnessFactor*=roughnessFactorLip;\n#endif')
        .replace('void main() {','#ifdef SKIN\nfloat roughnessFactorLip=1.;\n#endif\nvoid main() {')
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#if defined(HAIR)
        { vec3 a=dFdx(vViewPosition),b=dFdy(vViewPosition); float s0=dFdx(vTag.y),s1=dFdy(vTag.y); vec3 g=cross(b,normal)*s0+cross(normal,a)*s1; hairT=normalize(cross(normal,g)+1e-6); hairT=cross(hairT,normal); normal=normalize(normal+cross(normal,hairT)*(hairN-.5)*.55); }
#elif defined(CLOTH)
        { vec3 w=pow(abs(normalize(vRestN)),vec3(5.)); w/=w.x+w.y+w.z; float s=.62, k=texture2D(uTex,vRest.zy*s).r*w.x+texture2D(uTex,vRest.xz*s).r*w.y+texture2D(uTex,vRest.xy*s).r*w.z;
          vec3 a=dFdx(-vViewPosition*100.),b=dFdy(-vViewPosition*100.),r1=cross(b,normal),r2=cross(normal,a); float dt=dot(a,r1)*faceDirection; vec3 g=sign(dt)*(dFdx(k)*r1+dFdy(k)*r2)*.013*fit(dt,a,b); normal=normalize(abs(dt)*normal-g); roughnessFactor*=.90+.20*k; }
#endif`)
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef TAGGED\ntotalEmissiveRadiance+=vTag*vTag*(.10+1.15*uGlow);\n#endif')
        .replace('#include <aomap_fragment>',`
        float ao=saturate(pow(vAux.x,.72)*1.22), dv=saturate(dot(geometry.normal,geometry.viewDir)); vec3 aoc=vec3(ao);
#if defined(SKIN)
        aoc=pow(vec3(ao),vec3(.62,.9,1.));
#elif defined(HAIR)
        aoc=pow(vec3(ao),vec3(.8,1.,1.25));
#endif
        reflectedLight.indirectDiffuse*=aoc; reflectedLight.indirectSpecular*=computeSpecularOcclusion(dv,ao,material.roughness); vec3 dk=mix(vec3(.5),vec3(1.),smoothstep(vec3(0.),vec3(.42),aoc)); reflectedLight.directDiffuse*=dk; reflectedLight.directSpecular*=dk;
#ifdef USE_CLEARCOAT
        clearcoatSpecular*=ao;
#endif`)};
    m.customProgramCacheKey=()=>'lucy'+kind+(extra.lid??'')+!!extra.physical;return m};
  const RED='#173f8c',IVORY='#cfc0aa',pearl={color:'#f4ece4',roughness:.24,clearcoat:1,clearcoatRoughness:.12,iridescence:1,iridescenceIOR:1.7,iridescenceThicknessRange:[160,420],envMapIntensity:.95},copper={color:'#d98a5c',metalness:1,roughness:.27,envMapIntensity:1.35};
  return worn({
    skin:material('SKIN',{color:'#efc3a4',roughness:.52,envMapIntensity:.7},{lid:0}),brow:material('',{color:'#8a6036',roughness:.8}),lash:material('',{color:'#140a08',roughness:.55},{lid:1}),
    cap:material('HAIR',{roughness:.6,envMapIntensity:.45}),hair:material('HAIR',{roughness:.56,envMapIntensity:.5}),
    suit:material('CLOTH',{color:'#14264e',roughness:.6}),panels:material('CLOTH',{color:RED,roughness:.52}),jacket:material('CLOTH',{color:RED,roughness:.52}),flap:material('CLOTH',{color:RED,roughness:.52}),collar:material('CLOTH',{color:RED,roughness:.52}),
    under:material('',{color:IVORY,roughness:.46}),cord:material('CLOTH',{color:'#122f6b',roughness:.5}),piping:material('',{color:IVORY,roughness:.4}),legpipe:material('',{color:IVORY,roughness:.4}),lining:material('CLOTH',{color:IVORY,roughness:.5}),strip:material('TAGGED',{roughness:.3}),
    belt:material('',{color:'#11213a',roughness:.42}),belttrim:material('',copper),buckle:material('',pearl,{physical:1}),pauldron:material('',pearl,{physical:1}),rings1:material('',copper),rings2:material('',copper),rings3:material('',copper),
    boots:material('',{color:IVORY,roughness:.4}),soles:material('',{color:'#0a1f5b',roughness:.5}),boottrim:material('',copper),handL:material('CLOTH',{color:'#12295c',roughness:.5}),handR:material('CLOTH',{color:'#12295c',roughness:.5}),
    gauntlet:material('',{color:IVORY,roughness:.38}),cuff:material('',{color:IVORY,roughness:.38}),handplate:material('',{color:IVORY,roughness:.38}),palmlens:material('',{...pearl,emissive:'#bfe6ff',emissiveIntensity:0},{physical:1}),
    coat:material('CLOTH',{color:'#153a80',roughness:.56}),coatin:material('CLOTH',{color:IVORY,roughness:.52,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:6})},{skin:'skin',cloth:'suit panels jacket flap collar cord lining handL handR coat coatin under',leather:'belt boots soles gauntlet cuff handplate',metal:'belttrim buckle pauldron rings1 rings2 rings3 boottrim'})}
// her scene: the female skeleton with its main joints moved onto Lucy's, her parts skinned to it, and her eyes on the head bone
async function lucyModel(){
  const gl=await loadModel('female'),scn=gl.scene,M=window.LUCY.meta,geo=await lucyGeo();
  const bones=placeBones(scn,M.bones,n=>M.heads[n]);
  const v3=a=>new THREE.Vector3(...a),cm=a=>v3(a).multiplyScalar(100);
  const u={uTime:{value:0},uGlow:{value:0},uBlink:{value:0},uGlowK:{value:1},hO:{value:cm(M.head.o)},hX:{value:v3(M.head.x)},hY:{value:v3(M.head.y)},hZ:{value:v3(M.head.z)}},flash=new THREE.Color(0,0,0);
  const look=lucyLook(u,flash),skel=new THREE.Skeleton(M.bones.map(n=>bones[n]));
  for(const p of window.LUCY.parts){const m=new THREE.SkinnedMesh(geo[p.name],look[p.name]);m.name='lucy_'+p.name;m.receiveShadow=true;m.castShadow=LUCY_CAST.has(p.name);m.frustumCulled=false;scn.add(m);m.bind(skel,m.matrixWorld)}
  const T=lucyTex(),R=.0172*1.065,rest=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(M.head.x),v3(M.head.y),v3(M.head.z)));
  for(const e of M.eyes){const g=new THREE.SphereGeometry(R,48,32),a=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<a.count;i++){const z=a.getZ(i)/R,x=a.getX(i)/R,y=a.getY(i)/R;uv.setXY(i,z>0?x*.5+.5:.02,z>0?y*.5+.5:.5);const k=Math.max(0,1-Math.hypot(x,y)/.6)*(z>0?.045:0);a.setXYZ(i,a.getX(i)*(1+k),a.getY(i)*(1+k),a.getZ(i)*(1+k))}
    g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:T.eyeTex,roughness:.32,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.55}));m.position.copy(v3(e));m.quaternion.copy(rest);scn.add(m);bones.Head.attach(m)}
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:T.glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));glow.position.copy(v3(M.palm)).addScaledVector(v3(M.palmN),.022);glow.scale.setScalar(.0001);scn.add(glow);bones.hand_l.attach(glow);
  reshape('lucy',scn,bones,skel);gl.lucy={u,flash,look,glow,blink:2.4};makeTails(gl.lucy,scn,bones,skel);return gl}
// the force field from her viewer: cut-glass tiles on a sphere, opening out from the axis; here it forms at her palm and is hurled at the enemy
function lucyField(){
  if(!LUCY.fieldGeo){lucyTex();const rnd=LUCY.rnd,g=new THREE.IcosahedronGeometry(1,7).attributes.position,near=new Map(),id=v=>`${Math.round(v.x*2e4)},${Math.round(v.y*2e4)},${Math.round(v.z*2e4)}`;
    for(let i=0;i<g.count;i+=3){const t=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(g,i+k).normalize()),c=t[0].clone().add(t[1]).add(t[2]).normalize();for(const v of t){const k=id(v);if(!near.has(k))near.set(k,{v,c:[]});near.get(k).c.push(c)}}
    const P=[],C=[],N=[],E=[],Rr=[],add=(p,c,n,e,r)=>{P.push(p.x,p.y,p.z);C.push(c.x,c.y,c.z);N.push(n.x,n.y,n.z);E.push(e);Rr.push(r)};
    for(const{v,c}of near.values()){
      const x=c[0].clone().sub(v).projectOnPlane(v).normalize(),y=v.clone().cross(x),r=rnd(),ring=c.map(q=>{const d=q.clone().sub(v).projectOnPlane(v);return{d,a:Math.atan2(d.dot(y),d.dot(x))}}).sort((a,b)=>a.a-b.a).map(o=>o.d),n=ring.length,up=v.clone().multiplyScalar(.012);
      const inn=ring.map(d=>d.clone().multiplyScalar(.80).add(up)),out=ring.map(d=>d.clone().multiplyScalar(.955)),z=up.clone();
      for(let i=0;i<n;i++){const j=(i+1)%n,bn=ring[i].clone().add(ring[j]).normalize().multiplyScalar(.75).add(v).normalize();add(z,v,v,0,r);add(inn[i],v,v,.8,r);add(inn[j],v,v,.8,r);add(inn[i],v,bn,.8,r);add(out[i],v,bn,1,r);add(out[j],v,bn,1,r);add(inn[i],v,bn,.8,r);add(out[j],v,bn,1,r);add(inn[j],v,bn,.8,r)}}
    const b=new THREE.BufferGeometry(),f=(n,a,k)=>b.setAttribute(n,new THREE.Float32BufferAttribute(a,k));f('position',P,3);f('aC',C,3);f('normal',N,3);f('aE',E,1);f('aR',Rr,1);LUCY.fieldGeo=b;SHARED_GEO.add(b)}
  const U={uTime:{value:0},uOpen:{value:0},uFade:{value:1},uAxis:{value:new THREE.Vector3(0,0,1)},uCen:{value:new THREE.Vector3()}};
  const m=new THREE.Mesh(LUCY.fieldGeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:U,
    vertexShader:`attribute vec3 aC; attribute float aE,aR; uniform float uTime,uOpen; uniform vec3 uAxis; varying vec3 vN,vW,vC; varying float vE,vRn,vK,vS;
      void main(){ float th=acos(clamp(dot(aC,uAxis),-1.,1.)), mx=uOpen*3.45, s=clamp((mx-th-aR*.08)/.22,0.,1.); s=1.-pow(1.-s,3.); vS=s; vK=th/max(min(mx,3.1416),.05);
        vec3 t=normalize(cross(aC,uAxis)+1e-4); float a=(1.-s)*2.2, c=cos(a), n=sin(a); vec3 p=position*s; p=p*c+cross(t,p)*n+t*dot(t,p)*(1.-c); vec3 nn=normal*c+cross(t,normal)*n+t*dot(t,normal)*(1.-c);
        float fl=.006*sin(uTime*1.3+aR*40.); vec4 w=modelMatrix*vec4(aC*(1.+fl+(1.-s)*.10)+p,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*nn); vC=normalize(mat3(modelMatrix)*aC); vE=aE; vRn=aR; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader:`uniform float uTime,uOpen,uFade; uniform vec3 uCen; varying vec3 vN,vW,vC; varying float vE,vRn,vK,vS; ${LSPEC}
      void main(){ if(vS<.01) discard; vec3 V=normalize(cameraPosition-vW), N=normalize(vN); float nv=abs(dot(N,V)), fr=pow(1.-nv,2.4);
        float k=clamp(vK,0.,1.); vec3 c=spectrum(1.-k+(vRn-.5)*.07);
        float line=smoothstep(.90,.985,vE), bev=step(.8001,vE), pulse=pow(.5+.5*sin(k*15.-uTime*2.1),7.), edge=exp(-pow((k-1.)/.075,2.));
        vec3 R=reflect(-V,N); float gl=pow(max(dot(R,normalize(vec3(-.45,.72,.55))),0.),70.)+.8*pow(max(dot(R,normalize(vec3(.7,.35,-.6))),0.),50.)+.5*pow(max(dot(R,normalize(vec3(.2,-.3,.9))),0.),40.);
        float ahead=smoothstep(-.25,.55,dot(vC,normalize(cameraPosition-uCen)))*(1.-.75*fr);
        float fill=(.17+.07*vRn+.08*pulse)*mix(1.,.17,ahead), glass=fill+.42*fr*mix(1.,.6,ahead)+bev*.07*mix(1.,.5,ahead), rimc=(line*(.42+.25*pulse)+edge*.16)*mix(1.,.5,ahead);
        vec3 col=c*(glass*1.15+rimc*1.35)+vec3(1.)*(gl*.28*(.2+bev)*(1.-.5*ahead)+line*.035); float al=clamp(glass*1.85+rimc*.55,0.,.8); gl_FragColor=vec4(col,al)*vS*uFade; }`}));
  m.frustumCulled=false;m.renderOrder=5;m.visible=false;m.userData.u=U;return m}
const _fz=new THREE.Quaternion(),ZAX=new THREE.Vector3(0,0,1);
// per frame: time, blink, glow with the meter, and the field forming at her palm, flying, then shattering
function lucyTick(f,av,t,dt){const L=av.lucy,e=av.extra,u=L.u,s=t/60,fp=game?.proj?.find(p=>p.o===f&&p.kind==='field');
  u.uTime.value=s;const want=f.state==='ult'||fp?1:f.meter>=100?.55:0;u.uGlow.value+=(want-u.uGlow.value)*dk(.08,dt);L.look.palmlens.emissiveIntensity=u.uGlow.value*1.1;
  blinkEyes(L,s,t);
  const gs=.13*u.uGlow.value*(1+.07*Math.sin(s*5));L.glow.scale.setScalar(Math.max(.0001,gs));
  const F=e.field;if(!F)return;const U=F.userData.u,sc=av.ch.scale,Rd=.7*sc;U.uTime.value=s;if(!F.parent)scene.add(F);
  const form=f.state==='ult'&&f.ch.ult==='field'&&(!fp||fp.delay>0);
  if(form||fp){const d=fp?.dir||f.dir,cen=_hp;
    if(fp&&fp.delay<=0){cen.set(wx(fp.x),wy(fp.y),0);F.userData.spin=(F.userData.spin||0)+3*dt*d;F.userData.k=0}
    else{av.B.LeftHand.getWorldPosition(cen);cen.x+=d*.16*sc;cen.z*=.5;F.userData.spin=0}
    const open=fp&&fp.delay<=0?.30+.02*Math.sin(s*9):Math.min(.30,.30*(1-(fp?fp.delay:26)/26)+.02);
    U.uOpen.value=open;U.uFade.value=1;F.visible=true;F.scale.setScalar(Rd);
    F.quaternion.setFromAxisAngle(UP,d>0?PI/2:-PI/2).multiply(_fz.setFromAxisAngle(ZAX,F.userData.spin));
    F.position.copy(cen).addScaledVector(_ep.set(d,0,0),-Rd);U.uCen.value.copy(F.position);F.userData.d=d;F.userData.live=1}
  else if(F.userData.live){const k=F.userData.k=(F.userData.k||0)+1/18; // the shield bursts apart where it struck
    U.uOpen.value=.30+k*.5;U.uFade.value=Math.max(0,1-k);F.scale.setScalar(Rd*(1+k*.6));if(k>=1){F.visible=false;F.userData.live=0}}}
// ----- Clawman: the creator's own model (lib/clawman.js), fitted onto the male skeleton; materials, cat eyes and back blades follow his viewer page
const CLAW={};
function clawTex(){if(CLAW.tex)return CLAW.tex;
  const clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp,smooth=THREE.MathUtils.smoothstep;
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const strandTex=paint(256,128,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<620;i++){const x=rnd()*w,l=h*(.4+rnd()),y=rnd()*h,v=rnd()*255|0,s=.7+rnd()*1.6;g.fillStyle=`rgba(${v},${v},${v},.3)`;for(const dx of[0,-w])for(const dy of[0,-h])g.fillRect(x+dx,y+dy,s,l)}},true);
  const knitTex=paint(128,128,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=Math.PI*2/128*12,a=Math.sin(x*k),b=Math.sin((x*.5+y*.866*1.1547)*k),c=Math.sin((-x*.5+y*.866*1.1547)*k),v=255*clamp(.5+.2*(a+b+c)+.06*(rnd()-.5),0,1),i=4*(y*w+x);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0)},true);
  const grainTex=paint(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const q=i<260?9+rnd()*16:i<1500?2.5+rnd()*5:.6+rnd()*1.5,x=rnd()*w,y=rnd()*h,v=rnd()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${i<260?.07:i<1500?.10:.22})`;for(const dx of[0,-w,w])for(const dy of[0,-h,h]){g.beginPath();g.ellipse(x+dx,y+dy,q,q*(.5+.5*rnd()),0,0,7);g.fill()}}},true);
  const FACE=CLAW.FACE={x:9,y0:-13,y1:9};
  const faceTex=paint(1024,1252,(g,w,h)=>{
    g.fillStyle='#d9a47c';g.fillRect(0,0,w,h);const X=x=>(x+FACE.x)/(2*FACE.x)*w,Y=y=>(FACE.y1-y)/(FACE.y1-FACE.y0)*h,k=w/(2*FACE.x);
    const blot=(x,y,rx,ry,c,a,rot=0)=>{g.save();g.translate(X(x),Y(y));g.rotate(rot);g.scale(rx*k,ry*k);const q=g.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=8;i++){const t=i/8;q.addColorStop(t,`rgba(${c},${a*(1-t*t)**2})`)}g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
    for(const s of[-1,1]){blot(4.6*s,-3.2,3,2.2,'176,78,48',.34);blot(3.3*s,.75,2.4,1.1,'98,52,34',.42);blot(3.3*s,-1.4,2.2,.8,'112,58,42',.34);blot(6.2*s,-4,2.6,4.4,'66,44,36',.55);blot(5*s,4.6,3.4,2.4,'150,92,60',.3)}
    blot(0,-4,1.7,1.2,'186,80,52',.36);blot(0,4.2,4.6,1.8,'214,160,120',.35);blot(0,-9.8,4.6,3.2,'52,34,28',.6);blot(0,-5.8,3.4,.9,'60,38,30',.5);
    for(let i=0;i<2600;i++){const x=(rnd()*2-1)*8,y=-12+rnd()*20;g.fillStyle=rnd()<.5?'rgba(96,52,32,.10)':'rgba(240,196,156,.09)';g.fillRect(X(x),Y(y),1+rnd()*2.4,1+rnd()*2.4)}
    const line=[[0,7.0],[2.2,7.0],[4.0,6.5],[5.3,5.2],[6.1,3.6],[6.7,1.6]],edge=x=>{const a=Math.abs(x);for(let i=1;i<line.length;i++)if(a<=line[i][0])return lerp(line[i-1][1],line[i][1],(a-line[i-1][0])/(line[i][0]-line[i-1][0]));return 1.6};
    for(let i=0;i<2800;i++){const x=(rnd()*2-1)*6.7,y=edge(x)-.15-.75*rnd()**2.2,l=.5+.9*rnd();g.strokeStyle=`rgba(30,18,14,${(.14+.30*rnd())*(1-.6*smooth(Math.abs(x),4.4,6.4))})`;g.lineWidth=(.022+.026*rnd())*k;g.beginPath();g.moveTo(X(x),Y(y));g.lineTo(X(x*(1+.05*l)),Y(y+l));g.stroke()}
    g.fillStyle='rgba(150,62,48,.55)';g.beginPath();g.ellipse(X(0),Y(-7.35),2.3*k,.78*k,0,0,7);g.fill();g.strokeStyle='rgba(52,18,14,.8)';g.lineWidth=.11*k;g.beginPath();for(let x=-2.5;x<=2.51;x+=.1)g.lineTo(X(x),Y(-7.25-.03*x*x));g.stroke()},false,true);
  return CLAW.tex={strandTex,knitTex,grainTex,faceTex}}
function clawLook(u,flash){
  const T=clawTex(),HS=1.15,FACE=CLAW.FACE;
  const BODY=`
uniform float uTime;
vec3 live(vec3 p,float flex){ float w=uTime*1.8+p.x*.06+p.y*.04; return p+flex*vec3(sin(w)*.9,sin(w*1.2+1.)*.7,cos(w*.9)*1.1); } // wind in the fur; the game's idle does the breathing`;
  const vertexPatch=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux; attribute vec3 tag,rest; varying vec2 vAux; varying vec3 vTag,vRest,vRestN; uniform float uBlink; uniform vec3 hO,hX,hY,hZ;'+BODY)
    .replace('#include <begin_vertex>',`vec3 q0=rest*100.;
#ifdef LID
      { vec3 h=q0-hO; h=vec3(dot(h,hX),dot(h,hY),dot(h,hZ))/${HS}; float sd=h.x<0.?-1.:1.; vec3 e=vec3(h.x*sd,h.y,h.z)-vec3(3.3,-.1,6.05); float r=length(e), s=(e.x+1.5)/3.1;
        if(r<2.5&&e.z>0.&&s>0.&&s<1.){ float a=atan(e.y,e.z), k=pow(max(0.,4.*s*(1.-s)),.6), w=smoothstep(.0,.16,a)*(1.-smoothstep(.36,.95,a))*smoothstep(2.5,1.95,r); a-=uBlink*w*k*.62; float l=length(e.yz); e.y=sin(a)*l; e.z=cos(a)*l; h=(e+vec3(3.3,-.1,6.05))*vec3(sd,1.,1.)*${HS}; q0=hO+hX*h.x+hY*h.y+hZ*h.z; } }
#endif
      vec3 transformed=live(q0,aux.y)*.01+position-rest; vAux=aux; vTag=tag; vRest=rest*100.; vRestN=normal;`)};
  const DIRECT=`
#if defined(FUR)
  vec3 H=normalize(directLight.direction+geometry.viewDir); float nl=dot(geometry.normal,directLight.direction), sh=(hairN-.5)*.34, d1=dot(normalize(hairT+geometry.normal*(.10+sh)),H), d2=dot(normalize(hairT+geometry.normal*(-.10+sh)),H);
  reflectedLight.directDiffuse+=directLight.color*saturate(nl*.7+.3)*BRDF_Lambert(material.diffuseColor); reflectedLight.directSpecular+=directLight.color*saturate(nl*1.4+.25)*(1.-.85*saturate(material.diffuseColor.g*1.6))*(vec3(.8,.88,1.)*pow(max(0.,1.-d1*d1),60.)*.034+vec3(.30,.27,.30)*pow(max(0.,1.-d2*d2),11.)*.016);
#elif defined(SKIN)
  float nl=dot(geometry.normal,directLight.direction); vec3 wr=vec3(.28,.10,.06), lit=saturate((vec3(nl)+wr)/(1.+wr)); lit*=lit*.35+.65;
  reflectedLight.directSpecular+=saturate(nl)*directLight.color*BRDF_GGX(directLight.direction,geometry.viewDir,geometry.normal,material.specularColor,material.specularF90,material.roughness); reflectedLight.directDiffuse+=lit*directLight.color*BRDF_Lambert(material.diffuseColor);
#else`;
  const lin=c=>new THREE.Color(c).convertSRGBToLinear();
  const material=(kind,props,extra={})=>{
    const M=extra.physical?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial,pr={roughness:.5,metalness:0,envMapIntensity:.8,...props};
    for(const k of['color','emissive'])if(k in pr)pr[k]=lin(pr[k]);
    const m=new M(pr);if(!('emissive' in props))m.emissive=flash;
    m.defines={...m.defines,...(kind?{[kind]:''}:{}),...(extra.def?{[extra.def]:''}:{})};
    m.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,u,{uTex:{value:kind==='FUR'?T.strandTex:kind==='SKIN'?T.faceTex:T.knitTex},uGrain:{value:T.grainTex}});vertexPatch(sh);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uTex,uGrain; uniform vec3 hO,hX,hY,hZ; uniform float uGlow,uTime; varying vec2 vAux; varying vec3 vTag,vRest,vRestN; vec3 hairT; float hairN;')
        .replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace(/(void RE_Direct_Physical\([^{]*\{)([\s\S]*?)(\n\}\nvoid RE_IndirectDiffuse_Physical)/,(_,a,b,c)=>a+DIRECT+b+'\n#endif'+c))
        .replace('#include <color_fragment>',`
#if defined(FUR)
        float v=vTag.y, rn=vTag.z; vec2 su=vec2(vTag.x*.55+rn*7.3,v*.55+rn*3.1); float s1=texture2D(uTex,su).r, s2=texture2D(uTex,su*vec2(2.3,1.7)+.37).r; hairN=smoothstep(.22,.78,s1*.65+s2*.35); vec4 st=vec4(hairN); diffuseColor.a=smoothstep(.30,.62,hairN*.9+.86-1.22*smoothstep(.22,1.,v)); if(diffuseColor.a<.06) discard;
#elif defined(SKIN)
        vec3 h=(vRest-hO); h=vec3(dot(h,hX),dot(h,hY),dot(h,hZ))/${HS}; vec4 mk=texture2D(uTex,vec2((h.x+${FACE.x}.)/${2*FACE.x}.,(h.y-(${FACE.y0}.))/${FACE.y1-FACE.y0}.)); diffuseColor.rgb=mix(diffuseColor.rgb,mk.rgb,smoothstep(1.2,3.6,h.z)*smoothstep(-12.9,-12.,h.y)*smoothstep(8.9,8.,h.y));
#endif`)
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#if defined(FUR)
        { vec3 a=dFdx(vViewPosition),b=dFdy(vViewPosition); float s0=dFdx(vTag.y),s1=dFdy(vTag.y); vec3 g=cross(b,normal)*s0+cross(normal,a)*s1; hairT=cross(normalize(cross(normal,g)+1e-6),normal); normal=normalize(normal+cross(normal,hairT)*(hairN-.5)*.5); }
#elif defined(CLOTH) || defined(SKIN)
        { vec3 w=pow(abs(normalize(vRestN)),vec3(5.)); w/=w.x+w.y+w.z;
#ifdef SKIN
          float s=.16, k=(texture2D(uGrain,vRest.zy*s).r*w.x+texture2D(uGrain,vRest.xz*s).r*w.y+texture2D(uGrain,vRest.xy*s).r*w.z)*1.3;
#else
          float s=.30, k=texture2D(uTex,vRest.zy*s).r*w.x+texture2D(uTex,vRest.xz*s).r*w.y+texture2D(uTex,vRest.xy*s).r*w.z;
#endif
          vec3 a=dFdx(-vViewPosition*100.),b=dFdy(-vViewPosition*100.),r1=cross(b,normal),r2=cross(normal,a); float dt=dot(a,r1)*faceDirection; vec3 g=sign(dt)*(dFdx(k)*r1+dFdy(k)*r2)*.020*fit(dt,a,b); normal=normalize(abs(dt)*normal-g); roughnessFactor*=.88+.24*k; diffuseColor.rgb*=.93+.14*k; }
#endif
#ifdef MUSCLE
        { float gr=vTag.y-.5; diffuseColor.rgb*=mix(vec3(.62,.38,.26),vec3(1.),smoothstep(.14,.62,vAux.x))*mix(vec3(1.),vec3(.50,.27,.17),smoothstep(.02,.42,gr)*.85)*(1.+.22*smoothstep(-.02,-.45,gr)); } diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.010,.008,.010),vTag.x);
#endif`)
        .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
#ifdef MUSCLE
        material.specularColor*=mix(vec3(1.),diffuseColor.rgb/(max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))+1e-4),.8);
#endif`)
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
#if defined(LINE)
        totalEmissiveRadiance*=.35+uGlow*(1.5+.7*sin(uTime*3.+vRest.y*.12));
#elif defined(EMBER)
        totalEmissiveRadiance+=vec3(.04,.26,.75)*uGlow*pow(max(0.,1.-vTag.y),2.5)*(.05+.06*sin(uTime*2.4+vTag.z*20.));
#endif`)
        .replace('#include <aomap_fragment>',`
        float ao=saturate(pow(max(vAux.x,0.),.70)*1.22), dv=saturate(dot(geometry.normal,geometry.viewDir));
#ifdef MUSCLE
        ao=saturate(pow(max(vAux.x,0.),1.05)*1.16);
#endif
        vec3 aoc=vec3(ao);
#if defined(SKIN)
        aoc=pow(vec3(ao),vec3(.74,.93,1.));
#elif defined(MUSCLE)
        aoc=pow(vec3(ao),vec3(.85,1.05,1.1));
#endif
        reflectedLight.indirectDiffuse*=aoc; reflectedLight.indirectSpecular*=computeSpecularOcclusion(dv,ao,material.roughness); vec3 dk=mix(vec3(.38),vec3(1.),smoothstep(vec3(0.),vec3(.5),aoc)); reflectedLight.directDiffuse*=dk; reflectedLight.directSpecular*=dk;
#ifdef USE_CLEARCOAT
        clearcoatSpecular*=ao;
#endif`)};
    m.customProgramCacheKey=()=>'clawman'+kind+(extra.def??'')+!!extra.physical;return m};
  const ORANGE='#e08426',CREAM='#cdbb9c',lacquer={color:'#141317',roughness:.36,clearcoat:.8,clearcoatRoughness:.22,envMapIntensity:1.0},steel={color:'#b9bec8',metalness:1,roughness:.3,envMapIntensity:1.2},line={color:'#0b2233',emissive:'#2aa8ff',emissiveIntensity:1.5,roughness:.4},fur=c=>({color:c,roughness:.62,envMapIntensity:.45,...STRANDS,side:2});
  return worn({
    skin:material('SKIN',{color:'#d9a47c',roughness:.54,envMapIntensity:.65},{def:'LID'}),beard:material('',{color:'#1b110d',roughness:.66}),beardfur:material('FUR',fur('#20140f')),brow:material('',{color:'#1b110d',roughness:.75}),scalp:material('',{color:'#120d0c',roughness:.6}),hair:material('FUR',{...fur('#130e0c'),envMapIntensity:.3}),
    ears:material('',{color:'#141216',roughness:.62,envMapIntensity:.7}),earin:material('',{color:'#8d7763',roughness:.85}),earfur:material('FUR',{...fur('#c9b596'),roughness:.85,envMapIntensity:.3}),mantle:material('FUR',{...fur('#0d0b0e'),envMapIntensity:.22},{def:'EMBER'}),
    suit:material('CLOTH',{color:ORANGE,roughness:.50},{def:'MUSCLE'}),blaze:material('CLOTH',{color:CREAM,roughness:.52},{def:'MUSCLE'}),cord:material('',{color:'#121014',roughness:.5},{def:'MUSCLE'}),flank:material('CLOTH',{color:'#19171c',roughness:.5},{def:'MUSCLE'}),
    belt:material('',{color:'#1a1417',roughness:.45}),belttrim:material('',steel),buckle:material('',{color:'#eadfca',roughness:.3}),gem:material('',{...line,emissiveIntensity:1.2},{def:'LINE'}),gauntlet:material('',lacquer,{physical:1}),ember1:material('',line,{def:'LINE'}),ember2:material('',line,{def:'LINE'}),
    fistL:material('CLOTH',{color:'#17151a',roughness:.5}),fistR:material('CLOTH',{color:'#17151a',roughness:.5}),knuckL:material('',lacquer,{physical:1}),knuckR:material('',lacquer,{physical:1}),boots:material('',{color:'#161418',roughness:.42,envMapIntensity:.9}),greaves:material('',{...lacquer,roughness:.46,clearcoat:.35,clearcoatRoughness:.34},{physical:1}),talons:material('',{color:'#e9dcc4',roughness:.28}),soles:material('',{color:'#0c0b0d',roughness:.7})},{skin:'skin',tech:'suit blaze flank',leather:'belt fistL fistR boots soles',metal:'belttrim buckle gauntlet knuckL knuckR greaves talons'})}
// one obsidian claw blade: length 1 along y, curving towards +z, the inner edge sharp
function clawGeo(){if(CLAW.geo)return CLAW.geo;const smooth=THREE.MathUtils.smoothstep;
  const P=[],T=[],I=[],n=30,ring=6;for(let i=0;i<=n;i++){const t=i/n,w=.088*(1-t)**.60*(1+.22*Math.sin(Math.min(1,t*2.6)*Math.PI))*smooth(t,-.06,.05),h=.034*(1-t)**.5,cy=t*(1-.07*t),cz=.44*t*t-.04*t,dy=1-.14*t,dz=.88*t-.04,l=Math.hypot(dy,dz),ny=-dz/l,nz=dy/l;for(const[a,b,e]of[[1,0,1],[.2,1,0],[-.62,.85,0],[-1,0,.35],[-.62,-.85,0],[.2,-1,0]]){P.push(b*h,cy+ny*a*w,cz+nz*a*w);T.push(t,e)}}
  for(let i=0;i<n;i++)for(let j=0;j<ring;j++){const a=i*ring+j,b=i*ring+(j+1)%ring;I.push(a,b,b+ring,a,b+ring,a+ring)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aT',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);const f=g.toNonIndexed();f.computeVertexNormals();SHARED_GEO.add(f);return CLAW.geo=f}
function clawMat(uTime){
  const m=new THREE.MeshPhysicalMaterial({color:new THREE.Color('#0d0c11').convertSRGBToLinear(),roughness:.34,specularIntensity:.6,clearcoat:.3,clearcoatRoughness:.2,envMapIntensity:.75,side:2});m.userData={uGrow:{value:0},uHeat:{value:0}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData,{uTime});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aT; varying vec2 vT; varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT; vP=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vT; varying vec3 vP; uniform float uGrow,uHeat,uTime;').replace('#include <clipping_planes_fragment>','if(vT.x>uGrow) discard;\n#include <clipping_planes_fragment>').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      { float e=pow(clamp(vT.y,0.,1.),5.), grow=smoothstep(.10,0.,uGrow-vT.x)*step(uGrow,.995), vein=pow(.5+.5*sin(vP.y*46.+sin(vP.y*21.+vP.z*60.)*2.2-uTime*2.5),14.)*.5; totalEmissiveRadiance+=vec3(.05,.42,1.)*(e*1.9+vein*(.35+.4*vT.y)+smoothstep(.72,1.,vT.x)*.35)*uHeat+vec3(.35,.8,1.)*(grow*2.6+e*e*uHeat*.9); }`)};
  m.customProgramCacheKey=()=>'claw';return m}
// place a blade: base p, direction d (its length axis), the curve turned towards up
const _cx=new THREE.Vector3(),_cy=new THREE.Vector3(),_cz=new THREE.Vector3();
function setClaw(m,p,d,up,L,spin=0){_cy.copy(d).normalize();_cx.crossVectors(_cy,up);if(_cx.lengthSq()<1e-4)_cx.set(1,0,0);_cx.normalize();_cz.crossVectors(_cx,_cy);
  if(spin){const c=Math.cos(spin),s=Math.sin(spin),x=_cx.clone();_cx.multiplyScalar(c).addScaledVector(_cz,s);_cz.multiplyScalar(c).addScaledVector(x,-s)}
  m.matrix.makeBasis(_cx.clone().multiplyScalar(L),_cy.clone().multiplyScalar(L),_cz.clone().multiplyScalar(L)).setPosition(p);m.matrixWorldNeedsUpdate=true}
async function clawModel(){
  const gl=await loadModel('male'),scn=gl.scene,M=window.CLAWMAN.meta,geo=await lucyGeo('CLAWMAN');
  const bones=placeBones(scn,M.bones,n=>M.heads[n]);
  const v3=a=>new THREE.Vector3(...a),cm=a=>v3(a).multiplyScalar(100);
  const u={uTime:{value:0},uGlow:{value:0},uBlink:{value:0},uGlowK:{value:1},uSlit:{value:.2},hO:{value:cm(M.head.o)},hX:{value:v3(M.head.x)},hY:{value:v3(M.head.y)},hZ:{value:v3(M.head.z)}},flash=new THREE.Color(0,0,0);
  const look=clawLook(u,flash),skel=new THREE.Skeleton(M.bones.map(n=>bones[n]));
  for(const p of window.CLAWMAN.parts){const m=new THREE.SkinnedMesh(geo[p.name],look[p.name]);m.name='claw_'+p.name;m.receiveShadow=true;m.castShadow=CLAW_CAST.has(p.name);m.frustumCulled=false;scn.add(m);m.bind(skel,m.matrixWorld)}
  for(const k of['gauntlet','fistL','fistR'])tuckUnder(geo.suit,geo[k],.006,x=>Math.abs(x)>.78); // sleeves end inside the gloves
  // cat eyes with slit pupils
  const R=.015*1.15,rest=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(M.head.x),v3(M.head.y),v3(M.head.z)));
  for(const e of M.eyes){const g=new THREE.SphereGeometry(R,48,32),a=g.attributes.position,E=[];
    for(let i=0;i<a.count;i++){const x=a.getX(i)/R,y=a.getY(i)/R,z=a.getZ(i);E.push(z>0?x:2,z>0?y:2);const b=Math.max(0,1-Math.hypot(x,y)/.6)*(z>0?.045:0);a.setXYZ(i,a.getX(i)*(1+b),a.getY(i)*(1+b),z*(1+b))}
    g.setAttribute('aE',new THREE.Float32BufferAttribute(E,2));g.computeVertexNormals();
    const em=new THREE.MeshPhysicalMaterial({roughness:.3,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.5});
    em.onBeforeCompile=s=>{Object.assign(s.uniforms,{uSlit:u.uSlit,uGlow:u.uGlow});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aE;varying vec2 vE;').replace('#include <begin_vertex>','#include <begin_vertex>\nvE=aE;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vE;uniform float uSlit,uGlow;').replace('#include <color_fragment>',`
      float r=length(vE), k=r/.66, an=atan(vE.y,vE.x), fib=.5+.5*sin(an*44.+sin(an*13.)*3.); vec3 wh=mix(vec3(.80,.74,.68),vec3(.50,.20,.15),smoothstep(.62,1.,r)), ir=mix(vec3(.30,.80,1.),vec3(.01,.12,.50),smoothstep(.2,1.,k))*(.6+.7*fib*smoothstep(.15,.6,k))*(1.-.85*smoothstep(.84,1.,k)); float yy=vE.y/.60, sl=abs(vE.x)/.66-uSlit*sqrt(max(0.,1.-yy*yy)), pu=smoothstep(.02,-.02,sl)*step(abs(yy),1.), ins=smoothstep(1.02,.96,k); vec3 ec=mix(wh,mix(ir,vec3(.004),pu),ins)*mix(.30,1.,smoothstep(.55,.0,vE.y)); diffuseColor.rgb=ec;`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=ir*ins*(1.-pu)*(.22+1.5*uGlow);')};
    em.customProgramCacheKey=()=>'cateye';const m=new THREE.Mesh(g,em);m.position.copy(v3(e));m.quaternion.copy(rest);scn.add(m);bones.Head.attach(m)}
  // the twelve blades sleep in the fur of his back; each is a child of the upper spine
  const blades=M.slots.map(s=>{const m=new THREE.Mesh(clawGeo(),clawMat(u.uTime));m.castShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;
    const hook=new THREE.Vector3(s.p[0]>0?-.30:.30,.92,.42);setClaw(m,v3(s.p),v3(s.d),hook,s.L);bones.spine_03.updateMatrixWorld(true);m.matrix.premultiply(new THREE.Matrix4().copy(bones.spine_03.matrixWorld).invert());bones.spine_03.add(m);return{m,mat:m.material,s,grow:0}});
  const fly=Array.from({length:10},()=>{const m=new THREE.Mesh(clawGeo(),clawMat(u.uTime));m.matrixAutoUpdate=false;m.frustumCulled=false;m.castShadow=true;m.visible=false;m.material.userData.uGrow.value=1;m.material.userData.uHeat.value=1.5;return m});
  reshape('clawman',scn,bones,skel);gl.hero={u,flash,look,blades,fly,blink:2.2,kind:'claw'};return gl}
// per frame: glow with the meter, blinking, slit pupils widen in the super, blades rise while he gathers them and regrow after a throw;
// thrown claws are drawn where the game's claw projectiles fly
function clawTick(f,av,t,dt){const H=av.hero,u=H.u,s=t/60,mine=game?.proj?.filter(p=>p.o===f&&p.kind==='claw')||[];
  u.uTime.value=s;const want=f.state==='ult'||mine.length?1:f.meter>=100?.55:0;u.uGlow.value+=(want-u.uGlow.value)*dk(.08,dt);u.uSlit.value+=((f.state==='ult'?.55:.2)-u.uSlit.value)*dk(.1,dt);
  blinkEyes(H,s,t);
  const raise=f.state==='ult'||f.state==='win'&&actOf(f)?1:f.meter>=100?.35:0,launched=mine.filter(p=>p.delay<=0).length;
  H.blades.forEach((B,i)=>{const gone=f.state==='ult'&&i<launched*1.0;B.grow+=((gone?0:raise)-B.grow)*dk(gone?.5:.12,dt);const mm=B.mat.userData;mm.uGrow.value=B.grow;mm.uHeat.value=u.uGlow.value*1.2;B.m.visible=B.grow>.01});
  const F=H.fly;if(!F[0].parent)F.forEach(m=>scene.add(m));while(F.length<mine.length){const m=new THREE.Mesh(clawGeo(),clawMat(u.uTime));m.matrixAutoUpdate=false;m.frustumCulled=false;m.castShadow=true;m.material.userData.uGrow.value=1;m.material.userData.uHeat.value=1.5;scene.add(m);F.push(m)}
  F.forEach((m,i)=>{const p=mine[i];m.visible=!!p&&p.delay<=0;if(!m.visible)return;const L=(p.big?.72:.56)*av.ch.scale,d=Math.sign(p.vx)||p.dir||1;
    _hp.set(wx(p.x),wy(p.y),.05);_ep.set(p.vx||d,-(p.vy||0),0).normalize();setClaw(m,_hp.clone().addScaledVector(_ep,-L*.5),_ep,UP,L,t*.8*d)})}
// ----- Pandaman: the creator's own model (lib/pandaman.js), fitted onto the male skeleton; materials, cape and cat eyes follow his viewer page
const PANDA={},PANDA_CAST=new Set(['skin','arms','suit','boots','greaves','gauntlet','fistL','fistR','cape']);
function pandaTex(){if(PANDA.tex)return PANDA.tex;
  const clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp,smooth=THREE.MathUtils.smoothstep;
  let seed=23;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const strandTex=paint(256,128,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<620;i++){const x=rnd()*w,l=h*(.4+rnd()),y=rnd()*h,v=rnd()*255|0,s=.7+rnd()*1.6;g.fillStyle=`rgba(${v},${v},${v},.3)`;for(const dx of[0,-w])for(const dy of[0,-h])g.fillRect(x+dx,y+dy,s,l)}},true);
  const weaveTex=paint(256,256,(g,w,h)=>{const im=g.createImageData(w,h),n=32,k=w/n,jit=Array.from({length:n*n},()=>rnd());for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=x/k|0,j=y/k|0,u=(x/k)%1,v=(y/k)%1,over=(i+j)%2,a=Math.sin(u*Math.PI),b=Math.sin(v*Math.PI),q=over?a**.6*(.55+.45*b):b**.6*(.55+.45*a),c=255*clamp(.18+.66*q+.16*(jit[j*n+i]-.5)+.10*(rnd()-.5),0,1),o=4*(y*w+x);im.data[o]=im.data[o+1]=im.data[o+2]=c;im.data[o+3]=255}g.putImageData(im,0,0)},true);
  const grainTex=paint(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<6200;i++){const q=i<260?9+rnd()*16:i<1900?2.2+rnd()*4.6:.6+rnd()*1.4,x=rnd()*w,y=rnd()*h,v=rnd()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${i<260?.07:i<1900?.10:.22})`;for(const dx of[0,-w,w])for(const dy of[0,-h,h]){g.beginPath();g.ellipse(x+dx,y+dy,q,q*(.5+.5*rnd()),rnd()*3,0,7);g.fill()}}},true);
  const FACE=PANDA.FACE={x:9,y0:-13,y1:9};
  const faceTex=paint(1024,1252,(g,w,h)=>{
    g.fillStyle='#c8997a';g.fillRect(0,0,w,h);const X=x=>(x+FACE.x)/(2*FACE.x)*w,Y=y=>(FACE.y1-y)/(FACE.y1-FACE.y0)*h,k=w/(2*FACE.x);
    const blot=(x,y,rx,ry,c,a,rot=0)=>{g.save();g.translate(X(x),Y(y));g.rotate(rot);g.scale(rx*k,ry*k);const q=g.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=8;i++){const t=i/8;q.addColorStop(t,`rgba(${c},${a*(1-t*t)**2})`)}g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
    for(const s of[-1,1]){blot(4.8*s,-3.6,3.0,2.2,'196,96,66',.30);blot(5*s,5,3.4,2.4,'170,112,78',.22);blot(1.2*s,-4.5,1.1,.8,'176,82,58',.30);blot(3.0*s,-9.3,3.4,2.6,'120,96,84',.22)}
    blot(0,-4.1,1.5,1.1,'198,96,70',.34);blot(0,5,4.6,2,'222,176,140',.30);blot(0,-10.2,3.6,1.9,'120,96,86',.24);blot(0,-5.9,2.6,.8,'124,98,86',.22);
    for(let i=0;i<4200;i++){const x=(rnd()*2-1)*8.4,y=-12.6+rnd()*20.6;g.fillStyle=rnd()<.5?'rgba(120,64,44,.10)':'rgba(248,212,178,.09)';g.fillRect(X(x),Y(y),1+rnd()*2.2,1+rnd()*2.2)}
    for(let i=0;i<5200;i++){const x=(rnd()*2-1)*7,y=-12.4+rnd()*8.2,a=Math.abs(x),in1=y<-5.35-.0*a+Math.max(0,a-2.6)*.55&&!(a<2.6&&y>-8.5&&y<-6.3);if(!in1)continue;g.fillStyle=`rgba(58,44,40,${.10+.14*rnd()})`;g.fillRect(X(x),Y(y),1.6,1.6)}
    const lip=(pts,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(X(-2.42),Y(-7.32));for(const[a,b,c2,d]of pts)g.quadraticCurveTo(X(a),Y(b),X(c2),Y(d));g.closePath();g.fill()};g.filter='blur(3px)';
    lip([[-1.5,-6.62,-.62,-6.40],[-.25,-6.30,0,-6.50],[.25,-6.30,.62,-6.40],[1.5,-6.62,2.42,-7.32],[0,-7.30,-2.42,-7.32]],'rgba(158,82,68,.62)');lip([[0,-7.26,2.42,-7.32],[1.5,-8.42,0,-8.44],[-1.5,-8.42,-2.42,-7.32]],'rgba(176,96,80,.60)');g.filter='none';
    g.strokeStyle='rgba(66,26,22,.75)';g.lineWidth=.10*k;g.lineCap='round';g.beginPath();for(let x=-2.4;x<=2.41;x+=.1)g.lineTo(X(x),Y(-7.25-.03*x*x));g.stroke();
    for(const s of[-1,1]){g.fillStyle='#0d0b0c';g.filter='blur(2px)';g.beginPath();g.ellipse(X(3.35*s),Y(0),2.75*k,1.75*k,0,0,7);g.fill();g.filter='none'}
    const line=[[0,7.0],[2.2,7.0],[4.0,6.5],[5.3,5.2],[6.1,3.6],[6.7,1.6]],edge=x=>{const a=Math.abs(x);for(let i=1;i<line.length;i++)if(a<=line[i][0])return lerp(line[i-1][1],line[i][1],(a-line[i-1][0])/(line[i][0]-line[i-1][0]));return 1.6};
    for(let i=0;i<2800;i++){const x=(rnd()*2-1)*6.7,y=edge(x)-.15-.75*rnd()**2.2,l=.5+.9*rnd();g.strokeStyle=`rgba(34,22,16,${(.14+.30*rnd())*(1-.6*smooth(Math.abs(x),4.4,6.4))})`;g.lineWidth=(.022+.026*rnd())*k;g.beginPath();g.moveTo(X(x),Y(y));g.lineTo(X(x*(1+.05*l)),Y(y+l));g.stroke()}},false,true);
  return PANDA.tex={strandTex,weaveTex,grainTex,faceTex}}
function pandaLook(u,flash){
  const T=pandaTex(),HS='1.10',FACE=PANDA.FACE,lin=c=>new THREE.Color(c).convertSRGBToLinear();
  const LIVE=`
uniform float uTime;
vec3 live(vec3 p,float flex){ float w=uTime*1.7+p.x*.06+p.y*.04; return p+flex*vec3(sin(w)*.5,sin(w*1.2+1.)*.35,cos(w*.9)*.6); }`;
  const vertexPatch=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux; attribute vec3 tag,rest; varying vec2 vAux; varying vec3 vTag,vRest,vRestN; uniform float uBlink; uniform vec3 hO,hX,hY,hZ;'+LIVE)
    .replace('#include <begin_vertex>',`vec3 q0=rest*100.;
#ifdef LID
      { vec3 h=q0-hO; h=vec3(dot(h,hX),dot(h,hY),dot(h,hZ))/${HS}; float sd=h.x<0.?-1.:1.; vec3 e=vec3(h.x*sd,h.y,h.z)-vec3(3.3,-.1,6.05); float r=length(e), s=(e.x+1.5)/3.1;
        if(r<2.5&&e.z>0.&&s>0.&&s<1.){ float a=atan(e.y,e.z), k=pow(max(0.,4.*s*(1.-s)),.6), w=smoothstep(.0,.16,a)*(1.-smoothstep(.36,.95,a))*smoothstep(2.5,1.95,r); a-=uBlink*w*k*.62; float l=length(e.yz); e.y=sin(a)*l; e.z=cos(a)*l; h=(e+vec3(3.3,-.1,6.05))*vec3(sd,1.,1.)*${HS}; q0=hO+hX*h.x+hY*h.y+hZ*h.z; } }
#endif
      vec3 transformed=live(q0,aux.y)*.01+position-rest; vAux=aux; vTag=tag; vRest=rest*100.; vRestN=normal;`)};
  const DIRECT=`
#if defined(FUR)
  vec3 H=normalize(directLight.direction+geometry.viewDir); float nl=dot(geometry.normal,directLight.direction), sh=(hairN-.5)*.34, d1=dot(normalize(hairT+geometry.normal*(.10+sh)),H), d2=dot(normalize(hairT+geometry.normal*(-.10+sh)),H);
  reflectedLight.directDiffuse+=directLight.color*saturate(nl*.7+.3)*BRDF_Lambert(material.diffuseColor); reflectedLight.directSpecular+=directLight.color*saturate(nl*1.4+.25)*(1.-.85*saturate(material.diffuseColor.g*1.6))*(vec3(1.,.94,.86)*pow(max(0.,1.-d1*d1),60.)*.020+vec3(.42,.30,.22)*pow(max(0.,1.-d2*d2),11.)*.024);
#elif defined(SKIN)
  float nl=dot(geometry.normal,directLight.direction); vec3 wr=vec3(.26,.10,.06), lit=saturate((vec3(nl)+wr)/(1.+wr)); lit*=lit*.35+.65;
  reflectedLight.directSpecular+=saturate(nl)*directLight.color*BRDF_GGX(directLight.direction,geometry.viewDir,geometry.normal,material.specularColor,material.specularF90,material.roughness); reflectedLight.directDiffuse+=lit*directLight.color*BRDF_Lambert(material.diffuseColor);
#else`;
  const TRI=(tex,s)=>`(texture2D(${tex},vRest.zy*${s}).r*w.x+texture2D(${tex},vRest.xz*${s}).r*w.y+texture2D(${tex},vRest.xy*${s}).r*w.z)`;
  const material=(kind,props,extra={})=>{
    const M=extra.physical?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial,pr={roughness:.5,metalness:0,envMapIntensity:.8,...props};
    for(const k of['color','emissive'])if(k in pr&&!(pr[k] instanceof THREE.Color))pr[k]=lin(pr[k]);
    const m=new M(pr);if(!('emissive' in props))m.emissive=flash;
    m.defines={...m.defines,...(kind?{[kind]:''}:{}),...Object.fromEntries((extra.def??[]).map(d=>[d,'']))};
    m.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,u,{uTex:{value:kind==='FUR'?T.strandTex:kind==='SKIN'?T.faceTex:T.weaveTex},uGrain:{value:T.grainTex}});vertexPatch(sh);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uTex,uGrain; uniform vec3 hO,hX,hY,hZ; varying vec2 vAux; varying vec3 vTag,vRest,vRestN; vec3 hairT; float hairN,bumpK,panelD,seamD;')
        .replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace(/(void RE_Direct_Physical\([^{]*\{)([\s\S]*?)(\n\}\nvoid RE_IndirectDiffuse_Physical)/,(_,a,b,c)=>a+DIRECT+b+'\n#endif'+c))
        .replace('#include <color_fragment>',`
        vec3 w=pow(abs(normalize(vRestN)),vec3(5.)); w/=w.x+w.y+w.z; bumpK=.5; float bumpS=0.;
#if defined(FUR)
        float v=vTag.y, rn=vTag.z; vec2 su=vec2(vTag.x*.55+rn*7.3,v*.55+rn*3.1); float s1=texture2D(uTex,su).r, s2=texture2D(uTex,su*vec2(2.3,1.7)+.37).r; hairN=smoothstep(.22,.78,s1*.65+s2*.35); diffuseColor.a=smoothstep(.30,.62,hairN*.9+.86-1.22*smoothstep(.22,1.,v)); if(diffuseColor.a<.06) discard;
        diffuseColor.rgb*=mix(.6,1.5,rn)*mix(.55,1.5,hairN)*mix(.75,1.55,v);
#elif defined(SKIN)
        bumpK=${TRI('uGrain','.17')}; bumpS=.030; float mott=${TRI('uGrain','.035')}; diffuseColor.rgb*=vec3(1.)+(mott-.5)*vec3(.10,.24,.26);
  #ifdef FACE
        vec3 h=(vRest-hO); h=vec3(dot(h,hX),dot(h,hY),dot(h,hZ))/${HS}; vec4 mk=texture2D(uTex,vec2((h.x+${FACE.x}.)/${2*FACE.x}.,(h.y-(${FACE.y0}.))/${FACE.y1-FACE.y0}.)); diffuseColor.rgb=mix(diffuseColor.rgb,mk.rgb*(1.+(mott-.5)*.12),smoothstep(1.2,3.6,h.z)*smoothstep(-12.9,-11.6,h.y)*smoothstep(8.9,8.,h.y));
  #else
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.90,.95),vTag.x*.28);
        { float gr=vTag.y-.5; diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.52,.44),smoothstep(.02,.42,gr)*.50)*(1.+.10*smoothstep(-.02,-.45,gr)); }
  #endif
#elif defined(SUIT)
        panelD=(vTag.x-.5)*8.; seamD=(vTag.z-.5)*8.; float aa=fwidth(panelD)*.7+.012, blk=smoothstep(aa,-aa,panelD), k1=${TRI('uTex','.42')}, k2=${TRI('uGrain','.06')}; bumpK=k1; bumpS=mix(.026,.010,blk);
        diffuseColor.rgb=mix(diffuseColor.rgb*(.80+.36*k1)*(.93+.14*k2),vec3(.012,.012,.014)*(.8+.5*k1),blk);
        { float gr=vTag.y-.5; diffuseColor.rgb*=mix(vec3(.50),vec3(1.),smoothstep(.10,.62,vAux.x))*mix(1.,.52,smoothstep(.03,.45,gr)*.9)*(1.+.16*smoothstep(-.02,-.45,gr)); }
        { float sa=fwidth(seamD)+.02, st=smoothstep(.07+sa,.05,abs(seamD))*smoothstep(1.6,2.2,abs(panelD)), pe=smoothstep(.10+aa,.06,abs(panelD)); diffuseColor.rgb*=1.-.55*st-.6*pe*(1.-blk); }
#elif defined(LEATHER)
        { float g1=${TRI('uGrain','.13')}, g2=${TRI('uGrain','.028')}; bumpK=g1;
#ifdef FINE
          bumpS=.016;
#else
          bumpS=.050;
#endif
          diffuseColor.rgb*=(.72+.56*g2)*(.88+.24*g1)*mix(.62,1.08,smoothstep(.15,.85,vAux.x)); }
#elif defined(METAL)
        { float g2=${TRI('uGrain','.05')}, g1=${TRI('uGrain','.31')}; bumpK=g1; bumpS=.007; diffuseColor.rgb*=mix(.42,1.,smoothstep(.10,.62,vAux.x))*(.90+.20*g2); }
#endif`)
        .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
#if defined(SUIT)
        roughnessFactor=mix(roughnessFactor,.40,blk);
#elif defined(LEATHER) || defined(METAL)
        roughnessFactor*=.80+.42*bumpK;
#endif`)
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#if defined(FUR)
        { vec3 a=dFdx(vViewPosition),b=dFdy(vViewPosition); float s0=dFdx(vTag.y),s1=dFdy(vTag.y); vec3 g=cross(b,normal)*s0+cross(normal,a)*s1; hairT=cross(normalize(cross(normal,g)+1e-6),normal); normal=normalize(normal+cross(normal,hairT)*(hairN-.5)*.5); }
#else
        if(bumpS>0.){ vec3 a=dFdx(-vViewPosition*100.),b=dFdy(-vViewPosition*100.),r1=cross(b,normal),r2=cross(normal,a); float dt=dot(a,r1)*faceDirection, hh=bumpK*bumpS;
  #ifdef SUIT
          hh-=.055*smoothstep(.16,.0,abs(seamD))*smoothstep(-.1,.1,panelD); hh+=.05*smoothstep(.12,-.12,panelD);
  #endif
          vec3 g=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)*fit(dt,a,b); normal=normalize(abs(dt)*normal-g); }
#endif`)
        .replace('#include <aomap_fragment>',`
        float ao=saturate(pow(max(vAux.x,0.),.80)*1.20), dv=saturate(dot(geometry.normal,geometry.viewDir)); vec3 aoc=vec3(ao);
#if defined(SKIN)
        aoc=pow(vec3(ao),vec3(.72,.93,1.));
#endif
        reflectedLight.indirectDiffuse*=aoc; reflectedLight.indirectSpecular*=computeSpecularOcclusion(dv,ao,material.roughness); vec3 dk=mix(vec3(.36),vec3(1.),smoothstep(vec3(0.),vec3(.5),aoc)); reflectedLight.directDiffuse*=dk; reflectedLight.directSpecular*=dk;
#ifdef USE_CLEARCOAT
        clearcoatSpecular*=ao;
#endif`)};
    m.customProgramCacheKey=()=>'panda'+kind+(extra.def??[]).join()+!!extra.physical;return m};
  const gold={color:'#e8b04a',metalness:1,roughness:.24,envMapIntensity:1.25},brown=c=>({color:c,roughness:.46,envMapIntensity:.8}),fur=c=>({color:c,roughness:.62,envMapIntensity:.4,...STRANDS,side:2}),skin={color:'#c8997a',roughness:.50,envMapIntensity:.62,clearcoat:.10,clearcoatRoughness:.34};
  // the cape: black wool outside, dark satin lining inside, stitched hem; uWrap sweeps it round to his front for the super
  const cape=new THREE.MeshPhysicalMaterial({color:lin('#0a0a0a'),roughness:.80,side:2,envMapIntensity:.15,sheen:.6,sheenColor:new THREE.Color(.034,.031,.029),sheenRoughness:.40});cape.emissive=flash;
  cape.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u,{uTex:{value:T.weaveTex},uGrain:{value:T.grainTex}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux; attribute vec3 tag; varying vec2 vAo,vC; uniform float uWrap,uLie;'+LIVE+`
vec3 sway(vec3 p,vec3 n,vec2 c){ float k=c.y*c.y, a=uTime*1.15; vec2 d=n.xz*(sin(c.x*9.+a-c.y*4.5)*1.5+sin(c.x*17.-a*1.6+c.y*7.)*.7)*k; p.xz+=d; p.x+=sin(a*.6-c.y*2.)*1.6*k; return live(p,0.); }
vec3 wrap(vec3 p){ float t=uWrap, s=sin(3.1416*t); p.x*=1.+.75*s; p.z=mix(p.z,-p.z+10.,t)+s*14.; p.z=mix(p.z,max(p.z,-16.),uLie); return p; }`)
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal.x,normal.y,mix(normal.z,-normal.z,uWrap));\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(tangent.xyz);\n#endif')
      .replace('#include <begin_vertex>','vec3 transformed=wrap(sway(position*100.,normal,tag.xy))*.01; vAo=aux; vC=tag.xy;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vAo,vC; uniform sampler2D uTex,uGrain; float bk;').replace('#include <color_fragment>',`
      vec2 cu=vec2(vC.x*mix(.55,2.2,vC.y),vC.y*1.75); bk=texture2D(uTex,cu*26.).r; float mo=texture2D(uGrain,cu*1.3).r, inside=gl_FrontFacing?0.:1., ed=min(min(vC.x,1.-vC.x)*mix(60.,215.,vC.y),(1.-vC.y)*172.), hem=smoothstep(.10,.0,abs(ed-2.6))+smoothstep(.10,.0,abs(ed-3.1)); diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.5*bk)*(.85+.3*mo),vec3(.012,.011,.011),inside); diffuseColor.rgb*=1.-.45*hem;`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.44,inside);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{ vec3 a=dFdx(-vViewPosition*100.),b=dFdy(-vViewPosition*100.),r1=cross(b,normal),r2=cross(normal,a); float dt=dot(a,r1)*faceDirection,hh=bk*mix(.022,.006,inside)-.03*hem; vec3 g=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)*fit(dt,a,b); normal=normalize(abs(dt)*normal-g); }')
      .replace('#include <aomap_fragment>','float ao=saturate(pow(max(gl_FrontFacing?vAo.x:vAo.y,0.),.85)*1.2); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao; float dk=mix(.42,1.,smoothstep(0.,.5,ao)); reflectedLight.directDiffuse*=dk; reflectedLight.directSpecular*=dk;\n#ifdef USE_SHEEN\n sheenSpecular*=ao;\n#endif')};
  cape.customProgramCacheKey=()=>'pandacape';
  return worn({
    skin:material('SKIN',skin,{physical:1,def:['FACE','LID']}),arms:material('SKIN',skin,{physical:1}),mask:material('LEATHER',{color:'#121012',roughness:.50,envMapIntensity:.8},{def:['FINE']}),
    scalp:material('',{color:'#100b09',roughness:.78,envMapIntensity:.5}),hair:material('FUR',fur('#130d0a')),ears:material('',{color:'#17120f',roughness:.72,envMapIntensity:.6}),earin:material('',{color:'#8d7763',roughness:.85}),earfur:material('FUR',{...fur('#b9a385'),roughness:.85,envMapIntensity:.3}),collar:material('FUR',fur('#2c1d13')),
    suit:material('SUIT',{color:'#868c94',roughness:.66,envMapIntensity:.62,sheen:.5,sheenColor:new THREE.Color(.50,.54,.60),sheenRoughness:.55},{physical:1}),piping:material('METAL',gold),badge:material('METAL',{...gold,roughness:.20}),enamel:material('',{color:'#030303',roughness:.70,envMapIntensity:.12}),
    belt:material('LEATHER',brown('#4a2c1b')),belttrim:material('METAL',gold),buckle:material('METAL',gold),gauntlet:material('LEATHER',brown('#573521')),ring1:material('METAL',gold),fistL:material('LEATHER',brown('#2e1c13')),fistR:material('LEATHER',brown('#2e1c13')),knuckL:material('LEATHER',brown('#573521')),knuckR:material('LEATHER',brown('#573521')),
    boots:material('LEATHER',brown('#36211a')),greaves:material('LEATHER',brown('#573521')),soles:material('LEATHER',{color:'#120d0b',roughness:.75}),ring2:material('METAL',gold),clasp:material('METAL',gold),cape},{skin:'skin arms',cloth:'suit',leather:'mask belt gauntlet fistL fistR knuckL knuckR boots greaves soles',metal:'piping badge belttrim buckle ring1 ring2 clasp'})}
// a little original panda: round white body and head, black limbs, ears and eye patches
function makePanda(){
  const W=new THREE.MeshStandardMaterial({color:new THREE.Color('#f1ede4').convertSRGBToLinear(),roughness:.85}),B=new THREE.MeshStandardMaterial({color:new THREE.Color('#141313').convertSRGBToLinear(),roughness:.8}),E=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.3});
  const S=new THREE.SphereGeometry(1,20,14),g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const put=(mat,x,y,z,sx,sy,sz,to=body)=>{const m=new THREE.Mesh(S,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;to.add(m);return m};
  put(W,0,.24,0,.2,.19,.25);put(B,0,.27,-.02,.205,.1,.17);           // body with the black shoulder band
  const head=new THREE.Group();head.position.set(0,.42,.2);body.add(head);
  put(W,0,0,0,.15,.13,.14,head);put(B,-.1,.11,-.01,.055,.055,.035,head);put(B,.1,.11,-.01,.055,.055,.035,head);
  for(const s of[-1,1]){const p=put(B,s*.055,.015,.115,.04,.05,.025,head);p.rotation.z=s*.5;put(E,s*.058,.025,.135,.014,.014,.01,head)}
  put(B,0,-.03,.14,.03,.022,.02,head);
  const legs=[[-.11,.1],[.11,.1],[-.11,-.12],[.11,-.12]].map(([x,z])=>{const L=new THREE.Group();L.position.set(x,.2,z);body.add(L);put(B,0,-.1,0,.07,.11,.08,L);return L});
  g.userData={legs,head,body};g.visible=false;return g}
async function pandaModel(){
  const gl=await loadModel('male'),scn=gl.scene,M=window.PANDAMAN.meta,geo=await lucyGeo('PANDAMAN');
  const bones=placeBones(scn,M.bones,n=>M.heads[n]);
  const v3=a=>new THREE.Vector3(...a),cm=a=>v3(a).multiplyScalar(100);
  const u={uTime:{value:0},uGlow:{value:0},uBlink:{value:0},uGlowK:{value:1},uWrap:{value:0},uLie:{value:0},hO:{value:cm(M.head.o)},hX:{value:v3(M.head.x)},hY:{value:v3(M.head.y)},hZ:{value:v3(M.head.z)}},flash=new THREE.Color(0,0,0);
  const look=pandaLook(u,flash),skel=new THREE.Skeleton(M.bones.map(n=>bones[n]));
  for(const p of window.PANDAMAN.parts){const m=new THREE.SkinnedMesh(geo[p.name],look[p.name]);m.name='panda_'+p.name;m.receiveShadow=true;m.castShadow=PANDA_CAST.has(p.name);m.frustumCulled=false;scn.add(m);m.bind(skel,m.matrixWorld)}
  // amber cat eyes
  const R=.015*1.10,rest=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(M.head.x),v3(M.head.y),v3(M.head.z)));
  for(const e of M.eyes){const g=new THREE.SphereGeometry(R,48,32),a=g.attributes.position,E=[];
    for(let i=0;i<a.count;i++){const x=a.getX(i)/R,y=a.getY(i)/R,z=a.getZ(i);E.push(z>0?x:2,z>0?y:2);const b=Math.max(0,1-Math.hypot(x,y)/.6)*(z>0?.045:0);a.setXYZ(i,a.getX(i)*(1+b),a.getY(i)*(1+b),z*(1+b))}
    g.setAttribute('aE',new THREE.Float32BufferAttribute(E,2));g.computeVertexNormals();
    const em=new THREE.MeshPhysicalMaterial({roughness:.3,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.6});
    em.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aE;varying vec2 vE;').replace('#include <begin_vertex>','#include <begin_vertex>\nvE=aE;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vE;').replace('#include <color_fragment>',`
      float r=length(vE), k=r/.60, an=atan(vE.y,vE.x), fib=.5+.5*sin(an*44.+sin(an*13.)*3.); vec3 wh=mix(vec3(.74,.67,.60),vec3(.46,.20,.15),smoothstep(.60,1.,r)), ir=mix(vec3(1.,.62,.10),vec3(.42,.15,.015),smoothstep(.2,1.,k))*(.55+.75*fib*smoothstep(.15,.6,k))*(1.-.85*smoothstep(.84,1.,k)); float yy=vE.y/.52, sl=abs(vE.x)/.60-.24*sqrt(max(0.,1.-yy*yy)), pu=smoothstep(.02,-.02,sl)*step(abs(yy),1.), ins=smoothstep(1.02,.96,k); diffuseColor.rgb=mix(wh,mix(ir,vec3(.004),pu),ins)*mix(.28,1.,smoothstep(.55,.0,vE.y));`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=ir*ins*(1.-pu)*.20;')};
    em.customProgramCacheKey=()=>'pandaeye';const m=new THREE.Mesh(g,em);m.position.copy(v3(e));m.quaternion.copy(rest);scn.add(m);bones.Head.attach(m)}
  const fly=Array.from({length:6},makePanda);
  reshape('pandaman',scn,bones,skel);gl.hero={u,flash,look,fly,blink:2.2,kind:'panda'};return gl}
// per frame: blinking; the cape sweeps to his front during the super; pandas run and pounce where the game's panda projectiles are
function pandaTick(f,av,t,dt){const H=av.hero,u=H.u,s=t/60,mine=game?.proj?.filter(p=>p.o===f&&p.kind==='panda')||[];
  u.uTime.value=s;blinkEyes(H,s,t);
  const wrapOn=f.state==='ult'&&f.ch.ult==='pandas'||mine.some(p=>p.ult&&p.delay>0);u.uWrap.value+=((wrapOn?1:0)-u.uWrap.value)*dk(wrapOn?.14:.06,dt);u.uLie.value+=((f.ground&&/^FALL_/.test(av.cur?.name)&&(f.state==='ko'||f.downT>24)?1:0)-u.uLie.value)*dk(.2,dt); // lying down, the cape rests on him
  const F=H.fly;if(!F[0].parent)F.forEach(m=>scene.add(m));const foe=game?.F?.find(q=>q!==f);
  F.forEach((g,i)=>{const p=mine[i];g.visible=!!p&&p.delay<=0;if(!g.visible)return;const d=Math.sign(p.vx)||p.dir||1,sc=av.ch.scale*(p.big?1.35:1),ph=(t+i*7)*.55,U=g.userData;
    let x=wx(p.x),y=wy(G),k=0;if(foe){const dx=Math.abs(foe.x-p.x);k=THREE.MathUtils.clamp(1-(dx-30)/120,0,1)}  // close to the target: pounce
    y+=Math.abs(Math.sin(ph))*.07*sc*(1-k)+Math.sin(k*PI)*.55*sc;
    g.position.set(x,y,.12*((i%3)-1));g.rotation.set(0,d>0?PI/2:-PI/2,0);g.scale.setScalar(sc);U.body.rotation.x=-k*.7+Math.sin(ph*2)*.05;
    U.legs.forEach((L,j)=>L.rotation.x=Math.sin(ph*2+(j%2?PI:0)+(j>1?PI/2:0))*.8*(1-k)-k*1.1);U.head.rotation.x=-k*.4})}
// ----- Yellowman: the creator's own model (lib/yellowman.js). His mesh, rig weights and paint are the viewer's, untouched: his own 52 bones simply follow the game's skeleton
const YMAN={},YCAST=new Set(['mask','suit','gloves','shoes','soles','reels']);
YMAN.J = {"hip":[9.4,99.6,0.0],"knee":[12.6,55.6,1.8],"ankle":[15.0,12.6,-2.6],"toe":[17.16,3.2,7.982],"toeEnd":[18.207,2.5,15.116],"footDir":[0.2,0.0,0.98],"shoulder":[19.0,161.4,-0.8],"elbow":[40.474,139.619,-1.72],"wrist":[57.804,120.157,3.612],"handX":[-0.144,0.162,0.976],"handY":[0.601,-0.769,0.217],"handZ":[-0.786,-0.618,-0.013],"head":[0.0,188.0,3.7],"nozzle":[59.446,123.524,3.321],"index0":[63.667,112.683,8.856],"index1":[65.632,108.514,10.435],"index2":[65.859,105.624,11.268],"middle0":[64.282,112.037,6.998],"middle1":[66.354,107.289,8.279],"middle2":[66.425,103.877,8.958],"ring0":[64.34,111.916,4.805],"ring1":[66.105,107.302,5.492],"ring2":[65.87,104.079,5.82],"little0":[63.898,112.337,2.708],"little1":[65.126,108.592,2.853],"little2":[64.7,106.135,2.902],"thumb0":[59.644,115.937,8.016],"thumb1":[59.831,113.048,10.694],"thumb2":[59.585,110.533,12.734],"headScale":1.09};
YMAN.map={pelvis:'pelvis',spine1:'spine_01',spine2:'spine_02',chest:'spine_03',neck:'neck_01',head:'Head',...Object.fromEntries(['L','R'].flatMap(s=>Object.entries({clav:'clavicle',arm:'upperarm',fore:'lowerarm',hand:'hand',index0:'index_01',index1:'index_02',middle0:'middle_01',middle1:'middle_02',ring0:'ring_01',ring1:'ring_02',little0:'pinky_01',little1:'pinky_02',thumb0:'thumb_01',thumb1:'thumb_02',thigh:'thigh',shin:'calf',foot:'foot',toe:'ball'}).map(([a,b])=>[a+s,b+'_'+s.toLowerCase()])))};
function yellowTex(){if(YMAN.tex)return YMAN.tex;const {clamp}=THREE.MathUtils;
  function paint(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
  let seed = 41; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // fine honeycomb knit of the suit: bright cells, dark seams
  const hexTex = paint(256, 148, (g, w, h) => { const im = g.createImageData(w, h), a = w / 4, b = h / 2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let best = 1e9, second = 1e9; for (let j = -1; j <= 3; j++) for (let i = -1; i <= 5; i++) { const cx = (i + (j & 1 ? .5 : 0)) * a, cy = j * b, d = Math.hypot(x - cx, y - cy); if (d < best) { second = best; best = d; } else if (d < second) second = d; } const e = clamp((second - best) / (a * .30), 0, 1), o = 4 * (y * w + x), c = 255 * clamp(.12 + .80 * e ** .7 - .10 * (best / a) + .06 * (rnd() - .5), 0, 1); im.data[o] = im.data[o + 1] = im.data[o + 2] = c; im.data[o + 3] = 255; } g.putImageData(im, 0, 0); }, true);
  // speckle in three sizes: worn paint, rust, concrete
  const grainTex = paint(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6200; i++) { const q = i < 260 ? 9 + rnd() * 16 : i < 1900 ? 2.2 + rnd() * 4.6 : .6 + rnd() * 1.4, x = rnd() * w, y = rnd() * h, v = rnd() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${i < 260 ? .07 : i < 1900 ? .10 : .22})`; for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, q, q * (.5 + .5 * rnd()), rnd() * 3, 0, 7); g.fill(); } } }, true);
  return YMAN.tex={hexTex,grainTex}}
function yellowLook(u,flash){
  const J=YMAN.J,V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),at=n=>V3(...J[n]),{hexTex,grainTex}=yellowTex(),lin=c=>new THREE.Color(c).convertSRGBToLinear(),FRONT=V3(0,0,1);
  const SHOULDER=at('shoulder'),ELBOW=at('elbow'),WRIST=at('wrist'),HIP=at('hip'),KNEE=at('knee'),ANKLE=at('ankle'),HEAD=at('head'),shared={...u,uGrain:{value:grainTex},uHex:{value:hexTex}};
  const G3 = v => `vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`, axis = (a, b) => b.clone().sub(a).normalize(), perp = (v, u) => v.clone().addScaledVector(u, -v.dot(u)).normalize();
  const uA = axis(SHOULDER, ELBOW), uF = axis(ELBOW, WRIST), uT = axis(HIP, KNEE), uS = axis(KNEE, ANKLE), HAND = { x: at('handX'), y: at('handY'), z: at('handZ') }, FOOT = at('footDir').normalize();
  const BODY = `
  const vec3 S0=${G3(SHOULDER)},E0=${G3(ELBOW)},W0=${G3(WRIST)},H0=${G3(HIP)},K0=${G3(KNEE)},A0=${G3(ANKLE)},UA=${G3(uA)},UF=${G3(uF)},UT=${G3(uT)},US=${G3(uS)};
  const vec3 AF=${G3(perp(FRONT, uA))},AO=${G3(perp(V3(1, .8, 0), uA))},FF=${G3(perp(FRONT, uF))},FO=${G3(perp(V3(1, .8, 0), uF))},TF=${G3(perp(FRONT, uT))},TO=${G3(perp(V3(1, 0, 0), uT))},SF=${G3(perp(FRONT, uS))},SO=${G3(perp(V3(1, 0, 0), uS))};
  float px; // centimetres per pixel
  float fill(float d){ return clamp(.5-d/px,0.,1.); } float line(float d,float w){ return clamp((w-abs(d))/px+.5,0.,1.)*min(1.,2.*w/px); }
  float sg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)); }
  float arc(vec3 r,vec3 o,vec3 f){ return atan(dot(r,f),dot(r,o)); } // round a limb: 0 outside, a quarter turn in front`;
  const SUIT = `
  void suit(vec3 p,float arm,out float yel,out float whi,out float wire){ // which of the three colours: yellow, white, else black; wire: the cords that light up
    vec3 m=vec3(abs(p.x),p.yz); yel=whi=wire=0.; float up=step(98.,p.y);
    if(arm>.5&&p.y>112.){ // sleeves: yellow shoulder cap and gauntlet, each ending in a point, a cord down the outside
      vec3 a=m-S0,b=m-E0; float ta=dot(a,UA),tf=dot(b,UF),fa=arc(a-UA*ta,AO,AF),ff=arc(b-UF*tf,FO,FF); float cap=ta-(8.6+8.8*(1.-abs(fa)/3.1416)), cuff=(6.2+7.*(abs(ff)/3.1416))-tf; float w=smoothstep(-2.,1.,tf); float el=mix(cap,max(cuff,-50.),w); yel=fill(el*.8); whi=max(line(cap+.0-.75,.42)*(1.-w),line(cuff-.75,.42)*w);
      float cord=mix(fa*4.6,(abs(ff-fa)>3.14159?ff-6.28318*sign(ff-fa):ff)*3.9,w); float gap=fill(1.0-abs(cord)); yel*=mix(1.,gap,step(ta,40.)); wire=line(cord,.34); whi*=gap; return; }
    if(p.y>97.){ // trunk: a yellow shield that runs to a point at the waist, the Z across the chest, cords from its corners to arms and legs; measured round the body so that nothing smears at the sides
      float R=length(vec2(m.x,p.z)), th=atan(m.x,p.z), hf=min(16.3,p.y<104.?(p.y-104.)*.6:17.2*pow(clamp((p.y-104.)/46.,0.,1.),.85)), hb=min(15.6,p.y<125.?(p.y-125.)*.6:15.8*pow(clamp((p.y-125.)/33.,0.,1.),.78));
      float F=atan(hf,10.6*sqrt(clamp(1.-hf*hf/272.,.0004,1.))), K=3.14159-atan(hb,10.6*sqrt(clamp(1.-hb*hb/262.,.0004,1.))), up2=smoothstep(151.,156.,p.y), v=min((th-F)*R,(K-th)*R)-up2*300.; float neck=11.3-length((p-vec3(0.,172.6,-2.2))*vec3(1.,1.12,1.));
      yel=fill(max(v,neck)); whi=max(line(v-.8,.40)*fill(neck),line(neck-.55,.34)); wire=line(neck-1.75,.16);
      if(p.z>0.){ vec2 q=vec2(p.x-.20*(p.y-150.),p.y); float z=min(sg(q,vec2(-9.4,157.),vec2(9.6,157.)),min(sg(q,vec2(9.6,157.),vec2(-9.6,143.)),sg(q,vec2(-9.6,143.),vec2(9.4,143.))));
        float t=min(sg(m.xy,vec2(10.6,157.6),vec2(17.4,162.8)),sg(vec2(th*13.5,p.y),vec2(10.2,142.6),vec2(12.6,133.))); float Z=z-1.75; yel*=1.-fill(min(Z-.55,t-1.0)); whi=max(whi*(1.-fill(t-1.0)),line(z-1.75,.30)); wire=max(wire,max(line(z,.42),line(t,.34))); }
      else { float t=min(sg(m.xy,vec2(16.6,163.0),vec2(.4,139.)),sg(m.xy,vec2(0.,139.),vec2(0.,104.))); yel*=1.-fill(t-1.0); wire=max(wire,line(t,.34)); whi*=1.-fill(t-1.0); }
      { vec2 q=vec2(th*13.5,p.y); float t=min(sg(q,vec2(12.6,133.),vec2(18.6,97.)),sg(q,vec2(42.4,104.),vec2(24.,97.))); yel*=1.-fill(t-1.0); whi*=1.-fill(t-1.0); wire=max(wire,line(t,.34)); }
      return; }
    vec3 a=m-H0,b=m-K0; float ta=dot(a,UT),ts=dot(b,US),w=smoothstep(-3.,3.,ts); float fa=arc(a-UT*ta,TO,TF),fs=arc(b-US*ts,SO,SF); // legs: a stripe from the hip over the knee to the ankle
    float ca=mix(.30,1.25,smoothstep(12.,43.,ta)), cs=mix(1.25,.25,smoothstep(4.,34.,ts)); float da=fa-ca,ds=fs-cs; ds-=abs(ds-da)>3.14159?6.28318*sign(ds-da):0.; float s=mix(da*7.,ds*5.4,w), hw=mix(4.1*smoothstep(-5.,38.,ta)-.3,4.1-2.2*smoothstep(4.,30.,ts),w); float e=abs(s)-hw; yel=fill(e)*fill(1.0-abs(s)); whi=line(e-.7,.36); wire=line(s,.34);
  }`;
  const vertexPatch = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; attribute vec3 tag,rest; varying vec2 vAux; varying vec3 vTag,vRest,vRestN;').replace('#include <begin_vertex>', 'vec3 transformed=position; vAux=aux; vTag=tag; vRest=rest; vRestN=normal;'); };
  const TRI = (tex, s) => `(texture2D(${tex},vRest.zy*${s}).r*w.x+texture2D(${tex},vRest.xz*${s}).r*w.y+texture2D(${tex},vRest.xy*${s}).r*w.z)`;
  const PAINT = {
    SUIT: `suit(vRest,vTag.x,yel,whi,wire);`,
    MASK: `{ vec3 h=(vRest-${G3(HEAD)})/1.09; vec3 q=vec3(abs(h.x)-6.95,h.y+.9,h.z+1.5); float r=length(q.yz), pad=step(-.2,q.x)*step(r,3.1); yel=1.; float top=fill(abs(h.x)-(1.15+.05*max(0.,h.y)))*step(.8,h.y+max(0.,-h.z)*2.); yel*=1.-top; whi=line(abs(h.x)-(1.75+.05*max(0.,h.y)),.24)*step(.8,h.y+max(0.,-h.z)*2.); 
        { float az=atan(abs(h.x),h.z+1.5)*9.; float sl=1e3; for(int i=0;i<3;i++){ float k=float(i); vec2 a=vec2(6.1+1.15*k,-8.3+.62*k); sl=min(sl,sg(vec2(az,h.y),a,a+vec2(1.25,2.5-.35*k))); } yel*=1.-fill(sl-.24); }
        if(pad>.5){ yel=fill(r-2.45)*(1.-fill(r-1.75)); yel=max(yel,0.); whi=0.; wire=line(r-1.25,.17); } }`,
    GLOVE: `{ vec3 m=vec3(abs(vRest.x),vRest.yz)-W0; float t=dot(m,${G3(HAND.y)}), s=dot(m,${G3(HAND.x)}), n=dot(m,${G3(HAND.z)}); float tf=dot(vec3(abs(vRest.x),vRest.yz)-E0,UF); whi=0.; yel=fill(tf-${(26.6 * .865).toFixed(2)}); wire=line(tf-${(26.6 * .865 + .9).toFixed(2)},.22); float k=fill(abs(t-9.9+.16*abs(s-.3))-.95)*step(n,-.2); yel=max(yel,k); whi=max(whi,line(abs(t-9.9+.16*abs(s-.3))-1.45,.20)*step(n,-.2)); }`,
    SHOE: `{ vec3 m=vec3(abs(vRest.x),vRest.yz)-vec3(A0.x,0.,A0.z); float z=dot(m,${G3(FOOT)}), x=dot(m,vec3(${FOOT.z.toFixed(4)},0.,${(-FOOT.x).toFixed(4)})), y=m.y; float sw=y-(3.6+.62*max(0.,3.-z)+.05*z), toe=9.8+.5*abs(x)-z; float e=min(max(sw,-(y-2.)),toe); yel=fill(e*.8); whi=line(e*.8-.55,.26); }`
  };
  const RED = 'vec3(.340,.010,.013)', BLACK = 'vec3(.0085,.0095,.0125)', WHITE = 'vec3(.80,.78,.72)', GLOW = 'vec3(4.6,.50,.30)';
  const material = (kind, props, physical) => {
    const M = physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial, m = new M({ roughness: .5, metalness: 0, envMapIntensity: .9, ...props }); m.emissive = flash; if (kind) m.defines = { ...m.defines, [kind]: '' };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, shared); vertexPatch(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGrain,uHex; uniform float uTime,uCharge,uPulse,uSquint,uBlink; uniform vec2 uLook; varying vec2 vAux; varying vec3 vTag,vRest,vRestN; float yel,whi,wire,rough,relief,led;' + BODY + (kind === 'SUIT' ? SUIT : '')).replace('#include <color_fragment>', `
        vec3 w=pow(abs(normalize(vRestN)),vec3(6.)); w/=w.x+w.y+w.z; vec3 fx=fwidth(vRest); px=max(length(fx)*.72,.012); yel=whi=wire=led=0.; rough=0.; relief=0.; float g=${TRI('uGrain', '.05')};
  #if defined(SUIT) || defined(MASK) || defined(GLOVE) || defined(SHOE)
        ${PAINT[kind] ?? ''}
        float hx=${TRI('uHex', '.34')}; float blk=1.-max(yel,whi); vec3 base=mix(mix(${BLACK}*(.55+1.15*hx),${RED}*(.90+.16*hx),yel),${WHITE},whi); base=mix(base,vec3(.95,.80,.74),wire); diffuseColor.rgb=base*(.90+.20*g); rough=mix(.60-.10*hx,.42+.10*g,max(yel,whi)); relief=hx*mix(.050,.020,yel)+whi*.05+wire*.07;
        float run=length(vec3(abs(vRest.x),vRest.yz)-W0), wv=exp(-pow((run-(60.-uPulse*190.))/16.,2.)); led=wire*(.10+uCharge*(.25+2.*wv));
  #elif defined(VISOR)
        { vec3 h=(vRest-${G3(HEAD)})/1.09; float az=atan(h.x,h.z+1.5)*9.3+uLook.x, y=h.y-.50-uLook.y; vec2 e=vec2(abs(az)-3.85,y); float c=cos(.27),s=sin(.27); e=vec2(e.x*c+e.y*s,e.y*c-e.x*s); float open=(1.-uBlink)*mix(1.,.42,uSquint); vec2 b=vec2(2.05-.30*e.y,(.66+.10*e.x)*open+.035); vec2 q=abs(e)-b+.16; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.16; px*=1.; vec2 cell=fract(vec2(az,y)*5.2)-.5; float dots=mix(1.,smoothstep(.52,.30,length(cell)),smoothstep(.10,.03,px)*.65); led=fill(d)*dots+.10*exp(-max(d,0.)*2.2); diffuseColor.rgb=vec3(.004,.0045,.006); rough=.09; }
  #elif defined(CORE)
        led=.55+.9*uCharge; rough=.4; relief=0.;
  #elif defined(METAL)
        relief=g*.02; diffuseColor.rgb*=.75+.5*g; rough=.34+.25*g;
  #elif defined(SOLE)
        { float gr=step(.45,fract(vRest.z*.42)); diffuseColor.rgb*=mix(.90,1.,gr)*(.85+.3*g); rough=.7; }
  #endif
        diffuseColor.rgb*=mix(.45,1.,smoothstep(.05,.6,vAux.x));`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=rough>0.?rough:roughnessFactor;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(relief>0.){ vec3 a=dFdx(-vViewPosition*100.),b=dFdy(-vViewPosition*100.),r1=cross(b,normal),r2=cross(normal,a); float dt=dot(a,r1)*faceDirection; vec3 gr=sign(dt)*(dFdx(relief)*r1+dFdy(relief)*r2)*fit(dt,a,b); normal=normalize(abs(dt)*normal-gr); }')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=led*${kind === 'VISOR' ? 'vec3(4.2,2.75,1.05)' : GLOW};`)
        .replace('#include <aomap_fragment>', 'float ao=saturate(pow(max(vAux.x,0.),.8)*1.2); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=computeSpecularOcclusion(saturate(dot(geometry.normal,geometry.viewDir)),ao,material.roughness); float dk=mix(.55,1.,smoothstep(0.,.4,ao)); reflectedLight.directDiffuse*=dk; reflectedLight.directSpecular*=dk;\n#ifdef USE_CLEARCOAT\nclearcoatSpecular*=ao;\n#endif');
    };
    m.customProgramCacheKey = () => 'yellow' + kind + !!physical; return m;
  };
  const cloth = { color: 0xffffff, sheen: .35, sheenColor: new THREE.Color(.10, .11, .13), sheenRoughness: .5, envMapIntensity: .75 };
  return worn({
    suit: material('SUIT', cloth, 1), mask: material('MASK', { ...cloth, envMapIntensity: .8 }, 1), gloves: material('GLOVE', cloth, 1), shoes: material('SHOE', cloth, 1),
    visor: material('VISOR', { roughness: .09, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.1 }, 1), soles: material('SOLE', { color: lin(0xe9e5da) }), reels: material('METAL', { color: lin(0x23262c), metalness: .7, envMapIntensity: 1.1 }), caps: material('METAL', { color: lin(0xc4141a), metalness: .35, envMapIntensity: 1 }), cores: material('CORE', { color: lin(0x400a0a) })
  },{tech:'suit mask gloves shoes',leather:'soles',metal:'reels caps'})}
// a skeleton of his 52 bones: most copy a game bone; the "half" bones take half the bend of a joint and the wrist reel part of the forearm's twist, as in his viewer
const YHALF={shoulderHalf:'upperarm',elbowHalf:'lowerarm',kneeHalf:'calf',hipHalf:'thigh',twist:'lowerarm'};
const yellowShape=()=>YMAN.shape||(YMAN.shape=(()=>{const L=window.YELLOWMAN.bones,V=THREE.Vector3,name=L.map(b=>YMAN.map[b.name]||YHALF[b.name.slice(0,-1)]+'_'+b.name.slice(-1).toLowerCase()),H={};L.forEach((b,i)=>{if(YMAN.map[b.name])H[name[i]]=new V(...b.at)});
  const S=shaper('yellowman',H),maps=name.map(S.map);return{maps,at:L.map((b,i)=>YMAN.map[b.name]?S.N[name[i]]:maps[i](new V(...b.at),new V())),hand:S.N.hand_l.clone().sub(H.hand_l)}})());
function yellowRig(bones,scn){
  const list=window.YELLOWMAN.bones,ix=Object.fromEntries(list.map((b,i)=>[b.name,i])),V=THREE.Vector3,S0=yellowShape(),at=S0.at,gb=list.map(b=>bones[YMAN.map[b.name]]),gp=n=>bones[n].getWorldPosition(new V()),dir=(a,b)=>b.clone().sub(a).normalize();
  const basis=(f,s)=>{const z=f.clone().cross(s).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f,z.clone().cross(f),z))};
  const Q={},H={},A=n=>at[ix[n]],swing=(n,to,g0,g1,q0)=>{const d=dir(A(n),A(to)).applyQuaternion(q0);Q[n]=new THREE.Quaternion().setFromUnitVectors(d,dir(gp(g0),gp(g1))).multiply(q0)},id=new THREE.Quaternion();
  for(const n of['pelvis','spine1','spine2','chest','neck','head','clavL','clavR'])Q[n]=id;
  for(const s of['L','R']){const l='_'+s.toLowerCase();
    swing('arm'+s,'fore'+s,'upperarm'+l,'lowerarm'+l,id);swing('fore'+s,'hand'+s,'lowerarm'+l,'hand'+l,Q['arm'+s]);
    Q['hand'+s]=basis(dir(gp('hand'+l),gp('middle_01'+l)),dir(gp('pinky_01'+l),gp('index_01'+l))).multiply(basis(dir(A('hand'+s),A('middle0'+s)),dir(A('little0'+s),A('index0'+s))).invert());
    for(const f of['index','middle','ring','little','thumb']){const g=YMAN.map[f+'0'+s];swing(f+'0'+s,f+'1'+s,g,g.replace('01','02'),Q['hand'+s]);Q[f+'1'+s]=Q[f+'0'+s]}
    swing('thigh'+s,'shin'+s,'thigh'+l,'calf'+l,id);swing('shin'+s,'foot'+s,'calf'+l,'foot'+l,Q['thigh'+s]);
    const flat=(a,b)=>{const d=b.clone().sub(a);return Math.atan2(d.x,d.z)};Q['foot'+s]=Q['toe'+s]=new THREE.Quaternion().setFromAxisAngle(UP,flat(gp('foot'+l),gp('ball'+l))-flat(A('foot'+s),A('toe'+s)))} // soles stay flat
  list.forEach((b,i)=>{if(!gb[i])return;H[b.name]=b.parent<0?at[i].clone().multiplyScalar(.01):at[i].clone().sub(at[b.parent]).multiplyScalar(.01).applyQuaternion(Q[list[b.parent].name]).add(H[list[b.parent].name])});
  const lift=A('footL').y*.01-(H.footL.y+H.footR.y)/2;for(const n in H)H[n].y+=lift;
  list.forEach((b,i)=>{const g=gb[i];if(!g)return;g.parent.updateMatrixWorld(true);g.position.copy(g.parent.worldToLocal(H[b.name].clone()));g.updateMatrixWorld(true)});
  const one=new V(.01,.01,.01),back=v=>new THREE.Matrix4().makeTranslation(-v.x,-v.y,-v.z);
  const inv=list.map((b,i)=>gb[i]?gb[i].matrixWorld.clone().invert().multiply(new THREE.Matrix4().compose(H[b.name],Q[b.name],one)).multiply(back(at[i])):new THREE.Matrix4());
  const mix=[];for(const s of['L','R']){for(const[h,p,c]of[['shoulderHalf','clav','arm'],['elbowHalf','arm','fore'],['kneeHalf','thigh','shin']])mix.push({i:ix[h+s],p:ix[p+s],c:ix[c+s]});mix.push({i:ix['hipHalf'+s],p:ix.pelvis,c:ix['thigh'+s]},{i:ix['twist'+s],p:ix['fore'+s],c:ix['hand'+s],ax:dir(A('fore'+s),A('hand'+s))})}
  const skel=new THREE.Skeleton(list.map((b,i)=>gb[i]||bones.pelvis),inv),S=list.map(()=>new THREE.Matrix4()),base=new THREE.Matrix4(),m=new THREE.Matrix4(),pv=new V(),qv=new V(),sv=new V(),qp=new THREE.Quaternion(),qc=new THREE.Quaternion();
  skel.update=()=>{list.forEach((b,i)=>{if(gb[i])S[i].multiplyMatrices(gb[i].matrixWorld,inv[i])});base.copy(scn.matrixWorld).invert(); // blended in model space, so a mirrored fighter works too
    for(const x of mix){m.multiplyMatrices(base,S[x.p]).decompose(pv,qp,sv);if(x.ax)pv.copy(at[x.i]).applyMatrix4(m);m.multiplyMatrices(base,S[x.c]).decompose(qv,qc,sv);
      if(x.ax){qc.premultiply(qp.clone().invert());const d=qc.x*x.ax.x+qc.y*x.ax.y+qc.z*x.ax.z,k=qc.w<0?-1:1;qc.set(x.ax.x*d*k,x.ax.y*d*k,x.ax.z*d*k,qc.w*k).normalize();qp.multiply(new THREE.Quaternion().slerp(qc,.62))}else{pv.copy(at[x.i]).applyMatrix4(m);qp.slerp(qc,.5)}
      S[x.i].compose(pv,qp,sv).multiply(back(at[x.i])).premultiply(scn.matrixWorld)}
    S.forEach((s,i)=>s.toArray(skel.boneMatrices,i*16));if(skel.boneTexture)skel.boneTexture.needsUpdate=true};
  skel.nozzle=(i,out)=>out.set(...YMAN.J.nozzle).add(S0.hand).multiply(_ws.set(i?-1:1,1,1)).applyMatrix4(S[ix[i?'twistR':'twistL']]); // where a web leaves the reel on his wrist
  return skel}
const WEB_SEG=40;
// his golden webs: a cord drawn as a strip facing the camera, and the knot it ends in (both follow the viewer's lines)
function makeWeb(){
  const g=new THREE.BufferGeometry(),uv=new Float32Array((WEB_SEG+1)*4),idx=[];for(let i=0;i<=WEB_SEG;i++)uv.set([-1,0,1,0],i*4);for(let i=0;i<WEB_SEG;i++)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((WEB_SEG+1)*6),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(uv,2).setUsage(THREE.DynamicDrawUsage));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{a:{value:1},hot:{value:0}},vertexShader:'varying vec2 k; void main(){ k=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'varying vec2 k; uniform float a,hot; void main(){ float x=abs(k.x), w=max(fwidth(k.x),.02); float core=1.-smoothstep(.30,.30+w,x); float tw=.5+.5*sin(k.y*1.9+k.x*5.); vec3 c=mix(vec3(1.02,.52,.05),vec3(2.0,1.25,.34),(1.-smoothstep(0.,.26,x))*(.35+.4*tw+hot)); gl_FragColor=vec4(c,max(core,(.20+.45*hot)*exp(-x*3.4)*(1.-x))*a); }'}));
  m.renderOrder=13;return m}
const webKnot=()=>new THREE.MeshStandardMaterial({color:0xffa114,emissive:0xff8a08,emissiveIntensity:.9,roughness:.3});
async function yellowModel(){
  const gl=await loadModel('male'),scn=gl.scene,geo=await lucyGeo('YELLOWMAN'),bones=placeBones(scn,[]);
  const u={uTime:{value:0},uCharge:{value:.12},uPulse:{value:9},uSquint:{value:0},uBlink:{value:0},uLook:{value:new THREE.Vector2()},uGlowK:{value:1}},flash=new THREE.Color(0,0,0),look=yellowLook(u,flash),skel=yellowRig(bones,scn),I=new THREE.Matrix4();
  for(const p of window.YELLOWMAN.parts){shapeGeo(geo[p.name],yellowShape().maps);const m=new THREE.SkinnedMesh(geo[p.name],look[p.name]);m.name='yellow_'+p.name;m.receiveShadow=true;m.castShadow=YCAST.has(p.name);m.frustumCulled=false;scn.add(m);m.bind(skel,I)}
  {const P=geo.mask.attributes.position,rim=new Float32Array(48).fill(1e9),turn=(x,z)=>Math.min(47,(Math.atan2(x,z+2)/PI+1)*24|0);for(let i=0;i<P.count;i++){const k=turn(P.getX(i),P.getZ(i));rim[k]=Math.min(rim[k],P.getY(i))}
    tuckUnder(geo.suit,geo.mask,.35,(x,y,z)=>Math.abs(x)<11&&y>rim[turn(x,z)]+.15)} // his neck stays inside the mask
  // seven webs (six for the super, one for the special), each with its knot and the loop it leaves round the opponent
  const webs=Array.from({length:7},(_,i)=>{const cord=makeWeb(),knot=new THREE.Mesh(new THREE.SphereGeometry(.05,14,10),webKnot()),loop=new THREE.Mesh(new THREE.TorusGeometry(.3,.014,6,40),webKnot());loop.rotation.set(PI/2+[.35,-.3,.12,-.45,.5,0,0][i],[.2,-.25,.4,.1,-.35,.15,0][i],0);loop.scale.set(1,.8,1);return{cord,knot,loop,on:0,a:new THREE.Vector3(),b:new THREE.Vector3(),t:0}});
  const fly=webs.flatMap(w=>[w.cord,w.knot,w.loop]);for(const m of fly){m.visible=false;m.frustumCulled=false}
  gl.hero={u,flash,look,fly,webs,skel,blink:2.2,kind:'yellow'};return gl}
const _wd=new THREE.Vector3(),_wp=new THREE.Vector3(),_ws=new THREE.Vector3(),_wn=new THREE.Vector3();
// per frame: eyes and suit lights; every web runs from a wrist reel to its projectile, and one that hit stays stuck to the opponent until the super ends
function yellowTick(f,av,t){const H=av.hero,u=H.u,s=t/60,dt=Math.min(.05,Math.max(0,s-(H.s??s)));H.s=s;
  u.uTime.value=s;blinkEyes(H,s,t);
  if(!H.fly[0].parent)H.fly.forEach(m=>scene.add(m));
  const mine=game?.proj?.filter(p=>p.o===f&&p.kind==='web'&&p.delay<=0)||[],busy=f.state==='ult'&&f.ch.ult==='webs';u.uPulse.value+=dt;
  if(mine[0])H.prey=mine[0].vi;const foe=game?.F?.length?game.F[H.prey]||other(f):null; // the threads stay on the one they were spun for
  H.webs.forEach((w,i)=>{const p=mine.find(q=>q.wi===i),hand=i%2;w.t+=dt;
    if(p){if(w.on!==1){w.t=0;u.uPulse.value=0;u.uCharge.value=1}w.on=1;w.b.set(wx(p.x),wy(p.y),.05);w.near=foe&&Math.abs(p.x-foe.x)<150}
    else if(w.on===1){w.on=i<6&&w.near&&busy?2:3;w.t=0}
    if(w.on===2&&(!busy||!foe)){w.on=3;w.t=0}
    if(w.on===3&&w.t>.35)w.on=0;
    w.cord.visible=w.knot.visible=!!w.on;w.loop.visible=w.on===2;if(!w.on)return;
    if(w.on===2)w.b.set(wx(foe.x)-f.dir*.16*foe.ch.scale,wy(foe.y)+(.95+i*.085)*foe.ch.scale,.1);
    if(w.on<3)H.skel.nozzle(hand,w.a);else w.a.lerp(w.b,1-Math.exp(-dt*9)); // let go: the loose end springs after the far end
    const fade=w.on===3?1-w.t/.35:1,hot=w.on===1?1:Math.exp(-w.t*5)*.8,wob=w.on===1?.05:w.on===2?.07*Math.exp(-w.t*7):.16*w.t;w.knot.position.copy(w.b);w.knot.scale.setScalar(fade);
    if(w.on===2)w.loop.position.set(wx(foe.x),w.b.y,0),w.loop.scale.set(.95*foe.ch.scale,.85*foe.ch.scale,1);
    _wd.copy(w.b).sub(w.a);const len=_wd.length(),P=w.cord.geometry.attributes.position,uv=w.cord.geometry.attributes.uv;_wn.set(-_wd.z,0,_wd.x).normalize();
    for(let k=0;k<=WEB_SEG;k++){const q=k/WEB_SEG,env=Math.sin(PI*q)*wob;_wp.copy(w.a).addScaledVector(_wd,q).addScaledVector(_wn,env*Math.sin(q*len*2.2-w.t*46));_wp.y+=env*.6*Math.cos(q*len*1.7-w.t*39);
      _ws.copy(camera.position).sub(_wp).cross(_wd).normalize().multiplyScalar(.046);P.setXYZ(k*2,_wp.x-_ws.x,_wp.y-_ws.y,_wp.z-_ws.z);P.setXYZ(k*2+1,_wp.x+_ws.x,_wp.y+_ws.y,_wp.z+_ws.z);uv.setY(k*2,q*len*100);uv.setY(k*2+1,q*len*100)}
    P.needsUpdate=uv.needsUpdate=true;w.cord.material.uniforms.a.value=fade;w.cord.material.uniforms.hot.value=hot});
  const e=k=>1-Math.exp(-dt*k);u.uCharge.value+=((H.webs.some(w=>w.on)?.75:f.meter>=100?.45:.12)-u.uCharge.value)*e(4);u.uSquint.value+=((busy||f.state==='attack'?.8:f.state==='block'?.5:0)-u.uSquint.value)*e(14)}
// ----- everyone else: bodies, faces and hair made with MPFB2 / MakeHuman (lib/bodies.js, CC0), posed onto the game's skeleton.
// One shared mesh; each champion stores only how far its points move.
const MP={part:{},ch:{},tex:{}},inflate=async s=>new Uint8Array(await new Response(new Blob([unb64(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const mpTex=k=>MP.tex[k]||(MP.tex[k]=(async()=>{const im=new Image();im.src='data:image/webp;base64,'+BODIES.tex[k];await im.decode();const t=new THREE.Texture(im);t.encoding=THREE.sRGBEncoding;t.flipY=true;t.anisotropy=8;t.needsUpdate=true;return t})());
const mpPart=n=>MP.part[n]||(MP.part[n]=(async()=>{const p=BODIES.parts[n],b=(await inflate(p.d)).buffer;let at=0;const take=(T,k)=>{const a=new T(b.slice(at,at+k*T.BYTES_PER_ELEMENT));at+=k*T.BYTES_PER_ELEMENT;return a};
  const vi=take(Uint16Array,p.s),u=take(Uint16Array,p.s),w=take(Uint16Array,p.s),idx=take(Uint16Array,p.i),si=take(Uint8Array,p.v*4),sw=take(Uint8Array,p.v*4),face=n==='body'?take(Uint8Array,p.v*4):null,ref={};for(const g of p.g)ref[g]=take(Int16Array,p.v*3);
  const uv=new Uint16Array(p.s*2);for(let i=0;i<p.s;i++){uv[i*2]=u[i];uv[i*2+1]=w[i]}
  const wide=a=>{const o=new Uint8Array(p.s*4);for(let i=0;i<p.s;i++)for(let k=0;k<4;k++)o[i*4+k]=a[vi[i]*4+k];return o};
  return{...p,vi,idx,uv:new THREE.BufferAttribute(uv,2,true),si:new THREE.BufferAttribute(wide(si),4),sw:new THREE.BufferAttribute(wide(sw),4,true),face:face&&new THREE.BufferAttribute(wide(face),4,true),ref}})());
const mpCh=ch=>BODIES.ch[ch.mp.as||ch.id]; // Electric Pole's armour is fitted over another champion's body
// expressions: blink, pain, shout, focused, smile. Small moves of the head's points (lib/faces.js), shared by the skin, brows, lashes and beard. Without the file faces simply stay still
let faceP=null;const loadFaces=()=>faceP||(faceP=libFile('faces').catch(e=>console.warn('expressions off',e)));
async function mpFace(G,n,p,P){const D=window.FACES?.parts[n];if(!D)return;const b=await inflate(D.d),m=D.n,k=new Uint16Array(b.buffer.slice(0,m*2)),v=new Int8Array(b.buffer,m*2),on=new Uint8Array(p.v),mp=[],mn=[],N0=G.attributes.normal.array;for(const i of k)on[i]=1;
  for(let e=0;e<5;e++){const Q=P.slice(),d=new Float32Array(p.s*3),dn=new Float32Array(p.s*3),N=new Float32Array(p.v*3);for(let j=0;j<m;j++)for(let a=0;a<3;a++)Q[k[j]*3+a]+=v[(e*3+a)*m+j]*FACES.q;
    for(let t=0;t<p.i;t+=3){const a=p.vi[p.idx[t]]*3,c=p.vi[p.idx[t+1]]*3,f=p.vi[p.idx[t+2]]*3;if(!on[a/3]&&!on[c/3]&&!on[f/3])continue;const x=Q[c]-Q[a],y=Q[c+1]-Q[a+1],z=Q[c+2]-Q[a+2],X=Q[f]-Q[a],Y=Q[f+1]-Q[a+1],Z=Q[f+2]-Q[a+2];for(const q of[a,c,f]){N[q]+=y*Z-z*Y;N[q+1]+=z*X-x*Z;N[q+2]+=x*Y-y*X}}
    for(let i=0;i<p.s;i++){const q=p.vi[i];if(!on[q])continue;const l=Math.hypot(N[q*3],N[q*3+1],N[q*3+2])||1;for(let a=0;a<3;a++){d[i*3+a]=Q[q*3+a]-P[q*3+a];dn[i*3+a]=N[q*3+a]/l-N0[i*3+a]}}
    mp.push(new THREE.BufferAttribute(d,3));mn.push(new THREE.BufferAttribute(dn,3))}
  G.morphAttributes={position:mp,normal:mn};G.morphTargetsRelative=true}
// teeth: two rows of separate rounded teeth in an arch, with their gums; one set for every face. Metres: the biting edge of the middle pair is at the origin, the lips are towards +z
let TEETH;const teethGeo=()=>TEETH||(TEETH=[[[8.5,6.8,7.6,7,6.6],[10,8.9,10.2,8.6,8],[0,.6,.1,.6,1]],[[5.4,6,7,7,6.8],[8.6,8.8,9.8,8.6,8],[0,0,-.3,.4,.8]]].map(([W,H,E],low)=>{
  const P=[],C=[],I=[],s=low?-1:1,A=26-2*low,B=38,T=[[0,0,0]];for(let q=1;q<=90;q++){const a=q*PI/180,x=A*Math.sin(a),z=B*(Math.cos(a)-1),o=T[q-1];T.push([o[0]+Math.hypot(x-o[1],z-o[2]),x,z])}
  const arch=(l,y,n,c,k)=>{const m=Math.abs(l);let q=1;while(q<90&&T[q][0]<m)q++;const a=T[q-1],b=T[q],u=(m-a[0])/(b[0]-a[0]),x=lerp(a[1],b[1],u),z=lerp(a[2],b[2],u),nx=x/(A*A),nz=(z+B)/(B*B),L=Math.hypot(nx,nz),g=l<0?-1:1;P.push(g*(x+nx/L*n)/1000,s*y/1000,(z+nz/L*n)/1000);const d=k*lerp(1,.35,cl(-z/24,0,1));C.push(c[0]*d,c[1]*d,c[2]*d)};
  const sheet=(nu,nv,at)=>{const o=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)at(i,j);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+nu+1;low?I.push(a,b,a+1,a+1,b,b+1):I.push(a,a+1,b,a+1,b+1,b)}},ROW=[0,.3,.62,.86,1,1],COL=[-1.5,-1,-.75,-.3,.3,.75,1,1.5];
  for(const g of[-1,1]){let l0=0;W.forEach((w,t)=>{const h=H[t],mid=g*(l0+w/2);
    sheet(7,5,(i,j)=>{const u=COL[i],c=cl(u,-1,1),v=ROW[j],back=j===5,hw=(w/2-.12)*(.8+.2*Math.min(1,v*1.8))*(1-.16*Math.max(0,(v-.8)/.2)**2);arch(mid+c*hw,E[t]+h*(1-v)+(j>3?.9*Math.abs(c)**4:0),(back?-1.4:1.5*(1-c*c*.75)+.9*Math.sin(PI*Math.min(1,v*.85)))-Math.max(0,Math.abs(u)-1)*6,[.95,.87,.72],(1-.3*Math.abs(c)**8)*(.78+.22*Math.min(1,v*2)))});
    sheet(4,2,(i,j)=>{const u=i/2-1;arch(mid+u*w/2,E[t]+h-2.3*u*u-.2+j*4.5,j?1.6:1.1,[.33,.085,.08],1-.25*j)});l0+=w})}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(I);G.computeVertexNormals();SHARED_GEO.add(G);return G}));
// where the lips meet, and how far pain and a shout move them: [upper, lower] = [height, depth, pain, shout]
function lipsOf(G){const P=G.attributes.position,M=G.morphAttributes.position,c=[];let a=0,b=0;for(let i=0;i<P.count;i++)if(Math.abs(P.getX(i))<.0015&&(M[2].getY(i)||M[1].getY(i))){c.push(i);a=Math.min(a,M[2].getY(i));b=Math.max(b,M[2].getY(i))}
  const low=c.filter(i=>M[2].getY(i)<a*.8).reduce((m,i)=>P.getY(i)>P.getY(m)?i:m),up=c.filter(i=>M[2].getY(i)>b*.6).reduce((m,i)=>P.getY(i)<P.getY(m)?i:m);return[up,low].map(i=>[P.getY(i),P.getZ(i),...[1,2].map(k=>new THREE.Vector3(0,M[k].getY(i),M[k].getZ(i)))])}
// ----- fitted costumes (lib/f_<id>.js): real garments and armour made in the workshop, sharing the body's skeleton. One mesh, one texture sheet
const fitP={},fitTex=new Map();
const fitOf=ch=>fitP[ch.id]||(fitP[ch.id]=(async()=>{await libFile('f_'+ch.id);const F=window.FITS[ch.id],b=(await inflate(F.d)).buffer,n=F.v;let at=0;const take=(T,k)=>{const a=new T(b.slice(at,at+k*T.BYTES_PER_ELEMENT));at+=k*T.BYTES_PER_ELEMENT;return a},
    mix3=(a,q,T=Float32Array)=>{const o=new T(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)o[i*3+k]=a[k*n+i]/q;return o},P=mix3(take(Int16Array,n*3),16000),N=mix3(take(Int16Array,n*3),1,Int16Array),u=take(Uint16Array,n*2),uv=new Uint16Array(n*2);for(let i=0;i<n;i++){uv[i*2]=u[i];uv[i*2+1]=u[n+i]}
  const ix=take(Uint16Array,F.i),si=take(Uint8Array,n*4),sw=take(Uint8Array,n*4),lay=take(Uint8Array,n*2),geo={};let from=0;
  const A={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(N,3,true),uv:new THREE.BufferAttribute(uv,2,true),skinIndex:new THREE.BufferAttribute(si,4),skinWeight:new THREE.BufferAttribute(sw,4,true),aLay:new THREE.BufferAttribute(lay,2)};
  for(const[g,k]of F.g){const G=new THREE.BufferGeometry();for(const a in A)G.setAttribute(a,A[a]);G.setIndex(new THREE.BufferAttribute(ix.slice(from,from+k),1));from+=k;SHARED_GEO.add(G);geo[g]=G}
  // hair guides: six points each, outward directions, bones, width; one mesh per hair material
  const hair=[];if(F.h){const x=F.h,b=(await inflate(x.d)).buffer,N=x.n*6;let at=0;const take=(T,k)=>{const a=new T(b.slice(at,at+k*T.BYTES_PER_ELEMENT));at+=k*T.BYTES_PER_ELEMENT;return a},by=(a,q)=>{const o=new Float32Array(N*3);for(let i=0;i<N;i++)for(let k=0;k<3;k++)o[i*3+k]=a[k*N+i]/q;return o};
    const C=by(take(Int16Array,N*3),16000),U=by(take(Int8Array,N*3),127),si=take(Uint8Array,N*4),sw=take(Uint8Array,N*4),w=take(Uint8Array,x.n);let g=0;x.d=null;
    for(const m of x.m){const r=(a,k)=>a.subarray(g*k,(g+m.k)*k);const H={n:m.k,s:6,C:r(C,18),U:r(U,18),si:r(si,24),sw:r(sw,24),w:Float32Array.from(r(w,1),v=>v/4000)};hair.push({m,H,roots:Array.from({length:m.k},(_,i)=>C.subarray((g+i)*18,(g+i)*18+3)),geo:m.f?hairGeo(H):null}); /* hair on a head is draped over the body first: see mpModel */g+=m.k}}
  // a costume file may bring its own finer skin for the bare torso and arms (made by bodies/sculpt.py)
  let fine=null;if(F.x){const x=F.x,b=(await inflate(x.d)).buffer,n=x.v;let at=0;const take=(T,k)=>{const a=new T(b.slice(at,at+k*T.BYTES_PER_ELEMENT));at+=k*T.BYTES_PER_ELEMENT;return a},by=(a,w,f,T)=>{const o=new T(n*w);for(let i=0;i<n;i++)for(let k=0;k<w;k++)o[i*w+k]=a[k*n+i]*f;return o};
    fine={position:by(take(Int16Array,n*3),3,1/16000,Float32Array),normal:by(take(Int16Array,n*3),3,1/32767,Float32Array),uv:by(take(Uint16Array,n*2),2,1,Uint16Array),ix:take(Uint16Array,x.i),skinIndex:take(Uint8Array,n*4),skinWeight:take(Uint8Array,n*4),aDip:take(Uint8Array,n),aFace:new Uint8Array(n*4)};x.d=null}
  const s=await inflate(F.skin),m=F.q+7>>3;F.d=F.skin=null;return{id:ch.id,F,geo,fine,hair,seen:i=>s[i>>3]>>(i&7)&1,soft:s.subarray(m)}})());
// colour, slopes, roughness, shading and metal arrive as two pictures; the graphics chip sorts them into two textures at the size this level needs
const kitQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},uM:{value:0},uP:{value:0}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D a,b;uniform float uM,uP;varying vec2 u;float g(vec2 o,vec2 s){vec2 q=clamp(u,uP,1.-uP);return texture2D(b,(o+q*s)/vec2(4.,3.)).r;}
  void main(){gl_FragColor=uM>.5?vec4(g(vec2(0.,1.),vec2(2.)),g(vec2(2.,1.),vec2(2.)),g(vec2(0.),vec2(1.)),g(vec2(1.,0.),vec2(1.))):vec4(texture2D(a,u).rgb,g(vec2(2.,0.),vec2(1.)));}`})),kitScene=new THREE.Scene(),kitCam=new THREE.Camera();kitQuad.frustumCulled=false;kitScene.add(kitQuad);
// R: the renderer that will show it. A painted sheet exists only in the renderer that painted it, so the select screen's viewer needs its own (smaller, and freed with its fighter)
async function kitTex(K,R=renderer){const own=R===renderer,had=own&&fitTex.get(K.id),n=own&&gfxQ().msaa>2?K.F.n:K.F.n/2;if(had&&had.n===n){fitTex.delete(K.id);fitTex.set(K.id,had);return had}
  const im=await Promise.all(['col','sh'].map(k=>picture(K.F[k])));im[1].format=THREE.RedFormat;for(const t of im){t.minFilter=THREE.LinearFilter;t.generateMipmaps=false}
  const U=kitQuad.material.uniforms,old=R.getRenderTarget(),au=R.autoClear;U.a.value=im[0];U.b.value=im[1];U.uP.value=1/K.F.n;const out={n,t:[0,1].map(m=>{const r=new THREE.WebGLRenderTarget(n,n,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false});r.texture.anisotropy=8;U.uM.value=m;R.setRenderTarget(r);R.render(kitScene,kitCam);return r})};
  R.setRenderTarget(old);R.autoClear=au;im.forEach(t=>t.dispose());if(!own){out.old=1;return out}if(had){had.old=1;kitFree(had)}fitTex.delete(K.id);fitTex.set(K.id,out);return out}
const kitFree=T=>{if(!T.use)T.t.forEach(r=>r.dispose())};
// the graphics chip keeps the costumes of the last few champions only
function kitLeave(T){T.use--;if(T.old)kitFree(T);for(const[k,o]of fitTex)if(fitTex.size>5&&!o.use){kitFree(o);fitTex.delete(k)}}
// a weapon or shield made with the costume: a separate object in metres, held at its origin
function kitProp(av){const{K,T}=av.kit,m=new THREE.Mesh(K.geo.weapon,kitMaterial(T,av.lookU,av.bodyM.emissive));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}
function kitMaterial(T,U,flash){const m=new THREE.MeshStandardMaterial({envMapIntensity:1,side:2});m.name='kit';m.emissive=flash;m.onBeforeCompile=s=>{Object.assign(s.uniforms,SURF,{uGlow:U.uGlow,uGlowK:U.uGlowK,uBlood:U.uBlood,uWaist:U.uWaist,uNeck:U.uNeck,kA:{value:T.t[0].texture},kB:{value:T.t[1].texture}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aLay;varying vec3 vBind,vBn;varying vec2 vLay,kUv;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat under=floor(aLay.x/16.);vBind=position;vBn=normal;vLay=vec2(aLay.x-16.*under,aLay.y);kUv=uv;')
    // what is hidden while the fighter stands straight is drawn as if it were further back, so a bend never brings it through: up to 12 mm under another layer, 4 to 5 cm for legs behind hanging cloth
    .replace('#include <project_vertex>','#include <project_vertex>\nif(under>0.){vec4 b=projectionMatrix*vec4(mvPosition.xyz+normalize(mvPosition.xyz)*(under*.004),1.);gl_Position.z=b.z/b.w*gl_Position.w;}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D kA,kB;uniform vec3 uGlow;uniform float uGlowK,uBlood,uWaist,uNeck;varying vec3 vBind,vBn;varying vec2 vLay,kUv;float bloodM=0.;vec4 kP,kQ,kD;float kM,kG,kH;'+SURF_GL+N3_GL)
    .replace('#include <map_fragment>',`kP=texture2D(kA,kUv);kQ=texture2D(kB,kUv);kM=kP.a<.5?kP.a/.47:0.;kG=max(0.,kP.a-.5)*2.;kD=vec4(0.);
if(uDet>0.){dX=dFdx(vBind);dY=dFdy(vBind);kD=detail(vBind,normalize(vBn),floor(vLay.x+.5),vLay.x>2.5&&vLay.x<3.5?4.:7.)*vLay.y*.01;}
diffuseColor.rgb=pow(kP.rgb,vec3(2.2))*(1.+(kD.w-.5*step(.001,abs(kD.w)))*.35)*(1.-kG);
kH=step(3.5,vLay.x)*step(vLay.x,4.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*diffuseColor.rgb*1.6+diffuseColor.rgb*.22,kH);
${CLOTH_GL[0].replace('C_','step(.5,vLay.x)*step(vLay.x,1.5)+step(6.5,vLay.x)').replace('D_','(1.-kG)*step(kM,.1)*step(vLay.x,3.5)')}${BLOOD_GL}`)
    .replace('#include <lights_physical_fragment>',CLOTH_GL[1])
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(kQ.z+(.5*step(.001,abs(kD.w))-kD.w)*.25,.06,1.),.2,bloodM);').replace('#include <metalnessmap_fragment>','float metalnessFactor=clamp(kM,0.,1.)*(1.-bloodM);')
    .replace('#include <normal_fragment_maps>',`{vec2 q=(kQ.xy*2.-1.)*(1.-bloodM*.5);q-=.004;vec3 e0=dFdx(-vViewPosition),e1=dFdy(-vViewPosition),p0=cross(e1,normal),p1=cross(normal,e0);vec2 s0=dFdx(kUv),s1=dFdy(kUv);vec3 T=p0*s0.x+p1*s1.x,B=p0*s0.y+p1*s1.y;float d=max(dot(T,T),dot(B,B)),k=d==0.?0.:faceDirection*inversesqrt(d);normal=normalize(T*q.x*k+B*q.y*k+normal*sqrt(max(.05,1.-dot(q,q))));if(uDet>0.)normal=bump(normal,kD.xyz*.45*faceDirection,vec2(0.));}${FACING}`)
    .replace('#include <aomap_fragment>','{float a=mix(1.,kQ.w,.95);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=clamp(pow(clamp(dot(geometry.normal,geometry.viewDir),0.,1.)+a,exp2(-16.*material.roughness-1.))-1.+a,0.,1.);reflectedLight.directDiffuse*=mix(1.,a,.45);reflectedLight.directSpecular*=mix(1.,a,.6)*(1.-.9*kH);reflectedLight.indirectSpecular*=1.-.9*kH;}'+CLOTH_GL[2]+FOLDED)
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uGlow*kG*1.5*uGlowK;')};
  m.customProgramCacheKey=()=>'kit';return m}
// Bulwark and Baingan Baba have bare heads: the skull is rounded, instead of rising to a point at the back. Moves the body and everything worn on it alike
const ROUND=new Set(['bulwark','jamuni']),SKULL=[[-.18,-.02],[-.16,-.036],[-.12,-.010],[-.08,.002],[-.04,.010],[0,.014],[.03,.016],[.06,.012],[.10,0]];
function roundSkull(G,top){const P=G.position.array,A=G.normal,N=A.array,q=A.normalized?32767:1,f=(y,z)=>{const w=cl((y-top+.11)/.07,0,1);if(!w)return 0;let k=0;while(k<SKULL.length-2&&z>SKULL[k+1][0])k++;const[a,b]=[SKULL[k],SKULL[k+1]],u=cl((z-a[0])/(b[0]-a[0]),0,1);return lerp(a[1],b[1],u*u*(3-2*u))*w*w*(3-2*w)};
  for(let i=0;i<P.length;i+=3){const y=P[i+1],z=P[i+2];if(y<top-.11||Math.abs(P[i])>.13||z<-.2)continue;const d=f(y,z),e=.012,fz=(f(y,z+e)-f(y,z-e))/(2*e),fy=1+(f(y+e,z)-f(y-e,z))/(2*e),ny=N[i+1]/fy,nz=N[i+2]-ny*fz,l=Math.hypot(N[i],ny,nz)||1;P[i+1]=y+d;N[i]*=q/l;N[i+1]=ny*q/l;N[i+2]=nz*q/l}}
const mpGeo=ch=>MP.ch[ch.id]||(MP.ch[ch.id]=(async()=>{await loadFaces();const C=mpCh(ch),b=await inflate(C.d),g=ch.body==='female'?0:1,out={};let at=0;
  for(const n of C.parts){const p=await mpPart(n),v=p.v,P=new Float32Array(v*3),N=new Float32Array(v*3),r=p.ref[g];
    for(let k=0;k<3;k++)for(let i=0;i<v;i++)P[i*3+k]=(r[i*3+k]+((b[at+k*v+i]|b[at+(3+k)*v+i]<<8)<<16>>16))/BODIES.q;at+=v*6;
    if(n==='body')for(const i of window.FACES?.mouth||[])P[i*3]*=.68; // the mouth cavity is drawn in, or an open jaw pushes it through the cheeks
    for(let t=0;t<p.i;t+=3){const a=p.vi[p.idx[t]]*3,c=p.vi[p.idx[t+1]]*3,d=p.vi[p.idx[t+2]]*3,x=P[c]-P[a],y=P[c+1]-P[a+1],z=P[c+2]-P[a+2],X=P[d]-P[a],Y=P[d+1]-P[a+1],Z=P[d+2]-P[a+2],nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;for(const q of[a,c,d]){N[q]+=nx;N[q+1]+=ny;N[q+2]+=nz}}
    const pos=new Float32Array(p.s*3),nor=new Float32Array(p.s*3);for(let i=0;i<p.s;i++){const q=p.vi[i]*3,l=Math.hypot(N[q],N[q+1],N[q+2])||1;for(let k=0;k<3;k++){pos[i*3+k]=P[q+k];nor[i*3+k]=N[q+k]/l}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('uv',p.uv);G.setAttribute('skinIndex',p.si);G.setAttribute('skinWeight',p.sw);if(p.face){G.setAttribute('aFace',p.face); // creases between muscles, from how hollow the surface is at each point
      const S=new Float32Array(v*3),c=new Uint16Array(v),dk=new Uint8Array(p.s);for(let t=0;t<p.i;t+=3)for(let k=0;k<3;k++){const a=p.vi[p.idx[t+k]],q=p.vi[p.idx[t+(k+1)%3]];c[a]++;for(let j=0;j<3;j++)S[a*3+j]+=P[q*3+j]-P[a*3+j]}
      for(let i=0;i<p.s;i++){const a=p.vi[i]*3;dk[i]=cl((S[a]*nor[i*3]+S[a+1]*nor[i*3+1]+S[a+2]*nor[i*3+2])/(c[p.vi[i]]||1)*900,0,1)*255}G.setAttribute('aDip',new THREE.BufferAttribute(dk,1,true))}
    G.setIndex(new THREE.BufferAttribute(p.idx,1));await mpFace(G,n,p,P);SHARED_GEO.add(G);out[n.split(':')[0]]=G}
  const near=out.near=C.hair?b.subarray(at):null; // for each point of the skin, how far the nearest hair was: 255 is 3 cm
  const K=await fitOf(ch);{const G=out.body,p=await mpPart('body'),x=p.idx,keep=[],D=G.attributes.aDip.array;for(let q=0;q<K.F.q;q++)if(K.seen(q))for(let t=q*6;t<q*6+6;t++)keep.push(x[t]); // only the skin that shows, darker where it meets the clothes
    G.setIndex(new THREE.BufferAttribute(new Uint16Array(keep),1));for(let i=0;i<p.s;i++){const s=K.soft[p.vi[i]];D[i]=s<26?255:Math.min(254,D[i]+(255-s)*1.4)}} // 255: covered
  // on the head the crease channel carries two other things: skin darkening into the hairline (up to a half) and the inside of the mouth (full)
  {const G=out.body,p=await mpPart('body'),V=G.attributes.position.array,D=G.attributes.aDip.array,nk=C.heads[BODIES.bones.indexOf('upperarm_r')][1]+.045,ey=C.heads[BODIES.bones.indexOf('Head')][1]+C.land.eye,mouth=new Set(window.FACES?.mouth||[]),roots=K.hair.filter(h=>!h.m.f).flatMap(h=>h.roots);
    for(let i=0;i<p.s;i++){const x=V[i*3],y=V[i*3+1];if(y<nk||Math.abs(x)>.12)continue;D[i]=0;if(mouth.has(p.vi[i])){D[i]=255;continue}if(y<ey-.03||!roots.length)continue;let d=1;for(const r of roots){const X=x-r[0],Y=y-r[1],Z=V[i*3+2]-r[2],q=X*X+Y*Y+Z*Z;if(q<d)d=q}const far=y>ey+.085?.032:.017;D[i]=127*cl((far-Math.sqrt(d))/.014,0,1)}}
  if(K.fine){const G=out.body,X=K.fine,n=G.attributes.position.count,add=(o,x)=>{const z=new o.constructor(o.length+x.length);z.set(o);z.set(x,o.length);return z};G.setIndex(new THREE.BufferAttribute(add(G.index.array,X.ix.map(i=>i+n)),1));
    for(const k in G.attributes){const a=G.attributes[k];G.setAttribute(k,new THREE.BufferAttribute(add(a.array,X[k]),a.itemSize,a.normalized))}for(const k in G.morphAttributes)G.morphAttributes[k]=G.morphAttributes[k].map(a=>new THREE.BufferAttribute(add(a.array,new Float32Array(K.F.x.v*3)),3))}
  if(ROUND.has(ch.id)){let top=0;const p=out.body.attributes.position.array;for(let i=1;i<p.length;i+=3)top=Math.max(top,p[i]);const kit=Object.values(K.geo)[0];for(const g of[out.body,kit])if(g)roundSkull(g.attributes,top)}
  return out})());
// ----- hair, beards and pelts. The files hold guide strands only (or a beard is sampled from the jaw's skin); every guide grows a few narrow cards, and the shader draws single hairs on them.
// The cards lie in rounds, one per guide, so a weaker PC draws fewer rounds with wider cards.
const HAIR=makeHair(THREE),HAIR_N=6,HAIR_ON={low:[2,1.75],medium:[4,1.2],high:[6,1],ultra:[6,1]},hairGeos=new Set(),hairWide={value:1};
function hairRounds(l){const[n,w]=HAIR_ON[l];hairWide.value=w;for(const g of hairGeos)g.setDrawRange(0,g.index.count/HAIR_N*n)}
// A strand is a smooth curve through its guide points; long strands (a ponytail) get twice the rows, so they bend round and not in corners
function hairGeo(H){const{n,s,r:rounds=HAIR_N}=H,rows=Array.from({length:n},(_,g)=>{let l=0;for(let i=1;i<s;i++){const j=(g*s+i)*3;l+=Math.hypot(H.C[j]-H.C[j-3],H.C[j+1]-H.C[j-2],H.C[j+2]-H.C[j-1])}return l>.25?s*2-1:s}),V=rows.reduce((a,b)=>a+b)*rounds*2,WD=[.75,1,1,.92,.75,.45,.45],pos=new Float32Array(V*3),nor=new Float32Array(V*3),tan=new Float32Array(V*3),wid=new Float32Array(V*3),uv=new Float32Array(V*2),aH=new Float32Array(V*2),aG=new Float32Array(V*2),si=new Uint8Array(V*4),sw=new Uint8Array(V*4),src=H.src&&new Uint32Array(V),idx=[];
  let sd=n*7+3,v=0;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,p=new THREE.Vector3(),q=new THREE.Vector3(),T=new THREE.Vector3(),U=new THREE.Vector3(),S=new THREE.Vector3(),B=new THREE.Vector3(),at=(o,a,g,t)=>{const f=Math.min(t*(s-1),s-1.001),i=f|0,k=f-i,j=(g*s+i)*3;return o.set(lerp(a[j],a[j+3],k),lerp(a[j+1],a[j+4],k),lerp(a[j+2],a[j+5],k))},
    on=(o,g,t)=>{const f=Math.min(t*(s-1),s-1.001),i=f|0,u=f-i,j=(g*s+i)*3,C=H.C,v=m=>{const b=C[j+m],c=C[j+3+m],a=i?C[j-3+m]:2*b-c,d=i<s-2?C[j+6+m]:2*c-b;return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)};return o.set(v(0),v(1),v(2))};
  for(let r=0;r<rounds;r++)for(let g=0;g<n;g++){const w=H.w[g]*.5,ph=R()*6.283,ra=r?Math.sqrt(R())*1.5:0,ox=Math.cos(ph)*ra*w,oy=(r?Math.sin(ph)*ra*.55:.3)*w,len=r?.72+.36*R():1,turn=(R()-.5)*1.3,hw=w*(r?.42+.3*R():.8),wave=R()*6.28,wa=w*(.12+.18*R()),seed=R(),deep=cl(.62+oy/w*.45,.3,1),o=v;
    const q_=rows[g];for(let i=0;i<q_;i++){const t=i/(q_-1),e=Math.min(1.08,t*len);on(p,g,Math.min(1,e));if(e>1){on(q,g,.9);p.addScaledVector(p.clone().sub(q),(e-1)*10)}
      on(q,g,Math.max(0,Math.min(1,e)-.06));on(T,g,Math.min(1,e+.06)).sub(q).normalize();at(U,H.U,g,Math.min(1,e)).normalize();S.crossVectors(T,U).normalize();B.crossVectors(S,T);const k=1-.5*t;p.addScaledVector(S,ox*k+Math.sin(t*7+wave)*wa*t).addScaledVector(B,oy*k);
      const c=Math.cos(turn),z=Math.sin(turn),wi=t*5|0,half=hw*lerp(WD[wi],WD[wi+1],t*5-wi);
      for(const y of[-1,1]){q.set(0,0,0).addScaledVector(S,c*y*half).addScaledVector(B,z*y*half);const j=v*3;pos[j]=p.x+q.x;pos[j+1]=p.y+q.y;pos[j+2]=p.z+q.z;wid[j]=q.x;wid[j+1]=q.y;wid[j+2]=q.z;
        q.copy(U).addScaledVector(S,y*.45+ox/w*.35).normalize();nor[j]=q.x;nor[j+1]=q.y;nor[j+2]=q.z;tan[j]=T.x;tan[j+1]=T.y;tan[j+2]=T.z;uv[v*2]=(y+1)/2;uv[v*2+1]=t;aH[v*2]=seed;aH[v*2+1]=deep;aG[v*2]=g;aG[v*2+1]=e*(s-1);
        const b=(g*s+Math.min(s-1,Math.round(e*(s-1))))*4;for(let m=0;m<4;m++){si[v*4+m]=H.si[b+m];sw[v*4+m]=H.sw[b+m]}if(src)src[v]=H.src[g];v++}}
    for(let i=0;i<q_-1;i++){const a=o+i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const G=new THREE.BufferGeometry(),A=(k,a,m,z)=>G.setAttribute(k,new THREE.BufferAttribute(a,m,z));A('position',pos,3);A('normal',nor,3);A('aTan',tan,3);A('aWid',wid,3);A('uv',uv,2);A('aH',aH,2);A('aG',aG,2);A('skinIndex',si,4);A('skinWeight',sw,4,true);G.setIndex(idx);
  if(H.face){G.morphAttributes.position=H.face.map(a=>{const d=new Float32Array(V*3);for(let i=0;i<V;i++)for(let k=0;k<3;k++)d[i*3+k]=a.array[src[i]*3+k];return new THREE.BufferAttribute(d,3)});G.morphTargetsRelative=true}
  SHARED_GEO.add(G);hairGeos.add(G);G.setDrawRange(0,idx.length/HAIR_N*HAIR_ON[gfxStep()[0]][0]);return G}
// two highlights that run along the hair (Kajiya-Kay), light wrapping round the head, single hairs that end at their own length. bend: where the hair physics (hair.js) has moved each guide strand
function hairMat({c,t,r=.45,f=0,b=0},bend=null){const m=new THREE.MeshStandardMaterial({roughness:.8,envMapIntensity:.3,side:2,...STRANDS});m.name='hair';
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{hC:{value:new THREE.Vector3(...c)},hT:{value:new THREE.Vector3(...t)},hWide:hairWide});if(bend){s.uniforms.hBend={value:bend};s.vertexShader='#define HAIR_BEND\n'+s.vertexShader}
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aTan,aWid;attribute vec2 aH;uniform float hWide;varying vec3 vTan;varying vec2 vS,vH;\n#ifdef HAIR_BEND\nattribute vec2 aG;uniform highp sampler2D hBend;\n#endif\nvec3 hMove=vec3(0.),hTan;')
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
hTan=aTan;
#ifdef HAIR_BEND
{int i=int(min(floor(aG.y),4.)),g=int(aG.x+.5);vec4 a=texelFetch(hBend,ivec2(g,i),0);vec3 b=texelFetch(hBend,ivec2(g,i+1),0).xyz,z=i>0?texelFetch(hBend,ivec2(g,i-1),0).xyz:2.*a.xyz-b,d=i<4?texelFetch(hBend,ivec2(g,i+2),0).xyz:2.*b-a.xyz,q1=b-z,q2=2.*z-5.*a.xyz+4.*b-d,q3=3.*(a.xyz-b)-z+d;
float u=min(aG.y-float(i),1.);vec3 dv=.5*(q1+u*(2.*q2+u*3.*q3));hMove=a.xyz+.5*u*(q1+u*(q2+u*q3))+dv*(aG.y-float(i)-u);hTan=normalize(aTan*max(a.w,.002)+dv);vec3 n=objectNormal-hTan*dot(objectNormal,hTan);if(dot(n,n)>.01)objectNormal=normalize(n);}
#endif`)
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvS=uv;vH=aH;transformed+=aWid*(hWide-1.)+hMove;').replace('#include <skinnormal_vertex>','#include <skinnormal_vertex>\nvTan=hTan;\n#ifdef USE_SKINNING\nvTan=(skinMatrix*vec4(hTan,0.)).xyz;\n#endif\nvTan=(modelViewMatrix*vec4(vTan,0.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 hC,hT;varying vec3 vTan;varying vec2 vS,vH;float hAO=1.,hJ=0.,hA=1.;float hh(float x){return fract(sin(x*127.1)*43758.5453);}')
      .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
void RE_Direct_Hair(const in IncidentLight L,const in GeometricContext g,const in PhysicalMaterial m,inout ReflectedLight o){float nl=dot(g.normal,L.direction);vec3 h=normalize(L.direction+g.viewDir),T=normalize(vTan);
 float a=dot(normalize(T+g.normal*(hJ-.10)),h),b=dot(normalize(T+g.normal*(hJ+.14)),h),s1=pow(max(0.,1.-a*a),${(60/r).toFixed(1)}),s2=pow(max(0.,1.-b*b),${(9/r).toFixed(1)}),lit=smoothstep(-.25,.45,nl);
 o.directDiffuse+=L.color*clamp((nl+.4)/1.4,0.,1.)*BRDF_Lambert(m.diffuseColor)*(.45+.55*hAO);o.directSpecular+=L.color*lit*hAO*RECIPROCAL_PI*(s1*${(f?.02:.034).toFixed(3)}*mix(vec3(1.),m.diffuseColor/(max(m.diffuseColor.r,max(m.diffuseColor.g,m.diffuseColor.b))+.001),.7)+(m.diffuseColor*1.5+.004)*s2*${(f?.3:.7).toFixed(2)});}
#undef RE_Direct
#define RE_Direct RE_Direct_Hair`)
      .replace('#include <map_fragment>',`{float u=vS.x*${f?'5.':b?'6.':'8.'},i=floor(u)+floor(vH.x*997.)*8.,f=abs(fract(u)-.5)*2.,h1=hh(i),h2=hh(i+.37),end=${f?'.45+.55*h1':'.76+.28*h1'},fw=fwidth(u),th=mix(.95,.3,smoothstep(.3,1.05,vS.y))${b?'*smoothstep(-.05,.34,vS.y)':''};
 hA=mix(1.-smoothstep(th-.2,th+.1,f+(h2-.5)*.25),mix(1.,th,smoothstep(.55,1.,vS.y)*.6),clamp(fw*1.3-.35,0.,1.))*(1.-smoothstep(end-.12,end+.02,vS.y))*smoothstep(h2*.14-.02,h2*.14+.05,vS.y);
#ifdef HAIR_SOFT
 hA=mix(clamp((hA-.5)/max(fwidth(hA),.001)+.5,0.,1.),hA,clamp(fw*1.3-.35,0.,1.));if(hA<.05)discard;
#else
 if(hA<.42)discard;
#endif
 hJ=(h2-.5)*.16;hAO=vH.y*mix(${b?'.8':'.35'},1.,smoothstep(0.,.35,vS.y));diffuseColor.rgb=mix(hC*(.55+.45*smoothstep(0.,.4,vS.y)),hT,smoothstep(.35,1.1,vS.y+h1*.35)*.6)*(.46+.62*h1);}`)
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);geometryNormal=normal;').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=hAO;reflectedLight.indirectSpecular*=hAO*hAO*.5;').replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=hA;');
    if(gfxQ().msaa)s.fragmentShader='#define HAIR_SOFT\n'+s.fragmentShader};
  m.customProgramCacheKey=()=>'hair'+f+r+b+(gfxQ().msaa?1:0)+!!bend;return m}
// guides for a beard: roots spread over the jaw where the skin says hair grows, combed down along the face, longest on the chin
// the outline of a trimmed goatee: moustache, a thin bar down each side of the mouth, the chin, and a small patch under the lip (x from the middle, y from the lips). Its first 1300 hairs grow anywhere inside, the rest only in the moustache; k 1 = the inside of the mouth
const goatee=(x,y)=>{x=Math.abs(x);const o=y>0?.034-.35*y:.034+.10*y-3.2*Math.max(0,-y-.028)**1.5*4;return x<o&&(y>.0035?y<.024-.16*x:x>o-.0105||y<-.032-.20*x||y<-.010&&x<.0055+.14*(-y-.010))};
function beardHair(B,len,lipY,face,goat){const P=B.attributes.position.array,N=B.attributes.normal.array,f=B.attributes.aFace.array,ix=B.index.array,S0=B.attributes.skinIndex.array,W0=B.attributes.skinWeight.array;let sd=17;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,V=(a,k)=>new THREE.Vector3(a[k*3],a[k*3+1],a[k*3+2]);
  const T=[];let A=0,yl=1e9,cx=0;for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2],m=Math.min(f[a*4+2],f[b*4+2],f[c*4+2]);if(m<(goat===2?3:12))continue;const p=V(P,a);if(goat===2?Math.abs(p.x)>.05||p.y<lipY-.075:goat&&(Math.abs(p.x)>.013||p.y>lipY-.022))continue; // a goatee: the chin only, short and thin
    A+=V(P,b).sub(p).cross(V(P,c).sub(p)).length()*(.25+m/255);yl=Math.min(yl,p.y);T.push([A,a,b,c])}
  const n=goat===2?1900:3*Math.round(Math.min(330,A/6*88000)),s=4,C=new Float32Array(n*s*3),U=new Float32Array(n*s*3),si=new Uint8Array(n*s*4),sw=new Uint8Array(n*s*4),w=new Float32Array(n),src=new Uint32Array(n);let miss=0;
  for(let g=0;g<n;g++){const x=R()*A;let l=0,h=T.length-1;while(l<h){const m=(l+h)>>1;T[m][0]<x?l=m+1:h=m}const[,a,b,c]=T[l];let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}const mix=X=>V(X,a).multiplyScalar(1-u-v).addScaledVector(V(X,b),u).addScaledVector(V(X,c),v),p=mix(P);const k=f[a*4+2]/255;if(goat===2&&(!goatee(p.x,p.y-lipY)||(p.y>lipY+.0035?k===1:g>=1300))){if(++miss<n*40)g--;continue}const q=mix(N).normalize(),lip=p.y>lipY&&Math.abs(p.x)<.036&&q.z>.3;
    const chin=Math.exp(-((p.x/.036)**2))*cl(1-(p.y-yl)/.085,0,1),L=goat===2?(.006+.004*R())*(lip?1:1+.8*chin):lip?.010+.006*R():((goat?.006:.011)+len*(.25+.75*chin))*(.55+.45*k)*(.8+.4*R()),d=lip?new THREE.Vector3(Math.sign(p.x||1)*(.5+Math.abs(p.x)*14),-.75,.1):new THREE.Vector3(-p.x*3*chin,-1,.12+.3*chin);d.addScaledVector(q,-d.dot(q)*.85).add(new THREE.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(.45)).normalize();
    for(let i=0;i<s;i++){const t=i/(s-1),o=p.clone().addScaledVector(q,-.0015+L*(lip?goat===2?.5:.32:.42)*t*(1-.35*t)).addScaledVector(d,L*t),j=(g*s+i)*3;o.y-=L*.22*t*t;o.toArray(C,j);q.toArray(U,j);for(let m=0;m<4;m++){si[(g*s+i)*4+m]=S0[a*4+m];sw[(g*s+i)*4+m]=W0[a*4+m]}}w[g]=goat&&!(goat===2&&lip)?.0034:.0046;src[g]=a}
  return hairGeo({n,s,C,U,si,sw,w,src,face,r:4})}
// a beard as short fur: the jaw's own skin repeated in thin layers that shrink to strands, combed down and forward
function mpBeard(B,len,scalp,face){const n=B.attributes.position.count,f=B.attributes.aFace.array,P=B.attributes.position.array,N=B.attributes.normal.array,ix=B.index.array,map=new Int32Array(n).fill(-1),src=[];
  const keep=[];for(let t=0;t<ix.length;t+=3)if(f[ix[t]*4+2]>12&&f[ix[t+1]*4+2]>12&&f[ix[t+2]*4+2]>12)for(let k=0;k<3;k++){const v=ix[t+k];if(map[v]<0){map[v]=src.length;src.push(v)}keep.push(map[v])}
  const m=src.length,LN=12,pos=new Float32Array(m*LN*3),nor=new Float32Array(m*LN*3),uv=new Float32Array(m*LN*2),aL=new Float32Array(m*LN*2),si=new Uint8Array(m*LN*4),sw=new Uint8Array(m*LN*4),idx=[];const u0=B.attributes.uv.array,s0=B.attributes.skinIndex.array,w0=B.attributes.skinWeight.array;
  let zf=-1e9,yl=1e9;for(const v of src){zf=Math.max(zf,P[v*3+2]);yl=Math.min(yl,P[v*3+1])}
  for(let l=0;l<LN;l++){const h=(l+1)/LN;for(let i=0;i<m;i++){const v=src[i],o=l*m+i,b=f[v*4+2]/255,chin=scalp?0:Math.exp(-((P[v*3]/.034)**2))*Math.max(0,1-(P[v*3+1]-yl)/.085),d=len*b*(.28+.72*chin),q=[N[v*3],N[v*3+1],N[v*3+2]],c=h*h*.9;
      pos[o*3]=P[v*3]+d*h*(q[0]*(.75-c*.35)-P[v*3]*c*4*(len>.03?1:0));pos[o*3+1]=P[v*3+1]+d*(q[1]*h*.4-c*.9);pos[o*3+2]=P[v*3+2]+d*h*q[2]*(.75-c*.3);
      for(let k=0;k<3;k++)nor[o*3+k]=q[k];uv[o*2]=u0[v*2]/65535;uv[o*2+1]=u0[v*2+1]/65535;aL[o*2]=h;aL[o*2+1]=b;for(let k=0;k<4;k++){si[o*4+k]=s0[v*4+k];sw[o*4+k]=w0[v*4+k]}}
    for(const k of keep)idx.push(k+l*m)}
  const G=new THREE.BufferGeometry(),A=(k,a,s,z)=>G.setAttribute(k,new THREE.BufferAttribute(a,s,z));A('position',pos,3);A('normal',nor,3);A('uv',uv,2);A('aL',aL,2);A('skinIndex',si,4);A('skinWeight',sw,4,true);G.setIndex(idx);
  if(face){G.morphAttributes.position=face.map(a=>{const d=new Float32Array(m*LN*3);for(let l=0;l<LN;l++)for(let i=0;i<m;i++)for(let k=0;k<3;k++)d[(l*m+i)*3+k]=a.array[src[i]*3+k];return new THREE.BufferAttribute(d,3)});G.morphTargetsRelative=true}
  return G}
// a fade: two copies of the body, one masked for the scalp (0 at the skin line, full on top, plus sideburns) and one for a beard that thins out on the cheeks. near marks where hair grows. Heights are above the eyes, metres
function mpFade(B,near,eyeY,headZ,L,[lo,hi]){const P=B.attributes.position.array,n=B.attributes.position.count,f=B.attributes.aFace.array,F=f.slice(),D=f.slice(),lipY=eyeY-L.eye+L.lip,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  for(let i=0;i<n;i++){const x=Math.abs(P[i*3]),y=P[i*3+1],z=P[i*3+2]-headZ,u=y-eyeY;D[i*4+2]=f[i*4+2]*(1-.62*ss(.026,.045,x)*ss(lipY-.035,lipY+.02,y));F[i*4+2]=0;if(u<-.07)continue;
    const temple=.032+Math.max(0,u)*.55+Math.max(0,u-.06)*4,ear=u<.03?cl((L.side+.004-x)/.004,0,1):1, // bare forehead and ears
      scalp=(x>.05&&u>.015?1:cl((.022-near[i]/8500)/.008,0,1))*cl((u-lo)/(hi-lo),0,1)**1.7*cl((temple-z)/.012,0,1)*ear,burn=.34*ss(.012,.02,z)*(1-ss(.028,.042,z))*(1-ss(.0,.04,u))*(x>.045?1:0);
    F[i*4+2]=255*Math.max(scalp,burn)}
  return[F,D].map(a=>{const G=B.clone();G.setAttribute('aFace',new THREE.BufferAttribute(a,4,true));return G})}
// tight curls: little coils of hair standing on the scalp mask, tallest on the crown. Fixed random numbers, like the tufts
function mpCurls(B,len,eyeY,col){const P=B.attributes.position.array,N=B.attributes.normal.array,f=B.attributes.aFace.array,ix=B.index.array,S0=B.attributes.skinIndex.array,W0=B.attributes.skinWeight.array;let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,V=(a,k)=>new THREE.Vector3(a[k*3],a[k*3+1],a[k*3+2]);
  const T=[];let A=0;for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];if(Math.min(f[a*4+2],f[b*4+2],f[c*4+2])<120)continue;const p=V(P,a);A+=V(P,b).sub(p).cross(V(P,c).sub(p)).length();T.push([A,a,b,c])}
  const pos=[],nor=[],clr=[],si=[],sw=[],idx=[],C=new THREE.Color(col).convertSRGBToLinear(),SG=7,RN=3;
  for(let k=0;k<760;k++){const g=R()*A;let l=0,h=T.length-1;while(l<h){const m=(l+h)>>1;T[m][0]<g?l=m+1:h=m}const[,a,b,c]=T[l];let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}
    const mix3=X=>V(X,a).multiplyScalar(1-u-v).addScaledVector(V(X,b),u).addScaledVector(V(X,c),v),p=mix3(P),n=mix3(N).normalize(),up=cl((p.y-eyeY-.03)/.06,0,1),L=len*(.3+.7*up)*(.7+.6*R()),dir=n.clone().add(new THREE.Vector3((R()-.5)*.7,.25*up,(R()-.5)*.7)).normalize(),
      sx=dir.clone().cross(new THREE.Vector3(.3,.1,1)).normalize(),sy=dir.clone().cross(sx),rad=.0058*(.55+.45*up)*(.8+.5*R()),th=.0031*(.65+.35*up),ph=R()*6.28,sg=R()<.5?-1:1,o=pos.length/3,tone=.6+.7*R(),
      at=t=>p.clone().addScaledVector(dir,L*t-.002).addScaledVector(sx,Math.cos(ph+sg*t*8.5)*rad).addScaledVector(sy,Math.sin(ph+sg*t*8.5)*rad);
    for(let s=0;s<=SG;s++){const t=s/SG,q=at(t),tg=at(t+.05).sub(q).normalize(),bx=tg.clone().cross(dir).normalize(),by=tg.clone().cross(bx),w=th*(s===SG?.25:1);
      for(let e=0;e<RN;e++){const an=e/RN*6.2832,off=bx.clone().multiplyScalar(Math.cos(an)).addScaledVector(by,Math.sin(an));q.clone().addScaledVector(off,w).toArray(pos,pos.length);off.addScaledVector(n,.35).normalize().toArray(nor,nor.length);const cc=tone*(.25+1.1*t);clr.push(C.r*cc,C.g*cc,C.b*cc);for(let j=0;j<4;j++){si.push(S0[a*4+j]);sw.push(W0[a*4+j])}}
      if(s<SG)for(let e=0;e<RN;e++){const i=o+s*RN+e,j=o+s*RN+(e+1)%RN;idx.push(i,j,i+RN,j,j+RN,i+RN)}}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('color',new THREE.Float32BufferAttribute(clr,3));G.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.Uint8BufferAttribute(sw,4,true));G.setIndex(idx);return G}
const furMat=c=>{const m=new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.8,envMapIntensity:.35,side:2});m.name='mpBeard';
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aL;varying vec2 vL,vU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aL;vU=uv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vL,vU;').replace('#include <color_fragment>',`{vec2 q=vU*vec2(1500.,1100.),c=floor(q),f=fract(q)-.5;float r=fract(sin(dot(c,vec2(12.99,78.23)))*43758.5),e=fract(r*37.),k=smoothstep(.04,.5,vL.y);
      if(r<vL.x*.92||e>k*1.05||length(f)>(.72-vL.x*.42)*(.55+.45*k)||vL.x>.25+.8*k)discard;diffuseColor.rgb*=(.35+.85*vL.x)*(.75+.5*e);}`)};m.customProgramCacheKey=()=>'mpfur';return m};
// ----- Electric Pole: hard armour plates over a rubber suit. Everything is laid out on the T-pose in metres, then fixed to the bone it covers
// the fists of his fight clips open flat for the super
function openHands(f,av){const want=f.state==='ult'?1:0,e=av.extra;e.open=lerp(e.open||0,want,.25);if(e.open>.02)for(const[b,q]of e.fingers)b.quaternion.slerp(q,e.open);
  // the charge-up is filmed close and from the side, where the flat effects are off: real 3D arcs between his fingers and from hand to hand
  const m=e.arcs,k=f.state==='ult'&&game?.cine?.f===f?1-game.cine.t/80:0;m.visible=k>.03&&!XR;if(!m.visible)return;av.wrap.updateMatrixWorld(true);
  const T=e.tips.map(o=>av.wrap.worldToLocal(o.getWorldPosition(new THREE.Vector3()))),P=m.geometry.attributes.position,V=()=>new THREE.Vector3(R(-1,1),R(-1,1),R(-1,1));let n=0;
  const bolt=(a,b,seg,j,w)=>{let p=a;for(let i=1;i<=seg;i++){const q=a.clone().lerp(b,i/seg);if(i<seg)q.addScaledVector(V(),j);const d=q.clone().sub(p).normalize(),u=V().cross(d).normalize().multiplyScalar(w),v=u.clone().cross(d).normalize().multiplyScalar(w);
    for(const r of[u,v])for(const[o,g]of[[p,-1],[p,1],[q,1],[p,-1],[q,1],[q,-1]])if(n<P.count)P.setXYZ(n++,o.x+r.x*g,o.y+r.y*g,o.z+r.z*g);p=q}};
  for(const h of[0,5])for(let i=0;i<3+k*5;i++){const a=T[h+(Math.random()*5|0)],b=T[h+(Math.random()*5|0)];if(a!==b)bolt(a,b,5,.025,.004+.003*k);if(Math.random()<.35+.4*k)bolt(a,a.clone().addScaledVector(V(),.12+.3*k),5,.035,.004)}
  if(k>.35)for(let i=0;i<1+k*2;i++)bolt(T[Math.random()*5|0],T[5+(Math.random()*5|0)],11,.07,.006);
  m.geometry.setDrawRange(0,n);P.needsUpdate=true}
const arcMesh=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(4800*3),3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,1.05,.3),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:2,fog:false}));m.visible=false;m.frustumCulled=false;return m};
// where the old body's landmarks were (cm from each joint, and torso rings in metres): the props below were placed on it
const OLD={male:{top:21,eye:9.9,lip:3.4,lz:11.5,brow:10.9,back:8.9,side:7.4,ex:3.4,s3:-.145,nk:.064,s1:-.384,hip:-.507,z:{s3:.007,nk:-.041,s1:-.007,hip:-.043},r:[[.201,.125,.158],[.155,.107,.123],[.183,.093,.133]]},
 female:{top:21.7,eye:10.6,lip:4,lz:10.8,brow:10.2,back:10.2,side:7.4,ex:3.45,s3:-.127,nk:.067,s1:-.363,hip:-.486,z:{s3:-.002,nk:-.041,s1:-.015,hip:-.046},r:[[.148,.14,.116],[.155,.088,.113],[.202,.08,.162]]}};
function mpFit(ch,pos,heads){const O=OLD[ch.body],L=mpCh(ch).land,arm=heads.upperarm_l[1],pel=heads.pelvis[1],oldPel=ch.body==='male'?.949:.932,oldArm=ch.body==='male'?1.456:1.418,yy=d=>pel+(d+oldArm-oldPel)/(oldArm-oldPel)*(arm-pel);
  const ring=(y,mx)=>{let w=0,f=-9,b=9;for(let i=0;i<pos.length;i+=3)if(Math.abs(pos[i+1]-y)<.02&&Math.abs(pos[i])<mx){w=Math.max(w,Math.abs(pos[i]));f=Math.max(f,pos[i+2]);b=Math.min(b,pos[i+2])}return[w,f,-b]};
  const pl=(x,xs,ys)=>{if(x<=xs[0])return ys[0]+x-xs[0];for(let i=1;i<xs.length;i++)if(x<=xs[i])return ys[i-1]+(x-xs[i-1])/(xs[i]-xs[i-1])*(ys[i]-ys[i-1]);return ys[ys.length-1]+x-xs[xs.length-1]};
  const at=(y,z,k,mx)=>{const R=ring(y,mx),o=O.r[k];return{y,s:(R[0]/o[0]+(R[1]+R[2])/(o[1]+o[2]))/2,f:p=>{const Z=z+p[2]/100;return[p[0]*R[0]/o[0],p[1],100*((Z+o[2])/(o[1]+o[2])*(R[1]+R[2])-R[2])]}}};
  const nk=ring(arm+.1,.09),nz=((nk[1]-nk[2])/2)*100+1.5;
  return{Head:{o:heads.Head,s:1,f:p=>{const y=p[1],k=cl((y-O.lip)/(O.eye-O.lip),0,1);return[p[0]*L.side*100/O.side,pl(y,[O.lip,O.eye,O.top],[L.lip*100,L.eye*100,L.top*100]),p[2]>0?p[2]*lerp(L.lz*100/O.lz,L.brow*100/O.brow,k):p[2]*-L.back*100/O.back]}},
    Neck:{y:yy(O.nk)-.03,s:1,f:p=>[p[0],p[1],nz+p[2]]},Spine2:at(yy(O.s3),O.z.s3,0,.24),Spine:at(yy(O.s1),O.z.s1,1,.24),Hips:{...at(pel-.02,O.z.hip,2,.3),y:pel-.06}}}
async function mpModel(ch){const gl=await loadModel(ch.body),scn=gl.scene,C=mpCh(ch),geo=await mpGeo(ch),M=ch.mp,heads={};
  BODIES.bones.forEach((n,i)=>heads[n]=C.heads[i]);const bones=placeBones(scn,BODIES.bones,n=>heads[n]),skel=new THREE.Skeleton(BODIES.bones.map(n=>bones[n])),key=k=>C.parts.find(p=>p.startsWith(k));
  const put=(g,mat,name)=>{const m=new THREE.SkinnedMesh(g,mat);m.name='mp_'+name;scn.add(m);m.bind(skel,m.matrixWorld);return m};
  gl.body=put(geo.body,new THREE.MeshStandardMaterial({map:await mpTex('skin:'+M.skin),roughness:.52,envMapIntensity:.7}),'body');
  if(!M.hood)put(geo.eyes,new THREE.MeshPhysicalMaterial({map:await mpTex('eye:'+(M.eye||'brown')),roughness:.15,clearcoat:1,clearcoatRoughness:.04}),'eyes');
  const strand=async(k,c,gain,rough=.6,base=.28)=>{const m=new THREE.MeshStandardMaterial({map:await mpTex(key(k)),roughness:rough,envMapIntensity:.4,alphaTest:.03,transparent:true,depthWrite:false}),l=new THREE.Color(c).convertSRGBToLinear();m.onBeforeCompile=s=>{s.uniforms.uHair={value:l};s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform vec3 uHair;`).replace('#include <map_fragment>',`#include <map_fragment>\ndiffuseColor.rgb=uHair*(${base.toFixed(2)}+dot(diffuseColor.rgb,vec3(.3,.6,.1))*${gain.toFixed(2)});`)};m.customProgramCacheKey=()=>'mpstrand'+gain+base;put(geo[k],m,k)};
  if(!M.hood){await strand('eyebrows',M.brow||ch.hairColor,1,.7,.62);await strand('eyelashes','#0c0908',.3)}
  const K=await fitOf(ch);gl.kit={K,T:await kitTex(K,ch.view),mesh:put(K.geo[''],new THREE.MeshStandardMaterial(),'kit')};
  let jaw=geo.body;
  if(M.curl){const y=heads.Head[1]+C.land.eye,[top,chin]=mpFade(geo.body,geo.near,y,heads.Head[2],C.land,M.fade),F=chin.attributes.aFace.array.slice(),s=top.attributes.aFace.array;jaw=chin;
    put(mpBeard(top,.016,true),furMat(ch.hairColor),'fade');put(mpCurls(top,M.curl,y,ch.hairColor),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,envMapIntensity:.5}),'curls');
    for(let i=2;i<F.length;i+=4)F[i]=Math.max(F[i],s[i]);gl.body.geometry=geo.body.clone();gl.body.geometry.setAttribute('aFace',new THREE.BufferAttribute(F,4,true))} // the skin under it is tinted like stubble
  gl.hair=[];for(const h of K.hair){if(h.m.f){put(h.geo,hairMat(h.m),'hair');continue}
    const hd=BODIES.bones.indexOf('Head'),cb=BODIES.bones.indexOf('spine_03');if(!h.geo){const H=h.H;K.shells||(K.shells=HAIR.shells(BODIES.bones,heads,geo.body,K.geo['']));H.C=HAIR.drape(ch.id,H.C,H.U=new Float32Array(H.U),H.n,K.shells);H.si=new Uint8Array(H.n*24).fill(hd);H.sw=new Uint8Array(H.n*24);for(let i=0;i<H.sw.length;i+=4)H.sw[i]=255;h.geo=hairGeo(H)}
    const S=HAIR.strands(ch.id,h.H.C,h.H.n,K.shells,{head:bones.Head,chest:bones.spine_03}),m=put(h.geo,hairMat(h.m,S.tex),'hair');for(const[k,i]of[['headInv',hd],['chestInv',cb]])S.bones[k]=skel.boneInverses[i].clone().multiply(m.bindMatrix);m.userData.own=S.tex;gl.hair.push(S)}
  if(M.beard){const c=new THREE.Color(M.brow||ch.hairColor).convertSRGBToLinear().toArray(),H=K.hair.find(h=>!h.m.f)?.m||{c,t:c.map(v=>v*1.8+.01)};put(geo.beard||(geo.beard=beardHair(jaw,M.beard/100,heads.Head[1]+C.land.lip,geo.body.morphAttributes.position,M.goat)),hairMat({c:H.c,t:H.t,r:.6,b:1}),'beard')}
  const fm=[];scn.traverse(o=>{if(o.isSkinnedMesh&&o.morphTargetInfluences)fm.push(o)});
  if(fm.length&&!M.hood){const I=gl.face=fm[0].morphTargetInfluences;for(const o of fm)o.morphTargetInfluences=I;const tm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,envMapIntensity:.35,side:2}),L=lipsOf(geo.body);
    gl.teeth=teethGeo().map((g,i)=>{const[y,z,pain,shout]=L[i],t=new THREE.Mesh(g,tm);t.receiveShadow=true;t.position.set(heads.Head[0],y+(i?.0035:-.0005),z-(i?.0105:.0045));scn.add(t);t.updateMatrixWorld(true);bones.Head.attach(t);t.visible=false;t.userData={at:t.position.clone(),pain,shout};return t})}
  gl.fit=mpFit(ch,geo.body.attributes.position.array,heads);return gl}
// what the face is doing: hit, shouting through a blow, set behind a guard, spent, or out cold
function faceTick(av,f,dt){const I=av.faceI;if(!I)return;let blink=0,pain=0,shout=0,set=.45,smile=0;const s=f?.state;
  if(f){if(s==='ko'){blink=1;pain=.3;set=0}else if(['hurt','held','daze','grabbed','down'].includes(s)){pain=1;set=0}else if(s==='attack'||s==='throw'){const m=f.mv;shout=m&&f.mt>=m.s-4&&f.mt<m.s+m.a+6?(m.dmg>=60||m.sp?1:.5):.15;set=.7}else if(s==='doom'){const P=f.fp;set=.8;if(/^(fists|overhead|pound|slam|hoist|hurl|coreBrace|spread|raise|smite|butt|yank|gb)/.test(P))shout=.9;else if(/^(choke|throat|cock|clinch|send|push|eye)/.test(P)){set=1;pain=.55}else if(P==='sig')smile=.35}else if(s==='ult'){shout=.9;set=.6}else if(s==='block'){set=1;pain=(f.lock||0)>0?.6:0}else if(s==='win'){const F=actOf(f)?.face;if(F)[blink,pain,shout,set,smile]=F;else{set=.2;smile=.7}}else if(game?.fk>=0&&f.pi===game.win&&(s==='idle'||s==='walk')){set=.7;smile=game.phase==='end'?.8:.2}else if(f.hp<f.ch.hp*.25)pain=.35}
  av.blT=(av.blT??2)-dt;if(av.blT<0)av.blT=1.6+Math.random()*3.4;if(av.blT<.13)blink=1;
  const k=dk(.3,dt),to=[blink,pain,shout,set,smile];for(let i=0;i<5;i++)I[i]=lerp(I[i],to[i],i?k:dk(.6,dt));
  const open=I[1]*.5+I[2];av.teeth.forEach((t,i)=>{t.visible=open>.12;if(i){const u=t.userData;t.position.copy(u.at).addScaledVector(u.pain,I[1]).addScaledVector(u.shout,I[2]);t.rotation.x=open*.2}})} // the lower row goes with the jaw
const clipCache={};
// the four biggest models are separate files, fetched the first time someone looks at or picks that champion
const OWN_MODEL={lucy:lucyModel,clawman:clawModel,pandaman:pandaModel,yellowman:yellowModel},heroLoad={},VER=(document.querySelector('script[src*="game.js"]')?.src||'').split('?')[1]||'';
function libFile(m){return heroLoad[m]||(heroLoad[m]=new Promise((ok,no)=>{const go=left=>{const e=document.createElement('script');e.src=`lib/${m}.js?${VER}`;e.onload=ok;
  e.onerror=()=>{e.remove();if(left)return setTimeout(go,1200,left-1);delete heroLoad[m];$('loadT').textContent='Part of the game could not be loaded. Check your connection, then reload the page.';no(new Error('could not load '+m))};document.head.append(e)};go(2)}))}
// the surface pack is optional: if it cannot be loaded, everything keeps its smooth look
let surfP=null;const loadSurf=()=>surfP||(surfP=(async()=>{try{if(!renderer.capabilities.isWebGL2)return;await libFile('surf');const im=new Image();im.src='data:image/jpeg;base64,'+window.SURF;window.SURF=null;await im.decode();
  const n=im.width,L=im.height/n,c=document.createElement('canvas');c.width=n;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const t=new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0,0,n,im.height).data.buffer),n,n,L);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
  SURF.uSurf.value=t;SURF.uDet.value=gfxQ().det}catch(e){console.warn('surface detail off',e)}})());
// skin, cloth, leather and armour scatter most of the light that hits them: without this every fighter looks wet or lacquered. Eyes, glass and glowing parts keep their shine
function matte(m){if(m.alphaToCoverage)m.defines={...m.defines,STRAND:''};if(!m.isMeshStandardMaterial||m.userData.matte||m.transparent)return;m.userData.matte=1;if(m.clearcoat){if(m.clearcoatRoughness<.05)return;m.clearcoat*=.3;m.clearcoatRoughness=Math.max(.45,m.clearcoatRoughness)}
  const f=m.onBeforeCompile,k=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','roughnessFactor=mix(roughnessFactor,1.,mix(.5,.26,metalnessFactor));\n#include <lights_physical_fragment>').replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#ifdef USE_ENVMAP\nradiance*=mix(.55,.8,metalnessFactor);\n#endif')};m.customProgramCacheKey=()=>'matte'+k.call(m)}
async function avatar(ch){await loadSurf();const own=OWN_MODEL[ch.model];if(own)await libFile(ch.model);
  const gl=await(own?own():mpModel(ch)),scn=gl.scene,wrap=new THREE.Group(),tip=new THREE.Group(),inner=new THREE.Group(),model=new THREE.Group();
  wrap.add(tip);tip.add(inner);inner.add(model);model.add(scn);scn.updateMatrixWorld(true); // model space: +Z forward, +Y up, feet at 0
  const bones={};scn.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}});
  const B={},axis={};for(const k in BN)B[k]=bones[BN[k]];for(const n of CTRL)axis[n]=B[NEXT[n]].position.clone().normalize();
  const av={ch,wrap,tip,inner,model,B,bones,axis,pw:{},aim:{},extra:{},glows:[],acts:{}};
  {const names=Object.keys(bones),S=scn.matrixWorld.clone().invert();av.rest={scn,names,inv:names.map(n=>S.clone().multiply(bones[n].matrixWorld).invert())}}
  if(gl.lucy||gl.hero){const H=gl.lucy||gl.hero;av.lucy=gl.lucy;av.hero=gl.hero;av.bodyM={emissive:H.flash};av.lookU=H.u} // the creator's own models keep their own materials
  else{const k=av.kit=gl.kit;av.bodyM=skinMaterial(gl.body.material,ch,av,bones);k.T.use=(k.T.use||0)+1;k.mesh.material=kitMaterial(k.T,av.lookU,av.bodyM.emissive)}
  const U=.01*ch.scale;model.scale.setScalar(1.8*ch.scale*(ch.rscale||1)/BODYH[ch.body]);
  wrap.updateMatrixWorld(true);const fit=gl.fit||{};
  av.footH={};for(const n of['foot_l','foot_r','ball_l','ball_r'])if(bones[n])av.footH[n]=bones[n].getWorldPosition(new THREE.Vector3()).y-wrap.position.y; // rest heights of ankle and toe above the sole, for ground contact
  const bp=n=>B[n].getWorldPosition(new THREE.Vector3());
  // props are placed in model space (cm, at the bind pose) and then stuck to a bone
  const add=(bone,m,pos=[0,0,0],scl=[1,1,1],rot)=>{const q=fit[bone];m.position.copy(q?model.localToWorld(q.o?new THREE.Vector3(...q.o):new THREE.Vector3(0,q.y,0)):bp(bone)).add(new THREE.Vector3(...(q?q.f(pos):pos)).multiplyScalar(U));m.scale.set(...scl).multiplyScalar(U*(q?q.s:1));if(rot)m.rotation.set(...rot);m.castShadow=true;B[bone].attach(m);return m};
  const seg=(bone,r,mat,{geo=SPH,from=0,to=1,k=.58,d=r}={})=>{const a=bp(bone),c=bp(NEXT[bone]),ax=c.sub(a),len=ax.length();ax.normalize();
    const m=new THREE.Mesh(geo,mat);m.quaternion.setFromUnitVectors(UP,ax);m.position.copy(a).addScaledVector(ax,len*(from+to)/2);m.scale.set(r*U,len*(to-from)*k,d*U);m.castShadow=true;B[bone].attach(m);return m};
  const glow=(c,i=2.5)=>{const m=emis(c,i);av.glows.push([m,i]);return m};
  const both=fn=>{fn('Right',-1);fn('Left',1)};
  if(ch.ghost){const gm=new THREE.MeshBasicMaterial({color:new THREE.Color(ch.accent),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false});
    const hm=gm.clone();hm.opacity=.02;scn.traverse(o=>{if(o.isMesh){o.material=o.name==='mp_hair'?hm:gm;o.castShadow=false}});av.bodyM={emissive:new THREE.Color()};av.lookU={uGlowK:{}};av.mixer=new THREE.AnimationMixer(scn);av.clips={};av.rim={dispose(){}};av.gm=gm;return av}
  av.hair=gl.hair;av.faceI=gl.face;av.teeth=gl.teeth;BUILD[ch.id]?.(av,{add,seg,both,glow,bp});if(!av.lucy&&!av.hero)dress(av);
  av.clips=clipCache[ch.model||ch.id]||(clipCache[ch.model||ch.id]=withSwings(withFight(withRun(buildClips(window.ANIMS[ch.body],scn),scn),ch,scn),ch,scn));
  av.mixer=new THREE.AnimationMixer(scn);
  // breathing: the idle loop layered additively on whatever stance is playing
  const br=THREE.AnimationUtils.makeClipAdditive(av.clips.Idle_Loop.clone());br.tracks=br.tracks.filter(t=>!t.name.startsWith('pelvis.position'));
  av.breath=av.mixer.clipAction(br);av.breath.blendMode=THREE.AdditiveAnimationBlendMode;av.breath.setEffectiveWeight(0);av.breath.play();av.fl=0;
  if(ch.echo){av.echo=await avatar({...ch,echo:false,ghost:true});av.echoBones=Object.keys(av.bones).filter(n=>av.echo.bones[n]);av.hist=[]}
  guardMesh(av);av.wrap.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))matte(m)});
  av.rim=new THREE.PointLight(new THREE.Color(ch.accent),Math.min(ch.rimI||1.5,1.5),2.6);wrap.add(av.rim); // coloured back light in the hero's shard colour
  return av}
// ----- capes: a sheet of cloth hung from the shoulders. Points fall, trail behind movement and rest against the back, legs and floor. Display only
const CAPE={X:20,Y:14,S:2}; // S: the cloth is drawn this many times finer than it is simulated
// how far back a champion and their outfit reach, on a 1 cm grid over the shoulder blades (at rest, in the model's own space): the cape is hung on this surface and rests against it. Measured once per champion
function backOf(av){const K=av.kit.K;if(K.back)return K.back;const at=n=>new THREE.Vector3().setFromMatrixPosition(_cM.copy(av.rest.inv[av.rest.names.indexOf(n)]).invert()),neck=at('neck_01'),arm=at('upperarm_l'),y0=at('spine_03').y-.05,nx=53,ny=Math.ceil((neck.y+.06-y0)*100)+1,z=new Float32Array(nx*ny).fill(9),
    on=new Set(['pelvis','spine_01','spine_02','spine_03','neck_01','clavicle_l','clavicle_r'].map(n=>BODIES.bones.indexOf(n)));
  for(const g of[av.rest.scn.getObjectByName('mp_body').geometry,K.geo['']]){const P=g.attributes.position.array,I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,ix=g.index.array;
    for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3;if(P[a+2]>.02||P[a+1]<y0-.05)continue;let m=0;for(let k=1;k<4;k++)if(W[ix[t]*4+k]>W[ix[t]*4+m])m=k;if(!on.has(I[ix[t]*4+m]))continue;
      const ax=P[a]*100+26,ay=(P[a+1]-y0)*100,bx=P[b]*100+26,by=(P[b+1]-y0)*100,cx=P[c]*100+26,cy=(P[c+1]-y0)*100,D=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(D)<1e-9)continue;
      for(let y=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5));y<=Math.min(ny-1,Math.max(ay,by,cy)+.5);y++)for(let x=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5));x<=Math.min(nx-1,Math.max(ax,bx,cx)+.5);x++){const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/D,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/D;if(u>-.25&&v>-.25&&u+v<1.25){const q=u*P[a+2]+v*P[b+2]+(1-u-v)*P[c+2];if(q<z[y*nx+x])z[y*nx+x]=q}}}}
  for(let q=0;q<9;q++){const o=z.slice();for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let s=0,n=0,l=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const v=y+j<0||y+j>=ny||x+i<0||x+i>=nx?9:o[(y+j)*nx+x+i];if(v<8){s+=v;n++;l=Math.min(l,v)}}if(n&&(q<2||o[y*nx+x]>8))z[y*nx+x]=q?s/n:o[y*nx+x]>8?s/n:l}} // outermost of the neighbours, evened out, and holes filled from the edges
  return K.back={z:(x,y)=>{const u=cl(x*100+26,0,nx-1.01),v=cl((y-y0)*100,0,ny-1.01),i=u|0,j=v|0,a=u-i,b=v-j,k=j*nx+i;return(z[k]*(1-a)+z[k+1]*a)*(1-b)+(z[k+nx]*(1-a)+z[k+nx+1]*a)*b},y0,neck,arm}}
// hangs from a rolled band at the collar with a clasp on each shoulder, lies on the shoulder blades and falls in folds that deepen towards a wider hem. sk: how far a full skirt underneath reaches (metres). under: it comes out from under a mantle that reaches this far below the shoulders (metres), and has no band of its own
function cape(av,add,color,w,h,pos,sk=0,fat=1,under=0){const{X:NX,Y:NY,S}=CAPE,p=[],uv=[],ix=[],RX=NX*S,RY=NY*S,back=backOf(av);
  for(let j=0;j<=RY;j++)for(let i=0;i<=RX;i++)uv.push(i/RX,j/RY);
  for(let j=0;j<RY;j++)for(let i=0;i<RX;i++){const a=j*(RX+1)+i,b=a+RX+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(uv.length/2*3),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const m=add('Spine2',new THREE.Mesh(g,grain(std(color,{roughness:.82,side:THREE.DoubleSide,envMapIntensity:.6}),1,5,.5,{uv:[w*.022,h*.011],hem:av.ch.trim,...av.ch.id==='thunraz'?{knot:1}:{}})),pos);m.frustumCulled=false;m.updateMatrixWorld(true);
  const pin=[],X0=back.arm.x*.74;for(let i=0;i<=NX;i++){const u=i/NX*2-1,x=u*X0,y=lerp(back.neck.y-.030,back.arm.y+.022,Math.abs(u)**1.4)-(under?.03:0);pin.push(m.worldToLocal(av.rest.scn.localToWorld(new THREE.Vector3(x,y,back.z(x,y)+(under?.012:-.010)))))}
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX*2-1,v=j/NY,q=pin[i],fold=Math.cos(u*PI*4.5+.6*Math.sin(v*2+u*3))*w*.10*Math.pow(v,.8);p.push(lerp(q.x,u*w*.69,v),lerp(q.y,-h,v),lerp(q.z,-w*(.35-.085*u*u),v)-fold)}
  capeSmooth(p,g.attributes.position.array);g.computeVertexNormals();
  if(!under){const band=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pin),40,1.15,8),m.material);band.castShadow=true;m.add(band);
  for(const q of[pin[0],pin[NX]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(1,1.12,1,24),std(av.ch.trim,{metalness:.75,roughness:.5}));c.rotation.x=-PI/2;c.scale.set(1.7,.8,1.7);c.position.copy(q);c.position.z-=1.3;c.castShadow=true;m.add(c)}}
  const L=[],id=(i,j)=>j*(NX+1)+i,len=(a,b)=>Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2]),tie=(a,b,k)=>L.push([a,b,len(a,b),k]);
  for(let j=1;j<=NY;j++)for(let i=0;i<=NX;i++){tie(id(i,j-1),id(i,j),1);if(i<NX){tie(id(i,j),id(i+1,j),.8);tie(id(i,j-1),id(i+1,j),.25);tie(id(i+1,j-1),id(i,j),.25)}if(i>1)tie(id(i-2,j),id(i,j),.3);if(j>1)tie(id(i,j-2),id(i,j),.35)} // the last two keep the folds and stop sharp creases
  av.extra.cape={mesh:m,base:new Float32Array(p),L,h,left:0,sk,fat,back,hem:under?back.arm.y-under:9,rest:av.rest.scn.matrixWorld.clone().invert().multiply(m.matrixWorld)}}
// the drawn cloth: a smooth surface through the simulated points
function capeSmooth(p,out){const{X:NX,Y:NY,S}=CAPE,W=NX+1,RW=NX*S+1,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let j=0;j<=NY;j++)for(let i=0;i<NX*S+1;i++){const k=Math.min(NX-1,i/S|0),t=i/S-k,o=(j*S*RW+i)*3,r=j*W;for(let e=0;e<3;e++)out[o+e]=t?cr(p[(r+Math.max(0,k-1))*3+e],p[(r+k)*3+e],p[(r+k+1)*3+e],p[(r+Math.min(NX,k+2))*3+e],t):p[(r+k)*3+e]}
  for(let j=0;j<NY*S;j++){if(j%S===0)continue;const k=j/S|0,t=j/S-k,a=Math.max(0,k-1)*S*RW*3,b=k*S*RW*3,c=(k+1)*S*RW*3,d=Math.min(NY,k+2)*S*RW*3,o=j*RW*3;for(let i=0;i<RW*3;i++)out[o+i]=cr(out[a+i],out[b+i],out[c+i],out[d+i],t)}}
const _cM=new THREE.Matrix4(),_cN=new THREE.Matrix4(),_cO=new THREE.Matrix4(),_cV=new THREE.Vector3(),_cA=new THREE.Vector3(),_cB=new THREE.Vector3(),CAPE_BODY=[['Hips','Spine2',.165],['Spine2','Neck',.15],['RightUpLeg','RightLeg',.115],['LeftUpLeg','LeftLeg',.115],['RightLeg','RightFoot',.085],['LeftLeg','LeftFoot',.085],['RightArm','RightForeArm',.07],['LeftArm','LeftForeArm',.07]];
function capeTick(av,C,dt,t){const m=C.mesh,b=C.base,W=CAPE.X+1,n=b.length/3,P=C.out||(C.out=new Float32Array(n*3));m.updateWorldMatrix(true,false);const M=m.matrixWorld,s=av.ch.scale;
  _cV.set(b[0],b[1],b[2]).applyMatrix4(M);const far=C.p&&Math.hypot(_cV.x-C.p[0],_cV.y-C.p[1],_cV.z-C.p[2])>1.1;
  if(!C.p||far){C.p=new Float32Array(n*3);_cA.set(0,0,1).transformDirection(av.wrap.matrixWorld);for(let i=0;i<n;i++)_cV.fromArray(b,i*3).applyMatrix4(M).addScaledVector(_cA,-.7*s*Math.floor(i/W)/(n/W-1)).toArray(C.p,i*3); /* starts blown back, so it falls behind the body and never in front */C.q=C.p.slice();if(!C.unit){C.unit=_cV.setFromMatrixColumn(M,1).length()}}
  if(!C.reach){C.reach=new Float32Array(n);for(let i=W;i<n;i++){const o=i*3,a=(i%W)*3;C.reach[i]=1.3*Math.hypot(b[o]-b[a],b[o+1]-b[a+1],b[o+2]-b[a+2])+.05/C.unit}}
  const p=C.p,q=C.q,k=C.unit;C.left=Math.min(C.left+dt,.05);
  // the cloth turns with the body: left behind, it would end up hanging in front of the chest
  _cA.set(0,0,1).transformDirection(av.wrap.matrixWorld);const yaw=Math.atan2(_cA.x,_cA.z),dy=Math.atan2(Math.sin(yaw-C.yaw),Math.cos(yaw-C.yaw));C.yaw=yaw;
  if(Math.abs(dy)>.002){const c=Math.cos(dy),z=Math.sin(dy),ox=av.wrap.matrixWorld.elements[12],oz=av.wrap.matrixWorld.elements[14];for(const a of[p,q])for(let i=0;i<n*3;i+=3){const x=a[i]-ox,y=a[i+2]-oz;a[i]=ox+x*c+y*z;a[i+2]=oz-x*z+y*c}}
  if(C.left>=1/75){const caps=CAPE_BODY.map(([a,c,r])=>[av.B[a].getWorldPosition(new THREE.Vector3()),av.B[c].getWorldPosition(new THREE.Vector3()),(r+(C.sk&&/Leg/.test(a)?.05:0))*s*1.06*(r>.08?C.fat:1)]);if(C.sk){const h=av.B.Hips.getWorldPosition(new THREE.Vector3()),k=av.B.LeftLeg.getWorldPosition(new THREE.Vector3()).add(av.B.RightLeg.getWorldPosition(_cA)).multiplyScalar(.5);caps.push([h,k,.17*s,C.sk*s])}const on=_cN.copy(M).invert().premultiply(C.rest),off=_cO.copy(on).invert(),Y0=C.back.y0,Y1=C.back.neck.y,fwd=_cA.setFromMatrixColumn(M,2).normalize().clone(),up=Math.abs(fwd.y)<.8;up?fwd.setY(0).normalize():fwd.set(0,0,1).transformDirection(av.wrap.matrixWorld); // where the chest points, twists of a move included
    const ox=M.elements[12],oz=M.elements[14],air=C.air||(C.air=[ox,M.elements[13],oz,0,0,0]),n60=Math.max(1,Math.round(C.left*60));for(let e=0;e<3;e++){const v=(M.elements[12+e]-air[e])/n60;air[e]=M.elements[12+e];air[3+e]=lerp(air[3+e],cl(v,-.08,.08),.3)}
    while(C.left>=1/75){C.left-=1/60;const g=-9.8/3600,wd=.0009*(1+Math.sin(t*.031)+.6*Math.sin(t*.083)),gale=C.gale?.0016+.0005*Math.sin(t*.023):0; // the menu's steady mountain wind, blowing the way the snow does
      for(let i=0;i<W;i++){_cV.fromArray(b,i*3).applyMatrix4(M).toArray(p,i*3);_cV.toArray(q,i*3)}
      for(let i=W;i<n;i++){const o=i*3,f=wd*(1+.7*Math.sin(i*.9+t*.11));for(let e=0;e<3;e++){const v=(p[o+e]-q[o+e])*.972+air[3+e]*.017;q[o+e]=p[o+e];p[o+e]+=cl(v,-.09,.09)+(e===1?g:-(e?fwd.z:fwd.x)*(f+gale*.6)+(e?0:gale*(1+.35*Math.sin(i*.35-t*.09))))}}
      for(let r=0;r<4;r++){for(const[a,c,l,w]of C.L){const A=a*3,B=c*3,x=p[B]-p[A],y=p[B+1]-p[A+1],z=p[B+2]-p[A+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6,e=(d-l*k)/d*w,ka=a<W?0:.5,kb=a<W?1:.5;p[A]+=x*e*ka;p[A+1]+=y*e*ka;p[A+2]+=z*e*ka;p[B]-=x*e*kb;p[B+1]-=y*e*kb;p[B+2]-=z*e*kb}
        if(r&1)for(let i=W;i<n;i++){const o=i*3;_cV.fromArray(p,o);if(up){const x=_cV.x-ox,z=_cV.z-oz,over=x*fwd.x+z*fwd.z-(.03+Math.max(0,Math.abs(x*fwd.z-z*fwd.x)-.2*s));if(over>0){_cV.addScaledVector(fwd,-over);q[o]-=fwd.x*over;q[o+2]-=fwd.z*over}} // never in front of the chest
          for(const[a,c,r0,r1]of caps){_cB.subVectors(c,a);const u=cl(_cA.subVectors(_cV,a).dot(_cB)/_cB.lengthSq(),0,1);_cA.copy(a).addScaledVector(_cB,u);const rr=r1?r0+(r1-r0)*u:r0,x=_cV.x-_cA.x,y=_cV.y-_cA.y,z=_cV.z-_cA.z,d=Math.sqrt(x*x+y*y+z*z);if(d<rr&&up){const k=x*fwd.x+z*fwd.z;_cV.addScaledVector(fwd,-k-Math.sqrt(Math.max(0,rr*rr-d*d+k*k)))}else if(d<rr){const back=Math.max(0,x*fwd.x+z*fwd.z)>rr*.3?-1:1,e=rr/(d||1);_cV.set(_cA.x+x*e*back,_cA.y+y*e,_cA.z+z*e)}}
          if(i<W*6){_cV.applyMatrix4(on);const k=_cV.y>Y0&&_cV.y<Y1?C.back.z(_cV.x,_cV.y)+(_cV.y>C.hem?.012:-.012):9;if(_cV.z>k)_cV.z=lerp(_cV.z,k,cl((_cV.y-Y0)/.06,0,1));_cV.applyMatrix4(off)} // on the outfit's own back
          if(_cV.y<.03){_cV.y=.03;q[o]=lerp(q[o],_cV.x,.5);q[o+2]=lerp(q[o+2],_cV.z,.5)}_cV.toArray(p,o)}}
      for(let i=W;i<n;i++){const o=i*3,a=(i%W)*3,x=p[o]-p[a],y=p[o+1]-p[a+1],z=p[o+2]-p[a+2],d=Math.sqrt(x*x+y*y+z*z),mx=C.reach[i]*k;if(d>mx){const e=mx/d;p[o]=p[a]+x*e;p[o+1]=p[a+1]+y*e;p[o+2]=p[a+2]+z*e}} // cloth gives a little, but never trails behind a fast body as a long spike
    }}
  _cM.copy(M).invert();const a=m.geometry.attributes.position;for(let i=0;i<n;i++)_cV.fromArray(p,i*3).applyMatrix4(_cM).toArray(P,i*3);capeSmooth(P,a.array);a.needsUpdate=true;m.geometry.computeVertexNormals()}
// ----- props and armour pieces: plain boxes get bevelled edges, and every metal, leather, wood and stone surface its own grain
const slabs=new Map(),bevelBox=(x,y,z)=>{const k=[x,y,z].map(v=>v.toPrecision(3)).join();if(slabs.has(k))return slabs.get(k);const b=Math.min(x,y,z)*.16,w=x/2-b,h=y/2-b,sh=new THREE.Shape();sh.moveTo(-w,-h);sh.lineTo(w,-h);sh.lineTo(w,h);sh.lineTo(-w,h);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:z-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1});g.translate(0,0,b-z/2);slabs.set(k,g);SHARED_GEO.add(g);return g};
function dress(av){const done=new Set();const one=o=>{const m=o.material;if(!o.isMesh||m.name==='kit'||Array.isArray(m)||m.type!=='MeshStandardMaterial'||m.map||!m.color.getHex()||Object.hasOwn(m,'onBeforeCompile')&&!done.has(m))return;
    if(o.geometry===BOX&&Math.min(o.scale.x,o.scale.y,o.scale.z)>0&&!o.children.length){o.geometry=bevelBox(o.scale.x,o.scale.y,o.scale.z);o.scale.set(1,1,1)}
    if(done.has(m))return;done.add(m);
    m.metalness>.45?grain(m,3,5,.5,{rough:.35,cav:.4}):grain(m,2,7,.7)};
  av.wrap.traverse(one);av.extra.weapon?.traverse(one);av.extra.fly?.tilt.traverse(one)}
// his laser: a white-hot core inside a pink sheath, from the visor to the opponent
const eyeBeamMat=()=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color('#ff2fc4')},t:{value:0},k:{value:1},L:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec3 n,v;varying float y;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;y=position.y;gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform vec3 c;uniform float t,k,L;varying vec3 n,v;varying float y;void main(){vec3 N=normalize(n+vec3(1e-5));vec3 V=normalize(v);float f=clamp(abs(dot(N,V)),0.,1.),a=y*L,w=.82+.18*sin(a*5.-t*60.)*sin(a*2.1-t*37.);float core=smoothstep(.86,.97,f),body=pow(max(f,.0001),5.);gl_FragColor=vec4((c*(body*1.5+pow(max(f,.0001),1.6)*.22)+vec3(1.,.86,.97)*core*2.6)*w*k,1.);}'});
let starTex=null;const eyeStar=()=>{if(!starTex){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.globalCompositeOperation='lighter';const blob=(rx,ry,a)=>{g.save();g.translate(128,128);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(255,235,250,${a})`);q.addColorStop(.3,`rgba(255,80,205,${a*.55})`);q.addColorStop(1,'rgba(255,20,170,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};blob(60,60,1);blob(127,7,1);blob(7,90,.8);blob(110,16,.35);starTex=new THREE.CanvasTexture(c);starTex.encoding=THREE.sRGBEncoding}
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:starTex,color:new THREE.Color(1.6,1.6,1.6),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false,fog:false}));m.visible=false;m.renderOrder=8;return m};
const _gA=new THREE.Vector3(),_gB=new THREE.Vector3();
function glintTick(f,av,t){const e=av.extra,p=game?.proj?.find(p=>p.o===f&&p.eye&&p.delay<=0),m=e.beam;m.visible=!!p&&!XR;e.beamHit=null;const ck=f.state==='ult'&&game?.cine?.f===f?1-game.cine.t/80:0;e.eye.getWorldPosition(_gA);
  e.star.visible=ck>.02&&!XR;if(ck){e.star.position.copy(av.wrap.worldToLocal(_gB.copy(_gA)));e.star.scale.setScalar((.35+1.5*ck*ck)*(.92+.08*Math.sin(t*1.3)))}if(!m.visible)return;
  const foe=farthest(f),fx=foe.x,ahead=(fx-f.x)*f.dir>30,ty=cl(foe.y-118*foe.ch.scale,p.y-45,p.y+45),solo=game.F.length<3&&ahead&&foe.state!=='down'&&Math.abs(foe.y-118*foe.ch.scale-p.y)<100,D=Math.max(120,Math.abs(fx-f.x));
  _gB.set(wx(f.x+f.dir*D),wy(ty),0).sub(_gA);if(!solo)_gB.multiplyScalar(30/Math.max(.5,_gB.length()));_gB.add(_gA);if(solo)e.beamHit=[sx(_gB.x),sy(_gB.y)];
  av.wrap.worldToLocal(_gA);av.wrap.worldToLocal(_gB);m.position.copy(_gA);_gB.sub(_gA);const L=_gB.length(),r=.105*Math.min(1,p.life/9)*(.92+.12*Math.sin(t*1.7));m.scale.set(r,L,r);m.quaternion.setFromUnitVectors(UP,_gB.divideScalar(L));m.material.uniforms.t.value=t/60;m.material.uniforms.L.value=L}
const BUILD={
 glint(av,{add}){const e=av.extra;
  // wraparound glasses: angular black frame, pink lenses, arms back to the ears
  const frame=std('#0c0b0e',{metalness:.55,roughness:.28}),lens=new THREE.MeshPhysicalMaterial({color:'#7a0a58',emissive:'#f0189c',emissiveIntensity:.2,roughness:.08,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.2});av.glows.push([lens,.2]);
  const O=[[.75,1.35],[3,2.05],[7,1.75],[7.5,.7],[6.6,-1.35],[3.2,-2.35],[1.5,-1.9]],I=[[1.25,.95],[3.05,1.5],[6.65,1.25],[6.9,.6],[6.15,-.95],[3.25,-1.8],[1.85,-1.45]],dense=(q,sd)=>q.flatMap((a,i)=>{const b=q[(i+1)%q.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5));return Array.from({length:n},(_,k)=>new THREE.Vector2(sd*(a[0]+(b[0]-a[0])*k/n),1.14*(a[1]+(b[1]-a[1])*k/n)))});
  const wrapG=g=>{const a=g.attributes.position,R=8.4;for(let i=0;i<a.count;i++){const th=a.getX(i)/R,z=a.getZ(i);a.setX(i,(R+z)*Math.sin(th));a.setZ(i,(R+z)*Math.cos(th)-R)}g.computeVertexNormals();return g};
  for(const sd of[-1,1]){const sh=new THREE.Shape(dense(O,sd));sh.holes.push(new THREE.Path(dense(I,sd)));
    add('Head',new THREE.Mesh(wrapG(new THREE.ExtrudeGeometry(sh,{depth:.75,bevelEnabled:true,bevelThickness:.14,bevelSize:.12,bevelSegments:2})),frame),[0,10.1,12.1]);
    const L=new THREE.Mesh(wrapG(new THREE.ExtrudeGeometry(new THREE.Shape(dense(I.map(([x,y])=>[x+(x<4?-.12:.12),y*1.06]),sd)),{depth:.3,bevelEnabled:false})),lens);add('Head',L,[0,10.1,12.35]);
    add('Head',new THREE.Mesh(BOX,frame),[sd*7.35,10.7,4.6],[.45,.85,11.2])}
  add('Head',new THREE.Mesh(BOX,frame),[0,10.7,12.75],[1.9,.5,.7]);
  const eye=new THREE.Object3D();add('Head',eye,[0,10.1,13.4]);e.eye=eye;
  const hard=std('#232128',{metalness:.1,roughness:.55});add('Hips',new THREE.Mesh(new THREE.OctahedronGeometry(1),hard),[0,7.5,15],[5.6,3.3,.9]); // diamond buckle and pouches
  for(const sd of[-1,1])add('Hips',new THREE.Mesh(BOX,hard),[sd*11,7.5,10.6],[4,4.6,2.6],[0,sd*.75,0]);
  const g=new THREE.CylinderGeometry(1,1,1,20,1,true);g.translate(0,.5,0);e.beam=new THREE.Mesh(g,eyeBeamMat());e.beam.visible=false;e.beam.frustumCulled=false;e.beam.renderOrder=7;av.wrap.add(e.beam);av.wrap.add(e.star=eyeStar())},
 lucy(av){av.extra.field=lucyField()},
 dt(av){av.extra.weapon=kitProp(av)},
 chris(av){av.extra.weapon=kitProp(av);av.extra.tipY=1.25},
 volkar(av,{add}){cape(av,add,'#152f6b',54,120,[0,12,-4],.2);av.extra.weapon=kitProp(av)},
 kade(av,{both,glow,bp}){const core=glow(av.ch.accent,2.6),halo=new THREE.MeshBasicMaterial({color:av.ch.accent,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false}),dark=std('#2c3642',{metalness:.8,roughness:.42});
  // a plasma blade springs from an emitter on the back of each bracer and runs clear over the knuckles
  const blade=(w,l,d)=>{const P=[],I=[],S=[[0,.7],[.05,1],[.74,.8],[.9,.46],[1,0]];S.forEach(([y,k],i)=>{P.push(-w*k,y*l,0,0,y*l,d*k,w*k,y*l,0,0,y*l,-d*k);if(i)for(let q=0;q<4;q++){const a=(i-1)*4+q,b=(i-1)*4+(q+1)%4;I.push(a,a+4,b,b,a+4,b+4)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const f=g.toNonIndexed();f.computeVertexNormals();return f},inner=blade(.0125,.45,.004),outer=blade(.024,.475,.009);
  both(s=>{const a=bp(s+'ForeArm'),y=bp(s+'Hand').sub(a),L=y.length();y.normalize();const z=UP.clone().addScaledVector(y,-UP.dot(y)).normalize(),g=new THREE.Group();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y,z),y,z));g.position.copy(a).addScaledVector(y,L*.97).addScaledVector(z,.062);
    const e=new THREE.Mesh(BOX,dark);e.scale.set(.058,.10,.022);e.position.y=-.03;e.castShadow=true;g.add(e,new THREE.Mesh(inner,core),new THREE.Mesh(outer,halo));av.B[s+'ForeArm'].attach(g)})},
 ravenna(av,{add}){cape(av,add,'#1c1026',44,95,[0,14,-4],.29)},
 viridia(av,{add}){cape(av,add,'#0b1a12',40,82,[0,14,-4],.27)},
 mayavi(av,{add}){cape(av,add,'#0d3a22',46,100,[0,14,-4],.27,1.1)},
 dhamaka(av,{add}){cape(av,add,'#7d8088',58,134,[0,14,-4],.3,1.3);av.extra.weapon=kitProp(av)},
 pole(av){const e=av.extra,scn=av.rest.scn,dark=std('#4a494f',{metalness:.8,roughness:.38});
  // fingers: a block on every finger bone, so they curl and open with the hand
  const at=b=>scn.worldToLocal(b.getWorldPosition(new THREE.Vector3()));e.tips=[];e.fingers=[];
  for(const s of['l','r'])for(const n of['thumb','index','middle','ring','pinky']){for(let i=1;i<4;i++){const b=av.bones[`${n}_0${i}_${s}`],p=at(b),c=i<3?at(av.bones[`${n}_0${i+1}_${s}`]):p.clone().multiplyScalar(2).sub(at(av.bones[`${n}_02_${s}`])),L=c.distanceTo(p),o=new THREE.Mesh(BOX,dark);e.fingers.push([b,b.quaternion.clone()]);
      o.position.lerpVectors(p,c,.5);o.quaternion.setFromUnitVectors(UP,c.clone().sub(p).normalize());o.scale.set(n==='thumb'?.03:.036,L*.96,n==='thumb'?.03:.0225);o.castShadow=true;scn.add(o);o.updateMatrixWorld(true);b.attach(o);
      if(i===3){const t=new THREE.Object3D();t.position.copy(c);scn.add(t);t.updateMatrixWorld(true);b.attach(t);e.tips.push(t)}}}
  for(const s of['l','r'])av.bones['hand_'+s].scale.setScalar(1.35);av.wrap.add(e.arcs=arcMesh());},
 thunraz(av,{add}){cape(av,add,'#6a0a17',58,108,[0,14,-4],0,1.15);av.extra.weapon=kitProp(av)}, // red cloak with a knotted border
 mohan(av,{add}){const sh=kitProp(av),g=new THREE.Group();sh.scale.setScalar(100);g.add(sh);av.extra.shield=add('LeftForeArm',g,[12,4.5,0]);
  const tilt=new THREE.Group(),spin=new THREE.Group(),fly=g.clone();fly.position.set(0,0,0);fly.rotation.set(0,0,0);fly.scale.set(1,1,1);spin.add(fly);tilt.add(spin);tilt.visible=false;av.extra.fly={tilt,spin}},
 ember(av,{add}){cape(av,add,'#8a1a14',40,78,[0,14,-4],.29)}};

// ----- animation: pick a clip for the fighter's state and crossfade to it
function act(av,name,twin){const k=twin?name+'#2':name;return av.acts[k]||(av.acts[k]=av.mixer.clipAction(twin?av.clips[name].clone():av.clips[name]))}
function playClip(av,name,o={}){
  const cur=av.cur,restart=o.key!==undefined&&o.key!==av.key;
  if(cur&&cur.name===name&&!restart){cur.a.timeScale=o.time!==undefined?0:o.ts??1;if(o.time!==undefined)cur.a.time=o.time;return}
  const prim=act(av,name),a=cur&&cur.a===prim?act(av,name,1):prim;
  a.reset();a.setLoop(o.once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!o.once;a.timeScale=o.ts??1;if(o.at)a.time=o.at;if(o.time!==undefined){a.timeScale=0;a.time=o.time}a.setEffectiveWeight(1);a.play();
  if(cur&&cur.a!==a)a.crossFadeFrom(cur.a,o.fade??.12,false);
  av.cur={name,a};av.key=o.key}
// ----- AAA-style motion layer (render side only: never touches the simulation, so online play stays in sync)
const dk=(k,dt)=>1-Math.pow(1-k,Math.min(dt,.1)*60); // a per-frame blend factor that feels the same at 60, 120 or 144 Hz
const easeOut=u=>1-(1-u)**3,easeInOut=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2;
// Attacks are posed from the move's own frame data: a slow coiling wind-up that holds at the peak, the contact pose on the
// exact frame the hit box comes out (a snap, like the smear frames in 2D fighters), a short follow-through, then settle.
// Because it reads the move timer, the pose also freezes on contact during hit-stop.
// how far the swing has come before the hit, 0 to 1
const windUp=(t,s)=>{const l=Math.min(3,s*.45),w=s-l;return t<w?.76*easeInOut(t/w):.76+.24*((t-w)/l)**1.5};
// a spinning kick turns most of the way within a blink of its clip: on the way to the blow the body moves in even steps, whatever the clip's own rhythm
const EVEN=[['pelvis',3],['spine_02',1.5],['thigh_l',1.5],['thigh_r',1.5],['calf_l',1],['calf_r',1],['upperarm_l',1],['upperarm_r',1]];
function evenly(clip,a,b,u){const C=clip.even||(clip.even={}),k=a+'_'+b,N=24;let T=C[k];
  if(!T){const I=EVEN.map(([n,w])=>[clip.tracks.find(t=>t.name===n+'.quaternion')?.createInterpolant(),w]).filter(i=>i[0]);T=C[k]=[0];let p;for(let i=0;i<=N;i++){const q=I.map(([o])=>[...o.evaluate(a+(b-a)*i/N)]);if(p)T.push(T[i-1]+I.reduce((s,[,w],j)=>s+w*Math.acos(Math.min(1,Math.abs(q[j].reduce((x,v,e)=>x+v*p[j][e],0)))),.03));p=q}}
  const g=u*T[N];let i=1;while(i<N&&T[i]<g)i++;return a+(b-a)*lerp(u,(i-1+(g-T[i-1])/(T[i]-T[i-1]))/N,.75)}
// where the body starts to come round: a spin is shown from there on, and not only its last quarter
function spinFrom(clip,a){if(clip.spin===undefined){const o=clip.tracks.find(t=>t.name==='pelvis.quaternion').createInterpolant(),q=[...o.evaluate(0)];while(a>0&&Math.acos(Math.min(1,Math.abs(o.evaluate(a).reduce((s,v,i)=>s+v*q[i],0))))>.2)a-=1/60;clip.spin=Math.max(0,a)}return clip.spin}
function mxTime(f,av,M){const m=f.mv,t=f.mt+(av.frac||0);
  if(t<m.s){const c=av.clips['MX_'+m.mx];return evenly(c,/spin|hurricane/.test(m.mx)?spinFrom(c,M.start):M.start,M.imp,windUp(t,m.s))}
  if(t<m.s+m.a)return M.imp+(M.end-M.imp)*.15*easeOut((t-m.s)/m.a);
  return M.imp+(M.end-M.imp)*(.15+.85*easeOut(Math.min(1,(t-m.s-m.a)/Math.max(1,m.r))))}
function attackTime(f,av){const m=f.mv,D=av.clips[m.clip].duration,imp=Math.min(IMPACT[m.clip]??D*.4,D*.9),t=f.mt+(av.frac||0),H=m.two&&SWINGS.hits[m.clip];
  if(SWINGS.impact[m.clip]&&t<m.s){const l=Math.min(5,m.s*.45),w=m.s-l;return imp*(t<w?.62*easeInOut(t/w):.62+.38*((t-w)/l)**1.6)} // wind up, then the blade gathers speed and arrives exactly with the hit
  if(H&&t>=m.s){for(let i=0;i<m.two.length&&i<H.length-1;i++){const a=m.s+(m.two[i-1]||0),b=m.s+m.two[i];if(t<b)return lerp(H[i],H[i+1],(t-a)/(b-a))}const h=H[Math.min(m.two.length,H.length-1)],e=m.s+m.two[m.two.length-1];return h+(D-h)*easeOut(Math.min(1,(t-e)/Math.max(1,m.s+m.a+m.r-e)))} // every blow of a flurry lands on its own frame
  if(t<m.s)return evenly(av.clips[m.clip],0,imp,windUp(t,m.s));
  if(t<m.s+m.a)return imp+(D-imp)*.2*easeOut((t-m.s)/m.a);
  return imp+(D-imp)*(.2+.8*easeOut(Math.min(1,(t-m.s-m.a)/Math.max(1,m.r))))}
// one damped spring; underdamped, so a body overshoots a little and settles instead of easing like a UI element
function spring(s,target,k,c,dt){const n=Math.ceil(dt/.008);for(let i=0;i<n;i++){const h=dt/n;s.v+=((target-s.x)*k-s.v*c)*h;s.x+=s.v*h}return s.x}
// a glowing smear ribbon behind whichever limb (or weapon tip) is moving fastest while a blow is in its fast part
const TRAIL_N=12,_tA=new THREE.Vector3(),_tB=new THREE.Vector3();
const TRAIL_S=TRAIL_N*4;
function makeTrail(color){const g=new THREE.BufferGeometry(),pos=new Float32Array(TRAIL_S*6),al=new Float32Array(TRAIL_S*2),side=new Float32Array(TRAIL_S*2).map((v,i)=>1-i%2),idx=[];
  for(let i=0;i<TRAIL_S-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);
  g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('a',new THREE.BufferAttribute(al,1).setUsage(THREE.DynamicDrawUsage));g.setAttribute('sd',new THREE.BufferAttribute(side,1));
  const mat=new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(color)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    vertexShader:'attribute float a,sd;varying float vA,vS;void main(){vA=a;vS=sd;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 c;varying float vA,vS;void main(){float A=clamp(vA,0.,1.),S=clamp(vS,0.,1.),e=smoothstep(.72,.97,S)*(1.-smoothstep(.985,1.,S)),body=S*S*(.55+.45*sin(S*46.+sin(S*17.)*3.)*.5);gl_FragColor=vec4(mix(c,vec3(1.),.35+.5*e)*(.7+e*2.2*A),(body*.38+e*.8)*A);}'});
  const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=5;return{mesh,pts:[],pos,al,g,end:null}}
// the ends a blow can be thrown with: [tip bone, bone the ribbon reaches back toward]
const LIMBS=[['RightHand','RightForeArm'],['LeftHand','LeftForeArm'],['RightFoot','RightLeg'],['LeftFoot','LeftLeg']];
function limbEnds(av,i,tip,base){if(i===4){const w=av.extra.weapon,y=av.extra.tipY||.47;tip.set(0,y,0).applyMatrix4(w.matrixWorld);base.set(0,y*.35,0).applyMatrix4(w.matrixWorld);return}
  av.B[LIMBS[i][0]].getWorldPosition(tip);av.B[LIMBS[i][1]].getWorldPosition(base);base.lerp(tip,.02)}
function updTrail(f,av,dt){const T=av.trail||(av.trail=makeTrail(f.ch.accent));if(!T.mesh.parent)scene.add(T.mesh);
  const m=f.mv,swing=f.state==='attack'&&m&&!m.proj&&f.mt>=m.s-4&&f.mt<m.s+m.a+3,n=av.extra.weapon?5:4;
  if(dt>0){ // frozen frames (hit-stop) keep the smear on screen, which is exactly the look we want
    if(swing&&T.mv!==f.mvId){T.mv=f.mvId;T.end=null;T.h=Array.from({length:n},()=>[]);T.dist=new Array(n).fill(0);T.pts=[]}
    if(swing&&T.h){ // every limb keeps a short history; the one that travelled furthest by the contact frame is the striking end
      for(let i=0;i<n;i++){limbEnds(av,i,_tA,_tB);const h=T.h[i];if(h.length)T.dist[i]+=_tA.distanceTo(h[0][0])*(i===4?1.6:1);h.unshift([_tA.clone(),_tB.clone()]);if(h.length>TRAIL_N)h.pop()}
      if(T.end===null&&f.mt>=m.s){let bi=0;for(let i=1;i<n;i++)if(T.dist[i]>T.dist[bi])bi=i;T.end=bi}
      T.pts=T.end===null?[]:T.h[T.end]}
    else{if(T.h&&!swing)T.h=null;if(T.pts.length)T.pts.pop()}}
  const N=T.pts.length;T.mesh.visible=N>1;if(N<2)return;
  for(let i=0;i<TRAIL_S;i++){const u=i/(TRAIL_S-1)*(N-1),j=Math.min(N-2,u|0),q=u-j,A=T.pts[Math.max(0,j-1)],B=T.pts[j],C=T.pts[j+1],D=T.pts[Math.min(N-1,j+2)],k=(1-i/(TRAIL_S-1))**1.4;
    for(let e=0;e<2;e++)for(const[a,x]of[[0,'x'],[1,'y'],[2,'z']])T.pos[i*6+e*3+a]=.5*(2*B[e][x]+(C[e][x]-A[e][x])*q+(2*A[e][x]-5*B[e][x]+4*C[e][x]-D[e][x])*q*q+(3*B[e][x]-A[e][x]-3*C[e][x]+D[e][x])*q*q*q);T.al[i*2]=T.al[i*2+1]=k}
  T.g.attributes.position.needsUpdate=true;T.g.attributes.a.needsUpdate=true}
// springs that give the body weight: lean into movement, recoil from hits (scaled by how hard), push off blocks, drive
// through a connecting blow, squash on landing and stretch on take-off, plus the head tracking the opponent
function bodyLayer(f,av,dt){const S=av.sp||(av.sp={lean:{x:0,v:0},hit:{x:0,v:0},tw:{x:0,v:0},sq:{x:0,v:0},look:0}),c=f.ch,m=f.mv;
  if(f.hurtId!==av.lastHurt){av.lastHurt=f.hurtId;if(f.hurtId){const hard=f.hurtK==='big'?1.5:1,air=f.vy<0?1.3:1;S.hit.v+=11*hard*air*({gut:-.6,back:-.4,leg:-.2,air:.3}[f.hurtK]??.7)*(f.state==='down'?0:1);S.tw.v+=(f.hurtId%2?1:-1)*(f.state==='hurt'?4:0)*hard}}
  if(f.state==='block'&&(f.lock||0)>(av.lastLock||0))S.hit.v+=4.5;av.lastLock=f.lock||0;
  if(f.state==='attack'&&f.hitDone&&av.hitMv!==f.mvId){av.hitMv=f.mvId;S.lean.v+=2.5}
  if(f.landId!==av.lastLand){if(av.lastLand!==undefined)S.sq.v-=3.2;av.lastLand=f.landId}
  if(!f.ground&&av.wasGround&&f.vy<0)S.sq.v+=2.6;av.wasGround=f.ground;
  if(dt>0){const ax=(f.vx-(av.pvx??f.vx))*f.dir;av.pvx=f.vx;S.lean.v+=cl(ax,-8,8)*.35} // speeding up throws the chest forward, braking rocks it back
  const fwd=Math.sign(f.vx)===f.dir,mov=Math.abs(f.vx)/(c.spd||4);
  let lt=0;switch(f.state){
    case'walk':lt=fwd?.05*Math.min(1.4,mov):-.05;break;case'block':lt=-.04;break;
    case'jump':lt=cl(f.vy/40,-.12,.12);break;case'hurt':case'down':lt=0;break;
    case'attack':if(m)lt=f.mt<m.s?-.06*(f.mt/m.s):m.lean?f.mt<m.s+m.a+4?.06:.02:0;break;
    case'idle':lt=Math.sin(f.t*.031+c.id.length)*.012;break} // a faint weight shift so the guard is never a statue
  if(f.state==='daze'){const w=Math.sin(f.t*.07),b=av.B;b.Spine.rotateX(.2+w*.05);b.Spine1.rotateX(.14);b.Spine1.rotateZ(w*.09);b.Neck.rotateX(.25);b.Head.rotateX(.28);b.Head.rotateZ(w*.16);for(const s of['Left','Right']){b[s+'Arm'].rotateX(.1);b[s+'ForeArm'].rotateX(.25)}} // out on their feet
  const lean=cl(spring(S.lean,lt,120,13,dt),-.15,.15),hit=spring(S.hit,0,170,11,dt),tw=spring(S.tw,0,150,10,dt),sq=cl(spring(S.sq,0,260,14,dt),-.2,.15);
  const B=av.B;B.Spine.rotateX(lean*.55-hit*.32);B.Spine1.rotateX(lean*.3-hit*.22);B.Spine2.rotateX(lean*.2-hit*.2);B.Spine1.rotateY(tw*.18);B.Neck.rotateX(-hit*.35);
  // head tracks the nearest opponent (mostly up/down: the body already faces them); off while being hit or doing a special pose
  const o=game?.F?.length>1&&other(f),calm=o&&['idle','walk','block','crouch','jump'].includes(f.state);
  const want=calm?cl(Math.atan2((f.y-o.y)/100,Math.max(.6,Math.abs(o.x-f.x)/100)),-.45,.4):0;S.look=lerp(S.look,want,dk(.12,dt));B.Head.rotateX(-S.look*.7);B.Neck.rotateX(-S.look*.3);
  {const m=f.dir<0?-1:1;if(av.ms&&av.ms!==m)tradeSides(av);av.ms=m}
  av.inner.scale.set(av.ms/Math.sqrt(1+sq),1+sq,1/Math.sqrt(1+sq)) // volume-preserving squash and stretch; mirrored when facing left so both fighters' side-on stance opens toward the camera
  ;av.inner.position.x=game?.hitstop>0&&f.state==='hurt'&&hit>.15?((game.hitstop&1)?1:-1)*.028*c.scale:0} // the classic victim shake while the hit freezes
const broke=f=>f.brk<=f.t&&f.t-f.brk<24; // just tore out of a grab
// a fall runs through: when the body is suddenly driven down, its pose follows over a few frames instead of jumping there
const fallAt=(f,key,t)=>{const v=f.av;v.fT=v.fK===key&&v.fT<t?Math.min(t,v.fT+.055):t;v.fK=key;return v.fT};
function animFor(f){if(f.calm)return[f.calm[0],{fade:.2}];const c=f.ch,m=f.mv,stance=['MX_fight_idle',{fade:.2}];
  switch(f.state){
  case'walk':if(walksOff(f))return['Walk_Loop',{ts:cl(Math.abs(f.vx)/2.2,.6,1.5),fade:.25}];return[Math.sign(f.vx)===f.dir?'MX_step_fwd':'MX_step_back',{ts:game?.phase==='fatal'?cl(Math.abs(f.vx)/4.4,.6,1.5):c.spd/4.4,fade:.15}];
  case'run':return['Run_Loop',{ts:cl(Math.abs(f.vx)*.6/(RUN_PACE*c.scale),.5,1.5),fade:.14}];
  case'crouch':return f.lowGuard?['MX_block_low',{once:1,ts:1.6,fade:.08}]:['MX_crouch_idle',{fade:.1}];
  case'block':{const p=parry(f);if(p)return p}if(Math.abs(f.vx)>.5)return['MX_step_back',{ts:c.spd/6,fade:.15}];break;
  case'jump':return f.vy<-5?['NinjaJump_Start',{once:1,ts:1.6,key:'j'+(f.djump||0)}]:['NinjaJump_Idle_Loop',{}];
  case'idle':if(broke(f))return['RE_break',{once:1,time:Math.max(0,f.t-f.brk+(f.av.frac||0))/60,key:'b'+f.brk,fade:.03}];if(f.landT>0)return['NinjaJump_Land',{once:1,ts:2.6,key:'l'+f.landId,fade:.05}];break;
  case'hurt':{const v=f.av,K=f.hurtK||'head',key='h'+f.hurtId,fr=v.frac||0;if(v.hId!==f.hurtId||f.stun>v.hS){v.hId=f.hurtId;v.hS=f.stun}
    if(K==='air'&&!f.ground)return['RE_air',{once:1,time:f.vy<0?cl(.5+f.vy/32,0,.5):cl(Math.max(.5+f.vy/32,1-(G-f.y)/100),.5,1),key:'air',fade:.05}]; // turns over with its own flight, feet back under it before it lands
    const e=v.hS-f.stun+(f.stun<v.hS?fr:0),n=cl(v.hS,14,70);return['RE_'+(K==='air'?'up':K==='head'||K==='big'?K+((f.hurtId|0)%2+1):K),{once:1,time:e<5?.09*e/5:lerp(.09,.6,cl((e-5)/(n-5),0,1)),key,fade:.03}]}
  case'down':{const K=f.lay===f.downId?'back':f.downK||'back',fl=SWINGS.floor,t=f.ground&&f.vy>=0?fl+(DOWN_T-f.downT+(f.av.frac||0))/60:fl*cl((f.vy+6)/12,0,1);return['FALL_'+K+(K==='front'?'':'_'+riseOf(c)),{once:1,time:fallAt(f,'d'+f.downId,f.lay===f.downId?Math.max(t,.4):t),key:'d'+f.downId,fade:f.lay===f.downId?.01:.04}]} // the back meets the floor on the frame the fall ends; until they rise off the ground (the freeze on the blow) it is the start of the fall
  case'ko':{const S=f.pi===game?.fv&&finS(game);if(S&&S.e!=='flat'&&finKeep(S))return finLie(S)?['MX_ko',{once:1,at:f.av.clips.MX_ko.duration-.02,key:'lie',fade:.4}]:['MX_ko',{once:1,ts:1.25,at:.8,key:'let',fade:.12}]} // let go of: the legs give way at once, no stagger first
   if(f.pi!==game?.fv){const K=f.lay===-1?'back':f.downK||'back',fl=SWINGS.floor,t=f.ground?Math.min(.68,fl+(f.koT+(f.av.frac||0))/60):fl*cl((f.vy+11)/22,0,1);return['FALL_'+K+(K==='front'?'':'_'+riseOf(c)),{once:1,time:fallAt(f,'k'+(f.hurtId||0),f.lay===-1?Math.max(t,.4):t),key:'k'+(f.hurtId||0),fade:.04}]} // knocked out: thrown, down, and stays down
    if(f.lay===-1)return['MX_knockdown',{once:1,ts:.8,at:LAY,key:'kl',fade:.01}];return['MX_ko',{once:1,ts:1.1,fade:.08}];
  case'ult':if(c.ult==='smash'||c.ult==='prism'||c.ult==='field')return['MX_fight_idle',{fade:.15}];
    return f.mt<20?['Spell_Simple_Enter',{once:1}]:['Spell_Simple_Idle_Loop',{}];
  case'daze':return['MX_fight_idle',{ts:.55,fade:.25}];
  case'doom':if(f.fp==='sig')return[HOLD[c.id][0],{fade:.25}];return f.mt<30?['Spell_Simple_Enter',{once:1}]:['Spell_Simple_Idle_Loop',{}];
  case'throw':if(grabOf(f)==='knee'){const t=f.mt+(f.av.frac||0),K=MX_META[c.body+'MX_knee'],E=MX_META[c.body+'MX_kick_front'],i=t<KNEES[0]?0:1,p=KNEES[i],q=p-(i?9:7);
      if(t>=KNEES[1]+4){const k=(t-KNEES[1]-4)/(THROW_AT-KNEES[1]-4);return['MX_kick_front',{once:1,time:k<1?lerp(E.start,E.imp,k*k):lerp(E.imp,E.end,Math.min(1,(t-THROW_AT)/(THROW_END-THROW_AT))),key:'t3'+f.mvId,fade:.07}]}
      return['MX_knee',{once:1,time:t<=q?K.start:t<=p?lerp(K.start,K.imp,(t-q)/(p-q)):lerp(K.imp,K.start,cl((t-p)/5,0,1)),key:'t1'+f.mvId,fade:.08}]}
    return['MX_fight_idle',{fade:.08}];
  case'grabbed':{const a=game.F[f.thrA],t=a.mt+(a.av?.frac||0);if(grabOf(a)==='slam')return['MX_knockdown',{once:1,time:LAY*easeInOut(cl((t-10)/13,0,1)),key:'held',fade:.08}];return['MX_fight_idle',{fade:.08}]}
  case'held':return['MX_launched',{once:1,time:.3,key:'held',fade:.2}];
  case'win':{const w=actOf(f);if(w)return w.clip}return[HOLD[c.id][0],{fade:.3}]; // a round won, and the moment after a finisher: their own stance, not the same cheer for everybody
  case'attack':if(m.leap)return['MX_fight_idle',{fade:.08}];if(m.roll&&!m.mx)return['Roll',{once:1,time:f.av.clips.Roll.duration*lerp(.80,.03,cl((f.mt+(f.av.frac||0))/(m.s+m.r-2),0,1)),key:'a'+f.mvId,fade:.06}];if(m.roll&&m.mx)return['MX_'+m.mx,{once:1,time:(f.mt+(f.av.frac||0))/(m.s+m.r)*(f.av.clips['MX_'+m.mx].duration-.01),key:'a'+f.mvId,fade:.06}];if(m.mx)return['MX_'+m.mx,{once:1,time:mxTime(f,f.av,MX_META[c.body+'MX_'+m.mx]),key:'a'+f.mvId,fade:.06}];
    if(m.clip)return[m.clip,{once:1,time:attackTime(f,f.av),key:'a'+f.mvId,fade:.05}];return[m.air?'NinjaJump_Idle_Loop':'MX_fight_idle',{fade:.08}]} // the dive stomp, and moves posed by hand
  return stance}
// a blocked blow is knocked aside with one arm, then the guard closes again
function parry(f){if(!(f.lock>0)||f.lowGuard||f.state!=='block')return null;const t=10-f.lock+(f.av.frac||0),n='MX_os_blockhigh'+(Math.round(f.guard??100)%2?'2':''),M=MX_META[f.ch.body+n];if(!M||t<0)return null;return[n,{once:1,time:t<2?lerp(M.start,M.imp,.55+.45*t/2):lerp(M.imp,M.end,easeInOut(cl((t-3)/7,0,1))),key:n,fade:.04}]}
// angle from Jamuni's shoulder down (or up) to the opponent's chest, in screen terms
function prismAim(f){const o=farthest(f);if(!o)return 0;return cl(Math.atan2((o.y-95*o.ch.scale)-(f.y-130*f.ch.scale),Math.max(260,Math.abs(o.x-f.x))),-.22,.22)}
// how each champion stands ready: right arm, right forearm, left arm, left forearm, lean, legs (deep, wide, mid, tall), breaths per second and how much they move. Laid over the guard clip; the feet stay on the floor
const LEGS={deep:{RightUpLeg:[-.19,-.92,-.34],RightLeg:[-.04,-.88,-.47],LeftUpLeg:[.01,-.82,.57],LeftLeg:[.06,-1,.04]},wide:{RightUpLeg:[-.22,-.97,-.14],RightLeg:[.06,-.91,-.41],LeftUpLeg:[0,-.88,.48],LeftLeg:[.04,-1,-.01]},mid:{RightUpLeg:[-.18,-.98,-.1],RightLeg:[.07,-.93,-.35],LeftUpLeg:[-.02,-.91,.41],LeftLeg:[.02,-1,-.05]},tall:{RightUpLeg:[-.14,-.99,-.05],RightLeg:[.07,-.96,-.26],LeftUpLeg:[-.02,-.95,.3],LeftLeg:[0,-1,-.06]}};
const READY={
 volkar:[[-.25,-.75,.6],[.5,.02,.86],[.35,-.45,.8],[0,.2,1],.06,'wide',.32,1],
 kade:[[-.7,-.55,-.2],[-.35,.15,.9],[.4,-.4,.8],[.12,.55,.8],.3,'deep',.62,1.5],
 ravenna:[[-.75,-.15,-.45],[-.3,.85,.25],[.22,-.2,1],[.05,.2,1],.1,'deep',.38,1.2],
 bulwark:[[-.78,-.62,.12],[-.3,-.3,.9],[.78,-.62,.2],[.3,-.25,.92],.26,'wide',.22,1.4],
 chris:[[-.4,-.82,.3],[-.05,.22,1],[.6,-.74,.12],[.12,.12,1],-.03,'tall',.3,.8],
 dt:[[-.35,-.62,.7],[.62,-.02,.78],[.6,-.62,.35],[-.15,.1,1],.05,'wide',.28,1.3],
 ember:[[-.5,-.75,.2],[-.4,.5,.8],[.45,-.6,.6],[.2,.45,.88],-.02,'tall',.36,1],
 viridia:[[-.55,-.25,.6],[-.12,.92,.3],[.35,-.6,.7],[.1,-.1,1],.08,'tall',.34,1.5],
 kestrel:[[-.28,-.68,.62],[.08,.6,.8],[.24,-.5,.85],[0,.5,.87],.14,'mid',.5,.8],
 skein:[[-.9,-.12,-.3],[-.45,.75,.5],[.25,-.75,.6],[.05,-.45,.9],.46,'deep',.55,1.2],
 thunraz:[[-.52,-.75,.25],[-.12,-.25,.95],[.5,-.72,.3],[.1,.15,1],0,'wide',.26,1],
 mohan:[[-.55,-.75,-.15],[-.2,.25,.95],[.35,-.45,.82],[-.4,.78,.48],.06,'mid',.3,.8],
 brakka:[[-.82,-.52,.2],[-.35,-.1,.95],[.8,-.5,.35],[.3,0,.95],.42,'wide',.42,1.8],
 abra:[[-.45,-.8,.2],[.02,.35,.95],[.35,-.3,.9],[0,.4,.92],.02,'tall',.33,1.1],
 dhamaka:[[-.7,-.4,.35],[-.2,.72,.6],[.8,-.6,-.1],[-.55,-.45,.6],-.06,'tall',.4,1.2],
 onyx:[[-.55,-.5,.55],[-.12,.35,.93],[.42,-.62,.62],[.1,-.05,1],.34,'deep',.44,1.1],
 mayavi:[[-.5,-.72,.3],[-.28,.72,.6],[.62,-.72,.08],[.3,-.3,.9],-.05,'tall',.27,.9],
 jamuni:[[-.62,-.8,0],[-.25,-.4,.88],[.45,-.6,.62],[.05,.4,.92],-.02,'wide',.22,.8],
 glint:[[-.32,-.85,.35],[.22,.85,.45],[.3,-.58,.7],[-.08,.75,.65],.16,'mid',.75,1.6],
 pole:[[-.55,-.85,.02],[-.1,.12,1],[.55,-.8,.15],[.1,.2,.98],0,'wide',.2,.5],
 lucy:[[-.35,-.6,.6],[-.05,.5,.86],[.5,-.52,.5],[.28,.78,.55],.04,'tall',.42,1.3],
 clawman:[[-.72,-.32,.35],[-.3,.6,.75],[.45,-.58,.62],[.12,.12,1],.28,'deep',.48,1.5],
 pandaman:[[-.55,-.72,-.3],[-.12,.4,.9],[.25,-.15,1],[.05,.3,.95],.05,'deep',.3,.8],
 yellowman:[[-.75,-.48,-.1],[-.25,.6,.75],[.32,-.62,.7],[.1,-.05,1],.26,'deep',.6,1.7]};
function readyPose(f,walk){const R=READY[f.ch.id];if(!R)return P3.none;const[ra,rf,la,lf,ln,legs,hz,k]=R,t=(f.t+(f.av.frac||0))/60*6.2832*hz+f.ch.id.length,a=Math.sin(t)*.045*k,b=Math.sin(t*.5+1)*.05*k,up=(v,d,x)=>[v[0]+x,v[1]+d,v[2]];
  const o={RightArm:up(ra,a*.6,b*.4),RightForeArm:up(rf,a*1.2,b),LeftArm:up(la,a*.5,b*.4),LeftForeArm:up(lf,a,b*.8),Spine:[b*.35,1,ln+a*.25]};if(!walk&&legs)Object.assign(o,LEGS[legs]);return o}
function poseFor(f){if(f.calm)return f.calm[1]||P3.none;switch(f.state){
  case'doom':return f.fp==='sig'?HOLD[f.ch.id][1]||P3.none:P3[f.fp]||P3.send;case'daze':case'held':return P3[f.vp]||P3.none;
  case'throw':{const t=f.mt+(f.av.frac||0),st=grabOf(f),K=st==='slam'?[[0,'grab1'],[7,'clinch'],[15,'scoop'],[23,'hoist'],[32,'hoist'],[39,'hurl'],[47,'hurl'],[60,'clinch']]:st==='choke'?[[0,'grab1'],[8,'throat'],[22,'throat'],[31,'cock'],[34,'cock'],[39,'smite'],[46,'smite'],[60,'clinch']]:null;return K?poseAt(K,t):P3.none}
  case'grabbed':{const a=game.F[f.thrA],t=a.mt+(a.av?.frac||0),st=grabOf(a);if(st==='slam')return poseAt([[0,'held0'],[10,'held0'],[14,'fold'],[21,'carried'],[34,'carried'],[39,'none']],t);if(st==='choke'){const p=poseAt([[0,'held0'],[9,'held0'],[15,'hung']],t);if(t>14){const w=Math.sin(t*.75)*.3;p.RightUpLeg=[-.12,-1,.12+w];p.LeftUpLeg=[.12,-1,-.08-w];p.RightLeg=[-.04,-.9,-.42+w*.6];p.LeftLeg=[.04,-.95,-.3-w*.6]}return p} // legs kicking in the air
    const h=KNEES.reduce((m,k)=>Math.max(m,t>=k?1-(t-k)/14:0),0);return poseMix(P3.held0,P3.gut,cl(h*1.6,.25,1))}
  case'ult':if(f.ch.ult==='prism'||f.ch.ult==='field'){const a=prismAim(f);return{...P3.prismAim,LeftArm:[.04,-Math.sin(a),Math.cos(a)],LeftForeArm:[0,-Math.sin(a),Math.cos(a)]}} // the gauntlet fist tracks the opponent's chest
    if(f.ch.ult==='thunder')return poseAt([[0,'raise'],[5,'raise'],[11,'slam'],[34,'slam'],[44,'none']],f.mt+(f.av.frac||0));if(f.ch.ult==='smash'){const fr=f.av.frac||0;return f.smashT?poseAt([[0,'gbHit'],[25,'gbHit'],[35,'gbGather']],f.smashT+fr):game?.cine?.f===f?poseAt([[0,'gbGather'],[14,'gbGather'],[24,'gbRoar'],[60,'gbRoar'],[76,'gbLoad'],[80,'gbLoad']],80-game.cine.t+fr):poseAt([[0,'gbLoad'],[6,'gbLeap'],[13,'gbLeap'],[23,'gbCock'],[28,'gbCock'],[35,'gbDrop'],[40,'gbHit']],f.mt+fr)}if(f.ch.ult==='swarm'||f.ch.ult==='smog'||f.ch.ult==='claws'||f.ch.ult==='pandas')return P3.send;if(f.ch.ult==='webs'){const t=f.mt+(f.av.frac||0)-7,i=cl(Math.floor(t/10),0,5),w=[P3.webL,P3.webR];return i?poseMix(w[(i+1)%2],w[i%2],easeInOut(cl((t-i*10)/6,0,1))):w[0]}if(f.ch.ult==='corebeam')return game?.cine?.f===f?P3.corePress:P3.coreBrace;if(f.ch.ult==='eyebeam')return game?.cine?.f===f?P3.eyeCharge:P3.eyeBlast;if(f.ch.ult==='fingers')return game?.cine?.f===f?P3.volt:P3.voltOut;if(f.ch.ult==='discshot'){if(f.catchT>0)return P3.sCatch;if(f.mt<24)return poseAt([[0,'sWind'],[7,'sWind'],[13,'sThrow'],[24,'sThrow']],f.mt+(f.av.frac||0));const d0=game?.proj?.find(p=>p.o===f&&p.kind==='disc');return d0&&d0.loop&&d0.trav>PI*1.55?P3.sCatch:P3.sWait}break;
  case'idle':return f.landT>0||broke(f)?P3.none:readyPose(f);case'walk':return walksOff(f)?P3.none:readyPose(f,1);case'block':return parry(f)?P3.none:P3.block;case'hurt':case'down':case'ko':return P3.none;case'run':return GRIPS[f.ch.id]?.two?P3.level:P3.none;case'crouch':return f.lowGuard?P3.cguard:P3.none;case'jump':return f.adT>0?P3[f.adX===f.dir?'dashF':'dashB']:P3.none;case'win':return actOf(f)?.pose||HOLD[f.ch.id][1]||P3.none;
  case'attack':{const m=f.mv,fr=f.av.frac||0;if(m.leap)return f.leapT?poseAt([[0,'clDrop'],[3,'clHit'],[13,'clHit'],[19,'gbGather']],f.mt-f.leapT+fr):poseAt([[0,'gbGather'],[7,'clLoad'],[11,'clLoad'],[16,'clRise'],[22,'clRise'],[28,'clCock'],[33,'clCock'],[38,'clDrop']],f.mt+fr);return m.clip||m.mx?P3.none:P3[m.pose+(f.mt<m.s-3?0:f.mt<m.s+m.a+2?1:2)]}}return P3.none}

const poseAt=(K,t)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];return b?poseMix(P3[a[1]],P3[b[1]],easeInOut(cl((t-a[0])/(b[0]-a[0]),0,1))):P3[a[1]]};
// Someone being thrown: the body goes where the hands are. x forward from the thrower and hip height, both in metres of the thrower's size
function liftHeld(v,av){const f=game.F[v.thrA],t=f.mt+(f.av?.frac||0),st=grabOf(f),as=f.ch.scale*(f.ch.rscale||1),vs=v.ch.scale*(v.ch.rscale||1),up=.95*vs;if(!f.av||st==='knee')return;
  const at=K=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1]||a,k=b===a?0:cl((t-a[0])/(b[0]-a[0]),0,1),e=b[3]?k*k:easeInOut(k);return[lerp(a[1],b[1],b[3]?k:e),lerp(a[2],b[2],e),lerp(a[4]||0,b[4]||0,k)]},h=st==='slam'?at([[8,.54,up],[14,.54,up+.02,0,.2],[19,.50,1.48*as,0,.36],[24,-.06,2.15*as,0,.06],[32,-.15,2.20*as],[36,.74,1.72*as],[THROW_AT,.98,.17,1]]):at([[8,.64,up],[22,.56,up+Math.max(.16,Math.min(.42,1.72*as-1.5*vs))],[THROW_AT,.6,up+Math.max(.16,Math.min(.42,1.72*as-1.5*vs))]]);
  av.wrap.updateMatrixWorld(true);av.B.Hips.getWorldPosition(_hp);const w=cl((t-3)/7,0,1),D=t<25?f.thrD:f.dir;av.wrap.position.x+=(wx(f.x)+D*h[0]*as-_hp.x)*w;av.wrap.position.y+=(h[1]-_hp.y)*w;av.wrap.position.z=(h[2]||0)*as*w} // round the near shoulder on the way up, not through the chest
// the thrower's hands: laid on the body they hold, arms bend to reach it
const ARMS={Right:['RightArm','RightForeArm','RightHand'],Left:['LeftArm','LeftForeArm','LeftHand']},_hd={s:'',o:new THREE.Vector3()};
const _hq=new THREE.Quaternion();
function holdOn(f,dt){const v=game?.F[f.thrV],av=f.av;if(!av?.B)return;const O=av.hold||(av.hold={Right:new THREE.Vector3(),Left:new THREE.Vector3()});let on=0;
  if(f.state==='throw'&&v?.av?.B&&v.state==='grabbed'){const t=f.mt+(av.frac||0),st=grabOf(f),B=v.av.B,D=t<25?f.thrD:f.dir,vs=v.ch.scale,low=st==='slam'?cl((t-10)/5,0,1):0,w=cl(t/5,0,1)*(st==='knee'?1-cl((t-32)/6,0,1):1);
    if(w>0){on=1;av.wrap.updateMatrixWorld(true);v.av.wrap.updateMatrixWorld(true);
      for(const S of['Right','Left']){const r=S==='Right',o=O[S],k=w*(st==='choke'&&r?1-easeInOut(cl((t-5)/9,0,1)):1); // the choke: the right hand lets go again and draws back
        B.Spine2.getWorldPosition(o);if(st==='choke')B.Neck.getWorldPosition(o),o.x-=D*.07*vs,o.y-=.02;else if(st==='knee')B.Neck.getWorldPosition(o),o.x-=D*.02,o.z+=(r?-1:1)*D*.13*vs;
        else{B[r?'Spine2':'Hips'].getWorldPosition(_ep);o.x-=D*.12*vs;o.z+=(r?-1:1)*D*.14*vs;_ep.y-=lerp(0,.13,cl((t-14)/8,0,1))*vs;_ep.x-=D*.1*vs*(1-cl((t-14)/8,0,1));o.lerp(_ep,low)}
        o.sub(av.B[S+'Hand'].getWorldPosition(_f)).multiplyScalar(k)}}}
  if(!on){if(O.Right.lengthSq()+O.Left.lengthSq()<1e-4)return;for(const S in O)O[S].multiplyScalar(1-dk(.24,dt));av.wrap.updateMatrixWorld(true)} // after it the arms come back from where they were
  for(const S in O){if(O[S].lengthSq()<1e-5)continue;_hd.s=S;_hd.o.copy(O[S]);av.B[S+'Hand'].getWorldPosition(_f);const H=av.B[S+'Hand'],q=_hq.copy(H.quaternion);bendLeg(av,_hd,ARMS[S]);H.quaternion.copy(q)}} // the hand turns with the forearm, so the wrist never folds
// per-frame look of one fighter
const _hp=new THREE.Vector3(),_ep=new THREE.Vector3();
// Pose changes glide: for a few frames after a fighter starts doing something else, every main joint catches up with the new pose instead of jumping to it. Strikes and hit reactions stay quick
const JOINTS=['Hips','Spine','Spine1','Spine2','Neck','Head',...['Left','Right'].flatMap(s=>['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot'].map(n=>s+n))];
// Every frame starts again from the clip's own pose. The animation mixer only rewrites joints whose clip value changed, so while a clip stands still (a pause, a hit freeze) every layer below would be added on top of itself, and the body would bend and spin further each frame
const clipJoints=av=>av.own||(av.own={J:av.rest.names.filter(n=>!n.startsWith('tail_')).map(n=>({b:av.bones[n],q:av.bones[n].quaternion.clone()})),p:av.B.Hips.position.clone()});
function toClip(av){letGo(av);const C=clipJoints(av);for(const j of C.J)j.b.quaternion.copy(j.q);av.B.Hips.position.copy(C.p)}
function runClip(av,dt){av.mixer.update(dt);const C=clipJoints(av);for(const j of C.J)j.q.copy(j.b.quaternion);C.p.copy(av.B.Hips.position)}
// Turning round mirrors the body, so that every stance opens towards the camera. In that moment left and right trade places: the picture stays as it was, and the new stance grows out of the old one
function tradeSides(av){const M=av.sm,m=av.model;if(!M)return;const J=M.J,H=av.B.Hips,P=H.parent;
  const R=av.twins||(av.twins=J.map(j=>{const k=JOINTS.find(n=>av.B[n]===j.b),r=new THREE.Quaternion().setFromRotationMatrix(av.rest.inv[av.rest.names.findIndex(n=>av.bones[n]===j.b)].clone().invert());
    return{t:J.findIndex(o=>o.b===av.B[/^Left/.test(k)?k.replace('Left','Right'):k.replace('Right','Left')]),r,i:r.clone().invert(),d:new THREE.Quaternion(),q:new THREE.Quaternion()}}));
  J.forEach((j,i)=>{R[i].q.copy(j.b.quaternion);j.b.quaternion.copy(j.at)});
  J.forEach((j,i)=>{const d=inModel(av,j.b,R[i].d).multiply(R[i].i);d.set(d.x,-d.y,-d.z,d.w)}); // how far each joint is turned from the rest pose, seen in a mirror
  J.forEach((j,i)=>j.b.quaternion.copy(inModel(av,j.b.parent,_pq).invert()).multiply(R[R[i].t].d).multiply(R[i].r));
  J.forEach((j,i)=>{j.at.copy(j.b.quaternion);j.b.quaternion.copy(R[i].q)});
  m.worldToLocal(P.localToWorld(_v1.copy(M.pos)));_v1.x*=-1;M.pos.copy(P.worldToLocal(m.localToWorld(_v1)));M.key='';M.turn=1;av.stand=av.flat=0;
  if(av.clr){const C=av.clr;[C.r,C.l]=[C.l,C.r];C.r.x*=-1;C.l.x*=-1}
  if(av.feet){const[a,b]=av.feet;for(const k of['o','p','a','t','on','m','from'])[a[k],b[k]]=[b[k],a[k]]}
  if(av.aimD)av.aimD.x*=-1;const w=av.extra.weapon;if(w?.parent)av.pass={t:0,p:w.position.clone().sub(av.wrap.position),q:w.quaternion.clone()}; // a weapon goes over into the other hand
  const C=av.extra.cape,W=CAPE.X+1;if(C?.p)for(const a of[C.p,C.q])for(let i=0;i<a.length;i+=W*3)for(let u=0;u<W>>1;u++)for(let e=0;e<3;e++){const x=i+u*3+e,y=i+(W-1-u)*3+e;[a[x],a[y]]=[a[y],a[x]]}}
function smoothPose(f,av,dt){const M=av.sm||(av.sm={J:JOINTS.filter(n=>av.B[n]).map(n=>({b:av.B[n],at:av.B[n].quaternion.clone()})),pos:av.B.Hips.position.clone(),key:'',t:1,len:1});
  const key=f.state+(f.mvId||'')+(f.hurtId||'')+av.cur?.name;if(key!==M.key){const from=M.st;M.key=key;M.st=f.state;M.t=0;const hit=f.state==='hurt'||f.state==='down',go=f.state==='attack',m=f.mv;M.len=(!from||from==='ko'&&f.state==='idle'?0:hit?M.turn?8:3:go?m?.fdash||m?.roll?6:Math.min(6,(m?.s||4)-1):f.state==='throw'?6:12)/60;M.soft=(hit||go||f.state==='block')&&!M.turn?.32:.17;M.turn=0}
  M.t+=dt;const p=M.len>0?cl(M.t/M.len,0,1):1,k=p<1?dk(M.soft+(.92-M.soft)*p*p,dt):1;
  for(const j of M.J)if(k<1)j.b.quaternion.copy(j.at.slerp(j.b.quaternion,k));else j.at.copy(j.b.quaternion);
  if(k<1)av.B.Hips.position.copy(M.pos.lerp(av.B.Hips.position,k));else M.pos.copy(av.B.Hips.position)}
// Planted feet: a foot that carries weight is pinned to its spot on the floor and the leg bends to reach it. When the body has moved too far from it, that foot takes a step
const STEPPERS=new Set(['idle','walk','block','crouch','attack','win']),_h=new THREE.Vector3(),_k=new THREE.Vector3(),_f=new THREE.Vector3(),_g=new THREE.Vector3(),_u=new THREE.Vector3(),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_qh=new THREE.Quaternion(),_qf=new THREE.Quaternion();
function plantFeet(f,av,dt){if(!av.footH?.foot_l||!av.B.RightFoot)return;const F=av.feet||(av.feet=[1,0].map(r=>({r,s:r?'Right':'Left',n:r?'foot_r':'foot_l',o:new THREE.Vector3(),p:new THREE.Vector3(),a:new THREE.Vector3(),t:-1,on:false}))),s=av.ch.scale;
  const v=dt>0?f.vx/100*60:0,ok=f.ground&&(STEPPERS.has(f.state)&&!game?.cine||f.state==='ult'&&f.ch.ult==='smash')&&!(f.state==='win'&&actOf(f)?.go)&&!f.mv?.air&&!f.mv?.roll&&!(f.state==='attack'&&/^LOW|STOMP$/i.test(f.mv.clip||''))&&!((f.lock||0)>0)&&!(game?.fk>=0)&&Math.abs(v)<5.2;
  av.wrap.updateMatrixWorld(true);const floor=av.wrap.position.y;
  const walk=f.state==='walk'||stepping(av),cx=av.wrap.position.x;
  for(const e of F){const B=av.B[e.s+'Foot'];B.getWorldPosition(_f);const sole=_f.y-av.footH[e.n]-floor;e.m=lerp(e.m??_f.x-cx,_f.x-cx,dk(walk?.03:.15,dt));
    const rx=walk?cx+e.m*.72:_f.x; // where this foot belongs: while walking, its average place in the stance, because the clip's own leg swing never matches the real speed
    if(!ok||!walk&&sole>.07*s){e.on=false;e.t=-1;if(dt>0)e.o.multiplyScalar(1-dk(.3,dt))}
    else{if(!e.on){e.on=true;e.p.copy(_f).add(e.o)}
      const other=F[e.r?1:0],mv=Math.abs(v)>1,T=mv?.1:.15,lag=o=>mv?(o.a.x-o.p.x)*Math.sign(v):Math.hypot(o.p.x-o.a.x,o.p.z-o.a.z);e.a.set(rx,0,_f.z);const far=lag(e);
      if(e.t<0&&far>(mv?.07:.17)*s&&(other.t<0||other.t>T*.8)&&!(other.on&&other.t<0&&lag(other)>far)){e.t=0;e.from=e.p.clone()}
      let up=0;if(e.t>=0){e.t+=dt;const q=cl(e.t/T,0,1),w=q*q*(3-2*q);e.p.set(lerp(e.from.x,rx+v*T*.5,w),0,lerp(e.from.z,_f.z,w));up=Math.sin(q*PI)*.055*s;if(q>=1)e.t=-1}
      const mx=.3*s,l=e.p.x-rx;if(Math.abs(l)>mx)e.p.x=rx+Math.sign(l)*mx; // out of reach: drag it along
      e.o.set(e.p.x-_f.x,lerp(e.o.y,up-(f.state==='attack'?0:sole),dk(.92,dt)),e.p.z-_f.z)}
    if(e.o.lengthSq()>1e-6)bendLeg(av,e)}}
// two-bone reach in the model's own space (the model is mirrored when facing left, so world rotations would not do)
function bendLeg(av,e,n=[e.s+'UpLeg',e.s+'Leg',e.s+'Foot']){const A=av.B[n[0]],K=av.B[n[1]],B=av.B[n[2]],m=av.model;
  m.worldToLocal(A.getWorldPosition(_h));m.worldToLocal(K.getWorldPosition(_k));_g.copy(_f).add(e.o);m.worldToLocal(_g);m.worldToLocal(_f);
  const a=_h.distanceTo(_k),b=_k.distanceTo(_f),d=cl(_h.distanceTo(_g),Math.abs(a-b)+1e-3,(a+b)*.998);_u.subVectors(_g,_h).normalize();
  const c=cl((a*a+d*d-b*b)/(2*a*d),-1,1),line=/Arm/.test(n[0])?_u:_v2.subVectors(_f,_h).normalize(),bend=_v1.subVectors(_k,_h);bend.addScaledVector(line,-bend.dot(line));if(bend.lengthSq()<1e-8)return;bend.applyQuaternion(_q1.setFromUnitVectors(line,_u)).normalize();
  const nk=_v2.copy(_h).addScaledVector(_u,a*c).addScaledVector(bend,a*Math.sqrt(1-c*c)); // the knee keeps pointing where it was: seen from the old line hip to ankle, or a foot set down further forward flips it backwards. An elbow stays on the side it was on
  _qh.identity();for(let p=A.parent;p&&p!==m;p=p.parent)_qh.premultiply(p.quaternion); // hip's parent in model space
  _qf.copy(_qh).multiply(A.quaternion).multiply(K.quaternion).multiply(B.quaternion);
  _k.sub(_h).normalize();_f.sub(_g.copy(_k).multiplyScalar(a).add(_h)).normalize(); // old thigh and shin directions
  _q1.setFromUnitVectors(_k,_g.copy(nk).sub(_h).normalize());_f.applyQuaternion(_q1);
  _q2.setFromUnitVectors(_f,_g.copy(_h).addScaledVector(_u,d).sub(nk).normalize());
  const hip=_dq.copy(_qh).invert().multiply(_q1).multiply(_qh);A.quaternion.premultiply(hip);
  _qh.multiply(A.quaternion);K.quaternion.premultiply(hip.copy(_qh).invert().multiply(_q2).multiply(_qh));_qh.multiply(K.quaternion);B.quaternion.copy(_qh.invert().multiply(_qf))}
// Standing, walking and guarding: hips half turned to the opponent, front knee and foot towards him, rear knee and foot turned out. The guard clips face the camera with both feet, which bent the knees sideways.
// Angles from straight ahead, + = to the fighter's left. The chest keeps the turn it had: the waist takes up the difference. Throws, supers and blows posed by hand over the guard clip keep their own knees, within what a leg can do
const HIP_YAW=-.56,KNEE_YAW={l:-.07,r:-.77},FOOT_YAW={l:-.14,r:-.87},standing=f=>f.ground&&!f.calm&&['idle','walk','block'].includes(f.state),posed=f=>!f.calm&&f.av.cur?.name==='MX_fight_idle'&&['throw','grabbed','daze','attack','ult'].includes(f.state);
const _m4=new THREE.Matrix4(),_bx=new THREE.Vector3(),facing=(q,dir,front)=>q.setFromRotationMatrix(_m4.makeBasis(_bx.crossVectors(dir,front).normalize(),dir,front)); // columns: side, along the bone, front of it
function squareHips(f,av,dt){const B=av.B,k=av.stand=lerp(av.stand||0,standing(f)||posed(f)?1:0,dk(.2,dt));if(k<.01)return;
  const R=av.hipR0||(av.hipR0=new THREE.Quaternion().setFromRotationMatrix(av.rest.inv[av.rest.names.indexOf('pelvis')].clone().invert()).invert());
  inModel(av,B.Hips,_wq);_v1.set(0,0,1).applyQuaternion(_dq.copy(_wq).multiply(R));const turn=(HIP_YAW-Math.atan2(_v1.x,_v1.z))*k,s1=inModel(av,B.Spine,_q1),s2=inModel(av,B.Spine1,_q2);
  const to=(b,q)=>b.quaternion.copy(inModel(av,b.parent,_pq).invert().multiply(q));
  to(B.Hips,_wq.premultiply(_dq.setFromAxisAngle(UP,turn)));to(B.Spine,s1.premultiply(_dq.setFromAxisAngle(UP,turn*.5)));to(B.Spine1,s2)}
function trueLegs(f,av,dt){const k=av.stand||0;if(k<.01)return;
  const R=av.legR||(av.legR=['l','r'].map(s=>{const m=n=>av.rest.inv[av.rest.names.indexOf(n+s)].clone().invert(),P=n=>new THREE.Vector3().setFromMatrixPosition(m(n)),Q=n=>new THREE.Quaternion().setFromRotationMatrix(m(n)),h=P('thigh_'),n=P('calf_'),a=P('foot_'),t=P('ball_').sub(a);
    const own=(b,c,q)=>{const d=c.clone().sub(b).normalize(),z=new THREE.Vector3(0,0,1);z.addScaledVector(d,-z.dot(d)).normalize();return facing(new THREE.Quaternion(),d,z).invert().multiply(q)}; // the bone seen from its own direction and front
    return{s,b:['thigh_','calf_','foot_'].map(n=>av.bones[n+s]),t:own(h,n,Q('thigh_')),c:own(n,a,Q('calf_')),f:Q('foot_'),fc:Q('calf_').invert().multiply(Q('foot_')),fa:Math.atan2(t.x,t.z),y:KNEE_YAW[s]}}));
  const m=av.model,own=!standing(f)&&posed(f),floor=av.wrap.position.y,to=(b,q,w=k)=>b.quaternion.slerp(inModel(av,b.parent,_pq).invert().multiply(q),w);
  for(const r of R){const[A,K,F]=r.b,rise=(F.getWorldPosition(_f).y-av.footH['foot_'+r.s]-floor)/av.ch.scale;m.worldToLocal(A.getWorldPosition(_h));m.worldToLocal(K.getWorldPosition(_k));m.worldToLocal(_f);
    const a=_h.distanceTo(_k),b=_k.distanceTo(_f),d=cl(_h.distanceTo(_f),Math.abs(a-b)+1e-3,(a+b)*.998),u=_u.subVectors(_f,_h).normalize(),c=cl((a*a+d*d-b*b)/(2*a*d),-1,1),y0=KNEE_YAW[r.s];
    _v1.subVectors(_k,_h);_v1.addScaledVector(u,-_v1.dot(u));const y=r.y=lerp(r.y,own&&_v1.length()>.08*a?cl(Math.atan2(_v1.x,_v1.z),y0-.6,y0+.6):y0,dk(.3,dt));
    const front=_v1.set(Math.sin(y),0,Math.cos(y));front.addScaledVector(u,-front.dot(u)).normalize();_k.copy(_h).addScaledVector(u,a*c).addScaledVector(front,a*Math.sqrt(1-c*c));
    const aim=(p,q,own,b)=>{const e=_g.subVectors(q,p).normalize(),z=_v2.copy(front);z.addScaledVector(e,-z.dot(e)).normalize();to(b,facing(_q1,e,z).multiply(own))};
    _f.copy(_h).addScaledVector(u,d);aim(_h,_k,r.t,A);aim(_k,_f,r.c,K);
    // on the floor the sole lies flat; in the air, or with the shin on the ground, the foot follows the shin
    const flat=own?(1-easeInOut(cl((rise-.04)/.1,0,1)))*easeInOut(cl((-_v2.subVectors(_f,_k).normalize().y-.35)/.3,0,1)):1;if(flat<1)to(F,inModel(av,K,_q1).multiply(r.fc));to(F,_q1.setFromAxisAngle(UP,FOOT_YAW[r.s]+y-y0-r.fa).multiply(r.f),k*flat)}}
// ---- Hands stay outside the body. The clips were made for a slim figure; chests here are broad and armoured, and forearms and fists used to sink into them
// how far body and armour reach from their middle line, every 2 cm of height and 10 degrees round, standing straight. Measured once per champion
const GIRTH={},TRUNK=['pelvis','spine_01','spine_02','spine_03'],GA=36,GH=.02,SOFT=/hair|fur|cap|brow|lash|coat|mantle|cape/,smooth=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function girthOf(av){const id=av.ch.id;if(GIRTH[id])return GIRTH[id];const rest=n=>new THREE.Matrix4().copy(av.rest.inv[av.rest.names.indexOf(n)]).invert(),R=TRUNK.map(rest),Y=[...R,rest('neck_01')].map(m=>m.elements[13]),y0=Y[0]-.12,ny=Math.ceil((Y[4]-y0)/GH)+1,v=new THREE.Vector3(),pts=[],arm=[[],[]],
    fore=['l','r'].map(s=>{const m=rest('lowerarm_'+s),e=new THREE.Vector3().setFromMatrixPosition(m);return{m,e,d:new THREE.Vector3().setFromMatrixPosition(rest('hand_'+s)).sub(e)}});
  av.wrap.traverse(o=>{if(!o.isSkinnedMesh||!o.visible||SOFT.test(o.name))return;const g=o.geometry,P=g.attributes.position,I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,B=o.skeleton.bones.map(b=>{const t=TRUNK.indexOf(b.name),a=b.name==='lowerarm_l'?0:b.name==='lowerarm_r'?1:-1;return t<0&&a<0?null:{t,a}}),M=B.map((b,i)=>b&&(b.a<0?R[b.t]:fore[b.a].m).clone().multiply(o.skeleton.boneInverses[i]).multiply(o.bindMatrix));
    for(let i=0;i<P.count;i++){let m=0;for(let k=1;k<4;k++)if(W[i*4+k]>W[i*4+m])m=k;const j=I[i*4+m],b=B[j];if(!b)continue;v.fromBufferAttribute(P,i).applyMatrix4(M[j]);if(b.a<0)pts.push(v.x,v.y,v.z);else{const{e,d}=fore[b.a];v.sub(e);const t=v.dot(d)/d.lengthSq();if(t>.3&&t<.6||t>.8&&t<1.02)arm[t<.7?0:1].push(v.addScaledVector(d,-t).length())}}});
  const lo=new Float32Array(ny).fill(9),hi=new Float32Array(ny).fill(-9),mid=new Float32Array(ny),far=new Float32Array(ny*GA),rows=y=>{const j=Math.round((y-y0)/GH);return[j-1,j,j+1].filter(k=>k>=0&&k<ny)};
  for(let i=0;i<pts.length;i+=3)for(const j of rows(pts[i+1])){lo[j]=Math.min(lo[j],pts[i+2]);hi[j]=Math.max(hi[j],pts[i+2])}
  for(let j=0;j<ny;j++)mid[j]=hi[j]<lo[j]?j?mid[j-1]:0:(lo[j]+hi[j])/2;
  for(let i=0;i<pts.length;i+=3)for(const j of rows(pts[i+1])){const x=pts[i],z=pts[i+2]-mid[j],k=Math.round((Math.atan2(x,z)/PI+1)/2*GA)%GA,q=Math.hypot(x,z);for(const c of[k-1,k,k+1]){const at=j*GA+(c+GA)%GA;if(q>far[at])far[at]=q}}
  for(let j=1;j<ny;j++)for(let k=0;k<GA;k++)if(!far[j*GA+k])far[j*GA+k]=far[(j-1)*GA+k];
  return GIRTH[id]={R,Y,y0,ny,mid,far,arm:arm.map(a=>a.length?a.sort((x,y)=>x-y)[a.length*.7|0]:.045)}}
const _cT=TRUNK.map(()=>new THREE.Matrix4()),_cI=TRUNK.map(()=>new THREE.Matrix4()),_cp=Array.from({length:6},()=>new THREE.Vector3()),_cq=new THREE.Vector3(),_cr=new THREE.Vector3(),_ca=new THREE.Vector3(),_co=new THREE.Vector3();
// moves p (model space) out to the surface plus room and returns true, or leaves it. What sits deep inside comes out towards the front of its own side
function outOf(G,p,room,side){let b=0,e=9;for(let i=0;i<4;i++){_cq.copy(p).applyMatrix4(_cT[i]);const d=Math.max(i?G.Y[i]-_cq.y:0,i<3?_cq.y-G.Y[i+1]:0,0);if(d<e){e=d;b=i;_cr.copy(_cq)}}
  const on=smooth(G.y0,G.y0+.05,_cr.y)*(1-smooth(G.Y[4]-.02,G.Y[4]+.04,_cr.y));if(!on)return false;const v=cl((_cr.y-G.y0)/GH,0,G.ny-1.001),j=v|0,f=v-j,mz=lerp(G.mid[j],G.mid[j+1],f);let x=_cr.x,z=_cr.z-mz;
  const reach=()=>{const u=(Math.atan2(x,z)/PI+1)/2*GA,i=Math.floor(u),a=u-i,k=i%GA,l=(i+1)%GA,F=G.far,n=j*GA;return lerp(lerp(F[n+k],F[n+l],a),lerp(F[n+GA+k],F[n+GA+l],a),f)+room};
  let q=Math.hypot(x,z),r=reach();if(q>=r)return false;const w=1-q/r;let dx=x/r+side*.35*w,dz=z/r+.94*w;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const x0=x,z0=z;
  for(let i=0;i<5&&q<r-.001;i++){const s=(r-q)/Math.max(.35,q?(x*dx+z*dz)/q:1);x+=dx*s;z+=dz*s;q=Math.hypot(x,z);r=reach()}
  _cr.x=x0+(x-x0)*on;_cr.z=mz+z0+(z-z0)*on;p.copy(_cr).applyMatrix4(_cI[b]);return true}
function clearArms(av,dt){const G=girthOf(av),C=av.clr||(av.clr={r:new THREE.Vector3(),l:new THREE.Vector3()}),m=av.model,g=GRIPS[av.ch.id],k=dt?dk(.4,dt):av.clrOn?0:1;av.clrOn=true;av.wrap.updateMatrixWorld(true);
  TRUNK.forEach((n,i)=>{_cT[i].copy(av.bones[n].matrixWorld).invert().multiply(m.matrixWorld).premultiply(G.R[i]);_cI[i].copy(_cT[i]).invert()});
  for(const s of['r','l']){const side=s==='l'?1:-1,at=(n,o)=>m.worldToLocal(av.bones[n+s].getWorldPosition(o)),[H,M,F,A,T,Z]=_cp;at('hand_',H);at('middle_01_',M);at('middle_03_',F);at('lowerarm_',A).lerp(H,.45);_co.set(0,0,0);
    const P=[[F,.012,1],[M,.03,1],[H,G.arm[1],1],[A,G.arm[0]*.9,.5]];if(s==='r'&&g?.two&&av.two>.02&&av.aimD)P.push([T.copy(M).addScaledVector(av.aimD,g.two*av.grip.len),.05,1],[Z.copy(M).addScaledVector(av.aimD,av.grip.butt-g.at),.04,1]); // the other fist, further down the shaft, and the end of the shaft
    for(let i=0;i<3;i++)for(const[p,room,w]of P){_ca.copy(p).addScaledVector(_co,w);_cq.copy(_ca);const x=_ca.x,y=_ca.y,z=_ca.z;if(outOf(G,_ca,room,side)){_co.x+=(_ca.x-x)/w;_co.y+=(_ca.y-y)/w;_co.z+=(_ca.z-z)/w}}
    C[s].lerp(_co,k);if(C[s].lengthSq()<1e-6)continue;const n=s==='r'?'Right':'Left';_hd.s=n;_hd.o.copy(C[s]).applyMatrix4(m.matrixWorld).sub(_f.setFromMatrixPosition(m.matrixWorld));av.B[n+'Hand'].getWorldPosition(_f);bendLeg(av,_hd,ARMS[n]);av.B[n+'Arm'].updateMatrixWorld(true)}
  easeWrists(av)}
// How each weapon is held. at: the middle of the fist on the shaft, in metres from the weapon's origin · cut: where the shaft slides to in the fist for a strike, so its lower end stays clear of the body · flat: lies along the floor in a crouch instead of going through it · g: where it points on guard, b: while blocking (model space: +z the rival, +y up, -x the right hand's side) · two: the other hand sits this far along the shaft too, in arm lengths
const GRIPS={chris:{o:.07,at:.035,flat:1,g:[.12,.74,.66],b:[.5,.55,.68]},volkar:{o:.13,at:0,cut:-.14,flat:1,g:[.55,.57,.61],b:[.66,.62,.42],two:-.42},dt:{o:.13,at:.2,cut:-.06,flat:1,g:[.6,.55,.58],b:[.66,.62,.42],two:-.42},thunraz:{o:.13,at:-.08,g:[-.05,.5,.87],b:[.25,.6,.75]},dhamaka:{at:-.02,g:[-.05,.96,.25],b:[.4,.6,.7]}},GUARDS=new Set(['idle','walk','crouch','block']),HELPLESS=new Set(['hurt','down','ko','grabbed','held','daze','doom','throw']);
const _wv=Array.from({length:9},()=>new THREE.Vector3()),_wq4=Array.from({length:5},()=>new THREE.Quaternion()),_wm=new THREE.Matrix4(),LIE=new THREE.Vector3(-.3,.04,.95).normalize();
const frame3=(x,n,o)=>{const a=x.clone().normalize(),c=new THREE.Vector3().crossVectors(a,n).normalize();return o.setFromRotationMatrix(_wm.makeBasis(a,new THREE.Vector3().crossVectors(c,a),c))};
const inModel=(av,b,o)=>{o.identity();for(let p=b;p&&p!==av.model;p=p.parent)o.premultiply(p.quaternion);return o};
// both hands as they close round a shaft: the fingers of the fight clips' fist, the hollow of that fist, the line of the knuckles (towards the thumb) and which way the hand points, all inside the hand's own space
function makeGrip(av){const fist={};for(const t of av.clips.MX_fight_idle.tracks){const[b,p]=t.name.split('.');if(p==='quaternion'&&/^(index|middle|ring|pinky|thumb)_/.test(b))fist[b]=new THREE.Quaternion().fromArray(t.values)}
  const G={raw:[]},bind=n=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().copy(av.rest.inv[av.rest.names.indexOf(n)]).invert()),wide=GRIPS[av.ch.id]?.o;
  if(wide)for(const n in fist)if(av.bones[n])fist[n]=bind(av.bones[n].parent.name).invert().multiply(bind(n)).slerp(fist[n],1-wide); // a thick shaft keeps the fingers a little open
  for(const s of['r','l']){const B=av.bones,mid={};for(const n of['index','middle','ring','pinky']){const q=new THREE.Quaternion(),p=new THREE.Vector3(),c=new THREE.Vector3();let k=0;for(const i of['_01_','_02_','_03_','_04_leaf_']){const b=B[n+i+s];if(!b)continue;p.add(b.position.clone().applyQuaternion(q));q.multiply(fist[b.name]||b.quaternion);c.add(p);k++}mid[n]=c.multiplyScalar(1/k)}
    const axis=mid.index.clone().sub(mid.pinky).normalize(),fwd=B['middle_01_'+s].position.clone();G[s]={arm:B['lowerarm_'+s],hand:B['hand_'+s],f:Object.keys(fist).filter(n=>n.endsWith('_'+s)&&B[n]).map(n=>[B[n],fist[n]]),c:mid.index.add(mid.middle).add(mid.ring).add(mid.pinky).multiplyScalar(.25),inv:frame3(fwd,axis,new THREE.Quaternion()).invert(),axis,rest:bind('lowerarm_'+s).invert().multiply(bind('hand_'+s))}}
  {const w=av.extra.weapon,b=new THREE.Box3(),i=new THREE.Matrix4();if(w){w.updateMatrixWorld(true);i.copy(w.matrixWorld).invert();w.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible)return;o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(i,o.matrixWorld)))})}G.butt=b.isEmpty()?0:b.min.y;G.tip=b.isEmpty()?0:b.max.y}
  G.chest=bind('spine_03').invert();G.len=av.bones.upperarm_r.getWorldPosition(new THREE.Vector3()).distanceTo(av.bones.lowerarm_r.getWorldPosition(new THREE.Vector3()))+av.bones.lowerarm_r.getWorldPosition(new THREE.Vector3()).distanceTo(av.bones.hand_r.getWorldPosition(new THREE.Vector3()));return G}
const letGo=av=>{if(av.grip)for(const[b,q]of av.grip.raw)b.quaternion.copy(q);if(av.grip)av.grip.raw.length=0}; // back to the clip's own hands
// closes one hand round a shaft pointing along D. The forearm turns and the wrist bends no further than they can; what is left over is the shaft lying slantwise in the fist. Returns the way the knuckles face
function closeHand(av,H,D,k){const[F,ax,h,th]=_wv,[qf,hq,tw,q,qp]=_wq4,m=av.model;m.worldToLocal(H.hand.getWorldPosition(F)).sub(m.worldToLocal(H.arm.getWorldPosition(ax))).normalize();inModel(av,H.arm,qf);
  ax.crossVectors(F,D);if(ax.lengthSq()<1e-6)ax.set(1,0,0);ax.normalize();h.copy(F).applyAxisAngle(ax,cl(F.angleTo(D)-78*PI/180,-34*PI/180,32*PI/180));th.crossVectors(ax,h);frame3(h,th,hq).multiply(H.inv);
  tw.copy(hq).multiply(q.copy(qf).multiply(H.rest).invert());const p=tw.x*F.x+tw.y*F.y+tw.z*F.z;tw.set(F.x*p,F.y*p,F.z*p,tw.w);if(tw.lengthSq()<1e-9)tw.identity();tw.normalize();if(tw.w<0)tw.set(-tw.x,-tw.y,-tw.z,-tw.w); // only the turn about the forearm, the short way round
  q.identity().slerp(tw,.6*k).multiply(qf);const G=av.grip;for(const b of[H.arm,H.hand,...H.f.map(x=>x[0])])if(!G.raw.some(x=>x[0]===b))G.raw.push([b,b.quaternion.clone()]);
  const hand=inModel(av,H.hand,new THREE.Quaternion());H.arm.quaternion.copy(inModel(av,H.arm.parent,qp).invert().multiply(q));H.hand.quaternion.copy(q.invert().multiply(k<1?hand.slerp(hq,k):hq));for(const[b,o]of H.f)k<1?b.quaternion.slerp(o,k):b.quaternion.copy(o);H.arm.updateMatrixWorld(true);return h}
// state: what the fighter is doing · aim: where this pose wants the weapon to point, or nothing
function weaponToHand(av,dt=0,state='',aim=null){const w=av.extra.weapon,g=GRIPS[av.ch.id],m=av.model,G=av.grip||(av.grip=makeGrip(av)),bl=BLADES[av.ch.id]?.[av.cur?.name],lie=/^FALL_/.test(av.cur?.name),guard=!bl&&GUARDS.has(state),[,,,,F,D,C,k0,T]=_wv,R=G.r,k_=x=>dt?dk(x,dt):1;letGo(av);av.wrap.updateMatrixWorld(true);
  m.worldToLocal(R.hand.getWorldPosition(F)).sub(m.worldToLocal(R.arm.getWorldPosition(T))).normalize();k0.copy(R.axis).applyQuaternion(inModel(av,R.hand,_wq4[0]));k0.addScaledVector(F,-k0.dot(F)).normalize();
  // where it should point: along the swing's own path, on guard towards the rival, or else on from the forearm
  const N=av.aimD||(av.aimD=F.clone().multiplyScalar(.6).add(k0).normalize());if(lie)T.copy(LIE);else if(aim||guard){T.fromArray(aim||(state==='block'?g.b:g.g)).normalize();if(guard&&g.flat){const y=cl((R.hand.localToWorld(C.copy(R.c)).y-.03)/((g.at-G.butt)*av.ch.scale),0,1);if(T.y>y)T.multiplyScalar(Math.sqrt((1-y*y)/(T.x*T.x+T.z*T.z))).y=y}}else if(HELPLESS.has(state))T.set(-.6,.78,state==='throw'?-.15:.12).applyQuaternion(inModel(av,av.bones.spine_03,_wq4[0]).multiply(G.chest));else T.copy(F).addScaledVector(k0,.75).normalize(); // flat in front of the chest: never through the own body or face, nor whoever is being held
  N.lerp(T,k_(.22)).normalize();
  const k=av.bladeK=lerp(av.bladeK||0,bl?1:0,k_(bl?.5:.25));if(bl)SWINGS.blade(bl,av.cur.a.time,av.bladeD||(av.bladeD=new THREE.Vector3()));D.copy(N);if(k>.01&&av.bladeD)D.lerp(av.bladeD,k).normalize();
  // a fist cannot hold a shaft in line with its own arm, nor turn right round it: bring the wish within reach
  const a0=F.angleTo(D),lo=lerp(36,20,k)*PI/180,hi=135*PI/180,a=cl(a0,lo,hi);T.copy(D).addScaledVector(F,-D.dot(F));if(a0<lo)T.normalize().multiplyScalar(a0/lo).addScaledVector(k0,1-a0/lo);if(T.lengthSq()<1e-6)T.copy(k0);T.normalize();
  const turn=k0.angleTo(T);if(turn>2)T.lerp(k0,cl((turn-2)/1.14,0,1)*.6).addScaledVector(F,-T.dot(F)).normalize();D.copy(F).multiplyScalar(Math.cos(a)).addScaledVector(T,Math.sin(a));
  const X=closeHand(av,R,D,1).clone(),up=D.clone().transformDirection(m.matrixWorld),s=av.ch.scale;X.transformDirection(m.matrixWorld);R.hand.localToWorld(C.copy(R.c));
  w.quaternion.setFromRotationMatrix(_wm.makeBasis(X.addScaledVector(up,-X.dot(up)).normalize(),up,new THREE.Vector3().crossVectors(X,up)));w.position.copy(C).addScaledVector(up,-lerp(g.at,g.cut??g.at,av.cutK=lerp(av.cutK||0,+(!!bl||state==='attack'),k_(.4)))*s);w.scale.setScalar(s);
  // a long shaft takes both hands while the fighter stands ready
  if(g.two){const L=G.l,w2=guard&&state!=='crouch'||aim?.two,h2=av.two=dt?cl((av.two||0)+(w2?dt:-dt)*6,0,1):+!!w2,on=h2*h2*(3-2*h2);if(on>.001){const at=C.clone().addScaledVector(up,g.two*G.len);for(const n of['LeftArm','LeftForeArm'])G.raw.push([av.B[n],av.B[n].quaternion.clone()]);
    for(let i=0;i<3;i++){L.hand.localToWorld(T.copy(L.c));_hd.s='Left';L.hand.getWorldPosition(_f);_hd.o.copy(at).sub(T).multiplyScalar(on);const q=L.hand.quaternion.clone();bendLeg(av,_hd,ARMS.Left);if(i<2)L.hand.quaternion.copy(q);av.B.LeftArm.updateMatrixWorld(true);closeHand(av,L,D,on)}}}
  // set on its point in front of them, both hands resting on the end of the grip. aim.plant: [how far ahead, how high the hands]; a blade longer than that stands in the floor
  const pl=av.plant=lerp(av.plant||0,aim?.plant?1:0,k_(.12));if(aim?.plant)av.plantAt=aim.plant;if(pl>.02){const at=av.bones.pelvis.getWorldPosition(new THREE.Vector3()),fw=new THREE.Vector3(0,0,1).transformDirection(m.matrixWorld);at.addScaledVector(fw,av.plantAt[0]*s);at.y=av.plantAt[1]*s;
    const q=new THREE.Quaternion().setFromRotationMatrix(_wm.makeBasis(X.set(1,0,0).transformDirection(m.matrixWorld),up.set(0,-1,0),new THREE.Vector3().crossVectors(X,up)));w.quaternion.slerp(q,pl);w.position.lerp(new THREE.Vector3(at.x,at.y+G.butt*s,at.z),pl);
    for(const[H,S,x,u]of[[R,'Right',1,.012],[G.l,'Left',-1,.05]]){for(const n of ARMS[S].slice(0,2))if(!G.raw.some(e=>e[0]===av.B[n]))G.raw.push([av.B[n],av.B[n].quaternion.clone()]);
      for(let i=0;i<3;i++){H.hand.localToWorld(T.copy(H.c));_hd.s=S;H.hand.getWorldPosition(_f);_hd.o.copy(at).sub(T);_hd.o.y+=u*s;_hd.o.multiplyScalar(pl);const q=H.hand.quaternion.clone();bendLeg(av,_hd,ARMS[S]);if(i<2)H.hand.quaternion.copy(q);av.B[ARMS[S][0]].updateMatrixWorld(true);closeHand(av,H,D.set(x,0,.35).normalize(),pl)}}}
  if(av.pass){const S=av.pass,u=(S.t+=dt)/.14,e=u*u*(3-2*u);if(u<1){w.position.lerpVectors(S.p.clone().add(av.wrap.position),w.position,e);w.quaternion.slerpQuaternions(S.q,w.quaternion.clone(),e)}else av.pass=null}
  if(!w.parent)scene.add(w);w.updateMatrixWorld()}
// The champion on the main menu: breathes, lets the free arm hang loose and now and then looks around. Hips and legs never move, so he stays exactly where he stands
const LOOKS=[[0,0],[.34,-.12],[.34,-.2],[0,0],[-.26,.03],[0,.05]],IDLERS=['Spine','Spine1','Spine2','Neck','Head','LeftArm','LeftForeArm']; // where the head turns to, one after the other: sideways, up or down
function menuIdle(f,dt){const av=f.av,B=av.B;letGo(av);if(!av.idle0)av.idle0=IDLERS.map(n=>B[n].quaternion.clone());IDLERS.forEach((n,i)=>B[n].quaternion.copy(av.idle0[i]));
  const t=av.idleT=(av.idleT||0)+dt,b=Math.sin(t*1.5),i=Math.floor(t/5),k=easeInOut(cl(t%5/1.7,0,1)),p=LOOKS[(i+LOOKS.length-1)%LOOKS.length],q=LOOKS[i%LOOKS.length],yaw=lerp(p[0],q[0],k)+Math.sin(t*.37)*.02,pitch=lerp(p[1],q[1],k);
  B.Spine.rotateX(-.006*b);B.Spine1.rotateX(-.016*b);B.Spine2.rotateX(-.02*b);B.Spine2.rotateY(yaw*.14);B.Neck.rotateX(.016*b+pitch*.4);B.Neck.rotateY(yaw*.4);B.Head.rotateX(.016*b+pitch*.6);B.Head.rotateY(yaw*.6);
  B.LeftArm.rotateX(.022*Math.sin(t*1.5-.7)+.02*Math.sin(t*.61));B.LeftForeArm.rotateX(-.03+.03*Math.sin(t*.61-.5));av.wrap.updateMatrixWorld(true);if(av.extra.weapon)weaponToHand(av,0,'',HOLD[av.ch.id][1]?.Blade)}
// some captured clips fold a hand back further than a wrist goes: it stops at 48 degrees from the forearm
const _wa=new THREE.Vector3(),_wb=new THREE.Vector3(),_wrq=new THREE.Quaternion(),WRIST=48*PI/180;
function easeWrists(av){for(const s of['r','l']){const h=av.bones['hand_'+s],m=av.bones['middle_01_'+s];if(!m)continue;_wa.copy(h.position).normalize();_wb.copy(m.position).applyQuaternion(h.quaternion).normalize();const a=_wa.angleTo(_wb);if(a>WRIST)h.quaternion.premultiply(_wrq.setFromAxisAngle(_wb.cross(_wa).normalize(),a-WRIST))}}
function updAvatar(f,dt,t){const av=f.av;if(!av||av.dead)return;toClip(av);
  av.wph=(av.wph||0)+Math.min(dt,.05)*60*Math.abs(f.vx)/(52*f.ch.scale);av.bph=(av.bph||0)+Math.min(dt,.05)*.45;
  if(dt>0&&!(game?.hitstop>0))av.frac=cl(acc*60,0,.999); // how far we are between two simulation frames, so frame-locked poses move smoothly on fast screens
  const [name,o]=animFor(f);playClip(av,name,o);
  const calm=['idle','block','walk','win'].includes(f.state)&&!(f.landT>0);av.breath.setEffectiveWeight(lerp(av.breath.getEffectiveWeight(),calm?.18:0,dk(.1,dt)));
  const va=f.state==='win'?actOf(f):null;
  runClip(av,dt);easeWrists(av);
  const pz=poseFor(f),strike=f.state==='attack'&&f.mt>=f.mv.s&&f.mt<f.mv.s+f.mv.a+2;applyPose(av,pz,dk(f.adT>0?.5:strike||f.leapT&&f.mv?.leap?.85:f.mv?.leap?.62:f.state==='throw'||f.state==='grabbed'?.7:f.state==='attack'?.3:pz===P3.slam?.5:pz===P3.pound?.55:pz===P3.fists||pz===P3.overhead?.6:f.state==='ult'&&(f.ch.ult==='prism'||f.ch.ult==='field'||f.ch.ult==='smash')?.5:.25,dt));
  squareHips(f,av,dt);bodyLayer(f,av,dt);smoothPose(f,av,dt);
  av.wrap.position.set(wx(f.x)+(va?.x||0)+(av.vsep||0),wy(f.y)+(va?.y||0),va?.z||0);av.inner.visible=f.y<G+60||game?.fk>=0; /* only the body: hiding its light too would rebuild every material */ // hidden while swallowed by a portal
  if(f.state==='grabbed')liftHeld(f,av);
  const ry=va?va.ry:f.dir*PI/2*(1-(f.turn||0));{const S=av.yaw||(av.yaw={x:0,v:0}),k=f.state==='throw'||f.state==='grabbed'?420:620;S.x=av.wrap.rotation.y;if(dt>0)av.wrap.rotation.y=spring(S,ry,k,1.9*Math.sqrt(k),dt)} // a turn starts and stops with some weight
  av.wrap.updateMatrixWorld();av.rim.position.copy(av.wrap.worldToLocal(_hp.set(wx(f.x)-f.dir*.4,wy(f.y)+1.9*av.ch.scale,-1.3)));
  av.inner.position.y=lerp(av.inner.position.y,(pz.dy||0)*av.ch.scale,dk(f.mv?.leap?.7:.25,dt));
  av.inner.position.z=lerp(av.inner.position.z,(strike&&!f.mv.roll?.13:f.state==='attack'&&f.mt<f.mv.s?-.04:0)*av.ch.scale,dk(.3,dt)); holdOn(f,dt); // weight shifts back on wind-up and drives forward into every strike
  av.bodyM.emissive.setScalar(f.flash>4?.035:0);if(f.flash>0)f.flash--;
  const gk=f.meter>=100||f.state==='ult'?1.7+Math.sin(t*.25)*.6:1;for(const [m,i] of av.glows)m.emissiveIntensity=i*gk;
  if(av.lookU.uBlood){av.bl=Math.max(av.bl||0,cl((1-f.hp/f.ch.hp)*1.15-.12,0,1));av.lookU.uBlood.value=lerp(av.lookU.uBlood.value,av.bl,dk(.12,dt))} // wounds stay for the whole match
  if(f.state==='ko'&&f.ground&&f.koT>18&&av.pool!==game?.round&&!(game?.fk>=0&&FIN_HIDE.has(finS(game)?.e))){av.pool=game.round;splat(wx(f.x)-f.dir*.55,.05,1.9,.35)}
  av.lookU.uGlowK.value=gk;
  const e=av.extra;if(av.lucy)lucyTick(f,av,t,dt);if(av.hero?.kind==='claw')clawTick(f,av,t,dt);if(av.hero?.kind==='panda')pandaTick(f,av,t,dt);if(av.hero?.kind==='yellow')yellowTick(f,av,t);if(e.eye)glintTick(f,av,t);if(e.tips)openHands(f,av);
  if(e.cape&&dt>0)capeTick(av,e.cape,dt,t);
  if(av.guard)tickGuard(f,av,dt,t);
  faceTick(av,f,dt);
  if(e.shield){const fp=game?.proj?.find(p=>p.o===f&&p.kind==='disc'&&p.delay<=0);e.shield.visible=!fp&&!(game?.phase==='fatal'&&f.pi===game.win&&finS(game)?.sh&&game.pt-FAT_IN>=finS(game).sh[0]&&game.pt-FAT_IN<finS(game).sh[1]);
    if(e.fly){const T=e.fly.tilt;if(!T.parent)scene.add(T);T.visible=!!fp;if(fp){e.shield.getWorldScale(_ep);T.scale.copy(_ep);T.position.set(wx(fp.x),wy(fp.y),.15);T.rotation.set(.55,0,Math.sin(t*.12)*.18);e.fly.spin.rotation.y-=fp.dir*.55}}}
  if(av.echo){const E=av.echo;if(!E.wrap.parent)scene.add(E.wrap);
    av.hist.push(av.echoBones.map(n=>av.bones[n].quaternion.clone()).concat([av.bones.pelvis.position.clone()]));if(av.hist.length>8)av.hist.shift();
    const h=av.hist[0];av.echoBones.forEach((n,i)=>E.bones[n].quaternion.copy(h[i]));E.bones.pelvis.position.copy(h[h.length-1]);
    E.wrap.position.set(av.wrap.position.x-f.dir*.42,av.wrap.position.y,av.wrap.position.z-.18);E.wrap.rotation.y=av.wrap.rotation.y;E.inner.position.copy(av.inner.position);E.inner.scale.copy(av.inner.scale);E.model.scale.copy(av.model.scale);
    const tw=f.state==='win'&&actOf(f)?.S?.tw;if(tw){const q=finAt(tw,actOf(f).m);E.wrap.position.x=av.wrap.position.x+q[1]*.01*f.ch.scale;E.wrap.position.z=av.wrap.position.z;E.inner.scale.x*=-1;E.wrap.rotation.y*=-1}} // in the victory act the twin is a mirror image
  flatFeet(f,av,dt);groundFeet(f,av,dt);plantFeet(f,av,dt);trueLegs(f,av,dt);clearArms(av,dt);if(f.state==='run')runDust(f,av);if(av.lucy)coatTails(av,dt);if(e.weapon)weaponToHand(av,dt,f.calm?'':f.state==='attack'&&f.mv?.key==='throw'?'throw':f.state,pz.Blade);if(game?.F?.includes(f)&&!quiet)updTrail(f,av,dt);if(f.ch.weapon==='whip')whipTick(f,av);combs(av,dt,t/60)}
const combs=(av,dt,t)=>{if(av.hair)for(const h of av.hair)HAIR.tick(h,dt,t)};
// Feet stay planted: when a fighter is on the ground, measure the lowest foot after every layer has posed the body and
// spring the whole model up or down so that foot meets the floor (no hovering or sinking from different body proportions).
// the ready stances bend the legs, so the soles are laid flat again: each foot keeps where it points and takes its rest angle to the floor
const _toe=new THREE.Vector3(),_fq=new THREE.Quaternion();
function flatFeet(f,av,dt){const k=av.flat=lerp(av.flat||0,['idle','walk','block','ult'].includes(f.state)&&!f.calm&&f.ground?1:0,dk(.2,dt));if(k<.02)return;
  const R=av.sole||(av.sole=['l','r'].map(s=>{const m=n=>av.rest.inv[av.rest.names.indexOf(n+s)].clone().invert(),A=m('foot_'),d=new THREE.Vector3().setFromMatrixPosition(m('ball_')).sub(new THREE.Vector3().setFromMatrixPosition(A));return{f:av.bones['foot_'+s],b:av.bones['ball_'+s],q:new THREE.Quaternion().setFromRotationMatrix(A),t:new THREE.Quaternion().setFromRotationMatrix(A).invert().multiply(new THREE.Quaternion().setFromRotationMatrix(m('ball_'))),a:Math.atan2(d.x,d.z)}}));
  for(const r of R){if(f.smashT&&r===R[1])continue;_qh.identity();for(let p=r.f.parent;p&&p!==av.model;p=p.parent)_qh.premultiply(p.quaternion);_toe.copy(r.b.position).applyQuaternion(_fq.copy(_qh).multiply(r.f.quaternion));
    r.f.quaternion.slerp(_qh.invert().multiply(_fq.setFromAxisAngle(UP,Math.atan2(_toe.x,_toe.z)-r.a).multiply(r.q)),k);r.b.quaternion.slerp(r.t,k)}}
const GROUNDED=new Set(['daze','doom','idle','walk','block','crouch','attack','hurt','win','ult']);
const stepping=av=>/^MX_step/.test(av.cur?.name||'');
function groundFeet(f,av,dt){if(!av.footH?.foot_l)return;const S=av.gnd||(av.gnd={x:0,v:0});
  let want=0;if(f.ground&&GROUNDED.has(f.state)&&!(f.state==='attack'&&(f.mv?.air||av.cur?.name==='Roll'))){av.wrap.updateMatrixWorld(true);
    let lo=1e9;for(const n in av.footH){av.bones[n].getWorldPosition(_hp);lo=Math.min(lo,_hp.y-av.footH[n])} // each joint's own height above the sole, measured on the rest pose
    S.sink=lerp(S.sink||0,!f.calm&&['idle','walk','block'].includes(f.state)&&!stepping(av)&&!(f.lock>0)&&!game?.cine?.055:0,dk(.2,dt)); // knees stay bent: the hips sit lower than the clip has them, and plantFeet bends the legs to the floor
    av.B.Hips.getWorldPosition(_hp);const hip=(_hp.y-lo)/av.ch.scale,tall=av.hipR||(av.hipR=av.rest.inv[av.rest.names.indexOf('pelvis')].clone().invert().elements[13]*av.model.scale.y/av.ch.scale);
    S.lift=lerp(S.lift||0,stepping(av)&&f.ground?Math.max(0,tall*.97-hip)*.9:0,dk(.35,dt)); // the step clips crouch far lower than any stance: the hips are carried at stance height, and plantFeet stretches the legs to the floor
    want=cl(S.x+(av.wrap.position.y-lo)+(S.lift-S.sink)*av.ch.scale,-.3*av.ch.scale,.3*av.ch.scale)}
  if(dt>0)spring(S,want,2500,100,dt);av.model.position.y=S.x}
// a sprint kicks up a little dust where each foot comes down
function runDust(f,av){const D=av.dn||(av.dn={});for(const n of['ball_l','ball_r']){const low=av.bones[n].getWorldPosition(_hp).y-av.footH[n]<.05*av.ch.scale;if(low&&!D[n])puff(_hp.x,.1,_hp.z,'#9a948c',R(.3,.5),R(.35,.55),.2,-f.dir*R(.2,.8),.2);D[n]=low}}
// Ravenna's whip: a handle in the closed fist, the cord gathered in loops that hang from it, cracking out to the length of the blow
const WN=88,WS=8,WH=4;
function whipTick(f,av){let m=av.extra.whip;const s=av.ch.scale,G=av.grip||(av.grip=makeGrip(av)),H=G.r,[c,k,T,N,X]=_wv;if(!m){const g=new THREE.BufferGeometry(),ix=[];for(let i=0;i<WN-1;i++)for(let j=0;j<WS;j++){const a=i*WS+j,b=i*WS+(j+1)%WS;ix.push(a,b,a+WS,b,b+WS,a+WS)}g.setIndex(ix);for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(WN*WS*3),3).setUsage(THREE.DynamicDrawUsage));
    m=av.extra.whip=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#2b2036',roughness:.8,envMapIntensity:.5,emissive:av.ch.accent,emissiveIntensity:.05}));matte(m.material);m.frustumCulled=false;m.castShadow=true;m.p=Array.from({length:WN},()=>new THREE.Vector3());av.wrap.add(m)}
  const a=f.state==='attack'&&f.mv.pose==='swing',t=f.mt+(av.frac||0),M=f.mv,out=a?cl((t-M.s+5)/6,0,1)*(1-cl((t-M.s-M.a-5)/9,0,1)):0,e=out*out*(3-2*out),len=a?M.reach/100*s*1.05:0;
  letGo(av);for(const[b,q]of H.f){G.raw.push([b,b.quaternion.clone()]);b.quaternion.copy(q)}H.hand.updateMatrixWorld(true);
  av.wrap.worldToLocal(H.hand.localToWorld(c.copy(H.c)));av.wrap.worldToLocal(H.hand.localToWorld(k.copy(H.c).addScaledVector(H.axis,.1))).sub(c).normalize();
  T.set(k.x,0,k.z);if(T.lengthSq()<.02)T.set(0,0,1);T.normalize();N.crossVectors(T,UP);if(N.x<0)N.negate();X.set(1,0,0);const sway=Math.sin((f.t||0)*.045)*.05;
  for(let i=0;i<WN;i++){const p=m.p[i],u=Math.max(0,(i-WH)/(WN-1-WH)),an=u*PI*6.7,r=(.092+.026*u)*s;if(i<WH){p.copy(c).addScaledVector(k,[.095,.03,-.07,0][i]*s);continue}
    p.copy(c).addScaledVector(T,Math.sin(an)*r*.8).addScaledVector(N,((u*3.35|0)-1)*.013*s+(1-Math.cos(an))*sway*r);p.y=Math.max(p.y-(1-Math.cos(an))*r,(.012+.006*(i%5))*s); // loops that reach the floor lie on it
    if(e>0){const wave=Math.sin(u*9-t*.9)*(.16*(1-e)+.03)*u*s;_ep.set(c.x,lerp(c.y,1.2*s,u)+wave+.12*s*Math.sin(u*PI)*(1-e),c.z+len*u*e);p.lerp(_ep,e)}}
  const P=m.geometry.attributes.position,Q=m.geometry.attributes.normal;X.lerp(N,1-e).normalize();
  for(let i=0;i<WN;i++){const p=m.p[i];_v1.subVectors(m.p[Math.min(WN-1,i+1)],m.p[Math.max(0,i-1)]).normalize();_ep.crossVectors(_v1,X).normalize();_v2.crossVectors(_ep,_v1);const r=(i<WH?.0135:lerp(.0095,.004,(i-WH)/(WN-WH)))*s;
    for(let j=0;j<WS;j++){const q=j/WS*PI*2,co=Math.cos(q),n=Math.sin(q),x=_ep.x*co+_v2.x*n,y=_ep.y*co+_v2.y*n,z=_ep.z*co+_v2.z*n;Q.setXYZ(i*WS+j,x,y,z);P.setXYZ(i*WS+j,p.x+x*r,p.y+y*r,p.z+z*r)}}
  P.needsUpdate=Q.needsUpdate=true}
// Suzie's coat tails: each hangs from its own hip, mostly by its own weight, and is pushed back by the leg behind it
function makeTails(gl,scn,bones,skel){const at=n=>bones[n].getWorldPosition(new THREE.Vector3()),hip=at('thigh_l').y,ids=skel.bones.map(b=>b.name),n=ids.length,pel=bones.pelvis,rest=pel.getWorldQuaternion(new THREE.Quaternion()).invert();
  const tails=['l','r'].map(s=>{const b=new THREE.Bone();b.name='tail_'+s;b.position.copy(at('thigh_'+s));scn.add(b);b.updateMatrixWorld(true);pel.attach(b);b.updateMatrixWorld(true);return{b,s}}),sk=new THREE.Skeleton([...skel.bones,...tails.map(t=>t.b)]);
  scn.traverse(o=>{if(o.name!=='lucy_coat'&&o.name!=='lucy_coatin')return;const g=o.geometry;if(!g.userData.tail){g.userData.tail=1;const P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight;
      for(let i=0;i<P.count;i++){let l=0,r=0,k=cl((hip+.02-P.getY(i))/.13,0,1);k=k*k*(3-2*k);for(let j=0;j<4;j++){const b=ids[I.array[i*4+j]]||'',w=W.array[i*4+j];if(/^(thigh|calf|foot|ball)_l/.test(b))l+=w;else if(/^(thigh|calf|foot|ball)_r/.test(b))r+=w}
        const q=l+r>2?r/(l+r):P.getX(i)<0?1:0,wr=Math.round(255*k*q),wl=Math.round(255*k)-wr;I.array.set([0,n,n+1,0],i*4);W.array.set([255-wl-wr,wl,wr,0],i*4)}I.needsUpdate=W.needsUpdate=true}
    o.bind(sk,o.matrixWorld)});gl.tails={rest,tails,pel}}
const _tq=Array.from({length:4},()=>new THREE.Quaternion()),_te=new THREE.Euler();
function coatTails(av,dt){const L=av.lucy.tails,[Q,Y,A,D]=_tq,[up,fw,d,o]=_wv;inModel(av,L.pel,A);Q.copy(A).multiply(L.rest);up.set(0,1,0).applyQuaternion(Q);fw.set(0,0,1).applyQuaternion(Q);const yaw=Math.atan2(fw.x,fw.z);Y.setFromAxisAngle(UP,yaw);Q.slerp(Y,.7*cl((up.y-.05)/.5,0,1));A.invert();
  for(const t of L.tails){av.model.worldToLocal(av.bones['calf_'+t.s].getWorldPosition(d)).sub(av.model.worldToLocal(av.bones['thigh_'+t.s].getWorldPosition(o))).applyAxisAngle(UP,-yaw);const back=d.y<0?cl(Math.atan2(-d.z,-d.y)-.2,0,1)*.8:0;t.k=lerp(t.k||0,back,dt?dk(.25,dt):1);D.copy(A).multiply(Q).multiply(_tq2.setFromEuler(_te.set(t.k,0,0)));dt?t.b.quaternion.slerp(D,dk(.3,dt)):t.b.quaternion.copy(D)}}
const _tq2=new THREE.Quaternion();
function wandTip(f){_hp.set(0,f.av.extra.tipY||.47,0).applyMatrix4(f.av.extra.weapon.matrixWorld);return[sx(_hp.x),sy(_hp.y)]}
function handSim(f,side='Right'){f.av.B[side+'Hand'].getWorldPosition(_hp);return[sx(_hp.x),sy(_hp.y)]}
const SHARED_GEO=new Set([SPH,DOD,CYL,BOX]);
// free a fighter's GPU memory when a match ends; shared primitive shapes stay
function disposeAvatar(av){if(!av)return;if(XR&&(XR.v.av===av||XR.a?.av===av))setXray(null);for(const m of lookM.values())m.dispose();lookM.clear();av.dead=true; // a late frame must not put its weapon back into the scene
  POWERS.drop(av);if(av.echo){disposeAvatar(av.echo);av.echo=null}av.wrap.parent?.remove(av.wrap);av.extra.weapon?.parent?.remove(av.extra.weapon);av.extra.fly?.tilt.parent?.remove(av.extra.fly.tilt);for(const o of[av.extra.field,...(av.hero?.fly||[])])o?.parent?.remove(o);if(av.trail){av.trail.mesh.parent?.remove(av.trail.mesh);av.trail.g.dispose();av.trail.mesh.material.dispose()}av.mixer.stopAllAction();
  try{const seen=new Set();const free=o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();o.userData.own?.dispose();if(o.geometry&&!SHARED_GEO.has(o.geometry))o.geometry.dispose();for(const m of[].concat(o.material||[])){if(seen.has(m))continue;seen.add(m);
    for(const k in m)if(m[k]?.isTexture)m[k].dispose();m.dispose()}};
  av.wrap.traverse(free);av.hero?.fly?.forEach(o=>o.traverse(free));av.extra.weapon?.traverse(free);av.rim?.dispose?.();if(av.kit){kitLeave(av.kit.T);av.kit=null}}catch(e){console.warn('cleanup',e)}} // a failed cleanup must never stop the next match

// ================= arenas =================
const vgradTex=stops=>ctex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));x.fillStyle=g;x.fillRect(0,0,w,h)});
const pmrem=new THREE.PMREMGenerator(renderer);
// shared noise for shaders
const NOISE_GL=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}`;
// GPU particles: rain streaks, snow, embers, fireflies, dust, drifting lamps. Positions wrap inside a box in the vertex
// shader, so thousands of them cost no CPU at all.
function particles(o){const n=o.n,seed=new Float32Array(n*4*(o.streak?2:1)),end=new Float32Array(n*(o.streak?2:1));for(let i=0;i<n;i++){const s=[Math.random(),Math.random(),Math.random(),Math.random()];
    if(o.streak){seed.set(s,i*8);seed.set(s,i*8+4);end[i*2+1]=1}else seed.set(s,i*4)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(seed.length/4*3),3));geo.setAttribute('aSeed',new THREE.BufferAttribute(seed,4));geo.setAttribute('aEnd',new THREE.BufferAttribute(end,1));
  const [x0,x1,y0,y1,z0,z1]=o.box,u={uTime:{value:0},uMin:{value:new THREE.Vector3(x0,y0,z0)},uSize:{value:new THREE.Vector3(x1-x0,y1-y0,z1-z0)},uVel:{value:new THREE.Vector3(...o.vel)},
    uSway:{value:o.sway||0},uPt:{value:o.size||6},uCol:{value:new THREE.Color(o.color)},uOp:{value:o.opacity??1},uLen:{value:o.len||.5},uFlick:{value:o.flicker||0},uRes:GFX_RES};
  const vs=`attribute vec4 aSeed;attribute float aEnd;uniform float uTime,uSway,uPt,uLen,uFlick,uRes;uniform vec3 uMin,uSize,uVel;varying float vA;
   void main(){float sp=.6+.8*aSeed.w;vec3 p=uMin+aSeed.xyz*uSize+uVel*uTime*sp;p=uMin+mod(p-uMin,uSize);
    p.x+=sin(uTime*(.7+aSeed.w)+aSeed.y*40.)*uSway;p.z+=cos(uTime*(.6+aSeed.x)+aSeed.z*30.)*uSway*.6;p-=normalize(uVel)*uLen*aEnd;
    vA=(1.-aEnd*.85)*(uFlick>0.?.5+.5*sin(uTime*(2.+aSeed.x*3.)+aSeed.y*50.):1.);vec4 mv=modelViewMatrix*vec4(p,1.);vA*=smoothstep(1.2,4.,-mv.z);gl_PointSize=uPt*uRes*(.5+aSeed.w)*(60./-mv.z);gl_Position=projectionMatrix*mv;}`;
  const fs=o.streak?'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){gl_FragColor=vec4(uCol,uOp*vA);}':
    'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.5,.0,length(q));gl_FragColor=vec4(uCol*(1.+a),uOp*a*vA);}';
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:o.additive===false?THREE.NormalBlending:THREE.AdditiveBlending,toneMapped:false});
  const m=o.streak?new THREE.LineSegments(geo,mat):new THREE.Points(geo,mat);m.frustumCulled=false;m.userData.u=u;return m}
// ---------- photoreal arenas ----------
// Each arena is a path-traced picture wrapped over its own depth, so it shifts correctly as the camera moves, in two layers: the world, and
// the things standing near the fight. The ground under the fighters is live: the same scanned surface, lit by the light measured in the scene.
// Files: lib/arenaN.js, made by ~/hero-clash3d-tools/arenas (free CC0 scans, assembled and rendered in Blender).
const arenaIm=[];
// loads an arena's file and unpacks its pictures; the arena can be built once this is done
function arenaReady(i){return arenaIm[i]||(arenaIm[i]=(async()=>{await Promise.all([libFile('arena'+i),fxReady()]);const A=window.ARENA[i],F=A.floor,P={far:A.far.img,near:A.near?.img,env:A.env,lm:A.lm,c:F.c,n:F.n,wear:F.wear,mark:F.mark};
  A.tex=Object.fromEntries(await Promise.all(Object.keys(P).filter(k=>P[k]).map(async k=>[k,await picture(P[k])])))})().catch(e=>{arenaIm[i]=null;throw e}))}
// pictures hold light of any brightness as c/(1+c)
const HDR_GL='vec3 hdr(vec3 s){return s/max(1.-s,vec3(.006));}',bytes=(s,T)=>new T(unb64(s).buffer);
// real flames and smoke: a fluid simulation played back from a sheet of 50 pictures (lib/fx.js), always turned towards the camera
const fxTex={};
let fxP=null;const fxReady=()=>fxP||(fxP=(async()=>{await libFile('fx');for(const k in window.FXS){fxTex[k]=await picture(window.FXS[k].split(',')[1]);fxTex[k].encoding=THREE.sRGBEncoding}delete window.FXS})().catch(e=>{fxP=null;throw e})); // both sheets stay on the chip: nearly every arena burns
// list: [x, y of the base, z, height, strength, seed]; one draw call for all of them. Both are depth-tested as if somewhat nearer, so the
// scenery's coarse outlines never cut into them, and flames begin softly
function plumes(kind,list,o={}){ // the smoke pictures are nearly black soot: a col around 12 makes steam or dust of them
  const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1).translate(0,.5,0);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  g.setAttribute('aP',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l=>l.slice(0,4))),4));g.setAttribute('aS',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((l,i)=>[l[4]??1,l[5]??i*.37])),2));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{map:{value:fxTex[kind]},uTime:{value:0},uCol:{value:new THREE.Color(...(o.col||[1,1,1]))},uFps:{value:o.fps||22},uW:{value:o.wide||.5}},transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec4 aP;attribute vec2 aS;uniform float uW;varying vec2 vUv;varying vec2 vS;void main(){vUv=uv;vS=aS;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));float fl=fract(aS.y*7.3)>.5?1.:-1.;vec3 p=aP.xyz+r*position.x*fl*aP.w*uW+vec3(0.,position.y*aP.w,0.);vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
      float d=-mv.z,e=min(d,max(d*.62,cameraPosition.z+9.));vec4 q=projectionMatrix*vec4(0.,0.,-e,1.);gl_Position.z=q.z/q.w*gl_Position.w;}`,
    fragmentShader:`uniform sampler2D map;uniform float uTime,uFps;uniform vec3 uCol;varying vec2 vUv,vS;${HDR_GL}vec4 f(float n){n=mod(n,50.);vec2 c=vec2(mod(n,10.),floor(n/10.));return texture2D(map,(vec2(c.x,4.-c.y)+clamp(vUv,.004,.996))/vec2(10.,5.));}
     void main(){float n=uTime*uFps+vS.y*50.;vec4 t=mix(f(floor(n)),f(floor(n)+1.),fract(n));gl_FragColor=vec4(hdr(min(t.rgb,vec3(.93)))*uCol*vS.x,t.a*min(vS.x,1.))*${kind==='smoke'?'(1.-smoothstep(.55,.97,vUv.y))':'smoothstep(0.,.2,vUv.y)'};\n#include <tonemapping_fragment>\n}`}));
  m.frustumCulled=false;m.renderOrder=o.order??-1;m.userData.u=m.material.uniforms;return m}
// falling water over the painted falls: torn streaks that speed up as they drop. list: [x, y bottom, y top, z, width]
function fallingWater(list){const V=[],U=[],I=[];list.forEach(([x,y0,y1,z,w],i)=>{V.push(x-w/2,y1,z,x+w/2,y1,z,x-w/2*1.12,y0,z,x+w/2*1.12,y0,z);U.push(0,1,w,1,0,0,w,0);const q=i*4;I.push(q,q+2,q+1,q+1,q+2,q+3)});
  const g=new THREE.BufferGeometry(),N=list.flatMap(l=>[l[4],l[4],l[4],l[4]]);g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('w',new THREE.Float32BufferAttribute(N,1));g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute float w;varying vec3 v;void main(){v=vec3(uv,w);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uTime;varying vec3 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
     void main(){float d=1.-v.y,s=sqrt(d+.02)*9.-uTime*2.6;float a=n(vec2(v.x*5.,s*1.4))*.6+n(vec2(v.x*13.,s*3.+7.))*.4;a=smoothstep(.5,.78,a)*smoothstep(0.,.5,v.x)*smoothstep(0.,.5,v.z-v.x)*smoothstep(0.,.05,d);gl_FragColor=vec4(vec3(.52,.62,.64),a*.55);\n#include <tonemapping_fragment>\n}`}));
  m.frustumCulled=false;m.renderOrder=-2;m.userData.u=m.material.uniforms;return m}
function photoArena(i,o={}){const A=window.ARENA[i],T=A.tex,g=new THREE.Group(),F=A.floor,[H,z0,z1]=A.lmBox,tick=[],glow={value:1};
  const tex=(t,srgb,rep)=>{if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=rep?8:4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  // Where the camera sees past an outline, the picture has nothing to show and would be stretched into streaks. Those triangles carry how far
  // away the background is, and their pixels continue it at that distance, mirrored across the outline.
  const slope=(w,x)=>{const k=Math.min(w.length-2,Math.floor(x*(w.length-1)));return 1/((w[k+1]-w[k])*(w.length-1))};
  const layer=(L,cut)=>{const b=new THREE.BufferGeometry(),uv=bytes(L.uv,Uint16Array),I=bytes(L.i,L.w?Uint32Array:Uint16Array),P=bytes(L.p,Float32Array),[v0,v1]=L.v||[0,1],n=uv.length/2,D=new Float32Array(n*4),ex=[];
    for(let k=0;k<n;k++){const x=P[k*3],y=P[k*3+1]-1.6,z=P[k*3+2]-8.8,r=Math.hypot(x,y,z);D.set([x/r,y/r,z/r,1/r],k*4)}
    const jump=(a,c)=>Math.abs(D[a*4+3]-D[c*4+3])>2*Math.hypot(D[a*4]-D[c*4],D[a*4+1]-D[c*4+1],D[a*4+2]-D[c*4+2]);
    for(let k=0;k<I.length;k+=3){const a=I[k],c=I[k+1],e=I[k+2];if(jump(a,c)||jump(c,e)||jump(e,a)){if(cut)I[k]=I[k+1]=I[k+2]=0;else ex.push(k)}} // behind near things the far picture is already complete, so theirs are simply dropped
    // which way each outline faces: the direction in which things get nearer, averaged with its neighbours so diagonal outlines stay smooth
    const lon=k=>Math.atan2(D[k*4],-D[k*4+2]),lat=k=>Math.asin(D[k*4+1]);let nt=ex.map(k=>{const[a,c,e]=[I[k],I[k+1],I[k+2]],x1=lon(c)-lon(a),y1=lat(c)-lat(a),d1=D[c*4+3]-D[a*4+3],x2=lon(e)-lon(a),y2=lat(e)-lat(a),d2=D[e*4+3]-D[a*4+3],w=x1*y2-x2*y1||1e-9,gx=(d1*y2-d2*y1)/w,gy=(x1*d2-x2*d1)/w,l=Math.hypot(gx,gy)||1;return[gx/l,gy/l]}),nv;
    for(let q=0;q<3;q++){nv=new Float32Array(n*2);ex.forEach((k,j)=>{for(let w=0;w<3;w++){nv[I[k+w]*2]+=nt[j][0];nv[I[k+w]*2+1]+=nt[j][1]}});nt=ex.map(k=>{let x=0,y=0;for(let w=0;w<3;w++){const a=nv[I[k+w]*2],b=nv[I[k+w]*2+1],l=Math.hypot(a,b)||1;x+=a/l;y+=b/l}return[x/3,y/3]})}
    if(!cut){let lo=512,hi=0;for(let k=0;k<n;k++){lo=Math.min(lo,uv[k*2]);hi=Math.max(hi,uv[k*2])}const rim=g.userData0=[[],[]];for(let k=0;k<n;k++){const e=uv[k*2]===lo?0:uv[k*2]===hi?1:-1;if(e>=0&&P[k*3+1]>-1&&P[k*3+1]<Math.max(9,.55*D[k*4+3]**-1))rim[e].push([P[k*3],P[k*3+2]])}}
    const N=n+ex.length*3,p=new Float32Array(N*3),v=new Float32Array(N*2),far=new Float32Array(N*3),face=new Float32Array(N*2),ix=new Uint32Array(I);p.set(P);
    for(let k=0;k<n;k++){v[k*2]=uv[k*2]/512;v[k*2+1]=(uv[k*2+1]/512-v0)/(v1-v0)}
    ex.forEach((k,j)=>{const R=1/Math.min(...[0,1,2].map(q=>D[I[k+q]*4+3]));for(let q=0;q<3;q++){const f=I[k+q],t=n+j*3+q;ix[k+q]=t;for(let w=0;w<3;w++)p[t*3+w]=P[f*3+w];v[t*2]=v[f*2];v[t*2+1]=v[f*2+1];far.set([R,slope(A.warp[0],uv[f*2]/512),slope(A.warp[1],uv[f*2+1]/512)/(v1-v0)],t*3);face[t*2]=nv[f*2];face[t*2+1]=nv[f*2+1]}});
    b.setAttribute('position',new THREE.BufferAttribute(p,3));b.setAttribute('uv',new THREE.BufferAttribute(v,2));b.setAttribute('far',new THREE.BufferAttribute(far,3));b.setAttribute('face',new THREE.BufferAttribute(face,2));b.setIndex(new THREE.BufferAttribute(ix,1));
    const m=new THREE.Mesh(b,new THREE.ShaderMaterial({uniforms:{map:{value:tex(cut?T.near:T.far,1)},uK:glow},transparent:cut,side:THREE.DoubleSide,fog:false,vertexShader:`attribute vec3 far;attribute vec2 face;varying vec2 vUv,vN;varying vec3 vP,vF;void main(){vUv=uv;vP=position;vF=far;vN=face;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z+=${(2*camera.near*camera.far/(camera.far-camera.near)*(cut?-.03:.02)).toFixed(6)};}`, // near things count as 3% closer and the far picture as 2% further, so neither fights with the live ground
      fragmentShader:`uniform sampler2D map;uniform float uK;varying vec2 vUv,vN;varying vec3 vP,vF;${HDR_GL}void main(){if(cameraPosition.y<0.&&vP.y<.04)discard;vec2 u=vUv; // the mirror looks up from below: the ground must not cover its view
       if(vF.x>0.){vec3 o=vec3(0.,1.6,8.8),c=cameraPosition-o,d=normalize(vP-cameraPosition),e=normalize(vP-o);float b=dot(c,d);vec3 q=normalize(c+d*(sqrt(max(b*b-dot(c,c)+vF.x*vF.x,0.))-b));
        vec2 a=vec2(atan(q.x,-q.z)-atan(e.x,-e.z),asin(clamp(q.y,-1.,1.))-asin(clamp(e.y,-1.,1.))),f=normalize(vN+1e-5);u+=(a-2.*dot(a,f)*f)*vF.yz;}
       vec4 t=texture2D(map,u);${cut?'if(t.a<.03||u.y<0.||u.y>1.)discard;':''}gl_FragColor=vec4(hdr(t.rgb)*uK,${cut?'t.a':'1.'});\n#include <tonemapping_fragment>\n}`}));
    m.frustumCulled=false;m.renderOrder=cut?-3:0;g.add(m);return m};
  layer(A.far,false);if(A.near)layer(A.near,true);
  // light on the fighters: everything around the fight, plus one lamp where the scene's sun stands
  const es=new THREE.Scene(),et=tex(T.env,1),em=new THREE.Mesh(new THREE.SphereGeometry(10,64,32),new THREE.ShaderMaterial({uniforms:{map:{value:et}},side:THREE.BackSide,toneMapped:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D map;varying vec3 d;${HDR_GL}void main(){vec3 n=normalize(d);gl_FragColor=vec4(hdr(texture2DLodEXT(map,vec2(.5+atan(n.x,-n.z)*.1591549,.5+asin(clamp(n.y,-1.,1.))*.3183099),0.).rgb)*float(${o.env??1}),1.);}`,extensions:{shaderTextureLOD:true}}));
  es.add(em);const envT=pmrem.fromScene(es,0,.1,50),env=envT.texture;em.geometry.dispose();em.material.dispose();et.dispose();
  const s=A.sun,d=new THREE.DirectionalLight(new THREE.Color(...(o.sunCol||s.col)),(o.sun??1)*s.k*A.gain/PI);d.position.set(...(o.sunDir||s.d)).normalize().multiplyScalar(18);d.castShadow=true;d.shadow.mapSize.set(2048,2048);
  Object.assign(d.shadow.camera,{left:-9,right:9,top:7,bottom:-3,near:1,far:40});d.shadow.bias=-.0004;d.shadow.normalBias=.02;d.userData.x=d.position.x;g.add(d,d.target);
  if(o.fill){const f=new THREE.DirectionalLight(o.fill[0],o.fill[1]);f.position.set(...(o.fill[2]||[-4,5,9]));g.add(f)}
  // the live ground; on High its wet or polished parts mirror the fighters
  const lm=tex(T.lm,1),fn=tex(T.n,0,1),wear=tex(T.wear,0,1),fm=new THREE.MeshStandardMaterial({map:tex(T.c,1,1),normalMap:fn,transparent:true,metalness:(F.metal||0)*.4,roughness:1}),fu={tNR:{value:fn},tWear:{value:wear},tLm:{value:lm},tMir:{value:null},uTM:{value:new THREE.Matrix4()},uMir:{value:0},tMark:{value:T.mark?tex(T.mark,1):null}};
  let mir=null;if(F.wet||o.mirror){mir=new THREE.Reflector(new THREE.PlaneGeometry(2*H,z1-z0),{textureWidth:W*.6,textureHeight:H*.6,clipBias:.003});mir.rotation.x=-PI/2;mir.position.set(0,0,(z0+z1)/2);fu.tMir.value=mir.getRenderTarget().texture;
    const draw=mir.onBeforeRender;mir.onBeforeRender=function(r,...a){const v=r.toneMapping;Object.defineProperty(r,'toneMapping',{get:()=>v,set(){},configurable:true});draw.call(this,r,...a);Object.defineProperty(r,'toneMapping',{value:v,writable:true,configurable:true,enumerable:true})}; // Reflector switches tone mapping off, which would build every shader twice
    fu.uTM.value=mir.material.uniforms.textureMatrix.value;
    mir.material=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});const box=new THREE.Group();box.add(mir);g.add(box)} // this mesh draws nothing itself: being drawn is what refreshes the mirror picture
  fm.defines={...fm.defines,NO_EDGE:1};fm.customProgramCacheKey=()=>'floor'+i; // the shader below has this arena's sizes written into it, so arenas must not share it
  fm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,fu);const f1=n=>Number(n).toFixed(4),LB=THREE.ShaderChunk.lights_fragment_begin,cutAt=LB.indexOf('#if ( NUM_DIR_LIGHTS > 0 )');
    sh.vertexShader='varying vec3 vP;varying vec4 vM;uniform mat4 uTM;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvP=position;vM=uTM*vec4(position.x,-position.z+${f1((z0+z1)/2)},0.,1.);`);
    sh.fragmentShader=`varying vec3 vP;varying vec4 vM;uniform sampler2D tNR,tWear,tLm,tMir,tMark;uniform float uMir;${HDR_GL}\n${o.vary||o.drift?`float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1.,0.)),f.x),mix(fh(i+vec2(0.,1.)),fh(i+vec2(1.,1.)),f.x),f.y);}\nfloat ridge(vec2 p){p.y+=.35*fn(p*.45);return .78*fn(p*vec2(.5,1.25))+.2*fn(p*vec2(1.3,3.1)+7.)+.02*fn(p*vec2(4.,9.));}\n`:''}`+sh.fragmentShader
      .replace('#include <map_fragment>',`vec3 nr;${o.vary&&renderer.capabilities.isWebGL2?`{vec2 gx=dFdx(vUv),gy=dFdy(vUv);float k=fn(vP.xz*.38)*9.,i=floor(k);vec2 oa=fract(sin(vec2(3.1,7.7)*i)*43.7),ob=fract(sin(vec2(3.1,7.7)*(i+1.))*43.7);vec4 ca=texture2DGradEXT(map,vUv+oa,gx,gy),cb=texture2DGradEXT(map,vUv+ob,gx,gy);
        float w=smoothstep(.3,.7,k-i-.35*dot(ca.rgb-cb.rgb,vec3(1.)));diffuseColor*=mix(ca,cb,w);nr=mix(texture2DGradEXT(tNR,vUv+oa,gx,gy).rgb,texture2DGradEXT(tNR,vUv+ob,gx,gy).rgb,w);float ms=fn(vP.xz*.8+11.)*.65+fn(vP.xz*2.6)*.35;diffuseColor.rgb*=mix(vec3(.66,.84,.56),vec3(1.14,1.06,.96),smoothstep(.3,.66,ms));}`:'\n#include <map_fragment>\nnr=texture2D(tNR,vUv).rgb;'}
        ${o.drift?'diffuseColor.rgb=max(diffuseColor.rgb,vec3(.4,.43,.48));':''}vec3 wr=texture2D(tWear,vec2(vP.x,-vP.z)/${f1(F.L)}).rgb;diffuseColor.rgb*=(1.-.55*wr.r)*wr.g*2.;
        ${F.mark?`vec4 mk=texture2D(tMark,vec2(vP.x/${f1(2*H)}+.5,${f1(z1/(z1-z0))}-vP.z/${f1(z1-z0)}));diffuseColor.rgb=mix(diffuseColor.rgb,mk.rgb,mk.a);`:''}
        diffuseColor.a=smoothstep(${f1(F.half)},${f1(F.half-(o.edge??1.2))},abs(vP.x))*smoothstep(-7.6,-4.6,vP.z);`)
      .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(clamp(nr.b*${f1(F.rough)},.04,1.),${f1(F.wet_rough)},wr.r);`)
      .replace('#include <normal_fragment_maps>',`vec2 nx=(nr.rg*2.-1.)*${f1(F.nor)}*(1.-wr.r);${o.drift?`{vec2 q=vP.xz;float e=.04,h=ridge(q);nx-=vec2(ridge(q+vec2(e,0.))-h,-(ridge(q+vec2(0.,e))-h))/e*${f1(o.drift)};}`:''}normal=normalize((viewMatrix*vec4(nx.x,sqrt(max(1.-dot(nx,nx),.05)),-nx.y,0.)).xyz);`)
      .replace('#include <lights_fragment_begin>',LB.slice(0,cutAt)+'vec3 dD=reflectedLight.directDiffuse*.4,dS=reflectedLight.directSpecular*.2;float shd=1.;\n'+LB.slice(cutAt).replace(/directLight\.color \*= all\( bvec2\( directLight\.visible, receiveShadow \) \) \? (getShadow\( directionalShadowMap[^;]*?) : 1\.0;/,'{float s1=$1;shd=min(shd,s1);directLight.color*=s1;}')+`\nreflectedLight.directDiffuse=dD;reflectedLight.directSpecular=mix(dS,min(reflectedLight.directSpecular,vec3(1.3)),${f1(o.glare??0)});`)
      .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
        iblIrradiance=vec3(0.);irradiance=hdr(texture2D(tLm,vec2(vP.x/${f1(2*H)}+.5,${f1(z1/(z1-z0))}-vP.z/${f1(z1-z0)})).rgb)*PI*mix(${f1(o.shade??.35)},1.,shd)*clamp(1.+dot(vec2(nx.x,-nx.y),vec2(${f1(s.d[0]/Math.hypot(...s.d))},${f1(s.d[2]/Math.hypot(...s.d))}))*${f1((o.relief??.8)/Math.max(.45,s.d[1]/Math.hypot(...s.d)))}*mix(.3,1.,shd),.45,1.7);
        if(uMir>0.){vec2 q=vM.xy/vM.w+nx*.05;vec3 m=texture2D(tMir,q).rgb;radiance=mix(radiance,min(m/max(1.12-m,vec3(.12)),vec3(1.6)),uMir*${o.mirror?f1(o.mirror):'wr.r'}*.9);}`)};
  const flo=new THREE.Mesh(new THREE.PlaneGeometry(2*H,z1-z0).rotateX(-PI/2).translate(0,0,(z0+z1)/2),fm);{const p=flo.geometry.attributes.position,q=flo.geometry.attributes.uv;for(let k=0;k<p.count;k++)q.setXY(k,p.getX(k)/F.size,-p.getZ(k)/F.size)}
  flo.renderOrder=-2;flo.receiveShadow=true;g.add(flo);
  for(const p of o.parts||[]){const m=particles(p);g.add(m);tick.push(m)}
  for(const[k,l,q]of o.fx||[]){const m=plumes(k,l,q);g.add(m);tick.push(m)}
  if(o.falls){const m=fallingWater(o.falls);g.add(m);tick.push(m)}
  const dk=d.intensity,storm=s=>{const c=s%11,f=o.storm&&c<.9?Math.max(0,Math.sin(c*15))*(1-c/.9)*(c<.12||c>.25?1:0):0;const k=ARENAFX?.light(s)??1;glow.value=(1+f*1.1)*k;d.intensity=dk*(1+f*1.6)*(.45*k+.55);if(curStage===i)skyEdge.intensity=(o.sky?.[1]??1)*(1+f*1.8)*(.5*k+.5)}; // the fighters stay readable when the arena goes dark
 // lightning lights the whole valley: two strikes, never a fast flicker (light-sensitive players)
  g.userData={rim:g.userData0,bg:new THREE.Color(0x000000),fog:null,env,sun:d,look:{bg:1,ao:.3,...o.look},sky:o.sky||['#ffe6cc',1,.4,1],ground:o.ground||['#808080',.4],update:t=>{const s=t/60;for(const m of tick)m.userData.u.uTime.value=s;fu.uMir.value=mir&&mir.visible?1:0;storm(s)},
    free(){envT.dispose();d.dispose();mir?.getRenderTarget().dispose();g.traverse(m=>{m.geometry?.dispose();const M=m.material;if(M){for(const k of['map','normalMap'])M[k]?.dispose();const t=M.uniforms?.map?.value;if(t&&!Object.values(fxTex).includes(t))t.dispose();M.dispose()}});lm.dispose();wear.dispose();fu.tMark.value?.dispose()}};
  return g}
const STAGES=[
{name:'City Siege',build(){return photoArena(0,{edge:.6,sky:['#ffc27a',1.5,.5,1],ground:['#8a6a4c',.5],look:{con:1.1,sat:1.04,dark:[-.012,-.004,.016],lite:[.028,.008,-.022]},env:1.6,fill:['#ffe2c8',1.25,[-4,5,10]], // a wrecked avenue at dusk: burning wrecks, smoke, ash on the wind
  parts:[{n:500,box:[-30,30,0,20,-40,8],vel:[1.2,-.6,0],size:2.4,color:'#ffb060',opacity:.7,sway:1.4,flicker:1}],
  fx:[['smoke',[[-7,2,-37,26,.8],[9,2,-45,34,.8],[-14,14,-26,16,.7],[15.5,13,-42,20,.7]],{col:[.2,.17,.15],fps:12}],['fire',[[-6.4,1,-15.4,2.6],[-5.2,.7,-15.2,1.7],[5.4,1,-23.4,3],[6.4,.8,-23,2],[-9,2,-37,5],[-6.5,1.6,-36.5,3.4],[8,1.6,-45,5.4],[-14.6,13,-25,3.4],[14.6,10,-41,4]]]]})}},
{name:'Airport Showdown',build(){return photoArena(1,{glare:.6,sky:['#fff1d8',.9,-.6,1],ground:['#a8a49a',.4],look:{con:1.07,sat:1.07,dark:[-.016,-.002,.022],lite:[.014,.008,-.006]}, // the apron of a big airport on a bright afternoon
  parts:[{n:160,box:[-26,26,0,8,-26,8],vel:[1.4,.1,0],size:2,color:'#ffffff',opacity:.35,sway:1}]})}},
{name:'Last Stand',build(){return photoArena(2,{glare:.35,sky:['#ffad66',1.5,-.5,1],ground:['#8a6648',.5],look:{con:1.1,sat:1.02,dark:[.004,-.004,.006],lite:[.030,.010,-.024]},env:1.3,fill:['#ffe2c8',1,[-4,5,10]], // the end of a battlefield at dusk: a fort in ruins, a warship broken in the hills
  parts:[{n:420,box:[-30,30,0,16,-40,8],vel:[1.8,.35,0],size:2.4,color:'#ff9a50',opacity:.7,sway:1.2,flicker:1}],
  fx:[['smoke',[[20,5,-116,70,.8],[46,9,-126,90,.8],[-22,2,-46,26,.7],[8.8,1,-15.9,7,.5]],{col:[.2,.16,.14],fps:12}],['fire',[[17,4,-114,13],[25,4,-114,9],[43,7,-122,16],[-20.5,1,-40,4],[8.2,.9,-15.6,2.2],[-1.5,.75,-14,1.1],[4,0,-44,3.4]]]]})}},
{name:'Jungle Falls',build(){return photoArena(3,{vary:1, sky:['#e2f0d6',1,.4,1],ground:['#6f7a4c',.45],look:{con:1.09,sat:1.08,dark:[-.018,.006,.008],lite:[.012,.014,-.014]}, // a drowned fort in the rainforest, a great waterfall behind it
  falls:[[3,-1.2,28.4,-48,9.6],[-7.5,-1.2,29.6,-50.6,2.7],[13.4,-1.2,30.2,-50.6,1.9]],
  parts:[{n:260,box:[-26,26,0,14,-30,6],vel:[.3,-.15,0],size:2.6,color:'#fff0c0',opacity:.6,sway:.8},{n:120,box:[-22,22,.3,6,-18,6],vel:[.2,.1,.1],size:4,color:'#d8ff7a',flicker:1,sway:1.2}],
  fx:[['smoke',[[-1,-2,-46.5,13,.5],[4,-2,-46,15,.5],[8,-2,-46.5,12,.5],[-7.6,-2,-49,9,.4],[13.4,-2,-49,8,.4]],{col:[12,14,13.5],fps:14,wide:.9}]]})}},
{name:'Orbital Ring',build(){return photoArena(4,{glare:.5,sky:['#9cc6ff',1.5,.6,.8],ground:['#59626e',.4],look:{con:1.12,sat:1.02,dark:[-.018,-.002,.028],lite:[-.004,.004,.014]},mirror:.16, // the open deck of a station as big as a moon, the Earth below
  parts:[{n:300,box:[-30,30,-2,16,-34,6],vel:[.15,.05,.3],size:2,color:'#a8c8ff',opacity:.5,sway:.3}]})}},
{name:'Asgard',build(){return photoArena(5,{glare:.4,sky:['#ffdca4',1.4,-.7,1],ground:['#c9ab86',.45],look:{con:1.06,sat:1.05,dark:[-.002,-.004,.014],lite:[.026,.014,-.018]},mirror:.3,env:2.2,fill:['#ffe6c8',1.8,[-4,5,10]], // a marble terrace over the sea, the golden city on the cliffs beyond
  parts:[{n:260,box:[-26,26,0,14,-30,8],vel:[.5,.25,0],size:3,color:'#ffd88a',opacity:.7,sway:1,flicker:1}],
  fx:[['fire',[[-2.6,1.36,-10.4,1.5],[2.6,1.36,-10.4,1.5],[-12.4,1.36,-10.4,1.5],[12.4,1.36,-10.4,1.5]]]]})}},
{name:'Wyrm Dunes',build(){return photoArena(6,{glare:.7,sky:['#ffd9a4',1.2,.7,1],ground:['#c08f58',.5],look:{con:1.09,sat:1.03,dark:[.010,-.002,.004],lite:[.026,.010,-.022]},env:1.7,fill:['#ffe6c4',1.3,[-4,5,10]], // a sea of sand, and something enormous coming up through it
  parts:[{n:500,box:[-28,28,0,5,-30,8],vel:[5,.1,.6],size:2,color:'#ffd8a0',opacity:.4,sway:.6},{n:70,box:[-60,60,0,5,-60,-18],vel:[6,.1,0],size:230,color:'#e0a870',opacity:.05,sway:2,additive:false}],
  fx:[['smoke',[[60,-4,-146,34,.7],[70,-4,-150,28,.7],[-146,-4,-326,60,.7],[-34,-4,-334,56,.7]],{col:[12,8.2,5.2],fps:10,wide:.9}]]})}},
{name:'Molten Foundry',build(){return photoArena(7,{ sky:['#ff8a3a',1.7,-.7,.5],ground:['#5e3c26',.5],look:{con:1.12,sat:1.05,dark:[-.020,.004,.020],lite:[.034,.006,-.028]}, // an old steelworks at work: a ladle pours, a river of steel crosses the hall
  parts:[{n:260,box:[-24,24,0,12,-26,4],vel:[.3,1.1,.1],size:2.6,color:'#ff9a40',opacity:.8,sway:.7,flicker:1},{n:220,box:[-7.6,-1.8,1.2,4.6,-29,-25],vel:[.7,2.4,.5],size:3.4,color:'#ffc070',opacity:1,sway:.5,flicker:1}],
  fx:[['smoke',[[-4.6,1.4,-26.8,15,.35],[3.5,2,-50,20,.35]],{col:[4,2.6,1.7],fps:14}],['fire',[[-4.9,1.35,-26.6,1.8],[-4,1.35,-26.4,1.3],[3.2,1.6,-50.4,3],[-11.6,.9,-9.2,1.1]]]]})}},
{name:'Stormbreak Summit',build(){return photoArena(8,{drift:.3,relief:.5,glare:.5,sky:['#cfe0ff',.8,.5,1],ground:['#a9bbd4',.3],look:{con:1.11,sat:.98,dark:[-.022,-.002,.030],lite:[-.006,.004,.014]},storm:1, // a titan's sword standing in a glacier, the highest peaks behind it, a storm rolling in
  parts:[{n:900,box:[-22,22,0,13,-26,8],vel:[3.4,-1.6,.4],size:3,color:'#ffffff',opacity:.8,sway:.9,additive:false},{n:60,box:[-50,50,0,7,-50,-14],vel:[7,0,0],size:240,color:'#e8f0ff',opacity:.05,sway:2,additive:false}]})}},
{name:'Skyline Rooftop',build(){return photoArena(9,{env:2,sky:['#ffac70',1.6,.6,.8],ground:['#6d564a',.5],look:{con:1.1,sat:1.05,dark:[-.004,-.008,.026],lite:[.034,.004,-.016]},fill:['#ffdcc2',1.7,[-4,5,10]], // a helipad over a burning city at the end of the day
  parts:[{n:380,box:[-26,26,0,16,-26,8],vel:[1.8,.5,0],size:2.4,color:'#ffa060',opacity:.8,sway:1.2,flicker:1}],
  fx:[['smoke',[[-96,-20,-300,130,.8],[60,-10,-380,170,.8],[190,-30,-420,150,.7]],{col:[.22,.15,.13],fps:9}],['fire',[[-92,-22,-298,26],[-104,-24,-300,18],[64,-12,-378,34]]]]})}}];
STAGES.forEach((s,i)=>{let g;Object.defineProperty(s,'g',{get:()=>g||(g=s.build())});s.drop=()=>{if(!g)return;g.userData.free();g=arenaIm[i]=null}}); // built when it is needed, after arenaReady; its pictures are unpacked afresh the next time
let curStage=-1;
function useStage(i){if(curStage===i)return;if(curStage>=0)scene.remove(STAGES[curStage].g);STAGES.forEach((s,k)=>{if(k!==i&&k!==curStage)s.drop()});curStage=i; // pictures are big: only this arena and the last one stay in memory
  const g=STAGES[i].g;scene.add(g);scene.background=g.userData.bg;scene.fog=g.userData.fog;scene.environment=g.userData.env;const L=g.userData.look||{};grade.uniforms.uLook.value.set(L.exp??1,L.con??1.08,L.sat??1.05,L.warm??0);grade.uniforms.uDark.value.set(...(L.dark||[-.014,0,.018]));grade.uniforms.uLite.value.set(...(L.lite||[.018,.006,-.014]));
  {const[c,k,x,y]=g.userData.sky,[e,m]=g.userData.ground;skyEdge.color.set(c);skyEdge.intensity=k;skyEdge.position.set(x*9,y*9,-9);bounce.groundColor.set(e);bounce.intensity=m*3}
  uFocus.value.w=bgLight=L.bg??.85;uFocus.value.z=.25;grade.uniforms.uAoFar.value=L.ao??1;stageGfx(g)}
// how far the lens is focused (metres), and the shadow area that moves along with the fight in steps, so shadows keep their detail without crawling
const BURN_N=8,burns=[]; // marks left by lightning, meteors and rockets: embers for a moment, then a dark patch that fades
function scorch(x,k){if(quiet)return;burns.push({x:wx(x),z:R(-.12,.2),s:k*R(.9,1.15),r:R(1,9),t:0});if(burns.length>BURN_N)burns.shift()}
const contact=(()=>{const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2).rotateX(-PI/2);g.setIndex(q.index);g.setAttribute('position',q.attributes.position);for(const n of['aP','aS']){const a=new THREE.InstancedBufferAttribute(new Float32Array((9+BURN_N)*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a)}g.instanceCount=0;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{map:{value:null}},transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:'attribute vec4 aP,aS;varying vec2 u;varying vec3 a;void main(){u=position.xz;a=vec3(aS.zw,aP.w);gl_Position=projectionMatrix*viewMatrix*vec4(aP.x+position.x*aS.x,.012,aP.z+position.z*aS.y,1.);}',
    fragmentShader:`uniform sampler2D map;varying vec2 u;varying vec3 a;void main(){float r=dot(u,u);if(r>1.)discard;if(a.z<.5){gl_FragColor=vec4(0.,0.,0.,a.x*(1.-r)*(1.-r));return;}
      float q=floor(mod(a.z*3.,4.)),c=cos(a.z*5.),s=sin(a.z*5.),d=sqrt(r),p=texture2D(map,(mat2(c,-s,s,c)*u*.5+.5+vec2(mod(q,2.),floor(q*.5)))*.5).r,k=max(pow(1.-d,1.4),p*.62*smoothstep(1.,.5,d))*(.85+.15*sin(u.x*23.+a.z)*sin(u.y*19.-a.z));gl_FragColor=vec4(vec3(.02,.013,.009)+vec3(1.6,.42,.07)*a.y*a.y*p*smoothstep(.95,.3,d),a.x*k);}`}));m.frustumCulled=false;m.renderOrder=-1;scene.add(m);return m})();
function groundThem(L,dt=0){const P=contact.geometry.attributes.aP,S=contact.geometry.attributes.aS,ao=gfxQ().ao?.75:1;let n=0;const put=(b,sx,sz,k,lift)=>{b.getWorldPosition(_hp);const h=Math.max(0,_hp.y-lift),a=k*ao*Math.max(0,1-h*(lift>.5?.45:2.2));if(a<.02||n>8)return;P.setXYZW(n,_hp.x,0,_hp.z,1);S.setXYZW(n++,sx*(1+h*.4),sz*(1+h*.4),a,0)};
  for(const f of L){const av=f.av;if(!av?.B?.Hips||!av.inner.visible||!av.wrap.visible)continue;const s=f.ch.scale;put(av.B.Hips,.72*s,.42*s,.5,1);put(av.B.LeftFoot,.26*s,.2*s,.8,.1*s);put(av.B.RightFoot,.26*s,.2*s,.8,.1*s)}
  for(const b of burns){b.t+=dt;const a=cl((10-b.t)/5,0,1);if(!a)continue;P.setXYZW(n,b.x,0,b.z,b.r);S.setXYZW(n++,b.s,b.s*.8,.8*a,Math.max(.001,1-b.t/1.8))}
  contact.geometry.instanceCount=n;contact.visible=n>0;P.needsUpdate=S.needsUpdate=true}
let bgLight=1; // how bright this arena's background is behind the fighters
function aimLens(dist,close=0){uFocus.value.x=dist+lerp(3.2,1.3,close);uFocus.value.y=lerp(24,7,close);const d=curStage>=0&&STAGES[curStage].g.userData.sun;if(d){const x=Math.round(camera.position.x/2)*2;d.position.x=d.userData.x+x;d.target.position.x=x}}
// pooled hit lights so impacts light up the fighters
const hitLights=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffffff,0,6);scene.add(l);return l});let hlI=0;
function flashLight(x,y,col,i=12){if(quiet)return;const l=hitLights[hlI++%gfx.hits];l.position.set(wx(x),wy(y),1);l.color.set(col).lerp(CC.set('#fff0dc'),.6);l.intensity=i}

// ================= carnage: blood, broken ground, X-ray bone breaks =================
// Display only: nothing here touches the fight state, so rollback and the simulated matches never see it.
const CM4=new THREE.Matrix4(),CQ=new THREE.Quaternion(),CV=new THREE.Vector3(),CS=new THREE.Vector3(),CC=new THREE.Color();
function instPool(geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);CM4.makeScale(0,0,0);for(let i=0;i<n;i++)m.setMatrixAt(i,CM4);scene.add(m);return m}
const hideInst=(m,i)=>{CM4.makeScale(0,0,0);m.setMatrixAt(i,CM4);m.instanceMatrix.needsUpdate=true};
// four hand-splashed shapes in one texture
const splatTex=ctex(512,512,x=>{x.fillStyle='#000';x.fillRect(0,0,512,512);x.fillStyle='#fff';for(let q=0;q<4;q++){const cx=128+q%2*256,cy=128+(q>>1)*256,blob=(px,py,r)=>{x.beginPath();for(let i=0;i<=22;i++){const a=i/22*PI*2,rr=r*(i%22?R(.78,1.12):1);x.lineTo(px+Math.cos(a)*rr,py+Math.sin(a)*rr)}x.fill()};
  x.save();x.beginPath();x.rect(cx-124,cy-124,248,248);x.clip();blob(cx,cy,R(38,56));for(let i=0;i<9;i++){const a=R(0,PI*2),d=R(30,60);blob(cx+Math.cos(a)*d,cy+Math.sin(a)*d,R(12,30))}
  for(let i=0;i<26;i++){const a=R(0,PI*2),d=R(62,112),r=R(1.5,8);blob(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r);if(r>4){x.lineWidth=r*.7;x.strokeStyle='#fff';x.beginPath();x.moveTo(cx+Math.cos(a)*40,cy+Math.sin(a)*40);x.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);x.stroke()}}x.restore()}});splatTex.encoding=THREE.LinearEncoding;
const crackTex=ctex(512,512,x=>{x.lineCap='round';const limb=(px,py,a,w,len)=>{for(let k=0;k<len;k++){const nx=px+Math.cos(a)*R(14,30),ny=py+Math.sin(a)*R(14,30);x.strokeStyle='rgba(0,0,0,.95)';x.lineWidth=w;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1.2;x.beginPath();x.moveTo(px+w*.6,py+w*.6);x.lineTo(nx+w*.6,ny+w*.6);x.stroke();
    px=nx;py=ny;a+=R(-.55,.55);w*=.84;if(Math.random()<.28&&w>1.6)limb(px,py,a+R(-1.1,1.1),w*.7,len-k-2);if(Math.hypot(px-256,py-256)>244)return}};
  const g=x.createRadialGradient(256,256,0,256,256,90);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,512,512);for(let i=0;i<13;i++)limb(256+R(-10,10),256+R(-10,10),i/13*PI*2+R(-.2,.2),R(6,12),14)});
const puffTex=ctex(128,128,x=>{for(let i=0;i<46;i++){const a=R(0,PI*2),d=R(0,34),px=64+Math.cos(a)*d,py=64+Math.sin(a)*d,r=R(9,27),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.26)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}});
const flatPlane=()=>{const g=new THREE.PlaneGeometry(1,1);g.rotateX(-PI/2);return g};
const DROP_N=460,ROCK_N=150,SPLAT_N=150,CRACK_N=12;
const drops=Array.from({length:DROP_N},()=>({on:0,p:new THREE.Vector3(),v:new THREE.Vector3(),s:0})),rocks=Array.from({length:ROCK_N},()=>({on:0,p:new THREE.Vector3(),v:new THREE.Vector3(),ax:new THREE.Vector3(),a:0,w:0,s:0,wet:0})),splats=Array.from({length:SPLAT_N},()=>({g:1,k:1,x:0,z:0,s:0,r:0}));
let dropI=0,rockI=0,splatI=0,crackI=0,puffI=0,glowI=0;
const dropMesh=instPool(new THREE.SphereGeometry(1,7,6),new THREE.MeshStandardMaterial({color:'#7d0306',roughness:.12,envMapIntensity:1.3}),DROP_N);
const rockGeo=(()=>{const g=new THREE.DodecahedronGeometry(1,0),p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=Math.sin(v.x*12.9+v.y*78.2+v.z*37.7)*43758.5,f=.62+.55*(q-Math.floor(q));p.setXYZ(i,v.x*f*1.15,v.y*f*.8,v.z*f)}g.computeVertexNormals();return g})(); // no two corners alike: a splinter of stone, not a die
const rockMesh=instPool(rockGeo,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.85,flatShading:true}),ROCK_N);rockMesh.castShadow=true;for(let i=0;i<ROCK_N;i++)rockMesh.setColorAt(i,CC.set('#555'));
contact.material.uniforms.map.value=splatTex;
const splatMesh=(()=>{const g=flatPlane(),o=new Float32Array(SPLAT_N*2);for(let i=0;i<SPLAT_N;i++){o[i*2]=i%2*.5;o[i*2+1]=(i>>1)%2*.5}g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,2));
  const m=new THREE.MeshStandardMaterial({color:'#2c0103',roughness:.34,envMapIntensity:.22,alphaMap:splatTex,transparent:true,opacity:.94,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  m.onBeforeCompile=s=>{s.vertexShader='attribute vec2 aO;\n'+s.vertexShader.replace('#include <uv_vertex>','vUv=uv*.5+aO;');s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.5;material.specularF90=.12;')};const q=instPool(g,m,SPLAT_N);q.renderOrder=2;return q})();
const crackMesh=instPool(flatPlane(),new THREE.MeshBasicMaterial({map:crackTex,transparent:true,opacity:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),CRACK_N);crackMesh.renderOrder=1;
const crackGlow=Array.from({length:4},()=>{const m=new THREE.Mesh(flatPlane(),new THREE.ShaderMaterial({uniforms:{t:{value:crackTex},c:{value:new THREE.Color()},k:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;uniform vec3 c;uniform float k;varying vec2 u;void main(){float a=texture2D(t,u).a,r=length(u-.5);gl_FragColor=vec4(c*3.*k,a*k*smoothstep(.5,.1,r));}'}));m.visible=false;m.renderOrder=3;scene.add(m);return m});
const puffs=Array.from({length:34},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,transparent:true,opacity:0,depthWrite:false}));s.visible=false;s.userData={t:1,life:1,s:1,o:0,v:new THREE.Vector3()};s.renderOrder=4;scene.add(s);return s});
function puff(x,y,z,col,size,life,op,vx=0,vy=.3){if(quiet)return;const s=puffs[puffI++%puffs.length],u=s.userData;s.position.set(x,y,z);s.material.color.set(col);s.material.rotation=R(0,6);u.t=0;u.life=life;u.s=size;u.o=op;u.v.set(vx,vy,R(-.15,.15));s.visible=true}
const ARENAFX=window.makeArenaFx?.({THREE,scene,R,cl,W,wx,libFile,inflate,puff,launch,chunk,sfx:(...a)=>sfx(...a),lowGfx:()=>gfxQ().parts<.5,parts:()=>gfxQ().parts,crackTex,flatPlane,particles,plumes,fxReady,rockGeo,look:(v,w)=>{const L=STAGES[curStage]?.g.userData.look||{};grade.uniforms.uLook.value.set((L.exp??1)*(1-.035*v),(L.con??1.08)+.045*v,(L.sat??1.05)-.07*v,(L.warm??0)+w*v)},unpackImage:async(u,srgb)=>{const im=new Image();im.src=u;await im.decode();const t=new THREE.Texture(im);t.flipY=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(srgb)t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t}});
// everything small that flies off a hit, in one draw call: hot sparks (0), sweat and spit (1), splashes of blood (2), grit (3), and the flash of the blow itself (4)
const FLY_N=420,fly=Array.from({length:FLY_N},()=>({on:0,k:0,t:0,life:1,s:1,g:0,drag:0,p:new THREE.Vector3(),v:new THREE.Vector3(),c:new THREE.Color()}));let flyI=0,flyLive=0;
const flyMesh=(()=>{const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.setIndex(q.index);g.setAttribute('position',q.attributes.position);for(const n of['aP','aV','aC']){const a=new THREE.InstancedBufferAttribute(new Float32Array(FLY_N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a)}g.instanceCount=0;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{splat:{value:splatTex}},transparent:true,depthWrite:true,toneMapped:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec4 aP,aV,aC;varying vec2 u;varying vec4 c;varying float k,id;void main(){u=uv*2.-1.;c=aC;k=aV.w;id=float(gl_InstanceID);vec4 p=viewMatrix*vec4(aP.xyz,1.);vec2 v=(mat3(viewMatrix)*aV.xyz).xy;float sp=length(v);vec2 d=sp>.02?v/sp:vec2(0.,1.);
      float l=k<.5?1.+sp*2.4:k<1.5?1.+sp*.5:k<2.5?1.+sp*.16:1.;p.xy+=(d*position.y*l+vec2(-d.y,d.x)*position.x)*aP.w;p.z+=k>3.5?.35:.04;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform sampler2D splat;varying vec2 u;varying vec4 c;varying float k,id;void main(){float r=length(u);
      if(k<.5){float a=smoothstep(1.,.1,abs(u.x))*smoothstep(1.,.4,abs(u.y));if(a<.2)discard;gl_FragColor=vec4(mix(c.rgb,vec3(1.,.93,.8),a*a*.8)*c.a*a*1.7,0.);}
      else if(k<1.5){float a=smoothstep(1.,.55,r);if(a<.3)discard;float h=smoothstep(.5,0.,length(u-vec2(-.25,.35)));gl_FragColor=vec4(c.rgb*(.25+1.3*h),1.)*a*c.a*.55;}
      else if(k<2.5){vec2 q=vec2(mod(id,2.),mod(floor(id*.5),2.));float a=texture2D(splat,(u*.5+.5+q)*.5).r*smoothstep(1.,.8,r);a=smoothstep(1.02-c.a,1.12-c.a,a);if(a<.35)discard;gl_FragColor=vec4(c.rgb*(.55+.6*smoothstep(-.6,.8,u.x)),1.)*a;}
      else if(k<3.5){if(r>.8)discard;gl_FragColor=vec4(c.rgb*(.6+.5*u.y),1.)*c.a;}
      else{float an=atan(u.y,u.x),f=.62+.2*sin(an*5.+id)+.18*sin(an*11.-id*2.);float a=pow(max(0.,1.-r/f),2.2)*c.a;if(a<.01)discard;gl_FragColor=vec4(mix(c.rgb,vec3(1.,.95,.86),a)*a*1.25,0.);}}`}));
  m.frustumCulled=false;m.renderOrder=5;scene.add(m);return m})();
function launch(k,x,y,z,vx,vy,vz,s,life,col,g=9.8,drag=1){if(quiet)return;const f=fly[flyI++%FLY_N];f.on=1;f.k=k;f.t=0;f.life=life;f.s=s;f.g=g;f.drag=drag;f.p.set(x,y,z);f.v.set(vx,vy,vz);f.c.set(col);flyLive=1}
// a solid blow: the flash, sweat off the skin, and grit
function impact(x,y,dir,pow,col){if(quiet)return;const X0=wx(x),Y0=wy(y);launch(4,X0,Y0,.3,0,0,0,.5+pow*.42,.1+pow*.03,'#'+CC.set(col).lerp(new THREE.Color('#ffd9a8'),.6).getHexString(),0,0);
  for(let i=0;i<8+pow*12;i++){const a=R(-1.1,1.1),v=R(1,4.6)*pow**.4;launch(1,X0+R(-.05,.05),Y0+R(-.08,.08),R(.05,.3),dir*Math.cos(a)*v,Math.sin(a)*v+.8,R(-.8,1.4),R(.012,.03),R(.3,.6),'#dfe8f2',9.8,1.6)}
  puff(X0,Y0,.25,'#cfc6bb',.35+pow*.3,.26,.2,dir*.8,.2)}
function updFly(dt){if(!flyLive)return;const g=flyMesh.geometry,P=g.attributes.aP,V=g.attributes.aV,C=g.attributes.aC;let n=0;
  for(const f of fly){if(!f.on)continue;f.t+=dt/f.life;if(f.t>=1){f.on=0;continue}f.v.y-=f.g*dt;f.v.multiplyScalar(Math.max(0,1-f.drag*dt));f.p.addScaledVector(f.v,dt);if(f.p.y<.012&&f.k<4){if(f.k===2){f.on=0;continue}f.p.y=.012;f.v.y*=-.38;f.v.x*=.6;f.v.z*=.6}
    const o=n++*4,a=f.k===0?(1-f.t)**.7:f.k===4?(1-f.t)**1.5:f.k===2?1-f.t*f.t:1-f.t**3;f.p.toArray(P.array,o);P.array[o+3]=f.s*(f.k===2?.5+1.2*Math.sqrt(f.t):f.k===4?.7+.6*f.t:1);f.v.toArray(V.array,o);V.array[o+3]=f.k;C.array[o]=f.c.r;C.array[o+1]=f.c.g;C.array[o+2]=f.c.b;C.array[o+3]=a}
  g.instanceCount=n;P.needsUpdate=V.needsUpdate=C.needsUpdate=true;flyLive=n}
// the guard: a clear field in front of the arms that lights up where the blow lands. Its colour is what is left of the guard: blue, orange, red
const guardGeo=(()=>{const g=new THREE.SphereGeometry(1,40,28,PI*.5-1.05,2.1,PI*.5-1.1,2.2);SHARED_GEO.add(g);return g})();
function guardMesh(av){const m=new THREE.Mesh(guardGeo,new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color()},a:{value:0},h:{value:0},t:{value:0},at:{value:new THREE.Vector3(0,0,1)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false,
    vertexShader:'varying vec3 p,n,v;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader:`uniform vec3 c,at;uniform float a,h,t;varying vec3 p,n,v;float hx(vec2 q){q*=vec2(1.,1.1547);q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);return max(f.x*1.5+f.y,f.y*2.);}
     void main(){float f=1.-abs(dot(normalize(n),normalize(v))),yy=abs(p.y),edge=smoothstep(.62,.86,max(yy,abs(p.x)*1.02)),fade=1.-smoothstep(.84,.89,max(yy,abs(p.x)*1.02));vec2 q=vec2(p.x*9.,p.y*9.);
      float cell=smoothstep(.86,.98,hx(q)),d=distance(p,at),ring=h*smoothstep(.16,0.,abs(d-(1.-h)*1.5))*1.3,near=h*exp(-d*d*5.);
      float k=pow(max(f,.0001),2.)*.5+edge*.42+cell*(.07+.75*near+.4*ring)+near*.6+ring*.35+.035;gl_FragColor=vec4(mix(c,vec3(1.),clamp(near*.7,0.,.8))*k*a*fade,1.);}`}));m.visible=false;m.renderOrder=6;m.frustumCulled=false;av.wrap.add(m);return av.guard=m}
function tickGuard(f,av,dt,t){const m=av.guard,on=f.state==='block',u=m.material.uniforms;av.shA=lerp(av.shA||0,on?1:0,dk(on?.45:.22,dt||1/60));m.visible=av.shA>.03;if(!m.visible)return;if(on)av.shLow=f.lowGuard;
  const s=f.ch.scale*(f.ch.rscale||1),low=av.shLow,hit=on?cl((f.lock||0)/10,0,1):0,q=f.guard??100;if(hit>(av.shH||0)+.3)u.at.value.set(R(-.18,.18),R(-.1,.45),.93).normalize();av.shH=hit;
  m.position.set(0,(low?.68:1.06)*s,.12*s);m.scale.set(.74*s,(low?.86:1.22)*s,.72*s);u.c.value.set(q>55?'#3f9dff':q>25?'#ff8a1e':'#ff2a22');u.a.value=av.shA*(.75+hit*.5);u.h.value=hit;u.t.value=t/60}
function splat(x,z,s,rate=6){const i=splatI++%SPLAT_N,q=splats[i];q.g=.25;q.k=rate;q.x=x;q.z=z;q.s=s;q.r=R(0,PI*2)}
// a spray of droplets thrown along the blow; each one arcs, falls and leaves its own mark on the floor
function blood(x,y,dir,pow=1,n=26){if(quiet)return;for(let i=0;i<n;i++){const d=drops[dropI++%DROP_N],sp=R(.6,5.6)*pow;d.on=1;d.p.set(wx(x)+R(-.06,.06),wy(y)+R(-.09,.09),R(-.05,.28));d.v.set(dir*sp*R(.25,1)+R(-.7,.7),R(-.7,3.3)*pow**.6,R(-1.5,2)*pow**.5);d.s=R(.0035,.0105)*(Math.random()<.14?1.9:1)}
  for(let i=0;i<2+pow*3;i++){const v=R(1.2,4.4)*pow**.6;launch(2,wx(x)+dir*R(0,.12),wy(y)+R(-.08,.08),R(.1,.34),dir*v,R(-.2,1.9),R(-.4,.7),R(.13,.34)*pow**.5,R(.16,.34),i%3?'#5c0307':'#7d060b',6,2.2)}
  for(let i=0;i<Math.min(4,1+pow*1.4);i++)puff(wx(x)+dir*R(0,.25),wy(y)+R(-.1,.1),.2,'#6a0407',R(.45,.85)*pow**.5,R(.3,.55),.62,dir*R(.6,1.8)*pow,R(-.1,.5))}
const tickShock=dt=>{SHK.t+=dt*1.9;SHK.chroma*=Math.exp(-dt*8);SHK.rad*=Math.exp(-dt*11)}; // runs through hit-stop, so a frozen frame sharpens up
const lens=[];function lensBlood(n){if(quiet)return;if(game?.fk>=0)n=Math.ceil(n/2);for(let i=0;i<n&&lens.length<26;i++){const e=Math.random()<.5;lens.push({x:e?R(0,W*.3)+(Math.random()<.5?0:W*.7):R(0,W),y:R(0,H),r:R(14,70),t:0,q:i%4,a:R(0,6)})}}
function chunk(x,y,z,vx,vy,vz,s,col,wet=0){const i=rockI++%ROCK_N,r=rocks[i];r.on=1;r.p.set(x,y,z);r.v.set(vx,vy,vz);r.ax.set(R(-1,1),R(-1,1),R(-1,1)).normalize();r.a=R(0,6);r.w=R(4,16);r.s=s;r.wet=wet;rockMesh.setColorAt(i,CC.set(col));rockMesh.instanceColor.needsUpdate=true}
// the floor gives way: a crack that stays, glowing for a moment in the hitter's colour, with slabs and dust thrown up
function breakGround(x,pow,col){wreck(x,pow);if(quiet)return;KICK.ground=1;ARENAFX?.jolt(x,pow);const X0=wx(x),s=2.1+pow*1.7;CM4.compose(CV.set(X0,.011,.1),CQ.setFromAxisAngle(UP,R(0,6)),CS.set(s,1,s));crackMesh.setMatrixAt(crackI++%CRACK_N,CM4);crackMesh.instanceMatrix.needsUpdate=true;
  const g=crackGlow[glowI++%4];g.position.copy(CV);g.quaternion.copy(CQ);g.scale.copy(CS);g.material.uniforms.c.value.set(col);g.material.uniforms.k.value=1;g.visible=true;
  const base='#'+CC.copy(scene.fog?.color||CC.set('#777')).multiplyScalar(.5).lerp(new THREE.Color('#4a4641'),.8).getHexString();for(let i=0;i<10+pow*12;i++){const a=R(0,PI*2);chunk(X0+Math.cos(a)*.3,.05,Math.sin(a)*.3+.1,Math.cos(a)*R(.6,3)*pow**.5,R(2,6)*pow**.5,Math.sin(a)*R(.4,2.4),R(.02,.075)*(Math.random()<.16?1.9:1),base)}
  const dc='#'+CC.copy(scene.fog?.color||CC.set('#999')).lerp(new THREE.Color('#8a8078'),.5).getHexString();for(let i=0;i<5+pow*3;i++){const sd=i%2?1:-1;puff(X0+sd*R(.1,.7),.25,R(-.4,.4),dc,R(1,2)*pow**.5,R(.7,1.4),.42,sd*R(.6,2.2)*pow**.5,R(.1,.6))}}
// screen-space shockwave, colour fringing and radial blur, all driven by one impact
const SHK={x:0,y:0,t:9,str:0,chroma:0,rad:0};
function shockAt(x,y,str){if(quiet)return;ARENAFX?.nudge(x,str*.6);SHK.x=wx(x);SHK.y=wy(y);SHK.t=0;SHK.str=str;SHK.chroma=Math.max(SHK.chroma,str*.8);if(str>.85)SHK.rad=Math.max(SHK.rad,str*.45)}
// a body bursting: meat, bone and a storm of blood
function gibs(x,y,dir){if(quiet)return;for(let i=0;i<48;i++){const b=i%4===0,a=R(0,PI*2);chunk(wx(x)+R(-.2,.2),wy(y)+R(-.7,.7),R(-.15,.2),Math.cos(a)*R(.6,4)+dir*1.4,R(1.5,7),Math.sin(a)*R(.4,3),R(.035,.1),b?'#d9cdb0':i%3?'#3a0406':'#5e0d10',1)}for(let k=0;k<5;k++)blood(x,y+R(-70,70),k%2?1:-1,1.7,56);for(let i=0;i<12;i++)puff(wx(x)+R(-.4,.4),wy(y)+R(-.7,.8),R(0,.4),'#5a0306',R(1,2.1),R(.6,1.2),.7,R(-1.6,1.6),R(-.2,1.2));lensBlood(9)}
function clearCarnage(keep){burns.length=0;POWERS.clear();for(const f of fly)f.on=0;flyLive=0;flyMesh.geometry.instanceCount=0;novas.forEach(m=>m.visible=false);for(let i=0;i<DROP_N;i++){drops[i].on=0;hideInst(dropMesh,i)}for(let i=0;i<ROCK_N;i++){rocks[i].on=0;hideInst(rockMesh,i)}if(!keep){for(let i=0;i<SPLAT_N;i++){splats[i].g=1;hideInst(splatMesh,i)}for(let i=0;i<CRACK_N;i++)hideInst(crackMesh,i)}crackGlow.forEach(g=>g.visible=false);puffs.forEach(s=>s.visible=false);lens.length=0;Object.assign(SHK,{t:9,str:0,chroma:0,rad:0});grade.uniforms.uFx.value.set(0,0,0,0);grade.uniforms.uShock.value.set(0,0,0,0)}
function updCarnage(dt){let any=0;updFly(dt);
  for(let i=0;i<DROP_N;i++){const d=drops[i];if(!d.on)continue;any=1;d.v.y-=11.5*dt;d.v.multiplyScalar(1-.5*dt);d.p.addScaledVector(d.v,dt);
    if(d.p.y<.015){d.on=0;hideInst(dropMesh,i);if(d.s>.0068&&d.p.z<3)splat(d.p.x,d.p.z,d.s*R(15,34));continue}
    const sp=d.v.length();CQ.setFromUnitVectors(UP,CV.copy(d.v).divideScalar(sp||1));CM4.compose(d.p,CQ,CS.set(d.s*(1/(1+sp*.09)),d.s*(1.2+sp*.75),d.s*(1/(1+sp*.09))));dropMesh.setMatrixAt(i,CM4)}if(any)dropMesh.instanceMatrix.needsUpdate=true;any=0;
  for(let i=0;i<ROCK_N;i++){const r=rocks[i];if(!r.on)continue;any=1;r.v.y-=12*dt;r.p.addScaledVector(r.v,dt);r.a+=r.w*dt;if(r.p.y<r.s*.6){r.p.y=r.s*.6;if(r.wet&&r.v.y<-1.5)splat(r.p.x,r.p.z,r.s*R(4,8));r.v.y*=-.3;r.v.x*=.55;r.v.z*=.55;r.w*=.5;if(Math.abs(r.v.y)<.5)r.on=0}
    CM4.compose(r.p,CQ.setFromAxisAngle(r.ax,r.a),CS.set(r.s,r.s*.7,r.s*1.2));rockMesh.setMatrixAt(i,CM4)}if(any)rockMesh.instanceMatrix.needsUpdate=true;
  for(let i=0;i<SPLAT_N;i++){const q=splats[i];if(q.g>=1)continue;q.g=Math.min(1,q.g+q.k*dt);const e=q.s*(1-(1-q.g)**2);CM4.compose(CV.set(q.x,.016+i*.00004,q.z),CQ.setFromAxisAngle(UP,q.r),CS.set(e,1,e));splatMesh.setMatrixAt(i,CM4);splatMesh.instanceMatrix.needsUpdate=true}
  for(const g of crackGlow)if(g.visible){const k=g.material.uniforms.k;k.value-=dt*.8;if(k.value<=0)g.visible=false}
  for(const s of puffs)if(s.visible){const u=s.userData;u.t+=dt/u.life;if(u.t>=1){s.visible=false;continue}u.v.multiplyScalar(1-2.2*dt);s.position.addScaledVector(u.v,dt);const z=u.s*(.35+.9*Math.sqrt(u.t));s.scale.set(z,z,1);s.material.opacity=u.o*(1-u.t)**1.5}
  for(let i=lens.length;i--;){lens[i].t+=dt*(game?.fk>=0?1.9:1);if(lens[i].t>3.2)lens.splice(i,1)}}
// things that shake and break behind the fighters, arenafx.js
const wreck=(x,pow)=>{const g=game;if(ARENAFX&&g?.F&&!g.over&&!(g.vsT>0)&&g.phase!=='intro')ARENAFX.wreck(g,x,pow*(g.sv?.45:1))}; // in Survival the same things have to last fifteen fights // fight state: runs in replayed frames too
const splatShapes=[0,1,2,3].map(q=>{const mk=n=>{const c=document.createElement('canvas');c.width=c.height=n;return[c,c.getContext('2d')]},[a,y]=mk(30),[c,x]=mk(256);y.drawImage(splatTex.image,q%2*256,(q>>1)*256,256,256,0,0,30,30);x.imageSmoothingQuality='high';x.drawImage(a,0,0,256,256); // shrunk and stretched again: soft, as drops on glass right before the lens are
  try{const d=x.getImageData(0,0,256,256);for(let i=0;i<d.data.length;i+=4){const v=d.data[i]/255,e=cl((v-.12)/.5,0,1),rim=1-Math.abs(e-.45)*2;d.data[i]=64+rim*60;d.data[i+1]=2+rim*6;d.data[i+2]=5+rim*6;d.data[i+3]=255*e*e*(3-2*e)*(.78+.22*rim)}x.putImageData(d,0,0)}catch(e){}return c});
function drawLens(){for(const l of lens){X.save();X.globalAlpha=.6*cl(l.t*12,0,1)*cl((3.2-l.t)/1.6,0,1);X.translate(l.x,l.y+Math.max(0,l.t-.3)*l.r*.18);X.rotate(l.a);const s=l.r*3.2;X.drawImage(splatShapes[l.q],-s/2,-s/2,s,s);X.restore()}}

// boiling energy: a noise-torn shell (charging or blasting outward) and a stream from the hands to the target
const NOVA_FS=`uniform vec3 c;uniform float k,t,er;varying vec3 vP,vN2,vV2;${NOISE_GL}
  void main(){vec3 p=normalize(vP);float fc=abs(dot(normalize(vN2),normalize(vV2))),n1=fbm(vec2(atan(p.z,p.x)*1.6,p.y*2.4)*1.7+vec2(t*.5,-t*1.3)),n2=fbm(p.xy*4.6+vec2(-t*.6,t*1.4)+n1*1.8),n=n1*.5+n2*.62;
   float body=smoothstep(er*.75+.08,er*.75+.5,n+fc*.32-.1)*pow(smoothstep(.0,.95,fc),1.7),heat=body*(.3+1.5*n*n);vec3 col=c*heat*1.15+mix(c,vec3(1.),.72)*pow(heat,2.6)*.85;gl_FragColor=vec4(col*k,1.);}`;
const NOVA_VS='varying vec3 vP,vN2,vV2;uniform float t;void main(){vP=position;vec3 q=position*(1.+.07*sin(position.y*9.+t*7.)+.06*sin(position.x*11.-t*9.));vec4 m=modelViewMatrix*vec4(q,1.);vN2=normalMatrix*normal;vV2=-m.xyz;gl_Position=projectionMatrix*m;}';
const novaMat=()=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color()},k:{value:0},t:{value:0},er:{value:0}},vertexShader:NOVA_VS,fragmentShader:NOVA_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const novas=Array.from({length:5},()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),novaMat());m.visible=false;m.frustumCulled=false;m.renderOrder=6;m.userData={a:1,life:1,s:1};scene.add(m);return m});let novaI=0;
function nova(x,y,col,s,life=.5){if(quiet)return;const m=novas[novaI++%5];m.position.set(wx(x),wy(y),0);m.userData={a:0,life,s};m.material.uniforms.c.value.set(col);m.visible=true}

function updEnergy(dt,t){const s=t/60;
  for(let i=0;i<5;i++){const m=novas[i],u=m.userData;if(!m.visible)continue;u.a+=dt/u.life;if(u.a>=1){m.visible=false;continue}m.scale.setScalar(u.s*(.25+Math.sqrt(u.a)*.9));m.material.uniforms.k.value=1.5*(1-u.a)**1.3;m.material.uniforms.er.value=u.a*.55;m.material.uniforms.t.value=s*2}}

// ----- the skeleton inside every champion: built once per fighter in the rest pose and skinned to the same bones
function skullGeo(){const g=new THREE.SphereGeometry(1,72,56),p=g.attributes.position,cav=new Float32Array(p.count),v=new THREE.Vector3(),bump=(a,b,c,r)=>{const l=Math.hypot(a,b,c);return Math.exp(-((v.x-a/l)**2+(v.y-b/l)**2+(v.z-c/l)**2)/(r*r))};
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const eye=bump(.36,-.12,.9,.2)+bump(-.36,-.12,.9,.2),nose=bump(0,-.4,.92,.12),cheek=bump(.62,-.36,.72,.17)+bump(-.62,-.36,.72,.17),temple=bump(.95,-.05,.4,.3)+bump(-.95,-.05,.4,.3),brow=bump(.34,.13,.93,.13)+bump(-.34,.13,.93,.13);
    let k=1-eye*.4-nose*.26+cheek*.11-temple*.1+brow*.05;const low=Math.max(0,-v.y-.3),nar=1-low*.55;
    p.setXYZ(i,v.x*.074*k*nar,v.y*(v.y>0?.092:.082)*(.92+.08*k),(v.z*(v.z>0?.088:.1))*k+(v.z>0?low*.018:low*-.03));cav[i]=cl(eye*1.25+nose*1.3,0,1)}
  g.setAttribute('aC',new THREE.BufferAttribute(cav,1));g.computeVertexNormals();g.translate(0,.098,.018);return g}
function makeSkeleton(av){const{scn,names,inv}=av.rest,J={};names.forEach((n,i)=>J[n]=new THREE.Vector3().setFromMatrixPosition(CM4.copy(inv[i]).invert()));
  const pos=[],nor=[],ca=[],id=[],ctr=[],si=[],sw=[],idx=[];let piece=0;const has=n=>J[n],mid=(a,b,t=.5)=>a.clone().lerp(b,t);
  const up=J.Head.clone().sub(J.pelvis).normalize(),right=J.upperarm_r.clone().sub(J.upperarm_l).normalize(),fwd=up.clone().cross(right).normalize(),u=(J.Head.clone().sub(J.pelvis).length())/.62; // u: one metre of an average adult, in this body's own units
  const at=(o,x,y,z)=>o.clone().addScaledVector(right,x*u).addScaledVector(up,y*u).addScaledVector(fwd,z*u),basis=new THREE.Matrix4().makeBasis(right.clone().negate(),up,fwd);
  const put=(g,bone,m)=>{if(m)g.applyMatrix4(m);const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.aC,o=pos.length/3,b=names.indexOf(bone);g.computeBoundingSphere();const c=g.boundingSphere.center;piece++;
    for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i));ca.push(C?C.getX(i):0);id.push(piece);ctr.push(c.x,c.y,c.z);si.push(b,0,0,0);sw.push(1,0,0,0)}for(const k of g.index.array)idx.push(k+o);g.dispose()};
  // a long bone: narrow shaft, knuckled ends, and already split in the middle so it can snap
  const long=(a,b,r,bone,split=1)=>{const L=b.distanceTo(a),q=new THREE.Quaternion().setFromUnitVectors(UP,b.clone().sub(a).normalize()),bell=q=>Math.exp(-q*q),prof=t=>r*u*(1+1.25*bell((t-.03)/.07)+1.35*bell((t-.97)/.07)-.12*Math.sin(t*PI));
    for(const[f,e]of split?[[0,.5],[.5,1]]:[[0,1]]){const pts=[];for(let i=0;i<=16;i++){const t=f+(e-f)*i/16;pts.push(new THREE.Vector2(t<.005||t>.995?.0001:prof(t),t*L))}const g=new THREE.LatheGeometry(pts,9),P=g.attributes.position;
      if(split)for(let i=0;i<P.count;i++)if(Math.abs(P.getY(i)-L*.5)<1e-4)P.setY(i,L*(.5+.07*Math.sin(Math.atan2(P.getZ(i),P.getX(i))*3)*(1+.4*Math.sin(Math.atan2(P.getZ(i),P.getX(i))*5)))); // a jagged break
      put(g,bone,new THREE.Matrix4().compose(a,q,CS.set(1,1,1)))}};
  put(skullGeo(),'Head',basis.clone().scale(CS.set(u,u,u)).setPosition(J.Head));
  {const jaw=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.062,.055,.0],[.058,.012,.02],[.036,-.008,.07],[0,-.012,.088],[-.036,-.008,.07],[-.058,.012,.02],[-.062,.055,.0]].map(p=>at(J.Head,...p))),30,.0105*u,7);put(jaw,'Head');
    for(const row of[0,1])for(let i=0;i<10;i++){const a=(i-4.5)/4.5*1.02,t=new THREE.BoxGeometry(.0085*u,.013*u,.007*u);put(t,'Head',basis.clone().multiply(CM4.makeRotationY(a)).setPosition(at(J.Head,-Math.sin(a)*.047,row?.021:.006,.03+Math.cos(a)*.055)))}}
  const chain=['pelvis','spine_01','spine_02','spine_03','neck_01','Head'].filter(has);for(let k=0;k<chain.length-1;k++){const a=J[chain[k]],b=J[chain[k+1]],n=Math.max(2,Math.round(a.distanceTo(b)/(.031*u))),nk=k===chain.length-2?.72:1;
    for(let i=0;i<n;i++){const c=at(mid(a,b,(i+.5)/n),0,0,-.035*nk),g=new THREE.CylinderGeometry(.019*u*nk,.021*u*nk,.021*u,10);put(g,chain[k],new THREE.Matrix4().compose(c,new THREE.Quaternion().setFromUnitVectors(UP,b.clone().sub(a).normalize()),CS.set(1,1,1)));
      put(new THREE.BoxGeometry(.008*u,.012*u,.04*u),chain[k],basis.clone().setPosition(at(c,0,-.006,-.028*nk)));put(new THREE.BoxGeometry(.062*u*nk,.008*u,.01*u),chain[k],basis.clone().setPosition(at(c,0,0,-.012)))}}
  // rib cage, three snapping pieces a side for each rib, closing on the breastbone
  const top=J.upperarm_r.clone().add(J.upperarm_l).multiplyScalar(.5),sh=J.upperarm_r.distanceTo(J.upperarm_l)/2/u,cw=Math.min(.155,sh*.86);
  for(let i=0;i<10;i++){const t=i/9,w=cw*(.52+.55*Math.sin(Math.min(1,t*1.35)*PI/2)-.16*Math.max(0,t-.6)),d=.098*(.55+.5*Math.sin(Math.min(1,t*1.5)*PI/2)),y=.012-.285*t,end=i<7?PI*.94:PI*(.94-(i-6)*.13);
    for(const s of[-1,1])for(let q=0;q<3;q++){const pts=[];for(let j=0;j<=6;j++){const a=.12+(end-.12)*(q+j/6)/3;pts.push(at(top,s*Math.sin(a)*w,y-.055*Math.sin(a*.62)*(.6+t*.6),-.005-Math.cos(a)*d))}put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),9,.0068*u,6),i<6?'spine_03':'spine_02')}}
  for(let i=0;i<4;i++){const g=new THREE.SphereGeometry(1,10,8);put(g,'spine_03',basis.clone().scale(CS.set(.017*u,.028*u,.008*u)).setPosition(at(top,0,-.045-i*.046,.093+.006*i)))}
  for(const s of['r','l']){const x=s==='r'?1:-1,A=n=>J[n+'_'+s];long(at(top,x*.018,-.022,.082),mid(A('upperarm'),top,.08).addScaledVector(up,.028*u),.0062,'spine_03',0);
    {const g=new THREE.SphereGeometry(1,16,12);put(g,'spine_03',basis.clone().multiply(CM4.makeRotationZ(x*.18)).scale(CS.set(.046*u,.075*u,.009*u)).setPosition(at(top,x*cw*.68,-.09,-.1)))}
    long(A('upperarm'),A('lowerarm'),.0125,'upperarm_'+s);const off=fwd.clone().multiplyScalar(.011*u);long(A('lowerarm').clone().add(off),A('hand').clone().add(off),.0078,'lowerarm_'+s);long(A('lowerarm').clone().sub(off),A('hand').clone().sub(off),.0072,'lowerarm_'+s);
    for(const f of['thumb','index','middle','ring','pinky']){const b=[1,2,3].map(n=>J[`${f}_0${n}_${s}`]);if(!b[0]||!b[2])continue;long(mid(A('hand'),b[0],.12),b[0],.0046,'hand_'+s,0);long(b[0],b[1],.0044,`${f}_01_${s}`,0);long(b[1],b[2],.004,`${f}_02_${s}`,0);long(b[2],b[2].clone().add(b[2].clone().sub(b[1]).multiplyScalar(.85)),.0036,`${f}_03_${s}`,0)}
    {const g=new THREE.TorusGeometry(.056*u,.017*u,9,22,PI*1.5);put(g,'pelvis',basis.clone().multiply(CM4.makeRotationY(-x*.75)).multiply(new THREE.Matrix4().makeRotationZ(x>0?.4:PI*1.1)).scale(CS.set(1,1.15,.8)).setPosition(at(J.pelvis,x*.068,.035,-.004)))}
    const hip=A('thigh'),kn=A('calf'),an=A('foot');if(hip&&kn&&an){long(hip,kn,.0165,'thigh_'+s);long(kn,an,.013,'calf_'+s);const o=right.clone().multiplyScalar(x*.024*u).addScaledVector(fwd,-.008*u);long(kn.clone().add(o),an.clone().add(o),.0062,'calf_'+s);put(new THREE.SphereGeometry(.021*u,10,8),'calf_'+s,new THREE.Matrix4().setPosition(at(kn,0,.012,.035)));
      const ball=J['ball_'+s];if(ball)for(let i=0;i<5;i++){const sp=(i-2)*.013;long(at(an,sp*.5,-.035,.01),at(ball,sp,0,0),.0055,'foot_'+s,0);long(at(ball,sp,0,.004),at(ball,sp*1.15,-.006,.05-.004*i),.0045,'ball_'+s,0)}put(new THREE.SphereGeometry(.024*u,10,8),'foot_'+s,new THREE.Matrix4().setPosition(at(an,0,-.045,-.035)))}}
  put(new THREE.ConeGeometry(.03*u,.085*u,10),'pelvis',basis.clone().multiply(CM4.makeRotationX(PI)).setPosition(at(J.pelvis,0,.0,-.045)));
  const G=new THREE.BufferGeometry(),F=(k,a,n)=>G.setAttribute(k,new THREE.Float32BufferAttribute(a,n));F('position',pos,3);F('normal',nor,3);F('aC',ca,1);F('aId',id,1);F('aP',ctr,3);G.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));F('skinWeight',sw,4);G.setIndex(idx);
  const m=new THREE.SkinnedMesh(G,boneMat);m.frustumCulled=false;m.visible=false;m.name='skeleton';scn.add(m);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(names.map(n=>av.bones[n]),inv.map(i=>i.clone())),new THREE.Matrix4());av.xs=m;return m}
const boneU={uHit:{value:new THREE.Vector3()},uBreak:{value:0},uRad:{value:.3},uKind:{value:0},uSide:{value:1},uTint:{value:new THREE.Color('#bfe6ff')},uHot:{value:new THREE.Color('#ff2a10')},uReal:{value:0}};
const boneMat=new THREE.ShaderMaterial({uniforms:boneU,vertexShader:`attribute float aC,aId;attribute vec3 aP;uniform vec3 uHit;uniform float uBreak,uRad,uKind,uSide;varying vec3 vN,vW,vV;varying float vC,vD;
  #include <common>
  #include <skinning_pars_vertex>
  vec3 h3(float n){return fract(sin(vec3(n*12.99,n*78.23,n*37.72))*43758.5)*2.-1.;}
  void main(){
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 w=modelMatrix*vec4(transformed,1.);vec4 c0=bindMatrix*vec4(aP,1.);c0=bindMatrixInverse*(boneMatX*c0);vec3 c=(modelMatrix*vec4(c0.xyz,1.)).xyz;
  float d=distance(c,uHit),k=smoothstep(uRad,uRad*.1,d)*uBreak;vec3 h=h3(aId),o=w.xyz-c;float a=k*h.x*1.5,cs=cos(a),sn=sin(a);o.xy=mat2(cs,-sn,sn,cs)*o.xy;
  float burst=uKind<.5?1.:.3;w.xyz=c+o+(normalize(c-uHit+h*.09)*.8+h*.5)*k*uRad*.42*burst;
  if(uKind>.5){vec3 q=w.xyz-uHit;float up=c.y>uHit.y?1.:-1.;
   if(uKind<1.5){float b=k*up*uSide*.75,cb=cos(b),sb=sin(b);q.xy=mat2(cb,-sb,sb,cb)*q.xy;q+=vec3(uSide*.3*(1.-up*.6),up*.12,0.)*k*uRad;} // snaps in two
   else if(uKind<2.5){q.y*=1.-.6*k;q.xz*=1.+.55*k;q.xz+=h.xz*k*uRad*.3;} // squashed
   else if(uKind<3.5){float b=k*(1.2+up*1.1),cb=cos(b),sb=sin(b);q.xz=mat2(cb,-sb,sb,cb)*q.xz;q.y+=up*k*uRad*.16;} // twisted
   else q.x+=uSide*k*uRad*(.95+h.x*.35); // driven in
   w.xyz=uHit+q;}vD=distance(w.xyz,uHit);vC=aC;vN=normalize(mat3(modelMatrix)*objectNormal);vW=w.xyz;vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uTint,uHot,uHit;uniform float uBreak,uRad,uReal;varying vec3 vN,vW,vV;varying float vC,vD;
  float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){vec3 n=normalize(vN);float nv=clamp(dot(n,vV),0.,1.),rim=pow(1.-nv,1.6),l=clamp(dot(n,normalize(vec3(-.4,.8,.7))),0.,1.);float g=ns(vW*90.)*.6+ns(vW*28.)*.4;
   vec3 x=uTint*(.16+.5*l*l+rim*.95)*(.78+.4*g),r=mix(vec3(.62,.52,.36),vec3(.82,.76,.62),g)*(.3+1.25*l+rim*.3);r=mix(r,vec3(.3,.01,.01),smoothstep(.5,.72,ns(vW*17.))*.85);vec3 c=mix(x,r,uReal);
   c*=1.-vC*.93;float near=smoothstep(uRad*1.25,0.,vD),cr=smoothstep(.055,.0,abs(ns(vW*24.)-.5))*near;c=mix(c,uHot*2.6,clamp(cr*uBreak*1.6,0.,1.));c+=uHot*near*near*uBreak*.5;gl_FragColor=vec4(c,1.);}`});
boneMat.vertexShader=boneMat.vertexShader.replace('boneMatX','(boneMatX*skinWeight.x+boneMatY*skinWeight.y)');
const ghostMat=(c,k)=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},k:{value:k}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`varying vec3 n,v;
  #include <common>
  #include <skinning_pars_vertex>
  void main(){
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  n=transformedNormal;v=-mvPosition.xyz;}`,
  fragmentShader:'uniform vec3 c;uniform float k;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n+vec3(1e-5)),normalize(v)));gl_FragColor=vec4(c*(.018+pow(max(f,.0001),2.6)*.8)*k,1.);}'});
const ghostV=ghostMat('#2f8cff',1),ghostA=ghostMat('#ff5a2a',.55),XBG=new THREE.Color('#01040a');
// a soul: the loser's own body once more, see-through, drawn where the script puts it (off) and at the end poured into a hand (to, q)
const soulM=ghostMat('#ffffff',1);Object.assign(soulM.uniforms,{off:{value:new THREE.Vector3()},to:{value:new THREE.Vector3()},q:{value:0},t:{value:0}});
soulM.vertexShader='uniform vec3 off,to;uniform float q,t;'+soulM.vertexShader.replace('#include <project_vertex>',`vec4 W=modelMatrix*vec4(transformed,1.);W.xyz+=off;W.x+=sin(W.y*5.+t*2.6)*.035*smoothstep(0.,1.6,W.y);W.z+=cos(W.y*4.+t*2.1)*.03;
  float far=distance(W.xyz,to),e=smoothstep(0.,1.,q*2.-far*.45);W.xyz=mix(W.xyz,to,e);vec4 mvPosition=viewMatrix*W;gl_Position=projectionMatrix*mvPosition;`);
function soulOn(av){if(!av.soul){av.soul=[];const L=[];av.wrap.traverse(o=>{if(o.isSkinnedMesh&&o!==av.xs&&o!==av.guard&&o.visible)L.push(o)});for(const o of L){const c=new THREE.SkinnedMesh(o.geometry,soulM);c.bindMode=o.bindMode;c.bind(o.skeleton,o.bindMatrix);c.position.copy(o.position);c.quaternion.copy(o.quaternion);c.scale.copy(o.scale);c.frustumCulled=false;c.userData.soul=1;c.visible=false;o.parent.add(c);av.soul.push(c)}}}
function soulTick(g,S,m,a,v,d){const av=v.av;if(!av)return;const K=S?.soul,on=K&&m>=K[0][0]&&m<K[K.length-1][0];if(!on){av.soul?.forEach(o=>o.visible=false);return}
  soulOn(av);
  let i=0;while(i<K.length-2&&K[i+1][0]<=m)i++;const A=K[i],B=K[i+1],k=EASE.io(cl((m-A[0])/(B[0]-A[0]),0,1)),f=c=>lerp(A[c]||0,B[c]||0,k),u=soulM.uniforms;
  u.c.value.set(a.ch.accent).lerp(CC.set('#ffffff'),.35);u.off.value.set(d*f(1)/100,f(2)/100,.02);u.k.value=f(3)*1.6;u.q.value=f(4);u.t.value=m/60*4;a.av.B.RightHand.getWorldPosition(u.to.value);u.to.value.y+=.06;for(const o of av.soul)o.visible=true}
// XR_T frames of X-ray per bone break; the bone goes when XR_K are left
const XR_T=64,XR_K=36,XR_BONES=[ // joint, blood height, text, size of the break, how it breaks, how the camera moves
 ['Head',158,'SKULL FRACTURED',.21,0,0],['Spine2',122,'RIBS SHATTERED',.27,4,1],['Spine1',98,'SPINE SNAPPED',.24,1,3],['RightLeg',48,'KNEE DESTROYED',.21,1,4],['LeftForeArm',105,'ARM BROKEN',.21,1,1],['Head',148,'JAW BROKEN',.14,4,2],
 ['Neck',142,'NECK SNAPPED',.18,3,3],['RightArm',138,'SHOULDER SHATTERED',.22,0,1],['Hips',92,'PELVIS CRUSHED',.25,2,0],['LeftUpLeg',70,'THIGH BONE SNAPPED',.24,1,4],['RightFoot',10,'ANKLE CRUSHED',.17,3,4],['LeftHand',80,'HAND CRUSHED',.16,2,2]];
// breaks: 0 bursts apart, 1 snaps in two, 2 is squashed, 3 is twisted, 4 is driven in by the blow
// camera, from start to end of the shot: [turn, turn, height over the bone, height, distance, distance]; it jumps closer as the bone goes
const XR_CAM=[[.75,.25,.1,.1,2.5,1.95],[-1.15,.55,.15,.05,2.3,1.8],[.5,-.2,-.75,-.45,2,1.5],[2.5,1.2,.35,.1,2.4,1.8],[.2,.95,1.15,.7,2.3,1.75]];
let XR=null; // what is currently swapped to X-ray materials
function setXray(v,a,melt,look){if(XR){for(const[o,m]of XR.sw)o.material=m;if(XR.v.av?.xs)XR.v.av.xs.visible=false;if(XR.st)XR.st.visible=true;if(!XR.melt){scene.background=STAGES[curStage]?.g.userData.bg||XR.bg;rockMesh.visible=true}XR=null}if(!v?.av?.xs)return;
  const sw=[];for(const[f,m]of[[v,ghostV],[a,ghostA]])if(f?.av)for(const root of[f.av.wrap,f.av.extra.weapon])root?.traverse(o=>{if(o.isMesh&&o!==f.av.xs&&o!==f.av.guard&&!o.userData.soul){sw.push([o,o.material]);o.material=look?lookMat(o.material,look):m}});
  const st=melt?null:STAGES[curStage]?.g;XR={v,a,sw,st,melt,bg:scene.background};v.av.xs.visible=!look;boneU.uReal.value=melt?.75:0;ghostV.uniforms.c.value.set(melt||'#2f8cff');if(!melt){if(st)st.visible=false;scene.background=XBG;rockMesh.visible=false}}
const boneAt=(f,b)=>{const p=f.av.B[XR_BONES[b][0]].getWorldPosition(new THREE.Vector3());if(b===0)p.y+=.09*f.ch.scale;if(b===9)p.lerp(f.av.B.LeftLeg.getWorldPosition(_v1),.5);return p};
// decides each frame which look applies, and drives the fracture
function updXray(g){const on=g.xrT>0,S=finS(g),fm=S?finM(g,S):-1,sk=S?.sk&&fm>=S.sk[0]&&fm<=S.sk[1]&&(!S.sk[2]||fm%8<4),tn=S?.tn&&fm>=S.tn[0]&&fm<S.tn[1]&&S.tn[2],want=on?`x${g.xrV}${g.xrA}`:sk?'m':tn||'';
  if((XR?.key||'')!==want){setXray(null);if(on)setXray(g.F[g.xrV],g.F[g.xrA]);else if(want)setXray(g.F[g.fv],null,sk?g.F[g.win].ch.accent:'#fff',!sk&&tn);if(XR)XR.key=want}
  if(!XR)return;if(on){const k=cl((XR_K-g.xrT)/7,0,1);boneU.uHit.value.copy(boneAt(g.F[g.xrV],g.xrB));boneU.uBreak.value=k*(1+.16*(XR_K-g.xrT)/XR_K);const B=XR_BONES[g.xrB];boneU.uRad.value=B[3]*g.F[g.xrV].ch.scale;boneU.uKind.value=B[4];boneU.uSide.value=Math.sign(g.F[g.xrV].x-g.F[g.xrA].x)||1}
  else if(XR.key==='m'){boneU.uBreak.value=0;ghostV.uniforms.k.value=1.7}
  if(on)ghostV.uniforms.k.value=1}
// three.js builds shaders one by one and waits for each, which costs a first-time visitor many seconds. This asks for all of them at once, for every look given, and lets the browser build them side by side.
async function linkAhead(looks){const P=renderer.info.programs,fresh=[],mats=new Set(),gl=renderer.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile');
  P.push=function(p){p.usedTimes++;fresh.push([p,p.getUniforms]);p.getUniforms=()=>({seq:[],map:{}});return Array.prototype.push.call(this,p)};renderer.debug.checkShaderErrors=false; // both would wait for the result
  try{for(const go of looks){go();renderer.compile(scene,camera);scene.traverse(o=>{for(const m of[].concat(o.material||[]))mats.add(m)})}}catch(e){console.warn('shaders ahead',e)}
  delete P.push;renderer.debug.checkShaderErrors=true;for(const[p,f]of fresh)p.getUniforms=f;for(const m of mats){const q=renderer.properties.get(m);q.currentProgram=undefined;q.__version=-1} // so the next draw picks up the finished program
  const t=performance.now();while(ext&&performance.now()-t<3e4&&fresh.some(([p])=>!gl.getProgramParameter(p.program,ext.COMPLETION_STATUS_KHR)))await new Promise(r=>setTimeout(r,30));
  for(const[p]of fresh)if(!--p.usedTimes){P.splice(P.indexOf(p),1);p.destroy()}} // held until now: a shader deleted while it is still being built makes the browser complain
// the looks a fight can need: bone breaks, the white flash and the finishers
function fightLooks(avs){for(const a of avs)if(!a.xs&&a.rest)makeSkeleton(a);const F=avs.map(av=>({av,ch:av.ch}));return[...F.map((v,i)=>()=>setXray(v,F[(i+1)%F.length])),()=>setXray(F[0],null,'#ffffff'),...finWarm(avs)]}
// everything the first bone break needs is compiled while the match loads, so the first one never stutters
// looks only needed later (bone breaks, finishers) are built one at a time behind the versus screen, so a match does not start with one long freeze
let warmQ=[],warmN=0;
function warmStep(){const[avs,go]=warmQ.shift();try{avs.forEach((a,i)=>{a.wrap.position.set(i-.5,0,0);a.inner.visible=true});placeCamera({x:0,y:1.3,z:7},[0,0]);go();composer.render()}catch(e){console.warn('effects warm-up',e)}setXray(null);finG.visible=false}
function warmTick(g){if(!warmQ.length||g.paused)return;const left=g.vsT-g.F.length*ENT_T;if(left>0){if(left<VS_T-55&&++warmN%4===0)warmStep()}else while(warmQ.length)warmStep()} // skipped the versus screen: do the rest at the cut
const POWERS=makePowers({R,cl,lerp,PI,W,wx,wy,scene,ghostMat,IMPACT,prismAim,prey:p=>prey(p),gfxQ,xray:()=>XR}); // the look of specials and supers, powers.js
function warmCarnage(avs,keep){clearCarnage(keep);const first=avs.flatMap(a=>{a.trail||=makeTrail(a.ch.accent);scene.add(a.trail.mesh);return[a.trail.mesh,...(a.teeth||[])]}),show=[...first,...novas,...crackGlow,...puffs,...avs.flatMap(a=>a.extra.beam?[a.extra.beam,a.extra.star]:[]),...avs.map(a=>a.guard)];
  try{avs.forEach((a,i)=>{a.wrap.position.set(i-.5,0,0);a.inner.visible=true});placeCamera({x:0,y:1.3,z:7},[0,0]);show.forEach(m=>m.visible=true);for(let k=0;k<5;k++)launch(k,0,1,0,0,.1,0,.05,9,'#fff');updFly(.001);POWERS.warm(game.F); // drawn for real, behind the loading screen: compiling alone still left a hitch
    composer.render();warmQ=fightLooks(avs).map(go=>[avs,go]);warmN=0;if(avs.length>2)while(warmQ.length)warmStep()}catch(e){console.warn('effects warm-up',e)}setXray(null);clearCarnage(keep);for(const m of first)m.visible=false;for(const a of avs){a.guard.visible=false;if(a.extra.beam)a.extra.beam.visible=a.extra.star.visible=false}}

// ----- finisher stage: props, body looks and the loser's tumbling. Drawn from the clock alone, so rewinding online play needs nothing here
const finG=new THREE.Group();finG.visible=false;scene.add(finG);
const FM={steel:std('#dfe5ee',{metalness:1,roughness:.2}),gold:std('#d8a63e',{metalness:1,roughness:.28}),wood:std('#4a3020',{roughness:.75}),stone:std('#6d645b',{roughness:1,flatShading:true}),dark:std('#0d0a14',{roughness:.35,metalness:.4,emissive:new THREE.Color('#3a1470'),emissiveIntensity:.35}),black:std('#101013',{roughness:.45,metalness:.3}),silk:std('#efe9dc',{roughness:.6}),red:std('#a3101a',{roughness:.3,emissive:new THREE.Color('#ff1020'),emissiveIntensity:.5}),void:new THREE.MeshBasicMaterial({color:'#020103'}),
  glass:new THREE.MeshStandardMaterial({color:'#bfe0ff',transparent:true,opacity:.3,roughness:.05,metalness:.2,emissive:new THREE.Color('#5a8cff'),emissiveIntensity:.35,side:THREE.DoubleSide,depthWrite:false})};
const hotC=(c,k)=>{const q=new THREE.Color(c),h={};q.getHSL(h);if(h.s>.15&&h.l<.97)q.setHSL(h.h,1,Math.min(h.l,.5));return q.multiplyScalar(k*Math.min(1,.4/(.21*q.r+.72*q.g+.07*q.b)+(h.s<.15?1:0)))}; // a pale accent under bloom is just white, so glows use its pure colour
const glowM=(c,o=1,k=1.25)=>new THREE.MeshBasicMaterial({color:hotC(c,k),transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const softM=(c,o,k=1.25)=>new THREE.ShaderMaterial({uniforms:{c:{value:hotC(c,k)},o:{value:o}},vertexShader:'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform vec3 c;uniform float o;varying vec3 n,v;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c*o*f*f*f,1.);}',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}); // light without an edge
const boltGeo=(()=>{let L;const path=(a,b,n,amp)=>{let p=[a,b];for(let l=0;l<n;l++,amp/=1.75){const q=[p[0]];for(let i=1;i<p.length;i++){const m=p[i-1].clone().lerp(p[i],R(.38,.62));m.x+=R(-amp,amp);m.z+=R(-amp,amp)*.7;q.push(m,p[i])}p=q}return p},
  tube=(p,r,fade)=>new THREE.TubeGeometry({getPointAt:t=>{const k=Math.min(p.length-1.001,t*(p.length-1)),i=k|0;return p[i].clone().lerp(p[i+1],k-i)},getTangentAt:()=>new THREE.Vector3(0,1,0),computeFrenetFrames:n=>({tangents:Array(n+1).fill(UP),normals:Array(n+1).fill(new THREE.Vector3(1,0,0)),binormals:Array(n+1).fill(new THREE.Vector3(0,0,1))})},p.length-1,r,4,false),
  join=G=>{const o=new THREE.BufferGeometry(),P=[],I=[];let n=0;for(const g of G){P.push(...g.attributes.position.array);for(const i of g.index.array)I.push(i+n);n+=g.attributes.position.count;g.dispose()}o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setIndex(I);return o};
  return()=>{L=L||Array.from({length:6},()=>{const p=path(new THREE.Vector3,new THREE.Vector3(0,1,0),6,.42),forks=[R(.25,.5)*64|0,R(.55,.8)*64|0].map(i=>path(p[i].clone(),p[i].clone().add(new THREE.Vector3(R(.5,1)*(Math.random()<.5?-1:1),R(-.1,-.2),R(-.4,.4))),4,.16));return[join([tube(p,.017),...forks.map(f=>tube(f,.009))]),join([tube(p,.075),...forks.map(f=>tube(f,.035))])]});return L}})();
// light has no depth of its own, so the blur would take a bolt for the wall behind it: its bright core leaves its distance behind once everything is drawn
const NEAR=new THREE.MeshBasicMaterial({colorWrite:false,transparent:true,side:THREE.DoubleSide,fog:false});
const M3=(g,m,p=[0,0,0],s=[1,1,1],r=[0,0,0])=>{const o=new THREE.Mesh(g,m);if(m.isMeshBasicMaterial&&m.blending===THREE.AdditiveBlending&&m.opacity>.65){const d=new THREE.Mesh(g,NEAR);d.renderOrder=99;o.add(d)}o.position.set(...p);o.scale.set(...[].concat(s).length===1?[s,s,s]:s);o.rotation.set(...r);o.castShadow=!m.transparent;return o},GR=(...o)=>{const g=new THREE.Group();g.add(...o);return g};
const RAIN=['#ff3a3a','#ff9a2a','#ffe23a','#3ae06a','#3aa8ff','#a04aff'],cone=(r,h,n)=>new THREE.ConeGeometry(r,h,n),tor=(r,t,n=40,a=PI*2)=>new THREE.TorusGeometry(r,t,8,n,a),unitCyl=(()=>{const g=new THREE.CylinderGeometry(1,1,1,14,1,true);g.translate(0,.5,0);return g})();
const clockTex=()=>ctex(512,512,x=>{x.fillStyle='#efe4c8';x.beginPath();x.arc(256,256,250,0,7);x.fill();x.fillStyle='#2a1c10';x.font='bold 54px serif';x.textAlign='center';x.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{const a=i*PI/6;x.fillText(t,256+Math.sin(a)*198,256-Math.cos(a)*198)});for(let i=0;i<60;i++){const a=i*PI/30;x.fillRect(254+Math.sin(a)*238,254-Math.cos(a)*238,5,5)}});
// every prop is about a metre in size and points up (+y); links run from 0 to 1 along y
// a crag for Bulwark: a square-shouldered column of rock in uneven ledges, broken off at the top, with his own light in its cracks
const cragGeo=()=>cragGeo.g=cragGeo.g||(()=>{const g=new THREE.CylinderGeometry(.5,.5,1,30,36),P=g.attributes.position,N=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),u=a-i,w=b-j,h=(x,y)=>hsh((x+18)%6*7+y*3+1,5);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),w)};
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=Math.hypot(x,z)*2,a=Math.atan2(z,x)/PI/2+.5,h=y+.5,sq=r>.01?1/Math.pow(Math.abs(x/r*2)**4+Math.abs(z/r*2)**4,.25):1,led=((h*(5+2*N(a*6,1))+N(a*6,h*3)*1.7)%1+1)%1,k=r*sq*(.84-.3*h**2.4+.17*N(a*6,h*5)+.07*N(a*18,h*19)-.08*led);
  P.setXYZ(i,Math.cos((a-.5)*PI*2)*k*.5,y+(h>.93?N(a*6,30)*.09-.05*r:N(a*6,h*20)*.012),Math.sin((a-.5)*PI*2)*k*.5)}g.computeVertexNormals();return g})();
const cragMat=c=>{const T=(bg,fn)=>ctex(256,512,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);fn(x,w,h)});
 return new THREE.MeshStandardMaterial({color:'#8e8d8c',roughness:.95,flatShading:true,emissive:new THREE.Color(c),emissiveIntensity:1.5,
  map:T('#85827e',(x,w,h)=>{for(let i=0;i<150;i++){x.fillStyle=`rgba(${i%2?'34,32,31':'190,186,180'},${R(.04,.13)})`;x.beginPath();x.ellipse(R(0,w),R(0,h),R(6,46),R(4,26),R(0,3),0,7);x.fill()}for(let i=0;i<2600;i++){const v=R(20,220)|0;x.fillStyle=`rgba(${v},${v},${v},${R(.06,.22)})`;x.fillRect(R(0,w),R(0,h),R(1,5),R(1,4))}}),
  emissiveMap:T('#000',(x,w,h)=>{x.lineCap='round';for(let q=0;q<9;q++){let X=R(0,w),Y=h*R(.35,1),a=-PI/2+R(-.7,.7),L=R(5,13)|0;for(let k=0;k<L;k++){const nx=X+Math.cos(a)*22,ny=Y+Math.sin(a)*24;x.strokeStyle=`rgba(255,255,255,${.95-k/L*.7})`;x.lineWidth=3.4*(1-k/L)+.6;x.beginPath();x.moveTo(X,Y);x.lineTo(nx,ny);x.stroke();X=nx;Y=ny;a+=R(-.9,.9)}}})})};
const PK={
 glaive:c=>GR(M3(CYL,FM.wood,[0,-.2,0],[.024,1.5,.024]),M3(cone(.11,.6,4),FM.steel,[0,.82,0],[1,1,.3]),M3(CYL,FM.gold,[0,.52,0],[.04,.08,.04]),M3(cone(.13,.68,4),glowM(c,.35),[0,.82,0],[1,1,.4])),
 sword:c=>GR(M3(CYL,FM.black,[0,-.72,0],[.022,.24,.022]),M3(BOX,FM.gold,[0,-.58,0],[.24,.035,.06]),M3(BOX,FM.steel,[0,.02,0],[.07,1.2,.016]),M3(cone(.05,.18,4),FM.steel,[0,.7,0],[1,1,.25],[0,PI/4,0])),
 trident:c=>GR(M3(CYL,FM.wood,[0,-.3,0],[.024,1.5,.024]),M3(BOX,FM.steel,[0,.45,0],[.3,.04,.04]),...[-.14,0,.14].map((x,i)=>M3(cone(.035,i===1?.55:.4,6),FM.steel,[x,i===1?.72:.65,0])),M3(BOX,glowM(c,.5),[0,.6,0],[.32,.3,.02])),
 hammer:c=>GR(M3(CYL,FM.wood,[0,-.25,0],[.028,.7,.028]),M3(BOX,FM.steel,[0,.2,0],[.5,.28,.28]),M3(BOX,glowM(c,.3),[0,.2,0],[.53,.31,.31])),
 dagger:c=>GR(M3(CYL,FM.black,[0,-.2,0],[.014,.13,.014]),M3(BOX,FM.gold,[0,-.13,0],[.1,.018,.03]),M3(cone(.036,.42,4),FM.steel,[0,.09,0],[1,1,.35]),M3(cone(.05,.46,4),glowM(c,.5),[0,.09,0],[1,1,.4])),
 claw:c=>GR(M3((()=>{const g=new THREE.ConeGeometry(.07,.8,8,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+.16*(y+.4)**2)}g.computeVertexNormals();return g})(),FM.black),M3(cone(.03,.8,5),glowM('#ff4a1a',.25),[.05,0,.03])),
 spike:()=>M3(cone(1,1,6),FM.stone),slab:c=>GR(M3(cragGeo(),cragMat(c))),rock:()=>M3(DOD,FM.stone),
 crystal:c=>{const g=new THREE.LatheGeometry([[0,-1],[.5,-.5],[.66,.3],[.3,.8],[0,1]].map(q=>new THREE.Vector2(...q)),6).toNonIndexed();g.computeVertexNormals(); // six sides, a point at each end, lit edges
  return GR(M3(g,new THREE.MeshStandardMaterial({color:new THREE.Color(c).multiplyScalar(.36),emissive:new THREE.Color(c),emissiveIntensity:.09,roughness:.16,metalness:.2,flatShading:true})),new THREE.LineSegments(new THREE.EdgesGeometry(g,12),new THREE.LineBasicMaterial({color:hotC(c,1.5),transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false})),M3(g,softM(c,.13),[0,0,0],1.05))},
 prism:c=>{const g=new THREE.CylinderGeometry(1,1,2,3,1),E=[0,1,2].map(i=>[Math.sin(i*PI*2/3),Math.cos(i*PI*2/3)]),bar=(a,b)=>{const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),o=M3(CYL,glowM('#ffffff',.85,1.3),[0,0,0],[.022,u.distanceTo(v),.022]);o.position.copy(u).lerp(v,.5);o.quaternion.setFromUnitVectors(UP,v.sub(u).normalize());return o};
  const P=GR(M3(g,FM.glass),M3(g,glowM(c,.1),[0,0,0],.97),...E.flatMap(([x,z],i)=>{const[X,Z]=E[(i+1)%3];return[bar([x,-1,z],[x,1,z]),bar([x,1,z],[X,1,Z]),bar([x,-1,z],[X,-1,Z])]}));P.rotation.x=-PI/2;return P}, // lying on its side, so the triangle faces the camera
 orb:c=>GR(M3(SPH,softM('#ffffff',1,1.4),[0,0,0],.8),M3(SPH,softM(c,.9,1.6)),(()=>{const s=new THREE.Sprite(spriteM(hotC(c,1),.8));s.scale.setScalar(4.6);return s})()),
 spark:c=>{const s=new THREE.Sprite(spriteM('#fff4d8',1));s.scale.set(2,2,1);const t=new THREE.Sprite(spriteM(c,1));t.scale.set(5,.4,1);const u=new THREE.Sprite(spriteM(c,1));u.scale.set(.4,5,1);return GR(s,t,u)},
 ring:c=>M3(tor(1,.03),glowM(c)),hexring:c=>GR(M3(tor(1,.05,6),glowM(c)),M3(tor(.86,.015,6),glowM(c)),M3(tor(1,.015,3),glowM(c,.8)),M3(tor(1,.015,3),glowM(c,.8),[0,0,0],1,[0,0,PI/3])),
 portal:c=>GR(M3(new THREE.CircleGeometry(.9,40),FM.void),M3(tor(.92,.05),glowM(c)),M3(tor(.78,.02),glowM(c,.7)),M3(tor(.6,.015),glowM(c,.5))),
 pool:c=>GR(M3(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:'#050208',transparent:true,opacity:.96})),M3(tor(1,.02),glowM(c,.8,1.2))),
 beam:c=>GR(M3(unitCyl,softM('#ffffff',.95,1.3),[0,0,0],[.5,1,.5]),M3(unitCyl,softM(c,.6),[0,0,0],[1.15,1,1.15]),M3(unitCyl,softM(c,.22),[0,0,0],[2.5,1,2.5])),
 bolt:c=>{const o=M3(boltGeo()[0][0],glowM('#ffffff',1,1.5));o.userData.bolt=1;return GR(o,M3(boltGeo()[0][1],glowM(c,.42,1.6)))},rope:c=>M3(unitCyl,glowM(c,.9,1.1)),web:()=>M3(unitCyl,FM.silk),
 slash:c=>GR(M3(SPH,glowM('#ffffff',1,1.5),[0,0,.25],[.5,.007,.007]),M3(SPH,softM(c,.8,1.6),[0,0,.25],[.52,.03,.02])),line:()=>M3(CYL,FM.steel),
 shield:c=>GR(M3(CYL,FM.steel,[0,0,0],[.36,.035,.36]),M3(CYL,FM.gold,[0,.012,0],[.25,.04,.25]),M3(CYL,FM.steel,[0,.02,0],[.14,.05,.14]),M3(tor(.37,.02),glowM(c,.7),[0,0,0],1,[PI/2,0,0])),
 flame:c=>{const s=new THREE.Sprite(spriteM(c==='x'?'#ff5a10':c,.6));s.scale.set(2.4,3.2,1);return GR(s)},
 smoke:c=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:c,transparent:true,opacity:.95,depthWrite:false}));s.scale.set(1.5,1.5,1);return GR(s)},
 tendril:()=>{const p=[...Array(9)].map((_,i)=>new THREE.Vector3(Math.sin(i*.8)*.05,i/8-.5,Math.cos(i*.9)*.04)),g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),24,.07,8),P=g.attributes.position;for(let i=0;i<P.count;i++){const k=1.05-(P.getY(i)+.5),q=(i/9|0)/24,c=new THREE.Vector3(Math.sin(q*8*.8)*.05,0,Math.cos(q*8*.9)*.04);P.setX(i,c.x+(P.getX(i)-c.x)*k);P.setZ(i,c.z+(P.getZ(i)-c.z)*k)}g.computeVertexNormals();return M3(g,FM.dark)},
 ghost:c=>GR(M3(SPH,glowM(c,.45),[0,.72,0],[.13,.16,.13]),M3(SPH,glowM(c,.35),[0,.25,0],[.22,.36,.15]),M3(cone(.2,.9,12),glowM(c,.22),[0,-.35,0],1,[PI,0,0])),
 cocoon:()=>GR(M3(SPH,FM.silk),...[-.75,-.5,-.25,0,.25,.5,.75].map((y,i)=>M3(tor(Math.sqrt(1-y*y)*1.01,.03),FM.silk,[0,y,0],1,[PI/2+(i%2?.16:-.16),0,0]))),
 net:()=>GR(...[.2,.42,.64,.85,1].map(r=>M3(tor(r,.012,12),FM.silk)),...[0,1,2,3,4,5].map(i=>M3(CYL,FM.silk,[0,0,0],[.012,2.3,.012],[0,0,i*PI/6]))),
 clock:c=>GR(M3(new THREE.CircleGeometry(1,48),new THREE.MeshStandardMaterial({map:clockTex(),roughness:.6,emissive:new THREE.Color('#3a2a10')})),M3(tor(1.02,.07),FM.gold),M3(SPH,FM.gold,[0,0,.12],.06)),hand:()=>GR(M3(BOX,FM.black,[0,.36,.08],[.05,.8,.02]),M3(cone(.08,.2,3),FM.black,[0,.8,.08],[1,1,.3])),
 wing:c=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.2,.7,.95,.8,.8,.2);s.bezierCurveTo(.75,0,.4,0,.35,-.05);s.bezierCurveTo(.7,-.2,.5,-.65,.12,-.4);s.closePath();const g=new THREE.ShapeGeometry(s),m=new THREE.MeshStandardMaterial({color:'#ff8a2a',emissive:new THREE.Color('#ff7a1a'),emissiveIntensity:.5,side:THREE.DoubleSide});const l=M3(g,m),r=GR(M3(g,m));r.rotation.y=PI;const o=GR(l,r);o.userData.flap=[l,r];return o},
 rocket:c=>GR(M3(CYL,FM.red,[0,0,0],[.06,.5,.06]),M3(cone(.075,.2,12),FM.gold,[0,.35,0]),M3(BOX,FM.steel,[0,-.2,0],[.26,.14,.012]),M3(BOX,FM.steel,[0,-.2,0],[.012,.14,.26]),(()=>{const s=new THREE.Sprite(spriteM('#ffb040',1));s.position.y=-.36;s.scale.set(.4,.5,1);return s})()),
 missile:c=>GR(M3(CYL,FM.steel,[0,-.02,0],[.05,.5,.05]),M3(cone(.05,.2,14),FM.black,[0,.33,0]),M3(CYL,FM.gold,[0,.14,0],[.052,.03,.052]),M3(CYL,FM.black,[0,-.27,0],[.056,.05,.056]),...[0,1].flatMap(i=>[M3(BOX,FM.black,[0,-.2,0],i?[.2,.12,.01]:[.01,.12,.2]),M3(BOX,FM.black,[0,.06,0],i?[.15,.05,.01]:[.01,.05,.15])]),(()=>{const s=new THREE.Sprite(spriteM('#ff9a3a',1));s.position.y=-.42;s.scale.set(.26,.5,1);return s})(),(()=>{const s=new THREE.Sprite(spriteM('#ffffff',1));s.position.y=-.35;s.scale.set(.12,.2,1);return s})()),
 wheel:()=>GR(M3(tor(.28,.09),FM.wood),M3(tor(.14,.05),FM.red),...[0,1,2,3,4,5,6,7].map(i=>{const s=new THREE.Sprite(spriteM(FW[i%5],1));s.position.set(Math.cos(i*PI/4)*(.5+i%2*.16),Math.sin(i*PI/4)*(.5+i%2*.16),.05);s.scale.setScalar(.36);return s})),
 heart:()=>GR(M3(SPH,FM.red,[-.35,.2,0],[.7,.8,.6]),M3(SPH,FM.red,[.4,.25,0],[.62,.7,.55]),M3(cone(.85,1.3,14),FM.red,[0,-.55,0],[1,1,.7],[PI,0,0]),M3(CYL,FM.red,[.15,1.05,0],[.2,.6,.2])),
 box:c=>GR(M3(BOX,std('#0e3a22',{roughness:.5})),...[-1,1].flatMap(s=>[M3(BOX,FM.gold,[0,s*.49,0],[1.05,.03,1.05]),M3(BOX,FM.gold,[s*.49,0,.5],[.05,1,.03])]),M3(new THREE.OctahedronGeometry(.16),glowM(c),[0,0,.52],[1,.5,.3])),boxw:c=>GR(M3(BOX,std('#0e3a22',{roughness:.5})),M3(BOX,FM.gold,[0,.48,0],[1.03,.03,1.2]),M3(BOX,FM.gold,[0,-.48,0],[1.03,.03,1.2])),
 pane:()=>GR(M3(BOX,FM.glass,[0,0,0],[.03,1.3,1]),...RAIN.map((c,i)=>M3(BOX,glowM(c,.5,1.3),[0,-.54+i*.216,0],[.036,.02,1.02])),M3(BOX,glowM('#cfe6ff',.8),[0,.65,0],[.05,.025,1.02]),M3(BOX,glowM('#cfe6ff',.8),[0,0,.5],[.05,1.3,.025])),
 bubble:()=>GR(M3(SPH,FM.glass),...RAIN.map((c,i)=>M3(tor(1.005,.008),glowM(c,.7,1.4),[0,0,0],1,[i*.52,i*.9,0]))),
 disc:()=>GR(...RAIN.map((c,i)=>M3(tor(.98-i*.13,.035,36),glowM(c,.9,1.5))),...[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>M3(cone(.09,.22,3),glowM('#ffffff',.9),[Math.cos(i*PI/6)*1.06,Math.sin(i*PI/6)*1.06,0],[1,1,.2],[0,0,i*PI/6-PI/2-.7]))),
 panda:()=>{const p=makePanda();p.visible=true;return GR(p)},paw:()=>M3(SPH,FM.black),
 pole:c=>GR(M3(CYL,FM.wood,[0,2.8,0],[.11,5.6,.11]),M3(BOX,FM.wood,[0,4.9,0],[1.7,.12,.12]),M3(BOX,FM.wood,[0,4.3,0],[1.2,.1,.1]),...[-.75,-.35,.35,.75].map(x=>M3(CYL,FM.steel,[x,5.05,0],[.05,.2,.05])),M3(CYL,FM.steel,[.22,3.7,0],[.17,.55,.17]),(()=>{const s=new THREE.Sprite(spriteM(c,.8));s.position.set(0,5.1,0);s.scale.setScalar(.9);return s})())};
PK.cocoonw=PK.cocoon;
const propPool={};const hsh=(i,k)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return(s-Math.floor(s))*2-1};
const OWNED={hammer:'thunraz',sword:'chris',glaive:'volkar',trident:'dt',shield:'mohan'}; // props that are the champion's own weapon: a copy of the real one, held by its middle
function ownProp(k,av){const o=new THREE.Group();if(k==='shield'){const s=av.extra.fly.spin.children[0].clone();s.scale.copy(av.extra.shield.getWorldScale(new THREE.Vector3()));o.add(s)}else{const w=av.extra.weapon.clone(),g=av.grip||(av.grip=makeGrip(av));w.quaternion.identity();w.scale.setScalar(1);w.position.set(0,-(g.tip+g.butt)/2,0);w.visible=true;o.add(w)}return o}
function finProp(k,c,i,av){const own=av&&OWNED[k]===av.ch.id,key=own?'@'+k:k+c,L=propPool[key]=propPool[key]||[];if(!L[i]||own&&L[i].userData.av!==av){L[i]?.removeFromParent();const o=own?ownProp(k,av):GR(PK[k](c));o.userData.av=own?av:null;finG.add(o);L[i]=o}return L[i]}
const EASE={in:q=>q*q*q,out:q=>1-(1-q)**3,lin:q=>q,io:q=>q*q*(3-2*q)},ZA=new THREE.Vector3(0,0,1),_fA=new THREE.Vector3(),_fB=new THREE.Vector3(),_fQ=new THREE.Quaternion(),_fR=new THREE.Quaternion();
function finDraw(g){const S=g&&finS(g),m0=S?finM(g,S):-1,on=S&&m0>0&&!g.xrT&&g.F[0].av,A=g?.act,used={};finG.visible=!!(on||A);if(finG.visible)for(const k in propPool)for(const o of propPool[k])o.visible=false;
  if(A){const f=A.f,e=f.av.extra;const W=A.S.wf,D=A.S.sf;if(W&&A.m>W[0]&&A.m<W[1]){const q=(A.m-W[0])/(W[1]-W[0]);e.weapon.position.y+=W[2]*4*q*(1-q);e.weapon.rotateZ(q*W[3]*PI*2)}
    if(D&&A.m>D[0]&&A.m<D[1]&&e.fly){const q=(A.m-D[0])/(D[1]-D[0]),th=(.12+q)*PI*2,T=e.fly.tilt;if(!T.parent)scene.add(T);T.visible=true;e.shield.visible=false;e.shield.getWorldScale(_ep);T.scale.copy(_ep);T.position.set(f.av.wrap.position.x+f.dir*Math.cos(th)*1.05,1.45+Math.sin(q*PI)*.25,Math.sin(th)*1.05);T.rotation.set(.35,0,Math.sin(th)*.2);e.fly.spin.rotation.y=A.t*.4}
    const T=f.av.tip,h=.95*f.ch.scale*(f.ch.rscale||1);f.av.tipped=1;T.quaternion.setFromAxisAngle(_fA.set(1,0,0),A.f0*PI*2);_fB.set(0,h,0).applyQuaternion(T.quaternion);T.position.set(-_fB.x,h-_fB.y,-_fB.z);drawProps(A.S,A.m,f,f,f.dir,g.over?640+f.av.wrap.position.x*100:f.x,used,[0,0,0],[0,0,0])}
  for(const f of g?.F||[]){const tip=f.av?.tip;if(!tip)continue;const V=on||(S&&m0>0)?f.pi===g.fv&&finAt(S.v,m0):null,gone=S&&g.phase==='end'&&f.pi===g.fv&&FIN_HIDE.has(S.e),hid=gone||(g.vsT>0&&f.wait)||(A?.f===f&&A.S.ha?.some(([a,b])=>A.m>=a&&A.m<b))||(on&&(f.pi===g.fv?S.hv:f.pi===g.win?S.ha:null)?.some(([a,b])=>m0>=a&&m0<b));
    if(tip.visible===!!hid){tip.visible=!hid;for(const o of[f.av.extra.weapon])if(o)o.visible=!hid}
    const fm=f.state==='attack'&&f.mv?.flip?f.mv:null;if(fm&&!V){const q=easeInOut(cl((f.mt+(f.av.frac||0)-fm.s+4)/(fm.a+14),0,1)),h=.95*f.ch.scale*(f.ch.rscale||1);f.av.tipped=1;tip.quaternion.setFromAxisAngle(_fA.set(1,0,0),-q*PI*2);_fB.set(0,h,0).applyQuaternion(tip.quaternion);tip.position.set(-_fB.x,h-_fB.y,-_fB.z);continue} // heels over head
    if(!V){if(f.av.tipped&&A?.f!==f){tip.position.set(0,0,0);tip.quaternion.identity();tip.scale.set(1,1,1);f.av.tipped=0;if(f.av.extra.cape)f.av.extra.cape.mesh.visible=true;if(f.av.echo)f.av.echo.wrap.visible=true}continue}
    f.av.tipped=1;const free=g.phase==='end'&&!f.fz,k=free?cl(1-(g.pt-(finKeep(S)?FIN_FALL:0))/9,0,1):1,th=-(free?((V[3]%1)+1.5)%1-.5:V[3])*k*PI*2*finD(g),h=.95*f.ch.scale*(f.ch.rscale||1)*V[6],c=Math.cos(th),s=Math.sin(th),lie=Math.abs(s)>.5?V[5]:1;
    tip.quaternion.setFromAxisAngle(_fA.copy(ZA).applyAxisAngle(UP,-f.av.wrap.rotation.y),th);tip.scale.set(V[6]/Math.sqrt(V[5]),V[6]*V[5],V[6]/Math.sqrt(V[5]));if(lie<1)tip.scale.set(V[6]*1.25,V[6]*1.1,V[6]*V[5]); /* pressed flat while lying: thin front to back would face the wrong way, so it is thinned below */
    _fB.set(0,h*V[5],0).applyQuaternion(tip.quaternion);tip.position.set(-_fB.x,h*lerp(1,Math.min(1,V[5]),cl(1-V[2]/20,0,1))*Math.abs(c)+.17*Math.abs(s)*lie-_fB.y,-_fB.z);if(f.av.extra.cape)f.av.extra.cape.mesh.visible=V[6]>.7&&V[5]>.7} // squashed on the floor: they stay on the floor
  if(on){const w=g.F[g.win].av?.extra.weapon;if(w&&S.wa)w.visible=!(m0>=S.wa[0]&&m0<S.wa[1]);const E=g.F[g.fv].av?.echo;if(E)E.wrap.visible=false;const T=S.twin&&g.F[g.win].av?.echo;if(T){const q=finAt(S.twin,m0),d=finD(g);T.wrap.position.x=wx(g.fvx+d*q[1]);T.wrap.position.z=q[0]<46&&m0<46?-.9*Math.sin(Math.PI*cl((m0-10)/36,0,1)):0;if(q[1]>0)T.wrap.rotation.y*=-1}}
  for(const f of g?.F||[])if(f.av?.echo)f.av.echo.gm.opacity=lerp(.22,.6,g.film||0); /* light has no distance, so the blur softens him with the place behind him: he needs more strength to be seen */
  if(S?.soul)soulTick(g,on&&S,m0,g.F[g.win],g.F[g.fv],finD(g));
  if(!on)return;const a=g.F[g.win],v=g.F[g.fv],d=finD(g),fr=g.phase==='end'||g.hitstop||g.paused?0:cl(acc*60,0,.99),m=m0+fr,VT=finAt(S.v,m),AT=finAt(S.a,m);
  drawProps(S,m,a,v,d,g.fvx,used,VT,AT)}
// draws the props of a finisher or a victory act at frame m; x0 is the spot distances are measured from
function drawProps(S,m,a,v,d,x0,used,VT,AT){const acol=a.ch.accent,let1=S.e&&finKeep(S)&&finLast(S)[2]>10?cl(1-(m-S.n-FIN_FALL+4)/8,0,1):1; // whatever held a body up lets go
  const bone=(f,b,o)=>f.av.B[b].getWorldPosition(o),W3=(p,o)=>o.set(wx(x0+d*p[0]),p[1]/100,(p[2]||0)/100);
  const at=(p,o)=>{if(Array.isArray(p))return W3(p,o);if(p==='h')return bone(a,'RightHand',o);if(p==='l')return bone(a,'LeftHand',o);if(p==='H')return bone(a,'RightHand',o).lerp(bone(a,'LeftHand',_hp),.5);if(p==='e'){bone(a,'Head',o);o.y+=.1*a.ch.scale;o.x+=Math.sin(a.av.wrap.rotation.y)*.13;o.z+=Math.cos(a.av.wrap.rotation.y)*.13;return o}if(p==='c')return bone(a,'Spine2',o).setX(o.x+a.dir*.15);if(p==='f')return bone(v,'LeftFoot',o);if(p==='g')return bone(v,'RightFoot',o);if(p[1]==='h'){bone(v,'Head',o);o.y+=.08;return o}return bone(v,'Spine2',o)};
  for(const p of S.p||[]){const n=p.n||1,[t0,t1]=p.t,col=p.c||(p.k==='flame'?'x':acol);for(let i=0;i<n;i++){const s0=t0+(p.st||0)*i,hold=t1>900?let1:1;if(m<s0||m>t1||!hold)continue;
    let q=(m-s0)/(p.d||t1-s0),cyc=0;if(p.loop){q+=i/n;cyc=Math.floor(q);q-=cyc}else if(p.k==='ring'&&q>=1&&p.s1>p.s)continue;q=cl(q,0,1);const e=(EASE[p.e]||EASE.io)(q),key=p.k+col,j=used[key]=(used[key]??-1)+1,o=finProp(p.k,col,j,a.av),sg=p.alt&&i%2?-1:1;o.visible=true;
    const sec=(m-t0)/60,h=c=>hsh(i+cyc*31+1,c),sz=c=>{const A=Array.isArray(p.s)?p.s[c]:p.s??1,B=p.s1===undefined?A:Array.isArray(p.s1)?p.s1[c]:p.s1;return lerp(A,B,p.f&&p.o&&p.d&&p.s1!==undefined&&!p.loop?cl((m-s0)/(t1-s0),0,1):e)*hold};
    let rq=p.hold!==undefined?EASE.in(cl((m-p.hold)/p.d,0,1)):e,rad=p.R?lerp(p.R[0],p.R[1],rq):0;const th=p.R?((i+.5)/n+(p.turn0||0)+(p.turn||0)*sec*(p.hold!==undefined&&m>p.hold?0:1))*PI*2:0,rx=Math.cos(th),ry=Math.sin(th);
    o.rotation.set(0,0,0);o.quaternion.identity();
    if(p.L){const w=sz(0),J=()=>p.j?R(-p.j,p.j)/100:0;
      if(p.L===2){at(p.f==='vh0'?'vh':p.f,_fA);if(p.on==='v'){_fA.x+=d*VT[1]/100;_fA.y+=VT[2]/100}_fB.copy(_fA);if(p.P==='h'){_fB.x+=rx*rad/100;_fB.z+=ry*rad/100}else{_fB.x+=rx*rad/100;_fB.y+=ry*rad/100}}
      else{at(p.f,_fA);if(p.on==='v'&&Array.isArray(p.f)){_fA.x+=d*VT[1]/100;_fA.y+=VT[2]/100}if(p.o1&&Array.isArray(p.o))W3(p.o.map((z,c)=>lerp(z,p.o1[c],e)),_fB);else at(p.o,_fB);
        if(p.dx)_fA.x+=d*i*p.dx/100;if(p.R){if(p.P==='h'){_fA.x+=rx*rad/100;_fA.z+=ry*rad/100;if(Array.isArray(p.o)){_fB.x+=rx*rad/100;_fB.z+=ry*rad/100}}else{_fA.x+=rx*rad/100;_fA.y+=ry*rad/100}}if(n>1&&p.k!=='bolt'){_fA.y+=hsh(i,3)*.02;_fB.y+=(i-(n-1)/2)*.16}}
      _fB.x+=J();_fB.y+=J();const L=_fA.distanceTo(_fB)||.01;o.position.copy(_fA);o.quaternion.setFromUnitVectors(UP,_fB.sub(_fA).divideScalar(L));o.scale.set(w,L,w);
      const c0=o.children[0].children[0];if(c0?.userData.bolt){const b=boltGeo()[(Math.random()*6)|0],c1=o.children[0].children[1];c0.geometry=c0.children[0].geometry=b[0];c1.geometry=b[1];c0.rotation.y=c1.rotation.y=R(0,6);o.visible=Math.random()<.85}continue}
    const F=p.f,T=p.o||F,X=c=>lerp(F[c]||0,T[c]||0,e)*(c?1:sg)+(p.sp?h(c)*p.sp[c]:0);let x=X(0)+(p.dx||0)*i,y=X(1)+(p.dy||0)*i+(p.arc?4*p.arc*q*(1-q):0),z=X(2)+(p.zz?(i%2?p.zz:-p.zz):0);
    if(p.on==='v'){x+=VT[1];y+=VT[2]}else if(p.on==='a')y+=AT[2];if(p.at){at(p.at,_fB);x+=(wx(0)*-100+_fB.x*100-x0)*d;y+=_fB.y*100;z+=_fB.z*100}if(p.j){x+=Math.sin(m*.5+i*2)*p.j;y+=Math.cos(m*.43+i*1.7)*p.j}
    let rz=((p.r||0)*sg+(p.fan||0)*(i-(n-1)/2)+(p.w||0)*sec+(p.fallr?p.fallr*EASE.in(q):0)+(p.spin?hsh(i,7)*.5:0))*PI*2*d;
    if(p.R){x+=rx*rad;if(p.P==='h')z+=ry*rad;else y+=ry*rad;if(p.aim)rz=(Math.atan2(-ry,-rx*d)-PI/2)}
    W3([x,y,z],o.position);const u=p.beat?1+.18*Math.sin(m*.45):1;o.scale.set(sz(0)*u,sz(1)*u,sz(2)*u);if(p.k==='slash'){const a=m-s0;o.scale.set(sz(0)*Math.min(1,.3+a*.2),sz(0)*cl(1.5-a*.09,.35,1.3),sz(0))}
    if(p.lean){_fA.set(-ry,0,rx*d).normalize();_fQ.setFromAxisAngle(_fA,p.lean*PI*2);o.quaternion.copy(_fQ)}
    if(p.k==='panda'){const f0=o.children[0].children[0];if(p.stand){f0.rotation.y=0;o.rotation.set(.12,0,0);if(p.hop&&q>=1)o.position.y+=Math.abs(Math.sin((m-t0)*.13+i))*.16}else{o.rotation.set(0,0,rz);f0.rotation.y=(p.flip?-1:1)*d*PI/2}}
    else if(p.hz)o.quaternion.setFromAxisAngle(_fA.set(1,0,0),-PI/2).multiply(_fR.setFromAxisAngle(ZA,rz));
    else if(p.k==='shield')o.quaternion.setFromAxisAngle(_fA.set(1,0,0),.5).multiply(_fR.setFromAxisAngle(UP,rz));
    else if(p.fall){const s0=i?-1:1,k=cl((m-t0)/22,0,1)**2*PI/2;o.position.set(o.position.x,Math.cos(k)*1.05,s0*(.52+Math.sin(k)*1.05));o.rotation.x=s0*k}
    else if(!p.lean){o.quaternion.setFromAxisAngle(ZA,rz);if(p.wy)o.quaternion.multiply(_fR.setFromAxisAngle(UP,p.wy*sec*PI*2))}
    const fl=o.children[0].userData.flap;if(fl){const k=Math.sin(m*.9+i)*1.1;fl[0].rotation.y=k;fl[1].children[0].rotation.y=k;o.rotation.z=h(5)*.8}}}}
// the props of the winner's endings are built and drawn once behind the loading screen, so none of them stutters in
function finWarm(avs){return[()=>{if(avs.some(a=>FIN[a.ch.id].some(S=>S.soul)))avs.forEach(soulOn);for(const k in propPool)for(const o of propPool[k])if(!avs.some(a=>k.endsWith(a.ch.accent)))o.visible=false;finG.visible=true;for(const av of avs)for(const S of[...FIN[av.ch.id],WINS[av.ch.id]||{},ENTERS[av.ch.id]])for(const p of S.p||[]){const c=p.c||(p.k==='flame'?'x':av.ch.accent);for(let i=0;i<(p.n||1);i++){const o=finProp(p.k,c,i,av);o.visible=true;o.position.set(R(-1,1),1,0);o.scale.setScalar(.1)}}},
  ...avs.map(av=>()=>setXray({av,ch:av.ch},null,'#fff','stone'))]}
// a body turned to stone, ash, glass or light keeps its costume: the same picture, drained of colour and tinted
const LOOK={stone:['#8a8177',1,0,0],char:['#0f0c0a',.9,0,.012,'#ff4a10'],ash:['#a39d96',1,0,0],green:['#22c46e',.1,.35,.3],purple:['#8a48f0',.1,.35,.3],light:['#ffe9a8',1,0,1.6]},lookM=new Map();
function lookMat(m,k){if(Array.isArray(m))return m.map(x=>lookMat(x,k));if(!m.isMeshStandardMaterial)return m;const key=k+m.uuid;if(lookM.has(key))return lookM.get(key);const[c,rough,metal,glow,ec]=LOOK[k],u=m.userData;m.userData={};const n=m.clone();m.userData=u;lookM.set(key,n);n.roughness=rough;n.metalness=metal;n.envMapIntensity=.6;
  n.onBeforeCompile=(s,q)=>{m.onBeforeCompile(s,q);s.uniforms.uTint={value:new THREE.Color(c)};s.uniforms.uLit={value:new THREE.Color(ec||c).multiplyScalar(glow)};s.uniforms.uRM={value:new THREE.Vector2(rough,metal)};s.fragmentShader='uniform vec3 uTint,uLit;uniform vec2 uRM;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>','diffuseColor.rgb=uTint*(.12+1.25*sqrt(clamp(dot(diffuseColor.rgb,vec3(.3,.6,.1)),0.,1.)));totalEmissiveRadiance=uLit;roughnessFactor=uRM.x;metalnessFactor=uRM.y;\n#include <lights_physical_fragment>')};n.customProgramCacheKey=()=>m.customProgramCacheKey()+'look';return n}

// ================= audio =================
// Sampled CC0 hits, impacts and announcer lines; synthesized whooshes and elemental effects.
let AC=null,master,sfxBus,musBus,voxBus,noiseBuf,musicMuted=false;const SND={},vol={mus:1,sfx:1}; // the two sliders in Settings
try{musicMuted=localStorage.getItem('balayyawar.music')==='off';const v=(localStorage.getItem('balayyawar.vol')||'').split(',').map(Number);if(v.length===2&&v.every(x=>x>=0&&x<=1))[vol.mus,vol.sfx]=v}catch(e){}
const musGain=()=>musicMuted?0:.32*vol.mus;
function initAudio(){if(AC){AC.state==='suspended'&&AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.2;
  // many blows at once can add up to three times what a speaker can play, which crackles: turn sudden peaks down, and round off whatever still gets through
  const lim=AC.createDynamicsCompressor(),pre=AC.createGain(),clip=AC.createWaveShaper();lim.threshold.value=-2;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;pre.gain.value=.22; // .22 = .88 (undoes the limiter's own boost) / 4 (the curve's reach)
  clip.curve=Float32Array.from({length:4097},(_,i)=>{const x=(i/2048-1)*4,a=Math.abs(x);return a<.7?x:Math.sign(x)*(.7+.28*Math.tanh((a-.7)/.28))});
  master=AC.createGain();master.gain.value=.9;master.connect(comp);comp.connect(lim);lim.connect(pre);pre.connect(clip);clip.connect(AC.destination);
  sfxBus=AC.createGain();sfxBus.gain.value=vol.sfx;sfxBus.connect(master);voxBus=AC.createGain();voxBus.gain.value=1.15*vol.sfx;voxBus.connect(master);
  musBus=AC.createGain();musBus.gain.value=musGain();musBus.connect(master);
  const n=AC.sampleRate,b=AC.createBuffer(1,n,n),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;noiseBuf=b;
  for(const [k,b64] of Object.entries(window.SOUNDS||{}))AC.decodeAudioData(unb64(b64).buffer,buf=>SND[k]=buf,()=>{});
  Music.swap()}
addEventListener('pointerdown',initAudio);addEventListener('pointerup',initAudio); // on a touch screen only lifting the finger counts as a press
const pick=a=>a[Math.random()*a.length|0];
function sample(k,{vol=1,rate=1,bus=sfxBus,pan=0,at=0}={}){const b=SND[k];if(!AC||!b)return;const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate;
  const g=AC.createGain();g.gain.value=vol;s.connect(g);if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=cl(pan,-1,1);g.connect(p);p.connect(bus)}else g.connect(bus);s.start(AC.currentTime+at)}
function noise(d,f,v,{type='lowpass',q=1,f2,at=0,bus=sfxBus}={}){const t=AC.currentTime+at,s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);
  const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl).connect(g).connect(bus);s.start(t,Math.random());s.stop(t+d+.02)}
function tone(f1,f2,d,type,v,{at=0,bus=sfxBus,attack=.002}={}){const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(f2,1),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.02)}
const LIGHT=['hit01','hit02','hit03','hit04','hit09','hit10','hit11','hit12'],HEAVY=['hit05','hit06','hit07','hit08','hit14','hit18','hit22','hit27'],PUNCH=['pun1','pun2','pun3','pun4','pun5'],IMPS=['imp1','imp2','imp3','imp4','imp5','imp6','imp7','imp8','imp9','imp10'];
const slice=(v,pan)=>{noise(.09,5200,.3*v,{type:'bandpass',q:1.4,f2:1700});noise(.05,8500,.16*v,{type:'highpass',at:.02});tone(2900,2300,.16,'triangle',.035*v)}; // an edge going through
let hush=false;function sfx(k,o={}){if(!AC||quiet||hush)return;const pan=o.x!==undefined?(o.x-640)/700:0;
  switch(k){
  case'hit':{const kick=o.w==='kick',big=o.w==='stone';sample(pick(LIGHT),{vol:.85,rate:R(.95,1.12)*(kick?.86:big?.76:1),pan});if(o.w==='blade')slice(.8,pan);else sample(pick(PUNCH),{vol:.5,rate:R(1,1.2)*(kick?.8:big?.7:1),pan});tone(kick?130:big?105:170,kick?48:40,kick||big?.16:.1,'sine',kick||big?.45:.35);break}
  case'hhit':sample(pick(HEAVY),{vol:1,rate:R(.85,1),pan});sample(pick(PUNCH),{vol:.8,rate:R(.8,.95),pan});tone(120,32,.3,'sine',.6);noise(.25,1800,.25,{f2:300});if(o.w==='blade')slice(1,pan);if(o.w==='stone'){tone(62,24,.45,'sine',.5);noise(.3,500,.35,{f2:90})}break;
  case'block':sample(pick(IMPS),{vol:.7,rate:R(1.05,1.3)*(o.big?.72:1),pan});if(o.w==='blade'){tone(2600,2100,.28,'triangle',.07);noise(.08,6500,.16,{type:'highpass'})}else tone(900,640,.07,'square',.04);if(o.big)tone(110,45,.18,'sine',.4);break;
  case'whoosh':noise(o.heavy?.24:.14,o.heavy?700:1300,o.heavy?.3:.2,{type:'bandpass',q:1.2,f2:o.heavy?2200:3200});break;
  case'jump':noise(.12,900,.08,{type:'bandpass',f2:2400});break;
  case'land':tone(90,40,.12,'sine',.25);noise(.1,600,.08);break;
  case'ult':tone(70,880,1.1,'sawtooth',.1,{attack:.3});noise(1.1,300,.25,{type:'bandpass',q:4,f2:5000});tone(55,55,1.2,'sine',.35,{attack:.2});break;
  case'ko':sample(pick(HEAVY),{vol:1,rate:.7,pan});tone(180,28,1.3,'sawtooth',.18);noise(1,900,.5,{f2:120});break;
  case'zap':noise(.35,7000,.35,{type:'highpass'});tone(1400,180,.22,'square',.06);tone(60,40,.3,'sine',.3);break;
  case'boom':sample(pick(HEAVY),{vol:.8,rate:.6,pan});noise(.5,1200,.6,{f2:100});tone(80,26,.5,'sine',.6);break;
  case'fire':noise(.5,500,.3,{type:'bandpass',q:.7,f2:2600});tone(220,90,.3,'triangle',.08);break;
  case'shadow':noise(.4,2500,.2,{type:'bandpass',q:6,f2:400});tone(300,120,.35,'sine',.1);break;
  case'roll':noise(.25,500,.15,{type:'bandpass',f2:1500});break;
  case'drum':tone(140,70,.16,'sine',.45);tone(210,120,.08,'triangle',.12,{at:.09});noise(.05,2500,.12);break;
  case'steel':tone(2400,1800,.5,'triangle',.08);tone(3600,2900,.35,'sine',.05);noise(.15,6000,.25,{type:'highpass'});break;
  case'sub':tone(72,24,.75,'sine',.9);tone(38,30,.5,'triangle',.4);break;
  case'bone':for(let i=0;i<9;i++)noise(R(.012,.04),R(1100,4200),R(.5,1.1),{type:'bandpass',q:3,at:i*.017+R(0,.012)});noise(.05,5200,.5,{type:'highpass'});sample(pick(IMPS),{vol:.9,rate:.55,pan});tone(210,45,.16,'triangle',.5);noise(.22,700,.5,{q:5,f2:160,at:.05});break;
  case'wet':noise(.17,1100,.55,{q:7,f2:170});noise(.1,2400,.22,{type:'bandpass',q:4,f2:420,at:.045});for(let i=0;i<4;i++){const f=R(260,620);tone(f,f*.45,.05,'sine',.09,{at:.09+i*R(.03,.07)})}break;
  case'crackle':for(let i=0;i<9;i++)noise(R(.008,.03),R(3500,9000),R(.15,.45),{type:'highpass',at:R(0,.22)});tone(118,112,.22,'sawtooth',.07);break;
  case'roar':for(const d of[1,1.013,.5])tone(96*d,40*d,1.1,'sawtooth',.13,{attack:.12});noise(1.1,520,.5,{type:'bandpass',q:2.5,f2:170});tone(48,26,1.2,'sine',.6,{attack:.1});break;
  case'ui':tone(660,880,.06,'triangle',.08);break}}
// super lines are spoken by the browser's own voice, if it has one, and always shown as a subtitle
// a super's recorded voice line: shipped with the game, so both players hear the same one
function superSound(f){return SND['super_'+f.ch.id]?'super_'+f.ch.id:null}
let voicedKey='';
function superAudio(){const c=game?.cine;if(!c||!AC)return;const key=c.f.pi+':'+(game.t-(80-c.t));if(key===voicedKey||c.t<40)return;voicedKey=key;
  const k=superSound(c.f);if(!k&&c.f.ch.id!=='thunraz')sfx('ult');/* Odinson's super starts silent: his thunder is the sound */if(master.gain.value===0)return;if(k)return sample(k,{bus:voxBus,vol:1.2});sayLine(c.f.ch)}
function sayLine(ch){const line=SUPER_LINE[ch.id];if(!line||!window.speechSynthesis)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(line),female=ch.body==='female',vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
    const pick=vs.find(v=>female?/female|samantha|zira|karen|victoria|google uk english female/i.test(v.name):/male|daniel|david|alex|fred|google uk english male/i.test(v.name)&&!/female/i.test(v.name))||vs[0];
    if(pick)u.voice=pick;u.pitch=female?1.1:.6;u.rate=.95;u.volume=vol.sfx;speechSynthesis.speak(u)}catch(e){}}
let lastVox=0;function voice(k,at=0){if(!AC||quiet||performance.now()-lastVox<250&&!at)return;lastVox=performance.now();sample('v_'+k,{bus:voxBus,at})}

// ---- music: recorded loops in lib/music (see licenses/Sound_credits.txt), [file, length of the loop in seconds] for the menu and each arena.
// Every file has PRE seconds of its own ending before the loop and its own beginning after it, so the join is smooth whatever delay a browser's decoder adds.
const PRE=.3,TRACKS={menu:['menu',80.5714],0:['siege',42.4779],1:['charge',108],2:['war',48],3:['drums',72],4:['grind',33.3449],5:['war',48],6:['drums',72],7:['iron',130.9091],8:['storm',44.4],9:['siege',42.4779]};
const Music={want:'menu',on:null,src:null,
  play(key){this.want=key;if(AC)this.swap()},
  async swap(){const[n,len]=TRACKS[this.want]||TRACKS.menu;if(n===this.on)return;this.on=n;const url=`lib/music/${n}.mp3?${VER}`;
    if(location.protocol==='file:'){this.tag?.pause();const a=this.tag=new Audio(url);a.loop=true;this.level();a.play().catch(()=>{});return} // opened from disk: browsers refuse to fetch there, a plain player works
    if(this.src){this.src.g.gain.setTargetAtTime(0,AC.currentTime,.3);this.src.s.stop(AC.currentTime+2);this.src=null}
    try{const r=await fetch(url);if(!r.ok)throw r.status;const b=await AC.decodeAudioData(await r.arrayBuffer());if(this.on!==n)return; // another track was asked for meanwhile
      const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=PRE;s.loopEnd=PRE+len;s.connect(g).connect(musBus);s.start(0,PRE);this.src={s,g}}
    catch(e){if(this.on===n){this.on=null;setTimeout(()=>this.swap(),10000)}}}, // try again in a while
  level(){if(this.tag)this.tag.volume=musicMuted||!master.gain.value?0:.29*vol.mus}};
function setMusicMuted(m){musicMuted=m;try{localStorage.setItem('balayyawar.music',m?'off':'on')}catch(e){}if(musBus){musBus.gain.setTargetAtTime(musGain(),AC.currentTime,.1);Music.level()}volLabels()}
function setVol(k,v){vol[k]=v;try{localStorage.setItem('balayyawar.vol',[vol.mus,vol.sfx])}catch(e){}if(k==='mus')return setMusicMuted(!v);if(sfxBus){sfxBus.gain.value=v;voxBus.gain.value=1.15*v}volLabels()}
function volLabels(){for(const[id,v]of[['volMus',musicMuted?0:vol.mus],['volSfx',vol.sfx]]){const e=$(id),n=Math.round(v*100);e.value=n;e.style.setProperty('--v',n+'%');e.nextElementSibling.textContent=n}}
$('volMus').oninput=e=>setVol('mus',e.target.value/100);$('volSfx').oninput=e=>setVol('sfx',e.target.value/100);$('volSfx').onchange=()=>sfx('ui');

// ================= game simulation (2D logic, 3D look) =================
let game=null;
const other=f=>{const F=game.F;if(F.length===2)return F[f===F[0]?1:0];let b=null,bd=1e9;for(const o of F)if(o!==f&&o.state!=='ko'){const d=Math.abs(o.x-f.x)-((Math.sign(o.x-f.x)||f.dir)===f.dir?30:0);if(d<bd){bd=d;b=o}}return b||F.find(o=>o!==f)};
const foes=f=>game.F.filter(o=>o!==f&&o.state!=='ko').sort((p,q)=>Math.abs(p.x-f.x)-Math.abs(q.x-f.x));
const farthest=f=>foes(f).filter(o=>(o.x-f.x)*f.dir>0).pop()||other(f); // the last one in front of f: a ray aimed at them passes through everybody on the way
const hurtBox=o=>o.state==='crouch'?{x:o.x,y:o.y-60*o.ch.scale,w:66*o.ch.scale,h:120*o.ch.scale}:{x:o.x,y:o.y-90*o.ch.scale,w:60*o.ch.scale,h:180*o.ch.scale};
const ov=(a,b)=>Math.abs(a.x-b.x)*2<a.w+b.w&&Math.abs(a.y-b.y)*2<a.h+b.h;
// how much damage each champion takes in 3-player free-for-all (1 = normal); tuned from 96,000 simulated matches (ffa_par.js in the tools folder), 1v1 is unaffected
const FFA_TAKEN={pole:0.992,lucy:1.086,mayavi:0.864,jamuni:0.742,dt:0.789,bulwark:1.206,dhamaka:0.984,chris:0.941,ember:1.166,skein:1.075,viridia:0.97,kade:0.964,ravenna:1.137,kestrel:0.974,abra:0.888,brakka:0.759,volkar:1.024,mohan:1.068,onyx:1.138,thunraz:1.209,clawman:0.975,pandaman:1.034,yellowman:0.822,glint:0.972};
function mkF(ch,x,dir,pi){return{guard:100,sup0:0,sup1:0,sup2:0,hitSet:0,airUsed:0,juggle:0,downT:0,ch,x,y:G,vx:0,vy:0,dir,pi,hp:ch.hp,chip:ch.hp,meter:0,state:'idle',mv:null,mt:0,stun:0,lock:0,cd:0,inv:0,t:0,combo:0,comboT:0,ground:true,flash:0,koT:0,hx:0,hu:0,tapX:0,tapT:99,dbl:0,dblT:0,upT:0,hxL:0,hxT:99,hdT:99,pn:99,pk:'',pd:0,px:0,pm:-1,run:0,adT:0,adX:0,adUsed:0,shots:0}}
// before a match the loading screen shows the chosen arena, softly blurred
function loadLook(i){const e=$('loading');e.classList.add('match');e.style.setProperty('--pic',`url("lib/pics/arena${i}.webp?${VER}")`);$('loadH').textContent=STAGES[i].name;$('loadT').textContent='Loading the fighters…'}
async function newMatch(mode,picks,stage,diff){const no=++loadNo; // true once the match is on screen
  warmQ=[];setXray(null);clearCarnage();loadLook(stage);show('loading');clearShowcase();if(game)game.F?.forEach(f=>disposeAvatar(f.av));
  const[avs]=await Promise.all([Promise.all(picks.map(avatar)),arenaReady(stage),ARENAFX?.load(stage)]);if(no!==loadNo){avs.forEach(disposeAvatar);return false}
  ARENAFX?.use(stage);ARENAFX?.mood(0,true);game=null;avs.forEach(a=>scene.add(a.wrap));useStage(stage);applyGfx(true);
  const ex=avs.flatMap(a=>[a.extra?.field,a.extra?.weapon,...(a.hero?.fly||[])]).filter(Boolean).map(o=>{if(!o.parent)scene.add(o);const v=o.visible;o.visible=true;return[o,v]});
  const linked=linkAhead([()=>{},...fightLooks(avs)]);setXray(null);finG.visible=false;for(const[o,v]of ex)o.visible=v;avs.forEach(a=>scene.remove(a.wrap));await linked;if(no!==loadNo){avs.forEach(disposeAvatar);return false}
  tally.t=0;tally.combo=[];game={mode,picks,stage,diff,wins:picks.map(()=>0),round:1,t:0,proj:[],parts:[],meters:picks.map(()=>0),avs,cam:{x:0,y:1.3,z:9},rng:Math.random()*2**31|0};
  avs.forEach(a=>scene.add(a.wrap));useStage(stage);applyGfx(true);startRound();warmCarnage(avs);
  gfxCalibrate();Object.assign(perf,{sum:0,n:0,bad:0,sec:-1});game.vsT=(picks.length===2?VS_T:0)+picks.length*ENT_T;pressed.clear();show(null);Music.play(stage);return true}
const VS_T=165,ENT_T=150; // frames: the VS splash (1v1 only), then one entrance per champion; g.vsT counts all of it down
// whose entrance is playing and how far along it is (0..1); null during the VS splash and once the round starts
function entrance(g){const n=g.F.length*ENT_T;if(!(g.vsT>0)||g.phase!=='intro'||g.vsT>n)return null;const p=n-g.vsT;return{f:g.F[Math.floor(p/ENT_T)],k:p%ENT_T/ENT_T}}
// display only: draws a champion making their entrance, or waiting out of sight for their turn, without touching the fight state
const VS_X=.98; // versus screen: how far each champion stands from the middle
function updEntrance(f,E,dt,t){const g=game,i=g.F.indexOf(f),cur=E?g.F.indexOf(E.f):-1,st=f.state;
  if(!E&&g.F.length===2&&g.vsT>g.F.length*ENT_T){const k=vsK(g),s=f.ch.scale*(f.ch.rscale||1),[c,p]=HOLD[f.ch.id],q=1-(1-cl(k*3.2,0,1))**3; // both stand as on the select screen (same pose, same angle; the left one is its mirror image, so they face each other), at eye level, sliding in from their own side
    const av=f.av,d=f.dir;f.pose3={clip:[c,{fade:.01}],pose:p||P3.none,x:-d*(VS_X+(1-q)*2.4)-wx(f.x),y:VS_EYE-(VS_LOW[f.ch.id]||1.62)*s,ry:d*.5,go:1,o:{}};f.wait=false;f.state='win';
    f.dir=av.ms=-d;av.wrap.rotation.y=d*.5;if(av.yaw)av.yaw.v=0;updAvatar(f,dt,t);av.echo?.wrap.position.set(av.wrap.position.x-d*.6,av.wrap.position.y,av.wrap.position.z-.6);f.dir=av.ms=d;f.state=st;f.pose3=null;return}
  f.wait=i>cur;if(i!==cur)return updAvatar(f,dt,t);f.state='win';updAvatar(f,dt,t);f.state=st}
const VS_EYE=1.62,VS_LOW={yellowman:1.24},vsK=g=>1-(g.vsT-g.F.length*ENT_T)/VS_T; // VS_LOW: head height of those who crouch
const topDog=g=>g.sv?g.win:g.wins.findIndex(v=>v>=2); // who won the whole match
const finalRound=g=>g.sv?g.sv.i===SURV.N-1:g.wins.every(w=>w===1); // everyone is one win away, so this round decides the match
function startRound(){const g=game;if(g.picks.length>2&&g.round===1)g.seatOff=Math.floor(rnd()*3); // who starts in the middle spot is drawn from the synced seed, so no player slot is favoured
  g.F=g.picks.length>2?[0,1,2].map(i=>{const seat=(i+g.seatOff+g.round-1)%3,x=[260,640,1020][seat];return mkF(g.picks[i],x,seat===2?-1:1,i)}):[mkF(g.picks[0],420,1,0),mkF(g.picks[1],860,-1,1)];g.F.forEach((f,i)=>{f.meter=g.meters[i];f.av=g.avs[i];if(f.av){f.av.wrap.rotation.y=f.dir*PI/2;f.av.prev={}}});
  Object.assign(g,{proj:[],phase:'intro',pt:0,timer:60,ft:0,shake:0,hitstop:0,cine:null,slow:0,endText:'',xrT:0,fk:-1,fv:-1})}

// ----- input
const keys=new Set,pressed=new Set;
// WASD moves (W jumps, S crouches), left arrow punch, right arrow kick, up arrow block, left Shift grab, Space super.
const SOLO={L:'KeyA',R:'KeyD',U:'KeyW',D:'KeyS',P:'ArrowLeft',K:'ArrowRight',G:'ShiftLeft',S:'Space',B:'ArrowUp'};
const MAP=[SOLO,
           {L:'ArrowLeft',R:'ArrowRight',U:'ArrowUp',D:'ArrowDown',P:['Numpad1','Comma'],K:['Numpad2','Period'],G:['Numpad3','Slash'],S:['Numpad0','ShiftRight']}];
addEventListener('keydown',e=>{initAudio();if(e.code==='Escape'){const b=document.querySelector('.ov.on .back');if(b){b.click();return}} // Escape is the Back button of the screen that is open
  if(e.target instanceof HTMLInputElement)return; // typing a room code is not gameplay
  if(e.code==='KeyM'&&!e.repeat)setMusicMuted(!musicMuted);if(!keys.has(e.code))pressed.add(e.code);keys.add(e.code);
  if(game&&!game.over&&/Arrow|Space|Slash|Shift/.test(e.code))e.preventDefault();if(e.code==='KeyN'&&!e.repeat&&master){master.gain.value=master.gain.value>0?0:.9;Music.level()}
  if(e.code==='Escape'&&game&&!game.over&&game.F&&!game.net)setPause(!game.paused)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
function readInput(maps){const h=v=>maps.some(m=>[].concat(m[v]).some(k=>keys.has(k))),p=v=>maps.some(m=>[].concat(m[v]).some(k=>pressed.has(k)));
  const q=v=>h(v)||p(v); // a tap shorter than one frame still counts
  return{L:q('L'),R:q('R'),U:q('U'),D:q('D'),P:p('P'),K:p('K'),G:p('G'),S:p('S'),B:q('B')}}

const SURV=window.makeSurvival?.({$,ROSTER,rangeOf:id=>PLAY[id][1].toLowerCase(),cl,sfx:(...a)=>sfx(...a),show:id=>show(id),VER});
// ----- AI
const DIFF={easy:{turn:28,react:22,block:.2,agg:.35,ult:.3},normal:{turn:18,react:13,block:.5,agg:.55,ult:.6},hard:{turn:9,react:6,block:.82,agg:.75,ult:.9}};
// habits of a fighting style, used in Survival (survival.js): true once it has made up its mind
function lean(f,o,D,d,i,fw,bk){const r=Math.random,s=f.ch.scale,near=f.ch.mv.light.reach*s,wall=o.x>f.x?f.x<150:f.x>W-150;if(!f.ground)return false; // wall: nowhere left to back away to
  if(D.grab&&o.ground&&d<130*s&&r()<D.grab*.5)i.G=1;else if(D.rush&&d>170&&d<430&&r()<D.rush)i.X=1;
  else if(D.zone&&f.cd<=0&&d>170&&r()<D.zone){fw(i);i.P=1}else if(D.zone&&d>60&&d<420&&!wall&&r()<D.zone){if(d<330)bk(i);if(d<150&&r()<.3)i.U=1} // keeps you at arm's length, and waits there for the next shot
  else if(D.poke&&d>near*.85&&d<f.ch.mv.heavy.reach*s*1.05&&r()<D.poke)i.K=1;else if(D.poke&&d<near*.85&&!wall&&r()<D.poke*.8)bk(i);else if(D.mix&&d<near*1.1&&r()<D.mix){i.D=1;i[r()<.5?'K':'P']=1}
  else if(D.bait&&d<near*1.5&&r()<D.bait)bk(i);else return false;return true}
// what the opponent likes to do: a fading count of the last few moves by kind. Doing one thing over and over is what gets read, a mixed game is not
const kindOf=o=>o.state==='jump'||o.mv?.air?'jump':o.mv?.throwIt?'throw':o.mv?.sp?'special':o.mv?.low?'low':o.mv?.key||'high';
function habit(a,o){const m=a.mem||(a.mem={});if(o.mvId!==a.seen&&o.state==='attack'||o.state==='jump'&&a.was!=='jump'){a.seen=o.mvId;for(const k in m)m[k]*=.84;const k=kindOf(o);m[k]=(m[k]||0)+1}a.was=o.state;let s=0;for(const k in m)s+=m[k];return s<2.5?0:cl(((m[kindOf(o)]||0)/s-.3)*2,0,1)}
const span=(f,k)=>(18+(f.ch.mv[k]||f.ch.mv.light).reach)*f.ch.scale+28; // how far apart two fighters may stand for this blow to land
function ai(f,o){const a=f.ai||(f.ai={t:0,inp:{}}),D0=game.brains?.[f.pi]||DIFF[game.diff],know=D0.read?habit(a,o)*D0.read:0,sure=v=>v+(1-v)*know*.6,D=know>.05?{...D0,block:sure(D0.block),punish:sure(D0.punish),aa:sure(D0.aa)}:D0,tw=o.x>f.x,fw=i=>tw?i.R=1:i.L=1,bk=i=>tw?i.L=1:i.R=1;
  if(f.state==='attack'&&f.hitDone&&!f.hitBlk&&(f.mv.chain||f.mv.kchain)&&Math.random()<(D.combo??D.agg*.3))return Math.random()<.6&&f.mv.chain?{P:1}:{K:1};
  if(D.wise&&f.meter>=100&&f.state==='attack'&&f.hitDone&&!f.hitBlk&&Math.random()<D.wise*.2)return{S:1}; // the blow landed: now the super
  if(f.state==='jump'&&Math.abs(o.x-f.x)<150&&Math.random()<D.agg*.08)return Math.random()<.5?{P:1}:{K:1};
  if(f.state==='grabbed')return Math.random()<D.block*.04?{G:1}:{};
  if(f.ground&&FREE.includes(f.state)&&(o.x-f.x)*f.dir<0){if(!a.tn)a.thru=(a.thru||0)+1;a.tn=(a.tn||0)+1;if(a.tn<(D.turn+Math.random()*8)/(.75+.25*a.thru))return{};a.tn=a.t=0;return tw?{R:1}:{L:1}}a.tn=0; // someone got behind: it takes a moment to notice and turn, less each time the same trick is tried
  if(f.state==='jump'&&!f.adUsed&&f.vy>-6&&Math.abs(o.x-f.x)>230&&(o.x-f.x)*f.dir>0&&Math.random()<D.agg*.06)return{X:1};
  if(f.state==='jump'&&!f.djump&&f.vy>2&&Math.random()<D.agg*.012)return tw?{U:1,R:1}:{U:1,L:1};
  if(f.lock>0){a.t=Math.min(a.t,1);return{}} // decide afresh the moment blockstun ends, so openings get punished
  // a shot on its way: each one is answered or not when it is first seen, and somebody who keeps shooting gets read. From close up it is too fast to see
  const shot=game.proj.find(p=>p.far&&p.o===o&&p.delay<=0&&p.vx*(f.x-p.x)>0&&p.far!==a.shot),eta=shot?(f.x-shot.x)/shot.vx:99;
  if(eta<26&&f.ground&&FREE.includes(f.state)){a.shot=shot.far;if(eta>D.react*.6&&Math.random()<1-(1-D.block)*.72**o.shots){const low=shot.y>G-80&&eta<17;a.inp=low?{U:1,[tw?'R':'L']:1}:{B:1};a.t=low?2:Math.ceil(eta)+5;return{...a.inp}}}
  if(--a.t>0){const r={...a.inp};a.inp.P=a.inp.K=a.inp.G=a.inp.S=a.inp.U=false;return r}
  a.t=D.react+(Math.random()*D.react|0);const d=Math.abs(o.x-f.x),i={},rnd=Math.random();
  const near=game.proj.find(p=>p.o===o&&p.delay<=0&&Math.abs(p.x-f.x)<300);
  const threat=(o.state==='attack'&&d<220)||near;
  const opening=o.state==='attack'&&!o.mv?.fdash&&(o.hitBlk||!o.hitDone)&&o.ground&&o.mt>=o.mv.s+(o.mv.a||0)&&d<f.ch.mv.light.reach*f.ch.scale*1.15; // the attacker is recovering from a blocked or missed attack: punish it
  const jumpIn=!o.ground&&(o.state==='jump'||(o.state==='attack'&&o.mv?.air))&&d<190&&Math.sign(o.vx||0)!==(tw?1:-1);
  if(f.ground&&game.proj.some(p=>p.o===o&&p.kind==='quake'&&p.delay<12)&&Math.random()<D.block)i.U=1;
  else if(f.ground&&opening&&Math.random()<(D.punish??D.block)){i.P=1;if(Math.random()<.35)i.D=1}
  else if(f.ground&&o.ground&&(o.spam||0)>=2&&d<240&&Math.random()<1-(1-D.block)*.72**(o.spam-1)){ // the same blow over and over gets read, the longer the better: hit back from beyond its reach, or guard, and go through them before the guard breaks
    if(d>span(o,o.lastMv)){if(d<span(f,'heavy'))i.K=1;else{fw(i);a.t=3}}else if(f.guard<55||Math.random()<.3){i.X=1;a.inp={};a.tn=99;a.t=0;return i}else{i.B=1;if(o.mv?.low)i.D=1}}
  else if(f.ground&&o.state==='run'&&d<290&&Math.random()<D.block){if(d<f.ch.mv.heavy.reach*f.ch.scale*1.5&&Math.random()<.5)i.K=1;else i.B=1} // someone sprints in: kick first, or guard
  else if(f.ground&&o.state==='walk'&&Math.sign(o.vx)===(f.x>o.x?1:-1)&&d<f.ch.mv.light.reach*f.ch.scale*1.3&&Math.random()<D.block*.8)i.P=1; // check someone walking in with a quick jab
  else if(f.ground&&jumpIn&&Math.random()<(D.aa??D.block)){if(d<130&&Math.random()<.55){i.D=1;i.P=1}else i.B=1} // anti-air: uppercut a close jump-in, otherwise block it
  else if(f.meter>=100&&rnd<D.ult&&!(D.wise&&(o.state==='block'||o.state==='down'||d>330)&&Math.random()<D.wise))i.S=1;
  else if(D.oki&&f.ground&&o.state==='down'&&Math.random()<D.oki){const far=f.ch.mv.heavy.reach*f.ch.scale;if(d>far*1.15)fw(i);else if(d<far*.75)bk(i);else if(o.downT<14)i.B=1} // stand just out of reach and be ready for them
  else if(o.state==='block'&&o.lowGuard&&f.ground&&d<110&&rnd<D.agg*.3){bk(i);i.P=1} // the back punch goes through a crouching block
  else if(o.state==='block'&&f.ground&&d<140&&rnd<D.agg*.55){if(d<140*f.ch.scale&&rnd<D.agg*.35)i.G=1;else{i.X=1;a.inp={};a.tn=99;a.t=0;return i}} // open a guard up: throw them, or dash through and hit their back
  else if(threat&&Math.random()<D.block){if(near&&d>240&&near.kind!=='bolt'&&near.kind!=='fire'&&Math.random()<.6)i.U=1; // jump a projectile only from far away; up close, block it
    else{i.B=1;if(o.mv?.low)i.D=1}} // block; crouch-block a crouching attack
  else if(lean(f,o,D,d,i,fw,bk));
  else if(d>260){if(f.cd<=0&&rnd<.3){fw(i);i.P=1}else{fw(i);if(rnd>.93)i.U=1}}
  else if(d>f.ch.mv.heavy.reach*f.ch.scale*.95){fw(i);if(rnd<.08)i.U=1;else if(rnd<.2&&f.cd<=0)i.P=1}
  else{if(rnd<D.agg*.45)i.P=1;else if(rnd<D.agg*.58){i.D=1;i.K=1}else if(rnd<D.agg*.7)i.K=1;else if(rnd<D.agg*.8){i.D=1;i.P=1}
    else if(rnd<D.agg*.88&&d<140*f.ch.scale)i.G=1;else if(rnd<D.agg*.96){bk(i);i[Math.random()<.5?'P':'K']=1}else if(rnd<D.agg){fw(i);i.K=1}else if(rnd<D.agg+.15)bk(i);else{bk(i);if(rnd>.97){a.inp=i;return{...i}}}}
  a.inp=i;return{...i}}

// ----- fighter logic
function startMv(f,k){f.mvId=(f.mvId||0)+1;if(k!=='fdash'&&k!=='roll'){const fam=k.startsWith('light')?'light':k==='fheavy'?'heavy':k==='stomp'?'air':k,S={};for(const q in f.stale)if(q===fam||f.stale[q]>0)S[q]=f.stale[q]-(q!==fam);S[fam]=fam in S?Math.min(8,S[fam]+(f.ch.mv[k].heavyish&&fam!=='light'?2:1)):0;f.stale=S;f.spam=S[fam];f.lastMv=fam} /* a move that makes up most of someone's blows goes stale, and each other move freshens it up a little; a slow one counts twice, or it would be fresh again each time. Always a new object: online play keeps the old ones */if(k==='air'||k==='stomp')f.airUsed=1;f.state='attack';f.mv=f.ch.mv[k];f.mt=0;f.hitDone=false;f.hitSet=0;f.hitBlk=0;f.buf=null;if(f.mv.lunge&&f.ground)f.vx=f.dir*f.mv.lunge;if(k==='special')f.cd=SP_WAIT;if(f.mv.name&&!f.mv.chain&&k!=='fdash'&&k!=='roll'&&!quiet)Object.assign(hudFx[f.pi]||={},{mv:f.mv.name.toUpperCase(),mvT:54});if(f.ground)f.vx*=.3}
function startUlt(f){for(const e of foes(f))e.open=(f.x-e.x)*e.dir<0; // whether a guard held now faces this super
  f.dir=Math.sign(other(f).x-f.x)||f.dir;f.meter=0;f.buf=null;f.state='ult';f.mt=0;f.vx=0;f.inv=150;game.cine={f,t:80}}
const FREE=['idle','walk','run','block','jump','crouch'],GRAB_HOLD=10,THROW_AT=40,THROW_END=60,
 // big fighters lift them overhead and slam them; armed ones and casters hold them up by the throat and strike; the quick ones knee twice and kick them away. Backwards everybody lifts, turns and slams
 GRAB={skein:'knee',clawman:'knee',yellowman:'knee',glint:'knee',bulwark:'slam',brakka:'slam',onyx:'slam',jamuni:'slam',pole:'slam',pandaman:'slam'},LAY=1.4, // LAY: the moment in the knock-down animation where the back meets the ground
 grabOf=f=>f.thrBack?'slam':GRAB[f.ch.id]||'choke',KNEES=[16,27];
function breakThrow(a,b){const d=Math.sign(b.x-a.x)||a.dir,x=(a.x+b.x)/2,y=G-130;a.dir=d;b.dir=-d;for(const f of[a,b]){f.state='idle';f.mv=null;f.lock=16;f.brk=f.t;f.buf=null;f.vx=-f.dir*11;f.vy=0;f.y=G}
  sfx('block',{x});burst(x,y,'#ffffff',16);game.shake=8;addPart({x,y:y-60,vx:0,vy:-.8,life:46,max:46,c:'#ffffff',txt:'THROW BREAK',type:'text'})}
function grab(f,o){if(o.inv>0||o.state==='ko')return;if(o.state==='attack'&&o.mv.throwIt&&o.mt<=o.mv.s+o.mv.a)return breakThrow(f,o); // both grabbed at once
  f.state='throw';f.mv=null;f.mt=0;f.vx=0;f.thrV=o.pi;f.thrD=f.dir;f.thrX=Math.abs(o.x-f.x);o.state='grabbed';o.mv=null;o.buf=null;o.lock=0;o.vx=o.vy=0;o.thrA=f.pi;o.dir=-f.dir;game.hitstop=3;sfx('block',{x:o.x})}
// hold, then slam, strike or knee: guarding does nothing against it
function updThrow(f){const v=game.F[f.thrV],t=++f.mt,s=f.ch.scale,st=grabOf(f);f.vx=0;if(t>THROW_AT){if(t>=THROW_END)f.state='idle';return}
  if(v.state!=='grabbed'){f.state='idle';return}
  f.inv=v.inv=2;if(f.thrBack&&t===25)f.dir=-f.thrD;
  const near=lerp(f.thrX/s,st==='slam'?52:st==='choke'?64:56,Math.min(1,t/8)),out=cl((t-32)/(THROW_AT-32),0,1);v.x=cl(f.x+(t<25?f.thrD:f.dir)*s*(st==='slam'?t<20?near:lerp(20,66,out):near),45,W-45);v.y=G;v.vx=v.vy=0;v.dir=-f.dir;
  if(st==='slam'){if(t===17)sfx('whoosh',{heavy:1});if(t===34)sfx('whoosh',{heavy:1})}
  else if(st==='choke'){if(t===10)sfx('block',{x:v.x});if(t===33)sfx('whoosh',{heavy:1})}
  else if(KNEES.includes(t)){game.hitstop=4;game.shake=Math.max(game.shake,7);sfx('hit',{x:v.x});impact(v.x-f.dir*14,G-105*s,f.dir,.8,f.ch.accent)}
  if(t===THROW_AT){v.inv=0;v.ground=false;v.state='hurt';v.stun=20;const m=f.ch.mv.throw;if(game.phase==='fight')hit(f,v,m.dmg,m.kb,m.stun,v.x,st==='slam'?G-30:G-125*s,m);
    if(st==='slam'){v.lay=v.state==='ko'?-1:v.downId||0;v.vy=-3.5;v.vx=f.dir*3.5;breakGround(v.x+f.dir*26,1,f.ch.accent);dust(v.x);sfx('boom',{x:v.x})}
    else if(st==='choke'&&!ARMED(f.ch)){const x=v.x-f.dir*20,y=G-130*s;burst(x,y,f.ch.accent,24);flashLight(x,y,f.ch.accent,18);nova(x,y,f.ch.accent,.4,.35);sfx(f.ch.weapon==='flame'?'fire':'zap',{x})}}}
// ----- from keys to moves. A press is never dropped: it is remembered for a moment and comes out as soon as the fighter can move (after a recovery, a block, a landing, a hit).
// The direction held with it decides the move, always by the same rule: down beats back or forward, then back, then forward. Fingers are never perfectly together, so a direction that comes a little late or was let go a little early still counts.
const BUF=24,LATE=4,EARLY=2,SP_WAIT=54,RUN_AT=8,AIR_DASH=11,runSpd=c=>c.spd*1.25+4.2; // a direction held for RUN_AT frames becomes a sprint
const moveFor=(k,d,x)=>k==='P'?d?'bheavy':x<0?'bpunch':x>0?'special':'light':d?'sweep':x<0?'bkick':x>0?'heavy':'fheavy'; // x: 1 the way the fighter faces, -1 away from it
function hear(f,i,still){const x=(i.R?1:0)-(i.L?1:0),d=i.D?1:0,k=i.S?'S':i.G||(i.P&&i.K)?'G':i.P?'P':i.K?'K':''; // still: the picture is frozen by a hit; presses count, time does not
  if(!still){if(f.buf&&--f.buf.t<0)f.buf=null;if(f.dblT>0)f.dblT--;if(f.upT>0)f.upT--}
  f.tapT++;f.pn++;if(x&&x!==f.hx){if(x===f.tapX&&f.tapT<=14){f.dbl=x;f.dblT=12;f.tapX=0}else{f.tapX=x;f.tapT=0}}f.hx=x; // the same direction tapped twice: dash or roll
  if(i.U&&!f.hu)f.upT=8;f.hu=i.U?1:0;
  if(k){const calm=!x&&!d;f.pd=d||(calm&&f.hdT<=EARLY?1:0);f.px=x||(calm&&!f.pd&&f.hxT<=EARLY?f.hxL:0);f.buf={k,t:BUF,d:f.pd,x:f.px};f.pn=0;f.pk=k;f.pm=-1;f.dblT=0}
  else if(f.pn<=LATE&&((d&&!f.pd)||(x&&!f.px&&!f.pd))){f.pd=d||f.pd;f.px=x||f.px;
    if(f.buf){f.buf.d=f.pd;f.buf.x=f.px}
    else if(f.state==='attack'&&f.mvId===f.pm&&f.mt<=LATE+1&&!f.hitDone&&f.ground&&(f.pk==='P'||f.pk==='K')){const n=moveFor(f.pk,f.pd,f.px*f.dir);if(f.mv.sp)f.cd=0;if(n==='special'&&f.cd>0)f.buf={k:f.pk,t:BUF,d:f.pd,x:f.px};else if(n!==f.mv.key){startMv(f,n);f.pm=f.mvId}}} // it has only just begun: switch to the move that was meant
  if(x&&(f.state==='throw'&&f.mt<GRAB_HOLD||f.state==='attack'&&f.mv.throwIt))f.thrBack=x===-(f.state==='throw'?f.thrD:f.dir)?1:0;
  if(x){f.hxL=x;f.hxT=0}else f.hxT++;if(d)f.hdT=0;else f.hdT++}
function control(f,o,i){const b=f.buf,m=f.mv,go=k=>{startMv(f,k);f.pm=f.mvId};
  if(f.state==='grabbed'){const a=game.F[f.thrA];if(b?.k==='G'&&b.t>=BUF-4&&a.state==='throw'&&a.mt<=GRAB_HOLD)breakThrow(a,f);return} // grab back in time to break the throw
  const quick=f.state==='attack'&&f.ground&&b&&b.k!=='S'&&(m.fdash&&f.mt>=7||(m.fdash||m.roll)&&f.mt<=LATE&&(b.d||b.x===-f.dir)); // attack straight out of a dash; a dash or roll that has only just begun gives way to the attack
  if(quick&&f.mt<=LATE)f.vx=0; // the dash never happened: none of its speed goes into the attack
  if(f.state==='attack'&&!quick){
    if(f.hitDone&&!f.hitBlk&&b&&(b.k==='P'||b.k==='K')&&f.mt>=m.s+m.a-1&&f.ground){const k=moveFor(b.k,b.d,b.x*f.dir),n=b.k==='P'?m.chain:m.kchain; // cancel a landed hit into the next move of the combo
      if(n&&(!b.d&&!b.x||b.d&&m.low||n===k)){go(n);if(n==='heavy')f.vx=f.dir*11;return} // the roundhouse knocks them back: step in after them
      if(!m.heavyish&&k!=='special')return go(k)} // a special waits for the hit to finish: as a free follow-up to every jab it was too strong
    return}
  if(!quick&&!FREE.includes(f.state))return;
  const x=(i.R?1:0)-(i.L?1:0),tw=Math.sign(o.x-f.x);if(tw&&tw!==f.dir&&(b?.x||x)===tw)f.dir=tw; // nobody turns by themselves: with the opponent behind you, press towards them to face them
  if(!f.ground){if(f.airUsed)return;if(f.upT>0&&!f.djump){f.upT=f.adT=0;f.djump=1;f.vy=-f.ch.jump*.88;f.vx=x*f.ch.spd;sfx('jump');burst(f.x,f.y,f.ch.accent,10);return} // one more jump in mid-air, in any direction
    if(b?.k==='P')return go('air');if(b?.k==='K')return go('stomp'); // one air attack per jump
    if((f.dblT>0||i.X)&&!f.adUsed){f.adX=f.dblT>0?f.dbl:f.dir;f.dblT=0;f.adUsed=1;f.adT=AIR_DASH;sfx('whoosh',{heavy:1});for(let k=0;k<5;k++)puff(wx(f.x)-f.adX*.35,wy(f.y-75)+R(-.5,.5),R(-.2,.3),'#cfd8e2',R(.25,.5),R(.25,.45),.3,-f.adX*R(.8,2.4),R(-.2,.3));return} // the same direction tapped twice in mid-air: one dash per jump, forward or back
    f.vx=lerp(f.vx,x*f.ch.spd,.08);return}
  if(b){if(b.k==='S'){if(f.meter>=100)return startUlt(f);f.buf=null}
    else if(b.k==='G'){f.thrBack=b.x===-f.dir?1:0;return go('throw')} // hold back to throw them behind you
    else{const k=moveFor(b.k,b.d,b.x*f.dir);if(k!=='special'||f.cd<=0)return go(k);b.t=Math.max(b.t,f.cd+1)}} // the special needs a breath between two uses: it waits those few frames, it never turns into something else
  if(quick)return;
  const dx=f.dblT>0?f.dbl*f.dir:0;
  if((dx>0||i.X)&&f.t-(f.dashT??-99)>33){const gap=(o.x-f.x)*f.dir;f.pass=gap>0&&gap<150&&o.ground?1:0;f.dblT=0;f.dashT=f.t;startMv(f,'fdash');sfx('whoosh',{heavy:1});dust(f.x);return}
  if(dx<0){f.dblT=0;startMv(f,'roll');sfx('roll',{x:f.x});return}
  if(i.B){f.state='block';f.vx=0;f.lowGuard=!!i.D;return} // W blocks everything: high, low, jump-ins and supers
  if(i.U||f.upT>0){f.upT=0;f.vy=-f.ch.jump;f.vx=x*Math.max(f.ch.spd,x*f.vx*.9);f.ground=false;f.state='jump';sfx('jump');return}
  if(i.D){f.state='crouch';f.vx=0;f.lowGuard=false;return}
  // held towards an opponent, a walk grows into a sprint. It eases off in front of them, so nobody runs on the spot against a body
  const gap=Math.min(...(game.F.length>2?foes(f):[o]).map(q=>(q.x-f.x)*x>0?Math.abs(q.x-f.x):9e9)); // whoever is nearest on that side
  f.run=gap<9e9&&x===f.dir&&(f.state==='walk'||f.state==='run')?f.run+1:0;const k=cl((f.run-RUN_AT)/10,0,1)*cl((gap-100)/90,0,1);
  f.vx=x*lerp(f.ch.spd,runSpd(f.ch),k);f.state=k>.2?'run':x?'walk':'idle'}
function special(f,o){const c=f.ch,s=c.scale,d=f.dir,y=f.y-128*s;
  switch(c.special){
  case'bolt':proj(f,{kind:'bolt',x:f.x+d*70,y,vx:d*17,w:90,h:26,dmg:56,kb:9,stun:22,life:90});sfx('zap',{x:f.x});break;
  case'fireball':proj(f,{kind:'fire',x:f.x+d*60,y,vx:d*13,w:52,h:52,dmg:60,kb:8,stun:22,life:120});sfx('fire',{x:f.x});break;
  case'shock':proj(f,{kind:'shock',x:f.x+d*70,y:G-30,vx:d*11,w:60,h:60,dmg:57,kb:8,stun:28,life:90});game.shake=8;sfx('boom',{x:f.x});break;
  case'seconds':for(let i=0;i<3;i++)proj(f,{kind:'second',x:f.x+d*60,y:y+i*16-8,vx:d*23,w:60,h:20,dmg:i<2?15:20,kb:i<2?2:9,stun:20,life:70,delay:i*5,dir:d});sfx('steel',{x:f.x});sfx('whoosh',{});break;
  case'beacon':proj(f,{kind:'pulse',x:f.x+d*70,y:y+10,vx:d*23,w:80,h:40,dmg:55,kb:10,stun:22,life:62});sfx('zap',{x:f.x});flashLight(f.x+d*60,y,c.accent,14);break;
  case'chakri':proj(f,{kind:'chakri',x:f.x+d*70,y:G-30,vx:d*12,w:74,h:60,dmg:56,kb:8,stun:26,life:90,dir:d});sfx('fire',{x:f.x});sfx('whoosh',{});break;
  case'daggers':for(const k of[-1,0,1])proj(f,{kind:'dagger',x:f.x+d*40,y:f.y-118*s+k*6,vx:d*17,vy:k*2.3,w:46,h:26,life:46,dmg:16,kb:3,stun:14,dir:d});sfx('whoosh',{heavy:1});sfx('shadow',{x:f.x});break;
  case'micro':for(const k of[0,1])proj(f,{kind:'missile',x:f.x+d*40,y:f.y-(132-k*56)*s,vx:d*6,dir:d,line:1,spd:15,w:40,h:40,delay:k*8,life:110,dmg:25,kb:6,stun:22});sfx('whoosh',{heavy:1});break; // two rockets, chest and hip high: they keep the direction he faced when he fired (dir) for their whole flight and never look for anybody
  case'charge':sfx('steel',{x:f.x});break;
  case'hammer':proj(f,{kind:'hammer',x:f.x+d*60,y,vx:d*20,dec:.7,vmax:20,w:58,h:58,dmg:39,kb:7,stun:24,life:80,pierce:1,dir:d});sfx('whoosh',{heavy:1});sfx('zap',{x:f.x});break;
  case'pandaroll':proj(f,{kind:'panda',x:f.x+d*50,y:G-45,vx:d*12,w:70,h:80,dmg:52,kb:9,stun:24,life:90,dir:d});sfx('whoosh',{heavy:1});break;
  case'eyeshot':proj(f,{kind:'ray',x:f.x+d*62,y:f.y-140*s,vx:d*25,w:86,h:24,dmg:45,kb:8,stun:22,life:58,dir:d});sfx('zap',{x:f.x});break;
  case'webshot':proj(f,{kind:'web',wi:6,x:f.x+d*60,y:y-8,vx:d*22,w:56,h:34,dmg:48,kb:5,stun:26,life:60,dir:d});break;
  case'clawshot':proj(f,{kind:'claw',x:f.x+d*50,y:f.y-150*s,vx:d*19,w:60,h:30,dmg:50,kb:8,stun:22,life:70,dir:d});sfx('whoosh',{heavy:1});sfx('steel',{x:f.x});break;
  case'repulsor':proj(f,{kind:'pulse',x:f.x+d*70,y:y+10,vx:d*24,w:80,h:40,dmg:50,kb:11,stun:22,life:60});sfx('zap',{x:f.x});break;
  case'silk':proj(f,{kind:'silk',x:f.x+d*60,y:y+10,vx:d*21,w:46,h:40,dmg:32,kb:0,stun:32,life:32,pull:1,dir:d});sfx('whoosh',{});break;
  case'lift':proj(f,{kind:'hex',x:f.x+d*60,y,vx:d*11,w:60,h:60,dmg:50,kb:2,stun:34,launch:15,life:110});sfx('shadow',{x:f.x});sfx('zap',{x:f.x});break;
  case'blink':{sfx('shadow',{x:f.x});burst(f.x,f.y-90*s,c.accent,18);let side=Math.sign(o.x-f.x)||1;
    if(game.F.length>2){const rest=foes(f).filter(q=>q!==o),gap=x=>Math.min(...rest.map(q=>Math.abs(q.x-x)));if(gap(cl(o.x-side*90,45,W-45))>gap(cl(o.x+side*90,45,W-45)))side=-side} // in free-for-all, land on the side away from the third fighter instead of between two enemies
    f.x=cl(o.x+side*90,45,W-45);if(Math.abs(f.x-o.x)<60)f.x=cl(o.x-side*90,45,W-45);f.dir=o.x>f.x?1:-1;burst(f.x,f.y-90*s,c.accent,18);break}}}
// what the back + punch and back + kick moves look and sound like
function moveFx(f,m){const s=f.ch.scale,x=f.x+f.dir*(24+m.reach*.55)*s,y=f.y-(HY[m.pose]??125)*s,c=f.ch.accent;for(const k of m.fx.split(' ')){
  if(k==='gr'){breakGround(m.round?f.x:x,.8,c);dust(x);game.shake=Math.max(game.shake,10);sfx('boom',{x})}
  else{sfx(k==='light'?'zap':k,{x});burst(x,y,k==='fire'?'#ff8a3a':c,k==='steel'?8:14);if(k!=='steel'){flashLight(x,y,k==='fire'?'#ff8a3a':c,12);nova(x,y,k==='fire'?'#ff8a3a':c,.22,.3)}}}}
// Crater Leap comes down: his feet touch, the body folds, and three frames later the fist meets the floor. The world stops for a blink, the floor breaks, dust rolls away on both sides and stones drop out of the air
function craterLand(f){const g=game,x=f.x+f.dir*42,c='#e9b878';f.leapHit=1;proj(f,{kind:'slam',heavy:1,col:c,x,y:G-45,w:170,h:110,life:8,dmg:92,kb:10,stun:28,kd:1,thru:1});
  g.hitstop=Math.max(g.hitstop,4);g.shake=Math.max(g.shake,20);g.punch=Math.max(g.punch||0,.4);breakGround(x,1.15,'#33241a');shockAt(x,G-14,.62);flashLight(x,G-50,'#ffd9a8',16);heave(x,1);sfx('sub');sfx('hhit',{x})}
// a heavy body leaving or meeting the floor: a low roll of dust to each side, grit thrown up
function heave(x,pow){if(quiet)return;const X0=wx(x);for(let i=0;i<8+pow*10;i++){const sd=i%2?1:-1,k=R(0,1);puff(X0+sd*(.2+k*.35),.10+k*.10,R(-.3,.45),'#8d857a',R(.55,1.15)*(.7+pow*.5),R(.55,1.15),.34,sd*R(1.6,4.6)*(.45+pow*.6),R(.05,.35))}
  for(let i=0;i<8+pow*16;i++)launch(3,X0+R(-.35,.35),.03,R(-.3,.5),R(-2.6,2.6)*(.4+pow),R(1.2,4.8)*(.45+pow*.6),R(-.8,1.6),R(.010,.030),R(.45,1.1),'#6a635b')}
// Ranged attacks: what flies is marked (far), so that it never wears down a guard. One shot now and then has its full strength; each further one within a few seconds is weaker, down to a third. Moving on to something else brings the strength back
const SHOT_LOSS=.22,SHOT_LOW=.3,SHOT_REST=1/150;
function shoot(f,fire){const n=game.proj.length,k=Math.max(SHOT_LOW,1-SHOT_LOSS*f.shots),q=(fire(),game.proj.slice(n));for(const p of q)Object.assign(p,{far:f.mvId,weak:k<.7&&p===q[0],dmg:Math.round(p.dmg*k),stun:Math.round(p.stun*(.6+.4*k))});if(q.length)f.shots=Math.min(5,f.shots+1)}
function updMove(f,o){const m=f.mv,t=++f.mt,s=f.ch.scale;
  if(t===m.s){if(!m.roll)sfx('whoosh',{heavy:m.heavyish});if(f.ch.echo)sfx('drum',{x:f.x});if(m.sp)shoot(f,()=>special(f,o))}
  if(m.dash&&t>=m.s&&t<m.s+m.a){f.vx=f.dir*19;}
  if(m.roll){if(t<18){f.vx=-f.dir*9;f.inv=Math.max(f.inv,2)}}
  if(m.fdash&&t<12){f.vx=f.dir*15;if(f.pass){const room=((f.dir>0?W-45:45)-o.x)*f.dir;if(room<80)o.x-=f.dir*8}} // against a wall, slip in behind them
  if(m.dive&&t>=m.s){f.vy=Math.max(f.vy,13);f.vx=f.dir*6}
  if(m.leap){if(t===1)f.leapHit=f.leapT=0;if(t===m.s){f.vy=-15;f.vx=f.dir*12.5;f.ground=false;f.y-=1;game.shake=Math.max(game.shake,5);heave(f.x,.45)}else if(t>m.s+3&&!f.leapHit){if(!f.ground){if(f.vy>0)f.vy+=.7}else if(!f.leapT){f.leapT=t;f.vx=0;dust(f.x)}else if(t===f.leapT+3)craterLand(f)}} // his weight brings him down faster than he went up
  if(m.go&&t===m.go[0]){f.vx=f.dir*m.go[1];if(m.go[2]){f.vy=m.go[2];f.y-=1;f.ground=false}}
  if(m.tele&&t===(m.tele>0?m.s-6:m.s+m.a+5)&&(m.tele<0||Math.abs(o.x-f.x)<420)){sfx('shadow',{x:f.x});burst(f.x,f.y-90*s,f.ch.accent,18);if(m.tele>0){const sd=Math.sign(o.x-f.x)||1;f.x=cl(o.x+sd*80,45,W-45);if(Math.abs(f.x-o.x)<60)f.x=cl(o.x-sd*80,45,W-45);f.dir=o.x>f.x?1:-1}else f.x=cl(f.x-f.dir*200,45,W-45);burst(f.x,f.y-90*s,f.ch.accent,18)}
  if(t===m.s&&m.fx)moveFx(f,m);if(t===m.s&&m.shot)proj(f,{far:f.mvId,x:f.x+f.dir*60,y:f.y-118*s,dir:f.dir,...m.shot,vx:f.dir*m.shot.vx});
  const last=!m.two||t>=m.s+m.two.at(-1);if(m.two?.includes(t-m.s)){f.hitDone=false;f.hitSet=0}const ring=m.round&&game.F.length>2; // a blow all round him reaches everybody who stands close, each of them once
  if(m.dmg&&(ring||!f.hitDone)&&t>=m.s&&t<m.s+m.a){const box={x:f.x+(m.round?0:f.dir*(18+m.reach/2)*s),y:f.y-(HY[m.pose]??125)*s,w:m.reach*s*(m.round?2:1),h:70*s};
    for(const o of(game.F.length>2?foes(f):[other(f)])){if(f.hitSet>>o.pi&1||m.throwIt&&(o.y<G-20||o.state==='down'))continue;if(ov(box,hurtBox(o))){f.hitDone=true;f.hitSet|=1<<o.pi;if(m.throwIt){grab(f,o);return}if(hit(f,o,m.dmg,last?m.kb:3,m.stun,o.x-f.dir*20,box.y,last?m:{...m,kd:0,launch:0})&&f.ch.echo)proj(f,{kind:'echohit',vi:o.pi,x:o.x,follow:1,y:box.y,w:110,h:220,delay:9,life:2,dmg:Math.round(m.dmg*.2),kb:2,stun:9});if(!ring)break}}}
  if(t>=m.s+m.a+m.r){f.state=f.ground?'idle':'jump';f.mv=null;if(f.hitBlk&&f.ground)f.lock=Math.max(f.lock||0,4)}} // minus on block: a blocked attack leaves you open for a moment
// what struck: a blade, a foot, a giant's fist or a bare hand. Sound only
const EDGED=new Set(['glaive','blades','whip','sword','trishul']),hitKind=(a,m)=>/^(kick|knee|sweep)/.test(m.mx||'')||/kick|round|sweep|stomp|qs/.test(m.pose||'')?'kick':EDGED.has(a.ch.weapon)&&/^Sword/.test(m.clip||'')||a.ch.id==='clawman'?'blade':TOUGH.has(a.ch.id)&&m.heavyish?'stone':'';
// where a blow lands decides how the body gives way. Only the picture
const DOWN_T=56,GUT=/knee|kick_front|push|side|back$|spinback|elbow|HIT_(shove|scoop|butt)|CUT_(thrust|poke)|TWIN|double/,behindOf=(a,d)=>(a.x-d.x)*d.dir<0,hurtKind=(a,d,m,dmg)=>m.launch||!d.ground?'air':behindOf(a,d)?'back':m.low||m.key==='sweep'?'leg':GUT.test(m.mx||m.clip||'')?'gut':dmg>=60?'big':'head';
function hit(a,d,dmg,kb,stun,x,y,m={}){const g=game,sup=a.state==='ult'||g.proj.some(p=>p.ult&&p.o===a);if(d.state==='ko'||g.phase==='end'||d.inv>(sup?999:0))return false; // the round is decided: a blow that lands late would count it twice. Lying down or just getting up is no escape from a super
  const m0=[a.meter,d.meter]; // hits from a super never change either super meter
  if(a.ch.rage&&!sup)dmg=Math.round(dmg*(1+.25*(1-Math.max(0,a.hp)/a.ch.hp))); // Brakka hits harder the more hurt he is
  // caught in the middle of an attack: a counter while it is on its way, a punish once it has missed. Both hurt more and leave more time to follow up
  const cm=d.state==='attack'&&m.key&&!sup&&!d.mv?.fdash&&!d.mv?.roll?d.mt<d.mv.s+d.mv.a?'COUNTER':'PUNISH':'';
  if(cm==='COUNTER'&&d.mv.key==='heavy'&&TOUGH.has(d.ch.id)&&d.toughId!==d.mvId&&d.mt>=4&&dmg<60&&d.hp>dmg){d.toughId=d.mvId;d.hp-=Math.round(dmg*.7);d.flash=8;g.hitstop=5;burst(x,y,'#ffd9a0',10);sfx('block',{x});addPart({x,y:y-70,vx:0,vy:-.8,life:40,max:40,c:'#ffd9a0',txt:'ARMOUR',type:'text'});return true}
  if(cm){dmg=Math.round(dmg*((cm==='COUNTER'?1.2:1.1)+(a.ch.play.includes('Technical')?.1:0)));stun+=5}
  const guard=d.state==='block'&&(d.lowGuard?!m.air&&!m.over:!m.low),behind=sup?d.open:(a.x-d.x)*d.dir<0&&!(m.tele||a.ch.special==='blink'&&(m.sp||!m.key)),blk=guard&&!behind; // a guard only covers the front (a teleport strike can still be guarded: it gives no time to turn)
  if(guard&&behind)addPart({x,y:y-90,vx:0,vy:-.8,life:46,max:46,c:'#ffd24a',txt:'FROM BEHIND',type:'text'}); // standing block: everything but crouching attacks; crouch-block (down + block): crouching and ground attacks, but not jump-ins
  if(!sup&&!m.far&&a.spam>1)dmg=Math.max(1,Math.round(dmg*Math.max(.4,1-.1*(a.spam-1)))); // stale-move scaling: spamming one move weakens it (as in Smash)
  if(g.F.length>2&&!sup)dmg=Math.round(dmg*(FFA_TAKEN[d.ch.id]||1)); // free-for-all only: area supers shine with two targets, so damage taken is evened out per champion
  if(m.weak)addPart({x,y:y-70,vx:0,vy:-.8,life:40,max:40,c:'#b9c2cc',txt:'WEAK',type:'text'});
  if(blk){const spc=!m.far&&(m.sp||!m.key); // close-up specials chip harder than normal attacks (as in MK and SF); what flies does not. A guard held as a super starts stops all of its hits: no damage and no wear, or a worn guard would break halfway and let the rest in
    if(!sup)d.hp-=Math.max(1,Math.round(dmg*(spc?.12:.05)));d.lock=10;d.vx=-d.dir*kb*.6;if(a.state==='attack'){a.hitBlk=1;if(a.ground&&!sup)a.vx=(Math.sign(a.x-d.x)||1)*4}burst(x,y,'#8fc4ff',9);flashLight(x,y,'#8fc4ff',3.5);puff(wx(x),wy(y),.3,'#b8c4d0',.45,.3,.22);sfx('block',{x,w:hitKind(a,m),big:m.heavyish});g.hitstop=m.heavyish?5:3;
    a.meter=Math.min(100,a.meter+dmg*.05); // pressure is rewarded a little; blocking itself builds no meter
    if(!sup&&!m.far){d.guardT=90;d.guard=(d.guard??100)-(!m.key&&dmg<30?7:20+dmg*.07+(m.heavyish&&a.ch.play.includes('Weapon specialist')?4:0))} // five blocked hits break a guard, four if they are heavy; an echo counts less, and what flies does not count at all
    if(d.guard<=0){d.guard=100;d.state='hurt';d.stun=48;d.mv=null;d.hurtId=(d.hurtId||0)+1;d.hurtK='big';d.vx=(Math.sign(d.x-a.x)||1)*3;d.flash=10;g.hitstop=8;g.shake=12; // guard break: open for a punish
      sfx('hhit',{x});burst(x,y,'#9fd8ff',24);addPart({x,y:y-60,vx:0,vy:-.8,life:50,max:50,c:'#9fd8ff',txt:'GUARD BREAK',type:'text'})}}
  else{const held=d.state==='hurt'||d.state==='down'||!d.ground;d.cHits=held?(d.cHits||0)+1:1; // hits landed while still reeling from the last one
    const ck=sup?0:Math.max(0,d.cHits-2);if(ck){dmg=Math.max(1,Math.round(dmg*Math.max(.4,1-.1*ck)));stun=Math.round(stun*Math.max(.45,1-.15*ck));kb+=ck*1.5} // combo scaling: long strings lose damage and hitstun, so a mashed jab loop runs out
    d.hp-=dmg;d.buf=null;d.dblT=d.upT=0;d.state='hurt';d.hurtId=(d.hurtId||0)+1;d.hurtK=hurtKind(a,d,m,dmg);d.mv=null;d.stun=stun;d.vx=(Math.sign(d.x-a.x)||1)*kb;if(!m.mid&&(dmg>=70||!d.ground))d.vy=-7;d.flash=6;d.ai&&(d.ai.t=0);
    if(!m.mid&&!d.ground&&++d.juggle>3)m={...m,kd:1};              // juggles end in a knockdown
    if(m.launch)d.vy=-m.launch;
    if(m.throwIt){d.ground=false;d.vy=-6;d.vx=a.dir*9;g.shake=14}
    if(m.kd){d.state='down';d.downT=DOWN_T;d.downK=behindOf(a,d)?'front':m.low||m.key==='sweep'?'sweep':'back';d.downId=(d.downId||0)+1;d.vy=Math.min(d.vy,-6)}
    if(cm)addPart({x,y:y-70,vx:0,vy:-.8,life:44,max:44,c:cm==='COUNTER'?'#ff7a4a':'#ffd24a',txt:cm,type:'text'});
    if(m.name&&!quiet)Object.assign(hudFx[a.pi]||={},{mv:m.name.toUpperCase(),mvT:54});
    a.combo++;a.comboT=70;burst(x,y,a.ch.accent,3+dmg/12);impact(x,y,Math.sign(d.x-a.x)||1,Math.min(2,.5+dmg/90),a.ch.accent);flashLight(x,y,a.ch.accent,4+dmg/14);
    {const bd=Math.sign(d.x-a.x)||1;blood(x+bd*8,y,bd,Math.min(1.7,.7+dmg/110),Math.min(150,20+dmg*.9|0));if(dmg>=45)sfx('wet',{x});if(dmg>=60){shockAt(x,y,Math.min(1.1,.25+dmg/190));wreck(d.x,dmg/170)}if(dmg>=95){sfx('sub');lensBlood(3);nova(x,y,a.ch.accent,.3+dmg/500,.2)}if(dmg>=110&&d.y>G-140)breakGround(d.x,Math.min(1.5,dmg/130),a.ch.accent)}
    sfx(dmg>=70||cm==='COUNTER'?'hhit':'hit',{x,w:hitKind(a,m)});if(a.combo===5)voice('combo');if(dmg>=70)g.flashV=.07;if(dmg>=45)g.punch=Math.max(g.punch||0,dmg>=70?.45:.2);g.hitstop=(dmg>=60?Math.min(13,6+dmg/16|0):3+dmg/14|0)+(cm==='COUNTER'?3:0);g.shake=Math.min(18,dmg/6);a.meter=Math.min(100,a.meter+dmg*(a.ch.play.includes('Balanced')?.16:a.ch.play.includes('Zoner')&&(m.sp||!m.key)?.22:.14));d.meter=Math.min(100,d.meter+dmg*.09)}
  if(sup){a.meter=m0[0];d.meter=m0[1]}
  if(d.hp<=0){d.hp=0;ko(d,a)}return true}
function ko(d,a){const g=game;d.state='ko';d.koT=0;d.downK=behindOf(a,d)?'front':d.hurtK==='leg'?'sweep':'back';d.vy=-11;d.vx=(Math.sign(d.x-a.x)||1)*9;d.ground=false;sfx('ko',{x:d.x});
  const alive=g.F.filter(f=>f.state!=='ko');if(g.F.length>2&&alive.length>1){g.slow=40;g.shake=18;addPart({x:d.x,y:d.y-170,vx:0,vy:-.6,life:80,max:80,c:'#ff5a4a',txt:'ELIMINATED',type:'text'});return}
  const w=g.F.length>2?(alive[0]||a):a;g.proj=[];g.phase='end';g.pt=0;g.slow=90;g.win=w.pi;g.wins[w.pi]++;g.endText='K.O.';
  if(g.sv?g.sv.boss&&!w.pi:g.wins[w.pi]>=2){g.phase='finish';g.slow=60;g.fv=d.pi;g.endText='';d.state='hurt';d.stun=50;d.hurtK='big';d.vy=-6;d.vx*=.5;d.inv=1e6}} // match won: they stay up just long enough to be finished
function timeUp(){const g=game,r=g.F.map(f=>f.state==='ko'?-9:f.hp/f.ch.hp-(g.sv&&!f.pi?g.sv.hp0:1)), /* who lost less; in Survival counted from the health you walked in with */mx=Math.max(...r);g.proj=[];g.phase='end';g.pt=0;g.endText='TIME';voice('time');g.win=r.filter(v=>v===mx).length>1?-1:r.indexOf(mx);if(g.sv&&g.win<0)g.win=0;if(g.win>=0)g.wins[g.win]++}
function upd(f,o){if(f.fz)return; // left as a finisher placed them
  f.t++;if(f.stale&&f.t%40===0){const S={};for(const q in f.stale)S[q]=Math.max(0,f.stale[q]-1);f.stale=S;f.spam=S[f.lastMv]} // and so does time
  if(f.guardT>0)f.guardT--;else if(f.state!=='block'&&f.lock<=0)f.guard=Math.min(100,(f.guard??100)+.3); // the guard recovers only while you are not blocking, and not until 1.5 s after the last blocked hit
  if(f.landT>0)f.landT--;if(f.catchT>0)f.catchT--;if(f.cd>0)f.cd--;if(f.inv>0)f.inv--;if(f.comboT>0&&--f.comboT===0)f.combo=0;
  if(f.state==='grabbed'){if(game.F[f.thrA].state!=='throw')f.state='idle';else return} // the thrower moves them
  if(f.state==='attack')updMove(f,o);
  else if(f.state==='throw')updThrow(f);
  else if(f.state==='hurt'){if(--f.stun<=0&&f.ground){f.state='idle';o.combo=0;f.juggle=0}}
  else if(f.state==='down'){f.inv=Math.max(f.inv,2);if(f.ground&&--f.downT<=0){f.state='idle';f.inv=18;o.combo=0;f.juggle=0}} // safe from the moment they fall, or the next hit would stand them up again
  else if(f.state==='ult'&&f.ch.ult==='smash'&&!game.cine){++f.mt; // Ground Breaker: up, over, and down with both fists
    if(!f.smashT){if(f.vy>0)f.vy+=1.1;if(f.mt>3&&f.y>=G-2&&f.vy>=0){f.smashT=1;f.vx=0;const x=f.x+f.dir*40,g=game;
        const slam={x,y:G-60,w:300,h:170},all=g.F.length>2?foes(f):[],off=all.filter(q=>!ov(slam,hurtBox(q))),bits=a=>a.reduce((m,q)=>m|1<<q.pi,0),near=bits(all.filter(q=>!off.includes(q))); // in 1v1v1 the fists take everybody within reach, and the two waves run on to whoever stands further off
        proj(f,{kind:'slam',...slam,life:8,dmg:130,kb:15,stun:44,kd:1,ult:1,thru:1,done:bits(off)});
        for(const sd of[-1,1]){const far=off.some(q=>(q.x-x)*sd>0);proj(f,{kind:'shock',x:x+sd*90,y:G-30,vx:sd*13,w:70,h:70,dmg:0,kb:far?12:8,stun:far?44:30,life:far?95:55,ult:1,done:near,...(far&&{kd:1})})}
        g.shake=34;g.flashV=.4;g.punch=.5;burst(x,G,f.ch.accent,34);breakGround(x,2,f.ch.accent);shockAt(x,G-20,1.3);sfx('sub');if(!quiet)for(let i=0;i<22;i++)chunk(wx(x)+R(-1.2,1.2),.1,R(-.4,.5),R(-4,4),R(3.5,9),R(-1.5,2),R(.06,.16),'#655c53');
        flashLight(x,G-80,f.ch.accent,40);sfx('boom',{x});sfx('hhit',{x});sfx('boom',{x})}}
    else if(++f.smashT>34){f.state='idle';f.smashT=0}}
  else if(f.state==='ult'){++f.mt;if(FLOAT[f.ch.ult]){const ty=G-FLOAT[f.ch.ult]+Math.sin(f.mt*.12)*8;f.vy=(ty-f.y)*.12-.9;if(f.mt%4===0)addPart({x:f.x+R(-30,30),y:f.y+R(-10,10),vx:R(-.5,.5),vy:R(1,3),life:26,max:26,c:f.ch.accent,sz:R(3,6),type:'dot',add:1});if(f.mt>100){f.state='jump';f.vy=1}}else if(f.mt>(f.ch.ult==='claws'?72:f.ch.ult==='pandas'?66:f.ch.ult==='webs'?78:f.ch.ult==='eyebeam'||f.ch.ult==='fingers'?80:45)&&!(f.ch.ult==='discshot'&&(game.proj.some(p=>p.o===f&&p.kind==='disc')||f.catchT>0)))f.state='idle'}
  else if(f.state==='ko'&&f.ground)f.koT++;
  if(f.shots>0)f.shots=Math.max(0,f.shots-SHOT_REST);
  if(f.adT>0){if(f.state==='jump'){f.vx=f.adX*(--f.adT?15:7);f.vy=-.9}else f.adT=0} // an air dash flies level, then the fall goes on
  f.vy+=.9;f.x+=f.vx;f.y+=f.vy;
  if(f.y>=G){if(!f.ground&&f.vy>5){dust(f.x);sfx('land',{x:f.x});f.landT=10;f.landId=(f.landId||0)+1}f.y=G;f.vy=0;f.ground=true;if(f.state==='jump'||(f.state==='attack'&&f.mv.air)){if(f.mv?.dive){game.shake=8;breakGround(f.x,.55,f.ch.accent);burst(f.x,G,f.ch.accent,10)}f.lock=Math.max(f.lock||0,f.airUsed?11:3);f.state='idle';f.mv=null}f.airUsed=f.djump=f.adUsed=0}else f.ground=false; // landing recovery: a jump-in can be punished if it is blocked or misses
  if(!['walk','run','jump','block'].includes(f.state))f.vx*=f.ground?.82:.98;
  f.x=cl(f.x,45,W-45)}

// ----- bone breaks and finishers (fight state: every number here is saved with the match, so online play stays in step)
// bone breaks are shown only inside a finisher
function xray(d,a,b){const g=game;g.xrT=XR_T;g.xrV=d.pi;g.xrA=a.pi;g.xrB=b;g.hitstop=0;g.ultEnd=(g.ultEnd||0)+XR_T;sfx('whoosh',{heavy:1});sfx('sub')}
function xrSnap(g){const v=g.F[g.xrV],a=g.F[g.xrA],y=v.y-XR_BONES[g.xrB][1]*v.ch.scale,d=Math.sign(v.x-a.x)||1;g.shake=16;sfx('bone',{x:v.x});sfx('wet',{x:v.x});sfx('boom',{x:v.x});blood(v.x,y,d,1.1,46);for(let i=0;i<9;i++)if(!quiet)chunk(wx(v.x),wy(y),.1,R(-2,2)+d,R(0,3),R(-1,2),R(.006,.018),'#e8dcc0');shockAt(v.x,y,.9);lensBlood(4)}
// The match is won: the loser sways on their feet and the winner chooses one of their own three endings.
// Three endings for every champion: [punch, kick, grab]. Times are frames, distances sim pixels from where the loser stands (+x: away from the winner, y: up).
// t title · n length · g gap · e how the body ends · a winner [time, x, y, move or pose; a move lands at its time] · v loser [time, x, y, turns, state, height, size]
// v also takes an eighth value, the pose they hold (vKneel ...) · back: the winner turns away at this time · fx 'slow': that many frames of slow motion
// k camera cuts [time, a winner / v loser / m between them, yaw from, yaw to, camera height, height looked at, distance from, distance to]; without k one camera drifts through the whole ending (c)
// h hits [time, height, power, bone shown breaking] · p props · fx effects [time, kind, x, y, power, colour] · tn body turns to [from, to, look] · sk skeleton shows [from, to, flicker] · hv/ha loser/winner hidden · c camera [distance, height, yaw from, yaw to]
// Endings without their own cuts get these: the winner in their signature pose first (OPEN frames), then the action, seen from the other side for the last blow, a breath of slow motion, and the winner or the two of them at the end
const OPEN=36;
function direct(S){const add=(L,i=0)=>{if(L[i]<900)L[i]+=OPEN};for(const L of[S.a,S.v,S.h,S.fx])L.forEach(k=>add(k));for(const p of S.p){p.t=p.t.map(t=>t<900?t+OPEN:t);if(p.hold!==undefined)p.hold+=OPEN}for(const L of[S.sk,S.tn,S.wa,...(S.hv||[]),...(S.ha||[])])if(L){add(L);add(L,1)}
  S.a.unshift([0,S.a[0][1],S.a[0][2],'sig']);S.v.unshift([0,0,0,0,'daze',1,1]);S.n+=OPEN;const C=S.c||[],y0=C[2]??-.42,y1=C[3]??.3,H=S.h[S.h.length-1],blow=H&&H[0]>S.n*.55?H[0]:S.n-6,mid=Math.max(OPEN+22,Math.min(blow-10,S.n-20)),stays=['pin','hang','flat','drop','husk','fly','toss'].includes(S.e);
  if(!H||H[3]===undefined||H[0]<S.n-24)S.fx.push([Math.min(blow,S.n)-5,'slow',0,0,18]);
  const V=S.v,span=i=>{const L=[V[i]];for(let j=i+1;j<V.length;j++){L.push(V[j]);if(V[j][4])break}return L},low=m=>{const q=V.filter(k=>k[0]<=m).pop();return q[2]<120&&Math.abs(q[3])<.12&&q[6]>.9};
  V.forEach((k,i)=>{if(!i||!k[4]||k[7]||k[0]>S.n-34)return;const L=span(i);if(L.some(q=>Math.abs(q[3])>.12))return; // not while they lie or tumble
    if(k[4]==='daze')k[7]=['vClutch','vLookUp','vBrace'][(i+S.n)%3];else if(k[4]==='held'&&Math.max(...L.map(q=>q[2]))>35)k[7]='vArch'}); // the loser is afraid while they stand, and limp once they are lifted
  const face=mid-OPEN>46&&low(mid-24)&&low(mid)?[[mid-26,'v',y0*1.5,y0*1.15,.75,1.3,3.7,3.2]]:[]; // their face, just before the last blow
  S.k=[[-14,'a',.72,.58,.5,1.3,3.1,2.65],[OPEN-6,'c',y0,(y0+y1)/2],...face,[mid,'c',-y0*.9,-y0*.55],stays?[S.n+22,'m',.5,.32,.55,.8,4.6,4.1]:[S.n+22,'a',.6,.42,.6,1.3,3.7,3.2]]}
const FIN={
volkar:[
 {t:'SKEWERED',n:196,g:120,wa:[64,170],e:'drop',a:[[0,-120,0,'sig'],[24,-84,0,'heavy'],[46,-104,0,'idle'],[70,-80,0,'fheavy'],[94,-62,0,'hoist'],[160,-62,0,'hoist'],[172,-70,0,'slam'],[186,-104,0,'idle'],[196,-110,0]],
  v:[[0,0,0,0,'daze'],[24,8,0,0,'hurt'],[36,12,0,0,'daze',1,1,'vKneel'],[54,12,0,0,'daze',1,1,'vPlead'],[70,8,0,0,'held',1,1,'vArch'],[98,-30,96,.03],[160,-30,104,.05],[172,24,40,.14],[180,78,0,.25,'held'],[196,88,0,.25]],h:[[24,54,.9],[70,114,1.7,1],[180,60,1]],
  p:[{k:'glaive',t:[64,172],f:[-70,104],o:[-14,112],d:5,on:'v',r:-.25,s:1.15},{k:'bolt',t:[106,156],n:3,st:4,f:[-30,900],o:'v',L:1,s:.55},{k:'smoke',t:[158,240],n:7,st:8,on:'v',f:[0,60],o:[6,210],d:50,loop:1,sp:[40,14,14],s:.08,s1:.5,c:'#2c2724'}],
  sk:[106,156,1],fx:[[24,'steel',0,60],[62,'slow',0,0,14],[70,'steel',0,114,1.4],[106,'zap',-30,220,1.6],[106,'gr',-60,0,1],[122,'zap',-30,220,1.6],[140,'zap',-30,220,2.2],[180,'gr',78,0,1.3],[180,'dust',78,6,1]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[18,'m',-.32,-.12,.6,1.15,4.6,4],[40,'v',-.5,-.34,.5,.95,3,2.6],[62,'m',.18,.04,.5,1.25,4.9,4.4],[90,'a',.5,.34,.18,1.95,4.3,4],[130,'m',-.26,-.1,.3,1.7,5.8,6.4],[166,'m',.3,.16,.5,.95,5.2,4.8],[214,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'NAILED DOWN BY THUNDER',n:200,g:100,e:'pin',back:52,a:[[0,-100,0,'sig'],[22,-82,0,'fheavy'],[50,-90,0,'idle'],[84,-226,0,'idle'],[98,-230,0,'raise'],[172,-230,0,'idle'],[200,-250,0]],
  v:[[0,0,0,0,'daze'],[22,0,0,0,'held'],[34,46,64,.18],[44,72,0,.25,'held'],[84,76,0,.25],[108,92,0,.25],[128,58,0,.25],[200,58,0,.25]],h:[[22,122,1.2],[44,30,.7],[154,40,2.4,1]],
  p:[{k:'glaive',t:[104,999],f:[60,900],o:[136,58],d:7,r:.47,e:'in',s:1.2},{k:'glaive',t:[126,999],f:[-90,900],o:[-14,58],d:7,r:.53,e:'in',s:1.2},{k:'glaive',t:[148,999],f:[58,940],o:[58,66],d:6,r:.5,e:'in',s:1.45},{k:'bolt',t:[110,118],n:2,f:[136,900],o:[136,60],L:1,s:.5},{k:'bolt',t:[132,140],n:2,f:[-14,900],o:[-14,60],L:1,s:.5},{k:'bolt',t:[154,196],n:3,st:3,f:[58,900],o:[58,60],L:1,s:.7}],
  sk:[156,178,1],fx:[[44,'dust',70,8,1],[111,'gr',136,0,1.2],[111,'zap',136,60,1.2],[133,'gr',-14,0,1.2],[133,'zap',-14,60,1.2],[146,'slow',0,0,16],[154,'gr',58,0,2.4],[154,'zap',58,60,2.6],[176,'crackle',58,40]],
  k:[[-14,'a',-.52,-.36,1.2,1.5,2.6,2.2],[16,'m',.28,.08,.6,1.2,4.8,4.4],[50,'a',-.72,-.5,.55,1.35,3.9,3.4],[102,'v',.3,.16,.95,.35,4.2,3.9],[142,'a',-.6,-.46,.4,1.6,3.3,3],[152,'v',-.22,-.06,.45,.9,5.4,5],[178,'m',.36,.24,.6,1,6.4,6],[222,'a',-.6,-.42,.6,1.35,3.7,3.2]]},
 // the spear goes in, they sink to their knees, and he walks off to call the storm: two bolts miss on purpose, the third holds them up in the air, the last one takes them
 {t:'JUDGMENT OF THE STORM',n:196,g:230,e:'ash',a:[[0,-230,0,'raise'],[38,-230,0],[52,-84,0,'heavy'],[74,-84,0,'idle'],[96,-215,0,'raise'],[158,-215,0],[166,-215,0,'slam'],[196,-215,0]],
  v:[[0,0,0,0,'daze'],[53,6,0,0,'hurt'],[66,26,0,0,'daze',1,1,'vClutch'],[84,30,0,0,'daze',1,1,'vKneel'],[108,30,0,0,'daze',1,1,'vPlead'],[130,30,0,0,'held',1,1,'vArch'],[160,30,125,0],[196,30,140,0]],h:[[52,112,1.5,1]],
  p:[{k:'orb',t:[4,40],at:'h',f:[0,30],d:34,s:.02,s1:.13},{k:'bolt',t:[104,114],n:3,st:2,f:[-150,900],o:[-95,0],L:1,s:.8},{k:'bolt',t:[118,128],n:3,st:2,f:[210,900],o:[165,0],L:1,s:.8},{k:'bolt',t:[130,168],n:2,st:5,f:[30,900],o:'v',L:1,s:.7},{k:'ring',t:[130,170],n:3,st:9,f:[30,4],hz:1,d:22,e:'out',s:.2,s1:1.9},{k:'bolt',t:[172,196],n:7,st:1,f:[-270,900],dx:100,o:'v',L:1,s:1.1},{k:'beam',t:[174,196],f:[30,900],o:[30,0],L:1,s:.5,s1:.75}],
  sk:[130,196,1],fx:[[4,'zap',-215,230,.6],[100,'zap',-215,250,1],[104,'gr',-95,0,1.2],[104,'zap',-95,60,1.4],[118,'gr',165,0,1.2],[118,'zap',165,60,1.4],[130,'zap',30,100,2.2],[146,'zap',30,140,1.4],[166,'whoosh'],[170,'slow',0,0,30],[172,'zap',30,120,3],[172,'gr',30,0,2],[186,'nova',30,130,2.6]],
  k:[[-14,'a',.95,.7,.45,1.35,3.1,2.6],[36,'m',-.3,.05,1.1,1.05,5.2,4.6],[62,'v',.5,.7,.55,.85,3.4,2.9],[95,'a',.75,.55,.25,1.7,3.7,3.3],[103,'m',.1,-.12,.8,1.7,7,7.6],[130,'v',-.55,-.35,.5,1.35,4.2,3.6],[158,'a',.85,.8,1.2,1.4,2.7,2.5],[169,'m',.12,-.08,.55,1.7,6.6,5.8],[204,'a',.62,.4,.6,1.3,3.6,3]]}],
kade:[
 {t:'CUT TO PIECES',n:166,g:130,e:'gib',ha:[[60,66],[76,82],[92,98],[108,116]],a:[[0,-130,0,'sig'],[22,-78,0,'light'],[32,-76,0,'light2'],[46,-72,0,'bheavy'],[62,-60,60],[66,96,70],[70,96,70,'heavy'],[78,96,70],[82,-96,96],[86,-96,96,'heavy'],[94,-96,96],[98,96,120],[102,96,120,'heavy'],[110,96,120],[116,0,300,'fists'],[130,0,190,'slam'],[142,-90,0,'pound'],[156,-104,0,'idle'],[166,-110,0]],
  v:[[0,0,0,0,'daze'],[22,2,0,0,'hurt'],[32,4,0,0,'hurt'],[46,4,0,0,'held',1,1,'vArch'],[62,2,140,.08],[86,-4,156,-.08],[102,4,168,.08],[118,0,172,0],[130,0,172,0,'held',1,1,'vArch'],[166,0,150,.01]],h:[[22,140,.7],[32,116,.8],[46,150,1.1],[70,130,.8],[86,96,.8],[102,140,.9],[131,120,1.8,4]],
  p:[{k:'slash',t:[70,84],n:2,f:[0,120],on:'v',dy:-34,r:.12,s:1.7},{k:'slash',t:[86,100],n:2,f:[0,110],on:'v',dy:-30,r:-.14,s:1.7},{k:'slash',t:[102,116],n:2,f:[0,120],on:'v',dy:-34,r:.06,s:1.7},{k:'slash',t:[131,166],f:[0,110],on:'v',r:.14,s:2.7},{k:'slash',t:[131,166],f:[0,110],on:'v',r:-.14,s:2.7},{k:'orb',t:[116,130],f:[0,470],s:.02,s1:.2}],
  fx:[[22,'steel',0,140,.6],[32,'steel',0,116,.6],[62,'zap',-60,160,.6],[70,'steel',0,200],[78,'zap',96,160,.6],[86,'steel',0,200],[94,'zap',-96,190,.6],[102,'steel',0,220],[112,'zap',0,300,.8],[122,'slow',0,0,18],[131,'steel',0,280,2],[131,'zap',0,280,2.2],[142,'gr',-90,0,1.2],[142,'dust',-90,8,1]],
  k:[[-14,'a',-.5,-.35,1.2,1.5,2.7,2.3],[18,'m',-.35,-.2,.8,1.3,4.2,3.8],[42,'v',.3,.2,.2,1.5,4.2,4.6],[66,'m',.22,-.12,1.1,2,5.4,5.1],[114,'m',.05,0,.25,2.9,5.6,5.2],[138,'a',.62,.46,.5,1.2,3.8,3.4],[188,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // he marks them and turns away. The marks follow wherever they step
 {t:'ORBITAL DROP',n:192,g:130,e:'ash',back:92,a:[[0,-130,0,'sig'],[20,-82,0,'bheavy'],[46,-190,0,'raise'],[88,-190,0,'idle'],[192,-204,0]],
  v:[[0,0,0,0,'daze'],[20,8,0,0,'held'],[36,14,0,0,'daze',1,1,'vClutch'],[58,14,0,0,'daze',1,1,'vLookUp'],[84,62,0,0],[92,62,0,0],[114,-20,0,0],[126,-20,0,0,'daze',1,1,'vPlead'],[140,-20,0,0,'held',1,1,'vArch'],[192,-20,110,0]],h:[[20,150,1.1]],
  p:[{k:'ring',t:[50,192],n:3,st:5,on:'v',f:[0,4],d:80,hz:1,s:2.4,s1:.62,w:.5},{k:'ring',t:[54,192],n:4,st:7,on:'v',f:[0,1100],o:[0,340],dy:80,d:26,hz:1,s:1.1,w:.9},{k:'beam',t:[88,140],on:'v',f:[0,1200],o:'f',L:1,s:.012,s1:.02},{k:'beam',t:[140,200],on:'v',f:[0,1200],o:[-20,-10],L:1,s:.24,s1:.62},{k:'orb',t:[140,196],n:14,on:'v',f:[0,10],o:[0,420],loop:1,sp:[60,20,50],s:.05,s1:.01}],
  sk:[142,192,1],fx:[[20,'zap',0,150,1],[50,'zap',14,20,.4],...[58,70,82,92,101,109,116,122,127,131].map(t=>[t,'steel',0,20,.25]),[132,'slow',0,0,18],[140,'zap',-20,160,3],[140,'gr',-20,0,2.6],[141,'nova',-20,20,.9],[156,'zap',-20,140,2],[172,'zap',-20,140,2.2],[190,'nova',-20,150,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[16,'m',-.3,-.12,.9,1.3,4.6,4],[44,'a',.6,.45,.3,1.75,3.6,3.2],[62,'v',.35,.12,2.9,.7,5.4,4.8],[98,'v',-.32,-.16,.35,1.5,4.2,3.6],[130,'m',.12,-.05,.6,2.2,7.2,8],[158,'v',.5,.3,.4,1.7,4.8,4.2],[214,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'PHASED THROUGH',n:204,g:200,e:'drop',a:[[0,-200,0,'fdash'],[22,190,0,'fdash'],[38,190,0,'idle'],[60,190,0,'fdash'],[76,-190,0,'fdash'],[92,-190,0,'idle'],[118,-66,0,'send'],[146,-66,0,'corePress'],[158,-140,0,'corePress'],[184,-140,0,'fists'],[192,-140,0,'pound'],[204,-140,0,'idle']],
  v:[[0,0,0,0,'daze'],[14,0,0,0,'hurt'],[34,6,0,0,'daze',1,1,'vClutch'],[68,0,0,0,'hurt'],[84,-4,0,0,'daze',1,1,'vLookUp'],[108,0,0,0,'daze',1,1,'vBrace'],[120,0,0,0,'held',1,1,'vArch'],[146,0,14,0],[156,8,0,0,'daze',1,1,'vClutch'],[186,8,0,0,'held',1,1,'vArch'],[202,34,0,.25],[204,34,0,.25]],h:[[14,120,.8],[68,100,.8],[121,122,1.7,1]],
  p:[{k:'slash',t:[14,28],f:[0,120],s:2.1},{k:'slash',t:[68,82],f:[0,100],s:2.1},{k:'orb',t:[122,190],at:'h',f:[0,4],d:40,s:.03,s1:.11},{k:'bolt',t:[124,184],n:3,f:'h',o:'v',L:1,s:.12,j:8},{k:'ring',t:[124,146],n:3,st:6,f:[0,122],d:16,s:.9,s1:.05},{k:'spark',t:[190,206],at:'h',f:[0,0],d:14,s:.6,s1:.04}],
  sk:[124,146,1],fx:[[14,'zap',0,120],[68,'zap',0,100],[118,'whoosh'],[121,'zap',0,122,1.8],[146,'wet',0,122,1.4],[180,'slow',0,0,12],[191,'nova',-140,60,.6],[191,'steel',0,100,1.4]],
  k:[[-14,'m',.9,.5,.5,1.3,5.6,5],[30,'v',-.45,-.3,1,1.35,3,2.7],[56,'m',-.5,-.15,.6,1.3,5.6,5.2],[84,'v',.55,.38,.9,1.4,3.2,2.8],[106,'m',.12,0,.7,1.4,4.2,3.6],[136,'m',-.45,-.3,.9,1.45,3.4,3.1],[156,'a',.5,.36,.7,1.4,2.9,2.5],[186,'m',.1,-.02,.5,1.1,5,4.8],[226,'a',.6,.42,.6,1.35,3.7,3.2]]}],
ravenna:[
 {t:'DRAGGED INTO THE DARK',n:210,g:180,e:'gone',a:[[0,-180,0,'sig'],[20,-180,0,'send'],[104,-180,0,'idle'],[134,-76,0,'idle'],[150,-72,0,'choke'],[172,-72,0,'pound'],[210,-76,0,'idle']],
  v:[[0,0,0,0,'daze'],[30,0,0,0,'daze',1,1,'vLookUp'],[46,64,0,0,'hurt'],[60,60,0,0,'daze',1,1,'vClutch'],[72,6,0,.02,'held'],[92,0,-34,.02,'held',1,1,'vBrace'],[122,0,-26,0,'held',1,1,'vPlead'],[152,0,-34,0],[176,0,-100,.02],[196,0,-250,.02],[210,0,-260,.02]],h:[[72,30,.6],[174,60,.9,10]],
  p:[{k:'pool',t:[16,232],f:[0,3],s:.3,s1:1.7,hz:1,d:60},{k:'tendril',t:[52,70],n:3,st:1,f:[0,-60,0],o:[58,40,0],d:12,s:1.1,lean:.05,R:[14,10],P:'h'},{k:'tendril',t:[36,196],n:9,st:2,f:[0,-80],o:[0,62],d:22,R:[120,58],P:'h',s:1.35,lean:.06},{k:'tendril',t:[88,196],n:5,st:3,f:[0,-70],o:[0,26],d:16,R:[34,24],P:'h',s:.9,lean:.05},{k:'tendril',t:[176,222],n:9,f:[0,62],o:[0,-150],d:26,R:[58,18],P:'h',s:1.35,lean:.09,e:'in'}],
  fx:[[18,'dark',0,10,1.2],[46,'whoosh'],[60,'dark',60,20,.8],[72,'whoosh'],[92,'dark',0,20,1],[168,'slow',0,0,12],[176,'dark',0,30,1.8],[198,'dark',0,10,2],[208,'wet',0,4,.8]],
  k:[[-14,'a',-.5,-.36,1.3,1.5,2.5,2.1],[16,'v',.35,.2,.5,.8,4.6,4.2],[42,'m',-.25,-.05,.5,1,5.8,5.4],[78,'v',.4,.24,.95,.6,3.6,3.1],[104,'v',-1.15,-.95,1,.75,3.4,3.2],[146,'m',.3,.14,1.3,.7,4,3.6],[184,'v',.1,0,1.6,.1,4.4,4],[232,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'A THOUSAND CUTS',n:206,g:170,e:'drop',ha:[[16,22],[38,44],[58,64],[78,86]],a:[[0,-170,0,'sig'],[18,-170,0],[22,-150,0],[28,-150,0,'heavy'],[40,-150,0],[44,140,0],[50,140,0,'fheavy'],[60,140,0],[64,-140,0],[70,-140,0,'heavy'],[80,-140,0],[86,-44,0],[100,-46,0,'choke'],[128,-52,0,'yank2'],[150,-58,0,'choke'],[164,-84,0,'yank2'],[180,-130,0,'idle'],[206,-140,0]],
  v:[[0,0,0,0,'daze'],[28,0,0,0,'hurt'],[50,6,0,0,'hurt'],[70,0,0,0,'hurt'],[84,0,0,0,'daze',1,1,'vClutch'],[104,0,0,0,'held',1,1,'held0'],[128,-6,0,0,'daze',1,1,'vKneel'],[150,-6,0,0,'daze',1,1,'vPlead'],[164,-10,0,0,'held',1,1,'vArch'],[178,10,0,.12],[190,26,0,.25],[206,26,0,.25]],h:[[28,130,.8],[50,110,.8],[70,140,.9],[164,142,1.6,6]],
  p:[{k:'slash',t:[28,42],n:4,st:2,f:[0,80],dy:24,r:.12,s:1.3},{k:'slash',t:[50,64],n:4,st:2,f:[0,70],dy:26,r:-.16,s:1.3},{k:'slash',t:[70,84],n:5,st:2,f:[0,60],dy:24,r:.22,s:1.3},{k:'rope',t:[100,170],f:'h',o:'vh',L:1,s:.016,j:2},{k:'tendril',t:[118,176],n:6,st:2,f:[0,-80],o:[0,20],d:16,R:[52,40],P:'h',s:.9,lean:.05}],
  fx:[[17,'dark',-170,80],[23,'dark',-150,80],[28,'steel',0,130],[39,'dark',-150,80],[45,'dark',140,80],[50,'steel',0,110],[59,'dark',140,80],[65,'dark',-140,80],[70,'steel',0,140],[79,'dark',-140,80],[86,'dark',-44,80],[100,'whoosh'],[128,'whoosh'],[156,'slow',0,0,14],[164,'bone',0,142,1.4],[196,'dark',0,30,1]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'v',.6,.42,.9,1.3,3.8,3.5],[40,'m',.24,0,.6,1.25,5.4,5.2],[76,'v',-.5,-.35,1,1.35,3.1,2.7],[98,'m',.2,.06,1.2,1.5,3.2,2.8],[126,'v',.62,.45,.55,.95,3.2,2.9],[154,'m',-.25,-.12,.6,1.1,4.4,4],[180,'a',.55,.4,.6,1.35,4,3.6],[228,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // the shadows hold them up and she pulls; the soul holds on, slips back, and lets go. What is left of them kneels, and falls
 {t:'SOUL TAKEN',n:216,g:170,e:'husk',a:[[0,-170,0,'sig'],[12,-170,0,'spread'],[34,-170,0,'spread'],[56,-96,0,'choke'],[104,-96,0,'yank2'],[122,-96,0,'choke'],[140,-108,0,'yank2'],[154,-108,0,'choke'],[178,-108,0,'choke'],[200,-175,0,'corePress'],[216,-205,0]],
  v:[[0,0,0,0,'daze'],[18,0,0,0,'daze',1,1,'vClutch'],[36,0,6,0,'held',1,1,'vArch'],[70,0,34,0],[152,0,40,0],[164,0,0,0,'daze'],[216,0,0,0]],h:[[84,130,.5],[150,125,1.2,1]],
  soul:[[82,0,0,0],[106,-40,4,1.3],[120,-14,0,1],[134,-38,5,1.4],[142,-24,2,1.2],[156,-66,16,1.9],[168,-62,24,1.9],[196,-60,28,2,1.4]],
  p:[{k:'pool',t:[12,206],f:[0,3],d:30,s:.2,s1:1.5,hz:1},{k:'tendril',t:[22,160],n:8,st:2,f:[0,-95],o:[0,58],d:16,R:[92,44],P:'h',s:1.35,lean:.06},{k:'orb',t:[72,154],n:9,f:[-6,150],o:[-66,152],loop:1,sp:[8,26,12],s:.045,s1:.012,e:'in'},{k:'orb',t:[178,999],at:'h',f:[0,8],d:18,s:.02,s1:.1}],
  tn:[90,999,'ash'],sk:[146,156,1],fx:[[12,'dark',0,20,1.4],[24,'dark',0,30,1.2],[56,'whoosh'],[72,'zap',-20,130,.5],[84,'zap',-20,140,.9],[106,'dark',-10,140,.5],[122,'zap',-20,150,.8],[140,'zap',-20,150,1],[146,'slow',0,0,20],[152,'nova',-20,150,.7],[152,'dark',0,110,1.4],[168,'whoosh'],[190,'zap',-70,150,1.2],[196,'dark',-70,130,.6]],
  k:[[-14,'a',.72,.55,.5,1.3,3.1,2.7],[20,'v',.4,.15,.35,1.2,4.8,4.4],[54,'m',-.25,-.05,.9,1.35,4.6,4],[80,'m',.5,.34,1.25,1.5,3.6,3.2],[118,'m',-.3,-.12,1,1.55,4.1,3.6],[148,'m',.2,.02,.7,1.6,4.8,5],[166,'m',-.16,.08,.9,1.4,4.3,3.8],[204,'m',.34,.22,.5,1.05,4.6,4.8]]}],
bulwark:[
 {t:'TURNED TO STONE',n:208,g:110,e:'shatter',shard:'#6d645b',a:[[0,-110,0,'sig'],[20,-74,0,'choke'],[96,-74,0,'choke'],[108,-132,0,'idle'],[132,-156,0,'idle'],[160,-156,0,'overhead'],[184,-110,0,'cock'],[196,-76,0,'bheavy'],[208,-80,0]],
  v:[[0,0,0,0,'daze'],[20,0,0,0,'held',1,1,'held0'],[34,0,26,0],[60,0,30,0,'held',1,1,'vBrace'],[96,0,30,0],[104,0,0,0],[208,0,0,0]],h:[[20,140,.7],[206,120,.3]],tn:[72,999,'stone'],
  p:[{k:'rock',t:[34,92],n:18,st:2,f:[0,6],o:[0,150],d:26,R:[96,24],P:'h',turn:.7,s:.05,s1:.1},{k:'smoke',t:[60,108],n:9,st:4,f:[0,20],o:[0,150],d:40,sp:[40,20,30],s:.1,s1:.8,c:'#8d8478'},{k:'rock',t:[140,190],n:6,st:6,f:[0,160],o:[0,0],d:20,loop:1,sp:[40,10,30],s:.02}],
  fx:[[20,'whoosh'],[34,'gr',-30,0,.7],[52,'crackle',0,60],[72,'dust',0,60,1.6],[72,'gr',0,0,.8],[104,'gr',0,0,1.4],[104,'dust',0,8,1.2],[140,'crackle',0,120],[186,'slow',0,0,18],[206,'boom',0,120,2.4],[206,'gr',0,0,1.6]],
  k:[[-14,'a',.72,.55,.5,1.35,3.4,3],[16,'m',.2,.06,.6,1.4,4.4,4],[52,'v',.5,.32,1,1.5,3,2.5],[92,'m',-.3,-.15,.5,1.2,5.2,4.8],[122,'v',.18,-.25,.35,1.25,3.4,2.9],[156,'a',.55,.42,.3,1.7,3.8,3.4],[188,'m',.1,0,.5,1.25,4.8,5],[230,'a',.6,.42,.6,1.35,4,3.5]]},
 {t:'SPIKED FROM BELOW',n:200,g:190,e:'pin',a:[[0,-190,0,'sig'],[24,-190,0,'pound'],[46,-190,0,'overhead'],[56,-190,0,'pound'],[78,-190,0,'idle'],[104,-190,0,'overhead'],[126,-186,0,'pound'],[160,-186,0,'idle'],[200,-150,0]],
  v:[[0,0,0,0,'daze'],[30,16,0,0,'daze',1,1,'vBrace'],[40,40,0,0,'hurt'],[58,60,0,0,'daze',1,1,'vBrace'],[66,84,0,0,'hurt'],[84,84,0,0,'daze',1,1,'vClutch'],[108,84,0,0,'daze',1,1,'vLookUp'],[128,84,0,0,'held',1,1,'vArch'],[134,84,150,.2],[146,84,134,.23],[200,84,122,.24]],h:[[130,100,2.3,2]],
  p:[{k:'spike',t:[24,999],n:3,st:3,f:[-120,-150],o:[-120,-46],dx:44,d:5,s:[.34,1.1,.34]},{k:'spike',t:[56,999],n:3,st:3,f:[-20,-170],o:[-20,-40],dx:28,d:5,s:[.38,1.4,.38]},{k:'spike',t:[128,999],f:[84,-300],o:[84,56],d:5,s:[.46,2.9,.46],e:'out'},{k:'spike',t:[134,999],n:6,st:2,f:[84,-220],o:[84,-14],d:7,R:[74,74],P:'h',s:[.26,1.3,.26],lean:-.06}],
  fx:[[24,'gr',-160,0,1.2],[30,'gr',-60,0,1],[56,'gr',-160,0,1.4],[62,'gr',20,0,1.2],[62,'dust',30,10,1],[106,'crackle',84,4],[118,'slow',0,0,16],[126,'gr',-160,0,1.6],[129,'gr',84,0,2.6],[129,'dust',84,20,2],[160,'wet',84,60,.8]],
  k:[[-14,'a',.68,.5,.35,1.4,3.6,3.2],[20,'m',.3,.1,.45,1,6.2,5.8],[52,'m',-.28,-.1,.4,1,6,5.6],[82,'v',.45,.3,.8,1.35,3.2,2.8],[102,'a',-.4,-.3,.35,1.6,4,3.6],[122,'v',.16,0,.3,.55,6,5.6,0,0],[158,'m',.34,.22,.5,1.3,7,6.5],[222,'a',.6,.42,.6,1.35,4,3.5]]},
 // the mountains come up one after the other and grind closer while the loser pushes back with everything they have. Then he claps
 {t:'BETWEEN TWO MOUNTAINS',n:214,g:270,e:'crush',back:198,a:[[0,-270,0,'coreBrace'],[14,-270,0,'pound'],[34,-270,0,'raise'],[58,-270,0,'fists'],[64,-270,0,'pound'],[90,-270,0,'push0'],[100,-270,0,'send'],[136,-270,0,'push0'],[144,-270,0,'send'],[162,-270,0,'spread'],[181,-270,0,'send'],[196,-270,0,'idle'],[214,-276,0]],
  v:[[0,0,0,0,'daze'],[40,0,0,0,'daze',1,1,'vLookUp'],[66,8,0,0,'daze',1,1,'vClutch'],[92,8,0,0,'held',1,1,'vBrace'],[106,32,0,0],[138,32,0,0],[150,38,0,0],[178,38,0,0],[183,34,0,0,'held',1.04]],hv:[[182,999]],h:[[148,120,.4,2],[182,112,2.6]],
  p:[{k:'rock',t:[16,44],n:12,st:1,f:[0,-6],o:[0,34],R:[150,120],P:'h',turn:.2,s:.07},{k:'slab',t:[38,92],f:[170,-280],o:[170,150],d:20,s:[.8,3.3,1.9]},{k:'slab',t:[64,92],f:[-135,-280],o:[-135,150],d:18,s:[.8,3.3,1.9]},
   {k:'slab',t:[92,106],f:[-135,150],o:[-62,150],s:[.8,3.3,1.9]},{k:'slab',t:[92,106],f:[170,150],o:[108,150],s:[.8,3.3,1.9]},{k:'slab',t:[106,138],f:[-62,150],j:.7,s:[.8,3.3,1.9]},{k:'slab',t:[106,138],f:[108,150],j:.7,s:[.8,3.3,1.9]},
   {k:'slab',t:[138,150],f:[-62,150],o:[-48,150],s:[.8,3.3,1.9]},{k:'slab',t:[138,150],f:[108,150],o:[84,150],s:[.8,3.3,1.9]},{k:'slab',t:[150,178],f:[-48,150],j:1.1,s:[.8,3.3,1.9]},{k:'slab',t:[150,178],f:[84,150],j:1.1,s:[.8,3.3,1.9]},
   {k:'slab',t:[178,999],f:[-48,150],o:[8,150],d:4,s:[.8,3.3,1.9],e:'in'},{k:'slab',t:[178,999],f:[84,150],o:[58,150],d:4,s:[.8,3.3,1.9],e:'in'},{k:'rock',t:[182,214],n:14,f:[34,170],o:[34,4],R:[20,170],P:'h',arc:90,d:24,e:'lin',s:.12}],
  fx:[[14,'gr',-240,0,1],[38,'gr',170,0,1.8],[40,'dust',170,20,2],[64,'gr',-135,0,1.8],[66,'dust',-135,20,2],[92,'dust',-100,8,1.4],[93,'gr',140,0,.7],[116,'dust',30,10,.7],[138,'dust',-60,8,1.4],[139,'gr',95,0,.7],[160,'slow',0,0,22],[181,'boom',34,120,3],[181,'gr',34,0,2.6],[182,'dust',34,80,4],[183,'blood',34,120,1.4],[184,'dust',34,10,3]],
  k:[[-14,'a',.72,.55,.35,1.4,3.3,2.8],[34,'v',.35,.12,.45,1.9,5.4,6],[88,'v',-.18,.1,1.1,1.25,4.4,3.9],[136,'m',.16,.02,.7,1.4,6.6,5.8],[158,'v',.1,-.06,1.3,1.3,3.7,3.2],[176,'m',.3,.1,.5,1.6,6.2,6.6],[200,'a',.62,.45,.4,1.4,4,3.4]]}],
chris:[
 {t:'TERMINATED',n:206,g:170,wa:[58,126],e:'drop',back:138,a:[[0,-170,0,'sig'],[18,-170,0,'idle'],[44,-88,0,'idle'],[64,-66,0,'heavy'],[76,-56,0,'choke'],[122,-60,0,'swing1'],[138,-84,0,'idle'],[172,-186,0,'idle'],[206,-190,0]],
  v:[[0,0,0,0,'daze'],[30,0,0,0,'daze',1,1,'vPlead'],[52,0,0,0,'daze',1,1,'vClutch'],[64,0,0,0,'held',1,1,'vArch'],[84,-4,16,.02,'held',1,1,'held0'],[120,-4,18,.02],[126,8,0,0,'daze',1,1,'vClutch'],[156,8,0,0,'daze',1,1,'vKneel'],[182,8,0,0,'held',1,1,'vArch'],[200,36,0,.25],[206,36,0,.25]],h:[[64,118,1.7,5],[124,118,1.6]],
  p:[{k:'sword',t:[60,124],f:[-90,120],o:[4,120],d:5,on:'v',r:-.25,s:1.25},{k:'spark',t:[124,142],f:[-60,120],d:14,s:.4,s1:.03}],
  fx:[[56,'slow',0,0,14],[64,'steel',0,118,1.8],[84,'wet',0,100,.6],[104,'wet',0,100,.6],[124,'steel',0,118,1.6],[125,'blood',0,118,1.6],[156,'wet',8,50,.6]],
  k:[[-14,'a',-.5,-.34,1.35,1.52,2.5,2.1],[22,'m',.25,.1,.6,1.2,5.4,4.6],[48,'v',-.55,-.4,1.1,1.35,3,2.7],[60,'m',.1,0,.6,1.25,4.4,4],[78,'m',-.75,-.55,1.35,1.5,2.7,2.3],[118,'m',.2,.1,.6,1.2,4.8,4.4],[142,'a',-.72,-.5,.6,1.35,3.8,3.2],[228,'a',-.6,-.42,.6,1.35,3.7,3.2]]},
 // he has the exit put up behind them, blade by blade. Then he shows them out
 {t:'HOSTILE EXIT',n:180,g:200,e:'pin',back:146,a:[[0,-200,0,'sig'],[14,-200,0,'raise'],[76,-200,0,'idle'],[96,-104,0,'idle'],[112,-84,0,'fheavy'],[134,-104,0,'idle'],[180,-126,0]],
  v:[[0,0,0,0,'daze'],[28,0,0,0,'daze',1,1,'vLookUp'],[56,0,0,0,'daze',1,1,'vBrace'],[92,0,0,0,'daze',1,1,'vPlead'],[112,0,0,0,'held',1,1,'vArch'],[122,92,16,-.02],[138,96,12,-.035],[180,96,6,-.04]],h:[[112,112,1.1],[122,118,2.3,2]],
  p:[{k:'sword',t:[24,999],f:[190,760,0],o:[158,66,0],d:9,s:1.45,r:0.135,e:'in'},{k:'sword',t:[33,999],f:[190,760,46],o:[158,60,46],d:9,s:1.3,r:0.15,e:'in'},{k:'sword',t:[42,999],f:[190,760,-46],o:[158,64,-46],d:9,s:1.4,r:0.125,e:'in'},{k:'sword',t:[51,999],f:[190,760,88],o:[158,52,88],d:9,s:1.15,r:0.16,e:'in'},{k:'sword',t:[60,999],f:[190,760,-88],o:[158,58,-88],d:9,s:1.3,r:0.14,e:'in'}],
  fx:[[14,'steel',-200,200,.6],[33,'steel',158,40,.8],[33,'gr',158,0,.5],[42,'steel',158,40,.8],[42,'gr',158,0,.5],[51,'steel',158,40,.8],[51,'gr',158,0,.5],[60,'steel',158,40,.8],[60,'gr',158,0,.5],[69,'steel',158,40,.8],[69,'gr',158,0,.5],[106,'slow',0,0,14],[112,'whoosh'],[122,'steel',96,120,2.4],[123,'blood',96,120,2],[150,'blood',96,90,.7]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[12,'a',.45,.32,.35,1.6,3.5,3.1],[26,'m',.2,.06,.7,1.3,6.2,5.8],[60,'v',-.45,-.28,.9,1.35,3.7,3.2],[90,'m',-.25,-.1,.7,1.3,5.4,5],[108,'m',.12,0,.6,1.25,5.4,5.2],[120,'v',.42,.25,.7,1.2,4,3.4],[146,'m',.34,.24,.6,1.2,5.4,5],[202,'m',.5,.32,.55,.8,4.8,4.3]]},
 // one cut, too fast to see. Nothing happens. He is already done when the lines begin to show
 {t:'SEVERANCE',n:196,g:230,e:'gib',back:45,a:[[0,-230,0,'sig'],[14,-230,0,'swing0'],[40,-230,0,'swing0'],[44,200,0,'heavy'],[70,200,0,'idle'],[196,212,0]],
  v:[[0,0,0,0,'daze'],[26,0,0,0,'daze',1,1,'vClutch'],[60,0,0,0,'daze'],[118,0,0,0,'daze',1,1,'vClutch'],[166,0,0,0,'daze',1,1,'vLookUp'],[196,0,0,0]],h:[[190,115,1.6]],
  p:[{k:'slash',t:[43,60],f:[0,122],s:5,r:0},{k:'slash',t:[45,58],n:3,f:[-120,95],dx:110,dy:18,s:1.8,r:.02},{k:'slash',t:[124,196],n:5,st:12,on:'v',f:[-2,48],dy:30,s:.8,r:.035,fan:.012},{k:'slash',t:[130,196],n:5,st:12,on:'v',f:[2,62],dy:28,s:.72,r:-.04,fan:.01}],
  fx:[[16,'steel',-230,130,.6],[40,'whoosh'],[43,'slow',0,0,12],[44,'steel',0,120,2.2],[46,'dust',160,8,1.6],[84,'steel',200,110,.4],...[0,1,2,3,4,5,6,7,8,9].map(i=>[124+i*6,'steel',0,42+i*15,.35+i*.06]),[180,'slow',0,0,18],[192,'wet',0,110,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'a',.32,.2,.45,1.25,2.9,2.4],[38,'m',.05,-.03,.7,1.25,6,6.6],[64,'a',.95,.8,.95,1.4,3.2,2.8],[108,'v',-.32,-.12,.9,1.25,4.2,3.4],[150,'a',1.05,.95,1.1,1.5,2.7,2.4],[172,'v',.2,.05,.6,1.2,4.4,3.9],[190,'m',.1,-.03,.6,1.3,5.8,6],[224,'a',.9,.72,.7,1.4,3.6,3.1]]}],
dt:[
 {t:'SEEING DOUBLE',n:196,g:240,twin:[[12,-240],[52,240],[96,240],[128,240],[150,96],[196,96]],e:'pin',a:[[0,-240,0,'sig'],[18,-240,0,'spread'],[62,-240,0,'swing0'],[100,-240,0,'swing1'],[122,-240,0,'idle'],[150,-92,0,'choke'],[172,-88,0,'hoist'],[196,-88,0]],
  v:[[0,0,0,0,'daze'],[28,0,0,0,'daze',1,1,'vLookUp'],[50,14,0,0,'daze',1,1,'vClutch'],[72,-14,0,0,'daze',1,1,'vBrace'],[92,0,0,0,'daze',1,1,'vLookUp'],[104,0,0,0,'held',1,1,'vArch'],[112,0,20,0],[150,0,14,0],[172,0,66,.01],[196,0,70,.02]],h:[[104,122,1.6],[110,112,1.7,1]],
  p:[{k:'trident',t:[96,999],f:[-220,150],o:[-40,122],d:8,on:'v',r:-.25,s:1.15,e:'in'},{k:'trident',t:[101,999],f:[420,150],o:[40,110],d:8,on:'v',r:.25,s:1.15,c:'#8fd0ff',e:'in'},{k:'ring',t:[12,60],n:3,st:10,f:[-240,4],o:[240,4],hz:1,d:34,s:.7,s1:.4,c:'#8fd0ff'},{k:'bolt',t:[172,196],n:3,f:[-40,140],o:[40,140],on:'v',L:1,s:.2}],
  fx:[[14,'zap',-240,100,.8],[52,'drum'],[62,'drum'],[72,'drum'],[80,'drum'],[88,'drum'],[94,'slow',0,0,14],[96,'whoosh'],[104,'steel',0,120,1.6],[110,'zap',0,110,1.8],[172,'zap',0,170,1.4],[172,'gr',0,0,1]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.3,.05,.6,1.2,6.8,7.2],[48,'v',.5,-.4,1.15,1.4,3.2,3],[90,'m',.12,0,.7,1.3,6.8,6.2],[106,'v',-.35,-.2,.6,1.3,3.7,3.4],[136,'m',.2,.06,.5,1.3,5.6,5.2],[168,'m',-.12,0,.3,1.6,5.2,5],[218,'m',.4,.28,.55,1.1,5,4.5]]},
 {t:'DRUMMED INTO THE FLOOR',n:204,g:100,e:'crush',a:[[0,-100,0,'sig'],[20,-82,0,'fheavy'],[40,-90,0,'swing0'],[58,-30,150,'raise'],[68,10,18,'pound'],[80,10,170,'raise'],[90,10,18,'pound'],[102,10,190,'raise'],[112,10,14,'pound'],[124,-110,0,'idle'],[144,-110,0,'spread'],[162,0,360,'raise'],[178,10,380,'raise'],[190,10,8,'pound'],[204,-60,0,'idle']],
  v:[[0,0,0,0,'daze'],[20,0,0,0,'held'],[30,6,46,.16],[40,10,0,.25,'held'],[68,10,-2,.25],[90,10,-7,.25],[112,10,-12,.25],[136,10,-12,.25],[204,10,-14,.25]],h:[[20,118,1],[40,30,.6],[68,30,1,3],[90,30,1.1],[112,30,1.3,2],[190,30,2.2]],
  p:[{k:'ring',t:[68,82],f:[10,8],s:.4,s1:2.6,hz:1},{k:'ring',t:[90,104],f:[10,8],s:.4,s1:3,hz:1},{k:'ring',t:[112,128],f:[10,8],s:.4,s1:3.4,hz:1},{k:'ring',t:[190,216],n:3,st:5,f:[10,8],s:.4,s1:4.6,hz:1,d:20,e:'out'},{k:'bolt',t:[146,190],n:3,f:[0,900],o:'h',L:1,s:.4}],
  fx:[[40,'dust',10,6,.8],[68,'gr',10,0,1.2],[68,'drum'],[90,'gr',10,0,1.4],[90,'drum'],[112,'gr',10,0,1.7],[112,'drum'],[132,'drum'],[140,'drum'],[148,'zap',0,300,1.2],[178,'slow',0,0,14],[190,'gr',10,0,2.8],[190,'dust',10,14,2.4],[190,'zap',10,60,2.2],[190,'drum']],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[16,'m',-.3,-.12,.5,1.1,4.8,4.4],[52,'m',.2,-.05,.35,1.1,5.4,5.2],[100,'v',.4,.26,.9,.4,3.9,3.6],[122,'a',.62,.44,.3,1.5,3.6,3.2],[156,'m',.08,0,.3,3,8,8.4],[186,'m',-.2,-.08,.5,.8,5.6,5.2],[226,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // his twin steps out of him and round to the other side. Then they both pull
 {t:'PULLED IN TWO',n:200,g:200,e:'gib',twin:[[10,-200],[46,200],[84,216],[100,200],[116,216],[132,200],[148,218],[176,214],[200,230]],a:[[0,-200,0,'sig'],[14,-200,0,'spread'],[48,-200,0,'send'],[76,-216,0,'yank2'],[94,-200,0,'send'],[110,-216,0,'yank2'],[126,-200,0,'send'],[142,-218,0,'yank2'],[176,-214,0,'fists'],[200,-226,0]],
  v:[[0,0,0,0,'daze'],[24,0,0,0,'daze',1,1,'vLookUp'],[56,0,0,0,'held',1,1,'vArch'],[80,-22,16,0],[94,4,20,0],[110,24,26,0],[126,-4,32,0],[142,-20,38,0],[150,18,42,0],[158,-14,44,0],[166,14,46,0],[178,0,48,0,'held',.97],[200,0,54,0,'held',.92]],h:[[80,115,.7],[112,115,.9],[144,115,1.1],[180,115,1.6,7]],
  p:[{k:'rope',t:[52,200],n:2,f:'H',o:'v',L:1,s:.03,j:3},{k:'rope',t:[52,200],n:2,f:[158,128],o:'v',L:1,s:.03,j:3},{k:'orb',t:[54,200],n:6,f:[-150,128],o:[0,122],loop:1,sp:[6,10,10],s:.05,s1:.03},{k:'orb',t:[54,200],n:6,f:[150,128],o:[0,122],loop:1,sp:[6,10,10],s:.05,s1:.03}],
  sk:[180,200,1],fx:[[12,'whoosh'],[30,'zap',0,120,.8],[52,'zap',0,120,1.4],[76,'boom',0,100],[80,'zap',0,120,1],[110,'boom',0,100],[112,'zap',0,120,1.3],[142,'boom',0,100],[144,'zap',0,120,1.6],[170,'slow',0,0,20],[180,'zap',0,120,2.4],[196,'blood',0,115,1.6],[198,'zap',0,120,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[12,'v',-.12,.08,.8,1.35,6.6,7],[54,'v',.4,.2,.7,1.4,4.8,4.2],[90,'v',.06,-.06,.6,1.35,7,6.4],[122,'v',-.45,-.28,1.2,1.4,3.8,3.3],[150,'a',.5,.38,.6,1.4,3.6,3.2],[168,'v',.12,-.04,.6,1.4,6.8,6.2],[228,'a',.6,.42,.6,1.35,3.7,3.2]]}],
ember:[
 {t:'BURNED ALIVE',n:212,g:150,back:100,e:'ash',a:[[0,-150,0,'sig'],[24,-150,0,'send'],[52,-150,0,'idle'],[96,-150,0,'idle'],[150,-250,0,'idle'],[212,-262,0]],
  v:[[0,0,0,0,'daze'],[34,0,0,0,'hurt'],[48,16,0,0,'daze',1,1,'vClutch'],[66,-10,0,0,'daze',1,1,'vBrace'],[82,22,0,0,'hurt'],[96,4,0,0,'daze',1,1,'vLookUp'],[118,4,0,0,'daze',1,1,'vKneel'],[146,4,0,0,'daze',1,1,'vPlead'],[186,4,0,0,'held',1,1,'vPlead'],[212,4,0,0]],h:[[34,120,.8]],tn:[136,999,'char'],
  p:[{k:'orb',t:[24,36],f:[-110,130],o:[0,122],e:'in',s:.09,s1:.16,c:'#ff7a20'},{k:'flame',t:[34,110],n:10,st:3,f:[0,90],o:[0,170],on:'v',d:18,loop:1,sp:[22,16,20],s:.26,s1:.08},{k:'flame',t:[80,226],n:18,st:2,f:[0,10],o:[0,180],on:'v',d:20,loop:1,sp:[34,20,26],s:.42,s1:.12},{k:'smoke',t:[118,250],n:9,st:6,f:[0,120],o:[24,420],on:'v',d:54,loop:1,sp:[24,20,20],s:.2,s1:1.1,c:'#1d1815'}],
  fx:[[24,'whoosh'],[35,'fire',0,120,1.2],[66,'fire',-10,90,.9],[82,'fire',20,90,1.4],[118,'fire',4,60,1.6],[136,'crackle',0,80],[164,'crackle',0,80],[190,'slow',0,0,18],[200,'fire',4,60,1.2]],
  k:[[-14,'a',-.5,-.34,1.35,1.5,2.5,2.1],[20,'m',.3,.12,.6,1.2,5,4.6],[46,'v',-.45,-.25,.8,1.25,3.6,3.2],[78,'m',-.25,-.08,.4,1.1,5.2,5],[98,'a',-.7,-.5,.6,1.35,3.8,3.3],[134,'v',.45,.3,.35,.85,3.2,2.7],[172,'m',.22,.1,.5,1,6,5.6],[234,'a',-.6,-.42,.6,1.35,3.7,3.2]]},
 {t:'PILLAR OF FIRE',n:200,g:200,e:'up',a:[[0,-200,0,'sig'],[18,-200,0,'spread'],[64,-200,0,'send'],[104,-200,0,'overhead'],[168,-200,0,'raise'],[190,-200,0,'idle'],[200,-200,0]],
  v:[[0,0,0,0,'daze'],[26,0,0,0,'daze',1,1,'vLookUp'],[46,26,0,0,'hurt'],[58,0,0,0,'daze',1,1,'vClutch'],[72,-22,0,0,'hurt'],[86,0,0,0,'daze',1,1,'vBrace'],[112,0,0,0,'held',1,1,'vArch'],[136,0,130,.04],[166,0,170,.12],[200,0,1300,2.4]],h:[[114,60,1,10]],tn:[134,999,'char'],
  p:[{k:'flame',t:[20,112],n:26,st:1,f:[0,4],o:[0,66],R:[150,52],P:'h',d:92,s:.34,s1:.3},{k:'flame',t:[24,112],n:14,f:[0,4],o:[0,80],loop:1,d:20,R:[150,140],P:'h',s:.26,s1:.06},{k:'beam',t:[110,206],f:[0,-10],o:[0,1100],L:1,s:.12,s1:.75,c:'#ff6a1a'},{k:'flame',t:[110,212],n:22,st:1,f:[0,0],o:[0,560],d:20,loop:1,sp:[60,20,46],s:.7,s1:.2},{k:'ring',t:[112,150],n:3,st:9,f:[0,6],hz:1,d:22,e:'out',s:.4,s1:2.8,c:'#ff6a1a'}],
  fx:[[20,'fire',-120,20,1],[26,'fire',120,20,1],[46,'fire',60,40,1],[72,'fire',-60,40,1],[102,'slow',0,0,12],[110,'gr',0,0,2.3],[110,'fire',0,30,3],[110,'boom',0,60],[136,'fire',0,160,1.6],[168,'whoosh'],[172,'fire',0,300,2.4]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[16,'m',-.3,-.1,2.1,.7,6.4,5.9],[52,'v',.5,.1,.9,1.2,3.8,3.2],[98,'a',.55,.42,.25,1.6,3.4,3.1],[110,'m',.12,0,.35,2.2,7.2,7.8],[140,'v',-.3,-.14,.2,1.5,4.4,4,0,.6],[168,'m',.2,.1,.3,3.4,8.6,9],[222,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // one spark, swallowed. It takes its time
 {t:'FIRE FROM WITHIN',n:206,g:160,e:'burst',a:[[0,-160,0,'sig'],[14,-160,0,'corePress'],[30,-160,0,'choke'],[66,-160,0,'idle'],[108,-160,0,'choke'],[140,-176,0,'spread'],[186,-180,0,'fists'],[206,-180,0]],
  v:[[0,0,0,0,'daze'],[44,0,0,0,'hurt'],[52,0,0,0,'daze',1,1,'vClutch'],[84,0,0,0,'daze',1,1,'vKneel'],[116,0,0,0,'daze',1,1,'vPlead'],[142,0,10,0,'held',1,1,'vArch'],[178,0,52,0],[206,0,64,0,'held',1.05]],h:[[46,125,.5]],
  p:[{k:'orb',t:[14,34],at:'h',f:[0,10],s:.02,s1:.1,c:'#ff7a20'},{k:'orb',t:[34,46],f:[-104,165],o:[0,128],arc:20,s:.1,c:'#ff7a20'},{k:'orb',t:[46,206],f:[0,120],on:'v',s:.04,s1:.3,beat:1,c:'#ff5a14'},{k:'flame',t:[88,206],n:9,f:[-6,146],o:[-22,250],on:'v',loop:1,sp:[8,12,8],s:.2,s1:.05},{k:'orb',t:[60,206],n:18,f:[0,110],o:[0,280],on:'v',loop:1,sp:[34,30,26],s:.018,s1:.006,c:'#ffb050'},{k:'beam',t:[148,206],n:9,st:6,f:[0,120],on:'v',L:2,R:[30,260],P:'v',s:.045,c:'#ffb050'}],
  sk:[148,206,1],tn:[166,999,'char'],fx:[[30,'whoosh'],[46,'fire',0,125,.5],[84,'fire',0,120,.5],[100,'crackle',0,120],[116,'fire',0,120,.8],[142,'fire',0,120,1.2],[148,'gr',0,0,1],[160,'fire',0,140,1],[176,'fire',0,150,1.2],[188,'slow',0,0,20],[205,'ex',0,150,1.8]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[28,'m',-.25,-.1,.9,1.4,4.4,3.9],[50,'v',.5,.34,1.1,1.25,3.4,2.9],[82,'a',.62,.5,.8,1.4,3.2,2.8],[104,'v',-.4,-.22,.45,1,3.6,3.1],[140,'v',.35,.15,.5,1.5,4.6,4],[184,'m',.12,-.05,.6,1.5,6,6.8],[234,'a',.6,.42,.6,1.35,3.7,3.2]]}],
viridia:[
 {t:'HEXED TIGHT',n:204,g:190,e:'gib',a:[[0,-190,0,'sig'],[16,-190,0,'send'],[62,-190,0,'raise'],[104,-120,0,'idle'],[120,-112,0,'choke'],[142,-112,0,'pound'],[156,-112,0,'choke'],[176,-112,0,'overhead'],[194,-112,0,'pound'],[204,-112,0]],
  v:[[0,0,0,0,'daze'],[24,0,0,0,'daze',1,1,'vLookUp'],[38,0,0,0,'hurt'],[50,0,0,0,'held',1,1,'vBrace'],[64,0,8,0],[96,0,92,.02,'held',1,1,'vLookUp'],[142,0,96,0,'held',1.04,.97,'vArch'],[158,0,96,0,'held',1.04,.95],[176,0,96,0,'held',1.08,.92],[196,0,96,0,'held',1.22,.72],[204,0,96,0]],h:[[142,120,.8,1],[166,90,.8],[194,110,1.4]],
  p:[{k:'hexring',t:[18,64],f:[0,300],o:[0,26],d:16,hz:1,s:1.3,s1:.5,w:.5},{k:'hexring',t:[30,64],f:[0,300],o:[0,92],d:16,hz:1,s:1.3,s1:.48,w:-.7},{k:'hexring',t:[42,64],f:[0,320],o:[0,150],d:16,hz:1,s:1.3,s1:.46,w:.9},...[[26,.5,.5],[92,.48,-.7],[150,.46,.9]].map(([y,s,w],i)=>({k:'hexring',t:[64,204],f:[0,y],o:[0,y],on:'v',hz:1,d:20,s:s,s1:.2,w})),{k:'orb',t:[66,194],n:9,f:[0,80],on:'v',R:[70,40],P:'h',d:120,turn:.7,s:.03}],
  fx:[[18,'zap',0,30,.8],[34,'steel',0,30],[46,'steel',0,90],[58,'steel',0,150],[62,'whoosh'],[142,'bone',0,200],[142,'zap',0,200,1],[166,'bone',0,180],[166,'zap',0,180,1],[184,'slow',0,0,14],[194,'steel',0,200,2],[194,'bone',0,200]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'v',-.4,-.15,1.8,1,4.6,4],[60,'m',.25,.1,.4,1.6,5.6,6],[100,'a',-.5,-.36,1.35,1.52,2.7,2.3],[120,'v',.4,.22,.9,1.3,3.8,3.4],[152,'m',-.3,-.14,.5,1.8,5.2,4.8],[182,'v',.12,0,1.1,1.25,3.4,4.4],[226,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'CUT DOWN TO SIZE',n:216,g:150,e:'crush',a:[[0,-150,0,'sig'],[16,-150,0,'send'],[92,-150,0,'idle'],[110,-150,0,'idle'],[156,36,0,'idle'],[164,52,0,'stomp0'],[186,82,0,'stomp1'],[200,82,0,'idle'],[216,82,0]],
  v:[[0,0,0,0,'daze'],[24,0,0,0,'daze',1,1,'vBrace'],[32,0,0,0,'hurt',1,1],[42,0,0,0,'daze',1,.62,'vClutch'],[54,0,0,0,'hurt',1,.62],[64,0,0,0,'daze',1,.34,'vClutch'],[76,0,0,0,'hurt',1,.34],[86,0,0,0,'daze',1,.16,'vLookUp'],[112,0,0,0,'daze',1,.16],[152,112,0,0,'daze',1,.16],[166,116,0,0,'daze',1,.16,'vPlead'],[186,116,0,0,'held',1,.16,'vBrace'],[189,116,0,0,'held',.05,.18],[216,116,0,0]],h:[[187,10,1.4]],
  p:[{k:'hexring',t:[30,46],f:[0,200],o:[0,6],hz:1,d:16,s:1.1,s1:.5,w:1},{k:'hexring',t:[52,68],f:[0,150],o:[0,6],hz:1,d:16,s:.8,s1:.32,w:-1},{k:'hexring',t:[74,90],f:[0,90],o:[0,6],hz:1,d:16,s:.5,s1:.16,w:1},{k:'spark',t:[86,104],f:[0,20],s:.4,s1:.02}],
  fx:[[30,'zap',0,120,1],[52,'zap',0,80,1],[74,'zap',0,40,1],[88,'steel',0,20,.6],[162,'whoosh'],[176,'slow',0,0,16],[187,'gr',116,0,1.8],[187,'dust',116,6,1.4],[196,'wet',116,4,.6]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.28,-.08,.6,1.15,5.2,4.8],[72,'v',.35,.2,.4,.5,3,2.2,0,0],[92,'v',-.6,-.4,.12,.22,1.5,1.3],[112,'v',-1.05,-.75,.1,.42,3.2,2.9],[156,'v',.5,.35,.1,.2,1.5,1.3],[168,'m',.16,.02,.12,1,4.4,4.2],[238,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // turned to glass, lifted up to the light, looked at. Then she lets go
 {t:'GREEN GLASS',n:190,g:190,e:'shatter',shard:'#2fd07a',a:[[0,-190,0,'sig'],[12,-190,0,'send'],[62,-190,0,'raise'],[124,-150,0,'raise'],[158,-150,0,'spread'],[190,-150,0]],
  v:[[0,0,0,0,'daze'],[14,0,0,0,'held',1,1,'vBrace'],[46,0,0,0],[64,0,8,.01],[112,0,225,.06],[160,0,232,.1],[164,0,230,.11],[176,0,140,.2],[190,0,0,.32]],h:[],tn:[34,999,'green'],
  p:[{k:'hexring',t:[12,164],n:3,st:8,f:[0,-4],dy:-12,on:'v',hz:1,d:20,s:.2,s1:.9,w:.5},{k:'orb',t:[16,60],n:16,f:[0,0],o:[0,170],loop:1,R:[60,26],P:'h',turn:.8,s:.03,s1:.01},{k:'spark',t:[112,158],n:5,on:'v',f:[0,110],loop:1,sp:[34,70,20],s:.16,s1:.01}],
  fx:[[14,'zap',0,40,.8],[24,'zap',0,80,.8],[34,'zap',0,120,1.6],[34,'steel',0,120,.8],[66,'whoosh'],[112,'steel',0,300,.4],[128,'steel',0,300,.4],[160,'whoosh'],[172,'slow',0,0,16],[189,'gr',0,0,1.4],[190,'steel',0,40,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[12,'v',.42,.22,.6,1.2,4.2,3.6],[58,'m',-.2,.02,.5,1.9,5.6,6.2],[104,'v',.4,.2,.2,1.2,3.6,3],[134,'m',-.3,-.18,.25,2.6,6.8,6.3],[158,'m',.12,0,.5,2.1,7,6.4],[176,'v',-.2,-.1,.4,.5,4.6,4.2,0,0],[218,'a',.6,.42,.6,1.35,3.7,3.2]]}],
thunraz:[
 {t:'HAMMERED INTO THE GROUND',n:200,g:120,e:'fly',a:[[0,-120,0,'sig'],[20,-78,0,'overhead'],[38,-74,0,'slam'],[58,-74,0,'overhead'],[78,-74,0,'slam'],[98,-104,0,'idle'],[122,-92,0,'swing0'],[158,-88,0,'swing0'],[166,-80,0,'swing1'],[192,-84,0,'idle'],[200,-84,0]],
  v:[[0,0,0,0,'daze'],[22,0,0,0,'daze',1,1,'vLookUp'],[38,0,0,0,'held'],[41,0,-46,0,'held',1,1,'vClutch'],[60,0,-46,0,'held',1,1,'vLookUp'],[78,0,-46,0],[81,0,-88,0,'held',1,1,'vBrace'],[108,0,-88,0,'held',1,1,'vLookUp'],[166,0,-88,0],[172,40,30,.16,'held',1,1,'vArch'],[200,520,300,1.2]],h:[[38,168,1],[78,126,1.2,5],[167,70,2.3,0]],
  p:[{k:'bolt',t:[126,166],n:3,f:[-120,900],o:'h',L:1,s:.45},{k:'orb',t:[128,166],at:'h',f:[0,40],d:36,s:.03,s1:.13,c:'#ffd25a'},{k:'ring',t:[38,54],f:[0,6],hz:1,d:14,e:'out',s:.3,s1:1.9},{k:'ring',t:[78,94],f:[0,6],hz:1,d:14,e:'out',s:.3,s1:2.4},{k:'rock',t:[41,200],n:9,f:[0,4],R:[46,46],P:'h',s:.11},{k:'smoke',t:[168,220],n:8,st:2,f:[10,10],o:[400,240],d:40,sp:[20,20,14],s:.2,s1:.9,c:'#8a8178'}],
  fx:[[34,'whoosh'],[38,'gr',0,0,1.4],[38,'dust',0,8,1],[74,'whoosh'],[78,'gr',0,0,2],[78,'zap',0,60,1.6],[78,'dust',0,8,1.4],[128,'zap',-90,200,1.2],[156,'slow',0,0,18],[166,'whoosh'],[167,'zap',0,40,2.6],[167,'gr',10,0,2.2],[168,'boom',0,40]],
  k:[[-14,'a',.72,.55,.5,1.35,3.4,3],[18,'m',-.3,-.14,.45,1.3,4.8,4.4],[56,'v',.45,.3,.35,.95,3.4,3],[74,'m',.2,.06,.4,1.2,5.2,4.8],[100,'v',-.95,-.8,.55,.9,3,2.7],[124,'a',.6,.44,.3,1.5,3.6,3.2],[158,'m',.14,.02,.35,1.1,5.4,5.8],[178,'m',-.3,-.16,.35,1.5,6.4,7],[222,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'CAUGHT ON THE RETURN',n:216,g:160,wa:[36,124],e:'drop',a:[[0,-160,0,'sig'],[16,-160,0,'swing0'],[36,-160,0,'swing1'],[60,-160,0,'idle'],[92,-160,0,'raise'],[128,-160,0,'choke'],[182,-160,0,'choke'],[194,-172,0,'slam'],[206,-176,0,'idle'],[216,-176,0]],
  v:[[0,0,0,0,'daze'],[20,0,0,0,'daze',1,1,'vBrace'],[34,0,0,0,'daze',1,1,'vKneel'],[60,0,0,0,'daze'],[76,0,0,0,'daze',1,1,'vLookUp'],[96,0,0,0,'daze',1,1,'vClutch'],[114,0,0,0,'held',1,1,'vArch'],[128,-88,24,.03],[138,-90,30,0,'held',1,1,'held0'],[184,-90,30,0,'held',1,1,'vArch'],[196,-60,20,.18],[204,-44,0,.25],[216,-44,0,.25]],h:[[114,120,1.9,2],[204,40,.8]],
  p:[{k:'hammer',t:[36,58],f:[-140,150],o:[900,190],w:3,s:1.2,e:'in'},{k:'hammer',t:[98,114],f:[900,210],o:[14,122],w:-3.5,s:1.2,e:'in'},{k:'hammer',t:[114,125],f:[14,122],o:[-130,140],w:-1,s:1.2,e:'lin'},{k:'bolt',t:[96,124],f:[900,900],o:[0,900],L:1,s:.4},{k:'bolt',t:[142,182],n:4,f:'h',o:'v',L:1,s:.22,j:10},{k:'bolt',t:[146,182],n:2,f:[-130,900],o:'h',L:1,s:.5}],
  sk:[146,182,1],fx:[[34,'whoosh'],[46,'whoosh'],[92,'zap',-160,220,.8],[98,'whoosh'],[106,'slow',0,0,12],[114,'steel',0,122,2],[125,'steel',-140,140,1.4],[146,'zap',-90,150,2],[162,'zap',-90,150,1.8],[176,'zap',-90,150,2.2],[204,'gr',-44,0,1.2],[204,'dust',-44,6,1]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[26,'m',.25,.05,.6,1.25,5.6,5.6],[54,'v',-.4,-.55,.9,1.35,3.4,3],[88,'a',.5,.36,.35,1.55,3.6,3.2],[102,'v',-.75,-.6,.8,1.3,4.2,3.6],[118,'m',.15,0,.6,1.35,5,4.4],[140,'m',-.5,-.34,1.25,1.6,3.1,2.7],[166,'m',.3,.15,.5,1.4,4.8,4.6],[194,'m',-.2,-.08,.5,.9,5,4.8],[238,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // the hammer goes up and the bolts come down, one bar of the cage at a time. They run for the gap, twice. Then the cage closes
 {t:'CAGE OF LIGHTNING',n:214,g:260,wa:[24,172],e:'gib',a:[[0,-260,0,'sig'],[14,-260,0,'swing0'],[24,-260,0,'raise'],[92,-260,0,'raise'],[150,-260,0,'raise'],[172,-260,0,'raise'],[182,-260,0,'slam'],[214,-260,0]],
  v:[[0,0,0,0,'daze'],[30,0,0,0,'daze',1,1,'vLookUp'],[80,0,0,0,'daze',1,1,'vClutch'],[94,74,0,0,'hurt'],[102,40,0,0,'daze',1,1,'vClutch'],[118,-74,0,0,'hurt'],[126,-30,0,0,'daze',1,1,'vClutch'],[142,0,0,0,'daze',1,1,'vKneel'],[164,0,0,0,'daze',1,1,'vPlead'],[182,0,20,0,'held',1,1,'vArch'],[214,0,80,0]],h:[[94,115,.6],[118,115,.7],[183,125,1.6,1]],
  p:[{k:'hammer',t:[24,40],f:[-255,215],o:[-255,1100],w:3,s:1.2,e:'out'},{k:'hammer',t:[156,172],f:[-255,1100],o:[-255,215],w:3,s:1.2,e:'in'},{k:'bolt',t:[36,164],n:8,st:6,f:[0,900],o:[0,0],L:1,R:[125,125],P:'h',s:.5},{k:'bolt',t:[164,182],n:8,f:[0,900],o:[0,0],L:1,R:[125,34],P:'h',s:.6},{k:'bolt',t:[182,214],n:8,f:[0,900],o:'v',L:1,R:[60,60],P:'h',s:.7},{k:'ring',t:[80,182],n:3,st:8,f:[0,4],d:24,loop:1,hz:1,s:1.18,s1:1.3},{k:'ring',t:[182,214],n:4,st:6,f:[0,4],d:20,hz:1,e:'out',s:.3,s1:2.4}],
  sk:[183,214,1],fx:[[24,'whoosh'],...[0,1,2,3,4,5,6,7].flatMap(i=>{const th=(i+.5)/8*Math.PI*2,x=Math.round(Math.cos(th)*125);return[[36+i*6,'zap',x,30,.9],[36+i*6,'gr',x,0,.5]]}),[94,'zap',90,115,2],[118,'zap',-90,115,2],[156,'whoosh'],[164,'zap',0,30,1.6],[176,'slow',0,0,22],[182,'zap',0,120,3],[182,'gr',0,0,2.4],[196,'zap',0,130,2.2],[213,'nova',0,140,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[24,'a',.5,.4,.25,1.6,4,4.6],[40,'v',.3,.05,1.5,1.2,6,5.4],[88,'v',-.35,-.2,.8,1.25,5,4.5],[116,'v',.3,.2,.6,1.2,4.8,4.4],[140,'v',-.1,.05,2.2,.8,4.6,4],[160,'m',.18,.04,.6,1.6,6.4,6],[182,'v',.35,.1,.5,1.6,5,4.6],[236,'a',.6,.42,.6,1.35,3.7,3.2]]}],
kestrel:[
 {t:'POINT BLANK',n:196,g:170,e:'fly',a:[[0,-170,0,'sig'],[18,-170,0,'webR'],[44,-170,0,'webL'],[62,-170,0,'idle'],[92,-72,0,'choke'],[104,-66,0,'choke'],[158,-66,0,'send'],[176,-104,0,'send'],[196,-108,0]],
  v:[[0,0,0,0,'daze'],[24,6,0,0,'hurt'],[36,6,0,0,'daze',1,1,'vClutch'],[50,12,0,0,'hurt'],[60,12,0,0,'daze',1,1,'vKneel'],[84,8,0,0,'daze',1,1,'vPlead'],[100,4,0,0,'held',1,1,'held0'],[116,0,22,0],[140,0,24,0,'held',1,1,'vBrace'],[158,0,24,0,'held',1,1,'vArch'],[166,50,50,.06],[196,430,130,.5]],h:[[24,44,.8],[50,138,.9,4],[158,125,2.4,1]],
  p:[{k:'beam',t:[22,30],f:'h',o:[6,46],L:1,s:.1,s1:.02},{k:'beam',t:[48,56],f:'l',o:[12,140],L:1,s:.1,s1:.02},{k:'orb',t:[108,158],at:'h',f:[4,0],d:50,s:.02,s1:.2},{k:'ring',t:[108,156],n:6,st:8,at:'h',f:[6,0],d:16,s:.9,s1:.04},{k:'beam',t:[158,178],f:[-30,132],o:[900,160],L:1,s:.55,s1:.04},{k:'ring',t:[158,184],n:4,st:3,f:[20,132],o:[420,146],d:18,s:.2,s1:.9},{k:'smoke',t:[162,220],n:9,st:2,f:[20,130],o:[60,240],d:46,sp:[40,30,20],s:.15,s1:.9,c:'#8d8b88'}],
  fx:[[22,'zap',-120,130,1],[48,'zap',-120,130,1],[70,'steel',-140,40,.5],[108,'crackle',-40,130],[124,'crackle',-40,130],[140,'zap',-40,130,.6],[146,'slow',0,0,18],[158,'zap',0,130,3],[158,'boom',0,130],[159,'dust',0,20,1.2]],
  k:[[-14,'a',-.5,-.35,1.3,1.5,2.7,2.3],[16,'m',.28,.12,.6,1.25,5.6,5.2],[56,'v',-.9,-.7,.6,.95,3.3,3],[88,'m',.3,.16,.7,1.35,4.4,3.9],[112,'m',-.55,-.4,1.25,1.5,2.9,2.4],[142,'v',.5,.36,1,1.35,2.8,2.5],[156,'m',.12,0,.6,1.35,5.2,6],[184,'a',.6,.46,.5,1.4,3.6,3.3],[218,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'DROPPED FROM THE SKY',n:222,g:120,e:'crush',a:[[0,-120,0,'sig'],[18,-44,0,'choke'],[36,-44,0,'choke'],[88,-44,820,'choke'],[122,-44,820,'choke'],[126,-52,822,'send'],[150,-110,700,'overhead'],[176,-160,0,'pound'],[200,-160,0,'idle'],[222,-160,0]],
  v:[[0,0,0,0,'daze'],[18,0,0,0,'held',1,1,'held0'],[36,0,6,0],[88,0,820,0,'held',1,1,'vBrace'],[106,0,820,0,'held',1,1,'hung'],[124,0,820,0,'held',1,1,'vBrace'],[132,0,800,.04],[160,0,30,.62],[164,0,0,.25,'held',.45],[222,0,0,.25,'held',.45]],h:[[162,30,2.5,0]],
  p:[{k:'flame',t:[24,150],n:10,st:1,f:[-44,-6],o:[-44,-120],on:'a',d:8,loop:1,sp:[16,8,10],s:.32,s1:.1,c:'#7fd8ff'},{k:'smoke',t:[30,96],n:12,st:3,f:[-30,20],o:[-30,40],d:50,sp:[120,20,40],s:.2,s1:1.2,c:'#a09a92'},{k:'ring',t:[162,196],n:3,st:6,f:[0,6],hz:1,d:24,e:'out',s:.4,s1:3.4}],
  fx:[[24,'gr',-40,0,.9],[24,'dust',-40,8,1.4],[36,'whoosh'],[60,'whoosh'],[126,'steel',0,860,.5],[134,'whoosh'],[148,'whoosh'],[154,'slow',0,0,8],[162,'gr',0,0,3],[162,'dust',0,20,3],[162,'boom',0,20,2],[178,'gr',-160,0,1.2],[178,'dust',-160,8,.8]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[22,'m',-.3,-.15,.4,1.3,4.6,5],[44,'a',.4,.2,-.9,1,4.4,4.8],[84,'a',-.55,-.4,-.7,1.35,3.2,2.8],[110,'v',.5,.35,-.6,1.3,3,2.7],[128,'v',.2,.05,-1.2,.9,5,6.4],[150,'v',-.1,0,.4,1.6,7,6.6,0,0],[176,'m',.35,.22,.5,1,5.8,5.4],[244,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // seven rockets land and the eighth is held back: a silence, then it drifts in while Kestrel is already walking away
 {t:'EIGHT LOCKS',n:232,g:250,e:'gib',back:178,a:[[0,-250,0,'coreBrace'],[36,-250,0,'fists'],[48,-262,175,'spread'],[58,-262,180,'send'],[108,-262,180,'spread'],[136,-262,0,'idle'],[142,-262,0,'volt'],[158,-262,0,'send'],[176,-262,0,'idle'],[232,-268,0]],
  v:[[0,0,0,0,'daze'],[22,0,0,0,'daze',1,1,'vLookUp'],[72,0,0,0,'hurt'],[80,-16,0,0,'hurt'],[88,14,0,0,'hurt'],[96,-6,0,0,'hurt'],[106,16,0,0,'daze',1,1,'vClutch'],[124,16,0,0,'daze',1,1,'vKneel'],[206,16,0,0,'daze',1,1,'vPlead'],[232,16,0,0]],h:[[72,130,1],[80,60,.9],[88,120,1],[98,100,1.4,1]],
  p:[{k:'ring',t:[12,66],n:3,st:7,f:[0,115],d:12,s:1.7,s1:.42,w:.4,c:'#ff3a2a'},{k:'ring',t:[12,66],f:[0,115],d:12,s:2.2,s1:.62,w:-.3,c:'#ff3a2a'},{k:'flame',t:[37,136],n:8,st:1,f:[-250,-12],o:[-250,-80],on:'a',d:8,loop:1,sp:[14,8,10],s:.3,s1:.1,c:'#7fd8ff'},
   ...[0,1,2,3,4,5,6].map(i=>({k:'missile',t:[59+i*4,72+i*4],f:[-225,310,(i-3)*34],o:[(i%3-1)*26,60+i*37%90,(i-3)*7],arc:30+i%3*34,d:13,r:-.37,s:.95,e:'lin'})),...[0,1,2,3,4,5,6].map(i=>({k:'smoke',t:[60+i*4,92+i*4],f:[-190+i*18,300-i*16,(i-3)*30],o:[-150+i*22,310-i*10,(i-3)*34],d:30,s:.12,s1:.5,c:'#8b9096'})),
   {k:'missile',t:[162,232],f:[-215,130],o:[-14,112],d:70,r:-.25,w:0,s:1.25,e:'in'},{k:'smoke',t:[164,232],n:9,st:6,f:[-205,128],o:[-190,150],d:40,sp:[20,8,14],s:.1,s1:.5,c:'#8b9096'},{k:'ring',t:[150,232],f:[16,100],d:60,s:1.5,s1:.4,w:.25,c:'#ff3a2a'}],
  fx:[[12,'zap',0,115,.3],[19,'zap',0,115,.3],[26,'zap',0,115,.3],[37,'ex',-250,10,.5],...[0,1,2,3,4,5,6].map(i=>[72+i*4,'ex',(i%3-1)*30,60+i*37%90,.55]),[59,'whoosh'],[71,'whoosh'],[100,'gr',10,0,1.4],[136,'dust',-262,6,1.2],[150,'zap',16,100,.3],[162,'whoosh'],[216,'slow',0,0,26],[230,'ex',16,90,3.2],[230,'gr',16,0,2.2]],
  k:[[-14,'a',.8,.6,1.45,1.55,1.9,1.55],[14,'v',-.5,-.25,.9,1.15,3.6,3.1],[36,'a',.55,.75,.4,1.3,4.6,4.2,.3,.45],[57,'m',.95,.8,2.1,1.5,5.6,5.2],[70,'v',-.35,-.1,.7,1.1,4,3.6],[108,'v',.55,.45,.45,.8,3.3,2.7],[146,'a',.75,.65,1.1,1.35,2.6,2.3],[164,'m',.05,-.1,.9,1.05,4.6,4],[196,'a',-.8,-.72,1,1.2,3.3,3,.5],[262,'a',-.5,-.3,.7,1.3,3.7,3.2]]}],
mohan:[
 // two straight blows, the knee, and they are down. He takes his time, the sun finds the shield, and it comes down edge first
 {t:'EDGE OF THE SHIELD',n:190,g:90,e:'drop',a:[[0,-90,0,'sig'],[18,-80,0,'light'],[32,-78,0,'light2'],[50,-84,0,'bheavy'],[74,-160,0,'idle'],[96,-160,0,'fists'],[116,-150,0,'fists'],[128,-70,150,'fists'],[138,-52,0,'pound'],[162,-52,0,'pound'],[176,-130,0,'idle'],[190,-136,0]],
  v:[[0,0,0,0,'daze'],[18,4,0,0,'hurt'],[32,10,0,0,'hurt'],[50,16,0,0,'held'],[62,18,0,0,'daze',1,1,'vKneel'],[92,18,0,0,'daze',1,1,'vPlead'],[138,18,0,0,'held',1,1,'vPlead'],[143,24,0,.25,'held'],[190,24,0,.25]],h:[[18,132,.8],[32,140,.9],[50,46,1.3,3],[139,60,2.5,1]],
  p:[{k:'beam',t:[94,138],f:[-120,1100],o:[-120,190],L:1,s:.02,s1:.32,c:'#ffd45a'},{k:'spark',t:[100,136],at:'l',f:[0,10,6],d:20,s:.02,s1:.4,c:'#ffd45a'},{k:'ring',t:[139,172],n:3,st:5,f:[20,5],hz:1,d:18,e:'out',s:.2,s1:2.3,c:'#ffd45a'}],
  fx:[[18,'steel',0,132,.8],[32,'steel',0,140,.9],[50,'steel',10,50,1.2],[62,'dust',18,8,1],[96,'zap',-120,200,.8],[118,'whoosh'],[126,'slow',0,0,20],[139,'steel',20,50,2],[139,'gr',20,0,2.4],[139,'dust',20,14,2.4],[139,'boom',20,20,2],[140,'blood',20,50,1.6]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[12,'m',-.35,-.15,.95,1.3,4.2,3.6],[46,'v',.5,.35,.3,.75,3.2,2.8],[72,'m',.25,.08,.6,1.15,5,4.6],[94,'a',.6,.45,.25,1.75,3.4,3],[122,'v',-.4,-.25,1.5,.95,3.9,3.4],[136,'m',.2,.05,.5,.95,4.6,5],[172,'a',.6,.42,.6,1.3,3.6,3.1]]},
 {t:'FIVE-WAY RICOCHET',n:206,g:230,sh:[22,166],e:'drop',a:[[0,-230,0,'sig'],[10,-230,0,'sWind'],[22,-230,0,'sThrow'],[44,-230,0,'idle'],[128,-230,0,'idle'],[150,-230,0,'sWait'],[166,-230,0,'sCatch'],[190,-230,0,'idle'],[206,-230,0]],
  v:[[0,0,0,0,'daze'],[31,0,0,0,'hurt'],[49,-6,0,0,'hurt'],[67,6,0,0,'hurt'],[85,0,0,0,'hurt'],[108,4,0,0,'held',1,1,'vArch'],[118,4,0,0,'daze',1,1,'vClutch'],[150,4,0,0,'daze',1,1,'vKneel'],[178,4,0,0,'held',1,1,'vArch'],[194,34,0,.25],[206,34,0,.25]],h:[[31,130,.8],[49,60,.8],[67,150,.9,7],[85,100,.9],[108,128,1.9,3]],
  p:[...[[22,40,-220,130,330,130],[40,58,330,130,-340,50],[58,76,-340,50,300,240],[76,95,300,240,-320,20],[95,122,-320,20,360,220],[122,166,360,220,-215,140]].map(([a,b,x,y,X,Y],i)=>({k:'shield',t:[a,b],f:[x,y],o:[X,Y],s:1.1,w:4,e:i===5?'io':'lin',arc:i===5?160:0})),...[[31,130],[49,90],[67,146],[85,130],[108,128]].map(([t,y])=>({k:'spark',t:[t,t+14],f:[0,y],s:.6,s1:.03,c:'#ffd45a'}))],
  fx:[[22,'whoosh'],[31,'steel',0,130],[40,'steel',330,130],[49,'steel',0,90],[58,'steel',-340,50],[67,'steel',0,150],[76,'steel',300,240],[85,'steel',0,130],[95,'steel',-320,20],[100,'slow',0,0,12],[108,'steel',0,128,2.2],[122,'steel',360,220],[140,'whoosh'],[166,'steel',-215,140,1],[194,'dust',34,6,.9]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[18,'m',-.2,.1,.7,1.3,6.2,6],[62,'v',.42,.2,.4,1.4,4.2,3.8],[92,'m',.12,-.06,.5,1.4,6,5.6],[114,'v',-.42,-.3,.9,1.3,3,2.7],[136,'a',.55,.4,.5,1.45,3.4,3],[170,'m',.25,.12,.6,1.1,6.2,5.8],[228,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'GONE INTO THE LIGHT',n:206,g:210,e:'light',a:[[0,-210,0,'sig'],[18,-210,0,'raise'],[66,-210,0,'sCatch'],[160,-210,0,'sCatch'],[176,-210,0,'idle'],[206,-210,0]],
  v:[[0,0,0,0,'daze'],[30,0,0,0,'daze',1,1,'vLookUp'],[70,10,0,0,'hurt'],[82,10,0,0,'daze',1,1,'vBrace'],[104,14,0,0,'daze',1,1,'vClutch'],[120,8,0,0,'held',1,1,'vArch'],[156,0,150,.04],[190,0,300,.08],[206,0,380,.1]],h:[],tn:[126,206,'light'],
  p:[{k:'beam',t:[24,160],f:[-210,1100],o:'l',L:1,s:.03,s1:.3,c:'#ffd45a'},{k:'orb',t:[30,164],at:'l',f:[0,6,6],d:60,s:.02,s1:.12,c:'#ffd45a'},{k:'beam',t:[68,164],f:'l',o:'v',L:1,s:.04,s1:.34,c:'#ffd45a'},{k:'beam',t:[118,214],f:[0,-10],o:[0,1100],L:1,s:.1,s1:.6,c:'#ffe9a8'},{k:'ring',t:[118,206],n:5,st:8,f:[0,0],o:[0,560],d:40,loop:1,hz:1,s:.9,c:'#ffd45a'},{k:'orb',t:[128,210],n:18,f:[0,40],o:[0,420],loop:1,d:44,on:'v',sp:[50,40,40],s:.03,s1:.005,c:'#ffe9a8'}],
  fx:[[24,'zap',-210,220,.8],[46,'steel',-200,170,.6],[68,'zap',0,120,1.8],[88,'crackle',0,120],[104,'crackle',0,120],[118,'nova',0,60,1],[126,'steel',0,150,1],[156,'zap',0,250,1.4],[188,'slow',0,0,16]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[20,'a',.45,.28,.2,1.9,3.8,3.4],[62,'m',-.3,-.12,.6,1.25,5.8,5.4],[92,'v',.55,.38,.8,1.35,3.2,2.8],[116,'m',.14,0,.35,1.8,6.4,7],[150,'v',-.3,-.16,.1,1.4,4.4,4],[176,'a',.9,.75,.5,1.5,3.6,3.2],[228,'a',.6,.42,.6,1.35,3.7,3.2]]}],
brakka:[
 // he winds up for so long that they have time to be afraid. A while later a star lights up
 {t:'PUNCHED INTO ORBIT',n:200,g:120,e:'up',a:[[0,-120,0,'sig'],[16,-120,0,'fists'],[44,-120,0,'coreBrace'],[84,-76,0,'bheavy'],[116,-90,0,'idle'],[132,-90,0,'vLookUp'],[200,-90,0]],
  v:[[0,0,0,0,'daze'],[26,0,0,0,'daze',1,1,'vLookUp'],[56,0,0,0,'daze',1,1,'vBrace'],[84,0,0,0,'held',1,1,'vArch'],[90,14,240,.3],[102,40,900,1.3],[130,80,2200,3],[200,90,3000,4]],h:[[84,150,2.6,5]],
  p:[{k:'rock',t:[18,84],n:20,f:[-120,-4],o:[-120,150],R:[70,95],P:'h',turn:.35,loop:1,sp:[10,40,10],s:.05,s1:.09},{k:'ring',t:[84,112],n:4,st:5,f:[0,30],o:[0,300],dy:90,hz:1,d:20,e:'out',s:.3,s1:1.7},{k:'smoke',t:[86,150],n:12,st:2,f:[10,20],o:[44,1000],d:46,sp:[16,30,16],s:.3,s1:1.2,c:'#8f8a84'},{k:'spark',t:[152,190],f:[-60,640],d:10,s:.02,s1:.75,w:.35}],
  fx:[[16,'roar',-120,120],[18,'gr',-120,0,.9],[34,'gr',-120,0,1.2],[50,'gr',-120,0,1.5],[50,'dust',-120,10,1.4],[68,'whoosh'],[78,'slow',0,0,12],[84,'gr',0,0,2.8],[84,'boom',0,140,3],[85,'dust',0,20,3],[96,'whoosh'],[153,'steel',-60,500,.6],[153,'zap',-60,500,.4]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'a',.5,.3,.2,1.5,3.4,2.7],[48,'v',-.35,-.2,.7,1.35,4,3.3],[76,'m',.15,0,.4,1.4,5,5.8],[96,'v',.3,.1,-1.4,.7,4.8,7],[122,'a',.55,.42,.3,1.7,3.6,3.2],[148,'a',.1,.06,.5,4.6,8.6,8.2],[188,'a',.6,.45,.6,1.4,4,3.4]]},
 {t:'STOMPED FLAT',n:196,g:120,e:'flat',a:[[0,-120,0,'gbGather'],[18,-120,0,'gbRoar'],[44,-86,0,'fheavy'],[66,-96,0,'idle'],[84,-104,0,'gbLoad'],[104,-60,420,'gbLeap'],[118,-20,560,'gbCock'],[138,-6,560,'gbCock'],[150,0,16,'gbHit'],[182,0,16,'gbHit'],[196,0,16]],
  v:[[0,0,0,0,'daze'],[20,8,0,0,'daze',1,1,'vBrace'],[44,8,0,0,'held'],[54,14,40,.17],[64,10,0,.25,'held'],[150,0,0,.25],[153,0,0,.25,'held',.3],[196,0,0,.25,'held',.3]],h:[[44,120,1.1],[64,30,.6],[151,20,2.6,1]],
  p:[{k:'ring',t:[151,190],n:4,st:5,f:[0,6],hz:1,d:24,e:'out',s:.5,s1:4.4},{k:'smoke',t:[151,230],n:14,st:1,f:[0,10],o:[0,90],d:52,R:[20,190],P:'h',s:.3,s1:1.5,c:'#8a837a'}],
  fx:[[2,'roar',-120,120],[18,'dust',-120,8,1.2],[64,'dust',10,6,.8],[88,'gr',-104,0,1.3],[92,'whoosh'],[124,'slow',0,0,16],[142,'whoosh'],[151,'gr',0,0,3.2],[151,'dust',0,14,3],[151,'boom',0,20,3],[176,'crackle',0,20],[184,'dust',0,8,.8]],
  k:[[-14,'a',.6,.4,.25,1.5,3.6,3],[40,'m',-.28,-.1,.5,1.15,5,4.6],[62,'v',.45,.3,.85,.4,3.9,3.6],[84,'a',.35,.2,.3,1.4,4.6,5,0,.45],[112,'a',-.9,-.7,-.7,1,4,3.6],[142,'m',.12,0,.35,1.7,7,6.2],[168,'a',.55,.4,.35,1.2,4.2,3.8],[218,'a',.6,.42,.6,1.35,3.9,3.4]]},
 {t:'RAG DOLL',n:216,g:80,e:'drop',a:[[0,-80,0,'sig'],[14,-72,0,'choke'],[36,-72,0,'overhead'],[48,-72,0,'pound'],[62,-72,0,'overhead'],[74,-72,0,'pound'],[88,-72,0,'overhead'],[100,-72,0,'pound'],[122,-72,0,'choke'],[158,-72,0,'choke'],[176,-72,0,'overhead'],[190,-72,0,'pound'],[206,-78,0,'idle'],[216,-80,0]],
  v:[[0,0,0,0,'daze'],[14,-4,0,0,'held',1,1,'held0'],[26,-20,40,0],[38,-72,240,0,'held',1,1,'limp'],[48,70,0,.25],[62,-72,250,0,'held',1,1,'limp'],[74,-214,0,-.25],[88,-72,250,0,'held',1,1,'limp'],[100,74,0,.25],[122,-6,34,0,'held',1,1,'limp'],[158,-6,34,0,'held',1,1,'limp'],[176,-72,280,0,'held',1,1,'vArch'],[190,78,0,.25],[216,84,0,.25]],h:[[48,30,1],[74,30,1,4],[100,30,1.2],[190,30,2.4,2]],
  p:[{k:'smoke',t:[48,110],n:8,st:3,f:[60,6],o:[90,60],d:40,sp:[90,20,30],s:.2,s1:.9,c:'#8a837a'}],
  fx:[[34,'whoosh'],[48,'gr',70,0,1.2],[60,'whoosh'],[74,'gr',-214,0,1.5],[86,'whoosh'],[100,'gr',74,0,1.8],[100,'dust',74,10,1.4],[128,'crackle',0,100,.3],[170,'roar',-72,150],[180,'slow',0,0,14],[190,'gr',78,0,3],[190,'dust',78,14,2.4],[190,'boom',78,20,2]],
  k:[[-14,'a',-.5,-.35,1.2,1.5,2.9,2.5],[24,'m',.24,-.04,.6,1.6,5.8,5.6],[70,'m',-.22,-.08,.35,1.3,6.4,6],[104,'v',.4,.26,.8,.5,3.6,3.3],[122,'m',-.6,-.4,1.1,1.5,3.2,2.7],[162,'a',.35,.22,.2,2,4.6,4.4],[186,'m',.2,.06,.4,1.1,6.4,5.8],[238,'a',.6,.42,.6,1.35,3.9,3.4]]}],
skein:[
 {t:'SQUEEZED DRY',n:206,g:190,e:'gib',a:[[0,-190,0,'sig'],[18,-190,0,'webR'],[36,-190,0,'webL'],[56,-190,0,'yank0'],[70,-190,0,'yank2'],[90,-176,0,'idle'],[112,-84,0,'idle'],[122,-84,0,'light'],[142,-112,0,'raise'],[156,-112,0,'pound'],[166,-112,0,'raise'],[178,-112,0,'pound'],[186,-112,0,'overhead'],[200,-112,0,'pound'],[206,-112,0]],
  v:[[0,0,0,0,'daze'],[24,0,0,0,'hurt'],[38,0,0,0,'daze',1,1,'vBrace'],[50,0,0,0,'held',1,1,'vClutch'],[70,-12,0,-.03,'held'],[80,0,14,0,'held'],[122,6,14,.02],[132,0,14,0],[158,0,34,0,'held',1.06,.9],[180,0,36,0,'held',1.14,.78],[202,0,36,0,'held',1.32,.52],[206,0,36,0]],h:[[24,124,.6],[122,130,.5],[157,120,.9,1],[179,100,1],[201,100,1.5]],
  p:[{k:'rope',t:[20,206],f:'h',o:'v',L:1,s:.012,j:3},{k:'rope',t:[38,206],f:'l',o:'v',L:1,s:.012,j:3},{k:'rope',t:[28,64],n:7,st:5,f:[0,60],on:'v',L:2,P:'h',R:[6,36],s:.012,turn:2},{k:'cocoon',t:[46,206],f:[0,95],on:'v',s:[.16,.16,.16],s1:[.46,1.02,.46],d:44,wy:2.4}],
  fx:[[20,'whoosh'],[38,'whoosh'],[56,'whoosh'],[72,'whoosh'],[122,'land'],[157,'bone',0,120],[179,'bone',0,110],[180,'wet',0,60,.9],[190,'slow',0,0,12],[201,'bone',0,100],[201,'wet',0,90,1.6]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.3,-.12,.6,1.25,5.6,5.2],[48,'v',.45,.1,.7,1.15,3.8,3.2],[86,'m',.25,.05,.5,1.2,5.6,4.6],[118,'m',-.7,-.55,1,1.35,3.4,3.1],[140,'a',.6,.46,.4,1.5,3.4,3.1],[160,'v',-.3,-.18,.7,1.2,3.6,3.3],[188,'m',.12,0,.5,1.25,4.8,5.2],[228,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // a line round the ankle, a pull, and they hang there swinging. She walks up and pulls once more
 {t:'HUNG OUT TO DRY',n:194,g:90,e:'hang',a:[[0,-90,0,'sig'],[18,-82,0,'fheavy'],[42,-190,0,'webR'],[64,-196,0,'yank2'],[92,-190,0,'idle'],[124,-104,0,'idle'],[138,-104,0,'webL'],[150,-124,0,'yank2'],[176,-136,0,'idle'],[194,-136,0]],
  v:[[0,0,0,0,'daze'],[18,6,0,0,'held'],[30,30,26,.3],[42,36,4,.4],[62,30,6,.42],[74,16,216,.5],[88,64,206,.45],[106,-22,206,.55],[124,46,206,.47],[138,10,206,.51],[148,20,176,.5],[153,20,216,.5],[166,34,206,.48],[180,8,206,.52],[194,18,206,.5]],h:[[18,120,1.1],[150,250,1.4,10]],
  p:[{k:'web',t:[42,66],n:2,f:'h',o:'f',L:1,s:.03,j:3},{k:'rope',t:[44,999],n:2,f:[20,1200],o:'f',L:1,s:.028,j:3},{k:'web',t:[136,152],f:'l',o:'vh',L:1,s:.025,j:2}],
  fx:[[18,'whoosh'],[36,'dust',36,8,1.2],[42,'whoosh'],[64,'whoosh'],[74,'bone',16,230,.6],[92,'steel',20,300,.3],[108,'steel',20,300,.3],[138,'whoosh'],[142,'slow',0,0,14],[150,'bone',20,240,2],[151,'blood',20,230,1]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[12,'m',-.35,-.15,.9,1.2,4.2,3.6],[40,'a',.6,.45,.7,1.4,3.6,3.2],[60,'m',.22,.05,.6,2.2,6.8,7.4],[92,'v',.4,.15,.1,1,5.8,5.2],[122,'m',-.3,-.12,.9,2.1,6.2,5.6],[146,'v',.3,.18,.2,.9,4.9,4.4],[172,'m',.4,.28,.5,2.1,6.8,6.4],[214,'m',.5,.32,.55,.8,4.8,4.3]]},
 {t:'CAUGHT IN THE WIRES',n:210,g:220,e:'gib',a:[[0,-220,0,'sig'],[16,-220,0,'spread'],[58,-220,0,'idle'],[110,-220,0,'send'],[126,-220,0,'yank0'],[150,-220,0,'spread'],[178,-220,0,'overhead'],[190,-220,0,'pound'],[210,-220,0]],
  v:[[0,0,0,0,'daze'],[30,0,0,0,'daze',1,1,'vLookUp'],[56,34,0,0,'hurt'],[68,20,0,0,'daze',1,1,'vClutch'],[84,-34,0,0,'hurt'],[96,-10,0,0,'daze',1,1,'vBrace'],[126,0,0,0,'daze',1,1,'vLookUp'],[152,0,0,0,'held',1,1,'vArch'],[176,0,62,.03],[210,0,64,.02]],h:[[56,130,.7],[84,90,.7],[154,120,.6],[192,120,1.4,11]],
  p:[{k:'line',t:[18,214],n:14,st:3,f:[0,120],d:7,R:[0,0],P:'v',s:[.008,9,.008],sp:[90,80,50],spin:1},{k:'line',t:[150,214],n:12,st:1,f:[0,120],on:'v',d:8,R:[0,0],P:'v',s:[.008,9,.008],sp:[14,64,12],spin:1},{k:'spark',t:[56,70],f:[38,130],s:.4,s1:.02},{k:'spark',t:[84,98],f:[-38,90],s:.4,s1:.02},{k:'spark',t:[112,150],n:5,st:5,f:[-160,130],o:[40,130],d:20,s:.16,s1:.02},{k:'slash',t:[191,214],n:6,st:2,f:[0,60],on:'v',dy:24,r:.16,fan:.13,s:1.5}],
  fx:[[18,'steel',-60,140,.4],[27,'steel',60,100,.4],[36,'steel',-30,160,.4],[45,'steel',40,120,.4],[57,'blood',36,130,.8],[57,'steel',36,130,.6],[85,'blood',-36,90,.8],[85,'steel',-36,90,.6],[112,'steel',-160,130,.6],[118,'steel',-60,130,.4],[150,'whoosh'],[180,'slow',0,0,16],[191,'steel',0,180,2.2],[196,'steel',0,180,1.2]],
  k:[[-14,'a',.6,.42,1.1,1.5,2.7,2.3],[14,'m',-.3,-.14,.6,1.3,6.4,6],[48,'v',.4,.24,1,1.35,3.3,3],[80,'v',-.45,-.3,.7,1.2,3.6,3.2],[106,'a',-.5,-.36,1.3,1.4,2.6,2.3],[122,'v',.2,.08,1.35,1.5,2.7,2.3],[146,'m',.25,.1,.4,1.5,6,5.6],[176,'v',-.16,0,.5,1.2,4,4.6],[232,'a',.6,.42,.6,1.35,3.7,3.2]]}],
abra:[
 // five chimes. With every one of them the loser is years older; he has turned away before the last
 {t:'OUT OF TIME',n:206,g:190,e:'dust',back:178,a:[[0,-190,0,'sig'],[12,-190,0,'raise'],[50,-190,0,'sWait'],[88,-190,0,'idle'],[120,-190,0,'corePress'],[176,-190,0,'idle'],[206,-200,0]],
  v:[[0,0,0,0,'daze'],[22,0,0,0,'daze',1,1,'vLookUp'],[58,0,0,0,'hurt'],[66,0,0,0,'daze',1,.99,'vClutch'],[96,0,0,0,'daze',1,.97,'vClutch'],[124,0,0,0,'daze',1,.95,'vKneel'],[156,0,0,0,'daze',1,.93,'vPlead'],[206,0,0,0,'daze',1,.92]],h:[],
  p:[{k:'clock',t:[14,228],f:[0,170,-90],d:26,s:.1,s1:2},{k:'hand',t:[34,188],f:[0,170,-80],s:[1.35,1.55,1],w:1.9},{k:'hand',t:[34,188],f:[0,170,-78],s:[1.75,1,1],w:.32},{k:'hand',t:[188,228],f:[0,170,-80],s:[1.35,1.55,1]},{k:'hand',t:[188,228],f:[0,170,-78],s:[1.75,1,1]},{k:'ring',t:[58,214],n:5,st:32,f:[0,170,-86],d:26,s:1.9,s1:3.4,e:'out'},{k:'orb',t:[94,206],n:20,f:[0,118],o:[0,2],loop:1,sp:[26,30,18],s:.016,s1:.01,e:'in',c:'#e0b060'}],
  tn:[92,999,'ash'],fx:[[12,'whoosh'],[40,'steel',0,170,.5],...[0,1,2,3,4].flatMap(i=>[[58+i*32,'drum',0,170],[58+i*32,'zap',0,170,.4+i*.18],[59+i*32,'steel',0,170,.6]]),[92,'dust',0,110,.7],[124,'dust',0,60,1],[156,'dust',0,60,1.2],[180,'slow',0,0,20],[203,'gr',0,0,1],[204,'dust',0,60,3]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.22,.02,.7,1.75,5.8,5.4],[56,'v',.42,.24,1,1.3,4.1,3.5],[88,'a',.75,.55,.9,1.4,3.2,2.8],[120,'v',-.45,-.22,.55,.95,3.9,3.3],[153,'v',.3,.1,1.2,1.1,3.4,2.9],[186,'m',.1,-.06,.5,1.7,6.2,6.6],[229,'a',.6,.42,.6,1.3,3.7,3.2]]},
 {t:'REWOUND AND REPLAYED',n:222,g:110,e:'fly',a:[[0,-110,0,'sig'],[20,-82,0,'fheavy'],[42,-96,0,'idle'],[54,-96,0,'send'],[84,-82,0,'fheavy'],[106,-96,0,'idle'],[118,-96,0,'send'],[146,-96,0,'idle'],[160,-60,0,'choke'],[180,-90,0,'cock'],[196,-82,0,'bheavy'],[222,-96,0,'idle']],
  v:[[0,0,0,0,'daze'],[20,0,0,0,'held'],[42,190,64,.2],[54,196,58,.21],[72,0,0,0,'daze',1,1,'vLookUp'],[84,0,0,0,'held',1,1,'vBrace'],[106,210,84,.22],[118,216,78,.23],[136,0,0,0,'daze',1,1,'vClutch'],[158,0,0,0,'held',1,1,'held0'],[176,0,14,0,'held',1,1,'vPlead'],[196,0,10,0,'held',1,1,'vArch'],[222,430,150,.75]],h:[[20,130,1],[84,130,1.1,5],[196,140,2.4,0]],
  p:[{k:'clock',t:[50,74],f:[100,140,-80],s:1.2},{k:'hand',t:[50,74],f:[100,140,-70],s:1.1,w:-4},{k:'hand',t:[50,74],f:[100,140,-70],s:.75,w:-.6},{k:'clock',t:[114,138],f:[100,140,-80],s:1.5},{k:'hand',t:[114,138],f:[100,140,-70],s:1.35,w:-5},{k:'hand',t:[114,138],f:[100,140,-70],s:.9,w:-.8},{k:'clock',t:[158,240],f:[20,150,-90],d:14,e:'out',s:.2,s1:1.9},{k:'hand',t:[160,196],f:[20,150,-80],s:1.7,w:.7},{k:'hand',t:[196,240],f:[20,150,-80],s:1.7,w:.02},{k:'wing',t:[50,140],n:12,st:3,f:[100,60],o:[100,260],d:50,loop:1,R:[90,150],P:'h',turn:-.4,s:.12,flap:1}],
  fx:[[50,'zap',100,120,.9],[56,'ui'],[62,'ui'],[68,'ui'],[72,'whoosh'],[114,'zap',100,120,.9],[120,'ui'],[126,'ui'],[132,'ui'],[136,'whoosh'],[164,'ui'],[172,'ui'],[180,'ui'],[186,'slow',0,0,18],[196,'steel',0,140,2],[196,'zap',0,140,2],[197,'boom',0,140]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.25,-.1,.6,1.25,5.2,5.6],[48,'a',.5,.4,.9,1.45,2.9,2.7],[60,'m',.12,0,.6,1.3,6.4,6],[78,'v',-.4,-.28,.8,1.3,3.8,3.8],[110,'m',.2,.06,.6,1.35,6.2,5.8],[142,'v',.45,.3,1.1,1.45,2.9,2.5],[166,'m',-.55,-.4,1.1,1.5,3.2,2.8],[190,'m',.12,-.02,.5,1.4,5.2,6.2],[244,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'STRIPPED BY WINGS',n:210,g:220,e:'bones',a:[[0,-220,0,'sig'],[14,-220,0,'choke'],[64,-220,0,'spread'],[96,-220,0,'send'],[158,-220,0,'yank0'],[176,-220,0,'pound'],[196,-220,0,'idle'],[210,-220,0]],
  v:[[0,0,0,0,'daze'],[30,0,0,0,'daze',1,1,'vLookUp'],[60,0,0,0,'daze'],[82,0,0,0,'daze',1,1,'vBrace'],[96,10,0,0,'hurt'],[108,-8,0,0,'daze',1,1,'vClutch'],[120,0,0,0,'held',1,1,'vArch'],[142,0,44,.03],[176,0,50,-.02],[190,0,0,0,'held',1,1,'vKneel'],[210,0,0,0]],h:[[96,130,.5],[112,90,.6],[132,130,.7]],
  p:[{k:'wing',t:[16,66],f:[-190,150,10],o:[-16,140,34],d:44,s:.16,flap:1,j:5},{k:'wing',t:[62,186],n:60,st:.6,f:[-260,140],o:[0,100],d:34,on:'v',sp:[60,90,52],s:.2,flap:1,j:14},{k:'wing',t:[176,232],n:40,f:[0,100],o:[-60,520],d:44,sp:[60,90,52],s:.18,flap:1,j:12}],
  sk:[132,232,0],fx:[[16,'zap',-200,150,.4],[60,'steel',-10,140,.4],[64,'whoosh'],[80,'whoosh'],[96,'whoosh'],[112,'whoosh'],[128,'whoosh'],[144,'wet',0,130,1],[176,'whoosh'],[180,'slow',0,0,16],[192,'bone',0,40,1]],
  k:[[-14,'a',.6,.44,.8,1.45,2.8,2.4],[14,'m',.2,-.02,.9,1.35,5.4,4.8],[44,'v',-.35,-.2,1.2,1.42,2.4,2],[68,'a',.5,.36,.4,1.5,3.6,3.3],[90,'m',-.22,-.06,.5,1.3,5.8,5.4],[118,'v',.42,.24,.7,1.3,3.6,3.2],[150,'v',-.3,-.14,.4,1.3,3.8,3.4],[178,'m',.2,.06,.5,1.2,6,5.6],[232,'a',.6,.42,.6,1.35,3.7,3.2]]}],
dhamaka:[
 // rockets on their back, a long fuse, and fingers in his ears
 {t:'LIGHT THE FUSE',n:200,g:130,e:'skyburst',a:[[0,-130,0,'sig'],[18,-62,0,'choke'],[44,-62,0,'choke'],[66,-230,0,'pound'],[88,-236,0,'idle'],[112,-240,0,'cguard'],[150,-240,0,'raise'],[200,-240,0]],
  v:[[0,0,0,0,'daze'],[18,0,0,0,'held'],[48,0,0,0,'daze',1,1,'vClutch'],[86,0,0,0,'daze',1,1,'vLookUp'],[112,0,0,0,'daze',1,1,'vPlead'],[138,0,0,0,'held',1,1,'vBrace'],[146,0,20,.01],[156,4,60,.02],[184,34,620,.05],[200,46,760,.06]],h:[],
  p:[{k:'rocket',t:[26,200],n:2,st:8,f:[60,60],o:[17,112],d:8,on:'v',s:1.15,zz:13},{k:'rocket',t:[42,200],f:[70,80],o:[28,124],d:8,on:'v',s:1.25},{k:'rope',t:[64,138],f:[-206,6],o:[20,10],L:1,s:.022,c:'#3a2a18'},{k:'spark',t:[68,138],f:[-206,12],o:[0,24],d:70,s:.34,w:3,e:'lin',c:'#ffd060'},{k:'orb',t:[68,138],f:[-206,12],o:[0,24],d:70,s:.05,e:'lin',c:'#ffd060'},{k:'smoke',t:[70,150],n:8,f:[-190,14],o:[-20,90],d:60,st:8,s:.06,s1:.35,c:'#9a9488'},{k:'flame',t:[138,200],n:14,st:1,f:[0,40],o:[0,-150],on:'v',d:9,loop:1,sp:[18,10,10],s:.4,s1:.08,c:'#ffd060'},{k:'smoke',t:[140,210],n:14,st:3,f:[0,10],o:[20,40],d:46,sp:[70,30,40],s:.3,s1:1.5,c:'#8f8a80'}],
  fx:[[26,'steel',0,110,.4],[32,'steel',0,110,.4],[38,'steel',0,110,.4],[66,'zap',-206,12,.4],...[76,88,100,112,122,130].map(t=>[t,'crackle',-100,20]),[126,'slow',0,0,14],[138,'ex',0,20,.8],[140,'gr',0,0,1.4],[150,'whoosh'],[164,'whoosh'],[199,'fw',46,700,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',.45,.25,.9,1.3,4.2,3.6],[60,'m',.3,.12,.35,.8,5.4,5],[90,'v',-.5,-.3,.35,1.05,4.2,3.6],[112,'a',.75,.6,1,1.45,3,2.7],[130,'v',.3,.12,.5,1.2,4.8,4.4],[150,'m',.1,0,.5,2.6,8.2,8.8],[174,'m',.1,.02,3.4,6.6,8.4,9.2],[232,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'GROUND SPINNERS',n:204,g:210,e:'gib',a:[[0,-210,0,'sig'],[16,-210,0,'fheavy'],[34,-210,0,'idle'],[58,-210,0,'spread'],[96,-210,0,'send'],[136,-210,0,'raise'],[176,-210,0,'overhead'],[192,-210,0,'pound'],[204,-210,0]],
  v:[[0,0,0,0,'daze'],[34,0,0,0,'daze',1,1,'vBrace'],[46,8,0,0,'hurt'],[58,40,0,0,'daze',1,1,'vClutch'],[74,40,0,0,'hurt'],[88,-26,0,0,'daze',1,1,'vClutch'],[100,-26,0,0,'hurt'],[114,0,0,0,'daze',1,1,'vLookUp'],[128,0,0,0,'held',1,1,'vArch'],[156,0,70,.5],[180,0,130,1.5],[204,0,150,3]],h:[[46,30,.7],[74,30,.8],[100,40,.9,10],[132,90,.9]],
  p:[{k:'wheel',t:[16,46],f:[-200,24],o:[-30,24],d:30,w:6,s:.6,e:'in'},{k:'wheel',t:[46,76],f:[-30,24],o:[36,24],d:28,w:6,s:.6},{k:'wheel',t:[56,100],f:[560,24],o:[-6,24],d:42,w:-6,s:.6,e:'in'},{k:'wheel',t:[76,128],n:2,f:[36,24],o:[-60,24],d:26,dx:90,w:6,s:.55},{k:'wheel',t:[118,206],n:6,st:2,f:[0,90],on:'v',R:[230,60],P:'v',d:26,turn:1,w:6,s:.5},{k:'spark',t:[20,120],n:8,f:[0,20],loop:1,d:12,sp:[120,16,30],s:.3,s1:.02}],
  fx:[[16,'crackle',-200,24],[24,'crackle',-120,24],[46,'fw',0,30],[60,'crackle',200,24],[74,'fw',40,30],[88,'crackle',0,24],[100,'fw',-26,40],[118,'whoosh'],[132,'fw',0,90],[146,'fw',0,130],[160,'fw',0,170],[172,'fw',0,200],[184,'slow',0,0,14],[192,'fw',0,230]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.3,-.05,.25,.8,6,5.4],[44,'v',.4,.24,.3,.95,4.2,3.8],[72,'m',.22,.02,.35,.9,6,5.6],[104,'v',-.4,-.26,1,1.4,3.2,2.8],[122,'a',.5,.36,.3,1.6,3.6,3.3],[142,'m',-.14,.04,.35,1.8,6.4,6.6],[182,'v',.12,0,.8,1.1,4.8,5.6],[226,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // green smoke, and he conducts. Every bang shows what is still standing in there
 {t:'SMOKED OUT',n:172,g:230,e:'drop',a:[[0,-230,0,'sig'],[12,-230,0,'send'],[44,-230,0,'idle'],[78,-230,0,'raise'],[96,-230,0,'pound'],[110,-230,0,'raise'],[126,-230,0,'spread'],[152,-230,0,'idle'],[172,-230,0]],
  v:[[0,0,0,0,'daze'],[26,0,0,0,'daze',1,1,'vClutch'],[58,0,0,0,'daze',1,1,'vPlead'],[82,0,0,0,'hurt'],[98,-10,0,0,'hurt'],[112,12,0,0,'hurt'],[128,0,30,.02,'held',1,1,'vArch'],[142,0,0,0,'daze'],[172,0,0,0]],h:[[82,120,.7],[98,95,.8],[112,130,.9],[128,115,1.6,4]],
  p:[{k:'smoke',t:[12,152],n:22,st:1,f:[-200,125],o:[0,95],d:26,sp:[95,95,60],s:.45,s1:1.15,c:'#2f7a3a'},{k:'orb',t:[82,88],f:[-34,130,50],s:.3,s1:.12,c:'#ffd050'},{k:'orb',t:[98,104],f:[36,85,50],s:.34,s1:.12,c:'#ff6a3a'},{k:'orb',t:[112,118],f:[-20,150,50],s:.36,s1:.12,c:'#ff9ae0'},{k:'orb',t:[128,136],f:[0,115,50],s:.55,s1:.2,c:'#fff0b0'},{k:'spark',t:[82,136],n:9,f:[0,110],loop:1,sp:[90,80,40],s:.2,s1:.02,c:'#ffd060'}],
  sk:[80,136,1],tn:[128,999,'char'],fx:[[12,'whoosh'],[60,'crackle',0,100],[82,'ex',-34,130,.35],[98,'ex',36,85,.4],[112,'ex',-20,150,.45],[120,'slow',0,0,14],[128,'ex',0,110,1],[128,'gr',0,0,1.4],[150,'whoosh']],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[10,'m',-.22,.02,.7,1.35,5.8,5.4],[44,'v',.42,.24,.8,1.35,4.4,3.9],[74,'a',.62,.5,.8,1.45,3.1,2.8],[90,'v',-.3,-.12,.5,1.35,5,4.5],[118,'m',.12,-.04,.6,1.4,6.4,5.8],[146,'v',.36,.2,.7,1.25,4,3.4],[194,'m',.5,.32,.55,.8,4.8,4.3]]}],
onyx:[
 {t:'CORE EXTRACTION',n:210,g:150,e:'drop',a:[[0,-150,0,'sig'],[16,-150,0,'idle'],[38,-76,0,'heavy'],[60,-70,0,'cock'],[78,-64,0,'choke'],[112,-64,0,'choke'],[122,-128,0,'corePress'],[166,-128,0,'corePress'],[176,-128,0,'coreBrace'],[210,-128,0]],
  v:[[0,0,0,0,'daze'],[26,0,0,0,'daze',1,1,'vBrace'],[38,8,0,0,'hurt'],[52,6,0,0,'daze',1,1,'vClutch'],[78,0,0,0,'held',1,1,'vArch'],[112,-6,16,0,'held',1,1,'vBrace'],[122,6,0,0,'daze',1,1,'vClutch'],[146,6,0,0,'daze',1,1,'vKneel'],[172,6,0,0,'held',1,1,'vArch'],[190,34,0,.25],[210,34,0,.25]],h:[[38,96,1],[78,122,1.5,1],[114,122,1.8]],
  p:[{k:'orb',t:[80,114],f:[0,122],on:'v',s:.02,s1:.13,c:'#ff1a2a'},{k:'heart',t:[114,176],at:'h',f:[6,6],s:.1,beat:1},{k:'orb',t:[114,176],at:'h',f:[6,6],s:.13,s1:.2,c:'#ff1a2a'},{k:'bolt',t:[124,176],n:3,f:'h',o:'v',L:1,s:.1,j:8,c:'#ff2a3a'},{k:'ring',t:[176,206],n:3,st:6,f:[-128,128],d:16,s:1.2,s1:.05,c:'#ff2a3a'}],
  sk:[80,112,1],fx:[[38,'dust',0,20,.6],[72,'whoosh'],[80,'wet',0,122,1.2],[92,'sub',0,122],[104,'sub',0,122],[112,'wet',0,122,2],[126,'sub',0,122],[138,'sub',0,122],[150,'sub',0,122],[162,'sub',0,122],[168,'slow',0,0,12],[176,'zap',-128,130,1.6],[178,'nova',-128,128,.5]],
  k:[[-14,'a',-.5,-.35,1.1,1.5,2.9,2.4],[14,'m',.28,.12,.6,1.25,5.4,4.6],[50,'v',.45,.3,1,1.35,3,2.7],[72,'m',-.2,-.04,.6,1.35,4.4,3.9],[90,'v',-.6,-.45,1.1,1.45,2.7,2.3],[114,'m',.16,.02,.7,1.4,4.6,4.3],[136,'a',.6,.45,1.1,1.45,2.6,2.2],[168,'m',-.25,-.12,.5,1.1,5.2,4.8],[232,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'MELTDOWN',n:220,g:100,back:98,e:'burst',a:[[0,-100,0,'sig'],[18,-82,0,'fheavy'],[46,-58,0,'choke'],[76,-62,0,'choke'],[86,-90,0,'idle'],[98,-90,0,'idle'],[196,-330,0,'idle'],[220,-344,0]],
  v:[[0,0,0,0,'daze'],[18,0,0,0,'hurt'],[34,6,0,0,'daze',1,1,'vClutch'],[46,0,0,0,'held',1,1,'held0'],[76,0,8,0],[84,0,0,0,'daze',1,1,'vClutch'],[116,20,0,0,'daze',1,1,'vLookUp'],[136,-30,0,0,'daze',1,1,'vClutch'],[160,14,0,0,'daze',1,1,'vBrace'],[184,0,0,0,'daze',1,1,'vKneel'],[206,0,0,0,'held',1,1,'vArch'],[220,0,24,0]],h:[[18,110,1,7]],
  p:[{k:'orb',t:[50,220],f:[-14,122,14],on:'v',s:.06,s1:.26,c:'#ff2030'},{k:'ring',t:[96,212],n:9,st:12,f:[-14,122,14],on:'v',d:12,s:.05,s1:1.1,c:'#ff2030'},{k:'ring',t:[180,220],n:7,st:5,f:[-14,122,14],on:'v',d:8,s:.05,s1:1.6,c:'#ff2030'},{k:'bolt',t:[188,220],n:4,f:[0,122],on:'v',L:2,R:[30,130],P:'v',s:.12,turn:2,c:'#ff2030'}],
  sk:[200,220,1],fx:[[50,'steel',0,122,1],[62,'sub',0,120],[98,'zap',0,122,.4],[122,'zap',0,122,.4],[142,'zap',0,122,.5],[158,'zap',0,122,.5],[172,'zap',0,122,.6],[184,'zap',0,122,.7],[194,'zap',0,122,.8],[202,'zap',0,122,1],[206,'slow',0,0,14],[210,'zap',0,122,1.2],[219,'ex',0,110,3],[219,'gr',0,0,2.6]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.28,-.1,.6,1.2,4.8,4.2],[44,'m',.6,.46,1.1,1.45,2.9,2.5],[80,'v',-.4,-.24,.9,1.35,3.2,2.8],[106,'a',-.68,-.52,.7,1.4,4,3.4],[150,'v',.5,.34,.8,1.3,3.1,2.7],[180,'a',-.55,-.38,.55,1.35,4.4,4],[208,'m',-.2,-.12,.6,1.4,7,7.4],[242,'a',-.5,-.34,.5,1.35,3.6,3.1]]},
 // the furnace opens; the loser holds the beam back with bare hands, step by step backwards, until it goes through
 {t:'BURNED STRAIGHT THROUGH',n:212,g:230,e:'ash',a:[[0,-230,0,'sig'],[14,-230,0,'corePress'],[62,-230,0,'coreBrace'],[196,-230,0,'idle'],[212,-230,0]],
  v:[[0,0,0,0,'daze'],[24,0,0,0,'daze',1,1,'vClutch'],[60,0,0,0,'daze',1,1,'vLookUp'],[68,6,0,0,'held',1,1,'vBrace'],[92,26,0,0],[124,74,0,0],[128,76,0,0,'held',1,1,'vArch'],[176,96,26,0],[186,92,0,0,'daze',1,1,'vKneel'],[212,92,0,0]],h:[[126,125,1.7,2]],
  p:[{k:'orb',t:[14,62],n:16,at:'c',f:[0,0,10],R:[170,4],P:'v',turn:.25,loop:1,s:.05,s1:.012,e:'in',c:'#ff3a2a'},{k:'orb',t:[18,196],at:'c',f:[0,0,8],d:46,s:.02,s1:.15},{k:'beam',t:[64,126],f:'c',o:'v',L:1,s:.05,s1:.15,j:2},{k:'spark',t:[66,126],n:12,on:'v',f:[-26,124],o:[-96,140],loop:1,sp:[24,90,70],s:.09,s1:.02,e:'out'},{k:'beam',t:[126,178],f:'c',o:[1000,120],L:1,s:.2,s1:.32,j:4},{k:'spark',t:[126,178],n:14,on:'v',f:[10,124],o:[130,130],loop:1,sp:[24,100,80],s:.1,s1:.02,e:'out'},{k:'smoke',t:[180,240],n:7,st:6,on:'v',f:[0,90],o:[10,240],d:44,sp:[24,20,20],s:.15,s1:.8,c:'#2a2422'}],
  sk:[130,176,1],tn:[150,999,'char'],fx:[[14,'zap',-215,125,.4],[30,'zap',-215,125,.6],[46,'zap',-215,125,.8],[56,'whoosh'],[64,'zap',-120,125,2.4],[64,'gr',-230,0,1.2],[80,'zap',10,125,1],[96,'zap',30,125,1.2],[96,'dust',40,8,1],[112,'zap',50,125,1.4],[112,'dust',60,8,1.2],[118,'slow',0,0,18],[127,'nova',90,125,.55],[127,'zap',90,125,2.6],[128,'boom',90,125],[128,'dust',110,110,1.2],[142,'ex',420,110,1.6],[150,'zap',90,125,1.6],[164,'zap',90,130,1.8],[180,'dust',90,60,1.6]],
  k:[[-14,'a',.72,.5,.5,1.35,3.1,2.5],[34,'a',.35,.2,1.2,1.35,2.6,2.1],[58,'m',.18,0,.6,1.5,6.2,5.8],[76,'v',-.6,-.42,.9,1.3,3.7,3.2],[104,'m',.3,.16,1,1.35,5.4,4.9],[125,'v',.5,.3,.5,1.4,4,3.6],[150,'m',.08,-.08,.6,1.5,6.6,7],[182,'v',.4,.25,.6,.9,3.9,3.5],[214,'a',.6,.42,.6,1.35,3.6,3.1]]}],
mayavi:[
 // she crowns them. Then she turns the crown over
 {t:'A CROWN OF DAGGERS',n:178,g:220,e:'pin',a:[[0,-220,0,'sig'],[12,-220,0,'spread'],[60,-220,0,'idle'],[92,-150,0,'raise'],[118,-150,0,'pound'],[140,-150,0,'idle'],[178,-150,0]],
  v:[[0,0,0,0,'daze'],[30,0,0,0,'daze',1,1,'vLookUp'],[74,0,0,0,'daze',1,1,'vClutch'],[96,0,0,0,'daze',1,1,'vLookUp'],[120,0,0,0,'held',1,1,'vArch'],[178,0,0,0]],h:[[121,160,2.3,0],[127,130,1]],
  p:[{k:'dagger',t:[12,96],n:10,st:4,f:[0,330],o:[0,214],d:14,R:[90,25],P:'h',turn:.22,s:.9},{k:'ring',t:[52,96],f:[0,203],s:.27,hz:1,w:.3},{k:'dagger',t:[199,999],n:10,f:[4,170],o:[6,16],R:[17,62],P:'h',turn0:.03,r:.5,s:1.1,d:13,e:'in'},{k:'dagger',t:[96,199],n:10,f:[0,262],o:[0,172],hold:112,d:9,R:[62,17],P:'h',turn0:.03,r:.5,s:1.1,e:'in'},{k:'spark',t:[96,116],n:10,f:[0,262],R:[62,62],P:'h',s:.12,s1:.02}],
  fx:[...[0,1,2,3,4,5,6,7,8,9].map(i=>[14+i*4,'steel',0,215,.25+i*.04]),[60,'zap',0,215,.8],[96,'zap',0,250,1.2],[96,'steel',0,250,.8],[112,'slow',0,0,16],[118,'whoosh'],[121,'steel',0,160,2.4],[122,'blood',0,165,2],[140,'blood',0,150,.8],[212,'steel',0,20,.8]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[10,'v',-.35,-.12,.7,1.6,5.2,4.6],[52,'v',.45,.3,1.6,1.8,3,2.6],[84,'m',-.25,-.1,.8,1.5,5.2,4.8],[104,'v',.34,.2,1,1.75,4,3.6],[128,'v',-.3,-.14,1.3,1.5,3.6,3.2],[154,'m',.4,.28,.6,1.3,5.4,5],[200,'m',.5,.32,.55,.8,4.8,4.3]]},
 // one hole under them, one hole above them. She waits until they are fast enough, then closes the lower one
 {t:'BOTTOMLESS FALL',n:183,g:210,e:'crush',a:[[0,-210,0,'sig'],[14,-210,0,'send'],[36,-210,0,'raise'],[62,-210,0,'idle'],[104,-210,0,'sWait'],[143,-210,0,'send'],[161,-210,0,'fists'],[183,-210,0]],
  v:[[0,0,0,0,'daze'],[18,0,0,0,'daze',1,1,'vClutch'],[34,0,0,0,'held',1,1,'vArch'],[42,0,-190,0],[43,0,330,0],[64,0,-190,0.06],[65,0,330,0.06],[82,0,-190,0.2],[83,0,330,0.2],[97,0,-190,0.45],[98,0,330,0.45],[110,0,-190,0.75],[111,0,330,0.75],[121,0,-190,1.05],[122,0,330,1.05],[131,0,-190,1.4],[132,0,330,1.4],[140,0,-190,1.75],[141,0,330,1.75],[148,0,-190,2.1],[149,0,330,2.1],[157,0,10,2.45],[160,0,0,2.5,'held',.4],[183,0,0,2.5,'held',.34]],h:[[158,40,2.6,6]],
  p:[{k:'portal',t:[12,146],f:[0,5],d:14,s:.1,s1:1.05,hz:1},{k:'portal',t:[20,155],f:[0,345],d:14,s:.1,s1:1.05,hz:1},{k:'orb',t:[24,146],n:14,f:[0,330],o:[0,10],loop:1,sp:[60,10,50],s:.025,s1:.01}],
  fx:[[14,'zap',0,20,1],[22,'zap',0,330,1],[36,'whoosh'],[64,'whoosh'],[82,'whoosh'],[97,'whoosh'],[110,'whoosh'],[121,'whoosh'],[131,'whoosh'],[140,'whoosh'],[145,'zap',0,10,1.4],[150,'slow',0,0,12],[158,'gr',0,0,2.8],[158,'boom',0,10,3],[159,'dust',0,20,2.4],[159,'blood',0,40,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[10,'v',.4,.2,1.5,.7,4.8,4.2],[32,'m',.12,-.02,.9,1.75,7,6.7],[84,'a',.6,.48,.8,1.45,3.1,2.8],[106,'m',-.3,-.1,.9,1.75,6,5.6],[139,'a',.5,.42,.7,1.5,3.1,2.9],[151,'m',.12,0,.5,1.5,6.8,6.2],[211,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // a magician's box: down over them, seven blades through it, and then it folds itself in half, and in half again, until it fits in his hand. He opens it: nothing
 {t:'THE VANISHING BOX',n:252,g:190,e:'vanish',a:[[0,-190,0,'sig'],[20,-190,0,'raise'],[48,-190,0,'idle'],[62,-104,0,'heavy'],[78,-190,0,'spread'],[146,-190,0,'fists'],[156,-190,0,'pound'],[172,-190,0,'fists'],[180,-190,0,'pound'],[194,-190,0,'fists'],[202,-190,0,'pound'],[214,-190,0,'choke'],[242,-190,0,'spread'],[252,-190,0,'spread']],
  v:[[0,0,0,0,'daze'],[24,0,0,0,'daze',1,1,'vLookUp'],[252,0,0,0,'daze']],hv:[[43,999]],h:[[158,90,.5],[182,50,.8],[204,24,1.1]],
  p:[{k:'box',t:[18,46],f:[0,620],o:[0,105],s:[1.05,2.1,1.05],e:'in'},{k:'box',t:[46,156],f:[0,105],s:[1.05,2.1,1.05]},{k:'dagger',t:[84,157],n:7,st:9,f:[-330,44],o:[-10,44],dy:22,d:5,alt:1,s:2.2,r:-.25},
   {k:'box',t:[156,164],f:[0,105],o:[0,53],s:[1.05,2.1,1.05],s1:[1.05,1.05,1.05],e:'in'},{k:'box',t:[164,180],f:[0,53],s:1.05},{k:'box',t:[180,187],f:[0,53],o:[0,27],s:1.05,s1:.54,e:'in'},{k:'box',t:[187,202],f:[0,27],s:.54},{k:'box',t:[202,208],f:[0,27],o:[0,12],s:.54,s1:.24,e:'in'},{k:'box',t:[208,216],f:[0,12],s:.24},{k:'box',t:[216,236],at:'h',f:[120,-140],o:[10,20],arc:60,w:1.5,s:.24,s1:.2},{k:'box',t:[236,243],at:'h',f:[10,20],s:.2}],
  fx:[[18,'whoosh'],[45,'gr',0,0,1.3],[45,'dust',0,10,1.6],[62,'steel',-60,120],...[0,1,2,3,4,5,6].map(i=>[88+i*9,'steel',0,44+i*22,.4]),[106,'blood',0,66,.4],[142,'blood',0,150,.5],...[[156,1],[180,1.3],[202,1.6]].flatMap(([t,k])=>[[t,'whoosh'],[t+6,'bone',0,40,k],[t+7,'gr',0,0,k*.7],[t+7,'dust',0,14,k*.6]]),[216,'whoosh'],[243,'fw',-128,138,1],[243,'nova',-128,138,.7],[243,'dark',-128,138,.6]],
  k:[[-14,'a',.72,.55,.5,1.3,3.1,2.7],[17,'v',-.4,-.2,.35,1.7,4.6,5],[48,'m',.3,.12,1.05,1.15,5.4,4.6],[80,'v',-.45,.3,1.3,1.15,4.6,3.8],[146,'m',.32,.2,.7,1,5,4.2],[178,'v',.35,.15,1,.45,3.4,2.5],[212,'a',.6,.42,.6,1.35,3.4,2.6]]}],
jamuni:[
 {t:'SET IN CRYSTAL',n:210,g:150,e:'shatter',shard:'#9a5cff',a:[[0,-150,0,'sig'],[16,-150,0,'prismAim'],[92,-150,0,'idle'],[120,-88,0,'idle'],[132,-84,0,'light'],[156,-96,0,'idle'],[178,-96,0,'cock'],[196,-78,0,'smite'],[210,-78,0]],
  v:[[0,0,0,0,'daze'],[24,0,0,0,'daze',1,1,'vBrace'],[40,0,0,0,'held',1,1,'vClutch'],[62,0,0,0,'held',1,1,'vLookUp'],[84,0,0,0,'held',1,1,'vArch'],[210,0,0,0]],h:[[132,130,.2],[197,130,.4]],tn:[86,999,'purple'],
  p:[{k:'beam',t:[18,88],f:'l',o:'v',L:1,s:.03,s1:.1},...['#ff4a4a','#ffd04a','#4aff7a','#4ab0ff','#c04aff'].map((c,i)=>({k:'orb',t:[18+i*6,92],at:'l',f:[(i-2)*7,10],s:.012,s1:.035,c})),{k:'crystal',t:[26,212],n:7,st:4,f:[0,0],d:18,R:[52,46],P:'h',s:[.06,.2,.06],s1:[.18,.5,.18],lean:-.06},{k:'crystal',t:[50,212],n:7,st:4,f:[0,60],d:18,R:[44,34],P:'h',turn0:.07,s:[.05,.1,.05],s1:[.16,.52,.16],lean:-.04},{k:'crystal',t:[72,212],n:5,st:3,f:[0,125],d:18,R:[34,24],P:'h',s:[.04,.1,.04],s1:[.12,.42,.12],lean:-.03},{k:'spark',t:[132,148],f:[-10,130,30],s:.4,s1:.02},{k:'slash',t:[133,200],n:3,f:[0,120,40],r:.2,fan:.2,s:.35,c:'#ffffff'}],
  fx:[[18,'zap',-120,130,.6],[26,'steel',0,20,.4],[42,'steel',0,60,.4],[58,'steel',0,100,.4],[74,'steel',0,140,.4],[86,'zap',0,120,1.5],[132,'steel',0,130,1],[140,'crackle',0,120],[160,'crackle',0,120],[184,'slow',0,0,16],[196,'steel',0,130,2],[197,'boom',0,120,2]],
  k:[[-14,'a',-.55,-.4,.7,1.45,3.1,2.7],[14,'a',-.3,-.2,1.1,1.3,2.5,2.2],[36,'v',.42,.24,.4,.9,4,3.4],[66,'v',-.35,-.2,1.1,1.4,3,2.6],[92,'m',.25,.1,.5,1.25,5.4,4.6],[128,'v',.6,.46,1.1,1.35,2.6,2.3],[152,'a',.55,.42,.4,1.5,3.6,3.2],[186,'m',-.14,0,.5,1.3,4.8,5.2],[232,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // six colours come down around them, one by one, and miss. The seventh does not
 {t:'THE SKY FALLS IN COLOUR',n:192,g:210,e:'crush',a:[[0,-210,0,'sig'],[18,-82,0,'heavy'],[42,-215,0,'raise'],[118,-215,0,'raise'],[142,-215,0,'slam'],[192,-215,0]],
  v:[[0,0,0,0,'daze'],[18,8,0,0,'held'],[34,14,0,0,'daze',1,1,'vClutch'],[60,14,0,0,'daze',1,1,'vLookUp'],[92,14,0,0,'daze',1,1,'vBrace'],[116,14,0,0,'daze',1,1,'vLookUp'],[146,14,0,0,'held'],[150,14,0,.25],[192,14,0,.25]],h:[[18,110,1],[149,60,2.4,9]],
  p:[{k:'crystal',t:[58,999],f:[-185,1150,60],o:[-95,34,60],d:11,s:[.34,.62,.34],e:'in',r:-.03,c:'#ff3a3a'},{k:'crystal',t:[68,999],f:[60,1150,-70],o:[150,40,-70],d:11,s:[.42,.8,.42],e:'in',r:.035,c:'#ff9a2a'},{k:'crystal',t:[78,999],f:[-150,1150,-80],o:[-60,46,-80],d:11,s:[.3,.55,.3],e:'in',r:-.05,c:'#ffe23a'},{k:'crystal',t:[88,999],f:[115,1150,50],o:[205,34,50],d:11,s:[.34,.62,.34],e:'in',r:-.03,c:'#3ae06a'},{k:'crystal',t:[98,999],f:[10,1150,-110],o:[100,40,-110],d:11,s:[.42,.8,.42],e:'in',r:.035,c:'#3aa8ff'},{k:'crystal',t:[108,999],f:[-230,1150,-40],o:[-140,46,-40],d:11,s:[.3,.55,.3],e:'in',r:-.05,c:'#5a5cff'},{k:'crystal',t:[132,999],f:[14,1500],o:[14,150],d:17,s:[1.05,1.7,1.05],e:'in',wy:0}],
  fx:[[18,'zap',0,110,.8],[44,'zap',-215,230,1.4],[52,'whoosh'],[69,'gr',-95,0,.8],[69,'steel',-95,60,.8],[79,'gr',150,0,.8],[79,'steel',150,60,.8],[89,'gr',-60,0,.8],[89,'steel',-60,60,.8],[99,'gr',205,0,.8],[99,'steel',205,60,.8],[109,'gr',100,0,.8],[109,'steel',100,60,.8],[119,'gr',-140,0,.8],[119,'steel',-140,60,.8],[130,'whoosh'],[138,'slow',0,0,14],[149,'gr',14,0,3],[149,'boom',14,10,3],[150,'dust',14,20,2.6],[150,'steel',14,120,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.35,-.15,.9,1.3,4.6,4],[40,'a',.6,.45,.3,1.65,3.6,3.2],[56,'v',-.3,-.08,.35,1.7,6.4,5.8],[100,'v',.5,.35,1,1.4,3.6,3.1],[122,'a',.55,.45,.35,1.75,3.4,3],[136,'m',.1,-.03,.5,2.5,8.2,7.6],[168,'m',.32,.18,.7,1.4,6.4,5.8],[220,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // white light goes into the prism and comes out as seven beams; they miss, wide open like a fan, and then the fan closes on the loser
 {t:'SPLIT INTO SEVEN COLOURS',n:206,g:250,e:'gib',a:[[0,-250,0,'sig'],[10,-250,0,'raise'],[42,-250,0,'prismAim'],[206,-250,0]],
  v:[[0,0,0,0,'daze'],[20,0,0,0,'daze',1,1,'vLookUp'],[62,0,0,0,'daze',1,1,'vClutch'],[134,0,0,0,'held',1,1,'vArch'],[164,0,58,0],[206,0,70,0]],h:[[136,120,.7],[152,120,.8],[176,130,1.2,2]],
  p:[{k:'prism',t:[10,204],c:'#dfe9ff',f:[-120,-90],o:[-120,122],d:26,s:[.4,.4,.3]},{k:'ring',t:[36,60],n:2,st:8,f:[-120,122],d:18,e:'out',s:.2,s1:1},{k:'beam',t:[46,204],f:'l',o:[-120,122],L:1,s:.05,c:'#ffffff'}].concat(['#ff3030','#ff9020','#ffe030','#30e050','#30b0ff','#4050ff','#b030ff'].flatMap((c,i)=>[{k:'beam',t:[60+i*7,122],f:[-120,122],o:[430,430-i*115],L:1,s:.035,c},{k:'beam',t:[122,136],f:[-120,122],o:[430,430-i*115],o1:[0,150-i*12],L:1,s:.035,s1:.05,c},{k:'beam',t:[136,164],f:[-120,122],o:[10,150-i*12],o1:[10,206-i*12],L:1,s:.04,s1:.05,j:1.5,c},{k:'beam',t:[164,204],f:[-120,122],o:[10,206-i*12],o1:[10,218-i*12],L:1,s:.05,s1:.09,j:3,c}])),
  sk:[164,204,1],fx:[[10,'zap',-120,40,.6],[36,'nova',-120,122,.5],[46,'zap',-120,122,1.4],...[0,1,2,3,4,5,6].map(i=>[60+i*7,'zap',-120,122,.35]),[122,'whoosh'],[136,'zap',0,120,2],[152,'zap',0,130,1.4],[166,'slow',0,0,26],[176,'zap',0,140,2.4],[196,'nova',0,150,2.4],[204,'fw',0,150,1],[205,'ex',0,150,1.2]],
  k:[[-14,'a',.72,.55,.5,1.3,3.1,2.7],[14,'m',-.3,-.1,.5,1.5,5.6,5],[44,'a',.95,.8,.9,1.4,3,2.7],[58,'m',.12,-.04,.9,1.5,6.2,7],[120,'v',-.5,-.2,.55,1.4,4.6,3.8],[164,'v',.45,.15,.35,1.35,4.1,3.5],[194,'m',.1,-.04,.6,1.6,6.4,7],[238,'a',.62,.42,.6,1.4,3.8,3.2]]}],
lucy:[
 {t:'PRESSED BETWEEN PANES',n:204,g:170,e:'crush',a:[[0,-170,0,'sig'],[16,-170,0,'prismAim'],[60,-170,0,'idle'],[88,-104,0,'idle'],[112,-104,0,'choke'],[134,-120,0,'spread'],[150,-120,0,'clap1'],[166,-120,0,'spread'],[186,-120,0,'clap1'],[204,-120,0]],
  v:[[0,0,0,0,'daze'],[26,0,0,0,'daze',1,1,'vBrace'],[40,30,0,0,'hurt'],[54,36,0,0,'daze',1,1,'vClutch'],[70,36,0,0,'daze',1,1,'vLookUp'],[88,10,0,0,'daze',1,1,'vBrace'],[116,14,0,0,'daze',1,1,'vBrace'],[150,30,0,0,'held',1,1,'vBrace'],[170,34,0,0,'held',1,1,'vArch'],[204,34,0,0]],h:[[40,110,.6],[152,110,.9],[188,110,1.6,8]],
  p:[{k:'pane',t:[18,150],f:[-50,-250],o:[-50,120],d:16,s:1.7,e:'out'},{k:'pane',t:[30,206],f:[84,-250],o:[84,120],d:16,s:1.7,e:'out'},{k:'pane',t:[150,186],f:[-50,120],o:[-2,120],d:8,s:1.7,e:'in'},{k:'pane',t:[186,206],f:[-2,120],o:[46,120],d:6,s:1.7,e:'in'},{k:'orb',t:[92,112],n:5,st:4,f:[-46,140],s:.05,s1:.01,c:'#ffffff'}],
  fx:[[18,'zap',-50,120,.7],[30,'zap',84,120,.7],[40,'steel',70,110,.8],[92,'land'],[100,'land'],[108,'land'],[134,'whoosh'],[152,'steel',30,110,1.4],[156,'crackle',30,110],[176,'slow',0,0,14],[186,'whoosh'],[188,'steel',30,110,2],[198,'boom',34,110,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.3,-.14,.6,1.25,5.8,5.4],[50,'v',.45,.3,1,1.35,3.1,2.8],[82,'m',-.8,-.62,1.1,1.4,3.3,2.8],[112,'a',.7,.55,1.2,1.5,2.6,2.3],[132,'m',.2,.08,.5,1.3,5.4,5],[160,'v',-.35,-.22,.9,1.35,3.4,3.1],[182,'m',.1,0,.6,1.25,4.8,5],[226,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'BOXED IN LIGHT',n:220,g:190,e:'gone',shrink:1,a:[[0,-190,0,'sig'],[16,-190,0,'heavy'],[32,-190,0,'send'],[74,-190,0,'raise'],[118,-190,0,'spread'],[148,-190,0,'send'],[178,-190,0,'choke'],[206,-190,0,'fists'],[220,-190,0]],
  v:[[0,0,0,0,'daze'],[26,0,0,0,'daze',1,1,'vLookUp'],[44,0,30,0,'held',1,1,'vBrace'],[74,0,90,.1,'held',1,1,'vBrace'],[104,0,150,.6,'held',1,1,'vClutch'],[134,0,110,1.1,'held',1,.6,'vBrace'],[156,-40,140,1.5,'held',1,.3],[184,-150,150,2,'held',1,.09],[206,-154,150,2.2,'held',1,.07],[220,-154,152,2.4,'held',1,.03]],h:[],
  p:[{k:'bubble',t:[16,136],f:[0,92],on:'v',s:.1,s1:1.16,d:22},{k:'bubble',t:[136,190],f:[0,60],o:[0,6],on:'v',s:1.16,s1:.11},{k:'bubble',t:[190,220],f:[0,6],on:'v',s:.11,s1:.03},{k:'ring',t:[74,150],n:6,st:9,f:[0,90],on:'v',d:22,s:.2,s1:1.5},{k:'orb',t:[184,214],f:[-154,156],s:.02,s1:.12,c:'#ffffff'},{k:'spark',t:[212,236],f:[-154,156],s:.7,s1:.04}],
  fx:[[18,'zap',0,90,1],[40,'whoosh'],[60,'land'],[70,'land'],[82,'whoosh'],[104,'whoosh'],[126,'steel',0,150,.6],[134,'zap',0,150,.9],[156,'zap',-40,160,.9],[186,'steel',-150,160,.6],[204,'slow',0,0,14],[212,'steel',-150,160,1.2],[216,'zap',-150,160,1.6],[219,'nova',-154,152,.8]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.28,-.1,.6,1.25,5.8,5.4],[48,'v',.5,.32,.9,1.3,3.4,3],[78,'m',.14,-.04,.4,1.7,6.2,6],[120,'v',-.3,-.14,.6,1.1,4.6,4,0,.8],[146,'m',.2,.08,.8,1.6,5.4,4.8],[174,'a',.62,.46,1.2,1.55,2.8,2.2],[242,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // the first throw goes past them. They have just stopped being afraid when it comes back
 {t:'SAWN BY A RAINBOW',n:186,g:230,e:'gib',a:[[0,-230,0,'sig'],[10,-230,0,'raise'],[44,-230,0,'prismAim'],[70,-230,0,'idle'],[136,-230,0,'sWait'],[172,-230,0,'sCatch'],[186,-230,0]],
  v:[[0,0,0,0,'daze'],[22,0,0,0,'daze',1,1,'vLookUp'],[46,0,0,0,'daze',1,1,'vClutch'],[84,0,0,0,'daze',1,1,'vLookUp'],[104,0,0,0,'daze'],[130,0,0,0,'held',1,1,'vArch'],[160,-14,26,0],[186,0,34,0]],h:[[131,112,1],[139,112,1.1],[147,112,1.2],[158,116,1.7,2]],
  p:[{k:'disc',t:[10,44],f:[-230,212],d:30,s:.08,s1:1.05,w:3},{k:'disc',t:[44,60],f:[-230,212],o:[900,190],s:1.05,w:6,e:'in'},{k:'disc',t:[114,130],f:[960,150],o:[34,112],s:1.05,w:7,e:'lin'},{k:'disc',t:[130,160],f:[34,112],o:[-20,116],s:1.05,w:9,j:1.5},{k:'disc',t:[160,172],f:[-20,116],o:[-190,150],s:1.05,s1:.3,w:7,e:'out'},{k:'spark',t:[130,160],n:12,f:[10,112],o:[70,130],loop:1,sp:[24,70,40],s:.1,s1:.02}],
  fx:[[10,'zap',-230,212,.8],[44,'whoosh'],[52,'whoosh'],[53,'steel',40,190,.6],[110,'whoosh'],[122,'slow',0,0,14],[130,'steel',0,112,1.4],[138,'steel',0,112],[146,'steel',0,112],[154,'steel',0,112,1.4],[160,'wet',0,112,2],[172,'zap',-190,150,1],[184,'fw',0,130,1]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[10,'a',.45,.35,.3,1.75,3.4,3],[42,'m',.1,-.04,.8,1.5,6,5.6],[68,'a',.7,.55,.9,1.4,3.2,2.9],[88,'v',.5,.32,1,1.35,3.8,3.1],[118,'v',-.55,-.35,.7,1.3,4.6,4],[146,'v',.35,.18,.5,1.35,4,3.5],[168,'m',.1,-.03,.6,1.4,6,6.2],[214,'a',.6,.42,.6,1.35,3.7,3.2]]}],
clawman:[
 // seven strokes, faster and faster; he steps back and looks at his work; then the last one, from the floor up
 {t:'SHREDDED',n:180,g:160,e:'gib',a:[[0,-160,0,'sig'],[20,-78,0,'light'],[32,-76,0,'light2'],[46,-76,0,'heavy'],[62,-78,0,'light'],[71,-76,0,'light2'],[80,-78,0,'light'],[90,-76,0,'heavy'],[112,-150,0,'idle'],[142,-74,0,'bheavy'],[164,-104,0,'idle'],[180,-108,0]],
  v:[[0,0,0,0,'daze'],[20,4,0,0,'hurt'],[32,6,0,0,'hurt'],[46,8,0,0,'hurt'],[62,10,0,0,'hurt'],[71,12,0,0,'hurt'],[80,14,0,0,'hurt'],[90,16,0,0,'hurt'],[106,16,0,0,'daze',1,1,'vClutch'],[126,16,0,0,'daze',1,1,'vLookUp'],[142,16,0,0,'held',1,1,'vArch'],[158,22,74,.02],[180,26,40,.03]],h:[[20,138,0.7],[32,112,0.8],[46,92,1],[62,142,0.7],[71,116,0.7],[80,96,0.8],[90,120,1.3,4],[142,125,2.3,1]],
  p:[{k:'slash',t:[20,36],n:3,f:[8,125],dy:13,r:-.1,s:1.05,c:'#ff2418'},{k:'slash',t:[32,48],n:3,f:[8,99],dy:13,r:.1,s:1.05,c:'#ff2418'},{k:'slash',t:[46,62],n:3,f:[8,79],dy:13,r:-.1,s:1.05,c:'#ff2418'},{k:'slash',t:[62,78],n:3,f:[8,129],dy:13,r:.1,s:1.05,c:'#ff2418'},{k:'slash',t:[71,87],n:3,f:[8,103],dy:13,r:-.1,s:1.05,c:'#ff2418'},{k:'slash',t:[80,96],n:3,f:[8,83],dy:13,r:.1,s:1.05,c:'#ff2418'},{k:'slash',t:[90,106],n:3,f:[8,107],dy:13,r:-.1,s:1.05,c:'#ff2418'},{k:'slash',t:[142,166],n:3,f:[4,120],dx:12,r:.225,s:1.9,c:'#ff2418'}],
  fx:[[20,'steel',0,138,0.7],[32,'steel',0,112,0.8],[46,'steel',0,92,1],[62,'steel',0,142,0.7],[71,'steel',0,116,0.7],[80,'steel',0,96,0.8],[90,'steel',0,120,1.3],[21,'blood',0,138,.6],[33,'blood',0,112,.6],[47,'blood',0,92,.6],[63,'blood',0,142,.6],[72,'blood',0,116,.6],[81,'blood',0,96,.6],[91,'blood',0,120,.6],[112,'steel',-150,120,.5],[134,'slow',0,0,16],[142,'steel',0,120,2.4],[143,'blood',0,130,2],[143,'gr',0,0,1.4],[172,'wet',0,120,2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[16,'v',.42,.26,.7,1.35,4.2,3.6],[58,'v',-.42,-.28,.9,1.4,3.5,3],[86,'m',.18,.04,.6,1.35,5,4.6],[108,'a',.65,.5,.5,1.5,3.1,2.7],[124,'v',.5,.36,1,1.4,3.4,3],[138,'m',.1,-.04,.4,1.5,5.2,5],[160,'v',-.2,-.08,.5,1.4,4.8,4.6],[208,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'PINNED LIKE PREY',n:210,g:170,e:'pin',a:[[0,-170,0,'gbGather'],[14,-170,0,'gbLoad'],[30,-110,70,'gbLeap'],[40,-82,0,'fheavy'],[58,-120,0,'idle'],[76,-170,0,'raise'],[88,-170,0,'slam'],[104,-170,0,'raise'],[116,-170,0,'slam'],[134,-120,0,'idle'],[150,-70,0,'gbDrop'],[172,-104,0,'overhead'],[186,-96,0,'pound'],[200,-100,0,'gbRoar'],[210,-100,0]],
  v:[[0,0,0,0,'daze'],[22,0,0,0,'daze',1,1,'vBrace'],[40,0,0,0,'held'],[52,30,34,.18],[62,44,0,.25,'held'],[90,44,0,.25],[118,44,0,.25],[210,44,0,.25]],h:[[40,120,1.1],[62,30,.6],[92,30,.9,11],[120,30,.9],[188,40,2.2,9]],
  p:[{k:'claw',t:[84,999],n:2,st:3,f:[96,700,26],o:[104,40,30],d:7,r:.5,s:1.1,e:'in',dx:22},{k:'claw',t:[112,999],n:2,st:3,f:[-40,700,-24],o:[-34,36,-26],d:7,r:.5,s:1.1,e:'in',dx:24},{k:'claw',t:[182,999],n:6,st:1,f:[20,700],o:[22,44],dx:11,d:6,r:.5,fan:.03,s:1.3,e:'in',zz:16},{k:'claw',t:[190,999],n:10,st:1,f:[44,-120],o:[44,6],d:9,R:[120,104],P:'h',s:1.05,lean:.08}],
  fx:[[4,'roar',-170,120],[28,'whoosh'],[62,'dust',44,6,.9],[91,'steel',110,20,1],[91,'gr',110,0,.7],[119,'steel',-30,20,1],[119,'gr',-30,0,.7],[140,'crackle',-60,80,.3],[178,'slow',0,0,14],[188,'steel',44,30,2.2],[188,'gr',44,0,2],[190,'wet',44,30,1.6],[200,'roar',-100,120]],
  k:[[-14,'a',.55,.4,.3,1.1,3.6,3.1],[18,'m',-.25,-.1,.35,1.3,5.4,5],[54,'v',.45,.3,.7,.4,3.9,3.6],[74,'a',.6,.46,.3,1.6,3.7,3.4],[88,'v',-.3,-.14,1.1,.4,5,4.6],[130,'m',.35,.2,.3,.9,4.6,3.8],[166,'a',.5,.38,.25,1.6,3.6,3.3],[182,'v',.16,.02,.5,.6,4.8,4.6],[198,'a',.62,.46,.25,1.5,3.8,3.4],[232,'m',.5,.32,.55,.8,4.8,4.3]]},
 // twelve claws take their places in a ring, one by one. He closes his hand
 {t:'JAWS OF TWELVE BLADES',n:182,g:275,e:'gib',a:[[0,-275,0,'sig'],[14,-275,0,'spread'],[78,-275,0,'idle'],[110,-275,0,'choke'],[146,-275,0,'corePress'],[182,-275,0]],
  v:[[0,0,0,0,'daze'],[18,0,0,0,'daze',1,1,'vLookUp'],[34,0,20,0,'held',1,1,'vBrace'],[64,0,62,0],[92,0,64,0,'held',1,1,'vLookUp'],[126,0,66,0,'held',1,1,'vArch'],[150,0,66,0],[182,0,120,0]],h:[[148,130,2.4,6],[166,130,1.6]],
  p:[{k:'claw',t:[12,182],n:12,st:5,f:[0,116],on:'v',hold:142,d:6,R:[165,30],P:'v',aim:1,turn:.08,s:1.5}],
  fx:[...[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>[12+i*5,'steel',0,150,.3+i*.03]),[110,'steel',-275,150,.5],[134,'slow',0,0,16],[142,'whoosh'],[148,'steel',0,170,2.4],[150,'wet',0,170,2],[166,'steel',0,180,1.6],[166,'blood',0,180,1.6]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[12,'v',.35,.05,.5,1.5,5.6,5],[60,'v',-.4,-.2,.2,1.3,4.4,3.8],[90,'v',.55,.35,1,1.5,3.3,2.7],[112,'a',.6,.45,.9,1.4,3.1,2.7],[134,'m',.12,-.02,.6,1.6,6.6,6.2],[150,'v',.25,.1,.4,1.4,4.4,4.8],[210,'a',.6,.42,.6,1.35,3.7,3.2]]}],
pandaman:[
 // the first one only wants to play
 {t:'PANDA PILE-UP',n:222,g:210,e:'crush',a:[[0,-210,0,'sig'],[12,-210,0,'send'],[56,-210,0,'idle'],[92,-210,0,'spread'],[150,-210,0,'raise'],[178,-210,0,'fists'],[222,-210,0]],
  v:[[0,0,0,0,'daze'],[40,0,0,0,'daze',1,1,'vClutch'],[88,0,0,0,'daze',1,1,'vLookUp'],[104,4,0,0,'held'],[118,6,0,.25],[222,6,0,.25]],h:[[104,120,.6],[122,30,.8],[136,30,.9,1],[180,30,1.8]],
  p:[{k:'panda',t:[12,90],f:[-190,34],o:[-66,34],d:38,s:1.9,stand:1,hop:1},{k:'panda',t:[90,250],f:[-66,34],o:[-4,44],d:16,arc:150,s:1.9},{k:'panda',t:[104,250],f:[420,60],o:[50,42],d:20,arc:190,s:1.9,flip:1},{k:'panda',t:[114,250],f:[-300,60],o:[-54,46],d:20,arc:230,s:1.9},{k:'panda',t:[126,250],f:[420,60],o:[18,108],d:20,arc:260,s:2,flip:1},{k:'panda',t:[158,250],f:[0,1100],o:[-4,170],d:22,s:3.4,e:'in'}],
  fx:[[12,'whoosh'],[50,'land',-66,10],[92,'whoosh'],[105,'boom',0,60],[122,'boom',30,40],[134,'boom',-30,40],[146,'boom',0,80],[160,'whoosh'],[172,'slow',0,0,10],[180,'gr',0,0,2.6],[180,'boom',0,30,3],[181,'dust',0,20,3]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[12,'m',.2,.05,.7,1.1,5.4,5],[48,'v',-.5,-.35,.5,.8,3.9,3.3],[88,'m',.25,.08,.8,1.2,5.6,5.2],[118,'v',.4,.2,.9,.8,4.6,4.2],[148,'a',.6,.48,.4,1.8,3.5,3.2],[166,'v',.1,-.04,.5,1.4,6.2,5.8],[206,'m',.3,.2,.6,1.2,5.8,5.4],[250,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'BOWLED OVER',n:210,g:280,e:'flat',a:[[0,-280,0,'sig'],[16,-280,0,'webR'],[62,-280,0,'idle'],[90,-280,0,'raise'],[126,-280,0,'fheavy'],[146,-280,0,'overhead'],[186,-270,0,'spread'],[210,-270,0]],
  v:[[0,0,0,0,'daze'],[34,0,0,0,'daze',1,1,'vClutch'],[60,0,0,0,'daze',1,1,'vLookUp'],[84,0,0,0,'daze'],[108,0,0,0,'daze',1,1,'vLookUp'],[128,10,0,0,'daze',1,1,'vBrace'],[152,10,0,0,'held',1,1,'vArch'],[156,10,0,.25,'held',.6],[162,10,0,.25,'held',.24],[210,10,0,.25,'held',.24]],h:[[153,60,1.5,9],[160,20,1.6]],
  p:[{k:'panda',t:[24,104],f:[-250,0,30],o:[-34,0,30],d:42,arc:0,stand:1,s:.7,hop:1},{k:'panda',t:[104,128],f:[-34,0,30],o:[-70,0,220],d:20,arc:60,stand:1,s:.7},{k:'panda',t:[114,214],f:[-900,40],o:[900,40],d:82,w:-2.6,s:4,e:'lin'},{k:'smoke',t:[120,190],n:16,st:4,f:[-300,6],o:[-280,60],d:44,dx:34,sp:[20,8,30],s:.2,s1:1.1,c:'#8a837a'}],
  fx:[[18,'whoosh'],[66,'land'],[76,'land'],[104,'whoosh'],[110,'gr',-500,0,.4],[120,'gr',-400,0,.6],[130,'gr',-280,0,.8],[140,'gr',-160,0,1],[146,'slow',0,0,10],[153,'gr',0,0,2],[153,'boom',0,40],[164,'gr',140,0,1.2],[176,'gr',320,0,.8]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[20,'m',-.25,-.05,.4,.9,6.2,5.8],[56,'v',.4,.25,.5,.75,3.5,3.1],[88,'a',.5,.38,.4,1.5,3.6,3.3],[108,'v',-.95,-.75,1,1.4,3.4,3],[126,'m',.14,0,.45,1.6,8.6,8],[158,'v',.3,.15,.9,.4,5,4.6],[184,'m',-.3,-.18,.6,1.1,7,6.4],[232,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'BEAR HUG',n:216,g:170,e:'drop',a:[[0,-170,0,'sig'],[16,-170,0,'raise'],[40,-170,0,'idle'],[66,-170,0,'send'],[96,-170,0,'spread'],[112,-170,0,'clap1'],[130,-170,0,'spread'],[144,-170,0,'clap1'],[160,-170,0,'spread'],[172,-170,0,'clap1'],[190,-170,0,'idle'],[216,-150,0]],
  v:[[0,0,0,0,'daze'],[30,0,0,0,'daze'],[42,-10,0,0,'hurt'],[56,0,0,0,'daze',1,1,'vLookUp'],[82,0,0,0,'daze',1,1,'vClutch'],[96,0,0,0,'held',1,1,'vBrace'],[108,0,56,0,'held',1,1],[116,0,58,0,'held',1.08,.92],[132,0,58,0,'held',1.04,.95],[146,0,58,0,'held',1.14,.86],[162,0,58,0,'held',1.06,.92],[174,0,58,0,'held',1.24,.76,'limp'],[188,0,50,0,'held',1.02,.98,'limp'],[200,0,10,.16],[208,-10,0,.25],[216,-10,0,.25]],h:[[114,120,.7],[145,110,.9,1],[173,100,1.6,2]],
  p:[{k:'panda',t:[24,238],f:[34,900,-165],o:[34,30,-165],d:18,s:4.6,e:'in',stand:1},{k:'paw',t:[86,192],f:[-70,140,44],o:[8,125,34],d:12,s:[.62,.2,.2]},{k:'paw',t:[86,192],f:[-70,95,44],o:[8,95,34],d:12,s:[.62,.2,.2]},{k:'smoke',t:[42,84],n:10,st:1,f:[34,6,-60],o:[34,50,-60],R:[60,190],P:'h',d:36,s:.2,s1:1.1,c:'#8a837a'}],
  fx:[[18,'whoosh'],[34,'whoosh'],[42,'gr',34,0,2.4],[42,'dust',34,8,2],[74,'sub',34,100],[96,'land'],[114,'bone',0,120],[145,'bone',0,115],[164,'slow',0,0,12],[173,'bone',0,110,2],[190,'land'],[206,'dust',-10,6,.8]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[22,'m',-.2,-.05,.4,1.6,6.2,6],[50,'v',.62,.45,.7,1.9,5.4,4.9],[80,'v',-.35,-.15,.5,1.5,4.8,4.2],[110,'v',.3,.16,.9,1.5,5,4.4,0,.5],[138,'a',.55,.4,.6,1.4,3.4,3.1],[160,'v',-.2,-.06,.8,1.5,5.2,4.8,0,.5],[186,'m',.25,.12,.5,1.2,6.2,5.8],[238,'a',.6,.42,.6,1.35,3.7,3.2]]}],
yellowman:[
 {t:'YO-YO',n:214,g:140,e:'fly',a:[[0,-140,0,'sig'],[16,-140,0,'webR'],[34,-140,0,'yank0'],[46,-140,0,'light'],[62,-140,0,'webL'],[78,-140,0,'yank2'],[90,-140,0,'fheavy'],[108,-140,0,'webR'],[128,-140,0,'yank0'],[142,-140,0,'bheavy'],[166,-140,0,'idle'],[184,-140,0,'yank2'],[198,-140,0,'heavy'],[214,-150,0,'idle']],
  v:[[0,0,0,0,'daze'],[20,10,0,0,'hurt'],[34,24,0,0,'held',1,1,'vBrace'],[46,-62,20,-.05],[62,170,60,.12],[78,190,54,.14],[90,-62,30,-.04,'held',1,1,'vArch'],[112,250,110,.2],[128,262,100,.22],[142,-62,30,-.05,'held',1,1,'vArch'],[164,-52,330,.5,'held',1,1,'limp'],[184,-54,300,.9,'held',1,1,'limp'],[198,-62,20,1,'held',1,1,'vArch'],[214,460,150,1.7]],h:[[46,130,.9],[90,110,1.1],[142,150,1.3,3],[198,130,2.4,1]],
  p:[{k:'web',t:[18,202],n:2,f:'h',o:'v',L:1,s:.02,j:4},{k:'net',t:[20,46],f:[0,120],on:'v',s:.06,s1:.4}],
  fx:[[18,'whoosh'],[34,'whoosh'],[46,'steel',-60,130,.5],[62,'whoosh'],[78,'whoosh'],[108,'whoosh'],[128,'whoosh'],[142,'whoosh'],[164,'steel',-50,400,.4],[184,'whoosh'],[186,'slow',0,0,16],[198,'boom',-60,120,1.6],[199,'dust',-60,10,1.2]],
  k:[[-14,'a',-.5,-.34,.9,1.4,2.9,2.5],[14,'m',.28,.14,.6,1.25,5.2,4.8],[42,'m',-.25,-.05,.6,1.35,5.6,6],[86,'m',.18,-.02,.5,1.3,5.8,6.2],[124,'a',.6,.46,.4,1.45,3.7,3.4],[144,'m',.1,0,.25,2.6,7,7.4],[180,'a',.4,.3,.2,1.9,4.2,3.9],[196,'m',-.16,-.04,.5,1.35,5.4,6.4],[236,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'SPUN OUT OF TOWN',n:212,g:100,e:'up',a:[[0,-100,0,'sig'],[18,-82,0,'light'],[30,-80,0,'fheavy'],[52,-104,0,'webR'],[70,-104,0,'raise'],[168,-104,0,'overhead'],[180,-104,0,'swing1'],[200,-104,0,'idle'],[212,-104,0]],
  v:[[0,0,0,0,'daze'],[18,4,0,0,'hurt'],[30,6,0,0,'held'],[44,60,30,.16],[56,72,0,.25,'held'],[70,76,20,.22,'held',1,1,'vBrace'],[80,60,300,0,'held',1,1,'vArch'],[88,-104,350,-.25],[96,-250,290,-.5],[104,-300,150,-.75],[111,-250,210,-1],[118,-104,360,-1.25],[124,60,300,-1.5],[130,110,150,-1.75],[136,60,250,-2],[142,-104,380,-2.25],[148,-260,300,-2.5],[153,-300,170,-2.75],[158,-250,260,-3],[163,-104,390,-3.25],[168,70,330,-3.5],[173,120,190,-3.75],[178,70,300,-4],[182,-40,390,-4.25],[212,1100,1300,-6]],h:[[18,136,.7],[30,124,1,5],[56,30,.6]],
  p:[{k:'web',t:[54,182],n:2,f:'h',o:'v',L:1,s:.02,j:3},{k:'net',t:[56,80],f:[0,100],on:'v',s:.06,s1:.4},{k:'smoke',t:[84,190],n:14,st:7,f:[-104,8],o:[-104,60],R:[60,260],P:'h',d:44,s:.14,s1:.9,c:'#8a837a'},{k:'spark',t:[204,232],f:[700,800],d:10,s:.02,s1:.8}],
  fx:[[56,'dust',72,6,.8],[56,'whoosh'],[76,'whoosh'],[92,'whoosh'],[108,'whoosh'],[122,'whoosh'],[134,'whoosh'],[144,'whoosh'],[153,'whoosh'],[162,'whoosh'],[170,'slow',0,0,12],[181,'whoosh'],[182,'boom',0,300,1.6],[206,'steel',500,600,.6]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.28,-.12,.6,1.2,4.8,4.4],[50,'m',.25,.12,.5,1,5,4.8],[74,'m',-.1,.04,.3,2.2,8.6,9],[112,'a',.4,.25,.15,1.9,4.4,4.1],[138,'m',.12,-.06,.3,2.2,9.2,9],[176,'a',-.45,-.3,.2,2,5,5.4],[190,'v',-.12,-.05,-1.6,1,4.6,11],[234,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // caught, hoisted, and wrapped up thread by thread. The last thread is the tight one
 {t:'STUCK IN THE WEB',n:192,g:230,e:'pin',a:[[0,-230,0,'sig'],[10,-230,0,'webL'],[24,-230,0,'webR'],[38,-230,0,'webL'],[52,-230,0,'webR'],[74,-230,0,'idle'],[98,-230,0,'spread'],[136,-230,0,'webR'],[156,-230,0,'yank2'],[192,-230,0]],
  v:[[0,0,0,0,'daze'],[12,0,0,0,'held'],[34,40,60,.02],[48,60,130,.02],[66,50,130,-.03,'held',1,1,'vArch'],[78,70,130,.03],[90,50,130,-.03],[102,68,130,.02],[118,60,130,0],[156,60,130,0],[162,52,130,0],[192,60,130,0]],h:[[158,130,1.8,7]],
  p:[{k:'web',t:[10,62],n:2,f:'H',o:'v',L:1,s:.03,j:5},{k:'net',t:[22,999],f:[60,215,-40],s:.1,s1:2.4,d:26},{k:'web',t:[60,999],n:6,st:9,f:[60,215],o:'v',L:1,R:[220,220],P:'v',s:.028},{k:'cocoonw',t:[96,999],f:[0,80],on:'v',s:[.08,.1,.08],s1:[.42,.74,.42],d:40},{k:'web',t:[136,164],n:2,f:'h',o:'v',L:1,s:.035,j:2}],
  fx:[[10,'whoosh'],[24,'whoosh'],[38,'whoosh'],[52,'whoosh'],[48,'boom',60,200],[66,'steel',60,220,.3],[84,'steel',60,220,.3],[100,'whoosh'],[136,'whoosh'],[148,'slow',0,0,16],[158,'bone',60,210,2],[159,'blood',60,210,1.2]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[8,'m',-.2,0,.8,1.4,5.4,5.8],[44,'v',.4,.2,.5,1.3,4.8,4.2],[82,'v',-.45,-.28,1.1,1.4,3.6,3.1],[108,'a',.6,.46,.7,1.45,3.4,3],[130,'m',.15,0,.6,1.8,6,5.4],[154,'v',.3,.18,.8,1.2,3.9,3.4],[180,'m',.36,.24,.6,1.7,6,5.6],[212,'m',.5,.32,.55,.8,4.8,4.3]]}],
glint:[
 {t:'CARVED BY LIGHT',n:204,g:160,e:'gib',a:[[0,-160,0,'sig'],[16,-160,0,'idle'],[36,-84,0,'light'],[48,-84,0,'light2'],[70,-160,0,'eyeCharge'],[88,-160,0,'eyeBlast'],[164,-160,0,'eyeBlast'],[172,-160,0,'eyeCharge'],[204,-160,0,'eyeCharge']],
  v:[[0,0,0,0,'daze'],[36,4,0,0,'hurt'],[48,8,0,0,'hurt'],[64,8,0,0,'daze',1,1,'vClutch'],[80,6,0,0,'daze',1,1,'vBrace'],[92,0,0,0,'held',1,1,'vArch'],[166,0,6,0],[176,0,0,0,'daze',1,1,'vLookUp'],[194,0,0,0,'daze',1,1,'vClutch'],[204,0,0,0]],h:[[36,130,.7],[48,118,.7],[98,150,.6],[120,100,.6,4],[142,70,.7]],
  p:[{k:'beam',t:[88,112],f:'e',o:[-46,190],o1:[46,60],L:1,s:.045},{k:'beam',t:[112,136],f:'e',o:[-46,60],o1:[46,190],L:1,s:.045},{k:'beam',t:[136,164],f:'e',o:[0,200],o1:[0,20],L:1,s:.055},{k:'slash',t:[104,204],f:[0,125,16],r:-.16,s:1.5},{k:'slash',t:[128,204],f:[0,125,16],r:.16,s:1.5},{k:'slash',t:[156,204],f:[0,112,16],r:.25,s:1.7},{k:'smoke',t:[108,204],n:8,st:9,f:[0,120],o:[10,260],d:40,loop:1,sp:[24,30,14],s:.06,s1:.4,c:'#4a4240'}],
  fx:[[64,'whoosh'],[76,'crackle',-150,170],[88,'zap',0,170,1.2],[100,'crackle',0,120],[112,'zap',0,80,1.2],[124,'crackle',0,120],[136,'zap',0,180,1.6],[150,'crackle',0,80],[178,'steel',-160,170,.6],[188,'slow',0,0,18]],
  k:[[-14,'a',-.5,-.34,1.4,1.55,2.4,2],[14,'m',.25,.08,.6,1.25,5,4.6],[60,'v',-.5,-.36,1,1.35,3,2.7],[74,'a',.6,.42,1.5,1.6,2.2,1.8],[88,'m',-.18,-.02,.7,1.35,5.4,5.2],[114,'v',.4,.24,.9,1.3,3.4,3],[138,'m',.16,.02,.6,1.3,5.4,5],[170,'v',-.25,-.12,.9,1.35,3.2,2.8],[188,'m',.3,.2,.5,1.25,5,4.7],[226,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'KEPT IN THE AIR',n:216,g:170,e:'ash',a:[[0,-170,0,'sig'],[18,-84,0,'bheavy'],[40,-160,0,'idle'],[54,-170,0,'eyeBlast'],[134,-170,0,'eyeCharge'],[156,-170,0,'eyeBlast'],[216,-170,0]],
  v:[[0,0,0,0,'daze'],[18,0,0,0,'held',1,1,'vArch'],[40,30,220,.2],[56,34,170,.3],[62,54,280,.7,'held',1,1,'vBrace'],[78,44,210,.9],[84,24,310,1.3],[102,34,230,1.5],[108,56,350,1.9],[126,48,290,2],[150,44,330,2,'held',1,1,'vArch'],[196,44,350,2.03],[216,44,352,2.04]],h:[[18,150,1.1],[57,100,.7,3],[79,100,.7],[103,100,.8],[160,100,1.3]],
  p:[...[57,79,103].map(m=>({k:'beam',t:[m,m+7],f:'e',o:'v',L:1,s:.07})),...[57,79,103].map((m,i)=>({k:'ring',t:[m,m+18],f:[40,220+i*20],d:16,e:'out',s:.1,s1:1})),{k:'orb',t:[134,156],at:'e',f:[0,0],s:.01,s1:.1},{k:'beam',t:[156,216],f:'e',o:'v',L:1,s:.06,s1:.34},{k:'beam',t:[160,216],f:'v',o:[420,900],L:1,s:.05,s1:.26,j:3},{k:'smoke',t:[166,230],n:10,st:4,f:[0,100],on:'v',o:[10,260],d:36,sp:[20,20,10],s:.1,s1:.7,c:'#26211f'}],
  tn:[186,999,'char'],sk:[160,184,0],fx:[[18,'whoosh'],[57,'zap',30,240,1],[79,'zap',40,260,1],[103,'zap',40,300,1.1],[134,'crackle',-160,170],[146,'slow',0,0,12],[156,'zap',44,340,2.6],[172,'crackle',44,340],[186,'fire',44,340,1],[204,'crackle',44,340]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.25,-.1,.5,1.5,4.8,5.4],[48,'m',.16,0,.3,2.2,6.8,7],[88,'a',-.45,-.32,1,1.8,3,2.8],[100,'v',.25,.1,.4,1.2,5,4.6,0,.9],[130,'a',.55,.42,1.45,1.6,2.2,1.8],[154,'m',.1,-.04,.3,2.4,7.4,7.8],[184,'v',-.2,-.08,.3,1.1,4.6,4.2,0,.92],[238,'a',.6,.42,.6,1.35,3.7,3.2]]},
 // lifted off their feet, face to face. The visor flickers once, twice; then he really looks
 {t:'EYE CONTACT',n:180,g:150,e:'husk',a:[[0,-150,0,'sig'],[18,-150,0,'idle'],[36,-64,0,'choke'],[148,-64,0,'choke'],[164,-130,0,'eyeCharge'],[180,-140,0]],
  v:[[0,0,0,0,'daze'],[16,0,0,0,'daze',1,1,'vClutch'],[36,0,0,0,'held'],[58,2,12,0],[92,2,14,0,'held',1,1,'vArch'],[146,2,20,0],[156,0,0,0,'daze'],[180,0,0,0]],h:[[94,168,.6],[142,165,1.2,0]],
  p:[{k:'orb',t:[40,146],at:'e',f:[0,0,0],d:40,s:.01,s1:.05},{k:'beam',t:[66,70],f:'e',o:'vh',L:1,s:.03},{k:'beam',t:[76,81],f:'e',o:'vh',L:1,s:.04},{k:'beam',t:[92,146],f:'e',o:'vh',L:1,s:.05,s1:.17,j:1},{k:'beam',t:[104,146],f:'vh',o:[560,300],L:1,s:.03,s1:.12,j:3},{k:'beam',t:[112,146],n:8,st:4,f:'vh0',L:2,R:[10,250],P:'v',s:.035},{k:'smoke',t:[148,230],n:8,st:7,on:'v',f:[0,170],o:[6,290],d:46,sp:[12,14,12],s:.08,s1:.55,c:'#26211f'}],
  sk:[112,146,1],tn:[142,999,'char'],fx:[[36,'whoosh'],[66,'zap',0,190,.5],[76,'zap',0,190,.7],[92,'zap',0,190,1.8],[106,'zap',0,190,1.4],[120,'zap',0,190,1.8],[132,'slow',0,0,18],[134,'zap',0,195,2.4],[146,'nova',0,190,.8],[156,'dust',0,8,1]],
  k:[[-14,'a',.72,.5,.6,1.45,3.1,2.4],[24,'m',-.3,-.12,.8,1.4,4.6,3.9],[56,'m',.24,.12,1.45,1.7,3,2.5],[90,'m',-.2,-.08,1.2,1.65,3.6,3.2],[110,'v',.55,.35,.9,1.6,3.6,3],[133,'m',.12,-.04,.7,1.6,5,5.6],[152,'m',.4,.28,.55,1.1,4.4,4]]}],
pole:[
 {t:'SHORT CIRCUIT',n:204,g:140,e:'husk',a:[[0,-140,0,'sig'],[16,-140,0,'volt'],[42,-80,0,'heavy'],[60,-72,0,'clinch'],[82,-72,0,'voltOut'],[104,-72,0,'voltOut'],[116,-84,0,'idle'],[136,-72,0,'voltOut'],[176,-72,0,'voltOut'],[186,-120,0,'idle'],[204,-120,0]],
  v:[[0,0,0,0,'daze'],[24,0,0,0,'daze',1,1,'vBrace'],[42,0,0,0,'hurt'],[60,-4,0,0,'held',1,1,'held0'],[82,4,26,.02,'held',1,1,'vArch'],[86,-5,30,-.02],[90,5,26,.02],[94,-5,30,-.02],[98,5,26,.02],[104,0,24,0],[112,0,0,0,'daze',1,1,'vClutch'],[128,0,0,0,'daze',1,1,'vKneel'],[136,0,20,0,'held',1,1,'vArch'],...[140,144,148,152,156,160,164,168,172].map((m,i)=>[m,i%2?-6:6,34+i*3,i%2?-.025:.025]),[178,0,40,0],[190,0,0,0,'held',1,1,'vClutch'],[204,0,0,0]],h:[[42,118,1.1,6],[138,120,1]],
  p:[{k:'bolt',t:[18,42],n:2,f:'h',o:'l',L:1,s:.14},{k:'bolt',t:[82,104],n:3,f:'h',o:'v',L:1,s:.2,j:16},{k:'bolt',t:[82,104],n:3,f:[0,110],on:'v',L:2,R:[20,90],P:'v',s:.14,turn:3},{k:'bolt',t:[136,178],n:4,f:'h',o:'v',L:1,s:.26,j:20},{k:'bolt',t:[136,178],n:2,f:'l',o:'vh',L:1,s:.2,j:14},{k:'bolt',t:[138,178],n:8,f:[0,110],on:'v',L:2,R:[20,150],P:'v',s:.2,turn:3},{k:'bolt',t:[150,178],n:2,f:[-100,900],o:'h',L:1,s:.4},{k:'smoke',t:[180,250],n:9,st:6,f:[0,120],on:'v',o:[8,330],d:50,sp:[16,16,12],s:.1,s1:.7,c:'#26211f'}],
  sk:[82,178,1],tn:[178,999,'char'],fx:[[18,'crackle',-130,130],[42,'zap',0,120,1.2],[82,'zap',0,120,1.4],[92,'zap',0,120,1],[116,'steel',-80,130,.5],[126,'crackle',-80,130],[136,'zap',0,120,1.8],[146,'zap',0,120,1.2],[156,'zap',0,120,1.8],[166,'zap',0,120,1.2],[170,'slow',0,0,12],[177,'zap',0,120,2.6],[178,'boom',0,120],[192,'dust',0,6,.7]],
  k:[[-14,'a',.72,.55,.5,1.4,3.4,3],[20,'m',-.25,-.1,.6,1.3,5.2,4.6],[58,'m',.6,.46,1,1.5,3.4,3],[80,'v',-.4,-.26,.7,1.35,3.6,3.2],[108,'v',.45,.3,.7,1,3.2,2.8],[120,'a',-.5,-.36,.9,1.6,3,2.6],[134,'m',.14,0,.5,1.4,5,4.8],[164,'m',-.3,-.16,.4,1.4,5.4,6],[188,'m',.3,.2,.5,1.2,5.2,4.8],[226,'a',.6,.42,.6,1.4,4,3.5]]},
 // he calls one of his own. It rises behind them, crackles, creaks, and leans
 {t:'POWER LINE DOWN',n:196,g:200,e:'crush',a:[[0,-200,0,'sig'],[20,-82,0,'fheavy'],[48,-230,0,'volt'],[112,-230,0,'volt'],[126,-230,0,'yank2'],[196,-230,0,'idle']],
  v:[[0,0,0,0,'daze'],[20,8,0,0,'hurt'],[42,40,0,0,'daze',1,1,'vClutch'],[86,40,0,0,'daze',1,1,'vLookUp'],[134,40,0,0,'daze',1,1,'vBrace'],[157,40,0,0,'held'],[161,40,0,.25],[196,40,0,.25]],h:[[20,120,1],[158,150,2.2,0]],
  p:[{k:'pole',t:[46,124],f:[340,-580],o:[340,0],d:34,s:1},{k:'pole',t:[124,999],f:[340,0],fallr:.243,d:34,s:1,e:'in'},{k:'bolt',t:[70,132],n:3,st:9,f:'H',o:[340,490],L:1,s:.35},{k:'bolt',t:[158,226],n:6,st:3,f:[40,24],L:2,R:[20,180],P:'v',s:.3,turn:2},{k:'spark',t:[74,150],n:8,f:[340,500],o:[340,300],loop:1,sp:[60,40,40],s:.12,s1:.02}],
  sk:[162,180,1],fx:[[20,'zap',0,120,1],[46,'gr',340,0,1.6],[48,'dust',340,20,2],[62,'gr',340,0,1],[70,'zap',340,300,1.6],[86,'zap',340,300,1],[102,'zap',340,300,1.2],[118,'zap',340,300,1.4],[124,'bone',340,30,2],[140,'whoosh'],[148,'slow',0,0,16],[158,'gr',40,0,2.8],[158,'boom',40,10,3],[159,'dust',60,20,3],[160,'zap',40,30,3],[174,'zap',40,30,1.6]],
  k:[[-14,'a',.72,.55,.5,1.35,3.1,2.7],[14,'m',-.35,-.18,.9,1.3,4.6,4],[42,'v',.16,.02,.5,2.1,8.4,9],[82,'v',.62,.42,.5,1.5,4,3.5],[108,'a',.5,.4,.4,1.8,3.7,3.3],[122,'v',.12,.02,.6,2,8.6,8],[150,'v',.25,.12,.5,.8,5.6,5.6],[182,'m',.3,.18,.6,1.3,6.6,6.2],[224,'a',.6,.42,.6,1.35,3.7,3.2]]},
 {t:'HIGH TENSION',n:222,g:250,e:'gib',a:[[0,-250,0,'sig'],[16,-250,0,'overhead'],[34,-250,0,'pound'],[60,-250,0,'raise'],[104,-250,0,'idle'],[126,-250,0,'volt'],[158,-250,0,'raise'],[176,-250,0,'voltOut'],[222,-250,0]],
  v:[[0,0,0,0,'daze'],[36,0,0,0,'daze',1,1,'vLookUp'],[56,20,0,0,'daze',1,1,'vClutch'],[78,0,0,0,'hurt'],[88,0,0,0,'held',1,1,'vBrace'],[112,0,150,0,'held',1,1,'vArch'],[126,0,176,.02],[150,0,170,-.02],[176,0,176,0,'held',1,1,'vArch'],[222,0,182,0]],h:[[78,140,.6],[178,120,.8],[204,120,1.3,4]],
  p:[{k:'pole',t:[34,250],f:[-150,-560,-40],o:[-150,0,-40],d:20,s:1,e:'out'},{k:'pole',t:[42,250],f:[190,-560,-40],o:[190,0,-40],d:20,s:1,e:'out'},{k:'rope',t:[70,222],n:2,f:[-150,420,-40],o:'v',L:1,s:.02,j:3},{k:'rope',t:[76,222],n:2,f:[190,420,-40],o:'v',L:1,s:.02,j:3},{k:'bolt',t:[126,176],n:1,f:[-150,420],o:[190,420],L:1,s:.2},{k:'bolt',t:[178,222],n:3,f:[-150,420],o:'v',L:1,s:.4},{k:'bolt',t:[178,222],n:3,f:[190,420],o:'v',L:1,s:.4},{k:'bolt',t:[176,222],n:2,f:'h',o:[-150,420],L:1,s:.3},{k:'spark',t:[178,222],n:8,f:[0,110],on:'v',loop:1,d:8,sp:[70,70,20],s:.4,s1:.02}],
  sk:[178,222,1],fx:[[34,'gr',-150,0,1.6],[34,'dust',-150,8,1.2],[42,'gr',190,0,1.6],[42,'dust',190,8,1.2],[72,'whoosh'],[78,'steel',0,140,.8],[112,'steel',0,260,.6],[126,'crackle',0,420],[140,'crackle',0,420],[152,'crackle',0,420],[166,'slow',0,0,14],[177,'zap',0,260,2.6],[188,'zap',0,260,1.6],[198,'zap',0,260,2],[206,'zap',0,260,2.4],[214,'zap',0,260,2.6],[221,'nova',0,260,.9]],
  k:[[-14,'a',.72,.55,.5,1.4,3.4,3],[14,'m',-.2,-.04,.35,1.8,7,7.4],[52,'v',.45,.3,.4,1.6,3.8,3.4],[74,'m',.15,0,.4,2,7,6.6],[108,'v',-.35,-.2,.2,1.3,4,3.6],[128,'a',.55,.42,.5,1.6,3.5,3.1],[162,'v',.3,.16,1,1.35,2.8,2.5],[176,'m',-.1,.06,.3,2.3,7.6,8.4],[244,'a',.6,.42,.6,1.4,4,3.5]]}]};
for(const c in FIN)for(const S of FIN[c]){S.g=S.g||82;S.p=S.p||[];S.h=S.h||[];S.fx=S.fx||[]; // fill in what a key leaves out from the key before it
  for(const[K,D]of[[S.a,[0,-S.g,0]],[S.v,[0,0,0,0,,1,1]]])K.forEach((k,i)=>{const p=i?K[i-1]:D;for(let j=1;j<D.length;j++)if(j!==4&&k[j]===undefined)k[j]=p[j]});S.v.forEach((k,i)=>{const p=S.v[i-1],lies=q=>q&&Math.abs(Math.abs(q[3])-.25)<.06&&q[2]<=12;if(lies(k)&&!k[7]&&(k[4]||!lies(p))){k[4]='held';k[7]='vLie'}});if(!S.k)direct(S)}
const finS=g=>g.fk>=0&&(g.phase==='fatal'||g.phase==='end')?FIN[g.F[g.win].ch.id][g.fk]:null,finM=(g,S)=>g.phase==='fatal'?g.pt-FAT_IN:S.n+g.pt,finD=g=>Math.sign(g.fvx-g.fx)||1;
function finAt(K,m){let i=0;while(i<K.length-1&&K[i+1][0]<=m)i++;const a=K[i],b=K[i+1];if(!b||m<=a[0])return a;const q=(m-a[0])/(b[0]-a[0]),e=q*q*(3-2*q);return a.map((v,j)=>j&&typeof v==='number'?lerp(v,b[j],e):v)}
const FIN_WAIT=300,FAT_IN=14;
function startFatal(g,k){const a=g.F[g.win],v=g.F[g.fv],d=v.x>=a.x?1:-1,gap=FIN[a.ch.id][k].g*(a.ch.scale+v.ch.scale)/2;g.phase='fatal';g.pt=0;g.finShot=-1;v.vp='';g.fk=k;g.proj=[];g.slow=0;a.dir=d;v.dir=-d;g.fx=cl(v.x-d*gap,45,W-45);g.fvx=cl(g.fx+d*gap,45,W-45);if(Math.abs(g.fvx-g.fx)<gap-1)g.fx=cl(g.fvx-d*gap,45,W-45);
  for(const f of[a,v]){f.vx=f.vy=0;f.mv=null;f.buf=null;f.landT=0}startMv(a,'fdash');a.vx=0;v.state='daze';sfx('whoosh',{heavy:1});sfx('roar',{x:a.x})}
function endFatal(g,txt){g.phase='end';g.pt=0;g.slow=100;g.endText=txt;const v=g.F[g.fv];v.state='ko';v.koT=0;v.mv=null}
function finFx(g,[,k,x=0,y=0,p=1,c],d,x0=g.fvx){const X=x0+d*x,Y=G-y,A=(g.act?.f||g.F[g.win]).ch.accent;if(k==='slow'){g.slow=p;return}g.shake=Math.max(g.shake,p*({gr:12,boom:10,ex:14,zap:6,fire:5,bone:6}[k]||2));
  if(k==='gr'){breakGround(X,Math.min(2.2,p),A);sfx('boom',{x:X});if(p>1.4)sfx('sub')}
  else if(k==='zap'){sfx(p>.7?'zap':'crackle',{x:X});flashLight(X,Y,c||A,12+16*p);if(p>1.5)g.flashV=Math.max(g.flashV||0,.12*p)}
  else if(k==='nova'){nova(X,Y,c||A,p,.6);sfx('boom',{x:X});flashLight(X,Y,c||A,40)}
  else if(k==='fire'){sfx('whoosh',{heavy:1});flashLight(X,Y,'#ff7a20',30*p);if(!quiet)for(let i=0;i<5*p;i++)puff(wx(X)+R(-.3,.3),wy(Y)+R(-.4,.5),R(0,.3),i%2?'#ff6a18':'#2a1a14',R(.6,1.2)*p**.5,R(.4,.9),.7,R(-.8,.8),R(.5,1.8))}
  else if(k==='ex'){nova(X,Y,'#ff8a2a',1.6*p**.6,.5);sfx('boom',{x:X});sfx('sub');flashLight(X,Y,'#ffb060',60);g.flashV=.25*Math.min(2,p);shockAt(X,Y,Math.min(1.3,.5*p));if(!quiet)for(let i=0;i<9*p;i++)puff(wx(X)+R(-.5,.5)*p**.5,wy(Y)+R(-.5,.5),R(-.2,.4),i%3?'#3a302a':'#ff8a30',R(.8,1.8)*p**.4,R(.5,1.3),.75,R(-2.4,2.4),R(-.3,2))}
  else if(k==='dust'||k==='dark'){sfx(k==='dark'?'shadow':'land',{x:X});if(!quiet)for(let i=0;i<10*p;i++)puff(wx(X)+R(-.5,.5),wy(Y)+R(-.3,.5),R(-.3,.4),k==='dark'?(i%2?'#1a0c2c':'#4a2280'):'#8a837a',R(.7,1.5),R(.5,1.2),.6,R(-1.3,1.3),R(.1,.9))}
  else if(k==='fw'){sfx('crackle',{x:X});flashLight(X,Y,FW[g.pt%5],30);if(!quiet)for(let i=0;i<12;i++){const a=R(0,6.3);chunk(wx(X),wy(Y),.1,Math.cos(a)*R(2,5),Math.sin(a)*R(2,5)+2,R(-1,2),R(.012,.025),FW[i%5])}}
  else if(k==='blood'||k==='wet'){sfx('wet',{x:X});blood(X,Y,d,p,30);blood(X,Y,-d,p,20)}
  else if(k==='steel')sfx('steel',{x:X});else if(k==='whoosh')sfx('whoosh',{heavy:1});else sfx(k,{x:X})}
// ----- the win screen: the winner turns to the viewer and plays their own victory act, then stays in its last part. Display only: nothing here touches the fight
// n: length in frames · b: beats [frame, clip, pose, {ts clip speed, at clip start, r turns made so far, y height in metres, f flips made so far (backwards), z metres towards the viewer, q frames to reach the pose; the face, 0 to 1: sh shout, sm smile, se brows down, pa teeth clenched, ey eyes closed}]; no clip: the last one plays on · lp: once played, only the part from this frame on repeats (a beat must start there) · k: camera, see WLOW and the others · p, fx: like the finishers', measured from the winner · ha: champion hidden [from, to] · wf: weapon thrown up and caught [from, to, height, turns] · sf: shield thrown round the body [from, to] · z: camera distance
// how the arms and legs are held in the acts: the direction each bone points (+z to the viewer, +y up, -x the champion's right)
const R2=(a,b)=>({RightArm:a,RightForeArm:b}),L2=(a,b)=>({LeftArm:a,LeftForeArm:b}),flip=v=>[-v[0],v[1],v[2]],B2=(a,b)=>({...R2(a,b),...L2(flip(a),flip(b))}),K2=(a,b)=>({RightUpLeg:a,RightLeg:b,LeftUpLeg:flip(a),LeftLeg:flip(b)});
const HIP=[[-.72,-.72,-.15],[.74,-.4,.4]],UPR=R2([-.25,1,.1],[-.05,1,.06]),HIPL=L2(...HIP.map(flip)),HIPR=R2(...HIP),HIPS=B2(...HIP),HIPLU=R2([-.8,-.55,-.3],[.5,-.7,.5]),FLEX=B2([-1,.1,.12],[.16,1,.1]),CRAB={Spine:[0,.93,.36],...B2([-.72,-.6,.35],[.66,-.25,.7])},WIDE=B2([-1,.12,.25],[-.85,.35,.4]),
 KNEEL={RightUpLeg:[-.22,-.12,1],RightLeg:[-.04,-1,-.05],LeftUpLeg:[.14,-1,-.08],LeftLeg:[.06,-.16,-1],dy:-.17},HORSE=K2([-.6,-.8,.25],[-.02,-1,-.12]),LOTUS={...K2([-.86,-.12,.55],[.9,-.22,.38]),Spine:[0,1,.02]},TUCK=K2([-.3,-.15,.95],[-.05,-.75,-.65]),
 BOW={Spine:[0,.74,.68],Neck:[0,.75,.65],...R2([-.42,-.72,.5],[.82,.1,.55]),...L2([.95,-.2,-.25],[.95,.05,-.2])};
// how each champion holds themselves on the select screen, on the cards and in the middle: [clip, pose]; no two alike
// Yellowman's low perch: right knee up by the shoulder, left leg stretched out to the side, right hand on the floor, left arm cocked behind him, eyes up
const PERCH={Spine:[-.05,.80,.62],Spine1:[-.08,.76,.65],Spine2:[-.08,.80,.60],Neck:[.05,.86,.5],RightUpLeg:[-.62,.30,.72],RightLeg:[.10,-1,-.42],LeftUpLeg:[.90,-.16,.40],LeftLeg:[.93,-.42,-.04],...R2([-.10,-1,.22],[.08,-1,.16]),...L2([.80,.18,-.56],[.42,.62,-.62])};
const IDLE='Idle_Loop',HOLD={
volkar:[IDLE,{...R2([-.50,-.86,.10],[-.42,-.50,.76]),...HIPL,Blade:[-.10,1,.05]}],
kade:[IDLE,B2([-.62,-.8,.15],[-.5,-.7,.5])],
ravenna:[IDLE,{Neck:[0,1,.12],...B2([-.85,-.35,.35],[-.5,.65,.6])}],
bulwark:[IDLE,{Neck:[0,.95,.3],...B2([-.8,-.42,.4],[.8,.05,.55])}],
chris:[IDLE,{...R2([-.62,-.76,.20],[-.42,-.05,.91]),Blade:[-.26,.95,.16],...L2([.5,-.55,.55],[-.95,.62,.12])}],
dt:[IDLE,{...R2([-.62,-.78,.10],[-.45,-.40,.80]),Blade:[-.12,1,.02],...L2([.6,-.75,.25],[.35,-.75,.55])}],
ember:[IDLE,{Neck:[0,1,.05],...B2([-.55,-.7,.4],[-.5,.3,.85])}],
viridia:[IDLE,{...L2([.85,.05,.5],[.75,.4,.45]),...R2([-.55,-.7,.4],[.55,-.05,.8])}],
thunraz:[IDLE,{...R2([-.7,-.45,.5],[-.3,.75,.6]),Blade:[-.35,.75,-.55],...L2([.55,-.65,.5],[-.35,.45,.8])}],
kestrel:[IDLE,{...R2([-.45,-.1,.9],[-.35,.15,1]),...L2([.55,-.8,-.1],[.35,-.9,.2])}],
mohan:[IDLE,{...R2([-.88,.08,.42],[.72,.66,.16]),...L2([.4,-.88,.15],[.1,-.9,.4])}],
brakka:[IDLE,FLEX],
skein:[IDLE,{Spine:[-.08,1,0],...R2([-.6,.75,.25],[-.1,1,.1]),...L2([.6,-.7,.35],[-.75,.3,.55])}],
abra:[IDLE,{...R2([-.5,-.35,.8],[-.1,.95,.35]),...L2([.45,-.75,.5],[-.7,.05,.7])}],
dhamaka:[IDLE,{Spine:[.06,1,-.08],...B2([-.9,.05,.4],[-.5,.7,.5]),Blade:[-.45,.85,-.2]}],
onyx:[IDLE,P3.coreBrace],
mayavi:[IDLE,{Neck:[.08,.97,.25],...B2([-.5,-.68,.5],[.6,.6,.5])}],
jamuni:[IDLE,{...R2([-.8,-.55,-.3],[.5,-.7,.5]),...L2([.7,-.35,.6],[-.15,.6,.8])}],
lucy:[IDLE,{...L2([.9,.1,.5],[.5,.85,.3]),...HIPLU}],
clawman:[IDLE,{Spine:[.08,.97,.2],...R2([-.8,.35,.3],[-.1,.95,.3]),...L2([.6,-.6,.5],[-.35,-.05,.95])}],
pandaman:[IDLE,HIPS],
yellowman:['Crouch_Idle_Loop',PERCH],
glint:[IDLE,{Neck:[.06,1,.02],...R2([-.35,-.82,.45],[.3,.85,.42]),...L2([.42,-.85,.3],[-.92,.08,.42])}],
pole:[IDLE,{...R2([-1,.02,.05],[-.05,1,.05]),...L2([1,.02,.05],[.05,-1,.05]),Spine:[-.1,1,0]}]};
// how each champion arrives before the first round, once each, ending in their own pose; see tickAct for the beats. Props are measured from their spot
const HP=id=>HOLD[id][1]||P3.none,HANG=K2([-.12,-1,.12],[-.05,-1,-.3]),DOWN=B2([-.35,-1,.05],[-.15,-1,.2]),CLAWS=B2([-.75,-.45,.5],[-.25,.45,.85]);
// legs for standing about: weight on the right leg and the left one easy (CONTRA) or the other way round (CONTRL), one foot ahead (STRIDE), a deep lunge to the right (LUNGE), seated with crossed legs (SIT), a foot up on something (FOOTUP)
const CONTRA={RightUpLeg:[-.07,-1,-.03],RightLeg:[-.01,-1,-.06],LeftUpLeg:[.30,-1,.24],LeftLeg:[.12,-1,-.18]},CONTRL={LeftUpLeg:[.07,-1,-.03],LeftLeg:[.01,-1,-.06],RightUpLeg:[-.30,-1,.24],RightLeg:[-.12,-1,-.18]},STRIDE={RightUpLeg:[-.14,-.95,.36],RightLeg:[-.05,-1,-.10],LeftUpLeg:[.16,-.97,-.20],LeftLeg:[.10,-.9,-.42]},
 LUNGE={RightUpLeg:[-.82,-.45,.42],RightLeg:[.05,-1,-.12],LeftUpLeg:[.66,-.75,.02],LeftLeg:[.68,-.72,-.14],dy:-.14},SIT={RightUpLeg:[-.22,-.10,1],RightLeg:[-.03,-1,.08],LeftUpLeg:[-.10,.10,1],LeftLeg:[-.30,-.85,.42]},FOOTUP={RightUpLeg:[-.34,-.30,.90],RightLeg:[-.02,-1,-.02],LeftUpLeg:[.14,-1,-.06],LeftLeg:[.04,-1,-.10]},
 BACKL=L2([.5,-.85,-.30],[-.45,-.62,-.62]),POMMEL={...R2([-.34,-.82,.46],[.62,-.34,.70]),...L2([.34,-.82,.46],[-.62,-.34,.70]),Blade:Object.assign([.01,-1,.06],{plant:[.40,1.04]})};
// where the camera stands in the acts, from: [frame, angle from, angle to, eye height, looks at height, distance from, distance to, how far right of the middle they stand (0 to 1), the same at the end]
const WLOW=(t,u=.3,a=-.38)=>[t,a,a+.14,.32,1.22,3.9,3.5,u],WFACE=(t,u=.44,a=.36)=>[t,a,a-.15,1.6,1.58,2.15,1.95,u],WMID=(t,u=.42,a=-.3)=>[t,a,a+.16,1.35,1.30,3.1,2.85,u],WFULL=(t,z=5.1,a=.32)=>[t,a,a-.2,1.05,1.02,z,z-.3,.42],WOPEN=(t=0,z=4.7,a=.62)=>[t,a,a-.28,.85,1.08,z,z-.4,.10,.24];
const WINS={
// the old warden: two sweeps, calls the storm into his blade, then stands guard with one hand behind his back
volkar:{n:470,lp:270,k:[WOPEN(0,5.2),WLOW(86,.24),WFACE(196),WFULL(270)],
 b:[[0,'Sword_Attack',,{se:.9,sh:.3}],[84,'Idle_Loop',{...UPR,...HIPL,...STRIDE,Neck:[-.05,1,-.22]},{q:14,se:.9,sh:.3}],[108,,{...UPR,...HIPL,...STRIDE,Neck:[-.05,1,-.22]},{sh:1,se:1}],[184,,{...R2([-.62,-.72,.30],[-.40,-.12,.90]),Blade:[-.02,1,.03],...BACKL,...CONTRA,Neck:[-.10,.96,.30]},{q:26,se:.7}],[270,,{...R2([-.62,-.72,.30],[-.40,-.12,.90]),Blade:[-.02,1,.03],...BACKL,...CONTRA,Neck:[0,1,.08]},{q:34,se:.55}],[372,,{...R2([-.62,-.72,.30],[-.40,-.12,.90]),Blade:[-.02,1,.03],...BACKL,...CONTRA,Neck:[.16,.98,.14]},{q:40,se:.3}]],
 p:[{k:'bolt',t:[108,168],n:4,st:8,f:[-240,900],dx:160,o:'h',L:1,s:.6},{k:'ring',t:[108,150],n:2,st:12,f:[0,4],hz:1,d:26,e:'out',s:.3,s1:2.2}],fx:[[26,'whoosh'],[56,'whoosh'],[108,'zap',-10,230,2],[124,'zap',-10,230,2],[132,'gr',0,0,1.3],[206,'steel',-40,10]]},
// the blade runner: spinning kick, both blades drawn apart from a deep lunge, one of them raised before the visor
kade:{n:430,lp:270,k:[WOPEN(0,5),WLOW(92,.2,.42),WFACE(186,.44,-.4),WFULL(270)],
 b:[[0,'MX_kick_spin',,{se:.8}],[92,'Idle_Loop',{...B2([-.25,-.35,.9],[.75,.6,.35]),...LUNGE},{q:12,se:1}],[126,,{Spine:[0,.96,.28],...B2([-.95,-.12,.35],[-.75,-.35,.45]),...LUNGE,Neck:[0,1,.1]},{q:6,sh:.6,se:1}],[186,,{...R2([-.62,-.30,.72],[.30,.92,.24]),...L2([.62,-.75,-.22],[.42,-.86,-.28]),...CONTRA,Neck:[.12,1,.02]},{q:28,se:.5}],[270,'Idle_FoldArms_Loop',{...CONTRA},{sm:.3,q:22}],[350,,{...CONTRA,Neck:[.26,.97,.04],Spine:[-.05,1,-.04]},{sm:.6,q:26}]],
 p:[{k:'slash',t:[128,150],f:[0,125,60],r:.13,s:1.9},{k:'slash',t:[128,150],f:[0,125,60],r:-.13,s:1.9},{k:'spark',t:[214,236],at:'h',f:[0,46,6],d:18,s:.14,s1:.02}],fx:[[30,'whoosh',0,120],[128,'zap',0,125,1],[128,'whoosh'],[214,'steel',0,160]]},
// the veil's queen: comes forward, cracks the whip, and sits down on a throne that grows out of her own shadow
ravenna:{n:520,lp:320,k:[[0,.12,.02,1.0,1.25,4.2,3.6,.05,.12],WLOW(92,.2,.40),[150,-.46,-.22,.7,1.0,4.6,4.3,.34],WFACE(262,.44,.30),WFULL(320,4.9,.36)],
 b:[[0,'Walk_Loop',{...HIPL,...R2([-.52,-.82,.18],[-.30,-.80,.45]),Neck:[0,1,.02]},{z:-2.3,se:.4}],[1,,{...HIPL,...R2([-.52,-.82,.18],[-.30,-.80,.45]),Neck:[0,1,.02]},{z:0,q:86,e:'lin',se:.4,sm:.3}],[88,'WHIP_crack',,{se:.9,sh:.45}],[148,'Idle_Loop',{Neck:[0,1,-.16],Spine:[0,1,-.10],...B2([-.85,-.35,.35],[-.5,.65,.6]),...CONTRA},{q:32,ey:.8}],[236,,{...SIT,Spine:[.06,1,-.12],...R2([-.70,-.52,.42],[-.28,-.30,.90]),...L2([.62,-.52,.58],[-.42,.80,.10]),Neck:[.10,1,.02]},{q:34,y:.10,se:.3,sm:.5}],[320,,{...SIT,Spine:[.06,1,-.12],...R2([-.70,-.52,.42],[-.28,-.30,.90]),...L2([.62,-.52,.58],[-.42,.80,.10]),Neck:[.20,.98,.06]},{q:36,y:.10,sm:.75}],[420,,{...SIT,Spine:[-.02,1,-.10],...R2([-.30,-.30,.90],[0,.35,.94]),...L2([.62,-.52,.58],[-.42,.80,.10]),Neck:[-.04,1,.04]},{q:30,y:.10,sm:.4,se:.4}]],
 p:[{k:'pool',t:[142,520],f:[0,2],hz:1,d:40,s:.2,s1:1.15},{k:'tendril',t:[150,520],n:8,st:4,f:[0,-90,-95],o:[0,62,-95],d:55,R:[105,105],P:'h',turn:.03,s:1.5,lean:-.05},{k:'tendril',t:[206,520],n:7,st:2,f:[0,-60,-8],o:[0,16,-8],d:26,R:[25,25],P:'h',s:.62,lean:.02},{k:'tendril',t:[212,520],n:3,st:3,f:[-34,-90,-46],o:[-34,58,-46],dx:34,d:30,s:[1.1,1.35,1.1]}],fx:[[110,'whoosh'],[124,'zap',30,110,.5],[146,'dark',0,30,1.6],[208,'dark',0,20,1.4]]},
// the mountain: pounds the floor until it answers, tears a slab out of it and breaks it over his own head
bulwark:{n:520,lp:340,k:[WOPEN(0,5),WLOW(74,.22,.36),[152,-.34,-.16,1.1,1.45,5.4,5.1,.30],WFACE(262,.44,.34),WFULL(340)],
 b:[[0,'Idle_Loop',{...HORSE,...P3.fists},{sh:.6,se:1}],[34,,{...HORSE,Spine:[0,.72,.7],Neck:[0,.9,.35],...B2([-.3,-.85,.5],[-.05,-1,.15])},{q:6,sh:.8}],[74,,{...HORSE,...P3.fists},{sh:.7,se:1}],[104,,{...HORSE,Spine:[0,.66,.75],Neck:[0,.9,.35],...B2([-.3,-.85,.5],[-.05,-1,.15]),dy:-.10},{q:5,sh:1}],[158,,{...HORSE,Spine:[0,.66,.75],Neck:[0,.9,.35],...B2([-.34,-.82,.5],[.10,-.95,.35]),dy:-.10},{q:14,pa:.7}],[186,,{...HORSE,Spine:[0,1,-.08],...B2([-.52,.80,.24],[.16,1,.12]),Neck:[0,1,-.12]},{q:26,pa:.9}],[250,,{...HORSE,Spine:[0,.96,.24],Neck:[0,.95,.28],...B2([-.80,.36,.44],[.30,.72,.62])},{q:5,sh:.9,se:1}],[284,,{...HORSE,Spine:[0,1,-.05],...B2([-.72,-.62,.20],[-.42,-.72,.52]),Neck:[0,1,-.05]},{q:16,se:1}],[340,'Idle_FoldArms_Loop',{...CONTRA},{q:20,se:.7}],[430,,{...CONTRA,Neck:[-.12,.97,.20]},{q:26,se:.5}]],
 p:[{k:'slab',t:[40,520],n:2,f:[-100,-70,-70],o:[-100,30,-70],dx:200,d:9,e:'out',r:.02,s:[.3,1.1,.3]},{k:'slab',t:[108,520],n:2,f:[-140,-130,-130],o:[-140,70,-130],dx:280,d:9,e:'out',r:-.015,s:[.36,2.1,.36]},{k:'slab',t:[164,251],at:'H',f:[0,16,6],s:[.62,.34,.42],r:.02}],fx:[[38,'gr',0,0,1.4],[106,'gr',0,0,2.2],[164,'gr',0,0,.8],[251,'dust',0,200,1.8],[251,'boom',0,190,2],[251,'bone',0,190]]},
// the executive: two clean cuts, flicks the blade clean, straightens his tie and looks at his watch
chris:{n:560,lp:360,k:[WOPEN(0,4.8),WLOW(60,.22,-.42),WMID(118,.40,.34),WFACE(188,.44,-.34),WMID(278,.44,.26),WFULL(360)],
 b:[[0,'CUT_flat',,{se:1,sh:.3}],[58,'CUT_rise',,{se:1,sh:.6}],[116,'Idle_Loop',{...R2([-.74,-.60,.28],[-.70,-.64,.30]),Blade:[-.80,-.52,.30],...HIPL,...STRIDE,Neck:[-.20,.97,.10]},{q:9,se:.7}],[158,,{...R2([-.45,-.75,.45],[-.2,.95,-.35]),...HIPL,...CONTRA,Neck:[0,1,.06]},{q:22,se:.4}],[190,,{...R2([-.45,-.75,.45],[-.2,.95,-.35]),...L2([.42,-.62,.62],[-.92,.2,.35]),...CONTRA,Neck:[.12,1,.12]},{q:18,sm:.2}],[222,,{...R2([-.45,-.75,.45],[-.2,.95,-.35]),...L2([.46,-.60,.62],[-.94,.10,.32]),...CONTRA,Neck:[-.10,1,.04]},{q:7,sm:.4}],[238,,{...R2([-.45,-.75,.45],[-.2,.95,-.35]),...L2([.42,-.62,.62],[-.92,.22,.35]),...CONTRA,Neck:[.06,1,.04]},{q:7,sm:.6}],[276,,{...R2([-.45,-.75,.45],[-.2,.95,-.35]),...L2([.50,-.42,.76],[-.82,.36,.44]),...CONTRA,Neck:[.12,.93,.34]},{q:18,se:.4}],[360,,{...POMMEL,...STRIDE,Neck:[0,1,.03]},{q:28,sm:.35,se:.3}],[460,,{...POMMEL,...STRIDE,Neck:[-.16,.98,.05],Spine:[-.04,1,-.03]},{q:32,sm:.7}]],
 p:[{k:'slash',t:[26,44],f:[0,120,50],r:.02,s:1.8},{k:'slash',t:[84,104],f:[0,120,50],r:-.18,s:1.9},{k:'spark',t:[366,384],f:[0,4,34],d:16,s:.12,s1:.02}],fx:[[22,'whoosh'],[80,'whoosh'],[84,'steel',0,120],[116,'whoosh'],[364,'steel',0,6]]},
// two of a kind: dances with his spirit twin, knocks fists with him, and stands back to back
dt:{n:560,lp:360,tw:[[0,125],[150,146],[232,146],[300,72],[560,72]],k:[[0,.30,.05,1.0,1.02,5.7,5.4,.05],WLOW(156,.02,.30),[232,-.30,-.12,1.35,1.30,3.6,3.3,.20],[360,.30,.08,1.05,1.02,5.2,4.9,.34]],
 b:[[0,'Dance_Loop',,{sm:.9}],[150,'Idle_Loop',{...L2([.92,-.34,.18],[.96,.18,.12]),...R2([-.62,-.72,.30],[-.40,-.12,.90]),Blade:[-.10,1,.03],...CONTRA,Neck:[.26,.96,.06]},{q:20,sm:.6}],[176,,{...L2([.62,-.66,.40],[.62,.62,.44]),...R2([-.62,-.72,.30],[-.40,-.12,.90]),Blade:[-.10,1,.03],...CONTRA,Neck:[.26,.96,.06]},{q:12,sm:.4,se:.5}],[194,,{...L2([.95,-.18,.24],[1,.06,.14]),...R2([-.62,-.72,.30],[-.40,-.12,.90]),Blade:[-.10,1,.03],...CONTRA,Neck:[.26,.96,.06],Spine:[.10,1,.05]},{q:5,sh:.8}],[238,,{...UPR,...HIPL,...HORSE},{q:14,sh:.9,se:.6}],[320,,{...R2([-.62,-.55,.5],[-.08,1,.1]),...HIPL,...CONTRL},{q:26,sm:.6,r:-.09}],[360,,{...R2([-.62,-.62,.42],[-.30,.20,.92]),Blade:[-.08,1,.03],...L2([.5,-.6,.55],[-.88,.18,.42]),...CONTRL,Neck:[-.10,1,.04]},{q:26,sm:.7,r:-.09}],[460,,{...R2([-.62,-.62,.42],[-.30,.20,.92]),Blade:[-.08,1,.03],...L2([.5,-.6,.55],[-.88,.18,.42]),...CONTRL,Neck:[.16,.98,.02]},{q:26,sm:1,r:-.09}]],
 p:[{k:'spark',t:[195,218],at:'l',f:[4,2,6],d:18,s:.3,s1:.04},{k:'ring',t:[195,226],at:'l',f:[4,2,6],d:24,e:'out',s:.05,s1:.8},{k:'bolt',t:[250,318],n:4,st:8,f:[-240,900],dx:160,o:'h',L:1,s:.5},{k:'ring',t:[250,290],n:2,st:14,f:[0,4],hz:1,d:30,e:'out',s:.3,s1:2.4}],fx:[[30,'drum'],[60,'drum'],[90,'drum'],[120,'drum'],[195,'zap',50,140,1.2],[195,'drum'],[250,'gr',0,0,1],[250,'zap',0,230,1.5]]},
// the fire queen: walks in with a flame in her palm, spins it into a wheel of fire and blows the rest at the viewer
ember:{n:520,lp:340,k:[[0,-.10,.02,1.0,1.25,4.3,3.7,.05,.10],WOPEN(78,5,.4),WLOW(134,.24),WFACE(226,.42,.16),WFULL(340)],
 b:[[0,'Walk_Loop',{...HIPL,...R2([-.36,-.52,.78],[-.10,.36,.93])},{z:-2.1,se:.3}],[1,,{...HIPL,...R2([-.36,-.52,.78],[-.10,.36,.93])},{z:0,q:76,e:'lin',sm:.3}],[78,'Idle_Loop',{...B2([-.92,-.02,.38],[-.88,.32,.35]),...CONTRA},{q:36,r:1,se:.7}],[126,,{Spine:[0,1,-.14],...B2([-.55,.85,.1],[-.25,1,.1]),...STRIDE,Neck:[0,1,-.2]},{q:14,r:1,sh:.8,se:1}],[222,,{...R2([-.40,-.52,.76],[.40,.66,.64]),...HIPL,...CONTRA,Neck:[0,.98,.12]},{q:24,r:1,sm:.4}],[262,,{...R2([-.34,-.42,.84],[.30,.48,.82]),...HIPL,...CONTRA,Neck:[0,.95,.24]},{q:10,r:1,sh:.4}],[340,,{...R2([-.62,-.50,.60],[-.40,.42,.82]),...HIPL,...CONTRA,Neck:[.08,1,0]},{q:26,r:1,sm:.7}],[440,,{...R2([-.62,-.50,.60],[-.40,.42,.82]),...HIPL,...CONTRL,Neck:[-.16,.98,.04]},{q:34,r:1,sm:.4,se:.3}]],
 p:[{k:'orb',t:[4,268],at:'h',f:[0,10],d:20,s:.01,s1:.055,c:'#ff7a20'},{k:'flame',t:[6,268],n:6,st:1,at:'h',f:[0,6],o:[0,60],d:20,loop:1,sp:[5,3,5],s:.16,s1:.04},{k:'flame',t:[84,214],n:18,st:0,f:[0,4],o:[0,150],d:34,loop:1,R:[95,80],P:'h',turn:.6,s:.3,s1:.07},{k:'orb',t:[84,214],n:8,f:[0,18],o:[0,135],d:60,loop:1,R:[92,70],P:'h',turn:.75,s:.045,s1:.012,c:'#ff7a20'},{k:'ring',t:[84,214],f:[0,4],hz:1,d:24,e:'out',s:.2,s1:.95,c:'#ff6a18'},{k:'flame',t:[264,300],n:14,at:'h',f:[2,6,8],o:[16,34,190],d:26,loop:1,sp:[26,18,20],s:.10,s1:.26},{k:'orb',t:[344,520],at:'h',f:[0,10],d:20,s:.01,s1:.06,c:'#ff7a20'},{k:'flame',t:[344,520],n:5,st:1,at:'h',f:[0,6],o:[0,42],d:22,loop:1,sp:[5,3,5],s:.14,s1:.04}],fx:[[84,'fire',0,60,1.4],[128,'gr',0,0,.6],[128,'fire',0,60,1.4],[264,'whoosh'],[264,'crackle',0,150]]},
// the hex: rises into the air, conducts her circles, and shuts them all with a snap of the fingers
viridia:{n:540,lp:380,k:[WOPEN(0,4.8),[60,-.40,-.20,.45,1.55,4.6,4.3,.30],WFACE(176,.42,.28),WLOW(300,.36,-.3),WFULL(380)],
 b:[[0,'Idle_Loop',{...B2([-.6,-.6,.45],[-.2,.35,.9]),...CONTRA},{se:.6}],[50,,{...B2([-.9,.05,.35],[-.7,.6,.35]),...K2([-.1,-1,.06],[-.05,-1,-.25]),Neck:[0,1,-.1]},{y:.42,q:60,ey:.6}],[176,,{...R2([-.62,-.18,.74],[-.30,.80,.52]),...L2([.88,-.18,.36],[.72,.52,.44]),...K2([-.1,-1,.06],[-.05,-1,-.25]),Neck:[.14,.98,.06]},{y:.42,q:26,sm:.4}],[232,,{...L2([.62,-.18,.74],[.30,.80,.52]),...R2([-.88,-.18,.36],[-.72,.52,.44]),...K2([-.1,-1,.06],[-.05,-1,-.25]),Neck:[-.14,.98,.06]},{y:.42,q:26,sm:.5}],[284,,{...UPR,...L2([.6,-.75,.2],[.3,-.8,.5]),...K2([-.1,-1,.06],[-.05,-1,-.25])},{y:.42,q:14,se:.8}],[312,,{...HIPL,...R2([-.35,-.4,.8],[-.2,.8,.55]),...CONTRA,Spine:[0,.95,.22]},{q:14,se:.9}],[380,,{...HIPL,...R2([-.42,-.46,.74],[-.24,.74,.60]),...CONTRA,Neck:[.10,1,.04]},{q:26,sm:.6}],[460,,{...HIPL,...R2([-.42,-.46,.74],[-.02,.66,.74]),...CONTRA,Neck:[-.16,.98,.06]},{q:26,sm:.3,se:.3}]],
 p:[{k:'hexring',t:[50,302],f:[0,6],hz:1,d:40,s:.3,s1:1.1,w:.25},{k:'hexring',t:[70,300],f:[0,60],o:[0,120],hz:1,d:60,s:.2,s1:.95,w:-.4},{k:'orb',t:[90,300],n:5,st:5,f:[0,125],R:[30,95],P:'h',d:40,turn:.22,s:.055},{k:'orb',t:[384,540],n:3,at:'h',f:[0,16],R:[4,13],P:'h',d:30,turn:.9,s:.022}],fx:[[52,'zap',0,20,1],[300,'nova',0,130,1.3],[300,'steel',0,190],[312,'dust',0,6,.8]]},
// the storm's son: throws the hammer up, catches it with the lightning, drives it into the ground and laughs
thunraz:{n:520,lp:340,wf:[34,112,1.25,3],k:[WOPEN(0,5),[92,-.44,-.24,.30,1.50,4.5,4.1,.24],WLOW(178,.26,.36),WFACE(252,.44,.32),WFULL(340)],
 b:[[0,'Idle_Loop',{...R2([-.45,-.8,.4],[-.15,-.2,.95]),...HIPL,...STRIDE},{sm:.4}],[24,,{...R2([-.6,-.35,.7],[-.25,.9,.35]),...HIPL,...STRIDE,Neck:[-.1,1,-.3]},{q:8,sm:.4}],[100,,{...UPR,...HIPL,...HORSE,Spine:[0,1,-.08]},{sh:1,se:1,q:12}],[168,,{...UPR,...L2([.8,-.4,-.2],[.6,-.4,.5]),...HORSE,Spine:[0,1,-.16],Neck:[0,1,-.1]},{sh:.8,se:1,q:10}],[184,,{...KNEEL,Spine:[-.10,.72,.66],Neck:[.05,.92,.34],...R2([-.40,-.74,.56],[-.05,-.90,.42]),...L2([.80,-.16,-.42],[.70,.20,-.50])},{sh:.9,se:1,q:5}],[252,,{...R2([-.5,-.72,.4],[-.22,.95,-.3]),...HIPL,...CONTRA,Spine:[0,1,-.13],Neck:[0,1,-.16]},{q:28,sm:1,sh:.3}],[340,,{...R2([-.5,-.72,.4],[-.22,.95,-.3]),...HIPL,...CONTRA,Neck:[.08,1,.05]},{q:26,sm:.7}],[430,,{...R2([-.5,-.72,.4],[-.22,.95,-.3]),...HIPL,...CONTRA,Spine:[.04,1,-.10],Neck:[-.10,1,-.10]},{q:22,sm:1,sh:.4}]],
 p:[{k:'bolt',t:[112,170],n:4,st:7,f:[-240,900],dx:160,o:'h',L:1,s:.7},{k:'ring',t:[112,154],n:2,st:12,f:[0,4],hz:1,d:26,e:'out',s:.3,s1:2.3},{k:'ring',t:[188,230],n:2,st:10,f:[0,4],hz:1,d:24,e:'out',s:.3,s1:2.4}],fx:[[34,'whoosh'],[112,'steel',0,220],[112,'zap',0,220,2.4],[174,'whoosh'],[188,'gr',0,0,2.2],[188,'zap',0,20,1.4]]},
// the flyer: lifts off, salutes from the air, drops onto one knee
kestrel:{n:540,lp:390,z:5.7,k:[[0,.50,.30,.25,.55,3.2,3.0,.16],[76,-.42,-.22,.35,1.65,4.9,4.6,.30],WFACE(168,.42,.32),[244,.42,.30,.30,.95,4.2,3.8,.30],WFULL(390)],
 b:[[0,'Idle_Loop',{...K2([-.12,-1,.1],[-.06,-1,-.1]),...B2([-.55,-.85,-.05],[-.4,-.9,.1]),Neck:[0,.96,.26]}],[34,,{...K2([-.1,-1,.04],[-.05,-1,-.3]),...B2([-.62,-.78,-.05],[-.55,-.80,.1]),Neck:[0,1,-.05]},{y:.42,q:50}],[150,,{...K2([-.1,-1,.04],[-.05,-1,-.3]),...R2([-.85,.05,.5],[.72,.62,.2]),...L2([.5,-.85,0],[.35,-.92,.1])},{y:.42}],[236,,{...TUCK,...B2([-.7,-.5,-.3],[-.5,-.6,.4]),Spine:[0,.9,.4]},{y:.62,q:14}],[256,,{...KNEEL,Spine:[0,.80,.58],Neck:[0,.9,.36],...R2([-.35,-.9,.3],[-.05,-1,.12]),...L2([.8,-.1,-.5],[.7,.2,-.6])},{q:9}],[318,,{...KNEEL,Spine:[0,.95,.20],Neck:[0,1,.02],...R2([-.35,-.9,.3],[-.05,-1,.12]),...L2([.7,-.6,-.2],[.4,-.7,.4])},{q:20}],[390,,{...HIPS,...CONTRA},{q:30}],[470,,{...HIPL,...R2([-.85,.05,.5],[.72,.62,.2]),...CONTRA},{q:14}]],
 p:[...['f','g'].map(f=>({k:'flame',t:[28,250],n:7,at:f,f:[0,-8],o:[0,-44],d:9,loop:1,sp:[2,2,2],s:.16,s1:.05,c:'#7fd8ff'})),{k:'ring',t:[266,304],n:2,st:8,f:[0,4],hz:1,d:22,e:'out',s:.3,s1:2.4}],fx:[[30,'dust',0,8,1],[30,'whoosh'],[266,'gr',0,0,1.5],[266,'dust',0,8,1.4]]},
// the captain: the shield flies round him and comes home; he drives it into the ground, then salutes
mohan:{n:540,lp:380,sf:[52,150],k:[WOPEN(0,5),[52,.34,-.30,1.0,1.10,5.3,5.1,.16],WMID(150,.34,.36),WLOW(222,.30),WFACE(290,.44,.32),WFULL(380)],
 b:[[0,'Shield_OneShot',,{se:.9}],[40,'Idle_Loop',{...L2([.7,.35,.6],[.45,.75,.5]),...HIPR,...STRIDE,Neck:[.2,.98,.05]},{q:10,sm:.3}],[146,,{...L2([.62,-.1,.8],[.1,.85,.5]),...HIPR,...STRIDE},{q:8,se:.8}],[196,,{...L2([.7,.55,.4],[.35,.9,.2]),...HIPR,...HORSE,Spine:[0,1,-.1]},{q:14,se:1,sh:.4}],[222,,{...KNEEL,...L2([.34,-.70,.62],[.05,-.72,.70]),...R2([-.70,-.65,-.28],[-.35,-.80,.48]),Spine:[0,.86,.50],Neck:[0,.95,.30]},{q:6,se:1,sh:.8}],[290,,{...L2([.4,-.88,.15],[.1,-.9,.4]),...HIPR,...CONTRA,Neck:[0,1,.05]},{q:26,se:.4}],[330,,{...R2([-.88,.08,.42],[.72,.66,.16]),...L2([.4,-.88,.15],[.1,-.9,.4]),...CONTRA},{q:12,se:.4,sm:.2}],[380,,{...R2([-.88,.08,.42],[.72,.66,.16]),...L2([.4,-.88,.15],[.1,-.9,.4]),...CONTRA},{q:12,sm:.4}],[446,,{...L2([.42,-.62,.62],[-.55,-.05,.82]),...HIPR,...CONTRA,Neck:[.08,1,.02]},{q:24,sm:.8}]],
 p:[{k:'ring',t:[226,262],n:2,st:8,f:[0,4],hz:1,d:22,e:'out',s:.3,s1:2.1}],fx:[[52,'whoosh'],[96,'whoosh'],[150,'steel',50,140],[226,'gr',0,0,1.4],[226,'steel',0,30]]},
// the unchained: beats his chest, breaks the floor, pulls until there would be no chain left, and roars into the lens
brakka:{n:540,lp:350,k:[WOPEN(0,5),WLOW(60,.24,.34),[176,-.42,-.28,.5,1.05,5.2,4.9,.24],WFACE(236,.40,.24),[292,-.22,-.10,.55,1.30,3.6,2.5,.36],WFULL(350,5.2)],
 b:[[0,'Idle_Loop',{...HORSE,...CRAB,Neck:[0,1,-.05]},{sh:1,se:1}],[60,,{...HORSE,...R2([-.6,-.35,.7],[.95,.25,.2]),...L2([.8,-.3,.3],[.3,.3,.9]),Spine:[-.10,1,.05]},{q:8,sh:.8,se:1}],[80,,{...HORSE,...L2([.6,-.35,.7],[-.95,.25,.2]),...R2([-.8,-.3,.3],[-.3,.3,.9]),Spine:[.10,1,.05]},{q:8,sh:.8,se:1}],[100,,{...HORSE,...R2([-.6,-.35,.7],[.95,.25,.2]),...L2([.8,-.3,.3],[.3,.3,.9]),Spine:[-.10,1,.05]},{q:8,sh:.9,se:1}],[120,,{...HORSE,...L2([.6,-.35,.7],[-.95,.25,.2]),...R2([-.8,-.3,.3],[-.3,.3,.9]),Spine:[.10,1,.05]},{q:8,sh:.9,se:1}],[150,,{...HORSE,...P3.fists,Spine:[0,1,-.16]},{q:14,sh:1,se:1}],[180,,{...HORSE,Spine:[0,.62,.78],Neck:[0,.9,.4],...B2([-.3,-.85,.5],[-.05,-1,.15]),dy:-.12},{q:5,sh:1,se:1}],[236,,{...HORSE,Spine:[0,.96,.26],Neck:[0,.92,.36],...B2([-.52,-.52,.68],[.86,.02,.50])},{q:18,pa:1,se:1}],[290,,{...HORSE,Spine:[0,1,-.16],Neck:[0,1,-.12],...B2([-.96,-.06,.24],[-.82,.26,.50])},{q:5,sh:1,se:1}],[350,,{...HORSE,...FLEX,Neck:[0,1,-.02]},{q:22,sh:.3,se:.8}],[440,,{...HORSE,...CRAB,Neck:[0,1,.02]},{q:12,sh:1,se:1}]],
 fx:[[2,'roar'],[66,'sub',0,120],[86,'sub',0,120],[106,'sub',0,120],[126,'sub',0,120],[184,'gr',0,0,2.4],[184,'dust',0,20,1.8],[292,'steel',0,130],[294,'roar'],[296,'dust',0,8,1.6]]},
// the spider: up a thread, arms folded upside down, and down again onto all fours
skein:{n:560,lp:400,z:5.5,k:[WOPEN(0,5),[46,-.30,-.12,1.0,1.35,5.2,4.9,.24],[150,.24,.08,.84,.88,3.7,3.4,.40],[268,.34,.20,.30,.86,3.9,3.5,.36],WFULL(400)],
 b:[[0,'Idle_Loop',{...HIPS,...CONTRA}],[42,,{...TUCK,...B2([-.5,.2,.6],[-.2,.6,.6])},{y:.5,f:-.5,r:.5,q:34}],[92,,{...K2([-.3,-1,.25],[.32,-.85,-.35]),...B2([-.55,-.82,.05],[-.3,-.9,.3])},{y:.26,f:-.5,r:.5}],[150,,{...K2([-.3,-1,.25],[.32,-.85,-.35]),...B2([-.55,-.62,.55],[.92,.12,.36]),Neck:[.14,.98,.05]},{y:.26,f:-.5,r:.5,q:22}],[214,,{...K2([-.3,-1,.25],[.32,-.85,-.35]),...R2([-.95,.05,.3],[-.35,1,.15]),...L2([.55,-.62,.55],[-.92,.12,.36]),Neck:[-.14,.98,.05]},{y:.26,f:-.5,r:.5,q:14}],[270,,{...TUCK,...B2([-.5,.2,.6],[-.2,.6,.6])},{y:.5,f:-1,r:1,q:28}],[298,'Crouch_Idle_Loop',{Spine:[.05,.72,.68],Neck:[0,.8,.6],...R2([-.35,-.9,.25],[-.15,-1,.1]),...L2([.8,.05,-.5],[.6,.4,-.6])},{f:-1,r:1,q:9}],[400,'Idle_Loop',{...HP('skein'),...CONTRA},{f:-1,r:1,q:26}],[480,'Idle_Loop',{...HP('skein'),...CONTRA,Neck:[.22,.97,.05]},{f:-1,r:1,q:26}]],
 p:[{k:'web',t:[42,270],f:'f',o:[0,900],L:1,s:.016}],fx:[[38,'whoosh'],[298,'dust',0,6,.8],[298,'land']]},
// the doctor of hours: bows, opens the great clock behind him, stops it with a finger and checks his watch
abra:{n:600,lp:400,k:[WOPEN(0,4.8),[92,-.30,-.12,1.0,1.30,5.6,5.3,.34],WFACE(214,.42,.28),WMID(306,.40,.26),WFULL(400)],
 b:[[0,'Idle_Loop',{...BOW,...CONTRL},{q:30,ey:.7}],[92,,{...R2([-.85,.1,.45],[-.55,.75,.35]),...L2([.62,-.62,.42],[.42,-.10,.90]),...STRIDE,Neck:[0,1,-.08]},{q:26,se:.5,sh:.3}],[214,,{...R2([-.42,-.40,.82],[.10,.94,.32]),...L2([.62,-.70,.30],[-.72,-.22,.62]),...CONTRA,Neck:[.10,1,.04]},{q:22,sm:.4}],[262,,{...R2([-.52,-.18,.84],[-.30,.72,.62]),...L2([.62,-.70,.30],[-.72,-.22,.62]),...CONTRA,Neck:[.04,1,.02]},{q:6,sm:.6,se:.4}],[306,,{...L2([.40,-.62,.68],[-.60,.30,.74]),...R2([-.60,-.76,.22],[-.10,-.92,.38]),...CONTRA,Neck:[.12,.90,.42]},{q:22,se:.4}],[400,,{...HP('abra'),...CONTRA},{q:26,sm:.6}],[500,,{...HP('abra'),...CONTRL,Neck:[-.14,.98,.06]},{q:28,sm:.3,se:.3}]],
 p:[{k:'clock',t:[95,600],f:[0,150,-70],d:26,e:'out',s:.1,s1:1.15},{k:'hand',t:[100,262],f:[0,150,-60],s:1.05,w:.9},{k:'hand',t:[100,262],f:[0,150,-60],s:.7,w:.12},{k:'hand',t:[262,600],f:[0,150,-60],s:1.05,r:-.09},{k:'hand',t:[262,600],f:[0,150,-60],s:.7,r:.21},{k:'wing',t:[110,600],n:9,st:3,f:[0,40],o:[0,200],d:110,loop:1,R:[60,130],P:'h',turn:.12,sp:[20,30,20],s:.13}],fx:[[95,'nova',0,150,.9],[150,'ui'],[180,'ui'],[210,'ui'],[240,'ui'],[262,'steel',0,150]]},
// the conductor: leads the fireworks like an orchestra, gives them the last bar and takes his bow before the biggest bang
dhamaka:{n:600,lp:420,k:[WOPEN(0,4.9),WMID(56,.30,-.28),[150,-.36,-.16,.4,1.45,5.4,5.0,.30],WMID(300,.40,.24),WFULL(420)],
 b:[[0,'Idle_Loop',{...R2([-.45,-.1,.85],[-.1,.7,.7]),...L2([.55,-.2,.8],[.2,.6,.75]),...CONTRA},{se:.5}],...[34,54,74,94,112,128].map((t,i)=>[t,,i%2?{...R2([-.85,.15,.5],[-.6,.7,.4]),...L2([.85,.15,.5],[.6,.7,.4]),Spine:[.08,1,-.05],...CONTRA}:{...R2([-.4,-.3,.85],[.5,.45,.7]),...L2([.4,-.3,.85],[-.5,.45,.7]),Spine:[-.08,1,.10],...CONTRL},{q:15,sm:.3+i*.1,ey:i%2?0:.6}]),[150,,{...UPR,...L2([.6,.7,.2],[.3,1,.2]),Spine:[0,1,-.14],...HORSE},{q:8,sh:.9,sm:.5}],[236,'Dance_Loop',{...UPR,...L2([.6,.7,.2],[.3,1,.2])},{sm:1,sh:.3}],[306,'Idle_Loop',{...BOW,...CONTRL,Spine:[0,.62,.80]},{q:22,ey:.8}],[372,,{...BOW,...CONTRL,Spine:[0,.62,.80]},{ey:.8}],[420,,{...HIPL,...R2([-.5,-.3,.8],[-.2,.7,.7]),...CONTRA},{q:26,sm:.8}],[510,,{...HIPL,...R2([-.5,-.3,.8],[.12,.72,.66]),...CONTRA,Neck:[.16,.98,-.04]},{q:16,sm:1,sh:.3}]],
 p:[{k:'rocket',t:[56,100],n:3,st:10,f:[-190,0,-120],o:[-190,300,-120],dx:190,d:30,e:'out',s:.8},...[[86,-120,250,0],[104,95,265,1],[186,-150,235,3],[204,40,290,2],[222,125,220,4],[262,-95,265,1],[358,-20,270,0],[362,-130,235,3],[366,120,250,4],[372,40,315,2],[450,100,240,2],[520,-60,285,1]].map(([t,x,y,c])=>({k:'orb',t:[t,t+46],n:12,f:[x,y,-130],o:[x,y-22,-130],R:[4,72],d:44,e:'out',s:.05,s1:.008,c:['#ff5a2a','#ffb019','#ffe14a','#59e6ff','#9dff6a'][c]})),{k:'rocket',t:[156,220],n:4,st:12,f:[-230,0,-140],o:[-230,330,-140],dx:150,d:26,e:'out',s:.8},{k:'rocket',t:[330,372],n:4,st:4,f:[-170,0,-140],o:[-150,280,-140],dx:95,d:28,e:'out',s:.8}],
 fx:[[86,'fw',-120,250],[104,'fw',95,265],[152,'zap',0,230,1],[186,'fw',-150,235],[204,'fw',40,290],[222,'fw',125,220],[262,'fw',-95,265],[358,'fw',-20,270],[362,'fw',-130,235],[366,'fw',120,250],[372,'fw',40,315],[450,'fw',100,240],[520,'fw',-60,285]]},
// the furnace: opens the core, sends the rockets up, and walks away from what comes down without looking back
onyx:{n:540,lp:360,k:[[0,.16,.02,1.15,1.30,3.4,2.9,.16],WLOW(62,.24),[132,-.10,.08,.45,1.15,6.2,5.6,.26,.40],[262,.36,.20,1.15,1.36,4.7,4.4,.42],WFULL(360,6.2)],
 b:[[0,'Idle_Loop',P3.corePress],[62,,{...P3.coreBrace,...HORSE},{q:10}],[128,'Walk_Loop',{...B2([-.62,-.76,.16],[-.42,-.72,.52]),Neck:[0,.97,.20]},{q:16,ts:.8}],[129,,{...B2([-.62,-.76,.16],[-.42,-.72,.52]),Neck:[0,.97,.20]},{z:1.5,q:128,e:'lin'}],[262,'Idle_Loop',{...B2([-.62,-.76,.16],[-.42,-.72,.52]),...STRIDE,Neck:[-.10,.98,.10]},{z:1.5,q:16}],[360,'Idle_FoldArms_Loop',{...CONTRA},{z:1.5,q:22}],[450,,{...CONTRA,Neck:[.24,.96,.08]},{z:1.5,q:30}]],
 p:[{k:'ring',t:[4,62],n:4,st:10,f:[0,128,18],d:26,s:1,s1:.06},{k:'rocket',t:[66,120],n:6,st:5,f:[-60,150,-10],o:[-190,480,-40],dx:0,alt:1,d:34,e:'in',r:-.06,s:.7},{k:'orb',t:[8,150],at:'v',f:[0,4,16],d:70,s:.03,s1:.1}],fx:[[64,'nova',0,128,.6],[68,'whoosh'],[176,'ex',-250,60,1.3],[196,'ex',230,80,1.3],[226,'ex',-150,120,1.1],[244,'ex',120,60,1.4],[268,'ex',-260,90,.9]]},
// the trickster: juggles daggers, vanishes in the middle of it, and turns up much closer with a finger on his lips
mayavi:{n:640,lp:460,ha:[[276,312]],k:[WOPEN(0,4.8),WMID(110,.30,-.36),[206,-.30,-.10,1.0,1.15,4.9,4.7,.24],[318,.10,.22,1.62,1.60,3.0,2.8,.44],WFULL(460,5.3)],
 b:[[0,'Idle_Loop',{...B2([-.4,-.55,.7],[.02,.35,.95]),...CONTRA},{sm:.4}],...[...Array(11)].map((_,i)=>[24+i*22,,{...(i%2?{...R2([-.4,-.42,.8],[.02,.75,.7]),...L2([.4,-.62,.65],[-.02,.12,1])}:{...R2([-.4,-.62,.65],[.02,.12,1]),...L2([.4,-.42,.8],[-.02,.75,.7])}),...(i<6?CONTRA:CONTRL),Neck:[i%2?.08:-.08,1,i>7?.10:-.05]},{q:14,sm:.5}]),[262,,{Spine:[0,1,-.05],...B2([-.6,-.5,.6],[.5,.7,.5]),...CONTRA},{q:10,se:.8}],[312,,{...R2([-.44,-.62,.66],[.52,.80,.34]),...HIPL,...CONTRL,Neck:[.10,.99,.08]},{q:4,z:.85,sm:.9}],[388,,{...WIDE,Spine:[0,1,-.08],...STRIDE},{q:16,z:.85,sm:1,sh:.35}],[460,,{...HP('mayavi'),...CONTRA},{z:.4,q:30,sm:.7}],[556,,{...HP('mayavi'),...CONTRL,Neck:[-.16,.98,.08]},{z:.4,q:30,sm:.4,se:.4}]],
 p:[{k:'dagger',t:[18,262],n:3,f:[-34,118,40],o:[34,118,40],d:66,loop:1,arc:85,w:1.6,s:.8,e:'lin'},{k:'ghost',t:[390,452],n:2,f:[-20,70,-20],o:[-150,70,-20],dx:0,alt:1,d:40,s:1,e:'out'}],fx:[[274,'dark',0,90,2.4],[276,'zap',0,100,1],[310,'dark',0,100,2.4],[312,'nova',0,120,.7],[390,'dark',0,60,1.4]]},
// the ascetic strongman: blasts a ring from his palm, floats among his crystals, and comes down flexing
jamuni:{n:600,lp:430,k:[WOPEN(0,5),WMID(62,-.44,-.36,.28),[128,-.30,-.02,.55,1.45,5.4,5.0,.26],[282,.40,.26,.92,.98,2.4,2.2,.42],WLOW(366,.34,.34),WFULL(430,5.2)],
 b:[[0,'Idle_Loop',{...HIPR,...L2([.35,-.35,.9],[.02,.95,.35]),...CONTRA},{se:.7}],[62,,{...HIPR,...L2([.3,.05,1],[.02,.1,1]),...STRIDE,Spine:[0,.96,.25]},{q:6,sh:.6,se:1}],[122,,{...LOTUS,...B2([-.55,-.72,.42],[.1,-.45,.9]),Neck:[0,1,.04]},{y:.62,q:56,ey:1}],[340,,{...LOTUS,...B2([-.55,-.72,.42],[.1,-.45,.9]),Neck:[0,1,.02]},{y:.62,ey:0,se:.6}],[366,,{...HORSE,...P3.fists,Spine:[0,.92,.38]},{q:12,se:1}],[384,,{...HORSE,...FLEX,Neck:[0,1,-.1]},{q:8,sh:.9,se:1}],[430,,{...CONTRA,...L2([1,.1,.12],[-.16,1,.1]),...HIPR,Neck:[.34,.94,.10]},{q:28,sm:.5}],[520,,{...CONTRL,...R2([-1,.1,.12],[.16,1,.1]),...HIPL,Neck:[-.34,.94,.10]},{q:28,sm:.7}]],
 p:[{k:'ring',t:[64,102],n:3,st:7,f:[24,140,60],d:22,e:'out',s:.1,s1:1.3},...['#ff4a4a','#ffd04a','#4aff7a','#4ab0ff','#c04aff'].map((c,i)=>({k:'crystal',t:[132,366],c,f:[0,150],R:[20,135],P:'h',d:50,turn:.13,turn0:i/5,s:[.09,.17,.09]})),{k:'ring',t:[126,366],f:[0,3],hz:1,d:40,s:.1,s1:.75},{k:'ring',t:[140,366],f:[0,3],hz:1,d:40,s:.1,s1:.5}],fx:[[64,'zap',20,140,1.4],[378,'gr',0,0,1.8],[384,'nova',0,130,1]]},
// the acrobat: spins inside a bubble of colour, opens her mirror and waves goodbye
lucy:{n:540,lp:380,k:[WOPEN(0,4.8),[32,.40,-.20,.9,1.05,5.3,5.0,.16],WLOW(124,.24,.3),WMID(210,.42,.26),WMID(286,-.34,.40),WFULL(380)],
 b:[[0,'Idle_Loop',{...WIDE,...STRIDE}],[30,,{...B2([-.5,.8,.1],[.35,1,.1]),...K2([-.05,-1,.03],[-.02,-1,-.05])},{r:2,q:80,y:.10}],[122,,{...L2([.9,.1,.5],[.5,.85,.3]),...HIPLU,...CONTRA},{r:2,q:12}],[210,,{...L2([.72,-.30,.62],[-.10,.86,.50]),...HIPLU,...CONTRL,Neck:[.18,.97,.10]},{r:2,q:24}],[286,,{...B2([-.8,-.55,.1],[-.75,-.35,.35]),RightUpLeg:[-.05,-.92,.4],RightLeg:[.3,-1,-.3],LeftUpLeg:[.05,-.95,-.12],LeftLeg:[-.12,-1,-.4],Spine:[0,.93,.36],Neck:[0,.92,.4]},{r:2,q:26}],[380,,{...HP('lucy'),...CONTRA},{r:2,q:26}],...[460,476,492,508].map((t,i)=>[t,,{...HIPLU,...L2([.72,.1,.6],[i%2?-.3:.45,1,.25]),...CONTRA,Neck:[.12,.99,.02]},{r:2,q:13}])],
 p:[{k:'bubble',t:[30,122],f:[0,95],d:30,e:'out',s:.2,s1:1.18,w:.3},{k:'disc',t:[126,276],at:'l',f:[6,14,10],d:22,e:'out',s:.05,s1:.33,w:.5}],fx:[[32,'zap',0,100,1],[122,'steel',0,100],[128,'zap',40,150,1]]},
// the claw: two raking cuts, a howl at the sky, then a long look over his own knuckles
clawman:{n:540,lp:360,k:[WOPEN(0,4.6,.5),[50,-.38,-.24,.34,1.36,4.7,4.4,.22],[120,.40,.24,.34,1.36,4.7,4.4,.26],[194,.30,.10,.5,1.66,3.9,3.5,.40],[280,-.32,-.16,1.4,1.46,3.7,3.4,.42],[360,.32,.12,1.12,1.14,6,5.7,.42]],
 b:[[0,'Crouch_Idle_Loop',{Spine:[0,.70,.72],Neck:[0,.8,.6],...B2([-.55,-.80,.25],[.10,-.80,.60])}],[52,'Idle_Loop',{...HORSE,Spine:[.1,.95,.2],...R2([-.75,.65,.1],[-.2,1,.1]),...L2([.6,-.7,.2],[.3,-.3,.9])},{q:14}],[78,,{...LUNGE,Spine:[-.12,.85,.5],...R2([.25,-.5,.85],[.6,-.7,.4]),...L2([.7,-.5,-.4],[.5,-.2,-.6])},{q:6}],[116,,{...HORSE,Spine:[-.1,.95,.2],...L2([.75,.65,.1],[.2,1,.1]),...R2([-.6,-.7,.2],[-.3,-.3,.9])},{q:12}],[136,,{...HORSE,Spine:[.12,.85,.5],...L2([-.25,-.5,.85],[-.6,-.7,.4]),...R2([-.7,-.5,-.4],[-.5,-.2,-.6]),dy:-.08},{q:6}],[194,,{...HORSE,Spine:[0,1,-.22],Neck:[0,.9,-.42],...B2([-.7,-.55,-.2],[-.6,-.1,.7])},{q:16}],[284,,{...CONTRA,...R2([-.42,-.58,.68],[.46,.72,.50]),...L2([.62,-.74,.22],[.30,-.86,.40]),Neck:[.06,.96,.24]},{q:22}],[360,,{...HP('clawman'),...CONTRA},{q:26}],[450,,{...HP('clawman'),...CONTRA,Neck:[.16,.95,.24]},{q:26}]],
 p:[{k:'slash',t:[82,114],n:3,f:[-20,95,90],dx:18,dy:28,r:-.12,s:1.5},{k:'slash',t:[140,172],n:3,f:[20,95,90],dx:-18,dy:28,r:.12,s:1.7},{k:'spark',t:[306,326],at:'h',f:[8,6,6],d:18,s:.10,s1:.02}],fx:[[80,'steel',0,120],[138,'steel',0,120],[200,'roar'],[200,'zap',0,150,.7],[306,'steel',0,150]]},
// the panda's friend: calls the little ones, dances with them and takes the cheers
pandaman:{n:580,lp:380,k:[WOPEN(0,4.8),[44,.24,.02,.55,.80,5.6,5.3,.20],[196,.34,.10,.55,.82,5.2,4.9,.28],WMID(300,.40,.28),WFULL(380,5.4)],
 b:[[0,'Idle_Loop',{...L2([.85,-.1,.45],[-.6,.2,.8]),...HIPR,...CONTRA}],[38,,{...B2([-1,.1,.1],[-1,.15,.2]),...HORSE},{q:10}],[110,'Dance_Loop',,{sm:.8}],[290,'Idle_Loop',{...HORSE,...FLEX},{q:12}],[380,,{...HIPS,...CONTRA},{q:24}],[470,,{...UPR,...HIPL,...CONTRL},{q:16}]],
 p:[...[[-74,45,.6],[66,60,.56],[-128,-90,.85],[112,-100,.85]].map(([x,z,k],i)=>({k:'panda',t:[44+i*10,600],f:[x*2.2,0,z],o:[x,0,z],d:34,arc:70,stand:1,s:k,hop:1})),],fx:[[42,'whoosh',0,0],[44,'dust',-120,20,1],[54,'dust',120,20,1]]},
// the web-slinger: a line from each wrist, over backwards, down into his low perch; nets the lens and drops back into it
yellowman:{n:620,lp:400,k:[WOPEN(0,5),[66,-.34,-.20,.9,1.35,5.3,5.0,.24],[128,.40,.24,.55,.72,3.4,3.1,.36],[214,.10,.16,1.35,1.35,3.7,3.5,.34],[330,-.36,-.24,.38,.75,4.0,3.7,.34],[400,.34,.12,.85,.80,4.5,4.2,.40]],
 b:[[0,'Idle_Loop',{...P3.webR,...STRIDE}],[34,,{...P3.webL,...STRIDE},{q:10}],[72,,{...TUCK,...B2([-.4,.1,.8],[-.1,.3,.9])},{y:.9,f:-.5,q:18}],[90,,{...TUCK,...B2([-.4,.1,.8],[-.1,.3,.9])},{y:0,f:-1,q:18}],[110,'Crouch_Idle_Loop',PERCH,{f:-1,q:7}],[176,,{...PERCH,Neck:[-.14,.90,.40]},{f:-1,q:20}],[210,'Idle_Loop',{...R2([-.2,.1,1],[0,.15,1]),...L2([.6,-.7,.1],[.3,-.6,.6]),...LUNGE},{f:-1,q:9}],[296,,{...R2([-.7,.3,.65],[.1,1,.25]),...HIPL,...CONTRA,Neck:[.16,.98,.04]},{f:-1,q:18}],[336,,{...TUCK,...B2([-.4,.1,.8],[-.1,.3,.9])},{y:.62,f:-1.5,q:15}],[352,,{...TUCK,...B2([-.4,.1,.8],[-.1,.3,.9])},{y:0,f:-2,q:15}],[368,'Crouch_Idle_Loop',PERCH,{f:-2,q:7}],[400,'Crouch_Idle_Loop',PERCH,{f:-2,q:20}],[500,,{...PERCH,Neck:[.20,.88,.42],...L2([.62,-.30,.72],[.30,.80,.52])},{f:-2,q:26}]],
 p:[{k:'web',t:[6,66],f:'h',o:[-300,330,-40],L:1,s:.018},{k:'web',t:[38,66],f:'l',o:[300,330,-40],L:1,s:.018},{k:'web',t:[214,234],f:'h',o:[-36,132,205],L:1,s:.016},{k:'net',t:[224,322],f:[-22,135,120],o:[-26,130,205],d:9,e:'out',s:.05,s1:.5}],fx:[[4,'whoosh'],[36,'whoosh'],[72,'whoosh'],[110,'dust',0,6,1],[110,'land'],[214,'whoosh'],[336,'whoosh'],[368,'dust',0,6,1],[368,'land']]},
// the beam: walks in, writes across the sky with his eyes, straightens the visor and points at whoever is watching
glint:{n:540,lp:370,k:[[0,-.06,.06,1.05,1.30,4.2,3.6,.05,.14],[72,.40,.26,1.58,1.60,2.3,2.0,.40],[126,-.34,-.16,.45,1.60,5.4,5.0,.26],WMID(262,.10,.40),WFULL(370)],
 b:[[0,'Walk_Loop',{...B2([-.42,-.90,.12],[-.20,-.92,.34])},{z:-2}],[1,,{...B2([-.42,-.90,.12],[-.20,-.92,.34])},{z:0,q:70,e:'lin'}],[72,'Idle_Loop',{...R2([-.62,.1,.75],[.72,.72,-.12]),...L2([.55,-.8,.2],[-.25,-.85,.45]),...CONTRA,Neck:[0,.96,.26]},{q:16,se:.6}],[126,,{...R2([-.62,.1,.75],[.72,.72,-.12]),...L2([.7,-.68,-.15],[.5,-.8,.1]),...STRIDE,Neck:[.25,1,-.3],Spine:[.05,1,-.08]},{q:12,sh:.7,se:1}],[250,,{...R2([-.3,-.1,.95],[-.05,.2,1]),...L2([.55,-.8,.2],[-.25,-.85,.45]),...CONTRA,Neck:[.08,.99,.04]},{q:12,sm:.6}],[272,,{...R2([-.3,.02,.95],[-.05,.62,.78]),...L2([.55,-.8,.2],[-.25,-.85,.45]),...CONTRA,Neck:[.14,.98,-.02]},{q:7,sm:.9}],[370,,{...HP('glint'),...CONTRA},{q:26,sm:.6}],[460,,{...HP('glint'),...CONTRL,Neck:[-.14,.99,.02]},{q:26,sm:.3}]],
 p:[{k:'beam',t:[134,242],f:'e',o:[-420,520,120],o1:[340,560,120],d:104,L:1,s:.09},{k:'spark',t:[96,116],at:'e',f:[0,4,12],d:18,s:.12,s1:.02},{k:'spark',t:[270,292],at:'h',f:[0,4,12],d:20,s:.1,s1:.02}],fx:[[96,'steel',0,160],[134,'zap',0,170,2],[186,'crackle',0,170],[270,'zap',0,140,.8]]},
// the pole: jerks through his switches, takes the strike with both arms out, and hums
pole:{n:560,lp:400,k:[WOPEN(0,5),WMID(92,.30,-.30),WLOW(186,.26,.34),[330,.10,-.06,.40,1.50,5.6,5.2,.26],WFULL(400,5.3)],
 b:[...[0,30,60,90,120,150].map((t,i)=>[t,i?undefined:'Idle_Loop',i%2?{...R2([-1,.02,.05],[-.05,1,.05]),...L2([1,.02,.05],[.05,-1,.05]),Spine:[.12,1,0],Neck:[.2,.98,0],...CONTRA}:{...R2([-1,.02,.05],[-.05,-1,.05]),...L2([1,.02,.05],[.05,1,.05]),Spine:[-.12,1,0],Neck:[-.2,.98,0],...CONTRL},{q:5}]),[186,,{...HORSE,...B2([-.8,-.45,.4],[-.15,.7,.7]),Neck:[0,.92,.36]},{q:12}],[260,,{...HORSE,...B2([-.62,-.62,.5],[.30,.52,.80]),Neck:[0,.92,.36]},{q:20}],[330,,{...HORSE,...B2([-.75,.75,.1],[-.4,1,.1]),Neck:[0,1,-.2],Spine:[0,1,-.1]},{q:6}],[400,,{...HP('pole'),...CONTRA},{q:14}],[480,,{...R2([-1,.02,.05],[-.05,-1,.05]),...L2([1,.02,.05],[.05,1,.05]),Spine:[.1,1,0],Neck:[.18,.98,0],...CONTRL},{q:5}]],
 p:[{k:'bolt',t:[194,330],n:3,f:'h',o:'l',L:1,s:.3},{k:'bolt',t:[332,398],n:4,st:3,f:[-220,900],dx:140,o:'H',L:1,s:.7},{k:'bolt',t:[332,398],n:2,st:3,f:'h',o:[-260,420,-60],L:1,s:.4},{k:'bolt',t:[332,398],n:2,st:3,f:'l',o:[260,420,-60],L:1,s:.4},{k:'ring',t:[332,376],n:2,st:12,f:[0,4],hz:1,d:26,e:'out',s:.3,s1:2.2}],fx:[[30,'steel'],[60,'steel'],[90,'steel'],[120,'steel'],[150,'steel'],[194,'zap',0,130,1.2],[260,'crackle',0,130],[332,'zap',0,220,2.4],[336,'gr',0,0,1.4],[480,'crackle',0,150]]}};
const ENTERS={
volkar:{b:[[0,'Idle_Loop',{...UPR,...HIPL,...HANG},{y:7}],[12,,{...UPR,...HIPL,...HANG},{y:0,q:14,e:'in'}],[26,,{...KNEEL,Spine:[0,.8,.55],Neck:[0,.95,.3],...R2([-.5,-.5,.7],[-.15,.95,.3]),...L2([.4,-.8,.4],[.1,-.95,.2])},{q:4}],[78,,HP('volkar'),{q:26}]],
 p:[{k:'bolt',t:[6,44],n:4,st:4,f:[-120,900],dx:80,o:[0,0],L:1,s:.7},{k:'ring',t:[26,64],n:2,st:8,f:[0,4],hz:1,d:26,e:'out',s:.3,s1:2.6}],fx:[[6,'zap',0,200,1.6],[26,'zap',0,40,2.4],[26,'gr',0,0,1.8]]},
kade:{b:[[0,'Sprint_Loop',B2([-.5,-.7,-.4],[-.3,-.8,-.5]),{x:-5.5,s:1}],[4,,B2([-.5,-.7,-.4],[-.3,-.8,-.5]),{x:0,s:1,q:26,e:'out'}],[30,'Idle_Loop',B2([-.25,-.35,.9],[.75,.6,.35]),{q:7}],[62,,{Spine:[0,1,-.08],...B2([-.95,-.12,.35],[-.75,-.35,.45])},{q:6}],[98,,HP('kade'),{q:22}]],
 p:[{k:'slash',t:[63,86],f:[0,125,8],r:.13,s:1.9},{k:'slash',t:[63,86],f:[0,125,8],r:-.13,s:1.9}],fx:[[2,'whoosh'],[28,'dust',0,6,1],[62,'zap',0,125,1]]},
ravenna:{ha:[[0,36]],b:[[0,'Idle_Loop',{...DOWN,Neck:[0,.95,.35]},{y:-2.3}],[16,,{...DOWN,Neck:[0,.95,.35]},{y:0,q:62}],[80,,HP('ravenna'),{q:30}]],
 p:[{k:'pool',t:[0,136],f:[0,2],hz:1,d:26,s:.1,s1:1.2},{k:'tendril',t:[34,140],n:7,st:4,f:[0,-90,-80],o:[0,55,-80],d:40,R:[105,105],P:'h',turn:.06,s:1.3,lean:-.05}],fx:[[2,'dark',0,20,1.4],[80,'dark',0,60,1.4]]},
bulwark:{ha:[[0,40]],b:[[0,'Idle_Loop',{...HORSE,...P3.coreBrace}],[41,,{...HORSE,...P3.coreBrace,Neck:[0,.9,-.35]},{sh:.9}],[78,,{...HORSE,Spine:[0,.75,.65],Neck:[0,.95,.3],...B2([-.3,-.85,.5],[-.05,-1,.15])},{q:6,sh:.5}],[108,,HP('bulwark'),{q:22}]],
 p:[{k:'rock',t:[2,42],n:26,f:[0,20],o:[0,105],R:[300,16],P:'h',d:38,e:'in',turn:.35,sp:[20,75,20],s:.13,s1:.22},{k:'rock',t:[42,72],n:12,f:[0,120],R:[30,330],d:28,e:'out',arc:60,turn:.2,s:.1}],fx:[[2,'gr',0,0,1.4],[40,'boom',0,110,1],[40,'dust',0,100,2.2],[80,'gr',0,0,2]]},
chris:{b:[[0,'Walk_Loop',{...L2([.42,-.62,.62],[-.92,.2,.35])},{x:-2.3,s:1}],[1,,{...L2([.42,-.62,.62],[-.92,.2,.35])},{x:0,s:1,q:74,e:'lin'}],[76,'Idle_Loop',{...R2([-.55,-.8,.2],[-.3,-.75,.5]),...L2([.42,-.62,.62],[-.92,.2,.35]),Neck:[.12,1,.42]},{q:14}],[106,,HP('chris'),{q:12}]],
 p:[{k:'slash',t:[106,124],f:[-20,130,40],r:.2,s:1.4}],fx:[[106,'steel',0,120],[106,'whoosh']]},
dt:{b:[[0,'Dance_Loop',,{x:-2.4,s:.4}],[1,,,{x:0,s:.4,q:62,e:'lin'}],[66,'Idle_Loop',{...HORSE,...UPR,...HIPL},{q:9,sh:.6}],[84,,{...HORSE,Spine:[0,.92,.3],...R2([-.5,-.6,.6],[-.15,.9,.3]),...HIPL},{q:5,sh:.9}],[114,,HP('dt'),{q:20}]],
 p:[{k:'ring',t:[86,130],n:3,st:7,f:[0,4],hz:1,d:28,e:'out',s:.3,s1:2.4},{k:'bolt',t:[86,112],n:3,st:3,f:[-160,900],dx:160,o:'h',L:1,s:.4}],fx:[[86,'gr',0,0,1.6],[86,'zap',0,180,1.4]]},
ember:{ha:[[0,34]],b:[[0,'Idle_Loop',{Spine:[0,1,-.12],...B2([-.55,.85,.1],[-.25,1,.1])},{y:.7}],[36,,{Spine:[0,1,-.12],...B2([-.55,.85,.1],[-.25,1,.1])},{y:.7}],[60,,{...B2([-.85,-.45,.2],[-.6,-.5,.4])},{y:0,q:26}],[100,,HP('ember'),{q:24}]],
 p:[{k:'flame',t:[2,64],n:24,f:[0,0],o:[0,230],d:26,loop:1,R:[62,18],P:'h',turn:.9,sp:[8,10,8],s:.34,s1:.08},{k:'orb',t:[2,96],n:8,f:[0,15],o:[0,190],d:46,loop:1,R:[80,60],P:'h',turn:.6,s:.05,s1:.012,c:'#ff7a20'},{k:'ring',t:[34,70],n:2,st:8,f:[0,4],hz:1,d:26,e:'out',s:.3,s1:2,c:'#ff6a18'},{k:'flame',t:[104,150],n:5,at:'h',f:[0,6],o:[0,50],d:20,loop:1,sp:[5,3,5],s:.14,s1:.04},{k:'flame',t:[104,150],n:5,at:'l',f:[0,6],o:[0,50],d:20,loop:1,sp:[5,3,5],s:.14,s1:.04}],fx:[[2,'fire',0,40,1.4],[34,'nova',0,120,1.4],[34,'fire',0,100,1]]},
viridia:{b:[[0,'Idle_Loop',{...B2([-.9,.05,.35],[-.7,.6,.35]),...HANG},{y:3.4}],[4,,{...B2([-.9,.05,.35],[-.7,.6,.35]),...HANG},{y:.1,q:76,e:'out'}],[86,,DOWN,{y:0,q:12}],[106,,HP('viridia'),{q:18}]],
 p:[{k:'hexring',t:[2,104],f:[0,6],hz:1,d:34,s:.2,s1:1.15,w:.3},{k:'hexring',t:[2,90],f:[0,330],o:[0,30],hz:1,d:80,s:.7,s1:.9,w:-.5},{k:'orb',t:[10,130],n:6,st:3,f:[0,110],R:[120,90],P:'h',d:60,turn:.4,s:.05}],fx:[[2,'zap',0,200,.8],[88,'nova',0,20,1]]},
thunraz:{wf:[16,62,1.15,3],b:[[0,'Walk_Loop',R2([-.45,-.8,.4],[-.15,-.2,.95]),{x:-1.8,s:1}],[1,,R2([-.45,-.8,.4],[-.15,-.2,.95]),{x:0,s:.3,q:54,e:'lin'}],[58,'Idle_Loop',{...UPR,...HIPL,Spine:[0,1,-.08],...HORSE},{q:8,sh:.9}],[112,,HP('thunraz'),{q:20}]],
 p:[{k:'bolt',t:[64,104],n:4,st:5,f:[-240,900],dx:160,o:'h',L:1,s:.7},{k:'ring',t:[64,100],n:2,st:10,f:[0,4],hz:1,d:26,e:'out',s:.3,s1:2.3}],fx:[[16,'whoosh'],[62,'steel',0,220],[64,'zap',0,220,2.4],[66,'gr',0,0,1.5]]},
kestrel:{b:[[0,'Idle_Loop',{...K2([-.1,-1,.04],[-.05,-1,-.3]),...B2([-.55,-.85,-.05],[-.45,-.88,.1])},{y:5.5}],[4,,{...K2([-.1,-1,.04],[-.05,-1,-.3]),...B2([-.55,-.85,-.05],[-.45,-.88,.1])},{y:.5,q:44,e:'out'}],[52,,{...KNEEL,Spine:[0,.85,.5],Neck:[0,1,.1],...R2([-.35,-.9,.3],[-.05,-1,.12]),...L2([.8,-.1,-.5],[.7,.2,-.6])},{y:0,q:8,e:'in'}],[100,,HP('kestrel'),{q:26}]],
 p:[...['f','g'].map(f=>({k:'flame',t:[0,58],n:8,at:f,f:[0,-8],o:[0,-60],d:9,loop:1,sp:[2,2,2],s:.2,s1:.05,c:'#7fd8ff'})),{k:'ring',t:[60,98],n:2,st:8,f:[0,4],hz:1,d:22,e:'out',s:.3,s1:2.4},{k:'spark',t:[122,140],at:'h',f:[0,4,12],d:16,s:.1,s1:.02}],fx:[[2,'whoosh'],[60,'gr',0,0,1.6],[60,'dust',0,8,1.4],[122,'zap',0,140,.5]]},
mohan:{sf:[30,92],b:[[0,'Walk_Loop',{...L2([.4,-.88,.15],[.1,-.9,.4])},{x:-1.6,s:.8}],[1,,L2([.7,.35,.6],[.45,.75,.5]),{x:0,s:0,q:58,e:'lin'}],[60,'Idle_Loop',{...L2([.62,-.1,.8],[.1,.85,.5]),...HIPR},{q:12}],[106,,HP('mohan'),{q:12}]],
 fx:[[30,'whoosh'],[92,'steel',50,140],[106,'drum']]},
brakka:{b:[[0,'NinjaJump_Idle_Loop',FLEX,{x:-5,s:1}],[1,,FLEX,{x:0,s:.6,j:1.1,q:36,e:'lin'}],[37,'Idle_Loop',{...HORSE,Spine:[0,.7,.7],...B2([-.3,-.85,.5],[-.05,-1,.15])},{q:4,sh:1}],[70,,{...HORSE,...CRAB,Neck:[0,1,-.05]},{q:10,sh:1}],[112,,HP('brakka'),{q:20}]],
 fx:[[2,'whoosh'],[38,'gr',0,0,2.4],[38,'dust',0,10,2],[38,'sub'],[72,'roar',0,0]]},
skein:{b:[[0,'Idle_Loop',{...K2([-.3,-1,.25],[.32,-.85,-.35]),...B2([-.55,-.82,.05],[-.3,-.9,.3])},{y:4.6,f:-.5}],[2,,{...K2([-.3,-1,.25],[.32,-.85,-.35]),...B2([-.55,-.82,.05],[-.3,-.9,.3])},{y:.5,f:-.5,q:50,e:'out'}],[66,,{...TUCK,...B2([-.5,.2,.6],[-.2,.6,.6])},{y:.6,f:-1,q:20,e:'lin'}],[86,'Crouch_Idle_Loop',,{f:-1,q:7}],[108,'Idle_Loop',HP('skein'),{f:-1,q:22}]],
 p:[{k:'web',t:[0,68],f:'f',o:[0,900],L:1,s:.016}],fx:[[2,'whoosh'],[66,'whoosh'],[92,'dust',0,6,.8]]},
abra:{ha:[[0,34]],b:[[0,'Idle_Loop',{...B2([-.85,-.1,.45],[-.6,.4,.6])},{y:.5}],[35,,{...B2([-.85,-.1,.45],[-.6,.4,.6])},{y:.5}],[50,,DOWN,{y:0,q:18}],[74,,BOW,{q:18}],[112,,HP('abra'),{q:22}]],
 p:[{k:'clock',t:[2,146],f:[0,140,-60],d:26,e:'out',s:.05,s1:1.2},{k:'hand',t:[8,146],f:[0,140,-50],s:1.05,w:1.6},{k:'hand',t:[8,146],f:[0,140,-50],s:.7,w:.2},{k:'wing',t:[34,146],n:8,st:2,f:[0,40],o:[0,200],d:90,loop:1,R:[50,120],P:'h',turn:.12,sp:[20,30,20],s:.12}],fx:[[2,'zap',0,140,.7],[34,'nova',0,140,1.2]]},
dhamaka:{b:[[0,'Idle_Loop',{...UPR,...L2([.8,.2,.4],[.6,.6,.4]),...HANG},{x:-4.6,y:2.8,s:.7}],[2,,{...UPR,...L2([.8,.2,.4],[.6,.6,.4]),...HANG},{x:0,y:0,s:0,q:46,e:'io'}],[50,'Dance_Loop',{...UPR,...L2([.6,.7,.2],[.3,1,.2])},{q:10,sh:.8}],[108,'Idle_Loop',HP('dhamaka'),{q:20}]],
 p:[...['f','g'].map(f=>({k:'rocket',t:[0,48],at:f,f:[-6,-4],r:-.17,s:1.1})),{k:'spark',t:[0,48],n:12,at:'f',f:[-30,-10],o:[-150,-40],d:16,loop:1,sp:[14,14,14],s:.1,s1:.02,c:'#ffb019'},...[[52,-110,250,0],[64,100,265,1],[78,-140,225,3],[92,60,290,2],[108,125,220,4]].map(([t,x,y,c])=>({k:'orb',t:[t,t+42],n:12,f:[x,y,-120],o:[x,y-22,-120],R:[4,72],d:40,e:'out',s:.05,s1:.008,c:['#ff5a2a','#ffb019','#ffe14a','#59e6ff','#9dff6a'][c]}))],
 fx:[[2,'whoosh'],[50,'dust',0,6,1.2],[52,'fw',-110,250],[64,'fw',100,265],[78,'fw',-140,225],[92,'fw',60,290],[108,'fw',125,220]]},
onyx:{b:[[0,'Walk_Loop',B2([-.45,-.9,0],[-.25,-.95,.2]),{x:-2,s:.85}],[1,,B2([-.45,-.9,0],[-.25,-.95,.2]),{x:0,s:.2,q:76,e:'lin'}],[78,'Idle_Loop',P3.corePress,{q:12}],[106,,HP('onyx'),{q:9,sh:.6}]],
 p:[...[[16,-190,-170],[36,40,-210],[56,-110,-190]].map(([t,x,z])=>({k:'flame',t:[t,t+46],n:16,f:[x,10,z],o:[x,190,z],d:26,loop:1,sp:[45,25,30],s:.85,s1:.15})),{k:'ring',t:[80,106],n:3,st:8,f:[0,128,18],d:18,s:.9,s1:.06},{k:'orb',t:[80,112],at:'v',f:[0,4,16],d:26,s:.03,s1:.12},{k:'ring',t:[106,140],n:2,st:7,f:[0,128,10],d:24,e:'out',s:.1,s1:1.8}],fx:[[16,'ex',-300,60,1],[36,'ex',-170,90,1],[56,'ex',-130,70,1.2],[106,'nova',0,128,1.5]]},
mayavi:{ha:[[0,46]],b:[[0,'Idle_Loop',WIDE],[47,,{...WIDE,Spine:[0,1,-.06]},{q:4}],...[64,76,88,100].map((t,i)=>[t,,i%2?{...R2([-.4,-.42,.8],[.02,.75,.7]),...L2([.4,-.62,.65],[-.02,.12,1])}:{...R2([-.4,-.62,.65],[.02,.12,1]),...L2([.4,-.42,.8],[-.02,.75,.7])},{q:10}]),[116,,HP('mayavi'),{q:18}]],
 p:[{k:'dagger',t:[4,46],n:9,f:[0,110],R:[230,8],P:'h',d:42,turn:1.1,sp:[0,50,0],s:1.1,e:'in',c:'#4ade80'},{k:'dagger',t:[62,114],n:3,f:[-34,118,40],o:[34,118,40],d:44,loop:1,arc:85,w:1.6,s:.8,e:'lin'}],fx:[[4,'dark',0,80,1],[44,'dark',0,90,2.4],[46,'nova',0,110,1.2]]},
jamuni:{b:[[0,'Idle_Loop',{...LOTUS,...B2([-.55,-.72,.42],[.1,-.45,.9])},{y:3.2}],[2,,{...LOTUS,...B2([-.55,-.72,.42],[.1,-.45,.9])},{y:.6,q:62,e:'out'}],[86,'Idle_FoldArms_Loop',,{y:0,q:20}]],
 p:[...['#ff4a4a','#ffd04a','#4aff7a','#4ab0ff','#c04aff'].map((c,i)=>({k:'crystal',t:[0,128],c,f:[0,300],o:[0,120],R:[190,105],P:'h',d:70,e:'out',turn:.3,turn0:i/5,s:[.09,.17,.09]})),{k:'ring',t:[4,100],f:[0,3],hz:1,d:40,s:.1,s1:.8},{k:'ring',t:[104,136],n:2,st:7,f:[0,4],hz:1,d:24,e:'out',s:.3,s1:2.3}],fx:[[4,'zap',0,200,.8],[104,'gr',0,0,1.4],[104,'nova',0,40,1]]},
lucy:{ha:[[0,34]],b:[[0,'Idle_Loop',{...B2([-.5,.8,.1],[.35,1,.1]),...HANG},{y:.7}],[36,,{...B2([-.5,.8,.1],[.35,1,.1]),...HANG},{y:.7}],[40,,WIDE,{y:0,r:1,q:46}],[100,,HP('lucy'),{r:1,q:22}]],
 p:[{k:'bubble',t:[2,54],f:[0,120],d:32,e:'out',s:.05,s1:1.25,w:.3},{k:'disc',t:[108,150],at:'l',f:[6,14,10],d:18,e:'out',s:.05,s1:.3,w:.5}],fx:[[2,'zap',0,120,.6],[54,'nova',0,120,1.3],[108,'zap',40,170,.8]]},
clawman:{b:[[0,'Sprint_Loop',CLAWS,{x:-5,s:1}],[2,,CLAWS,{x:0,s:.7,q:32,e:'out',j:.5}],[34,'Idle_Loop',{...HORSE,Spine:[-.12,.85,.5],...R2([.25,-.5,.85],[.6,-.7,.4]),...L2([.7,-.5,-.4],[.5,-.2,-.6])},{q:6,sh:.8}],[56,,{...HORSE,Spine:[.12,.85,.5],...L2([-.25,-.5,.85],[-.6,-.7,.4]),...R2([-.7,-.5,-.4],[-.5,-.2,-.6])},{q:7,sh:.8}],[80,,{...HORSE,Spine:[0,1,-.22],Neck:[0,.9,-.4],...B2([-.7,-.55,-.2],[-.6,-.1,.7])},{q:12,sh:1}],[120,,HP('clawman'),{q:18}]],
 p:[{k:'slash',t:[36,56],n:3,f:[-20,95,15],dx:18,dy:28,r:-.12,s:1.7},{k:'slash',t:[58,80],n:3,f:[20,95,15],dx:-18,dy:28,r:.12,s:1.7}],fx:[[2,'whoosh'],[34,'dust',0,6,1],[36,'steel',0,120],[58,'steel',0,120],[84,'roar',0,0]]},
pandaman:{b:[[0,'Walk_Loop',HIPS,{x:-1.9,s:.7}],[1,,HIPS,{x:0,s:0,q:52,e:'lin'}],[56,'MX_kick_spin',,{ts:1.7,q:4,sh:.6}],[112,'Idle_Loop',HP('pandaman'),{q:18}]],
 p:[...[[-74,45,.6],[66,60,.56],[-128,-90,.85],[112,-100,.85]].map(([x,z,k],i)=>({k:'panda',t:[10+i*12,150],f:[x*2.6,0,z],o:[x,0,z],d:30,arc:70,stand:1,s:k,hop:1}))],fx:[[10,'whoosh'],[40,'dust',-74,10,.6],[52,'dust',66,10,.6],[76,'whoosh']]},
yellowman:{b:[[0,'Idle_Loop',{...UPR,...L2([.6,-.6,.4],[.2,-.5,.8]),...TUCK},{x:-4.6,y:1.7,s:1}],[1,,{...UPR,...L2([.6,-.6,.4],[.2,-.5,.8]),...TUCK},{x:-1.5,y:.25,s:1,q:26,e:'in'}],[27,,{...TUCK,...B2([-.4,.1,.8],[-.1,.3,.9])},{x:0,y:0,j:.75,f:-1,s:.5,q:32,e:'lin'}],[59,'Crouch_Idle_Loop',PERCH,{f:-1,q:6}],[90,,HP('yellowman'),{f:-1,q:16}]],
 p:[{k:'web',t:[0,30],f:'h',o:[-120,760,-40],L:1,s:.018},{k:'web',t:[92,112],f:'h',o:[-36,132,205],L:1,s:.016}],fx:[[2,'whoosh'],[27,'whoosh'],[59,'dust',0,6,1.2],[92,'whoosh']]},
glint:{b:[[0,'Slide_Loop',,{x:-4.4,s:1}],[1,,,{x:0,s:.7,q:38,e:'out'}],[42,'Idle_Loop',{...R2([-.62,.1,.75],[.72,.72,-.12]),...L2([.7,-.68,-.15],[.5,-.8,.1]),Neck:[.1,1,0]},{q:14}],[106,,HP('glint'),{q:20}]],
 p:[{k:'beam',t:[60,100],f:'e',o:[-420,420,140],o1:[340,460,140],d:38,L:1,s:.08},{k:'spark',t:[122,142],at:'e',f:[0,4,12],d:18,s:.12,s1:.02}],fx:[[2,'whoosh'],[38,'dust',0,4,1],[60,'zap',0,170,1.8],[122,'zap',0,150,.5]]},
pole:{b:[[0,'Idle_Loop',{...DOWN,Spine:[0,.85,.55],Neck:[0,.5,.85]}],[26,,{...DOWN,Spine:[0,.85,.55],Neck:[0,.5,.85]}],[34,,{...B2([-.8,-.45,.4],[-.15,.7,.7])},{q:5}],[54,,{...R2([-1,.02,.05],[-.05,-1,.05]),...L2([1,.02,.05],[.05,1,.05]),Spine:[-.12,1,0]},{q:5}],[70,,{...R2([-1,.02,.05],[-.05,1,.05]),...L2([1,.02,.05],[.05,-1,.05]),Spine:[.12,1,0]},{q:5}],[86,,{...HORSE,...B2([-.75,.75,.1],[-.4,1,.1])},{q:6}],[118,,HP('pole'),{q:14}]],
 p:[{k:'bolt',t:[26,52],n:4,st:3,f:[-200,900],dx:130,o:[0,170],L:1,s:.6},{k:'bolt',t:[36,86],n:3,f:'h',o:'l',L:1,s:.3},{k:'bolt',t:[88,116],n:2,st:3,f:'h',o:[-260,420,-60],L:1,s:.4},{k:'bolt',t:[88,116],n:2,st:3,f:'l',o:[260,420,-60],L:1,s:.4},{k:'ring',t:[88,124],n:2,st:10,f:[0,4],hz:1,d:26,e:'out',s:.3,s1:2.2}],fx:[[26,'zap',0,170,2.2],[54,'steel'],[70,'steel'],[88,'zap',0,220,1.6],[90,'gr',0,0,1]]}};
const actOf=f=>{if(f.pose3)return f.pose3;const A=game?.act;return A&&A.f===f?A:null}; // pose3: how they stand on the versus screen
// E: the entrance now playing. Entrances use the same beats, once, and may also travel: x metres from their spot (minus = behind them), j jump height on the way, e easing, s 1 = seen from the side
function tickAct(g,dt,E){if(!g.over&&!E){g.act=null;return}const f=E?E.f:g.F[Math.max(0,topDog(g))],S=(E?ENTERS:WINS)[f.ch.id];if(!S||!E&&f.state!=='win'){g.act=null;return}
  const A=g.act?.f===f&&g.act.S===S?g.act:(g.act={f,S,t:0,fired:0,x:0}),B=S.b;A.t=E?E.k*ENT_T:A.t+Math.min(dt,.1)*60;const lp=S.lp||0,c=E||A.t<S.n?0:1+Math.floor((A.t-S.n)/(S.n-lp)),m=A.m=c?lp+(A.t-S.n)%(S.n-lp):A.t;let i=B.length-1;while(i&&B[i][0]>m)i--;let j=i;while(j&&!B[j][1])j--;
  const b=B[i],back=c&&b[0]===lp,pre=B[i&&!back?i-1:B.length-1],o=A.o=b[3]||{},po=pre[3]||{},q=c||i?cl((m-b[0])/(o.q||16),0,1):1,k=EASE[o.e||'io'](q),R0=lp?0:B[B.length-1][3]?.r||0,co=B[j][3]||{},P=b[2]||{},O=pre[2]||{},r0=i||back?po.r||0:0,go=(n,first)=>lerp(i||back?po[n]||0:first,o[n]||0,k);
  A.clip=[B[j][1],{once:!/_Loop$|idle/i.test(B[j][1]),ts:co.ts||1,key:'w'+(/_Loop$|idle/i.test(B[j][1])?B[j][1]:c+'.'+j),fade:.25,at:co.at}];
  A.pose={};for(const n in P)A.pose[n]=O[n]&&n!=='dy'?P[n].map((v,x)=>lerp(O[n][x],v,k)):P[n];
  A.y=lerp(po.y||0,o.y||0,k)+(o.y>0?Math.sin(A.t*.045)*.05:0)+4*(o.j||0)*q*(1-q);{const x=lerp(i?po.x||0:o.x||0,o.x||0,k)*f.dir;A.go=Math.abs(x-A.x)>.002||A.y>.05;A.x=x}
  A.f0=go('f',0);A.z=go('z',o.z||0);A.face=['ey','pa','sh','se','sm'].map(n=>o[n]||0);
  A.ry=lerp(Math.atan2(camera.position.x-wx(f.x),camera.position.z),f.dir*PI/2,lerp(i?po.s||0:o.s||0,o.s||0,k))+f.dir*PI*2*(c*R0+lerp(r0,o.r??r0,k));
  hush=c>0;for(const e of S.fx||[]){if(c&&e[0]<lp)continue;const at=c?S.n+(c-1)*(S.n-lp)+e[0]-lp:e[0];if(at>=A.fired&&at<A.t)finFx(g,e,f.dir,E?f.x:640+f.av.wrap.position.x*100)}hush=false;A.fired=A.t}
// how the body ends. Some are hidden afterwards, some stay exactly as they were left (fz: frozen)
const FIN_HIDE=new Set(['gib','burst','crush','ash','dust','gone','light','shatter','bones','skyburst','vanish','up']),FIN_KEEP=new Set(['pin','hang','flat']);
const walksOff=f=>{const g=game;return g?.phase==='fatal'&&f.pi===g.win&&finS(g)?.back<=g.pt-FAT_IN}; // the winner has turned their back on them and leaves at an easy walk
const FIN_FALL=20,finLast=S=>S.v[S.v.length-1],finLie=S=>Math.abs(finLast(S)[3]%1)>.15,finKeep=S=>FIN_KEEP.has(S.e)||(S.e==='drop'&&finLie(S)); // kept: held as the ending left them for FIN_FALL frames, then they drop dead. finLie: they are already on their back or upside down, so they do not fall from standing
function finFall(g){const S=finS(g),v=g.F[g.fv];if(!S||!finKeep(S)||S.e==='flat')return;v.fz=0;v.state='ko';v.koT=0;v.vx=v.vy=0;v.x=cl(v.x,45,W-45);v.ground=v.y>=G}
function finEnd(g,S,d){const v=g.F[g.fv],a=g.F[g.win],c=a.ch.accent,x=v.x,y=v.y-95,e=S.e;endFatal(g,S.t);sfx('ko',{x});g.shake=22;
  const bits=(n,col,s=[.02,.09],up=[1,6])=>{if(!quiet)for(let i=0;i<n;i++){const q=R(0,6.3);chunk(wx(x)+R(-.25,.25),wy(y)+R(-.8,.8),R(-.2,.25),Math.cos(q)*R(.5,4),R(...up),Math.sin(q)*R(.4,3),R(...s),Array.isArray(col)?col[i%col.length]:col)}},
    smoke=(n,cols,s=1.3)=>{if(!quiet)for(let i=0;i<n;i++)puff(wx(x)+R(-.3,.3),wy(y)+R(-.8,.8),R(-.1,.4),cols[i%cols.length],R(.7,1)*s,R(.7,1.7),.7,R(-.8,.8),R(.2,1.3))};
  if(e==='gib'||e==='burst'){gibs(x,y,d);nova(x,y,e==='burst'?'#ff7a2a':c,e==='burst'?2.6:.9,e==='burst'?.6:.3);for(const s of['bone','wet','boom','sub'])sfx(s,{x});shockAt(x,y,1.2);g.flashV=.3;g.punch=1;if(e==='burst')smoke(12,['#ff7a2a','#2a1c16','#5a1408'],1.6)}
  else if(e==='crush'){gibs(x,G-14,d);for(let i=0;i<5;i++)splat(wx(x)+R(-.7,.7),R(-.4,.6),R(1.2,2.4),5);for(const s of['bone','wet','sub'])sfx(s,{x});lensBlood(6);g.punch=.8}
  else if(e==='flat'){for(let i=0;i<4;i++)splat(wx(x)+R(-.5,.5),R(-.2,.4),R(1.4,2.2),4);sfx('bone',{x});sfx('wet',{x})}
  else if(e==='ash'||e==='dust'){const D=e==='dust'?['#8d867b','#a89f90','#6e675e']:['#1a1614','#3a2f2a','#15100e'];bits(60,D,[.012,.04],[.2,3]);if(e==='ash'&&!quiet)for(let i=0;i<34;i++)launch(0,wx(x)+R(-.3,.3),wy(y)+R(-.7,.7),R(-.1,.3),R(-1.6,1.6),R(.6,3.4),R(-.8,1.4),R(.007,.016),R(.7,1.8),'#ff7a2a',-.6,1.2);smoke(16,e==='dust'?D:['#2a2420','#4a3a32','#15100e'],1.5);sfx('whoosh',{heavy:1})}
  else if(e==='shatter'){bits(110,[S.shard,S.shard,'#e8e8f0'],[.03,.13],[.5,6]);nova(x,y,c,.9,.3);for(const s of['steel','bone','boom'])sfx(s,{x});shockAt(x,y,1);g.flashV=.25;g.punch=.8}
  else if(e==='bones'){bits(60,['#e6dcc2','#cfc3a4'],[.02,.07],[.2,2.4]);sfx('bone',{x});sfx('bone',{x})}
  else if(e==='skyburst'){if(!quiet)for(let k=0;k<5;k++)nova(x+R(-90,90),v.y-95+R(-70,70),FW[k],1.8+k*.3,.6+k*.12);bits(130,FW,[.015,.04],[1,8]);for(const s of['boom','crackle','sub'])sfx(s,{x});blood(x,y,1,1.6,60);g.flashV=.35;shockAt(x,y,1)}
  else if(e==='light'){nova(x,y,'#ffe9a8',3,.8);bits(40,'#ffe9a8',[.01,.025],[1,5]);sfx('zap',{x});g.flashV=.4}
  else if(e==='gone'){nova(x,Math.min(y,G-20),c,1.5,.5);sfx('shadow',{x})}
  else if(e==='vanish'){smoke(12,['#2f8a55','#e8e0c0'],1.2);sfx('whoosh',{heavy:1});sfx('shadow',{x})}
  else if(e==='fly'){v.vy=-9;v.vx=d*13;v.ground=false;v.x=cl(v.x,45,W-45);sfx('hhit',{x})}
  else if(e==='husk'){smoke(8,['#3a3432','#1c1816'],1.1)}
  if(finKeep(S)){v.state='held';v.fz=1}else if(e==='toss'){v.vy=-3;v.vx=d*4;v.ground=false}else if(e==='drop'||e==='husk'){v.y=G;v.vx=v.vy=0;v.ground=true}
  if(FIN_HIDE.has(e)){v.x=cl(v.x,45,W-45);v.y=G;v.vx=v.vy=0;v.fz=1}
  if(a.state==='doom'||a.state==='walk')a.state='idle';a.vx=0;a.y=G;a.ground=true;a.x=cl(a.x,45,W-45)}
function fatalStep(g){const a=g.F[g.win],v=g.F[g.fv],n=++g.pt,d=finD(g);a.t++;v.t++;
  if(n<=FAT_IN){a.y=lerp(a.y,G,.35);a.ground=true;if(!v.ground){v.vy+=.62;v.y+=v.vy;if(v.y>=G){v.y=G;v.ground=true}}
    const q=(n/FAT_IN)**2;a.x=lerp(a.x,g.fx,q);v.x=lerp(v.x,g.fvx,q);if(v.y<G)v.y=lerp(v.y,G,.4);a.mt=Math.min(a.mt+1,9);if(n===FAT_IN){v.ground=true;a.state='idle';a.mv=null}return}
  const S=finS(g),m=n-FAT_IN,A=finAt(S.a,m),V=finAt(S.v,m),k=(a.ch.scale+v.ch.scale)/2;
  {const x0=a.x;a.x=lerp(a.x,g.fvx+d*A[1]*k,.55);a.vx=a.x-x0;const go=Math.abs(a.vx)>1.1;if(go&&a.state==='idle')a.state='walk';else if(!go&&a.state==='walk')a.state='idle'}a.y=G-A[2];a.ground=A[2]<1;v.x=g.fvx+d*V[1];v.y=G-V[2];v.ground=Math.abs(V[2])<1;if(Math.abs(v.x-a.x)>24)a.dir=Math.sign(v.x-a.x)*(S.back&&m>=S.back?-1:1);
  if(a.state==='attack'){const M=a.mv;if(++a.mt>M.s+M.a+M.r){a.state='idle';a.mv=null}}else a.mt++;
  for(const K of S.a){const M=K[3]&&a.ch.mv[K[3]];if(M&&K[3]!=='throw'){if(m===Math.max(1,K[0]-M.s-1)){startMv(a,K[3]);a.vx=0;sfx('whoosh',{heavy:1})}}else if(K[3]&&m===Math.max(1,K[0])){a.state=K[3]==='idle'?'idle':'doom';a.fp=K[3];a.mv=null;a.mt=0}}
  for(const K of S.v)if(K[4]&&m===Math.max(1,K[0])){v.state=K[4];v.stun=999;v.koT=0;if(K[4]==='hurt')v.hurtId=(v.hurtId||0)+1;v.vp=K[7]||''}
  for(const[t,h,p,b]of S.h)if(m===t){const y=v.y-h*v.ch.scale;if(v.state==='hurt'||v.state==='daze'){v.state='hurt';v.stun=999;v.hurtId=(v.hurtId||0)+1;v.hurtK=h>125?'big':h>60?'gut':'leg'}v.flash=5;g.hitstop=Math.round(2+p*4);g.shake=Math.max(g.shake,8*p);g.punch=.35*p;
    blood(v.x-d*12,y,d,.6+p*.55,20+p*34|0);flashLight(v.x,y,a.ch.accent,16*p);shockAt(v.x,y,.35+p*.3);sfx('hhit',{x:v.x});sfx('wet',{x:v.x});if(p>1.2)sfx('sub');lensBlood(p>1.4?5:1);if(b!==undefined)xray(v,a,b)}
  for(const e of S.fx)if(m===e[0])finFx(g,e,d);
  if(m>=S.n)finEnd(g,S,d)}

// ----- projectiles, ultimates, particles
const FLOAT={hex:150,barrage:210}; // supers where the champion rises into the air
// Every super deals SUPER damage in total, however many hits it has. Each hit takes its share (its own dmg is only its weight) of what is
// left, counted over the hits still to come, so a part that misses is made up by the next ones and the last one brings the rest.
const SUPER=200;
// In 1v1v1 everybody a super reaches takes the full amount: each opponent has a purse of their own (sup0, sup1, sup2), counted over the strikes that can still hit them.
// vi: the one a strike was sent at, nobody else is touched by it. done: who has been hit by it already, one bit each. thru: it goes on until nobody is left ahead of it.
const prey=p=>game.F[p.vi]||other(p.o),had=(p,t)=>p.done>>t.pi&1,ahead=p=>foes(p.o).some(q=>!had(p,q)&&!((q.x-p.x)*p.dir<-60));
const toCome=(q,t)=>q.vi>=0&&q.vi!==t.pi?0:q.tick?q.dmg*Math.min(Math.max(0,Math.floor((q.life-1)/q.tick)),q.max?q.max-(q.n||0):99):(had(q,t)?0:q.dmg||0)+(q.loop&&!q.half?115:0);
function superHit(p,t,kb,stun,x,y,m={}){const a=p.o,k='sup'+t.pi,rest=game.proj.reduce((n,q)=>n+(q.ult&&q.o===a&&q.life>0?toCome(q,t):0),0),dmg=rest?Math.round(a[k]*p.dmg/(p.dmg+rest)):a[k];
  if(dmg>0&&hit(a,t,dmg,kb,stun,x,y,rest?{mid:1}:m)){a[k]-=dmg;if(!rest)lastBlow(t,a.ch.accent)}}
// the last hit of a super: the camera is thrown back, a ring of air runs out, dust leaves the ground, a deep thud. Only drawing and sound
function lastBlow(t,c){if(quiet||t.state==='block')return;const g=game,own=g.shake>=22,x=t.x,y=t.y-95*t.ch.scale;g.shake=Math.max(g.shake,26);g.punch=Math.max(g.punch||0,.65);g.flashV=Math.max(g.flashV||0,.12);if(own)return;shockAt(x,y,.84);nova(x,y,c,.5,.25);flashLight(x,y,c,24);if(t.y>G-60)heave(t.x,.55);sfx('sub');sfx('boom',{x})} // blows that shake the arena themselves need no more than the push
function proj(f,o){game.proj.push({o:f,vx:0,vy:0,delay:0,life:60,kb:6,stun:20,col:f.ch.accent,age:0,...o})}
// V: everybody still standing, the nearest first. Supers that seek or fall on people come once for each of them; what flies straight takes everybody in its way; webs and claws are for one alone
function ultFx(f,o){const c=f.ch,d=f.dir,s=c.scale,V=foes(f);if(!V.length)V.push(o);const n=V.length;game.shake=20;for(const t of game.F)f['sup'+t.pi]=SUPER;for(const t of foes(f)){if(t.state==='attack'){t.state=t.ground?'idle':'jump';t.mv=null;t.vx=0}if(!t.ground&&t.state!=='ko')t.vy=Math.max(t.vy,20)} // it stops a lunge, and anyone in the air is forced down into it
  switch(c.ult){
  case'storm':for(const t of V)for(let i=0;i<7;i++)proj(f,{kind:'column',vi:t.pi,x:t.x,off:i?SR(-45,45):0,follow:1,y:G/2,w:80,h:G,delay:6+i*11,life:12,dmg:57,kb:4,stun:34});break;
  case'prism':{const x0=f.x+d*60,x1=d>0?W+300:-300;proj(f,{kind:'prism',x:(x0+x1)/2,x0,y:f.y-112*s,w:Math.abs(x1-x0),h:110,delay:20,life:60,dmg:19,kb:2,stun:16,tick:5,dir:d});game.flashV=.25;break}
  case'pandas':for(let i=0;i<5;i++){const big=i===4;proj(f,{kind:'panda',x:f.x+d*45,y:G-45,vx:d*(big?12:10),delay:22+i*10,w:big?100:72,h:big?110:84,dmg:big?50:30,kb:big?15:3,stun:big?44:30,ult:1,kd:big?1:0,big:big?1:0,life:120,dir:d,thru:1})}sfx('whoosh',{heavy:1});break;
  case'webs':for(let i=0;i<6;i++){const end=i===5;proj(f,{kind:'web',vi:o.pi,wi:i,x:f.x+d*60,y:f.y-138*s,vx:d*30,home:1,spd:30,delay:12+i*10,w:64,h:44,dmg:end?52:27,kb:end?14:1,stun:end?44:30,ult:1,kd:end?1:0,life:70,dir:d})}break; // left, right, left ... three webs from each hand
  case'claws':for(let i=0;i<10;i++){const big=i===9;proj(f,{kind:'claw',vi:o.pi,x:f.x-d*10,y:f.y-(big?140:150+((i%3)-1)*28)*s,vx:d*(big?24:21),home:1,spd:big?24:21,delay:14+i*6,w:big?90:60,h:big?60:36,dmg:big?46:17,kb:big?15:2,stun:big?44:30,ult:1,kd:big?1:0,big:big?1:0,life:80,dir:d})}sfx('steel',{x:f.x});break;
  case'field':proj(f,{kind:'field',x:f.x+d*70*s,y:f.y-128*s,vx:d*13,delay:26,w:130,h:220,dmg:205,kb:16,stun:48,kd:1,life:110,dir:d,thru:1});sfx('zap',{x:f.x});game.flashV=.2;break;
  case'portal':for(const t of V)proj(f,{kind:'portal',dmg:1,x:t.x,y:G,vi:t.pi,w:1,h:1,life:400});game.flashV=.25;break;
  case'eyebeam':{const x0=f.x+d*34,x1=d>0?W+300:-300;proj(f,{kind:'beam',eye:1,x:(x0+x1)/2,x0,y:f.y-132*s,w:Math.abs(x1-x0),h:110,delay:14,life:66,dmg:19,kb:2,stun:16,tick:5,dir:d});game.flashV=.3;break}
  case'fingers':{const x0=f.x+d*60,x1=d>0?W+300:-300;proj(f,{kind:'beam',volt:1,x:(x0+x1)/2,x0,y:f.y-132*s,w:Math.abs(x1-x0),h:120,delay:14,life:66,dmg:19,kb:2,stun:16,tick:5,dir:d});game.flashV=.3;break}
  case'corebeam':{const x0=f.x+d*28,x1=d>0?W+300:-300;proj(f,{kind:'beam',x:(x0+x1)/2,x0,y:f.y-132*s,w:Math.abs(x1-x0),h:110,delay:16,life:62,dmg:19,kb:2,stun:16,tick:5,dir:d});game.flashV=.3;break}
  case'beam':{const x0=f.x+d*55,x1=d>0?W+300:-300;proj(f,{kind:'beam',x:(x0+x1)/2,x0,y:f.y-118*s,w:Math.abs(x1-x0),h:120,delay:18,life:55,dmg:19,kb:2,stun:16,tick:5,dir:d});break}
  case'clones':for(let i=0;i<7;i++){const r=i%2;proj(f,{kind:'slash',x:r?W+150:-150,y:G-95,vx:r?-34:34,w:100,h:180,delay:i*9,life:70,dmg:36,kb:3,stun:30,pierce:1})}break;
  case'quake':proj(f,{kind:'quake',x:W/2,y:G-30,w:W*2,h:60,delay:24,life:26,dmg:165,kb:16,stun:50,thru:1});break;
  case'quartet':for(const t of V)[-60,60,-35,0].forEach((off,i)=>proj(f,{kind:'slam',vi:t.pi,x:t.x,off,follow:1,y:G-45,w:130,h:110,delay:16+i*6,life:8,dmg:36,kb:7,stun:32,kd:i===3?1:0}));break;
  case'verdict':proj(f,{kind:'cleave',x:f.x+d*80,y:f.y-100*s,vx:d*30,w:150,h:240,delay:12,life:46,dmg:200,kb:18,stun:46,kd:1,pierce:1,dir:d});break;
  case'hex':for(let i=0;i<8;i++){const a=-PI/2+(i-3.5)*.42;proj(f,{kind:'hexbolt',vi:V[i%n].pi,x:f.x+Math.cos(a)*70,y:f.y-110*s+Math.sin(a)*60,vx:Math.cos(a)*7,vy:Math.sin(a)*7,home:1,spd:15,w:44,h:44,delay:4+i*6,life:150,dmg:18,kb:3,stun:26})}
    for(const t of V)proj(f,{kind:'hexburst',vi:t.pi,x:t.x,y:G-130,w:150,h:260,delay:72,life:22,dmg:56,kb:9,stun:40,kd:1,follow:1});break;
  case'thunder': // the storm he called answers: one great bolt, four forks while you are held in it, then the thunderclap
    for(const t of V){proj(f,{kind:'thunder',vi:t.pi,x:t.x,y:G/2,w:150,h:G,delay:10,life:14,dmg:72,kb:5,stun:44,follow:1,big:1});
    for(let i=0;i<4;i++)proj(f,{kind:'thunder',vi:t.pi,x:t.x,y:G/2,w:110,h:G,delay:27+i*8,life:10,dmg:18,kb:2,stun:30,follow:1,big:0});
    proj(f,{kind:'thunder',vi:t.pi,x:t.x,y:G/2,w:190,h:G,delay:64,life:16,dmg:50,kb:14,stun:40,kd:1,follow:1,big:2})}break;
  case'barrage':for(let i=0;i<10;i++){const a=-PI/2+(i-4.5)*.3;proj(f,{kind:'missile',vi:V[i%n].pi,x:f.x,y:f.y-120*s,vx:Math.cos(a)*9,vy:Math.sin(a)*9,home:1,spd:17,w:40,h:40,delay:3+i*5,life:150,dmg:19,kb:4,stun:24})}break;
  case'swarm': // butterflies pour from both hands, cover the opponent and wear them down; then the swarm bursts apart
    for(const t of V){proj(f,{kind:'swarm',vi:t.pi,x:t.x,y:G-135,w:190,h:330,delay:14,life:72,dmg:14,kb:0,stun:18,tick:7,follow:1});
    proj(f,{kind:'scatter',vi:t.pi,x:t.x,y:G-135,w:240,h:340,delay:88,life:12,dmg:72,kb:15,stun:44,kd:1,pierce:1})}break;
  case'discshot': // the round shield is thrown, finds the opponent, swings wide and comes back into them: three hits, then home to his arm
    {const x0=f.x+d*55,far=cl(farthest(f).x+d*140,40,W-40),a=Math.max(150,Math.abs(far-x0)/2),cx=x0+d*a,cy=G-140;proj(f,{kind:'disc',x:x0,y:cy,delay:10,loop:1,cx,cy,ra:a,rb:95,th:d>0?PI:0,om:(d>0?-1:1)*PI*2/90,trav:0,w:84,h:84,dmg:95,kb:1,stun:60,life:200,pierce:1,n:0,dir:d})}sfx('whoosh',{heavy:1});sfx('steel',{x:f.x});break;
  case'smog': // green smoke thrown from both hands: it rolls to the opponent, swallows them and chokes them, then blows apart
    for(const t of V){const e=Math.sign(t.x-f.x)||d;proj(f,{kind:'smog',vi:t.pi,x:f.x+e*60,y:f.y-125*s,vx:e*18,home:1,spd:20,w:190,h:300,life:104,dmg:14,kb:0,stun:18,tick:7,max:10,dir:e});
      proj(f,{kind:'smogburst',vi:t.pi,x:t.x,y:G-135,w:260,h:340,delay:106,life:14,dmg:70,kb:15,stun:44,kd:1,follow:1,pierce:1})}sfx('shadow',{x:f.x});sfx('whoosh',{heavy:1});break;
  case'smash':{const tx=cl(o.x-f.dir*70,45,W-45);f.vy=-22;f.vx=(tx-f.x)/34;f.y-=1;f.ground=false;f.smashT=0;sfx('whoosh',{heavy:1});dust(f.x);break}
  case'cocoon':for(const t of V)proj(f,{kind:'cocoon',vi:t.pi,x:t.x,y:G-100,w:130,h:230,delay:8,life:90,pierce:1,dmg:30,kb:0,stun:95,follow:1});
    for(let i=0;i<6;i++){const r=i%2;proj(f,{kind:'swing',x:r?W+150:-150,y:G-110,vx:r?-36:36,w:100,h:200,delay:26+i*9,life:70,dmg:34,kb:3,stun:30,pierce:1})}break;
  case'meteor':{const N=n>1?5*n:9;for(let i=0;i<N;i++){const t=V[i%n],end=i>=N-n;proj(f,{kind:'meteor',vi:t.pi,x:t.x+SR(-110,110),y:-80-i*70,vy:14,w:80,h:80,dmg:end?40:21,life:200,kb:end?14:2,stun:end?44:26,kd:end?1:0,delay:i*7})}break}}}
// Mayavi's super: a portal swallows the opponent where they stand, a second one tears open in the sky and drops them;
// only the landing hurts. A guard keeps them standing over it: the pull breaks on the shield and the portal closes. Everything lives on the projectile (numbers only), so rollback and online play stay in sync.
function portalStep(g,p){const v=g.F[p.vi];p.age++;if(!v||v.state==='ko'){p.life=0;return}
  if(p.age===1){p.grd=v.state==='block'&&!v.open?1:0;sfx('shadow',{x:p.x});sfx('whoosh',{heavy:1});g.shake=10;flashLight(p.x,G-20,p.col,24)}
  if(p.grd){v.vx=0;if(p.age===16||p.age===30)superHit(p,v,0,0,v.x,G-60);if(p.age===30)p.age=50;if(p.age>60)p.life=0;return} // 50: where the closing starts
  if(p.age<=60){const k=Math.min(1,p.age/38);v.state='hurt';v.mv=null;v.stun=Math.max(v.stun,30);v.vx=0;v.vy=0;v.x+=(p.x-v.x)*.2;v.y=G+k*k*420;v.ground=true;
    if(p.age%3===0)addPart({x:p.x+R(-70,70),y:G-R(0,10),vx:R(-1,1),vy:R(-6,-1),life:22,max:22,c:p.col,sz:R(3,6),type:'spark',add:1});
    if(p.age===34){sfx('boom',{x:p.x});g.shake=14}return}
  if(p.age===61){v.x=p.x;v.y=70;v.vy=9;v.vx=0;v.ground=false;v.state='hurt';v.stun=60;sfx('whoosh',{heavy:1});sfx('shadow',{x:p.x});g.flashV=.2;burst(p.x,60,p.col,22);return}
  v.state='hurt';v.stun=Math.max(v.stun,20);v.vx=0;
  if(v.ground||v.y>=G){p.life=0;v.inv=0;g.shake=34;g.flashV=.4;dust(v.x);breakGround(v.x,1.8,p.col);shockAt(v.x,G-20,1.2);burst(v.x,G,p.col,32);flashLight(v.x,G-30,p.col,44);sfx('boom',{x:v.x});sfx('hhit',{x:v.x});superHit(p,v,6,50,v.x,G-60,{kd:1})}
  if(p.age>220)p.life=0}
function updProj(){const g=game;
  for(const p of g.proj){if(g.F.length>2&&g.F[p.vi]?.state==='ko'){const q=/^(hexbolt|missile)$/.test(p.kind)&&foes(p.o)[0];if(q)p.vi=q.pi;else{p.life=0;continue}} // the one it was meant for is out: seekers turn to whoever is left, everything else ends
    if(p.delay>0){p.delay--;if(p.follow)p.x=cl(prey(p).x+(p.off||0),40,W-40);
      if(p.kind==='field'){const f=p.o,d=p.dir; // the forming field forces the two apart, so the shield has room to fly
        const near=foes(f).filter(t=>(t.x-f.x)*d>=0&&(t.x-f.x)*d<340);if(near.length)f.vx=-d*7;for(const t of near)if(t.state!=='ult')t.vx=d*6;p.x=f.x+d*70*f.ch.scale}
      continue}
    if(p.kind==='portal'){portalStep(g,p);continue}
    if(p.loop){const ox=p.x,oy=p.y;p.th+=p.om;p.trav+=Math.abs(p.om);const nx=p.cx+p.ra*Math.cos(p.th),t=foes(p.o).reduce((a,b)=>Math.abs(b.x-nx)<Math.abs(a.x-nx)?b:a,other(p.o)),y0=p.cy+p.rb*Math.sin(p.th),ny=lerp(y0,t.y-95*t.ch.scale,Math.max(0,1-Math.abs(nx-t.x)/160)); // dips through them on both passes
      p.vx=nx-ox;p.vy=ny-oy;
      if(p.trav>=PI&&!p.half){p.half=1;p.done=0;p.dmg=115;p.kb=14;p.stun=44;p.kd=1} // back over the top: free to strike once more
      if(p.trav>=PI*2){p.life=0;p.o.catchT=18;sfx('steel',{x:p.x});sfx('block',{x:p.x});burst(p.x,p.y,p.col,10)}}
    if(p.line)p.vx+=p.dir*Math.min(1.2,p.spd-Math.abs(p.vx)); // straight ahead, the motor pushing them up to speed
    if(p.home){const t=prey(p),dx=t.x-p.x,dy=t.y-95*t.ch.scale-p.y,dl=Math.hypot(dx,dy)||1;p.vx+=(dx/dl*p.spd-p.vx)*.14;p.vy+=(dy/dl*p.spd-p.vy)*.14}
    if(p.kind==='meteor'){const t=prey(p),n=(t.y-90*t.ch.scale-p.y)/p.vy;if(n>0)p.vx=(cl(t.x,40,W-40)-p.x)/Math.max(1,n)} // steers so that it lands on them, wherever they are
    if(p.dec){const was=Math.sign(p.vx);p.vx=cl(p.vx-p.dir*p.dec,-(p.vmax||24),p.vmax||24);if(Math.sign(p.vx)!==was&&!p.back){p.back=1;p.done=0}if(p.back&&Math.abs(p.x-p.o.x)<50)p.life=0} // boomerang: flies out, comes back, can hit on both passes
    p.age++;p.x+=p.vx;p.y+=p.vy;p.life--;const t0=other(p.o);
    if(p.age===1&&p.kind==='slam'){sfx('drum',{x:p.x});sfx('boom',{x:p.x});g.shake=14;burst(p.x,G,p.col,14)}
    if(p.age===1&&p.kind==='hexburst'){sfx('zap',{x:p.x});sfx('boom',{x:p.x});g.shake=18;g.flashV=.25;burst(p.x,G,p.col,24);flashLight(p.x,G-120,p.col,30)}
    if(p.age===1&&p.kind==='hexbolt')sfx('shadow',{x:p.x});
    if(p.age===1&&(p.kind==='missile'||p.kind==='web'))sfx('whoosh',{});
    if(p.kind==='smog'&&p.age%7===0)sfx('shadow',{x:p.x});
    if(p.age===1&&p.kind==='smogburst'){sfx('boom',{x:p.x});sfx('whoosh',{heavy:1});g.shake=24;g.flashV=.3;burst(p.x,p.y,'#8fe06a',28);flashLight(p.x,p.y,'#5fd060',34)}
    if(p.kind==='chakri'&&p.age%2===0)addPart({x:p.x+R(-20,20),y:G-R(4,14),vx:-p.dir*R(1,6),vy:R(-9,-3),g:.5,life:16,max:16,c:FW[(Math.random()*5)|0],sz:R(2,4),type:'spark',add:1});
    if(p.age===1&&p.kind==='swarm'){sfx('whoosh',{heavy:1});sfx('shadow',{x:p.x});g.shake=8;flashLight(p.x,p.y,p.col,18);g.proj.forEach(q=>{if(q.o===p.o&&q.vi===p.vi&&q.kind==='scatter')q.x=p.x})}
    if(p.kind==='swarm'&&p.age%7===0)sfx('whoosh',{});
    if(p.age===1&&p.kind==='scatter'){sfx('boom',{x:p.x});sfx('whoosh',{heavy:1});g.shake=24;g.flashV=.4;burst(p.x,p.y,p.col,30);burst(p.x,p.y,'#8fb8ff',24);flashLight(p.x,p.y,p.col,34)}
    if(p.age===1&&p.kind==='second')sfx('whoosh',{});
    if(p.age===1&&p.kind==='thunder'){sfx('zap',{x:p.x});if(p.big){sfx('boom',{x:p.x});sfx('drum',{x:p.x});g.flashV=p.big>1?.5:.35}g.shake=p.big>1?30:p.big?22:10;burst(p.x,G,p.col,p.big?30:10);flashLight(p.x,G-120,p.col,p.big?40:18);scorch(p.x,p.big?1.2:.75)}
    if(p.age===1&&p.kind==='cocoon')sfx('shadow',{x:p.x});
    if(p.kind==='disc'&&p.age%3===0)addPart({x:p.x+R(-16,16),y:p.y+R(-16,16),vx:R(-2,2),vy:R(-2,2),life:12,max:12,c:p.age%2?p.col:'#3cc9bd',sz:R(2,4),type:'spark',add:1});
    if(p.kind==='hammer'&&p.age%3===0)addPart({x:p.x+R(-20,20),y:p.y+R(-20,20),vx:R(-3,3),vy:R(-3,3),life:10,max:10,c:p.col,sz:2,type:'spark',add:1});
    if(p.age===1&&p.kind==='cleave'){sfx('steel',{x:p.x});sfx('boom',{x:p.x});g.shake=22;g.flashV=.35}
    if(p.age===1&&(p.kind==='column'||p.kind==='beam'||p.kind==='prism'||p.kind==='quake')){sfx(p.kind==='quake'?'boom':'zap');g.shake=p.kind==='quake'?24:12;if(p.kind==='column'){scorch(p.x,.8);burst(p.x,G,p.col,16);flashLight(p.x,G-120,p.col,30)}}
    if(p.kind==='beam'&&p.age%4===0)flashLight(t0.x,p.y,p.col,14);
    if(p.kind==='prism'&&p.age%4===0)flashLight(t0.x,p.y,['#ff4a4a','#ffd04a','#4aff7a','#4ab0ff','#c04aff'][(p.age/4|0)%5],18);
    for(const t of(g.F.length>2?foes(p.o):[t0])){if(p.life<=0)break;if(p.vi>=0&&p.vi!==t.pi)continue;
    if(ov(p,hurtBox(t))){if(p.tick){if(p.age%p.tick===0&&!(p.n>=p.max)){p.n=(p.n||0)+1;p.ult?superHit(p,t,p.kb,p.stun,t.x,p.y):hit(p.o,t,p.dmg,p.kb,p.stun,t.x,p.y);if(p.kind==='smog')t.vx=0;if(p.kind==='swarm')t.vx=cl((p.x-t.x)*.15,-6,6)}}else if(!had(p,t)){p.done|=1<<t.pi;const m=p.kd||p.launch||p.over||p.far?{kd:p.kd,launch:p.launch,over:p.over,far:p.far,weak:p.weak}:undefined;if(p.ult)superHit(p,t,p.kb,p.stun,t.x,p.y,m);else hit(p.o,t,p.dmg,p.kb,p.stun,t.x,p.y,m);if(p.loop){p.n++;sfx('steel',{x:p.x});g.shake=p.half?24:12;if(p.half)g.flashV=.35;burst(p.x,p.y,p.col,p.half?26:14);flashLight(p.x,p.y,p.col,p.half?32:16)}
    if(p.pull&&t.state==='hurt')t.vx=(Math.sign(p.o.x-t.x)||1)*13;if(p.kind==='missile'){if(p.home)scorch(p.x,.7);sfx('boom',{x:p.x});g.shake=6;flashLight(p.x,p.y,p.col,10)}if(!p.pierce&&p.kind!=='column'&&p.kind!=='thunder'){if(!p.thru||!ahead(p))p.life=0;burst(p.x,p.y,p.col,16)}}}
    }
    if(p.kind==='meteor'&&p.y>G-30&&p.life>0){p.life=0;burst(p.x,G,p.col,20);breakGround(p.x,.8,p.col);scorch(p.x,1);flashLight(p.x,G-40,p.col,20);g.shake=8;sfx('boom')}}
  g.proj=g.proj.filter(p=>p.life>0&&p.x>-400&&p.x<W+400)}

function burst(x,y,c,n){if(quiet)return;for(let i=0;i<n;i++){const a=R(0,PI*2),v=R(1.5,7.5);launch(0,wx(x)+R(-.04,.04),wy(y)+R(-.04,.04),R(.1,.3),Math.cos(a)*v,Math.sin(a)*v+1,R(-1.5,2.5),R(.008,.019),R(.22,.6),c,8,1.4)}}
function dust(x){for(let i=0;i<3;i++)puff(wx(x)+R(-.3,.3),.12,R(-.2,.3),'#9a948c',R(.5,.9),R(.4,.7),.28,R(-.9,.9),.15);for(let i=0;i<9;i++)launch(3,wx(x)+R(-.2,.2),.03,R(-.2,.4),R(-1.6,1.6),R(.5,2),R(-.5,1),R(.008,.02),R(.3,.6),'#6a635b')}
function updParts(){for(const p of game.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g||0;p.vx*=.95;p.life--}game.parts=game.parts.filter(p=>p.life>0)}

// ----- main step (60 per second)
const passing=f=>f.pass&&f.state==='attack'&&f.mv.fdash; // a dash from close up goes through to the other side
const cpuFighter=(g,f)=>!g.net&&(g.mode==='cpu'||g.mode!=='pvp'&&f.pi>0);
function step(){const g=game;g.t++;updParts();
  if(g.vsT>0&&g.phase==='intro'){const n=g.F.length*ENT_T,skip=(g.net?g.netIn:g.mode==='pvp'?MAP.map(m=>readInput([m])):[readInput([SOLO])]).some(i=>i&&(i.P||i.K||i.S));if(!g.net)pressed.clear();
    if(skip)g.vsT=g.vsT>n?n:Math.floor((g.vsT-1)/ENT_T)*ENT_T;else g.vsT--; // punch, kick or super skips to the next part
    if(g.sv?.boss&&g.vsT===ENT_T-1)ARENAFX?.hush();if(g.sv&&g.vsT===ENT_T-26)svArrive(g);if(g.vsT===n+VS_T-6)sfx('whoosh',{heavy:1});if(g.vsT===n+VS_T-44){sfx('boom');sfx('steel')}return} // VS screen and entrances
  if(g.xrT>0){if(--g.xrT===XR_K)xrSnap(g);if(!g.net)pressed.clear();return}
  if(g.cine){const cf=g.cine.f;if(FLOAT[cf.ch.ult]){cf.y+=(G-FLOAT[cf.ch.ult]-cf.y)*.05;cf.vy=0;cf.ground=false;if(g.t%3===0)addPart({x:cf.x+R(-30,30),y:cf.y+R(-10,10),vx:R(-.5,.5),vy:R(1,3),life:26,max:26,c:cf.ch.accent,sz:R(3,6),type:'dot',add:1})}
    if(--g.cine.t<=0){const f=g.cine.f,n=g.proj.length;ultFx(f,other(f));for(let i=n;i<g.proj.length;i++)g.proj[i].ult=1;g.ultEnd=g.t+300;g.cine=null}if(!g.net)pressed.clear();return}
  const ins=[];if(g.phase==='fight'){const still=g.hitstop>0||(g.slow>0&&g.t%3); // every frame is listened to, also the ones a hit freezes
    for(const f of g.F)if(!cpuFighter(g,f)){const i=ins[f.pi]=g.net?g.netIn[f.pi]:g.mode==='pvp'?readInput([MAP[f.pi]]):readInput([SOLO]);hear(f,i,still)}if(!g.net)pressed.clear()}
  if(g.hitstop>0){g.hitstop--;return}
  if(g.slow>0){g.slow--;if(g.t%3)return}
  if(g.phase==='fatal'){fatalStep(g);if(!g.net)pressed.clear();return}
  if(g.phase==='intro'){g.pt++;if(g.pt===8&&(!g.sv||finalRound(g)))voice(finalRound(g)?'final_round':'round_'+Math.min(3,g.round));if(g.pt===62)voice('fight');if(g.pt>=100)g.phase='fight'}
  if(g.sv&&g.phase==='fight')svWind(g);
  else if(g.phase==='end'){g.pt++;if(g.fk>=0&&g.pt===FIN_FALL)finFall(g);if(g.pt===(g.fk>=0?34:70))g.F.forEach(f=>{if(f.pi===g.win&&f.state!=='ko'){f.state='win';f.mv=null}});if(g.pt===(g.sv&&!g.win&&g.fk<0?150:220))nextRound()}
  const fin=g.phase==='finish';if(fin){const v=g.F[g.fv],a=g.F[g.win];if(++g.pt===20)sfx('roar');if(g.pt%64===40)sfx('sub');
    if(g.pt>FIN_WAIT){endFatal(g,'K.O.');v.vy=-5;v.vx=(Math.sign(v.x-a.x)||1)*4;v.ground=false;sfx('ko',{x:v.x})}}
  for(const f of g.F){const o=fin&&f.pi===g.win?g.F[g.fv]:other(f);
    if(fin&&g.phase==='finish'){if(f.pi===g.win){const cpu=g.mode==='cpu'||(g.mode==='ai'&&f.pi),i=g.net?g.netIn[f.pi]:cpu?{}:g.mode==='pvp'?readInput([MAP[f.pi]]):readInput([SOLO]),free=f.ground&&['idle','walk','run','block','crouch'].includes(f.state);
        const k=cpu?(g.pt>75?(g.round+o.pi+f.hp)%3|0:-1):i.G||i.S||(i.P&&i.K)?2:i.K?1:i.P?0:-1;if(free&&g.pt>26&&k>=0){startFatal(g,k);if(!g.net)pressed.clear();return}
        if(f.lock>0)f.lock--;else control(f,o,{...i,P:false,K:false,G:false,S:false})}
      upd(f,o);if(f.pi===g.fv&&f.state==='idle'){f.state='daze';f.vx=0;f.mv=null}continue}
    const superOn=g.phase==='fight'&&g.t<(g.ultEnd||0)&&g.F.some(x=>x.state==='ult'||g.proj.some(p=>p.ult&&p.o===x));
    if(superOn){if(f.state==='walk'||f.state==='run'){f.state='idle';f.vx=0}if(f.lock>0)f.lock--}
    else if(g.phase==='fight'){const cpu=cpuFighter(g,f),inp=cpu?ai(f,o):ins[f.pi]||{};if(cpu){if(f.state!=='attack')f.buf=null;if(!(f.lock>0)&&(f.state==='attack'||f.state==='grabbed'||FREE.includes(f.state))){f.hxT=f.hdT=99;hear(f,inp)}} /* the computer gets no remembered presses: it decides afresh each time */if(f.lock>0)f.lock--;else control(f,o,inp)}
    else if(['walk','run','block','crouch'].includes(f.state))f.state='idle',f.vx=0;
    upd(f,o)}
  if(!g.net)pressed.clear();
  for(let i=0;i<g.F.length;i++)for(let j=i+1;j<g.F.length;j++){const a=g.F[i],b=g.F[j];if(a.state!=='ko'&&b.state!=='ko'&&!passing(a)&&!passing(b)&&a.state!=='grabbed'&&b.state!=='grabbed'&&Math.abs(a.y-b.y)<110){const dx=b.x-a.x,min=52*(a.ch.scale+b.ch.scale)/2;if(Math.abs(dx)<min){const push=(min-Math.abs(dx))/2*(Math.sign(dx)||1);a.x=cl(a.x-push,45,W-45);b.x=cl(b.x+push,45,W-45)}}}
  updProj();
  for(const f of g.F)if(f.chip>f.hp)f.chip=f.hp<=0?0:Math.max(f.hp,f.chip-(f.state==='hurt'?0:5));
  if(g.phase==='fight'&&++g.ft%60===0&&--g.timer<=0)timeUp()}
// the result: who won, seen from the player's side, and four numbers from the match
const tally={t:0,combo:[]};
function tallyTick(g,dt){if(g.phase!=='fight'||g.over||g.vsT>0)return;tally.t+=dt;g.F.forEach((f,i)=>tally.combo[i]=Math.max(tally.combo[i]||0,f.combo))}
const stat=(v,k)=>{const d=document.createElement('div'),b=document.createElement('b'),t=document.createElement('span');b.textContent=v;t.textContent=k;d.append(b,t);return d};
function endScreen(g,w){$('endBest').hidden=$('endRun').hidden=true;$('again').textContent='Rematch';$('rechar').textContent='Change champions';const me=g.net?NET.me:g.mode==='ai'?0:w,f=g.F[w],won=w===me,s=Math.round(tally.t);$('end').classList.toggle('lost',!won);$('endK').textContent=won?'Victory':'Defeat';$('endT').textContent=f.ch.name;$('endS').textContent='';
  const rounds=g.wins.map((n,i)=>[n,i===me]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).join(' – ');
  for(const[v,k]of[[rounds,'Rounds'],[`${s/60|0}:${String(s%60).padStart(2,'0')}`,'Fight time'],[tally.combo[me]||0,'Best combo'],[Math.round(100*Math.max(0,f.hp)/f.ch.hp)+'%',won?'Health left':'Their health left']])$('endS').append(stat(v,k));
  show('end')}
function nextRound(){const g=game;if(g.sv)return svDone(g);g.meters=g.F.map(f=>f.meter);const w0=g.wins.findIndex(v=>v>=2);if(w0>=0){g.over=true;const w=w0;endScreen(g,w);
    const wf=g.F[w];voice(wf.hp>=wf.ch.hp?'flawless_victory':g.mode==='ai'?(w===0?'you_win':'you_lose'):g.net?(w===NET.me?'you_win':'you_lose'):'winner');Music.play('menu')}else{g.round++;startRound()}}

// ----- Survival (rules and screens in survival.js): g.sv is the run. Every opponent is an ordinary one-round fight, each in another arena
function svArrive(g){const sv=g.sv,f=g.F[1],k=SURV.stage(sv.i),fresh=k&&!(sv.i%SURV.PER);if(fresh||sv.boss)ARENAFX?.mood(k+(sv.boss?.45:0));if(!fresh&&!sv.boss)return;sfx('boom');sfx(sv.boss?'roar':'sub');g.shake=sv.boss?16:12;ARENAFX?.jolt(f.x,sv.boss?1.8:1.5);if(sv.boss){breakGround(f.x,1.1,f.ch.accent);dust(f.x-60);dust(f.x+60)}}
const svFoe=sv=>ROSTER.find(c=>c.id===sv.ids[sv.i]);
async function svStart(ch){const sv=SURV.begin(ch.id,STAGES.length);if(await newMatch('ai',[ch,svFoe(sv)],sv.arena,'normal'))svFight(sv)}
// a boss that has lost half its health gets a second wind: it decides faster and attacks more. Its health and its blows stay what they were
function svWind(g){const f=g.F[1],sv=g.sv;if(sv.wind||!SURV.boss(sv.i)||f.hp>f.ch.hp*SURV.WIND||!f.ground||!FREE.includes(f.state))return;sv.wind=g.t;g.brains[1]=SURV.rage(g.brains[1]);if(quiet)return;sfx('roar',{x:f.x});sfx('sub');g.shake=Math.max(g.shake,14);ARENAFX?.jolt(f.x,1.4);dust(f.x-50);dust(f.x+50);flashLight(f.x,G-110,f.ch.accent,22)}
function svFight(sv){const g=game,p=g.F[0];sv.wind=0;Object.assign(g,{sv,brains:[null,SURV.brain(sv.i,g.picks[1])]});sv.hp0=sv.hp;p.hp=p.chip=sv.hp*p.ch.hp;p.meter=sv.meter;ARENAFX?.mood(Math.max(0,SURV.stage(sv.i)-(sv.i%SURV.PER?0:1)),true);
  const n=sv.route[sv.i+1];if(n!==undefined)fetch(`lib/arena${n}.js?${VER}`,{priority:'low'}).then(r=>r.blob()).catch(()=>{})} // the next arena is fetched while this fight runs, so the change takes no waiting
async function svDone(g){const sv=g.sv,p=g.F[0],won=g.win===0;g.over=true;sv.t=tally.t;sv.combo=Math.max(...tally.combo.slice(0,1),0);sv.meter=p.meter;
  if(!SURV.book(sv,won,won?p.hp/p.ch.hp:0)){$('again').textContent='Try again';$('rechar').textContent='Change champion';SURV.results(sv,stat);voice(won?'you_win':'you_lose');Music.play('menu');return}
  const at=curStage,scr=SURV.between(sv,STAGES[sv.arena].name),no=++loadNo,me=g.avs[0],[av,to]=await Promise.all([avatar(svFoe(sv)),Promise.all([arenaReady(sv.arena),ARENAFX?.load(sv.arena)]).then(()=>sv.arena,()=>at)]),gone=()=>game!==g||no!==loadNo;if(gone())return disposeAvatar(av); // an arena that cannot be fetched is no reason to stop: the fight then stays where it is
  scene.add(av.wrap);const ex=[av.extra?.field,av.extra?.weapon,...(av.hero?.fly||[])].filter(Boolean).map(o=>{if(!o.parent)scene.add(o);const v=o.visible;o.visible=true;return[o,v]}),linked=(useStage(to),linkAhead([()=>{},...fightLooks([me,av])]));setXray(null);finG.visible=false;useStage(at);for(const[o,v]of ex)o.visible=v;scene.remove(av.wrap);await linked;await scr.wait;if(!gone())await scr.black();if(gone())return disposeAvatar(av);
  // behind the dark screen: the loser is taken away and the arena changes; the winner stays
  disposeAvatar(g.avs[1]);ARENAFX?.use(to);ARENAFX?.mood(0,true);warmQ=[];const avs=[me,av];game={mode:'ai',picks:[g.picks[0],svFoe(sv)],stage:to,diff:'normal',wins:[0,0],round:1,t:0,proj:[],parts:[],meters:[sv.meter,0],avs,cam:{x:0,y:1.3,z:9},rng:Math.random()*2**31|0};
  scene.add(av.wrap);useStage(to);applyGfx(true);startRound();svFight(sv);warmCarnage(avs,true);while(warmQ.length)warmStep();Object.assign(perf,{sum:0,n:0,bad:0,sec:-1});game.vsT=ENT_T;pressed.clear();show(null);Music.play(to)}

// ================= online play: peer-to-peer with rollback =================
// Both computers run the same fight from the same seed. Each frame they swap inputs; a missing opponent input is
// predicted, and when the real one arrives and differs, the fight rewinds to that frame and replays.
let quiet=false; // true while replaying frames: no sounds or particles the first pass already made
function addPart(p){if(!quiet&&game)game.parts.push(p)}
function rnd(){let t=game.rng=(game.rng+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296} // seeded, so both sides agree
const SR=(a,b)=>a+rnd()*(b-a);
const BITS=['L','R','U','D','P','K','G','S','B'];
const enc=i=>BITS.reduce((v,k,b)=>v|(i[k]?1<<b:0),0),dec=v=>Object.fromEntries(BITS.map((k,b)=>[k,!!(v&1<<b)]));
const SIMKEYS=['brk','brkX','round','t','phase','pt','timer','ft','hitstop','slow','endText','win','over','rng','vsT','ultEnd','xrT','xrV','xrA','xrB','fk','fv','fx','fvx'];
function snap(g){return{g:Object.fromEntries(SIMKEYS.map(k=>[k,g[k]])),wins:[...g.wins],meters:[...g.meters],cine:g.cine?{fi:g.cine.f.pi,t:g.cine.t}:null,
  F:g.F.map(f=>{const o={};for(const k in f)if(k!=='av'&&k!=='ai'&&k!=='ch')o[k]=f[k];o.mv=f.mv?f.mv.key:null;o.buf=f.buf?{...f.buf}:null;return o}),
  proj:g.proj.map(p=>({...p,o:p.o.pi}))}}
function restore(g,s){Object.assign(g,s.g);g.wins=[...s.wins];g.meters=[...s.meters];
  s.F.forEach((o,i)=>{const f=g.F[i];for(const k in f)if(!(k in o)&&k!=='av'&&k!=='ai'&&k!=='ch')delete f[k];Object.assign(f,o);f.mv=o.mv?f.ch.mv[o.mv]:null;f.buf=o.buf?{...o.buf}:null});
  g.cine=s.cine?{f:g.F[s.cine.fi],t:s.cine.t}:null;g.proj=s.proj.map(p=>({...p,o:g.F[p.o]}))}
function stateHash(g){const s=JSON.stringify([g.F.map(f=>[f.x,f.y,f.vx,f.vy,f.hp,f.meter,f.state,f.mt,f.dir]),g.proj.map(p=>[p.x,p.y,p.life]),g.timer,g.rng,g.wins,g.phase,g.pt,g.brk|0]);
  let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return h}
const NET={SN:48,delay:2,maxPred:12,
  reset(me,delay=2,n=2){this.delay=delay;this.maxPred=n>2?24:12;Object.assign(this,{me,n,frame:0,local:[],remote:{},used:{},lastR:{},snaps:[],rollFrom:Infinity,hashes:{},theirHashes:{},desyncs:0,resyncs:0,rollbacks:0,maxRoll:0,stalls:0,seenF:{},adv:{},theirAdv:{},round:1});
    for(let p=0;p<n;p++)if(p!==me){this.remote[p]=[];this.used[p]=[];this.lastR[p]=-1}
    for(let f=0;f<this.delay;f++)this.local[f]=0;this.send({t:'i',m:this.mid,p:me,l:this.local.map((v,f)=>[f,v])});
    const early=this.pending||[];this.pending=[];for(const [m,from] of early)this.handle(m,from)}, // inputs that arrived while this machine was still loading the fighters
  get lastRemote(){let m=Infinity;for(const p in this.lastR)m=Math.min(m,this.lastR[p]);return m===Infinity?-1:m},
  send(o,opt){this.transport?.send(o,opt)},
  // every net message lands here; the host passes each player's inputs on to the others
  handle(m,from){if(!this.remote){(this.pending=this.pending||[]).push([m,from]);return}switch(m.t){
    case'i':{if(m.m!==this.mid)break; // a late packet from the previous match
      const p=m.p??(this.me===0?1:0);this.onInput(m.l,p);
      if(m.f>(this.seenF[p]??-1)){this.seenF[p]=m.f;const a=this.frame-m.f;this.adv[p]=this.adv[p]===undefined?a:this.adv[p]*.9+a*.1;if(m.a?.[this.me]!==undefined)this.theirAdv[p]=m.a[this.me]}
      if(this.me===0&&this.n>2)this.send(m,{except:p,fast:m.f!==undefined});break}
    case'h':if(this.me===0)this.onHash(m.f,m.h,m.p??from??1);break;
    case'sync':if(m.to===undefined||m.to===this.me)this.onSync(m.f,m.s);break}},
  // How much to slow this game's clock (0 to 10%). Each side sees the other as (real lead + travel time) frames behind, so half the
  // difference between the two views is the real lead. Whoever is ahead eases off, and the rollbacks are shared evenly.
  ease(){let d=0;for(const p in this.adv)if(this.theirAdv[p]!==undefined)d=Math.max(d,(this.adv[p]-this.theirAdv[p])/2);return d<.75?0:Math.min(.1,d*.02)},
  predict(p,f){const r=this.remote[p];for(let k=f;k>=0&&k>f-60;k--)if(r[k]!==undefined)return r[k]&(15|256);return 0}, // keep holding directions and block, no new button presses
  onInput(list,p){const r=this.remote[p];if(!r)return;for(const [f,v] of list){if(r[f]!==undefined)continue;r[f]=v;
    if(f<this.frame&&this.used[p][f]!==v)this.rollFrom=Math.min(this.rollFrom,f)}
    while(r[this.lastR[p]+1]!==undefined)this.lastR[p]++}, // confirmed only up to the first missing input, so late packets can't break a drift check
  simFrame(f){this.snaps[f%this.SN]=snap(game);const ins=[];
    for(let p=0;p<this.n;p++){if(p===this.me){ins.push(this.local[f]??0);continue}const v=this.remote[p][f]??this.predict(p,f);this.used[p][f]=v;ins.push(v)}
    game.netIn=ins.map(dec);step()},
  // one real frame: replay if a late input changed the past, then advance (or wait if too far ahead of anyone)
  tick(readLocal){const g=game;
    if(this.rollFrom<this.frame){const f0=this.rollFrom;this.rollbacks++;this.maxRoll=Math.max(this.maxRoll,this.frame-f0);restore(g,this.snaps[f0%this.SN]);quiet=true;
      for(let f=f0;f<this.frame;f++)this.simFrame(f);quiet=false}
    this.rollFrom=Infinity;
    if(this.frame-this.lastRemote>this.maxPred){this.stalls++;return false}
    if(g.round!==this.round){this.round=g.round;this.delay=this.pickDelay?.()??this.delay} // input delay follows the ping, but only changes between rounds
    const fi=this.frame+this.delay,from=this.local.length;if(from<=fi){const v=readLocal();for(let k=from;k<=fi;k++)this.local[k]=v; // more than one frame only when the delay has just grown
      const list=[];for(let k=Math.max(0,Math.min(from,fi-4));k<=fi;k++)list.push([k,this.local[k]]);this.send({t:'i',m:this.mid,p:this.me,f:this.frame,a:this.adv,l:list},{fast:true})}
    this.simFrame(this.frame);this.frame++;
    // drift check on frames everyone has confirmed; guests report to the host, whose copy wins
    const c=Math.floor((Math.min(this.frame-1,this.lastRemote))/60)*60;
    if(c>0&&this.hashes[c]===undefined&&this.frame-c<this.SN-2){this.hashes[c]=stateHash(this.snapAsGame(c));if(this.me!==0)this.send({t:'h',p:this.me,f:c,h:this.hashes[c]});else for(const p in this.theirHashes)this.compare(c,+p)}
    return true},
  snapAsGame(f){const s=this.snaps[f%this.SN];return{F:s.F,proj:s.proj.map(p=>({...p})),timer:s.g.timer,rng:s.g.rng,wins:s.wins,phase:s.g.phase,pt:s.g.pt}},
  onHash(f,h,p){(this.theirHashes[p]=this.theirHashes[p]||{})[f]=h;this.compare(f,p)},
  compare(f,p){const a=this.hashes[f],b=this.theirHashes[p]?.[f];if(a===undefined||b===undefined||a===b)return;this.desyncs++;
    if(this.frame-f<this.SN-2)this.send({t:'sync',f,s:this.snaps[f%this.SN],to:p},{to:p})}, // the host's copy wins
  onSync(f,s){if(this.frame-f>=this.SN-2)return;this.resyncs++;restore(game,JSON.parse(JSON.stringify(s)));quiet=true;for(let k=f;k<this.frame;k++)this.simFrame(k);quiet=false;this.hashes[f]=undefined}};

// ----- connection, lobby and match flow (PeerJS: a public broker only introduces the two browsers)
const ON={peer:null,conns:[],role:null,me:0,n:2,picks:[],stage:0,ready:[],want:[],ping:0,pings:{},timer:null,joined:false,full:false}; // joined: the host gave this guest a seat; full: everyone is here
function onlineStatus(t){$('netStatus').textContent=t}
// which kind of room this is, spelled out in big letters; n is null while there is no room (or a guest has not been told yet)
function onlineMode(n){const host=ON.role==='host';$('netMode').hidden=!n;if(n){$('netMode').querySelector('b').textContent=n>2?'1 v 1 v 1':'1 v 1';$('netMode').querySelector('span').textContent=(n>2?'3 players, everyone for themselves':'2 players')+(host?' · you are the host':'')}
  for(const[id,k]of[['hostBtn',2],['host3Btn',3]]){const b=$(id),on=!!n&&host&&n===k;b.classList.toggle('sel',on);b.classList.toggle('off',!!n&&!on);b.setAttribute('aria-pressed',on)}}
function onlineReset(){const{conns,peer}=ON;clearInterval(ON.timer);Object.assign(ON,{code:null,peer:null,conns:[],role:null,me:0,n:2,picks:[],ready:[],want:[],pings:{},timer:null,joined:false,full:false}); // forgotten first, so closing them below is not taken for a player leaving
  for(const r of conns)try{r.c.close()}catch(e){}try{peer?.destroy()}catch(e){}NET.transport=null;$('hostCode').textContent='';onlineMode(null)}
const playersLeft=()=>ON.n-1-ON.conns.filter(c=>c.open).length;
const NO_NET='Online play needs an internet connection (the connection library did not load).',MISSED=4; // a player who missed this many one-second pings loses the seat to someone who is knocking
function waitText(){const left=playersLeft();return ON.conns.some(c=>c.open)?`Connected ${ON.n-1-left} of ${ON.n-1}. Waiting for ${left} more…`:ON.n>2?'Send this code to two friends. Waiting for them to join…':'Send this code to your friend. Waiting for them to join…'}
function onlineHost(n=2,tries=0){if(!window.Peer)return onlineStatus(NO_NET);
  hostRoom(n,String(10+(Math.random()*90|0)),'Creating room…',type=>{if(type==='unavailable-id'&&tries<12)return onlineHost(n,tries+1); // 2 digits, easy to read out; a code that is in use right now is quietly swapped for another
    onlineStatus(type==='unavailable-id'?'All room codes are busy right now, press Host again.':'Connection problem: '+type)})}
function hostRoom(n,code,text,fail){onlineReset();ON.n=n;ON.role='host';ON.code=code;onlineMode(n);onlineStatus(text);let up=false;const peer=ON.peer=new Peer('balayyawar-'+code);
  peer.on('open',()=>{if(ON.peer!==peer)return;up=true;$('hostCode').textContent=code;if(!ON.full)onlineStatus(waitText())});
  peer.on('disconnected',()=>setTimeout(()=>{if(ON.peer===peer&&up&&peer.disconnected&&!peer.destroyed)peer.reconnect()},2000)); // lost the broker, not the players: get the code back so people can still join
  peer.on('connection',c=>{if(ON.peer!==peer)return c.close();
    if(ON.conns.length>=n-1){const gone=ON.conns.find(r=>r.miss>=MISSED);if(gone)drop(gone);else{c.on('open',()=>{c.send({t:'full'});setTimeout(()=>c.close(),1000)});return}}
    let pi=1;while(ON.conns.some(r=>r.pi===pi))pi++;wire(c,pi)}); // the lowest free seat
  peer.on('error',e=>{if(ON.peer===peer&&!up)fail(e.type)})}
function onlineJoin(){if(!window.Peer)return onlineStatus(NO_NET);
  const code=$('joinCode').value.replace(/\D/g,'');if(code.length!==2)return onlineStatus('Room codes are 2 digits.');
  joinRoom(code,null,performance.now()+18000,type=>onlineStatus(type==='none'?`No room answered on code ${code}. Check it and try again.`:type==='full'?'That room is full.':'Connection problem: '+type))}
// keeps trying until the deadline: right after a reload the others may not have noticed yet that the seat is free
function joinRoom(code,n,until,fail){onlineReset();ON.role='guest';ON.code=code;if(n){ON.n=n;onlineMode(n)}else onlineStatus('Connecting…');let tries=0;const peer=ON.peer=new Peer();
  const knock=()=>{if(ON.peer!==peer||peer.destroyed)return;ON.why='none';if(peer.disconnected)peer.reconnect();else wire(peer.connect('balayyawar-'+code,{reliable:true}),0,5*++tries)}; // the broker is slow to say that nobody is there, so give up after 5 s, then 10, then 15 for slow connections
  ON.refused=()=>{if(performance.now()>until)return fail(ON.why);if(!n)onlineStatus(ON.why==='full'?`Room ${code} is full. Waiting a moment for a seat…`:`No answer from room ${code} yet, still trying…`);setTimeout(knock,1000)};
  peer.on('open',()=>{if(!ON.joined&&!ON.conns.length)knock()});
  peer.on('error',e=>{if(ON.peer!==peer||ON.joined)return;if(e.type==='peer-unavailable')ON.conns.forEach(drop);else fail(e.type)})}
// The room code is the host's address, so it goes away with the host. A guest who is still here opens it again;
// whoever comes second (the other guest, or a host who had only lost the connection for a moment) finds it taken and joins.
function takeOver(n,code,until=performance.now()+90000){const text=`The host left. Keeping room ${code} open…`;
  const again=()=>{const p=ON.peer;if(performance.now()>until){onlineReset();return onlineStatus(`Room ${code} could not be kept open. Host a new one.`)}setTimeout(()=>{if(ON.peer===p)takeOver(n,code,until)},500+Math.random()*1500)};
  hostRoom(n,code,text,type=>type==='unavailable-id'?joinRoom(code,n,performance.now()+4000,again):again())}
// back to the waiting screen, still in the room
function waitRoom(){ON.full=false;if(game||!showcase)leaveFight(); // also stops a match that is still loading
  sel.mode='online';show('online');onlineMode(ON.n);$('hostCode').textContent=ON.code;onlineStatus(`A player left. Room ${ON.code} is still open, they can join again with the same code.`)}
// a connection ended or went silent
function drop(rec){const i=ON.conns.indexOf(rec);if(i<0)return;ON.conns.splice(i,1);delete ON.pings[rec.pi];try{rec.c.close()}catch(e){}
  if(ON.role==='host'){if(rec.open){netSend({t:'left'});waitRoom()}}
  else if(ON.joined){const{n,code}=ON;waitRoom();takeOver(n,code)}else ON.refused()}
// the host talks to every guest; a guest only to the host
function netSend(o,opt){for(const c of ON.conns){if(!c.open)continue;if(opt?.to!==undefined&&c.pi!==opt.to)continue;if(opt?.except!==undefined&&c.pi===opt.except)continue;try{if(opt?.fast&&c.fastOk&&c.fast.readyState==='open')c.fast.send(JSON.stringify(o));else c.c.send(o)}catch(e){}}}
// Inputs travel on their own unordered channel: one lost packet no longer holds back the ones after it (each packet repeats the last few inputs).
// It is used only once something has arrived on it, so the reliable channel still carries the inputs if it can't open.
function openFast(rec,pi){try{const d=rec.c.peerConnection.createDataChannel('inputs',{negotiated:true,id:100,ordered:false});rec.fast=d;
  d.onmessage=e=>{rec.fastOk=true;const m=JSON.parse(e.data);if(m.t==='i')onNet(m,pi)}}catch(e){}}
function wire(c,pi,wait=15){const rec={c,pi,open:false,miss:0};ON.conns.push(rec);
  if(!ON.timer)ON.timer=setInterval(()=>{netSend({t:'ping',ts:performance.now()});
    const max=$('loading').classList.contains('on')?30:10;for(const r of[...ON.conns])if(++r.miss>(r.open?max:wait))drop(r); // silent for ten seconds: they are gone (a slow PC may be busy for longer while it loads)
    for(const r of ON.conns)if(r.fast?.readyState==='open')try{r.fast.send('{"t":"hi"}')}catch(e){}},1000);
  c.on('open',()=>{if(!ON.conns.includes(rec))return c.close();rec.open=true;rec.miss=0;openFast(rec,pi);NET.transport={send:netSend};
    if(ON.role==='host'){netSend({t:'hello',me:pi,n:ON.n},{to:pi});if(playersLeft()>0)onlineStatus(waitText());else{ON.full=true;netSend({t:'lobby'});onlinePick()}}});
  c.on('data',m=>{rec.miss=0;if(ON.conns.includes(rec))onNet(m,pi)});
  c.on('close',()=>drop(rec))}
addEventListener('pagehide',()=>netSend({t:'bye'})); // closing the tab tells the others at once
function relay(m,from){if(ON.role==='host'&&ON.n>2)netSend(m,{except:from})}
function onNet(m,from){if(!ON.full&&/^(pick|start|ready|rematch|repick)$/.test(m.t))return; // sent before they heard that someone left
  switch(m.t){
  case'i':case'h':case'sync':NET.handle(m,from);break;
  case'ping':netSend({t:'pong',ts:m.ts},ON.role==='host'?{to:from}:undefined);break;
  case'pong':{const a=ON.pings[from]=ON.pings[from]||[];a.push(Math.round(performance.now()-m.ts));if(a.length>7)a.shift();ON.ping=Math.max(...Object.values(ON.pings).map(a=>[...a].sort((x,y)=>x-y)[a.length>>1]));break} // middle of the last 7, so one spike changes nothing
  case'hello':ON.joined=true;ON.me=m.me;ON.n=m.n;onlineMode(m.n);onlineStatus(`Connected as Player ${m.me+1} of ${m.n}. Waiting for the room to fill…`);break;
  case'lobby':ON.full=true;onlinePick();break;
  case'full':ON.why='full';ON.conns.forEach(drop);break;
  case'left':waitRoom();break;
  case'bye':{const r=ON.conns.find(c=>c.pi===from);if(r)drop(r);break}
  case'pick':ON.picks[m.p]=m.i;relay(m,from);if(!game)pickedCheck();break;
  case'start':netStart(m.picks,m.stage,m.seed);break;
  case'ready':ON.ready[m.p]=true;relay(m,from);readyCheck();break;
  case'rematch':ON.want[m.p]=true;relay(m,from);rematchCheck();break;
  case'repick':relay(m,from);dropFight();onlinePick();break}}
function onlinePick(){sel.cur=null;ON.picks=Array(ON.n).fill(null);ON.want=Array(ON.n).fill(false);$('again').hidden=false;$('rechar').hidden=false;
  sel.mode='online';sel.picks=[];$('diffRow').classList.remove('show');roomBadge();show('pick');champInfo(ROSTER[0]);pickedCheck()}
// the room code stays on screen while picking, so it can still be shared or read out
function roomBadge(){const b=$('roomBadge');b.hidden=!(sel.mode==='online'&&ON.code);if(!b.hidden){b.querySelector('b').textContent=ON.code;b.querySelector('em').textContent=ON.n>2?'1 v 1 v 1':'1 v 1'}}
function pickedCheck(){clearTags();ON.picks.forEach((v,p)=>{if(v!==null)tagCard(document.querySelectorAll('#cards .card')[v],p===ON.me?'YOU':'P'+(p+1))});matchBar(); // everyone sees what everyone picked
  const others=ON.picks.filter((v,i)=>i!==ON.me&&v!==null).length,need=ON.n-1;
  if(ON.picks[ON.me]===null){$('pickT').textContent=`Choose your champion · you are Player ${ON.me+1}${ON.n>2?' of 3':''}`;$('pickSub').textContent=others?`${others} of ${need} opponent${need>1?'s':''} locked in. Take your time.`:'';return show('pick')}
  $('pickSub').textContent=`${ROSTER[ON.picks[ON.me]].name} is locked in.`;
  if(others<need){$('pickT').textContent=`Waiting for ${need-others} more pick${need-others>1?'s':''}…`;return show('pick')} // also brings the host back from the arenas when someone changes their mind
  if(ON.role==='host')pickArena();else{$('pickT').textContent='The host is choosing the arena…'}}
function onlineChose(i){ON.picks[ON.me]=i;netSend({t:'pick',p:ON.me,i});pickedCheck()} // null: unlocked again
function onlineStage(i){const picks=[...ON.picks],seed=Math.random()*2**31|0;netSend({t:'start',picks,stage:i,seed});netStart(picks,i,seed)}
const netDelay=()=>ON.n>2?cl(Math.round(ON.ping/16.7)-4,2,8):cl(Math.round(ON.ping/2/16.7)-3,2,6);
async function netStart(picks,stage,seed){ON.ready=Array(picks.length).fill(false);ON.stage=stage;NET.mid=seed;NET.pickDelay=netDelay;NET.remote=null;NET.pending=[];
  if(!await newMatch('net',picks.map(i=>ROSTER[i]),stage,''))return;
  const g=game;g.paused=true;g.rng=seed;if(picks.length>2)startRound(); // re-seat round one from the shared seed
  NET.reset(ON.me,netDelay(),picks.length);g.net=true;
  ON.ready[ON.me]=true;netSend({t:'ready',p:ON.me});$('loadT').textContent='Waiting for the other players…';show('loading');readyCheck()}
function readyCheck(){if(ON.ready.length&&ON.ready.every(Boolean)&&game?.net){game.paused=false;show(null)}}
function rematchCheck(){if(!(ON.want.length&&ON.want.every(Boolean)))return;ON.want=Array(ON.n).fill(false);if(ON.role==='host')onlineStage(ON.stage)}
// test hook: a sim-only online match driven by an injected transport (used by the two-instance lag test)
window.__netSim={start(picks,stage,seed,me,transport,delay=2){game={mode:'net',picks:picks.map(i=>ROSTER[i]),stage,diff:'',wins:picks.map(()=>0),round:1,t:0,proj:[],parts:[],meters:picks.map(()=>0),avs:picks.map(()=>null),net:true,rng:seed};startRound();NET.transport=transport;NET.reset(me,delay,picks.length)},
  tick:readLocal=>NET.tick(readLocal),recv:(m,from)=>NET.handle(m,from),get net(){return NET},get game(){return game},hash:()=>stateHash(game)};

// ================= 2D effects layer (drawn in the same coordinates as the fight) =================
function jag(x1,y1,x2,y2,n,j,col,w){
  X.save();X.globalCompositeOperation='lighter';X.lineJoin='round';
  const pts=[[x1,y1]];for(let i=1;i<n;i++){const t=i/n;pts.push([lerp(x1,x2,t)+R(-j,j),lerp(y1,y2,t)+R(-j,j)])}pts.push([x2,y2]);
  const L=new Path2D(),a=X.globalAlpha;pts.forEach((p,i)=>i?L.lineTo(p[0],p[1]):L.moveTo(p[0],p[1])); // the halo is wider, fainter strokes: a canvas shadow would blur the whole box around every bolt
  for(const[lw,c,k]of[...gfxStep()[0]==='low'?[]:[[w*2.4+30,col,.05],[w*2.4+18,col,.08],[w*2.4+8,col,.16]],[w*2.4,col,1],[w,'#fff',1]]){X.strokeStyle=c;X.lineWidth=lw;X.globalAlpha=a*k;X.stroke(L)}
  X.restore()}
// storm clouds that gather across the top of the screen while Odinson's super is running (screen space)
let stormA=0;
function stormSky(a,t,col){X.save();const g=X.createLinearGradient(0,0,0,330);g.addColorStop(0,`rgba(6,8,20,${.9*a})`);g.addColorStop(.5,`rgba(12,14,32,${.5*a})`);g.addColorStop(1,'rgba(12,14,32,0)');X.fillStyle=g;X.fillRect(0,0,W,330);
  for(let i=0;i<18;i++){const x=((i*97+t*(.5+i%3*.3))%(W+400))-200,y=10+i*53%80-(1-a)*150,r=120+i*37%80,v=30+i%4*7,cg=X.createRadialGradient(x,y,0,x,y,r);cg.addColorStop(0,`rgba(${v},${v+4},${v+26},${.85*a})`);cg.addColorStop(1,'rgba(16,18,36,0)');X.fillStyle=cg;X.fillRect(x-r,y-r,r*2,r*2)}
  if(Math.random()<.2*a){X.globalCompositeOperation='lighter';const x=R(0,W),cg=X.createRadialGradient(x,50,0,x,50,280);cg.addColorStop(0,col);cg.addColorStop(1,'rgba(0,0,0,0)');X.globalAlpha=.4*a;X.fillStyle=cg;X.fillRect(x-280,-230,560,560)} // sheet lightning inside the clouds
  X.restore()}
const glowPics=new Map();
function glow(x,y,r,col,a=1){let c=glowPics.get(col);if(!c){if(glowPics.size>150)glowPics.clear();c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,128,128);glowPics.set(col,c)}
  X.globalAlpha=a;X.drawImage(c,x-r,y-r,r*2,r*2);X.globalAlpha=1}
// Electric Pole's lightning: one bolt from each fingertip to the opponent, and small sparks around his fists and chest the rest of the time
function voltFx(f,t){const e=f.av.extra,s=f.ch.scale,c=f.ch.accent,p=game?.proj?.find(p=>p.o===f&&p.volt&&p.delay<=0),tip=o=>{o.getWorldPosition(_hp);return[sx(_hp.x),sy(_hp.y)]};
  if(p){const foe=other(f),ahead=(foe.x-f.x)*f.dir>30,solo=game.F.length<3&&ahead&&foe.state!=='down'&&Math.abs(foe.y-118*foe.ch.scale-p.y)<110,D=solo?Math.max(90,Math.abs(foe.x-f.x)-14):900,a=Math.min(1,p.life/9),hx=f.x+f.dir*D,hs=foe.ch.scale;
    for(const o of e.tips){const[x,y]=tip(o),ty=solo?foe.y-R(45,175)*hs:p.y+R(-70,70),mx=x+(hx-x)*R(.35,.6),my=(y+ty)/2+R(-55,55);glow(x,y,13,c,.9*a);X.globalAlpha=a;jag(x,y,mx,my,6,13,c,1.9);jag(mx,my,hx+R(-16,16),ty,6,13,c,1.9);if(Math.random()<.3)jag(mx,my,mx+f.dir*R(30,110),my+R(-90,90),4,11,c,1.3);X.globalAlpha=1}
    if(solo){glow(hx,foe.y-115*hs,95+Math.sin(t*1.7)*18,c,.6*a);for(let i=0;i<3;i++)jag(hx+R(-34,34),foe.y-R(20,190)*hs,hx+R(-34,34),foe.y-R(20,190)*hs,4,11,c,1.6)}
    return}
  if(f.state==='ult')return;
  if(f.state==='attack'&&f.mv.heavyish||t%70<5)for(const i of[1,6]){const[x,y]=tip(e.tips[i]);jag(x,y,x+R(-32,32),y+R(-32,32),4,7,c,1.4)}
  if(t%90<4){const y=f.y-135*s;jag(f.x+R(-18,18),y-R(0,25),f.x+R(-22,22),y+R(0,30),4,7,c,1.3)}}
function drawFighterFx(f,t){const c=f.ch,s=c.scale,act=f.state==='attack'||f.state==='ult'; // hands and cores light up only while they strike
  X.save();X.globalCompositeOperation='lighter';
  if(c.id==='kestrel'&&!f.ground)for(let i=0;i<2;i++)glow(f.x+(i?8:-8),f.y+6,16+Math.sin(t*.9+i)*4,'rgba(255,170,60,.85)',.9);
  if(f.state==='ult')glow(f.x,f.y-95*s,120*s+Math.sin(t*.2)*8,c.accent+'55',.6);
  if(act&&c.weapon==='flame')for(const side of['Right','Left']){const [hx,hy]=handSim(f,side);for(let i=0;i<3;i++)glow(hx,hy-i*8-4,(side==='Right'?16:12)+Math.sin(t*.4+i*2)*4,'rgba(255,120,30,.8)',.9)}
  if(f.av.extra.eye){const E=f.av.extra,on=E.beam.visible,k=on?1:f.state==='attack'&&f.mv.sp?.4:0;
    if(k>.02){E.eye.getWorldPosition(_hp);const x=sx(_hp.x),y=sy(_hp.y),r=(18+46*k)*(.9+Math.sin(t*.9)*.12);glow(x,y,r,'rgba(255,70,205,.85)',.95);
      X.fillStyle='#ffc4f0';for(const[a,l,w]of[[0,2.6,.05],[PI/2,1.3,.06],[PI/4,.7,.05],[-PI/4,.7,.05]]){X.globalAlpha=.8*k;X.beginPath();X.ellipse(x,y,r*l,r*w,a,0,7);X.fill()}X.globalAlpha=1;}
    if(on&&E.beamHit){const[x,y]=E.beamHit;glow(x,y,62+Math.sin(t*1.3)*14,'rgba(255,70,205,.8)',.9);for(let i=0;i<5;i++)jag(x,y,x-f.dir*R(10,90),y+R(-80,80),4,9,c.accent,1.6)}}
  if(f.av.extra.tips)voltFx(f,t);
  if(c.id==='onyx'&&f.state==='ult'){const ch=f.state==='ult',k=ch&&game.cine?.f===f?1-game.cine.t/80:ch?1:0,cx=f.x+f.dir*16*s,cy=f.y-132*s;glow(cx,cy,(12+40*k)+Math.sin(t*.4)*2,'rgba(255,60,90,.9)',.9);if(k>.3)for(let i=0;i<3;i++)jag(cx,cy,cx+R(-60,60)*k,cy+R(-60,60)*k,4,8,c.accent,1.5)}
  if(act&&c.weapon==='palms')for(const side of['Right','Left']){const [hx,hy]=handSim(f,side);glow(hx,hy,20+Math.sin(t*.5)*2,'rgba(255,190,80,.85)',.9)}
  if(c.ult==='thunder'&&f.state==='ult'&&f.mt<9){const [hx,hy]=handSim(f),k=game.cine?1-game.cine.t/80:1,ty=hy-46*s; // the storm pours into the raised hammer
    glow(hx,ty,(30+70*k)*(.85+Math.sin(t*.9)*.15),c.accent,.9);if(Math.random()<.25+.5*k){jag(hx+R(-160,160),ty-760,hx+R(-6,6),ty,13,26,c.accent,2+3*k);flashLight(hx,ty,c.accent,6+10*k)}
    for(let i=0;i<3;i++)jag(hx,ty,hx+R(-70,70)*(.4+k),ty+R(-70,50)*(.4+k),4,9,c.accent,1.4)}
  if(c.weapon==='hammer'&&(f.state==='attack'||f.state==='ult'||t%40<6)){const [hx,hy]=handSim(f);jag(hx,hy,hx+R(-40,40),hy-R(20,60),4,7,c.accent,2)}
  if(c.weapon==='silk'&&f.state==='attack'&&f.mv?.pose==='kick'){const [hx,hy]=handSim(f);X.strokeStyle='rgba(255,250,220,.6)';X.lineWidth=1.5;X.beginPath();X.moveTo(hx,hy);X.lineTo(hx+f.dir*40,-40);X.stroke()}
  if(c.weapon==='baton'){const [wx2,wy2]=wandTip(f),hot=f.state==='attack'||f.state==='ult',z=(hot?10:5)+Math.sin(t*.5)*2; // the baton tip spits sparks
    glow(wx2,wy2,hot?26:13,c.accent,.9);X.strokeStyle='#fff';X.lineWidth=1.6;X.beginPath();X.moveTo(wx2-z,wy2);X.lineTo(wx2+z,wy2);X.moveTo(wx2,wy2-z);X.lineTo(wx2,wy2+z);X.stroke();
    for(let i=0;i<4;i++){const q=(t*.05+i*.25)%1;X.globalAlpha=1-q;X.fillStyle=FW[i%5];X.fillRect(wx2+Math.sin(i*2.1+t*.03)*12-f.dir*q*14,wy2+q*40,2.5,2.5)}X.globalAlpha=1;
    if(f.state==='ult'&&game.cine?.f===f){const [ax,ay]=handSim(f,'Right'),[bx,by]=handSim(f,'Left'),mx=(ax+bx)/2+f.dir*18,my=(ay+by)/2,k=1-game.cine.t/80;X.save();X.globalCompositeOperation='source-over'; // green smoke gathering between his hands
      for(let i=0;i<14;i++){const a=i*2.399+t*.05,rr=(10+i*7%36)*k;X.globalAlpha=.3;X.fillStyle=SMOG[i%4];X.beginPath();X.arc(mx+Math.cos(a)*rr,my+Math.sin(a*1.3)*rr,(12+i*5%20)*(.3+k),0,7);X.fill()}X.restore();glow(mx,my,50*k,'rgba(120,255,120,.6)',.5)}}
  if(act&&c.weapon==='shell'){const [hx,hy]=handSim(f,'Left');glow(hx,hy-8,30+Math.sin(t*.3)*3,'rgba(255,150,50,.85)',.9);glow(hx,hy-8,52,c.accent,.4)}
  if(act&&c.weapon==='hex')for(const side of['Right','Left']){const [hx,hy]=handSim(f,side);for(let i=0;i<3;i++)glow(hx+Math.sin(t*.2+i*2.1)*5,hy+Math.cos(t*.23+i*2.1)*5,18+Math.sin(t*.4+i*2)*3,'rgba(60,255,140,.75)',.9)}
  if(c.weapon==='glaive'&&(f.state==='attack'||f.state==='ult'||t%50<5)){const w=f.av.extra.weapon;_hp.set(0,1.3,0).applyMatrix4(w.matrixWorld);_ep.set(0,.85,0).applyMatrix4(w.matrixWorld);jag(sx(_ep.x),sy(_ep.y),sx(_hp.x)+R(-12,12),sy(_hp.y)+R(-12,12),5,7,c.accent,1.6)}
  X.restore();}
// marker over each fighter's head: YOU / CPU against the AI and online, P1 / P2 on one keyboard
function tagFor(f){const g=game;if(g.net)return f.pi===NET.me?['YOU',BRASS]:g.F.length>2?['P'+(f.pi+1),['#5fd0ff','#ff6a8a','#9dff6a'][f.pi]]:null;if(g.mode==='ai')return f.pi===0?['YOU',BRASS]:['CPU','#c9d4df'];if(g.mode==='pvp')return f.pi===0?['P1','#5fd0ff']:['P2','#ff6a8a'];return null}
// blocking, impossible to miss: a shield in front of the fighter (low when crouch-blocking) and a label overhead. It flares when it stops a hit and goes blue, orange, red as the guard wears out
function drawGuard(f){const av=f.av;if(!av||f.state!=='block'||!(av.shA>.04))return;const hit=cl((f.lock||0)/10,0,1),q=f.guard??100,c=q>55?'#8cc8ff':q>25?'#ffb45a':'#ff6a5e';
  const label=()=>{const x=f.x,y=f.y-205*f.ch.scale-20,txt=hit>.05?'BLOCKED':av.shLow?'LOW BLOCK':'BLOCK';X.save();X.globalAlpha=av.shA;X.translate(x,y);X.scale(1/fxZoom(),1/fxZoom());X.font=`800 ${24+hit*5}px "Balayya Steel","Arial Narrow",sans-serif`;X.textAlign='center';X.textBaseline='middle';X.letterSpacing='2px';
    const w=X.measureText(txt).width/2+16;X.fillStyle='rgba(6,10,18,.62)';X.fillRect(-w,-15,w*2,30);X.fillStyle=c;X.fillRect(-w,15,w*2*q/100,3);X.fillStyle=hit>.05?'#fff':c;X.fillText(txt,0,1);X.restore()};
  upright(f.x,label)}
function drawTag(f){upright(f.x,()=>drawTag0(f))}
function drawTag0(f){const tg=tagFor(f);if(!tg||f.state==='ko')return;const [txt,col]=tg,z=1/fxZoom();
  X.save();X.translate(f.x,f.y-212*f.ch.scale);X.scale(z,z);X.globalAlpha=.9;X.textAlign='center';X.letterSpacing='1px';label(txt,0,-10,20,col);X.beginPath();X.moveTo(-6,-5);X.lineTo(6,-5);X.lineTo(0,2);X.fill();X.restore()}
function drawParts(){for(const p of game.parts){const a=p.life/p.max;X.globalAlpha=cl(a,0,1);X.globalCompositeOperation=p.add?'lighter':'source-over';
  if(p.type==='spark'){X.strokeStyle=p.c;X.lineWidth=p.sz;X.beginPath();X.moveTo(p.x,p.y);X.lineTo(p.x-p.vx*2.2,p.y-p.vy*2.2);X.stroke()}
  else if(p.type==='text')upright(p.x,()=>{X.save();X.globalCompositeOperation='source-over';X.globalAlpha=cl(a*2.5,0,1);X.translate(p.x,p.y);X.scale(1/fxZoom(),1/fxZoom());X.letterSpacing='2px';X.textAlign='center';label(p.txt,0,0,28,p.c);X.restore()})
  else{X.fillStyle=p.c;X.beginPath();X.arc(p.x,p.y,p.sz*a,0,7);X.fill()}}
  X.globalAlpha=1;X.globalCompositeOperation='source-over'}
function drawProj(p){if(p.delay<=0&&POWERS.has(p.kind)&&!p.eye&&!p.volt)return;const c=p.col,t=game.t;X.save();X.globalCompositeOperation='lighter';
  switch(p.kind){
  case'portal':{const a=p.age,ring=(x,y,r,sq)=>{X.save();X.globalCompositeOperation='source-over';const hg=X.createRadialGradient(x,y,0,x,y,r);hg.addColorStop(0,'rgba(0,0,0,.97)');hg.addColorStop(.75,'rgba(4,22,12,.92)');hg.addColorStop(1,'rgba(10,60,30,0)');
      X.fillStyle=hg;X.beginPath();X.ellipse(x,y,r,r*sq,0,0,7);X.fill();X.restore();for(let i=0;i<5;i++){const s2=t*.09*(i%2?1:-1)+i;X.strokeStyle=i%2?'#ffd870':c;X.globalAlpha=.85-i*.13;X.lineWidth=5-i*.7;X.beginPath();X.ellipse(x,y,r*(1-i*.1),r*sq*(1-i*.1),0,s2,s2+PI*1.6);X.stroke()}
      X.globalAlpha=1;glow(x,y,r*1.25,c,.55)};
    const og=a<=60?Math.min(1,a/9)*(a>50?Math.max(0,(60-a)/10):1):0;if(og>0)ring(p.x,G,125*og,.24);
    const os=!p.grd&&a>=48&&a<=96?Math.min(1,(a-48)/9)*Math.min(1,(96-a)/12):0;if(os>0)ring(p.x,46,115*os,.3);break}
  case'column':if(p.delay>0){X.strokeStyle=c;X.globalAlpha=.4+.4*Math.sin(t*.5);X.lineWidth=3;X.beginPath();X.ellipse(p.x,G,40,10,0,0,7);X.stroke()}break;
  case'thunder':{const B=p.big;
    if(p.delay>0){if(p.delay<14){X.strokeStyle=c;X.globalAlpha=.5+.4*Math.sin(t*.7);X.lineWidth=3;X.beginPath();X.ellipse(p.x,G,B?70:44,B?14:10,0,0,7);X.stroke();X.globalAlpha=1;if(B&&Math.random()<.5)jag(p.x+R(-50,50),-320,p.x+R(-20,20),G-R(260,460),8,18,c,1)}}break}
  case'ray':{const L=p.w*1.5,g2=X.createLinearGradient(p.x-p.dir*L,0,p.x+p.dir*20,0);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(.7,c);g2.addColorStop(1,'#fff');X.fillStyle=g2;for(const[h,a]of[[15,.4],[8,.9],[3,1]]){X.globalAlpha=a;X.beginPath();X.ellipse(p.x-p.dir*L*.4,p.y,L*.62,h,0,0,7);X.fill()}X.globalAlpha=1;glow(p.x+p.dir*12,p.y,30,c);break}
  case'quake':if(p.delay>0){X.globalAlpha=.5;X.fillStyle=c;X.fillRect(-400,G-3,W+800,6)}break;
  case'echohit':if(p.delay<=0){X.strokeStyle=c;X.lineWidth=5;X.shadowColor=c;X.shadowBlur=20;X.beginPath();X.arc(p.x,p.y,34,0,7);X.stroke();X.globalAlpha=.5;X.beginPath();X.arc(p.x,p.y,52,0,7);X.stroke()}break;
  case'slam':if(p.delay>0){X.globalAlpha=.5+.3*Math.sin(t*.6);X.strokeStyle=c;X.lineWidth=3;X.beginPath();X.ellipse(p.x,G,50,10,0,0,7);X.stroke()}break;
  case'hex':case'hexbolt':glow(p.x,p.y,10,c);break;
  case'hexburst':{const sig=(r,rot,a)=>{X.globalAlpha=a;X.strokeStyle=c;X.lineWidth=3;X.shadowColor=c;X.shadowBlur=18;X.beginPath();for(let k=0;k<7;k++){const q=rot+k*PI/3;k?X.lineTo(p.x+Math.cos(q)*r,G+Math.sin(q)*r*.25):X.moveTo(p.x+Math.cos(q)*r,G+Math.sin(q)*r*.25)}X.stroke();X.beginPath();X.ellipse(p.x,G,r*1.1,r*.28,0,0,7);X.stroke()};
    sig(70-p.delay*.3,t*.08,.45+.35*Math.sin(t*.5));break}
  case'second':if(p.delay<=0){const d=p.dir;glow(p.x,p.y,24,c,.8);X.strokeStyle=c;X.lineWidth=1.5;X.globalAlpha=.5;X.beginPath();X.arc(p.x,p.y,17,0,7);X.stroke();X.globalAlpha=1; // a spinning clock hand
    X.save();X.translate(p.x,p.y);X.rotate(t*.7*d);X.globalCompositeOperation='source-over';X.fillStyle='#e2bd62';X.beginPath();X.moveTo(0,-24);X.lineTo(4,0);X.lineTo(0,9);X.lineTo(-4,0);X.closePath();X.fill();X.fillStyle='#fff6d8';X.beginPath();X.arc(0,0,3,0,7);X.fill();X.restore();
    X.strokeStyle=c;X.lineWidth=2;for(let i=1;i<4;i++){X.globalAlpha=.55-i*.14;X.beginPath();X.moveTo(p.x-d*(14+i*14),p.y-6+i*3);X.lineTo(p.x-d*(38+i*14),p.y-6+i*3);X.stroke()}}break;
  case'swarm':{const T=prey(p),tx=T.x,ty=T.y-95*T.ch.scale,o=p.o,rise=p.delay>0?1-p.delay/14:1,op=p.delay>0?0:Math.min(1,p.age/12),fade=Math.min(1,p.life/6);
    let hx=o.x+o.dir*50,hy=o.y-130;if(o.av){const [ax,ay]=handSim(o,'Right'),[bx,by]=handSim(o,'Left');hx=(ax+bx)/2;hy=(ay+by)/2}
    glow(tx,ty,150*op,c,.35*op*fade);
    for(let i=0;i<46;i++){const q=(t*.022+i/46)%1;if(q>rise)continue;const w=Math.sin(q*PI),x=hx+(tx-hx)*q+Math.sin(i*1.9+t*.08)*26*w,y=hy+(ty-hy)*q-70*w+Math.cos(i*2.7+t*.06)*30*w;bfly(x,y,5+i%4,Math.abs(Math.sin(t*.7+i)),BFLY[i%5],Math.atan2(ty-hy,tx-hx)+Math.sin(t*.1+i)*.5,fade)} // the stream leaving his hands
    for(let i=0;i<170;i++){if(i>170*op)break;const a=i*2.399+t*(.025+i%7*.006),rr=(16+i*37%104+Math.sin(t*.05+i)*10),x=tx+Math.cos(a)*rr,y=ty+Math.sin(a*1.31+i)*rr*1.2;bfly(x,y,4+i%5,Math.abs(Math.sin(t*.75+i*1.3)),BFLY[i%5],a,fade)} // the swarm covering them
    if(op>0)for(let i=0;i<14;i++){const q=(t*.03+i/14)%1,w=Math.sin(q*PI);X.globalAlpha=w*fade;X.fillStyle=i%2?c:'#fff';X.beginPath();X.arc(tx+(hx-tx)*q+Math.sin(i*3.1)*14*w,ty+(hy-ty)*q+60*w,2.4,0,7);X.fill()} // their strength flowing back to him
    X.globalAlpha=1;break}
  case'scatter':if(p.delay<=0){const k=p.life/12,e=1-k,cy=p.y+20;glow(p.x,cy,260*k,c,k);for(let i=0;i<150;i++){const a=i*2.399,rr=30+e*(150+i*53%330);bfly(p.x+Math.cos(a)*rr,cy+Math.sin(a)*rr*.85-e*40,5+i%5,Math.abs(Math.sin(t*.9+i)),BFLY[i%5],a,Math.min(1,k*1.6))}}break; // the swarm bursts apart
  case'disc':{if(p.delay>0)break;glow(p.x,p.y,48,c,.55);X.strokeStyle=c;X.lineWidth=3;for(let i=1;i<4;i++){X.globalAlpha=.45-i*.12;X.beginPath();X.arc(p.x-p.vx*i*1.4,p.y-p.vy*i*1.4,30-i*5,0,7);X.stroke()}X.globalAlpha=1;break}
  case'chakri':chakri(p.x,G-8,50,t);X.strokeStyle='#fff2c0';X.lineWidth=1.5;for(let i=0;i<6;i++){const a=-PI/2+R(-.9,.9),l=R(30,80);X.globalAlpha=R(.3,.8);X.beginPath();X.moveTo(p.x,G-10);X.lineTo(p.x+Math.cos(a)*l,G-10+Math.sin(a)*l);X.stroke()}X.globalAlpha=1;break;}
  X.restore()}

// one butterfly: two wings that fold with the flap, heading along ang
const BFLY=['#ffe7a3','#8fb8ff','#ff9ad8','#ffffff','#ffb86a'];
function bfly(x,y,z,flap,col,ang,a=1){X.save();X.translate(x,y);X.rotate(ang+PI/2);X.globalAlpha=a*.9;X.fillStyle=col;const w=z*(.25+.75*flap);
  for(const sd of[-1,1]){X.beginPath();X.moveTo(0,-z*.2);X.quadraticCurveTo(sd*w*1.5,-z*1.3,sd*w*1.2,0);X.quadraticCurveTo(sd*w*1.1,z*.9,0,z*.3);X.fill()}X.restore()}

const SMOG=['#1f6b2e','#2f8a3e','#4fb050','#8fd070'];
const FW=['#ff5a2a','#ffb019','#ffe14a','#59e6ff','#9dff6a'];
function chakri(x,y,r,t){X.lineCap='round';for(let i=0;i<6;i++){const a=t*.6+i*PI/3;X.strokeStyle=FW[i%5];X.lineWidth=3.5;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+Math.cos(a+.7)*r*.6,y+Math.sin(a+.7)*r*.27,x+Math.cos(a)*r,y+Math.sin(a)*r*.45);X.stroke()}
  glow(x,y,r*.55,'#fff2c0',.9);for(let i=0;i<6;i++){const a=R(0,PI*2),rr=R(r*.6,r*1.6);X.fillStyle=FW[(Math.random()*5)|0];X.fillRect(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.45-R(0,22),2.5,2.5)}}

// ================= HUD =================
// small text: a dark rim keeps it readable on snow and sky
function label(txt,x,y,size,col){X.font=`${size>34?900:700} ${size}px "Balayya Steel","Arial Narrow",sans-serif`;X.lineJoin='round';X.lineWidth=Math.max(3,size*.13);X.strokeStyle='rgba(6,8,11,.72)';X.strokeText(txt,x,y+size*.03);X.fillStyle=col;X.fillText(txt,x,y)}
// one bright ground edge along the top of every plate, as on the menu windows (see ui.css)
const FROST='#e8edf3',STEEL='#9aa7b5',BRASS='#e2b85e',BLOOD='#d8343a';
function groundEdge(x,y,w,h=2,a=1){const g=X.createLinearGradient(x,0,x+w,0);for(const[k,c]of[[0,'50,58,67'],[.16,'169,183,198'],[.24,'245,249,253'],[.34,'139,153,168'],[.58,'54,63,72'],[.82,'123,135,148'],[1,'42,49,56']])g.addColorStop(k,`rgba(${c},${a})`);X.fillStyle=g;X.fillRect(x,y,w,h)}
// announcer words: large ones carved in steel, tinted by their colour, on a band that fades out to the sides; small ones plain
function bigText(txt,y,size,col,alpha=1){const big=size>70;X.save();X.globalAlpha=alpha;X.font=big?CARVED.replace('SIZE',size):`800 ${size}px "Balayya Steel","Arial Narrow",sans-serif`;X.letterSpacing=size*(big?.02:.05)+'px';X.textAlign='center';X.textBaseline='middle';
  let tw=X.measureText(txt).width;if(tw>W*.86){size*=W*.86/tw;X.font=X.font.replace(/[\d.]+px/,size+'px');tw=W*.86}
  if(big){const w=Math.min(W*.5,tw*.5+size*1.5),h=size*.62,b=X.createLinearGradient(W/2-w,0,W/2+w,0),n=X.createLinearGradient(W/2-w,0,W/2+w,0);for(const[k,a]of[[0,0],[.28,1],[.72,1],[1,0]]){b.addColorStop(k,`rgba(6,8,11,${a*.62})`);n.addColorStop(k,`rgba(${k===.28?'245,249,253':'150,164,180'},${a*.85})`)}X.fillStyle=b;X.fillRect(W/2-w,y-h,w*2,h*2);X.fillStyle=n;X.fillRect(W/2-w,y-h,w*2,1.5);X.globalAlpha=alpha*.35;X.fillRect(W/2-w,y+h-1,w*2,1);X.globalAlpha=alpha}
  const g=X.createLinearGradient(0,y-size*.4,0,y+size*.36);for(const[k,c]of[[0,'#ffffff'],[.4,shade(col,.45)],[.52,shade(col,-.3)],[.66,shade(col,.12)],[1,shade(col,-.42)]])g.addColorStop(k,c);
  X.fillStyle='rgba(3,5,8,.85)';X.fillText(txt,W/2,y+size*.035);X.shadowColor='rgba(3,5,8,.8)';X.shadowBlur=size*.2;X.fillStyle=big?g:col;X.fillText(txt,W/2,y);X.restore()}
const hudFx={};
// name card for a champion's entrance: letterbox bars, then the name sweeps in from their side
function drawEntrance(E){const c=E.f.ch,bar=H*.1*Math.min(1,E.k*8),L=mirrored()?E.f.dir<0:E.f.dir>0,a=cl((E.k-.22)/.16,0,1),q=1-Math.pow(1-a,3),x=L?W*.05:W*.95,o=(1-q)*W*.4*(L?-1:1);
  X.save();X.fillStyle='#000';X.fillRect(0,0,W,bar);X.fillRect(0,H-bar,W,bar);
  X.globalAlpha=q;X.translate(o,0);X.textAlign=L?'left':'right';X.textBaseline='alphabetic';
  const gr=X.createLinearGradient(L?0:W,0,L?W*.6:W*.4,0);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=gr;const sv=E.f.pi?game.sv:null;X.fillRect(L?-W*.4:W*.4,H*(sv?.56:.66),W,H*(sv?.31:.21));
  if(sv){X.letterSpacing='2px';X.font='700 26px "Balayya Steel","Arial Narrow",sans-serif';const T=[[finalRound(game)?'THE LAST OPPONENT':`OPPONENT ${sv.i+1} OF ${SURV.N}`,STEEL],[SURV.STAGE[SURV.stage(sv.i)].toUpperCase(),BRASS],...(sv.boss?[['BOSS','#ff5a5f']]:[])],w=T.map(q=>X.measureText(q[0]).width+24);let lx=L?x:x-w.reduce((p,q)=>p+q,-24);X.textAlign='left';T.forEach(([q,c],i)=>{label(q,lx,H*(sv.boss?.592:.622),26,c);lx+=w[i]});X.textAlign=L?'left':'right'}
  X.letterSpacing='1px';carved(c.name.toUpperCase(),x,H*(sv?.8:.795),sv?.boss?142:116,W*.6);X.letterSpacing='2px';label(`${c.title}, ${ELEMENT[c.id]}`.toUpperCase(),x,H*.845,30,c.accent);X.restore();
  X.save();X.font='500 15px Barlow,sans-serif';X.textAlign='center';X.fillStyle='rgba(255,255,255,.7)';X.fillText('Punch or kick to skip',W/2,H-bar/2+5);X.restore()}
// versus screen: both champions live in the arena, each half washed in its champion's colour, a steel slash between them
const CARVED='900 SIZEpx "Balayya Steel","Arial Narrow",sans-serif';
function carved(txt,x,y,size,max){X.font=CARVED.replace('SIZE',size);const w=X.measureText(txt).width;if(w>max)X.font=CARVED.replace('SIZE',size=size*max/w);const g=X.createLinearGradient(0,y-size*.75,0,y);for(const[k,c]of[[0,'#fff'],[.42,'#cfdcec'],[.6,'#7f93ad'],[.76,'#dfe9f5'],[1,'#93a6be']])g.addColorStop(k,c);X.shadowColor='rgba(4,8,16,.8)';X.shadowBlur=18;X.fillStyle=g;X.fillText(txt,x,y);X.shadowBlur=0}
function drawVS(g){if(g.F.length!==2)return;const k=vsK(g),e=x=>1-(1-cl(x,0,1))**3,out=cl((k-.92)/.08,0,1),[pa,pb]=mirrored()?[g.F[1],g.F[0]]:[g.F[0],g.F[1]],T=W*.545,B=W*.455;
  X.save();for(const[f,sd]of[[pa,-1],[pb,1]]){const c=f.ch.accent,far=sd<0?0:W,q=e(k*3);X.save();X.beginPath();X.moveTo(far,0);X.lineTo(T,0);X.lineTo(B,H);X.lineTo(far,H);X.closePath();X.clip();
    let gr;X.globalAlpha=q;if(!seesDepth()){gr=X.createLinearGradient(far,0,W/2,0);gr.addColorStop(0,rgba(c,.42));gr.addColorStop(.55,rgba(c,.08));gr.addColorStop(1,rgba(c,0));X.fillStyle=gr;X.fillRect(0,0,W,H)}
    gr=X.createLinearGradient(0,H*.5,0,H);gr.addColorStop(0,'rgba(4,8,16,0)');gr.addColorStop(1,'rgba(4,8,16,.94)');X.fillStyle=gr;X.fillRect(0,0,W,H);X.restore();
    const n=e((k-.2)*4),x=(sd<0?W*.05:W*.95)+sd*(1-n)*90;X.globalAlpha=n;X.textAlign=sd<0?'left':'right';X.textBaseline='alphabetic';X.letterSpacing='3px';carved(f.ch.name.toUpperCase(),x,H*.875,96,W*.385);
    X.fillStyle=c;X.fillRect(sd<0?x:x-W*.2*n,H*.895,W*.2*n,2);X.letterSpacing='2px';X.font='500 19px Barlow,sans-serif';X.fillStyle='rgba(232,238,248,.86)';X.fillText(`${f.ch.title}  ·  ${ELEMENT[f.ch.id]}`,x,H*.935)}
  const cutK=e((k-.12)*5),y0=H*.1,y1=y0+(H-y0)*cutK,xa=T+(B-T)*.1,xb=T+(B-T)*y1/H;X.globalAlpha=1;for(const[w,a]of[[26,.1],[11,.2],[3,1]]){X.strokeStyle=`rgba(232,241,255,${a})`;X.lineWidth=w;X.beginPath();X.moveTo(xa,y0);X.lineTo(xb,y1);X.stroke()} // the slash
  const hit=(k-.265)*VS_T/60;if(hit>0){const z=1+1.6*(1-cl(hit*7,0,1))**2;X.save();X.translate(W/2,H*.5);const d=X.createRadialGradient(0,0,10,0,0,150);d.addColorStop(0,'rgba(4,8,16,.75)');d.addColorStop(1,'rgba(4,8,16,0)');X.fillStyle=d;X.fillRect(-150,-150,300,300);X.scale(z,z);X.globalAlpha=cl(hit*9,0,1);X.textAlign='center';X.letterSpacing='0px';carved('VS',0,58,164,400);X.restore();
    if(hit<.35){X.globalAlpha=(1-hit/.35)*.45;X.fillStyle='#eaf2ff';X.fillRect(0,0,W,H)}}
  X.globalAlpha=e((k-.4)*4);X.textAlign='center';X.letterSpacing='5px';X.font='500 17px Barlow,sans-serif';X.fillStyle='rgba(232,238,248,.8)';X.shadowColor='rgba(0,0,0,.8)';X.shadowBlur=8;X.fillText((STAGES[g.stage]?.name||'').toUpperCase(),W/2,H*.07);X.shadowBlur=0;
  if(out>0){X.globalAlpha=out;X.fillStyle='#000';X.fillRect(0,0,W,H)}X.restore()}
// three fighters: three compact panels across the top, the timer above the middle one
function hud3(){const g=game;X.save();const pw=396,gap=14,x00=(W-(pw*3+gap*2))/2;
  g.F.forEach((f,i)=>{const x0=x00+i*(pw+gap),y0=72,hr=cl(f.hp/f.ch.hp,0,1),cr=cl(f.chip/f.ch.hp,0,1),me=g.net&&f.pi===NET.me,ko=f.state==='ko',full=f.meter>=100;
    X.fillStyle='rgba(8,10,13,.8)';X.fillRect(x0,y0,pw,64);groundEdge(x0,y0,pw);X.fillStyle=f.ch.accent;X.fillRect(x0,y0+62,64,2);
    X.globalAlpha=ko?.35:1;if(f.ch.face?.width)X.drawImage(f.ch.face,0,0,460,460,x0,y0+2,60,60);
    X.textAlign='left';X.letterSpacing='1px';label(f.ch.name.toUpperCase(),x0+72,y0+22,23,ko?STEEL:FROST);{const w=X.measureText(f.ch.name.toUpperCase()).width+10;if(me||ko)label(ko?'OUT':'YOU',x0+72+w,y0+21,17,ko?BLOOD:BRASS)}X.globalAlpha=1;
    const bx=x0+72,bw=pw-82;X.fillStyle='rgba(0,0,0,.55)';X.fillRect(bx,y0+29,bw,14);X.fillStyle='#8c1f26';X.fillRect(bx,y0+29,bw*cr,14);X.fillStyle=healthMetal(y0+29,14,hr<=.3);X.fillRect(bx,y0+29,bw*hr,14);
    for(let k=0;k<4;k++){const sg=(bw-6)/4,fill=cl((f.meter-k*25)/25,0,1);X.fillStyle='rgba(166,184,204,.18)';X.fillRect(bx+k*(sg+2),y0+49,sg,6);if(fill>0){X.fillStyle=full&&g.t%16<8?'#fff':f.ch.accent;X.fillRect(bx+k*(sg+2),y0+49,sg*fill,6)}}
    for(let k=0;k<2;k++)roundMark(x0+pw-36-k*26,y0+11,g.wins[f.pi]>k);
    if(f.combo>=2&&f.comboT>0){X.letterSpacing='1px';label(f.combo,x0,y0+112,52,f.ch.accent);const w=X.measureText(f.combo).width+6;label('HITS',x0+w,y0+112,24,FROST)}});
  timerPlate(g,34);if(g.net)netNote(`3 players, ${ON.ping} ms`,W/2,156);X.restore()}
function healthMetal(y,h,low){const g=X.createLinearGradient(0,y,0,y+h);for(const[k,a,b]of[[0,'#fff6dd','#ffd0c4'],[.16,'#ecc676','#ef6a55'],[.5,'#cf9a3c','#c62f2c'],[.56,'#b27f28','#a32223'],[1,'#6d4a14','#5a0f12']])g.addColorStop(k,low?b:a);return g}
function roundMark(x,y,won){skew(x,y,22,8,6);X.fillStyle=won?BRASS:'rgba(8,10,13,.8)';X.fill();X.strokeStyle=won?'#fbe7b8':'rgba(166,184,204,.55)';X.lineWidth=1;X.stroke()}
function timerPlate(g,y){const lo=g.timer<=10&&g.phase==='fight';X.save();X.translate(W/2,y);X.fillStyle='rgba(8,10,13,.84)';X.beginPath();for(const[a,b]of[[-40,-27],[40,-27],[29,31],[-29,31]])X.lineTo(a,b);X.closePath();X.fill();groundEdge(-40,-27,80);
  if(lo){const s=1+.08*Math.abs(Math.sin(g.t*.16));X.scale(s,s)}X.textAlign='center';X.textBaseline='middle';X.letterSpacing='0px';label(Math.max(0,g.timer),0,5,52,lo?BLOOD:FROST);X.restore()}
function netNote(t,x,y){X.save();X.font='500 15px Barlow,sans-serif';X.textAlign='center';X.fillStyle='rgba(0,0,0,.6)';X.fillText(t,x+1,y+1);X.fillStyle=ON.ping>150?'#ff9a80':STEEL;X.fillText(t,x,y);X.restore()}
// everything that does not change during a fight (portrait, frame, name) is drawn once per champion and side. Drawn as seen on the left; the right side is flipped
const HB=[118,26,478,21],HM=[118,86,236,8],plates=new Map(); // health bar, meter: x (from the screen edge), y, width, height
function plate(f,L,tag){const c=f.ch,key=[c.id,L,tag?.[0],!!c.face?.width,HR].join();let p=plates.get(key);if(p)return p;if(plates.size>7)plates.clear();const X0=X;p=document.createElement('canvas');p.width=620*HR;p.height=114*HR;X=p.getContext('2d');X.scale(HR,HR);if(!L){X.translate(620,0);X.scale(-1,1)}
  const[bx,by,bw,bh]=HB,[mx,my,mw,mh]=HM;X.shadowColor='rgba(0,0,0,.55)';X.shadowBlur=12;X.fillStyle='rgba(8,10,13,.86)';skew(bx-6,by-6,bw+13,bh+11,14);X.fill();X.fillRect(32,20,80,80);X.shadowBlur=0;
  groundEdge(bx-6,by-6,bw+13);X.fillStyle='rgba(8,10,13,.8)';skew(mx-3,my-3,mw+6,mh+6,5);X.fill();
  X.save();X.beginPath();X.rect(34,22,76,74);X.clip();const g=X.createLinearGradient(0,22,0,96);g.addColorStop(0,shade(c.accent,-.6));g.addColorStop(1,'#07090c');X.fillStyle=g;X.fillRect(34,22,76,74);if(c.face?.width){if(!L){X.translate(144,0);X.scale(-1,1)}X.drawImage(c.face,0,0,460,460,34,22,76,76)}X.restore();
  groundEdge(32,20,80);X.fillStyle=c.accent;X.fillRect(32,97,80,3);
  X.save();X.translate(bx,75);if(!L)X.scale(-1,1);X.textAlign=L?'left':'right';X.letterSpacing='1.2px';const nm=c.name.toUpperCase();label(nm,0,0,28,FROST);if(tag){const w=X.measureText(nm).width+11;X.letterSpacing='1px';label(tag[0],L?w:-w,-1,19,tag[1])}X.restore();
  X=X0;plates.set(key,p);return p}
function skew(x,y,w,h,k){X.beginPath();if(w<.5)return;k=Math.min(k,w);X.moveTo(x,y);X.lineTo(x+w,y);X.lineTo(x+w-k,y+h);X.lineTo(x,y+h);X.closePath()} // square at the portrait, slanted towards the timer
// Survival, under the clock: fifteen marks in five groups, the longer one in each is the boss
function svHud(g){const sv=g.sv,n=SURV.N,P=SURV.PER,w=13,gap=4,grp=11,W0=n*(w+gap)-gap+(n/P-1)*(grp-gap)+n/P*7;let x=W/2-W0/2;X.save();for(let i=0;i<n;i++){const b=SURV.boss(i),q=w+(b?7:0);skew(x,86,q,6,4);X.fillStyle=i<sv.i?BRASS:i===sv.i?`rgba(255,255,255,${.72+.28*Math.sin(g.t*.12)})`:'rgba(8,10,13,.72)';X.fill();if(i>sv.i){X.strokeStyle=b?'rgba(216,52,58,.85)':'rgba(166,184,204,.5)';X.lineWidth=1;X.stroke()}x+=q+(i%P===P-1?grp:gap)}
  X.textAlign='center';X.letterSpacing='1.5px';label(`${sv.i+1} OF ${n}`,W/2,116,20,FROST);X.restore()}
function hud(){const g=game;if(g.F.length>2)return hud3();X.save();const[bx,by,bw,bh]=HB,[mx,my,mw,mh]=HM;
  for(const f of g.F){const L=mirrored()?!!f.pi:!f.pi,back=g.sv&&!f.pi&&g.phase==='intro'?1-(1-cl(g.pt/70,0,1))**3:1,hr=lerp(g.sv?.from??0,cl(f.hp/f.ch.hp,0,1),back),cr=cl(f.chip/f.ch.hp,0,1),low=hr<=.3&&hr>0,full=f.meter>=100,A=f.ch.accent,hf=hudFx[f.pi]||={},o=g.F[1-f.pi];hf.hp??=f.hp;hf.from??=1;hf.flash??=0;
    if(!(f.combo>0&&f.comboT>0))hf.was=o.hp; // the opponent's health before this combo, to show what the combo took
    if(f.hp<hf.hp-.5){hf.from=Math.max(hf.from,hf.hp/f.ch.hp);hf.flash=16}hf.hp=f.hp;if(hf.flash>0)hf.flash--;else hf.from=hr;
    const p=plate(f,L,tagFor(f));X.drawImage(p,L?0:W-620,0,620,114);
    X.save();if(!L){X.translate(W,0);X.scale(-1,1)} // from here on both sides are drawn as the left one
    X.fillStyle='#8c1f26';skew(bx,by,bw*cr,bh,8);X.fill();
    X.fillStyle=healthMetal(by,bh,low);skew(bx,by,bw*hr,bh,8);X.fill();
    if(g.sv&&!f.pi&&g.phase==='intro'&&hr>g.sv.from){X.fillStyle=BRASS;X.globalAlpha=g.pt>70?1-(g.pt-70)/30:1;skew(bx+bw*g.sv.from,by,bw*(hr-g.sv.from),bh,8);X.fill();X.globalAlpha=1} // the health won back glows in
    if(low){X.globalAlpha=.16+.16*Math.sin(g.t*.2);X.fillStyle='#fff';X.fill();X.globalAlpha=1}
    if(hf.flash>0){X.globalAlpha=hf.flash/16;X.fillStyle='#fff';X.beginPath();X.rect(bx+bw*hr-8,by,bw*Math.max(0,hf.from-hr)+8,bh);X.fill();X.globalAlpha=1}
    X.fillStyle='rgba(8,10,13,.45)';for(let k=1;k<4;k++)X.fillRect(bx+bw*k/4,by+bh*.5,1.5,bh*.5); // quarter marks
    for(let k=0;k<4;k++){const sg=mw/4,x=mx+k*sg,fill=cl((f.meter-k*25)/25,0,1);X.fillStyle='rgba(166,184,204,.16)';skew(x,my,sg-3,mh,4);X.fill();if(fill>0){X.fillStyle=A;skew(x,my,(sg-3)*fill,mh,4);X.fill();X.fillStyle=full?`rgba(255,255,255,${.35+.35*Math.sin(g.t*.16)})`:'rgba(255,255,255,.28)';skew(x,my,(sg-3)*fill,full?mh:2.5,4);X.fill()}}
    {const gd=f.guard??100;if(gd<99.5){X.fillStyle='rgba(8,10,13,.8)';X.fillRect(mx-2,my+14,mw*.62+4,7);X.fillStyle=gd<35&&g.t%12<6?'#ff6a5a':'#b9cfe4';X.fillRect(mx,my+15.5,mw*.62*gd/100,4)}} // guard meter: only shown while it is draining or refilling
    if(!g.sv)for(let i=0;i<2;i++)roundMark(562-i*28,64,g.wins[f.pi]>i);
    X.restore();
    const at=(x,y,fn)=>{X.save();X.translate(L?x:W-x,y);X.textAlign=L?'left':'right';fn();X.restore()};
    if(full)at(mx,122,()=>{X.letterSpacing='1px';X.globalAlpha=.75+.25*Math.sin(g.t*.16);label(`${f.ch.uname} READY`,0,0,21,A)});
    if(hf.mvT>0){const q=cl((54-hf.mvT)/6,0,1);at(34-(1-q)*30,166,()=>{X.globalAlpha=q*cl(hf.mvT/14,0,1);X.fillStyle=A;X.fillRect(L?0:-3,-22,3,26);X.letterSpacing='1.5px';label(hf.mv.toUpperCase(),L?13:-13,0,28,FROST)});hf.mvT--}
    if(f.combo>=2&&f.comboT>0){const pop=1+Math.max(0,f.comboT-60)/10*.35,d=Math.round(hf.was-o.hp);at(34,268,()=>{X.scale(pop,pop);X.letterSpacing='0px';label(f.combo,0,0,84,FROST);const w=X.measureText(f.combo).width+9;X.letterSpacing='1.5px';label('HITS',L?w:-w,-24,32,A);if(d>0)label(`${d} DAMAGE`,L?w:-w,0,21,STEEL)})}}
  if(g.sv?.wind&&g.phase==='fight'){const k=g.t-g.sv.wind;if(k<84)bigText('SECOND WIND',H*.25,64,g.F[1].ch.accent,cl(k/8,0,1)*cl((84-k)/18,0,1))}
  timerPlate(g,40);if(g.sv)svHud(g);if(g.net)netNote(`${ON.ping} ms`,W/2,92);X.restore()}

// ================= camera + render =================
const TANH=Math.tan(camera.fov*PI/360);
// which shot of a finisher is on, how far through it we are, and whether it has just begun (a clean lens and no sliding camera then)
function finShot(g,still){const S=finS(g),K=S?.k;if(!K||!(g.phase==='fatal'||g.pt<200))return null;const m=finM(g,S)+(still?0:cl(acc*60,0,1));let i=K.length-1;while(i&&K[i][0]>m)i--;const q=K[i],cut=g.finShot!==i;if(cut){g.finShot=i;lens.length=0}return{q,i,cut,k:cl((m-q[0])/((K[i+1]?.[0]??S.n+200)-q[0]),0,1)}}
const HFOV=Math.atan(Math.tan(15*PI/180)*W/H)+.05;
function fitYaw(x,z,yaw){const R=STAGES[curStage]?.g.userData.rim?.[yaw>0?0:1];if(!R?.length)return yaw;const sg=yaw>0?1:-1;
  for(let k=0;k<24&&Math.abs(yaw)>.05;k++){const px=x+Math.sin(yaw)*z,pz=Math.cos(yaw)*z;if(R.every(([rx,rz])=>{const a=Math.atan2((rx-px)*-sg,pz-rz);return a>Math.abs(yaw)+HFOV}))return yaw;yaw*=.92}return yaw}
function placeCamera(c,sh){const yw=c.yaw||0,ly=c.ly??c.y;camera.position.set(c.x+sh[0]+Math.sin(yw)*c.z,c.y+sh[1],Math.cos(yw)*c.z);camera.lookAt(c.x+sh[0],ly+sh[1],0)} // yaw and look-height are used only for super cut-ins
const bars=k=>{X.fillStyle='#000';X.fillRect(0,0,W,H*k);X.fillRect(0,H*(1-k),W,H*k)};
// which key gives which ending: three key caps along the bottom
function finishKeys(g){const K=g.mode==='pvp'&&g.win?[[',','Punch'],['.','Kick'],['/','Grab']]:[['\u2190','Punch'],['\u2192','Kick'],['Shift','Grab']];X.save();X.textBaseline='middle';X.textAlign='left';const y=H*.915,cw=k=>k.length>1?64:38,F='700 32px "Balayya Steel","Arial Narrow",sans-serif';X.font=F;X.letterSpacing='1.5px';const w=K.map(([k,t])=>cw(k)+12+X.measureText(t.toUpperCase()).width);let x=W/2-(w.reduce((a,b)=>a+b)+88)/2;
  K.forEach(([k,t],i)=>{X.fillStyle='rgba(8,10,13,.88)';X.fillRect(x,y-19,cw(k),38);groundEdge(x,y-19,cw(k));X.font='700 20px Barlow,sans-serif';X.letterSpacing='0px';X.fillStyle=FROST;X.textAlign='center';X.fillText(k,x+cw(k)/2,y+1);X.textAlign='left';X.letterSpacing='1.5px';label(t.toUpperCase(),x+cw(k)+12,y+2,32,FROST);x+=w[i]+44});X.restore()}
function drawXray(g){const k=XR_K-g.xrT;bars(.11);if(k<0)return;X.save();X.globalAlpha=cl(k/5,0,1)*cl(g.xrT/6,0,1);bigText(XR_BONES[g.xrB][2],H-150,74+Math.max(0,8-k)*7,'#ff4a34');X.restore()}
// one transform maps fight coordinates onto the screen, because the camera looks straight at the fight plane
const mirrored=()=>!!(game?.net&&NET.me===1&&game.F?.length===2); // the online guest sees the fight mirrored, so they stand on the left like the host
function upright(x,fn){if(!mirrored())return fn();X.save();X.translate(x,0);X.scale(-1,1);X.translate(-x,0);fn();X.restore()} // keep text readable inside the mirrored view
// A blow pushes the camera once, the way it went (into the ground: down); it swings back and is still again after a quarter of a second
const KICK={a:{x:0,v:0},b:{x:0,v:0},s:0,ground:0};
function kickCam(g,dt,fall){const K=KICK,n=has('shake')?g.shake||0:0;
  if(n>K.s+1){const v=g.F.find(f=>f.flash>0),d=v?Math.sign(v.vx):0,p=.17*Math.min(n,34)**1.3*Math.min(1,(n-K.s)/n*1.6),down=K.ground||!d;K.a.v=cl(K.a.v+p*(down?(crackI&1?.3:-.3):d*.9),-8,8);K.b.v=cl(K.b.v-p*(down?1:.4),-9,9)}K.ground=0;
  if(!g.paused){spring(K.a,0,1700,24,dt);spring(K.b,0,2300,28,dt)}if(!g.hitstop){g.shake*=fall(.88);if(g.shake<.5)g.shake=0}K.s=g.shake||0;return[K.a.x,K.b.x]}
function fxTransform(c,sh){const k=(H/2)/(TANH*c.z)/100,e=W/2-sx(c.x+sh[0])*k,f=H/2-(G-(c.y+sh[1])*100)*k;const q=k*HR;if(mirrored())X.setTransform(-q,0,0,q,(W-e)*HR,f*HR);else X.setTransform(q,0,0,q,e*HR,f*HR)}
const fxZoom=()=>Math.abs(X.getTransform().a)/HR; // how much the fight view is enlarged right now
let last=0,acc=0;
// Auto graphics: under ~49 fps for two seconds, drop one level. If two drops in a row do not help, the graphics are not the problem (a 30 fps lock, a busy PC), so stop.
const perf={sum:0,n:0,bad:0,sec:0};
function perfWatch(gap){if(!game||game.paused||game.over||gap>.5)return;perf.sum+=gap;perf.n++;perf.sec+=gap;if(perf.sec<1)return;
  const avg=perf.sum/perf.n;perf.sum=perf.n=perf.sec=0;gfx.fps=Math.round(1/avg);perf.bad=avg>.0205?perf.bad+1:0;
  if(perf.bad<2||gfx.mode!=='auto'||gfx.fails>1||gfx.step>=AUTO_LAST)return;
  if(gfx.was)gfx.fails=avg>gfx.was*.95?gfx.fails+1:0;gfx.was=avg;perf.bad=0;if(gfx.fails>1)return;
  gfxMove(gfx.step+1);gfx.floor=gfx.step;applyGfx(false)} // lights and shadow style wait for the next loading screen
// Fighters and projectiles are drawn between the last two fight steps, so motion is even at any frame rate. Only while drawing: the fight state is put back afterwards.
const prevAt=new WeakMap(),remember=()=>{for(const L of[game.F,game.proj])for(const o of L){const a=prevAt.get(o);if(a){a[0]=o.x;a[1]=o.y}else prevAt.set(o,[o.x,o.y])}};
function between(k){const held=[];for(const L of[game.F,game.proj])for(const o of L){const a=prevAt.get(o);if(!a||Math.abs(o.x-a[0])>70||Math.abs(o.y-a[1])>70)continue;held.push([o,o.x,o.y]);o.x=lerp(a[0],o.x,k);o.y=lerp(a[1],o.y,k)}return held}
function frame(ts){requestAnimationFrame(frame); // asked for first: an error while drawing one frame must not stop the game
  const gap=(ts-last)/1000||0,dt=Math.min(.1,gap);last=ts;acc+=dt;perfWatch(gap);
  {const m=mirrored()?'translate(-50%,-50%) scaleX(-1)':'';if(renderer.domElement.style.transform!==m)renderer.domElement.style.transform=m} // keep the centring from the page's CSS
  if(game&&game.F&&!game.paused&&!game.over){if(game.net){acc=Math.min(acc-dt*NET.ease(),.25);while(acc>=1/60){remember();if(!NET.tick(()=>{const i=readInput([SOLO]);if(mirrored())[i.L,i.R]=[i.R,i.L];const v=enc(i);pressed.clear();return v})){acc=Math.min(acc,1/60);break}acc-=1/60}}else while(acc>=1/60){acc-=1/60;remember();step()}}else acc=0;
  const t=ts/16.67,fall=k=>Math.pow(k,dt*60),shown=game?.F||$('menu').classList.contains('on');if(curStage>=0&&shown)STAGES[curStage].g.userData.update(game?.F?t:t*.35); // the menu's snow drifts, a fight's snow storms
  hitLights.forEach(l=>l.intensity*=fall(.85));if(game){grade.uniforms.uFlash.value=game.flashV||0;game.flashV=(game.flashV||0)*fall(.8)}else grade.uniforms.uFlash.value=0;
  X.setTransform(HR,0,0,HR,0,0);X.clearRect(0,0,W,H);
  if(game&&game.F){const g=game,held=g.paused||g.over?[]:between(cl(acc*60,0,1)),E=entrance(g),frozen=g.hitstop>0||g.paused||g.over,xr=g.xrT>0,fatal=g.phase==='fatal'||(g.phase==='end'&&g.fk>=0);warmTick(g);if(!g.paused)tickShock(dt);tickAct(g,dt,E);ARENAFX?.tick(g,g.paused?0:dt*(xr?.2:g.slow>0?.4:1));{const b=g.sv?.boss&&g.F[1],on=b&&!(g.vsT>0)&&(g.phase==='fight'||g.phase==='intro');ARENAFX?.aura(on?wx(b.x):0,on?b.ch.accent:0,on?g.sv.wind?2:1:0,g.paused?0:dt)}if(!g.paused&&(!frozen||g.over))updCarnage(dt*(xr?.3:g.slow>0?.35:1));
    for(const f of g.F)f.vsep=0;for(let i=0;i<g.F.length;i++)for(let j=i+1;j<g.F.length;j++){const a=g.F[i],b=g.F[j];if(a.state==='ko'||b.state==='ko'||a.state==='grabbed'||b.state==='grabbed'||Math.abs(a.y-b.y)>140)continue;
      const want=78*(a.ch.scale+b.ch.scale)/2,gap=Math.abs(b.x-a.x);if(gap<want){const sh=(want-gap)/200,sg=Math.sign(b.x-a.x)||1;a.vsep-=sg*sh;b.vsep+=sg*sh}} // visual push boxes: bodies never sink into each other
    for(const f of g.F){const live=!g.cine||g.cine.f===f;f.av&&(f.av.vsep=lerp(f.av.vsep||0,f.vsep,frozen?0:dk(.35,dt)));const d=g.over&&!g.paused&&topDog(g)===f.pi?dt:(frozen&&(g.paused||g.over||!['hurt','down','ko'].includes(f.state)))||!live?0:dt*(xr?.12:g.slow>0?.35:1);g.vsT>0?updEntrance(f,E,d,t):updAvatar(f,d,t)}
    updXray(g);finDraw(g);updEnergy(g.paused?0:dt*(g.slow>0?.4:1),t);for(const f of g.F)if(f.av&&xr&&f.pi!==g.xrV&&f.pi!==g.xrA){f.av.inner.visible=false}
    const c=g.cam,a=g.F[0];let tx,ty,tz,leap=0;
    let shot=null,cut=null; // a close, angled camera for bone breaks and finishers: [yaw, height looked at]
    if(xr){const v=g.F[g.xrV],p=boneAt(v,g.xrB),B=XR_BONES[g.xrB],M=XR_CAM[B[5]],left=g.xrT-(g.paused?0:cl(acc*60,0,1)),k=1-cl(left/XR_T,0,1),e=k*k*(3-2*k),s=v.ch.scale,sd=Math.sign(v.x-g.F[g.xrA].x)||1,z=.55+B[3]*2;
      tx=p.x-sd*.08;ty=Math.max(.2,p.y+lerp(M[2],M[3],e)*s);tz=(lerp(M[4],M[5],e)*z-.28*cl((XR_K-left)/4,0,1))*s;cut=[sd*lerp(M[0],M[1],e),p.y];c.x=tx;c.y=ty;c.z=tz;c.yaw=cut[0];c.ly=cut[1]}
    else if(fatal&&(shot=finShot(g,frozen))&&shot.q[1]!=='c'){const{q,k,i}=shot,v=g.F[g.fv],w=g.F[g.win],d=finD(g); // hard cuts, each shot drifting slowly until the next
      const f=q[1]==='v'?v:w,z=(q[1]==='m'?Math.max(v.ch.scale*(v.ch.rscale||1),w.ch.scale*(w.ch.rscale||1)):f.ch.scale*(f.ch.rscale||1)),up=q[1]==='m'?0:Math.max(0,G-f.y)/100;
      tx=q[1]==='m'?(wx(v.x)+wx(w.x))/2:wx(f.x)+d*(q[8]||0);ty=q[4]*z+up*(q[9]??1);tz=lerp(q[6],q[7],k)*z+(q[1]==='m'?Math.max(0,Math.abs(v.x-w.x)/100-1.6)*.85:0);cut=[d*lerp(q[2],q[3],k),q[5]*z+up];
      if(shot.cut){c.x=tx;c.y=ty;c.z=tz;c.yaw=cut[0];c.ly=cut[1]}else{c.x=lerp(c.x,tx,dk(.2,dt));c.yaw=cut[0]}
      const L=hitLights[gfx.hits-1],kI=q[1]==='m'?5:7;if(L.intensity<kI){L.intensity=kI;L.color.set('#ffeeda');L.position.set(tx+Math.sin(cut[0]-d*.9)*2.3,cut[1]+1.1,Math.cos(cut[0]-d*.9)*2.3)}} // a key light on whoever is filmed; a flash takes it over for a moment
    else if(fatal&&(g.phase==='fatal'||g.pt<200)){const S=finS(g),v=g.F[g.fv],w=g.F[g.win],d=finD(g),C=S.c||[],k=cl(finM(g,S)/S.n,0,1),z=Math.max(v.ch.scale*(v.ch.rscale||1),w.ch.scale*(w.ch.rscale||1)),hid=FIN_HIDE.has(S.e)&&g.phase==='end',vx=cl(hid?g.fvx:v.x,-60,W+60),far=w.y>G-100,hv=hid?0:(G-v.y)/100,hs=far&&hv>5.5?cl((14-hv)/8.5,0,1)*5.5:hv,hw=(G-w.y)/100,top=C[4]||Math.max(hs,hw)+2.15*z,bot=C[4]?0:Math.max(0,Math.min(hs,hw)),ly=(top+bot)/2-.06+(C[1]||0)*.25,sep=Math.abs(vx-w.x)/100;
      tx=(wx(vx)+wx(w.x))/2+d*.1;ty=lerp(1.05*z,ly,.65);tz=Math.max(4.9*z,(3.7+sep*1.05)*z*(C[0]||1),(top-bot)*2.02);cut=[d*(shot?lerp(shot.q[2],shot.q[3],shot.k):lerp(C[2]??-.42,C[3]??.3,k)),ly];if(shot?.cut){c.x=tx;c.y=ty;c.z=tz;c.yaw=cut[0];c.ly=ly}}
    else if(g.over){const f=g.F[Math.max(0,topDog(g))],s=f.ch.scale*(f.ch.rscale||1),M=mirrored()?-1:1,A=g.act,K=A?.S.k;if(!g.wonAt)g.wonAt=t;
      if(K){const m=Math.min(A.t,1e5),fr=A.t<A.S.n?A.m:1e9;let i=K.length-1;while(i&&K[i][0]>fr)i--;const q=K[i],n=(K[i+1]?.[0]??q[0]+150)-q[0],e=1-(1-cl((m-q[0])/n,0,1))**2,z=lerp(q[5],q[6],e)*s,u=lerp(q[7],q[8]??q[7],e),yw=lerp(q[1],q[2],e)+(K[i+1]?0:Math.sin(Math.max(0,m-q[0]-150)*.006)*.07);
        const h=q[5]<3.3?A.y:0;cut=[M*yw,q[4]*s+h];tx=wx(f.x)+(A.x||0)-M*u*.476*(z-(A.z||0))/Math.cos(yw);ty=q[3]*s+h;tz=z;if(A.shot!==i){A.shot=i;c.x=tx;c.y=ty;c.z=tz;c.yaw=fitYaw(tx,tz,cut[0]);c.ly=cut[1];lens.length=0}
        const L=hitLights[gfx.hits-1];if(L&&L.intensity<1.7){L.intensity=1.7;L.color.set('#ffeeda');L.position.set(wx(f.x)-M*1.3,1.9*s,2.4+(A.z||0))}} // the key light comes from the side of the words, so the face is modelled and not flat
      else{cut=[M*.3,1.12*s];tx=wx(f.x)-M*.95*s;ty=.95*s;tz=5*s}}
    else if(g.phase==='finish'){const v=g.F[g.fv],w=g.F[g.win];tx=(wx(v.x)+wx(w.x))/2;ty=1.42;tz=cl(Math.abs(v.x-w.x)/100*1.15+4.7,5.9,14)}
    else if(g.cine){const f=g.cine.f,k=1-g.cine.t/80;const z=Math.max(1,f.ch.scale),up=Math.max(0,G-f.y)/100;tx=wx(f.x)+f.dir*.3;ty=.75+k*.25+up*.8;tz=(4.2-k*.9)*z+up*.25} // movie hero shot: low, looking up, swinging around the champion
    else if(g.vsT>g.F.length*ENT_T){const k=vsK(g);cut=[0,1.4];tx=0;ty=1.45;tz=3.95-k*.35;if(k<.02||!g.vsCam){g.vsCam=1;c.x=0;c.y=ty;c.z=tz;c.yaw=0;c.ly=1.4}} // versus screen: both from the waist up
    else if(E){const f=E.f,s=f.ch.scale*(f.ch.rscale||1);const big=g.sv?.boss&&f.pi; /* a boss is seen from below, closer */tx=wx(f.x);ty=(big?.28+E.k*.3:.8+E.k*.35)*s;tz=(big?4-E.k*.9:4.6-E.k*.5)*s;E.ly=(big?1.3:1.12)*s;if(g.entF!==f){g.entF=f;c.x=tx;c.y=ty;c.z=tz;c.yaw=f.dir*.7;c.ly=E.ly}} // cut to each champion as they walk in
    else if(g.phase==='end'&&g.endText==='K.O.'&&g.pt<110){const l=g.F.find(f=>f.state==='ko')||a;tx=wx(l.x);ty=.9;tz=5.2}
    else{const up=g.F.filter(f=>f.state!=='ko'),xs=(up.length?up:g.F).map(f=>f.x),mn=Math.min(...xs),mxx=Math.max(...xs);tx=(wx(mn)+wx(mxx))/2;const sep=(mxx-mn)/100,air=Math.max(...g.F.map(f=>G-f.y))/100;tz=cl(sep*1.08+4.9,7.1,17)+air*.6;ty=1.34+air*.62+(tz-7.1)*.03;leap=+g.F.some(f=>f.state==='ult'&&f.ch.ult==='smash'&&!f.smashT);if(leap)tz+=1.3,ty+=.3;else if(g.F.some(f=>f.state==='attack'&&f.mv?.leap&&!f.leapHit&&f.mt>=f.mv.s)){leap=.5;tz+=.35;ty+=.12}tx+=Math.sin(t*.013)*.05;ty+=Math.sin(t*.017)*.02;if(g.proj.some(p=>p.eye||p.volt)){g.punch=0;tz+=.7;if(c.z<tz-1)c.z=lerp(c.z,tz,dk(.2,dt))}} // the laser needs both ends in view
    if(cut){const y=fitYaw(tx,tz,cut[0]);if(fatal&&finS(g)?.k)c.yaw=y;cut[0]=y}
    {const f=g.cine?.f,k=g.cine?1-g.cine.t/80:0;if(cut){c.yaw=lerp(c.yaw||0,cut[0],dk(.09,dt));c.ly=lerp(c.ly??c.y,cut[1],dk(.14,dt))}else if(E){c.yaw=lerp(c.yaw,E.f.dir*(.7-E.k*.45),dk(.07,dt));c.ly=lerp(c.ly,E.ly,dk(.08,dt))}else{c.yaw=lerp(c.yaw||0,f?f.dir*(-.75+k*1.05):0,dk(f?.07:.35,dt));c.ly=lerp(c.ly??c.y,f?1.55*f.ch.scale+Math.max(0,G-f.y)/100:c.y,dk(f?.08:.35,dt))}} // snap back fast so the super's effects are visible as it fires
    c.x=lerp(c.x,tx,dk(.08,dt));{const y0=c.y;c.y=lerp(c.y,ty,dk(leap?.08+leap*.10:.08,dt));if(!cut&&!E&&!g.cine)c.ly+=c.y-y0} /* look height rises with the camera, or every 2D effect would drop out during jumps */ c.z=lerp(c.z,tz-(g.punch||0),dk((leap?.06+leap*.14:.06)+(g.punch||0)*.5,dt));g.punch=(g.punch||0)*fall(.9);
    const sh=kickCam(g,dt,fall);
    placeCamera(c,sh);
    {const u=grade.uniforms,p=_hp.set(SHK.x,SHK.y,0).project(camera);u.uShock.value.set(p.x*.5+.5,p.y*.5+.5,SHK.t*.9,SHK.t<1.1?SHK.str*(1-SHK.t/1.1):0);g.finK=lerp(g.finK||0,g.phase==='finish'?.55:fatal&&g.pt<150?.85:0,dk(.08,dt));u.uFx.value.set(SHK.chroma+(xr?.35:0),SHK.rad,g.finK,xr?1:0);u.uTime.value=t%100}
    // film moments (entrances, the versus screen, supers, finishers, the winner) blur the place behind the fighters; while they fight, and in an x-ray, it is sharp
    {const to=E||g.cine||fatal||g.over||g.vsT>0?1:g.phase==='finish'||g.phase==='end'&&g.endText==='K.O.'?.7:g.proj.some(p=>p.ult)?.45:0,b=g.film=xr?0:cut&&g.film===undefined?to:lerp(g.film||0,to,dk(to>(g.film||0)?.16:.1,dt));uFocus.value.z=b>.03?b:0}
    aimLens(c.z,g.near=cut?1:lerp(g.near||0,E||g.cine?1:0,dk(.12,dt)));g.dim=lerp(g.dim||0,fatal&&!xr&&finS(g)?.k?.85:!xr&&!fatal&&(g.cine||g.proj.some(p=>p.ult))?1:0,dk(.09,dt));uFocus.value.w=bgLight*(g.vsT>g.F.length*ENT_T?.34:E&&g.sv?.boss&&E.f.pi?.42:1-.5*g.dim);{const U=grade.uniforms,on=g.vsT>g.F.length*ENT_T&&g.F.length===2;U.uSide.value.set(on?cl(vsK(g)*4,0,1):0,mirrored()?-.09:.09);if(on){U.uSideL.value.set(g.F[0].ch.accent);U.uSideR.value.set(g.F[1].ch.accent)}}POWERS.tick(g,g.paused||frozen&&!g.over?0:dt*(g.slow>0?.35:1),t);groundThem(g.F,g.paused?0:dt);composer.render();
    const flat=!E&&Math.abs(c.yaw||0)<.03&&Math.abs((c.ly??c.y)-c.y)<.03; // 2D effects line up only with the normal side-on camera
    fxTransform(c,sh);if(flat){for(const p of g.proj)drawProj(p);g.F.forEach(f=>drawFighterFx(f,t));drawParts()}if(!g.cine&&flat&&!(g.fk>=0))g.F.forEach(f=>{drawGuard(f);if(f.state!=='block')drawTag(f)});X.setTransform(HR,0,0,HR,0,0);
    {const sp=g.cine&&g.cine.f.ch.ult==='thunder'?g.cine.f:g.proj.find(p=>p.kind==='thunder')?.o;if(!frozen||g.hitstop>0)stormA=lerp(stormA,sp?1:0,dk(sp?.07:.05,dt));if(stormA>.02)stormSky(stormA*(g.cine?.55:1),t,(sp||g.F.find(f=>f.ch.ult==='thunder'))?.ch.accent||'#c9b8ff')}
    if(g.cine){const f=g.cine.f,k=1-g.cine.t/80,cc=f.ch;if(!seesDepth()){X.fillStyle='rgba(0,0,0,.25)';X.fillRect(0,0,W,H)}
      {const bar=Math.min(1,k*6)*H*.11;X.fillStyle='#000';X.fillRect(0,0,W,bar);X.fillRect(0,H-bar,W,bar)} // cinema letterbox
      const q=1-Math.pow(1-cl(k*5,0,1),3);bigText(cc.uname,H-170,92,cc.accent,q);X.save();X.globalAlpha=q;X.textAlign='center';X.letterSpacing='4px';label(cc.name.toUpperCase(),W/2,H-92,28,FROST);X.restore();
      if(SUPER_LINE[cc.id]&&!(window.SOUNDS||{})['super_'+cc.id]){X.font='italic 500 26px Barlow,sans-serif';X.fillStyle='#fff';X.strokeStyle='rgba(0,0,0,.8)';X.lineWidth=5;X.strokeText(`\u201C${SUPER_LINE[cc.id]}\u201D`,W/2,H-268);X.fillText(`\u201C${SUPER_LINE[cc.id]}\u201D`,W/2,H-268)}}
    drawLens();superAudio();if(xr)drawXray(g);else if(E)drawEntrance(E);else{if(g.phase==='fatal'||g.fk>=0)bars(.1);else if(!g.cine&&!g.over&&!(g.vsT>0))hud();if(g.vsT>0)drawVS(g)}
    if(g.phase==='intro'&&!g.vsT)g.pt<55?bigText(g.sv?finalRound(g)?'LAST OPPONENT':g.sv.boss?'BOSS FIGHT':`OPPONENT ${g.sv.i+1}`:finalRound(g)?'FINAL ROUND':`ROUND ${g.round}`,H*.3,112,'#c9d3de',Math.min(1,g.pt/10)):bigText('FIGHT',H*.3,132,'#d8433a');
    if(g.phase==='finish'&&!xr&&g.pt>20){const me=g.mode!=='cpu'&&!(g.mode==='ai'&&g.win)&&!(g.net&&g.win!==NET.me);bigText('END THEM',H*.235,96,'#c9232b');if(me&&g.pt>34)finishKeys(g)}
    if(g.phase==='end'&&!g.over&&!xr&&(g.fk<0?g.pt<160:g.pt>16)){const fin=g.fk>=0,y=H*(fin?.745:.28);bigText(g.endText,y,g.endText==='K.O.'?140:Math.min(fin?88:112,2100/g.endText.length),fin?'#c9232b':'#d8343a',fin?cl((g.pt-16)/12,0,1):1);
      if(g.pt>70)bigText(g.win<0?'DRAW':`${g.picks[g.win].name.toUpperCase()} WINS${g.sv||g.wins[g.win]>1?'':' THE ROUND'}`,y+(g.endText==='K.O.'?122:fin?74:98),fin?34:40,'#e8edf3')}
    for(const[o,x,y]of held){o.x=x;o.y=y}}
  else if(showcase&&shown){showcase.F.forEach(f=>{if(dt>0){menuIdle(f,dt);capeTick(f.av,f.av.extra.cape,dt,t);combs(f.av,dt,t/60)}}); // the camera holds still
    placeCamera({x:-.9,y:1.05,ly:2.1,z:8.2},[0,0]);aimLens(8.2);groundThem(showcase.F);composer.render()}
  if($('pick').classList.contains('on'))Preview.tick(dt);if(game?.F&&!game.paused)tallyTick(game,dt);
  }

// ================= menus =================
const ovs=['loading','menu','pick','stg','end','pause','online','moves','settings','sv'];
function show(id){glc.classList.toggle('cover',!game);ovs.forEach(o=>$(o).classList.toggle('on',o===id));if(id==='menu'||id==='pause')setTimeout(()=>document.querySelector(`#${id} .mbtn`).focus({preventScroll:true}),30)}
const ELEMENT={pole:'Voltage',glint:'Laser',yellowman:'Web',pandaman:'Panda',clawman:'Claw',lucy:'Spectrum',volkar:'Thunder',kade:'Plasma',ravenna:'Shadow',bulwark:'Stone',chris:'Steel',dt:'Echo',ember:'Fire',viridia:'Hex',thunraz:'Storm',kestrel:'Alloy',mohan:'Light',brakka:'Rage',skein:'Silk',abra:'Time',dhamaka:'Fireworks',onyx:'Core',mayavi:'Illusion',jamuni:'Prism'};
const ARENA_NOTE=['A wrecked avenue at dusk, warships overhead, cars and rubble on fire','The apron of a big airport on a bright afternoon','A ruined fort after the battle, a warship torn open in the hills','A drowned fort in the rainforest under a great waterfall','The open deck of a space station, the Earth turning below','A marble terrace facing the golden city of the gods','Old ribs in a sea of sand, and enormous worms breaking through it','An old steelworks: a ladle pours, a river of steel crosses the hall','A glacier under the highest peaks, a titan\'s sword in the ice, a storm rolling in','A helipad over a burning city at the end of the day'];
const Preview={r:null,scene:null,cam:null,av:null,cache:new Map(),rot:0,vel:0,tilt:0,drag:null,idle:0,t:0,cue:0,want:null,lit:0,flash:0,d:0,clock:0,
  init(){if(this.r)return;const cv=$('prev3d'),low=gfxStep()[0]==='low';this.r=new THREE.WebGLRenderer({canvas:cv,antialias:!low,powerPreference:'high-performance'});
    this.r.outputEncoding=THREE.sRGBEncoding;this.r.toneMapping=THREE.ACESFilmicToneMapping;this.r.shadowMap.enabled=!low;this.r.shadowMap.type=THREE.PCFSoftShadowMap;
    const S=this.scene=new THREE.Scene();S.background=new THREE.Color('#05080b');this.cam=new THREE.PerspectiveCamera(26,1,.1,80);
    const pm=new THREE.PMREMGenerator(this.r),es=new THREE.Scene(),sky=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:vgradTex(['#26364c','#7f8da3','#241f22'])}));es.add(sky);
    for(const [c,x,y,z,sz] of[['#fff2d8',-8,10,8,14],['#9ad8ff',10,6,-6,10]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)}
    S.environment=pm.fromScene(es,.03).texture;this.hall=HALL(low);S.add(this.stage=this.hall.g);
    // a warm key from the front left that throws the shadow, a little cold fill, the gate's light on both shoulders and the champion's own colour on one of them
    S.add(new THREE.HemisphereLight(0xc4d4ea,0x2a221e,.42));const k=this.key=new THREE.DirectionalLight(0xffeed8,2.5);k.position.set(-2.4,4.6,4.2);S.add(k);if(!low){k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-2.6,right:2.6,top:2.8,bottom:-2.4,near:1,far:12});k.shadow.bias=-.0006;k.shadow.normalBias=.02}
    const c=new THREE.DirectionalLight(0xa9cdf2,1.5);c.position.set(2.6,3.6,-4.6);S.add(c);this.rim=new THREE.PointLight(0xffffff,9,4.6,1.6);this.rim.position.set(-1.7,2.5,-1.7);S.add(this.rim);
    cv.addEventListener('pointerdown',e=>{this.drag={x:e.clientX,y:e.clientY};this.vel=0;cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{if(!this.drag)return;const dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;this.drag={x:e.clientX,y:e.clientY};this.vel=dx*.012;this.rot+=dx*.012;this.tilt=cl(this.tilt+dy*.004,-.10,.45);this.idle=0});
    const up=()=>{this.drag=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)},
  async show(ch){this.init();this.want=ch;await new Promise(r=>setTimeout(r,70));if(this.want!==ch)return; // hovering quickly across cards only builds the last one
    let av=this.cache.get(ch.id);if(av)this.cache.delete(ch.id);else av=await avatar({...ch,view:this.r});this.cache.set(ch.id,av);if(this.want!==ch)return;
    if(this.av){this.scene.remove(this.av.wrap);if(this.av.extra.weapon)this.scene.remove(this.av.extra.weapon)}
    this.av=av;for(const[k,o]of this.cache)if(this.cache.size>4&&o!==av){disposeAvatar(o);this.cache.delete(k)}
    this.scene.add(av.wrap);av.wrap.position.set(0,0,0);av.wrap.rotation.y=0;this.rot=-1.75;this.turn=1;this.vel=0;this.idle=0;this.t=0;this.cue=0;this.d=0;this.lit=0;this.back=undefined; // steps out of the dark, turning to face you
    this.rim.color.set(ch.accent);this.hall.tint(ch.accent);this.st=[HOLD[ch.id][0],{}];playClip(av,this.st[0],{...this.st[1],fade:.01});av.breath?.setEffectiveWeight(.3)},
  strike(name){const av=this.av;playClip(av,name,{once:1,key:'pv'+ ++this.cue,fade:.12});this.back=av.clips[name].duration*.95;this.t=0},
  salute(){if(!this.av)return;const m=this.av.ch.mv,x=m.heavy;this.strike(x.clip||'MX_'+x.mx);this.flash=1}, // locked in: one strong blow and a burst of light
  // the space the champion takes up, limb by limb: the box round everything that hangs on each bone, worked out once, and the weapon. Tells how far back the camera must stand
  boxes(av){const M=new Map(),v=new THREE.Vector3(),o=new THREE.Vector3(),u=new THREE.Vector3(),mx=new THREE.Matrix4(),grow=(o,p)=>{let b=M.get(o);if(!b)M.set(o,b=new THREE.Box3());b.expandByPoint(p)},solid=m=>m.isMesh&&m.visible&&m!==av.guard&&!m.isInstancedMesh&&m.material?.blending!==THREE.AdditiveBlending&&m.geometry.attributes.position;
    const each=(m,step,fn)=>{const g=m.geometry,P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count;for(let i=0;i<n;i+=step){const k=I?I[i]:i;fn(v.fromBufferAttribute(P,k),k)}}; // through the index: several parts share one list of points
    av.wrap.traverse(m=>{if(!solid(m)||m===av.extra.cape?.mesh)return;if(!m.isSkinnedMesh)return each(m,5,p=>grow(m,p));const{skinIndex:I,skinWeight:W}=m.geometry.attributes,B=m.skeleton.bones;m.skeleton.update();
      const K=m.skeleton.boneMatrices;each(m,11,(p,i)=>{let q=0,w=-1,n=0;o.set(0,0,0);p.applyMatrix4(m.bindMatrix);for(let k=0;k<4;k++){const x=W.array[i*W.itemSize+k],b=I.array[i*I.itemSize+k];if(!x)continue;o.addScaledVector(u.copy(p).applyMatrix4(mx.fromArray(K,b*16)),x);n+=x;if(x>w){w=x;q=b}}
        if(n&&B[q])grow(B[q],B[q].worldToLocal(m.localToWorld(o.divideScalar(n).applyMatrix4(m.bindMatrixInverse))))})}); // the same sum the graphics card does, so models that drive their own bones measure right too
    av.extra.weapon?.traverse(m=>{if(solid(m))each(m,1,p=>grow(m,p))});return[...M]},
  fit(av,tx,ty){const v=_hp;let d=Math.max((1.86/ty+.2)/1.87,.75/tx);const pt=()=>{const r=Math.hypot(v.x,v.z)+.03;d=Math.max(d,((v.y+.03)/ty+.95*r)/1.87,Math.hypot(r/tx,r))};
    for(const[o,b]of av.boxes||(av.boxes=this.boxes(av)))for(let i=0;i<8;i++){v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(o.matrixWorld);pt()}
    const w=av.extra.whip;if(w){const P=w.geometry.attributes.position;for(let i=0;i<P.count;i+=16){v.fromBufferAttribute(P,i).applyMatrix4(w.matrixWorld);pt()}}return d},
  // the champion holds their own pose and every few seconds shows off a strike
  tick(dt){if(!this.r)return;const cv=this.r.domElement,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
    if(this.w!==w||this.h!==h){this.w=w;this.h=h;this.r.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt((gfxStep()[0]==='low'?9e5:3.4e6)/(w*h))));this.r.setSize(w,h,false);this.d=0}
    const av=this.av,ch=av?.ch,ready=av&&this.want?.id===ch.id;this.clock+=dt;this.lit=cl(this.lit+(ready?dt*1.9:-dt*6),0,1);this.flash*=1-dk(.05,dt);
    if(av){this.t+=dt;if(this.t>5.2){const m=ch.mv,seq=[m.light2,m.heavy,m.fheavy,m.light3].map(x=>x.clip||'MX_'+x.mx);this.strike(seq[this.cue%4])}
      if(this.back!==undefined&&(this.back-=dt)<=0){this.back=undefined;playClip(av,this.st[0],{...this.st[1],key:'st'+this.cue,fade:.25})}
      if(!this.drag){this.idle+=dt;this.rot+=this.vel*dt*60;this.vel*=1-dk(.08,dt);if(this.turn){this.rot=lerp(this.rot,-.45,dk(.085,dt));if(this.rot>-.47)this.turn=0}else if(this.idle>4)this.rot+=dt*.28*cl((this.idle-4)/1.5,0,1)}else this.turn=0;
      av.wrap.rotation.y=this.rot;toClip(av);runClip(av,dt);easeWrists(av);groundFeet({ground:true,state:this.back===undefined?'idle':'air',calm:1},av,dt);
      applyPose(av,this.back===undefined&&HOLD[ch.id][1]||P3.none,dk(.14,dt));clearArms(av,dt);av.wrap.updateMatrixWorld(true);if(av.extra.cape)capeTick(av,av.extra.cape,dt,this.t*60);combs(av,dt,this.t0=(this.t0||0)+dt);faceTick(av,null,dt);
      const e=av.extra;if(e.weapon){if(e.weapon.parent!==this.scene)this.scene.add(e.weapon);weaponToHand(av,dt,'',this.back===undefined?HOLD[ch.id][1]?.Blade:null);e.weapon.updateMatrixWorld(true)}if(ch.weapon==='whip')whipTick({t:this.t*60},av);if(av.lucy)coatTails(av,dt)}
    // the free space between the two walls of cards: the champion fills it from the floor line up, whatever their size
    const q=$('prevWrap').getBoundingClientRect(),o=cv.getBoundingClientRect(),C=this.cam,t=Math.tan(C.fov*PI/360),ty=t*q.height/h,tx=t*q.width/h,need=av?this.fit(av,tx*.97,ty):this.d||5;
    this.d=this.d?lerp(this.d,need,dk(need>this.d?.30:.045,dt)):need;const look=.92*ty*this.d,z=this.d*(1+.035*(1-this.lit)**2),a=this.tilt;C.aspect=w/h;C.position.set(0,look*.86+Math.sin(a)*z,Math.cos(a)*z);C.lookAt(0,look,0);C.setViewOffset(w,h,w/2-(q.left-o.left+q.width/2),h/2-(q.top-o.top+q.height/2),w,h);
    const k=this.lit**1.6;this.r.toneMappingExposure=.035+.9*k+this.flash*.35;this.rim.intensity=(7+12*this.flash)*(.35+.65*this.lit);this.hall.tick(this.clock,this.r.getPixelRatio()*h/900,this.flash);this.r.render(this.scene,C)}};
// a champion's fight numbers as bars: the lowest of the whole roster fills a fifth, the highest the full width
const STATS=Object.entries({Health:c=>c.hp,Speed:c=>c.spd,Reach:c=>c.heavy.reach*c.scale,Power:c=>c.light.dmg+c.heavy.dmg}).map(([name,of])=>{const a=ROSTER.map(of),lo=Math.min(...a),hi=Math.max(...a);return{name,cells:c=>1+Math.round(4*(of(c)-lo)/(hi-lo))}});
$('pickStats').innerHTML=STATS.map(s=>`<div class="stat" role="meter" aria-valuemax="5" aria-label="${s.name}"><span>${s.name}</span><i>${[0,1,2,3,4].map(j=>`<b style="--j:${j}"></b>`).join('')}</i></div>`).join('');
function champInfo(ch){const panel=$('pickInfo');if(panel.dataset.id===ch.id)return;panel.dataset.id=ch.id;panel.style.setProperty('--c',ch.accent);Preview.show(ch);const h=$('pickName');STATS.forEach((s,i)=>{const e=$('pickStats').children[i],n=s.cells(ch);e.style.setProperty('--n',n);e.setAttribute('aria-valuenow',n)});h.textContent=ch.name;h.getAnimations().forEach(a=>{a.cancel();a.play()})}
let movesBack='menu';
const KEYCAP=k=>k.split(' ').map(x=>x==='+'||x==='or'?x:/^(forward|back)$/.test(x)?x:`<kbd>${x}</kbd>`).join(' ');
function oneMoves(ch){document.querySelectorAll('#mvChamps .card').forEach(c=>c.classList.toggle('cur',c.dataset.id===ch.id));const[is,range,good,bad,tip]=PLAY[ch.id],m=ch.mv,low=x=>x.name+(x.low?' (low)':''),box=$('mvOne');box.style.setProperty('--c',ch.accent);box.scrollTop=0;
  const rows=(t,L)=>`<div><h3>${t}</h3>${L.map(([k,n])=>`<div class="mrow"><span>${n}</span><em>${KEYCAP(k)}</em></div>`).join('')}</div>`;
  box.innerHTML=`<div class="who"><img alt="" src="lib/pics/${ch.id}_face.webp?${VER}"><div><h3>${ch.name}</h3><h4>${ch.title}, ${ELEMENT[ch.id].toLowerCase()}</h4><p>${tip}</p></div></div>
    <dl class="rules">${[[is.join(' and '),is.map(n=>STYLES[n][0].toUpperCase()+STYLES[n].slice(1)).join('. ')+'.'],['Best range',range+'.'],['Good at',good[0].toUpperCase()+good.slice(1)+'.'],['Watch out for',bad[0].toUpperCase()+bad.slice(1)+'.']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    <div class="mgrid">${rows('Specials',[['forward + ←',ch.sname],['forward + →','Heavy strike'],['back + ←',low(m.bpunch)],['back + →',low(m.bkick)],['Space',cap(ch.uname)]])}${rows('Combo enders',[['← ← ←',ch.finName],['← ← →',low(m.endk)],['← → ←',low(m.endp)]])}${rows('Ways to end the match',['←','→','Shift'].map((k,i)=>[k,cap(FIN[ch.id][i].t)]))}</div>`} // every text here is written in this game's own files
function openMoves(from){movesBack=from;oneMoves(from==='pause'?game.F[game.net?NET.me:0].ch:ROSTER[0]);show('moves');document.querySelector('#moves .tabs button[aria-selected=true]').focus()}
function openSettings(from){movesBack=from;gfxLabel();volLabels();show('settings')}
document.querySelectorAll('#moves .tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#moves .tabs button').forEach(x=>{x.setAttribute('aria-selected',x===b);$(x.dataset.t).hidden=x!==b})});
// menu, pause and result: up and down move between the choices
addEventListener('keydown',e=>{if(!$('stg').classList.contains('on')||!/^Arrow/.test(e.code))return;const list=[...document.querySelectorAll('.stage')],n=list.length,i=list.findIndex(b=>b.classList.contains('sel')),row=list.filter(b=>b.offsetTop===list[0].offsetTop).length; // arrow keys walk the arenas
  const j=i+{ArrowLeft:-1,ArrowRight:1,ArrowUp:-row,ArrowDown:row}[e.code];if(/Left|Right/.test(e.code)||(j>=0&&j<n))list[(j+n)%n].focus();e.preventDefault()});
addEventListener('keydown',e=>{if(!/ArrowUp|ArrowDown/.test(e.code))return;const list=[...document.querySelectorAll('.ov.on .mbtn')].filter(b=>b.offsetParent),i=list.indexOf(document.activeElement);if(!list.length)return;
  list[(i<0?0:i+(e.code==='ArrowDown'?1:-1)+list.length)%list.length].focus();e.preventDefault()});
function setPause(v){game.paused=v;pressed.clear();askQuit(false);const[a,b]=game.picks;$('pauseT').textContent=`${a.name} against ${b.name}${game.picks[2]?' and '+game.picks[2].name:''}\n${game.sv?`Opponent ${game.sv.i+1} of ${SURV.N}, ${SURV.STAGE[SURV.stage(game.sv.i)].toLowerCase()}`:`Round ${game.round}`}, ${Math.max(0,game.timer)} seconds left`;$('askT').textContent=game.sv?'Leave this run? It ends here. Your best run is kept.':'Leave this fight? The score so far is lost.';show(v?'pause':null)}
function askQuit(v){const r=$('pause');r.querySelector('.mlist').hidden=v;r.querySelector('.ask').hidden=!v;if(v)$('quitNo').focus()}
let showcase=null,loadNo=0; // each menu or match load gets a number; if a newer one starts while the models load, the older one throws its fighters away
// the menu's picture: one champion, seen from behind, in front of the titan's sword on the glacier
const MENU_ST=8;
async function startShowcase(){clearCarnage();ARENAFX?.use(-1);finG.visible=false;const no=++loadNo;clearShowcase();const picks=[ROSTER[0]];const[avs]=await Promise.all([Promise.all(picks.map(avatar)),arenaReady(MENU_ST)]);if(no!==loadNo){avs.forEach(disposeAvatar);return}
  avs.forEach(a=>scene.add(a.wrap));useStage(MENU_ST);const linked=linkAhead([()=>{}]);avs.forEach(a=>scene.remove(a.wrap));await linked;if(no!==loadNo){avs.forEach(disposeAvatar);return}
  showcase={F:picks.map((ch,i)=>({...mkF(ch,752,1,i),av:avs[i],calm:['Idle_Loop'],turn:2.8}))};showcase.F.forEach(f=>{scene.add(f.av.wrap);f.av.wrap.rotation.y=f.dir*PI/2*(1-f.turn);f.av.extra.cape.gale=1;for(let k=0;k<90;k++)updAvatar(f,1/60,k)});useStage(MENU_ST)} // settles into his stance before he is seen
function clearShowcase(){if(!showcase)return;showcase.F.forEach(f=>disposeAvatar(f.av));showcase=null}
// The champion and arena pictures are ready-made files in lib/pics; ~/hero-clash3d-tools/pics.md says how to remake them after changing a champion or arena.
const pic=(n,o,k)=>{const im=new Image();im.onerror=()=>{o[k]=null};im.src=`lib/pics/${n}.webp?${VER}`;o[k]=im;return im.src};
async function portraits(){ // draws those pictures; used only by the tool that makes the files
  clearShowcase();const keepBg=scene.background,keepFog=scene.fog;if(curStage>=0)scene.remove(STAGES[curStage].g);
  const pl=new THREE.Group();pl.add(new THREE.HemisphereLight(0xd8e0ff,0x303040,1.8));const d=new THREE.DirectionalLight(0xffffff,3.6);d.position.set(2,3,4);pl.add(d);const r=new THREE.DirectionalLight(0x88aaff,2);r.position.set(-3,2,-3);pl.add(r);scene.add(pl);
  scene.fog=null;
  // a cut-out: drawn over black and over white, the difference is how solid each point is; where the picture's edge cuts through an arm or a weapon it fades out
  const cut=(w,h,cw,ch,fade)=>{const two=[0,0xffffff].map(b=>{scene.background=new THREE.Color(b);renderer.render(scene,camera);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(glc,(glc.width-cw)/2,0,cw,ch,0,0,w,h);return[c,x,x.getImageData(0,0,w,h)]}),[c,x,A]=two[0],a=A.data,b=two[1][2].data;
    for(let i=0;i<a.length;i+=4){const s=cl(1-Math.max(b[i]-a[i],b[i+1]-a[i+1],b[i+2]-a[i+2])/255,0,1);for(let k=0;k<3;k++)a[i+k]=s?Math.min(255,a[i+k]/s):0;const px=i/4%w/w,py=(i/4/w|0)/h;a[i+3]=255*s*fade(px,py)}x.putImageData(A,0,0);return c},ease=v=>{v=cl(v,0,1);return v*v*(3-2*v)};
  for(const ch of ROSTER){const av=await avatar(ch);scene.add(av.wrap);
    const f={av,ch,state:'idle',calm:HOLD[ch.id],x:640,y:G,dir:1,vx:0,vy:0,meter:0,flash:0,t:0,ground:true};
    for(let k=0;k<30;k++)updAvatar(f,1/30,k);av.wrap.rotation.y=.5;av.wrap.position.set(0,0,0);av.wrap.updateMatrixWorld(true);
    if(av.extra.weapon)weaponToHand(av,0,'',HOLD[ch.id][1]?.Blade);if(ch.weapon==='whip')whipTick({t:0},av);if(av.lucy)coatTails(av,0);
    const h=1.8*ch.scale*(ch.rscale||1),hy=av.B.Head.getWorldPosition(_hp).y-h*.18,shh=glc.height,shot=(up,fade)=>{camera.position.set(.15,hy+up+h*.1,h*1.2);camera.lookAt(0,hy+up-h*.01,0);camera.updateMatrixWorld();return cut(480,400,shh*1.2,shh,fade)};
    // framed from the real head height, then raised until hair, ears and horns are clear of the fading top edge
    const high=up=>{const c=shot(up,()=>1),d=c.getContext('2d').getImageData(195+av.B.Head.getWorldPosition(_hp).project(camera).x*glc.width/shh*200,0,90,40).data;for(let i=3;i<d.length;i+=4)if(d[i]>60)return true};
    let up=0;while(up<h*.3&&high(up))up+=h*.02;
    const c=shot(up,(x,y)=>ease(x/.12)*ease((1-x)/.12)*ease(y/.1)*ease((1-y)/.24));
    ch.portrait=c.toDataURL();ch.img=new Image();ch.img.src=ch.portrait;
    // VS screen: a close-up framed by the head itself, so big bodies don't fill the picture
    const s=ch.scale*(ch.rscale||1),fp=av.B.Head.getWorldPosition(_hp),fy=fp.y+.03*s,fd=.27*s/Math.tan(camera.fov*PI/360);camera.position.set(fp.x+fd*.1,fy+fd*.03,fp.z+fd);camera.lookAt(fp.x,fy,fp.z);
    ch.face=cut(460,460,shh,shh,()=>1);disposeAvatar(av)}
  scene.remove(pl);scene.background=keepBg;scene.fog=keepFog;if(curStage>=0)scene.add(STAGES[curStage].g)}
function lookArena(i){const st=STAGES[i],bg=$('stgBg');document.querySelectorAll('.stage').forEach((b,k)=>b.classList.toggle('sel',k===i));$('stgName').textContent=st?st.name:'Random arena';$('stgNote').textContent=st?ARENA_NOTE[i]:'';bg.classList.toggle('any',!st);
  if(!st||bg.now===i)return;bg.now=i;const im=new Image();im.alt='';im.src=arenaPic(i);im.decode().then(()=>{if(bg.now!==i)return;bg.append(im);im.offsetWidth;im.classList.add('on');setTimeout(()=>{while(bg.firstChild!==im&&im.parentNode)bg.firstChild.remove()},400)}).catch(()=>{if(bg.now===i)bg.now=-1})} // the old picture stays under the new one until it has faded in
const arenaPic=i=>`lib/pics/arena${i}_l.webp?${VER}`;
function pickArena(){show('stg');STAGES.forEach((_,i)=>{new Image().src=arenaPic(i)});document.querySelectorAll('.stage')[sel.stage].focus({preventScroll:true});lookArena(sel.stage)}
async function stageThumb(i){await arenaReady(i);useStage(i);STAGES[i].g.userData.update(420);placeCamera({x:0,y:2,z:11},[0,0]);
  composer.render();const c=document.createElement('canvas');c.width=480;c.height=270;c.getContext('2d').drawImage(glc,0,0,glc.width,glc.height,0,0,480,270);return c.toDataURL()}
let sel={cur:null,mode:'ai',diff:'normal',picks:[],stage:0};
const cap=t=>t[0]+t.slice(1).toLowerCase();
// a picked card carries a clear tag; the bar under the title always says who has been chosen
function tagCard(card,t){ // each tag (YOU, CPU, P1, P2) lives on exactly one card: tagging a card takes it off any other
  document.querySelectorAll('#cards .card').forEach(c=>{if(c===card||!c.dataset.tag)return;const r=c.dataset.tag.split(' · ').filter(x=>x!==t);if(r.length)c.dataset.tag=r.join(' · ');else{delete c.dataset.tag;c.classList.remove('sel')}});
  const cur=card.dataset.tag?card.dataset.tag.split(' · '):[];if(!cur.includes(t))cur.push(t);card.dataset.tag=cur.join(' · ');card.classList.add('sel')}
function clearTags(){document.querySelectorAll('#cards .card').forEach(c=>{c.classList.remove('sel');delete c.dataset.tag})}
function matchBar(){const P=sel.mode==='online'?ON.picks.map((v,p)=>[p===ON.me?'YOU':'P'+(p+1),v===null?null:ROSTER[v],p===ON.me?'Choose…':'Choosing…']):
    (sel.mode==='survival'?[0]:[0,1]).map(p=>[(sel.mode!=='pvp'?['YOU','CPU']:['P1','P2'])[p],sel.picks[p],p>sel.picks.length?'—':'Choose…']);
  lockBtn();$('matchBar').innerHTML=P.map(([l,c,t])=>`<span class="slot ${c?'on':''}" style="--c:${c?.accent||'#555'}"><i>${l}</i>${c?`<img alt="" src="${c.face?.src||c.portrait}">${c.name}`:t}</span>`).join('<em>VS</em>')}
// One click only looks: it shows the champion in the middle and tells nobody. A double click (or the button, or Enter twice) locks them in.
const myLock=()=>sel.mode==='online'?ON.picks[ON.me]??null:null;
function lockBtn(){const b=$('lockBtn'),mine=myLock();b.hidden=mine===null&&sel.cur===null;b.classList.toggle('change',mine!==null);b.textContent=mine!==null?'Change champion':sel.cur!==null?'Lock in':'';document.querySelectorAll('#cards .card').forEach((c,i)=>c.classList.toggle('cur',mine===null&&i===sel.cur))}
function lookAt(i){if(myLock()!==null)return;sfx('ui');sel.cur=i;champInfo(ROSTER[i]);lockBtn()}
function lockIn(){const i=sel.cur;if(i===null||myLock()!==null)return;sel.cur=null;pickChar(i)}
function unlock(){sel.cur=ON.picks[ON.me];onlineChose(null)}
$('lockBtn').onclick=()=>myLock()!==null?unlock():lockIn();
function pickScreen(){sel.cur=null;sel.picks=[];clearTags();$('pickT').textContent=sel.mode!=='pvp'?'Choose your champion':'Player 1, choose your champion';$('pickSub').textContent=sel.mode==='survival'?`${SURV.N} opponents, one round each. Your damage stays with you. ${SURV.best1(SURV.best())}`:'';$('diffRow').classList.toggle('show',sel.mode==='ai');show('pick');matchBar();champInfo(ROSTER[0]);voice('choose_your_character')}
function pickChar(i){sfx('ui');const card=document.querySelectorAll('#cards .card')[i];if(sel.mode==='online'){champInfo(ROSTER[i]);return onlineChose(i)}
  sel.picks.push(ROSTER[i]);champInfo(sel.picks[0]);if(sel.picks.length===1)Preview.salute();tagCard(card,sel.mode!=='pvp'?(sel.picks.length===1?'YOU':'CPU'):'P'+sel.picks.length);matchBar();if(sel.mode==='survival')return go();if(sel.picks.length===1){$('pickT').textContent=sel.mode==='ai'?'Choose your opponent':'Player 2, choose your champion';$('pickSub').textContent=`${ROSTER[i].name} is locked in.`}else pickArena()}
function go(){if(sel.mode==='survival')return svStart(sel.picks[0]);newMatch(sel.mode,sel.picks,sel.stage,sel.diff)}
const dropFight=()=>{game?.F?.forEach(f=>disposeAvatar(f.av));game=null};
function leaveFight(){setXray(null);Music.play('menu');$('again').hidden=false;$('rechar').hidden=false;dropFight();startShowcase()}
function backToMenu(){if(ON.peer)onlineReset();leaveFight();show('menu')}
$('bAI').onclick=()=>{sel.mode='ai';roomBadge();pickScreen()};$('bSurv').onclick=()=>{sel.mode='survival';roomBadge();pickScreen()};$('roomBadge').onclick=()=>{navigator.clipboard?.writeText(ON.code||'').catch(()=>{});const b=$('roomBadge').querySelector('small');b.textContent='Copied!';setTimeout(()=>b.textContent='Click to copy',1200)};$('bNet').onclick=()=>{show('online');$('hostCode').textContent='';onlineStatus(navigator.onLine===false?'You appear to be offline.':'')};
$('hostBtn').onclick=()=>onlineHost(2);$('host3Btn').onclick=()=>onlineHost(3);$('joinBtn').onclick=onlineJoin;$('joinCode').onkeydown=e=>{if(e.key==='Enter')onlineJoin()};$('back3').onclick=()=>{onlineReset();show('menu')};$('bPVP').onclick=()=>{sel.mode='pvp';pickScreen()};
document.querySelectorAll('#diff button').forEach(b=>b.onclick=()=>{sel.diff=b.dataset.d;document.querySelectorAll('#diff button').forEach(x=>x.classList.toggle('sel',x===b))});
$('back1').onclick=()=>{if(ON.peer)onlineReset();show('menu')};$('back2').onclick=()=>sel.mode==='online'?unlock():pickScreen();
$('again').onclick=()=>{if(game?.net){ON.want[ON.me]=true;netSend({t:'rematch',p:ON.me});$('endK').textContent='Waiting for the others…';rematchCheck();return}go()};
$('rechar').onclick=()=>{if(game?.net){netSend({t:'repick'});dropFight();onlinePick();return}dropFight();startShowcase();pickScreen()};$('home').onclick=backToMenu;
$('resume').onclick=()=>setPause(false);$('quit').onclick=()=>askQuit(true);$('quitYes').onclick=backToMenu;$('quitNo').onclick=()=>{askQuit(false);$('resume').focus()};
document.querySelectorAll('.mbtn').forEach(b=>b.onmouseenter=()=>b.focus({preventScroll:true})); // the mouse moves the one gold highlight, like the arrow keys
$('bMoves').onclick=()=>openMoves('menu');$('pMoves').onclick=()=>openMoves('pause');$('back4').onclick=$('back5').onclick=()=>show(movesBack);$('bSet').onclick=()=>openSettings('menu');$('pSet').onclick=()=>openSettings('pause');

// balance test hook: one CPU-vs-CPU match with no graphics, returns the winner's index
window.__simMatch=(a,b,diff='hard')=>{game={mode:'cpu',picks:[ROSTER[a],ROSTER[b]],stage:0,diff,wins:[0,0],round:1,t:0,proj:[],parts:[],meters:[0,0],avs:[null,null]};startRound();
  for(let i=0;i<60*60*6&&!game.over;i++)step();const w=game.wins[0]>=2?0:game.wins[1]>=2?1:-1;game=null;return w};
window.__simMatch3=(a,b,c,diff='hard')=>{game={mode:'cpu',picks:[ROSTER[a],ROSTER[b],ROSTER[c]],stage:0,diff,wins:[0,0,0],round:1,t:0,proj:[],parts:[],meters:[0,0,0],avs:[null,null,null],rng:Math.random()*2**31|0};startRound();
  for(let i=0;i<60*60*9&&!game.over;i++)step();const w=game.wins.findIndex(v=>v>=2),r=game.round;game=null;return[w,r]};
// one Survival run without graphics: how many opponents a computer player of this strength beats, and its health after each
window.__simRun=(me,D,order)=>{const S=SURV,ids=order||S.ladder(ROSTER[me].id),log=[];let hp=1,meter=0;
  for(let i=0;i<S.N;i++){const foe=ROSTER.find(c=>c.id===ids[i]);game={mode:'cpu',picks:[ROSTER[me],foe],stage:0,diff:'normal',wins:[0,0],round:1,t:0,proj:[],parts:[],meters:[meter,0],avs:[null,null],sv:{i,hp0:hp},brains:[D,S.brain(i,foe)]};startRound();
    const p=game.F[0];p.hp=p.chip=hp*p.ch.hp;for(let k=0;k<60*90&&game.phase!=='end'&&game.phase!=='finish';k++)step();const won=game.win===0,left=Math.max(0,p.hp/p.ch.hp);meter=p.meter;if(!won){log.push(0);game=null;return[i,log]}log.push(+left.toFixed(2));hp=S.heal(left,hp-left,i).hp;game=null}return[S.N,log]};
window.__SURV=()=>SURV;window.__DIFF=DIFF;
window.__ROSTER=ROSTER;
window.__dbg={SURV,svStart,ARENAFX,POWERS,FIN,WINS,ENTERS,VS_T,ENT_T,HOLD,startFatal,Preview,P3,gfx,setGfx,gfxStep,GPU,portraits,stageThumb,avatar,disposeAvatar,ROSTER,scene,camera,renderer,composer,get game(){return game},step,ko,hit,xray,blood,breakGround,STAGES,useStage,menu:()=>backToMenu(),watch:(a,b,st=0,c)=>newMatch('cpu',[a,b,c].filter(i=>i!==undefined).map(i=>ROSTER[i]),st,'hard'),startMv:(i,k)=>startMv(game.F[i],k),ult:i=>startUlt(game.F[i]),lens:aimLens,get audio(){return{Music,musBus,AC,state:AC&&AC.state,sounds:Object.keys(SND).length,song:Music.cur,muted:musicMuted}}}; // for screenshots while testing
if(!window.__NOBOOT)(async()=>{
  ROSTER.forEach(ch=>{ch.portrait=pic(ch.id,ch,'img');pic(ch.id+'_face',ch,'face')});
  ROSTER.forEach((ch,i)=>{const b=document.createElement('button');b.className='card';b.style.setProperty('--c',ch.accent);b.innerHTML='<img alt=""><b></b>';
    b.querySelector('img').src=ch.portrait;b.querySelector('b').textContent=ch.name;
    b.onmouseenter=b.onfocus=()=>{/* hovering previews a champion only until you have clicked one: then that one stays in the middle */document.querySelectorAll('#cards .card.prev').forEach(c=>c.classList.remove('prev'));b.classList.add('prev');champInfo(ROSTER[sel.cur??myLock()]||sel.picks[0]||ch)};b.onclick=e=>{if(!e.detail&&sel.cur===i)lockIn();else lookAt(i)};b.ondblclick=()=>{lookAt(i);lockIn()};document.querySelectorAll('#cards .side')[i<ROSTER.length/2?0:1].append(b)});
  // champions tab of the moves list: a wall of faces, and the chosen champion's moves beside it
  for(const ch of ROSTER){const b=document.createElement('button');b.className='card';b.title=ch.name;b.setAttribute('aria-label',ch.name);b.innerHTML=`<img alt="" src="lib/pics/${ch.id}_face.webp?${VER}">`;b.onclick=()=>oneMoves(ch);b.dataset.id=ch.id;document.querySelector('#mvChamps .wall').append(b)}
  // arena screen: pointing at an arena (mouse or keyboard) fills the window with it and names it above the row; one click starts there. The last tile picks one at random
  [...STAGES,null].forEach((st,i)=>{const b=document.createElement('button');b.className='stage';b.innerHTML=(st?`<img alt="" src="lib/pics/arena${i}.webp?${VER}">`:'<i aria-hidden="true">?</i>')+'<b></b>';b.querySelector('b').textContent=st?st.name:'Random';
    b.onmouseenter=()=>b.focus({preventScroll:true});b.onfocus=()=>lookArena(i);b.onclick=()=>{const r=st?i:Math.random()*STAGES.length|0;if(sel.mode==='online')return onlineStage(r);sel.stage=r;go()};$('stages').append(b)});
  applyGfx(true);await Promise.all(['900 40px "Balayya Steel"','700 20px "Balayya Steel"','500 16px Barlow','700 16px Barlow'].map(f=>document.fonts.load(f)).map(p=>p.catch(()=>{})));await startShowcase();
  initAudio(); // plays at once where the browser allows it, otherwise from the first key or click anywhere
  show('menu');requestAnimationFrame(frame);
})().catch(e=>{$('loadT').textContent='Could not start: '+e.message;console.error(e)});
}
