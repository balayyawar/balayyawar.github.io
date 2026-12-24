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
// A falling star shattered over the world. Five people caught its shards and became living elements.
const ROSTER=[
{id:'volkar',name:'Volkar',title:'Stormshard Warden',style:'Glaive warrior of the thunder shard. Slow, longest reach, hits like a storm.',
 body:'male',scale:1.08,mp:{skin:'m1',tone:'#fff4ec',stub:.25,brow:'#8a8f98',eye:'blue'},hairColor:'#dfe3ea',skin:'#f0c8a8',stance:'Sword_Idle',win:'Yes',
 suit:{pat:0,base:'#22304e',sec:'#d4a843',trim:'#e8c060',glove:'#2a2630',boot:'#3a2a1c',rough:.45,metal:.35},
 hp:910,spd:4.2,jump:17,accent:'#8fdcff',weapon:'glaive',light:{dmg:35,reach:80,s:6,r:12},heavy:{dmg:68,reach:140,s:16,r:27,pose:'swing',clip:'Sword_Attack'},
 fin:'upper',finName:'Storm Cleave',finClip:'Sword_Regular_A',special:'bolt',sname:'Thunder Spear',ult:'storm',uname:'SKYFALL'},
{id:'kade',name:'Kade',title:'Plasma Ronin',style:'Fastest fighter. Plasma blades, rushes in and out.',
 body:'male',scale:1,mp:{skin:'m1',tone:'#f1e2d4',stub:.15},hairColor:'#1d1d24',skin:'#c48c68',stance:'Punch_Enter',stanceOnce:1,win:'Idle_FoldArms_Loop',
 suit:{pat:1,base:'#eef2f6',sec:'#5a6b80',trim:'#2fd8e8',glove:'#3a4656',boot:'#3a4656',rough:.3,metal:.25},
 hp:1380,spd:6.2,jump:19,accent:'#5ff4ff',weapon:'blades',light:{dmg:40,reach:92,s:5,r:9},heavy:{dmg:70,reach:115,s:10,r:17,pose:'swing',clip:'Sword_Regular_B'},
 fin:'hook',finName:'Plasma Hook',finClip:'Melee_Hook',special:'dash',sname:'Phase Rush',ult:'beam',uname:'ORBITAL LANCE'},
{id:'ravenna',name:'Ravenna',title:'Umbral Veil',style:'Shadow assassin. Chain whip with huge reach, teleports behind you.',
 body:'female',scale:.98,mp:{skin:'f1',tone:'#ffeee6',lip:'#7a1f3d',lid:'#5a3a6a',eye:'green'},hairColor:'#2c1c40',skin:'#e6bc9e',stance:'Punch_Enter',stanceOnce:1,win:'Dance_Loop',
 suit:{pat:2,base:'#1a1026',sec:'#3a2a52',trim:'#8a4dff',glove:'#120a1a',boot:'#120a1a',rough:.55,metal:.15},
 hp:1400,spd:5.6,jump:20,accent:'#c693ff',weapon:'whip',light:{dmg:30,reach:78,s:5,r:10},heavy:{dmg:46,reach:150,s:18,r:28,pose:'swing',clip:'Sword_Regular_A'},
 fin:'kick',finName:'Shadow Kick',special:'blink',sname:'Shade Step',ult:'clones',uname:'HUNDRED SHADOWS'},
{id:'bulwark',name:'Bulwark',title:'Living Mountain',style:'Stone giant. Most health, ground shockwaves.',
 body:'male',scale:1.16,mp:{skin:'m2',tone:'#a39686',recol:1,beard:3.2,stub:.8,eye:'brownlight'},hairColor:'#3a3430',skin:'#a8998a',stance:'Punch_Enter',stanceOnce:1,win:'Idle_FoldArms_Loop',
 suit:{pat:3,base:'#5d564f',sec:'#3b3530',trim:'#ff8a2a',glove:'#4a433c',boot:'#3b3530',rough:.95,metal:.05},
 hp:1125,spd:3.7,jump:15,accent:'#ffae4a',weapon:'fists',light:{dmg:46,reach:75,s:6,r:11},heavy:{dmg:95,reach:110,s:15,r:25,pose:'swing',clip:'Sword_Attack'},
 fin:'hook',finName:'Boulder Hook',finClip:'Melee_Hook',special:'shock',sname:'Rift Slam',ult:'quake',uname:'TECTONIC RAGE'},
{id:'chris',name:'Prajwalas Chris',title:'The Executive',style:'Shirtless, extra-muscular swordsman who kept only the suit trousers and the tie. Slow, huge reach, every slash a board decision.',
 body:'male',scale:1.15,mp:{skin:'m1',tone:'#f6e8dc',beard:.9,stub:.7,eye:'blue'},hairColor:'#3a2a1e',skin:'#d9a27a',stance:'Sword_Idle',win:'Idle_FoldArms_Loop',
 suit:{pat:5,base:'#2b2f36',sec:'#7a1620',trim:'#3a3f48',glove:'#e2b18c',boot:'#0e0f12',rough:.55,metal:.05},
 hp:870,spd:4.0,jump:16,accent:'#d6e2f0',weapon:'sword',light:{dmg:36,reach:82,s:6,r:12},heavy:{dmg:77,reach:146,s:18,r:28,pose:'swing',clip:'Sword_Attack'},
 fin:'upper',finName:'Hostile Takeover',finClip:'Sword_Regular_A',special:'charge',sname:'Shoulder Merger',ult:'verdict',uname:'EXECUTIVE DECISION'},
{id:'dt',name:'Double Trouble',title:'The Twin Storm',style:'Big-bellied trishul warrior who fights beside his own echo. Slow, tough, and every strike lands twice.',
 body:'male',scale:1.1,echo:true,mp:{skin:'m2',tone:'#c3af99',stub:.35},hairColor:'#15110f',skin:'#ad7a55',stance:'Sword_Idle',win:'Yes',
 suit:{pat:6,base:'#e3741c',sec:'#15110f',trim:'#c9a04a',glove:'#ad7a55',boot:'#ad7a55',rough:.75,metal:.02},
 hp:740,spd:4.1,jump:16,accent:'#7aa8ff',weapon:'trishul',light:{dmg:33,reach:85,s:6,r:12},heavy:{dmg:70,reach:148,s:17,r:28,pose:'swing',clip:'Sword_Attack'},
 fin:'upper',finName:'Trident Whirl',finClip:'Sword_Regular_A',special:'blink',sname:'Echo Step',ult:'quartet',uname:'TWICE THE PROBLEM'},
{id:'ember',name:'Ember',title:'Pyre Queen',style:'Fire caster. Keeps you away, then burns.',
 body:'female',scale:1,mp:{skin:'f1',tone:'#ead4c4',lip:'#b3262a',lid:'#a0522a',brow:'#7a2a10',eye:'brownlight'},hairColor:'#e0481c',hairGlow:.06,skin:'#d9a07c',stance:'Punch_Enter',stanceOnce:1,win:'Dance_Loop',
 suit:{pat:4,base:'#4a0c10',sec:'#ffb020',trim:'#ffb020',glove:'#2a0608',boot:'#2a0608',rough:.4,metal:.3},
 hp:1455,spd:5.8,jump:19,accent:'#ff7a1a',weapon:'flame',light:{dmg:40,reach:84,s:5,r:9},heavy:{dmg:84,reach:118,s:11,r:18,pose:'kick'},
 fin:'round',finName:'Flame Kick',special:'fireball',sname:'Phoenix Orb',ult:'meteor',uname:'CINDERFALL'},
{id:'viridia',name:'Viridia',title:'The Emerald Hex',style:'Masked witch of green hex magic. Lifts you off your feet, then floats above the fight and hunts you with homing hexes.',
 body:'female',scale:1,mp:{skin:'f1',tone:'#fff0e6',lip:'#c23a55',lid:'#4a7a5a',brow:'#a5823c',eye:'green'},hairColor:'#e9c76a',skin:'#efc6a6',stance:'Punch_Enter',stanceOnce:1,win:'Dance_Loop',
 suit:{pat:2,base:'#0c0d10',sec:'#16261c',trim:'#39ff88',glove:'#08090b',boot:'#08090b',rough:.4,metal:.25},
 hp:1100,spd:5.5,jump:19,accent:'#3dff8a',weapon:'hex',light:{dmg:36,reach:88,s:5,r:9},heavy:{dmg:76,reach:134,s:11,r:19,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'round',finName:'Hex Spin',special:'lift',sname:'Chaos Lift',ult:'hex',uname:'EMERALD ASCENSION'},
{id:'thunraz',name:'Odinson',title:'Hammer of the North',style:'Bearded thunder god of the old Norse sagas, in mail, iron gauntlets and a belt of strength. His short-handled hammer flies out and comes back, and his super gathers a storm overhead and brings the thunder down on you.',
 body:'male',scale:1.15,mp:{skin:'m1',tone:'#ffe6d8',beard:1.4,stub:.6,eye:'blue',brow:'#9c6a42',fade:[-.05,.05],tuft:.034},hairColor:'#80593c',skin:'#efc09c',stance:'Sword_Idle',win:'Yes',
 suit:{pat:7,base:'#3d2d22',sec:'#9aa3ad',trim:'#d4a843',glove:'#7d858e',boot:'#2a2019',rough:.72,metal:.2},
 hp:995,spd:4.3,jump:17,accent:'#c9b8ff',weapon:'hammer',light:{dmg:40,reach:80,s:6,r:12},heavy:{dmg:86,reach:118,s:15,r:26,pose:'swing',clip:'Sword_Attack'},
 fin:'upper',finName:'Thunder Uppercut',finClip:'Sword_Regular_A',special:'hammer',sname:'Hammer Throw',ult:'thunder',uname:'BRING THE THUNDER'},
{id:'kestrel',name:'Kestrel',title:'The Sky Forge',style:'Armoured tech flyer. Palm repulsors from range, and her super takes off and rains homing micro-missiles.',
 body:'female',scale:1.02,mp:{skin:'f1',hood:1},hairColor:'#222',skin:'#d9b08c',stance:'Punch_Enter',stanceOnce:1,win:'Idle_FoldArms_Loop',
 suit:{pat:1,base:'#2a3346',sec:'#9aa6b8',trim:'#ffb43a',glove:'#5a6474',boot:'#3a4252',rough:.3,metal:.75},
 hp:1100,spd:5.3,jump:19,accent:'#ffb43a',weapon:'palms',light:{dmg:37,reach:82,s:5,r:9},heavy:{dmg:78,reach:132,s:11,r:20,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'hook',finName:'Thruster Hook',finClip:'Melee_Hook',special:'repulsor',sname:'Repulsor Blast',ult:'barrage',uname:'SKY BARRAGE'},
{id:'mohan',name:'Captain Mohan',title:'The Lighthouse',style:'Veteran guardian of the coast in charcoal armour with a round shield that never leaves his arm. Hits like a breakwater, fires a beacon from his shield, and for his super hurls the shield so it boomerangs into you three times before it flies back to his arm.',
 body:'male',scale:1.12,mp:{skin:'m2',tone:'#f0dfd0',stub:.3,brow:'#8f6f30',eye:'blue'},hairColor:'#e0bf62',skin:'#fff3ea',stance:'Punch_Enter',stanceOnce:1,win:'Idle_FoldArms_Loop',
 suit:{pat:11,base:'#33363c',sec:'#128a8a',trim:'#c9a04a',glove:'#c9a04a',boot:'#0f7474',rough:.85,metal:.1},
 hp:1230,spd:4.7,jump:18,accent:'#ffc21a',weapon:'disc',light:{dmg:40,reach:82,s:6,r:11},heavy:{dmg:86,reach:114,s:14,r:24,pose:'swing',clip:'Melee_Hook'},
 fin:'hook',finName:'Shield Breaker',finClip:'Melee_Hook',special:'beacon',sname:'Beacon Flash',ult:'discshot',uname:'TRIPLE RETURN'},
{id:'brakka',name:'Bulky',title:'The Unchained',style:'Giant green brute who broke his own chains. Slow, huge, and the more you hurt him the harder he hits.',
 body:'male',scale:1.15,rscale:1.1,mp:{skin:'m2',tone:'#6f9e4c',recol:1,stub:.15,eye:'green'},hairColor:'#1d2414',skin:'#5fa83a',stance:'Punch_Enter',stanceOnce:1,win:'Yes',rage:1,
 suit:{pat:8,base:'#4a3826',sec:'#2a2018',trim:'#5a4630',glove:'#5fa83a',boot:'#5fa83a',rough:.9,metal:.05},
 hp:690,spd:3.6,jump:15,accent:'#9dff4a',weapon:'fists',light:{dmg:41,reach:97,s:7,r:13},heavy:{dmg:91,reach:134,s:17,r:28,pose:'swing',clip:'Melee_Hook'},
 fin:'hook',finName:'Chain Breaker',finClip:'Melee_Hook',special:'leap',sname:'Crater Leap',ult:'smash',uname:'GROUND BREAKER'},
{id:'skein',name:'Chipkali',title:'Silk Striker',style:'Masked acrobat who shoots silk lines. Yanks you in, jumps highest, and cocoons you for her super.',
 body:'female',scale:.97,mp:{skin:'f2',hood:1},hairColor:'#222',skin:'#e6bc9e',stance:'Punch_Enter',stanceOnce:1,win:'Dance_Loop',
 suit:{pat:9,base:'#111216',sec:'#ffd21a',trim:'#ffd21a',glove:'#111216',boot:'#111216',rough:.45,metal:.15},
 hp:1535,spd:6.1,jump:23,accent:'#ffe14a',weapon:'silk',light:{dmg:33,reach:80,s:4,r:9},heavy:{dmg:66,reach:120,s:9,r:17,pose:'kick'},
 fin:'round',finName:'Silk Spin Kick',special:'silk',sname:'Silk Yank',ult:'cocoon',uname:'CAUGHT IN SILK'},
{id:'abra',name:'Dr Abracadabra',title:'Keeper of the Last Hour',style:'Moustached field magician with a glowing bronze shell. Throws spinning seconds; his super buries you in butterflies.',
 body:'male',scale:1.08,mp:{skin:'m2',tone:'#c4b29e',stub:.35},hairColor:'#2a2624',skin:'#a8714f',stance:'Punch_Enter',stanceOnce:1,win:'Idle_FoldArms_Loop',
 suit:{pat:10,base:'#5a5854',sec:'#d9733a',trim:'#a8843e',glove:'#26221f',boot:'#2b2724',rough:.75,metal:.05},
 hp:975,spd:5.2,jump:20,accent:'#ffa040',weapon:'shell',light:{dmg:37,reach:86,s:5,r:10},heavy:{dmg:74,reach:128,s:11,r:19,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'upper',finName:'Pendulum Swing',finClip:'Sword_Regular_A',special:'seconds',sname:'Three Seconds',ult:'swarm',uname:'A THOUSAND WINGS'},
{id:'dhamaka',name:'Dr Dhamaka',title:'Maestro of Mayhem',style:'Mad fireworks inventor with a sparking baton. Sends spinning chakris down the floor; his super buries you in green smoke.',
 body:'male',scale:1.15,mp:{skin:'m2',tone:'#cbb09c',stub:.2,brow:'#d8d8da'},hairColor:'#f2f2f4',skin:'#a8734a',stance:'Punch_Enter',stanceOnce:1,win:'Dance_Loop',
 suit:{pat:12,base:'#0f3d24',sec:'#06200f',trim:'#e6b93e',glove:'#a8734a',boot:'#6a3f22',rough:.5,metal:.08},
 hp:1000,spd:3.9,jump:15,accent:'#ffd34a',weapon:'baton',light:{dmg:41,reach:84,s:7,r:13},heavy:{dmg:88,reach:124,s:16,r:27,pose:'swing',clip:'Sword_Attack'},
 fin:'upper',finName:'Crescendo',finClip:'Sword_Regular_A',special:'chakri',sname:'Chakri Spin',ult:'smog',uname:'THE GREEN CURTAIN'},
{id:'onyx',name:'Vendiman',title:'Heart of the Furnace',style:'Black-armoured powerhouse with a red core in his chest. Twin homing micro-missiles; his super burns a beam straight out of the core.',
 body:'male',scale:1.1,mp:{skin:'m1',hood:1},hairColor:'#111',skin:'#c9906a',stance:'Punch_Enter',stanceOnce:1,win:'Idle_FoldArms_Loop',
 suit:{pat:1,base:'#141519',sec:'#2c2f36',trim:'#ff3355',glove:'#1c1e24',boot:'#1c1e24',rough:.35,metal:.8},
 hp:1365,spd:4.6,jump:18,accent:'#ff3355',weapon:'fists',light:{dmg:38,reach:80,s:6,r:11},heavy:{dmg:80,reach:112,s:14,r:24,pose:'swing',clip:'Melee_Hook'},
 fin:'hook',finName:'Piston Hook',finClip:'Melee_Hook',special:'micro',sname:'Twin Missiles',ult:'corebeam',uname:'CORE BURN'},
{id:'mayavi',name:'Mayavi',title:'The Trickster',style:'Horned illusionist in emerald and gold. Throws a fan of phantom daggers; his super opens a trapdoor under you and drops you out of the sky.',
 body:'male',scale:1.04,mp:{skin:'m1',tone:'#ffe9dc',stub:.12,eye:'green'},hairColor:'#0c0c10',skin:'#e8c4a8',stance:'Punch_Enter',stanceOnce:1,win:'Yes',
 suit:{pat:2,base:'#0e4a2a',sec:'#07110b',trim:'#e8b848',glove:'#0a0d0b',boot:'#0a0d0b',rough:.4,metal:.35},
 hp:1175,spd:5.1,jump:19,accent:'#3dff7a',weapon:'hex',light:{dmg:36,reach:84,s:5,r:10},heavy:{dmg:74,reach:128,s:11,r:19,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'upper',finName:'Sleight of Hand',special:'daggers',sname:'Phantom Daggers',ult:'portal',uname:'TRAPDOOR OF ILLUSIONS'},
{id:'jamuni',name:'Baingan Baba',title:'The Prism Fist',style:'Purple-skinned giant with a golden war-gauntlet on his left hand. Shakes the ground with it; his super splits his power through the prism crystal into a rainbow beam.',
 body:'male',scale:1.15,rscale:1.1,mp:{skin:'m2',tone:'#7e569c',recol:1,eye:'brownlight'},hairColor:'#1a1420',skin:'#6a4ccc',sss:'#9a70ff',stance:'Punch_Enter',stanceOnce:1,win:'Yes',
 suit:{pat:8,base:'#22263e',sec:'#141626',trim:'#e8b848',glove:'#e8b848',boot:'#e8b848',rough:.45,metal:.6},
 hp:675,spd:3.5,jump:15,accent:'#c890ff',weapon:'fists',light:{dmg:36,reach:98,s:7,r:13},heavy:{dmg:80,reach:136,s:17,r:28,pose:'swing',clip:'Melee_Hook'},
 fin:'upper',finName:'Gauntlet Uppercut',special:'shock',sname:'Gauntlet Quake',ult:'prism',uname:'PRISM CANNON'},
{id:'lucy',name:'Suzie',title:'The Spectrum Shield',style:'Guardian in a blue-and-ivory tailcoat with a lens set in her left palm. She raises a cut-glass rainbow force field; her super hurls that shield straight into the enemy.',
 body:'female',model:'lucy',scale:1,hair:[],hairColor:'#c8954a',skin:'#efc3a4',stance:'Punch_Enter',stanceOnce:1,win:'Dance_Loop',
 suit:{pat:2,base:'#1350c0',sec:'#e4d6c2',trim:'#d98a5c',glove:'#10349a',boot:'#e4d6c2',rough:.5,metal:.1},
 hp:1295,spd:5,jump:19,accent:'#5aa0ff',weapon:'fists',light:{dmg:36,reach:92,s:6,r:11},heavy:{dmg:78,reach:126,s:14,r:24,pose:'swing',clip:'Spell_Simple_Shoot'},
 fin:'upper',finName:'Prism Uppercut',special:'repulsor',sname:'Spectrum Pulse',ult:'field',uname:'SPECTRUM SHIELD'},
{id:'clawman',name:'Clawman',title:'The Night Hunter',style:'Muscular hunter in a bright orange suit with long black cat ears, blue cat eyes and a black fur mantle. Hurls an obsidian claw; his super raises the twelve blades from his fur and throws them into you one after another.',
 body:'male',model:'clawman',scale:1,hair:[],hairColor:'#130e0c',skin:'#d9a47c',stance:'Punch_Enter',stanceOnce:1,win:'Yes',
 suit:{pat:2,base:'#f97a0a',sec:'#e8dac4',trim:'#2aa8ff',glove:'#17151a',boot:'#161418',rough:.5,metal:.1},
 hp:1315,spd:4.6,jump:17,accent:'#ff8a1e',weapon:'fists',light:{dmg:40,reach:92,s:6,r:12},heavy:{dmg:84,reach:126,s:15,r:25,pose:'swing',clip:'Melee_Hook'},
 fin:'upper',finName:'Fur Hook',special:'clawshot',sname:'Claw Shot',ult:'claws',uname:'CLAW STORM'},
{id:'pandaman',name:'Pandaman',title:'The Panda Keeper',style:'Athletic hero in a grey suit with a gold panda badge, a black eye mask, small cat ears and a long black cape. Sends a panda bowling into you; his super sweeps the cape round in front of him and five pandas burst out of it to attack.',
 body:'male',model:'pandaman',scale:1,hair:[],hairColor:'#130d0a',skin:'#c8997a',stance:'Punch_Enter',stanceOnce:1,win:'Yes',
 suit:{pat:2,base:'#868c94',sec:'#121012',trim:'#e8b04a',glove:'#2e1c13',boot:'#36211a',rough:.6,metal:.1},
 hp:1350,spd:4.9,jump:18,accent:'#e8b04a',weapon:'fists',light:{dmg:38,reach:92,s:6,r:11},heavy:{dmg:80,reach:126,s:14,r:24,pose:'swing',clip:'Melee_Hook'},
 fin:'upper',finName:'Panda Palm',special:'pandaroll',sname:'Panda Roll',ult:'pandas',uname:'PANDA PARADE'},
{id:'yellowman',name:'Yellowman',title:'The Golden Line',style:'Lean young hero in a red, black and white suit with a full-face mask, a glowing visor and a web reel on each wrist. Snags you with a golden web; his super keeps shooting, three webs from each hand, until you are tied up.',
 body:'male',model:'yellowman',scale:1,hair:[],hairColor:'#14161a',skin:'#c4141a',stance:'Punch_Enter',stanceOnce:1,win:'Yes',
 suit:{pat:2,base:'#c4141a',sec:'#14161a',trim:'#f4efe6',glove:'#14161a',boot:'#14161a',rough:.5,metal:.1},
 hp:1200,spd:5.6,jump:21,accent:'#ff3b30',weapon:'fists',light:{dmg:35,reach:92,s:5,r:10},heavy:{dmg:74,reach:126,s:12,r:21,pose:'kick'},
 fin:'round',finName:'Spin Kick',special:'webshot',sname:'Web Shot',ult:'webs',uname:'SIX-WEB SNARE'},
{id:'glint',name:'Glint',title:'The Dockside Star',style:'Street hero in a black and white jacket with glowing pink piping and a visor that holds back the light in his eyes. Snaps off quick eye shots; for his super he lets it all out in one long laser.',
 body:'male',scale:1.06,mp:{skin:'m1',tone:'#bd9a82',stub:.1,brow:'#1c120c',eye:'brown',fade:[-.05,.05],curl:.017},hairColor:'#2a1a12',skin:'#c08a63',stance:'Punch_Enter',stanceOnce:1,win:'Idle_FoldArms_Loop',
 suit:{pat:13,base:'#19181c',sec:'#ece6e2',trim:'#1b1a1f',glove:'#17161a',boot:'#141317',rough:.5,metal:.15},
 hp:1290,spd:5.4,jump:20,accent:'#ff4fd0',rimI:1.6,weapon:'fists',light:{dmg:35,reach:86,s:5,r:10},heavy:{dmg:72,reach:112,s:14,r:25,pose:'kick'},
 fin:'hook',finName:'Star Hook',finClip:'Melee_Hook',special:'eyeshot',sname:'Eye Shot',ult:'eyebeam',uname:'STARLIGHT GAZE'},
{id:'pole',name:'Electric Pole',title:'The Live Wire',style:'A walking power line in heavy red armour, cracked and glowing from the charge inside. Slow and hard-hitting; for his super he opens both hands and the current pours out of his fingers.',
 body:'male',scale:1.14,mp:{skin:'m2',tone:'#201c1c',hood:1,as:'onyx'},hairColor:'#111111',skin:'#1a1718',stance:'Punch_Enter',stanceOnce:1,win:'Idle_FoldArms_Loop',
 suit:{pat:14,base:'#131214',sec:'#131214',trim:'#1b1a1c',glove:'#131214',boot:'#131214',rough:.62,metal:.1},
 hp:1110,spd:4.2,jump:16,accent:'#ff9a4a',rimI:2.5,weapon:'fists',light:{dmg:42,reach:80,s:6,r:11},heavy:{dmg:86,reach:114,s:15,r:25,pose:'swing',clip:'Sword_Attack'},
 fin:'hook',finName:'Breaker Hook',finClip:'Melee_Hook',special:'bolt',sname:'Spark Shot',ult:'fingers',uname:'HIGH VOLTAGE'}];
const SUPER_LINE={volkar:'The sky answers to me!',kade:'Target locked. Lance away!',ravenna:'Can you count my shadows?',bulwark:'The mountain moves!',
  ember:'Burn, little star!',onyx:'Core at full burn!',mayavi:'Mind the gap!',pandaman:'Get them, little ones!',clawman:'Every claw finds you!',lucy:'Every colour, all at once!',jamuni:'Every colour of pain!',kestrel:'Targets painted. Firing everything!',skein:'All tied up!',yellowman:'Three from each hand!',glint:'Look me in the eyes!',pole:'Danger! High voltage!'}; // Double Trouble uses the creator's recorded line; Prajwalas Chris and Odinson have no spoken line
const SPECIAL={charge:{s:12,a:10,r:25,pose:'jab',dash:1,dmg:62,reach:64,kb:13,stun:24,kd:1,clip:'Sword_Regular_B'},dash:{s:8,a:14,r:16,pose:'jab',dash:1,dmg:76,reach:60,kb:9,stun:22,clip:'Sword_Regular_B'},blink:{s:14,a:6,r:22,pose:'swing',dmg:55,reach:100,kb:9,stun:22,clip:'Sword_Regular_A'},leap:{s:10,a:2,r:36,pose:'swing',leap:1,clip:'NinjaJump_Start'}};
for(const c of ROSTER)c.mv={
  light:{kchain:'fheavy',s:c.light.s,a:4,r:c.light.r,dmg:c.light.dmg,reach:c.light.reach,kb:4,stun:16,pose:'jab',chain:'light2',name:'Jab',clip:'Punch_Jab'},
  light2:{kchain:'fheavy',s:6,a:4,r:11,dmg:Math.round(c.light.dmg*1.1),reach:c.light.reach+5,kb:5,stun:17,pose:'cross',chain:'light3',name:'Cross',clip:'Punch_Cross'},
  light3:{lunge:6,s:8,a:5,r:20,dmg:Math.round(c.light.dmg*1.4),reach:c.light.reach+15,kb:11,stun:26,pose:c.fin,name:c.finName,heavyish:1,clip:c.finClip},
  heavy:{s:c.heavy.s,a:5,r:c.heavy.r,dmg:c.heavy.dmg,reach:c.heavy.reach,kb:11,stun:24,pose:c.heavy.pose,name:'Heavy '+(c.weapon==='glaive'?'cleave':c.weapon==='whip'?'lash':'strike'),heavyish:1,clip:c.heavy.clip},
  fheavy:{kchain:'heavy',lunge:3,s:13,a:5,r:22,dmg:Math.round(64+(c.heavy.dmg-80)*.3),reach:110,kb:15,stun:26,pose:'round',name:'Roundhouse',heavyish:1},
  bheavy:{low:1,chain:'light',kchain:'fheavy',s:10,a:5,r:24,dmg:50,reach:80,kb:2,stun:34,pose:'upper',launch:15,name:'Launcher',heavyish:1},
  sweep:{low:1,s:9,a:5,r:22,dmg:42,reach:115,kb:3,stun:20,pose:'sweep',kd:1,name:'Slide Sweep',heavyish:1,clip:'Slide_Start'},
  throw:{s:6,a:3,r:28,dmg:72,reach:120,kb:6,stun:20,pose:'grab',throwIt:1,unb:1,kd:1,name:'Throw',heavyish:1,clip:'OverhandThrow'},
  roll:{s:2,a:0,r:24,roll:1,clip:'Roll',name:'Roll'},
  fdash:{s:1,a:0,r:14,fdash:1,clip:'Sprint_Loop',name:'Dash'},
  air:{s:7,a:6,r:8,dmg:42,reach:90,kb:6,stun:18,pose:'akick',air:1,name:'Flying Kick'},
  stomp:{s:6,a:14,r:12,dmg:58,reach:75,kb:8,stun:22,pose:'stomp',air:1,dive:1,name:'Dive Stomp',heavyish:1},
  special:{s:12,a:4,r:22,pose:'cast',clip:'Spell_Simple_Enter',...SPECIAL[c.special],sp:1,name:c.sname,heavyish:1}};
for(const c of ROSTER)for(const k in c.mv)c.mv[k].key=k;
// Motion-captured fighting clips (Mixamo) per move. Display only: the frame data above still decides every hit.
// Weapon users keep their weapon swings; everything thrown with fists or feet uses the fight capture.
const ARMED=c=>!['fists','palms','flame','silk','hex','shell'].includes(c.weapon);
for(const c of ROSTER){const m=c.mv,armed=ARMED(c);
  m.light.mx='jab';m.light2.mx='cross';
  if(!armed||!/^Sword/.test(c.finClip||''))m.light3.mx=c.fin==='upper'?'uppercut':'hook_rear';
  if(c.heavy.pose==='kick')m.heavy.mx='kick_high';else if(c.heavy.clip==='Melee_Hook')m.heavy.mx=c.weapon==='fists'?'hook':'hook_rear';else if(!armed&&/^Sword/.test(c.heavy.clip||''))m.heavy.mx='elbow';
  m.fheavy.mx='kick_round';m.bheavy.mx='uppercut';m.sweep.mx='sweep';m.throw.mx='throw';m.air.mx='kick_bicycle';
  if(!m.special.clip||m.special.clip==='Spell_Simple_Enter'){if(!['hammer','beacon','shock','leap'].includes(c.special))m.special.mx='cast'}}
const MX_WIN={jamuni:'win_flex',bulwark:'win_flex',brakka:'win_flex',dt:'win_flex',thunraz:'win_flex'};
// how high above the feet each kind of attack hits (sim pixels, before scale)
const HY={kick:95,round:118,upper:140,sweep:25,stomp:55,akick:95};
// seconds into each animation where the blow lands (measured offline from the clips)
const IMPACT={Punch_Jab:.2,Punch_Cross:.3,Melee_Hook:.267,Sword_Attack:.433,Sword_Regular_A:.233,Sword_Regular_B:.233,OverhandThrow:.367,Slide_Start:.267,Spell_Simple_Enter:.5};

//<pose>
// Procedural poses for moves the animation library has no clip for (kicks, uppercut, blocks).
// Each entry: the direction a bone points, in the model's own space (+Z forward, +Y up, -X = its right side).
const STANCE={Spine:[0,1,.12],RightUpLeg:[-.15,-1,.28],RightLeg:[-.08,-1,-.12],LeftUpLeg:[.15,-1,-.22],LeftLeg:[.08,-1,-.05]};
const GUARD={RightArm:[-.35,-.8,.45],RightForeArm:[-.15,.75,.65],LeftArm:[.35,-.8,.3],LeftForeArm:[.15,.8,.55]};
const mp=(...o)=>Object.assign({},...o);
const P3={
 walk:GUARD,
 block:{Spine:[0,1,.05],RightArm:[-.35,-.35,.85],RightForeArm:[.45,.85,.25],LeftArm:[.35,-.35,.85],LeftForeArm:[-.45,.85,.25]},
 jab0:GUARD,jab1:mp(GUARD,{Spine:[0,.95,.32],RightArm:[-.08,.05,1],RightForeArm:[-.03,.05,1]}),
 kick0:{Spine:[0,1,-.1],RightUpLeg:[-.1,-.2,1],RightLeg:[-.1,-.95,-.1],LeftUpLeg:[.12,-1,-.1],LeftLeg:[.08,-1,-.05]},
 kick1:{Spine:[0,.93,-.38],RightUpLeg:[-.1,.25,1],RightLeg:[-.1,.2,1],LeftUpLeg:[.12,-1,-.2],LeftLeg:[.08,-1,-.05]},
 swing0:mp(STANCE,{Spine:[0,.97,-.25],RightArm:[-.25,.9,-.35],RightForeArm:[-.1,.85,-.5],LeftArm:[.25,.9,-.3],LeftForeArm:[.1,.85,-.45]}),
 swing1:mp(STANCE,{Spine:[0,.8,.6],RightArm:[-.15,-.25,1],RightForeArm:[-.05,-.45,.9],LeftArm:[.15,-.25,1],LeftForeArm:[.05,-.45,.9],RightUpLeg:[-.15,-1,.45],RightLeg:[-.1,-1,-.1]}),
 cast0:{},cast1:{},cross0:{},cross1:{},grab0:{},grab1:{},
 hook0:mp(GUARD,{Spine:[.15,1,0],RightArm:[-.85,-.3,-.2],RightForeArm:[-.3,.1,.9]}),
 hook1:mp(GUARD,{Spine:[-.2,.95,.25],RightArm:[-.35,.15,.9],RightForeArm:[.75,.1,.6]}),
 upper0:mp(STANCE,GUARD,{Spine:[0,.9,.4],RightArm:[-.3,-.95,.1],RightForeArm:[-.15,-.4,.9],dy:-.14}),
 upper1:mp(STANCE,GUARD,{Spine:[0,1,-.1],RightArm:[-.15,.75,.6],RightForeArm:[-.05,1,.1],RightUpLeg:[-.12,-1,.05],LeftUpLeg:[.12,-1,-.05],dy:.05}),
 round0:{Spine:[.1,1,-.05],RightUpLeg:[-.45,-.4,.8],RightLeg:[-.3,-.9,-.2],LeftUpLeg:[.1,-1,-.05],LeftLeg:[.08,-1,-.05]},
 round1:{Spine:[.35,.9,-.25],RightUpLeg:[-.35,.45,.85],RightLeg:[-.25,.45,.9],LeftUpLeg:[.15,-1,-.1],LeftLeg:[.08,-1,-.05]},
 sweep0:{},sweep1:{},
 akick0:{RightUpLeg:[-.1,-.4,.9],RightLeg:[-.1,-.95,0],LeftUpLeg:[.12,-.6,.6],LeftLeg:[.1,-.8,-.5]},
 akick1:{Spine:[0,.95,-.3],RightUpLeg:[-.1,-.25,1],RightLeg:[-.1,-.2,1],LeftUpLeg:[.12,-.8,-.4],LeftLeg:[.1,-.5,-.85]},
 stomp0:{Spine:[0,1,-.2],RightArm:[-.4,.85,.1],RightForeArm:[-.2,1,.1],LeftArm:[.4,.85,.1],LeftForeArm:[.2,1,.1],RightUpLeg:[-.12,-.2,.95],RightLeg:[-.1,-.95,.1],LeftUpLeg:[.12,-.5,.8],LeftLeg:[.1,-.95,-.1]},
 stomp1:{Spine:[0,.9,.4],RightArm:[-.35,-.6,.7],LeftArm:[.35,-.6,.7],RightUpLeg:[-.12,-.85,.5],RightLeg:[-.1,-1,.2],LeftUpLeg:[.12,-.9,-.1],LeftLeg:[.1,-1,-.3]},
 round2:{Spine:[.1,1,-.05],RightUpLeg:[-.3,-.2,.9],RightLeg:[-.2,-.95,-.3],LeftUpLeg:[.12,-1,-.08],LeftLeg:[.08,-1,-.05]},
 kick2:{Spine:[0,1,-.12],RightUpLeg:[-.1,-.1,1],RightLeg:[-.1,-.95,-.25]},
 akick2:{RightUpLeg:[-.1,-.5,.85],RightLeg:[-.1,-.9,-.4],LeftUpLeg:[.12,-.7,.4],LeftLeg:[.1,-.8,-.5]},
 upper2:mp(GUARD,{Spine:[0,1,-.05],RightArm:[-.2,.3,.9],RightForeArm:[-.1,.9,.4]}),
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
 fists:mp(STANCE,{Spine:[0,1,-.18],Neck:[0,1,-.2],RightArm:[-.18,1,.1],RightForeArm:[-.03,1,.12],LeftArm:[.18,1,.1],LeftForeArm:[.03,1,.12]}),
 pound:mp(STANCE,{Spine:[0,.9,.4],Neck:[0,.85,.5],RightArm:[-.25,-.75,.6],RightForeArm:[-.05,-1,.2],LeftArm:[.25,-.75,.6],LeftForeArm:[.05,-1,.2],dy:-.1}),
 slam:mp(STANCE,{Spine:[0,.82,.55],RightArm:[-.15,-.3,1],RightForeArm:[-.05,-.6,.85],LeftArm:[.4,-.7,.3],LeftForeArm:[.2,-.6,.7],dy:-.08}),
 prismAim:mp(STANCE,{Spine:[.08,1,.06],Spine2:[.1,1,0],LeftArm:[.04,.02,1],LeftForeArm:[.0,.02,1],RightArm:[-.35,-.8,.45],RightForeArm:[-.15,.75,.65],dy:-.05}),
 choke:mp(STANCE,{Spine:[0,1,.1],RightArm:[-.1,.42,1],RightForeArm:[-.02,.5,1],LeftArm:[.4,-.85,-.1],LeftForeArm:[.2,-.5,.6]}),
 spread:mp(STANCE,{Spine:[0,1,-.12],Neck:[0,1,-.1],RightArm:[-1,.18,.2],RightForeArm:[-.8,.55,.35],LeftArm:[1,.18,.2],LeftForeArm:[.8,.55,.35]}),
 none:{}};
const CTRL=['Spine','Spine1','Spine2','Neck','RightArm','RightForeArm','LeftArm','LeftForeArm','RightUpLeg','RightLeg','LeftUpLeg','LeftLeg'];
const _mq=new THREE.Quaternion(),_pq=new THREE.Quaternion(),_wq=new THREE.Quaternion(),_dq=new THREE.Quaternion(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3();
// Bend bones toward a pose on top of the playing animation; w fades each bone's override in and out.
function applyPose(av,pose,k){
  av.model.getWorldQuaternion(_mq);
  for(const n of CTRL){const b=av.B[n],d=pose[n];let w=av.pw[n]||0;w+=((d?1:0)-w)*k;av.pw[n]=w;
    if(d){b.parent.getWorldQuaternion(_pq);_wq.copy(_pq).multiply(b.quaternion);
      _v1.copy(av.axis[n]).applyQuaternion(_wq);_v2.set(d[0],d[1],d[2]).normalize().applyQuaternion(_mq);
      _dq.setFromUnitVectors(_v1,_v2).multiply(_wq);(av.aim[n]||(av.aim[n]=new THREE.Quaternion())).copy(_pq.invert().multiply(_dq))}
    if(av.aim[n]&&w>.002)b.quaternion.slerp(av.aim[n],w)}}
//</pose>

// ================= renderer =================
THREE.ColorManagement.legacyMode=false; // treat hex colors as sRGB so the final gamma pass doesn't wash them out
const glc=$('gl'),hc=$('hud');let X=hc.getContext('2d'),HR=1; // HR: overlay pixels per game unit, sharper text on the higher quality levels
const renderer=new THREE.WebGLRenderer({canvas:glc,antialias:false,powerPreference:'high-performance'}); // the post chain smooths edges itself; laptops with two graphics chips should use the fast one
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(W,H,false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,W/H,.1,600);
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
  void main(){vec3 c=vec3(0.);float w=0.,m=0.;for(int i=0;i<4;i++){vec2 u=vUv+uPx*vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5);float b=blurAt(far(u));c+=min(texture2D(tDiffuse,u).rgb,vec3(6.))*(b+.0005);w+=b+.0005;m+=b;}gl_FragColor=vec4(c/w,m*.25);}`);
const dofBlur=screenPass({tDof:{value:null},uPx:{value:new THREE.Vector2()},uN:{value:12}},`uniform sampler2D tDof;uniform vec2 uPx;uniform int uN;varying vec2 vUv;
  void main(){vec4 c=texture2D(tDof,vUv);vec3 s=c.rgb*(c.a+.01);float w=c.a+.01;for(int i=0;i<22;i++){if(i>=uN)break;float r=sqrt((float(i)+.5)/float(uN)),a=float(i)*2.39996;vec4 q=texture2D(tDof,vUv+vec2(cos(a),sin(a))*r*uPx*max(c.a,.35));s+=q.rgb*q.a;w+=q.a;}gl_FragColor=vec4(s/w,c.a);}`);
// glow: shrink the bright parts step by step, then add the steps back together, which gives a tight core with a wide soft halo
const glowDown=screenPass({tIn:{value:null},uPx:{value:new THREE.Vector2()},uCut:{value:0}},`uniform sampler2D tIn;uniform vec2 uPx;uniform float uCut;varying vec2 vUv;
  vec3 S(float x,float y){return min(texture2D(tIn,vUv+uPx*vec2(x,y)).rgb,vec3(8.));}
  void main(){vec3 c=S(0.,0.)*.2+(S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.125+(S(-2.,0.)+S(2.,0.)+S(0.,-2.)+S(0.,2.))*.075;
   if(uCut>0.){float l=max(c.r,max(c.g,c.b)),k=clamp(l-uCut+.12,0.,.24);c*=max(k*k/.96,l-uCut)/max(l,.001);}gl_FragColor=vec4(c,1.);}`);
const glowUp=screenPass({tIn:{value:null},uPx:{value:new THREE.Vector2()},uK:{value:1}},`uniform sampler2D tIn;uniform vec2 uPx;uniform float uK;varying vec2 vUv;
  vec3 S(float x,float y){return texture2D(tIn,vUv+uPx*vec2(x,y)).rgb;}
  void main(){gl_FragColor=vec4((S(0.,0.)*4.+(S(-1.,0.)+S(1.,0.)+S(0.,-1.)+S(0.,1.))*2.+S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))/16.*uK,1.);}`,{blending:THREE.AdditiveBlending,transparent:true});
// final grade: to sRGB, a touch of contrast and saturation, vignette, and a flash used on big hits
const grade=screenPass({tDiffuse:uScene,tDepth:uDepth,uLens,uFocus,tAo:{value:null},tDof:{value:null},tGlow:{value:null},uAoFar:{value:1},uOn:{value:new THREE.Vector3(1,1,1)},uLook:{value:new THREE.Vector4(1,1.06,1,0)},uFlash:{value:0},uVig:{value:.9},uShock:{value:new THREE.Vector4()},uFx:{value:new THREE.Vector4()},uTime:{value:0},uPx:{value:new THREE.Vector2(1/W,1/H)}},
  // uShock: centre, radius, strength of an expanding pressure wave. uFx: colour fringing, radial blur, finisher grade, X-ray tint. uOn: contact shading, blur, glow. uLook: exposure, contrast, saturation, warmth
  `uniform sampler2D tDiffuse,tAo,tDof,tGlow;uniform float uFlash,uVig,uTime;uniform vec4 uShock,uFx,uLook;uniform vec2 uPx;uniform vec3 uOn;uniform float uAoFar;${DEPTH_GL}
  vec3 T0(vec2 u){return min(texture2D(tDiffuse,u).rgb,vec3(4.));}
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
   vec3 col=LinearTosRGB(vec4(c,1.)).rgb;col=(col-.5)*uLook.y+.5;float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,uLook.z);
   col+=mix(vec3(-.014,.0,.018),vec3(.018,.006,-.014),smoothstep(.15,.8,l))+vec3(1.,.15,-1.)*uLook.w*.05; // cool shadows, warm highlights
   float red=clamp((col.r-max(col.g,col.b))*3.2,0.,1.);col=mix(col,mix(vec3(l)*.62,col,.2+.8*red),uFx.z); // finishers drain everything but the blood
   vec2 d=vUv-.5;col*=1.-(uVig+uFx.z*.9)*dot(d,d)*.9;col+=(fract(sin(dot(vUv+fract(uTime),vec2(12.99,78.23)))*43758.5)-.5)*.018;
   if(uFx.w>0.)col+=vec3(.0,.05,.1)*uFx.w*(.5+.5*sin(vUv.y*900.))*.35;
   col=mix(col,vec3(1.),uFlash);gl_FragColor=vec4(col,1.);}`);
const post={enabled:true,needsSwap:false,setSize(){},render(r,_,src){const q=gfxQ(),U=grade.uniforms,w=src.width,h=src.height,run=(p,to,inp)=>{if(inp)p.uniforms.tIn.value=inp.texture;p.render(r,to)};
  uScene.value=src.texture;uDepth.value=src.depthTexture;uLens.value.set(Math.tan(camera.fov*PI/360)*camera.aspect,Math.tan(camera.fov*PI/360),camera.near,camera.far);
  U.uOn.value.set(q.ao?1:0,q.dof?uFocus.value.z:0,q.bloom?.55:0);
  if(q.ao){aoPass.uniforms.uPx.value.set(1/w,1/h);aoPass.uniforms.uN.value=q.ao;run(aoPass,aoA);aoBlur.uniforms.tAo.value=aoA.texture;aoBlur.uniforms.uDir.value.set(1/aoA.width,0);run(aoBlur,aoB);aoBlur.uniforms.tAo.value=aoB.texture;aoBlur.uniforms.uDir.value.set(0,1/aoA.height);run(aoBlur,aoA);U.tAo.value=aoA.texture}
  if(q.dof&&uFocus.value.z>0){dofPick.uniforms.uPx.value.set(1/w,1/h);run(dofPick,dofA);const R=3.4*uFocus.value.z;dofBlur.uniforms.tDof.value=dofA.texture;dofBlur.uniforms.uPx.value.set(R/640,R/360);dofBlur.uniforms.uN.value=q.dof;run(dofBlur,dofB);U.tDof.value=dofB.texture}
  if(q.bloom){const D=glowDown.uniforms,V=glowUp.uniforms;let from=src;for(const g of GLOW){D.uCut.value=from===src?.86:0;D.uPx.value.set(1/from.width,1/from.height);run(glowDown,g,from);from=g}
    for(let i=GLOW.length-1;i>0;i--){V.uPx.value.set(1/GLOW[i].width,1/GLOW[i].height);V.uK.value=.8;run(glowUp,GLOW[i-1],GLOW[i])}U.tGlow.value=GLOW[0].texture}
  grade.renderToScreen=true;grade.render(r,null)}};
composer.addPass(post);
// ================= graphics quality =================
// Display only, so players on different levels stay in sync online. Auto walks down GFX_STEPS until the game runs smoothly.
// ao and dof are how many samples the contact shading and the background blur take
const SURF={uSurf:{value:null},uDet:{value:0}}; // surface detail for bodies, props and arenas, see SURF_GL
const QUALITY={ultra:{msaa:4,shadow:4096,soft:1,bloom:1,ao:16,dof:22,parts:1,mirror:1,lights:1,det:1},high:{msaa:4,shadow:2048,soft:1,bloom:1,ao:10,dof:14,parts:1,mirror:1,lights:1,det:1},medium:{msaa:2,shadow:1024,soft:1,bloom:1,ao:6,dof:8,parts:.65,mirror:.5,lights:1,det:1},low:{msaa:0,shadow:1024,soft:0,bloom:0,ao:0,dof:0,parts:.35,mirror:0,lights:0,det:0}};
const GFX_STEPS=[['high',1.5],['high',1],['medium',1],['medium',.85],['low',.75],['low',.6],['ultra',2]],AUTO_LAST=5,GFX_FIXED={high:0,medium:2,low:4,ultra:6},GFX_RES={value:1};
const GPU=(()=>{try{const gl=renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch(e){return''}})();
const SOFT_GPU=/swiftshader|llvmpipe|softpipe|basic render|software/i.test(GPU);
const gfx={mode:'auto',step:SOFT_GPU?5:/intel|mali|adreno|powervr|radeon\(tm\) graphics|vega \d/i.test(GPU)?(/iris|arc/i.test(GPU)?3:4):1,floor:0,fps:0,was:0,fails:0,hits:3};
try{const m=localStorage.getItem('balayyawar.gfx');if(QUALITY[m])gfx.mode=m;else{const n=parseInt(localStorage.getItem('balayyawar.gfxStep'));if(n>=0&&n<=AUTO_LAST&&!SOFT_GPU)gfx.step=n}}catch(e){}
const gfxStep=()=>GFX_STEPS[gfx.mode==='auto'?gfx.step:GFX_FIXED[gfx.mode]],gfxQ=()=>QUALITY[gfxStep()[0]];
// everything in an arena that depends on the level; `full` also changes lights, which rebuilds shaders, so never during a fight
function stageGfx(g,full){const q=gfxQ();let n=0;g.traverse(o=>{const u=o.userData.u;
  if(o.isPointLight&&full)o.visible=!!q.lights||!n++;
  if(o.isDirectionalLight&&o.castShadow&&o.shadow.mapSize.x!==q.shadow){o.shadow.mapSize.set(q.shadow,q.shadow);o.shadow.map?.dispose();o.shadow.map=null}
  if(u?.uPt){const big=o.isPoints&&(u.base=u.base||[u.uPt.value,u.uOp.value])[0]>=200,k=big&&q.parts<.5?q.parts*.7:q.parts,c=o.geometry.attributes.position.count; // the huge soft smoke puffs cost the most: fewer and smaller, but a little denser
    o.geometry.setDrawRange(0,Math.ceil(c*k/2)*2);if(big){u.uPt.value=u.base[0]*(q.parts<.5?.75:1);u.uOp.value=u.base[1]*(q.parts<.5?1.7:1)}}
  if(o.getRenderTarget){o.visible=q.mirror>0;if(q.mirror)o.getRenderTarget().setSize(W*.6*q.mirror,H*.6*q.mirror);const f=o.parent.children.find(c=>c!==o&&c.material?.transparent);if(f){f.userData.op=f.userData.op??f.material.opacity;f.material.opacity=q.mirror?f.userData.op:1}}})}
function applyGfx(full){const[l,res]=gfxStep(),q=QUALITY[l],p=l==='ultra'?res:res>1?Math.max(1,Math.min(devicePixelRatio||1,res)):res,rt2=composer.renderTarget2;
  if(renderer.getPixelRatio()!==p||gfx.ms!==q.msaa){gfx.ms=rt2.samples=q.msaa;rt2.dispose();renderer.setPixelRatio(p);renderer.setSize(W,H,false);composer.setSize(W*p,H*p)}
  GFX_RES.value=Math.min(1,p);if(SURF.uSurf.value)SURF.uDet.value=q.det;HALF.forEach((t,i)=>{const d=i<4?2:2**(i-3);t.setSize(Math.ceil(W*p/d),Math.ceil(H*p/d))});grade.uniforms.uPx.value.set(1/W,1/H);
  {const r=l==='low'?1:Math.min(l==='medium'?1.25:l==='high'?1.5:2,Math.max(1,(hc.clientHeight||H)*(devicePixelRatio||1)/H));if(r!==HR){HR=r;hc.width=W*r;hc.height=H*r}}
  if(l==='low')Object.defineProperty(X,'shadowBlur',{configurable:true,get:()=>0,set(){}});else delete X.shadowBlur; // blurred 2D glows are slow on weak PCs
  document.body.classList.toggle('lowfx',l==='low');
  if(full){const ty=q.soft?THREE.PCFSoftShadowMap:THREE.BasicShadowMap;gfx.hits=q.lights?3:1;hitLights.forEach((h,i)=>h.visible=i<gfx.hits);
    if(renderer.shadowMap.type!==ty){renderer.shadowMap.type=ty;const mark=o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true};scene.traverse(mark)}}
  if(curStage>=0)stageGfx(STAGES[curStage].g,full);gfxLabel()}
function setGfx(mode){gfx.mode=mode;gfx.floor=gfx.fails=0;try{localStorage.setItem('balayyawar.gfx',mode)}catch(e){}applyGfx(true)}
const gfxMove=n=>{gfx.step=n;try{localStorage.setItem('balayyawar.gfxStep',n)}catch(e){}};
// behind the loading screen: time a few real frames and pick the level to start on
function gfxCalibrate(){if(gfx.mode!=='auto')return;const gl=renderer.getContext(),px=new Uint8Array(4),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  const cost=()=>{composer.render();composer.render();fin();const s=performance.now();for(let i=0;i<3;i++)composer.render();fin();return(performance.now()-s)/3};
  let c=cost();if(c<4&&gfx.step>Math.max(gfx.floor,(devicePixelRatio||1)>1?0:1)){gfxMove(gfx.step-1);applyGfx(true);cost()}
  else while(c>12&&gfx.step<AUTO_LAST){gfxMove(gfx.step+1);applyGfx(true);c=cost()}}
function gfxLabel(){document.querySelectorAll('.gfx').forEach(b=>{b.querySelectorAll('button').forEach(x=>{const on=x.dataset.g===gfx.mode;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on)});
  const chip=(GPU.match(/ANGLE \([^,]*, (?:ANGLE \w+ Renderer: )?([^,(]+(?:\([^)]*\)[^,(]*)*)/)||[,GPU])[1].replace(/ (Direct3D|OpenGL|Vulkan).*/,'').trim();
  b.querySelector('small').textContent=SOFT_GPU?'Your browser is not using your graphics chip, so the game will be slow. Turn on "graphics acceleration" (or "hardware acceleration") in the browser settings, then restart it.'
    :`${gfx.mode==='auto'?'Now on '+gfxStep()[0]+' · ':''}${gfx.fps?gfx.fps+' FPS · ':''}${chip||'unknown graphics chip'}${gfx.fps>=28&&gfx.fps<=31&&gfx.fails>1?' · Locked to 30? Turn off the browser\'s Energy Saver':''}`})}
document.querySelectorAll('.gfx button').forEach(b=>b.onclick=()=>setGfx(b.dataset.g));
// many small still parts that share a material become one mesh: far fewer draw calls, same picture
function mergeStatic(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),B=new Map(),M=new THREE.Matrix4(),N=new THREE.Matrix3(),v=new THREE.Vector3();
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||Array.isArray(o.material)||o.geometry.attributes.color)return;const k=o.material.uuid+o.castShadow+o.receiveShadow;(B.get(k)||B.set(k,[]).get(k)).push(o)});
  for(const L of B.values()){if(L.length<2)continue;const P=[],Q=[],U=[],I=[];
    for(const o of L){const a=o.geometry.attributes,b=P.length/3,ix=o.geometry.index;M.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(M);const flip=M.determinant()<0;
      for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(N).normalize();Q.push(v.x,v.y,v.z);U.push(a.uv?a.uv.getX(i):0,a.uv?a.uv.getY(i):0)}
      for(let i=0,n=ix?ix.count:a.position.count;i<n;i+=3){const t=[0,1,2].map(k=>b+(ix?ix.getX(i+k):i+k));I.push(t[0],flip?t[2]:t[1],flip?t[1]:t[2])}o.parent.remove(o)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
    const m=new THREE.Mesh(g,L[0].material);m.castShadow=L[0].castShadow;m.receiveShadow=L[0].receiveShadow;root.add(m)}
  return root}
const UP=new THREE.Vector3(0,1,0),BOX=new THREE.BoxGeometry(1,1,1),SPH=new THREE.SphereGeometry(1,24,16),DOD=new THREE.DodecahedronGeometry(1,0),CYL=new THREE.CylinderGeometry(1,1,1,16);
const ctex=(w,h,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
const glowTex=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,...o});
const emis=(color,i=2)=>new THREE.MeshStandardMaterial({color:0x000000,emissive:new THREE.Color(color),emissiveIntensity:i});
const spriteM=(color,op=1)=>new THREE.SpriteMaterial({map:glowTex,color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});

// ================= hero models =================
// CC0 superhero bodies (Quaternius) wearing a costume painted by a shader, plus hair, props and retargeted animations.
const BN={Hips:'pelvis',Spine:'spine_01',Spine1:'spine_02',Spine2:'spine_03',Neck:'neck_01',Head:'Head',RightArm:'upperarm_r',RightForeArm:'lowerarm_r',RightHand:'hand_r',LeftArm:'upperarm_l',LeftForeArm:'lowerarm_l',LeftHand:'hand_l',
  RightUpLeg:'thigh_r',RightLeg:'calf_r',RightFoot:'foot_r',LeftUpLeg:'thigh_l',LeftLeg:'calf_l',LeftFoot:'foot_l'};
const NEXT={Spine:'Spine1',Spine1:'Spine2',Spine2:'Neck',Neck:'Head',RightArm:'RightForeArm',RightForeArm:'RightHand',LeftArm:'LeftForeArm',LeftForeArm:'LeftHand',RightUpLeg:'RightLeg',RightLeg:'RightFoot',LeftUpLeg:'LeftLeg',LeftLeg:'LeftFoot'};
const BODYH={male:1.81,female:1.767};
const BUFS={};
const assetBuf=k=>BUFS[k]||(BUFS[k]=(()=>{const s=atob(window.ASSETS[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer})());
const loader=new THREE.GLTFLoader();
const loadModel=k=>new Promise((res,rej)=>loader.parse(assetBuf(k).slice(0),'',res,rej));
// turn the compact retargeted animation data into clips for one body
// adds the motion-capture clips, and for each strike finds its wind-up start, contact and settle times by tracking
// which hand or foot travels furthest from where it started (contact = furthest point)
const MX_FALL=new Set(['MX_knockdown','MX_ko','MX_getup','MX_launched']);const MX_AIR=new Set(['MX_kick_bicycle','MX_kick_hurricane','MX_launched']),MX_META={};
function withFight(clips,body,root){const F=window.FIGHT_ANIMS?.[body];if(!F)return clips;
  const data={fps:F.fps,clips:{}};for(const [k,c] of Object.entries(F.clips))data.clips[k]={...c,pel:c.pel.map((v,i)=>i%3===0?0:i%3===1?(MX_AIR.has(k)?0:v):(k==='MX_throw'?0:MX_FALL.has(k)?v:cl(v,-.1,.1)))}; // no sideways drift toward the camera; air clips take their arc from the game; the throw stays planted
  const mc=buildClips(data,root);Object.assign(clips,mc);
  const by={};root.traverse(o=>{if(o.isBone)by[o.name]=o});const ends=['hand_l','hand_r','foot_l','foot_r'].map(n=>by[n]),mixer=new THREE.AnimationMixer(root),v=new THREE.Vector3(),pv=new THREE.Vector3();
  for(const [k,clip] of Object.entries(mc)){if(MX_META[body+k])continue;const a=mixer.clipAction(clip);a.play();const n=Math.round(clip.duration*30)+1,tr=ends.map(()=>[]);
    for(let f=0;f<n;f++){mixer.setTime(f/30);root.updateMatrixWorld(true);by.pelvis.getWorldPosition(pv);ends.forEach((b,i)=>tr[i].push(b.getWorldPosition(v.clone()).sub(pv)))}
    let best=0,bi=0,bf=0;tr.forEach((t,i)=>t.forEach((p,f)=>{const d=p.distanceTo(t[0]);if(d>best){best=d;bi=i;bf=f}}));
    const T=tr[bi],q=best*.18;let s0=bf;while(s0>0&&T[s0].distanceTo(T[0])>q)s0--;let e=bf;while(e<n-1&&T[e].distanceTo(T[0])>q)e++;
    MX_META[body+k]={start:s0/30,imp:bf/30,end:Math.max(bf+3,e)/30};a.stop();mixer.uncacheAction(clip)}
  mixer.stopAllAction();mixer.uncacheRoot(root);return clips}
function buildClips(data,root){
  const by={};root.traverse(o=>{if(o.isBone)by[o.name]=o});const pel=by.pelvis;root.updateMatrixWorld(true);
  const pinv=new THREE.Matrix4().copy(pel.parent.matrixWorld).invert(),restW=pel.getWorldPosition(new THREE.Vector3()),clips={};
  for(const [name,c] of Object.entries(data.clips)){
    const times=Float32Array.from({length:c.n},(_,i)=>i/data.fps),tracks=[];
    c.bones.forEach((b,i)=>{if(!by[b])return;const s=atob(c.q[i]),u=new Uint8Array(s.length);for(let j=0;j<s.length;j++)u[j]=s.charCodeAt(j);
      tracks.push(new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,Float32Array.from(new Int16Array(u.buffer),v=>v/32767)))});
    const pv=new Float32Array(c.n*3),v=new THREE.Vector3();
    for(let f=0;f<c.n;f++){v.set(c.pel[f*3],c.pel[f*3+1],c.pel[f*3+2]).add(restW).applyMatrix4(pinv);pv.set([v.x,v.y,v.z],f*3)}
    tracks.push(new THREE.VectorKeyframeTrack('pelvis.position',times,pv));
    clips[name]=new THREE.AnimationClip(name,(c.n-1)/data.fps,tracks)}
  return clips}

// The costume: everything below the neck becomes a suit, coloured and patterned per hero, with glowing shard veins.
// Realism layers (no textures to download): micro surface detail and skin/cloth light response.
// Pores on skin and a fine weave on suits perturb the normal; both fade out with distance so they never shimmer.
// Surface detail from lib/surf.js: tiles of normal + height, laid on from three sides in the body's own space.
// Layers: 0 skin, 1 cloth, 2 leather, 3 metal, 4 folds, 5 chain mail, 6 rock, 7 tech mesh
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
 vec2 h=lift-vec2(dot(slope,dX),dot(slope,dY));return normalize(abs(d)*N-sign(d)*(h.x*r1+h.y*r2));}
`;
// the same for props and armour pieces: scale is read from the object, so a stretched box keeps an even grain
function grain(m,L,rep,k=.5,o={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,SURF);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGp,vGn;').replace('#include <begin_vertex>',`#include <begin_vertex>
${o.shoe?`float so=1.-smoothstep(.03,.036,position.y);transformed+=vec3(normal.x,normal.y*(1.-so)*.6,normal.z)*mix(.010*(1.-smoothstep(.10,.15,position.y))+.004,.014,so);`:''}${o.uv?`vGp=vec3(uv*vec2(${o.uv}),0.);vGn=vec3(0.,0.,1.);`:o.world?'vec4 gp=vec4(position,1.);vec3 gn=normal;\n#ifdef USE_INSTANCING\ngp=instanceMatrix*gp;gn=mat3(instanceMatrix)*gn;\n#endif\nvGp=(modelMatrix*gp).xyz;vGn=mat3(modelMatrix)*gn;':'vec3 gs=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vGp=position*gs;vGn=normal/gs;'}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGp,vGn;'+SURF_GL).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(uDet>0.){dX=dFdx(vGp);dY=dFdy(vGp);vec4 g=detail(vGp,normalize(vGn),${L.toFixed(1)},${rep.toFixed(2)});normal=bump(normal,g.xyz*${k.toFixed(2)},vec2(0.));roughnessFactor=clamp(roughnessFactor+(.5-g.w)*${(o.rough??.3).toFixed(2)},.05,1.);diffuseColor.rgb*=${(1-(o.cav??.35)).toFixed(2)}+${(o.cav??.35).toFixed(2)}*2.*g.w;}${o.hem?`{float e=min(min(vGp.x,${o.uv[0].toFixed(3)}-vGp.x),${o.uv[1].toFixed(3)}-vGp.y),h=1.-smoothstep(.022,.025,e);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${new THREE.Color(o.hem).toArray().map(c=>(c*.7).toFixed(3))}),h);metalnessFactor=h*.8;roughnessFactor=mix(roughnessFactor,.4,h);if(!gl_FrontFacing)diffuseColor.rgb*=.45;}`:''}${o.shoe?`{float so=1.-smoothstep(.034,.038,vGp.y);diffuseColor.rgb*=1.-.75*so;roughnessFactor=mix(roughnessFactor,.9,so);metalnessFactor*=1.-so;}`:''}`)};
  m.customProgramCacheKey=()=>['grain',L,rep,k,JSON.stringify(o)].join();return m}
const MICRO_FRAG=`
if(uDet>0.){dX=dFdx(vBind);dY=dFdy(vBind);vec3 bn=normalize(vBn);vec4 g;float k,low=1.-smoothstep(uNeck+.02,uNeck+.05,vBind.y);
 if(sMask<.5){g=detail(vBind,bn,0.,9.);k=.17+.1*low;roughnessFactor=clamp(roughnessFactor+(.5-g.w)*.3,.2,1.);diffuseColor.rgb*=.9+.2*g.w;}
 else if(sMetal>.6){g=detail(vBind,bn,uLay.x>4.5&&uLay.x<5.5&&sLea<.5&&sMetal<.88?5.:3.,3.2);k=.55;roughnessFactor=clamp(sRough+(.6-g.w)*.35,.12,1.);diffuseColor.rgb*=.72+.36*g.w;}
 else if(sLea>.5){g=detail(vBind,bn,2.,4.5);k=.9;roughnessFactor=clamp(sRough+(.5-g.w)*.5,.2,1.);diffuseColor.rgb*=.65+.7*g.w;}
 else{float L=uLay.x>4.5&&uLay.x<5.5?2.:uLay.x;g=detail(vBind,bn,L,uLay.y);k=uLay.z;roughnessFactor=clamp(sRough+(.5-g.w)*.3,.15,1.);diffuseColor.rgb*=.76+.46*g.w;}
 g.xyz*=k*(1.-bloodM*.6);if(uLay.w>0.&&sMask>.5&&sMetal<.6&&sLea<.5){vec4 f=detail(vBind+.13,bn,4.,1.5);g.xyz+=f.xyz*uLay.w;diffuseColor.rgb*=1.-uLay.w*.35+uLay.w*.6*f.w;}
 float h=lift(vBind)+.0012*sMetal*sMask;vec2 lf=vec2(dFdx(h),dFdy(h));float e=length(lf);lf*=min(1.,.0011/max(e,1e-6));
 normal=bump(normal,g.xyz,lf);diffuseColor.rgb*=1.-.45*smoothstep(.0002,.0011,e);
}else
{vec3 q=vBind*720.;float fw=clamp(1.-length(fwidth(q))*.35,0.,1.);
 vec3 pore=vec3(sin(q.x*1.7+sin(q.y*2.3)),sin(q.y*1.9+sin(q.z*1.3)),sin(q.z*2.1+sin(q.x*1.1)));
 float wv=sin(q.x*2.6+q.z*1.4)*sin(q.y*2.6);vec3 weave=vec3(wv,-wv,wv*.5);
 normal=normalize(normal+(pore*.018*(1.-sMask)+weave*.04*sMask*(1.-sMetal))*fw*fw);}
`;
// Skin glows warm where light grazes it (light scattering under the skin) and keeps a little warmth in shadow;
// cloth gets a soft sheen at grazing angles, metal suits less of it.
const SKIN_FRAG=`
{float fres=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);float skin=1.-sMask;
 totalEmissiveRadiance+=skin*diffuseColor.rgb*(uSss*fres*.22+uSss*vec3(.9,1.2,1.35)*.03);
 totalEmissiveRadiance+=sMask*sCol*fres*.22*(1.-sMetal*.8);}
`;
// where costume pieces start and end, and how far they stand off the body (metres): boots, gloves, belt, bracers. The vertices move by it and the edges catch light by it
const LIFT_GL=`
uniform float uNeck,uShoulder,uElbow,uWrist,uWaist,uChest,uAnkle,uArmY,uPat,uBt;uniform vec4 uWear,uLay;uniform vec2 uBr;varying vec3 vBind,vBn;
float lift(vec3 b){float ax=abs(b.x),y=b.y,arm=step(uShoulder,ax),leg=1.-step(uWaist,y);
 float h=uWear.x*leg*(1.-smoothstep(uAnkle+uBt-.007,uAnkle+uBt,y))*(1.+.45*smoothstep(uAnkle+uBt-.035,uAnkle+uBt-.028,y));
 h=max(h,uWear.y*arm*smoothstep(uWrist-.045,uWrist-.037,ax)*(1.-.6*smoothstep(uWrist,uWrist+.05,ax)));
 h=max(h,uWear.z*(1.-arm)*(1.-smoothstep(.041,.047,abs(y-uWaist-.035))));
 return max(h,uWear.w*arm*smoothstep(uBr.x,uBr.x+.007,ax)*(1.-smoothstep(uBr.y-.007,uBr.y,ax)));}
`;
const SUIT_FRAG=`
uniform vec3 uSuit,uSec,uTrim,uGlow,uGlove,uBoot,uSkin,uSss;
uniform float uTime,uGlowK,uRough,uMetal;
varying vec4 vFace;varying float vDip;uniform vec3 uTone,uLip,uLid,uHairC;uniform float uRecol,uLipK,uLidK,uStub,uHood,uShoe;
// skin photo times a tint, or fully recoloured for the green and purple giants; then lips, eyelids, blush and stubble
vec3 skinTone(vec3 t){float l=dot(t,vec3(.3,.6,.1)),red=clamp((t.r-t.g)*2.2-.25,0.,1.);vec3 c=mix(t*uTone,uTone*(.12+l*1.7)*mix(vec3(1.),vec3(1.25,.7,.78),red*.5),uRecol);
 c=mix(c,uLip*(.35+l*1.5),vFace.x*uLipK);c=mix(c,c*uLid,vFace.y*uLidK);c=mix(c,c*vec3(1.12,.72,.7),vFace.w*uLipK*.45);return mix(c,uHairC*.6+c*.12,vFace.z*uStub);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float line(float d,float w){return 1.-smoothstep(w*.5,w,abs(d));}
float sMask,gMask,sRough,sMetal,tieM,skG,sLea;vec3 sCol;
void suit(){
 vec3 b=vBind;float ax=abs(b.x),y=b.y;tieM=0.;skG=0.;
 float head=step(uNeck,y)*(1.-step(uShoulder*.9,ax));
 sMask=1.-head;
 float glove=smoothstep(uWrist-.045,uWrist-.035,ax);
 float boot=1.-smoothstep(uAnkle+uBt-.005,uAnkle+uBt+.005,y);
 float legs=1.-step(uWaist+.02,y);
 float arm=step(uShoulder,ax);
 vec3 c=uSuit;float r=uRough,m=uMetal;gMask=0.;
 float fab=n3(b*90.);
 if(uPat<.5){ // armour: dark suit, gold plated shoulders, bracers and chest bands
  float torso=step(uWaist,y)*(1.-arm);
  c=mix(c,uSuit*1.25,torso*.5);
  float band=line(fract((y-uWaist)/.07)-.5,.05)*torso*step(y,uChest+.06);c=mix(c,uSec,band*.9);m=mix(m,.95,band);r=mix(r,.25,band);
  float bracer=step(uElbow+.05,ax)*(1.-glove);c=mix(c,uSec,bracer);m=mix(m,.95,bracer);r=mix(r,.25,bracer);
  float pauld=arm*(1.-step(uShoulder+.1,ax))*step(uArmY-.03,y);c=mix(c,uSec,pauld);m=mix(m,.95,pauld);r=mix(r,.25,pauld);
  c=mix(c,uSuit*.6,legs*(1.-boot));
  float knee=line(y-(uAnkle+.42),.04)*legs;c=mix(c,uSec,knee*.8);m=mix(m,.9,knee*.8);
  gMask=line(fract(y*9.+n3(b*6.)*1.5)-.5,.035)*arm*(1.-glove)*.35; // faint lightning veins on the arms
 }else if(uPat<1.5){ // tech: white plates, dark side panels, glowing circuit lines
  float side=smoothstep(.12,.14,ax)*step(uWaist,y)*(1.-arm);
  float outer=smoothstep(.15,.17,ax)*legs;
  float under=arm*step(y,uArmY-.015);
  c=mix(c,uSec,max(max(side,outer),under));m=mix(m,.6,max(side,outer));
  float seams=line(fract(y/.11)-.5,.03)*(1.-arm)*step(uWaist,y)*step(y,uChest+.05);c=mix(c,uSuit*.8,seams);
  gMask=max(line(ax-.115,.012)*legs,line(y-(uArmY+.035),.012)*arm*(1.-glove));
  gMask=max(gMask,line(ax-.12,.01)*step(uWaist,y)*step(y,uChest+.1)*(1.-arm));
 }else if(uPat<2.5){ // shadow: near-black cloth, layered panels, violet veins that crawl
  float n=n3(b*7.+vec3(0,uTime*.15,0));
  c=mix(uSuit,uSec,smoothstep(.45,.7,n3(b*3.))*.6);r=mix(r,.35,smoothstep(.5,.8,n));
  gMask=line(n-.5,.04)*(.6+.4*sin(uTime*2.+y*10.));
  c=mix(c,uSec*1.6,line(ax-.1,.02)*step(uWaist,y)*(1.-arm)); // sash
 }else if(uPat<3.5){ // stone: rock plating with molten cracks
  float n=n3(b*11.),n2=n3(b*25.);
  c=mix(uSuit,uSec,smoothstep(.3,.7,n))*(.8+.35*n2);r=.95;m=.05;
  gMask=line(n-.5,.035)*(.7+.3*sin(uTime*1.5+n2*6.));
 }else if(uPat>13.5){ // Electric Pole: ribbed black rubber between the armour plates
  float rib=abs(fract((arm>.5?ax:y+b.z*.18)/.017)-.5)*2.;c=uSuit*(.35+1.1*smoothstep(.1,.75,rib));r=mix(.85,.5,rib);
 }else if(uPat>12.5){ // Glint: black scale armour, a pink star on the chest with a seam running down from it, white side stripes edged in pink
  float torso=step(uWaist,y)*(1.-arm);vec2 q=legs>.5?vec2(ax-.105,b.z+.012):vec2(b.x,b.z);
  vec2 uv=vec2(atan(q.x,q.y)*(legs>.5?7.:12.),y/.0125);uv.x+=.5*mod(floor(uv.y),2.);vec2 fr=abs(fract(uv)-.5)*2.;float aa=length(fwidth(uv)),fade=clamp(1.4-aa*1.1,0.,1.);
  float gap=max(smoothstep(.8,.97,fr.x),smoothstep(.72,.97,fr.y))*fade*(1.-arm);c=uSuit*(1.25-.95*gap)*(.9+.2*n3(b*30.));r=mix(.42,.8,gap);
  float fz=step(0.,b.z)*torso;vec2 e=vec2(ax/.062,abs(y-(uChest-.012))/.1);float st=sqrt(e.x)+sqrt(e.y);
  float ow=fz*(1.-smoothstep(1.08,1.12,st))*smoothstep(1.,1.03,st),in_=fz*(1.-smoothstep(.9,.93,st));c=mix(c,uSec,ow);
  float yb=uWaist+.19,seam=fz*line(b.x,.0042)*step(y,uChest-.1)*step(uWaist+.05,y);seam=max(seam,fz*line(y-yb+ax*.75,.0055)*step(ax,.075));
  gMask=max(in_*.62,seam*.8);
  float sd=abs(b.z+.02),out_=legs*step(.115,ax)*step(uAnkle+.21,y),wd=.012+.02*smoothstep(uAnkle+.35,uWaist-.05,y);
  c=mix(c,uSec,out_*(1.-smoothstep(wd-.003,wd,sd)));gMask=max(gMask,out_*line(sd-wd-.003,.005)*.8);
 }else if(uPat>11.5){ // showman's gown: dark green silk to the ankles, a darker front panel painted with gold firework bursts, wide dark cuffs
  float fold=sin(b.x*60.+n3(b*7.)*3.)*.5+.5;c=uSuit*(.75+.4*fold*(legs+arm*.5)+.12*n3(b*25.));
  float pw=.052+legs*(uWaist-y)*.1,panel=(1.-arm)*step(ax,pw)*step(0.,b.z+.02);c=mix(c,uSec*(.85+.25*fold),panel);r=mix(r,.35,panel);
  float edge=(1.-arm)*line(ax-pw,.008)*step(0.,b.z+.02);c=mix(c,uTrim,edge);m=mix(m,.9,edge);
  vec2 q=vec2(b.x,(fract(y/.17)-.5)*.17);float d=length(q);
  float burst=panel*(step(.01,d)*step(d,.042)*line(fract(atan(q.x,q.y)*1.2732)-.5,.2)+(1.-smoothstep(.005,.009,d)));c=mix(c,vec3(1.,.82,.3),burst);gMask=burst*.8;
  float fleck=(1.-panel)*step(.9,n3(b*55.))*step(.6,n3(b*13.));c=mix(c,uTrim,fleck);gMask=max(gMask,fleck*.5);
  float cuffB=arm*step(uWrist-.15,ax)*(1.-glove);c=mix(c,uSec,cuffB);float hemL=line(y-(uAnkle+.19),.014)*legs;c=mix(c,uTrim,hemL);m=mix(m,.9,hemL);
 }else if(uPat>10.5){ // guardian: matte charcoal armour, teal side panels, marigold shoulder caps, collar and knee guards, brass gauntlets, lighthouse emblem
  float torso=step(uWaist,y)*(1.-arm),front=step(0.,b.z)*(1.-arm);vec3 mg=vec3(1.,.6,.06);
  c=uSuit*(.9+.2*n3(b*40.));
  float side=smoothstep(.1,.118,ax+sin(y*38.)*.008)*torso*step(y,uChest+.1),outer=smoothstep(.125,.145,ax)*legs*(1.-boot),under=arm*step(y,uArmY-.012)*(1.-step(uElbow,ax));
  float tp=max(max(side,outer),under);c=mix(c,uSec,tp);r=mix(r,.5,tp);
  float plate=line(fract(y/.085)-.5,.02)*torso*(1.-side)*step(y,uChest-.03);c=mix(c,uSuit*.5,plate);
  float cap=arm*(1.-step(uShoulder+.11,ax))*step(uArmY-.02,y),knee=legs*step(0.,b.z)*(1.-smoothstep(.05,.07,abs(y-(uAnkle+.43)))),col=(1.-arm)*line(y-uNeck,.03);
  float mk=max(max(cap,knee),col);c=mix(c,mg,mk);r=mix(r,.4,mk);m=mix(m,.3,mk);
  float gaunt=arm*step(uElbow+.04,ax);c=mix(c,uGlove*(.75+.35*step(.5,fract(ax*42.))),gaunt);m=mix(m,.95,gaunt);r=mix(r,.3,gaunt);
  vec2 q=vec2(b.x,y-(uChest+.03));float qa=abs(q.x);
  float tower=step(qa,.011+(.03-q.y)*.13)*step(-.055,q.y)*step(q.y,.03),lamp=step(qa,.017)*step(.03,q.y)*step(q.y,.05),roof=step(qa,(.07-q.y)*.9)*step(.05,q.y)*step(q.y,.07);
  float beam=step(.022,qa)*step(qa,.09)*step(abs(q.y-.04-(qa-.022)*.2),.004+(qa-.022)*.2);
  c=mix(c,uTrim,front*max(tower,roof));m=mix(m,.9,front*max(tower,roof));gMask=front*(lamp*1.3+beam+tower*.3);
 }else if(uPat>9.5){ // field coat: grey leather to the knee, open at the front over a dark undershirt, orange quilted lapels, brass bracers
  float front=step(0.,b.z)*(1.-arm),wv=.05+max(0.,y-uWaist)*.11,open=front*step(ax,wv)*step(uWaist-.45,y);
  float knee=uAnkle+.42;c=uSuit*(.82+.28*n3(b*22.));r=.78;m=.05;
  c=mix(c,vec3(.035,.035,.04)*(.8+.4*n3(b*70.)),open*step(uWaist-.02,y));
  c=mix(c,vec3(.03,.03,.033),legs*max(open*(1.-step(uWaist-.02,y)),1.-step(knee,y)));
  float lap=front*step(uChest-.14,y)*step(y,uNeck+.02)*step(wv,ax)*step(ax,wv+.055);
  float quilt=.72+.28*step(.5,fract((b.x+y)*38.))*step(.5,fract((b.x-y)*38.));c=mix(c,uSec*quilt,lap);r=mix(r,.65,lap);
  float hem=line(y-knee,.012)*legs+line(ax-(uWrist-.04),.008)*arm;c=mix(c,uSuit*.6,hem);
  float br=arm*step(uWrist-.14,ax)*step(ax,uWrist-.045);c=mix(c,uTrim*(.8+.3*line(fract(ax*90.)-.5,.12)),br);m=mix(m,.9,br);r=mix(r,.3,br);
  float pocket=step(0.,b.z)*legs*step(knee+.12,y)*step(y,uWaist-.12)*step(.1,ax)*line(y-(uWaist-.12),.01);c=mix(c,uSuit*.6,pocket);
 }else if(uPat>8.5){ // silk: black bodysuit and hood, yellow diagonal bands, glowing silk seams
  float torso=step(uWaist,y)*(1.-arm)*(1.-head);
  float band=step(.62,fract((y+ax*.8)*5.))*(torso+legs*.6);c=mix(uSuit,uSec,band);r=mix(r,.3,band);
  gMask=max(line(ax-.07,.006)*legs,line(y-uArmY,.006)*arm*(1.-glove))*.9;
 }else if(uPat>7.5){ // brute: ragged leather shorts, rope belt, bare everywhere else
  c=uSuit*(.75+.35*n3(b*30.));r=.95;m=.02;
 }else if(uPat>6.5){ // viking: leather, chainmail over the chest, fur at the shoulders, wrapped trousers
  float torso=step(uWaist,y)*(1.-arm);c=uSuit*(.85+.25*n3(b*18.));
  float ring=smoothstep(.18,.32,abs(fract(b.x*70.+step(.5,fract(y*70.))*.5)-.5)+abs(fract(y*70.)-.5)*.6);
  float mail=torso*step(y,uChest+.02);c=mix(c,uSec*(.6+.5*ring),mail);m=mix(m,.85,mail);r=mix(r,.35,mail);
  float fur=torso*smoothstep(uNeck-.09,uNeck-.05,y);c=mix(c,vec3(.42,.33,.24)*(.6+.7*n3(b*140.)),fur);r=mix(r,1.,fur);m=mix(m,0.,fur);
  float wrap=legs*(1.-boot)*line(fract((y+ax*.8)*16.)-.5,.08)*step(y,uAnkle+.4);c=mix(c,vec3(.55,.47,.36),wrap);
  float bracer=arm*step(uElbow+.03,ax);c=mix(c,uGlove*1.3,bracer);
  gMask=line(fract(y*5.+b.x*3.)-.5,.02)*bracer*.6; // faint runes on the bracers
 }else if(uPat>5.5){ // ascetic: saffron dhoti with folds, tiger-stripe sash
  float fold=sin(b.x*85.+n3(b*9.)*4.)*.5+.5;c=uSuit*(.82+.22*fold);r=.8;m=.02;
  float sash=step(uWaist-.04,y)*step(y,uWaist+.07);float tiger=step(.55,fract((b.x+b.z)*26.+sin(y*60.)*.25));
  c=mix(c,mix(vec3(.95,.55,.12),uSec,tiger),sash);
 }else if(uPat>4.5){ // suit: charcoal jacket, white shirt and tie, rolled sleeves, pinstripes
  float pin=line(fract(b.x*38.)-.5,.08)*.18;c=uSuit*(1.+pin);r=.6;m=.05;
  float front=step(0.,b.z)*(1.-arm),vw=clamp((y-(uChest-.13))*.55,0.,.085);
  float shirt=front*step(uChest-.13,y)*step(y,uNeck)*step(ax,vw)+front*step(uWaist+.05,y)*step(y,uChest-.12)*step(ax,.045);
  c=mix(c,vec3(.93,.94,.96),shirt);r=mix(r,.7,shirt);
  float tie=front*step(uWaist+.12,y)*step(y,uNeck-.01)*step(ax,.017+(uNeck-y)*.02);tieM=tie;c=mix(c,uSec,tie);r=mix(r,.35,tie);m=mix(m,.2,tie);
  float lapel=front*line(ax-vw,.012)*step(uChest-.13,y);c=mix(c,uSuit*1.6,lapel);
  float cuff=arm*line(ax-(uElbow+.035),.035);c=mix(c,vec3(.92,.93,.95),cuff);
  gMask=front*(1.-smoothstep(.006,.012,length(vec2(b.x+.1,y-(uChest+.09)))))*1.5; // steel shard lapel pin
 }else{ // flame: crimson suit, gold trim, fire climbing from boots and gloves
  float fl=n3(vec3(b.x*14.,y*7.-uTime*1.6,b.z*14.));
  float heat=clamp(1.-(y-uAnkle)/.55,0.,1.)*legs+glove*.8;
  c=mix(c,mix(uGlow,uSec,.4),smoothstep(.35,.8,fl*heat+heat*.4));
  gMask=smoothstep(.5,.9,fl*heat+heat*.3)*(1.-boot*.7);
  float trimL=line(ax-.13,.012)*step(uWaist,y)*(1.-arm);c=mix(c,uSec,trimL);m=mix(m,.9,trimL);
 }
 c*=.9+.12*fab;
 c=mix(c,uGlove,glove);r=mix(r,.5,glove);m=mix(m,uMetal,glove);
 c=mix(c,uBoot,boot);r=mix(r,.35,boot);m=mix(m,.3,boot);
 float belt=line(y-(uWaist+.035),.05);c=mix(c,uTrim,belt);m=mix(m,.9,belt);r=mix(r,.25,belt);
 float collar=line(y-(uNeck-.02),.025)*(1.-arm)*step(uPat,4.5)*(1.-step(6.5,uPat));c=mix(c,uTrim,collar);m=mix(m,.9,collar);
 float cuff=line(ax-(uWrist-.05),.02)+line(y-(uAnkle+uBt+.005),.02)*legs;c=mix(c,uTrim,clamp(cuff,0.,1.));m=mix(m,.9,clamp(cuff,0.,1.)*step(uPat,4.5));sLea=max(glove*step(.002,uWear.y),boot);
 // shard emblem: a glowing diamond on the chest
 float em=abs(b.x)/.045+abs(y-(uChest+.07))/.075;float emb=(1.-smoothstep(.9,1.,em))*step(.0,b.z)*(1.-arm)*step(uPat,4.5)*(1.-step(6.5,uPat));
 c=mix(c,uTrim,emb);gMask=max(gMask,emb*(1.-smoothstep(.55,.75,em)));
 gMask=max(gMask,line(em-1.,.12)*step(0.,b.z)*(1.-arm)*.6*step(uPat,4.5)*(1.-step(6.5,uPat)));
 if(uWear.y<.001&&uPat>11.5&&uPat<12.5)sMask*=1.-glove;
 if(uHood>.5)sMask=1.;
 else if(uPat>12.5){float nl=uNeck-.02-.016*smoothstep(.0,.08,b.z);sMask=max(arm,1.-smoothstep(nl-.002,nl,y)); // round neckline, white knuckle guards, pink wrist line
  float kn=arm*step(uWrist+.068,ax)*step(ax,uWrist+.092);c=mix(c,uSec,kn);c=mix(c,vec3(.01),arm*line(ax-uWrist-.08,.003));gMask=max(gMask,arm*line(ax-uWrist+.006,.006)*.8);
  if((ax>uShoulder+.03&&ax<uWrist-.075)||(ax<=uShoulder+.03&&y>uWaist+.13&&y<uNeck-.03&&(b.z<0.||ax>.078+.024*smoothstep(uWaist+.1,uNeck-.02,y))))discard;} // hidden under the jacket
 else if(uPat>9.5){} // coat and guardian suits: face and hands stay bare
 else if(uPat>8.5)sMask=1.; // full hood: the face is covered too
 else if(uPat>7.5){float hem=uAnkle+.4+n3(b*60.)*.05,keep=max(glove*step(.02,distance(uGlove,uSkin)),boot*step(.02,distance(uBoot,uSkin)));sMask*=1.-max(step(uWaist+.07,y),1.-step(hem,y))*(1.-keep);}
 else if(uPat>6.5)sMask*=1.-arm*(1.-step(uElbow+.03,ax)); // bare upper arms
 else if(uPat>5.5){float bare=max(step(uWaist+.07,y),1.-step(uAnkle+.03,y));sMask*=1.-bare;
   skG=bare*(1.-head)*line(fract(y*7.+sin(b.x*11.)*.2)-.5,.05)*step(uAnkle+.2,y);} // bare skin with glowing rune lines
 else if(uPat>4.5)sMask*=1.-step(uWaist+.07,y)*(1.-tieM); // shirtless above the belt, apart from the loose tie
 sCol=c;sRough=r;sMetal=m;gMask*=sMask;
}`;
// per pattern: boot height, [boots, gloves, belt, bracers] thickness, bracer from/to (measured from elbow and wrist), [detail layer, repeats per metre, strength, folds]
const WEAR=[[.29,[.013,.006,.012,.01],[.05,-.045],[2,5,.7,0]],[.29,[.013,.006,.009,0],[0,0],[7,5,.55,0]],[.31,[.012,.005,.008,0],[0,0],[2,6,.75,0]],[.26,[.014,.008,.012,0],[0,0],[6,2.2,1,0]],[.31,[.012,.005,.009,0],[0,0],[7,6,.5,0]],
  [.02,[0,0,.007,0],[0,0],[1,5,.5,.5]],[.155,[0,0,.012,0],[0,0],[1,4,.55,.7]],[.27,[.016,.007,.014,.011],[.03,-.045],[5,3,.8,.4]],[.155,[0,0,.012,0],[0,0],[2,4,.9,.35]],[.29,[.011,.005,.008,0],[0,0],[7,7,.5,0]],
  [.24,[.014,.006,.012,.011],[null,-.045,-.14],[2,3.5,.8,.35]],[.29,[.014,.007,.012,.009],[null,-.045,-.15],[7,4.5,.6,0]],[.16,[.012,0,.012,.014],[null,-.04,-.15],[1,4,.45,.6]],[.155,[0,0,0,0],[0,0],[2,6,.5,0]],[.155,[0,0,0,0],[0,0],[7,6,.3,0]]];
const wearOf=(ch,v)=>{const[bt,w,br,l]=WEAR[ch.suit.pat],el=Math.abs(v('lowerarm_r').x),wr=Math.abs(v('hand_r').x),far=(a,b)=>{const p=new THREE.Color(a),q=new THREE.Color(b);return Math.hypot(p.r-q.r,p.g-q.g,p.b-q.b)>.16},skin=ch.suit.pat===8&&!far(ch.suit.boot,ch.suit.glove)&&!far(ch.suit.glove,ch.skin);
  return{uBt:bt,uWear:new THREE.Vector4(skin?0:w[0],far(ch.suit.glove,ch.skin)&&!skin?w[1]:0,w[2],w[3]),uBr:new THREE.Vector2(br[0]===null?wr+br[2]:el+br[0],wr+br[1]),uLay:new THREE.Vector4(...l)}};
function suitMaterial(src,ch,av,bones){
  const m=src,M=ch.mp,lin=c=>new THREE.Color(c).convertSRGBToLinear(),s=ch.suit,v=n=>bones[n].getWorldPosition(new THREE.Vector3());
  const U={uSuit:new THREE.Color(s.base),uSec:new THREE.Color(s.sec),uTrim:new THREE.Color(s.trim),uGlow:new THREE.Color(ch.accent),uGlove:new THREE.Color(s.glove),uBoot:new THREE.Color(s.boot),uSkin:new THREE.Color(ch.skin),uSss:ch.sss?new THREE.Color(ch.sss):new THREE.Color(1,.38,.28),
    uNeck:v('upperarm_r').y+(ch.body==='male'?.075:.07),uTone:lin(M.tone||'#fff'),uRecol:M.recol?1:0,uLip:lin(M.lip||'#b0606a'),uLipK:M.lip?.75:0,uLid:lin(M.lid||'#8a6a70'),uLidK:M.lip?.8:0,uHairC:lin(M.brow||ch.hairColor),uStub:Math.max(M.stub||0,M.beard?.92:0),uHood:M.hood?1:0,uShoe:bones.pelvis&&mpCh(ch).parts.includes('clothes:shoes03')?1:0,uShoulder:Math.abs(v('upperarm_r').x),uElbow:Math.abs(v('lowerarm_r').x),uWrist:Math.abs(v('hand_r').x),uWaist:v('pelvis').y-.03,uChest:v('upperarm_r').y-(ch.body==='male'?.145:.127),uAnkle:v('foot_r').y,uArmY:v('upperarm_r').y,
    uPat:s.pat,uTime:0,uGlowK:1,uRough:s.rough,uMetal:s.metal,uBlood:0,...wearOf(ch,v)};
  for(const k in U)U[k]={value:U[k]};av.suitU=U;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,SURF);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aBind;attribute vec4 aFace;attribute float aDip;varying float vDip;varying vec4 vFace;'+LIFT_GL).replace('#include <begin_vertex>','#include <begin_vertex>\nvBind=aBind;vBn=normal;vFace=aFace;vDip=aDip;transformed+=normal*lift(aBind);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uBlood;float bloodM=0.;\n'+SURF_GL+LIFT_GL+SUIT_FRAG)
      .replace('#include <map_fragment>','#include <map_fragment>\nif(uShoe>.5&&vBind.y<uAnkle+.035)discard;suit();diffuseColor.rgb=mix(skinTone(diffuseColor.rgb),sCol,sMask);if(vBind.y<uNeck)diffuseColor.rgb*=1.-vDip*.5;else if(sMask<.5)diffuseColor.rgb=vDip>.55?diffuseColor.rgb*vec3(.1,.05,.05):mix(diffuseColor.rgb,uHairC*.5+diffuseColor.rgb*.18,vDip*1.5);if(uBlood>.01){float bn=n3(vBind*11.)*.55+n3(vBind*37.)*.3+n3(vec3(vBind.x*60.,vBind.y*7.,vBind.z*60.))*.15+.07*smoothstep(uWaist,uNeck+.1,vBind.y),th=.86-uBlood*.25;bloodM=smoothstep(th,th+.03,bn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.003,.005),bloodM*.92);}')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,sRough,sMask),.2,bloodM);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,sMetal,sMask)*(1.-bloodM);')
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nvec3 baseN=normal;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,baseN,sMask*.35));'+MICRO_FRAG)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uGlow*(gMask*2.2+skG*1.6)*uGlowK;'+SKIN_FRAG)};
  m.customProgramCacheKey=()=>'suit';return m}
// ----- Lucy: the creator's own sculpted model and materials (lib/lucy.js), fitted onto the female skeleton.
// Her parts were posed into the skeleton's rest pose offline; geometry, shading and textures follow her viewer page.
const LUCY={},LUCY_CAST=new Set(['skin','suit','jacket','coat','boots','handL','handR','gauntlet','panels']),CLAW_CAST=new Set(['skin','suit','boots','greaves','gauntlet','fistL','fistR','blaze']);
const LSPEC=`
vec3 spectrum(float h){ // 0 red .. 1 violet
  h=clamp(h,0.,1.)*6.; vec3 c=vec3(1.,.045,.09);
  c=mix(c,vec3(1.,.26,.02),smoothstep(0.,1.,h)); c=mix(c,vec3(1.,.70,.03),smoothstep(1.,2.,h)); c=mix(c,vec3(.07,.80,.20),smoothstep(2.,3.,h));
  c=mix(c,vec3(.02,.62,.92),smoothstep(3.,4.,h)); c=mix(c,vec3(.06,.17,1.),smoothstep(4.,5.,h)); return mix(c,vec3(.47,.08,1.),smoothstep(5.,6.,h)); }`;
function lucyTex(){if(LUCY.tex)return LUCY.tex;
  const paint=(w,h,draw,repeat,srgb)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);
    if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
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
  const vertexPatch=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux; attribute vec3 tag; varying vec2 vAux; varying vec3 vTag,vRest,vRestN; uniform float uBlink; uniform vec3 hO,hX,hY,hZ;'+LIVE)
    .replace('#include <begin_vertex>',`vec3 q0=position*100.;
#ifdef LID
      { vec3 h=q0-hO; h=vec3(dot(h,hX),dot(h,hY),dot(h,hZ))/${HS}; float sd=h.x<0.?-1.:1.; vec3 e=vec3(h.x*sd,h.y,h.z)-vec3(3.18,-.25,5.92); float r=length(e), s=(e.x+1.62)/3.42;
        if(r<2.75&&e.z>0.&&s>0.&&s<1.2){ float a=atan(e.y,e.z), k=pow(max(0.,4.*s*(1.-s)),.6), w=LID; if(w<.5) w=smoothstep(.02,.2,a)*(1.-smoothstep(.42,1.05,a))*smoothstep(2.75,2.2,r); else w=step(-.27+.46*s-.02,e.y);
          a-=uBlink*w*k*.66; float l=length(e.yz); e.y=sin(a)*l; e.z=cos(a)*l; h=(e+vec3(3.18,-.25,5.92))*vec3(sd,1.,1.)*${HS}; q0=hO+hX*h.x+hY*h.y+hZ*h.z; } }
#endif
      vec3 transformed=live(q0,aux.y)*.01; vAux=aux; vTag=tag; vRest=position*100.; vRestN=normal;`)};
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
          vec3 a=dFdx(-vViewPosition*100.),b=dFdy(-vViewPosition*100.),r1=cross(b,normal),r2=cross(normal,a); float dt=dot(a,r1)*faceDirection; vec3 g=sign(dt)*(dFdx(k)*r1+dFdy(k)*r2)*.013; normal=normalize(abs(dt)*normal-g); roughnessFactor*=.90+.20*k; }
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
  const RED='#1350c0',IVORY='#e4d6c2',pearl={color:'#f4ece4',roughness:.24,clearcoat:1,clearcoatRoughness:.12,iridescence:1,iridescenceIOR:1.7,iridescenceThicknessRange:[160,420],envMapIntensity:.95},copper={color:'#d98a5c',metalness:1,roughness:.27,envMapIntensity:1.35};
  return{
    skin:material('SKIN',{color:'#efc3a4',roughness:.52,envMapIntensity:.7},{lid:0}),brow:material('',{color:'#8a6036',roughness:.8}),lash:material('',{color:'#140a08',roughness:.55},{lid:1}),
    cap:material('HAIR',{roughness:.6,envMapIntensity:.45}),hair:material('HAIR',{roughness:.56,envMapIntensity:.5}),
    suit:material('CLOTH',{color:'#0b2a7c',roughness:.6}),panels:material('CLOTH',{color:RED,roughness:.52}),jacket:material('CLOTH',{color:RED,roughness:.52}),flap:material('CLOTH',{color:RED,roughness:.52}),collar:material('CLOTH',{color:RED,roughness:.52}),
    under:material('',{color:IVORY,roughness:.46}),cord:material('CLOTH',{color:'#0f3a9c',roughness:.5}),piping:material('',{color:IVORY,roughness:.4}),legpipe:material('',{color:IVORY,roughness:.4}),lining:material('CLOTH',{color:IVORY,roughness:.5}),strip:material('TAGGED',{roughness:.3}),
    belt:material('',{color:'#11213a',roughness:.42}),belttrim:material('',copper),buckle:material('',pearl,{physical:1}),pauldron:material('',pearl,{physical:1}),rings1:material('',copper),rings2:material('',copper),rings3:material('',copper),
    boots:material('',{color:IVORY,roughness:.4}),soles:material('',{color:'#0a1f5b',roughness:.5}),boottrim:material('',copper),handL:material('CLOTH',{color:'#10349a',roughness:.5}),handR:material('CLOTH',{color:'#10349a',roughness:.5}),
    gauntlet:material('',{color:IVORY,roughness:.38}),cuff:material('',{color:IVORY,roughness:.38}),handplate:material('',{color:IVORY,roughness:.38}),palmlens:material('',{...pearl,emissive:'#bfe6ff',emissiveIntensity:0},{physical:1}),
    coat:material('CLOTH',{color:'#1146b5',roughness:.56}),coatin:material('CLOTH',{color:IVORY,roughness:.52})}}
// her scene: the female skeleton with its main joints moved onto Lucy's, her parts skinned to it, and her eyes on the head bone
async function lucyModel(){
  const gl=await loadModel('female'),scn=gl.scene,M=window.LUCY.meta,geo=await lucyGeo();scn.updateMatrixWorld(true);
  const drop=[];scn.traverse(o=>{if(o.isMesh)drop.push(o)});for(const o of drop)o.parent.remove(o);
  const bones={};scn.traverse(o=>{if(o.isBone)bones[o.name]=o});
  for(const n of M.bones){const b=bones[n];b.parent.updateMatrixWorld(true);b.position.copy(b.parent.worldToLocal(new THREE.Vector3(...M.heads[n])));b.updateMatrixWorld(true)}
  scn.updateMatrixWorld(true);
  const v3=a=>new THREE.Vector3(...a),cm=a=>v3(a).multiplyScalar(100);
  const u={uTime:{value:0},uGlow:{value:0},uBlink:{value:0},uGlowK:{value:1},hO:{value:cm(M.head.o)},hX:{value:v3(M.head.x)},hY:{value:v3(M.head.y)},hZ:{value:v3(M.head.z)}},flash=new THREE.Color(0,0,0);
  const look=lucyLook(u,flash),skel=new THREE.Skeleton(M.bones.map(n=>bones[n]));
  for(const p of window.LUCY.parts){const m=new THREE.SkinnedMesh(geo[p.name],look[p.name]);m.name='lucy_'+p.name;m.receiveShadow=true;m.castShadow=LUCY_CAST.has(p.name);m.frustumCulled=false;scn.add(m);m.bind(skel,m.matrixWorld)}
  const T=lucyTex(),R=.0172*1.065,rest=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(M.head.x),v3(M.head.y),v3(M.head.z)));
  for(const e of M.eyes){const g=new THREE.SphereGeometry(R,48,32),a=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<a.count;i++){const z=a.getZ(i)/R,x=a.getX(i)/R,y=a.getY(i)/R;uv.setXY(i,z>0?x*.5+.5:.02,z>0?y*.5+.5:.5);const k=Math.max(0,1-Math.hypot(x,y)/.6)*(z>0?.045:0);a.setXYZ(i,a.getX(i)*(1+k),a.getY(i)*(1+k),a.getZ(i)*(1+k))}
    g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:T.eyeTex,roughness:.32,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.55}));m.position.copy(v3(e));m.quaternion.copy(rest);scn.add(m);bones.Head.attach(m)}
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:T.glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));glow.position.copy(v3(M.palm)).addScaledVector(v3(M.palmN),.022);glow.scale.setScalar(.0001);scn.add(glow);bones.hand_l.attach(glow);
  gl.lucy={u,flash,look,glow,blink:2.4};return gl}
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
const _fq=new THREE.Quaternion(),_fz=new THREE.Quaternion(),ZAX=new THREE.Vector3(0,0,1);
// per frame: time, blink, glow with the meter, and the field forming at her palm, flying, then shattering
function lucyTick(f,av,t){const L=av.lucy,e=av.extra,u=L.u,s=t/60,fp=game?.proj?.find(p=>p.o===f&&p.kind==='field');
  u.uTime.value=s;const want=f.state==='ult'||fp?1:f.meter>=100?.55:0;u.uGlow.value+=(want-u.uGlow.value)*.08;L.look.palmlens.emissiveIntensity=u.uGlow.value*1.1;
  const b=s-L.blink;u.uBlink.value=b>0?Math.max(0,1-Math.abs(b-.085)/.085)**.7:0;if(b>.2)L.blink=s+2+((t*7919)%36)/10;
  const gs=.13*u.uGlow.value*(1+.07*Math.sin(s*5));L.glow.scale.setScalar(Math.max(.0001,gs));
  const F=e.field;if(!F)return;const U=F.userData.u,sc=av.ch.scale,Rd=.7*sc;U.uTime.value=s;if(!F.parent)scene.add(F);
  const form=f.state==='ult'&&f.ch.ult==='field'&&(!fp||fp.delay>0);
  if(form||fp){const d=fp?.dir||f.dir,cen=_hp;
    if(fp&&fp.delay<=0){cen.set(wx(fp.x),wy(fp.y),0);F.userData.spin=(F.userData.spin||0)+.05*d;F.userData.k=0}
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
  const paint=(w,h,draw,repeat,srgb)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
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
  const vertexPatch=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux; attribute vec3 tag; varying vec2 vAux; varying vec3 vTag,vRest,vRestN; uniform float uBlink; uniform vec3 hO,hX,hY,hZ;'+BODY)
    .replace('#include <begin_vertex>',`vec3 q0=position*100.;
#ifdef LID
      { vec3 h=q0-hO; h=vec3(dot(h,hX),dot(h,hY),dot(h,hZ))/${HS}; float sd=h.x<0.?-1.:1.; vec3 e=vec3(h.x*sd,h.y,h.z)-vec3(3.3,-.1,6.05); float r=length(e), s=(e.x+1.5)/3.1;
        if(r<2.5&&e.z>0.&&s>0.&&s<1.){ float a=atan(e.y,e.z), k=pow(max(0.,4.*s*(1.-s)),.6), w=smoothstep(.0,.16,a)*(1.-smoothstep(.36,.95,a))*smoothstep(2.5,1.95,r); a-=uBlink*w*k*.62; float l=length(e.yz); e.y=sin(a)*l; e.z=cos(a)*l; h=(e+vec3(3.3,-.1,6.05))*vec3(sd,1.,1.)*${HS}; q0=hO+hX*h.x+hY*h.y+hZ*h.z; } }
#endif
      vec3 transformed=live(q0,aux.y)*.01; vAux=aux; vTag=tag; vRest=position*100.; vRestN=normal;`)};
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
          vec3 a=dFdx(-vViewPosition*100.),b=dFdy(-vViewPosition*100.),r1=cross(b,normal),r2=cross(normal,a); float dt=dot(a,r1)*faceDirection; vec3 g=sign(dt)*(dFdx(k)*r1+dFdy(k)*r2)*.020; normal=normalize(abs(dt)*normal-g); roughnessFactor*=.88+.24*k; diffuseColor.rgb*=.93+.14*k; }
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
  const ORANGE='#f97a0a',CREAM='#e8dac4',lacquer={color:'#141317',roughness:.36,clearcoat:.8,clearcoatRoughness:.22,envMapIntensity:1.0},steel={color:'#b9bec8',metalness:1,roughness:.3,envMapIntensity:1.2},line={color:'#0b2233',emissive:'#2aa8ff',emissiveIntensity:1.5,roughness:.4},fur=c=>({color:c,roughness:.62,envMapIntensity:.45,alphaToCoverage:true,side:2});
  return{
    skin:material('SKIN',{color:'#d9a47c',roughness:.54,envMapIntensity:.65},{def:'LID'}),beard:material('',{color:'#1b110d',roughness:.66}),beardfur:material('FUR',fur('#20140f')),brow:material('',{color:'#1b110d',roughness:.75}),scalp:material('',{color:'#120d0c',roughness:.6}),hair:material('FUR',{...fur('#130e0c'),envMapIntensity:.3}),
    ears:material('',{color:'#141216',roughness:.62,envMapIntensity:.7}),earin:material('',{color:'#8d7763',roughness:.85}),earfur:material('FUR',{...fur('#c9b596'),roughness:.85,envMapIntensity:.3}),mantle:material('FUR',{...fur('#0d0b0e'),envMapIntensity:.22},{def:'EMBER'}),
    suit:material('CLOTH',{color:ORANGE,roughness:.50},{def:'MUSCLE'}),blaze:material('CLOTH',{color:CREAM,roughness:.52},{def:'MUSCLE'}),cord:material('',{color:'#121014',roughness:.5},{def:'MUSCLE'}),flank:material('CLOTH',{color:'#19171c',roughness:.5},{def:'MUSCLE'}),
    belt:material('',{color:'#1a1417',roughness:.45}),belttrim:material('',steel),buckle:material('',{color:'#eadfca',roughness:.3}),gem:material('',{...line,emissiveIntensity:1.2},{def:'LINE'}),gauntlet:material('',lacquer,{physical:1}),ember1:material('',line,{def:'LINE'}),ember2:material('',line,{def:'LINE'}),
    fistL:material('CLOTH',{color:'#17151a',roughness:.5}),fistR:material('CLOTH',{color:'#17151a',roughness:.5}),knuckL:material('',lacquer,{physical:1}),knuckR:material('',lacquer,{physical:1}),boots:material('',{color:'#161418',roughness:.42,envMapIntensity:.9}),greaves:material('',{...lacquer,roughness:.46,clearcoat:.35,clearcoatRoughness:.34},{physical:1}),talons:material('',{color:'#e9dcc4',roughness:.28}),soles:material('',{color:'#0c0b0d',roughness:.7})}}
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
  const gl=await loadModel('male'),scn=gl.scene,M=window.CLAWMAN.meta,geo=await lucyGeo('CLAWMAN');scn.updateMatrixWorld(true);
  const drop=[];scn.traverse(o=>{if(o.isMesh)drop.push(o)});for(const o of drop)o.parent.remove(o);
  const bones={};scn.traverse(o=>{if(o.isBone)bones[o.name]=o});
  for(const n of M.bones){const b=bones[n];b.parent.updateMatrixWorld(true);b.position.copy(b.parent.worldToLocal(new THREE.Vector3(...M.heads[n])));b.updateMatrixWorld(true)}
  scn.updateMatrixWorld(true);
  const v3=a=>new THREE.Vector3(...a),cm=a=>v3(a).multiplyScalar(100);
  const u={uTime:{value:0},uGlow:{value:0},uBlink:{value:0},uGlowK:{value:1},uSlit:{value:.2},hO:{value:cm(M.head.o)},hX:{value:v3(M.head.x)},hY:{value:v3(M.head.y)},hZ:{value:v3(M.head.z)}},flash=new THREE.Color(0,0,0);
  const look=clawLook(u,flash),skel=new THREE.Skeleton(M.bones.map(n=>bones[n]));
  for(const p of window.CLAWMAN.parts){const m=new THREE.SkinnedMesh(geo[p.name],look[p.name]);m.name='claw_'+p.name;m.receiveShadow=true;m.castShadow=CLAW_CAST.has(p.name);m.frustumCulled=false;scn.add(m);m.bind(skel,m.matrixWorld)}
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
  gl.hero={u,flash,look,blades,fly,blink:2.2,kind:'claw'};return gl}
// per frame: glow with the meter, blinking, slit pupils widen in the super, blades rise while he gathers them and regrow after a throw;
// thrown claws are drawn where the game's claw projectiles fly
function clawTick(f,av,t){const H=av.hero,u=H.u,s=t/60,mine=game?.proj?.filter(p=>p.o===f&&p.kind==='claw')||[];
  u.uTime.value=s;const want=f.state==='ult'||mine.length?1:f.meter>=100?.55:0;u.uGlow.value+=(want-u.uGlow.value)*.08;u.uSlit.value+=((f.state==='ult'?.55:.2)-u.uSlit.value)*.1;
  const b=s-H.blink;u.uBlink.value=b>0?Math.max(0,1-Math.abs(b-.085)/.085)**.7:0;if(b>.2)H.blink=s+2+((t*7919)%36)/10;
  const raise=f.state==='ult'?1:f.meter>=100?.35:0,launched=mine.filter(p=>p.delay<=0).length;
  H.blades.forEach((B,i)=>{const gone=f.state==='ult'&&i<launched*1.0;B.grow+=((gone?0:raise)-B.grow)*(gone?.5:.12);const mm=B.mat.userData;mm.uGrow.value=B.grow;mm.uHeat.value=u.uGlow.value*1.2;B.m.visible=B.grow>.01});
  const F=H.fly;if(!F[0].parent)F.forEach(m=>scene.add(m));while(F.length<mine.length){const m=new THREE.Mesh(clawGeo(),clawMat(u.uTime));m.matrixAutoUpdate=false;m.frustumCulled=false;m.castShadow=true;m.material.userData.uGrow.value=1;m.material.userData.uHeat.value=1.5;scene.add(m);F.push(m)}
  F.forEach((m,i)=>{const p=mine[i];m.visible=!!p&&p.delay<=0;if(!m.visible)return;const L=(p.big?.72:.56)*av.ch.scale,d=Math.sign(p.vx)||p.dir||1;
    _hp.set(wx(p.x),wy(p.y),.05);_ep.set(p.vx||d,-(p.vy||0),0).normalize();setClaw(m,_hp.clone().addScaledVector(_ep,-L*.5),_ep,UP,L,t*.8*d)})}
// ----- Pandaman: the creator's own model (lib/pandaman.js), fitted onto the male skeleton; materials, cape and cat eyes follow his viewer page
const PANDA={},PANDA_CAST=new Set(['skin','arms','suit','boots','greaves','gauntlet','fistL','fistR','cape']);
function pandaTex(){if(PANDA.tex)return PANDA.tex;
  const clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp,smooth=THREE.MathUtils.smoothstep;
  const paint=(w,h,draw,repeat,srgb)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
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
  const vertexPatch=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux; attribute vec3 tag; varying vec2 vAux; varying vec3 vTag,vRest,vRestN; uniform float uBlink; uniform vec3 hO,hX,hY,hZ;'+LIVE)
    .replace('#include <begin_vertex>',`vec3 q0=position*100.;
#ifdef LID
      { vec3 h=q0-hO; h=vec3(dot(h,hX),dot(h,hY),dot(h,hZ))/${HS}; float sd=h.x<0.?-1.:1.; vec3 e=vec3(h.x*sd,h.y,h.z)-vec3(3.3,-.1,6.05); float r=length(e), s=(e.x+1.5)/3.1;
        if(r<2.5&&e.z>0.&&s>0.&&s<1.){ float a=atan(e.y,e.z), k=pow(max(0.,4.*s*(1.-s)),.6), w=smoothstep(.0,.16,a)*(1.-smoothstep(.36,.95,a))*smoothstep(2.5,1.95,r); a-=uBlink*w*k*.62; float l=length(e.yz); e.y=sin(a)*l; e.z=cos(a)*l; h=(e+vec3(3.3,-.1,6.05))*vec3(sd,1.,1.)*${HS}; q0=hO+hX*h.x+hY*h.y+hZ*h.z; } }
#endif
      vec3 transformed=live(q0,aux.y)*.01; vAux=aux; vTag=tag; vRest=position*100.; vRestN=normal;`)};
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
          vec3 g=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2); normal=normalize(abs(dt)*normal-g); }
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
  const gold={color:'#e8b04a',metalness:1,roughness:.24,envMapIntensity:1.25},brown=c=>({color:c,roughness:.46,envMapIntensity:.8}),fur=c=>({color:c,roughness:.62,envMapIntensity:.4,alphaToCoverage:true,side:2}),skin={color:'#c8997a',roughness:.50,envMapIntensity:.62,clearcoat:.10,clearcoatRoughness:.34};
  // the cape: black wool outside, dark satin lining inside, stitched hem; uWrap sweeps it round to his front for the super
  const cape=new THREE.MeshPhysicalMaterial({color:lin('#0a0a0a'),roughness:.80,side:2,envMapIntensity:.15,sheen:.6,sheenColor:new THREE.Color(.034,.031,.029),sheenRoughness:.40});cape.emissive=flash;
  cape.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u,{uTex:{value:T.weaveTex},uGrain:{value:T.grainTex}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aux; attribute vec3 tag; varying vec2 vAo,vC; uniform float uWrap;'+LIVE+`
vec3 sway(vec3 p,vec3 n,vec2 c){ float k=c.y*c.y, a=uTime*1.15; vec2 d=n.xz*(sin(c.x*9.+a-c.y*4.5)*1.5+sin(c.x*17.-a*1.6+c.y*7.)*.7)*k; p.xz+=d; p.x+=sin(a*.6-c.y*2.)*1.6*k; return live(p,0.); }
vec3 wrap(vec3 p){ float t=uWrap, s=sin(3.1416*t); p.x*=1.+.75*s; p.z=mix(p.z,-p.z+10.,t)+s*14.; return p; }`)
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal.x,normal.y,mix(normal.z,-normal.z,uWrap));\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(tangent.xyz);\n#endif')
      .replace('#include <begin_vertex>','vec3 transformed=wrap(sway(position*100.,normal,tag.xy))*.01; vAo=aux; vC=tag.xy;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vAo,vC; uniform sampler2D uTex,uGrain; float bk;').replace('#include <color_fragment>',`
      vec2 cu=vec2(vC.x*mix(.55,2.2,vC.y),vC.y*1.75); bk=texture2D(uTex,cu*26.).r; float mo=texture2D(uGrain,cu*1.3).r, inside=gl_FrontFacing?0.:1., ed=min(min(vC.x,1.-vC.x)*mix(60.,215.,vC.y),(1.-vC.y)*172.), hem=smoothstep(.10,.0,abs(ed-2.6))+smoothstep(.10,.0,abs(ed-3.1)); diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.5*bk)*(.85+.3*mo),vec3(.012,.011,.011),inside); diffuseColor.rgb*=1.-.45*hem;`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.44,inside);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{ vec3 a=dFdx(-vViewPosition*100.),b=dFdy(-vViewPosition*100.),r1=cross(b,normal),r2=cross(normal,a); float dt=dot(a,r1)*faceDirection,hh=bk*mix(.022,.006,inside)-.03*hem; vec3 g=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2); normal=normalize(abs(dt)*normal-g); }')
      .replace('#include <aomap_fragment>','float ao=saturate(pow(max(gl_FrontFacing?vAo.x:vAo.y,0.),.85)*1.2); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao; float dk=mix(.42,1.,smoothstep(0.,.5,ao)); reflectedLight.directDiffuse*=dk; reflectedLight.directSpecular*=dk;\n#ifdef USE_SHEEN\n sheenSpecular*=ao;\n#endif')};
  cape.customProgramCacheKey=()=>'pandacape';
  return{
    skin:material('SKIN',skin,{physical:1,def:['FACE','LID']}),arms:material('SKIN',skin,{physical:1}),mask:material('LEATHER',{color:'#121012',roughness:.50,envMapIntensity:.8},{def:['FINE']}),
    scalp:material('',{color:'#100b09',roughness:.78,envMapIntensity:.5}),hair:material('FUR',fur('#130d0a')),ears:material('',{color:'#17120f',roughness:.72,envMapIntensity:.6}),earin:material('',{color:'#8d7763',roughness:.85}),earfur:material('FUR',{...fur('#b9a385'),roughness:.85,envMapIntensity:.3}),collar:material('FUR',fur('#2c1d13')),
    suit:material('SUIT',{color:'#868c94',roughness:.66,envMapIntensity:.62,sheen:.5,sheenColor:new THREE.Color(.50,.54,.60),sheenRoughness:.55},{physical:1}),piping:material('METAL',gold),badge:material('METAL',{...gold,roughness:.20}),enamel:material('',{color:'#030303',roughness:.70,envMapIntensity:.12}),
    belt:material('LEATHER',brown('#4a2c1b')),belttrim:material('METAL',gold),buckle:material('METAL',gold),gauntlet:material('LEATHER',brown('#573521')),ring1:material('METAL',gold),fistL:material('LEATHER',brown('#2e1c13')),fistR:material('LEATHER',brown('#2e1c13')),knuckL:material('LEATHER',brown('#573521')),knuckR:material('LEATHER',brown('#573521')),
    boots:material('LEATHER',brown('#36211a')),greaves:material('LEATHER',brown('#573521')),soles:material('LEATHER',{color:'#120d0b',roughness:.75}),ring2:material('METAL',gold),clasp:material('METAL',gold),cape}}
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
  const gl=await loadModel('male'),scn=gl.scene,M=window.PANDAMAN.meta,geo=await lucyGeo('PANDAMAN');scn.updateMatrixWorld(true);
  const drop=[];scn.traverse(o=>{if(o.isMesh)drop.push(o)});for(const o of drop)o.parent.remove(o);
  const bones={};scn.traverse(o=>{if(o.isBone)bones[o.name]=o});
  for(const n of M.bones){const b=bones[n];b.parent.updateMatrixWorld(true);b.position.copy(b.parent.worldToLocal(new THREE.Vector3(...M.heads[n])));b.updateMatrixWorld(true)}
  scn.updateMatrixWorld(true);
  const v3=a=>new THREE.Vector3(...a),cm=a=>v3(a).multiplyScalar(100);
  const u={uTime:{value:0},uGlow:{value:0},uBlink:{value:0},uGlowK:{value:1},uWrap:{value:0},hO:{value:cm(M.head.o)},hX:{value:v3(M.head.x)},hY:{value:v3(M.head.y)},hZ:{value:v3(M.head.z)}},flash=new THREE.Color(0,0,0);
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
  gl.hero={u,flash,look,fly,blink:2.2,kind:'panda'};return gl}
// per frame: blinking; the cape sweeps to his front during the super; pandas run and pounce where the game's panda projectiles are
function pandaTick(f,av,t){const H=av.hero,u=H.u,s=t/60,mine=game?.proj?.filter(p=>p.o===f&&p.kind==='panda')||[];
  u.uTime.value=s;const b=s-H.blink;u.uBlink.value=b>0?Math.max(0,1-Math.abs(b-.085)/.085)**.7:0;if(b>.2)H.blink=s+2+((t*7919)%36)/10;
  const wrapOn=f.state==='ult'&&f.ch.ult==='pandas'||mine.some(p=>p.ult&&p.delay>0);u.uWrap.value+=((wrapOn?1:0)-u.uWrap.value)*(wrapOn?.14:.06);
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
  const J=YMAN.J,DEG=PI/180,V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),at=n=>V3(...J[n]),{hexTex,grainTex}=yellowTex(),lin=c=>new THREE.Color(c).convertSRGBToLinear(),FRONT=V3(0,0,1);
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
  const vertexPatch = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; attribute vec3 tag; varying vec2 vAux; varying vec3 vTag,vRest,vRestN;').replace('#include <begin_vertex>', 'vec3 transformed=position; vAux=aux; vTag=tag; vRest=position; vRestN=normal;'); };
  const TRI = (tex, s) => `(texture2D(${tex},vRest.zy*${s}).r*w.x+texture2D(${tex},vRest.xz*${s}).r*w.y+texture2D(${tex},vRest.xy*${s}).r*w.z)`;
  const PAINT = {
    SUIT: `suit(vRest,vTag.x,yel,whi,wire);`,
    MASK: `{ vec3 h=(vRest-${G3(HEAD)})/1.09; vec3 q=vec3(abs(h.x)-6.95,h.y+.9,h.z+1.5); float r=length(q.yz), pad=step(-.2,q.x)*step(r,3.1); yel=1.; float top=fill(abs(h.x)-(1.15+.05*max(0.,h.y)))*step(.8,h.y+max(0.,-h.z)*2.); yel*=1.-top; whi=line(abs(h.x)-(1.75+.05*max(0.,h.y)),.24)*step(.8,h.y+max(0.,-h.z)*2.); 
        { float az=atan(abs(h.x),h.z+1.5)*9.; float sl=1e3; for(int i=0;i<3;i++){ float k=float(i); vec2 a=vec2(6.1+1.15*k,-8.3+.62*k); sl=min(sl,sg(vec2(az,h.y),a,a+vec2(1.25,2.5-.35*k))); } yel*=1.-fill(sl-.24); }
        if(pad>.5){ yel=fill(r-2.45)*(1.-fill(r-1.75)); yel=max(yel,0.); whi=0.; wire=line(r-1.25,.17); } }`,
    GLOVE: `{ vec3 m=vec3(abs(vRest.x),vRest.yz)-W0; float t=dot(m,${G3(HAND.y)}), s=dot(m,${G3(HAND.x)}), n=dot(m,${G3(HAND.z)}); float tf=dot(vec3(abs(vRest.x),vRest.yz)-E0,UF); whi=0.; yel=fill(tf-${(26.6 * .865).toFixed(2)}); wire=line(tf-${(26.6 * .865 + .9).toFixed(2)},.22); float k=fill(abs(t-9.9+.16*abs(s-.3))-.95)*step(n,-.2); yel=max(yel,k); whi=max(whi,line(abs(t-9.9+.16*abs(s-.3))-1.45,.20)*step(n,-.2)); }`,
    SHOE: `{ vec3 m=vec3(abs(vRest.x),vRest.yz)-vec3(A0.x,0.,A0.z); float z=dot(m,${G3(FOOT)}), x=dot(m,vec3(${FOOT.z.toFixed(4)},0.,${(-FOOT.x).toFixed(4)})), y=m.y; float sw=y-(3.6+.62*max(0.,3.-z)+.05*z), toe=9.8+.5*abs(x)-z; float e=min(max(sw,-(y-2.)),toe); yel=fill(e*.8); whi=line(e*.8-.55,.26); }`
  };
  const RED = 'vec3(.560,.010,.014)', BLACK = 'vec3(.0085,.0095,.0125)', WHITE = 'vec3(.80,.78,.72)', GLOW = 'vec3(4.6,.50,.30)';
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
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(relief>0.){ vec3 a=dFdx(-vViewPosition*100.),b=dFdy(-vViewPosition*100.),r1=cross(b,normal),r2=cross(normal,a); float dt=dot(a,r1)*faceDirection; vec3 gr=sign(dt)*(dFdx(relief)*r1+dFdy(relief)*r2); normal=normalize(abs(dt)*normal-gr); }')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=led*${kind === 'VISOR' ? 'vec3(4.2,2.75,1.05)' : GLOW};`)
        .replace('#include <aomap_fragment>', 'float ao=saturate(pow(max(vAux.x,0.),.8)*1.2); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=computeSpecularOcclusion(saturate(dot(geometry.normal,geometry.viewDir)),ao,material.roughness); float dk=mix(.55,1.,smoothstep(0.,.4,ao)); reflectedLight.directDiffuse*=dk; reflectedLight.directSpecular*=dk;\n#ifdef USE_CLEARCOAT\nclearcoatSpecular*=ao;\n#endif');
    };
    m.customProgramCacheKey = () => 'yellow' + kind + !!physical; return m;
  };
  const cloth = { color: 0xffffff, sheen: .35, sheenColor: new THREE.Color(.10, .11, .13), sheenRoughness: .5, envMapIntensity: .75 };
  return {
    suit: material('SUIT', cloth, 1), mask: material('MASK', { ...cloth, envMapIntensity: .8 }, 1), gloves: material('GLOVE', cloth, 1), shoes: material('SHOE', cloth, 1),
    visor: material('VISOR', { roughness: .09, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.1 }, 1), soles: material('SOLE', { color: lin(0xe9e5da) }), reels: material('METAL', { color: lin(0x23262c), metalness: .7, envMapIntensity: 1.1 }), caps: material('METAL', { color: lin(0xc4141a), metalness: .35, envMapIntensity: 1 }), cores: material('CORE', { color: lin(0x400a0a) })
  };}
// a skeleton of his 52 bones: most copy a game bone; the "half" bones take half the bend of a joint and the wrist reel part of the forearm's twist, as in his viewer
function yellowRig(bones,scn){
  const list=window.YELLOWMAN.bones,ix=Object.fromEntries(list.map((b,i)=>[b.name,i])),V=THREE.Vector3,at=list.map(b=>new V(...b.at)),gb=list.map(b=>bones[YMAN.map[b.name]]),gp=n=>bones[n].getWorldPosition(new V()),dir=(a,b)=>b.clone().sub(a).normalize();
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
  skel.nozzle=(i,out)=>out.set(YMAN.J.nozzle[0]*(i?-1:1),YMAN.J.nozzle[1],YMAN.J.nozzle[2]).applyMatrix4(S[ix[i?'twistR':'twistL']]); // where a web leaves the reel on his wrist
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
  const gl=await loadModel('male'),scn=gl.scene,geo=await lucyGeo('YELLOWMAN');scn.updateMatrixWorld(true);
  const drop=[],bones={};scn.traverse(o=>{if(o.isMesh)drop.push(o);if(o.isBone)bones[o.name]=o});for(const o of drop)o.parent.remove(o);
  const u={uTime:{value:0},uCharge:{value:.12},uPulse:{value:9},uSquint:{value:0},uBlink:{value:0},uLook:{value:new THREE.Vector2()},uGlowK:{value:1}},flash=new THREE.Color(0,0,0),look=yellowLook(u,flash),skel=yellowRig(bones,scn),I=new THREE.Matrix4();
  for(const p of window.YELLOWMAN.parts){const m=new THREE.SkinnedMesh(geo[p.name],look[p.name]);m.name='yellow_'+p.name;m.receiveShadow=true;m.castShadow=YCAST.has(p.name);m.frustumCulled=false;scn.add(m);m.bind(skel,I)}
  // seven webs (six for the super, one for the special), each with its knot and the loop it leaves round the opponent
  const webs=Array.from({length:7},(_,i)=>{const cord=makeWeb(),knot=new THREE.Mesh(new THREE.SphereGeometry(.05,14,10),webKnot()),loop=new THREE.Mesh(new THREE.TorusGeometry(.3,.014,6,40),webKnot());loop.rotation.set(PI/2+[.35,-.3,.12,-.45,.5,0,0][i],[.2,-.25,.4,.1,-.35,.15,0][i],0);loop.scale.set(1,.8,1);return{cord,knot,loop,on:0,a:new THREE.Vector3(),b:new THREE.Vector3(),t:0}});
  const fly=webs.flatMap(w=>[w.cord,w.knot,w.loop]);for(const m of fly){m.visible=false;m.frustumCulled=false}
  gl.hero={u,flash,look,fly,webs,skel,blink:2.2,kind:'yellow'};return gl}
const _wd=new THREE.Vector3(),_wp=new THREE.Vector3(),_ws=new THREE.Vector3(),_wn=new THREE.Vector3();
// per frame: eyes and suit lights; every web runs from a wrist reel to its projectile, and one that hit stays stuck to the opponent until the super ends
function yellowTick(f,av,t){const H=av.hero,u=H.u,s=t/60,dt=Math.min(.05,Math.max(0,s-(H.s??s)));H.s=s;
  const b=s-H.blink;u.uTime.value=s;u.uBlink.value=b>0?Math.max(0,1-Math.abs(b-.085)/.085)**.7:0;if(b>.2)H.blink=s+2+((t*7919)%36)/10;
  if(!H.fly[0].parent)H.fly.forEach(m=>scene.add(m));
  const mine=game?.proj?.filter(p=>p.o===f&&p.kind==='web'&&p.delay<=0)||[],foe=game?.F?.length?other(f):null,busy=f.state==='ult'&&f.ch.ult==='webs';u.uPulse.value+=dt;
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
// One shared mesh; each champion stores only how far its points move. The painted suits below are the game's own.
const MP={part:{},ch:{},tex:{}},inflate=async s=>new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const mpTex=k=>MP.tex[k]||(MP.tex[k]=(async()=>{const im=new Image();im.src='data:image/webp;base64,'+BODIES.tex[k];await im.decode();const t=new THREE.Texture(im);t.encoding=THREE.sRGBEncoding;t.flipY=true;t.anisotropy=8;t.needsUpdate=true;return t})());
const mpPart=n=>MP.part[n]||(MP.part[n]=(async()=>{const p=BODIES.parts[n],b=(await inflate(p.d)).buffer;let at=0;const take=(T,k)=>{const a=new T(b.slice(at,at+k*T.BYTES_PER_ELEMENT));at+=k*T.BYTES_PER_ELEMENT;return a};
  const vi=take(Uint16Array,p.s),u=take(Uint16Array,p.s),w=take(Uint16Array,p.s),idx=take(Uint16Array,p.i),si=take(Uint8Array,p.v*4),sw=take(Uint8Array,p.v*4),face=n==='body'?take(Uint8Array,p.v*4):null,ref={};for(const g of p.g)ref[g]=take(Int16Array,p.v*3);
  const uv=new Uint16Array(p.s*2);for(let i=0;i<p.s;i++){uv[i*2]=u[i];uv[i*2+1]=w[i]}
  const wide=a=>{const o=new Uint8Array(p.s*4);for(let i=0;i<p.s;i++)for(let k=0;k<4;k++)o[i*4+k]=a[vi[i]*4+k];return o};
  return{...p,vi,idx,uv:new THREE.BufferAttribute(uv,2,true),si:new THREE.BufferAttribute(wide(si),4),sw:new THREE.BufferAttribute(wide(sw),4,true),face:face&&new THREE.BufferAttribute(wide(face),4,true),ref}})());
// loose trousers: the painted leg surface relaxed until the muscles vanish, then let out towards the hem, with folds gathering at the knee and hem. [let out, hem above the ankle, fold depth, drape]
const LOOSE={5:[.012,-.01,.005,0],6:[.03,.05,.004,1],7:[.02,.24,.006,0],10:[.012,.2,.004,0],12:[.026,.13,.004,1]};
function trousers(P,p,waist,ankle,[out,hem,fold,drape]){const lo=ankle+hem,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},n=p.v,W=new Float32Array(n),nb=new Map();
  for(let i=0;i<n;i++){const y=P[i*3+1];if(y<waist+.05&&y>lo-.03&&Math.abs(P[i*3])<.42)W[i]=ss(waist+.05,waist-.05,y)*ss(lo-.03,lo,y);if(W[i])nb.set(i,new Set())}
  const N=q=>{const o=new Float32Array(n*3);for(let t=0;t<p.i;t+=3){const a=p.vi[p.idx[t]]*3,c=p.vi[p.idx[t+1]]*3,d=p.vi[p.idx[t+2]]*3;if(!W[a/3]&&!W[c/3]&&!W[d/3])continue;const x=q[c]-q[a],y=q[c+1]-q[a+1],z=q[c+2]-q[a+2],X=q[d]-q[a],Y=q[d+1]-q[a+1],Z=q[d+2]-q[a+2],f=[y*Z-z*Y,z*X-x*Z,x*Y-y*X];for(const e of[a,c,d])for(let k=0;k<3;k++)o[e+k]+=f[k]}
    for(const i of nb.keys()){const l=Math.hypot(o[i*3],o[i*3+1],o[i*3+2])||1;for(let k=0;k<3;k++)o[i*3+k]/=l}return o};
  for(let t=0;t<p.i;t++){const a=p.vi[p.idx[t]],c=p.vi[p.idx[t-t%3+(t+1)%3]];nb.get(a)?.add(c);nb.get(c)?.add(a)}
  const o=P.slice();for(let r=0;r<18;r++){const q=o.slice();for(const[i,s]of nb)for(let k=0;k<3;k++){let m=0;for(const j of s)m+=q[j*3+k];o[i*3+k]=lerp(q[i*3+k],m/s.size,.6*W[i])}}
  const M=N(o),N0=N(P),knee=lerp(ankle,waist,.5);
  for(const i of nb.keys()){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],u=cl((waist-y)/(waist-lo),0,1),a=Math.atan2(z,Math.abs(x)-.1),inner=ss(.0,.07,Math.abs(x)),bunch=Math.exp(-(((y-lo-.05)/.06)**2))+.7*Math.exp(-(((y-knee)/.06)**2));
    const f=drape?fold*(.4+u)*Math.sin(a*7+Math.sin(y*9)*1.2):fold*(bunch*Math.sin(y*120+Math.sin(a*2+(x>0?1:0))*2.4)+.35*Math.sin(a*3+y*26));
    const want=(out*(.35+.65*u)+f)*(.35+.65*inner);let g=0;for(let k=0;k<3;k++)g+=(o[i*3+k]+M[i*3+k]*want-P[i*3+k])*N0[i*3+k];const d=want+Math.max(0,.004-g);for(let k=0;k<3;k++)P[i*3+k]=lerp(P[i*3+k],o[i*3+k]+M[i*3+k]*d,W[i])}}
const mpCh=ch=>BODIES.ch[ch.mp.as||ch.id]; // Electric Pole's armour is fitted over another champion's body
// expressions: blink, pain, shout, focused. Small moves of the head's points (lib/faces.js), shared by the skin, brows, lashes and beard. Without the file faces simply stay still
let faceP=null;const loadFaces=()=>faceP||(faceP=libFile('faces').catch(e=>console.warn('expressions off',e)));
async function mpFace(G,n,p,P){const D=window.FACES?.parts[n];if(!D)return;const b=await inflate(D.d),m=D.n,k=new Uint16Array(b.buffer.slice(0,m*2)),v=new Int8Array(b.buffer,m*2),on=new Uint8Array(p.v),mp=[],mn=[],N0=G.attributes.normal.array;for(const i of k)on[i]=1;
  for(let e=0;e<4;e++){const Q=P.slice(),d=new Float32Array(p.s*3),dn=new Float32Array(p.s*3),N=new Float32Array(p.v*3);for(let j=0;j<m;j++)for(let a=0;a<3;a++)Q[k[j]*3+a]+=v[(e*3+a)*m+j]*FACES.q;
    for(let t=0;t<p.i;t+=3){const a=p.vi[p.idx[t]]*3,c=p.vi[p.idx[t+1]]*3,f=p.vi[p.idx[t+2]]*3;if(!on[a/3]&&!on[c/3]&&!on[f/3])continue;const x=Q[c]-Q[a],y=Q[c+1]-Q[a+1],z=Q[c+2]-Q[a+2],X=Q[f]-Q[a],Y=Q[f+1]-Q[a+1],Z=Q[f+2]-Q[a+2];for(const q of[a,c,f]){N[q]+=y*Z-z*Y;N[q+1]+=z*X-x*Z;N[q+2]+=x*Y-y*X}}
    for(let i=0;i<p.s;i++){const q=p.vi[i];if(!on[q])continue;const l=Math.hypot(N[q*3],N[q*3+1],N[q*3+2])||1;for(let a=0;a<3;a++){d[i*3+a]=Q[q*3+a]-P[q*3+a];dn[i*3+a]=N[q*3+a]/l-N0[i*3+a]}}
    mp.push(new THREE.BufferAttribute(d,3));mn.push(new THREE.BufferAttribute(dn,3))}
  G.morphAttributes={position:mp,normal:mn};G.morphTargetsRelative=true}
const teethTex=ctex(128,16,x=>{x.fillStyle='#d9d0c0';x.fillRect(0,0,128,16);for(let i=0;i<=11;i++){const g=x.createLinearGradient(i*11.6-2,0,i*11.6+2,0);g.addColorStop(0,'rgba(60,30,25,0)');g.addColorStop(.5,'rgba(60,30,25,.8)');g.addColorStop(1,'rgba(60,30,25,0)');x.fillStyle=g;x.fillRect(i*11.6-2,0,4,16)}});
const mpGeo=ch=>MP.ch[ch.id]||(MP.ch[ch.id]=(async()=>{await loadFaces();const C=mpCh(ch),b=await inflate(C.d),g=ch.body==='female'?0:1,out={};let at=0;
  for(const n of C.parts){const p=await mpPart(n),v=p.v,P=new Float32Array(v*3),N=new Float32Array(v*3),r=p.ref[g];
    for(let k=0;k<3;k++)for(let i=0;i<v;i++)P[i*3+k]=(r[i*3+k]+((b[at+k*v+i]|b[at+(3+k)*v+i]<<8)<<16>>16))/BODIES.q;at+=v*6;
    if(n==='body')for(const i of window.FACES?.mouth||[])P[i*3]*=.68; // the mouth cavity is drawn in, or an open jaw pushes it through the cheeks
    if(n==='body'&&LOOSE[ch.suit.pat]){const h=k=>C.heads[BODIES.bones.indexOf(k)][1];trousers(P,p,h('pelvis')-.03,h('foot_r'),LOOSE[ch.suit.pat])}
    for(let t=0;t<p.i;t+=3){const a=p.vi[p.idx[t]]*3,c=p.vi[p.idx[t+1]]*3,d=p.vi[p.idx[t+2]]*3,x=P[c]-P[a],y=P[c+1]-P[a+1],z=P[c+2]-P[a+2],X=P[d]-P[a],Y=P[d+1]-P[a+1],Z=P[d+2]-P[a+2],nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;for(const q of[a,c,d]){N[q]+=nx;N[q+1]+=ny;N[q+2]+=nz}}
    const pos=new Float32Array(p.s*3),nor=new Float32Array(p.s*3);for(let i=0;i<p.s;i++){const q=p.vi[i]*3,l=Math.hypot(N[q],N[q+1],N[q+2])||1;for(let k=0;k<3;k++){pos[i*3+k]=P[q+k];nor[i*3+k]=N[q+k]/l}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('uv',p.uv);G.setAttribute('skinIndex',p.si);G.setAttribute('skinWeight',p.sw);if(p.face){G.setAttribute('aFace',p.face); // creases between muscles, from how hollow the surface is at each point
      const S=new Float32Array(v*3),c=new Uint16Array(v),dk=new Uint8Array(p.s);for(let t=0;t<p.i;t+=3)for(let k=0;k<3;k++){const a=p.vi[p.idx[t+k]],q=p.vi[p.idx[t+(k+1)%3]];c[a]++;for(let j=0;j<3;j++)S[a*3+j]+=P[q*3+j]-P[a*3+j]}
      for(let i=0;i<p.s;i++){const a=p.vi[i]*3;dk[i]=cl((S[a]*nor[i*3]+S[a+1]*nor[i*3+1]+S[a+2]*nor[i*3+2])/(c[p.vi[i]]||1)*900,0,1)*255}G.setAttribute('aDip',new THREE.BufferAttribute(dk,1,true))}
    G.setIndex(new THREE.BufferAttribute(p.idx,1));await mpFace(G,n,p,P);SHARED_GEO.add(G);out[n.split(':')[0]]=G}
  // on the head the crease channel carries two other things: skin darkening into the hairline (up to a half) and the inside of the mouth (full)
  if(out.body){const G=out.body,p=await mpPart('body'),V=G.attributes.position.array,D=G.attributes.aDip.array,H=out.hair?.attributes.position.array,nk=C.heads[BODIES.bones.indexOf('upperarm_r')][1]+.045,ey=C.heads[BODIES.bones.indexOf('Head')][1]+C.land.eye,mouth=new Set(window.FACES?.mouth||[]);
    for(let i=0;i<p.s;i++){const x=V[i*3],y=V[i*3+1],z=V[i*3+2];if(y<nk||Math.abs(x)>.12)continue;D[i]=0;if(mouth.has(p.vi[i])){D[i]=255;continue}if(!H||y<ey-.03||Math.abs(x)<.045&&y<ey+.035)continue;let d=1;for(let j=0;j<H.length;j+=9)d=Math.min(d,(H[j]-x)**2+(H[j+1]-y)**2+(H[j+2]-z)**2);D[i]=127*cl((.024-Math.sqrt(d))/.016,0,1)}}
  return out})());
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
// a fade: two copies of the body, one masked for the scalp (0 at the skin line, full on top, plus sideburns) and one for a beard that thins out on the cheeks. The hair part only marks where hair grows. Heights are above the eyes, metres
function mpFade(B,hair,eyeY,headZ,L,[lo,hi]){const P=B.attributes.position.array,H=hair.attributes.position.array,n=B.attributes.position.count,f=B.attributes.aFace.array,F=f.slice(),D=f.slice(),lipY=eyeY-L.eye+L.lip,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  for(let i=0;i<n;i++){const x=Math.abs(P[i*3]),y=P[i*3+1],z=P[i*3+2]-headZ,u=y-eyeY;D[i*4+2]=f[i*4+2]*(1-.62*ss(.026,.045,x)*ss(lipY-.035,lipY+.02,y));F[i*4+2]=0;if(u<-.07)continue;
    let d=1;for(let j=0;j<H.length;j+=3)d=Math.min(d,(H[j]-P[i*3])**2+(H[j+1]-y)**2+(H[j+2]-P[i*3+2])**2);
    const temple=.032+Math.max(0,u)*.55+Math.max(0,u-.06)*4,ear=u<.03?cl((L.side+.004-x)/.004,0,1):1, // bare forehead and ears
      scalp=(x>.05&&u>.015?1:cl((.022-Math.sqrt(d))/.008,0,1))*cl((u-lo)/(hi-lo),0,1)**1.7*cl((temple-z)/.012,0,1)*ear,burn=.34*ss(.012,.02,z)*(1-ss(.028,.042,z))*(1-ss(.0,.04,u))*(x>.045?1:0);
    F[i*4+2]=255*Math.max(scalp,burn)}
  return[F,D].map(a=>{const G=B.clone();G.setAttribute('aFace',new THREE.BufferAttribute(a,4,true));return G})}
// messy short hair: tapered tufts rooted on the scalp mask, long on top and short toward the fade. Own fixed random numbers, so the synced match seed is untouched
function mpTufts(B,len,eyeY,headZ,col){const P=B.attributes.position.array,N=B.attributes.normal.array,f=B.attributes.aFace.array,ix=B.index.array,S0=B.attributes.skinIndex.array,W0=B.attributes.skinWeight.array;let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const T=[];let A=0;const V=(a,k)=>new THREE.Vector3(a[k*3],a[k*3+1],a[k*3+2]);
  for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2],m=Math.min(f[a*4+2],f[b*4+2],f[c*4+2])/255;if(m<.55)continue;const p=V(P,a),q=V(P,b),r=V(P,c);A+=q.clone().sub(p).cross(r.clone().sub(p)).length();T.push([A,a,b,c])}
  const pos=[],nor=[],clr=[],si=[],sw=[],idx=[],C=new THREE.Color(col).convertSRGBToLinear();
  for(let k=0;k<800;k++){const g=R()*A;let l=0,h=T.length-1;while(l<h){const m=(l+h)>>1;T[m][0]<g?l=m+1:h=m}const[,a,b,c]=T[l];let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}
    const mix3=X=>V(X,a).multiplyScalar(1-u-v).addScaledVector(V(X,b),u).addScaledVector(V(X,c),v),p=mix3(P),n=mix3(N).normalize(),up=cl((p.y-eyeY-.045)/.05,0,1),front=cl((p.z-headZ)/.08,0,1),L=len*(.22+.78*up*up)*(.65+.6*R());
    const wave=Math.sin(p.x*95+p.z*40)*.35, // neighbours lean together, so the tufts clump
      dir=n.clone().multiplyScalar(.45+.3*up).add(new THREE.Vector3(wave+(R()-.5)*.7,.25+.35*front-.5*(1-up),.55*up*(1-front*.5)+(R()-.5)*.5)).normalize(),bend=new THREE.Vector3((R()-.5)*.5,-.35*(1-front),.3*up).multiplyScalar(L*.5),
      sx=dir.clone().cross(n.clone().add(new THREE.Vector3(.01,.02,.3))).normalize(),sy=dir.clone().cross(sx),w=.0042+.003*R(),o=pos.length/3,tone=.65+.6*R();
    p.addScaledVector(n,-.002);
    for(let s=0;s<3;s++){const t=s/2,q=p.clone().addScaledVector(dir,L*t).addScaledVector(bend,t*t),rr=w*[1,.75,.06][s];for(let e=0;e<3;e++){const an=e*2.0944,off=sx.clone().multiplyScalar(Math.cos(an)).addScaledVector(sy,Math.sin(an)*.6),nn=off.clone().multiplyScalar(.25).add(n).normalize();
      q.clone().addScaledVector(off,rr).toArray(pos,pos.length);nn.toArray(nor,nor.length);const cc=tone*(.45+.95*t);clr.push(C.r*cc,C.g*cc,C.b*cc);for(let j=0;j<4;j++){si.push(S0[a*4+j]);sw.push(W0[a*4+j])}}}
    for(let s=0;s<2;s++)for(let e=0;e<3;e++){const i=o+s*3+e,j=o+s*3+(e+1)%3;idx.push(i,j,i+3,j,j+3,i+3)}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('color',new THREE.Float32BufferAttribute(clr,3));G.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.Uint8BufferAttribute(sw,4,true));G.setIndex(idx);return G}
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
const tuftMat=()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.2,side:2});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};m.customProgramCacheKey=()=>'mptuft';return m}; // both sides lit like the scalp below, so tufts don't sparkle
const furMat=c=>{const m=new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.8,envMapIntensity:.35,side:2});m.name='mpBeard';
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aL;varying vec2 vL,vU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aL;vU=uv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vL,vU;').replace('#include <color_fragment>',`{vec2 q=vU*vec2(1500.,1100.),c=floor(q),f=fract(q)-.5;float r=fract(sin(dot(c,vec2(12.99,78.23)))*43758.5),e=fract(r*37.),k=smoothstep(.04,.5,vL.y);
      if(r<vL.x*.92||e>k*1.05||length(f)>(.72-vL.x*.42)*(.55+.45*k)||vL.x>.25+.8*k)discard;diffuseColor.rgb*=(.35+.85*vL.x)*(.75+.5*e);}`)};m.customProgramCacheKey=()=>'mpfur';return m};
// ----- Electric Pole: hard armour plates over a rubber suit. Everything is laid out on the T-pose in metres, then fixed to the bone it covers
let poleGeo=null;
function poleParts(){if(poleGeo)return poleGeo;const V=(x,y,z)=>new THREE.Vector3(x,y,z),bag={};
  const put=(bone,mat,g)=>{(bag[bone+'|'+mat]=bag[bone+'|'+mat]||[]).push(g.index?g.toNonIndexed():g)};
  // a closed eight-sided shell through rings [t, half width, half depth, centre u, centre v], running up (y) or out along an arm (x), with bevelled ends
  const loft=(ax,rings,k=.32,bv=.007)=>{const a=rings[0],z=rings[rings.length-1],sg=Math.sign(z[0]-a[0]),R=[[a[0],a[1]-bv,a[2]-bv,a[3],a[4]],[a[0]+sg*bv,...a.slice(1)],...rings.slice(1,-1),[z[0]-sg*bv,...z.slice(1)],[z[0],z[1]-bv,z[2]-bv,z[3],z[4]]],
      pt=([t,w,d,u,v])=>{const c=Math.min(w,d)*k*1.4;return[[w,d-c],[w-c,d],[c-w,d],[-w,d-c],[-w,c-d],[c-w,-d],[w-c,-d],[w,c-d]].map(([p,q])=>ax==='y'?V(u+p,t,v+q):V(t,v+q,u+p))},Q=R.map(pt),pos=[],tri=(...q)=>q.forEach(v=>pos.push(v.x,v.y,v.z));
    for(let i=0;i<Q.length-1;i++)for(let j=0;j<8;j++){const n=(j+1)%8,A=Q[i][j],B=Q[i][n],C=Q[i+1][j],D=Q[i+1][n];tri(A,B,C);tri(B,D,C)}
    for(const[q,f]of[[Q[0],1],[Q[Q.length-1],0]])for(let j=1;j<7;j++)f?tri(q[0],q[j+1],q[j]):tri(q[0],q[j],q[j+1]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    // turned outward whichever way it was laid
    let vol=0;for(let i=0;i<pos.length;i+=9)vol+=V(...pos.slice(i,i+3)).dot(V(...pos.slice(i+3,i+6)).cross(V(...pos.slice(i+6,i+9))));if(vol<0){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9)for(let e=0;e<3;e++){const h=p[i+3+e];p[i+3+e]=p[i+6+e];p[i+6+e]=h}}
    g.computeVertexNormals();return g};
  const flip=g=>{g=g.index?g.toNonIndexed():g.clone();const p=g.attributes.position.array;for(let i=0;i<p.length;i+=3)p[i]*=-1;for(let i=0;i<p.length;i+=9)for(let e=0;e<3;e++){const h=p[i+3+e];p[i+3+e]=p[i+6+e];p[i+6+e]=h}g.computeVertexNormals();return g};
  const slab=(q,d,[x,y,z]=[0,0,0],[rx,ry,rz]=[0,0,0],bv=.004)=>{const sh=new THREE.Shape(q.map(a=>new THREE.Vector2(...a))),g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:bv>0,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:1});g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(1,1,1)));return g};
  const box=(w,h,d,p,r)=>slab([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d,p,r,Math.min(w,h,d)*.18),rivet=p=>{const g=new THREE.CylinderGeometry(.0055,.007,.006,8);g.rotateX(PI/2);g.translate(...p);return g};
  const both=(bone,mat,g)=>{put('Left'+bone,mat,g);put('Right'+bone,mat,flip(g))},pair=(bone,mat,g)=>{put(bone,mat,g);put(bone,mat,flip(g))};
  // lightning cracks: glowing bars along a branching line, on a burnt bed
  const crack=(bone,lines,zAt,w)=>{for(const l of lines)for(let i=0;i<l.length-1;i++){const[a,b]=[l[i],l[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],t=w*(1-.55*i/l.length);
    put(bone,'burnt',slab([[-L/2-t*.6,-t*.75],[L/2+t*.6,-t*.75],[L/2+t*.6,t*.75],[-L/2-t*.6,t*.75]],.004,[...m,zAt(m[1])],[0,0,Math.atan2(dy,dx)],0));put(bone,'glow',slab([[-L/2-t*.3,-t*.5],[L/2+t*.3,-t*.36],[L/2+t*.3,t*.36],[-L/2-t*.3,t*.5]],.0075,[...m,zAt(m[1])],[0,0,Math.atan2(dy,dx)],0))}};
  // chest
  const CH=[[1.245,.172,.135,0,.03],[1.32,.232,.206,0,-.018],[1.44,.256,.214,0,-.036],[1.53,.222,.18,0,-.055],[1.59,.15,.115,0,-.085]],cz=y=>{let i=1;while(i<4&&y>CH[i][0])i++;const a=CH[i-1],b=CH[i],k=cl((y-a[0])/(b[0]-a[0]),0,1);return lerp(a[2]+a[4],b[2]+b[4],k)},tilt=y=>Math.atan2(cz(y-.03)-cz(y+.03),.06);
  put('Spine2','red',loft('y',CH));
  pair('Spine2','red',slab([[.012,-.045],[.155,-.045],[.172,0],[.15,.05],[.05,.055],[.012,.04]],.012,[0,1.44,cz(1.44)-.004],[-tilt(1.44),0,0]));
  pair('Spine2','red',slab([[.012,-.05],[.13,-.028],[.165,.03],[.15,.042],[.012,.012]],.01,[0,1.36,cz(1.36)-.004],[-tilt(1.36),0,0]));
  for(let i=0;i<4;i++)pair('Spine2','red',box(.085-.008*i,.009,.012,[.092+.012*i,1.375-.021*i,cz(1.375-.021*i)+.003],[0,0,.5]));
  for(const[x,y]of[[.145,1.475],[.06,1.485],[.155,1.41],[.15,1.365],[.03,1.405]])pair('Spine2','steel',rivet([x,y,cz(y)+.013]));
  const px=(x,y)=>[(x-655)/215*.235,1.53-(y-280)/280*.27];
  crack('Spine2',[[[740,310],[712,345],[685,365],[660,400],[680,445],[655,480],[662,512],[645,545]],[[685,365],[650,335],[655,315]],[[685,365],[735,380],[780,365]],[[660,400],[615,400],[570,420]],[[680,445],[715,460],[750,505]],[[655,480],[620,490],[605,505]]].map(l=>l.map(q=>px(...q))),y=>cz(y)+.015,.0105);
  put('Spine2','dark',loft('y',[[1.3,.16,.05,0,-.225],[1.4,.17,.06,0,-.245],[1.5,.13,.045,0,-.235]])); // power pack
  for(const x of[-.07,0,.07])put('Spine2','glow',box(.03,.12,.01,[x,1.4,-.312]));
  pair('Spine2','dark',loft('y',[[1.54,.034,.075,.125,-.06],[1.6,.03,.075,.135,-.065],[1.655,.024,.065,.142,-.07]])); // collar
  // stomach: overlapping bands, each with a raised middle
  [['Spine',1.05,1.12,.176],['Spine',1.112,1.18,.17],['Spine1',1.172,1.236,.168],['Spine2',1.228,1.278,.172]].forEach(([b,y0,y1,w],i)=>{put(b,'dark',loft('y',[[y0,w-.006,.125,0,.045],[y1,w+.004,.13,0,.045]],.42,.008));put(b,'dark',slab([[-.05,-.028],[0,-.04],[.05,-.028],[.05,.022],[0,.012],[-.05,.022]],.012,[0,(y0+y1)/2+.004,.17]));pair(b,'dark',box(.055,.044,.009,[.088,(y0+y1)/2,.17]))});
  // belt
  put('Hips','dark',loft('y',[[.995,.19,.135,0,.02],[1.05,.187,.135,0,.028]],.3,.006));pair('Hips','steel',box(.05,.036,.012,[.1,1.022,.156]));
  const hex=r=>[[-r,.35*r],[-.6*r,.85*r],[.6*r,.85*r],[r,.35*r],[.45*r,-.95*r],[-.45*r,-.95*r]];put('Hips','steel',slab(hex(.056),.022,[0,1.02,.156]));put('Hips','dark',slab(hex(.038),.008,[0,1.02,.177]));
  // helmet: domed shell, black face plate, brow, cheek guards and chin
  put('Head','red',loft('y',[[1.632,.066,.08,0,-.035],[1.685,.096,.122,0,-.046],[1.765,.103,.128,0,-.05],[1.815,.09,.11,0,-.056],[1.85,.05,.07,0,-.062]],.36));
  put('Head','visor',slab([[-.066,1.772],[0,1.758],[.066,1.772],[.074,1.725],[.046,1.672],[0,1.645],[-.046,1.672],[-.074,1.725]],.012,[0,0,.07]));
  put('Head','red',slab([[-.066,1.818],[.066,1.818],[.086,1.79],[.08,1.768],[0,1.745],[-.08,1.768],[-.086,1.79]],.02,[0,0,.068]));put('Head','red',slab([[-.012,1.83],[.012,1.83],[.012,1.775],[0,1.752],[-.012,1.775]],.03,[0,0,.066]));
  pair('Head','red',slab([[.07,1.765],[.1,1.775],[.104,1.69],[.06,1.625],[.02,1.608],[.0045,1.608],[.0045,1.636],[.046,1.664],[.077,1.722]],.02,[0,0,.066]));
  put('Head','red',box(.022,.02,.13,[0,1.856,-.115]));pair('Head','dark',loft('x',[[.098,.034,.034,-.05,1.73],[.112,.028,.028,-.05,1.73]],.4,.003));
  const vx=(x,y)=>[(x-650)/60*.068,1.768-(y-140)/95*.112];crack('Head',[[[676,143],[668,165],[650,185],[630,207]],[[650,185],[645,218]],[[668,165],[674,190],[668,216]],[[668,165],[692,186]],[[668,165],[652,152]]].map(l=>l.map(q=>vx(...q))),()=>.0815,.0048);
  put('Head','glow',slab([[-.05,1.752],[-.018,1.738],[-.018,1.731],[-.052,1.742]],.005,[0,0,.082],[0,0,0],0));
  // arms: shoulder plates, elbow cuff, three-piece gauntlet
  both('Arm','red',loft('x',[[.205,.112,.05,-.165,1.55],[.27,.13,.068,-.165,1.556],[.345,.13,.066,-.168,1.55],[.385,.115,.05,-.168,1.54]]));both('Arm','red',loft('x',[[.37,.108,.045,-.168,1.53],[.425,.1,.04,-.168,1.52],[.45,.085,.03,-.168,1.51]]));
  both('Arm','dark',loft('x',[[.262,.134,.02,-.167,1.545],[.282,.136,.02,-.167,1.545]]));both('Arm','dark',loft('x',[[.445,.083,.078,-.17,1.478],[.48,.09,.084,-.17,1.478]]));both('Arm','dark',loft('x',[[.484,.09,.084,-.17,1.478],[.522,.082,.078,-.17,1.478]]));
  both('ForeArm','dark',loft('x',[[.56,.085,.08,-.17,1.48],[.81,.085,.08,-.165,1.48]]));
  both('ForeArm','red',loft('x',[[.553,.1,.095,-.17,1.482],[.6,.12,.112,-.17,1.484],[.628,.122,.114,-.17,1.484]]));both('ForeArm','red',loft('x',[[.634,.126,.117,-.169,1.484],[.708,.131,.121,-.168,1.484]]));both('ForeArm','red',loft('x',[[.714,.133,.123,-.168,1.484],[.775,.13,.12,-.167,1.484],[.808,.112,.103,-.166,1.484]]));
  both('ForeArm','dark',loft('x',[[.578,.1225,.114,-.17,1.484],[.592,.1235,.1145,-.17,1.484]]));both('ForeArm','red',loft('x',[[.52,.05,.02,-.17,1.592],[.6,.062,.026,-.17,1.602],[.79,.05,.018,-.168,1.605]]));
  for(const x of[.655,.69,.74])for(const z of[-.24,-.095]){const g=new THREE.CylinderGeometry(.006,.008,.007,8);g.translate(x,1.607,z);both('ForeArm','steel',g)}
  // block hands: palm, knuckle plate; the fingers are added where the bones are, further down
  both('Hand','dark',loft('x',[[.8,.052,.036,-.155,1.476],[.845,.064,.042,-.156,1.476],[.925,.062,.036,-.158,1.474]]));both('Hand','dark',loft('x',[[.85,.048,.012,-.156,1.518],[.915,.052,.012,-.158,1.512]]));
  // legs
  both('UpLeg','red',loft('y',[[.965,.066,.098,.142,.025],[.9,.082,.115,.138,.026],[.872,.084,.118,.136,.026]]));both('UpLeg','red',loft('y',[[.864,.098,.122,.12,.026],[.78,.104,.128,.118,.026],[.722,.098,.12,.116,.022]]));both('UpLeg','red',loft('y',[[.714,.099,.121,.116,.021],[.66,.095,.114,.114,.016],[.638,.086,.104,.113,.013]]));
  both('UpLeg','red',slab([[-.042,.05],[.042,.05],[.05,-.04],[.022,-.075],[-.022,-.075],[-.05,-.04]],.014,[.13,.885,.142],[.05,0,0]));both('UpLeg','red',slab([[-.045,.05],[.045,.05],[.05,-.045],[0,-.08],[-.05,-.045]],.014,[.217,.88,.026],[0,PI/2,0]));
  both('Leg','red',loft('y',[[.615,.04,.032,.112,.055],[.572,.056,.045,.112,.055],[.562,.057,.046,.112,.055]]));both('Leg','red',loft('y',[[.556,.057,.046,.112,.052],[.52,.052,.044,.112,.046],[.495,.042,.034,.112,.04]]));
  both('Leg','red',loft('y',[[.468,.078,.1,.112,-.046],[.4,.086,.106,.112,-.044],[.246,.09,.104,.112,-.037]]));both('Leg','red',loft('y',[[.238,.09,.104,.112,-.036],[.16,.092,.107,.112,-.034],[.132,.084,.098,.112,-.034]]));
  both('Leg','red',slab([[-.026,.1],[.026,.1],[.032,-.085],[0,-.105],[-.032,-.085]],.016,[.112,.345,.055],[-.045,0,0]));both('Leg','red',slab([[-.034,.0],[0,.022],[.034,0],[.034,-.075],[-.034,-.075]],.014,[.112,.222,.064]));
  // boots with treads
  both('Foot','boot',loft('y',[[.03,.076,.162,.113,.04],[.075,.074,.15,.113,.032],[.112,.066,.112,.113,0],[.15,.06,.082,.113,-.036]],.4,.006));both('Foot','boot',loft('y',[[.0,.08,.168,.113,.04],[.027,.08,.168,.113,.04]],.4,.004));
  for(let i=0;i<6;i++)both('Foot','dark',loft('y',[[.001,.085,.0105,.113,-.085+i*.05],[.024,.085,.0105,.113,-.085+i*.05]],.2,.002));for(let i=0;i<4;i++)both('Foot','dark',loft('y',[[.001,.0105,.012,.062+i*.034,.208],[.024,.0105,.012,.062+i*.034,.208]],.2,.002));
  const G={};for(const k in bag){const l=bag[k],n=l.reduce((a,g)=>a+g.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;for(const g of l){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length;g.dispose()}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));SHARED_GEO.add(g);G[k]=g}
  return poleGeo=G}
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
async function mpModel(ch){const gl=await loadModel(ch.body),scn=gl.scene,C=mpCh(ch),geo=await mpGeo(ch),M=ch.mp,heads={};scn.updateMatrixWorld(true);
  const drop=[];scn.traverse(o=>{if(o.isMesh)drop.push(o)});for(const o of drop)o.parent.remove(o);
  const bones={};scn.traverse(o=>{if(o.isBone)bones[o.name]=o});BODIES.bones.forEach((n,i)=>heads[n]=C.heads[i]);
  for(const n of BODIES.bones){const b=bones[n];b.parent.updateMatrixWorld(true);b.position.copy(b.parent.worldToLocal(new THREE.Vector3(...heads[n])));b.updateMatrixWorld(true)}
  scn.updateMatrixWorld(true);const skel=new THREE.Skeleton(BODIES.bones.map(n=>bones[n])),key=k=>C.parts.find(p=>p.startsWith(k));
  const put=(g,mat,name)=>{const m=new THREE.SkinnedMesh(g,mat);m.name='mp_'+name;scn.add(m);m.bind(skel,m.matrixWorld);return m};
  gl.body=put(geo.body,new THREE.MeshStandardMaterial({map:await mpTex('skin:'+M.skin),roughness:.52,envMapIntensity:.7}),'body');
  put(geo.eyes,new THREE.MeshPhysicalMaterial({map:await mpTex('eye:'+(M.eye||'brown')),roughness:.15,clearcoat:1,clearcoatRoughness:.04}),'eyes');
  const strand=async(k,c,gain,rough=.6,base=.28)=>{const soft=k!=='hair',m=new THREE.MeshStandardMaterial({map:await mpTex(key(k)),roughness:rough,envMapIntensity:.4,side:soft?0:2,alphaTest:soft?.03:.4,transparent:soft,depthWrite:!soft}),l=new THREE.Color(c).convertSRGBToLinear();m.onBeforeCompile=s=>{s.uniforms.uHair={value:l};s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform vec3 uHair;`).replace('#include <map_fragment>',`#include <map_fragment>\ndiffuseColor.rgb=uHair*(${base.toFixed(2)}+dot(diffuseColor.rgb,vec3(.3,.6,.1))*${gain.toFixed(2)});`)};m.customProgramCacheKey=()=>'mpstrand'+gain+base;return put(geo[k],m,k)};
  if(!M.hood){await strand('eyebrows',M.brow||ch.hairColor,1,.7,.62);await strand('eyelashes','#0c0908',.3)}
  if(geo.hair&&!M.bald&&!M.fade){const h=await strand('hair',ch.hairColor,M.hairGain||2.2);gl.hair=h}
  if(geo.clothes)put(geo.clothes,new THREE.MeshStandardMaterial({color:new THREE.Color(ch.suit.boot),roughness:.42,metalness:.3,envMapIntensity:.7}),'boots');
  let jaw=geo.body;
  if(M.fade){const y=heads.Head[1]+C.land.eye,z=heads.Head[2],[top,chin]=mpFade(geo.body,geo.hair,y,z,C.land,M.fade),F=chin.attributes.aFace.array.slice(),s=top.attributes.aFace.array;jaw=chin;
    put(mpBeard(top,.016,true),furMat(ch.hairColor),'fade');M.curl?put(mpCurls(top,M.curl,y,ch.hairColor),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,envMapIntensity:.5}),'curls'):put(mpTufts(top,M.tuft,y,z,ch.hairColor),tuftMat(),'tufts');
    for(let i=2;i<F.length;i+=4)F[i]=Math.max(F[i],s[i]);gl.body.geometry=geo.body.clone();gl.body.geometry.setAttribute('aFace',new THREE.BufferAttribute(F,4,true))} // the skin under it is tinted like stubble
  if(M.beard)put(mpBeard(jaw,M.beard/100,false,geo.body.morphAttributes.position),furMat(M.brow||ch.hairColor),'beard');
  const fm=[];scn.traverse(o=>{if(o.isSkinnedMesh&&o.morphTargetInfluences)fm.push(o)});
  if(fm.length&&!M.hood){const I=gl.face=fm[0].morphTargetInfluences;for(const o of fm)o.morphTargetInfluences=I;const tm=new THREE.MeshStandardMaterial({map:teethTex,roughness:.3,envMapIntensity:.5}),h=heads.Head,L=C.land;
    gl.teeth=[1,-1].map(k=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.021,.0205,.009,16,1,true,-1.05,2.1),tm);t.position.set(h[0],h[1]+L.lip+k*.0062,h[2]+L.lz-.0335);scn.add(t);t.updateMatrixWorld(true);bones.Head.attach(t);t.visible=false;t.userData.y=t.position.clone();return t})}
  gl.fit=mpFit(ch,geo.body.attributes.position.array,heads);return gl}
// what the face is doing: hit, shouting through a blow, set behind a guard, spent, or out cold
function faceTick(av,f,dt){const I=av.faceI;if(!I)return;let blink=0,pain=0,shout=0,set=.45;const s=f?.state;
  if(f){if(s==='ko'){blink=1;pain=.3;set=0}else if(['hurt','held','daze','grabbed','down'].includes(s)){pain=1;set=0}else if(s==='attack'||s==='throw'){const m=f.mv;shout=m&&f.mt>=m.s-4&&f.mt<m.s+m.a+6?(m.dmg>=60||m.sp?1:.5):.15;set=.7}else if(s==='ult'||s==='doom'){shout=.9;set=.6}else if(s==='block'){set=1;pain=(f.lock||0)>0?.6:0}else if(s==='win'){set=0;shout=.12}else if(f.hp<f.ch.hp*.25)pain=.35}
  av.blT=(av.blT??2)-dt;if(av.blT<0)av.blT=1.6+Math.random()*3.4;if(av.blT<.13)blink=1;
  const k=dk(.3,dt),to=[blink,pain,shout,set];for(let i=0;i<4;i++)I[i]=lerp(I[i],to[i],i?k:dk(.6,dt));
  const open=I[1]*.42+I[2]*.85;av.teeth.forEach((t,i)=>{t.visible=open>.12;t.position.copy(t.userData.y);if(i)t.position.y-=open*.021})}
const clipCache={};
// the four biggest models are separate files, fetched the first time someone looks at or picks that champion
const HERO_FILE={lucy:'LUCY',clawman:'CLAWMAN',pandaman:'PANDAMAN',yellowman:'YELLOWMAN'},heroLoad={},VER=(document.querySelector('script[src*="game.js"]')?.src||'').split('?')[1]||'';
function libFile(m){return heroLoad[m]||(heroLoad[m]=new Promise((ok,no)=>{const go=left=>{const e=document.createElement('script');e.src=`lib/${m}.js?${VER}`;e.onload=ok;
  e.onerror=()=>{e.remove();if(left)return setTimeout(go,1200,left-1);delete heroLoad[m];no(new Error('could not load '+m))};document.head.append(e)};go(2)}))}
function heroFile(m){if(window[HERO_FILE[m]])return;return libFile(m).catch(e=>{$('loadT').textContent='A champion could not be loaded. Check your connection, then reload the page.';throw e})}
// the surface pack is optional: if it cannot be loaded, everything keeps its smooth look
let surfP=null;const loadSurf=()=>surfP||(surfP=(async()=>{try{if(!renderer.capabilities.isWebGL2)return;await libFile('surf');const im=new Image();im.src='data:image/jpeg;base64,'+window.SURF;window.SURF=null;await im.decode();
  const n=im.width,L=im.height/n,c=document.createElement('canvas');c.width=n;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const t=new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0,0,n,im.height).data.buffer),n,n,L);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
  SURF.uSurf.value=t;SURF.uDet.value=gfxQ().det}catch(e){console.warn('surface detail off',e)}})());
async function avatar(ch){
  await loadSurf();
  if(HERO_FILE[ch.model])await heroFile(ch.model);
  const gl=ch.model==='lucy'?await lucyModel():ch.model==='clawman'?await clawModel():ch.model==='pandaman'?await pandaModel():ch.model==='yellowman'?await yellowModel():await mpModel(ch),scn=gl.scene,wrap=new THREE.Group(),tip=new THREE.Group(),inner=new THREE.Group(),model=new THREE.Group();
  wrap.add(tip);tip.add(inner);inner.add(model);model.add(scn);scn.updateMatrixWorld(true); // model space: +Z forward, +Y up, feet at 0
  const bones={};scn.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.castShadow=true;o.receiveShadow=o.name!=='mp_tufts';o.frustumCulled=false}});
  const B={},axis={};for(const k in BN)B[k]=bones[BN[k]];for(const n of CTRL)axis[n]=B[NEXT[n]].position.clone().normalize();
  const av={ch,wrap,tip,inner,model,B,bones,axis,pw:{},aim:{},extra:{},glows:[],acts:{}};
  {const names=Object.keys(bones),S=scn.matrixWorld.clone().invert();av.rest={scn,names,inv:names.map(n=>S.clone().multiply(bones[n].matrixWorld).invert())}}
  const body=gl.body;
  if(gl.lucy||gl.hero){const H=gl.lucy||gl.hero;av.lucy=gl.lucy;av.hero=gl.hero;av.bodyM={emissive:H.flash};av.suitU=H.u}else{ // the creator's own models keep their own materials
  // bind-pose positions drive the costume pattern
  const p=body.geometry.attributes.position,bind=new Float32Array(p.count*3),t=new THREE.Vector3();
  for(let i=0;i<p.count;i++){t.fromBufferAttribute(p,i).applyMatrix4(body.matrixWorld);bind.set([t.x,t.y,t.z],i*3)}
  body.geometry.setAttribute('aBind',new THREE.BufferAttribute(bind,3));
  body.material=suitMaterial(body.material,ch,av,bones);av.bodyM=body.material;
  if(gl.hair&&ch.hairGlow){const m=gl.hair.material;m.emissive=new THREE.Color(ch.accent);m.emissiveIntensity=ch.hairGlow;av.glows.push([m,ch.hairGlow])}}
  const U=.01*ch.scale;model.scale.setScalar(1.8*ch.scale*(ch.rscale||1)/BODYH[ch.body]);for(const [n,k] of Object.entries(ch.boneScale||{}))bones[n]?.scale.setScalar(k); // proportions: e.g. a brute's huge chest and fists with a smaller head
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
    scn.traverse(o=>{if(o.isMesh){o.material=gm;o.castShadow=false}});av.bodyM={emissive:new THREE.Color()};av.suitU={uGlowK:{},uTime:{}};av.mixer=new THREE.AnimationMixer(scn);av.clips={};av.rim={dispose(){}};return av}
  av.faceI=gl.face;av.teeth=gl.teeth;BUILD[ch.id](av,{add,seg,both,glow});if(!av.lucy&&!av.hero)dress(av);
  av.clips=clipCache[ch.model||ch.id]||(clipCache[ch.model||ch.id]=withFight(buildClips(window.ANIMS[ch.body],scn),ch.body,scn));
  av.mixer=new THREE.AnimationMixer(scn);
  // breathing: the idle loop layered additively on whatever stance is playing
  const br=THREE.AnimationUtils.makeClipAdditive(av.clips.Idle_Loop.clone());br.tracks=br.tracks.filter(t=>!t.name.startsWith('pelvis.position'));
  av.breath=av.mixer.clipAction(br);av.breath.blendMode=THREE.AdditiveAnimationBlendMode;av.breath.setEffectiveWeight(0);av.breath.play();av.fl=0;
  if(ch.echo){av.echo=await avatar({...ch,echo:false,ghost:true});av.echoBones=Object.keys(av.bones).filter(n=>av.echo.bones[n]);av.hist=[]}
  guardMesh(av);
  av.rim=new THREE.PointLight(new THREE.Color(ch.accent),Math.min(ch.rimI||2.4,2.4),2.6);wrap.add(av.rim); // coloured back light in the hero's shard colour
  return av}
// ----- capes: a sheet of cloth hung from the shoulders. Points fall, trail behind movement and rest against the back, legs and floor. Display only
const CAPE={X:13,Y:15};
function cape(av,add,color,w,h,pos){const{X:NX,Y:NY}=CAPE,p=[],uv=[],ix=[];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX,v=j/NY,a=(u-.5)*PI*.92,r=w*(.36+.2*v)+Math.sin(u*PI*7)*w*.055*(.35+v);p.push(Math.sin(a)*r,-v*h,-Math.cos(a)*r);uv.push(u,v)} // hung in folds, so there is spare cloth to swing
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=add('Spine2',new THREE.Mesh(g,grain(std(color,{roughness:.82,side:THREE.DoubleSide,envMapIntensity:.6}),1,5,.5,{uv:[w*.022,h*.011],hem:av.ch.suit.trim})),pos);m.frustumCulled=false;
  const L=[],id=(i,j)=>j*(NX+1)+i,len=(a,b)=>Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2]),tie=(a,b,k)=>L.push([a,b,len(a,b),k]);
  for(let j=1;j<=NY;j++)for(let i=0;i<=NX;i++){tie(id(i,j-1),id(i,j),1);if(i<NX){tie(id(i,j),id(i+1,j),.8);tie(id(i,j-1),id(i+1,j),.25);tie(id(i+1,j-1),id(i,j),.25)}if(j>1)tie(id(i,j-2),id(i,j),.35)} // the last one keeps the cloth from folding sharply
  av.extra.cape={mesh:m,base:g.attributes.position.array.slice(),L,h,left:0}}
const _cM=new THREE.Matrix4(),_cV=new THREE.Vector3(),_cA=new THREE.Vector3(),_cB=new THREE.Vector3(),CAPE_BODY=[['Hips','Spine2',.165],['Spine2','Neck',.15],['RightUpLeg','RightLeg',.115],['LeftUpLeg','LeftLeg',.115],['RightLeg','RightFoot',.085],['LeftLeg','LeftFoot',.085],['RightArm','RightForeArm',.07],['LeftArm','LeftForeArm',.07]];
function capeTick(av,C,dt,t){const m=C.mesh,b=C.base,W=CAPE.X+1,n=b.length/3;m.updateWorldMatrix(true,false);const M=m.matrixWorld,s=av.ch.scale;
  _cV.set(b[0],b[1],b[2]).applyMatrix4(M);const far=C.p&&Math.hypot(_cV.x-C.p[0],_cV.y-C.p[1],_cV.z-C.p[2])>1.1;
  if(!C.p||far){C.p=new Float32Array(n*3);for(let i=0;i<n;i++)_cV.fromArray(b,i*3).applyMatrix4(M).toArray(C.p,i*3);C.q=C.p.slice();if(!C.unit){C.unit=_cV.setFromMatrixColumn(M,1).length()}}
  const p=C.p,q=C.q,k=C.unit;C.left=Math.min(C.left+dt,.05);
  if(C.left>=1/75){const caps=CAPE_BODY.map(([a,c,r])=>[av.B[a].getWorldPosition(new THREE.Vector3()),av.B[c].getWorldPosition(new THREE.Vector3()),r*s*1.06]),fwd=_cA.set(0,0,1).transformDirection(av.wrap.matrixWorld).clone();
    while(C.left>=1/75){C.left-=1/60;const g=-9.8/3600,wd=.0009*(1+Math.sin(t*.031)+.6*Math.sin(t*.083));
      for(let i=0;i<W;i++){_cV.fromArray(b,i*3).applyMatrix4(M).toArray(p,i*3);_cV.toArray(q,i*3)}
      for(let i=W;i<n;i++){const o=i*3,f=wd*(1+.7*Math.sin(i*.9+t*.11));for(let e=0;e<3;e++){const v=(p[o+e]-q[o+e])*.972;q[o+e]=p[o+e];p[o+e]+=cl(v,-.09,.09)+(e===1?g:0)-(e===0?fwd.x*f:0)}}
      for(let r=0;r<4;r++){for(const[a,c,l,w]of C.L){const A=a*3,B=c*3,x=p[B]-p[A],y=p[B+1]-p[A+1],z=p[B+2]-p[A+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6,e=(d-l*k)/d*w,ka=a<W?0:.5,kb=a<W?1:.5;p[A]+=x*e*ka;p[A+1]+=y*e*ka;p[A+2]+=z*e*ka;p[B]-=x*e*kb;p[B+1]-=y*e*kb;p[B+2]-=z*e*kb}
        if(r&1)for(let i=W;i<n;i++){const o=i*3;_cV.fromArray(p,o);for(const[a,c,rr]of caps){_cB.subVectors(c,a);const u=cl(_cA.subVectors(_cV,a).dot(_cB)/_cB.lengthSq(),0,1);_cA.copy(a).addScaledVector(_cB,u);const x=_cV.x-_cA.x,y=_cV.y-_cA.y,z=_cV.z-_cA.z,d=Math.sqrt(x*x+y*y+z*z);if(d<rr){const back=Math.max(0,x*fwd.x+z*fwd.z)>rr*.3?-1:1,e=rr/(d||1);_cV.set(_cA.x+x*e*back,_cA.y+y*e,_cA.z+z*e)}}
          if(_cV.y<.03){_cV.y=.03;q[o]=lerp(q[o],_cV.x,.5);q[o+2]=lerp(q[o+2],_cV.z,.5)}_cV.toArray(p,o)}}}}
  _cM.copy(M).invert();const a=m.geometry.attributes.position;for(let i=0;i<n;i++)_cV.fromArray(p,i*3).applyMatrix4(_cM).toArray(a.array,i*3);a.needsUpdate=true;m.geometry.computeVertexNormals()}
// ----- props and armour pieces: plain boxes get bevelled edges, and every metal, leather, wood and stone surface its own grain
const slabs=new Map(),bevelBox=(x,y,z)=>{const k=[x,y,z].map(v=>v.toPrecision(3)).join();if(slabs.has(k))return slabs.get(k);const b=Math.min(x,y,z)*.16,w=x/2-b,h=y/2-b,sh=new THREE.Shape();sh.moveTo(-w,-h);sh.lineTo(w,-h);sh.lineTo(w,h);sh.lineTo(-w,h);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:z-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1});g.translate(0,0,b-z/2);slabs.set(k,g);SHARED_GEO.add(g);return g};
// a boulder: a ball cut by random planes, with worn edges
const boulders=[];const boulder=i=>boulders[i%=5]||(boulders[i]=(()=>{let sd=i*977+13;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,P=Array.from({length:17},()=>[new THREE.Vector3(r()-.5,r()-.5,r()-.5).normalize(),.72+.28*r()]),g=new THREE.IcosahedronGeometry(1,7),a=g.attributes.position,v=new THREE.Vector3();
  for(let k=0;k<a.count;k++){v.fromBufferAttribute(a,k).normalize();let s=0;for(const[n,h]of P)s+=Math.max(0,v.dot(n)/h)**22;const d=s**(-1/22)*(1+.018*Math.sin(v.x*19+i)*Math.sin(v.y*23)*Math.sin(v.z*17));a.setXYZ(k,v.x*d,v.y*d,v.z*d)}
  g.deleteAttribute('normal');g.deleteAttribute('uv');const seen=new Map(),ix=[],pos=[];for(let k=0;k<a.count;k++){const key=[a.getX(k),a.getY(k),a.getZ(k)].map(q=>q.toFixed(4)).join();if(!seen.has(key)){seen.set(key,pos.length/3);pos.push(a.getX(k),a.getY(k),a.getZ(k))}ix.push(seen.get(key))}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));o.setIndex(ix);o.computeVertexNormals();SHARED_GEO.add(o);return o})());
function dress(av){const done=new Set();let bi=0;const one=o=>{const m=o.material;if(!o.isMesh||Array.isArray(m)||m.type!=='MeshStandardMaterial'||m.map||!m.color.getHex()||Object.hasOwn(m,'onBeforeCompile')&&!done.has(m))return;
    if(o.geometry===BOX&&Math.min(o.scale.x,o.scale.y,o.scale.z)>0&&!o.children.length){o.geometry=bevelBox(o.scale.x,o.scale.y,o.scale.z);o.scale.set(1,1,1)}
    if(o.geometry===DOD&&m.roughness>.95){if(m.name!=='fur'){o.geometry=boulder(bi++);m.flatShading=false}}
    if(done.has(m))return;done.add(m);
    if(o.name==='mp_boots'){grain(m,2,9,.8,{shoe:av.suitU.uAnkle.value});return}
    m.metalness>.45?grain(m,3,5,.5,{rough:.35,cav:.4}):m.roughness>.95?grain(m,6,2.2,1):grain(m,2,7,.7)};
  av.wrap.traverse(one);av.extra.weapon?.traverse(one);av.extra.fly?.tilt.traverse(one)}
// ----- Glint's jacket and boot shafts: cloth grown from his own body. The surface is relaxed so it spans the muscles, pushed outward, wrinkled, and trimmed to its cut in the shader
let jacketGeo=null;
function glintJacket(body,U){if(jacketGeo)return jacketGeo;const B=body.geometry,P=B.attributes.aBind.array,ix=B.index.array,S0=B.attributes.skinIndex.array,W0=B.attributes.skinWeight.array,v=k=>U[k].value,nk=v('uNeck'),wa=v('uWaist'),wr=v('uWrist'),sh=v('uShoulder'),el=v('uElbow'),an=v('uAnkle');
  const inside=i=>{const x=Math.abs(P[i*3]),y=P[i*3+1];return x>sh?x<wr+.03&&y>wa:y>wa+.06&&y<nk+.075||y>an-.01&&y<an+.25};
  const id=new Map(),of=[],src=[],tri=[];for(let t=0;t<ix.length;t+=3){const q=[ix[t],ix[t+1],ix[t+2]];if(!q.every(inside))continue;for(const i of q){const key=[0,1,2].map(k=>Math.round(P[i*3+k]*2e4)).join();let j=id.get(key);if(j===undefined){id.set(key,j=src.length);src.push(i)}tri.push(j)}}
  const n=src.length,p0=new Float32Array(n*3),nb=Array.from({length:n},()=>new Set());src.forEach((i,j)=>{for(let k=0;k<3;k++)p0[j*3+k]=P[i*3+k]});for(let t=0;t<tri.length;t+=3)for(let k=0;k<3;k++){nb[tri[t+k]].add(tri[t+(k+1)%3]);nb[tri[t+(k+1)%3]].add(tri[t+k])}
  const adj=nb.map(q=>[...q]),relax=(a,it,w)=>{for(;it--;){const o=a.slice();for(let j=0;j<n;j++)for(let k=0;k<3;k++){let m=0;for(const q of adj[j])m+=o[q*3+k];a[j*3+k]=o[j*3+k]*(1-w)+w*m/adj[j].length}}return a},
    normals=a=>{const N=new Float32Array(n*3);for(let t=0;t<tri.length;t+=3){const[i,j,k]=[tri[t]*3,tri[t+1]*3,tri[t+2]*3],x=a[j]-a[i],y=a[j+1]-a[i+1],z=a[j+2]-a[i+2],X=a[k]-a[i],Y=a[k+1]-a[i+1],Z=a[k+2]-a[i+2],c=[y*Z-z*Y,z*X-x*Z,x*Y-y*X];for(const q of[i,j,k])for(let e=0;e<3;e++)N[q+e]+=c[e]}for(let j=0;j<n;j++){const l=Math.hypot(N[j*3],N[j*3+1],N[j*3+2])||1;for(let e=0;e<3;e++)N[j*3+e]/=l}return N};
  const N0=normals(p0),q=relax(p0.slice(),14,.6),cut=q.slice(),N1=normals(q),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  {const far=relax(q.slice(),30,.6);for(let j=0;j<n;j++){const w=ss(sh+.12,sh+.02,Math.abs(p0[j*3]))*ss(wa+.15,wa+.25,p0[j*3+1]);cut[j*3+1]+=(far[j*3+1]-cut[j*3+1])*w}}
  for(let j=0;j<n;j++){const x=Math.abs(p0[j*3]),y=p0[j*3+1],z=p0[j*3+2],boot=y<wa,arm=x>sh;let off=.017,wk=0;
    if(boot)off=.016+.007*ss(an+.15,an+.19,y);
    else if(arm){const a=Math.atan2(z,y-v('uArmY'));off=.019+.006*Math.exp(-(((x-el)/.09)**2))-.008*ss(wr-.075,wr-.05,x);wk=.0042*(Math.exp(-(((x-el)/.07)**2))+.8*Math.exp(-(((x-wr+.1)/.05)**2))+.35)*Math.sin(x*150+Math.sin(a*2+x*22)*2.2+(p0[j*3]>0?1:0))*(1-ss(wr-.07,wr-.05,x))}
    else{off=.018+.01*ss(wa+.24,wa+.1,y)+.026*ss(nk-.035,nk+.05,y);wk=.003*Math.sin(y*85+Math.sin(x*30+z*18)*2.6)*ss(wa+.32,wa+.12,y)}
    {let h=0;for(let k=0;k<3;k++)h+=(q[j*3+k]-p0[j*3+k])*N1[j*3+k];for(let k=0;k<3;k++)q[j*3+k]=p0[j*3+k]+N1[j*3+k]*(h+off+wk)} // only outward: sliding sideways would let the chest cut through
    let d=0;for(let k=0;k<3;k++)d+=(q[j*3+k]-p0[j*3+k])*N0[j*3+k];const need=boot?.007:.009;if(d<need)for(let k=0;k<3;k++)q[j*3+k]+=N0[j*3+k]*(need-d)}
  relax(q,1,.35);const M=normals(q),G=new THREE.BufferGeometry(),si=new Uint8Array(n*4),sw=new Uint8Array(n*4);src.forEach((i,j)=>{for(let k=0;k<4;k++){si[j*4+k]=S0[i*4+k];sw[j*4+k]=W0[i*4+k]}});
  G.setAttribute('position',new THREE.BufferAttribute(q,3));G.setAttribute('normal',new THREE.BufferAttribute(M,3));G.setAttribute('aBind',new THREE.BufferAttribute(cut,3)); // seams follow the relaxed cloth, so they run straight over the muscles
  G.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));G.setIndex(tri);SHARED_GEO.add(G);return jacketGeo=G}
function jacketMat(U){const m=new THREE.MeshStandardMaterial({roughness:.6,envMapIntensity:.6,side:2});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aBind;varying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=aBind;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vB;uniform vec3 uGlow;uniform float uNeck,uShoulder,uWrist,uWaist,uArmY,uAnkle,uGlowK,uBlood;float jG=0.,jR=.6;
float jl(float d,float w){return 1.-smoothstep(w*.5,w,abs(d));}
float jh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float jn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(jh(i),jh(i+vec3(1,0,0)),f.x),mix(jh(i+vec3(0,1,0)),jh(i+vec3(1,1,0)),f.x),f.y),mix(mix(jh(i+vec3(0,0,1)),jh(i+vec3(1,0,1)),f.x),mix(jh(i+vec3(0,1,1)),jh(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 jacket(){float ax=abs(vB.x),y=vB.y;vec3 blk=vec3(.011,.0105,.013),wht=vec3(.74,.69,.67)*(.9+.12*jn(vB*28.));
 if(y<uWaist){float top=uAnkle+.2;if(y>top)discard;jR=.4;return blk*(1.-.6*jl(y-top+.02,.006))*(.8+.4*jn(vB*60.));}
 float hem=uWaist+.1,cuff=uWrist-.022,col=uNeck+.052-.03*smoothstep(.0,.08,vB.z),w=.066+.024*smoothstep(hem,uNeck-.02,y);bool arm=ax>uShoulder;
 if(arm?ax>cuff:(y<hem||y>col||(vB.z>-.045*smoothstep(uNeck-.06,uNeck-.01,y)&&ax<w)))discard;
 float yl=uArmY-.055+(ax-.08)*.28,d=max(ax-uShoulder-.105,min(uShoulder+.03-ax,yl-y));bool dark=d<0.;
 vec3 c=dark?blk*(.8+.5*jn(vB*40.)):wht;jG=jl(d,.0055);if(dark)jR=.5;
 if(arm){float k=ax-(cuff-.058);if(k>0.){c=blk;jR=.7;}jG=max(jG,jl(k,.0055));float wl=jl(ax-cuff+.014,.008);c=mix(c,wht,wl);c*=1.-.45*jl(ax-(uShoulder+.21),.002);}
 else{float k=y-hem-.024;if(k<0.){c=blk;jR=.7;}jG=max(jG,jl(k,.0055));if(vB.z>0.&&dark)jG=max(jG,jl(ax-w-.003,.006));jG=max(jG,jl(y-col+.003,.006)*step(uNeck-.02,y));c*=1.-.35*jl(ax-w-.014,.0025)*step(0.,vB.z);}
 if(!gl_FrontFacing){c=blk*1.6+c*.12;jG*=.3;}
 if(uBlood>.01){float bn=jn(vB*11.)*.55+jn(vB*37.)*.3+jn(vec3(vB.x*60.,y*7.,vB.z*60.))*.15,th=.88-uBlood*.25,m=smoothstep(th,th+.03,bn);c=mix(c,vec3(.13,.003,.005),m*.92);jR=mix(jR,.2,m);jG*=1.-m;}
 return c;}`).replace('#include <map_fragment>','diffuseColor.rgb=jacket();').replace('#include <roughnessmap_fragment>','float roughnessFactor=jR;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uGlow*jG*1.7*uGlowK;')};
  m.customProgramCacheKey=()=>'glintjacket';return m}
// his laser: a white-hot core inside a pink sheath, from the visor to the opponent
const eyeBeamMat=()=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color('#ff2fc4')},t:{value:0},k:{value:1},L:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec3 n,v;varying float y;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;y=position.y;gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform vec3 c;uniform float t,k,L;varying vec3 n,v;varying float y;void main(){vec3 N=normalize(n+vec3(1e-5));vec3 V=normalize(v);float f=clamp(abs(dot(N,V)),0.,1.),a=y*L,w=.82+.18*sin(a*5.-t*60.)*sin(a*2.1-t*37.);float core=smoothstep(.86,.97,f),body=pow(max(f,.0001),5.);gl_FragColor=vec4((c*(body*1.5+pow(max(f,.0001),1.6)*.22)+vec3(1.,.86,.97)*core*2.6)*w*k,1.);}'});
let starTex=null;const eyeStar=()=>{if(!starTex){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.globalCompositeOperation='lighter';const blob=(rx,ry,a)=>{g.save();g.translate(128,128);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(255,235,250,${a})`);q.addColorStop(.3,`rgba(255,80,205,${a*.55})`);q.addColorStop(1,'rgba(255,20,170,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};blob(60,60,1);blob(127,7,1);blob(7,90,.8);blob(110,16,.35);starTex=new THREE.CanvasTexture(c);starTex.encoding=THREE.sRGBEncoding}
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:starTex,color:new THREE.Color(1.6,1.6,1.6),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false,fog:false}));m.visible=false;m.renderOrder=8;return m};
const _gA=new THREE.Vector3(),_gB=new THREE.Vector3();
function glintTick(f,av,t){const e=av.extra,p=game?.proj?.find(p=>p.o===f&&p.eye&&p.delay<=0),m=e.beam;m.visible=!!p&&!XR;e.beamHit=null;const ck=f.state==='ult'&&game?.cine?.f===f?1-game.cine.t/80:0;e.eye.getWorldPosition(_gA);
  e.star.visible=ck>.02&&!XR;if(ck){e.star.position.copy(av.wrap.worldToLocal(_gB.copy(_gA)));e.star.scale.setScalar((.35+1.5*ck*ck)*(.92+.08*Math.sin(t*1.3)))}if(!m.visible)return;
  const foe=other(f),fx=foe.x,ahead=(fx-f.x)*f.dir>30,ty=cl(foe.y-118*foe.ch.scale,p.y-45,p.y+45),solo=game.F.length<3&&ahead&&foe.state!=='down'&&Math.abs(foe.y-118*foe.ch.scale-p.y)<100,D=Math.max(120,Math.abs(fx-f.x));
  _gB.set(wx(f.x+f.dir*D),wy(ty),0).sub(_gA);if(!solo)_gB.multiplyScalar(30/Math.max(.5,_gB.length()));_gB.add(_gA);if(solo)e.beamHit=[sx(_gB.x),sy(_gB.y)];
  av.wrap.worldToLocal(_gA);av.wrap.worldToLocal(_gB);m.position.copy(_gA);_gB.sub(_gA);const L=_gB.length(),r=.105*Math.min(1,p.life/9)*(.92+.12*Math.sin(t*1.7));m.scale.set(r,L,r);m.quaternion.setFromUnitVectors(UP,_gB.divideScalar(L));m.material.uniforms.t.value=t/60;m.material.uniforms.L.value=L}
const BUILD={
 glint(av,{add,glow}){const body=av.model.getObjectByName('mp_body'),e=av.extra,J=new THREE.SkinnedMesh(glintJacket(body,av.suitU),jacketMat(av.suitU));J.name='mp_jacket';J.castShadow=J.receiveShadow=true;J.frustumCulled=false;body.parent.add(J);J.bind(body.skeleton,body.bindMatrix);
  const boots=av.model.getObjectByName('mp_boots');if(boots){const m=boots.material;m.metalness=.1;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vSole;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSole=position.y;transformed+=vec3(normal.x,vSole<.036?0.:normal.y*.5,normal.z)*(vSole<.036?.014:.008*(1.-smoothstep(.09,.13,vSole)));');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSole;').replace('#include <map_fragment>','if(vSole<.04)diffuseColor.rgb=vec3(.72,.68,.66)*(vSole<.034?1.:.1);')};m.customProgramCacheKey=()=>'glintboot'} // white soles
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
 clawman(){},
 pandaman(){},
 yellowman(){},
 dt(av,{add,both,glow}){
  const hair=std('#15110f',{roughness:.9}),bead=std('#4a2a18',{roughness:.6}),coil=std('#2f6f66',{metalness:.7,roughness:.35});
  add('Head',new THREE.Mesh(SPH,hair),[0,22,-3],[6.5,6,6.5]);
  const beads=new THREE.Group();for(let i=0;i<22;i++){const a=i/22*PI*2,m=new THREE.Mesh(SPH,bead);m.position.set(Math.sin(a)*13.5,-Math.max(0,Math.cos(a))*9,Math.cos(a)*(Math.cos(a)>0?14:11)+5);m.scale.setScalar(1.25);beads.add(m)}
  av.B.Spine2.attach(add('Neck',beads,[0,-1,7.5])); // hangs from the neck, moves with the chest
  both((s,x)=>{const t=add(s+'Arm',new THREE.Mesh(new THREE.TorusGeometry(8,1.1,8,20),coil),[x*13,0,0],[1,1,1],[0,PI/2,0]);t.castShadow=true});
  const g=new THREE.Group(),silver=std('#d8e0ea',{metalness:1,roughness:.2,emissive:new THREE.Color(av.ch.accent),emissiveIntensity:.3}),wood=std('#3a2618',{roughness:.6}),tipM=glow(av.ch.accent,3);
  const shaft=new THREE.Mesh(CYL,wood);shaft.scale.set(.022,1.75,.022);shaft.position.y=.33;g.add(shaft);
  const base=new THREE.Mesh(BOX,silver);base.scale.set(.2,.035,.035);base.position.y=1.22;g.add(base);
  const mid=new THREE.Mesh(new THREE.ConeGeometry(.032,.42,6),silver);mid.position.y=1.45;g.add(mid);
  for(const sd of[-1,1]){const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(sd*.1,1.22,0),new THREE.Vector3(sd*.16,1.32,0),new THREE.Vector3(sd*.13,1.48,0),new THREE.Vector3(sd*.07,1.58,0)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.016,6),silver))}
  for(const [x,y] of[[0,1.67],[-.07,1.59],[.07,1.59]]){const tp=new THREE.Mesh(SPH,tipM);tp.scale.setScalar(.018);tp.position.set(x,y,0);g.add(tp)}
  const drum=new THREE.Group();for(const sd of[-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(.055,.08,14),std('#8a5a30',{roughness:.7}));c.position.y=sd*.04;c.rotation.x=sd>0?PI:0;drum.add(c)}
  drum.position.set(0,1.08,0);drum.rotation.z=PI/2;g.add(drum);
  g.traverse(o=>o.castShadow=true);av.extra.weapon=g},
 chris(av){
  const steel=std('#dfe6ee',{metalness:1,roughness:.18,emissive:new THREE.Color(av.ch.accent),emissiveIntensity:.25}),dark=std('#1a1c22',{metalness:.6,roughness:.4}),brass=std('#b8893a',{metalness:1,roughness:.3});
  const g=new THREE.Group();
  const grip=new THREE.Mesh(CYL,dark);grip.scale.set(.02,.26,.02);grip.position.y=-.02;g.add(grip);
  const guard=new THREE.Mesh(BOX,brass);guard.scale.set(.16,.025,.05);guard.position.y=.12;g.add(guard);
  const blade=new THREE.Mesh(BOX,steel);blade.scale.set(.05,1.05,.012);blade.position.y=.65;g.add(blade);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.036,.14,4),steel);tip.scale.z=.35;tip.position.y=1.24;tip.rotation.y=PI/4;g.add(tip);
  g.traverse(o=>o.castShadow=true);av.extra.weapon=g;av.extra.tipY=1.25},
 volkar(av,{add,both}){
  const gold=std('#d4a843',{metalness:1,roughness:.28});
  cape(av,add,'#163e8a',54,120,[0,12,-4]);
  both((s,x)=>add(s+'Arm',new THREE.Mesh(SPH,gold),[x*-1,5,-1],[10,6.5,10]));
  const g=new THREE.Group(),wood=std('#4a3020',{roughness:.6});
  const shaft=new THREE.Mesh(CYL,wood);shaft.scale.set(.022,1.3,.022);shaft.position.y=.2;g.add(shaft);
  for(const y of[0,.82]){const b=new THREE.Mesh(CYL,gold);b.scale.set(.034,.07,.034);b.position.y=y;g.add(b)}
  const blade=new THREE.Mesh(new THREE.ConeGeometry(.1,.55,4),std('#e8eef6',{metalness:1,roughness:.15,emissive:new THREE.Color(av.ch.accent),emissiveIntensity:.9}));blade.scale.z=.3;blade.position.y=1.08;g.add(blade);
  g.traverse(o=>o.castShadow=true);av.extra.weapon=g},
 kade(av,{add,seg,both,glow}){
  const pl=glow(av.ch.accent,3);
  both((s,x)=>seg(s+'ForeArm',.9,pl,{geo:BOX,from:1.05,to:2.6,k:1,d:4}));
  const vis=new THREE.CylinderGeometry(10.4,10.6,3.1,28,1,true,-1.25,2.5),fr=new THREE.CylinderGeometry(10.3,10.5,4.6,28,1,true,-1.32,2.64);add('Head',new THREE.Mesh(fr,std('#16202a',{metalness:.8,roughness:.3,side:2})),[0,9.9,2.1],[.92,1,1]);add('Head',new THREE.Mesh(vis,glow(av.ch.accent,1.5)),[0,9.9,2.35],[.92,1,1])},
 ravenna(av,{add,both}){
  cape(av,add,'#1c1026',44,95,[0,14,-4]);
  both((s,x)=>add(s+'Arm',new THREE.Mesh(new THREE.ConeGeometry(2.4,9,6),std('#3a2a50',{metalness:.6,roughness:.3})),[0,7,0],[1,1,1],[0,0,x*.4]))},
 bulwark(av,{add,seg,both,glow}){
  const rock=std('#6d645b',{roughness:1,flatShading:true}),lava=glow(av.ch.accent,2.8);
  both((s,x)=>{add(s+'Arm',new THREE.Mesh(DOD,rock),[x*-2,7,0],[11.5,9.5,11.5],[R(0,3),R(0,3),0]);
    add(s+'Hand',new THREE.Mesh(DOD,rock),[x*-4,0,0],[7.6,6.8,7.6],[R(0,3),R(0,3),0]);seg(s+'ForeArm',1.2,lava,{geo:BOX,from:.3,to:.8,k:1,d:9})});
  add('Spine2',new THREE.Mesh(DOD,rock),[0,4,-15],[20,17,9]);
  for(const [x,y] of[[-8,10],[9,15],[0,22]])add('Spine2',new THREE.Mesh(new THREE.ConeGeometry(4,12,5),rock),[x,y,-18],[1,1,1],[-.6,0,0])},
 viridia(av,{add,both,glow}){
  const sh=new THREE.Shape(),P=[[-12.5,6],[-9,3],[-4,2.1],[-1.2,1.7],[0,1.1],[1.2,1.7],[4,2.1],[9,3],[12.5,6],[10,1.2],[7,-1.6],[3.6,-2.6],[1.4,-1.6],[0,-.7],[-1.4,-1.6],[-3.6,-2.6],[-7,-1.6],[-10,1.2]];
  sh.moveTo(...P[0]);for(const q of P.slice(1))sh.lineTo(...q);sh.closePath();
  for(const sd of[-1,1]){const e=new THREE.Path(),E=[[1.2,.2],[2.6,.95],[4.4,1.05],[6.1,1.6],[5.6,.1],[4,-.95],[2.2,-.8]];e.moveTo(sd*E[0][0],E[0][1]);for(const q of E.slice(1))e.lineTo(sd*q[0],q[1]);e.closePath();sh.holes.push(e)}
  const mg=new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:true,bevelThickness:.2,bevelSize:.2,bevelSegments:1,curveSegments:4}),pa=mg.attributes.position,rr=7.6;
  const bend=(x,z)=>{const th=x/rr,t0=1.02,sg=Math.sign(x)||1;if(Math.abs(th)<=t0)return[(rr+z)*Math.sin(th),(rr+z)*Math.cos(th)-rr];const ex=Math.abs(x)-t0*rr; // past the cheekbones the wings flare out instead of wrapping into the hair
    return[sg*((rr+z)*Math.sin(t0)+Math.cos(t0)*ex*1.1),(rr+z)*Math.cos(t0)-rr-Math.sin(t0)*ex*.45]};
  for(let i=0;i<pa.count;i++){const [X2,Z2]=bend(pa.getX(i),pa.getZ(i));pa.setXYZ(i,X2,pa.getY(i),Z2)}mg.computeVertexNormals();
  const mask=add('Head',new THREE.Mesh(mg,std('#09090b',{metalness:.5,roughness:.22})),[0,10,12.2]);mask.castShadow=true;
  const gem=glow(av.ch.accent,3);for(const sd of[-1,1]){const [gx,gz]=bend(sd*12,.6);add('Head',new THREE.Mesh(SPH,gem),[gx,15.2,12.2+gz],[.6,.6,.6])}
  both((s,x)=>add(s+'Hand',new THREE.Mesh(SPH,glow(av.ch.accent,2.4)),[x*-3,0,0],[2.6,2.6,2.6]));
  cape(av,add,'#0b1a12',40,82,[0,14,-4])},
 mayavi(av,{add,both,glow}){
  const horn=std('#16191c',{roughness:.3,metalness:.45}),gold=std('#e8b848',{metalness:1,roughness:.22}),gem=glow(av.ch.accent,2.6),leather=std('#0b2a19',{roughness:.55,side:THREE.DoubleSide}),Z=new THREE.Vector3(0,0,1);
  for(const sd of[-1,1]){const crv=new THREE.CatmullRomCurve3([[6.5,15,3],[13,18,1.5],[19,25,0],[20,33,2],[16.5,39.5,6],[11,43,10]].map(([x,y,z])=>new THREE.Vector3(sd*x,y,z))),N=14;
    for(let i=0;i<N;i++){const a=crv.getPoint(i/N),b=crv.getPoint((i+1)/N),dir=b.clone().sub(a).normalize(),r0=3.6*(1-i/N)+.35,r1=3.6*(1-(i+1)/N)+.35,mid=a.clone().add(b).multiplyScalar(.5);
      const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,dir));add('Head',new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,a.distanceTo(b)*1.1,10),i>=N-2?gold:horn),[mid.x,mid.y,mid.z],[1,1,1],[e.x,e.y,e.z]);
      if(i===2||i===7){const er=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Z,dir));add('Head',new THREE.Mesh(new THREE.TorusGeometry(r0*1.05,.3,6,18),gold),[mid.x,mid.y,mid.z],[1,1,1],[er.x,er.y,er.z])}}} // gold bands
  add('Head',new THREE.Mesh(new THREE.TorusGeometry(9.2,.55,8,32),gold),[0,14.5,1],[1,1,1.15],[PI/2,0,0]); // circlet
  add('Head',new THREE.Mesh(new THREE.OctahedronGeometry(1.3),gem),[0,15.2,11.6],[1,1.5,.6]); // brow gem
  add('Neck',new THREE.Mesh(new THREE.CylinderGeometry(10,13.5,10,16,1,true,.9,PI*2-1.8),leather),[0,4,-1]); // high open collar
  both((s,x)=>{add(s+'Arm',new THREE.Mesh(SPH,gold),[x*-1,5.5,0],[7.5,4,7.5]);add(s+'Arm',new THREE.Mesh(new THREE.ConeGeometry(1.4,5,6),gold),[x*-1.6,9.5,0],[1,1,1],[0,0,x*.5])}); // pauldrons with a spike
  cape(av,add,'#0d3a22',46,100,[0,14,-4])},
 dhamaka(av,{add,both,glow}){
  const white=std('#f2f2f4',{roughness:.9}),gold=std('#e6b93e',{metalness:1,roughness:.3}),clay=std('#b5562e',{roughness:.95}),hide=std('#3a2416',{roughness:.8}),mag=std('#7d8088',{roughness:.6,side:THREE.DoubleSide}),lens=glow('#ffb019',1.3),spark=glow(av.ch.accent,2.8);
  for(let i=0;i<13;i++){const a=(i-6)*.27,zz=i%2?3.5:-2.5,cn=new THREE.Mesh(new THREE.ConeGeometry(2.7,13+(i%3)*3,7),white);add('Head',cn,[Math.sin(a)*8.5,17.5+Math.cos(a)*5.5,zz],[1,1,1],[zz*-.06,0,-a*.95])} // white hair blown upward like a burst
  for(const sd of[-1,1]){
    add('Head',new THREE.Mesh(new THREE.TorusGeometry(2.5,.38,8,22),gold),[sd*3.2,8.9,11.2]);add('Head',new THREE.Mesh(CYL,lens),[sd*3.2,8.9,11.1],[2.4,.25,2.4],[PI/2,0,0])} // round amber glasses
  add('Head',new THREE.Mesh(BOX,gold),[0,9,11.3],[1.6,.5,.5]);
  add('Neck',new THREE.Mesh(new THREE.CylinderGeometry(10,13.5,10,16,1,true,.75,PI*2-1.5),mag),[0,4,-1]); // tall open collar
  cape(av,add,'#7d8088',58,134,[0,14,-4]); // long grey cape
  const P=[];for(let i=0;i<=6;i++){const u=i/6;P.push([9.5-u*21,13-u*29,10.5+Math.sin(u*PI)*5.5])}
  add('Spine2',new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(...q))),20,1.1,6),hide)); // bandolier of clay firecracker pots
  P.forEach((q,i)=>{if(!i||i>5)return;add('Spine2',new THREE.Mesh(SPH,clay),[q[0],q[1],q[2]+2],[3.1,2.7,3.1]);add('Spine2',new THREE.Mesh(CYL,i%2?spark:gold),[q[0],q[1]+3,q[2]+2],[.5,1.4,.5])});
  both((s,x)=>add(s+'Foot',new THREE.Mesh(new THREE.TorusGeometry(2.2,.9,6,12,PI*1.2),std('#6a3f22',{roughness:.7})),[0,-5.5,15.5],[1,1,1],[0,PI/2,.4])); // curled toes
  const g=new THREE.Group(),rod=new THREE.Mesh(CYL,white);rod.scale.set(.009,.5,.009);rod.position.y=.22;g.add(rod);const grip=new THREE.Mesh(SPH,std('#5a3a22',{roughness:.6}));grip.scale.set(.022,.04,.022);grip.position.y=-.02;g.add(grip);
  const tip=new THREE.Mesh(SPH,spark);tip.scale.setScalar(.02);tip.position.y=.48;g.add(tip);g.traverse(o=>o.castShadow=true);av.extra.weapon=g},
 pole(av,{glow}){const e=av.extra,scn=av.rest.scn,plate={metalness:.55,roughness:.36,envMapIntensity:1.1},M={red:std('#80080b',plate),dark:std('#2a292c',{metalness:.7,roughness:.42}),boot:std('#2b2a2c',{metalness:.6,roughness:.5}),steel:std('#8a8582',{metalness:.95,roughness:.3}),visor:std('#050405',{metalness:.4,roughness:.12}),burnt:std('#1a0503',{roughness:.9}),glow:glow('#ff7a24',3)};
  const fix=(b,m,g)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;scn.add(o);o.updateMatrixWorld(true);b.attach(o)},G=poleParts();for(const k in G){const[b,m]=k.split('|');fix(av.B[b],M[m],G[k])}
  // fingers: a block on every finger bone, so they curl and open with the hand
  const at=b=>scn.worldToLocal(b.getWorldPosition(new THREE.Vector3()));e.tips=[];e.fingers=[];
  for(const s of['l','r'])for(const n of['thumb','index','middle','ring','pinky']){for(let i=1;i<4;i++){const b=av.bones[`${n}_0${i}_${s}`],p=at(b),c=i<3?at(av.bones[`${n}_0${i+1}_${s}`]):p.clone().multiplyScalar(2).sub(at(av.bones[`${n}_02_${s}`])),L=c.distanceTo(p),o=new THREE.Mesh(BOX,M.dark);e.fingers.push([b,b.quaternion.clone()]);
      o.position.lerpVectors(p,c,.5);o.quaternion.setFromUnitVectors(UP,c.clone().sub(p).normalize());o.scale.set(n==='thumb'?.03:.036,L*.96,n==='thumb'?.03:.0225);o.castShadow=true;scn.add(o);o.updateMatrixWorld(true);b.attach(o);
      if(i===3){const t=new THREE.Object3D();t.position.copy(c);scn.add(t);t.updateMatrixWorld(true);b.attach(t);e.tips.push(t)}}}
  for(const s of['l','r'])av.bones['hand_'+s].scale.setScalar(1.35);av.wrap.add(e.arcs=arcMesh());
  const boots=av.model.getObjectByName('mp_boots');if(boots)boots.visible=false;const eyes=av.model.getObjectByName('mp_eyes');if(eyes)eyes.visible=false},
 onyx(av,{add,both,glow}){
  const plate=std('#16171c',{metalness:.9,roughness:.32}),edge=std('#34373f',{metalness:1,roughness:.25}),red=glow(av.ch.accent,3);
  const helm=new THREE.Mesh(DOD,std('#16171c',{metalness:.9,roughness:.32,flatShading:true}));add('Head',helm,[0,11.5,1.5],[11.6,13,13.2]);
  add('Head',new THREE.Mesh(BOX,edge),[0,5.6,12.6],[8.4,5,2.6]); // jaw plate
  add('Head',new THREE.Mesh(BOX,plate),[0,21,1],[3,2.4,18]); // crest ridge
  for(const sd of[-1,1]){const shp=new THREE.Shape();shp.moveTo(0,0);shp.lineTo(sd*4.6,1.4);shp.lineTo(sd*4.2,-.5);shp.lineTo(sd*.6,-1.1);shp.closePath();
    add('Head',new THREE.Mesh(new THREE.ExtrudeGeometry(shp,{depth:.6,bevelEnabled:false}),red),[sd*.7,12,14.2],[1.45,1.45,1.45],[0,sd*.45,0])}
  add('Neck',new THREE.Mesh(new THREE.CylinderGeometry(9.5,13,11,10),edge),[0,1,1.5]); // armoured collar
  add('Spine2',new THREE.Mesh(new THREE.CylinderGeometry(8,13.5,7,10),plate),[0,17,-1],[1.2,1,.8]); // armour yoke over the shoulders
  both((s,x)=>{add(s+'Arm',new THREE.Mesh(BOX,plate),[x*-1,6,0],[13,5,12],[0,0,x*.32]);add(s+'Arm',new THREE.Mesh(BOX,edge),[x*-1,8.6,0],[13.5,1,12.5],[0,0,x*.32]);
    for(let k=0;k<3;k++)add(s+'ForeArm',new THREE.Mesh(BOX,red),[x*(9+k*4),4.5,0],[2.2,.6,3.4])});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(4.6,1.1,8,24),edge);add('Spine2',ring,[0,3,13]);
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(1),red);add('Spine2',core,[0,3,13.4],[3.2,4,1.6]);av.extra.core=core},
 abra(av,{add,both,glow}){
  const coatM=std('#5a5854',{roughness:.8,side:THREE.DoubleSide}),skirt=new THREE.CylinderGeometry(18,25,56,16,6,true,PI*.2,PI*1.6);skirt.translate(0,-28,0);
  add('Hips',new THREE.Mesh(skirt,coatM),[0,6,-1],[1,1,.82]); // the coat hangs open from the hips to below the knee
  const lin=new THREE.CylinderGeometry(17.4,24.4,56,4,1,true,PI*.2,PI*.12);lin.translate(0,-28,0);const lm=std('#d9733a',{roughness:.7,side:THREE.DoubleSide});
  add('Hips',new THREE.Mesh(lin,lm),[0,6,-1],[1,1,.82]);const lin2=new THREE.CylinderGeometry(17.4,24.4,56,4,1,true,PI*1.68,PI*.12);lin2.translate(0,-28,0);add('Hips',new THREE.Mesh(lin2,lm),[0,6,-1],[1,1,.82]); // orange lining showing at the open edges
  const hairM=std('#1f1b19',{roughness:.85}),bronze=std('#c49a4e',{metalness:.9,roughness:.28,emissive:new THREE.Color('#3a2408'),emissiveIntensity:.6}),core=glow(av.ch.accent,3),rope=std('#b49a6c',{roughness:.95});
  const mc=new THREE.CatmullRomCurve3([new THREE.Vector3(-4.6,-1.8,-1.2),new THREE.Vector3(-2.6,.1,.1),new THREE.Vector3(0,.35,.5),new THREE.Vector3(2.6,.1,.1),new THREE.Vector3(4.6,-1.8,-1.2)]);
  add('Head',new THREE.Mesh(new THREE.TubeGeometry(mc,20,.85,8),hairM),[0,4.9,11.1]); // thick moustache
  for(let i=0;i<3;i++)add('Spine2',new THREE.Mesh(new THREE.TorusGeometry(7.5-i*.6,1.1,6,20),rope),[4-i*.6,3-i*1.8,9.5+i*.4],[1,1.25,.45],[0,0,.75]); // coiled rope across the chest
  const sh=new THREE.Group(); // bronze scallop shell with a glowing core
  for(let i=0;i<9;i++){const a=(i-4)*.3,rg=new THREE.Group(),rb=new THREE.Mesh(CYL,bronze);rb.scale.set(1.7,15,.9);rb.rotation.x=PI/2;rb.position.z=8.5;rg.add(rb);rg.rotation.y=a;sh.add(rg)}
  const rim=new THREE.Mesh(new THREE.TorusGeometry(15.5,1,6,24,PI*.85),bronze);rim.rotation.x=PI/2;rim.rotation.z=-PI*.075+PI/2;sh.add(rim);
  const c0=new THREE.Mesh(SPH,core);c0.scale.set(3,2.4,3);sh.add(c0);
  sh.traverse(o=>o.castShadow=true);add('LeftForeArm',sh,[13,6,0],[1.25,1.25,1.25],[0,PI/2,0]);
  both((s,x)=>{for(let k=0;k<3;k++)add(s+'Hand',new THREE.Mesh(SPH,core),[x*(5+k*.1),.8,1.6-k*1.6],[.55,.55,.55])})},
 thunraz(av,{add,seg,both,glow}){
  const iron=std('#8a929c',{metalness:.9,roughness:.32}),dark=std('#4c535c',{metalness:.85,roughness:.45}),gold=std('#d4a843',{metalness:1,roughness:.28}),fur=std('#4e3d2e',{roughness:1,flatShading:true,name:'fur'}),hide=std('#3a2616',{roughness:.85}),rune=glow(av.ch.accent,2.6);
  cape(av,add,'#26344c',54,104,[0,14,-4]); // storm-blue cloak under a fur mantle
  both((s,x)=>{add(s+'Arm',new THREE.Mesh(DOD,fur),[x*-1,5,-1],[10,5.2,10],[.4,x*.6,0]);add(s+'Arm',new THREE.Mesh(DOD,fur),[x*-5,3,-4],[7,4.2,7],[1.1,x*.3,.5]);
    seg(s+'ForeArm',5.3,iron,{geo:CYL,from:.3,to:.97,k:1});seg(s+'ForeArm',6,gold,{geo:CYL,from:.24,to:.33,k:1});seg(s+'ForeArm',5.8,dark,{geo:CYL,from:.6,to:.68,k:1}); // iron gauntlets
    seg(s+'Arm',6.6,gold,{geo:CYL,from:.6,to:.7,k:1})}); // arm rings
  add('Spine2',new THREE.Mesh(DOD,fur),[0,13,-9],[15,6,7],[.3,0,0]);
  add('Hips',new THREE.Mesh(CYL,gold),[0,7.5,13.6],[5.6,1.6,5.6],[PI/2,0,0]);add('Hips',new THREE.Mesh(BOX,rune),[0,7.5,14.6],[1.1,6,.6]);add('Hips',new THREE.Mesh(BOX,rune),[0,7.5,14.6],[5.4,1.1,.6]);
  const g=new THREE.Group(),wood=std('#3a2618',{roughness:.7}),head=std('#8a929c',{metalness:.9,roughness:.34,emissive:new THREE.Color(av.ch.accent),emissiveIntensity:.22});
  const part=(geo,mat,sc,pos)=>{const m=new THREE.Mesh(geo,mat);m.scale.set(...sc);m.position.set(...pos);g.add(m);return m};
  part(CYL,wood,[.024,.4,.024],[0,.06,0]);for(let i=0;i<5;i++)part(CYL,hide,[.029,.022,.029],[0,-.07+i*.045,0]); // short leather-wrapped handle
  part(CYL,iron,[.036,.03,.036],[0,-.15,0]);part(SPH,rune,[.02,.02,.02],[0,-.18,0]);part(CYL,gold,[.034,.03,.034],[0,.235,0]);
  part(BOX,head,[.32,.2,.19],[0,.36,0]);
  for(const sd of[-1,1]){part(BOX,iron,[.035,.225,.215],[sd*.15,.36,0]);part(BOX,dark,[.02,.17,.16],[sd*.175,.36,0])}
  part(BOX,gold,[.325,.02,.195],[0,.455,0]);part(BOX,gold,[.325,.02,.195],[0,.265,0]);
  for(const fz of[-1,1]){part(BOX,rune,[.02,.13,.01],[0,.36,fz*.097]);part(BOX,rune,[.085,.016,.01],[.04,.385,fz*.097]).rotation.z=-.7;part(BOX,rune,[.085,.016,.01],[.04,.335,fz*.097]).rotation.z=.7} // thorn rune on both faces
  g.traverse(o=>o.castShadow=true);av.extra.weapon=g},
 mohan(av,{add,both,glow}){
  const mari=std('#f59a12',{roughness:.4,metalness:.3}),brass=std('#c9a04a',{metalness:1,roughness:.3}),teal=std('#128a8a',{roughness:.5,metalness:.3}),coal=std('#2b2e33',{roughness:.8}),hairM=std('#b8933f',{roughness:.9});
  both((s,x)=>add(s+'Arm',new THREE.Mesh(SPH,mari),[x*-1,5,-1],[9,5.4,9]));
  for(const sd of[-1,1])add('Head',new THREE.Mesh(SPH,hairM),[sd*1.5,4.3,11.5],[2.1,.8,1.3],[0,0,sd*-.3]); // thick moustache
  
  const sh=new THREE.Group(),disc=(r,h,mat,a0=0,al=PI*2)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,40,1,false,a0,al),mat);sh.add(m);return m}; // round shield: brass rim, teal over charcoal, one marigold wave
  disc(25,2,brass);disc(22.4,3.2,teal);disc(22.4,3.8,coal,PI,PI);
  const pts=[];for(let i=0;i<=16;i++){const u=i/16;pts.push(new THREE.Vector3(Math.sin(u*PI*3)*3.4,0,-21+u*42))}
  sh.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,2.6,8),std('#ffb019',{roughness:.4,emissive:new THREE.Color('#ff9a00'),emissiveIntensity:.5})));
  sh.traverse(o=>o.castShadow=true);av.extra.shield=add('LeftForeArm',sh,[12,4.5,0]);
  const tilt=new THREE.Group(),spin=new THREE.Group(),fly=sh.clone();fly.position.set(0,0,0);fly.rotation.set(0,0,0);fly.scale.set(1,1,1);spin.add(fly);tilt.add(spin);tilt.visible=false;av.extra.fly={tilt,spin}},
 kestrel(av,{add,both,glow}){
  const plate=std('#2a3346',{metalness:.9,roughness:.25}),silver=std('#b8c2d0',{metalness:1,roughness:.2}),amber=glow(av.ch.accent,3);
  add('Head',new THREE.Mesh(SPH,plate),[0,10.5,1.2],[9.6,13.2,13]);
  add('Head',new THREE.Mesh(new THREE.CylinderGeometry(10.2,9.9,2.6,28,1,true,-1.15,2.3),glow(av.ch.accent,1.6)),[0,11.3,3.6],[.97,1,1.06]);
  add('Head',new THREE.Mesh(BOX,plate),[0,4.6,11.6],[6.5,5.5,2.6]);
  both((s,x)=>{add(s+'Arm',new THREE.Mesh(SPH,silver),[x*-1,5,0],[8.5,6,8.5]);add(s+'Hand',new THREE.Mesh(SPH,amber),[x*-3,0,0],[2.4,2.4,2.4])});
  for(const sd of[-1,1]){add('Spine2',new THREE.Mesh(new THREE.CylinderGeometry(2.6,3.4,13,12),silver),[sd*7,0,-12]);add('Spine2',new THREE.Mesh(SPH,amber),[sd*7,-7.5,-12],[2.6,2.2,2.6])}},
 holt(av,{add,glow}){
  const hexG=new THREE.CylinderGeometry(1,1,1,6);const sh=new THREE.Group();
  const face=new THREE.Mesh(hexG,std('#6e7a4e',{metalness:.8,roughness:.3}));face.scale.set(26,2.4,26);sh.add(face);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(25,1.5,6,6),std('#cbb98a',{metalness:1,roughness:.3}));rim.rotation.x=PI/2;rim.rotation.z=PI/6;sh.add(rim);
  const boss=new THREE.Mesh(hexG,glow(av.ch.accent,.7));boss.scale.set(10,3.2,10);sh.add(boss);
  sh.traverse(o=>o.castShadow=true);
  av.extra.shield=add('LeftForeArm',sh,[12,4.5,0]);
  add('Head',new THREE.Mesh(SPH,std('#3d4630',{roughness:.8})),[0,17,0],[10.5,6,11])},
 jamuni(av,{add,seg,both,glow}){
  const gold=std('#e8b848',{metalness:1,roughness:.2,emissive:new THREE.Color('#5a3a08'),emissiveIntensity:.35}),dark=std('#a8822a',{metalness:1,roughness:.35}),prism=glow('#ffffff',2.2);
  // the war-gauntlet is laid along the actual left forearm and hand, so it sits on the arm in any pose
  const a=av.B.LeftForeArm.getWorldPosition(new THREE.Vector3()),h=av.B.LeftHand.getWorldPosition(new THREE.Vector3()),ax=h.clone().sub(a),L=ax.length();ax.normalize();
  const flat=new THREE.Quaternion().setFromEuler(new THREE.Euler(PI/2,0,0)),put=(m,bone,t,sc,q)=>{m.position.copy(a).addScaledVector(ax,L*t);m.quaternion.setFromUnitVectors(UP,ax);if(q)m.quaternion.multiply(q);m.scale.set(...sc);m.castShadow=true;av.B[bone].attach(m);return m};
  put(new THREE.Mesh(new THREE.CylinderGeometry(1,1.18,1,16),gold),'LeftForeArm',.58,[L*.19,L*.78,L*.19]); // vambrace
  for(const t of[.3,.58,.86])put(new THREE.Mesh(new THREE.TorusGeometry(1,.14,8,22),dark),'LeftForeArm',t,[L*.2,L*.2,L*.2],flat); // bands
  put(new THREE.Mesh(new THREE.SphereGeometry(1,18,14),gold),'LeftHand',1.2,[L*.24,L*.36,L*.23]); // the armoured fist
  for(let k=0;k<4;k++){const m=put(new THREE.Mesh(BOX,dark),'LeftHand',1.42,[L*.07,L*.06,L*.07]);m.position.add(new THREE.Vector3(0,0,(k-1.5)*L*.075).applyQuaternion(m.quaternion))} // knuckle plates
  const pz=put(new THREE.Mesh(new THREE.OctahedronGeometry(1),prism),'LeftHand',1.16,[L*.07,L*.11,L*.07]);pz.position.y+=L*.17; // prism crystal on the back of the glove
  // gold right glove, laid along the right forearm the same way
  {const a2=av.B.RightForeArm.getWorldPosition(new THREE.Vector3()),h2=av.B.RightHand.getWorldPosition(new THREE.Vector3()),ax2=h2.clone().sub(a2),L2=ax2.length();ax2.normalize();
    const m=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),gold);m.position.copy(a2).addScaledVector(ax2,L2*1.2);m.quaternion.setFromUnitVectors(UP,ax2);m.scale.set(L2*.23,L2*.35,L2*.22);m.castShadow=true;av.B.RightHand.attach(m);
    const c=new THREE.Mesh(new THREE.CylinderGeometry(1,1.1,1,16),gold);c.position.copy(a2).addScaledVector(ax2,L2*.9);c.quaternion.setFromUnitVectors(UP,ax2);c.scale.set(L2*.17,L2*.22,L2*.17);c.castShadow=true;av.B.RightForeArm.attach(c)} // cuff
  // gold boots: a shaft over the lower shin and a plated foot
  both((sd,x)=>{seg(sd+'Leg',7.2,gold,{geo:new THREE.CylinderGeometry(1,1.12,1,16),from:.66,to:1.02,k:1});add(sd+'Foot',new THREE.Mesh(SPH,gold),[0,-2.5,8.6],[8,6.6,17]);add(sd+'Foot',new THREE.Mesh(new THREE.TorusGeometry(6.8,.9,8,20),dark),[0,6,0],[1,1,1.1],[PI/2,0,0])});
  add('LeftArm',new THREE.Mesh(SPH,gold),[4,5.5,0],[8.5,4.6,8.5]); // shoulder plate
  add('Hips',new THREE.Mesh(new THREE.CylinderGeometry(3,3,1.6,6),prism),[0,6,13.4],[1,1,1],[PI/2,0,0])}, // belt gem
 brakka(av,{add,both}){
  const ironM=std('#5e6268',{metalness:.85,roughness:.45});
  both((s,x)=>{add(s+'Hand',new THREE.Mesh(new THREE.TorusGeometry(4.6,1.6,8,16),ironM),[x*1.5,0,0],[1,1,1],[0,PI/2,0]);
    for(let i=0;i<3;i++)add(s+'Hand',new THREE.Mesh(new THREE.TorusGeometry(1.8,.6,6,10),ironM),[x*1.5,-5.5-i*3,0],[1,1,1],[0,i%2?PI/2:0,0])})},
 skein(av,{add,both,glow}){
  const lens=glow(av.ch.accent,1.6);
  for(const sd of[-1,1]){const shp=new THREE.Shape();shp.moveTo(0,.3);shp.lineTo(sd*4.8,2.6);shp.lineTo(sd*5.2,-.6);shp.lineTo(sd*1.6,-1.9);shp.closePath();
    const m=add('Head',new THREE.Mesh(new THREE.ExtrudeGeometry(shp,{depth:.4,bevelEnabled:false}),lens),[sd*.8,10,11.9],[1,1,1],[0,sd*.42,0])}
  both((s,x)=>add(s+'Hand',new THREE.Mesh(CYL,glow(av.ch.accent,2)),[x*1.5,2.4,0],[1.6,1.4,1.6]))},
 ember(av,{add,both,glow}){
  const gold=std('#ffb020',{metalness:1,roughness:.25}),fire=glow('#ff6a1a',3),fire2=glow('#ffd27a',3);
  const flames=[];for(let i=0;i<7;i++)flames.push(add('Head',new THREE.Mesh(new THREE.ConeGeometry(2.6,18,6),i%2?fire:fire2),[(i-3)*2.4,21-Math.abs(i-3)*1.3,-3-Math.abs(i-3)],[1,1,1],[-.7,0,(i-3)*.14]));
  flames.forEach(m=>m.userData.s=m.scale.clone());av.extra.flames=flames;
  add('Head',new THREE.Mesh(new THREE.TorusGeometry(9,.8,8,24,PI),gold),[0,15,1],[1,1,1],[-.25,0,0]);
  both((s,x)=>add(s+'Arm',new THREE.Mesh(SPH,gold),[x*-1,5,0],[7,4.5,7]));
  cape(av,add,'#8a1a14',40,78,[0,14,-4])}};

// ----- animation: pick a clip for the fighter's state and crossfade to it
function stanceWalk(av){const c=av.ch,S=av.clips[c.stance],W=av.clips.Walk_Loop,key='SW:'+c.stance+(c.stanceOnce?':end':':0');
  if(av.clips[key])return key;if(!S||!W)return'Walk_Loop';const LEG=/^(thigh|calf|foot|ball)_|^pelvis\./,at=c.stanceOnce?S.duration:0,tracks=W.tracks.filter(t=>LEG.test(t.name)).map(t=>t.clone());
  for(const t of S.tracks){if(LEG.test(t.name))continue;const v=t.createInterpolant().evaluate(at);tracks.push(new t.constructor(t.name,[0],Array.from(v)))}
  av.clips[key]=new THREE.AnimationClip(key,W.duration,tracks);return key}
function act(av,name,twin){const k=twin?name+'#2':name;return av.acts[k]||(av.acts[k]=av.mixer.clipAction(twin?av.clips[name].clone():av.clips[name]))}
function playClip(av,name,o={}){
  const cur=av.cur,restart=o.key!==undefined&&o.key!==av.key;
  if(cur&&cur.name===name&&!restart){cur.a.timeScale=o.time!==undefined?0:o.ts??1;if(o.time!==undefined)cur.a.time=o.time;return}
  const prim=act(av,name),a=cur&&cur.a===prim?act(av,name,1):prim;
  a.reset();a.setLoop(o.once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!o.once;a.timeScale=o.ts??1;if(o.time!==undefined){a.timeScale=0;a.time=o.time}a.setEffectiveWeight(1);a.play();
  if(cur&&cur.a!==a)a.crossFadeFrom(cur.a,o.fade??.12,false);
  av.cur={name,a};av.key=o.key}
// ----- AAA-style motion layer (render side only: never touches the simulation, so online play stays in sync)
const dk=(k,dt)=>1-Math.pow(1-k,Math.min(dt,.1)*60); // a per-frame blend factor that feels the same at 60, 120 or 144 Hz
const easeOut=u=>1-(1-u)**3,easeInOut=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2;
// Attacks are posed from the move's own frame data: a slow coiling wind-up that holds at the peak, the contact pose on the
// exact frame the hit box comes out (a snap, like the smear frames in 2D fighters), a short follow-through, then settle.
// Because it reads the move timer, the pose also freezes on contact during hit-stop.
function mxTime(f,av,M){const m=f.mv,t=f.mt+(av.frac||0),pre=M.start+(M.imp-M.start)*.8;
  if(t<m.s)return M.start+(pre-M.start)*easeInOut(Math.min(1,t/m.s/.85));
  if(t<m.s+m.a)return M.imp+(M.end-M.imp)*.15*easeOut((t-m.s)/m.a);
  return M.imp+(M.end-M.imp)*(.15+.85*easeOut(Math.min(1,(t-m.s-m.a)/Math.max(1,m.r))))}
const mxOk=(av,k)=>av.clips['MX_'+k]&&MX_META[av.ch.body+'MX_'+k];
function attackTime(f,av){const m=f.mv,D=av.clips[m.clip].duration,imp=Math.min(IMPACT[m.clip]??D*.4,D*.9),t=f.mt+(av.frac||0);
  if(t<m.s)return imp*.8*easeInOut(Math.min(1,t/m.s/.8));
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
    fragmentShader:'uniform vec3 c;varying float vA,vS;void main(){float e=smoothstep(.72,.97,vS)*(1.-smoothstep(.985,1.,vS)),body=vS*vS*(.55+.45*sin(vS*46.+sin(vS*17.)*3.)*.5);gl_FragColor=vec4(mix(c,vec3(1.),.35+.5*e)*(.7+e*2.2*vA),(body*.38+e*.8)*vA);}'});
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
  if(f.hurtId!==av.lastHurt){av.lastHurt=f.hurtId;if(f.hurtId){const hard=f.hurtClip==='Hit_Head'?1.5:1,air=f.vy<0?1.3:1;S.hit.v+=11*hard*air;S.tw.v+=(f.hurtId%2?1:-1)*7*hard}}
  if(f.state==='block'&&(f.lock||0)>(av.lastLock||0))S.hit.v+=4.5;av.lastLock=f.lock||0;
  if(f.state==='attack'&&f.hitDone&&av.hitMv!==f.mvId){av.hitMv=f.mvId;S.lean.v+=2.5}
  if(f.landId!==av.lastLand){if(av.lastLand!==undefined)S.sq.v-=3.2;av.lastLand=f.landId}
  if(!f.ground&&av.wasGround&&f.vy<0)S.sq.v+=2.6;av.wasGround=f.ground;
  if(dt>0){const ax=(f.vx-(av.pvx??f.vx))*f.dir;av.pvx=f.vx;S.lean.v+=cl(ax,-8,8)*.35} // speeding up throws the chest forward, braking rocks it back
  const fwd=Math.sign(f.vx)===f.dir,mov=Math.abs(f.vx)/(c.spd||4);
  let lt=0;switch(f.state){
    case'walk':lt=fwd?.05*Math.min(1.4,mov):-.05;break;case'block':lt=-.04;break;
    case'jump':lt=cl(f.vy/40,-.12,.12);break;case'hurt':case'down':lt=0;break;
    case'attack':if(m)lt=f.mt<m.s?-.06*(f.mt/m.s):m.clip?0:f.mt<m.s+m.a+4?.06:.02;break; // clips already carry their own lunge
    case'idle':lt=Math.sin(f.t*.031+c.id.length)*.012;break} // a faint weight shift so the guard is never a statue
  if(f.state==='daze'){const w=Math.sin(f.t*.07),b=av.B;b.Spine.rotateX(.2+w*.05);b.Spine1.rotateX(.14);b.Spine1.rotateZ(w*.09);b.Neck.rotateX(.25);b.Head.rotateX(.28);b.Head.rotateZ(w*.16);for(const s of['Left','Right']){b[s+'Arm'].rotateX(.1);b[s+'ForeArm'].rotateX(.25)}} // out on their feet
  const lean=cl(spring(S.lean,lt,120,13,dt),-.15,.15),hit=spring(S.hit,0,170,11,dt),tw=spring(S.tw,0,150,10,dt),sq=cl(spring(S.sq,0,260,14,dt),-.2,.15);
  const B=av.B;B.Spine.rotateX(lean*.55-hit*.32);B.Spine1.rotateX(lean*.3-hit*.22);B.Spine2.rotateX(lean*.2-hit*.2);B.Spine1.rotateY(tw*.18);B.Neck.rotateX(-hit*.35);
  // head tracks the nearest opponent (mostly up/down: the body already faces them); off while being hit or doing a special pose
  const o=game?.F?.length>1&&other(f),calm=o&&['idle','walk','block','crouch','jump'].includes(f.state);
  const want=calm?cl(Math.atan2((f.y-o.y)/100,Math.max(.6,Math.abs(o.x-f.x)/100)),-.45,.4):0;S.look=lerp(S.look,want,dk(.12,dt));B.Head.rotateX(-S.look*.7);B.Neck.rotateX(-S.look*.3);
  av.ms=av.ms===undefined?(f.dir<0&&av.clips.MX_fight_idle?-1:1):lerp(av.ms,f.dir<0&&av.clips.MX_fight_idle?-1:1,dk(.32,dt));
  av.inner.scale.set((av.ms<0?-1:1)/Math.sqrt(1+sq),1+sq,1/Math.sqrt(1+sq)) // volume-preserving squash and stretch; mirrored when facing left so both fighters' side-on stance opens toward the camera
  ;av.inner.position.x=game?.hitstop>0&&f.state==='hurt'&&hit>.15?((game.hitstop&1)?1:-1)*.028*c.scale:0} // the classic victim shake while the hit freezes
function animFor(f){const c=f.ch,m=f.mv,mx=!!f.av.clips.MX_fight_idle,stance=mx?['MX_fight_idle',{fade:.2}]:[c.stance,{once:c.stanceOnce}];
  switch(f.state){
  case'walk':if(mx){const fwd=Math.sign(f.vx)===f.dir;return[fwd?'MX_step_fwd':'MX_step_back',{ts:c.spd/4.4,fade:.15}]}
    return[stanceWalk(f.av),{ts:(Math.sign(f.vx)===f.dir?1:-1)*c.spd/3.6,fade:.15}];
  case'crouch':if(mx)return f.lowGuard?['MX_block_low',{once:1,ts:1.6,fade:.08}]:['MX_crouch_idle',{fade:.1}];return['Crouch_Idle_Loop',{fade:.08}];
  case'block':if(Math.abs(f.vx)>.5&&mx)return['MX_step_back',{ts:c.spd/6,fade:.15}];if(Math.abs(f.vx)>.5)return[stanceWalk(f.av),{ts:-c.spd/6.5,fade:.15}];break;
  case'jump':return f.vy<-5?['NinjaJump_Start',{once:1,ts:1.6,key:'j'+(f.djump||0)}]:['NinjaJump_Idle_Loop',{}];
  case'idle':if(f.landT>0)return['NinjaJump_Land',{once:1,ts:2.6,key:'l'+f.landId,fade:.05}];break;
  case'hurt':if(mx){const k=f.vy<-3&&!f.ground?'MX_launched':f.hurtClip==='Hit_Head'?(f.hurtId%2?'MX_hit_head_big':'MX_hit_head_med'):(f.hurtId%2?'MX_hit_body':'MX_hit_head_light');return[k,{once:1,ts:1.35,key:'h'+f.hurtId,fade:.04}]}
    return[f.hurtClip||'Hit_Chest',{once:1,key:'h'+f.hurtId,fade:.06}];
  case'down':if(mx&&(f.downT>26||!f.ground))return['MX_knockdown',{once:1,ts:1.5,key:'d'+f.downId,fade:.06}];
    return f.downT>26||!f.ground?['Hit_Knockback',{once:1,ts:1.5,key:'d'+f.downId,fade:.06}]:['LayToIdle',{once:1,ts:3.3}];
  case'ko':return mx?['MX_ko',{once:1,ts:1.1,fade:.08}]:['Death01',{once:1,ts:1.15,fade:.08}];
  case'ult':if(c.ult==='smash')return f.smashT?['Idle_Loop',{fade:.06}]:f.vy<0?['NinjaJump_Start',{once:1,ts:1.1}]:['NinjaJump_Idle_Loop',{}];
    if((c.ult==='prism'||c.ult==='field')&&f.av.clips.MX_fight_idle)return['MX_fight_idle',{fade:.15}];
    return f.mt<20?['Spell_Simple_Enter',{once:1}]:['Spell_Simple_Idle_Loop',{}];
  case'daze':return[mx?'MX_fight_idle':'Idle_Loop',{ts:.55,fade:.25}];
  case'doom':return f.mt<30?['Spell_Simple_Enter',{once:1}]:['Spell_Simple_Idle_Loop',{}];
  case'throw':{const t=f.mt+(f.av.frac||0),k=t<THROW_AT?.55+.45*cl((t-GRAB_HOLD)/(THROW_AT-GRAB_HOLD),0,1):1+(t-THROW_AT)/(THROW_END-THROW_AT),M=mx&&mxOk(f.av,'throw')&&MX_META[c.body+'MX_throw'];
    const[nm,st,im,en]=M?['MX_throw',M.start,M.imp,M.end]:['OverhandThrow',0,.367,f.av.clips.OverhandThrow.duration];return[nm,{once:1,time:k<1?lerp(st,im,k):lerp(im,en,Math.min(1,k-1)),key:'t'+f.mvId,fade:.08}]}
  case'grabbed':case'held':return mx?['MX_launched',{once:1,time:f.state==='held'?.3:.15+.45*cl((game.F[f.thrA].mt-GRAB_HOLD)/(THROW_AT-GRAB_HOLD),0,1),key:'held',fade:.2}]:['Hit_Knockback',{once:1,time:.25,key:'held',fade:.2}];
  case'win':return mx?['MX_'+(MX_WIN[c.id]||(f.turn?'jabcross':'win_box')),{once:1}]:[c.win,{}];
  case'attack':if(m.mx&&mxOk(f.av,m.mx))return['MX_'+m.mx,{once:1,time:mxTime(f,f.av,MX_META[c.body+'MX_'+m.mx]),key:'a'+f.mvId,fade:.06}];
    if(m.clip)return[m.clip,{once:1,time:attackTime(f,f.av),key:'a'+f.mvId,fade:.05}];if(m.air)return['NinjaJump_Idle_Loop',{}];return stance}
  return stance}
// fighting-game footwork: a short stance shuffle (front foot steps, back foot follows; reversed when backing off), knees bent,
// a lean into or away from the step and a dip on every step; standing still bounces lightly on bent knees
const nv=(x,y,z)=>{const l=Math.hypot(x,y,z);return[x/l,y/l,z/l]};
function walkPose(f,guard){const av=f.av,fwd=Math.sign(f.vx)===f.dir,p=((av.wph||0)%1+1)%1,s=Math.sin((fwd?p:1-p)*PI*2),a=Math.max(0,s),b=Math.max(0,-s),k=fwd?1:.75;
  const o={...(guard?GUARD:{}),
    Spine:nv(0,1,fwd?.24:.02),
    RightUpLeg:nv(-.15,-1+.3*a*k,.3+.42*a*k-.06*b),RightLeg:nv(-.08,-1,-.14-.6*a*k),
    LeftUpLeg:nv(.15,-1+.28*b*k,-.24+.38*b*k-.05*a),LeftLeg:nv(.08,-1,-.08-.56*b*k),
    dy:-.045-.04*(a+b)*k};return o}
function idlePose(f){const q=(Math.sin((f.av.bph||0)*PI*2)+1)/2;
  return{RightUpLeg:nv(-.16,-1,.32),RightLeg:nv(-.08,-1,-.2),LeftUpLeg:nv(.16,-1,-.24),LeftLeg:nv(.08,-1,-.14),dy:-.045-.006*q}}
// angle from Jamuni's shoulder down (or up) to the opponent's chest, in screen terms
function prismAim(f){const o=other(f);if(!o)return 0;return cl(Math.atan2((o.y-95*o.ch.scale)-(f.y-130*f.ch.scale),Math.max(260,Math.abs(o.x-f.x))),-.22,.22)}
function poseFor(f){switch(f.state){
  case'doom':return P3[f.fp]||P3.send;
  case'ult':if(f.ch.ult==='prism'||f.ch.ult==='field'){const a=prismAim(f);return{...P3.prismAim,LeftArm:[.04,-Math.sin(a),Math.cos(a)],LeftForeArm:[0,-Math.sin(a),Math.cos(a)]}} // the gauntlet fist tracks the opponent's chest
    if(f.ch.ult==='thunder')return f.mt<9?P3.raise:f.mt<34?P3.slam:P3.none;if(f.ch.ult==='smash')return f.smashT?P3.pound:P3.fists;if(f.ch.ult==='swarm'||f.ch.ult==='smog'||f.ch.ult==='claws'||f.ch.ult==='pandas')return P3.send;if(f.ch.ult==='webs')return cl(Math.floor((f.mt-7)/10),0,5)%2?P3.webR:P3.webL;if(f.ch.ult==='corebeam')return game?.cine?.f===f?P3.corePress:P3.coreBrace;if(f.ch.ult==='eyebeam')return game?.cine?.f===f?P3.eyeCharge:P3.eyeBlast;if(f.ch.ult==='fingers')return game?.cine?.f===f?P3.volt:P3.voltOut;if(f.ch.ult==='discshot'){if(f.catchT>0)return P3.sCatch;if(f.mt<10)return P3.sWind;if(f.mt<24)return P3.sThrow;const d0=game?.proj?.find(p=>p.o===f&&p.kind==='disc');return d0&&d0.loop&&d0.trav>PI*1.55?P3.sCatch:P3.sWait}break;
  case'walk':return P3.none;case'block':return P3.block;case'hurt':case'down':case'ko':return P3.none;case'crouch':return f.lowGuard?P3.cguard:P3.none;
  case'idle':if(f.landT>0||f.av.clips.MX_fight_idle)break;return idlePose(f); // the captured stance already has its own legs
  case'attack':{const m=f.mv;if(m.clip||(m.mx&&mxOk(f.av,m.mx)))return P3.none;const ph=f.mt<m.s?'0':f.mt<m.s+m.a+2?'1':'2';return P3[m.pose+ph]||(ph==='2'?P3.none:P3[m.pose+'1'])||P3.none}}return P3.none}

// per-frame look of one fighter
const _hp=new THREE.Vector3(),_ep=new THREE.Vector3();
// Pose changes glide: for a few frames after a fighter starts doing something else, every main joint catches up with the new pose instead of jumping to it. Strikes and hit reactions stay quick
const JOINTS=['Hips','Spine','Spine1','Spine2','Neck','Head',...['Left','Right'].flatMap(s=>['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot'].map(n=>s+n))];
function unsmooth(av){if(av.sm)for(const j of av.sm.J)j.b.quaternion.copy(j.raw)} // back to the bare pose: the animation mixer only rewrites joints that changed
function smoothPose(f,av,dt){const M=av.sm||(av.sm={J:JOINTS.filter(n=>av.B[n]).map(n=>({b:av.B[n],raw:av.B[n].quaternion.clone(),at:av.B[n].quaternion.clone()})),pos:av.B.Hips.position.clone(),key:'',t:1,len:1});
  const key=f.state+(f.mvId||'')+(f.hurtId||'')+av.cur?.name;if(key!==M.key){const from=M.st;M.key=key;M.st=f.state;M.t=0;M.len=(!from||from==='ko'&&f.state==='idle'?0:f.state==='hurt'||f.state==='down'?3:f.state==='attack'?Math.min(5,(f.mv?.s||4)-2):f.state==='throw'?6:10)/60}
  M.t+=dt;const p=M.len>0?cl(M.t/M.len,0,1):1,k=p<1?dk(.32+.6*p*p,dt):1;
  for(const j of M.J){j.raw.copy(j.b.quaternion);if(k<1)j.b.quaternion.copy(j.at.slerp(j.raw,k));else j.at.copy(j.raw)}
  if(k<1)av.B.Hips.position.copy(M.pos.lerp(av.B.Hips.position,k));else M.pos.copy(av.B.Hips.position)}
// Planted feet: a foot that carries weight is pinned to its spot on the floor and the leg bends to reach it. When the body has moved too far from it, that foot takes a step
const STEPPERS=new Set(['idle','walk','block','crouch','attack','win']),_h=new THREE.Vector3(),_k=new THREE.Vector3(),_f=new THREE.Vector3(),_g=new THREE.Vector3(),_u=new THREE.Vector3(),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_qh=new THREE.Quaternion(),_qf=new THREE.Quaternion();
function plantFeet(f,av,dt){if(!av.footH?.foot_l||!av.B.RightFoot)return;const F=av.feet||(av.feet=[1,0].map(r=>({r,s:r?'Right':'Left',n:r?'foot_r':'foot_l',o:new THREE.Vector3(),p:new THREE.Vector3(),a:new THREE.Vector3(),t:-1,on:false}))),s=av.ch.scale;
  const v=dt>0?f.vx/100*60:0,ok=f.ground&&STEPPERS.has(f.state)&&!f.mv?.air&&!f.mv?.roll&&!((f.lock||0)>0)&&!game?.cine&&!(game?.fk>=0)&&Math.abs(v)<5.2;
  av.wrap.updateMatrixWorld(true);const floor=av.wrap.position.y;
  const walk=f.state==='walk',cx=av.wrap.position.x;
  for(const e of F){const B=av.B[e.s+'Foot'];B.getWorldPosition(_f);const sole=_f.y-av.footH[e.n]-floor;e.m=lerp(e.m??_f.x-cx,_f.x-cx,dk(walk?.03:.15,dt));
    const rx=walk?cx+e.m:_f.x; // where this foot belongs: while walking, its average place in the stance, because the clip's own leg swing never matches the real speed
    if(!ok||!walk&&sole>.07*s){e.on=false;e.t=-1;if(dt>0)e.o.multiplyScalar(1-dk(.3,dt))}
    else{if(!e.on){e.on=true;e.p.copy(_f).add(e.o)}
      const other=F[e.r?1:0],mv=Math.abs(v)>1,T=mv?.1:.15,lag=o=>mv?(o.a.x-o.p.x)*Math.sign(v):Math.hypot(o.p.x-o.a.x,o.p.z-o.a.z);e.a.set(rx,0,_f.z);const far=lag(e);
      if(e.t<0&&far>(mv?.07:.17)*s&&(other.t<0||other.t>T*.8)&&!(other.on&&other.t<0&&lag(other)>far)){e.t=0;e.from=e.p.clone()}
      let up=0;if(e.t>=0){e.t+=dt;const q=cl(e.t/T,0,1),w=q*q*(3-2*q);e.p.set(lerp(e.from.x,rx+v*T*.5,w),0,lerp(e.from.z,_f.z,w));up=Math.sin(q*PI)*.055*s;if(q>=1)e.t=-1}
      const mx=.3*s,l=e.p.x-rx;if(Math.abs(l)>mx)e.p.x=rx+Math.sign(l)*mx; // out of reach: drag it along
      e.o.set(e.p.x-_f.x,lerp(e.o.y,up-(walk?sole:0),dk(.6,dt)),e.p.z-_f.z)}
    if(e.o.lengthSq()>1e-6)bendLeg(av,e)}}
// two-bone reach in the model's own space (the model is mirrored when facing left, so world rotations would not do)
function bendLeg(av,e){const A=av.B[e.s+'UpLeg'],K=av.B[e.s+'Leg'],B=av.B[e.s+'Foot'],m=av.model;
  m.worldToLocal(A.getWorldPosition(_h));m.worldToLocal(K.getWorldPosition(_k));_g.copy(_f).add(e.o);m.worldToLocal(_g);m.worldToLocal(_f);
  const a=_h.distanceTo(_k),b=_k.distanceTo(_f),d=cl(_h.distanceTo(_g),Math.abs(a-b)+1e-3,(a+b)*.998);_u.subVectors(_g,_h).normalize();
  const c=cl((a*a+d*d-b*b)/(2*a*d),-1,1),bend=_v1.subVectors(_k,_h);bend.addScaledVector(_u,-bend.dot(_u));if(bend.lengthSq()<1e-8)return;bend.normalize();
  const nk=_v2.copy(_h).addScaledVector(_u,a*c).addScaledVector(bend,a*Math.sqrt(1-c*c)); // the knee keeps pointing where it was
  _qh.identity();for(let p=A.parent;p&&p!==m;p=p.parent)_qh.premultiply(p.quaternion); // hip's parent in model space
  _qf.copy(_qh).multiply(A.quaternion).multiply(K.quaternion).multiply(B.quaternion);
  _k.sub(_h).normalize();_f.sub(_g.copy(_k).multiplyScalar(a).add(_h)).normalize(); // old thigh and shin directions
  _q1.setFromUnitVectors(_k,_g.copy(nk).sub(_h).normalize());_f.applyQuaternion(_q1);
  _q2.setFromUnitVectors(_f,_g.copy(_h).addScaledVector(_u,d).sub(nk).normalize());
  const hip=_dq.copy(_qh).invert().multiply(_q1).multiply(_qh);A.quaternion.premultiply(hip);
  _qh.multiply(A.quaternion);K.quaternion.premultiply(hip.copy(_qh).invert().multiply(_q2).multiply(_qh));_qh.multiply(K.quaternion);B.quaternion.copy(_qh.invert().multiply(_qf))}
function updAvatar(f,dt,t){const av=f.av;if(!av||av.dead)return;unsmooth(av);
  av.wph=(av.wph||0)+Math.min(dt,.05)*60*Math.abs(f.vx)/(52*f.ch.scale);av.bph=(av.bph||0)+Math.min(dt,.05)*.45;
  if(dt>0)av.frac=cl(acc*60,0,.999); // how far we are between two simulation frames, so frame-locked poses move smoothly on fast screens
  const [name,o]=animFor(f);playClip(av,name,o);
  const calm=['idle','block','walk','win'].includes(f.state)&&!(f.landT>0);av.breath.setEffectiveWeight(lerp(av.breath.getEffectiveWeight(),calm?.18:0,.1));
  av.mixer.update(dt);
  const pz=poseFor(f),strike=f.state==='attack'&&f.mt>=f.mv.s&&f.mt<f.mv.s+f.mv.a+2;applyPose(av,pz,dk(strike?.85:f.state==='attack'?.3:pz===P3.slam?.5:pz===P3.pound?.55:pz===P3.fists?.6:f.state==='ult'&&(f.ch.ult==='prism'||f.ch.ult==='field')?.5:.25,dt));
  bodyLayer(f,av,dt);smoothPose(f,av,dt);
  av.wrap.position.set(wx(f.x)+(av.vsep||0),wy(f.y),0);av.inner.visible=f.y<G+60||game?.fk>=0; /* only the body: hiding its light too would rebuild every material */ // hidden while swallowed by a portal
  const ry=f.dir*PI/2*(1-(f.turn||0));{const S=av.yaw||(av.yaw={x:0,v:0}),k=f.state==='throw'?240:620;S.x=av.wrap.rotation.y;if(dt>0)av.wrap.rotation.y=spring(S,ry,k,1.9*Math.sqrt(k),dt)} // a turn starts and stops with some weight
  av.wrap.updateMatrixWorld();av.rim.position.copy(av.wrap.worldToLocal(_hp.set(wx(f.x)-f.dir*.4,wy(f.y)+1.9*av.ch.scale,-1.3)));
  av.inner.position.y=lerp(av.inner.position.y,(pz.dy||0)*av.ch.scale,dk(.25,dt));
  av.inner.position.z=lerp(av.inner.position.z,(strike&&!f.mv.roll?.13:f.state==='attack'&&f.mt<f.mv.s?-.04:0)*av.ch.scale,dk(.3,dt)); // weight shifts back on wind-up and drives forward into every strike
  av.bodyM.emissive.setScalar(f.flash>4?.1:0);if(f.flash>0)f.flash--;
  const gk=f.meter>=100||f.state==='ult'?1.7+Math.sin(t*.25)*.6:1;for(const [m,i] of av.glows)m.emissiveIntensity=i*gk;
  if(av.suitU.uBlood){av.bl=Math.max(av.bl||0,cl((1-f.hp/f.ch.hp)*1.15-.12,0,1));av.suitU.uBlood.value=lerp(av.suitU.uBlood.value,av.bl,.12)} // wounds stay for the whole match
  if(f.state==='ko'&&f.ground&&f.koT>18&&av.pool!==game?.round&&!(game?.fk>=0&&!['drop','husk','fly'].includes(finS(game)?.e))){av.pool=game.round;splat(wx(f.x)-f.dir*.55,.05,1.9,.35)}
  av.suitU.uGlowK.value=gk;av.suitU.uTime.value=t/60;
  const e=av.extra;if(av.lucy)lucyTick(f,av,t);if(av.hero?.kind==='claw')clawTick(f,av,t);if(av.hero?.kind==='panda')pandaTick(f,av,t);if(av.hero?.kind==='yellow')yellowTick(f,av,t);if(e.eye)glintTick(f,av,t);if(e.tips)openHands(f,av);
  if(e.cape&&dt>0)capeTick(av,e.cape,dt,t);
  if(av.guard)tickGuard(f,av,dt,t);
  faceTick(av,f,dt);
  if(e.shield){const fp=game?.proj?.find(p=>p.o===f&&p.kind==='disc'&&p.delay<=0);e.shield.visible=!fp&&!game?.proj?.some(p=>p.o===f&&p.kind==='shield')&&!(game?.fk===1&&f.pi===game.win&&game.phase==='fatal'&&game.pt>24&&game.pt<108);
    if(e.fly){const T=e.fly.tilt;if(!T.parent)scene.add(T);T.visible=!!fp;if(fp){e.shield.getWorldScale(_ep);T.scale.copy(_ep);T.position.set(wx(fp.x),wy(fp.y),.15);T.rotation.set(.55,0,Math.sin(t*.12)*.18);e.fly.spin.rotation.y-=fp.dir*.55}}}
  if(e.flames)e.flames.forEach((m,i)=>m.scale.copy(m.userData.s).multiplyScalar(1+Math.sin(t*.4+i*1.9)*.2));
  if(av.echo){const E=av.echo;if(!E.wrap.parent)scene.add(E.wrap);
    av.hist.push(av.echoBones.map(n=>av.bones[n].quaternion.clone()).concat([av.bones.pelvis.position.clone()]));if(av.hist.length>8)av.hist.shift();
    const h=av.hist[0];av.echoBones.forEach((n,i)=>E.bones[n].quaternion.copy(h[i]));E.bones.pelvis.position.copy(h[h.length-1]);
    E.wrap.position.set(av.wrap.position.x-f.dir*.42,av.wrap.position.y,av.wrap.position.z-.18);E.wrap.rotation.y=av.wrap.rotation.y;E.inner.position.copy(av.inner.position);E.inner.scale.copy(av.inner.scale);E.model.scale.copy(av.model.scale)}
  if(e.weapon){av.B.RightHand.getWorldPosition(_hp);av.B.RightForeArm.getWorldPosition(_ep);
    e.weapon.position.copy(_hp);e.weapon.quaternion.setFromUnitVectors(UP,_ep.subVectors(_hp,_ep).normalize());e.weapon.scale.setScalar(av.ch.scale);
    if(!e.weapon.parent)scene.add(e.weapon);e.weapon.updateMatrixWorld()}
  if(game?.F?.includes(f)&&!quiet)updTrail(f,av,dt);
  groundFeet(f,av,dt);plantFeet(f,av,dt);if(f.ch.weapon==='whip')whipTick(f,av)}
// Feet stay planted: when a fighter is on the ground, measure the lowest foot after every layer has posed the body and
// spring the whole model up or down so that foot meets the floor (no hovering or sinking from different body proportions).
const GROUNDED=new Set(['daze','doom','idle','walk','block','crouch','attack','hurt','win','ult']);
function groundFeet(f,av,dt){if(!av.footH?.foot_l)return;const S=av.gnd||(av.gnd={x:0,v:0});
  let want=0;if(f.ground&&GROUNDED.has(f.state)&&!(f.state==='attack'&&f.mv?.air)){av.wrap.updateMatrixWorld(true);
    let lo=1e9;for(const n in av.footH){av.bones[n].getWorldPosition(_hp);lo=Math.min(lo,_hp.y-av.footH[n])} // each joint's own height above the sole, measured on the rest pose
    want=cl(S.x+(av.wrap.position.y-lo),-.3*av.ch.scale,.3*av.ch.scale)}
  if(dt>0)spring(S,want,320,30,dt);av.model.position.y=S.x}
// Ravenna's whip: a tapered cord, coiled in the hand and cracking out to the length of the blow
const WN=26,WS=5;
function whipTick(f,av){let m=av.extra.whip;const s=av.ch.scale;if(!m){const g=new THREE.BufferGeometry(),ix=[];for(let i=0;i<WN-1;i++)for(let j=0;j<WS;j++){const a=i*WS+j,b=i*WS+(j+1)%WS;ix.push(a,b,a+WS,b,b+WS,a+WS)}g.setIndex(ix);for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(WN*WS*3),3).setUsage(THREE.DynamicDrawUsage));
    m=av.extra.whip=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#2b2036',roughness:.5,envMapIntensity:.8,emissive:av.ch.accent,emissiveIntensity:.06}));m.frustumCulled=false;m.castShadow=true;m.p=Array.from({length:WN},()=>new THREE.Vector3());av.wrap.add(m)}
  const a=f.state==='attack'&&f.mv.pose==='swing',t=f.mt+(av.frac||0),M=f.mv,out=a?cl((t-M.s+5)/6,0,1)*(1-cl((t-M.s-M.a-5)/9,0,1)):0,k=out*out*(3-2*out),len=a?M.reach/100*s*1.05:0;
  av.B.RightHand.getWorldPosition(_hp);av.wrap.worldToLocal(_hp);
  for(let i=0;i<WN;i++){const u=i/(WN-1),an=u*PI*6,r=(.1-.03*u)*s,p=m.p[i];p.set(_hp.x+(u-.5)*.05,_hp.y-.1*s+Math.cos(an)*r,_hp.z+Math.sin(an)*r); // the wrap faces +z, so the lash runs along z
    if(k>0){const wave=Math.sin(u*9-t*.9)*(.16*(1-k)+.03)*u*s;_ep.set(_hp.x,lerp(_hp.y,1.2*s,u)+wave+.12*s*Math.sin(u*PI)*(1-k),_hp.z+len*u*k);p.lerp(_ep,k)}}
  const P=m.geometry.attributes.position,N=m.geometry.attributes.normal;
  for(let i=0;i<WN;i++){const p=m.p[i];_v1.subVectors(m.p[Math.min(WN-1,i+1)],m.p[Math.max(0,i-1)]).normalize();_v2.set(1,0,0);_ep.crossVectors(_v1,_v2).normalize();_v2.crossVectors(_ep,_v1);const r=lerp(.017,.004,i/(WN-1))*s;
    for(let j=0;j<WS;j++){const q=j/WS*PI*2,c=Math.cos(q),n=Math.sin(q),x=_ep.x*c+_v2.x*n,y=_ep.y*c+_v2.y*n,z=_ep.z*c+_v2.z*n;N.setXYZ(i*WS+j,x,y,z);P.setXYZ(i*WS+j,p.x+x*r,p.y+y*r,p.z+z*r)}}
  P.needsUpdate=N.needsUpdate=true}
function wandTip(f){_hp.set(0,f.av.extra.tipY||.47,0).applyMatrix4(f.av.extra.weapon.matrixWorld);return[sx(_hp.x),sy(_hp.y)]}
function handSim(f,side='Right'){f.av.B[side+'Hand'].getWorldPosition(_hp);return[sx(_hp.x),sy(_hp.y)]}
const SHARED_GEO=new Set([SPH,DOD,CYL,BOX]);
// free a fighter's GPU memory when a match ends; shared primitive shapes stay
function disposeAvatar(av){if(!av)return;if(XR&&(XR.v.av===av||XR.a?.av===av))setXray(null);for(const m of lookM.values())m.dispose();lookM.clear();av.dead=true; // a late frame must not put its weapon back into the scene
  if(av.echo){disposeAvatar(av.echo);av.echo=null}av.wrap.parent?.remove(av.wrap);av.extra.weapon?.parent?.remove(av.extra.weapon);av.extra.fly?.tilt.parent?.remove(av.extra.fly.tilt);for(const o of[av.extra.field,...(av.hero?.fly||[])])o?.parent?.remove(o);if(av.trail){av.trail.mesh.parent?.remove(av.trail.mesh);av.trail.g.dispose();av.trail.mesh.material.dispose()}av.mixer.stopAllAction();
  try{const seen=new Set();const free=o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();if(o.geometry&&!SHARED_GEO.has(o.geometry))o.geometry.dispose();for(const m of[].concat(o.material||[])){if(seen.has(m))continue;seen.add(m);
    for(const k in m)if(m[k]?.isTexture)m[k].dispose();m.dispose()}};
  av.wrap.traverse(free);av.hero?.fly?.forEach(o=>o.traverse(free));av.extra.weapon?.traverse(free);av.rim?.dispose?.()}catch(e){console.warn('cleanup',e)}} // a failed cleanup must never stop the next match

// ================= arenas: the five places the shards fell =================
const vgradTex=stops=>ctex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));x.fillStyle=g;x.fillRect(0,0,w,h)});
const cloudTex=ctex(256,128,(x,w,h)=>{for(let i=0;i<60;i++){const cx=R(30,w-30),cy=R(35,h-35),r=R(14,40),g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)}});
const pmrem=new THREE.PMREMGenerator(renderer);
// a cheap environment map from the arena's own colours, so suits and metal pick up its light
function envFrom(top,mid,bottom,spots){const s=new THREE.Scene();
  const sky=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:vgradTex([top,mid,bottom])}));s.add(sky);
  for(const [c,x,y,z,sz] of spots){const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  const t=pmrem.fromScene(s,.03).texture;s.traverse(o=>{o.geometry?.dispose()});return t}
function floorMesh(tex,mat={},mirror=0){const g=new THREE.Group();
  const m=new THREE.Mesh(new THREE.PlaneGeometry(90,40),std('#ffffff',{map:tex,roughness:.6,transparent:mirror>0,opacity:1-mirror,...mat}));m.rotation.x=-PI/2;m.position.z=-12;m.receiveShadow=true;g.add(m);
  if(mirror>0&&THREE.Reflector){const r=new THREE.Reflector(new THREE.PlaneGeometry(90,40),{textureWidth:W*.6,textureHeight:H*.6,color:0x777777});r.rotation.x=-PI/2;r.position.set(0,-.005,-12);g.add(r)}
  return g}
function lights(grp,{hemi,ground,key,keyI,rim,rimI,hemiI=.55}){
  grp.add(new THREE.HemisphereLight(hemi,ground,hemiI));
  const d=new THREE.DirectionalLight(key,keyI);d.position.set(-5,11,8);d.castShadow=true;d.shadow.mapSize.set(2048,2048);
  Object.assign(d.shadow.camera,{left:-9,right:9,top:7,bottom:-3,near:1,far:40});d.shadow.bias=-.0004;d.shadow.normalBias=.02;d.userData.x=-5;grp.add(d,d.target);grp.userData.sun=d;
  const r=new THREE.DirectionalLight(rim,rimI);r.position.set(6,5,-8);grp.add(r)}
function rocksAt(grp,mat,n,zr,yr,s,xr=[-30,30]){for(let i=0;i<n;i++){const m=new THREE.Mesh(DOD,mat);m.position.set(R(...xr),R(...yr),R(...zr));m.scale.set(R(1,2.5)*s,R(.6,1.4)*s,R(1,2.5)*s);m.rotation.set(R(0,3),R(0,3),R(0,3));grp.add(m)}}
// the giant star shard each arena is built around
function shard(color,h=9,glowI=2.2){const g=new THREE.Group();
  const geo=new THREE.OctahedronGeometry(1,0);geo.scale(1,h/2,1);
  const core=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x111122,emissive:new THREE.Color(color),emissiveIntensity:glowI,metalness:.2,roughness:.1,transparent:true,opacity:.92}));g.add(core);
  const shell=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,wireframe:true,transparent:true,opacity:.25}));shell.scale.setScalar(1.12);g.add(shell);
  const halo=new THREE.Sprite(spriteM(color,.55));halo.scale.set(h*1.1,h*1.4,1);g.add(halo);
  const pl=new THREE.PointLight(new THREE.Color(color),6,40);g.add(pl);
  for(let i=0;i<6;i++){const f=new THREE.Mesh(geo,core.material);f.scale.setScalar(R(.12,.25));f.userData={a:i/6*PI*2,r:R(2.2,3.4),y:R(-h*.3,h*.3),s:R(.4,1)};g.add(f)}
  g.userData.tick=t=>{g.rotation.y=t*.004;core.material.emissiveIntensity=glowI*(1+Math.sin(t*.05)*.15);g.children.forEach(c=>{const u=c.userData;if(u.r){c.position.set(Math.cos(u.a+t*.01*u.s)*u.r,u.y+Math.sin(t*.02+u.a)*.4,Math.sin(u.a+t*.01*u.s)*u.r);c.rotation.y+=.02}})};
  return g}
function cloudLayer(g,color,n,y,z,op){const arr=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color,transparent:true,opacity:op,depthWrite:false}));s.scale.set(R(30,60),R(10,18),1);s.position.set(R(-70,70),y+R(-3,3),z+R(-10,10));s.userData.v=R(.01,.03);g.add(s);arr.push(s)}return arr}
// ---------- arena art kit: sky, terrain, GPU particles, light shafts, water, lit cities ----------
const NOISE_GL=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}`;
// A sky you can actually look at: graded atmosphere, sun disc with halo, drifting fbm clouds lit from the sun side,
// twinkling stars, optional aurora, and an optional sea of clouds below the horizon. Follows the camera, never fogged.
function skyDome(o){const C=c=>new THREE.Color(c),V=a=>new THREE.Vector3(...a).normalize();
  const u={uTop:{value:C(o.top)},uMid:{value:C(o.mid)},uHor:{value:C(o.hor)},uGround:{value:C(o.ground||o.hor)},uSunDir:{value:V(o.sun||[0,.2,-1])},uSunCol:{value:C(o.sunCol||'#fff2d0')},
    uSunSize:{value:o.sunSize??1},uCloud:{value:o.cloud??.4},uCloudCol:{value:C(o.cloudCol||'#ffffff')},uCloudShade:{value:C(o.cloudShade||'#8890a8')},uCloudScale:{value:o.cloudScale??1},
    uStars:{value:o.stars??0},uSea:{value:o.sea??0},uSeaCol:{value:C(o.seaCol||'#ffffff')},uSeaShade:{value:C(o.seaShade||'#9aa4c0')},uAurora:{value:o.aurora??0},uTime:{value:0},uFlash:{value:0},uDrift:{value:o.drift??1}};
  const m=new THREE.Mesh(new THREE.SphereGeometry(480,48,24),new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,
    vertexShader:'varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:`uniform vec3 uTop,uMid,uHor,uGround,uSunDir,uSunCol,uCloudCol,uCloudShade,uSeaCol,uSeaShade;uniform float uSunSize,uCloud,uCloudScale,uStars,uSea,uAurora,uTime,uFlash,uDrift;varying vec3 vDir;${NOISE_GL}
    void main(){vec3 d=normalize(vDir);float y=d.y,sd=max(dot(d,uSunDir),0.);
     vec3 col=mix(uHor,uMid,smoothstep(0.,.22,y));col=mix(col,uTop,smoothstep(.18,.9,y));col=mix(col,uGround,smoothstep(0.,-.12,y));
     col+=uSunCol*(pow(sd,1400./uSunSize)*5.+pow(sd,90.)*.35+pow(sd,10.)*.12)*smoothstep(-.03,.01,y);
     if(uStars>0.){vec3 q=floor(d*430.);float h=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);col+=vec3(smoothstep(.9962,1.,h)*(.55+.45*sin(uTime*1.7+h*80.))*uStars*2.2)*smoothstep(-.02,.2,y);}
     if(uAurora>0.&&y>0.){vec2 ap=d.xz/(y+.35);float a=pow(sin(ap.x*2.2+fbm(ap*1.4+uTime*.04)*5.)*.5+.5,5.)*smoothstep(.04,.35,y)*smoothstep(.95,.45,y);col+=mix(vec3(.1,1.,.55),vec3(.55,.25,1.),fbm(ap*.7+5.))*a*uAurora;}
     if(uCloud>0.&&y>-.01){vec2 cp=d.xz/(max(y,0.)+.1)*uCloudScale*.55+vec2(uTime*.006,uTime*.0015)*uDrift;float c=fbm(cp),sh=fbm(cp*1.8+vec2(.35,.12));
      float cov=smoothstep(1.-uCloud*.8,1.18-uCloud*.8,c);vec3 cc=mix(uCloudShade,uCloudCol,clamp(.3+(c-sh)*1.6+pow(sd,3.)*.45,0.,1.));cc+=uSunCol*pow(sd,9.)*.6*(1.-cov*.6);
      col=mix(col,cc,cov*smoothstep(-.01,.12,y)*.96);}
     if(uSea>0.&&y<0.){vec2 sp=d.xz/(-y+.03)*.32+vec2(uTime*.004,0.);float s=fbm(sp),sh=fbm(sp*2.2+vec2(.2,.6));vec3 sc=mix(uSeaShade,uSeaCol,clamp(.42+(s-sh)*1.8,0.,1.))+uSunCol*pow(sd,5.)*.3;
      col=mix(col,sc,uSea*smoothstep(-.005,-.06,y));}
     col+=uFlash*vec3(.55,.65,1.);gl_FragColor=vec4(col,1.);}`}));
  m.frustumCulled=false;m.renderOrder=10;m.onBeforeRender=(r,s,cam)=>m.position.copy(cam.position);m.userData.u=u;return m}
// seeded value noise for terrain
function noise2(seed){let s=seed||1;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,T=Array.from({length:512},rnd);
  const h=(i,j)=>T[(i*57+j*131)&511],n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,a=fx*fx*(3-2*fx),b=fy*fy*(3-2*fy);return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b};
  return(x,y,oct=5,ridged=0)=>{let v=0,amp=.5,f=1,tot=0;for(let k=0;k<oct;k++){const q=n(x*f+k*17.3,y*f-k*9.1);v+=amp*(ridged?1-Math.abs(2*q-1):q);tot+=amp;amp*=.5;f*=2.07}return v/tot}}
// faceted 3D mountains: ridged noise, vertex-coloured rock -> high rock -> snow on flat high faces, faded at the edges
function terrain(o){const g=new THREE.PlaneGeometry(o.w,o.d,o.sw||90,o.sd||40);g.rotateX(-PI/2);const N=noise2(o.seed),p=g.attributes.position,col=[],lo=new THREE.Color(o.low),hi=new THREE.Color(o.high),sn=new THREE.Color(o.snow||'#f4f8ff'),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),ex=1-Math.pow(Math.abs(x)/(o.w/2),4),ez=Math.sin((z/o.d+.5)*PI)**(o.ez??.6);
    const h=Math.pow(N(x*o.f+50,z*o.f+20,6,1),o.sharp??2.2)*o.h*Math.max(0,ex)*ez;p.setY(i,h)}
  g.computeVertexNormals();const nm=g.attributes.normal;
  for(let i=0;i<p.count;i++){const k=p.getY(i)/o.h,flat=nm.getY(i);c.copy(lo).lerp(hi,Math.min(1,k*1.6));if(o.snowAt!==undefined&&k>o.snowAt-(flat-.6)*.25)c.lerp(sn,Math.min(1,(k-o.snowAt+.12)*4)*(flat>.45?1:.35));col.push(c.r,c.g,c.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92,metalness:0}));
  m.position.set(...o.pos);m.receiveShadow=false;return m}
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
    vA=(1.-aEnd*.85)*(uFlick>0.?.5+.5*sin(uTime*(2.+aSeed.x*3.)+aSeed.y*50.):1.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=uPt*uRes*(.5+aSeed.w)*(60./-mv.z);gl_Position=projectionMatrix*mv;}`;
  const fs=o.streak?'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){gl_FragColor=vec4(uCol,uOp*vA);}':
    'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.5,.0,length(q));gl_FragColor=vec4(uCol*(1.+a),uOp*a*vA);}';
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:o.additive===false?THREE.NormalBlending:THREE.AdditiveBlending,toneMapped:false});
  const m=o.streak?new THREE.LineSegments(geo,mat):new THREE.Points(geo,mat);m.frustumCulled=false;m.userData.u=u;return m}
// soft additive light shafts
const rayTex=ctex(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.25,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  const s=x.createLinearGradient(0,0,w,0);s.addColorStop(0,'rgba(0,0,0,1)');s.addColorStop(.5,'rgba(0,0,0,0)');s.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=s;x.fillRect(0,0,w,h)});
function godRays(grp,color,list,op=.18){const arr=[];for(const [x,y,z,w,h,rot] of list){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:rayTex,color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide}));
  m.position.set(x,y,z);m.rotation.z=rot;m.userData.o=op*(.7+Math.random()*.6);grp.add(m);arr.push(m)}return arr}
// moving water: rippled normals from noise, sky reflection by fresnel, sun glitter, and optional floating light streaks
function water(o){const u={uTime:{value:0},uDeep:{value:new THREE.Color(o.deep)},uSky:{value:new THREE.Color(o.sky)},uGlint:{value:new THREE.Color(o.glint||'#ffffff')},uScale:{value:o.scale||.25},uFogC:{value:new THREE.Color(o.fog||o.sky)},uFogD:{value:o.fogD||.006}};
  const m=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.d,1,1),new THREE.ShaderMaterial({uniforms:u,toneMapped:false,
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uTime,uScale,uFogD;uniform vec3 uDeep,uSky,uGlint,uFogC;varying vec3 vW;${NOISE_GL}
     void main(){vec2 p=vW.xz*uScale;float a=fbm(p+vec2(uTime*.05,uTime*.03)),b=fbm(p*1.7-vec2(uTime*.04,-uTime*.02));vec3 n=normalize(vec3((a-.5)*.6,1.,(b-.5)*.6));
      vec3 v=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(n,v),0.),3.);vec3 col=mix(uDeep,uSky,.25+fr*.75);
      float gl=pow(max(0.,fbm(p*6.+uTime*.2)-.62)*3.,3.);col+=uGlint*gl*(.4+fr);float d=length(cameraPosition-vW);col=mix(col,uFogC,1.-exp(-pow(d*uFogD,2.)));gl_FragColor=vec4(col,1.);}`}));
  m.rotation.x=-PI/2;m.position.set(...o.pos);m.userData.u=u;return m}
// a falling sheet of water (waterfalls, spillways)
function waterfall(o){const u={uTime:{value:0},uCol:{value:new THREE.Color(o.color||'#cfeaff')}};
  const m=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.h,1,1),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uTime;uniform vec3 uCol;varying vec2 vU;${NOISE_GL}void main(){float s=fbm(vec2(vU.x*14.,vU.y*3.+uTime*1.6));float t=fbm(vec2(vU.x*30.,vU.y*7.+uTime*2.4));
     float a=smoothstep(.25,.75,s)*.7+t*.35;a*=smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x);float foam=smoothstep(.12,0.,vU.y);gl_FragColor=vec4(uCol*(.5+t*.35+foam*.6),clamp(a+foam,0.,1.)*.85);}`}));
  m.position.set(...o.pos);if(o.rot)m.rotation.set(...o.rot);m.userData.u=u;return m}
// city blocks whose windows come from world position: thousands of lit rooms in one draw call
function cityMat(o){const u={uBase:{value:new THREE.Color(o.base)},uLit:{value:(o.lit||['#ffd48a','#9ad8ff','#ff9ad0']).map(c=>new THREE.Color(c))},uDen:{value:o.density??.45},uFogC:{value:new THREE.Color(o.fog)},uFogD:{value:o.fogD||.006},uK:{value:o.cell||[.9,1.3]},uTime:{value:0}};
  return new THREE.ShaderMaterial({uniforms:u,toneMapped:false,
    vertexShader:'varying vec3 vW,vN;void main(){mat4 m=modelMatrix;\n#ifdef USE_INSTANCING\nm=m*instanceMatrix;\n#endif\nvec4 w=m*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform vec3 uBase,uLit[3],uFogC;uniform float uDen,uFogD,uTime;uniform vec2 uK;varying vec3 vW,vN;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
     void main(){vec2 q=abs(vN.x)>.5?vW.zy:vW.xy;vec3 col=uBase*(.55+.45*max(vN.y,0.)+(abs(vN.x)>.5?.15:0.));
      if(abs(vN.y)<.5){vec2 c=q/uK,i=floor(c),f=fract(c);float h=hh(i+floor(vW.x*.013)*7.);float on=step(1.-uDen,h)*step(.22,f.x)*step(f.x,.8)*step(.25,f.y)*step(f.y,.78);
       vec3 lc=h>.93?uLit[2]:h>.8?uLit[1]:uLit[0];on*=.75+.25*sin(uTime*.5+h*90.)*step(.985,hh(i*1.7));col=mix(col,lc*(1.2+h*.6),on);}
      float d=length(cameraPosition-vW);col=mix(col,uFogC,1.-exp(-pow(d*uFogD,2.)));gl_FragColor=vec4(col,1.);}`})}
// a floor slab with optional wet reflection, sized to the stage (the old floorMesh is fixed size)
function deck(tex,{w=90,z0=8,z1=-32,mirror=0,y=0,...mat}={}){const g=new THREE.Group(),d=z0-z1,m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),std('#ffffff',{map:tex,roughness:.6,transparent:mirror>0,opacity:1-mirror,...mat}));
  m.rotation.x=-PI/2;m.position.set(0,y,(z0+z1)/2);m.receiveShadow=true;g.add(m);
  if(mirror>0&&THREE.Reflector){const r=new THREE.Reflector(new THREE.PlaneGeometry(w,d),{textureWidth:W*.6,textureHeight:H*.6,color:0x777777});r.rotation.x=-PI/2;r.position.set(0,y-.005,(z0+z1)/2);g.add(r)}return g}
// canvas helpers for detailed surfaces
const speckle=(x,w,h,n,cols,sz=2)=>{for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.fillRect(Math.random()*w,Math.random()*h,sz*Math.random()+.5,sz*Math.random()+.5)}};
const tickSky=(sky,t)=>{sky.userData.u.uTime.value=t/60};
const _hpS=new THREE.Vector3();
const STAGES=[
{name:'City Siege',build(){const g=new THREE.Group(),u={}; // a wrecked city avenue mid-invasion: alien warships overhead, burning cars, smoke and falling debris
  u.sky=skyDome({top:'#1a1c24',mid:'#4a4440',hor:'#c8743a',ground:'#2a2420',sun:[.2,.12,-1],sunCol:'#ff9a4a',sunSize:1.6,cloud:.85,cloudCol:'#8a7466',cloudShade:'#221c1c',cloudScale:1.4});g.add(u.sky);
  g.userData={bg:new THREE.Color('#3a302a'),fog:new THREE.FogExp2(0x5a4a40,.0062),env:envFrom('#2a2a30','#c87a40','#1a1816',[['#ffb060',10,6,-30,14],['#ff6020',-12,2,-10,6]])};
  lights(g,{hemi:0xc8b0a0,ground:0x2a2018,key:0xffd0a0,keyI:2.2,rim:0xff8a3a,rimI:2.6,hemiI:.55});
  // cracked asphalt with lane paint, a manhole and scorch marks
  const road=ctex(1024,512,(x,w,h)=>{x.fillStyle='#2e2c2c';x.fillRect(0,0,w,h);speckle(x,w,h,26000,['rgba(255,255,255,.06)','rgba(0,0,0,.25)','rgba(120,110,100,.12)'],2);
    x.fillStyle='#e8c040';for(let i=0;i<w;i+=120){x.fillRect(i,h*.48,70,10);x.fillRect(i,h*.52+6,70,10)}x.fillStyle='rgba(240,240,240,.8)';x.fillRect(0,h*.06,w,8);
    for(let i=0;i<10;i++){const px=Math.random()*w,py=Math.random()*h,rr=30+Math.random()*80,gr=x.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,'rgba(0,0,0,.65)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(px-rr,py-rr,rr*2,rr*2)}
    x.strokeStyle='rgba(0,0,0,.7)';x.lineWidth=2;for(let i=0;i<30;i++){x.beginPath();let px=Math.random()*w,py=Math.random()*h;x.moveTo(px,py);for(let k=0;k<6;k++){px+=R(-40,40);py+=R(-25,25);x.lineTo(px,py)}x.stroke()}
    x.fillStyle='#1a1818';x.beginPath();x.arc(w*.7,h*.75,26,0,7);x.fill();x.strokeStyle='#4a4646';x.lineWidth=3;for(let k=0;k<5;k++){x.beginPath();x.moveTo(w*.7-20,h*.75-15+k*7);x.lineTo(w*.7+20,h*.75-15+k*7);x.stroke()}},[4,2]);
  g.add(deck(road,{w:120,z0:10,z1:-60,roughness:.85}));
  const curbM=std('#8a8680',{roughness:.9}),walkM=std('#6a6460',{roughness:.95});for(const sd of[-1,1]){const walk=new THREE.Mesh(new THREE.BoxGeometry(14,.3,400),walkM);walk.position.set(sd*21,.15,-190);g.add(walk)}
  // the avenue: towers on both sides receding to a vanishing point, lit windows in one draw call
  const cm=cityMat({base:'#6a645e',lit:['#ffd08a','#ffe8c0','#ff9a50'],density:.2,fog:'#5a4a40',fogD:.0062,cell:[1.2,1.6]});u.cityMat=cm;const box=new THREE.BoxGeometry(1,1,1),d3=new THREE.Object3D(),N=90,tw=new THREE.InstancedMesh(box,cm,N);
  for(let i=0;i<N;i++){const sd=i%2?1:-1,z=-26-Math.floor(i/2)*9-R(0,4),wdt=R(10,18),h=R(24,80)*(1+Math.min(1,-z/200));d3.position.set(sd*(34+wdt/2+R(0,6)),h/2,z);d3.scale.set(wdt,h,R(8,12));d3.rotation.set(0,0,0);d3.updateMatrix();tw.setMatrixAt(i,d3.matrix)}g.add(tw);
  const far=new THREE.InstancedMesh(box,cm,40);for(let i=0;i<40;i++){const h=R(60,170);d3.position.set(R(-120,120),h/2,R(-320,-420));d3.scale.set(R(14,30),h,R(14,30));d3.updateMatrix();far.setMatrixAt(i,d3.matrix)}g.add(far);
  // one tower has a gaping hole torn in its side, still burning
  const hole=new THREE.Mesh(new THREE.CircleGeometry(6,9),new THREE.MeshBasicMaterial({color:'#120a06'}));hole.position.set(-34.9,40,-70);hole.rotation.y=PI/2;g.add(hole);u.holeFire=particles({n:160,box:[-36,-32,34,48,-76,-64],vel:[.4,4,0],size:40,color:'#ff7a20',opacity:.55,sway:1.2,flicker:1});g.add(u.holeFire);
  // wrecked yellow cabs, a burning car on its roof, an overturned bus, scattered debris
  const paint=std('#e8b818',{roughness:.45,metalness:.3}),glass=std('#1a2228',{roughness:.1,metalness:.6}),tyre=std('#141414',{roughness:.9}),burnt=std('#2a2420',{roughness:1});
  const car=(m,len=4.4)=>{const c=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(len,.9,1.9),m);b.position.y=.75;c.add(b);const cab=new THREE.Mesh(new THREE.BoxGeometry(len*.5,.7,1.7),glass);cab.position.set(-.1,1.5,0);c.add(cab);
    for(const [x,z] of[[len*.32,.95],[len*.32,-.95],[-len*.32,.95],[-len*.32,-.95]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.3,14),tyre);w.rotation.x=PI/2;w.position.set(x,.42,z);c.add(w)}c.traverse(o=>o.castShadow=true);return mergeStatic(c)};
  for(const [x,z,ry,rz,m] of[[-14,-12,.4,0,paint],[13,-10,-.6,0,paint],[-9,-24,1.2,PI,burnt],[18,-30,.2,.3,paint],[-20,-40,-.3,0,paint],[6,-48,2,PI,burnt]]){const c=car(m);c.position.set(x,rz===PI?1.85:0,z);c.rotation.set(0,ry,rz);g.add(c)}
  const bus=new THREE.Group(),bb=new THREE.Mesh(new THREE.BoxGeometry(11,2.8,2.6),std('#2a5ab8',{roughness:.5}));bus.add(bb);const bw=new THREE.Mesh(new THREE.BoxGeometry(10,.8,2.65),glass);bw.position.y=.5;bus.add(bw);bus.position.set(-24,1.3,-60);bus.rotation.set(PI/2.1,.5,0);g.add(bus);
  const deb=new THREE.InstancedMesh(DOD,std('#7a7470',{roughness:1,flatShading:true}),80);for(let i=0;i<80;i++){d3.position.set(R(-26,26),R(0,.3),R(-60,-12));d3.scale.setScalar(R(.15,.8));d3.rotation.set(R(0,3),R(0,3),R(0,3));d3.updateMatrix();deb.setMatrixAt(i,d3.matrix)}g.add(deb);
  // fires and smoke columns rising from the wrecks; ash and embers on the wind
  u.fire=particles({n:260,box:[-11,-7,.4,3.4,-26,-22],vel:[.3,3.2,0],size:22,color:'#ff6a18',opacity:.55,sway:.6,flicker:1});g.add(u.fire);
  u.fire2=particles({n:200,box:[4,8,.4,3,-50,-46],vel:[.3,3,0],size:24,color:'#ff7a20',opacity:.5,sway:.6,flicker:1});g.add(u.fire2);
  u.smoke=particles({n:260,box:[-60,60,2,70,-200,-20],vel:[.6,3,0],size:2200,color:'#2a2624',opacity:.11,sway:4,additive:false});g.add(u.smoke);
  u.ash=particles({n:700,box:[-30,30,0,20,-40,8],vel:[1.2,-.6,0],size:3,color:'#ffb060',opacity:.7,sway:1.4,flicker:1});g.add(u.ash);
  u.flames=[];for(const [x,z] of[[-9,-24],[6,-48]]){const pl=new THREE.PointLight(0xff7a2a,9,22);pl.position.set(x,2.5,z);g.add(pl);u.flames.push(pl)}
  // the invasion: a rift in the clouds, warships hanging under it and fighter craft streaking between the towers
  u.rift=new THREE.Mesh(new THREE.CircleGeometry(40,64),new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uTime;varying vec2 vU;${NOISE_GL}void main(){float r=length(vU),a=atan(vU.y,vU.x);float sw=fbm(vec2(a*3.+uTime*.4-r*6.,r*4.-uTime*.6));float ring=smoothstep(1.,.55,r)*smoothstep(.15,.5,r);
     vec3 c=mix(vec3(.2,.5,1.),vec3(.9,.95,1.),sw)*ring*(.6+sw);c+=vec3(.05,.08,.2)*smoothstep(.5,0.,r);gl_FragColor=vec4(c*1.6,ring*.9);}`}));
  u.rift.position.set(6,62,-330);u.rift.scale.setScalar(1.15);g.add(u.rift);
  const hullM=std('#2a2e36',{metalness:.7,roughness:.4}),glowM=new THREE.MeshBasicMaterial({color:new THREE.Color('#6ab8ff').multiplyScalar(2),toneMapped:false});
  const ship=(s)=>{const sh=new THREE.Group(),b=new THREE.Mesh(new THREE.ConeGeometry(4*s,18*s,6),hullM);b.rotation.z=PI/2;sh.add(b);for(const sd of[-1,1]){const fin=new THREE.Mesh(new THREE.BoxGeometry(6*s,.4*s,8*s),hullM);fin.position.set(-2*s,0,sd*4*s);fin.rotation.y=sd*.4;sh.add(fin)}
    const en=new THREE.Mesh(new THREE.CylinderGeometry(1.4*s,1.4*s,.6*s,12),glowM);en.rotation.z=PI/2;en.position.x=-9*s;sh.add(en);return sh};
  u.capital=[];for(const [x,y,z,s] of[[-26,40,-250,4.2],[34,50,-290,5.5]]){const c=ship(s);c.position.set(x,y,z);c.rotation.y=PI/2.5;g.add(c);u.capital.push(c)}
  u.fighters=[];for(let k=0;k<7;k++){const f=ship(.45);f.userData={y:R(10,30),z:R(-60,-160),sp:R(.5,1.1)*(k%2?1:-1),ph:R(0,400)};f.rotation.y=f.userData.sp>0?0:PI;g.add(f);u.fighters.push(f)}
  u.boom=new THREE.Sprite(spriteM('#ffa040',0));u.boom.scale.set(30,30,1);g.add(u.boom);u.boomL=new THREE.PointLight(0xffa040,0,120);g.add(u.boomL);
  g.userData.update=t=>{tickSky(u.sky,t);const s=t/60;[u.fire,u.fire2,u.smoke,u.ash,u.holeFire].forEach(m=>m.userData.u.uTime.value=s);u.cityMat.uniforms.uTime.value=s;u.rift.material.uniforms.uTime.value=s;u.rift.rotation.z=-t*.002;
    u.fighters.forEach(f=>{const d=f.userData,x=((t*d.sp+d.ph)%400+400)%400-200;f.position.set(x,d.y+Math.sin(t*.02+d.ph)*3,d.z)});u.capital.forEach((c,i)=>{c.position.y+=Math.sin(t*.006+i)*.02});
    u.flames.forEach((l,i)=>l.intensity=7+Math.sin(t*.4+i*2)*1.5+Math.random()*2);
    if(!u.bt&&Math.random()<.004){u.bt=40;u.boom.position.set(R(-80,80),R(20,70),R(-140,-240))}if(u.bt>0){u.bt--;const k=u.bt/40;u.boom.material.opacity=k;u.boom.scale.setScalar(30+(1-k)*60);u.boomL.position.copy(u.boom.position);u.boomL.intensity=k*40}};
  return g}},
{name:'Airport Showdown',build(){const g=new THREE.Group(),u={}; // a bright airport apron: parked airliners, the terminal glass, a control tower, a jet taking off
  u.sky=skyDome({top:'#2a6ad0',mid:'#6aa4e8',hor:'#d8e6f4',sun:[-.4,.6,-.6],sunCol:'#fff8e8',sunSize:1.2,cloud:.3,cloudCol:'#ffffff',cloudShade:'#a8b8d0',cloudScale:.9});g.add(u.sky);
  g.userData={bg:new THREE.Color('#c8dcf0'),fog:new THREE.FogExp2(0xc8d8ea,.0022),env:envFrom('#4a8ae0','#d8e6f4','#8a8a88',[['#fffef0',-20,30,-20,20]])};
  lights(g,{hemi:0xdfe8ff,ground:0x7a7468,key:0xfff6e4,keyI:2.6,rim:0xbfd8ff,rimI:1.4,hemiI:.6});
  const apron=ctex(1024,512,(x,w,h)=>{x.fillStyle='#7a7670';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<4;j++){x.fillStyle=`hsl(40,${3+Math.random()*3}%,${40+Math.random()*7}%)`;x.fillRect(i*128+1,j*128+1,126,126)}
    speckle(x,w,h,20000,['rgba(0,0,0,.08)','rgba(255,255,255,.08)'],2);x.strokeStyle='#e8c020';x.lineWidth=10;x.beginPath();x.moveTo(0,h*.62);x.bezierCurveTo(w*.3,h*.62,w*.5,h*.3,w,h*.3);x.stroke();
    x.lineWidth=6;x.beginPath();x.moveTo(0,h*.9);x.lineTo(w,h*.9);x.stroke();x.fillStyle='rgba(30,30,30,.25)';for(let i=0;i<14;i++)x.fillRect(Math.random()*w,Math.random()*h,R(20,80),R(4,10))},[3,2]);
  g.add(deck(apron,{w:160,z0:10,z1:-70,roughness:.75}));
  const runway=new THREE.Mesh(new THREE.PlaneGeometry(900,60),std('#4a4846',{roughness:.9}));runway.rotation.x=-PI/2;runway.position.set(0,.01,-120);g.add(runway);
  for(let x=-440;x<440;x+=30){const st=new THREE.Mesh(new THREE.PlaneGeometry(14,1.2),new THREE.MeshBasicMaterial({color:'#f0f0f0'}));st.rotation.x=-PI/2;st.position.set(x,.03,-120);g.add(st)}
  const grass=new THREE.Mesh(new THREE.PlaneGeometry(1200,700),std('#7a9a5a',{roughness:1}));grass.rotation.x=-PI/2;grass.position.set(0,-.02,-400);g.add(grass);
  // airliners: fuselage, wings, tail fin, engines, a stripe in the livery
  const white=std('#f2f4f6',{roughness:.35,metalness:.2}),grey=std('#9aa0a8',{metalness:.6,roughness:.3}),liv=std('#1e5ab8',{roughness:.4}),winM=std('#1a2230',{roughness:.1,metalness:.6});
  const jet=(s,stripe)=>{const p=new THREE.Group(),f=new THREE.Mesh(new THREE.CapsuleGeometry(2*s,26*s,8,16),white);f.rotation.z=PI/2;p.add(f);const lv=new THREE.Mesh(new THREE.CapsuleGeometry(2.02*s,25*s,4,16),stripe);lv.rotation.z=PI/2;lv.scale.set(1,1,.25);lv.position.y=-.3*s;p.add(lv);
    const ck=new THREE.Mesh(new THREE.BoxGeometry(1.4*s,.6*s,2.6*s),winM);ck.position.set(14.2*s,.7*s,0);p.add(ck);
    for(const sd of[-1,1]){const wg=new THREE.Mesh(new THREE.BoxGeometry(6*s,.35*s,17*s),white);wg.position.set(0,-.6*s,sd*9*s);wg.rotation.y=sd*-.35;p.add(wg);const en=new THREE.Mesh(new THREE.CylinderGeometry(1.1*s,.9*s,3.6*s,16),grey);en.rotation.z=PI/2;en.position.set(1.6*s,-1.6*s,sd*6.5*s);p.add(en);
      const hs=new THREE.Mesh(new THREE.BoxGeometry(3*s,.25*s,6*s),white);hs.position.set(-13*s,.6*s,sd*3*s);hs.rotation.y=sd*-.3;p.add(hs)}
    const fin=new THREE.Mesh(new THREE.BoxGeometry(4*s,6*s,.35*s),stripe);fin.position.set(-12.6*s,3.6*s,0);fin.rotation.z=-.5;p.add(fin);p.traverse(o=>o.castShadow=true);return mergeStatic(p)};
  for(const [x,z,ry,st] of[[-34,-42,.55,liv],[30,-46,-.6,std('#c8202a',{roughness:.4})],[-70,-70,.4,std('#1a8a5a',{roughness:.4})],[72,-74,-.4,liv]]){const p=jet(1,st);p.position.set(x,2.6,z);p.rotation.y=ry;g.add(p)}
  u.takeoff=jet(1,std('#e8a020',{roughness:.4}));u.takeoff.rotation.y=0;g.add(u.takeoff);
  // the terminal: long glass front with gates and jet bridges, a control tower
  const tm=cityMat({base:'#8a9098',lit:['#4a7ab8','#9ad0ff','#cfe8ff'],density:.7,fog:'#c8d8ea',fogD:.0022,cell:[1.8,2.2]});u.tm=tm;
  const term=new THREE.Mesh(new THREE.BoxGeometry(260,22,24),tm);term.position.set(0,11,-170);g.add(term);const roof=new THREE.Mesh(new THREE.CylinderGeometry(14,14,262,24,1,false,0,PI),std('#e8ecf0',{metalness:.4,roughness:.3}));roof.rotation.z=PI/2;roof.position.set(0,22,-170);roof.scale.set(1,1,.5);g.add(roof);
  for(let k=-3;k<=3;k++){const br=new THREE.Mesh(new THREE.BoxGeometry(3.2,3.2,40),std('#d0d4da',{roughness:.5}));br.position.set(k*34,5,-142);br.rotation.y=k*.06;g.add(br)}
  const tower=new THREE.Group(),shaft=new THREE.Mesh(new THREE.CylinderGeometry(3,4,52,16),std('#d8dce0',{roughness:.6}));shaft.position.y=26;tower.add(shaft);const cab=new THREE.Mesh(new THREE.CylinderGeometry(9,6,7,12),new THREE.MeshStandardMaterial({color:'#2a4a6a',metalness:.7,roughness:.1}));cab.position.y=55;tower.add(cab);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(8,9.5,2,12),std('#e8ecf0'));cap.position.y=59.5;tower.add(cap);u.beacon=new THREE.Sprite(spriteM('#ff3030',1));u.beacon.scale.set(4,4,1);u.beacon.position.y=62;tower.add(u.beacon);tower.position.set(-52,0,-200);g.add(tower);
  // ground crew vehicles and a windsock
  const tug=std('#e8b818',{roughness:.5});for(const [x,z,ry] of[[-16,-18,.3],[19,-20,-.8],[-6,-34,1.4]]){const v=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(3,1.3,1.8),tug);b.position.y=.9;v.add(b);const c2=new THREE.Mesh(new THREE.BoxGeometry(1.2,1,1.7),winM);c2.position.set(-.6,1.9,0);v.add(c2);for(const [a,b2] of[[1,.9],[1,-.9],[-1,.9],[-1,-.9]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.3,12),tyre());w.rotation.x=PI/2;w.position.set(a,.35,b2);v.add(w)}v.position.set(x,0,z);v.rotation.y=ry;g.add(v)}
  function tyre(){return std('#161616',{roughness:.9})}
  const fuel=new THREE.Group(),tank=new THREE.Mesh(new THREE.CapsuleGeometry(1.3,6,6,14),std('#e8e8ea',{metalness:.5,roughness:.3}));tank.rotation.z=PI/2;tank.position.y=2;fuel.add(tank);fuel.position.set(14,0,-30);fuel.rotation.y=.4;g.add(fuel);
  u.sock=new THREE.Mesh(new THREE.ConeGeometry(.8,4,12,1,true),std('#ff6a1a',{side:THREE.DoubleSide}));u.sock.rotation.z=PI/2;u.sock.position.set(24,7,-26);g.add(u.sock);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,7,6),grey);pole.position.set(25.8,3.5,-26);g.add(pole);
  g.add(terrain({w:900,d:120,f:.01,h:40,sharp:1.6,seed:21,low:'#6a7a5a',high:'#8a9070',pos:[0,-4,-460]}));
  u.heat=particles({n:120,box:[-120,120,0,3,-140,-90],vel:[2,.3,0],size:400,color:'#ffffff',opacity:.03,additive:false,sway:2});g.add(u.heat);
  g.userData.update=t=>{tickSky(u.sky,t);const s=t/60;u.heat.userData.u.uTime.value=s;u.tm.uniforms.uTime.value=s;u.beacon.material.opacity=(Math.sin(t*.1)>.5)?1:.1;u.sock.rotation.y=Math.sin(t*.03)*.3;
    const k=(t%900)/900,x=-260+k*560,y=k<.45?2.6:2.6+(k-.45)*(k-.45)*900;u.takeoff.position.set(x,y,-118);u.takeoff.rotation.z=k<.45?0:Math.min(.22,(k-.45)*1.2)};
  return g}},
{name:'Last Stand',build(){const g=new THREE.Group(),u={}; // a scorched battlefield at dusk: a ruined compound, a crashed warship, and two armies charging across the plain
  u.sky=skyDome({top:'#120a14',mid:'#4a2420',hor:'#e0682a',ground:'#1a1010',sun:[-.3,.03,-1],sunCol:'#ff7a2a',sunSize:2,cloud:.9,cloudCol:'#7a4a3a',cloudShade:'#160c0c',cloudScale:1.5});g.add(u.sky);
  g.userData={bg:new THREE.Color('#2a1614'),fog:new THREE.FogExp2(0x5a3020,.0062),env:envFrom('#1a1014','#c0602a','#1a1010',[['#ff8a3a',-30,4,-40,16]])};
  lights(g,{hemi:0xc89080,ground:0x2a1410,key:0xffb070,keyI:2.1,rim:0xff6a2a,rimI:2.8,hemiI:.5});
  const dirt=ctex(1024,512,(x,w,h)=>{x.fillStyle='#3a2c24';x.fillRect(0,0,w,h);speckle(x,w,h,30000,['rgba(0,0,0,.3)','rgba(120,90,70,.2)','rgba(200,150,100,.08)'],3);
    for(let i=0;i<14;i++){const px=Math.random()*w,py=Math.random()*h,rr=30+Math.random()*70,gr=x.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,'rgba(10,6,4,.8)');gr.addColorStop(.6,'rgba(40,28,20,.4)');gr.addColorStop(1,'rgba(40,28,20,0)');x.fillStyle=gr;x.fillRect(px-rr,py-rr,rr*2,rr*2)}
    x.fillStyle='rgba(255,120,40,.35)';for(let i=0;i<40;i++){x.beginPath();x.arc(Math.random()*w,Math.random()*h,R(1,3),0,7);x.fill()}},[4,2]);
  g.add(deck(dirt,{w:200,z0:10,z1:-80,roughness:1}));
  g.add(terrain({w:700,d:300,f:.012,h:22,sharp:1.4,seed:44,low:'#2a1e18',high:'#5a4030',pos:[0,-6,-260]}));
  // the ruined compound: broken concrete walls with exposed rebar, a collapsed facade
  const conc=std('#6a625a',{roughness:.95,flatShading:true}),rebar=std('#5a3a2a',{metalness:.6,roughness:.6});
  const wall=(x,z,w,h,ry)=>{const W2=new THREE.Group();let cx=-w/2;while(cx<w/2){const seg=R(1.2,3),hh=h*R(.3,1);const b=new THREE.Mesh(new THREE.BoxGeometry(seg,hh,.8),conc);b.position.set(cx+seg/2,hh/2,0);b.rotation.z=R(-.05,.05);W2.add(b);
      if(Math.random()<.5)for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,R(.8,2),4),rebar);r.position.set(cx+seg*R(.2,.8),hh+.4,0);r.rotation.z=R(-.4,.4);W2.add(r)}cx+=seg+R(0,.8)}W2.traverse(o=>o.castShadow=true);mergeStatic(W2);W2.position.set(x,0,z);W2.rotation.y=ry;g.add(W2)};
  wall(-22,-16,14,5,.3);wall(20,-20,16,7,-.4);wall(-40,-44,22,12,.1);wall(38,-50,20,9,-.2);wall(-6,-70,24,7,0);
  // a crashed warship half buried in the plain, smoking
  const hull=new THREE.Group(),hm=std('#2a2a30',{metalness:.7,roughness:.45});const hb=new THREE.Mesh(new THREE.CylinderGeometry(9,14,90,8,1),hm);hb.rotation.z=PI/2.3;hull.add(hb);
  for(let k=0;k<6;k++){const rib=new THREE.Mesh(new THREE.TorusGeometry(13,1.2,6,8,PI),hm);rib.position.x=-30+k*12;rib.rotation.y=PI/2;hull.add(rib)}hull.position.set(-70,6,-170);hull.rotation.set(.1,.6,.2);g.add(hull);
  u.wreckGlow=new THREE.PointLight(0xff5a20,20,90);u.wreckGlow.position.set(-60,10,-160);g.add(u.wreckGlow);
  // two armies: thousands of tiny charging silhouettes converging from left and right, banners and dust above them
  const army=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.35,1.1,3,6),std('#4a3428',{roughness:1,emissive:new THREE.Color('#3a1408'),emissiveIntensity:.6}),1400);u.army=army;u.armyD=[];
  for(let i=0;i<1400;i++){const side=i<700?-1:1;u.armyD.push({x:side*R(60,260),z:R(-88,-125),sp:R(.08,.18),ph:R(0,9)})}g.add(army);
  u.dust=particles({n:260,box:[-260,260,0,12,-240,-110],vel:[0,1,0],size:2400,color:'#6a4030',opacity:.06,additive:false,sway:6});g.add(u.dust);
  u.smoke=particles({n:240,box:[-90,90,4,90,-220,-30],vel:[.8,3.5,0],size:2600,color:'#1a1210',opacity:.12,sway:5,additive:false});g.add(u.smoke);
  u.embers=particles({n:900,box:[-40,40,0,24,-50,8],vel:[1,1.4,0],size:3,color:'#ff7a2a',opacity:.85,sway:1.5,flicker:1});g.add(u.embers);
  u.fires=particles({n:300,box:[-46,46,.2,3,-60,-14],vel:[.2,2.6,0],size:20,color:'#ff6a1a',opacity:.45,sway:.6,flicker:1});g.add(u.fires);
  // a beam of light from the sky marking the heart of the battle, and lightning in the clouds
  u.beam=new THREE.Mesh(new THREE.CylinderGeometry(4,7,300,24,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color('#9ad0ff').multiplyScalar(1.4),transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));
  u.beam.position.set(60,150,-280);g.add(u.beam);u.flash=new THREE.HemisphereLight(0xffd8c0,0x442222,0);g.add(u.flash);
  const d3=new THREE.Object3D();
  g.userData.update=t=>{tickSky(u.sky,t);const s=t/60;[u.dust,u.smoke,u.embers,u.fires].forEach(m=>m.userData.u.uTime.value=s);u.wreckGlow.intensity=16+Math.sin(t*.2)*4+Math.random()*4;u.beam.material.opacity=.25+Math.sin(t*.05)*.1;
    u.armyD.forEach((a,i)=>{const side=i<700?-1:1,cyc=((t*a.sp+a.ph*30)%240)/240,x=side*(260-cyc*200);d3.position.set(x,1.2+Math.abs(Math.sin(t*.25+a.ph))*.5,a.z);d3.scale.setScalar(3.2);d3.updateMatrix();u.army.setMatrixAt(i,d3.matrix)});u.army.instanceMatrix.needsUpdate=true;
    if(!u.lt&&Math.random()<.005)u.lt=14;if(u.lt>0){u.lt--;u.flash.intensity=u.lt>9?1.6:u.lt/9;u.sky.userData.u.uFlash.value=u.lt>9?.45:u.lt/24}else{u.flash.intensity=0;u.sky.userData.u.uFlash.value=0}};
  return g}},
{name:'Jungle Falls',build(){const g=new THREE.Group(),u={}; // golden hour in the jungle: a waterfall behind a colossal overgrown stone guardian
  u.sky=skyDome({top:'#2a5a7a',mid:'#8ab0a0',hor:'#ffd090',sun:[-.6,.16,-1],sunCol:'#ffd890',sunSize:1.8,cloud:.35,cloudCol:'#fff0d0',cloudShade:'#7a8a80',cloudScale:1.2});g.add(u.sky);
  g.userData={bg:new THREE.Color('#9ab08a'),fog:new THREE.FogExp2(0x8ea27e,.0068),env:envFrom('#2a5a5a','#c0c090','#2a3a20',[['#ffe0a0',-30,20,-30,16]])};
  lights(g,{hemi:0xe8f0c8,ground:0x2a3a1a,key:0xffe0a8,keyI:2.6,rim:0xa8ffc8,rimI:1.4,hemiI:.65});
  const mossy=ctex(1024,512,(x,w,h)=>{x.fillStyle='#5a5a48';x.fillRect(0,0,w,h);for(let i=0;i<14;i++)for(let j=0;j<7;j++){x.fillStyle=`hsl(${50+Math.random()*20},${10+Math.random()*10}%,${28+Math.random()*10}%)`;x.fillRect(i*74+2,j*74+2,70,70)}
    for(let i=0;i<90;i++){const px=Math.random()*w,py=Math.random()*h,rr=10+Math.random()*50,gr=x.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,'rgba(70,110,40,.7)');gr.addColorStop(1,'rgba(70,110,40,0)');x.fillStyle=gr;x.fillRect(px-rr,py-rr,rr*2,rr*2)}
    x.strokeStyle='rgba(20,20,10,.6)';x.lineWidth=2;for(let i=0;i<40;i++){x.beginPath();let px=Math.random()*w,py=Math.random()*h;x.moveTo(px,py);for(let k=0;k<5;k++){px+=R(-30,30);py+=R(-30,30);x.lineTo(px,py)}x.stroke()}speckle(x,w,h,6000,['rgba(0,0,0,.2)','rgba(200,220,140,.12)'],2)},[5,3]);
  g.add(deck(mossy,{z1:-14,roughness:.85}));
  // the pool behind the arena and the falls feeding it from the cliff
  u.pool=water({w:200,d:120,pos:[0,-1.2,-75],deep:'#0e2a24',sky:'#9ab890',glint:'#ffe0a0',scale:.3,fog:'#8ea27e',fogD:.0068});g.add(u.pool);
  const cliffG=new THREE.PlaneGeometry(260,90,90,40),N=noise2(9),cp=cliffG.attributes.position;for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i);cp.setZ(i,(N(x*.05,y*.05,5,1)-.5)*14+Math.max(0,Math.abs(x)-12)*.25)}cliffG.computeVertexNormals();
  const cliff=new THREE.Mesh(cliffG,std('#5a5a4a',{roughness:1,flatShading:true}));cliff.position.set(0,36,-128);g.add(cliff);
  u.falls=[waterfall({w:22,h:70,pos:[0,33,-118]}),waterfall({w:7,h:46,pos:[-30,40,-120]}),waterfall({w:5,h:40,pos:[34,44,-121]})];u.falls.forEach(f=>g.add(f));
  u.mist=particles({n:200,box:[-22,22,-1,10,-122,-100],vel:[0,1.2,1.4],size:260,color:'#c8d8d0',opacity:.05,sway:2,additive:false});g.add(u.mist);
  // the guardian: a colossal stone head and shoulders, cracked and swallowed by vines
  const stone=std('#7a7462',{roughness:.95,flatShading:true}),dark=std('#3a3a2e',{roughness:1});const head=new THREE.Group();
  const face=new THREE.Mesh(new THREE.BoxGeometry(16,20,12,3,4,2),stone);head.add(face);const brow=new THREE.Mesh(new THREE.BoxGeometry(17,2.4,3),stone);brow.position.set(0,4,6.2);head.add(brow);
  for(const x of[-4,4]){const eye=new THREE.Mesh(new THREE.BoxGeometry(4.2,1.4,1),dark);eye.position.set(x,2,6.3);head.add(eye);const gl=new THREE.Mesh(new THREE.BoxGeometry(2.2,.5,.2),new THREE.MeshBasicMaterial({color:'#8affc0',toneMapped:false}));gl.position.set(x,2,6.85);head.add(gl)}
  const nose=new THREE.Mesh(new THREE.BoxGeometry(3,6,3),stone);nose.position.set(0,-1.5,7);head.add(nose);const lip=new THREE.Mesh(new THREE.BoxGeometry(8,1.2,1.4),dark);lip.position.set(0,-6,6.4);head.add(lip);
  const crown=new THREE.Mesh(new THREE.CylinderGeometry(7,8.5,6,8),stone);crown.position.y=13;head.add(crown);for(let k=0;k<8;k++){const sp=new THREE.Mesh(new THREE.ConeGeometry(1.3,5,5),stone);const a=k/8*PI*2;sp.position.set(Math.cos(a)*7,17.5,Math.sin(a)*7);head.add(sp)}
  head.position.set(-30,9,-60);head.rotation.y=.35;head.rotation.z=.06;g.add(head);
  const sho=new THREE.Mesh(new THREE.BoxGeometry(40,10,14),stone);sho.position.set(-30,-4,-62);sho.rotation.y=.35;g.add(sho);
  // ruined pillars at the sides of the arena
  for(const [x,z,h,lean] of[[-14,-12,9,.05],[14.5,-13,6,-.12],[-18,-6,4,.3],[21,-20,11,0]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.8,.95,h,10),stone);p.position.set(x,h/2,z);p.rotation.z=lean;p.castShadow=true;g.add(p);const cap=new THREE.Mesh(new THREE.BoxGeometry(2.2,.6,2.2),stone);cap.position.set(x-Math.sin(lean)*h/2,h,z);cap.rotation.z=lean;g.add(cap)}
  // jungle: layered canopy cards (painted leaves) and trunks, deeper layers fogged out
  const leafTex=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<240;i++){const px=128+R(-110,110),py=128+R(-110,110),a=R(0,PI*2),l=R(18,40);if(Math.hypot(px-128,py-128)>118)continue;x.save();x.translate(px,py);x.rotate(a);
    x.fillStyle=`hsl(${85+R(-15,25)},${45+R(0,25)}%,${18+R(0,22)}%)`;x.beginPath();x.ellipse(0,0,l,l*.32,0,0,7);x.fill();x.restore()}});
  const leafM=new THREE.MeshStandardMaterial({map:leafTex,alphaTest:.5,side:THREE.DoubleSide,roughness:.8}),canopy=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),leafM,420),d3=new THREE.Object3D();
  for(let i=0;i<420;i++){const z=R(-110,-20),side=Math.random()<.5?-1:1,x=side*R(Math.max(6,(z+20)*-.25+12),90);d3.position.set(x,R(4,34),z);d3.rotation.set(R(-.3,.3),R(-.6,.6),R(0,PI));d3.scale.setScalar(R(6,14));d3.updateMatrix();canopy.setMatrixAt(i,d3.matrix)}g.add(canopy);
  const trunk=std('#3a2c22',{roughness:1});for(let k=0;k<40;k++){const z=R(-100,-22),side=Math.random()<.5?-1:1,x=side*R(Math.max(8,(z+20)*-.25+14),80),h=R(30,50),t=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.3,h,7),trunk);t.position.set(x,h/2-2,z);t.rotation.z=R(-.08,.08);g.add(t)}
  // hanging vines and big foreground leaves that frame the shot
  const vineM=std('#3a5a20',{roughness:.9});for(let k=0;k<16;k++){const x=R(-20,20),z=R(-16,-8),len=R(3,8),pts=[];for(let i=0;i<=8;i++)pts.push(new THREE.Vector3(x+Math.sin(i*.7+k)*.3,14-i/8*len,z));g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,.06,5),vineM))}
  const front=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),leafM,24);for(let i=0;i<24;i++){const side=i%2?-1:1;d3.position.set(side*R(11,16),R(9,15),R(-6,-2));d3.rotation.set(R(-.5,.5),R(-.5,.5),R(0,PI));d3.scale.setScalar(R(4,7));d3.updateMatrix();front.setMatrixAt(i,d3.matrix)}g.add(front);
  // grass tufts along the floor edges
  const grassT=ctex(128,128,(x,w,h)=>{for(let i=0;i<60;i++){x.strokeStyle=`hsl(${80+R(0,30)},55%,${22+R(0,20)}%)`;x.lineWidth=2;x.beginPath();const bx=R(10,118);x.moveTo(bx,128);x.quadraticCurveTo(bx+R(-10,10),R(60,90),bx+R(-25,25),R(10,50));x.stroke()}});
  const grass=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:grassT,alphaTest:.4,side:THREE.DoubleSide}),120);
  for(let i=0;i<120;i++){const back=i<70;d3.position.set(back?R(-24,24):(i%2?-1:1)*R(9,22),.45,back?R(-14,-11):R(-10,6));d3.rotation.set(0,R(-.6,.6),0);d3.scale.set(R(1,2),R(.7,1.1),1);d3.updateMatrix();grass.setMatrixAt(i,d3.matrix)}g.add(grass);
  u.rays=godRays(g,'#ffe6a8',[[-14,16,-40,10,70,-.45],[-4,18,-55,14,80,-.4],[8,16,-48,8,70,-.42],[20,18,-70,16,90,-.38],[-26,18,-70,12,80,-.48]],.16);
  u.flies=particles({n:180,box:[-26,26,.5,9,-20,6],vel:[.2,.1,.1],size:7,color:'#d8ff7a',flicker:1,sway:1.2});g.add(u.flies);
  u.motes=particles({n:300,box:[-40,40,0,26,-60,0],vel:[.3,-.15,0],size:4,color:'#fff0c0',opacity:.6,sway:.8});g.add(u.motes);
  g.userData.update=t=>{tickSky(u.sky,t);const s=t/60;[u.pool,u.mist,u.flies,u.motes,...u.falls].forEach(m=>m.userData.u.uTime.value=s);u.rays.forEach((r,i)=>r.material.opacity=r.userData.o*(.7+.3*Math.sin(t*.02+i*1.7)))};
  return g}},
{name:'Orbital Ring',build(){const g=new THREE.Group(),u={}; // a station deck in orbit: a living blue planet below, the sun rising over its rim
  u.sky=skyDome({top:'#010108',mid:'#03041a',hor:'#0a1030',ground:'#000004',sun:[-.75,.12,-1],sunCol:'#fff8f0',sunSize:1.6,cloud:.42,cloudCol:'#7a4ab8',cloudShade:'#060418',cloudScale:.5,stars:1.2,drift:.2});g.add(u.sky);
  g.userData={bg:new THREE.Color('#010108'),fog:new THREE.FogExp2(0x02030c,.0012),env:envFrom('#020416','#1a3a7a','#020208',[['#ffffff',-40,10,-40,14],['#4ab0ff',0,-30,-30,30]])};
  lights(g,{hemi:0x6a8aff,ground:0x0a1020,key:0xffffff,keyI:3,rim:0x4ab8ff,rimI:3.2,hemiI:.35});
  // the planet: procedural continents and oceans, moving cloud bands, city lights on the night side, a glowing atmosphere rim
  const pu={uTime:{value:0},uSun:{value:new THREE.Vector3(-.2,.35,.9).normalize()}}; // lit from the front-left so the day side faces the arena
  const planet=new THREE.Mesh(new THREE.SphereGeometry(300,96,64),new THREE.ShaderMaterial({uniforms:pu,toneMapped:false,fog:false,
    vertexShader:'varying vec3 vN,vW;varying vec3 vP;void main(){vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uTime;uniform vec3 uSun;varying vec3 vN,vW,vP;${NOISE_GL}
     void main(){vec3 p=normalize(vP);vec2 q=vec2(atan(p.z,p.x)*1.6,p.y*3.2);float land=fbm(q*1.3+7.);float isl=smoothstep(.52,.56,land);float dl=max(dot(vN,uSun),0.);
      vec3 ocean=mix(vec3(.02,.06,.16),vec3(.04,.2,.38),fbm(q*3.));vec3 ground=mix(vec3(.18,.32,.12),vec3(.45,.36,.2),fbm(q*4.+2.));ground=mix(ground,vec3(.9),smoothstep(.75,.9,abs(p.y)));
      vec3 col=mix(ocean,ground,isl);float cl=smoothstep(.5,.75,fbm(q*2.2+vec2(uTime*.01,0.)));col=mix(col,vec3(1.),cl*.85);
      vec3 day=col*(dl*1.3+.02);float night=smoothstep(.12,0.,dl)*isl*(1.-cl)*smoothstep(.55,.7,fbm(q*9.))*step(.93,fract(sin(dot(floor(q*520.),vec2(12.9,78.2)))*43758.5));
      vec3 v=normalize(cameraPosition-vW);float rim=pow(1.-max(dot(vN,v),0.),3.5);vec3 atm=vec3(.25,.55,1.)*rim*(dl*1.4+.08);
      gl_FragColor=vec4(day+vec3(1.,.72,.38)*night*.6+atm*1.6+vec3(.4,.6,1.)*pow(max(dot(reflect(-uSun,vN),v),0.),40.)*(1.-isl)*.5,1.);}`}));
  planet.position.set(-150,-60,-380);g.add(planet);u.planet=planet;
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#3a8aff',transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));halo.scale.set(780,780,1);halo.position.set(-150,-60,-395);g.add(halo);
  // lens flare chain from the sun
  u.flare=[];[[0,90,.8,'#ffffff'],[.3,30,.2,'#6ab8ff'],[.55,16,.25,'#ffb06a'],[.8,46,.12,'#8a6aff']].forEach(([k,s,o,c])=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.scale.set(s,s,1);sp.userData.k=k;g.add(sp);u.flare.push(sp)});
  // metal deck with glowing seams and hazard stripes
  const deckT=ctex(1024,512,(x,w,h)=>{x.fillStyle='#2a3040';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<4;j++){const gr=x.createLinearGradient(i*128,j*128,i*128+128,j*128+128);gr.addColorStop(0,'#3a4256');gr.addColorStop(1,'#262c3a');x.fillStyle=gr;x.fillRect(i*128+3,j*128+3,122,122);
      x.fillStyle='rgba(0,0,0,.35)';for(const [a,b] of[[12,12],[110,12],[12,110],[110,110]]){x.beginPath();x.arc(i*128+a,j*128+b,4,0,7);x.fill()}}speckle(x,w,h,5000,['rgba(255,255,255,.04)','rgba(0,0,0,.2)'],2)},[6,3]);
  const seam=ctex(1024,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.strokeStyle='#30d8ff';x.lineWidth=3;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke()}for(let j=0;j<=4;j++){x.beginPath();x.moveTo(0,j*128);x.lineTo(w,j*128);x.stroke()}},[6,3]);
  g.add(deck(deckT,{z1:-14,mirror:.22,roughness:.3,metalness:.7,emissiveMap:seam,emissive:new THREE.Color('#ffffff'),emissiveIntensity:.6}));
  const metal=std('#5a6478',{metalness:.85,roughness:.35}),darkM=std('#1a1e2a',{metalness:.6,roughness:.5}),glowB=new THREE.MeshBasicMaterial({color:new THREE.Color('#30d8ff').multiplyScalar(2),toneMapped:false});
  const rail=new THREE.Mesh(new THREE.BoxGeometry(90,.12,.12),glowB);rail.position.set(0,1.2,-14.2);g.add(rail);for(let x=-44;x<=44;x+=2.2){const p=new THREE.Mesh(new THREE.BoxGeometry(.12,1.2,.12),metal);p.position.set(x,.6,-14.2);g.add(p)}
  const lip=new THREE.Mesh(new THREE.BoxGeometry(90,1.6,3),darkM);lip.position.set(0,-.8,-15.4);g.add(lip);
  // the station: truss arms, solar wings, a slowly turning habitat ring, blinking beacons
  const truss=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),metal,260),d3=new THREE.Object3D();let ti=0;
  const beam=(a,b,r)=>{const m=new THREE.Vector3().addVectors(a,b).multiplyScalar(.5),len=a.distanceTo(b);d3.position.copy(m);d3.lookAt(b);d3.scale.set(r,r,len);d3.updateMatrix();truss.setMatrixAt(ti++,d3.matrix)};
  const arm=(o,dir,n,s)=>{const V=(x,y,z)=>new THREE.Vector3(x,y,z);for(let i=0;i<n;i++){const p0=o.clone().addScaledVector(dir,i*s),p1=o.clone().addScaledVector(dir,(i+1)*s);for(const [dy,dz] of[[0,0],[s,0],[0,s],[s,s]])beam(p0.clone().add(V(0,dy,dz)),p1.clone().add(V(0,dy,dz)),.25);beam(p0,p1.clone().add(V(0,s,s)),.18)}};
  arm(new THREE.Vector3(-22,-2,-30),new THREE.Vector3(-1,.1,-.3).normalize(),12,3);arm(new THREE.Vector3(22,-2,-34),new THREE.Vector3(1,.15,-.4).normalize(),12,3);arm(new THREE.Vector3(-6,-6,-40),new THREE.Vector3(0,-.2,-1).normalize(),10,3.4);
  truss.count=ti;g.add(truss);
  const panelT=ctex(256,256,(x,w,h)=>{x.fillStyle='#0a1430';x.fillRect(0,0,w,h);x.strokeStyle='#3a5aa8';x.lineWidth=2;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}});
  const panM=std('#ffffff',{map:panelT,metalness:.8,roughness:.25,side:THREE.DoubleSide});for(const [x,y,z,ry] of[[-50,4,-45,.3],[-52,4,-60,.3],[52,6,-52,-.4],[55,6,-68,-.4]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(22,8),panM);p.position.set(x,y,z);p.rotation.set(-.4,ry,0);g.add(p)}
  u.ring=new THREE.Group();const torus=new THREE.Mesh(new THREE.TorusGeometry(70,4,12,120),metal);u.ring.add(torus);const winR=new THREE.Mesh(new THREE.TorusGeometry(70,4.08,4,120),new THREE.MeshBasicMaterial({color:new THREE.Color('#ffd890').multiplyScalar(1.6),wireframe:true,toneMapped:false,transparent:true,opacity:.35}));u.ring.add(winR);
  for(let k=0;k<6;k++){const sp=new THREE.Mesh(new THREE.CylinderGeometry(1,1,70,8),darkM);sp.rotation.z=k/6*PI;sp.position.set(0,0,0);u.ring.add(sp)}u.ring.scale.setScalar(.6);u.ring.position.set(70,34,-230);u.ring.rotation.set(1.25,-.4,0);g.add(u.ring);
  u.beacons=[];for(const [x,y,z,c] of[[-30,6,-48,'#ff3040'],[30,8,-56,'#30ff8a'],[-58,10,-60,'#ff3040'],[0,-3,-62,'#ffffff']]){const b=new THREE.Sprite(spriteM(c,1));b.scale.set(2.4,2.4,1);b.position.set(x,y,z);g.add(b);u.beacons.push(b)}
  // a cargo ship gliding past
  const ship=new THREE.Group(),hullS=new THREE.Mesh(new THREE.CapsuleGeometry(1.6,9,6,12),metal);hullS.rotation.z=PI/2;ship.add(hullS);const eng=new THREE.Sprite(spriteM('#4ab8ff',1));eng.scale.set(6,6,1);eng.position.x=-6.5;ship.add(eng);ship.position.set(-120,20,-120);g.add(ship);u.ship=ship;
  u.dust=particles({n:400,box:[-40,40,-4,20,-40,6],vel:[.15,.05,.3],size:3,color:'#a8c8ff',opacity:.5,sway:.3});g.add(u.dust);
  g.userData.update=t=>{tickSky(u.sky,t);const s=t/60;pu.uTime.value=s;u.dust.userData.u.uTime.value=s;u.ring.rotation.z=t*.0012;u.planet.rotation.y=t*.00012;
    u.beacons.forEach((b,i)=>b.material.opacity=(Math.sin(t*.12+i*2)>.6)?1:.08);u.ship.position.x+=.09;if(u.ship.position.x>150)u.ship.position.x=-150;
    // flare: sun direction projected through screen centre
    const sd=new THREE.Vector3(-.75,.12,-1).normalize().multiplyScalar(420).add(camera.position),cen=camera.position.clone().add(new THREE.Vector3(0,0,-420));u.flare.forEach(f=>f.position.lerpVectors(sd,cen,f.userData.k))};
  return g}},
{name:'Asgard',build(){const g=new THREE.Group(),u={}; // the realm of the gods at sunset: a golden city of soaring spires under twin moons
  u.sky=skyDome({top:'#0c2448',mid:'#4a6a9a',hor:'#ffb488',ground:'#d88a7a',sun:[-90,8,-300],sunCol:'#ffe8c0',sunSize:1.1,cloud:.45,cloudCol:'#ffd0c0',cloudShade:'#8a5a7a',cloudScale:1.1,sea:1,seaCol:'#ffd8c8',seaShade:'#b07a90'});g.add(u.sky);
  g.userData={bg:new THREE.Color('#e8a890'),fog:new THREE.FogExp2(0xe8a890,.0052),env:envFrom('#3a5a8a','#ffb27a','#6a4a3a',[['#fff0c8',-30,10,-60,16],['#ff9aaa',30,18,-50,10]])};
  lights(g,{hemi:0xffd8c8,ground:0x5a3a28,key:0xffe6c0,keyI:2.4,rim:0xffa0c0,rimI:2.2,hemiI:.5});
  g.add(floorMesh(ctex(512,512,x=>{x.fillStyle='#8a6a3a';x.fillRect(0,0,512,512);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=`hsl(40,${30+Math.random()*12}%,${30+Math.random()*10}%)`;x.fillRect(i*64+2,j*64+2,60,60)}
    x.strokeStyle='rgba(255,220,140,.7)';x.lineWidth=2;for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(i*64+32,j*64+32,18,0,7);x.stroke()}},[20,10]),{roughness:.32,metalness:.5},.18));
  for(const r of[3.6,2.9]){const ring=new THREE.Mesh(new THREE.RingGeometry(r,r+.12,96),emis('#ffd27a',2));ring.rotation.x=-PI/2;ring.position.y=.012;ring.scale.y=.28;g.add(ring)}
  // sky: a low sun, twin moons and pink cloud banks
  for(const [x,y,r] of[[150,92,15],[190,108,9]]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,32,16),new THREE.MeshBasicMaterial({color:0xfff6ec,fog:false}));m.position.set(x,y,-330);g.add(m);
    const sh=new THREE.Mesh(new THREE.SphereGeometry(r*1.01,32,16),new THREE.MeshBasicMaterial({color:0x6a7aa8,transparent:true,opacity:.55,fog:false}));sh.position.set(x+r*.45,y+r*.1,-329);g.add(sh); // the dark side of each moon
    const halo=new THREE.Sprite(spriteM('#ffe8f0',.35));halo.scale.set(r*4,r*4,1);halo.position.set(x,y,-332);g.add(halo)}
  u.clouds=[...cloudLayer(g,0xffb0b8,14,22,-160,.55),...cloudLayer(g,0xe08aa8,12,36,-220,.5),...cloudLayer(g,0xffd0a0,10,6,-120,.45)];
  // the golden city: clustered spires (tapered shafts, ribbed bands, pointed caps, lit windows) on rock, tallest at the centre
  const gold=std('#f4d48a',{metalness:1,roughness:.18,emissive:new THREE.Color('#7a5018'),emissiveIntensity:.35}),dark=std('#6a4a24',{metalness:.8,roughness:.4}),lit=emis('#ffd890',2.4),rock=std('#5a4a4a',{roughness:1,flatShading:true});
  let seed=7;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const tower=(h,w)=>{const T=new THREE.Group(),sh=new THREE.Mesh(new THREE.CylinderGeometry(w*.55,w,h,8),gold);sh.position.y=h/2;T.add(sh);
    for(let k=1;k<5;k++){const b=new THREE.Mesh(new THREE.CylinderGeometry(w*(1-k*.09)*1.06,w*(1-k*.09)*1.06,h*.025,8),dark);b.position.y=h*k/5;T.add(b)}
    const cap=new THREE.Mesh(new THREE.ConeGeometry(w*.6,h*.32,8),gold);cap.position.y=h+h*.16;T.add(cap);
    for(let k=0;k<6;k++){const wnd=new THREE.Mesh(BOX,lit);wnd.scale.set(w*.18,h*.05,.05);const a=k/6*PI*2;wnd.position.set(Math.sin(a)*w*.78,h*(.2+(k%3)*.22),Math.cos(a)*w*.78);wnd.rotation.y=a;T.add(wnd)}
    return T};
  const city=(cx,cz,count,hMax,spread,base)=>{const C=new THREE.Group();const rk=new THREE.Mesh(DOD,rock);rk.scale.set(spread*1.3,base,spread);rk.position.y=-base*.4;C.add(rk);
    for(let k=0;k<count;k++){const d=rr(),a=rr()*PI*2,r=spread*Math.pow(d,1.4),h=hMax*(1-r/spread*.8)*(.35+rr()*.65),w=1+rr()*2.6;const T=tower(h,w);T.position.set(Math.cos(a)*r,base*.4,Math.sin(a)*r*.6);C.add(T)}
    C.position.set(cx,0,cz);town.add(C)},town=new THREE.Group();
  city(8,-210,38,125,30,12);city(-90,-175,20,62,17,9);city(95,-170,18,58,16,9);city(-175,-230,14,48,15,8);city(170,-235,13,44,13,8);city(-55,-130,8,30,8,5);city(60,-125,7,26,7,5);g.add(mergeStatic(town));
  // the realm floats: water spills off the rock under each district and falls away into the clouds
  u.falls=[];for(const [x,z,w,h] of[[8,-188,10,90],[-90,-162,6,70],[95,-157,6,70],[-55,-124,4,50],[60,-119,4,50]]){const f=waterfall({w,h,pos:[x,-h/2-2,z],color:'#ffe8e0'});g.add(f);u.falls.push(f)}
  u.spray=particles({n:200,box:[-110,110,-30,-4,-200,-110],vel:[.3,-2,0],size:140,color:'#fff0e8',opacity:.06,sway:2,additive:false});g.add(u.spray);
  u.rays=godRays(g,'#ffe0b0',[[-40,30,-120,16,150,-.95],[-10,30,-140,24,170,-.9],[24,30,-130,14,150,-.86]],.12);
  // the rainbow bridge leading out from the city
  const bands=['#ff5a5a','#ffaa4a','#ffe86a','#7aff9a','#6ad0ff','#7a7aff','#c07aff'];u.bif=new THREE.Group();
  bands.forEach((c,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(260,.12,.5),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.z=i*.5;u.bif.add(m)});
  u.bif.position.set(-60,1.2,-140);u.bif.rotation.y=.42;g.add(u.bif);
  // golden braziers flanking the arena
  for(const x of[-9.5,9.5]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,3.4,8),gold);p.position.set(x,1.7,-5);p.castShadow=true;g.add(p);
    const bowl=new THREE.Mesh(new THREE.CylinderGeometry(1.1,.5,.7,12),gold);bowl.position.set(x,3.7,-5);g.add(bowl);
    const fire=new THREE.Sprite(spriteM('#ffb04a',.95));fire.scale.set(2.2,2.8,1);fire.position.set(x,5,-5);g.add(fire);const pl=new THREE.PointLight(0xffb060,6,14);pl.position.set(x,4.9,-4.5);g.add(pl);(u.fires=u.fires||[]).push([fire,pl])}
  // drifting golden motes in the air
  const mg=new THREE.BufferGeometry(),M=260,ma=new Float32Array(M*3);for(let i=0;i<M;i++)ma.set([R(-30,30),R(0,18),R(-30,4)],i*3);mg.setAttribute('position',new THREE.BufferAttribute(ma,3));
  g.add(u.motes=new THREE.Points(mg,new THREE.PointsMaterial({color:0xffe0a0,size:.12,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false})));
  g.userData.update=t=>{
    u.bif.children.forEach((m,i)=>m.material.opacity=.55+Math.sin(t*.02+i*.6)*.15);
    u.fires.forEach(([s,l],i)=>{const k=1+Math.sin(t*.3+i*3)*.12+Math.random()*.08;s.scale.set(2.2*k,2.8*k,1);l.intensity=5*k});
    const p=u.motes.geometry.attributes.position.array;for(let i=0;i<p.length;i+=3){p[i+1]+=.012;p[i]+=Math.sin(t*.01+i)*.004;if(p[i+1]>18)p[i+1]=0}u.motes.geometry.attributes.position.needsUpdate=true;
    u.clouds.forEach(c=>{c.position.x+=c.userData.v*.4;if(c.position.x>200)c.position.x=-200});
    tickSky(u.sky,t);const s=t/60;u.falls.forEach(f=>f.userData.u.uTime.value=s);u.spray.userData.u.uTime.value=s;u.rays.forEach((r,i)=>r.material.opacity=r.userData.o*(.7+.3*Math.sin(t*.015+i*2)))};
  return g}},
{name:'Wyrm Dunes',build(){const g=new THREE.Group(),u={}; // a burning desert where colossal sand wyrms breach the dunes
  u.sky=skyDome({top:'#6a6a78',mid:'#c8a880',hor:'#f2dcb4',ground:'#d0a878',sun:[-60,70,-260],sunCol:'#fff4e0',sunSize:1.2,cloud:.15,cloudCol:'#f8e8d0',cloudShade:'#b08a6a',cloudScale:.8});g.add(u.sky);
  g.userData={bg:new THREE.Color('#e0c49a'),fog:new THREE.FogExp2(0xdcbc90,.0058),env:envFrom('#5a2a30','#f0a060','#8a5a30',[['#fff0c0',-20,14,-40,14],['#ff8a3a',20,4,-20,6]])};
  lights(g,{hemi:0xffd6a0,ground:0x7a4a20,key:0xfff0d0,keyI:2.1,rim:0xff9a5a,rimI:2,hemiI:.42});
  const sandTex=ctex(512,512,x=>{x.fillStyle='#c8904e';x.fillRect(0,0,512,512);for(let k=0;k<40;k++){x.strokeStyle=`rgba(${k%2?120:240},${k%2?70:180},${k%2?30:110},.35)`;x.lineWidth=3+Math.random()*4;x.beginPath();x.moveTo(0,k*13);for(let i=0;i<=16;i++)x.lineTo(i*32,k*13+Math.sin(i*.9+k)*6);x.stroke()}
    for(let i=0;i<900;i++){x.fillStyle=Math.random()<.5?'rgba(90,50,20,.25)':'rgba(255,230,180,.25)';x.fillRect(Math.random()*512,Math.random()*512,2,2)}},[18,9]);
  g.add(floorMesh(sandTex,{roughness:.95,metalness:0},0));
  const sandM=std('#c58a4a',{roughness:1});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,900),sandM);ground.rotation.x=-PI/2;ground.position.y=-.03;g.add(ground); // the open desert all round
  // rolling dunes: wide sine-swept hills that fill the horizon
  for(const [z,amp,ph,col] of[[-38,3.2,0,'#c88a48'],[-70,6,1.7,'#b97a40'],[-115,10,3.1,'#a86a38'],[-170,15,.6,'#94603a']]){const geo=new THREE.PlaneGeometry(420,60,120,12),pa=geo.attributes.position;
    for(let i=0;i<pa.count;i++){const x=pa.getX(i),yy=pa.getY(i),k=(yy+30)/60;pa.setZ(i,Math.max(0,(Math.sin(x*.045+ph)*.6+Math.sin(x*.017+ph*2)*.6+.6)*amp*Math.sin(k*PI)))}geo.computeVertexNormals();
    const d=new THREE.Mesh(geo,std(col,{roughness:1}));d.rotation.x=-PI/2;d.position.set(0,-.05,z);g.add(d)}
  // flat-topped rock mesas on the horizon
  const mesaM=std('#7a3e2a',{roughness:1,flatShading:true});for(const [x,z,w,h] of[[-120,-230,40,30],[-40,-260,26,22],[70,-240,50,36],[160,-220,30,26]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(w*.42,w*.6,h,7),mesaM);m.position.set(x,h/2-2,z);g.add(m)}
  // a colossus swallowed by the desert: a tilted stone head, a hand breaking the sand, and a ring of broken columns
  const sst=std('#b07a50',{roughness:.95,flatShading:true}),sdk=std('#5a3420',{roughness:1});const col=new THREE.Group();
  const hd=new THREE.Mesh(new THREE.BoxGeometry(14,16,12,2,3,2),sst);col.add(hd);for(const x of[-3.5,3.5]){const e=new THREE.Mesh(new THREE.BoxGeometry(3.4,1.2,1),sdk);e.position.set(x,2,6.1);col.add(e)}
  const ns=new THREE.Mesh(new THREE.BoxGeometry(2.6,5,2.4),sst);ns.position.set(0,-1.5,6.8);col.add(ns);const hdr=new THREE.Mesh(new THREE.CylinderGeometry(6,9,9,6),sst);hdr.position.set(0,11,-1);hdr.rotation.x=-.2;col.add(hdr);
  col.position.set(34,2,-72);col.rotation.set(.12,-.5,.32);g.add(col);
  const hand=new THREE.Group();for(let k=0;k<4;k++){const fg=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.1,7+k%2*2,6),sst);fg.position.set(k*2.3-3.4,3,0);fg.rotation.z=(k-1.5)*.12;hand.add(fg)}hand.position.set(-42,-1,-64);hand.rotation.y=.4;g.add(hand);
  for(let k=0;k<9;k++){const a=k/9*PI*1.2-.2,h=k%3?R(4,10):R(12,18),p=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.4,h,10),sst);p.position.set(-8+Math.cos(a)*26,h/2-1,-98+Math.sin(a)*10);p.rotation.z=R(-.12,.12);g.add(p)}
  const arch=new THREE.Mesh(new THREE.TorusGeometry(9,1.6,6,18,PI),sst);arch.position.set(-14,0,-110);g.add(arch);
  g.add(terrain({w:260,d:120,f:.02,h:95,sharp:2.4,seed:61,low:'#6a5040',high:'#9a7a5a',pos:[-210,-6,-300]}));g.add(terrain({w:220,d:110,f:.022,h:80,sharp:2.4,seed:62,low:'#6a5040',high:'#9a7a5a',pos:[220,-6,-320]}));
  u.storm=particles({n:220,box:[-500,500,0,140,-480,-420],vel:[9,.6,0],size:9000,color:'#b08a64',opacity:.09,additive:false,sway:10});g.add(u.storm); // a sandstorm wall rolling along the horizon
  u.sand=particles({n:1600,box:[-40,40,0,2.4,-30,8],vel:[7,.15,0],size:1.5,color:'#b88a58',opacity:.55,sway:.3,additive:false});g.add(u.sand);
  u.plumes=particles({n:60,box:[-160,160,0,22,-160,-40],vel:[5,.4,0],size:900,color:'#c88a58',opacity:.04,additive:false,sway:3});g.add(u.plumes);
  u.rays=godRays(g,'#ffe0a0',[[-30,40,-150,20,160,-.25],[-6,40,-150,14,160,-.22],[-52,40,-150,18,160,-.28]],.05);
  // the wyrms: long ringed bodies of segments, a jaw of teeth; each arcs out of the sand and dives back under on its own clock
  const hide=std('#8a5a3a',{roughness:.85}),ring=std('#5a3424',{roughness:.9}),maw=std('#1a0806',{roughness:1}),tooth=std('#f0e6cc',{roughness:.5});
  u.worms=[];for(const [x0,z,len,R0,hgt,ang,per,off] of[[-40,-95,150,7.5,24,.25,1100,0],[60,-150,190,10,32,-.35,1500,520],[-10,-55,105,5.2,15,.1,900,300],[-30,-260,380,24,88,.05,1700,900]]){
    const N=46,segs=[],grp=new THREE.Group();
    for(let i=0;i<N;i++){const r=R0*(i<4?.75+i*.06:1-Math.max(0,i-N*.75)/N*2.2),m=new THREE.Object3D();m.scale.set(r,r,r*1.15);segs.push({m,r})}
    // one instanced mesh per kind of part: hide, rings, dorsal spines, armour bands
    const parts=[[SPH,hide,i=>i%2===0],[SPH,ring,i=>i%2],[new THREE.ConeGeometry(.16,.7,5).translate(0,1.15,0),tooth,i=>i%2===0&&i<N-4],[new THREE.TorusGeometry(1.02,.07,5,18).rotateY(PI/2),ring,i=>i%3===0]].map(([ge,mt,use])=>{const ids=segs.map((_,i)=>i).filter(use),im=new THREE.InstancedMesh(ge,mt,ids.length);im.frustumCulled=false;grp.add(im);return{im,ids}});
    const head=new THREE.Group();const mo=new THREE.Mesh(new THREE.CylinderGeometry(R0*.95,R0*.7,R0*.6,20),maw);mo.rotation.x=PI/2;head.add(mo);
    for(let k=0;k<18;k++){const a=k/18*PI*2,t=new THREE.Mesh(new THREE.ConeGeometry(R0*.09,R0*.55,5),tooth);t.position.set(Math.cos(a)*R0*.8,Math.sin(a)*R0*.8,R0*.3);t.rotation.set(PI/2,0,0);t.lookAt(0,0,R0*1.4);head.add(t)}
    for(const s2 of[-1,1]){const ey=new THREE.Mesh(new THREE.SphereGeometry(R0*.13,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color('#ffb020').multiplyScalar(2.4),toneMapped:false}));ey.position.set(s2*R0*.62,R0*.55,R0*.15);head.add(ey)} // burning eyes
    mergeStatic(head);grp.add(head);grp.position.set(x0,0,z);grp.rotation.y=ang;g.add(grp);
    const dust=[];for(let k=0;k<2;k++){const sp=new THREE.Sprite(spriteM('#d8a868',.0));sp.material.blending=THREE.NormalBlending;sp.scale.set(R0*5,R0*3,1);g.add(sp);dust.push(sp)}
    u.worms.push({grp,parts,segs,head,len,R0,hgt,per,off,x0,z,ang,dust})}
  u.clouds=[...cloudLayer(g,0xf0c090,8,30,-120,.35)];
  g.userData.update=t=>{
    for(const w of u.worms){const ph=((t+w.off)%w.per)/w.per,lead=ph*1.9-.25; // the head's run along the arc; segments trail behind it
      const at=s=>{const sx=(s-.5)*w.len,sy=Math.sin(PI*s)*w.hgt-w.R0*1.2;return[sx,sy]};
      w.segs.forEach((sg,i)=>{const s=lead-i*.019,[px,py]=at(s);sg.m.position.set(px,py,0);sg.m.visible=s>-.05&&s<1.05&&py>-sg.r*1.1;
        const [qx,qy]=at(s+.01);sg.m.rotation.z=Math.atan2(qy-py,qx-px);if(sg.m.visible)sg.m.updateMatrix();else sg.m.matrix.makeScale(0,0,0)});
      for(const p of w.parts){p.ids.forEach((i,k)=>p.im.setMatrixAt(k,w.segs[i].m.matrix));p.im.instanceMatrix.needsUpdate=true}
      const [hx,hy]=at(lead),[nx,ny]=at(lead+.01);w.head.position.set(hx,hy,0);w.head.visible=lead>-.02&&lead<1.02&&hy>-w.R0;w.head.rotation.set(0,PI/2,0);w.head.rotateX(-Math.atan2(ny-hy,nx-hx));
      // dust where the body breaks the sand going up and coming down
      const ca=Math.cos(w.ang),sa=Math.sin(w.ang);[[0,lead],[1,lead-45*.019]].forEach(([k,s])=>{const near=Math.max(0,1-Math.abs(s-.035)*9)+Math.max(0,1-Math.abs(s-.965)*9),sxp=(s<.5?-.5:.5)*w.len*.93;
        const d=w.dust[k];d.position.set(w.x0+sxp*ca,w.R0*1.2,w.z-sxp*sa);d.material.opacity=Math.min(.85,near*.85);d.scale.set(w.R0*(5+near*3),w.R0*(3+near*2),1)})}
    u.clouds.forEach(c=>{c.position.x+=c.userData.v*.5;if(c.position.x>140)c.position.x=-140});
    tickSky(u.sky,t);const s=t/60;u.sand.userData.u.uTime.value=s;u.storm.userData.u.uTime.value=s;u.plumes.userData.u.uTime.value=s;u.rays.forEach((r,i)=>r.material.opacity=r.userData.o*(.7+.3*Math.sin(t*.02+i*2)))};
  return g}},
{name:'Molten Foundry',build(){const g=new THREE.Group(),u={},d3=new THREE.Object3D(); // a colossal steelworks: a river of metal behind the fighters, ladles pouring, furnaces roaring
  g.userData={bg:new THREE.Color('#160a08'),fog:new THREE.FogExp2(0x2a120a,.014),env:envFrom('#1a0e0c','#5a2410','#1a0c08',[['#ff7a20',0,2,-14,14],['#ffb060',-14,8,-6,6],['#4a78b0',14,12,8,6]])};
  lights(g,{hemi:0xb08070,ground:0x5a2008,key:0xffc890,keyI:1.5,rim:0xff6a1e,rimI:2.9,hemiI:.42});
  const plate=ctex(1024,512,(x,w,h)=>{x.fillStyle='#38332f';x.fillRect(0,0,w,h);speckle(x,w,h,24000,['rgba(255,220,180,.05)','rgba(0,0,0,.22)','rgba(150,70,30,.12)'],3);for(let i=0;i<8;i++)for(let j=0;j<4;j++){const a=i*128,b=j*128;x.fillStyle=`rgba(${j%2?90:20},${i%2?60:20},20,.13)`;x.fillRect(a,b,128,128);x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=4;x.strokeRect(a,b,128,128);x.strokeStyle='rgba(255,220,180,.1)';x.lineWidth=1.5;x.strokeRect(a+4,b+4,120,120);x.fillStyle='rgba(0,0,0,.6)';for(const[p,q]of[[12,12],[116,12],[12,116],[116,116]]){x.beginPath();x.arc(a+p,b+q,4,0,7);x.fill()}}
    x.fillStyle='rgba(230,170,30,.55)';for(let i=0;i<w;i+=56){x.beginPath();x.moveTo(i,4);x.lineTo(i+28,4);x.lineTo(i+12,30);x.lineTo(i-16,30);x.fill()}},[4,1]);
  g.add(deck(plate,{w:90,z0:12,z1:-8,roughness:.86,metalness:.25,color:'#8f8078'}));
  // the river of metal, with a slow crust that splits and heals
  const lava=(w,d,sc=1)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},toneMapped:false,vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uTime;varying vec3 vW;${NOISE_GL}void main(){vec2 p=(vW.xz+vec2(0.,vW.y))*${(.42*sc).toFixed(3)};p.x+=uTime*.22;float a=fbm(p+fbm(p*1.7-uTime*.07)*1.3),v=abs(a-.5)*2.;float h=1.-smoothstep(.02,.42,v);vec3 c=mix(vec3(.09,.012,.004),vec3(1.5,.28,.02),h);c=mix(c,vec3(2.5,1.35,.35),smoothstep(.72,1.,h));gl_FragColor=vec4(c,1.);}`}));u.lava=u.lava||[];u.lava.push(m.material.uniforms.uTime);return m};
  const river=lava(110,13);river.rotation.x=-PI/2;river.position.set(0,-.2,-15);g.add(river);const iron=std('#2a2624',{metalness:.75,roughness:.5}),rust=std('#4a2c1c',{metalness:.4,roughness:.8});
  for(const z of[-8.2,-21.8]){const c=new THREE.Mesh(new THREE.BoxGeometry(110,.5,.45),iron);c.position.set(0,-.1,z);g.add(c)}
  const rail=new THREE.InstancedMesh(BOX,iron,60);let n=0;for(let i=0;i<29;i++){d3.position.set(-42+i*3,.4,-8);d3.scale.set(.07,.8,.07);d3.updateMatrix();rail.setMatrixAt(n++,d3.matrix)}for(const y of[.8]){d3.position.set(0,y,-8);d3.scale.set(90,.06,.06);d3.updateMatrix();rail.setMatrixAt(n++,d3.matrix)}rail.count=n;g.add(rail);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(130,30),std('#2a201c',{map:plate,roughness:.6,metalness:.4}));back.rotation.x=-PI/2;back.position.set(0,0,-37);g.add(back);
  // the hall: two ranks of riveted columns, trusses overhead, a far wall of furnaces
  const col=new THREE.InstancedMesh(BOX,iron,150);n=0;const box=(x,y,z,a,b,c,rz=0)=>{d3.position.set(x,y,z);d3.scale.set(a,b,c);d3.rotation.set(0,0,rz);d3.updateMatrix();col.setMatrixAt(n++,d3.matrix)};
  for(const z of[-24,-36])for(let i=-4;i<=4;i++){box(i*11,12,z,1.5,24,1.1);box(i*11,.6,z,2.6,1.2,2.2);box(i*11,17,z,3.4,.7,1.6)}for(const z of[-10,-24,-36]){box(0,21,z,110,1.1,.8);box(0,24.5,z,110,.7,.8);for(let i=-9;i<=9;i++)box(i*5.5,22.7,z,.35,4.4,.35,i%2?.65:-.65)}col.count=n;g.add(col);
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(140,40),std('#1e1614',{map:plate,roughness:.9}));wall.position.set(0,18,-48);g.add(wall);
  const mouth=new THREE.CylinderGeometry(3.4,3.4,2.4,28,1,true);u.fur=[];for(let i=-3;i<=3;i++){const o=new THREE.Mesh(mouth,rust);o.rotation.x=PI/2;o.position.set(i*13+5,5.2,-46.6);g.add(o);const f=lava(6.6,6.6,3);f.geometry=new THREE.CircleGeometry(3.2,28);f.position.set(i*13+5,5.2,-46.8);g.add(f);for(let b=-2;b<=2;b++){const q=new THREE.Mesh(BOX,rust);q.scale.set(.32,6.6,.3);q.position.set(i*13+5+b*1.2,5.2,-45.6);g.add(q)}const h=new THREE.Sprite(spriteM('#ff5a14',.5));h.scale.set(17,13,1);h.position.set(i*13+5,5.2,-44);g.add(h);u.fur.push(h)}
  // two ladles ride the crane; each tips a white-hot stream into the river
  const pot=new THREE.LatheGeometry([[0,-2],[1.7,-2],[2.15,-1.4],[2.5,1.7],[2.8,1.9],[2.8,2.2],[2.35,2.2],[2.1,1.2]].map(p=>new THREE.Vector2(...p)),28);u.lad=[];
  for(const[x,z,ph]of[[-12,-15,0],[14,-17,2.6]]){const L=new THREE.Group(),b=new THREE.Mesh(pot,rust);L.add(b);const top=lava(4,4,2);top.geometry=new THREE.CircleGeometry(2.1,24);top.rotation.x=-PI/2;top.position.y=1.75;L.add(top);for(const sd of[-1,1]){const c=new THREE.Mesh(CYL,iron);c.scale.set(.11,15,.11);c.position.set(sd*2.6,9,0);g.add(c);c.userData.o=[L,sd*2.6];(u.ch=u.ch||[]).push(c)}
    const s=new THREE.Mesh(new THREE.CylinderGeometry(.2,.42,5.6,12,10,true),new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},toneMapped:false,vertexShader:'varying vec2 u;uniform float uTime;void main(){u=uv;vec3 p=position;p.x+=sin(p.y*1.6+uTime*9.)*.06;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:`uniform float uTime;varying vec2 u;${NOISE_GL}void main(){float a=fbm(vec2(u.x*5.,u.y*4.+uTime*3.));gl_FragColor=vec4(mix(vec3(1.7,.42,.04),vec3(3.,1.9,.7),a),1.);}`}));u.lava.push(s.material.uniforms.uTime);g.add(s);
    const spk=particles({n:170,box:[x-3.2,x+3.2,-1,4,z-1.5,z+2.5],vel:[.6,5,.3],size:3.2,color:'#ffb040',opacity:1,sway:1.3,flicker:1});g.add(spk);const pl=new THREE.PointLight(0xff7a24,9,20);pl.position.set(x,2.5,z+3);g.add(pl);L.position.set(x,8,z);g.add(L);u.lad.push({L,s,pl,ph,x,spk:spk.userData.u})}
  // great gears turning in the gloom, chains and pipes framing the foreground
  u.gear=[];const gear=(r,x,y,z,sp)=>{const s=new THREE.Shape(),T=Math.round(r*7);for(let i=0;i<T*4;i++){const a=i/(T*4)*PI*2,q=i%4<2?r:r*.9;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}for(let k=0;k<6;k++){const h=new THREE.Path(),a=k/6*PI*2;h.absarc(Math.cos(a)*r*.55,Math.sin(a)*r*.55,r*.19,0,PI*2);s.holes.push(h)}const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false}),rust);m.position.set(x,y,z);g.add(m);u.gear.push([m,sp])};gear(5,-25,8,-27,.004);gear(3,-18,14,-27.6,-.0067);gear(6,28,10,-28,-.0035);gear(2.6,20.5,5,-28,.008);
  const pipe=new THREE.InstancedMesh(CYL,rust,10);[[-11.5,4,2.2,.34],[-12.4,4,1.4,.2],[12,4,2,.3],[13,4,2.6,.42]].forEach(([x,y,z,r],i)=>{d3.position.set(x,y,z);d3.rotation.set(0,0,0);d3.scale.set(r,14,r);d3.updateMatrix();pipe.setMatrixAt(i,d3.matrix)});pipe.count=4;g.add(pipe);
  u.sp=particles({n:420,box:[-26,26,0,14,-24,6],vel:[.5,1.5,0],size:2.6,color:'#ff8a2a',opacity:.9,sway:1.1,flicker:1});g.add(u.sp);u.sm=particles({n:90,box:[-50,50,2,24,-44,-18],vel:[.4,1.4,0],size:900,color:'#3a1e14',opacity:.12,sway:3,additive:false});g.add(u.sm);u.rays=godRays(g,'#ff9a50',[[-9,9,-12,5,22,.35],[8,10,-14,6,24,-.3],[0,12,-26,9,26,.12]],.09);
  g.userData.update=t=>{const s=t/60;u.lava.forEach(q=>q.value=s);u.sp.userData.u.uTime.value=u.sm.userData.u.uTime.value=s;u.gear.forEach(([m,v])=>m.rotation.z=t*v);u.fur.forEach((h,i)=>h.material.opacity=.4+.14*Math.sin(t*.09+i*2)+.05*Math.sin(t*.31+i));u.rays.forEach((r,i)=>r.material.opacity=r.userData.o*(.75+.25*Math.sin(t*.02+i)));
    u.lad.forEach(o=>{const c=(s*.16+o.ph*.16)%1,p=c<.55?Math.sin(c/.55*PI):0;o.L.rotation.z=-.75*Math.min(1,p*1.4);o.L.position.y=6.1+Math.sin(s*.5+o.ph)*.2;o.s.visible=p>.45;o.s.position.set(o.x+2.4,2.5,o.L.position.z);o.pl.intensity=(p>.45?15:5)+Math.sin(t*.5)*2;o.spk.uOp.value=p>.45?1:.12;o.spk.uTime.value=s});u.ch.forEach(c=>{const[L,x]=c.userData.o;c.position.set(L.position.x+x,L.position.y+7.8,L.position.z)})};
  return g}},
{name:'Stormbreak Summit',build(){const g=new THREE.Group(),u={},d3=new THREE.Object3D(); // the roof of the world in a thunderstorm: a titan's sword driven into the next peak draws the lightning
  u.sky=skyDome({top:'#0a0e18',mid:'#26303f',hor:'#5a6a7c',ground:'#1a222e',sun:[.35,.16,-1],sunCol:'#9ab8e0',sunSize:2.4,cloud:1,cloudCol:'#5e6c80',cloudShade:'#0c1018',cloudScale:1.7,sea:1,seaCol:'#66788e',seaShade:'#1a2432',drift:9});g.add(u.sky);
  g.userData={bg:new THREE.Color('#1c2430'),fog:new THREE.FogExp2(0x33404f,.0068),env:envFrom('#1c2636','#6a7c92','#1a1e26',[['#a8c8ff',12,8,-20,10],['#5878b0',-12,10,6,6]])};
  lights(g,{hemi:0xa8bcd8,ground:0x2a3038,key:0xd6e4ff,keyI:1.9,rim:0x8ab8ff,rimI:3.4,hemiI:.5});
  const rock=ctex(1024,512,(x,w,h)=>{x.fillStyle='#4a4e54';x.fillRect(0,0,w,h);speckle(x,w,h,42000,['rgba(255,255,255,.07)','rgba(0,0,0,.28)','rgba(90,110,130,.14)'],4);for(let i=0;i<46;i++){let px=Math.random()*w,py=Math.random()*h,a=R(0,6);x.strokeStyle='rgba(0,0,0,.62)';x.lineWidth=R(1.5,5);x.beginPath();x.moveTo(px,py);for(let k=0;k<7;k++){a+=R(-.6,.6);px+=Math.cos(a)*34;py+=Math.sin(a)*22;x.lineTo(px,py)}x.stroke()}
    for(let i=0;i<46;i++){const px=Math.random()*w,py=Math.random()*h,r=R(14,66),q=x.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,'rgba(226,236,248,.62)');q.addColorStop(1,'rgba(226,236,248,0)');x.fillStyle=q;x.fillRect(px-r,py-r,r*2,r*2)}},[3,1]);
  g.add(deck(rock,{w:60,z0:12,z1:-9.5,roughness:.92,color:'#a8acb4'}));const stone=std('#454a52',{roughness:.88,flatShading:true}),snow=std('#c4d2e2',{roughness:.8,flatShading:true});
  rocksAt(g,stone,46,[-13.5,-9.6],[-1.4,.3],1,[-30,30]);rocksAt(g,snow,18,[-12,-9.4],[-.2,.35],.5,[-26,26]);rocksAt(g,stone,10,[-6,3],[-.2,.3],.7,[-17,-12]);rocksAt(g,stone,10,[-6,3],[-.2,.3],.7,[12,17]);
  for(const o of[{w:260,d:90,h:62,f:.03,seed:7,pos:[-40,-34,-92]},{w:420,d:120,h:104,f:.018,seed:23,pos:[70,-46,-190]},{w:700,d:140,h:150,f:.011,seed:41,pos:[-60,-56,-330]}])g.add(terrain({...o,low:'#14181e',high:'#363e48',snow:'#a4b4c8',snowAt:.5,sharp:1.9}));
  // the titan's sword
  const steel=std('#7c8896',{metalness:.95,roughness:.32}),gold=std('#8a6a34',{metalness:.9,roughness:.4}),S=new THREE.Group(),bl=new THREE.Mesh(new THREE.CylinderGeometry(3.4,2.4,54,4,1),steel);bl.scale.z=.24;bl.position.y=0;S.add(bl);u.fuller=new THREE.Mesh(new THREE.BoxGeometry(1,46,.4),new THREE.MeshBasicMaterial({color:'#7ab8ff',toneMapped:false}));u.fuller.position.set(0,1,.72);S.add(u.fuller);
  const gd=new THREE.Mesh(new THREE.BoxGeometry(17,2.3,2.4),gold);gd.position.y=28;S.add(gd);for(const sd of[-1,1]){const t=new THREE.Mesh(new THREE.ConeGeometry(1.7,5,4),gold);t.rotation.z=-sd*PI/2;t.position.set(sd*10.4,28,0);S.add(t)}const grip=new THREE.Mesh(CYL,std('#2c1f18',{roughness:.9}));grip.scale.set(1.05,13,1.05);grip.position.y=35.4;S.add(grip);const pm=new THREE.Mesh(DOD,gold);pm.scale.setScalar(2.2);pm.position.y=43;S.add(pm);S.scale.setScalar(.47);S.position.set(9.5,1.5,-70);S.rotation.set(-.08,.32,.17);g.add(S);
  // standing stones with glowing runes, and torn war banners cracking in the wind
  const rune=ctex(128,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=7;for(let i=0;i<5;i++){const y=26+i*45;x.beginPath();x.moveTo(44,y);x.lineTo(R(56,90),y+R(6,22));x.lineTo(R(36,60),y+R(24,34));x.moveTo(64,y);x.lineTo(64,y+34);x.stroke()}});u.runes=[];
  [[-14,-7.6,5.6,.14],[-9.5,-9.2,7,-.06],[10.4,-9,6.6,.09],[15,-7.2,5,-.17],[-20,-8.6,8.4,.05],[21,-8.6,8,-.04]].forEach(([x,z,h,rz],i)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.75,1.15,h,5,3),stone);m.position.set(x,h/2-.3,z);m.rotation.set(0,i,rz);m.castShadow=true;g.add(m);const q=new THREE.Mesh(new THREE.PlaneGeometry(.95,h*.6),new THREE.MeshBasicMaterial({map:rune,color:'#5ab0ff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));q.position.set(x-rz*h*.1,h*.5,z+1.14);q.rotation.z=rz;g.add(q);u.runes.push(q.material)});
  u.ban=[];for(const[x,z,c]of[[-6.4,-9.4,'#6a1418'],[6.6,-9.6,'#1c2c5a'],[-24,-7,'#1c2c5a'],[25,-7,'#6a1418']]){const p=new THREE.Mesh(CYL,std('#2a221c',{roughness:.9}));p.scale.set(.07,5.4,.07);p.position.set(x,2.6,z);g.add(p);const b=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.8,20,5),std(c,{side:THREE.DoubleSide,roughness:.9}));b.geometry.translate(1.7,0,0);b.position.set(x,4.2,z);g.add(b);u.ban.push([b,b.geometry.attributes.position.array.slice()])}
  // forked bolts, struck at random and always once in a while on the sword
  u.bolts=Array.from({length:4},()=>{const pts=[],P=[],I=[],seg=(x,y,w,n,dx)=>{let px=x,py=y;for(let i=0;i<n;i++){const nx=px+dx+R(-3.4,3.4),ny=py-R(2.6,5),o=P.length/3,q=w*(1-i/n*.75);P.push(px-q,py,0,px+q,py,0,nx-q*.92,ny,0,nx+q*.92,ny,0);I.push(o,o+2,o+1,o+1,o+2,o+3);px=nx;py=ny;if(w>.2&&Math.random()<.3)seg(px,py,w*.45,5+(Math.random()*5|0),R(-3,3))}};seg(0,0,.42,20,0);const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setIndex(I);const m=new THREE.Mesh(b,new THREE.MeshBasicMaterial({color:new THREE.Color('#cfe2ff').multiplyScalar(4),toneMapped:false,fog:false,transparent:true,side:THREE.DoubleSide}));m.visible=false;g.add(m);return m});u.L=new THREE.DirectionalLight(0xbcd4ff,0);u.L.position.set(4,14,-10);g.add(u.L);
  u.rain=particles({n:1500,box:[-22,22,-1,16,-20,8],vel:[-9,-24,0],color:'#a8c0dc',opacity:.34,streak:1,len:.62});g.add(u.rain);u.snow=particles({n:420,box:[-26,26,0,14,-24,8],vel:[-11,-2.4,1],size:3,color:'#dce8f8',opacity:.65,sway:.7,additive:false});g.add(u.snow);u.mist=particles({n:70,box:[-60,60,-6,5,-46,-9],vel:[-5,.2,0],size:900,color:'#7c8ea4',opacity:.16,sway:2,additive:false});g.add(u.mist);
  g.userData.update=t=>{tickSky(u.sky,t);const s=t/60;for(const p of[u.rain,u.snow,u.mist])p.userData.u.uTime.value=s;
    if(!(u.ft>0)&&Math.random()<.011){u.ft=1;const b=u.bolts[Math.random()*4|0],on=Math.random()<.4;u.bolts.forEach(q=>q.visible=q===b);if(on)b.position.set(5.6,97,-70);else b.position.set(R(-90,90),R(70,90),R(-120,-170));b.scale.x=Math.random()<.5?-1:1}
    u.ft=Math.max(0,(u.ft||0)-.045);const f=u.ft*(.6+.4*Math.sin(t*2.1));u.sky.userData.u.uFlash.value=f*.55;u.L.intensity=f*5.5;u.bolts.forEach(b=>{b.material.opacity=f;if(f<=0)b.visible=false});u.fuller.material.color.set('#7ab8ff').multiplyScalar(1+f*5+.25*Math.sin(t*.05));u.runes.forEach((m,i)=>m.opacity=.45+.3*Math.sin(t*.04+i)+f);
    for(const[b,o]of u.ban){const p=b.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=o[i*3];p.array[i*3+2]=Math.sin(x*2.4-s*13+b.position.x)*.24*x*.6;p.array[i*3+1]=o[i*3+1]+Math.sin(x*1.7-s*9)*.1*x}p.needsUpdate=true}};
  return g}},
{name:'Skyline Rooftop',build(){const g=new THREE.Group(),u={},d3=new THREE.Object3D(); // a helipad above a burning metropolis at sunset, gunships circling
  u.sky=skyDome({top:'#1e2450',mid:'#a8506a',hor:'#ffa050',ground:'#5a2c30',sun:[-.28,.07,-1],sunCol:'#ffd08a',sunSize:5,cloud:.62,cloudCol:'#ffb488',cloudShade:'#5a2c50',cloudScale:1.2});g.add(u.sky);
  g.userData={bg:new THREE.Color('#c8604a'),fog:new THREE.FogExp2(0xb8604c,.0042),env:envFrom('#3a3a70','#ff9a5a','#2a2028',[['#ffc070',-10,5,-24,16],['#7a6ac0',10,14,8,6]])};
  lights(g,{hemi:0xc8a8c0,ground:0x4a2c34,key:0xffd2a8,keyI:2.1,rim:0xff8a40,rimI:3.8,hemiI:.55});
  const pad=ctex(1024,1024,(x,w,h)=>{x.fillStyle='#3c3a3e';x.fillRect(0,0,w,h);speckle(x,w,h,46000,['rgba(255,255,255,.05)','rgba(0,0,0,.2)'],3);x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=3;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke()}
    x.strokeStyle='#e8c23a';x.lineWidth=22;x.beginPath();x.arc(w/2,h/2,390,0,7);x.stroke();x.strokeStyle='#e8e6e0';x.lineWidth=46;x.beginPath();x.moveTo(400,340);x.lineTo(400,684);x.moveTo(624,340);x.lineTo(624,684);x.moveTo(400,512);x.lineTo(624,512);x.stroke();for(let i=0;i<34;i++){const px=Math.random()*w,py=Math.random()*h,r=R(20,80),q=x.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,'rgba(10,8,10,.5)');q.addColorStop(1,'rgba(10,8,10,0)');x.fillStyle=q;x.fillRect(px-r,py-r,r*2,r*2)}});
  const roof=deck(ctex(512,512,(x,w,h)=>{x.fillStyle='#34323a';x.fillRect(0,0,w,h);speckle(x,w,h,20000,['rgba(255,255,255,.06)','rgba(0,0,0,.25)'],3);x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=4;x.strokeRect(0,0,w,h)},[14,5]),{w:56,z0:12,z1:-10,roughness:.93});g.add(roof);
  const hp=new THREE.Mesh(new THREE.PlaneGeometry(15,15),std('#fff',{map:pad,roughness:.92,color:'#b8b0b4'}));hp.rotation.x=-PI/2;hp.position.set(0,.006,-1.5);hp.receiveShadow=true;g.add(hp);
  const conc=std('#4a444c',{roughness:.9}),metal=std('#5a5862',{metalness:.7,roughness:.45}),dark=std('#1c1a20',{metalness:.5,roughness:.5}),red=new THREE.MeshBasicMaterial({color:new THREE.Color('#ff2a20').multiplyScalar(3),toneMapped:false});
  const par=new THREE.Mesh(new THREE.BoxGeometry(56,.9,.6),conc);par.position.set(0,.45,-10);par.castShadow=true;g.add(par);
  for(const[x,z,w,h,d]of[[-14,-7,4,2.4,3],[-19,-6,3.4,1.8,3.2],[15,-7.4,4.6,2.2,2.6],[20.5,-6,3,3.2,3]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),metal);b.position.set(x,h/2,z);b.castShadow=true;g.add(b);const f=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.3,18),dark);f.position.set(x,h+.15,z);g.add(f)}
  {const T=new THREE.Group(),c=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.1,3.8,22),std('#5c4030',{roughness:.9}));c.position.y=6;T.add(c);const k=new THREE.Mesh(new THREE.ConeGeometry(2.4,1.4,22),dark);k.position.y=8.6;T.add(k);for(let i=0;i<4;i++){const l=new THREE.Mesh(CYL,dark);l.scale.set(.12,4.2,.12);l.position.set((i%2?1:-1)*1.4,2.1,(i>1?1:-1)*1.4);T.add(l)}T.position.set(-11,0,-8.4);g.add(T)}
  {const A=new THREE.Mesh(new THREE.CylinderGeometry(.06,.24,13,6),metal);A.position.set(11.6,6.5,-9);g.add(A);u.bk=new THREE.Mesh(SPH,red);u.bk.scale.setScalar(.2);u.bk.position.set(11.6,13.1,-9);g.add(u.bk)}
  // the city: towers all around at eye height and below, falling away into haze; three of them burning
  const cm=cityMat({base:'#3c3044',lit:['#ffd48a','#ffb060','#9ad0ff'],density:.36,fog:'#c0644a',fogD:.0046,cell:[1.3,1.8]});u.cm=cm;const N=170,tw=new THREE.InstancedMesh(BOX,cm,N);for(let i=0;i<N;i++){const z=-52-Math.pow(Math.random(),1.3)*320,x=R(-1,1)*(34-z*.75),near=z>-90,top=near?R(-24,1):Math.abs(x-z*.28)<30-z*.05?R(-30,-6):R(-14,34),w=R(9,20);d3.position.set(x,top-50,z);d3.scale.set(w,100,R(9,18));d3.updateMatrix();tw.setMatrixAt(i,d3.matrix)}g.add(tw);
  const spire=new THREE.Mesh(new THREE.CylinderGeometry(1.2,9,95,6),cm);spire.position.set(38,22,-150);g.add(spire);
  u.fire=[];for(const[x,y,z]of[[-34,10,-95],[24,6,-78],[-70,20,-170]]){const b=new THREE.Mesh(BOX,cm);b.scale.set(15,100,13);b.position.set(x,y-50,z);g.add(b);const jag=new THREE.Mesh(DOD,std('#1a1216',{roughness:1,flatShading:true}));jag.scale.set(9,4,7);jag.position.set(x,y,z);g.add(jag);const f=particles({n:170,box:[x-7,x+7,y-1,y+13,z-3,z+6],vel:[.6,7,0],size:60,color:'#ff7420',opacity:.5,sway:1.4,flicker:1}),k=particles({n:70,box:[x-9,x+16,y+4,y+66,z-6,z+4],vel:[2.4,6,0],size:1900,color:'#24181c',opacity:.22,sway:4,additive:false});g.add(k);g.add(f);u.fire.push(f,k)}
  // gunships: one hovers close and sweeps the pad with its searchlight, two more patrol
  const heli=()=>{const h=new THREE.Group(),b=new THREE.Mesh(SPH,dark);b.scale.set(2.5,1.05,1);h.add(b);const c=new THREE.Mesh(SPH,std('#e09048',{metalness:.6,roughness:.12}));c.scale.set(1.2,.74,.8);c.position.set(1.45,.1,0);h.add(c);const t=new THREE.Mesh(new THREE.CylinderGeometry(.16,.42,4.4,10),dark);t.rotation.z=PI/2;t.position.set(-4,.22,0);h.add(t);const f=new THREE.Mesh(new THREE.BoxGeometry(.8,1.5,.1),dark);f.position.set(-6,.8,0);h.add(f);for(const z of[-.95,.95]){const s=new THREE.Mesh(CYL,metal);s.rotation.z=PI/2;s.scale.set(.06,3.4,.06);s.position.set(.2,-1.35,z);h.add(s)}
    const r=new THREE.Group();for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(5.4,.05,.3),dark);m.geometry.translate(2.7,0,0);m.rotation.y=i*PI/2;r.add(m)}r.position.y=1.35;h.add(r);const disc=new THREE.Mesh(new THREE.CircleGeometry(5.4,36),new THREE.MeshBasicMaterial({color:'#20181c',transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false}));disc.rotation.x=-PI/2;disc.position.y=1.36;h.add(disc);const l=new THREE.Mesh(SPH,red);l.scale.setScalar(.14);l.position.set(-6,1.6,0);h.add(l);h.userData={r,l};g.add(h);return h};
  u.h=[heli(),heli(),heli()];u.beam=new THREE.Mesh((()=>{const c=new THREE.ConeGeometry(2.7,1,28,1,true);c.translate(0,-.5,0);return c})(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying float y;varying vec3 n,v;void main(){y=-position.y;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float y;varying vec3 n,v;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(1.,.92,.8)*pow(max(f,.0001),1.6)*(1.-y*.8)*.3,1.);}'}));g.add(u.beam);
  // the sign
  u.sign=new THREE.Mesh(new THREE.PlaneGeometry(17,4.2),new THREE.MeshBasicMaterial({map:ctex(1024,256,(x,w,h)=>{x.fillStyle='#0c060c';x.fillRect(0,0,w,h);x.strokeStyle='#ff5a2a';x.lineWidth=8;x.strokeRect(12,12,w-24,h-24);x.font='190px "Bebas Neue",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff3a1a';x.shadowBlur=30;x.fillStyle='#ffd8b0';x.fillText('BALAYYA WAR',w/2,h/2+10)}),toneMapped:false}));u.sign.position.set(27,8,-34);u.sign.rotation.y=-.42;g.add(u.sign);const post=new THREE.Mesh(new THREE.BoxGeometry(14,30,1),dark);post.position.set(27,-9.4,-34.8);post.rotation.y=-.42;g.add(post);
  u.ash=particles({n:380,box:[-26,26,0,16,-26,8],vel:[1.8,.5,0],size:2.6,color:'#ffa060',opacity:.8,sway:1.2,flicker:1});g.add(u.ash);u.rays=godRays(g,'#ffb070',[[-10,8,-22,8,30,.5],[-3,8,-24,6,30,.32],[5,9,-26,7,30,.1]],.1);
  g.userData.update=t=>{tickSky(u.sky,t);const s=t/60;for(const p of[...u.fire,u.ash])p.userData.u.uTime.value=s;u.cm.uniforms.uTime.value=s;u.rays.forEach((r,i)=>r.material.opacity=r.userData.o*(.7+.3*Math.sin(t*.015+i*2)));u.bk.visible=t%70<35;u.sign.material.color.setScalar(Math.sin(t*.7)>.985?.4:1.15+.1*Math.sin(t*.1));
    const[a,b,c]=u.h;a.position.set(8+Math.sin(s*.35)*7,8.4+Math.sin(s*.9)*.5,-23);a.rotation.set(0,PI+.4+Math.cos(s*.35)*.35,-.07+Math.cos(s*.35)*.1);b.position.set(((s*13)%190)-95,24,-88);b.rotation.set(0,0,-.13);c.position.set(95-((s*10+60)%190),15,-120);c.rotation.set(0,PI,.1);for(const h of u.h){h.userData.r.rotation.y=t*.75;h.userData.l.visible=t%40<20}
    const tx=Math.sin(s*.6)*5,e=_hpS.set(tx,0,-5),L=e.distanceTo(a.position);u.beam.position.copy(a.position);u.beam.position.y-=1;u.beam.scale.set(1,L,1);u.beam.quaternion.setFromUnitVectors(UP,e.sub(u.beam.position).normalize().negate())};
  return g}}];
for(const s of STAGES){let g;Object.defineProperty(s,'g',{get:()=>g||(g=s.build())})} // built the first time it is needed
let curStage=-1;
function useStage(i){if(curStage===i)return;if(curStage>=0)scene.remove(STAGES[curStage].g);curStage=i;const g=STAGES[i].g;scene.add(g);scene.background=g.userData.bg;scene.fog=g.userData.fog;scene.environment=g.userData.env;const L=g.userData.look||{};grade.uniforms.uLook.value.set(L.exp??1,L.con??1.08,L.sat??1.05,L.warm??0);uFocus.value.w=L.bg??.85;uFocus.value.z=L.dof??1;grade.uniforms.uAoFar.value=L.ao??1;stageGfx(g,true)}
// how far the lens is focused (metres), and the shadow area that moves along with the fight in steps, so shadows keep their detail without crawling
function aimLens(dist,close){uFocus.value.x=dist+(close?1.3:3.2);uFocus.value.y=close?7:24;const d=curStage>=0&&STAGES[curStage].g.userData.sun;if(d){const x=Math.round(camera.position.x/2)*2;d.position.x=d.userData.x+x;d.target.position.x=x}}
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
const rockMesh=instPool(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.85,flatShading:true}),ROCK_N);rockMesh.castShadow=true;for(let i=0;i<ROCK_N;i++)rockMesh.setColorAt(i,CC.set('#555'));
const splatMesh=(()=>{const g=flatPlane(),o=new Float32Array(SPLAT_N*2);for(let i=0;i<SPLAT_N;i++){o[i*2]=i%2*.5;o[i*2+1]=(i>>1)%2*.5}g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,2));
  const m=new THREE.MeshStandardMaterial({color:'#2c0103',roughness:.34,envMapIntensity:.22,alphaMap:splatTex,transparent:true,opacity:.94,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  m.onBeforeCompile=s=>{s.vertexShader='attribute vec2 aO;\n'+s.vertexShader.replace('#include <uv_vertex>','vUv=uv*.5+aO;')};const q=instPool(g,m,SPLAT_N);q.renderOrder=2;return q})();
const crackMesh=instPool(flatPlane(),new THREE.MeshBasicMaterial({map:crackTex,transparent:true,opacity:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),CRACK_N);crackMesh.renderOrder=1;
const crackGlow=Array.from({length:4},()=>{const m=new THREE.Mesh(flatPlane(),new THREE.ShaderMaterial({uniforms:{t:{value:crackTex},c:{value:new THREE.Color()},k:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;uniform vec3 c;uniform float k;varying vec2 u;void main(){float a=texture2D(t,u).a,r=length(u-.5);gl_FragColor=vec4(c*3.*k,a*k*smoothstep(.5,.1,r));}'}));m.visible=false;m.renderOrder=3;scene.add(m);return m});
const puffs=Array.from({length:34},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,transparent:true,opacity:0,depthWrite:false}));s.visible=false;s.userData={t:1,life:1,s:1,o:0,v:new THREE.Vector3()};s.renderOrder=4;scene.add(s);return s});
function puff(x,y,z,col,size,life,op,vx=0,vy=.3){if(quiet)return;const s=puffs[puffI++%puffs.length],u=s.userData;s.position.set(x,y,z);s.material.color.set(col);s.material.rotation=R(0,6);u.t=0;u.life=life;u.s=size;u.o=op;u.v.set(vx,vy,R(-.15,.15));s.visible=true}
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
const lens=[];function lensBlood(n){if(quiet)return;for(let i=0;i<n&&lens.length<26;i++){const e=Math.random()<.5;lens.push({x:e?R(0,W*.3)+(Math.random()<.5?0:W*.7):R(0,W),y:R(0,H),r:R(14,70),t:0,q:i%4,a:R(0,6)})}}
function chunk(x,y,z,vx,vy,vz,s,col,wet=0){const i=rockI++%ROCK_N,r=rocks[i];r.on=1;r.p.set(x,y,z);r.v.set(vx,vy,vz);r.ax.set(R(-1,1),R(-1,1),R(-1,1)).normalize();r.a=R(0,6);r.w=R(4,16);r.s=s;r.wet=wet;rockMesh.setColorAt(i,CC.set(col));rockMesh.instanceColor.needsUpdate=true}
// the floor gives way: a crack that stays, glowing for a moment in the hitter's colour, with slabs and dust thrown up
function breakGround(x,pow,col){if(quiet)return;const X0=wx(x),s=2.1+pow*1.7;CM4.compose(CV.set(X0,.011,.1),CQ.setFromAxisAngle(UP,R(0,6)),CS.set(s,1,s));crackMesh.setMatrixAt(crackI++%CRACK_N,CM4);crackMesh.instanceMatrix.needsUpdate=true;
  const g=crackGlow[glowI++%4];g.position.copy(CV);g.quaternion.copy(CQ);g.scale.copy(CS);g.material.uniforms.c.value.set(col);g.material.uniforms.k.value=1;g.visible=true;
  const base='#'+CC.copy(scene.fog?.color||CC.set('#777')).multiplyScalar(.5).lerp(new THREE.Color('#4a4641'),.8).getHexString();for(let i=0;i<10+pow*12;i++){const a=R(0,PI*2);chunk(X0+Math.cos(a)*.3,.05,Math.sin(a)*.3+.1,Math.cos(a)*R(.6,3)*pow**.5,R(2,6)*pow**.5,Math.sin(a)*R(.4,2.4),R(.02,.075)*(Math.random()<.16?1.9:1),base)}
  const dc='#'+CC.copy(scene.fog?.color||CC.set('#999')).lerp(new THREE.Color('#8a8078'),.5).getHexString();for(let i=0;i<5+pow*3;i++){const sd=i%2?1:-1;puff(X0+sd*R(.1,.7),.25,R(-.4,.4),dc,R(1,2)*pow**.5,R(.7,1.4),.42,sd*R(.6,2.2)*pow**.5,R(.1,.6))}}
// screen-space shockwave, colour fringing and radial blur, all driven by one impact
const SHK={x:0,y:0,t:9,str:0,chroma:0,rad:0};
function shockAt(x,y,str){if(quiet)return;SHK.x=wx(x);SHK.y=wy(y);SHK.t=0;SHK.str=str;SHK.chroma=Math.max(SHK.chroma,str*.8);if(str>.85)SHK.rad=Math.max(SHK.rad,str*.45)}
// a body bursting: meat, bone and a storm of blood
function gibs(x,y,dir){if(quiet)return;for(let i=0;i<48;i++){const b=i%4===0,a=R(0,PI*2);chunk(wx(x)+R(-.2,.2),wy(y)+R(-.7,.7),R(-.15,.2),Math.cos(a)*R(.6,4)+dir*1.4,R(1.5,7),Math.sin(a)*R(.4,3),R(.035,.1),b?'#d9cdb0':i%3?'#3a0406':'#5e0d10',1)}for(let k=0;k<5;k++)blood(x,y+R(-70,70),k%2?1:-1,1.7,56);for(let i=0;i<12;i++)puff(wx(x)+R(-.4,.4),wy(y)+R(-.7,.8),R(0,.4),'#5a0306',R(1,2.1),R(.6,1.2),.7,R(-1.6,1.6),R(-.2,1.2));lensBlood(9)}
function clearCarnage(){for(const f of fly)f.on=0;flyLive=0;flyMesh.geometry.instanceCount=0;novas.forEach(m=>m.visible=false);for(let i=0;i<DROP_N;i++){drops[i].on=0;hideInst(dropMesh,i)}for(let i=0;i<ROCK_N;i++){rocks[i].on=0;hideInst(rockMesh,i)}for(let i=0;i<SPLAT_N;i++){splats[i].g=1;hideInst(splatMesh,i)}for(let i=0;i<CRACK_N;i++)hideInst(crackMesh,i);crackGlow.forEach(g=>g.visible=false);puffs.forEach(s=>s.visible=false);lens.length=0;Object.assign(SHK,{t:9,str:0,chroma:0,rad:0});grade.uniforms.uFx.value.set(0,0,0,0);grade.uniforms.uShock.value.set(0,0,0,0)}
function updCarnage(dt){let any=0;updFly(dt);
  for(let i=0;i<DROP_N;i++){const d=drops[i];if(!d.on)continue;any=1;d.v.y-=11.5*dt;d.v.multiplyScalar(1-.5*dt);d.p.addScaledVector(d.v,dt);
    if(d.p.y<.015){d.on=0;hideInst(dropMesh,i);if(d.s>.0068&&d.p.z<3)splat(d.p.x,d.p.z,d.s*R(15,34));continue}
    const sp=d.v.length();CQ.setFromUnitVectors(UP,CV.copy(d.v).divideScalar(sp||1));CM4.compose(d.p,CQ,CS.set(d.s*(1/(1+sp*.09)),d.s*(1.2+sp*.75),d.s*(1/(1+sp*.09))));dropMesh.setMatrixAt(i,CM4)}if(any)dropMesh.instanceMatrix.needsUpdate=true;any=0;
  for(let i=0;i<ROCK_N;i++){const r=rocks[i];if(!r.on)continue;any=1;r.v.y-=12*dt;r.p.addScaledVector(r.v,dt);r.a+=r.w*dt;if(r.p.y<r.s*.6){r.p.y=r.s*.6;if(r.wet&&r.v.y<-1.5)splat(r.p.x,r.p.z,r.s*R(4,8));r.v.y*=-.3;r.v.x*=.55;r.v.z*=.55;r.w*=.5;if(Math.abs(r.v.y)<.5)r.on=0}
    CM4.compose(r.p,CQ.setFromAxisAngle(r.ax,r.a),CS.set(r.s,r.s*.7,r.s*1.2));rockMesh.setMatrixAt(i,CM4)}if(any)rockMesh.instanceMatrix.needsUpdate=true;
  for(let i=0;i<SPLAT_N;i++){const q=splats[i];if(q.g>=1)continue;q.g=Math.min(1,q.g+q.k*dt);const e=q.s*(1-(1-q.g)**2);CM4.compose(CV.set(q.x,.016+i*.00004,q.z),CQ.setFromAxisAngle(UP,q.r),CS.set(e,1,e));splatMesh.setMatrixAt(i,CM4);splatMesh.instanceMatrix.needsUpdate=true}
  for(const g of crackGlow)if(g.visible){const k=g.material.uniforms.k;k.value-=dt*.8;if(k.value<=0)g.visible=false}
  for(const s of puffs)if(s.visible){const u=s.userData;u.t+=dt/u.life;if(u.t>=1){s.visible=false;continue}u.v.multiplyScalar(1-2.2*dt);s.position.addScaledVector(u.v,dt);const z=u.s*(.35+.9*Math.sqrt(u.t));s.scale.set(z,z,1);s.material.opacity=u.o*(1-u.t)**1.5}
  for(let i=lens.length;i--;){lens[i].t+=dt;if(lens[i].t>3.2)lens.splice(i,1)}}
const splatShapes=[0,1,2,3].map(q=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.drawImage(splatTex.image,q%2*256,(q>>1)*256,256,256,0,0,256,256);try{const d=x.getImageData(0,0,256,256);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=d.data[i];d.data[i]=92;d.data[i+1]=2;d.data[i+2]=6}x.putImageData(d,0,0)}catch(e){}return c});
function drawLens(){for(const l of lens){X.save();X.globalAlpha=.6*cl(l.t*12,0,1)*cl((3.2-l.t)/1.6,0,1);X.translate(l.x,l.y+Math.max(0,l.t-.3)*l.r*.18);X.rotate(l.a);const s=l.r*3.2;X.drawImage(splatShapes[l.q],-s/2,-s/2,s,s);X.restore()}}

// boiling energy: a noise-torn shell (charging or blasting outward) and a stream from the hands to the target
const NOVA_FS=`uniform vec3 c;uniform float k,t,er;varying vec3 vP,vN2,vV2;${NOISE_GL}
  void main(){vec3 p=normalize(vP);float a=fbm(vec2(atan(p.z,p.x)*1.6,p.y*2.4)*1.7+vec2(t*.9,-t*1.7)),f=1.-abs(dot(normalize(vN2),normalize(vV2)));float fil=smoothstep(.09,0.,abs(a-.48))+smoothstep(.05,0.,abs(fbm(p.xy*3.+t)-.5))*.6;
   float body=smoothstep(er,er+.25,a);vec3 col=mix(c,vec3(1.),clamp(fil*.3,0.,.4))*(fil*.7+pow(max(f,.0001),2.6)*.6+.015)*body;gl_FragColor=vec4(col*k,1.);}`;
const NOVA_VS='varying vec3 vP,vN2,vV2;uniform float t;void main(){vP=position;vec3 q=position*(1.+.07*sin(position.y*9.+t*7.)+.06*sin(position.x*11.-t*9.));vec4 m=modelViewMatrix*vec4(q,1.);vN2=normalMatrix*normal;vV2=-m.xyz;gl_Position=projectionMatrix*m;}';
const novaMat=()=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color()},k:{value:0},t:{value:0},er:{value:0}},vertexShader:NOVA_VS,fragmentShader:NOVA_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const novas=Array.from({length:5},()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),novaMat());m.visible=false;m.frustumCulled=false;m.renderOrder=6;m.userData={a:1,life:1,s:1};scene.add(m);return m});let novaI=0;
function nova(x,y,col,s,life=.5){if(quiet)return;const m=novas[novaI++%5];m.position.set(wx(x),wy(y),0);m.userData={a:0,life,s};m.material.uniforms.c.value.set(col);m.visible=true}

function updEnergy(g,dt,t){const s=t/60;
  for(let i=0;i<5;i++){const m=novas[i],u=m.userData;if(!m.visible)continue;u.a+=dt/u.life;if(u.a>=1){m.visible=false;continue}m.scale.setScalar(u.s*(.25+Math.sqrt(u.a)*.9));m.material.uniforms.k.value=1.5*(1-u.a)**1.3;m.material.uniforms.er.value=u.a*.55;m.material.uniforms.t.value=s*2}}

// ----- the skeleton inside every champion: built once per fighter in the rest pose and skinned to the same bones
function skullGeo(){const g=new THREE.SphereGeometry(1,72,56),p=g.attributes.position,cav=new Float32Array(p.count),v=new THREE.Vector3(),bump=(a,b,c,r)=>{const l=Math.hypot(a,b,c);return Math.exp(-((v.x-a/l)**2+(v.y-b/l)**2+(v.z-c/l)**2)/(r*r))};
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const eye=bump(.36,-.12,.9,.2)+bump(-.36,-.12,.9,.2),nose=bump(0,-.4,.92,.12),cheek=bump(.62,-.36,.72,.17)+bump(-.62,-.36,.72,.17),temple=bump(.95,-.05,.4,.3)+bump(-.95,-.05,.4,.3),brow=bump(.34,.13,.93,.13)+bump(-.34,.13,.93,.13);
    let k=1-eye*.4-nose*.26+cheek*.11-temple*.1+brow*.05;const low=Math.max(0,-v.y-.3),nar=1-low*.55;
    p.setXYZ(i,v.x*.074*k*nar,v.y*(v.y>0?.092:.082)*(.92+.08*k),(v.z*(v.z>0?.088:.1))*k+(v.z>0?low*.018:low*-.03));cav[i]=cl(eye*1.25+nose*1.3,0,1)}
  g.setAttribute('aC',new THREE.BufferAttribute(cav,1));g.computeVertexNormals();g.translate(0,.098,.018);return g}
function makeSkeleton(av){const{scn,names,inv}=av.rest,J={};names.forEach((n,i)=>J[n]=new THREE.Vector3().setFromMatrixPosition(CM4.copy(inv[i]).invert()));
  const pos=[],nor=[],ca=[],id=[],ctr=[],si=[],sw=[],idx=[];let piece=0;const has=n=>J[n],V=(x,y,z)=>new THREE.Vector3(x,y,z),mid=(a,b,t=.5)=>a.clone().lerp(b,t);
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
const boneU={uHit:{value:new THREE.Vector3()},uBreak:{value:0},uRad:{value:.3},uTint:{value:new THREE.Color('#bfe6ff')},uHot:{value:new THREE.Color('#ff2a10')},uReal:{value:0}};
const boneMat=new THREE.ShaderMaterial({uniforms:boneU,vertexShader:`attribute float aC,aId;attribute vec3 aP;uniform vec3 uHit;uniform float uBreak,uRad;varying vec3 vN,vW,vV;varying float vC,vD;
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
  w.xyz=c+o+(normalize(c-uHit+h*.09)*.8+h*.5)*k*uRad*.42;vD=distance(w.xyz,uHit);vC=aC;vN=normalize(mat3(modelMatrix)*objectNormal);vW=w.xyz;vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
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
// XR_T frames of X-ray per bone break; the bone goes when XR_K are left
const XR_T=64,XR_K=36,XR_BONE=['Head','Spine2','Spine1','RightLeg','LeftForeArm'],XR_H=[158,122,98,48,105],XR_TXT=['SKULL FRACTURED','RIBS SHATTERED','SPINE SNAPPED','KNEE DESTROYED','ARM BROKEN'];
let XR=null; // what is currently swapped to X-ray materials
function setXray(v,a,melt,look){if(XR){for(const[o,m]of XR.sw)o.material=m;if(XR.v.av?.xs)XR.v.av.xs.visible=false;if(XR.st)XR.st.visible=true;if(!XR.melt){scene.background=STAGES[curStage]?.g.userData.bg||XR.bg;rockMesh.visible=true}XR=null}if(!v?.av?.xs)return;
  const sw=[];for(const[f,m]of[[v,ghostV],[a,ghostA]])if(f?.av)for(const root of[f.av.wrap,f.av.extra.weapon])root?.traverse(o=>{if(o.isMesh&&o!==f.av.xs){sw.push([o,o.material]);o.material=look?lookMat(o.material,look):m}});
  const st=melt?null:STAGES[curStage]?.g;XR={v,a,sw,st,melt,bg:scene.background};v.av.xs.visible=!look;boneU.uReal.value=melt?.75:0;ghostV.uniforms.c.value.set(melt||'#2f8cff');if(!melt){if(st)st.visible=false;scene.background=XBG;rockMesh.visible=false}}
const boneAt=(f,b)=>{const p=f.av.B[XR_BONE[b]].getWorldPosition(new THREE.Vector3());if(b===0)p.y+=.09*f.ch.scale;return p};
// decides each frame which look applies, and drives the fracture
function updXray(g){const on=g.xrT>0,S=finS(g),fm=S?finM(g,S):-1,sk=S?.sk&&fm>=S.sk[0]&&fm<=S.sk[1]&&(!S.sk[2]||fm%8<4),tn=S?.tn&&fm>=S.tn[0]&&fm<S.tn[1]&&S.tn[2],want=on?`x${g.xrV}${g.xrA}`:sk?'m':tn||'';
  if((XR?.key||'')!==want){setXray(null);if(on)setXray(g.F[g.xrV],g.F[g.xrA]);else if(want)setXray(g.F[g.fv],null,sk?g.F[g.win].ch.accent:'#fff',!sk&&tn);if(XR)XR.key=want}
  if(!XR)return;if(on){const k=cl((XR_K-g.xrT)/7,0,1);boneU.uHit.value.copy(boneAt(g.F[g.xrV],g.xrB));boneU.uBreak.value=k*(1+.16*(XR_K-g.xrT)/XR_K);boneU.uRad.value=(g.xrB===1?.27:.21)*g.F[g.xrV].ch.scale}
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
function warmCarnage(avs){clearCarnage();const show=[...novas,...crackGlow,...puffs,...avs.flatMap(a=>a.extra.beam?[a.extra.beam,a.extra.star]:[]),...avs.map(a=>a.guard)];
  try{avs.forEach((a,i)=>{a.wrap.position.set(i-.5,0,0);a.inner.visible=true});placeCamera({x:0,y:1.3,z:7},[0,0]);show.forEach(m=>m.visible=true);for(let k=0;k<5;k++)launch(k,0,1,0,0,.1,0,.05,9,'#fff');updFly(.001); // drawn for real, behind the loading screen: compiling alone still left a hitch
    composer.render();warmQ=fightLooks(avs).map(go=>[avs,go]);warmN=0;if(avs.length>2)while(warmQ.length)warmStep()}catch(e){console.warn('effects warm-up',e)}setXray(null);clearCarnage();for(const a of avs){a.guard.visible=false;if(a.extra.beam)a.extra.beam.visible=a.extra.star.visible=false}}

// ----- finisher stage: props, body looks and the loser's tumbling. Drawn from the clock alone, so rewinding online play needs nothing here
const finG=new THREE.Group();finG.visible=false;scene.add(finG);
const FM={steel:std('#dfe5ee',{metalness:1,roughness:.2}),gold:std('#d8a63e',{metalness:1,roughness:.28}),wood:std('#4a3020',{roughness:.75}),stone:std('#6d645b',{roughness:1,flatShading:true}),dark:std('#0d0a14',{roughness:.35,metalness:.4,emissive:new THREE.Color('#3a1470'),emissiveIntensity:.35}),black:std('#101013',{roughness:.45,metalness:.3}),silk:std('#efe9dc',{roughness:.6}),red:std('#a3101a',{roughness:.3,emissive:new THREE.Color('#ff1020'),emissiveIntensity:.5}),void:new THREE.MeshBasicMaterial({color:'#020103'}),
  glass:new THREE.MeshStandardMaterial({color:'#bfe0ff',transparent:true,opacity:.3,roughness:.05,metalness:.2,emissive:new THREE.Color('#5a8cff'),emissiveIntensity:.35,side:THREE.DoubleSide,depthWrite:false})};
const hotC=(c,k)=>{const q=new THREE.Color(c),h={};q.getHSL(h);if(h.s>.15&&h.l<.97)q.setHSL(h.h,1,Math.min(h.l,.5));return q.multiplyScalar(k*Math.min(1,.4/(.21*q.r+.72*q.g+.07*q.b)+(h.s<.15?1:0)))}; // a pale accent under bloom is just white, so glows use its pure colour
const glowM=(c,o=1,k=1.25)=>new THREE.MeshBasicMaterial({color:hotC(c,k),transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const boltGeo=(()=>{let L;return()=>{L=L||Array.from({length:6},()=>{const p=[];for(let i=0;i<=11;i++)p.push(new THREE.Vector3(i&&i<11?R(-.6,.6):0,i/11,i&&i<11?R(-.4,.4):0));const g=new THREE.TubeGeometry({getPointAt:t=>{const k=Math.min(10.999,t*11),i=k|0;return p[i].clone().lerp(p[i+1],k-i)},getTangentAt:()=>new THREE.Vector3(0,1,0),computeFrenetFrames:n=>({tangents:Array(n+1).fill(UP),normals:Array(n+1).fill(new THREE.Vector3(1,0,0)),binormals:Array(n+1).fill(new THREE.Vector3(0,0,1))})},44,.055,5,false);return g});return L}})();
const M3=(g,m,p=[0,0,0],s=[1,1,1],r=[0,0,0])=>{const o=new THREE.Mesh(g,m);o.position.set(...p);o.scale.set(...[].concat(s).length===1?[s,s,s]:s);o.rotation.set(...r);o.castShadow=!m.transparent;return o},GR=(...o)=>{const g=new THREE.Group();g.add(...o);return g};
const RAIN=['#ff3a3a','#ff9a2a','#ffe23a','#3ae06a','#3aa8ff','#a04aff'],cone=(r,h,n)=>new THREE.ConeGeometry(r,h,n),tor=(r,t,n=40,a=PI*2)=>new THREE.TorusGeometry(r,t,8,n,a),unitCyl=(()=>{const g=new THREE.CylinderGeometry(1,1,1,14,1,true);g.translate(0,.5,0);return g})();
const clockTex=()=>ctex(512,512,x=>{x.fillStyle='#efe4c8';x.beginPath();x.arc(256,256,250,0,7);x.fill();x.fillStyle='#2a1c10';x.font='bold 54px serif';x.textAlign='center';x.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{const a=i*PI/6;x.fillText(t,256+Math.sin(a)*198,256-Math.cos(a)*198)});for(let i=0;i<60;i++){const a=i*PI/30;x.fillRect(254+Math.sin(a)*238,254-Math.cos(a)*238,5,5)}});
// every prop is about a metre in size and points up (+y); links run from 0 to 1 along y
const PK={
 glaive:c=>GR(M3(CYL,FM.wood,[0,-.2,0],[.024,1.5,.024]),M3(cone(.11,.6,4),FM.steel,[0,.82,0],[1,1,.3]),M3(CYL,FM.gold,[0,.52,0],[.04,.08,.04]),M3(cone(.13,.68,4),glowM(c,.35),[0,.82,0],[1,1,.4])),
 sword:c=>GR(M3(CYL,FM.black,[0,-.72,0],[.022,.24,.022]),M3(BOX,FM.gold,[0,-.58,0],[.24,.035,.06]),M3(BOX,FM.steel,[0,.02,0],[.07,1.2,.016]),M3(cone(.05,.18,4),FM.steel,[0,.7,0],[1,1,.25],[0,PI/4,0])),
 trident:c=>GR(M3(CYL,FM.wood,[0,-.3,0],[.024,1.5,.024]),M3(BOX,FM.steel,[0,.45,0],[.3,.04,.04]),...[-.14,0,.14].map((x,i)=>M3(cone(.035,i===1?.55:.4,6),FM.steel,[x,i===1?.72:.65,0])),M3(BOX,glowM(c,.5),[0,.6,0],[.32,.3,.02])),
 hammer:c=>GR(M3(CYL,FM.wood,[0,-.25,0],[.028,.7,.028]),M3(BOX,FM.steel,[0,.2,0],[.5,.28,.28]),M3(BOX,glowM(c,.3),[0,.2,0],[.53,.31,.31])),
 dagger:c=>GR(M3(CYL,FM.black,[0,-.2,0],[.014,.13,.014]),M3(BOX,FM.gold,[0,-.13,0],[.1,.018,.03]),M3(cone(.036,.42,4),FM.steel,[0,.09,0],[1,1,.35]),M3(cone(.05,.46,4),glowM(c,.5),[0,.09,0],[1,1,.4])),
 claw:c=>GR(M3((()=>{const g=new THREE.ConeGeometry(.07,.8,8,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+.16*(y+.4)**2)}g.computeVertexNormals();return g})(),FM.black),M3(cone(.03,.8,5),glowM('#ff4a1a',.25),[.05,0,.03])),
 spike:()=>M3(cone(1,1,6),FM.stone),slab:()=>GR(M3(BOX,FM.stone,[0,0,0],[.8,.96,.9]),...[...Array(26)].map((_,i)=>M3(DOD,FM.stone,[hsh(i,1)*.3,hsh(i,2)*.46,hsh(i,3)*.4],[.24,.075,.2],[hsh(i,4)*3,hsh(i,5)*3,hsh(i,6)*3]))),rock:()=>M3(DOD,FM.stone),
 crystal:c=>GR(M3(new THREE.OctahedronGeometry(1),new THREE.MeshStandardMaterial({color:c,emissive:new THREE.Color(c),emissiveIntensity:.45,roughness:.1,metalness:.3,flatShading:true})),M3(new THREE.OctahedronGeometry(1.06),glowM(c,.16))),
 orb:c=>GR(M3(SPH,glowM('#ffffff',.9,1.2),[0,0,0],.7),M3(SPH,glowM(c,.8,1.6)),(()=>{const s=new THREE.Sprite(spriteM(hotC(c,1),.8));s.scale.setScalar(4.6);return s})()),
 spark:c=>{const s=new THREE.Sprite(spriteM('#fff4d8',1));s.scale.set(2,2,1);const t=new THREE.Sprite(spriteM(c,1));t.scale.set(5,.4,1);const u=new THREE.Sprite(spriteM(c,1));u.scale.set(.4,5,1);return GR(s,t,u)},
 ring:c=>M3(tor(1,.03),glowM(c)),hexring:c=>GR(M3(tor(1,.05,6),glowM(c)),M3(tor(.86,.015,6),glowM(c)),M3(tor(1,.015,3),glowM(c,.8)),M3(tor(1,.015,3),glowM(c,.8),[0,0,0],1,[0,0,PI/3])),
 portal:c=>GR(M3(new THREE.CircleGeometry(.9,40),FM.void),M3(tor(.92,.05),glowM(c)),M3(tor(.78,.02),glowM(c,.7)),M3(tor(.6,.015),glowM(c,.5))),
 pool:c=>GR(M3(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:'#050208',transparent:true,opacity:.96})),M3(tor(1,.02),glowM(c,.8,1.2))),
 beam:c=>GR(M3(unitCyl,glowM('#ffffff',.85,1.1),[0,0,0],[.35,1,.35]),M3(unitCyl,glowM(c,.45)),M3(unitCyl,glowM(c,.16),[0,0,0],[1.9,1,1.9])),
 bolt:c=>{const o=M3(boltGeo()[0],glowM(c,1,1.7));o.userData.bolt=1;return o},rope:c=>M3(unitCyl,glowM(c,.9,1.1)),web:()=>M3(unitCyl,FM.silk),
 slash:c=>GR(M3(SPH,glowM('#ffffff',1,1.5),[0,0,.25],[.5,.007,.007]),M3(SPH,glowM(c,.6,1.4),[0,0,.25],[.52,.03,.02])),line:()=>M3(CYL,FM.steel),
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
function finProp(k,c,i){const key=k+c,L=propPool[key]=propPool[key]||[];if(!L[i]){const o=GR(PK[k](c));finG.add(o);L[i]=o}return L[i]}
const EASE={in:q=>q*q*q,out:q=>1-(1-q)**3,lin:q=>q,io:q=>q*q*(3-2*q)},ZA=new THREE.Vector3(0,0,1),_fA=new THREE.Vector3(),_fB=new THREE.Vector3(),_fQ=new THREE.Quaternion(),_fR=new THREE.Quaternion();
function finDraw(g){const S=g&&finS(g),m0=S?finM(g,S):-1,on=S&&m0>0&&!g.xrT&&g.F[0].av;finG.visible=!!on;
  for(const f of g?.F||[]){const tip=f.av?.tip;if(!tip)continue;const V=on||(S&&m0>0)?f.pi===g.fv&&finAt(S.v,m0):null,gone=S&&g.phase==='end'&&f.pi===g.fv&&FIN_HIDE.has(S.e),hid=gone||(on&&(f.pi===g.fv?S.hv:f.pi===g.win?S.ha:null)?.some(([a,b])=>m0>=a&&m0<b));
    if(tip.visible===!!hid){tip.visible=!hid;for(const o of[f.av.extra.weapon])if(o)o.visible=!hid}
    if(!V){if(f.av.tipped){tip.position.set(0,0,0);tip.quaternion.identity();tip.scale.set(1,1,1);f.av.tipped=0;if(f.av.echo)f.av.echo.wrap.visible=true}continue}
    f.av.tipped=1;const free=g.phase==='end'&&!f.fz,k=free?Math.max(0,1-g.pt/9):1,th=-(free?(V[3]%1):V[3])*k*PI*2*finD(g),h=.95*f.ch.scale*(f.ch.rscale||1)*V[6],c=Math.cos(th),s=Math.sin(th),lie=Math.abs(s)>.5?V[5]:1;
    tip.quaternion.setFromAxisAngle(_fA.copy(ZA).applyAxisAngle(UP,-f.av.wrap.rotation.y),th);tip.scale.set(V[6]/Math.sqrt(V[5]),V[6]*V[5],V[6]/Math.sqrt(V[5]));if(lie<1)tip.scale.set(V[6]*1.25,V[6]*1.1,V[6]*V[5]); /* pressed flat while lying: thin front to back would face the wrong way, so it is thinned below */
    _fB.set(0,h*V[5],0).applyQuaternion(tip.quaternion);tip.position.set(-_fB.x,h*Math.abs(c)+.17*Math.abs(s)*lie-_fB.y,-_fB.z)}
  if(on){const w=g.F[g.win].av?.extra.weapon;if(w&&S.wa)w.visible=!(m0>=S.wa[0]&&m0<S.wa[1]);const E=g.F[g.fv].av?.echo;if(E)E.wrap.visible=false}
  if(!on)return;const a=g.F[g.win],v=g.F[g.fv],d=finD(g),fr=g.phase==='end'||g.hitstop||g.paused?0:cl(acc*60,0,.99),m=m0+fr,acol=a.ch.accent,used={},VT=finAt(S.v,m),AT=finAt(S.a,m);
  for(const k in propPool)for(const o of propPool[k])o.visible=false;
  const bone=(f,b,o)=>f.av.B[b].getWorldPosition(o),W3=(p,o)=>o.set(wx(g.fvx+d*p[0]),p[1]/100,(p[2]||0)/100);
  const at=(p,o)=>{if(Array.isArray(p))return W3(p,o);if(p==='h')return bone(a,'RightHand',o);if(p==='l')return bone(a,'LeftHand',o);if(p==='H')return bone(a,'RightHand',o).lerp(bone(a,'LeftHand',_hp),.5);if(p==='e'){bone(a,'Head',o);o.y+=.1*a.ch.scale;o.x+=a.dir*.13;return o}if(p==='c')return bone(a,'Spine2',o).setX(o.x+a.dir*.15);if(p==='f')return bone(v,'LeftFoot',o);if(p[1]==='h'){bone(v,'Head',o);o.y+=.08;return o}return bone(v,'Spine2',o)};
  for(const p of S.p){const n=p.n||1,[t0,t1]=p.t,col=p.c||(p.k==='flame'?'x':acol);for(let i=0;i<n;i++){const s0=t0+(p.st||0)*i;if(m<s0||m>t1)continue;
    let q=(m-s0)/(p.d||t1-s0),cyc=0;if(p.loop){q+=i/n;cyc=Math.floor(q);q-=cyc}else if(p.k==='ring'&&q>=1&&p.s1>p.s)continue;q=cl(q,0,1);const e=(EASE[p.e]||EASE.io)(q),key=p.k+col,j=used[key]=(used[key]??-1)+1,o=finProp(p.k,col,j),sg=p.alt&&i%2?-1:1;o.visible=true;
    const sec=(m-t0)/60,h=c=>hsh(i+cyc*31+1,c),sz=c=>{const A=Array.isArray(p.s)?p.s[c]:p.s??1,B=p.s1===undefined?A:Array.isArray(p.s1)?p.s1[c]:p.s1;return lerp(A,B,p.f&&p.o&&p.d&&p.s1!==undefined&&!p.loop?cl((m-s0)/(t1-s0),0,1):e)};
    let rq=p.hold!==undefined?EASE.in(cl((m-p.hold)/p.d,0,1)):e,rad=p.R?lerp(p.R[0],p.R[1],rq):0;const th=p.R?((i+.5)/n+(p.turn0||0)+(p.turn||0)*sec*(p.hold!==undefined&&m>p.hold?0:1))*PI*2:0,rx=Math.cos(th),ry=Math.sin(th);
    o.rotation.set(0,0,0);o.quaternion.identity();
    if(p.L){const w=sz(0),J=()=>p.j?R(-p.j,p.j)/100:0;
      if(p.L===2){at(p.f==='vh0'?'vh':p.f,_fA);if(p.on==='v'){_fA.x+=d*VT[1]/100;_fA.y+=VT[2]/100}_fB.copy(_fA);if(p.P==='h'){_fB.x+=rx*rad/100;_fB.z+=ry*rad/100}else{_fB.x+=rx*rad/100;_fB.y+=ry*rad/100}}
      else{at(p.f,_fA);if(p.on==='v'&&Array.isArray(p.f)){_fA.x+=d*VT[1]/100;_fA.y+=VT[2]/100}if(p.o1&&Array.isArray(p.o))W3(p.o.map((z,c)=>lerp(z,p.o1[c],e)),_fB);else at(p.o,_fB);
        if(p.dx)_fA.x+=d*i*p.dx/100;if(p.R){if(p.P==='h'){_fA.x+=rx*rad/100;_fA.z+=ry*rad/100;if(Array.isArray(p.o)){_fB.x+=rx*rad/100;_fB.z+=ry*rad/100}}else{_fA.x+=rx*rad/100;_fA.y+=ry*rad/100}}if(n>1&&p.k!=='bolt'){_fA.y+=hsh(i,3)*.02;_fB.y+=(i-(n-1)/2)*.16}}
      _fB.x+=J();_fB.y+=J();const L=_fA.distanceTo(_fB)||.01;o.position.copy(_fA);o.quaternion.setFromUnitVectors(UP,_fB.sub(_fA).divideScalar(L));o.scale.set(w,L,w);
      const c0=o.children[0];if(c0.userData.bolt){c0.geometry=boltGeo()[(Math.random()*6)|0];c0.rotation.y=R(0,6);o.visible=Math.random()<.85}continue}
    const F=p.f,T=p.o||F,X=c=>lerp(F[c]||0,T[c]||0,e)*(c?1:sg)+(p.sp?h(c)*p.sp[c]:0);let x=X(0)+(p.dx||0)*i,y=X(1)+(p.dy||0)*i+(p.arc?4*p.arc*q*(1-q):0),z=X(2)+(p.zz?(i%2?p.zz:-p.zz):0);
    if(p.on==='v'){x+=VT[1];y+=VT[2]}else if(p.on==='a')y+=AT[2];if(p.j){x+=Math.sin(m*.5+i*2)*p.j;y+=Math.cos(m*.43+i*1.7)*p.j}
    let rz=((p.r||0)*sg+(p.fan||0)*(i-(n-1)/2)+(p.w||0)*sec+(p.fallr?p.fallr*EASE.in(q):0)+(p.spin?hsh(i,7)*.5:0))*PI*2*d;
    if(p.R){x+=rx*rad;if(p.P==='h')z+=ry*rad;else y+=ry*rad;if(p.aim)rz=(Math.atan2(-ry,-rx*d)-PI/2)}
    W3([x,y,z],o.position);const u=p.beat?1+.18*Math.sin(m*.45):1;o.scale.set(sz(0)*u,sz(1)*u,sz(2)*u);if(p.k==='slash'){const a=m-s0;o.scale.set(sz(0)*Math.min(1,.3+a*.2),sz(0)*cl(1.5-a*.09,.35,1.3),sz(0))}
    if(p.lean){_fA.set(-ry,0,rx*d).normalize();_fQ.setFromAxisAngle(_fA,p.lean*PI*2);o.quaternion.copy(_fQ)}
    if(p.k==='panda'){const f0=o.children[0].children[0];if(p.stand){f0.rotation.y=0;o.rotation.set(.12,0,0)}else{o.rotation.set(0,0,rz);f0.rotation.y=(p.flip?-1:1)*d*PI/2}}
    else if(p.hz)o.quaternion.setFromAxisAngle(_fA.set(1,0,0),-PI/2).multiply(_fR.setFromAxisAngle(ZA,rz));
    else if(p.k==='shield')o.quaternion.setFromAxisAngle(_fA.set(1,0,0),.5).multiply(_fR.setFromAxisAngle(UP,rz));
    else if(p.fall){const s0=i?-1:1,k=cl((m-t0)/22,0,1)**2*PI/2;o.position.set(o.position.x,Math.cos(k)*1.05,s0*(.52+Math.sin(k)*1.05));o.rotation.x=s0*k}
    else if(!p.lean){o.quaternion.setFromAxisAngle(ZA,rz);if(p.wy)o.quaternion.multiply(_fR.setFromAxisAngle(UP,p.wy*sec*PI*2))}
    const fl=o.children[0].userData.flap;if(fl){const k=Math.sin(m*.9+i)*1.1;fl[0].rotation.y=k;fl[1].children[0].rotation.y=k;o.rotation.z=h(5)*.8}}}}
// the props of the winner's endings are built and drawn once behind the loading screen, so none of them stutters in
function finWarm(avs){return[()=>{for(const k in propPool)for(const o of propPool[k])if(!avs.some(a=>k.endsWith(a.ch.accent)))o.visible=false;finG.visible=true;for(const av of avs)for(const S of FIN[av.ch.id])for(const p of S.p){const c=p.c||(p.k==='flame'?'x':av.ch.accent);for(let i=0;i<(p.n||1);i++){const o=finProp(p.k,c,i);o.visible=true;o.position.set(R(-1,1),1,0);o.scale.setScalar(.1)}}},
  ...avs.map(av=>()=>setXray({av,ch:av.ch},null,'#fff','stone'))]}
// a body turned to stone, ash, glass or light keeps its costume: the same picture, drained of colour and tinted
const LOOK={stone:['#8a8177',1,0,0],char:['#0f0c0a',.9,0,.012,'#ff4a10'],ash:['#a39d96',1,0,0],green:['#22c46e',.1,.35,.3],purple:['#8a48f0',.1,.35,.3],light:['#ffe9a8',1,0,1.6]},lookM=new Map();
function lookMat(m,k){if(Array.isArray(m))return m.map(x=>lookMat(x,k));if(!m.isMeshStandardMaterial)return m;const key=k+m.uuid;if(lookM.has(key))return lookM.get(key);const[c,rough,metal,glow,ec]=LOOK[k],u=m.userData;m.userData={};const n=m.clone();m.userData=u;lookM.set(key,n);n.roughness=rough;n.metalness=metal;n.envMapIntensity=.6;
  n.onBeforeCompile=(s,q)=>{m.onBeforeCompile(s,q);s.uniforms.uTint={value:new THREE.Color(c)};s.uniforms.uLit={value:new THREE.Color(ec||c).multiplyScalar(glow)};s.uniforms.uRM={value:new THREE.Vector2(rough,metal)};s.fragmentShader='uniform vec3 uTint,uLit;uniform vec2 uRM;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>','diffuseColor.rgb=uTint*(.12+1.25*sqrt(clamp(dot(diffuseColor.rgb,vec3(.3,.6,.1)),0.,1.)));totalEmissiveRadiance=uLit;roughnessFactor=uRM.x;metalnessFactor=uRM.y;\n#include <lights_physical_fragment>')};n.customProgramCacheKey=()=>m.customProgramCacheKey()+'look';return n}

// ================= audio =================
// Sampled CC0 hits, impacts and announcer lines; synthesized whooshes and elemental effects; original music generated live.
let AC=null,master,sfxBus,musBus,voxBus,noiseBuf,musicMuted=false;const SND={};
try{musicMuted=localStorage.getItem('balayyawar.music')==='off'}catch(e){}
function initAudio(){if(AC){AC.state==='suspended'&&AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.2;
  master=AC.createGain();master.gain.value=.9;master.connect(comp);comp.connect(AC.destination);
  sfxBus=AC.createGain();sfxBus.connect(master);voxBus=AC.createGain();voxBus.gain.value=1.15;voxBus.connect(master);
  musBus=AC.createGain();musBus.gain.value=musicMuted?0:.32;musBus.connect(master);
  const n=AC.sampleRate,b=AC.createBuffer(1,n,n),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;noiseBuf=b;
  for(const [k,b64] of Object.entries(window.SOUNDS||{})){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    AC.decodeAudioData(u.buffer,buf=>SND[k]=buf,()=>{})}
  Music.init()}
addEventListener('pointerdown',initAudio);
const pick=a=>a[Math.random()*a.length|0];
function sample(k,{vol=1,rate=1,bus=sfxBus,pan=0,at=0}={}){const b=SND[k];if(!AC||!b)return;const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate;
  const g=AC.createGain();g.gain.value=vol;s.connect(g);if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=cl(pan,-1,1);g.connect(p);p.connect(bus)}else g.connect(bus);s.start(AC.currentTime+at)}
function noise(d,f,v,{type='lowpass',q=1,f2,at=0,bus=sfxBus}={}){const t=AC.currentTime+at,s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);
  const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl).connect(g).connect(bus);s.start(t,Math.random());s.stop(t+d+.02)}
function tone(f1,f2,d,type,v,{at=0,bus=sfxBus,attack=.002}={}){const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(f2,1),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.02)}
const LIGHT=['hit01','hit02','hit03','hit04','hit09','hit10','hit11','hit12'],HEAVY=['hit05','hit06','hit07','hit08','hit14','hit18','hit22','hit27'],PUNCH=['pun1','pun2','pun3','pun4','pun5'],IMPS=['imp1','imp2','imp3','imp4','imp5','imp6','imp7','imp8','imp9','imp10'];
function sfx(k,o={}){if(!AC||quiet)return;const pan=o.x!==undefined?(o.x-640)/700:0;
  switch(k){
  case'hit':sample(pick(LIGHT),{vol:.85,rate:R(.95,1.12),pan});sample(pick(PUNCH),{vol:.5,rate:R(1,1.2),pan});tone(170,60,.1,'sine',.35);break;
  case'hhit':sample(pick(HEAVY),{vol:1,rate:R(.85,1),pan});sample(pick(PUNCH),{vol:.8,rate:R(.8,.95),pan});tone(120,32,.3,'sine',.6);noise(.25,1800,.25,{f2:300});break;
  case'block':sample(pick(IMPS),{vol:.7,rate:R(1.05,1.3),pan});tone(900,640,.07,'square',.04);break;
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
try{indexedDB.deleteDatabase('balayyawar-sounds')}catch(e){} // custom super sounds were removed: clear any old saved files
// a super's recorded voice line: shipped with the game, so both players hear the same one
function superSound(f){return SND['super_'+f.ch.id]?'super_'+f.ch.id:null}
let voicedKey='';
function superAudio(){const c=game?.cine;if(!c||!AC)return;const key=c.f.pi+':'+(game.t-(80-c.t));if(key===voicedKey||c.t<40)return;voicedKey=key;
  const k=superSound(c.f);if(!k&&c.f.ch.id!=='thunraz')sfx('ult');/* Odinson's super starts silent: his thunder is the sound */if(master.gain.value===0)return;if(k)return sample(k,{bus:voxBus,vol:1.2});sayLine(c.f.ch)}
function sayLine(ch){if(!AC||master.gain.value===0)return;
  const line=SUPER_LINE[ch.id];if(!line||!window.speechSynthesis||!AC||master.gain.value===0)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(line),female=ch.body==='female',vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
    const pick=vs.find(v=>female?/female|samantha|zira|karen|victoria|google uk english female/i.test(v.name):/male|daniel|david|alex|fred|google uk english male/i.test(v.name)&&!/female/i.test(v.name))||vs[0];
    if(pick)u.voice=pick;u.pitch=female?1.1:.6;u.rate=.95;u.volume=1;speechSynthesis.speak(u)}catch(e){}}
let lastVox=0;function voice(k,at=0){if(!AC||quiet||performance.now()-lastVox<250&&!at)return;lastVox=performance.now();sample('v_'+k,{bus:voxBus,at})}

// ---- original music, composed live: drums, bass, arpeggio and pads over a chord progression per arena
const SONGS={
  menu:{bpm:92,root:43,mode:[0,2,3,5,7,8,10],prog:[0,5,3,4],drums:'soft',arp:.5,pad:1},
  0:{bpm:136,root:40,mode:[0,2,3,5,7,8,10],prog:[0,5,2,6],drums:'drive',arp:1,pad:1},    // Skyshard Citadel: E minor, heroic
  1:{bpm:116,root:42,mode:[0,2,3,5,7,9,10],prog:[0,3,4,0],drums:'synth',arp:1,pad:1},    // Prism City: F# dorian, synthwave
  2:{bpm:146,root:38,mode:[0,1,3,5,7,8,10],prog:[0,1,0,6],drums:'heavy',arp:.6,pad:.7},  // Emberfall Forge: D phrygian, driving
  3:{bpm:100,root:45,mode:[0,2,3,5,7,8,11],prog:[0,5,3,4],drums:'half',arp:.7,pad:1.2},  // Umbral Grove: A harmonic minor, eerie
  4:{bpm:128,root:37,mode:[0,2,3,5,7,8,10],prog:[0,5,6,4],drums:'synth',arp:1,pad:1.2},
  5:{bpm:112,root:43,mode:[0,2,4,6,7,9,11],prog:[0,1,4,0],drums:'half',arp:.9,pad:1.3},
  6:{bpm:122,root:40,mode:[0,1,4,5,7,8,10],prog:[0,1,0,6],drums:'heavy',arp:.7,pad:1},
  7:{bpm:150,root:36,mode:[0,1,3,5,7,8,10],prog:[0,0,1,6],drums:'heavy',arp:.5,pad:.9},
  8:{bpm:132,root:38,mode:[0,2,3,5,7,8,11],prog:[0,5,3,4],drums:'drive',arp:.8,pad:1.3},
  9:{bpm:126,root:41,mode:[0,2,3,5,7,8,10],prog:[0,5,2,6],drums:'synth',arp:1,pad:1.1}}; // The Shatterpoint: C# minor, cosmic
const DRUMS={drive:{k:[0,4,8,10,12],s:[4,12],h:2},synth:{k:[0,4,8,12],s:[4,12],h:2},heavy:{k:[0,3,6,8,10,12,14],s:[4,12],h:1},half:{k:[0,10],s:[8],h:4},soft:{k:[0,8],s:[],h:4}};
const Music={song:null,want:'menu',step:0,next:0,started:false,intensity:0,
  init(){this.delay=AC.createDelay(1);this.fb=AC.createGain();this.fb.gain.value=.32;this.wet=AC.createGain();this.wet.gain.value=.28;
    this.delay.connect(this.fb).connect(this.delay);this.delay.connect(this.wet).connect(musBus);
    this.started=true;this.next=AC.currentTime+.1;setInterval(()=>this.tick(),25)},
  play(key){this.want=key},
  hz:m=>440*2**((m-69)/12),
  chord(s,deg){const m=s.mode,n=i=>{const o=Math.floor(i/7);return s.root+m[((i%7)+7)%7]+12*o};return[n(deg),n(deg+2),n(deg+4)]},
  tick(){if(!this.started||!AC)return;
    while(this.next<AC.currentTime+.15){
      if(this.step%16===0&&this.want!==this.cur){this.cur=this.want;this.song=SONGS[this.want]||SONGS.menu}
      if(!this.song)this.song=SONGS.menu;
      this.playStep(this.step,this.next);this.next+=60/this.song.bpm/4;this.step++}},
  playStep(i,t){const s=this.song,st=i%16,bar=Math.floor(i/16)%s.prog.length,ch=this.chord(s,s.prog[bar]),d=DRUMS[s.drums],beat=60/s.bpm,at=t-AC.currentTime,
      inten=this.intensity;
    this.delay.delayTime.value=beat*.75;
    if(d.k.includes(st)){tone(150,42,.32,'sine',.85,{at,bus:musBus});noise(.02,3000,.15,{at,bus:musBus})}
    if(d.s.includes(st)){noise(.18,1800,.45,{type:'bandpass',q:.8,at,bus:musBus});tone(190,140,.1,'triangle',.25,{at,bus:musBus})}
    if(st%d.h===0)noise(.04,8000,st%4===2?.16:.09,{type:'highpass',at,bus:musBus});
    if(s.drums!=='soft'&&st%2===0){const n=ch[0]-12+(st%8===6?12:0);this.bass(this.hz(n),beat*.45,at)}
    if(s.drums==='soft'&&st%8===0)this.bass(this.hz(ch[0]-12),beat*1.8,at);
    if(s.arp&&(st%2===1||inten>.5)&&Math.random()<s.arp){const n=ch[[0,1,2,1][(st>>1)%4]]+12+(st>=8?12:0);this.lead(this.hz(n),beat*.25,at,.07+inten*.03)}
    if(st===0&&s.pad)for(const n of ch)this.pad(this.hz(n),beat*4,at,.045*s.pad)},
  bass(f,d,at){const t=AC.currentTime+at,o=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=f;fl.type='lowpass';fl.Q.value=6;
    fl.frequency.setValueAtTime(900,t);fl.frequency.exponentialRampToValueAtTime(160,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(fl).connect(g).connect(musBus);o.start(t);o.stop(t+d+.02)},
  lead(f,d,at,v){const t=AC.currentTime+at,o=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain();o.type='square';o.frequency.value=f;fl.type='lowpass';fl.frequency.value=2600;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(fl).connect(g);g.connect(musBus);g.connect(this.delay);o.start(t);o.stop(t+d+.02)},
  pad(f,d,at,v){const t=AC.currentTime+at,fl=AC.createBiquadFilter(),g=AC.createGain();fl.type='lowpass';fl.frequency.value=1100;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d*1.05);
    for(const det of[-9,9]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=det;o.connect(fl);o.start(t);o.stop(t+d*1.1)}fl.connect(g).connect(musBus)}};
function setMusicMuted(m){musicMuted=m;try{localStorage.setItem('balayyawar.music',m?'off':'on')}catch(e){}if(musBus)musBus.gain.setTargetAtTime(m?0:.32,AC.currentTime,.1)}

// ================= game simulation (2D logic, 3D look) =================
let game=null;
const other=f=>{const F=game.F;if(F.length===2)return F[f===F[0]?1:0];let b=null,bd=1e9;for(const o of F)if(o!==f&&o.state!=='ko'){const d=Math.abs(o.x-f.x)-((Math.sign(o.x-f.x)||f.dir)===f.dir?30:0);if(d<bd){bd=d;b=o}}return b||F.find(o=>o!==f)};
const foes=f=>game.F.filter(o=>o!==f&&o.state!=='ko').sort((p,q)=>Math.abs(p.x-f.x)-Math.abs(q.x-f.x));
const hurtBox=o=>o.state==='crouch'?{x:o.x,y:o.y-60*o.ch.scale,w:66*o.ch.scale,h:120*o.ch.scale}:{x:o.x,y:o.y-90*o.ch.scale,w:60*o.ch.scale,h:180*o.ch.scale};
const ov=(a,b)=>Math.abs(a.x-b.x)*2<a.w+b.w&&Math.abs(a.y-b.y)*2<a.h+b.h;
// how much damage each champion takes in 3-player free-for-all (1 = normal); tuned from 2,400-match simulations, 1v1 is unaffected
const FFA_TAKEN={pole:1.05,lucy:1.05,mayavi:0.95,jamuni:1.052,dt:0.98,bulwark:0.99,dhamaka:0.968,chris:0.93,ember:1.021,skein:0.919,viridia:1.0,kade:1.058,ravenna:1.054,kestrel:0.97,abra:0.945,brakka:0.886,volkar:0.97,mohan:0.975,onyx:1.071,thunraz:1.015};
function mkF(ch,x,dir,pi){return{guard:100,supLeft:0,airUsed:0,juggle:0,downT:0,ch,x,y:G,vx:0,vy:0,dir,pi,hp:ch.hp,chip:ch.hp,meter:0,state:'idle',mv:null,mt:0,stun:0,lock:0,cd:0,inv:0,t:0,combo:0,comboT:0,ground:true,flash:0,koT:0}}
async function newMatch(mode,picks,stage,diff){const no=++loadNo; // true once the match is on screen
  warmQ=[];setXray(null);clearCarnage();show('loading');clearShowcase();if(game)game.F?.forEach(f=>disposeAvatar(f.av));
  const avs=await Promise.all(picks.map(avatar));if(no!==loadNo){avs.forEach(disposeAvatar);return false}
  game=null;avs.forEach(a=>scene.add(a.wrap));useStage(stage);applyGfx(true);
  const ex=avs.flatMap(a=>[a.extra?.field,a.extra?.weapon,...(a.hero?.fly||[])]).filter(Boolean).map(o=>{if(!o.parent)scene.add(o);const v=o.visible;o.visible=true;return[o,v]});
  const linked=linkAhead([()=>{},...fightLooks(avs)]);setXray(null);finG.visible=false;for(const[o,v]of ex)o.visible=v;avs.forEach(a=>scene.remove(a.wrap));await linked;if(no!==loadNo){avs.forEach(disposeAvatar);return false}
  game={mode,picks,stage,diff,wins:picks.map(()=>0),round:1,t:0,proj:[],parts:[],meters:picks.map(()=>0),avs,cam:{x:0,y:1.3,z:9},rng:Math.random()*2**31|0};
  avs.forEach(a=>scene.add(a.wrap));useStage(stage);applyGfx(true);startRound();warmCarnage(avs);
  gfxCalibrate();Object.assign(perf,{sum:0,n:0,bad:0,sec:-1});game.vsT=(picks.length===2?VS_T:0)+picks.length*ENT_T;pressed.clear();show(null);Music.play(stage);return true}
const VS_T=150,ENT_T=130; // frames: the VS splash (1v1 only), then one entrance per champion; g.vsT counts all of it down
// whose entrance is playing and how far along it is (0..1); null during the VS splash and once the round starts
function entrance(g){const n=g.F.length*ENT_T;if(!(g.vsT>0)||g.phase!=='intro'||g.vsT>n)return null;const p=n-g.vsT;return{f:g.F[Math.floor(p/ENT_T)],k:p%ENT_T/ENT_T}}
const ENT_WALK=.42; // share of an entrance spent walking in; the rest is the pose
// display only: draws a champion walking in and posing, or waiting for their turn, without touching the fight state
function updEntrance(f,E,dt,t){const g=game,i=g.F.indexOf(f),cur=E?g.F.indexOf(E.f):-1;if(i<cur)return updAvatar(f,dt,t);
  const keep=[f.x,f.state,f.vx],k=i===cur?E.k:0,walk=Math.min(1,k/ENT_WALK);f.x-=f.dir*200*(1-walk);
  if(i===cur){f.state=walk<1?'walk':'win';f.vx=walk<1?f.dir*200/(ENT_T*ENT_WALK):0;f.turn=walk<1?0:.55} // turn: how far they face the viewer
  updAvatar(f,dt,t);[f.x,f.state,f.vx]=keep;f.turn=0}
function startRound(){const g=game;if(g.picks.length>2&&g.round===1)g.seatOff=Math.floor(rnd()*3); // who starts in the middle spot is drawn from the synced seed, so no player slot is favoured
  g.F=g.picks.length>2?[0,1,2].map(i=>{const seat=(i+g.seatOff+g.round-1)%3,x=[260,640,1020][seat];return mkF(g.picks[i],x,seat===2?-1:1,i)}):[mkF(g.picks[0],420,1,0),mkF(g.picks[1],860,-1,1)];g.F.forEach((f,i)=>{f.meter=g.meters[i];f.av=g.avs[i];if(f.av){f.av.wrap.rotation.y=f.dir*PI/2;f.av.prev={}}});
  Object.assign(g,{proj:[],phase:'intro',pt:0,timer:60,ft:0,shake:0,hitstop:0,cine:null,slow:0,endText:'',xrT:0,fk:-1,fv:-1})}

// ----- input
const keys=new Set,pressed=new Set;
// WASD moves (W jumps, S crouches), left arrow punch, right arrow kick, up arrow block, left Shift grab, Space super.
const SOLO={L:'KeyA',R:'KeyD',U:'KeyW',D:'KeyS',P:'ArrowLeft',K:'ArrowRight',G:'ShiftLeft',S:'Space',B:'ArrowUp'};
const MAP=[SOLO,
           {L:'ArrowLeft',R:'ArrowRight',U:'ArrowUp',D:'ArrowDown',P:['Numpad1','Comma'],K:['Numpad2','Period'],G:['Numpad3','Slash'],S:['Numpad0','ShiftRight']}];
addEventListener('pointerdown',()=>initAudio()); // a click also starts audio, so sounds are ready before the first fight
addEventListener('keydown',e=>{initAudio();if(e.target instanceof HTMLInputElement)return; // typing a room code is not gameplay
  if(e.code==='KeyM'&&!e.repeat)setMusicMuted(!musicMuted);if(!keys.has(e.code))pressed.add(e.code);keys.add(e.code);
  if(game&&!game.over&&/Arrow|Space|Slash|Shift/.test(e.code))e.preventDefault();if(e.code==='KeyN'&&!e.repeat&&master)master.gain.value=master.gain.value>0?0:.9;if(e.code==='Escape'&&$('moves').classList.contains('on')){show(movesBack);return} // Escape closes the moves list back to where it was opened
  if(e.code==='Escape'&&game&&!game.over&&game.F&&!game.net)setPause(!game.paused)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
function readInput(maps){const h=v=>maps.some(m=>[].concat(m[v]).some(k=>keys.has(k))),p=v=>maps.some(m=>[].concat(m[v]).some(k=>pressed.has(k)));
  return{L:h('L'),R:h('R'),U:h('U'),D:h('D'),P:p('P'),K:p('K'),G:p('G'),S:p('S'),B:h('B')}}

// ----- AI
const DIFF={easy:{turn:28,react:22,block:.2,agg:.35,ult:.3},normal:{turn:18,react:13,block:.5,agg:.55,ult:.6},hard:{turn:9,react:6,block:.82,agg:.75,ult:.9}};
function ai(f,o){const a=f.ai||(f.ai={t:0,inp:{}}),D=DIFF[game.diff],tw=o.x>f.x,fw=i=>tw?i.R=1:i.L=1,bk=i=>tw?i.L=1:i.R=1;
  if(f.state==='attack'&&f.hitDone&&(f.mv.chain||f.mv.kchain)&&Math.random()<D.agg*.3)return Math.random()<.6&&f.mv.chain?{P:1}:{K:1};
  if(f.state==='jump'&&Math.abs(o.x-f.x)<150&&Math.random()<D.agg*.08)return Math.random()<.5?{P:1}:{K:1};
  if(f.state==='grabbed')return Math.random()<D.block*.04?{G:1}:{};
  if(f.ground&&FREE.includes(f.state)&&(o.x-f.x)*f.dir<0){a.tn=(a.tn||0)+1;if(a.tn<D.turn+Math.random()*8)return{};a.tn=a.t=0;return tw?{R:1}:{L:1}}a.tn=0; // someone got behind: it takes a moment to notice and turn
  if(f.state==='jump'&&!f.djump&&f.vy>2&&Math.random()<D.agg*.012)return tw?{U:1,R:1}:{U:1,L:1};
  if(f.lock>0){a.t=Math.min(a.t,1);return{}} // decide afresh the moment blockstun ends, so openings get punished
  if(--a.t>0){const r={...a.inp};a.inp.P=a.inp.K=a.inp.G=a.inp.S=a.inp.U=false;return r}
  a.t=D.react+(Math.random()*D.react|0);const d=Math.abs(o.x-f.x),i={},rnd=Math.random();
  const near=game.proj.find(p=>p.o===o&&p.delay<=0&&Math.abs(p.x-f.x)<300);
  const threat=(o.state==='attack'&&d<220)||near;
  const opening=o.state==='attack'&&!o.mv?.fdash&&(o.hitBlk||!o.hitDone)&&o.ground&&o.mt>=o.mv.s+(o.mv.a||0)&&d<f.ch.mv.light.reach*f.ch.scale*1.15; // the attacker is recovering from a blocked or missed attack: punish it
  const jumpIn=!o.ground&&(o.state==='jump'||(o.state==='attack'&&o.mv?.air))&&d<190&&Math.sign(o.vx||0)!==(tw?-1:1)*-1;
  if(f.ground&&game.proj.some(p=>p.o===o&&p.kind==='quake'&&p.delay<12)&&Math.random()<D.block)i.U=1;
  else if(f.ground&&opening&&Math.random()<D.block){i.P=1;if(Math.random()<.35)i.D=1}
  else if(f.ground&&o.ground&&(o.spam||0)>=2&&d<160&&Math.random()<D.block){i.B=1;if(o.mv?.low)i.D=1} // a spammer gets blocked and punished, not walked into
  else if(f.ground&&o.state==='walk'&&Math.sign(o.vx)===(f.x>o.x?1:-1)&&d<f.ch.mv.light.reach*f.ch.scale*1.3&&Math.random()<D.block*.8)i.P=1; // check someone walking in with a quick jab
  else if(f.ground&&jumpIn&&Math.random()<D.block){if(d<130&&Math.random()<.55){i.D=1;i.P=1}else i.B=1} // anti-air: uppercut a close jump-in, otherwise block it
  else if(f.meter>=100&&rnd<D.ult)i.S=1;
  else if(o.state==='block'&&f.ground&&d<140&&rnd<D.agg*.55){if(d<140*f.ch.scale&&rnd<D.agg*.35)i.G=1;else{i.X=1;a.inp={};a.tn=99;a.t=0;return i}} // open a guard up: throw them, or dash through and hit their back
  else if(threat&&Math.random()<D.block){if(near&&d>240&&near.kind!=='bolt'&&near.kind!=='fire'&&Math.random()<.6)i.U=1; // jump a projectile only from far away; up close, block it
    else{i.B=1;if(o.mv?.low)i.D=1}} // block; crouch-block a crouching attack
  else if(d>260){if(f.cd<=0&&rnd<.3){fw(i);i.P=1}else{fw(i);if(rnd>.93)i.U=1}}
  else if(d>f.ch.mv.heavy.reach*f.ch.scale*.95){fw(i);if(rnd<.08)i.U=1;else if(rnd<.2&&f.cd<=0)i.P=1}
  else{if(rnd<D.agg*.45)i.P=1;else if(rnd<D.agg*.58){i.D=1;i.K=1}else if(rnd<D.agg*.7)i.K=1;else if(rnd<D.agg*.8){i.D=1;i.P=1}
    else if(rnd<D.agg*.88&&d<140*f.ch.scale)i.G=1;else if(rnd<D.agg){fw(i);i.K=1}else if(rnd<D.agg+.15)bk(i);else{bk(i);if(rnd>.97){a.inp=i;return{...i}}}}
  a.inp=i;return{...i}}

// ----- fighter logic
function startMv(f,k){f.mvId=(f.mvId||0)+1;if(k!=='fdash'&&k!=='roll'){const fam=k.startsWith('light')?'light':k;if(fam===f.lastMv)f.spam=Math.min(8,(f.spam||0)+1);else{f.spam=0;f.lastMv=fam}} /* the same move again and again goes stale */if(k==='air'||k==='stomp')f.airUsed=1;f.state='attack';f.mv=f.ch.mv[k];f.mt=0;f.hitDone=false;f.hitBlk=0;f.buf=null;if(f.mv.lunge&&f.ground)f.vx=f.dir*f.mv.lunge;if(k==='special')f.cd=100;if(f.ground)f.vx*=.3}
function startUlt(f){for(const e of foes(f))e.open=(f.x-e.x)*e.dir<0; // whether a guard held now faces this super
  f.dir=Math.sign(other(f).x-f.x)||f.dir;f.meter=0;f.state='ult';f.mt=0;f.vx=0;f.inv=150;game.cine={f,t:80};Music.intensity=1} // a recorded line plays on its own
const FREE=['idle','walk','block','jump','crouch'],GRAB_HOLD=10,THROW_AT=26,THROW_END=42;
function breakThrow(a,b){const d=Math.sign(b.x-a.x)||a.dir,x=(a.x+b.x)/2,y=G-130;a.dir=d;b.dir=-d;for(const f of[a,b]){f.state='idle';f.mv=null;f.lock=16;f.vx=-f.dir*11;f.vy=0;f.y=G}
  sfx('block',{x});burst(x,y,'#ffffff',16);game.shake=8;addPart({x,y:y-60,vx:0,vy:-.8,life:46,max:46,c:'#ffffff',txt:'THROW BREAK',type:'text'})}
function grab(f,o){if(o.inv>0||o.state==='ko')return;if(o.state==='attack'&&o.mv.throwIt&&o.mt<=o.mv.s+o.mv.a)return breakThrow(f,o); // both grabbed at once
  f.state='throw';f.mv=null;f.mt=0;f.vx=0;f.thrV=o.pi;f.thrD=f.dir;f.thrX=Math.abs(o.x-f.x);o.state='grabbed';o.mv=null;o.buf=null;o.lock=0;o.vx=o.vy=0;o.thrA=f.pi;o.dir=-f.dir;game.hitstop=3;sfx('block',{x:o.x})}
// hold, lift overhead, hurl: guarding does nothing against it
function updThrow(f){const v=game.F[f.thrV],t=++f.mt,s=f.ch.scale;f.vx=0;if(t>THROW_AT){if(t>=THROW_END)f.state='idle';return}
  if(v.state!=='grabbed'){f.state='idle';return}
  const q=cl((t-GRAB_HOLD)/(THROW_AT-GRAB_HOLD),0,1),e=q*q*(3-2*q);f.inv=v.inv=2;if(f.thrBack&&q>=.5)f.dir=-f.thrD;
  v.x=cl(f.x+f.thrD*s*lerp(lerp(f.thrX/s,56,Math.min(1,t/6)),f.thrBack?-20:20,e),45,W-45);v.y=G-100*s*e;v.vx=v.vy=0;v.dir=-f.dir;if(t===GRAB_HOLD+2)sfx('whoosh',{heavy:1});
  if(t===THROW_AT){v.inv=0;v.ground=false;v.state='hurt';v.stun=20;const m=f.ch.mv.throw;if(game.phase==='fight')hit(f,v,m.dmg,m.kb,m.stun,v.x,v.y-60,1,m)}}
function control(f,o,i){
  if(i.P&&i.K){i.G=true;i.P=i.K=false} // J+K together is a grab
  const tapU=i.U&&!f.prevU;f.prevU=!!i.U;
  if(f.state==='grabbed'){const a=game.F[f.thrA];if(i.G&&a.state==='throw'&&a.mt<=GRAB_HOLD)breakThrow(a,f);return} // grab back in time to break the throw
  // nobody turns by themselves: with the opponent behind you, press towards them to face them
  if(FREE.includes(f.state)||(f.state==='attack'&&f.mv.fdash&&f.mt>=7&&(i.P||i.K||i.G))){const tw=Math.sign(o.x-f.x);if(tw&&tw!==f.dir&&(tw>0?i.R&&!i.L:i.L&&!i.R))f.dir=tw}
  const fwd=f.dir>0?i.R:i.L,back=f.dir>0?i.L:i.R;
  const tapBack=back&&!f.prevBack,tapFwd=fwd&&!f.prevFwd;f.prevBack=back;f.prevFwd=fwd;
  if(f.state==='attack'){const m=f.mv;
    if(m.fdash&&f.mt>=7&&(i.P||i.K||i.G)){if(i.G)f.thrBack=0;return startMv(f,i.G?'throw':i.K?(i.D?'sweep':'heavy'):'light')} // attack straight out of a dash
    if(i.P)f.buf={k:'P',t:12};else if(i.K)f.buf={k:'K',t:12,mv:i.D?'sweep':fwd?'heavy':'fheavy'};else if(i.G)f.buf={k:'G',t:12};
    if(f.buf&&--f.buf.t<0)f.buf=null;
    if(f.hitDone&&!f.hitBlk&&f.buf&&f.mt>=m.s+m.a-1&&f.ground){const b=f.buf; // cancel a landed hit into the next move of the combo
      if(b.k==='P'&&m.chain)return startMv(f,m.chain);
      if(b.k==='K'&&m.kchain)return startMv(f,m.kchain);
      if(b.k==='K'&&!m.heavyish)return startMv(f,b.mv)}
    return}
  if(!FREE.includes(f.state))return;
  if(i.S&&f.meter>=100&&f.ground)return startUlt(f);
  if(!f.ground){if(f.airUsed)return;if(tapU&&!f.djump){f.djump=1;f.vy=-f.ch.jump*.88;f.vx=((i.R?1:0)-(i.L?1:0))*f.ch.spd;sfx('jump');burst(f.x,f.y,f.ch.accent,10);return} // one more jump in mid-air, in any direction
    if(i.P)return startMv(f,'air');if(i.K)return startMv(f,'stomp')} // one air attack per jump
  else{
    if(i.G){f.thrBack=back?1:0;return startMv(f,'throw')} // hold back to throw them behind you
    if(i.P){if(fwd&&f.cd<=0&&!game.proj.some(p=>p.o===f&&!p.unb))return startMv(f,'special');return startMv(f,i.D?'bheavy':'light')}
    if(i.K)return startMv(f,i.D?'sweep':fwd?'heavy':'fheavy')}
  const mx=(i.R?1:0)-(i.L?1:0);
  if(!f.ground){f.vx=lerp(f.vx,mx*f.ch.spd,.08);return}
  if(tapFwd||i.X){if((i.X||f.t-(f.fwdT??-99)<14)&&f.t-(f.dashT??-99)>45){const gap=(o.x-f.x)*f.dir;f.pass=gap>0&&gap<150&&o.ground?1:0;f.fwdT=-99;f.dashT=f.t;startMv(f,'fdash');sfx('whoosh',{heavy:1});dust(f.x);return}f.fwdT=f.t}
  if(tapBack){if(f.t-(f.backT??-99)<14){f.backT=-99;startMv(f,'roll');sfx('roll',{x:f.x});return}f.backT=f.t}
  if(i.B){f.state='block';f.vx=0;f.lowGuard=!!i.D;return} // W blocks everything: high, low, jump-ins and supers
  if(i.U){f.vy=-f.ch.jump;f.vx=mx*f.ch.spd;f.ground=false;f.state='jump';sfx('jump');return}
  if(i.D){f.state='crouch';f.vx=0;f.lowGuard=false;return}
  f.vx=mx*f.ch.spd;f.state=mx?'walk':'idle'}
function special(f,o,m){const c=f.ch,s=c.scale,d=f.dir,y=f.y-128*s;
  switch(c.special){
  case'bolt':proj(f,{kind:'bolt',x:f.x+d*70,y,vx:d*17,w:90,h:26,dmg:80,kb:9,stun:22,life:90});sfx('zap',{x:f.x});break;
  case'fireball':proj(f,{kind:'fire',x:f.x+d*60,y,vx:d*13,w:52,h:52,dmg:86,kb:8,stun:22,life:120});sfx('fire',{x:f.x});break;
  case'shock':proj(f,{kind:'shock',x:f.x+d*70,y:G-30,vx:d*11,w:60,h:60,dmg:82,kb:8,stun:28,life:90});game.shake=8;sfx('boom',{x:f.x});break;
  case'seconds':for(let i=0;i<3;i++)proj(f,{kind:'second',x:f.x+d*60,y:y+i*16-8,vx:d*23,w:60,h:20,dmg:i<2?22:28,kb:i<2?2:9,stun:20,life:70,delay:i*5,dir:d});sfx('steel',{x:f.x});sfx('whoosh',{});break;
  case'beacon':proj(f,{kind:'pulse',x:f.x+d*70,y:y+10,vx:d*23,w:80,h:40,dmg:79,kb:10,stun:22,life:62});sfx('zap',{x:f.x});flashLight(f.x+d*60,y,c.accent,14);break;
  case'chakri':proj(f,{kind:'chakri',x:f.x+d*70,y:G-30,vx:d*12,w:74,h:60,dmg:80,kb:8,stun:26,life:90,dir:d});sfx('fire',{x:f.x});sfx('whoosh',{});break;
  case'daggers':for(const k of[-1,0,1])proj(f,{kind:'dagger',x:f.x+d*40,y:f.y-118*s+k*6,vx:d*17,vy:k*2.3,w:46,h:26,life:46,dmg:23,kb:3,stun:14,dir:d});sfx('whoosh',{heavy:1});sfx('shadow',{x:f.x});break;
  case'micro':for(const k of[0,1])proj(f,{kind:'missile',x:f.x-d*10,y:f.y-150*s,vx:d*6,vy:-7-k*3,home:1,spd:15,w:40,h:40,delay:k*6,life:110,dmg:36,kb:6,stun:22});sfx('whoosh',{heavy:1});break;
  case'charge':sfx('steel',{x:f.x});break;
  case'hammer':proj(f,{kind:'hammer',x:f.x+d*60,y,vx:d*20,dec:.7,vmax:20,w:58,h:58,dmg:56,kb:7,stun:24,life:80,pierce:1,dir:d});sfx('whoosh',{heavy:1});sfx('zap',{x:f.x});break;
  case'shield':proj(f,{kind:'shield',x:f.x+d*60,y:y+15,vx:d*18,dec:.65,vmax:18,w:62,h:62,dmg:41,kb:6,stun:26,life:95,pierce:1,dir:d});sfx('steel',{x:f.x});break;
  case'pandaroll':proj(f,{kind:'panda',x:f.x+d*50,y:G-45,vx:d*12,w:70,h:80,dmg:74,kb:9,stun:24,life:90,dir:d});sfx('whoosh',{heavy:1});break;
  case'eyeshot':proj(f,{kind:'ray',x:f.x+d*62,y:f.y-140*s,vx:d*25,w:86,h:24,dmg:64,kb:8,stun:22,life:58,dir:d});sfx('zap',{x:f.x});break;
  case'webshot':proj(f,{kind:'web',wi:6,x:f.x+d*60,y:y-8,vx:d*22,w:56,h:34,dmg:68,kb:5,stun:26,life:60,dir:d});break;
  case'clawshot':proj(f,{kind:'claw',x:f.x+d*50,y:f.y-150*s,vx:d*19,w:60,h:30,dmg:72,kb:8,stun:22,life:70,dir:d});sfx('whoosh',{heavy:1});sfx('steel',{x:f.x});break;
  case'repulsor':proj(f,{kind:'pulse',x:f.x+d*70,y:y+10,vx:d*24,w:80,h:40,dmg:72,kb:11,stun:22,life:60});sfx('zap',{x:f.x});break;
  case'silk':proj(f,{kind:'silk',x:f.x+d*60,y:y+10,vx:d*21,w:46,h:40,dmg:40,kb:0,stun:32,life:32,pull:1,dir:d});sfx('whoosh',{});break;
  case'lift':proj(f,{kind:'hex',x:f.x+d*60,y,vx:d*11,w:60,h:60,dmg:72,kb:2,stun:34,launch:15,life:110});sfx('shadow',{x:f.x});sfx('zap',{x:f.x});break;
  case'blink':{sfx('shadow',{x:f.x});burst(f.x,f.y-90*s,c.accent,18);let side=Math.sign(o.x-f.x)||1;
    if(game.F.length>2){const rest=foes(f).filter(q=>q!==o),gap=x=>Math.min(...rest.map(q=>Math.abs(q.x-x)));if(gap(cl(o.x-side*90,45,W-45))>gap(cl(o.x+side*90,45,W-45)))side=-side} // in free-for-all, land on the side away from the third fighter instead of between two enemies
    f.x=cl(o.x+side*90,45,W-45);if(Math.abs(f.x-o.x)<60)f.x=cl(o.x-side*90,45,W-45);f.dir=o.x>f.x?1:-1;burst(f.x,f.y-90*s,c.accent,18);break}}}
function updMove(f,o){const m=f.mv,t=++f.mt,s=f.ch.scale;
  if(t===m.s){if(!m.roll)sfx('whoosh',{heavy:m.heavyish});if(f.ch.echo)sfx('drum',{x:f.x});if(m.sp)special(f,o,m)}
  if(m.dash&&t>=m.s&&t<m.s+m.a){f.vx=f.dir*19;if(t%2)addPart({x:f.x,y:f.y-90*s,vx:0,vy:0,life:10,max:10,c:f.ch.accent,sz:50,type:'ghost'})}
  if(m.roll){if(t<18){f.vx=-f.dir*9;f.inv=Math.max(f.inv,2)}}
  if(m.fdash&&t<12){f.vx=f.dir*15;if(f.pass){const room=((f.dir>0?W-45:45)-o.x)*f.dir;if(room<80)o.x-=f.dir*8} // against a wall, slip in behind them
    if(t%3===0)addPart({x:f.x,y:f.y-90*s,vx:0,vy:0,life:10,max:10,c:f.ch.accent,sz:50,type:'ghost'})}
  if(m.dive&&t>=m.s){f.vy=Math.max(f.vy,13);f.vx=f.dir*6}
  if(m.leap){if(t===m.s){f.vy=-15;f.vx=f.dir*10;f.ground=false;f.y-=1;f.leapHit=0}else if(t>m.s+3&&f.ground&&!f.leapHit){f.leapHit=1;proj(f,{kind:'slam',x:f.x+f.dir*30,y:G-45,w:170,h:110,life:8,dmg:74,kb:10,stun:28,kd:1});dust(f.x)}}
  if(m.dmg&&!f.hitDone&&t>=m.s&&t<m.s+m.a){const box={x:f.x+f.dir*(18+m.reach/2)*s,y:f.y-(HY[m.pose]??125)*s,w:m.reach*s,h:70*s};
    for(const o of(game.F.length>2?foes(f):[other(f)])){if(m.throwIt&&(o.y<G-20||o.state==='down'))continue;if(ov(box,hurtBox(o))){f.hitDone=true;if(m.throwIt){grab(f,o);return}if(hit(f,o,m.dmg,m.kb,m.stun,o.x-f.dir*20,box.y,m.unb,m)&&f.ch.echo)proj(f,{kind:'echohit',x:o.x,y:box.y,w:110,h:220,delay:9,life:2,dmg:Math.round(m.dmg*.2),kb:2,stun:9});break}}}
  if(t>=m.s+m.a+m.r){f.state=f.ground?'idle':'jump';f.mv=null;if(f.hitBlk&&f.ground)f.lock=Math.max(f.lock||0,4)}} // minus on block: a blocked attack leaves you open for a moment
function hit(a,d,dmg,kb,stun,x,y,unb,m={}){const g=game,sup=a.state==='ult'||g.proj.some(p=>p.ult&&p.o===a);if(d.state==='ko'||d.inv>(sup?999:0))return false; // lying down or just getting up is no escape from a super
  const m0=[a.meter,d.meter]; // hits from a super never change either super meter
  if(a.ch.rage&&!sup)dmg=Math.round(dmg*(1+.25*(1-Math.max(0,a.hp)/a.ch.hp))); // Brakka hits harder the more hurt he is
  const guard=d.state==='block'&&(d.lowGuard?!m.air:!m.low),behind=sup?d.open:(a.x-d.x)*d.dir<0&&!(a.ch.special==='blink'&&(m.sp||!m.key)),blk=guard&&!behind; // a guard only covers the front (a teleport strike can still be guarded: it gives no time to turn)
  if(guard&&behind)addPart({x,y:y-90,vx:0,vy:-.8,life:46,max:46,c:'#ffd24a',txt:'FROM BEHIND',type:'text'}); // standing block: everything but crouching attacks; crouch-block (down + block): crouching and ground attacks, but not jump-ins
  if(!sup&&a.spam>1)dmg=Math.max(1,Math.round(dmg*Math.max(.5,1-.1*(a.spam-1)))); // stale-move scaling: spamming one move weakens it (as in Smash)
  if(g.F.length>2&&!sup)dmg=Math.round(dmg*(FFA_TAKEN[d.ch.id]||1)); // free-for-all only: area supers shine with two targets, so damage taken is evened out per champion
  if(blk){const spc=sup||m.sp||!m.key; // supers, specials and projectiles chip harder than normal attacks (as in MK and SF)
    d.hp-=Math.max(1,Math.round(dmg*(sup?.2:spc?.12:.05)));d.lock=10;d.vx=-d.dir*kb*.6;if(a.state==='attack'){a.hitBlk=1;if(a.ground&&!sup)a.vx=(Math.sign(a.x-d.x)||1)*4}burst(x,y,'#8fc4ff',9);flashLight(x,y,'#8fc4ff',3.5);puff(wx(x),wy(y),.3,'#b8c4d0',.45,.3,.22);sfx('block',{x});g.hitstop=3;
    a.meter=Math.min(100,a.meter+dmg*.05); // pressure is rewarded a little; blocking itself builds no meter
    d.guardT=90;d.guard=(d.guard??100)-(sup?dmg*.25:!m.key&&dmg<30?7:20+dmg*.07); // five blocked hits break a guard, four if they are heavy; the small parts of a split projectile count less, and a guard still lasts through a super
    if(d.guard<=0){d.guard=100;d.state='hurt';d.stun=48;d.mv=null;d.hurtId=(d.hurtId||0)+1;d.hurtClip='Hit_Head';d.vx=(Math.sign(d.x-a.x)||1)*3;d.flash=10;g.hitstop=8;g.shake=12; // guard break: open for a punish
      sfx('hhit',{x});burst(x,y,'#9fd8ff',24);addPart({x,y:y-60,vx:0,vy:-.8,life:50,max:50,c:'#9fd8ff',txt:'GUARD BREAK',type:'text'})}}
  else{const held=d.state==='hurt'||d.state==='down'||!d.ground;d.cHits=held?(d.cHits||0)+1:1; // hits landed while still reeling from the last one
    const ck=sup?0:Math.max(0,d.cHits-2);if(ck){dmg=Math.max(1,Math.round(dmg*Math.max(.4,1-.1*ck)));stun=Math.round(stun*Math.max(.45,1-.15*ck));kb+=ck*1.5} // combo scaling: long strings lose damage and hitstun, so a mashed jab loop runs out
    d.hp-=dmg;d.state='hurt';d.hurtId=(d.hurtId||0)+1;d.hurtClip=dmg>=60?'Hit_Head':'Hit_Chest';d.mv=null;d.stun=stun;d.vx=(Math.sign(d.x-a.x)||1)*kb;if(!m.mid&&(dmg>=70||!d.ground))d.vy=-7;d.flash=6;d.ai&&(d.ai.t=0);
    if(!m.mid&&!d.ground&&++d.juggle>3)m={...m,kd:1};              // juggles end in a knockdown
    if(m.launch)d.vy=-m.launch;
    if(m.throwIt){d.ground=false;d.vy=-6;d.vx=a.dir*9;g.shake=14}
    if(m.kd){d.state='down';d.downT=56;d.downId=(d.downId||0)+1;d.vy=Math.min(d.vy,-6)}
    if(m.name&&!quiet)Object.assign(hudFx[a.pi]||={},{mv:m.name.toUpperCase(),mvT:54});
    a.combo++;a.comboT=70;burst(x,y,a.ch.accent,3+dmg/12);impact(x,y,Math.sign(d.x-a.x)||1,Math.min(2,.5+dmg/90),a.ch.accent);flashLight(x,y,a.ch.accent,4+dmg/14);
    {const bd=Math.sign(d.x-a.x)||1;blood(x+bd*8,y,bd,Math.min(1.7,.7+dmg/110),Math.min(150,20+dmg*.9|0));if(dmg>=45)sfx('wet',{x});if(dmg>=60)shockAt(x,y,Math.min(1.1,.25+dmg/190));if(dmg>=95){sfx('sub');lensBlood(3);nova(x,y,a.ch.accent,.3+dmg/500,.2)}if(dmg>=110&&d.y>G-140)breakGround(d.x,Math.min(1.5,dmg/130),a.ch.accent)}
    sfx(dmg>=70?'hhit':'hit',{x});if(a.combo===5)voice('combo');if(dmg>=70){g.flashV=.07;g.punch=.45}g.hitstop=dmg>=60?Math.min(13,6+dmg/16|0):3+dmg/14|0;g.shake=Math.min(18,dmg/6);a.meter=Math.min(100,a.meter+dmg*.14);d.meter=Math.min(100,d.meter+dmg*.09)}
  if(sup){a.meter=m0[0];d.meter=m0[1]}
  if(d.hp<=0){d.hp=0;ko(d,a)}return true}
function ko(d,a){const g=game;d.state='ko';d.koT=0;d.vy=-11;d.vx=(Math.sign(d.x-a.x)||1)*9;d.ground=false;sfx('ko',{x:d.x});
  const alive=g.F.filter(f=>f.state!=='ko');if(g.F.length>2&&alive.length>1){g.slow=40;g.shake=18;addPart({x:d.x,y:d.y-170,vx:0,vy:-.6,life:80,max:80,c:'#ff5a4a',txt:'ELIMINATED',type:'text'});return}
  const w=g.F.length>2?(alive[0]||a):a;g.proj=[];g.phase='end';g.pt=0;g.slow=90;g.win=w.pi;g.wins[w.pi]++;g.endText='K.O.';
  if(g.wins[w.pi]>=2){g.phase='finish';g.slow=60;g.fv=d.pi;g.endText='';d.state='hurt';d.stun=50;d.hurtClip='Hit_Head';d.vy=-6;d.vx*=.5;d.inv=1e6}} // match won: they stay up just long enough to be finished
function timeUp(){const g=game,r=g.F.map(f=>f.state==='ko'?-1:f.hp/f.ch.hp),mx=Math.max(...r);g.phase='end';g.pt=0;g.endText='TIME';voice('time');g.win=r.filter(v=>v===mx).length>1?-1:r.indexOf(mx);if(g.win>=0)g.wins[g.win]++}
function upd(f,o){if(f.fz)return; // left as a finisher placed them
  f.t++;if(f.spam>0&&f.t%40===0)f.spam--; // a stale move freshens up when you mix things up or pause
  if(f.guardT>0)f.guardT--;else if(f.state!=='block'&&f.lock<=0)f.guard=Math.min(100,(f.guard??100)+.3); // the guard recovers only while you are not blocking, and not until 1.5 s after the last blocked hit
  if(f.landT>0)f.landT--;if(f.catchT>0)f.catchT--;if(f.cd>0)f.cd--;if(f.inv>0)f.inv--;if(f.comboT>0&&--f.comboT===0)f.combo=0;
  if(f.state==='grabbed'){if(game.F[f.thrA].state!=='throw')f.state='idle';else return} // the thrower moves them
  if(f.state==='attack')updMove(f,o);
  else if(f.state==='throw')updThrow(f);
  else if(f.state==='hurt'){if(--f.stun<=0&&f.ground){f.state='idle';o.combo=0;f.juggle=0}}
  else if(f.state==='down'){if(f.ground){f.inv=Math.max(f.inv,2);if(--f.downT<=0){f.state='idle';f.inv=18;o.combo=0;f.juggle=0}}}
  else if(f.state==='ult'&&f.ch.ult==='smash'&&!game.cine){++f.mt; // Ground Breaker: up, over, and down with both fists
    if(!f.smashT){if(f.vy>0)f.vy+=1.1;if(f.mt>3&&f.y>=G-2&&f.vy>=0){f.smashT=1;f.vx=0;const x=f.x+f.dir*40,g=game;
        proj(f,{kind:'slam',x,y:G-60,w:300,h:170,life:8,dmg:130,kb:15,stun:44,unb:1,kd:1,ult:1});
        for(const sd of[-1,1])proj(f,{kind:'shock',x:x+sd*90,y:G-30,vx:sd*13,w:70,h:70,dmg:0,kb:8,stun:30,life:55,unb:1,ult:1});
        g.shake=34;g.flashV=.4;g.punch=.5;burst(x,G,f.ch.accent,34);breakGround(x,2,f.ch.accent);shockAt(x,G-20,1.3);sfx('sub');for(let i=0;i<26;i++)addPart({x:x+R(-120,120),y:G,vx:R(-7,7),vy:R(-16,-6),g:.7,life:44,max:44,c:'#5a4a3a',sz:R(6,14),type:'rock'});
        flashLight(x,G-80,f.ch.accent,40);sfx('boom',{x});sfx('hhit',{x});sfx('boom',{x})}}
    else if(++f.smashT>34){f.state='idle';f.smashT=0}}
  else if(f.state==='ult'){++f.mt;if(FLOAT[f.ch.ult]){const ty=G-FLOAT[f.ch.ult]+Math.sin(f.mt*.12)*8;f.vy=(ty-f.y)*.12-.9;if(f.mt%4===0)addPart({x:f.x+R(-30,30),y:f.y+R(-10,10),vx:R(-.5,.5),vy:R(1,3),life:26,max:26,c:f.ch.accent,sz:R(3,6),type:'dot',add:1});if(f.mt>100){f.state='jump';f.vy=1}}else if(f.mt>(f.ch.ult==='claws'?72:f.ch.ult==='pandas'?66:f.ch.ult==='webs'?78:f.ch.ult==='eyebeam'||f.ch.ult==='fingers'?80:45)&&!(f.ch.ult==='discshot'&&(game.proj.some(p=>p.o===f&&p.kind==='disc')||f.catchT>0)))f.state='idle'}
  else if(f.state==='ko'&&f.ground)f.koT++;
  f.vy+=.9;f.x+=f.vx;f.y+=f.vy;
  if(f.y>=G){if(!f.ground&&f.vy>5){dust(f.x);sfx('land',{x:f.x});f.landT=10;f.landId=(f.landId||0)+1}f.y=G;f.vy=0;f.ground=true;if(f.state==='jump'||(f.state==='attack'&&f.mv.air)){if(f.mv?.dive){game.shake=8;breakGround(f.x,.55,f.ch.accent);burst(f.x,G,f.ch.accent,10)}f.lock=Math.max(f.lock||0,f.airUsed?11:3);f.state='idle';f.mv=null}f.airUsed=f.djump=0} // landing recovery: a jump-in can be punished if it is blocked or whiffedelse f.ground=false;
  if(!(f.state==='walk'||f.state==='jump'||f.state==='block'))f.vx*=f.ground?.82:.98;
  f.x=cl(f.x,45,W-45)}

// ----- bone breaks and finishers (fight state: every number here is saved with the match, so online play stays in step)
// bone breaks are shown only inside a finisher
function xray(d,a,b){const g=game;g.xrT=XR_T;g.xrV=d.pi;g.xrA=a.pi;g.xrB=b;g.hitstop=0;g.ultEnd=(g.ultEnd||0)+XR_T;sfx('whoosh',{heavy:1});sfx('sub')}
function xrSnap(g){const v=g.F[g.xrV],a=g.F[g.xrA],y=v.y-XR_H[g.xrB]*v.ch.scale,d=Math.sign(v.x-a.x)||1;g.shake=16;sfx('bone',{x:v.x});sfx('wet',{x:v.x});sfx('boom',{x:v.x});blood(v.x,y,d,1.1,46);for(let i=0;i<9;i++)if(!quiet)chunk(wx(v.x),wy(y),.1,R(-2,2)+d,R(0,3),R(-1,2),R(.006,.018),'#e8dcc0');shockAt(v.x,y,.9);lensBlood(4)}
// The match is won: the loser sways on their feet and the winner chooses one of their own three endings.
// Three endings for every champion: [punch, kick, grab]. Times are frames, distances sim pixels from where the loser stands (+x: away from the winner, y: up).
// t title · n length · g gap · e how the body ends · a winner [time, x, y, move or pose; a move lands at its time] · v loser [time, x, y, turns, state, height, size]
// h hits [time, height, power, bone shown breaking] · p props · fx effects [time, kind, x, y, power, colour] · tn body turns to [from, to, look] · sk skeleton shows [from, to, flicker] · hv/ha loser/winner hidden · c camera [distance, height, yaw from, yaw to]
const FIN={
volkar:[
 {t:'SKEWERED',n:96,e:'drop',a:[[16,-82,0,'heavy'],[34,-70,0,'raise']],v:[[0,0,0,0,'daze'],[16,0,0,0,'held'],[34,-10,90,.03],[84,-10,96,.05],[96,10,0,.1]],h:[[16,115,1.3,1]],p:[{k:'glaive',t:[14,90],f:[-60,110],o:[-10,120],d:4,on:'v',r:-.25},{k:'bolt',t:[50,82],n:3,st:4,f:[-10,900],o:'v',L:1,s:.5}],sk:[50,82,1],fx:[[50,'zap',0,120],[62,'zap',0,120],[74,'zap',0,120,2]]},
 {t:'NAILED DOWN BY THUNDER',n:92,e:'pin',a:[[14,-82,0,'fheavy'],[36,-150,0,'raise'],[54,-150,0,'slam']],v:[[0,0,0,0,'daze'],[14,0,0,0,'held'],[32,30,150,.2],[46,40,0,.25],[92,40,0,.25]],h:[[14,120,1],[56,40,1],[63,40,1],[70,40,1.5,2]],p:[{k:'glaive',t:[48,999],n:3,st:7,f:[-60,800],o:[-60,60],d:8,dx:90,r:.5,e:'in',s:1.15},{k:'bolt',t:[56,74],n:3,st:5,f:[40,900],o:[40,40],L:1,s:.5}],fx:[[56,'gr',-10,0,1],[63,'gr',40,0,1],[70,'gr',90,0,1.5]]},
 {t:'JUDGMENT OF THE STORM',n:104,g:230,e:'ash',a:[[0,-230,0,'raise'],[90,-230,0,'slam']],v:[[0,0,0,0,'daze'],[26,0,0,0,'held'],[90,0,60,0]],p:[{k:'bolt',t:[26,40],n:2,st:3,f:[-120,900],o:'v',L:1,s:.7},{k:'bolt',t:[50,64],n:3,st:3,f:[120,900],o:'v',L:1,s:.8},{k:'bolt',t:[80,104],n:7,st:1,f:[-300,900],dx:100,o:'v',L:1,s:1}],sk:[26,104,1],fx:[[26,'zap',0,100,2],[50,'zap',0,100,2],[80,'zap',0,100,3],[80,'gr',0,0,2],[96,'nova',0,100,2.6]]}],
kade:[
 {t:'CUT TO PIECES',n:84,e:'gib',a:[[12,-82,0,'light'],[24,-78,0,'light2'],[36,-76,0,'heavy'],[50,120,0,'heavy'],[70,150,0,'idle']],v:[[0,0,0,0,'hurt'],[84,0,0,0]],h:[[12,140,.8],[24,90,.8],[36,120,1],[50,110,1.2]],p:[{k:'slash',t:[12,84],n:1,f:[0,140],r:.1,s:1.5},{k:'slash',t:[24,84],f:[0,90],r:-.14,s:1.5},{k:'slash',t:[36,84],f:[0,120],r:.3,s:1.7},{k:'slash',t:[50,84],n:3,st:4,f:[0,60],dy:45,r:.02,s:1.8}],fx:[[12,'zap',0,140],[24,'zap',0,90],[36,'zap',0,120],[50,'zap',0,100,2]]},
 {t:'ORBITAL DROP',n:98,e:'ash',a:[[14,-82,0,'bheavy'],[40,-120,0,'raise']],v:[[0,0,0,0,'daze'],[14,0,0,0,'held'],[44,30,280,.4],[98,30,290,1]],h:[[14,150,1.2]],p:[{k:'ring',t:[36,96],n:3,st:4,f:[30,560],o:[30,330],dy:60,hz:1,s:.9,w:1},{k:'beam',t:[62,99],f:[30,1100],o:[30,-10],L:1,s:.16,s1:.36}],sk:[66,99,0],fx:[[62,'zap',30,280,3],[64,'gr',30,0,2],[84,'nova',30,290,2]],c:[1.35,.6]},
 {t:'PHASED THROUGH',n:96,g:200,e:'drop',a:[[0,-200,0,'fdash'],[12,190,0,'fdash'],[26,190,0,'idle'],[32,190,0,'fdash'],[42,-190,0,'fdash'],[54,-190,0],[66,150,0,'corePress']],v:[[0,0,0,0,'hurt'],[70,0,0,0,'daze'],[96,0,0,.02]],h:[[8,120,.9],[38,100,.9],[62,125,1.3,1]],p:[{k:'orb',t:[62,96],f:[0,125],o:[158,140],d:10,s:.13},{k:'slash',t:[8,20],f:[0,120],s:2},{k:'slash',t:[38,50],f:[0,100],s:2},{k:'slash',t:[62,74],f:[0,125],s:2.3}],fx:[[8,'zap',0,110],[38,'zap',0,110],[88,'nova',150,140,.7]]}],
ravenna:[
 {t:'DRAGGED INTO THE DARK',n:104,g:150,e:'gone',a:[[0,-150,0,'send'],[60,-150,0,'pound']],v:[[0,0,0,0,'daze'],[30,0,0,0,'held'],[50,0,10,.04],[104,0,-230,.02]],h:[[40,60,.7],[58,40,.8]],p:[{k:'pool',t:[8,150],f:[0,3],s:.3,s1:1.5,hz:1},{k:'tendril',t:[22,104],n:9,st:1,f:[0,-60],o:[0,70],d:16,R:[95,42],P:'h',s:1.3,lean:.07},{k:'tendril',t:[60,104],n:9,f:[0,70],o:[0,-150],R:[42,30],P:'h',s:1.3,lean:.07}],fx:[[22,'dark',0,30],[60,'dark',0,30],[96,'dark',0,10,2]]},
 {t:'A THOUSAND CUTS',n:100,e:'drop',ha:[[6,14],[22,30],[38,46],[54,62]],a:[[4,-82,0,'heavy'],[14,90,0],[18,90,0,'heavy'],[30,-90,0],[34,-90,0,'fheavy'],[46,80,0],[50,80,0,'heavy'],[62,-200,0,'idle']],v:[[0,0,0,0,'hurt'],[70,0,0,0,'daze'],[100,0,0,0]],h:[[8,140,.8],[18,70,.8],[34,150,1],[50,110,1],[84,115,2.4]],p:[{k:'slash',t:[6,18],n:3,st:3,f:[0,80],dy:35,r:.12,s:1.6},{k:'slash',t:[22,34],n:3,st:3,f:[0,70],dy:40,r:-.16,s:1.6},{k:'slash',t:[38,50],n:4,st:2,f:[0,60],dy:35,r:.3,s:1.5},{k:'slash',t:[54,66],n:4,st:2,f:[0,60],dy:35,r:-.05,s:1.8}],fx:[[6,'dark',-82,80],[22,'dark',90,80],[38,'dark',-90,80],[54,'dark',80,80]]},
 {t:'SOUL TAKEN',n:110,e:'husk',a:[[10,-70,0,'choke'],[84,-70,0,'choke']],v:[[0,0,0,0,'held'],[24,-8,60,0],[84,-8,64,0],[92,-8,0,0],[110,0,0,.02,'ko']],h:[[84,120,.6]],p:[{k:'ghost',t:[34,86],f:[-8,150],o:[-60,200],s:.12,s1:.42},{k:'rope',t:[34,86],n:4,f:[-60,200],o:'v',L:1,s:.03,j:16},{k:'orb',t:[86,130],f:[-60,200],o:[-60,160],d:14,s:.16}],tn:[60,999,'ash'],fx:[[34,'dark',0,120],[60,'dark',0,120],[84,'nova',-60,200,.8]]}],
bulwark:[
 {t:'TURNED TO STONE',n:96,e:'shatter',a:[[2,-82,0,'choke'],[40,-82,0,'fists'],[88,-82,0,'heavy']],v:[[0,0,0,0,'held'],[96,0,0,0]],h:[[88,110,.2]],tn:[22,999,'stone'],p:[{k:'rock',t:[8,60],n:12,st:2,f:[0,10],o:[0,150],d:18,R:[90,26],P:'h',turn:.8,s:.09}],fx:[[8,'gr',0,0,.7],[22,'dust',0,60,2],[88,'boom',0,100]],shard:'#6d645b'},
 {t:'SPIKED FROM BELOW',n:88,g:160,e:'pin',a:[[18,-160,0,'heavy'],[34,-160,0,'pound'],[60,-160,0,'fists']],v:[[0,0,0,0,'daze'],[22,0,0,0,'held'],[27,0,120,.2],[88,0,104,.23]],h:[[24,100,1.8,2]],p:[{k:'spike',t:[8,999],n:3,st:4,f:[-120,-120],o:[-120,-40],dx:38,d:4,s:[.35,1,.35]},{k:'spike',t:[22,999],f:[0,-250],o:[0,60],d:4,s:[.42,2.7,.42]},{k:'spike',t:[25,999],n:4,f:[0,-200],o:[0,0],d:5,R:[60,60],P:'h',s:[.25,1.3,.25],lean:-.06}],fx:[[8,'gr',-100,0,1],[22,'gr',0,0,2.2]]},
 {t:'BETWEEN TWO MOUNTAINS',n:90,g:200,e:'crush',a:[[0,-200,0,'coreBrace'],[56,-200,0,'send']],v:[[0,0,0,0,'daze'],[56,0,0,0,'held'],[90,0,0,0,'held',1.03]],h:[[74,110,1.2,1]],p:[{k:'slab',t:[10,58],f:[-120,-260],o:[-120,150],d:22,s:[.6,3,1.6]},{k:'slab',t:[10,58],f:[120,-260],o:[120,150],d:22,s:[.6,3,1.6]},{k:'slab',t:[58,130],f:[-120,150],o:[-34,150],d:30,s:[.6,3,1.6],e:'in'},{k:'slab',t:[58,130],f:[120,150],o:[34,150],d:30,s:[.6,3,1.6],e:'in'}],fx:[[10,'gr',-120,0,1.4],[14,'gr',120,0,1.4],[60,'dust',-100,20],[86,'boom',0,120,2],[88,'dust',0,60,3]],c:[1.35,.2]}],
chris:[
 {t:'TERMINATED',n:92,e:'drop',a:[[16,-60,0,'heavy'],[30,-60,0,'choke'],[62,-110,0,'swing1'],[76,-120,0,'idle']],v:[[0,0,0,0,'daze'],[16,0,0,0,'held'],[60,0,24,.02],[70,0,0,0,'daze'],[92,0,0,0]],h:[[16,120,1.4],[60,120,2,1]],p:[{k:'sword',t:[14,62],f:[-70,122],o:[8,122],d:3,r:-.25,s:1.1}],fx:[[16,'steel',0,120],[60,'steel',0,120]]},
 {t:'HOSTILE EXIT',n:88,e:'pin',a:[[20,-82,0,'fheavy'],[44,-82,0,'coreBrace']],v:[[0,0,0,0,'daze'],[20,0,0,0,'held'],[34,148,40,.05],[88,150,30,.04]],h:[[20,120,1],[34,150,2,1]],p:[{k:'sword',t:[2,999],n:5,st:2,f:[150,500],o:[150,40],dx:17,d:7,s:1.5,r:.03,fan:.045},{k:'sword',t:[34,999],f:[190,125],o:[112,125],d:2,r:.25,s:1.3}],fx:[[8,'steel',170,20],[12,'steel',170,20],[34,'steel',150,120,2]]},
 {t:'SEVERANCE',n:104,g:200,e:'gib',a:[[2,-200,0,'swing0'],[24,-200,0],[28,200,0,'heavy'],[44,200,0,'idle']],v:[[0,0,0,0,'daze'],[104,0,0,0]],h:[[88,120,1.4]],p:[{k:'slash',t:[26,40],f:[0,120],s:4,r:0},{k:'slash',t:[70,104],n:9,st:2,f:[0,50],dy:16,s:1.7,fan:.06,r:-.2}],fx:[[26,'whoosh',0,100],[70,'steel',0,120],[78,'steel',0,120],[86,'steel',0,120,2]],c:[1.2,0,0,0]}],
dt:[
 {t:'SEEING DOUBLE',n:84,g:240,e:'pin',a:[[2,-240,0,'swing0'],[22,-240,0,'swing1'],[50,-240,0,'coreBrace']],v:[[0,0,0,0,'daze'],[28,0,0,0,'held'],[34,0,20,0],[84,0,16,0]],h:[[28,120,1.4],[34,110,1.6,1]],p:[{k:'trident',t:[22,999],f:[-220,130],o:[-34,120],d:7,r:-.25,s:1.1,e:'in'},{k:'trident',t:[28,999],f:[420,120],o:[34,108],d:7,r:.25,s:1.1,c:'#8fd0ff',e:'in'}],fx:[[22,'whoosh',-200,120],[34,'zap',0,110]]},
 {t:'DRUMMED INTO THE FLOOR',n:104,e:'crush',a:[[16,-82,0,'fheavy'],[36,-40,150,'raise'],[44,0,20,'pound'],[56,0,170,'raise'],[64,0,20,'pound'],[80,0,210,'raise'],[92,0,10,'pound'],[104,-60,0,'idle']],v:[[0,0,0,0,'daze'],[16,0,0,0,'held'],[34,0,0,.25],[104,0,0,.25]],h:[[16,120,1],[44,30,1,1],[64,30,1.2,2],[92,30,1.6]],p:[{k:'ring',t:[44,58],f:[0,8],s:.4,s1:3,hz:1},{k:'ring',t:[64,78],f:[0,8],s:.4,s1:3.4,hz:1},{k:'ring',t:[92,112],f:[0,8],s:.4,s1:4.4,hz:1}],fx:[[44,'gr',0,0,1.2],[64,'gr',0,0,1.6],[92,'gr',0,0,2.4]]},
 {t:'PULLED IN TWO',n:96,g:170,e:'gib',a:[[0,-170,0,'spread'],[70,-170,0,'fists']],v:[[0,0,0,0,'held'],[24,0,70,.02],[56,-6,80,-.02],[62,8,80,.02],[68,-8,80,-.02],[74,8,80,.02],[80,-8,80,-.02],[96,0,80,0,'held',.94]],h:[[62,110,.8],[78,110,1.2,2]],p:[{k:'rope',t:[14,96],n:3,f:[-160,130],o:'v',L:1,s:.022,j:8},{k:'rope',t:[14,96],n:3,f:[300,130],o:'v',L:1,s:.022,j:8},{k:'ghost',t:[8,100],f:[300,110],s:.8}],fx:[[14,'zap',0,120],[60,'boom',0,100]],c:[1.25,.2]}],
ember:[
 {t:'BURNED ALIVE',n:104,e:'ash',a:[[14,-82,0,'heavy'],[40,-150,0,'coreBrace']],v:[[0,0,0,0,'daze'],[14,0,0,0,'hurt'],[34,24,0,0,'daze'],[52,-10,0,0,'hurt'],[70,18,0,0,'daze'],[88,4,0,0,'held'],[104,4,0,0]],h:[[14,120,1]],p:[{k:'flame',t:[16,112],n:16,st:1,f:[0,20],o:[0,190],d:16,loop:1,sp:[34,20,24],on:'v',s:.42,s1:.2}],tn:[62,999,'char'],fx:[[14,'fire',0,110,1],[34,'fire',20,90,1],[62,'fire',10,80,1.5],[88,'fire',0,60,1.5]]},
 {t:'PILLAR OF FIRE',n:92,g:180,e:'up',a:[[16,-180,0,'heavy'],[36,-180,0,'raise']],v:[[0,0,0,0,'daze'],[40,0,0,0,'held'],[60,0,170,.3],[92,0,950,2.2]],h:[[42,60,.8]],p:[{k:'flame',t:[12,44],n:5,st:5,f:[-130,0],o:[-130,170],dx:30,d:12,loop:1,s:.5,s1:.2},{k:'beam',t:[40,120],f:[0,-10],o:[0,1000],L:1,s:.25,s1:.6,c:'#ff6a1a'},{k:'flame',t:[40,120],n:18,st:1,f:[0,0],o:[0,520],d:18,loop:1,sp:[50,20,40],s:.65,s1:.2}],tn:[46,999,'char'],fx:[[40,'fire',0,20,3],[40,'gr',0,0,2.2],[60,'fire',0,120,2]],c:[1.35,.6]},
 {t:'FIRE FROM WITHIN',n:104,e:'burst',a:[[8,-66,0,'choke'],[70,-120,0,'send'],[92,-150,0,'fists']],v:[[0,0,0,0,'held'],[40,0,40,0],[104,0,70,0,'held',1.06]],h:[[20,120,.5]],p:[{k:'orb',t:[18,104],f:[0,122],on:'v',s:.06,s1:.36,c:'#ff5a14'},{k:'beam',t:[62,104],n:7,st:4,f:[0,120],on:'v',L:2,R:[40,230],P:'v',s:.05,c:'#ffb050'}],sk:[62,104,0],fx:[[20,'fire',0,120,.5],[62,'fire',0,120,1],[84,'fire',0,120,1.5],[103,'ex',0,120,2]]}],
viridia:[
 {t:'HEXED TIGHT',n:100,g:170,e:'gib',a:[[0,-170,0,'send'],[72,-170,0,'fists']],v:[[0,0,0,0,'held'],[30,0,70,0],[72,0,80,0],[100,0,80,0,'held',1.12,.86]],h:[[74,150,.9],[82,110,.9,1],[90,70,1]],p:[{k:'hexring',t:[10,100],f:[0,300],o:[0,150],d:20,on:'v',hz:1,s:1.1,s1:.24,w:.7},{k:'hexring',t:[16,100],f:[0,300],o:[0,105],d:20,on:'v',hz:1,s:1.2,s1:.28,w:-.9},{k:'hexring',t:[22,100],f:[0,300],o:[0,55],d:20,on:'v',hz:1,s:1.2,s1:.26,w:.8}],fx:[[10,'zap',0,150],[22,'zap',0,60],[74,'bone',0,120],[90,'bone',0,80]]},
 {t:'CUT DOWN TO SIZE',n:108,g:150,e:'crush',a:[[0,-150,0,'send'],[56,-150,0,'idle'],[84,-40,130,'raise'],[96,0,0,'pound'],[108,0,0]],v:[[0,0,0,0,'daze'],[14,0,0,0,'daze',1,1],[50,0,0,0,'daze',1,.16],[96,0,0,0,'daze',1,.16],[99,0,0,0,'daze',.05,.18]],h:[[96,16,.8]],p:[{k:'hexring',t:[6,56],n:3,st:6,f:[0,190],o:[0,8],d:30,hz:1,s:1.2,s1:.3,w:1}],fx:[[8,'zap',0,120],[30,'zap',0,60],[96,'gr',0,0,1.3]]},
 {t:'GREEN GLASS',n:104,g:170,e:'shatter',a:[[0,-170,0,'send'],[44,-170,0,'raise'],[86,-170,0,'slam']],v:[[0,0,0,0,'held'],[34,0,0,.02],[78,0,250,.08],[86,0,255,.1],[96,0,0,.2],[104,0,0,.25]],tn:[18,999,'green'],shard:'#2fd07a',p:[{k:'hexring',t:[14,86],n:2,st:8,f:[0,-6],dy:-14,on:'v',hz:1,d:16,s:.2,s1:.75,w:.6}],fx:[[18,'zap',0,100,1.5],[50,'whoosh',0,150],[96,'gr',0,0,1.6]],c:[1.2,.4]}],
thunraz:[
 {t:'HAMMERED INTO THE GROUND',n:92,e:'stay',a:[[18,-74,0,'heavy'],[42,-74,0,'heavy'],[70,-74,30,'heavy'],[92,-90,0,'idle']],v:[[0,0,0,0,'held'],[18,0,0,0],[21,0,-45,0],[42,0,-45,0],[45,0,-90,0],[70,0,-90,0],[73,0,-128,.02],[92,0,-128,.02]],h:[[18,170,.8],[42,130,1],[70,90,1.6,0]],p:[],fx:[[18,'gr',0,0,1],[42,'gr',0,0,1.5],[70,'gr',0,0,2.4],[70,'zap',0,60,2]]},
 {t:'CAUGHT ON THE RETURN',n:96,g:130,wa:[18,80],e:'drop',a:[[8,-130,0,'swing0'],[18,-130,0,'swing1'],[34,-130,0,'raise'],[80,-260,0,'sCatch']],v:[[0,0,0,0,'daze'],[24,0,0,0,'hurt'],[56,0,0,0,'held'],[80,-120,60,-.35],[96,-150,0,-.25,'held']],h:[[24,130,.8],[56,130,2,0]],p:[{k:'hammer',t:[18,34],f:[-120,140],o:[640,170],w:3,s:1.2},{k:'hammer',t:[40,80],f:[640,150],o:[-240,140],w:-3.5,s:1.2,e:'lin'},{k:'bolt',t:[42,60],f:[640,170],o:'v',L:1,s:.4}],fx:[[18,'whoosh',-100,130],[24,'steel',0,130],[42,'whoosh',200,130],[56,'zap',0,130,2]],c:[1.25,.1]},
 {t:'CAGE OF LIGHTNING',n:104,g:200,e:'gib',a:[[0,-200,0,'raise'],[84,-200,0,'slam']],v:[[0,0,0,0,'daze'],[36,0,0,0,'held'],[84,0,90,.02],[104,0,90,0]],h:[[60,110,.7]],p:[{k:'bolt',t:[12,104],n:8,st:3,f:[0,560],o:[0,0],L:1,R:[115,115],P:'h',turn:.25,s:.4},{k:'bolt',t:[84,104],n:8,f:[0,560],o:'v',L:1,R:[115,115],P:'h',s:.5}],sk:[60,104,1],fx:[[12,'zap',-100,30],[24,'zap',100,30],[36,'zap',0,30],[60,'zap',0,100,2],[84,'zap',0,100,3],[84,'gr',0,0,2]],c:[1.2,.3]}],
kestrel:[
 {t:'POINT BLANK',n:74,e:'fly',a:[[10,-66,0,'choke'],[46,-66,0,'send'],[60,-90,0,'send']],v:[[0,0,0,0,'held'],[46,0,16,0],[52,20,30,.04],[74,260,90,.3]],h:[[46,125,2.2,1]],p:[{k:'orb',t:[12,48],f:[-20,125],s:.04,s1:.3},{k:'ring',t:[14,46],n:3,st:10,f:[-20,125],d:14,s:.8,s1:.05},{k:'beam',t:[46,62],f:[-20,125],o:[700,150],L:1,s:.45,s1:.05}],fx:[[12,'zap',-20,120],[46,'ex',0,120,1]]},
 {t:'DROPPED FROM THE SKY',n:108,e:'crush',a:[[4,-34,0,'choke'],[44,-34,900],[70,-34,900],[92,-130,300,'fists'],[108,-130,0,'idle']],v:[[0,0,0,0,'held'],[6,0,0,0],[44,0,900,0],[72,0,900,.5],[90,0,0,.5,'held'],[108,0,0,.25,'held',.3]],h:[[90,40,2.2,0]],p:[{k:'flame',t:[4,44],n:8,st:1,f:[-34,-10],o:[-34,-150],on:'a',d:8,loop:1,sp:[14,8,10],s:.3,s1:.1,c:'#7fd8ff'}],fx:[[4,'ex',-30,10,.6],[72,'whoosh',0,400],[90,'gr',0,0,3],[90,'dust',0,20,3],[90,'boom',0,20,2]],c:[1.25,.1]},
 {t:'EIGHT LOCKS',n:94,g:250,e:'gib',a:[[0,-250,0,'coreBrace'],[22,-250,0,'send'],[60,-250,0,'idle']],v:[[0,0,0,0,'daze'],[94,0,0,0]],h:[],p:[{k:'ring',t:[4,90],n:2,st:12,f:[0,115],d:14,s:1.7,s1:.5,w:.4,c:'#ff3a2a'},{k:'rocket',t:[26,94],n:8,st:2,f:[0,110],d:66,R:[620,20],P:'v',turn:.55,aim:'sp',s:1.1,e:'in'}],fx:[[4,'zap',0,110,.4],[16,'zap',0,110,.4],[26,'whoosh',-200,150],[40,'whoosh',0,150],[92,'ex',0,110,3],[92,'gr',0,0,1.8]],c:[1.45,.3]}],
mohan:[
 {t:'EDGE OF THE SHIELD',n:80,e:'up',a:[[12,-78,0,'light'],[24,-78,0,'light2'],[42,-70,0,'bheavy'],[80,-90,0,'idle']],v:[[0,0,0,0,'hurt'],[42,0,0,0,'held'],[80,60,960,3]],h:[[12,130,.8],[24,130,.8],[42,155,2,0]],p:[{k:'shield',t:[36,56],f:[-60,60],o:[10,240],d:10,r:0,s:1.15,flat:1}],fx:[[12,'steel',0,130],[24,'steel',0,130],[42,'steel',0,150,2],[42,'gr',0,0,1]],c:[1.2,.3]},
 {t:'FIVE-WAY RICOCHET',n:100,g:230,e:'drop',a:[[10,-230,0,'fheavy'],[30,-230,0,'sWait'],[88,-230,0,'sCatch']],v:[[0,0,0,0,'daze'],[16,0,0,0,'hurt'],[84,0,0,0,'daze'],[100,0,0,0]],h:[[16,130,.9],[30,80,.9],[44,150,1],[58,100,1],[74,130,2,3]],p:[{k:'shield',t:[10,24],f:[-220,130],o:[330,130],s:1.1,w:4},{k:'shield',t:[24,38],f:[330,130],o:[-330,60],s:1.1,w:4},{k:'shield',t:[38,50],f:[-330,60],o:[260,260],s:1.1,w:4},{k:'shield',t:[50,66],f:[260,260],o:[-300,20],s:1.1,w:4},{k:'shield',t:[66,82],f:[-300,20],o:[320,170],s:1.1,w:4},{k:'shield',t:[82,96],f:[320,170],o:[-215,140],s:1.1,w:4}],fx:[[16,'steel',0,130],[24,'steel',300,130],[30,'steel',0,80],[38,'steel',-300,60],[44,'steel',0,150],[58,'steel',0,100],[66,'steel',-300,40],[74,'steel',0,130,2]],c:[1.3,.1,0,0]},
 {t:'GONE INTO THE LIGHT',n:104,g:200,e:'light',a:[[0,-200,0,'sCatch'],[104,-200,0]],v:[[0,0,0,0,'daze'],[24,0,0,0,'held'],[104,0,360,.1]],p:[{k:'beam',t:[10,120],f:[0,-10],o:[0,1000],L:1,s:.2,s1:.55,c:'#ffd45a'},{k:'ring',t:[20,110],n:5,st:8,f:[0,0],o:[0,520],d:40,loop:1,hz:1,s:.9,c:'#ffd45a'}],tn:[62,104,'light'],fx:[[10,'zap',0,40],[40,'nova',0,100,1.4],[62,'zap',0,200],[90,'nova',0,300,2.4]],c:[1.3,.5]}],
brakka:[
 {t:'PUNCHED INTO ORBIT',n:92,e:'up',a:[[2,-90,0,'fists'],[44,-70,0,'bheavy'],[70,-80,0,'idle']],v:[[0,0,0,0,'daze'],[44,0,0,0,'held'],[62,30,700,2],[92,60,2300,5]],h:[[44,150,2.6,0]],p:[{k:'spark',t:[80,130],f:[230,620],s:.05,s1:.5,w:.4}],fx:[[6,'roar',-80,100],[44,'gr',-20,0,2.4],[44,'boom',0,120,2],[80,'zap',200,500,.6]],c:[1.35,.7]},
 {t:'STOMPED FLAT',n:96,e:'flat',a:[[16,-82,0,'fheavy'],[44,-20,520,'fists'],[58,-10,560],[72,0,10,'pound'],[96,0,10,'pound']],v:[[0,0,0,0,'daze'],[16,0,0,0,'held'],[34,0,0,.25],[72,0,0,.25],[74,0,0,.25,'held',.35],[96,0,0,.25,'held',.35]],h:[[16,120,1],[72,20,2.6,1]],p:[],fx:[[24,'whoosh',0,100],[72,'gr',0,0,3],[72,'dust',0,10,3],[72,'boom',0,10,3]],c:[1.2,.3]},
 {t:'RAG DOLL',n:112,g:70,e:'drop',a:[[4,-70,0,'choke'],[22,-70,0,'pound'],[34,-70,0,'fists'],[44,-70,0,'pound'],[56,-70,0,'fists'],[66,-70,0,'pound'],[80,-70,0,'fists'],[92,-70,0,'pound'],[112,-70,0,'idle']],v:[[0,0,0,0,'held'],[12,-70,240,0],[22,70,0,.27],[34,-70,250,0],[44,-210,0,-.27],[56,-70,250,0],[66,70,0,.27],[80,-70,280,0],[92,80,0,.27],[112,90,0,.25]],h:[[22,30,1],[44,30,1,1],[66,30,1.2],[92,30,2.2,2]],p:[],fx:[[22,'gr',60,0,1],[44,'gr',-200,0,1.3],[66,'gr',60,0,1.6],[92,'gr',80,0,2.6],[92,'dust',80,0,2]],c:[1.25,.2,0,0]}],
skein:[
 {t:'SQUEEZED DRY',n:100,g:170,e:'gib',a:[[0,-170,0,'webR'],[50,-170,0,'fists']],v:[[0,0,0,0,'held'],[50,0,30,0],[58,0,34,0,'held',1,1],[78,0,34,0,'held',1.12,.8],[100,0,34,0,'held',1.35,.5]],h:[[64,120,.8],[80,100,1,1],[94,100,1.4]],p:[{k:'rope',t:[4,100],n:3,f:'h',o:'v',L:1,s:.025,j:14},{k:'cocoon',t:[10,100],f:[10,95],on:'v',s:[.1,.1,.1],s1:[.5,1.06,.5],d:36,wy:1.6}],fx:[[4,'whoosh',0,100],[64,'bone',0,100],[80,'bone',0,100],[94,'bone',0,100]]},
 {t:'HUNG OUT TO DRY',n:96,e:'hang',a:[[14,-82,0,'fheavy'],[40,-170,0,'webR'],[96,-170,0,'webR']],v:[[0,0,0,0,'daze'],[14,0,0,0,'held'],[30,20,40,.4],[52,20,210,.5],[66,60,205,.46],[80,-10,205,.53],[96,30,205,.49]],h:[[14,120,1],[52,250,.8,3]],p:[{k:'rope',t:[30,999],n:2,f:[20,1100],o:'f',L:1,s:.03,j:4}],fx:[[30,'whoosh',20,200],[52,'bone',20,200]],c:[1.2,.5]},
 {t:'CAUGHT IN THE WIRES',n:100,g:200,e:'gib',a:[[0,-200,0,'spread'],[72,-200,0,'fists']],v:[[0,0,0,0,'held'],[30,0,50,.03],[100,0,50,.03]],h:[[74,140,1],[80,100,1],[88,70,1.4,2]],p:[{k:'line',t:[8,130],n:12,st:3,f:[0,120],d:6,R:[0,0],P:'v',s:[.012,9,.012],sp:[10,60,10],spin:1},{k:'slash',t:[74,100],n:4,st:4,f:[0,60],dy:35,r:.2,fan:.13,s:1.6}],fx:[[8,'steel',0,120,.4],[20,'steel',0,120,.4],[32,'steel',0,120,.4],[74,'steel',0,120],[88,'steel',0,100,2]]}],
abra:[
 {t:'OUT OF TIME',n:110,e:'dust',a:[[2,-150,0,'raise'],[70,-150,0,'sWait'],[100,-150,0,'send']],v:[[0,0,0,0,'daze'],[40,0,0,0,'held'],[110,0,0,0]],p:[{k:'clock',t:[4,112],f:[0,130,-60],s:.2,s1:1.5,d:20},{k:'hand',t:[14,112],f:[0,130,-52],s:[1,1.15,1],w:1.6},{k:'hand',t:[14,112],f:[0,130,-50],s:[1.3,.75,1],w:.3}],tn:[52,999,'ash'],fx:[[14,'steel',0,130,.4],[26,'steel',0,130,.4],[38,'steel',0,130,.4],[50,'steel',0,130,.6],[62,'steel',0,130,.8],[74,'steel',0,130,1],[52,'dust',0,80,1],[84,'dust',0,80,1]],g:150},
 {t:'REWOUND AND REPLAYED',n:120,e:'fly',a:[[14,-82,0,'fheavy'],[52,-82,0,'fheavy'],[90,-82,0,'fheavy'],[120,-82,0,'idle']],v:[[0,0,0,0,'daze'],[14,0,0,0,'held'],[30,190,70,.2],[42,0,0,0],[52,0,0,0],[68,210,90,.22],[80,0,0,0],[90,0,0,0],[120,420,130,.7]],h:[[14,130,1],[52,130,1.1],[90,130,2,0]],p:[{k:'clock',t:[30,44],f:[90,130,-60],s:1.1},{k:'hand',t:[30,44],f:[90,130,-50],s:[1,1,1],w:-5},{k:'clock',t:[68,82],f:[90,130,-60],s:1.2},{k:'hand',t:[68,82],f:[90,130,-50],s:[1,1,1],w:-5}],fx:[[30,'zap',100,120],[68,'zap',100,120]],c:[1.2,.1,0,0]},
 {t:'STRIPPED BY WINGS',n:110,g:200,e:'bones',a:[[0,-200,0,'send'],[74,-200,0,'spread']],v:[[0,0,0,0,'daze'],[24,0,0,0,'held'],[40,0,40,.03],[100,0,30,-.02],[110,0,0,0]],h:[[36,120,.5],[48,90,.6],[60,130,.7]],p:[{k:'wing',t:[2,104],n:46,st:1,f:[-170,130],o:[0,100],d:22,on:'v',sp:[52,85,48],s:.2,flap:1,j:14}],sk:[66,130,0],fx:[[2,'whoosh',-150,120],[30,'whoosh',0,120],[50,'whoosh',0,120],[66,'whoosh',0,120]]}],
dhamaka:[
 {t:'LIGHT THE FUSE',n:104,e:'skyburst',a:[[10,-60,0,'choke'],[36,-130,0,'pound'],[56,-160,0,'spread']],v:[[0,0,0,0,'daze'],[50,0,0,0,'held'],[60,0,60,.02],[104,60,640,.06]],p:[{k:'rocket',t:[10,104],n:2,f:[22,60],o:[22,105],d:8,on:'v',dx:-44,s:1.5,r:0},{k:'flame',t:[50,104],n:12,st:1,f:[0,10],o:[0,-150],on:'v',d:9,loop:1,sp:[18,10,10],s:.35,s1:.08,c:'#ffd060'},{k:'spark',t:[36,52],f:[0,20],s:.35,w:3}],fx:[[36,'zap',0,20,.5],[50,'ex',0,20,.7],[56,'whoosh',0,150]],c:[1.45,.7]},
 {t:'GROUND SPINNERS',n:92,g:200,e:'gib',a:[[14,-200,0,'fheavy'],[40,-200,0,'send'],[92,-200,0]],v:[[0,0,0,0,'daze'],[34,0,0,0,'hurt'],[56,0,20,0,'held'],[92,0,60,1.5]],h:[[36,40,.8],[48,50,.9,3],[60,70,1],[74,90,1.2]],p:[{k:'wheel',t:[14,92],f:[-190,24],o:[-34,40],d:22,w:6,s:.6},{k:'wheel',t:[20,92],f:[520,24],o:[34,40],d:16,w:-6,s:.6},{k:'wheel',t:[56,92],n:4,f:[0,80],R:[150,34],P:'v',turn:.7,w:6,s:.45}],fx:[[14,'zap',-150,20],[36,'fw',0,40],[48,'fw',0,50],[60,'fw',0,70],[74,'fw',0,90]]},
 {t:'SMOKED OUT',n:100,g:200,e:'drop',a:[[0,-200,0,'send'],[40,-200,0,'sWait'],[88,-200,0,'idle']],v:[[0,0,0,0,'daze'],[40,0,0,0,'hurt'],[84,0,0,0,'held'],[100,0,0,.05]],h:[[44,120,.6],[58,90,.6],[72,130,1,1]],hv:[[30,80]],p:[{k:'smoke',t:[6,94],n:16,st:1,f:[-170,120],o:[0,90],d:18,sp:[75,85,60],s:.5,s1:1,c:'#2f7a3a'},{k:'orb',t:[44,49],f:[-30,130,60],s:.5,c:'#ffd050'},{k:'orb',t:[58,63],f:[34,80,60],s:.6,c:'#ff6a3a'},{k:'orb',t:[72,78],f:[0,110,60],s:.9,c:'#fff0b0'}],tn:[78,999,'char'],fx:[[6,'whoosh',-150,110],[44,'ex',-30,130,.5],[58,'ex',30,80,.6],[72,'ex',0,110,1.2]]}],
onyx:[
 {t:'CORE EXTRACTION',n:92,e:'drop',a:[[18,-66,0,'heavy'],[30,-66,0,'choke'],[54,-120,0,'corePress'],[74,-120,0,'raise']],v:[[0,0,0,0,'daze'],[18,0,0,0,'held'],[50,-6,10,0],[62,6,0,0,'daze'],[92,6,0,0]],h:[[18,122,1.6,1],[50,122,2.4]],p:[{k:'heart',t:[50,120],f:[0,122],o:[-108,185],d:20,s:.13,beat:1},{k:'orb',t:[50,120],f:[0,122],o:[-108,185],d:20,s:.1,c:'#ff1a2a'}],fx:[[50,'wet',0,120,2]]},
 {t:'MELTDOWN',n:104,e:'burst',a:[[14,-82,0,'fheavy'],[36,-50,0,'choke'],[56,-240,0,'coreBrace']],v:[[0,0,0,0,'daze'],[14,0,0,0,'hurt'],[40,0,0,0,'daze'],[104,0,0,0,'daze']],h:[[14,120,1]],p:[{k:'orb',t:[38,104],f:[-14,125,14],s:.1,s1:.22,c:'#ff2030'},{k:'ring',t:[50,104],n:6,st:9,f:[-14,125,14],d:9,s:.05,s1:1.3,c:'#ff2030'}],sk:[86,104,1],fx:[[38,'steel',0,120],[50,'zap',0,120,.3],[62,'zap',0,120,.4],[72,'zap',0,120,.5],[80,'zap',0,120,.6],[86,'zap',0,120,.8],[92,'zap',0,120,1],[103,'ex',0,110,3],[103,'gr',0,0,2.6]],c:[1.2,.1]},
 {t:'BURNED STRAIGHT THROUGH',n:98,g:110,e:'ash',a:[[0,-110,0,'corePress'],[26,-110,0,'coreBrace'],[98,-110,0]],v:[[0,0,0,0,'daze'],[26,0,0,0,'held'],[98,40,20,.04]],h:[[28,125,1.4]],p:[{k:'orb',t:[4,28],f:[-92,130],s:.04,s1:.3},{k:'beam',t:[26,98],f:'c',o:[800,125],L:1,s:.08,s1:.24,j:4}],sk:[44,98,0],fx:[[26,'zap',0,120,2],[44,'zap',0,120,2],[62,'zap',0,120,2],[80,'zap',0,120,3]]}],
mayavi:[
 {t:'A CROWN OF DAGGERS',n:94,g:200,e:'pin',a:[[0,-200,0,'spread'],[58,-200,0,'fists']],v:[[0,0,0,0,'daze'],[62,0,0,0,'held'],[70,0,24,0],[94,0,20,0]],h:[[64,130,2],[67,90,2,1]],p:[{k:'dagger',t:[4,999],n:16,st:2,f:[0,112],hold:58,d:6,R:[190,30],P:'v',aim:1,turn0:.35,s:.85}],fx:[[4,'steel',0,150,.3],[20,'steel',0,150,.4],[36,'steel',0,150,.5],[58,'whoosh',0,110],[64,'steel',0,110,2]],c:[1.2,.1,0,0]},
 {t:'BOTTOMLESS FALL',n:124,g:190,e:'crush',a:[[14,-190,0,'heavy'],[30,-190,0,'raise'],[100,-190,0,'slam']],v:[[0,0,0,0,'held'],[20,0,0,0],[30,0,-230,0],[31,0,470,0],[46,0,-230,.1],[47,0,470,.1],[58,0,-230,.3],[59,0,470,.3],[68,0,-230,.6],[69,0,470,.6],[77,0,-230,.9],[78,0,470,.9],[85,0,-230,1.2],[86,0,470,1.2],[104,0,470,1.4],[113,0,0,1.5],[124,0,0,1.5,'held',.3]],h:[[113,30,2.4,0]],p:[{k:'portal',t:[8,100],f:[0,4],d:10,s:.1,s1:1,hz:1},{k:'portal',t:[8,112],f:[0,480],d:10,s:.1,s1:1,hz:1}],fx:[[14,'zap',0,20],[46,'whoosh',0,200],[58,'whoosh',0,200],[68,'whoosh',0,200],[77,'whoosh',0,200],[85,'whoosh',0,200],[113,'gr',0,0,2.4]],c:[1.55,0,0,0,6.3]},
 {t:'THE VANISHING BOX',n:118,g:190,e:'vanish',a:[[0,-190,0,'send'],[34,-190,0,'raise'],[84,-190,0,'send'],[104,-190,0,'spread']],v:[[0,0,0,0,'daze'],[118,0,0,0,'daze']],hv:[[30,999]],h:[],p:[{k:'box',t:[4,92],f:[0,600],o:[0,105],d:18,s:[1.05,2.1,1.05],e:'in'},{k:'dagger',t:[36,92],n:7,st:6,f:[-330,40],o:[-10,40],dy:24,d:5,alt:1,s:2.2,r:-.25},{k:'boxw',t:[92,130],n:2,f:[0,105],o:[0,105],dx:0,alt:1,s:[1.05,2.1,.05],fall:1}],fx:[[21,'gr',0,0,.8],[40,'steel',0,60],[46,'steel',0,80],[52,'steel',0,100],[58,'steel',0,120],[64,'steel',0,140],[70,'steel',0,160],[76,'steel',0,180],[42,'blood',0,60],[60,'blood',0,110],[92,'boom',0,60],[94,'nova',0,100,1]]}],
jamuni:[
 {t:'SET IN CRYSTAL',n:98,g:120,e:'shatter',a:[[2,-120,0,'prismAim'],[52,-82,0,'fists'],[88,-82,0,'bheavy']],v:[[0,0,0,0,'held'],[98,0,0,0]],h:[[88,120,.3]],tn:[34,999,'purple'],shard:'#9a5cff',p:[{k:'crystal',t:[8,98],n:9,st:3,f:[0,0],d:14,R:[48,40],P:'h',s:[.06,.2,.06],s1:[.2,.75,.2],lean:-.05},{k:'beam',t:[4,40],f:'l',o:'v',L:1,s:.06}],fx:[[8,'zap',0,40],[20,'zap',0,80],[34,'zap',0,120,1.5],[88,'boom',0,110,2]]},
 {t:'THE SKY FALLS IN COLOUR',n:92,e:'crush',a:[[14,-82,0,'heavy'],[34,-190,0,'raise'],[60,-190,0,'slam']],v:[[0,0,0,0,'daze'],[14,0,0,0,'held'],[34,0,0,.25],[92,0,0,.25]],h:[[14,100,1],[74,30,1.6]],p:[{k:'crystal',t:[40,999],f:[0,900],o:[0,150],d:34,s:[1.5,2.1,1.5],e:'in',wy:.3,r:.5},{k:'crystal',t:[74,999],n:6,f:[0,-80],o:[0,20],d:5,R:[130,130],P:'h',s:[.2,.6,.2],lean:.09}],fx:[[40,'whoosh',0,500],[73,'gr',0,0,3],[73,'boom',0,10,3],[73,'dust',0,20,2]],c:[1.4,.5]},
 {t:'SPLIT INTO SEVEN COLOURS',n:102,g:230,e:'gib',a:[[0,-230,0,'prismAim'],[102,-230,0]],v:[[0,0,0,0,'held'],[34,0,70,0],[102,0,80,0]],h:[[60,120,.8],[80,120,1]],p:[{k:'beam',t:[8,102],f:'l',o:'v',L:1,s:.07,c:'#ffffff'}].concat(['#ff3030','#ff9020','#ffe030','#30e050','#30b0ff','#4050ff','#b030ff'].map((c,i)=>({k:'beam',t:[34+i*5,104],f:[0,115],on:'v',o:[520,-200+i*110],L:1,s:.06,c}))),sk:[72,102,1],fx:[[8,'zap',0,120],[34,'zap',0,120],[49,'zap',0,120],[64,'zap',0,120,2],[84,'nova',0,120,1.6]],c:[1.3,.2,0,0]}],
lucy:[
 {t:'PRESSED BETWEEN PANES',n:92,g:150,e:'crush',a:[[14,-150,0,'prismAim'],[56,-150,0,'send'],[92,-150,0]],v:[[0,0,0,0,'daze'],[24,0,0,0,'held'],[34,130,0,0],[56,130,0,0],[92,130,0,0]],h:[[34,120,.7],[78,120,1.4,1]],p:[{k:'pane',t:[8,34],f:[-100,120],o:[92,120],s:1.6,e:'in'},{k:'pane',t:[16,120],f:[172,-250],o:[172,120],d:12,s:1.6},{k:'pane',t:[34,120],f:[92,120],o:[156,120],d:54,s:1.6,e:'in'}],fx:[[8,'zap',-100,120],[34,'steel',130,120],[56,'zap',120,120],[86,'boom',130,110,2]]},
 {t:'BOXED IN LIGHT',n:104,g:170,e:'gone',a:[[14,-170,0,'heavy'],[30,-170,0,'send'],[72,-170,0,'fists']],v:[[0,0,0,0,'held'],[34,0,80,.03,'held',1,1],[60,0,100,.2,'held',1,1],[96,0,190,1.2,'held',1,.07],[104,0,195,1.4,'held',1,.02]],h:[[70,100,.6]],p:[{k:'bubble',t:[10,104],f:[0,90],on:'v',s:.1,s1:1.12,d:20},{k:'spark',t:[96,120],f:[0,200],s:.6,s1:.05}],shrink:1,fx:[[10,'zap',0,90],[60,'zap',0,100],[70,'bone',0,100],[84,'bone',0,100],[103,'nova',0,200,1.8],[103,'zap',0,200,2]]},
 {t:'SAWN BY A RAINBOW',n:96,g:210,e:'gib',a:[[0,-210,0,'raise'],[26,-210,0,'prismAim'],[96,-210,0]],v:[[0,0,0,0,'daze'],[44,0,0,0,'held'],[96,14,36,0]],h:[[46,110,.9],[56,115,1],[66,110,1.1],[76,120,1.3,2]],p:[{k:'disc',t:[4,30],f:[-200,190],s:.1,s1:1.05,w:3},{k:'disc',t:[30,96],f:[-200,190],o:[-44,115],d:14,s:1.05,w:7}],fx:[[4,'zap',-200,190],[30,'whoosh',-150,150],[46,'steel',0,110],[56,'steel',0,110],[66,'steel',0,110],[76,'steel',0,110],[86,'steel',0,110,2]]}],
clawman:[
 {t:'SHREDDED',n:84,e:'gib',a:[[12,-78,0,'light'],[28,-78,0,'light2'],[48,-76,0,'heavy'],[66,-76,0,'bheavy']],v:[[0,0,0,0,'hurt'],[66,0,0,0,'held'],[84,10,60,.05]],h:[[12,140,1.1],[28,110,1.2],[48,90,1.5],[66,120,2,1]],p:[{k:'slash',t:[12,40],n:3,f:[0,120],dy:20,r:.13,s:1.3,c:'#ff2418'},{k:'slash',t:[28,56],n:3,f:[0,90],dy:20,r:-.13,s:1.3,c:'#ff2418'},{k:'slash',t:[48,76],n:3,f:[0,70],dy:22,r:.2,s:1.4,c:'#ff2418'},{k:'slash',t:[66,84],n:3,f:[-20,120],dx:20,r:.25,s:1.8,c:'#ff2418'}],fx:[[12,'steel',0,130],[28,'steel',0,100],[48,'steel',0,90],[66,'steel',0,120,2]]},
 {t:'PINNED LIKE PREY',n:98,e:'pin',a:[[16,-82,0,'fheavy'],[40,-200,0,'raise'],[54,-200,0,'slam']],v:[[0,0,0,0,'daze'],[16,0,0,0,'held'],[36,30,0,.25],[98,30,0,.25]],h:[[16,120,1],[58,30,1],[66,30,1],[74,30,1],[84,30,1.8,3]],p:[{k:'claw',t:[46,999],n:12,st:3,f:[-70,700],o:[-70,34],dx:15,d:8,r:.5,fan:.012,s:1.1,e:'in',zz:22}],fx:[[54,'steel',-60,20],[62,'steel',-20,20],[70,'steel',30,20],[78,'steel',70,20],[86,'steel',100,20,2],[86,'gr',30,0,1.6]]},
 {t:'JAWS OF TWELVE BLADES',n:96,g:170,e:'gib',a:[[0,-170,0,'spread'],[60,-170,0,'fists']],v:[[0,0,0,0,'held'],[34,0,60,0],[64,0,60,0],[96,0,150,0]],h:[[66,130,2.4,1],[84,130,1.4]],p:[{k:'claw',t:[4,96],n:12,st:2,f:[0,110],on:'v',hold:58,d:8,R:[150,34],P:'v',aim:1,s:1.5}],fx:[[4,'steel',0,150,.4],[20,'steel',0,150,.5],[58,'whoosh',0,120],[66,'steel',0,120,2],[84,'wet',0,120,2]]}],
pandaman:[
 {t:'PANDA PILE-UP',n:108,g:170,e:'crush',a:[[2,-170,0,'send'],[40,-170,0,'spread'],[108,-170,0]],v:[[0,0,0,0,'daze'],[28,0,0,0,'held'],[40,0,0,.25],[108,0,0,.25]],h:[[28,120,.8],[52,30,.8],[68,30,1,1],[92,30,1.6]],p:[{k:'panda',t:[8,140],f:[-160,60],o:[0,40],d:20,arc:160,s:1.9},{k:'panda',t:[22,140],f:[420,60],o:[46,42],d:20,arc:190,s:1.9,flip:1},{k:'panda',t:[36,140],f:[-160,60],o:[-48,46],d:20,arc:230,s:1.9},{k:'panda',t:[50,140],f:[420,60],o:[14,108],d:20,arc:260,s:2,flip:1},{k:'panda',t:[66,140],f:[0,800],o:[-6,170],d:24,s:3,e:'in'}],fx:[[8,'whoosh',-150,60],[28,'boom',0,60],[42,'boom',30,40],[56,'boom',-30,40],[70,'boom',0,80],[90,'gr',0,0,2.4],[90,'boom',0,30,3]],c:[1.25,.2]},
 {t:'BOWLED OVER',n:92,g:260,e:'flat',a:[[16,-260,0,'fheavy'],[44,-260,0,'fists']],v:[[0,0,0,0,'daze'],[44,0,0,0,'held'],[50,0,0,.25,'held',.6],[56,0,0,.25,'held',.3],[92,0,0,.25,'held',.3]],h:[[46,60,1.2],[52,20,2,2]],p:[{k:'panda',t:[14,92],f:[-240,20],o:[900,20],d:70,w:-2.6,s:4,e:'lin'}],fx:[[16,'whoosh',-200,60],[30,'gr',-120,0,.7],[46,'gr',0,0,1.8],[60,'gr',160,0,1]],c:[1.4,.3,0,0]},
 {t:'BEAR HUG',n:104,g:150,e:'drop',a:[[2,-150,0,'send'],[44,-150,0,'fists'],[90,-150,0,'idle']],v:[[0,0,0,0,'daze'],[28,0,0,0,'held'],[44,0,60,0,'held',1,1],[60,0,60,0,'held',1.08,.9],[72,0,60,0,'held',1.14,.84],[86,0,60,0,'held',1.2,.78],[96,0,0,.1,'held',1,1],[104,0,0,.24]],h:[[56,120,.7],[70,110,.8,1],[84,100,1.4,2]],p:[{k:'panda',t:[4,104],f:[30,700,-28],o:[30,30,-28],d:22,s:4.6,e:'in',stand:1},{k:'paw',t:[36,92],f:[-70,130,40],o:[8,125,34],d:10,s:[.62,.2,.2]},{k:'paw',t:[36,92],f:[-70,95,40],o:[8,95,34],d:10,s:[.62,.2,.2]}],fx:[[26,'gr',30,0,1.8],[56,'bone',0,110],[70,'bone',0,110],[84,'bone',0,110,2]],c:[1.25,.2]}],
yellowman:[
 {t:'YO-YO',n:112,g:120,e:'fly',a:[[4,-120,0,'webR'],[22,-120,0,'light'],[34,-120,0,'webL'],[52,-120,0,'light2'],[64,-120,0,'webR'],[86,-120,0,'heavy'],[112,-120,0,'idle']],v:[[0,0,0,0,'held'],[8,60,20,.03],[22,-46,20,-.03],[36,240,60,.12],[52,-46,20,-.03],[66,330,90,.18],[86,-46,20,-.04],[112,560,170,.9]],h:[[22,130,.9],[52,130,1.1],[86,130,2.2,0]],p:[{k:'web',t:[4,88],n:2,f:'h',o:'v',L:1,s:.04,j:5}],fx:[[4,'whoosh',0,120],[34,'whoosh',100,120],[64,'whoosh',150,120]],c:[1.3,.1,0,0]},
 {t:'SPUN OUT OF TOWN',n:104,e:'up',a:[[14,-82,0,'fheavy'],[28,-82,0,'raise'],[82,-82,0,'swing1'],[104,-82,0,'idle']],v:[[0,0,0,0,'daze'],[14,0,0,0,'held'],[28,130,120,.2],[34,60,300,.0],[40,-82,360,-.25],[46,-224,300,-.5],[52,-290,150,-.75],[57,-224,240,-1],[62,-82,360,-1.25],[66,60,300,-1.5],[70,130,150,-1.75],[74,60,300,-2],[78,-82,380,-2.25],[82,60,330,-2.5],[104,1000,900,-4]],h:[[14,130,1],[50,120,.6]],p:[{k:'web',t:[18,82],n:2,f:'h',o:'v',L:1,s:.04,j:3}],fx:[[28,'whoosh',0,250],[40,'whoosh',0,300],[52,'whoosh',-200,150],[62,'whoosh',0,300],[70,'whoosh',0,200],[82,'whoosh',100,300,2]],c:[1.55,.8,0,0]},
 {t:'STUCK IN THE WEB',n:104,g:210,e:'pin',a:[[2,-210,0,'webL'],[14,-210,0,'webR'],[26,-210,0,'webL'],[38,-210,0,'webR'],[60,-210,0,'fists'],[104,-210,0]],v:[[0,0,0,0,'held'],[26,40,60,0],[40,60,130,.02],[104,60,130,0]],h:[[74,130,.8],[88,120,1.6,1]],p:[{k:'net',t:[8,999],f:[60,215,-40],s:.1,s1:2.3,d:26},{k:'web',t:[2,60],n:2,f:'H',o:'v',L:1,s:.03,j:6},{k:'cocoonw',t:[50,999],f:[0,80],on:'v',s:[.1,.1,.1],s1:[.42,.72,.42],d:24},{k:'web',t:[64,999],n:6,f:[60,215],o:'v',L:1,R:[210,210],P:'v',s:.03}],fx:[[2,'whoosh',0,120],[14,'whoosh',0,120],[26,'whoosh',0,120],[38,'whoosh',0,120],[74,'bone',60,200],[88,'bone',60,200]],c:[1.35,.5]}],
glint:[
 {t:'CARVED BY LIGHT',n:94,g:130,e:'gib',a:[[10,-100,0,'light'],[24,-130,0,'eyeCharge'],[34,-130,0,'eyeBlast'],[94,-130,0]],v:[[0,0,0,0,'hurt'],[30,0,0,0,'daze'],[94,0,0,0]],h:[[10,130,.7],[46,150,.7],[60,100,.9],[78,60,1.2]],p:[{k:'beam',t:[34,54],f:'e',f1:1,o:[-40,190],o1:[40,40],L:1,s:.05},{k:'beam',t:[54,74],f:'e',o:[-40,40],o1:[40,190],L:1,s:.05},{k:'beam',t:[74,92],f:'e',o:[0,190],o1:[0,20],L:1,s:.06},{k:'slash',t:[44,94],f:[0,115],r:-.17,s:1.7},{k:'slash',t:[64,94],f:[0,115],r:.17,s:1.7},{k:'slash',t:[84,94],f:[0,110],r:.25,s:1.8}],fx:[[34,'zap',0,150],[54,'zap',0,80],[74,'zap',0,120,2]]},
 {t:'KEPT IN THE AIR',n:104,g:150,e:'ash',a:[[14,-90,0,'bheavy'],[28,-150,0,'eyeBlast'],[104,-150,0]],v:[[0,0,0,0,'daze'],[14,0,0,0,'held'],[30,30,190,.2],[36,40,180,.25],[44,60,270,.6],[52,60,230,.7],[60,30,330,1.1],[68,30,280,1.2],[76,60,390,1.7],[86,50,330,1.8],[104,50,340,2]],h:[[14,150,1],[36,100,.8],[52,100,.8],[68,100,.9],[86,100,1.3]],p:[36,52,68].map(m=>({k:'beam',t:[m,m+7],f:'e',o:'v',L:1,s:.09})).concat([{k:'beam',t:[86,104],f:'e',o:'v',L:1,s:.1,s1:.4}]),sk:[86,104,0],fx:[[36,'zap',30,200],[52,'zap',50,250],[68,'zap',30,300],[86,'zap',50,340,3]],c:[1.3,.5]},
 {t:'EYE CONTACT',n:98,g:64,e:'husk',a:[[4,-64,0,'choke'],[40,-64,0,'choke'],[84,-90,0,'eyeCharge']],v:[[0,0,0,0,'held'],[20,-6,30,0],[78,-6,34,0],[86,0,0,.02],[98,0,0,.02,'ko']],h:[[80,150,.7,0]],p:[{k:'beam',t:[38,80],f:'e',o:'vh',L:1,s:.05,s1:.13},{k:'beam',t:[52,80],n:5,st:4,f:'vh0',L:2,R:[10,240],P:'v',s:.04}],sk:[52,80,1],tn:[80,999,'char'],fx:[[38,'zap',0,170],[52,'zap',0,170],[66,'zap',0,170,2]]}],
pole:[
 {t:'SHORT CIRCUIT',n:92,e:'husk',a:[[16,-76,0,'heavy'],[28,-76,0,'voltOut'],[80,-76,0,'idle']],v:[[0,0,0,0,'daze'],[16,0,0,0,'held'],[28,4,30,.02],[34,-5,34,-.02],[40,5,30,.02],[46,-5,34,-.02],[52,5,30,.02],[58,-5,34,-.02],[64,5,30,.02],[70,-5,34,-.02],[78,0,30,0],[84,0,0,0],[92,0,0,0,'ko']],h:[[16,120,1.2]],p:[{k:'bolt',t:[18,78],n:4,f:'h',o:'v',L:1,s:.22,j:20},{k:'bolt',t:[30,78],n:5,f:[0,110],on:'v',L:2,R:[20,110],P:'v',s:.2,turn:3}],sk:[24,78,1],tn:[78,999,'char'],fx:[[16,'zap',0,120],[28,'zap',0,120],[40,'zap',0,120],[52,'zap',0,120],[64,'zap',0,120],[76,'zap',0,120,2]]},
 {t:'POWER LINE DOWN',n:92,e:'crush',a:[[14,-82,0,'fheavy'],[36,-190,0,'volt'],[92,-190,0]],v:[[0,0,0,0,'daze'],[14,0,0,0,'hurt'],[34,30,0,0,'daze'],[72,30,0,0,'held'],[76,30,0,.25],[92,30,0,.25]],h:[[14,120,1],[72,150,2,0]],p:[{k:'pole',t:[2,40],f:[330,-500],o:[330,0],d:22,s:1},{k:'pole',t:[40,999],f:[330,0],fallr:.243,d:33,s:1,e:'in'},{k:'bolt',t:[74,130],n:5,st:2,f:[30,20],L:2,R:[20,170],P:'v',s:.3,turn:2}],fx:[[6,'gr',330,0,1.4],[40,'bone',330,30],[73,'gr',30,0,2.6],[73,'boom',30,10,3],[74,'zap',30,30,3]],c:[1.45,.6]},
 {t:'HIGH TENSION',n:112,g:240,e:'gib',a:[[0,-240,0,'raise'],[50,-240,0,'volt'],[82,-240,0,'voltOut']],v:[[0,0,0,0,'held'],[34,0,0,0],[62,0,170,0],[112,0,180,0]],h:[[64,120,.7],[96,120,1.2,4]],p:[{k:'pole',t:[4,150],f:[-150,-560,-40],o:[-150,0,-40],d:22,s:1},{k:'pole',t:[10,150],f:[190,-560,-40],o:[190,0,-40],d:22,s:1},{k:'rope',t:[32,112],n:2,f:[-150,420,-40],o:'v',L:1,s:.035,j:3},{k:'rope',t:[32,112],n:2,f:[190,420,-40],o:'v',L:1,s:.035,j:3},{k:'bolt',t:[66,112],n:3,f:[-150,420],o:'v',L:1,s:.4},{k:'bolt',t:[66,112],n:3,f:[190,420],o:'v',L:1,s:.4}],sk:[66,112,1],fx:[[12,'gr',-150,0,1.2],[18,'gr',190,0,1.2],[66,'zap',0,250,2],[80,'zap',0,250,2],[96,'zap',0,250,3],[111,'nova',0,250,2]],c:[1.6,1]}]};
for(const c in FIN)for(const S of FIN[c]){S.g=S.g||82;S.p=S.p||[];S.h=S.h||[];S.fx=S.fx||[]; // fill in what a key leaves out from the key before it
  for(const[K,D]of[[S.a,[0,-S.g,0]],[S.v,[0,0,0,0,,1,1]]])K.forEach((k,i)=>{const p=i?K[i-1]:D;for(let j=1;j<D.length;j++)if(j!==4&&k[j]===undefined)k[j]=p[j]})}
const finS=g=>g.fk>=0&&(g.phase==='fatal'||g.phase==='end')?FIN[g.F[g.win].ch.id][g.fk]:null,finM=(g,S)=>g.phase==='fatal'?g.pt-FAT_IN:S.n+g.pt,finD=g=>Math.sign(g.fvx-g.fx)||1;
function finAt(K,m){let i=0;while(i<K.length-1&&K[i+1][0]<=m)i++;const a=K[i],b=K[i+1];if(!b||m<=a[0])return a;const q=(m-a[0])/(b[0]-a[0]),e=q*q*(3-2*q);return a.map((v,j)=>j&&typeof v==='number'?lerp(v,b[j],e):v)}
const FIN_WAIT=300,FAT_IN=14;
function startFatal(g,k){const a=g.F[g.win],v=g.F[g.fv],d=v.x>=a.x?1:-1,gap=FIN[a.ch.id][k].g*(a.ch.scale+v.ch.scale)/2;g.phase='fatal';g.pt=0;g.fk=k;g.proj=[];g.slow=0;a.dir=d;v.dir=-d;g.fx=cl(v.x-d*gap,45,W-45);g.fvx=cl(g.fx+d*gap,45,W-45);if(Math.abs(g.fvx-g.fx)<gap-1)g.fx=cl(g.fvx-d*gap,45,W-45);
  for(const f of[a,v]){f.vx=f.vy=0;f.mv=null;f.buf=null;f.landT=0}startMv(a,'fdash');a.vx=0;v.state='daze';sfx('whoosh',{heavy:1});sfx('roar',{x:a.x})}
function endFatal(g,txt){g.phase='end';g.pt=0;g.slow=100;g.endText=txt;const v=g.F[g.fv];v.state='ko';v.koT=0;v.mv=null}
function finFx(g,[,k,x=0,y=0,p=1,c],d){const X=g.fvx+d*x,Y=G-y,A=g.F[g.win].ch.accent;g.shake=Math.max(g.shake,p*({gr:12,boom:10,ex:14,zap:6,fire:5,bone:6}[k]||2));
  if(k==='gr'){breakGround(X,Math.min(2.2,p),A);sfx('boom',{x:X});if(p>1.4)sfx('sub')}
  else if(k==='zap'){sfx(p>.7?'zap':'crackle',{x:X});flashLight(X,Y,c||A,12+16*p);if(p>1.5)g.flashV=Math.max(g.flashV||0,.12*p)}
  else if(k==='nova'){nova(X,Y,c||A,p,.6);sfx('boom',{x:X});flashLight(X,Y,c||A,40)}
  else if(k==='fire'){sfx('whoosh',{heavy:1});flashLight(X,Y,'#ff7a20',30*p);if(!quiet)for(let i=0;i<5*p;i++)puff(wx(X)+R(-.3,.3),wy(Y)+R(-.4,.5),R(0,.3),i%2?'#ff6a18':'#2a1a14',R(.6,1.2)*p**.5,R(.4,.9),.7,R(-.8,.8),R(.5,1.8))}
  else if(k==='ex'){nova(X,Y,'#ff8a2a',1.6*p**.6,.5);sfx('boom',{x:X});sfx('sub');flashLight(X,Y,'#ffb060',60);g.flashV=.25*Math.min(2,p);shockAt(X,Y,Math.min(1.3,.5*p));if(!quiet)for(let i=0;i<9*p;i++)puff(wx(X)+R(-.5,.5)*p**.5,wy(Y)+R(-.5,.5),R(-.2,.4),i%3?'#3a302a':'#ff8a30',R(.8,1.8)*p**.4,R(.5,1.3),.75,R(-2.4,2.4),R(-.3,2))}
  else if(k==='dust'||k==='dark'){sfx(k==='dark'?'shadow':'land',{x:X});if(!quiet)for(let i=0;i<10*p;i++)puff(wx(X)+R(-.5,.5),wy(Y)+R(-.3,.5),R(-.3,.4),k==='dark'?(i%2?'#1a0c2c':'#4a2280'):'#8a837a',R(.7,1.5),R(.5,1.2),.6,R(-1.3,1.3),R(.1,.9))}
  else if(k==='fw'){sfx('crackle',{x:X});flashLight(X,Y,FW[g.pt%5],30);if(!quiet)for(let i=0;i<12;i++){const a=R(0,6.3);chunk(wx(X),wy(Y),.1,Math.cos(a)*R(2,5),Math.sin(a)*R(2,5)+2,R(-1,2),R(.012,.025),FW[i%5])}}
  else if(k==='blood'||k==='wet'){sfx('wet',{x:X});blood(X,Y,d,p,30);blood(X,Y,-d,p,20)}
  else if(k==='steel')sfx('steel',{x:X});else if(k==='whoosh')sfx('whoosh',{heavy:1});else sfx(k,{x:X})}
// how the body ends. Some are hidden afterwards, some stay exactly as they were left (fz: frozen)
const FIN_HIDE=new Set(['gib','burst','crush','ash','dust','gone','light','shatter','bones','skyburst','vanish','up']),FIN_KEEP=new Set(['pin','stay','hang','flat']);
function finEnd(g,S,d){const v=g.F[g.fv],a=g.F[g.win],c=a.ch.accent,x=v.x,y=v.y-95,e=S.e,Vk=S.v[S.v.length-1];endFatal(g,S.t);sfx('ko',{x});g.shake=22;
  const bits=(n,col,s=[.02,.09],up=[1,6])=>{if(!quiet)for(let i=0;i<n;i++){const q=R(0,6.3);chunk(wx(x)+R(-.25,.25),wy(y)+R(-.8,.8),R(-.2,.25),Math.cos(q)*R(.5,4),R(...up),Math.sin(q)*R(.4,3),R(...s),Array.isArray(col)?col[i%col.length]:col)}},
    smoke=(n,cols,s=1.3)=>{if(!quiet)for(let i=0;i<n;i++)puff(wx(x)+R(-.3,.3),wy(y)+R(-.8,.8),R(-.1,.4),cols[i%cols.length],R(.7,1)*s,R(.7,1.7),.7,R(-.8,.8),R(.2,1.3))};
  if(e==='gib'||e==='burst'){gibs(x,y,d);nova(x,y,e==='burst'?'#ff7a2a':c,e==='burst'?2.6:.9,e==='burst'?.6:.3);for(const s of['bone','wet','boom','sub'])sfx(s,{x});shockAt(x,y,1.2);g.flashV=.3;g.punch=1;if(e==='burst')smoke(12,['#ff7a2a','#2a1c16','#5a1408'],1.6)}
  else if(e==='crush'){gibs(x,G-14,d);for(let i=0;i<5;i++)splat(wx(x)+R(-.7,.7),R(-.4,.6),R(1.2,2.4),5);for(const s of['bone','wet','sub'])sfx(s,{x});lensBlood(6);g.punch=.8}
  else if(e==='flat'){for(let i=0;i<4;i++)splat(wx(x)+R(-.5,.5),R(-.2,.4),R(1.4,2.2),4);sfx('bone',{x});sfx('wet',{x})}
  else if(e==='ash'||e==='dust'){const D=e==='dust'?['#8d867b','#a89f90','#6e675e']:['#1a1614','#3a2f2a','#ff7a2a'];bits(60,D,[.012,.045],[.2,3]);smoke(16,e==='dust'?D:['#2a2420','#4a3a32','#15100e'],1.5);sfx('whoosh',{heavy:1})}
  else if(e==='shatter'){bits(110,[S.shard,S.shard,'#e8e8f0'],[.03,.13],[.5,6]);nova(x,y,c,.9,.3);for(const s of['steel','bone','boom'])sfx(s,{x});shockAt(x,y,1);g.flashV=.25;g.punch=.8}
  else if(e==='bones'){bits(60,['#e6dcc2','#cfc3a4'],[.02,.07],[.2,2.4]);sfx('bone',{x});sfx('bone',{x})}
  else if(e==='skyburst'){if(!quiet)for(let k=0;k<5;k++)nova(x+R(-90,90),v.y-95+R(-70,70),FW[k],1.8+k*.3,.6+k*.12);bits(130,FW,[.015,.04],[1,8]);for(const s of['boom','crackle','sub'])sfx(s,{x});blood(x,y,1,1.6,60);g.flashV=.35;shockAt(x,y,1)}
  else if(e==='light'){nova(x,y,'#ffe9a8',3,.8);bits(40,'#ffe9a8',[.01,.025],[1,5]);sfx('zap',{x});g.flashV=.4}
  else if(e==='gone'){nova(x,Math.min(y,G-20),c,1.5,.5);sfx('shadow',{x})}
  else if(e==='vanish'){smoke(12,['#2f8a55','#e8e0c0'],1.2);sfx('whoosh',{heavy:1});sfx('shadow',{x})}
  else if(e==='fly'){v.vy=-9;v.vx=d*13;v.ground=false;v.x=cl(v.x,45,W-45);sfx('hhit',{x})}
  else if(e==='husk'){smoke(8,['#3a3432','#1c1816'],1.1)}
  if(FIN_KEEP.has(e)||(e==='drop'&&Math.abs(Vk[3]%1)>.15)){v.state='held';v.fz=1}else if(e==='drop'||e==='husk'){v.y=G;v.vx=v.vy=0;v.ground=true}
  if(FIN_HIDE.has(e)){v.x=cl(v.x,45,W-45);v.y=G;v.vx=v.vy=0;v.fz=1}
  if(a.state==='doom'){a.state='idle'}a.y=G;a.ground=true;a.x=cl(a.x,45,W-45)}
function fatalStep(g){const a=g.F[g.win],v=g.F[g.fv],n=++g.pt,d=finD(g);a.t++;v.t++;
  if(n<=FAT_IN){a.y=lerp(a.y,G,.35);a.ground=true;if(!v.ground){v.vy+=.62;v.y+=v.vy;if(v.y>=G){v.y=G;v.ground=true}}
    const q=(n/FAT_IN)**2;a.x=lerp(a.x,g.fx,q);v.x=lerp(v.x,g.fvx,q);if(v.y<G)v.y=lerp(v.y,G,.4);a.mt=Math.min(a.mt+1,9);if(n===FAT_IN){v.ground=true;a.state='idle';a.mv=null}return}
  const S=finS(g),m=n-FAT_IN,A=finAt(S.a,m),V=finAt(S.v,m),k=(a.ch.scale+v.ch.scale)/2;
  a.x=lerp(a.x,g.fvx+d*A[1]*k,.55);a.y=G-A[2];a.ground=A[2]<1;v.x=g.fvx+d*V[1];v.y=G-V[2];v.ground=Math.abs(V[2])<1;if(Math.abs(v.x-a.x)>24)a.dir=Math.sign(v.x-a.x);
  if(a.state==='attack'){const M=a.mv;if(++a.mt>M.s+M.a+M.r){a.state='idle';a.mv=null}}else a.mt++;
  for(const K of S.a){const M=K[3]&&a.ch.mv[K[3]];if(M&&K[3]!=='throw'){if(m===Math.max(1,K[0]-M.s-1)){startMv(a,K[3]);a.vx=0;sfx('whoosh',{heavy:1})}}else if(K[3]&&m===Math.max(1,K[0])){a.state=K[3]==='idle'?'idle':'doom';a.fp=K[3];a.mv=null;a.mt=0}}
  for(const K of S.v)if(K[4]&&m===Math.max(1,K[0])){v.state=K[4];v.stun=999;v.koT=0;if(K[4]==='hurt')v.hurtId=(v.hurtId||0)+1}
  for(const[t,h,p,b]of S.h)if(m===t){const y=v.y-h*v.ch.scale;if(v.state==='hurt'||v.state==='daze'){v.state='hurt';v.stun=999;v.hurtId=(v.hurtId||0)+1;v.hurtClip=h>125?'Hit_Head':'Hit_Chest'}v.flash=5;g.hitstop=Math.round(2+p*4);g.shake=Math.max(g.shake,8*p);g.punch=.35*p;
    blood(v.x-d*12,y,d,.6+p*.55,20+p*34|0);flashLight(v.x,y,a.ch.accent,16*p);shockAt(v.x,y,.35+p*.3);sfx('hhit',{x:v.x});sfx('wet',{x:v.x});if(p>1.2)sfx('sub');lensBlood(p>1.4?5:1);if(b!==undefined)xray(v,a,b)}
  for(const e of S.fx)if(m===e[0])finFx(g,e,d);
  if(m>=S.n)finEnd(g,S,d)}

// ----- projectiles, ultimates, particles
const FLOAT={hex:150,barrage:210}; // supers where the champion rises into the air
// Every super deals SUPER damage in total, however many hits it has. Each hit takes its share (its own dmg is only its weight) of what is
// left, counted over the hits still to come, so a part that misses is made up by the next ones and the last one brings the rest.
const SUPER=200;
const toCome=q=>q.tick?q.dmg*Math.min(Math.max(0,Math.floor((q.life-1)/q.tick)),q.max?q.max-(q.n||0):99):(q.done?0:q.dmg||0)+(q.loop&&!q.half?115:0);
function superHit(p,t,kb,stun,x,y,m={}){const a=p.o,rest=game.proj.reduce((n,q)=>n+(q.ult&&q.o===a&&q.life>0?toCome(q):0),0),dmg=rest?Math.round(a.supLeft*p.dmg/(p.dmg+rest)):a.supLeft;
  if(dmg>0&&hit(a,t,dmg,kb,stun,x,y,1,rest?{mid:1}:m))a.supLeft-=dmg}
function proj(f,o){game.proj.push({o:f,vx:0,vy:0,delay:0,life:60,kb:6,stun:20,col:f.ch.accent,age:0,...o})}
function ultFx(f,o){const c=f.ch,d=f.dir,s=c.scale;game.shake=20;f.supLeft=SUPER;for(const t of foes(f)){if(t.state==='attack'){t.state=t.ground?'idle':'jump';t.mv=null;t.vx=0}if(!t.ground&&t.state!=='ko')t.vy=Math.max(t.vy,20)} // it stops a lunge, and anyone in the air is forced down into it
  switch(c.ult){
  case'storm':for(let i=0;i<7;i++)proj(f,{kind:'column',x:o.x,off:i?SR(-45,45):0,follow:1,y:G/2,w:80,h:G,delay:6+i*11,life:12,dmg:57,kb:4,stun:34,unb:1});break;
  case'prism':{const x0=f.x+d*60,x1=d>0?W+300:-300;proj(f,{kind:'prism',x:(x0+x1)/2,x0,y:f.y-112*s,w:Math.abs(x1-x0),h:110,delay:20,life:60,dmg:19,kb:2,stun:16,tick:5,unb:1,dir:d});game.flashV=.25;break}
  case'pandas':for(let i=0;i<5;i++){const big=i===4;proj(f,{kind:'panda',x:f.x+d*45,y:G-45,vx:d*(big?12:10),delay:22+i*10,w:big?100:72,h:big?110:84,dmg:big?50:30,kb:big?15:3,stun:big?44:30,unb:1,ult:1,kd:big?1:0,big:big?1:0,life:120,dir:d})}sfx('whoosh',{heavy:1});break;
  case'webs':for(let i=0;i<6;i++){const end=i===5;proj(f,{kind:'web',wi:i,x:f.x+d*60,y:f.y-138*s,vx:d*30,home:1,spd:30,delay:12+i*10,w:64,h:44,dmg:end?52:27,kb:end?14:1,stun:end?44:30,unb:1,ult:1,kd:end?1:0,life:70,dir:d})}break; // left, right, left ... three webs from each hand
  case'claws':for(let i=0;i<10;i++){const big=i===9;proj(f,{kind:'claw',x:f.x-d*10,y:f.y-(big?140:150+((i%3)-1)*28)*s,vx:d*(big?24:21),home:1,spd:big?24:21,delay:14+i*6,w:big?90:60,h:big?60:36,dmg:big?46:17,kb:big?15:2,stun:big?44:30,unb:1,ult:1,kd:big?1:0,big:big?1:0,life:80,dir:d})}sfx('steel',{x:f.x});break;
  case'field':proj(f,{kind:'field',x:f.x+d*70*s,y:f.y-128*s,vx:d*13,delay:26,w:130,h:220,dmg:205,kb:16,stun:48,kd:1,unb:1,life:110,dir:d});sfx('zap',{x:f.x});game.flashV=.2;break;
  case'portal':proj(f,{kind:'portal',dmg:1,x:o.x,y:G,vi:game.F.indexOf(o),w:1,h:1,life:400});game.flashV=.25;break;
  case'eyebeam':{const x0=f.x+d*34,x1=d>0?W+300:-300;proj(f,{kind:'beam',eye:1,x:(x0+x1)/2,x0,y:f.y-132*s,w:Math.abs(x1-x0),h:110,delay:14,life:66,dmg:19,kb:2,stun:16,tick:5,unb:1,dir:d});game.flashV=.3;break}
  case'fingers':{const x0=f.x+d*60,x1=d>0?W+300:-300;proj(f,{kind:'beam',volt:1,x:(x0+x1)/2,x0,y:f.y-132*s,w:Math.abs(x1-x0),h:120,delay:14,life:66,dmg:19,kb:2,stun:16,tick:5,unb:1,dir:d});game.flashV=.3;break}
  case'corebeam':{const x0=f.x+d*28,x1=d>0?W+300:-300;proj(f,{kind:'beam',x:(x0+x1)/2,x0,y:f.y-132*s,w:Math.abs(x1-x0),h:110,delay:16,life:62,dmg:19,kb:2,stun:16,tick:5,unb:1,dir:d});game.flashV=.3;break}
  case'beam':{const x0=f.x+d*55,x1=d>0?W+300:-300;proj(f,{kind:'beam',x:(x0+x1)/2,x0,y:f.y-118*s,w:Math.abs(x1-x0),h:120,delay:18,life:55,dmg:19,kb:2,stun:16,tick:5,unb:1,dir:d});break}
  case'clones':for(let i=0;i<7;i++){const r=i%2;proj(f,{kind:'slash',x:r?W+150:-150,y:G-95,vx:r?-34:34,w:100,h:180,delay:i*9,life:70,dmg:36,kb:3,stun:30,unb:1,pierce:1})}break;
  case'quake':proj(f,{kind:'quake',x:W/2,y:G-30,w:W*2,h:60,delay:24,life:26,dmg:165,kb:16,stun:50,unb:1});break;
  case'quartet':[-60,60,-35,0].forEach((off,i)=>proj(f,{kind:'slam',x:o.x,off,follow:1,y:G-45,w:130,h:110,delay:16+i*6,life:8,dmg:36,kb:7,stun:32,unb:1,kd:i===3?1:0}));break;
  case'verdict':proj(f,{kind:'cleave',x:f.x+d*80,y:f.y-100*s,vx:d*30,w:150,h:240,delay:12,life:46,dmg:200,kb:18,stun:46,unb:1,kd:1,pierce:1,dir:d});break;
  case'hex':for(let i=0;i<8;i++){const a=-PI/2+(i-3.5)*.42;proj(f,{kind:'hexbolt',x:f.x+Math.cos(a)*70,y:f.y-110*s+Math.sin(a)*60,vx:Math.cos(a)*7,vy:Math.sin(a)*7,home:1,spd:15,w:44,h:44,delay:4+i*6,life:150,dmg:18,kb:3,stun:26,unb:1})}
    proj(f,{kind:'hexburst',x:o.x,y:G-130,w:150,h:260,delay:72,life:22,dmg:56,kb:9,stun:40,unb:1,kd:1,follow:1});break;
  case'thunder': // the storm he called answers: one great bolt, four forks while you are held in it, then the thunderclap
    proj(f,{kind:'thunder',x:o.x,y:G/2,w:150,h:G,delay:10,life:14,dmg:72,kb:5,stun:44,unb:1,follow:1,big:1});
    for(let i=0;i<4;i++)proj(f,{kind:'thunder',x:o.x,y:G/2,w:110,h:G,delay:27+i*8,life:10,dmg:18,kb:2,stun:30,unb:1,follow:1,big:0});
    proj(f,{kind:'thunder',x:o.x,y:G/2,w:190,h:G,delay:64,life:16,dmg:50,kb:14,stun:40,unb:1,kd:1,follow:1,big:2});break;
  case'barrage':for(let i=0;i<10;i++){const a=-PI/2+(i-4.5)*.3;proj(f,{kind:'missile',x:f.x,y:f.y-120*s,vx:Math.cos(a)*9,vy:Math.sin(a)*9,home:1,spd:17,w:40,h:40,delay:3+i*5,life:150,dmg:19,kb:4,stun:24,unb:1})}break;
  case'ricochet':proj(f,{kind:'shield',x:f.x+d*70,y:f.y-110*s,vx:d*26,w:96,h:96,dmg:66,kb:8,stun:30,life:300,pierce:1,unb:1,bounce:3,dir:d,big:1});break;
  case'swarm': // butterflies pour from both hands, cover the opponent and wear them down; then the swarm bursts apart
    proj(f,{kind:'swarm',x:o.x,y:G-135,w:190,h:330,delay:14,life:72,dmg:14,kb:0,stun:18,tick:7,unb:1,follow:1});
    proj(f,{kind:'scatter',x:o.x,y:G-135,w:240,h:340,delay:88,life:12,dmg:72,kb:15,stun:44,unb:1,kd:1,pierce:1});break;
  case'discshot': // the round shield is thrown, finds the opponent, swings wide and comes back into them: three hits, then home to his arm
    {const x0=f.x+d*55,far=cl(o.x+d*140,40,W-40),a=Math.max(150,Math.abs(far-x0)/2),cx=x0+d*a,cy=G-140;proj(f,{kind:'disc',x:x0,y:cy,delay:10,loop:1,cx,cy,ra:a,rb:95,th:d>0?PI:0,om:(d>0?-1:1)*PI*2/90,trav:0,w:84,h:84,dmg:95,kb:1,stun:60,life:200,unb:1,pierce:1,n:0,dir:d})}sfx('whoosh',{heavy:1});sfx('steel',{x:f.x});break;
  case'smog': // green smoke thrown from both hands: it rolls to the opponent, swallows them and chokes them, then blows apart
    proj(f,{kind:'smog',x:f.x+d*60,y:f.y-125*s,vx:d*18,home:1,spd:20,w:190,h:300,life:104,dmg:14,kb:0,stun:18,tick:7,max:10,unb:1,dir:d});
    proj(f,{kind:'smogburst',x:o.x,y:G-135,w:260,h:340,delay:106,life:14,dmg:70,kb:15,stun:44,unb:1,kd:1,follow:1,pierce:1});sfx('shadow',{x:f.x});sfx('whoosh',{heavy:1});break;
  case'smash':{const tx=cl(o.x-f.dir*70,45,W-45);f.vy=-22;f.vx=(tx-f.x)/34;f.y-=1;f.ground=false;f.smashT=0;sfx('whoosh',{heavy:1});dust(f.x);break}
  case'clap':proj(f,{kind:'clap',x:f.x+d*90,y:f.y-120*s,vx:d*20,w:150,h:320,delay:12,life:70,dmg:190,kb:20,stun:50,unb:1,kd:1,pierce:1,dir:d});break;
  case'cocoon':proj(f,{kind:'cocoon',x:o.x,y:G-100,w:130,h:230,delay:8,life:90,pierce:1,dmg:30,kb:0,stun:95,unb:1,follow:1});
    for(let i=0;i<6;i++){const r=i%2;proj(f,{kind:'swing',x:r?W+150:-150,y:G-110,vx:r?-36:36,w:100,h:200,delay:26+i*9,life:70,dmg:34,kb:3,stun:30,unb:1,pierce:1})}break;
  case'meteor':for(let i=0;i<9;i++)proj(f,{kind:'meteor',x:o.x+SR(-110,110),y:-80-i*70,vy:14,w:80,h:80,dmg:i<8?21:40,life:200,kb:i<8?2:14,stun:i<8?26:44,kd:i<8?0:1,delay:i*7,unb:1});break}}
// Mayavi's super: a portal swallows the opponent where they stand, a second one tears open in the sky and drops them;
// only the landing hurts. Everything lives on the projectile (numbers only), so rollback and online play stay in sync.
function portalStep(g,p){const v=g.F[p.vi];p.age++;if(!v||v.state==='ko'){p.life=0;return}
  if(p.age===1){p.grd=v.state==='block'?1:0;sfx('shadow',{x:p.x});sfx('whoosh',{heavy:1});g.shake=10;flashLight(p.x,G-20,p.col,24)}
  if(p.age<=60){const k=Math.min(1,p.age/38);v.state='hurt';v.mv=null;v.stun=Math.max(v.stun,30);v.vx=0;v.vy=0;v.x+=(p.x-v.x)*.2;v.y=G+k*k*420;v.ground=true;
    if(p.age%3===0)addPart({x:p.x+R(-70,70),y:G-R(0,10),vx:R(-1,1),vy:R(-6,-1),life:22,max:22,c:p.col,sz:R(3,6),type:'spark',add:1});
    if(p.age===34){sfx('boom',{x:p.x});g.shake=14}return}
  if(p.age===61){v.x=p.x;v.y=70;v.vy=9;v.vx=0;v.ground=false;v.state='hurt';v.stun=60;sfx('whoosh',{heavy:1});sfx('shadow',{x:p.x});g.flashV=.2;burst(p.x,60,p.col,22);return}
  v.state='hurt';v.stun=Math.max(v.stun,20);v.vx=0;
  if(v.ground||v.y>=G){p.life=0;v.inv=0;g.shake=34;g.flashV=.4;dust(v.x);breakGround(v.x,1.8,p.col);shockAt(v.x,G-20,1.2);burst(v.x,G,p.col,32);flashLight(v.x,G-30,p.col,44);sfx('boom',{x:v.x});sfx('hhit',{x:v.x});if(p.grd)v.state='block';superHit(p,v,6,50,v.x,G-60,{kd:1})}
  if(p.age>220)p.life=0}
function updProj(){const g=game;
  for(const p of g.proj){if(p.delay>0){p.delay--;if(p.follow)p.x=cl(other(p.o).x+(p.off||0),40,W-40);
      if(p.kind==='field'){const f=p.o,d=p.dir; // the forming field forces the two apart, so the shield has room to fly
        if(foes(f).some(t=>Math.abs(t.x-f.x)<340))f.vx=-d*7;for(const t of foes(f))if(Math.abs(t.x-f.x)<340&&t.state!=='ult')t.vx=d*6;p.x=f.x+d*70*f.ch.scale}
      continue}
    if(p.kind==='portal'){portalStep(g,p);continue}
    if(p.loop){const ox=p.x,oy=p.y;p.th+=p.om;p.trav+=Math.abs(p.om);const t=other(p.o),nx=p.cx+p.ra*Math.cos(p.th),y0=p.cy+p.rb*Math.sin(p.th),ny=lerp(y0,t.y-95*t.ch.scale,Math.max(0,1-Math.abs(nx-t.x)/160)); // dips through them on both passes
      p.vx=nx-ox;p.vy=ny-oy;
      if(p.trav>=PI&&!p.half){p.half=1;p.done=0;p.dmg=115;p.kb=14;p.stun=44;p.kd=1} // back over the top: free to strike once more
      if(p.trav>=PI*2){p.life=0;p.o.catchT=18;sfx('steel',{x:p.x});sfx('block',{x:p.x});burst(p.x,p.y,p.col,10)}}
    if(p.kind==='disc'&&!p.loop){if(p.away>0&&--p.away===0&&p.n<3)p.done=0; // swung wide: free to strike again
      if(p.n>=3&&!(p.away>0)){const dx=p.o.x-p.x,dy=p.o.y-120*p.o.ch.scale-p.y,dl=Math.hypot(dx,dy)||1;p.vx+=(dx/dl*26-p.vx)*.2;p.vy+=(dy/dl*26-p.vy)*.2;if(dl<60){p.life=0;p.o.catchT=18;sfx('steel',{x:p.x});sfx('block',{x:p.x});burst(p.x,p.y,p.col,10)}}}
    if(p.home&&!(p.away>0)){const t=other(p.o),dx=t.x-p.x,dy=t.y-95*t.ch.scale-p.y,dl=Math.hypot(dx,dy)||1;p.vx+=(dx/dl*p.spd-p.vx)*.14;p.vy+=(dy/dl*p.spd-p.vy)*.14}
    if(p.kind==='meteor'){const t=other(p.o),n=(t.y-90*t.ch.scale-p.y)/p.vy;if(n>0)p.vx=(cl(t.x,40,W-40)-p.x)/Math.max(1,n)} // steers so that it lands on them, wherever they are
    if(p.dec){const was=Math.sign(p.vx);p.vx=cl(p.vx-p.dir*p.dec,-(p.vmax||24),p.vmax||24);if(Math.sign(p.vx)!==was&&!p.back){p.back=1;p.done=0}if(p.back&&Math.abs(p.x-p.o.x)<50)p.life=0} // boomerang: flies out, comes back, can hit on both passes
    if(p.bounce!==undefined&&((p.x<50&&p.vx<0)||(p.x>W-50&&p.vx>0))){if(p.bounce>0){p.vx*=-1;p.bounce--;p.done=0;sfx('steel',{x:p.x});g.shake=8;burst(p.x,p.y,p.col,12)}else{p.dec=1.3;p.dir=Math.sign(p.vx);p.bounce=undefined}}
    p.age++;p.x+=p.vx;p.y+=p.vy;p.life--;const t0=other(p.o);
    if(p.age===1&&p.kind==='slam'){sfx('drum',{x:p.x});sfx('boom',{x:p.x});g.shake=14;burst(p.x,G,p.col,14)}
    if(p.age===1&&p.kind==='hexburst'){sfx('zap',{x:p.x});sfx('boom',{x:p.x});g.shake=18;g.flashV=.25;burst(p.x,G,p.col,24);flashLight(p.x,G-120,p.col,30)}
    if(p.age===1&&p.kind==='hexbolt')sfx('shadow',{x:p.x});
    if(p.age===1&&(p.kind==='missile'||p.kind==='web'))sfx('whoosh',{});
    if(p.kind==='smog'&&p.age%2===0)addPart({x:p.x+R(-80,80),y:p.y+R(-110,110),vx:R(-1.5,1.5),vy:R(-3,-.5),life:30,max:30,c:Math.random()<.5?'rgba(70,170,80,.35)':'rgba(30,110,50,.35)',sz:R(10,22),type:'dot'});
    if(p.kind==='smog'&&p.age%7===0)sfx('shadow',{x:p.x});
    if(p.age===1&&p.kind==='smogburst'){sfx('boom',{x:p.x});sfx('whoosh',{heavy:1});g.shake=24;g.flashV=.3;burst(p.x,p.y,'#8fe06a',28);flashLight(p.x,p.y,'#5fd060',34)}
    if(p.kind==='chakri'&&p.age%2===0)addPart({x:p.x+R(-20,20),y:G-R(4,14),vx:-p.dir*R(1,6),vy:R(-9,-3),g:.5,life:16,max:16,c:FW[(Math.random()*5)|0],sz:R(2,4),type:'spark',add:1});
    if(p.age===1&&p.kind==='swarm'){sfx('whoosh',{heavy:1});sfx('shadow',{x:p.x});g.shake=8;flashLight(p.x,p.y,p.col,18);g.proj.forEach(q=>{if(q.o===p.o&&q.kind==='scatter')q.x=p.x})}
    if(p.kind==='swarm'&&p.age%7===0)sfx('whoosh',{});
    if(p.age===1&&p.kind==='scatter'){sfx('boom',{x:p.x});sfx('whoosh',{heavy:1});g.shake=24;g.flashV=.4;burst(p.x,p.y,p.col,30);burst(p.x,p.y,'#8fb8ff',24);flashLight(p.x,p.y,p.col,34)}
    if(p.age===1&&p.kind==='second')sfx('whoosh',{});
    if(p.age===1&&p.kind==='thunder'){sfx('zap',{x:p.x});if(p.big){sfx('boom',{x:p.x});sfx('drum',{x:p.x});g.flashV=p.big>1?.5:.35}g.shake=p.big>1?30:p.big?22:10;burst(p.x,G,p.col,p.big?30:10);flashLight(p.x,G-120,p.col,p.big?40:18)}
    if(p.age===1&&p.kind==='clap'){sfx('boom',{x:p.x});sfx('hhit',{x:p.x});g.shake=28;g.flashV=.35}
    if(p.age===1&&p.kind==='cocoon')sfx('shadow',{x:p.x});
    if(p.kind==='disc'&&p.age%3===0)addPart({x:p.x+R(-16,16),y:p.y+R(-16,16),vx:R(-2,2),vy:R(-2,2),life:12,max:12,c:p.age%2?p.col:'#3cc9bd',sz:R(2,4),type:'spark',add:1});
    if(p.kind==='missile')addPart({x:p.x,y:p.y,vx:-p.vx*.1,vy:-p.vy*.1-.3,life:22,max:22,c:'rgba(190,190,200,.5)',sz:R(4,8),type:'dot'});
    if(p.kind==='hammer'&&p.age%3===0)addPart({x:p.x+R(-20,20),y:p.y+R(-20,20),vx:R(-3,3),vy:R(-3,3),life:10,max:10,c:p.col,sz:2,type:'spark',add:1});
    if(p.kind==='hex'||p.kind==='hexbolt')addPart({x:p.x+R(-6,6),y:p.y+R(-6,6),vx:-p.vx*.15,vy:-p.vy*.15,life:16,max:16,c:p.col,sz:R(3,7),type:'dot',add:1});
    if(p.age===1&&p.kind==='cleave'){sfx('steel',{x:p.x});sfx('boom',{x:p.x});g.shake=22;g.flashV=.35}
    if(p.age===1&&(p.kind==='column'||p.kind==='beam'||p.kind==='prism'||p.kind==='quake')){sfx(p.kind==='quake'?'boom':'zap');g.shake=p.kind==='quake'?24:12;if(p.kind==='column'){burst(p.x,G,p.col,16);flashLight(p.x,G-120,p.col,30)}}
    if(p.kind==='beam'&&p.age%4===0)flashLight(t0.x,p.y,p.col,14);
    if(p.kind==='prism'&&p.age%4===0)flashLight(t0.x,p.y,['#ff4a4a','#ffd04a','#4aff7a','#4ab0ff','#c04aff'][(p.age/4|0)%5],18);
    if(p.kind==='quake'&&p.age%2)addPart({x:R(0,W),y:G,vx:R(-2,2),vy:R(-14,-6),g:.6,life:40,max:40,c:'#6a5a4a',sz:R(5,12),type:'rock'});
    if(p.kind==='fire'||p.kind==='meteor')addPart({x:p.x+R(-8,8),y:p.y+R(-8,8),vx:-p.vx*.2,vy:-p.vy*.2-1,life:18,max:18,c:p.col,sz:R(4,9),type:'dot',add:1});
    for(const t of(g.F.length>2?foes(p.o):[t0])){if(p.life<=0)break;
    if(ov(p,hurtBox(t))){if(p.tick){if(p.age%p.tick===0&&!(p.n>=p.max)){p.n=(p.n||0)+1;p.ult?superHit(p,t,p.kb,p.stun,t.x,p.y):hit(p.o,t,p.dmg,p.kb,p.stun,t.x,p.y,p.unb);if(p.kind==='smog')t.vx=0;if(p.kind==='swarm')t.vx=cl((p.x-t.x)*.15,-6,6)}}else if(!p.done){p.done=1;const m=p.kd||p.launch?{kd:p.kd,launch:p.launch}:undefined;if(p.ult)superHit(p,t,p.kb,p.stun,t.x,p.y,m);else hit(p.o,t,p.dmg,p.kb,p.stun,t.x,p.y,p.unb,m);if(p.kind==='disc'&&p.loop){p.n++;sfx('steel',{x:p.x});g.shake=p.half?24:12;if(p.half)g.flashV=.35;burst(p.x,p.y,p.col,p.half?26:14);flashLight(p.x,p.y,p.col,p.half?32:16)}
    if(p.kind==='disc'&&!p.loop){const sd=Math.sign(p.vx)||p.dir;p.n++;p.away=15;p.vx=-sd*15;p.vy=p.n%2?-13:-7;sfx('steel',{x:p.x});g.shake=p.n>2?24:12;if(p.n>2)g.flashV=.35;burst(p.x,p.y,p.col,p.n>2?26:12);flashLight(p.x,p.y,p.col,p.n>2?32:16);if(p.n===2){p.dmg=90;p.kb=15;p.kd=1}if(p.n>=3)p.home=0}if(p.pull&&t.state==='hurt')t.vx=(Math.sign(p.o.x-t.x)||1)*13;if(p.kind==='missile'){sfx('boom',{x:p.x});g.shake=6;flashLight(p.x,p.y,p.col,10)}if(!p.pierce&&p.kind!=='column'&&p.kind!=='thunder'){p.life=0;burst(p.x,p.y,p.col,16)}}}
    }
    if(p.kind==='meteor'&&p.y>G-30&&p.life>0){p.life=0;burst(p.x,G,p.col,20);breakGround(p.x,.8,p.col);flashLight(p.x,G-40,p.col,20);g.shake=8;sfx('boom')}}
  g.proj=g.proj.filter(p=>p.life>0&&p.x>-400&&p.x<W+400)}
// comic sound words in a jagged burst balloon


function burst(x,y,c,n){if(quiet)return;for(let i=0;i<n;i++){const a=R(0,PI*2),v=R(1.5,7.5);launch(0,wx(x)+R(-.04,.04),wy(y)+R(-.04,.04),R(.1,.3),Math.cos(a)*v,Math.sin(a)*v+1,R(-1.5,2.5),R(.008,.019),R(.22,.6),c,8,1.4)}}
function dust(x){for(let i=0;i<3;i++)puff(wx(x)+R(-.3,.3),.12,R(-.2,.3),'#9a948c',R(.5,.9),R(.4,.7),.28,R(-.9,.9),.15);for(let i=0;i<9;i++)launch(3,wx(x)+R(-.2,.2),.03,R(-.2,.4),R(-1.6,1.6),R(.5,2),R(-.5,1),R(.008,.02),R(.3,.6),'#6a635b')}
function updParts(){for(const p of game.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g||0;p.vx*=.95;p.life--}game.parts=game.parts.filter(p=>p.life>0)}

// ----- main step (60 per second)
const passing=f=>f.pass&&f.state==='attack'&&f.mv.fdash; // a dash from close up goes through to the other side
function step(){const g=game;g.t++;updParts();
  if(g.vsT>0&&g.phase==='intro'){const n=g.F.length*ENT_T,skip=(g.net?g.netIn:g.mode==='pvp'?MAP.map(m=>readInput([m])):[readInput([SOLO])]).some(i=>i&&(i.P||i.K||i.S));if(!g.net)pressed.clear();
    if(skip)g.vsT=g.vsT>n?n:Math.floor((g.vsT-1)/ENT_T)*ENT_T;else g.vsT--; // punch, kick or super skips to the next part
    if(g.vsT===n+VS_T-38)sfx('boom');const E=entrance(g);if(E){const p=Math.round(E.k*ENT_T);if(p===0)sfx('whoosh',{heavy:1});if(p===Math.ceil(ENT_T*ENT_WALK))sfx('boom',{x:E.f.x})}return} // VS screen and entrances
  if(g.xrT>0){if(--g.xrT===XR_K)xrSnap(g);return}
  if(g.cine){const cf=g.cine.f;if(FLOAT[cf.ch.ult]){cf.y+=(G-FLOAT[cf.ch.ult]-cf.y)*.05;cf.vy=0;cf.ground=false;if(g.t%3===0)addPart({x:cf.x+R(-30,30),y:cf.y+R(-10,10),vx:R(-.5,.5),vy:R(1,3),life:26,max:26,c:cf.ch.accent,sz:R(3,6),type:'dot',add:1})}
    if(--g.cine.t<=0){const f=g.cine.f,n=g.proj.length;ultFx(f,other(f));for(let i=n;i<g.proj.length;i++)g.proj[i].ult=1;g.ultEnd=g.t+300;g.cine=null}return}
  if(g.hitstop>0){g.hitstop--;return}
  if(g.slow>0){g.slow--;if(g.t%3)return}
  if(g.phase==='fatal'){fatalStep(g);if(!g.net)pressed.clear();return}
  if(g.phase==='intro'){g.pt++;if(g.pt===8)voice(g.wins[0]===1&&g.wins[1]===1?'final_round':'round_'+Math.min(3,g.round));if(g.pt===62)voice('fight');if(g.pt>=100)g.phase='fight'}
  else if(g.phase==='end'){g.pt++;if(g.pt===70)g.F.forEach(f=>{if(f.pi===g.win&&f.state!=='ko'){f.state='win';f.mv=null}});if(g.pt===220)nextRound()}
  const fin=g.phase==='finish';if(fin){const v=g.F[g.fv],a=g.F[g.win];if(++g.pt===20)sfx('roar');if(g.pt%64===40)sfx('sub');
    if(g.pt>FIN_WAIT){endFatal(g,'K.O.');v.vy=-5;v.vx=(Math.sign(v.x-a.x)||1)*4;v.ground=false;sfx('ko',{x:v.x})}}
  for(const f of g.F){const o=fin&&f.pi===g.win?g.F[g.fv]:other(f);
    if(fin&&g.phase==='finish'){if(f.pi===g.win){const cpu=g.mode==='cpu'||(g.mode==='ai'&&f.pi),i=g.net?g.netIn[f.pi]:cpu?{}:g.mode==='pvp'?readInput([MAP[f.pi]]):readInput([SOLO]),free=f.ground&&['idle','walk','block','crouch'].includes(f.state);
        const k=cpu?(g.pt>75?(g.round+o.pi+f.hp)%3|0:-1):i.G||i.S||(i.P&&i.K)?2:i.K?1:i.P?0:-1;if(free&&g.pt>26&&k>=0){startFatal(g,k);if(!g.net)pressed.clear();return}
        if(f.lock>0)f.lock--;else control(f,o,{...i,P:false,K:false,G:false,S:false})}
      upd(f,o);if(f.pi===g.fv&&f.state==='idle'){f.state='daze';f.vx=0;f.mv=null}continue}
    const superOn=g.phase==='fight'&&g.t<(g.ultEnd||0)&&g.F.some(x=>x.state==='ult'||g.proj.some(p=>p.ult&&p.o===x));
    if(superOn){if(f.state==='walk'){f.state='idle';f.vx=0}if(f.lock>0)f.lock--}
    else if(g.phase==='fight'){const inp=g.net?g.netIn[f.pi]:g.mode==='pvp'?readInput([MAP[f.pi]]):f.pi||g.mode==='cpu'?ai(f,o):readInput([SOLO]);if(f.lock>0)f.lock--;else control(f,o,inp)}
    else if(['walk','block','crouch'].includes(f.state))f.state='idle',f.vx=0;
    upd(f,o)}
  if(!g.net)pressed.clear();
  for(let i=0;i<g.F.length;i++)for(let j=i+1;j<g.F.length;j++){const a=g.F[i],b=g.F[j];if(a.state!=='ko'&&b.state!=='ko'&&!passing(a)&&!passing(b)&&a.state!=='grabbed'&&b.state!=='grabbed'&&Math.abs(a.y-b.y)<110){const dx=b.x-a.x,min=52*(a.ch.scale+b.ch.scale)/2;if(Math.abs(dx)<min){const push=(min-Math.abs(dx))/2*(Math.sign(dx)||1);a.x=cl(a.x-push,45,W-45);b.x=cl(b.x+push,45,W-45)}}}
  updProj();
  for(const f of g.F)if(f.chip>f.hp)f.chip=f.hp<=0?0:Math.max(f.hp,f.chip-(f.state==='hurt'?0:5));
  Music.intensity*=.995;
  if(g.phase==='fight'&&++g.ft%60===0&&--g.timer<=0)timeUp()}
function nextRound(){const g=game;g.meters=g.F.map(f=>f.meter);const w0=g.wins.findIndex(v=>v>=2);if(w0>=0){g.over=true;const w=w0;$('endT').textContent=g.picks[w].name+' wins';show('end');
    const wf=g.F[w];voice(wf.hp>=wf.ch.hp?'flawless_victory':g.mode==='ai'?(w===0?'you_win':'you_lose'):g.net?(w===NET.me?'you_win':'you_lose'):'winner');if(g.net)$('endT').textContent=w===NET.me?'You win':'You lose';Music.play('menu')}else{g.round++;startRound()}}

// ================= online play: peer-to-peer with rollback =================
// Both computers run the same fight from the same seed. Each frame they swap inputs; a missing opponent input is
// predicted, and when the real one arrives and differs, the fight rewinds to that frame and replays.
let quiet=false; // true while replaying frames: no sounds or particles the first pass already made
function addPart(p){if(!quiet&&game)game.parts.push(p)}
function rnd(){let t=game.rng=(game.rng+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296} // seeded, so both sides agree
const SR=(a,b)=>a+rnd()*(b-a);
const BITS=['L','R','U','D','P','K','G','S','B'];
const enc=i=>BITS.reduce((v,k,b)=>v|(i[k]?1<<b:0),0),dec=v=>Object.fromEntries(BITS.map((k,b)=>[k,!!(v&1<<b)]));
const SIMKEYS=['round','t','phase','pt','timer','ft','hitstop','slow','endText','win','over','rng','vsT','ultEnd','xrT','xrV','xrA','xrB','fk','fv','fx','fvx'];
function snap(g){return{g:Object.fromEntries(SIMKEYS.map(k=>[k,g[k]])),wins:[...g.wins],meters:[...g.meters],cine:g.cine?{fi:g.cine.f.pi,t:g.cine.t}:null,
  F:g.F.map(f=>{const o={};for(const k in f)if(k!=='av'&&k!=='ai'&&k!=='ch')o[k]=f[k];o.mv=f.mv?f.mv.key:null;o.buf=f.buf?{...f.buf}:null;return o}),
  proj:g.proj.map(p=>({...p,o:p.o.pi}))}}
function restore(g,s){Object.assign(g,s.g);g.wins=[...s.wins];g.meters=[...s.meters];
  s.F.forEach((o,i)=>{const f=g.F[i];for(const k in f)if(!(k in o)&&k!=='av'&&k!=='ai'&&k!=='ch')delete f[k];Object.assign(f,o);f.mv=o.mv?f.ch.mv[o.mv]:null;f.buf=o.buf?{...o.buf}:null});
  g.cine=s.cine?{f:g.F[s.cine.fi],t:s.cine.t}:null;g.proj=s.proj.map(p=>({...p,o:g.F[p.o]}))}
function stateHash(g){const s=JSON.stringify([g.F.map(f=>[f.x,f.y,f.vx,f.vy,f.hp,f.meter,f.state,f.mt,f.dir]),g.proj.map(p=>[p.x,p.y,p.life]),g.timer,g.rng,g.wins,g.phase,g.pt]);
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
  case'repick':relay(m,from);if(game)game.F?.forEach(f=>disposeAvatar(f.av));game=null;onlinePick();break}}
function onlinePick(){sel.cur=null;ON.picks=Array(ON.n).fill(null);ON.want=Array(ON.n).fill(false);$('again').hidden=false;$('rechar').hidden=false;
  sel.mode='online';sel.picks=[];$('diffRow').classList.remove('show');roomBadge();show('pick');champInfo(ROSTER[0]);pickedCheck()}
// the room code stays on screen while picking, so it can still be shared or read out
function roomBadge(){const b=$('roomBadge');b.hidden=!(sel.mode==='online'&&ON.code);if(!b.hidden){b.querySelector('b').textContent=ON.code;b.querySelector('em').textContent=ON.n>2?'1 v 1 v 1':'1 v 1'}}
function pickedCheck(){clearTags();ON.picks.forEach((v,p)=>{if(v!==null)tagCard(document.querySelectorAll('#cards .card')[v],p===ON.me?'YOU':'P'+(p+1))});matchBar(); // everyone sees what everyone picked
  const others=ON.picks.filter((v,i)=>i!==ON.me&&v!==null).length,need=ON.n-1;
  if(ON.picks[ON.me]===null){$('pickT').textContent=`Choose your champion · you are Player ${ON.me+1}${ON.n>2?' of 3':''}`;$('pickSub').textContent=(others?`${others} of ${need} opponent${need>1?'s':''} locked in. Take your time. `:'')+PICK_HINT;return show('pick')}
  $('pickSub').textContent=`${ROSTER[ON.picks[ON.me]].name} is locked in.`;
  if(others<need){$('pickT').textContent=`Waiting for ${need-others} more pick${need-others>1?'s':''}…`;return show('pick')} // also brings the host back from the arenas when someone changes their mind
  if(ON.role==='host')show('stg');else{$('pickT').textContent='The host is choosing the arena…'}}
function onlineChose(i){ON.picks[ON.me]=i;netSend({t:'pick',p:ON.me,i});pickedCheck()} // null: unlocked again
function onlineStage(i){const picks=[...ON.picks],seed=Math.random()*2**31|0;netSend({t:'start',picks,stage:i,seed});netStart(picks,i,seed)}
const netDelay=()=>ON.n>2?cl(Math.round(ON.ping/16.7)-4,2,8):cl(Math.round(ON.ping/2/16.7)-3,2,6);
async function netStart(picks,stage,seed){ON.ready=Array(picks.length).fill(false);ON.stage=stage;NET.mid=seed;NET.pickDelay=netDelay;NET.remote=null;NET.pending=[];
  $('loadT').textContent='Loading fighters…';if(!await newMatch('net',picks.map(i=>ROSTER[i]),stage,''))return;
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
  for(const [lw,c,bl] of [[w*2.4,col,24],[w,'#fff',8]]){X.strokeStyle=c;X.lineWidth=lw;X.shadowColor=col;X.shadowBlur=bl;X.beginPath();pts.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.stroke()}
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
function drawFighterFx(f,t){const c=f.ch,s=c.scale;X.save();X.globalCompositeOperation='lighter';
  if(c.id==='kestrel'&&!f.ground)for(let i=0;i<2;i++)glow(f.x+(i?8:-8),f.y+6,16+Math.sin(t*.9+i)*4,'rgba(255,170,60,.85)',.9);
  if(f.meter>=100||f.state==='ult')glow(f.x,f.y-95*s,120*s+Math.sin(t*.2)*8,c.accent+'55',.6);
  if(c.weapon==='flame')for(const side of['Right','Left']){const [hx,hy]=handSim(f,side);for(let i=0;i<3;i++)glow(hx,hy-i*8-4,(side==='Right'?16:12)+Math.sin(t*.4+i*2)*4,'rgba(255,120,30,.8)',.9)}
  if(f.av.extra.eye){const E=f.av.extra,on=E.beam.visible,k=on?1:f.state==='attack'&&f.mv.sp?.4:0;
    if(k>.02){E.eye.getWorldPosition(_hp);const x=sx(_hp.x),y=sy(_hp.y),r=(18+46*k)*(.9+Math.sin(t*.9)*.12);glow(x,y,r,'rgba(255,70,205,.85)',.95);
      X.fillStyle='#ffc4f0';for(const[a,l,w]of[[0,2.6,.05],[PI/2,1.3,.06],[PI/4,.7,.05],[-PI/4,.7,.05]]){X.globalAlpha=.8*k;X.beginPath();X.ellipse(x,y,r*l,r*w,a,0,7);X.fill()}X.globalAlpha=1;}
    if(on&&E.beamHit){const[x,y]=E.beamHit;glow(x,y,62+Math.sin(t*1.3)*14,'rgba(255,70,205,.8)',.9);for(let i=0;i<5;i++)jag(x,y,x-f.dir*R(10,90),y+R(-80,80),4,9,c.accent,1.6)}}
  if(f.av.extra.tips)voltFx(f,t);
  if(c.id==='onyx'){const ch=f.state==='ult',k=ch&&game.cine?.f===f?1-game.cine.t/80:ch?1:0,cx=f.x+f.dir*16*s,cy=f.y-132*s;glow(cx,cy,(12+40*k)+Math.sin(t*.4)*2,'rgba(255,60,90,.9)',.9);if(k>.3)for(let i=0;i<3;i++)jag(cx,cy,cx+R(-60,60)*k,cy+R(-60,60)*k,4,8,c.accent,1.5)}
  if(c.weapon==='palms')for(const side of['Right','Left']){const [hx,hy]=handSim(f,side),hot=f.state==='attack'||f.state==='ult';glow(hx,hy,(hot?20:9)+Math.sin(t*.5)*2,'rgba(255,190,80,.85)',.9)}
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
  if(c.weapon==='shell'){const [hx,hy]=handSim(f,'Left'),hot=f.state==='attack'||f.state==='ult';glow(hx,hy-8,(hot?30:14)+Math.sin(t*.3)*3,'rgba(255,150,50,.85)',.9);if(hot)glow(hx,hy-8,52,c.accent,.4)}
  if(c.weapon==='hex')for(const side of['Right','Left']){const [hx,hy]=handSim(f,side),hot=f.state==='attack'||f.state==='ult';for(let i=0;i<3;i++)glow(hx+Math.sin(t*.2+i*2.1)*5,hy+Math.cos(t*.23+i*2.1)*5,(hot?18:11)+Math.sin(t*.4+i*2)*3,'rgba(60,255,140,.75)',.9)}
  if(c.weapon==='glaive'&&(f.state==='attack'||f.state==='ult'||t%50<5)){const w=f.av.extra.weapon;_hp.set(0,1.3,0).applyMatrix4(w.matrixWorld);_ep.set(0,.85,0).applyMatrix4(w.matrixWorld);jag(sx(_ep.x),sy(_ep.y),sx(_hp.x)+R(-12,12),sy(_hp.y)+R(-12,12),5,7,c.accent,1.6)}
  X.restore();}
// marker over each fighter's head: YOU / CPU against the AI and online, P1 / P2 on one keyboard
function tagFor(f){const g=game;if(g.net)return f.pi===NET.me?['YOU','#ffd24a']:g.F.length>2?['P'+(f.pi+1),['#5fd0ff','#ff6a8a','#9dff6a'][f.pi]]:null;if(g.mode==='ai')return f.pi===0?['YOU','#ffd24a']:['CPU','#9aa3c7'];if(g.mode==='pvp')return f.pi===0?['P1','#5fd0ff']:['P2','#ff6a8a'];return null}
// blocking, impossible to miss: a shield in front of the fighter (low when crouch-blocking) and a label overhead. It flares when it stops a hit and goes blue, orange, red as the guard wears out
let _hex=null;const hexPath=()=>{if(_hex)return _hex;_hex=new Path2D();for(let i=-6;i<=6;i++)for(let j=-9;j<=9;j++){const x=i*21,y=j*24.2+(i&1?12.1:0);for(let k=0;k<=6;k++){const a=k*PI/3;_hex[k?'lineTo':'moveTo'](x+Math.cos(a)*14,y+Math.sin(a)*14)}}return _hex};
function drawGuard(f,t){const av=f.av;if(!av||f.state!=='block'||!(av.shA>.04))return;const hit=cl((f.lock||0)/10,0,1),q=f.guard??100,c=q>55?'#8cc8ff':q>25?'#ffb45a':'#ff6a5e';
  const label=()=>{const x=f.x,y=f.y-205*f.ch.scale-20,txt=hit>.05?'BLOCKED':av.shLow?'LOW BLOCK':'BLOCK';X.save();X.globalAlpha=av.shA;X.translate(x,y);X.scale(1/fxZoom(),1/fxZoom());X.font=`${24+hit*5}px "Bebas Neue",Impact,sans-serif`;X.textAlign='center';X.textBaseline='middle';X.letterSpacing='2px';
    const w=X.measureText(txt).width/2+16;X.fillStyle='rgba(6,10,18,.62)';X.fillRect(-w,-15,w*2,30);X.fillStyle=c;X.fillRect(-w,15,w*2*q/100,3);X.fillStyle=hit>.05?'#fff':c;X.fillText(txt,0,1);X.restore()};
  mirrored()?upright(f.x,label):label()}
function drawTag(f,t){if(mirrored())return upright(f.x,()=>drawTag0(f,t));drawTag0(f,t)}
function drawTag0(f,t){const tg=tagFor(f);if(!tg||f.state==='ko')return;const [txt,col]=tg,z=1/fxZoom();
  X.save();X.translate(f.x,f.y-212*f.ch.scale);X.scale(z,z);X.globalAlpha=txt==='CPU'?.6:.9;X.textAlign='center';X.letterSpacing='1px';label(txt,0,-10,20,col);X.beginPath();X.moveTo(-6,-5);X.lineTo(6,-5);X.lineTo(0,2);X.fill();X.restore()}
function drawParts(){for(const p of game.parts){const a=p.life/p.max;X.globalAlpha=cl(a,0,1);X.globalCompositeOperation=p.add?'lighter':'source-over';
  if(p.type==='spark'){X.strokeStyle=p.c;X.lineWidth=p.sz;X.beginPath();X.moveTo(p.x,p.y);X.lineTo(p.x-p.vx*2.2,p.y-p.vy*2.2);X.stroke()}
  else if(p.type==='ring'){X.strokeStyle=p.c;X.lineWidth=3;X.beginPath();X.arc(p.x,p.y,(1-a)*p.sz+4,0,7);X.stroke()}
  else if(p.type==='text')upright(p.x,()=>{X.save();X.globalCompositeOperation='source-over';X.globalAlpha=cl(a*2.5,0,1);X.translate(p.x,p.y);X.scale(1/fxZoom(),1/fxZoom());X.letterSpacing='2px';X.textAlign='center';label(p.txt,0,0,28,p.c);X.restore()})
  else if(p.type==='ghost'){X.globalCompositeOperation='lighter';X.fillStyle=p.c;X.globalAlpha=a*.35;X.beginPath();X.ellipse(p.x,p.y,22,p.sz*1.6,0,0,7);X.fill()}
  else{X.fillStyle=p.c;X.beginPath();X.arc(p.x,p.y,p.sz*(p.type==='rock'?1:a),0,7);X.fill()}}
  X.globalAlpha=1;X.globalCompositeOperation='source-over'}
function drawProj(p){const c=p.col,t=game.t;X.save();X.globalCompositeOperation='lighter';
  switch(p.kind){
  case'bolt':jag(p.x-p.vx*3,p.y,p.x+p.vx*1.5,p.y,6,9,c,3);glow(p.x,p.y,34,c);break;
  case'dagger':{X.save();X.translate(p.x,p.y);X.rotate(Math.atan2(p.vy,p.vx));glow(-18,0,30,c,.55);X.fillStyle='#eafff0';X.beginPath();X.moveTo(26,0);X.lineTo(-4,-5);X.lineTo(-4,5);X.closePath();X.fill();
    X.fillStyle='#e8b848';X.fillRect(-10,-7,5,14);X.fillRect(-18,-2.5,9,5);X.globalAlpha=.35;X.fillStyle=c;X.fillRect(-60,-3,56,6);X.restore();break}
  case'portal':{const a=p.age,ring=(x,y,r,sq)=>{X.save();X.globalCompositeOperation='source-over';const hg=X.createRadialGradient(x,y,0,x,y,r);hg.addColorStop(0,'rgba(0,0,0,.97)');hg.addColorStop(.75,'rgba(4,22,12,.92)');hg.addColorStop(1,'rgba(10,60,30,0)');
      X.fillStyle=hg;X.beginPath();X.ellipse(x,y,r,r*sq,0,0,7);X.fill();X.restore();for(let i=0;i<5;i++){const s2=t*.09*(i%2?1:-1)+i;X.strokeStyle=i%2?'#ffd870':c;X.globalAlpha=.85-i*.13;X.lineWidth=5-i*.7;X.beginPath();X.ellipse(x,y,r*(1-i*.1),r*sq*(1-i*.1),0,s2,s2+PI*1.6);X.stroke()}
      X.globalAlpha=1;glow(x,y,r*1.25,c,.55)};
    const og=a<=60?Math.min(1,a/9)*(a>50?Math.max(0,(60-a)/10):1):0;if(og>0)ring(p.x,G,125*og,.24);
    const os=a>=48&&a<=96?Math.min(1,(a-48)/9)*Math.min(1,(96-a)/12):0;if(os>0)ring(p.x,46,115*os,.3);break}
  case'fire':for(let i=0;i<3;i++){const r=28-i*6+Math.sin(t*.5+i)*3,g=X.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'#fff6c0');g.addColorStop(.4,c);g.addColorStop(1,'rgba(255,40,0,0)');X.fillStyle=g;X.beginPath();X.arc(p.x-p.vx*i*.8,p.y,r,0,7);X.fill()}break;
  case'shock':X.fillStyle=c;X.shadowColor=c;X.shadowBlur=20;for(let i=0;i<4;i++){const x=p.x-p.vx*i*1.8,h=(60-i*12)*(1+Math.sin(t*.6+i)*.15);X.globalAlpha=1-i*.22;X.beginPath();X.moveTo(x-16,G);X.lineTo(x-4,G-h);X.lineTo(x+4,G-h*.7);X.lineTo(x+16,G);X.fill()}break;
  case'column':if(p.delay>0){X.strokeStyle=c;X.globalAlpha=.4+.4*Math.sin(t*.5);X.lineWidth=3;X.beginPath();X.ellipse(p.x,G,40,10,0,0,7);X.stroke()}
    else{jag(p.x+R(-40,40),-300,p.x,G,14,22,c,5);X.fillStyle=c;X.globalAlpha=.3;X.fillRect(p.x-40,-300,80,G+300)}break;
  case'thunder':{const B=p.big,full=B>1?16:B?14:10;
    if(p.delay>0){if(p.delay<14){X.strokeStyle=c;X.globalAlpha=.5+.4*Math.sin(t*.7);X.lineWidth=3;X.beginPath();X.ellipse(p.x,G,B?70:44,B?14:10,0,0,7);X.stroke();X.globalAlpha=1;if(B&&Math.random()<.5)jag(p.x+R(-50,50),-320,p.x+R(-20,20),G-R(260,460),8,18,c,1)}}
    else{const k=p.life/full,hw=(B>1?120:B?90:40)*(.4+.6*k),gr=X.createLinearGradient(p.x-hw,0,p.x+hw,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.35,c);gr.addColorStop(.5,'#fff');gr.addColorStop(.65,c);gr.addColorStop(1,'rgba(0,0,0,0)');
      X.globalAlpha=.55*k;X.fillStyle=gr;X.fillRect(p.x-hw,-320,hw*2,G+320);X.globalAlpha=1;
      const top=p.x+R(-70,70);jag(top,-320,p.x+R(-8,8),G,16,B?34:22,c,(B>1?10:B?8:3.5)*k+1);if(B)jag(top+R(-30,30),-320,p.x+R(-14,14),G,14,40,c,3*k+1);
      for(let i=0;i<(B?3:1);i++){const y0=R(-60,G-260),x0=p.x+R(-30,30),sd=Math.random()<.5?-1:1;jag(x0,y0,x0+sd*R(90,260),y0+R(120,260),7,16,c,1.4)} // side branches
      glow(p.x,G,(B>1?210:B?160:80)*(.5+.5*k),c,k);X.strokeStyle='#fff';X.lineWidth=5*k+1;X.globalAlpha=k;X.beginPath();X.ellipse(p.x,G,(B?60:36)+(full-p.life)*(B?16:9),10+(full-p.life)*2,0,0,7);X.stroke();X.globalAlpha=1;
      if(B>1)for(const sd of[-1,1])for(let i=0;i<2;i++)jag(p.x,G-6,p.x+sd*R(160,460),G-R(0,34),8,12,c,2*k+.6)}break} // the last bolt crawls along the ground
  case'prism':{const RB=['#ff3b3b','#ff9a2e','#ffe23b','#3bff6a','#3bc8ff','#5a6bff','#c43bff'],[fx,fy]=p.o.av?handSim(p.o,'Left'):[p.x0,p.y],d=p.dir;
    if(p.delay>0){const k=(20-p.delay)/20;for(let i=0;i<RB.length;i++)glow(fx+Math.cos(t*.3+i*.9)*14*(1-k),fy+Math.sin(t*.3+i*.9)*14*(1-k),8+k*30,RB[i],.6);glow(fx,fy,12+k*30,'#ffffff',.9);break} // colours gather in the fist
    const hh=p.h*(.85+Math.sin(t*.9)*.12)*Math.min(1,p.life/10),x0=fx,x1=d>0?W+300:-300,L=Math.min(x0,x1),Wd=Math.abs(x1-x0),band=hh/RB.length;
    X.save();X.translate(x0,fy);X.rotate(d>0?prismAim(p.o):-prismAim(p.o));X.beginPath();X.moveTo(0,-hh*.12);X.lineTo(d*90,-hh/2);X.lineTo(d*(Wd+10),-hh/2);X.lineTo(d*(Wd+10),hh/2);X.lineTo(d*90,hh/2);X.lineTo(0,hh*.12);X.closePath();X.clip(); // flares open from the fist
    RB.forEach((col,i)=>{X.globalAlpha=.85;X.fillStyle=col;X.fillRect(Math.min(0,d*Wd),-hh/2+i*band+Math.sin(i+t*.3)*2,Wd,band+1)});
    const g=X.createLinearGradient(0,-hh*.28,0,hh*.28);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'#ffffff');g.addColorStop(1,'rgba(255,255,255,0)');X.globalAlpha=1;X.fillStyle=g;X.fillRect(Math.min(0,d*Wd),-hh*.28,Wd,hh*.56);X.restore();
    glow(fx,fy,60+Math.sin(t*.6)*8,'#ffffff',.95);break}
  case'ray':{const L=p.w*1.5,g2=X.createLinearGradient(p.x-p.dir*L,0,p.x+p.dir*20,0);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(.7,c);g2.addColorStop(1,'#fff');X.fillStyle=g2;for(const[h,a]of[[15,.4],[8,.9],[3,1]]){X.globalAlpha=a;X.beginPath();X.ellipse(p.x-p.dir*L*.4,p.y,L*.62,h,0,0,7);X.fill()}X.globalAlpha=1;glow(p.x+p.dir*12,p.y,30,c);break}
  case'beam':if(p.eye||p.volt)break; // Glint's is a real 3D beam (glintTick); Electric Pole's comes out of his fingers (voltFx)
    if(p.delay>0){glow(p.x0,p.y,10+(18-p.delay)*2.5,c)}
    else{const hh=p.h*(.85+Math.sin(t*.9)*.15)*Math.min(1,p.life/10),g=X.createLinearGradient(0,p.y-hh/2,0,p.y+hh/2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.3,c);g.addColorStop(.5,'#fff');g.addColorStop(.7,c);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(p.x-p.w/2,p.y-hh/2,p.w,hh)}break;
  case'slash':if(p.delay<=0){const d=Math.sign(p.vx);X.fillStyle='rgba(120,60,220,.55)';X.beginPath();X.ellipse(p.x,p.y,28,85,0,0,7);X.fill();
    X.strokeStyle=c;X.lineWidth=3;for(let i=1;i<5;i++){X.globalAlpha=1-i*.2;X.beginPath();X.moveTo(p.x-d*i*30,p.y-70+i*10);X.lineTo(p.x-d*(i*30+60),p.y-70+i*10);X.stroke()}
    X.globalAlpha=1;X.strokeStyle='#fff';X.lineWidth=4;X.beginPath();X.arc(p.x+d*20,p.y,70,-1.2,1.2,d<0);X.stroke()}break;
  case'quake':if(p.delay>0){X.globalAlpha=.5;X.fillStyle=c;X.fillRect(-400,G-3,W+800,6)}else{X.fillStyle=c;X.shadowColor=c;X.shadowBlur=30;X.beginPath();X.moveTo(-400,G);for(let x=-400;x<=W+400;x+=40)X.lineTo(x,G-R(10,50));X.lineTo(W+400,G);X.fill()}break;
  case'echohit':if(p.delay<=0){X.strokeStyle=c;X.lineWidth=5;X.shadowColor=c;X.shadowBlur=20;X.beginPath();X.arc(p.x,p.y,34,0,7);X.stroke();X.globalAlpha=.5;X.beginPath();X.arc(p.x,p.y,52,0,7);X.stroke()}break;
  case'slam':if(p.delay>0){X.globalAlpha=.5+.3*Math.sin(t*.6);X.strokeStyle=c;X.lineWidth=3;X.beginPath();X.ellipse(p.x,G,50,10,0,0,7);X.stroke()}
    else{const gr=X.createLinearGradient(0,G-420,0,G);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.6,c);gr.addColorStop(1,'#fff');X.fillStyle=gr;X.fillRect(p.x-14,G-420,28,420);
      X.strokeStyle=c;X.lineWidth=6;X.shadowColor=c;X.shadowBlur=24;X.beginPath();X.ellipse(p.x,G,40+(8-p.life)*18,10+(8-p.life)*3,0,0,7);X.stroke()}break;
  case'cleave':if(p.delay<=0){const d=p.dir;X.shadowColor=c;X.shadowBlur=30;X.lineCap='round';
    for(const [lw,col,a] of[[30,c,.35],[12,'#fff',.95]]){X.globalAlpha=a;X.strokeStyle=col;X.lineWidth=lw;X.beginPath();X.arc(p.x-d*40,p.y,120,d>0?-1.2:PI-1.2+2.4,d>0?1.2:PI+1.2,d<0);X.stroke()}
    X.globalAlpha=.35;X.fillStyle=c;X.fillRect(Math.min(p.x,p.x-d*900),p.y-6,900,12)}break;
  case'hex':case'hexbolt':if(p.delay<=0){const big=p.kind==='hex',r=big?30:20;glow(p.x,p.y,r*1.9,c);X.strokeStyle='#d8ffe6';X.lineWidth=big?3:2;X.shadowColor=c;X.shadowBlur=16;
    X.beginPath();for(let k=0;k<7;k++){const a=t*.15+k*PI/3,rr=r*(.75+.1*Math.sin(t*.4));k?X.lineTo(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr):X.moveTo(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr)}X.stroke();
    X.strokeStyle=c;X.lineWidth=big?6:4;X.globalAlpha=.6;X.beginPath();X.moveTo(p.x,p.y);X.lineTo(p.x-p.vx*4,p.y-p.vy*4);X.stroke()}else glow(p.x,p.y,10,c);break;
  case'hexburst':{const sig=(r,rot,a)=>{X.globalAlpha=a;X.strokeStyle=c;X.lineWidth=3;X.shadowColor=c;X.shadowBlur=18;X.beginPath();for(let k=0;k<7;k++){const q=rot+k*PI/3;k?X.lineTo(p.x+Math.cos(q)*r,G+Math.sin(q)*r*.25):X.moveTo(p.x+Math.cos(q)*r,G+Math.sin(q)*r*.25)}X.stroke();X.beginPath();X.ellipse(p.x,G,r*1.1,r*.28,0,0,7);X.stroke()};
    if(p.delay>0)sig(70-p.delay*.3,t*.08,.45+.35*Math.sin(t*.5));
    else{const k=p.life/22,gr=X.createLinearGradient(0,G-460,0,G);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,c);gr.addColorStop(1,'#eafff2');X.fillStyle=gr;X.globalAlpha=k;X.fillRect(p.x-60*k,G-460,120*k,460);sig(80+(22-p.life)*8,t*.2,k)}break}
  case'hammer':{glow(p.x,p.y,46,c);X.save();X.translate(p.x,p.y);X.rotate(t*.5*p.dir);X.globalCompositeOperation='source-over';X.fillStyle='#5a3a22';X.fillRect(-5,-4,34,8);X.fillStyle='#8a929c';X.fillRect(-26,-20,24,40);X.strokeStyle='#d8dde4';X.lineWidth=2;X.strokeRect(-26,-20,24,40);X.restore();
    for(let k=0;k<2;k++)jag(p.x,p.y,p.x+R(-50,50),p.y+R(-50,50),4,8,c,2);break}
  case'shield':{const r=p.big?44:30;glow(p.x,p.y,r*1.6,c);X.save();X.translate(p.x,p.y);X.scale(Math.cos(t*.45)*.35+.65,1);X.globalCompositeOperation='source-over';
    const hexP=(rr)=>{X.beginPath();for(let k=0;k<6;k++){const a=k*PI/3+PI/6;k?X.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):X.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}X.closePath()};
    hexP(r);X.fillStyle='#4a5236';X.fill();X.lineWidth=4;X.strokeStyle='#cbb98a';X.stroke();hexP(r*.45);X.fillStyle=c;X.fill();X.restore();break}
  case'pulse':{const g2=X.createLinearGradient(p.x-p.vx*3,0,p.x,0);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,c);X.fillStyle=g2;X.fillRect(Math.min(p.x,p.x-p.vx*3),p.y-10,Math.abs(p.vx*3),20);glow(p.x,p.y,30,'#fff2d0');glow(p.x,p.y,44,c);break}
  case'silk':{const o=p.o;if(o.av){const [hx,hy]=handSim(o);X.strokeStyle='#fff8d0';X.lineWidth=2;X.globalAlpha=.9;X.beginPath();X.moveTo(hx,hy);X.lineTo(p.x,p.y);X.stroke()}
    X.globalAlpha=1;glow(p.x,p.y,24,c);X.strokeStyle='#fffbe6';X.lineWidth=1.5;for(let k=0;k<6;k++){const a=k*PI/3;X.beginPath();X.moveTo(p.x,p.y);X.lineTo(p.x+Math.cos(a)*18,p.y+Math.sin(a)*18);X.stroke()}break}
  case'missile':if(p.delay<=0){const a=Math.atan2(p.vy,p.vx);X.save();X.translate(p.x,p.y);X.rotate(a);X.globalCompositeOperation='source-over';X.fillStyle='#c8ced8';X.fillRect(-12,-4,22,8);X.fillStyle='#ff4a3a';X.fillRect(8,-4,5,8);X.restore();glow(p.x-Math.cos(a)*14,p.y-Math.sin(a)*14,14,c)}break;
  case'clap':if(p.delay<=0){const d=p.dir,k=p.life/70;X.shadowColor=c;X.shadowBlur=24;for(let i=0;i<4;i++){X.globalAlpha=k*(1-i*.22);X.strokeStyle=i?c:'#f4ffe6';X.lineWidth=12-i*2.5;X.beginPath();X.ellipse(p.x-d*i*34,p.y,40+i*8,150-i*12,0,d>0?-1.3:PI-1.3,d>0?1.3:PI+1.3);X.stroke()}}
    else{glow(p.x-p.dir*60,p.y,30+(12-p.delay)*4,c)}break;
  case'cocoon':if(p.delay<=0||true){const T=other(p.o),k=p.delay>0?1-p.delay/8:1;X.strokeStyle='#fffbe6';X.lineWidth=2;X.globalAlpha=.85;for(let i=0;i<10;i++){const a=i*.63+t*.02,r=90*k;X.beginPath();X.moveTo(T.x+Math.cos(a)*r,T.y-100+Math.sin(a)*r*1.4);X.lineTo(T.x-Math.cos(a)*r*.6,T.y-100-Math.sin(a)*r*.9);X.stroke()}}break;
  case'swing':if(p.delay<=0){const d=Math.sign(p.vx);X.strokeStyle='#fffbe6';X.lineWidth=2;X.beginPath();X.moveTo(p.x,p.y-60);X.lineTo(p.x-d*220,-40);X.stroke();X.fillStyle='rgba(255,215,40,.55)';X.beginPath();X.ellipse(p.x,p.y,26,80,d*.5,0,7);X.fill();
    X.strokeStyle=c;X.lineWidth=3;for(let i=1;i<4;i++){X.globalAlpha=1-i*.25;X.beginPath();X.moveTo(p.x-d*i*28,p.y-50+i*14);X.lineTo(p.x-d*(i*28+50),p.y-50+i*14);X.stroke()}}break;
  case'second':if(p.delay<=0){const d=p.dir;glow(p.x,p.y,24,c,.8);X.strokeStyle=c;X.lineWidth=1.5;X.globalAlpha=.5;X.beginPath();X.arc(p.x,p.y,17,0,7);X.stroke();X.globalAlpha=1; // a spinning clock hand
    X.save();X.translate(p.x,p.y);X.rotate(t*.7*d);X.globalCompositeOperation='source-over';X.fillStyle='#e2bd62';X.beginPath();X.moveTo(0,-24);X.lineTo(4,0);X.lineTo(0,9);X.lineTo(-4,0);X.closePath();X.fill();X.fillStyle='#fff6d8';X.beginPath();X.arc(0,0,3,0,7);X.fill();X.restore();
    X.strokeStyle=c;X.lineWidth=2;for(let i=1;i<4;i++){X.globalAlpha=.55-i*.14;X.beginPath();X.moveTo(p.x-d*(14+i*14),p.y-6+i*3);X.lineTo(p.x-d*(38+i*14),p.y-6+i*3);X.stroke()}}break;
  case'swarm':{const T=other(p.o),tx=T.x,ty=T.y-95*T.ch.scale,o=p.o,rise=p.delay>0?1-p.delay/14:1,op=p.delay>0?0:Math.min(1,p.age/12),fade=Math.min(1,p.life/6);
    let hx=o.x+o.dir*50,hy=o.y-130;if(o.av){const [ax,ay]=handSim(o,'Right'),[bx,by]=handSim(o,'Left');hx=(ax+bx)/2;hy=(ay+by)/2}
    glow(tx,ty,150*op,c,.35*op*fade);
    for(let i=0;i<46;i++){const q=(t*.022+i/46)%1;if(q>rise)continue;const w=Math.sin(q*PI),x=hx+(tx-hx)*q+Math.sin(i*1.9+t*.08)*26*w,y=hy+(ty-hy)*q-70*w+Math.cos(i*2.7+t*.06)*30*w;bfly(x,y,5+i%4,Math.abs(Math.sin(t*.7+i)),BFLY[i%5],Math.atan2(ty-hy,tx-hx)+Math.sin(t*.1+i)*.5,fade)} // the stream leaving his hands
    for(let i=0;i<170;i++){if(i>170*op)break;const a=i*2.399+t*(.025+i%7*.006),rr=(16+i*37%104+Math.sin(t*.05+i)*10),x=tx+Math.cos(a)*rr,y=ty+Math.sin(a*1.31+i)*rr*1.2;bfly(x,y,4+i%5,Math.abs(Math.sin(t*.75+i*1.3)),BFLY[i%5],a,fade)} // the swarm covering them
    if(op>0)for(let i=0;i<14;i++){const q=(t*.03+i/14)%1,w=Math.sin(q*PI);X.globalAlpha=w*fade;X.fillStyle=i%2?c:'#fff';X.beginPath();X.arc(tx+(hx-tx)*q+Math.sin(i*3.1)*14*w,ty+(hy-ty)*q+60*w,2.4,0,7);X.fill()} // their strength flowing back to him
    X.globalAlpha=1;break}
  case'scatter':if(p.delay<=0){const k=p.life/12,e=1-k,cy=p.y+20;glow(p.x,cy,260*k,c,k);for(let i=0;i<150;i++){const a=i*2.399,rr=30+e*(150+i*53%330);bfly(p.x+Math.cos(a)*rr,cy+Math.sin(a)*rr*.85-e*40,5+i%5,Math.abs(Math.sin(t*.9+i)),BFLY[i%5],a,Math.min(1,k*1.6))}}break; // the swarm bursts apart
  case'disc':{if(p.delay>0)break;glow(p.x,p.y,48,c,.55);X.strokeStyle=c;X.lineWidth=3;for(let i=1;i<4;i++){X.globalAlpha=.45-i*.12;X.beginPath();X.arc(p.x-p.vx*i*1.4,p.y-p.vy*i*1.4,30-i*5,0,7);X.stroke()}X.globalAlpha=1;break}
  case'chakri':chakri(p.x,G-8,50,t);X.strokeStyle='#fff2c0';X.lineWidth=1.5;for(let i=0;i<6;i++){const a=-PI/2+R(-.9,.9),l=R(30,80);X.globalAlpha=R(.3,.8);X.beginPath();X.moveTo(p.x,G-10);X.lineTo(p.x+Math.cos(a)*l,G-10+Math.sin(a)*l);X.stroke()}X.globalAlpha=1;break;
  case'smog':{p.sp=lerp(p.sp||.35,p.n?1:.35,.12);const sp=p.sp,fade=Math.min(1,p.life/8),o=p.o;X.save();X.globalCompositeOperation='source-over'; // a rolling bank of green smoke: small while it flies, swelling once it has them
    if(!p.n&&o.av){const [ax,ay]=handSim(o,'Right');for(let i=1;i<7;i++){const u=i/7;X.globalAlpha=.22*u;X.fillStyle='#2f8a3e';X.beginPath();X.arc(ax+(p.x-ax)*u+Math.sin(t*.1+i)*10,ay+(p.y-ay)*u+Math.cos(t*.13+i)*10,18+u*34,0,7);X.fill()}}
    for(let i=0;i<34;i++){const a=i*2.399+t*(.012+i%5*.004),rr=(20+i*29%120)*sp,x=p.x+Math.cos(a)*rr*1.05,y=p.y+Math.sin(a*1.2+i)*rr*1.45,rad=(34+i*13%46)*(.55+.45*sp)*(1+.12*Math.sin(t*.08+i));
      X.globalAlpha=(.2+(i%4)*.05)*fade;X.fillStyle=SMOG[i%4];X.beginPath();X.arc(x,y,rad,0,7);X.fill()}
    X.globalCompositeOperation='lighter';X.globalAlpha=.25*fade;for(let i=0;i<5;i++)glow(p.x+Math.sin(t*.05+i*2)*70*sp,p.y+Math.cos(t*.04+i*1.7)*110*sp,60*sp+20,'rgba(120,255,120,.5)',.3*fade);X.restore();break}
  case'smogburst':if(p.delay<=0){const k=p.life/14,e=1-k;X.save();X.globalCompositeOperation='source-over';for(let i=0;i<26;i++){const a=i*.45+.2,rr=40+e*(180+i%4*50);X.globalAlpha=.3*k;X.fillStyle=SMOG[i%4];X.beginPath();X.arc(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr*.8,50+e*40,0,7);X.fill()}X.restore();
    glow(p.x,p.y,240*k,'rgba(140,255,130,.9)',k);X.strokeStyle='#caffc0';X.lineWidth=4*k+1;X.globalAlpha=k;X.beginPath();X.arc(p.x,p.y,60+e*220,0,7);X.stroke();X.globalAlpha=1}break; // the cloud blows apart
  case'meteor':if(p.delay<=0){const g=X.createRadialGradient(p.x,p.y,0,p.x,p.y,40);g.addColorStop(0,'#fff6c0');g.addColorStop(.35,c);g.addColorStop(1,'rgba(255,40,0,0)');X.fillStyle=g;X.beginPath();X.arc(p.x,p.y,40,0,7);X.fill();
    X.globalCompositeOperation='source-over';X.fillStyle='#3a1a10';X.beginPath();X.arc(p.x,p.y,14,0,7);X.fill()}break}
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
// text with a soft drop shadow instead of an outline
function label(txt,x,y,size,col){X.font=`${size}px "Bebas Neue",Impact,sans-serif`;X.fillStyle='rgba(0,0,0,.55)';X.fillText(txt,x+size*.03,y+size*.07);X.fillText(txt,x-size*.02,y+size*.03);X.fillStyle=col;X.fillText(txt,x,y)}
// announcer text: metal letters on a dark band that fades out to the sides, between two hairlines
function bigText(txt,y,size,col,alpha=1){X.save();X.globalAlpha=alpha;X.font=`${size}px "Bebas Neue",Impact,sans-serif`;X.letterSpacing=size*.05+'px';X.textAlign='center';X.textBaseline='middle';const w=Math.min(W*.5,X.measureText(txt).width*.5+size*1.3),h=size*.58;
  if(size>70){const b=X.createLinearGradient(W/2-w,0,W/2+w,0),n=X.createLinearGradient(W/2-w,0,W/2+w,0);for(const[k,a]of[[0,0],[.3,1],[.7,1],[1,0]]){b.addColorStop(k,`rgba(4,4,8,${a*.55})`);n.addColorStop(k,rgba(col,a*.9))}X.fillStyle=b;X.fillRect(W/2-w,y-h,w*2,h*2);X.fillStyle=n;X.fillRect(W/2-w,y-h,w*2,2);X.fillRect(W/2-w,y+h-2,w*2,2)}
  const g=X.createLinearGradient(0,y-size*.4,0,y+size*.4);g.addColorStop(0,'#fff');g.addColorStop(.42,shade(col,.35));g.addColorStop(.5,shade(col,-.12));g.addColorStop(.62,col);g.addColorStop(1,shade(col,-.45));
  X.fillStyle='rgba(0,0,0,.7)';X.fillText(txt,W/2+size*.02,y+size*.05);X.fillStyle=g;X.fillText(txt,W/2,y);X.restore()}
const hudFx={};
// VS splash: the screen splits into each champion's colour, portraits slide in, names drop, VS slams down
// name card for a champion's entrance: letterbox bars, then the name sweeps in from their side
function drawEntrance(E){const c=E.f.ch,bar=H*.1*Math.min(1,E.k*8),L=mirrored()?E.f.dir<0:E.f.dir>0,a=cl((E.k-.22)/.16,0,1),q=1-Math.pow(1-a,3),x=L?W*.05:W*.95,o=(1-q)*W*.4*(L?-1:1);
  X.save();X.fillStyle='#000';X.fillRect(0,0,W,bar);X.fillRect(0,H-bar,W,bar);
  X.globalAlpha=q;X.translate(o,0);X.textAlign=L?'left':'right';X.textBaseline='alphabetic';
  const gr=X.createLinearGradient(L?0:W,0,L?W*.6:W*.4,0);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=gr;X.fillRect(L?-W*.4:W*.4,H*.66,W,H*.21);
  X.fillStyle=c.accent;X.fillRect(L?x-18:x+10,H*.685,8,H*.16);
  X.letterSpacing='3px';label(c.name.toUpperCase(),x,H*.79,100,'#fff');label(`${c.title} · ${ELEMENT[c.id]}`.toUpperCase(),x,H*.84,30,c.accent);X.restore();
  X.save();X.font='500 15px Barlow,sans-serif';X.textAlign='center';X.fillStyle='rgba(255,255,255,.7)';X.fillText('Punch or kick to skip',W/2,H-bar/2+5);X.restore()}
function drawVS(g,t){const k=1-(g.vsT-g.F.length*ENT_T)/VS_T,e=x=>1-Math.pow(1-cl(x,0,1),3),out=cl((k-.85)/.15,0,1),[pa,pb]=mirrored()?[g.F[1],g.F[0]]:[g.F[0],g.F[1]];
  X.save();X.globalAlpha=1-out;X.fillStyle='#05060f';X.fillRect(0,0,W,H);
  for(const [f,sd] of[[pa,-1],[pb,1]]){const c=f.ch,sl=e(k*2.4),off=(1-sl)*W*.6*sd,far=sd<0?0:W;X.save();X.translate(off,0);
    X.beginPath();X.moveTo(far,0);X.lineTo(W*.56,0);X.lineTo(W*.44,H);X.lineTo(far,H);X.closePath();X.save();X.clip();
    const gr=X.createRadialGradient(W/2+sd*W*.27,H*.42,40,W/2+sd*W*.27,H*.42,W*.5);gr.addColorStop(0,'#030408');gr.addColorStop(.42,'#05060b');gr.addColorStop(1,shade(c.accent,-.5));X.fillStyle=gr;X.fillRect(0,0,W,H);
    if(c.face?.width){const z=H*(1.06+k*.05);X.globalCompositeOperation='lighten';X.drawImage(c.face,W/2+sd*W*.255-z/2,H*.52-z/2,z,z);X.globalCompositeOperation='source-over'} // portraits are lit on black, so keeping the lighter of the two blends them into the backdrop
    const sh=X.createLinearGradient(0,H*.6,0,H);sh.addColorStop(0,'rgba(4,5,10,0)');sh.addColorStop(1,'rgba(4,5,10,.95)');X.fillStyle=sh;X.fillRect(0,0,W,H);X.restore();
    const ny=H*.85+(1-e((k-.18)*4))*120,nx=sd<0?W*.05:W*.95;X.textAlign=sd<0?'left':'right';X.letterSpacing='3px';label(c.name.toUpperCase(),nx,ny,84,'#fff');label(c.title.toUpperCase(),nx,ny+36,28,c.accent);X.restore()}
  {const g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,233,176,0)');g.addColorStop(.5,'#ffe9b0');g.addColorStop(1,'rgba(185,138,53,0)');X.strokeStyle=g;X.lineWidth=3;X.globalAlpha=(1-out)*e(k*2.4);X.beginPath();X.moveTo(W*.56,0);X.lineTo(W*.44,H);X.stroke()}
  const vk=cl((k-.22)/.12,0,1);if(vk>0){const vs=vk<1?2.4-1.4*e(vk):1;X.save();X.globalAlpha=(1-out)*vk;X.translate(W/2,H*.47);X.scale(vs,vs);X.textAlign='center';X.textBaseline='middle';label('VS',0,0,150,'#fff');const gg=X.createLinearGradient(0,-60,0,60);gg.addColorStop(0,'#fff');gg.addColorStop(.45,'#ffe9b0');gg.addColorStop(.52,'#b98a35');gg.addColorStop(1,'#ffcf52');X.fillStyle=gg;X.fillText('VS',0,0);X.restore()}
  X.globalAlpha=(1-out)*cl((k-.4)*4,0,1);X.font='26px "Bebas Neue",Impact,sans-serif';X.textAlign='center';X.fillStyle='#fff';X.fillText((STAGES[g.stage]?.name||'').toUpperCase(),W/2,H*.93);
  X.restore()}
// three fighters: three compact panels across the top, the timer above the middle one
function hud3(){const g=game;X.save();const pw=396,gap=14,x00=(W-(pw*3+gap*2))/2;
  g.F.forEach((f,i)=>{const x0=x00+i*(pw+gap),y0=76,hr=Math.max(0,f.hp/f.ch.hp),cr=f.chip/f.ch.hp,me=g.net&&f.pi===NET.me,ko=f.state==='ko';
    X.fillStyle=me?'rgba(255,210,74,.16)':'rgba(0,0,0,.5)';X.fillRect(x0,y0-4,pw,70);X.strokeStyle=me?'#ffd24a':f.ch.accent;X.lineWidth=me?2.5:1.5;X.strokeRect(x0,y0-4,pw,70);
    if(f.ch.img?.width){X.globalAlpha=ko?.35:1;X.drawImage(f.ch.img,40,20,220,220,x0+6,y0+2,56,56);X.globalAlpha=1}X.strokeStyle=f.ch.accent;X.strokeRect(x0+6,y0+2,56,56);
    X.font='22px "Bebas Neue",Impact,sans-serif';X.textAlign='left';X.fillStyle=ko?'#888':'#fff';X.fillText((me?'YOU · ':'')+f.ch.name.toUpperCase()+(ko?' · OUT':''),x0+72,y0+18);
    const bx=x0+72,bw=pw-84;X.fillStyle='rgba(0,0,0,.6)';X.fillRect(bx,y0+24,bw,16);X.fillStyle='#c0182e';X.fillRect(bx,y0+24,bw*cr,16);
    const gr=X.createLinearGradient(0,y0+24,0,y0+40);gr.addColorStop(0,hr>.3?'#fff7a0':'#ffb0a0');gr.addColorStop(1,hr>.3?'#e88a10':'#c01818');X.fillStyle=gr;X.fillRect(bx,y0+24,bw*hr,16);
    for(let k=0;k<4;k++){const sg=(bw-6)/4,fill=cl((f.meter-k*25)/25,0,1);X.fillStyle='rgba(255,255,255,.1)';X.fillRect(bx+k*(sg+2),y0+46,sg,7);if(fill>0){X.fillStyle=f.meter>=100&&g.t%16<8?'#fff':f.ch.accent;X.fillRect(bx+k*(sg+2),y0+46,sg*fill,7)}}
    for(let k=0;k<2;k++){X.save();X.translate(x0+pw-16-k*18,y0+10);X.rotate(PI/4);X.fillStyle=g.wins[f.pi]>k?'#ffd24a':'rgba(255,255,255,.18)';X.fillRect(-5,-5,10,10);X.restore()}
    if(f.combo>=2&&f.comboT>0){X.font='30px "Bebas Neue",Impact,sans-serif';X.fillStyle=f.ch.accent;X.strokeStyle='#000';X.lineWidth=5;X.strokeText(`${f.combo} HITS`,x0+8,y0+96);X.fillText(`${f.combo} HITS`,x0+8,y0+96)}});
  X.fillStyle='rgba(0,0,0,.7)';X.beginPath();X.arc(W/2,36,28,0,7);X.fill();X.strokeStyle='#ffd24a';X.lineWidth=2;X.stroke();
  X.font='36px "Bebas Neue",Impact,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillStyle=g.timer<=10?'#ff5a4a':'#fff';X.fillText(Math.max(0,g.timer),W/2,38);
  if(g.net){X.font='500 13px Barlow,sans-serif';X.fillStyle=ON.ping>150?'#ff8a6a':'#9fe8b0';X.fillText(`ONLINE · 3 PLAYERS · ${ON.ping} ms`,W/2,62)}X.restore()}
// everything that does not change during a fight (portrait, frame, name) is drawn once per champion and side. Drawn as seen on the left; the right side is flipped
const HB=[120,24,474,24],HM=[120,85,240,9],plates=new Map(); // health bar, meter: x (from the screen edge), y, width, height
function plate(f,L,tag){const c=f.ch,key=[c.id,L,tag?.[0],!!c.img?.width,HR].join();let p=plates.get(key);if(p)return p;if(plates.size>7)plates.clear();const X0=X;p=document.createElement('canvas');p.width=620*HR;p.height=114*HR;X=p.getContext('2d');X.scale(HR,HR);if(!L){X.translate(620,0);X.scale(-1,1)}
  const cut=(x,y,w,h,k)=>{X.beginPath();X.moveTo(x,y);X.lineTo(x+w,y);X.lineTo(x+w,y+h-k);X.lineTo(x+w-k,y+h);X.lineTo(x+k*.5,y+h);X.lineTo(x,y+h-k*.5);X.closePath()},steel=(y,h)=>{const g=X.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#3a3f4c');g.addColorStop(.5,'#14161d');g.addColorStop(1,'#07080c');return g},gold=(y,h)=>{const g=X.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#ffe9b0');g.addColorStop(.5,'#b98a35');g.addColorStop(1,'#5c4116');return g};
  X.shadowColor='rgba(0,0,0,.6)';X.shadowBlur=10;const[bx,by,bw,bh]=HB,[mx,my,mw,mh]=HM;X.fillStyle=steel(by-5,bh+10);skew(bx-6,by-5,bw+14,bh+10,14);X.fill();cut(34,14,78,78,16);X.fill();X.shadowBlur=0;
  X.strokeStyle=gold(by-5,bh+10);X.lineWidth=1.5;skew(bx-6,by-5,bw+14,bh+10,14);X.stroke();X.fillStyle='#06070b';skew(bx,by,bw,bh,9);X.fill();
  X.fillStyle='rgba(6,7,11,.75)';skew(mx-3,my-3,mw+6,mh+6,5);X.fill();
  X.save();cut(38,18,70,70,14);const g=X.createLinearGradient(0,18,0,88);g.addColorStop(0,shade(c.accent,-.55));g.addColorStop(1,'#07080c');X.fillStyle=g;X.fill();X.clip();if(c.img?.width){if(!L){X.translate(146,0);X.scale(-1,1)}X.drawImage(c.img,40,20,220,220,38,18,70,70)}X.restore();
  X.strokeStyle=gold(14,78);X.lineWidth=2;cut(34,14,78,78,16);X.stroke();X.strokeStyle=c.accent;X.globalAlpha=.8;X.lineWidth=1.5;cut(38,18,70,70,14);X.stroke();X.globalAlpha=1;
  X.save();X.translate(bx,76);if(!L)X.scale(-1,1);X.textAlign=L?'left':'right';X.letterSpacing='1.5px';const nm=c.name.toUpperCase();label(nm,0,0,27,'#fff');if(tag){const w=X.measureText(nm).width+12;X.letterSpacing='1px';label(tag[0],L?w:-w,-1,18,tag[1])}X.restore();
  X=X0;plates.set(key,p);return p}
function skew(x,y,w,h,k){X.beginPath();if(w<.5)return;k=Math.min(k,w);X.moveTo(x,y);X.lineTo(x+w,y);X.lineTo(x+w-k,y+h);X.lineTo(x,y+h);X.closePath()} // square at the portrait, slanted towards the timer
function hud(){const g=game;if(g.F.length>2)return hud3();X.save();const[bx,by,bw,bh]=HB,[mx,my,mw,mh]=HM;
  for(const f of g.F){const L=mirrored()?!!f.pi:!f.pi,hr=cl(f.hp/f.ch.hp,0,1),cr=cl(f.chip/f.ch.hp,0,1),low=hr<=.3&&hr>0,full=f.meter>=100,A=f.ch.accent,hf=hudFx[f.pi]||={};hf.hp??=f.hp;hf.from??=1;hf.flash??=0;
    if(f.hp<hf.hp-.5){hf.from=Math.max(hf.from,hf.hp/f.ch.hp);hf.flash=16}hf.hp=f.hp;if(hf.flash>0)hf.flash--;else hf.from=hr;
    const p=plate(f,L,tagFor(f));X.drawImage(p,L?0:W-620,0,620,114);
    X.save();if(!L){X.translate(W,0);X.scale(-1,1)} // from here on both sides are drawn as the left one
    X.fillStyle='#8f1020';skew(bx,by,bw*cr,bh,9);X.fill();
    const gr=X.createLinearGradient(0,by,0,by+bh);for(const[k,a,b]of[[0,'#fff3c4','#ffc2b4'],[.3,'#ffcf52','#ff5f45'],[.55,'#f0a01e','#d92a1c'],[1,'#8a4a08','#6d0c0c']])gr.addColorStop(k,low?b:a);X.fillStyle=gr;skew(bx,by,bw*hr,bh,9);X.fill();
    if(low){X.globalAlpha=.22+.22*Math.sin(g.t*.2);X.fillStyle='#fff';X.fill();X.globalAlpha=1}
    if(hf.flash>0){X.globalAlpha=hf.flash/16;X.fillStyle='#fff';X.beginPath();X.rect(bx+bw*hr-9,by,bw*Math.max(0,hf.from-hr)+9,bh);X.fill();X.globalAlpha=1}
    X.fillStyle='rgba(0,0,0,.32)';for(let k=1;k<4;k++)X.fillRect(bx+bw*k/4,by,1.5,bh);X.fillStyle='rgba(255,255,255,.2)';skew(bx,by+2,Math.max(0,bw*hr-3),3,1);X.fill();
    for(let k=0;k<4;k++){const sg=mw/4,x=mx+k*sg,fill=cl((f.meter-k*25)/25,0,1);X.fillStyle='rgba(255,255,255,.1)';skew(x,my,sg-3,mh,4);X.fill();if(fill>0){X.fillStyle=A;skew(x,my,(sg-3)*fill,mh,4);X.fill();X.fillStyle=full?`rgba(255,255,255,${.35+.35*Math.sin(g.t*.16)})`:'rgba(255,255,255,.25)';skew(x,my,(sg-3)*fill,full?mh:3,4);X.fill()}}
    {const gd=f.guard??100;if(gd<99.5){X.fillStyle='rgba(6,7,11,.75)';X.fillRect(mx-2,my+15,mw*.62+4,7);X.fillStyle=gd<35&&g.t%12<6?'#ff6a5a':'#9fd8ff';X.fillRect(mx,my+16.5,mw*.62*gd/100,4)}} // guard meter: only shown while it is draining or refilling
    for(let i=0;i<2;i++){const won=g.wins[f.pi]>i;X.save();X.translate(578-i*26,70);X.rotate(PI/4);X.fillStyle=won?'#ffcf52':'rgba(6,7,11,.75)';X.fillRect(-7,-7,14,14);X.strokeStyle=won?'#fff3c4':'#b98a35';X.lineWidth=1.5;X.strokeRect(-7,-7,14,14);X.restore()}
    X.restore();
    const at=(x,y,fn)=>{X.save();X.translate(L?x:W-x,y);X.textAlign=L?'left':'right';fn();X.restore()};
    if(full)at(mx,120,()=>{X.letterSpacing='1px';X.globalAlpha=.75+.25*Math.sin(g.t*.16);label(`ULTIMATE READY · ${f.ch.uname}`,0,0,20,A)});
    if(hf.mvT>0){const q=cl((54-hf.mvT)/6,0,1);at(40-(1-q)*30,164,()=>{X.globalAlpha=q*cl(hf.mvT/14,0,1);X.fillStyle=A;X.fillRect(L?0:-4,-22,4,26);X.letterSpacing='2px';label(hf.mv,L?14:-14,0,28,'#fff')});hf.mvT--}
    if(f.combo>=2&&f.comboT>0){const pop=1+Math.max(0,f.comboT-60)/10*.45;at(40,250,()=>{X.scale(pop,pop);label(f.combo,0,0,72,A);const w=X.measureText(f.combo).width+8;X.letterSpacing='2px';label('HITS',L?w:-w,0,30,'#fff');label(f.combo>=6?'UNSTOPPABLE':f.combo>=4?'BRUTAL':'NICE',0,28,22,'#ffcf52')})}}
  {const lo=g.timer<=10&&g.phase==='fight',sc=lo?1+.1*Math.abs(Math.sin(g.t*.16)):1;X.translate(W/2,42);X.beginPath();for(const[x,y]of[[-34,-26],[34,-26],[42,0],[24,30],[-24,30],[-42,0]])X.lineTo(x,y);X.closePath();const q=X.createLinearGradient(0,-26,0,30);q.addColorStop(0,'#2b2f3a');q.addColorStop(1,'#07080c');X.fillStyle=q;X.fill();X.strokeStyle=lo?'#ff5a4a':'#c99a44';X.lineWidth=2;X.stroke();
    X.scale(sc,sc);X.textAlign='center';X.textBaseline='middle';label(Math.max(0,g.timer),0,4,46,lo?'#ff5a4a':'#fff')}X.restore();
  if(g.net){X.save();X.font='500 14px Barlow,sans-serif';X.textAlign='center';X.fillStyle=ON.ping>150?'#ff8a6a':'#9fe8b0';X.fillText(`ONLINE · ${ON.ping} ms`,W/2,92);X.restore()}}

// ================= camera + render =================
const TANH=Math.tan(camera.fov*PI/360);
function placeCamera(c,sh){const yw=c.yaw||0,ly=c.ly??c.y;camera.position.set(c.x+sh[0]+Math.sin(yw)*c.z,c.y+sh[1],Math.cos(yw)*c.z);camera.lookAt(c.x+sh[0],ly+sh[1],0)} // yaw and look-height are used only for super cut-ins
const bars=k=>{X.fillStyle='#000';X.fillRect(0,0,W,H*k);X.fillRect(0,H*(1-k),W,H*k)};
function drawXray(g){const k=XR_K-g.xrT;bars(.11);if(k<0)return;X.save();X.globalAlpha=cl(k/5,0,1)*cl(g.xrT/6,0,1);bigText(XR_TXT[g.xrB],H-150,74+Math.max(0,8-k)*7,'#ff4a34');X.restore()}
// one transform maps fight coordinates onto the screen, because the camera looks straight at the fight plane
const mirrored=()=>!!(game?.net&&NET.me===1&&game.F?.length===2); // the online guest sees the fight mirrored, so they stand on the left like the host
function upright(x,fn){if(!mirrored())return fn();X.save();X.translate(x,0);X.scale(-1,1);X.translate(-x,0);fn();X.restore()} // keep text readable inside the mirrored view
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
  const t=ts/16.67,fall=k=>Math.pow(k,dt*60),shown=game?.F||$('menu').classList.contains('on');if(curStage>=0&&shown)STAGES[curStage].g.userData.update(t);
  hitLights.forEach(l=>l.intensity*=fall(.85));if(game){grade.uniforms.uFlash.value=game.flashV||0;game.flashV=(game.flashV||0)*fall(.8)}else grade.uniforms.uFlash.value=0;
  X.setTransform(HR,0,0,HR,0,0);X.clearRect(0,0,W,H);
  if(game&&game.F){const g=game,held=g.paused||g.over?[]:between(cl(acc*60,0,1)),E=entrance(g),frozen=g.hitstop>0||g.paused||g.over,xr=g.xrT>0,fatal=g.phase==='fatal'||(g.phase==='end'&&g.fk>=0);warmTick(g);if(!g.paused)tickShock(dt);if(!g.paused&&!frozen)updCarnage(dt*(xr?.3:g.slow>0?.35:1));
    for(const f of g.F)f.vsep=0;for(let i=0;i<g.F.length;i++)for(let j=i+1;j<g.F.length;j++){const a=g.F[i],b=g.F[j];if(a.state==='ko'||b.state==='ko'||Math.abs(a.y-b.y)>140)continue;
      const want=78*(a.ch.scale+b.ch.scale)/2,gap=Math.abs(b.x-a.x);if(gap<want){const sh=(want-gap)/200,sg=Math.sign(b.x-a.x)||1;a.vsep-=sg*sh;b.vsep+=sg*sh}} // visual push boxes: bodies never sink into each other
    for(const f of g.F){const live=!g.cine||g.cine.f===f;f.av&&(f.av.vsep=lerp(f.av.vsep||0,f.vsep,frozen?0:dk(.35,dt)));const d=g.over&&!g.paused&&g.wins[f.pi]>=2?dt:frozen||!live?0:dt*(xr?.12:g.slow>0?.35:1);g.vsT>0?updEntrance(f,E,d,t):updAvatar(f,d,t)}
    updXray(g);finDraw(g);updEnergy(g,g.paused?0:dt*(g.slow>0?.4:1),t);for(const f of g.F)if(f.av&&xr&&f.pi!==g.xrV&&f.pi!==g.xrA){f.av.inner.visible=false}
    const c=g.cam,[a,b]=g.F;let tx,ty,tz;
    let cut=null; // a close, angled camera for bone breaks and finishers: [yaw, height looked at]
    if(xr){const v=g.F[g.xrV],p=boneAt(v,g.xrB),k=1-g.xrT/XR_T,s=v.ch.scale,sd=Math.sign(v.x-g.F[g.xrA].x)||1;tx=p.x-sd*.08;ty=p.y+.1*s;tz=(2.5-k*.55)*s;cut=[sd*(.75-k*.5),p.y];if(g.xrC!==g.t-(XR_T-g.xrT)){g.xrC=g.t-(XR_T-g.xrT);c.x=tx;c.y=ty;c.z=tz;c.yaw=cut[0];c.ly=cut[1]}}
    else if(fatal&&(g.phase==='fatal'||g.pt<130)){const S=finS(g),v=g.F[g.fv],w=g.F[g.win],d=finD(g),C=S.c||[],k=cl(finM(g,S)/S.n,0,1),z=Math.max(v.ch.scale*(v.ch.rscale||1),w.ch.scale*(w.ch.rscale||1)),hid=FIN_HIDE.has(S.e)&&g.phase==='end',vx=cl(hid?g.fvx:v.x,-60,W+60),far=w.y>G-100,hv=hid?0:(G-v.y)/100,hs=far&&hv>5.5?cl((14-hv)/8.5,0,1)*5.5:hv,hw=(G-w.y)/100,top=C[4]||Math.max(hs,hw)+2.15*z,bot=C[4]?0:Math.max(0,Math.min(hs,hw)),ly=(top+bot)/2-.06+(C[1]||0)*.25,sep=Math.abs(vx-w.x)/100;
      tx=(wx(vx)+wx(w.x))/2+d*.1;ty=lerp(1.05*z,ly,.65);tz=Math.max(4.9*z,(3.7+sep*1.05)*z*(C[0]||1),(top-bot)*2.02);cut=[d*lerp(C[2]??-.42,C[3]??.3,k),ly]}
    else if(g.over){const f=g.F[Math.max(0,g.wins.findIndex(v=>v>=2))],s=f.ch.scale*(f.ch.rscale||1);if(!g.wonAt)g.wonAt=t;const k=cl((t-g.wonAt)/360,0,1);cut=[(mirrored()?-1:1)*(.45-.3*k),1.12*s];tx=wx(f.x)-(mirrored()?-1:1)*.95*s;ty=.95*s;tz=4.85*s-.35*k}
    else if(g.phase==='finish'){const v=g.F[g.fv],w=g.F[g.win];tx=(wx(v.x)+wx(w.x))/2;ty=1.42;tz=cl(Math.abs(v.x-w.x)/100*1.15+4.7,5.9,14)}
    else if(g.cine){const f=g.cine.f,k=1-g.cine.t/80;tx=wx(f.x)+f.dir*.3;ty=.75+k*.25;tz=4.2-k*.9} // movie hero shot: low, looking up, swinging around the champion
    else if(E){const f=E.f,s=f.ch.scale*(f.ch.rscale||1);tx=wx(f.x);ty=(.8+E.k*.35)*s;tz=(4.6-E.k*.5)*s;E.ly=f.av.B.Head.getWorldPosition(_hp).y-.5*s;if(g.entF!==f){g.entF=f;c.x=tx;c.y=ty;c.z=tz;c.yaw=f.dir*.7;c.ly=E.ly}} // cut to each champion as they walk in
    else if(g.phase==='end'&&g.endText==='K.O.'&&g.pt<110){const l=g.F.find(f=>f.state==='ko')||a;tx=wx(l.x);ty=.9;tz=5.2}
    else{const up=g.F.filter(f=>f.state!=='ko'),xs=(up.length?up:g.F).map(f=>f.x),mn=Math.min(...xs),mxx=Math.max(...xs);tx=(wx(mn)+wx(mxx))/2;const sep=(mxx-mn)/100,air=Math.max(...g.F.map(f=>G-f.y))/100;tz=cl(sep*1.08+4.9,7.1,17)+air*.6;ty=1.34+air*.62+(tz-7.1)*.03;tx+=Math.sin(t*.013)*.05;ty+=Math.sin(t*.017)*.02;if(g.proj.some(p=>p.eye||p.volt)){g.punch=0;tz+=.7;if(c.z<tz-1)c.z=lerp(c.z,tz,.2)}} // the laser needs both ends in view
    {const f=g.cine?.f,k=g.cine?1-g.cine.t/80:0;if(cut){c.yaw=lerp(c.yaw||0,cut[0],dk(.09,dt));c.ly=lerp(c.ly??c.y,cut[1],dk(.14,dt))}else if(E){c.yaw=lerp(c.yaw,E.f.dir*(.7-E.k*.45),dk(.07,dt));c.ly=lerp(c.ly,E.ly,dk(.08,dt))}else{c.yaw=lerp(c.yaw||0,f?f.dir*(-.75+k*1.05):0,dk(f?.07:.35,dt));c.ly=lerp(c.ly??c.y,f?1.55*f.ch.scale:c.y,dk(f?.08:.35,dt))}} // snap back fast so the super's effects are visible as it fires
    c.x=lerp(c.x,tx,dk(.08,dt));{const y0=c.y;c.y=lerp(c.y,ty,dk(.08,dt));if(!cut&&!E&&!g.cine)c.ly+=c.y-y0} /* look height rises with the camera, or every 2D effect would drop out during jumps */ c.z=lerp(c.z,tz-(g.punch||0),dk(.06+(g.punch||0)*.5,dt));g.punch=(g.punch||0)*fall(.9);
    const sh=g.shake>0?[R(-1,1)*g.shake*.006,R(-1,1)*g.shake*.006]:[0,0];if(!g.hitstop){g.shake*=fall(.88);if(g.shake<.5)g.shake=0}
    placeCamera(c,sh);
    {const u=grade.uniforms,p=_hp.set(SHK.x,SHK.y,0).project(camera);u.uShock.value.set(p.x*.5+.5,p.y*.5+.5,SHK.t*.9,SHK.t<1.1?SHK.str*(1-SHK.t/1.1):0);g.finK=lerp(g.finK||0,g.phase==='finish'?.55:fatal&&g.pt<150?.85:0,dk(.08,dt));u.uFx.value.set(SHK.chroma+(xr?.35:0),SHK.rad,g.finK,xr?1:0);u.uTime.value=t%100}
    aimLens(c.z,cut||E||g.cine);composer.render();
    const flat=!E&&Math.abs(c.yaw||0)<.03&&Math.abs((c.ly??c.y)-c.y)<.03; // 2D effects line up only with the normal side-on camera
    fxTransform(c,sh);if(flat){for(const p of g.proj)drawProj(p);g.F.forEach(f=>drawFighterFx(f,t));drawParts()}if(!g.cine&&flat&&!(g.fk>=0))g.F.forEach(f=>{drawGuard(f,t);if(f.state!=='block')drawTag(f,t)});X.setTransform(HR,0,0,HR,0,0);
    {const sp=g.cine&&g.cine.f.ch.ult==='thunder'?g.cine.f:g.proj.find(p=>p.kind==='thunder')?.o;if(!frozen||g.hitstop>0)stormA=lerp(stormA,sp?1:0,sp?.07:.05);if(stormA>.02)stormSky(stormA*(g.cine?.55:1),t,(sp||g.F.find(f=>f.ch.ult==='thunder'))?.ch.accent||'#c9b8ff')}
    if(g.cine){const f=g.cine.f,k=1-g.cine.t/80,cc=f.ch;X.fillStyle='rgba(0,0,0,.25)';X.fillRect(0,0,W,H);
      {const bar=Math.min(1,k*6)*H*.11;X.fillStyle='#000';X.fillRect(0,0,W,bar);X.fillRect(0,H-bar,W,bar)} // cinema letterbox
      const q=1-Math.pow(1-cl(k*5,0,1),3);bigText(cc.uname,H-170,92,cc.accent,q);X.save();X.globalAlpha=q;X.textAlign='center';X.letterSpacing='4px';label(cc.name.toUpperCase()+' · ULTIMATE',W/2,H-92,24,'#fff');X.restore();
      if(SUPER_LINE[cc.id]&&!(window.SOUNDS||{})['super_'+cc.id]){X.font='italic 600 26px Barlow,sans-serif';X.fillStyle='#fff';X.strokeStyle='rgba(0,0,0,.8)';X.lineWidth=5;X.strokeText(`\u201C${SUPER_LINE[cc.id]}\u201D`,W/2,H-268);X.fillText(`\u201C${SUPER_LINE[cc.id]}\u201D`,W/2,H-268)}}
    drawLens();superAudio();if(xr)drawXray(g);else if(E)drawEntrance(E);else{if(g.phase==='fatal')bars(.1);else if(!g.cine&&!g.over)hud();if(g.vsT>0)drawVS(g,t)}
    if(g.phase==='intro'&&!g.vsT)g.pt<55?bigText(`ROUND ${g.round}`,H/2-80,120,'#ffd24a',Math.min(1,g.pt/10)):bigText('FIGHT!',H/2-80,150,'#ff5a1f');
    if(g.phase==='finish'&&!xr&&g.pt>20){const me=g.mode!=='cpu'&&!(g.mode==='ai'&&g.win)&&!(g.net&&g.win!==NET.me);bigText('END THEM',H*.235,88+Math.sin(t*.1)*2,'#d3121c');if(me&&g.pt>34)bigText('PUNCH  ·  KICK  ·  GRAB',H*.92,38,'#ffe2c8')}
    if(g.phase==='end'&&!g.over&&g.pt<160&&!xr&&(g.fk<0||g.pt>16)){bigText(g.endText,H*.28,g.endText==='K.O.'?140:Math.min(112,2100/g.endText.length),g.fk>=0?'#d3121c':'#ff3a2a');if(g.pt>70)bigText(g.win<0?'DRAW':`${g.picks[g.win].name.toUpperCase()} WINS THE ROUND`,H*.28+(g.endText==='K.O.'?112:92),42,'#ffd24a')}
    for(const[o,x,y]of held){o.x=x;o.y=y}}
  else if(showcase&&shown){showcase.F.forEach(f=>{f.t++;updAvatar(f,dt,t)});const c={x:Math.sin(t*.004)*.8,y:1.3,z:7.2};placeCamera(c,[0,0]);aimLens(c.z);composer.render()}
  if($('pick').classList.contains('on'))Preview.tick(dt);
  }

// ================= menus =================
const ovs=['loading','menu','pick','stg','end','pause','online','moves'];
function show(id){ovs.forEach(o=>$(o).classList.toggle('on',o===id));if(id==='menu')setTimeout(()=>$('bAI').focus({preventScroll:true}),30)}
const ELEMENT={pole:'Voltage',glint:'Laser',yellowman:'Web',pandaman:'Panda',clawman:'Claw',lucy:'Spectrum',volkar:'Thunder',kade:'Plasma',ravenna:'Shadow',bulwark:'Stone',chris:'Steel',dt:'Echo',ember:'Fire',viridia:'Hex',thunraz:'Storm',kestrel:'Alloy',mohan:'Light',brakka:'Rage',skein:'Silk',abra:'Time',dhamaka:'Fireworks',onyx:'Core',mayavi:'Illusion',jamuni:'Prism'};
const ARENA_NOTE=['A wrecked avenue mid-invasion: warships overhead, burning cabs, falling debris','Sunlit airport apron with parked jets and a plane taking off','Scorched battlefield at dusk as two armies charge','Waterfall jungle ruled by a stone colossus','Station deck in orbit above a living planet','Golden city of the gods at sunset, under twin moons','Sun-bleached deep desert: rock massifs, a sandstorm wall, and sandworms the size of mountains','A colossal steelworks: a river of molten metal, pouring ladles and roaring furnaces','The roof of the world in a thunderstorm, where a titan\'s sword draws the lightning','A helipad above a burning metropolis at sunset, gunships circling'];
// a champion's numbers as 0-100 bars for the select screen
const STATS=ch=>{const r=(v,a,b)=>Math.round(20+80*cl((v-a)/(b-a),0,1));return[['Health',r(ch.hp,800,1200)],['Speed',r(ch.spd,3.5,6.3)],['Reach',r(ch.heavy.reach*ch.scale,100,175)],['Power',r((ch.light.dmg+ch.heavy.dmg)/2,45,70)]]};
// ---- select screen: a live 3D model of the champion; drag to spin 360 degrees
const Preview={r:null,scene:null,cam:null,av:null,cache:new Map(),rot:0,vel:0,tilt:.1,drag:null,idle:0,t:0,cue:0,want:null,
  init(){if(this.r)return;const cv=$('prev3d');this.r=new THREE.WebGLRenderer({canvas:cv,antialias:gfxStep()[0]!=='low',alpha:true,powerPreference:'high-performance'});this.r.setPixelRatio(gfxStep()[0]==='low'?1:Math.min(2,devicePixelRatio||1));
    this.r.outputEncoding=THREE.sRGBEncoding;this.r.toneMapping=THREE.ACESFilmicToneMapping;this.r.toneMappingExposure=1.05;
    const S=this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(30,1,.05,50);
    const pm=new THREE.PMREMGenerator(this.r),es=new THREE.Scene(),sky=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:vgradTex(['#2a3a6a','#8a8aa8','#2a2430'])}));es.add(sky);
    for(const [c,x,y,z,sz] of[['#fff2d8',-8,10,8,14],['#9ad8ff',10,6,-6,10]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)}
    S.environment=pm.fromScene(es,.03).texture;
    S.add(new THREE.HemisphereLight(0xd8e0ff,0x302838,1.1));const k=new THREE.DirectionalLight(0xffffff,2.6);k.position.set(2,4,4);S.add(k);
    this.rim=new THREE.PointLight(0xffffff,9,8);this.rim.position.set(-1.6,2.2,-1.8);S.add(this.rim);
    const disc=new THREE.Mesh(new THREE.CircleGeometry(.85,48),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,opacity:.65,depthWrite:false}));disc.rotation.x=-PI/2;disc.position.y=.005;S.add(this.disc=disc);
    cv.addEventListener('pointerdown',e=>{this.drag={x:e.clientX,y:e.clientY};this.vel=0;cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{if(!this.drag)return;const dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;this.drag={x:e.clientX,y:e.clientY};this.vel=dx*.012;this.rot+=dx*.012;this.tilt=cl(this.tilt+dy*.004,-.25,.45);this.idle=0});
    const up=()=>{this.drag=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)},
  async show(ch){this.init();this.want=ch;await new Promise(r=>setTimeout(r,70));if(this.want!==ch)return; // hovering quickly across cards only builds the last one
    let av=this.cache.get(ch.id);if(!av){av=await avatar(ch);this.cache.set(ch.id,av)}if(this.want!==ch)return;
    if(this.av){this.scene.remove(this.av.wrap);if(this.av.extra.weapon)this.scene.remove(this.av.extra.weapon)}
    this.av=av;this.scene.add(av.wrap);av.wrap.position.set(0,0,0);av.wrap.rotation.y=0;this.rot=-.5;this.vel=0;this.t=0;this.cue=0;
    this.rim.color.set(ch.accent);this.disc.material.color.set(ch.accent);this.st=av.clips.MX_fight_idle?['MX_fight_idle',{}]:[ch.stance,{once:ch.stanceOnce}];playClip(av,this.st[0],{...this.st[1],fade:.01});av.breath?.setEffectiveWeight(.3)},
  // the champion holds their stance and every few seconds shows off a strike, their finisher, then their special
  tick(dt){if(!this.r||!this.av)return;const av=this.av,ch=av.ch,cv=this.r.domElement,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
    if(cv.width!==Math.round(w*this.r.getPixelRatio())||cv.height!==Math.round(h*this.r.getPixelRatio())){this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
    this.t+=dt;if(this.t>3.6){this.t=0;const seq=av.clips.MX_jabcross?['MX_jabcross',ch.mv.heavy.mx?'MX_'+ch.mv.heavy.mx:ch.heavy.clip||'MX_kick_high','MX_kick_round',ch.mv.special.mx?'MX_cast':'MX_uppercut']:[ch.heavy.clip||'Punch_Cross',ch.finClip||'Melee_Hook','Spell_Simple_Shoot'],name=seq[this.cue++%seq.length];if(av.clips[name]){playClip(av,name,{once:1,key:'pv'+this.cue,fade:.12});this.back=av.clips[name].duration*.95}}
    if(this.back!==undefined&&(this.back-=dt)<=0){this.back=undefined;playClip(av,this.st[0],{...this.st[1],key:'st'+this.cue,fade:.25})}
    if(!this.drag){this.idle+=dt;this.rot+=this.vel;this.vel*=.92;if(this.idle>1.5)this.rot+=dt*.35}
    av.wrap.rotation.y=this.rot;av.mixer.update(dt);av.wrap.updateMatrixWorld(true);if(av.extra.cape)capeTick(av,av.extra.cape,dt,this.t*60);faceTick(av,null,dt);
    const e=av.extra;if(e.weapon){av.B.RightHand.getWorldPosition(_hp);av.B.RightForeArm.getWorldPosition(_ep);e.weapon.position.copy(_hp);e.weapon.quaternion.setFromUnitVectors(UP,_ep.subVectors(_hp,_ep).normalize());e.weapon.scale.setScalar(ch.scale);if(e.weapon.parent!==this.scene)this.scene.add(e.weapon)}
    if(e.flames)e.flames.forEach((m,i)=>m.scale.copy(m.userData.s).multiplyScalar(1+Math.sin(this.t*7+i*1.9)*.2));
    const s=ch.scale*(ch.rscale||1),z=4.7*Math.max(1,s*.95);this.cam.position.set(0,.9*s+Math.sin(this.tilt)*z,Math.cos(this.tilt)*z);this.cam.lookAt(0,.9*s,0);this.r.render(this.scene,this.cam)}};
function champInfo(ch){const panel=$('pickInfo'),box=$('pickText');if(panel.dataset.id===ch.id)return;panel.dataset.id=ch.id;panel.style.setProperty('--c',ch.accent);Preview.show(ch);box.textContent='';box.classList.remove('swap');void box.offsetWidth;box.classList.add('swap');
  const h=document.createElement('h3');h.textContent=ch.name;const t=document.createElement('p');t.className='t';t.textContent=`${ch.title} · ${ELEMENT[ch.id]}`;
  const st=document.createElement('p');st.textContent=ch.style;box.append(h,t,st);
  for(const [k,v] of STATS(ch)){const row=document.createElement('div');row.className='stat';row.innerHTML='<span></span><i><u></u></i>';row.firstChild.textContent=k;row.querySelector('u').style.setProperty('--v',v+'%');row.style.setProperty('--d',box.children.length*.04+'s');box.append(row)}}
let movesBack='menu';
function openMoves(from){movesBack=from;show('moves');document.querySelector('#moves .tabs button[aria-selected=true]').focus()}
document.querySelectorAll('#moves .tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#moves .tabs button').forEach(x=>{x.setAttribute('aria-selected',x===b);$(x.dataset.t).hidden=x!==b})});
// main menu: arrow keys move between the big buttons
addEventListener('keydown',e=>{if(!$('menu').classList.contains('on')||!/ArrowUp|ArrowDown/.test(e.code))return;const list=[...document.querySelectorAll('#menu .mbtn')].filter(b=>!b.hidden),i=list.indexOf(document.activeElement);
  list[(i<0?0:i+(e.code==='ArrowDown'?1:-1)+list.length)%list.length].focus();e.preventDefault()});
function setPause(v){game.paused=v;gfxLabel();show(v?'pause':null)}
let showcase=null,loadNo=0; // each menu or match load gets a number; if a newer one starts while the models load, the older one throws its fighters away
async function startShowcase(){const no=++loadNo;clearShowcase();const picks=[ROSTER[0],ROSTER[3]];const avs=await Promise.all(picks.map(avatar));if(no!==loadNo){avs.forEach(disposeAvatar);return}
  avs.forEach(a=>scene.add(a.wrap));useStage(0);const linked=linkAhead([()=>{}]);avs.forEach(a=>scene.remove(a.wrap));await linked;if(no!==loadNo){avs.forEach(disposeAvatar);return}
  showcase={F:picks.map((ch,i)=>({...mkF(ch,i?780:500,i?-1:1,i),av:avs[i]}))};showcase.F.forEach(f=>{scene.add(f.av.wrap);f.av.wrap.rotation.y=f.dir*PI/2});useStage(0)}
function clearShowcase(){if(!showcase)return;showcase.F.forEach(f=>disposeAvatar(f.av));showcase=null}
// The champion and arena pictures are ready-made files in lib/pics; ~/hero-clash3d-tools/pics.md says how to remake them after changing a champion or arena.
const pic=(n,o,k)=>{const im=new Image();im.onerror=()=>{o[k]=null};im.src=`lib/pics/${n}.webp?${VER}`;o[k]=im;return im.src};
async function portraits(){ // draws those pictures; used only by the tool that makes the files
  const keepBg=scene.background,keepFog=scene.fog;if(curStage>=0)scene.remove(STAGES[curStage].g);
  const pl=new THREE.Group();pl.add(new THREE.HemisphereLight(0xd8e0ff,0x303040,1.8));const d=new THREE.DirectionalLight(0xffffff,3.6);d.position.set(2,3,4);pl.add(d);const r=new THREE.DirectionalLight(0x88aaff,2);r.position.set(-3,2,-3);pl.add(r);scene.add(pl);
  scene.background=new THREE.Color(0x10142e);scene.fog=null;
  for(const ch of ROSTER){const av=await avatar(ch);scene.add(av.wrap);
    const f={av,ch,state:'idle',x:640,y:G,dir:1,vx:0,vy:0,meter:0,flash:0,t:0,ground:true};
    for(let k=0;k<30;k++)updAvatar(f,1/30,k);av.wrap.rotation.y=.5;av.wrap.position.set(0,0,0);av.wrap.updateMatrixWorld(true);
    if(av.extra.weapon){av.B.RightHand.getWorldPosition(_hp);av.B.RightForeArm.getWorldPosition(_ep);av.extra.weapon.position.copy(_hp);av.extra.weapon.quaternion.setFromUnitVectors(UP,_ep.subVectors(_hp,_ep).normalize())}
    const h=1.8*ch.scale*(ch.rscale||1),hy=av.B.Head.getWorldPosition(_hp).y-h*.18;camera.position.set(.15,hy+h*.1,h*1.35);camera.lookAt(0,hy,0); // framed from the real head height, so tall champions keep their heads
    renderer.render(scene,camera);
    const c=document.createElement('canvas');c.width=300;c.height=380;const cx=c.getContext('2d');const sw=glc.width,shh=glc.height,cw=shh*300/380;cx.drawImage(glc,(sw-cw)/2,0,cw,shh,0,0,300,380);
    ch.portrait=c.toDataURL();ch.img=new Image();ch.img.src=ch.portrait;
    // VS screen: a close-up framed by the head itself, so big bodies don't fill the picture
    const s=ch.scale*(ch.rscale||1),fp=av.B.Head.getWorldPosition(_hp),fy=fp.y+.03*s,fd=.27*s/Math.tan(camera.fov*PI/360);camera.position.set(fp.x+fd*.1,fy+fd*.03,fp.z+fd);camera.lookAt(fp.x,fy,fp.z);renderer.render(scene,camera);
    const fc=ch.face=document.createElement('canvas');fc.width=fc.height=460;fc.getContext('2d').drawImage(glc,(sw-shh)/2,0,shh,shh,0,0,460,460);disposeAvatar(av)}
  scene.remove(pl);scene.background=keepBg;scene.fog=keepFog;if(curStage>=0)scene.add(STAGES[curStage].g)}
function stageThumb(i){useStage(i);STAGES[i].g?.userData?.update?.(420);placeCamera({x:0,y:2,z:11},[0,0]); // show the arena mid-animation (wyrms breaching)
  composer.render();const c=document.createElement('canvas');c.width=480;c.height=270;c.getContext('2d').drawImage(glc,0,0,glc.width,glc.height,0,0,480,270);return c.toDataURL()}
let sel={cur:null,mode:'ai',diff:'normal',picks:[],stage:0};
const cap=t=>t[0]+t.slice(1).toLowerCase();
// a picked card carries a clear tag; the bar under the title always says who has been chosen
function tagCard(card,t){ // each tag (YOU, CPU, P1, P2) lives on exactly one card: tagging a card takes it off any other
  document.querySelectorAll('#cards .card').forEach(c=>{if(c===card||!c.dataset.tag)return;const r=c.dataset.tag.split(' · ').filter(x=>x!==t);if(r.length)c.dataset.tag=r.join(' · ');else{delete c.dataset.tag;c.classList.remove('sel')}});
  const cur=card.dataset.tag?card.dataset.tag.split(' · '):[];if(!cur.includes(t))cur.push(t);card.dataset.tag=cur.join(' · ');card.classList.add('sel')}
function clearTags(){document.querySelectorAll('#cards .card').forEach(c=>{c.classList.remove('sel');delete c.dataset.tag})}
function matchBar(){const P=sel.mode==='online'?ON.picks.map((v,p)=>[p===ON.me?'YOU':'P'+(p+1),v===null?null:ROSTER[v],p===ON.me?'Choose…':'Choosing…']):
    [0,1].map(p=>[(sel.mode==='ai'?['YOU','CPU']:['P1','P2'])[p],sel.picks[p],p>sel.picks.length?'—':'Choose…']);
  lockBtn();$('matchBar').innerHTML=P.map(([l,c,t])=>`<span class="slot ${c?'on':''}" style="--c:${c?.accent||'#555'}"><i>${l}</i>${c?`<img alt="" src="${c.portrait}">${c.name}`:t}</span>`).join('<em>VS</em>')}
// One click only looks: it shows the champion in the middle and tells nobody. A double click (or the button, or Enter twice) locks them in.
const PICK_HINT='Click a champion to look, double-click to lock in.',myLock=()=>sel.mode==='online'?ON.picks[ON.me]??null:null;
function lockBtn(){const b=$('lockBtn'),mine=myLock();b.hidden=mine===null&&sel.cur===null;b.classList.toggle('change',mine!==null);b.textContent=mine!==null?'Change champion':sel.cur!==null?`Lock in ${ROSTER[sel.cur].name}`:'';document.querySelectorAll('#cards .card').forEach((c,i)=>c.classList.toggle('cur',mine===null&&i===sel.cur))}
function lookAt(i){if(myLock()!==null)return;sfx('ui');sel.cur=i;champInfo(ROSTER[i]);lockBtn()}
function lockIn(){const i=sel.cur;if(i===null||myLock()!==null)return;sel.cur=null;pickChar(i)}
function unlock(){sel.cur=ON.picks[ON.me];onlineChose(null)}
$('lockBtn').onclick=()=>myLock()!==null?unlock():lockIn();
function pickScreen(){sel.cur=null;sel.picks=[];clearTags();$('pickT').textContent=sel.mode==='ai'?'Choose your champion':'Player 1, choose your champion';$('pickSub').textContent=PICK_HINT;$('diffRow').classList.toggle('show',sel.mode==='ai');show('pick');matchBar();champInfo(ROSTER[0]);voice('choose_your_character')}
function pickChar(i){sfx('ui');const card=document.querySelectorAll('#cards .card')[i];if(sel.mode==='online'){champInfo(ROSTER[i]);return onlineChose(i)}
  sel.picks.push(ROSTER[i]);champInfo(sel.picks[0]);tagCard(card,sel.mode==='ai'?(sel.picks.length===1?'YOU':'CPU'):'P'+sel.picks.length);matchBar();if(sel.picks.length===1){$('pickT').textContent=sel.mode==='ai'?'Choose your opponent':'Player 2, choose your champion';$('pickSub').textContent=`${ROSTER[i].name} is locked in. ${PICK_HINT}`}else show('stg')}
function go(){newMatch(sel.mode,sel.picks,sel.stage,sel.diff)}
function leaveFight(){setXray(null);clearCarnage();Music.play('menu');$('again').hidden=false;$('rechar').hidden=false;if(game?.F)game.F.forEach(f=>disposeAvatar(f.av));game=null;startShowcase()}
function backToMenu(){if(ON.peer)onlineReset();leaveFight();show('menu')}
$('bAI').onclick=()=>{sel.mode='ai';roomBadge();pickScreen()};$('roomBadge').onclick=()=>{navigator.clipboard?.writeText(ON.code||'').catch(()=>{});const b=$('roomBadge').querySelector('small');b.textContent='Copied!';setTimeout(()=>b.textContent='Click to copy',1200)};$('bNet').onclick=()=>{show('online');$('hostCode').textContent='';onlineStatus(navigator.onLine===false?'You appear to be offline.':'')};
$('hostBtn').onclick=()=>onlineHost(2);$('host3Btn').onclick=()=>onlineHost(3);$('joinBtn').onclick=onlineJoin;$('joinCode').onkeydown=e=>{if(e.key==='Enter')onlineJoin()};$('back3').onclick=()=>{onlineReset();show('menu')};$('bPVP').onclick=()=>{sel.mode='pvp';pickScreen()};
document.querySelectorAll('#diff button').forEach(b=>b.onclick=()=>{sel.diff=b.dataset.d;document.querySelectorAll('#diff button').forEach(x=>x.classList.toggle('sel',x===b))});
$('back1').onclick=()=>{if(ON.peer)onlineReset();show('menu')};$('back2').onclick=()=>sel.mode==='online'?unlock():pickScreen();
$('again').onclick=()=>{if(game?.net){ON.want[ON.me]=true;netSend({t:'rematch',p:ON.me});$('endT').textContent='Waiting for the other players…';rematchCheck();return}go()};
$('rechar').onclick=()=>{if(game?.net){netSend({t:'repick'});if(game?.F)game.F.forEach(f=>disposeAvatar(f.av));game=null;onlinePick();return}if(game?.F)game.F.forEach(f=>disposeAvatar(f.av));game=null;startShowcase();pickScreen()};$('home').onclick=backToMenu;
$('resume').onclick=()=>setPause(false);$('quit').onclick=backToMenu;
$('bMoves').onclick=()=>openMoves('menu');$('pMoves').onclick=()=>openMoves('pause');$('back4').onclick=()=>show(movesBack);

// balance test hook: one CPU-vs-CPU match with no graphics, returns the winner's index
window.__simMatch=(a,b,diff='hard')=>{game={mode:'cpu',picks:[ROSTER[a],ROSTER[b]],stage:0,diff,wins:[0,0],round:1,t:0,proj:[],parts:[],meters:[0,0],avs:[null,null]};startRound();
  for(let i=0;i<60*60*6&&!game.over;i++)step();const w=game.wins[0]>=2?0:game.wins[1]>=2?1:-1;game=null;return w};
window.__simMatch3=(a,b,c,diff='hard')=>{game={mode:'cpu',picks:[ROSTER[a],ROSTER[b],ROSTER[c]],stage:0,diff,wins:[0,0,0],round:1,t:0,proj:[],parts:[],meters:[0,0,0],avs:[null,null,null],rng:Math.random()*2**31|0};startRound();
  for(let i=0;i<60*60*9&&!game.over;i++)step();const w=game.wins.findIndex(v=>v>=2),r=game.round;game=null;return[w,r]};
window.__ROSTER=ROSTER;
window.__dbg={FIN,gfx,setGfx,gfxStep,GPU,portraits,stageThumb,avatar,disposeAvatar,ROSTER,scene,camera,renderer,composer,get game(){return game},step,ko,hit,xray,blood,breakGround,STAGES,useStage,menu:()=>backToMenu(),watch:(a,b,st=0,c)=>newMatch('cpu',[a,b,c].filter(i=>i!==undefined).map(i=>ROSTER[i]),st,'hard'),startMv:(i,k)=>startMv(game.F[i],k),ult:i=>startUlt(game.F[i]),lens:aimLens,get audio(){return{state:AC&&AC.state,sounds:Object.keys(SND).length,song:Music.cur,muted:musicMuted}}}; // for screenshots while testing
if(!window.__NOBOOT)(async()=>{
  ROSTER.forEach(ch=>{ch.portrait=pic(ch.id,ch,'img');pic(ch.id+'_face',ch,'face')});
  ROSTER.forEach((ch,i)=>{const b=document.createElement('button');b.className='card';b.style.setProperty('--c',ch.accent);b.style.setProperty('--i',i);b.innerHTML='<img alt=""><span class="el"></span><b></b><small></small>';
    b.querySelector('img').src=ch.portrait;b.querySelector('.el').textContent=ELEMENT[ch.id];b.querySelector('b').textContent=ch.name;b.querySelector('small').textContent=ch.title;
    b.onmouseenter=b.onfocus=()=>{/* hovering previews a champion only until you have clicked one: then that one stays in the middle */document.querySelectorAll('#cards .card.prev').forEach(c=>c.classList.remove('prev'));b.classList.add('prev');champInfo(ROSTER[sel.cur??myLock()]||sel.picks[0]||ch)};b.onclick=e=>{if(!e.detail&&sel.cur===i)lockIn();else lookAt(i)};b.ondblclick=()=>{lookAt(i);lockIn()};document.querySelectorAll('#cards .side')[i<ROSTER.length/2?0:1].append(b)});
  // champions tab of the moves list
  for(const ch of ROSTER){const d=document.createElement('div');d.className='champ';d.style.setProperty('--c',ch.accent);d.innerHTML='<img alt=""><div><b></b><p></p><p class="note"></p></div>';
    d.querySelector('img').src=ch.portrait;d.querySelector('b').textContent=`${ch.name} · ${ELEMENT[ch.id]}`;d.querySelector('p').textContent=ch.style;
    d.querySelector('.note').textContent=`Special (forward + ←): ${ch.sname} · Finisher (← ← ←): ${ch.finName} · Super (Space): ${ch.uname} · Endings: ← ${cap(FIN[ch.id][0].t)}, → ${cap(FIN[ch.id][1].t)}, Shift ${cap(FIN[ch.id][2].t)}`;$('mvChamps').append(d)}
  STAGES.forEach((s,i)=>{const b=document.createElement('button');b.className='stage';b.innerHTML=`<img alt=""><b></b><small></small>`;b.querySelector('img').src=`lib/pics/arena${i}.webp?${VER}`;b.querySelector('b').textContent=s.name;b.querySelector('small').textContent=ARENA_NOTE[i];b.onclick=()=>{if(sel.mode==='online')return onlineStage(i);sel.stage=i;go()};$('stages').append(b)});
  {const b=document.createElement('button');b.className='stage rand';b.innerHTML='<i aria-hidden="true">?</i><b>Random arena</b><small>Let the shards decide</small>';b.onclick=()=>{const r=Math.random()*STAGES.length|0;if(sel.mode==='online')return onlineStage(r);sel.stage=r;go()};$('stages').append(b)}
  applyGfx(true);await startShowcase();show('menu');requestAnimationFrame(frame);
})().catch(e=>{$('loadT').textContent='Could not start: '+e.message;console.error(e)});
}
