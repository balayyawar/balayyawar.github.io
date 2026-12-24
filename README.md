# Balayya War

A 3D fighting game that runs in the browser. A star shattered, twenty-four fighters caught the shards, and now one punch sends you flying into next week, gravity has resigned, and physics has filed a complaint. Fight the AI, a friend on the same keyboard, or a friend online with a room code.

**Play:** open `index.html` in Chrome, Edge, Firefox or Safari. No install, no build step.

## Champions
| | Element | Style |
|---|---|---|
| **Volkar** | Thunder | Glaive warrior. Slow, long reach. Ultimate: Skyfall |
| **Kade** | Plasma | Fastest fighter with plasma blades. Ultimate: Orbital Lance |
| **Ravenna** | Shadow | Chain whip and teleport strikes. Ultimate: Hundred Shadows |
| **Bulwark** | Stone | Most health, ground shockwaves. Ultimate: Tectonic Rage |
| **Prajwalas Chris** | Steel | Shirtless, extra-muscular swordsman in suit trousers and a loose tie. Ultimate: Executive Decision |
| **Double Trouble** | Echo | Big-bellied trishul warrior who fights beside his own echo; slow, tough, every strike lands twice. Ultimate: Twice the Problem |
| **Ember** | Fire | Fireballs, then burns you up close. Ultimate: Cinderfall |
| **Viridia** | Hex | Masked witch of green hex magic: Chaos Lift launches you, and her super has her levitate while homing hexes hunt you down. Ultimate: Emerald Ascension |
| **Odinson** | Storm | Bearded thunder god of the Norse sagas in mail, iron gauntlets and a belt of strength: Hammer Throw flies out and comes back; his super gathers a storm and calls lightning down on you. Ultimate: Bring the Thunder |
| **Kestrel** | Alloy | Armoured tech flyer: Repulsor Blast from range; her super takes off and fires homing micro-missiles. Ultimate: Sky Barrage |
| **Captain Mohan** | Light | Coast guardian in charcoal armour with a round shield: Beacon Flash fires light from the shield; his super flings the shield like a spinning frisbee in a full 360° loop around you: it cuts through you on the way out and again on the way back, and he catches it. Ultimate: Triple Return |
| **Bulky** | Rage | Giant green brute who broke his chains: hits harder the more he is hurt, Crater Leap smashes down; his super leaps high and smashes the ground with both fists. Ultimate: Ground Breaker |
| **Chipkali** | Silk | Masked acrobat: Silk Yank pulls you in, highest jump; her super cocoons you. Ultimate: Caught in Silk |
| **Dr Abracadabra** | Time | Moustached field magician in a long grey coat with orange lapels and a glowing bronze shell: Three Seconds throws spinning clock hands; his super buries you in butterflies. Ultimate: A Thousand Wings |
| **Dr Dhamaka** | Fireworks | Mad festival-fireworks inventor in a dark green gown and a long grey cape: Chakri Spin sends a spinning ground firework along the floor; his super throws a bank of green smoke that swallows you whole. Ultimate: The Green Curtain |
| **Vendiman** | Core | Black-armoured powerhouse with a red core in his chest: Twin Missiles home in on you; his super presses the core and burns a beam straight through you. Ultimate: Core Burn |
| **Mayavi** | Illusion | Horned trickster in emerald and gold: Phantom Daggers throws a fan of spectral blades; his super opens a trapdoor portal under you, swallows you, and drops you out of a second portal in the sky. Only the landing hurts. Ultimate: Trapdoor of Illusions |
| **Baingan Baba** | Prism | Purple-skinned giant (Bulky's build) with a golden war-gauntlet and prism crystal on his left hand: Gauntlet Quake sends a shockwave along the ground; his super fires a rainbow beam through the prism. Ultimate: Prism Cannon |
| **Suzie** | Spectrum | Guardian in a blue-and-ivory tailcoat with a lens in her left palm, the creator's own sculpted model: Spectrum Pulse fires a light pulse; her super raises a cut-glass rainbow force field at her palm and hurls the shield into the enemy. Ultimate: Spectrum Shield |
| **Clawman** | Claw | Muscular hunter in an orange suit with black cat ears, blue cat eyes and a black fur mantle, the creator's own sculpted model: Claw Shot hurls one obsidian claw; his super raises the twelve blades from his fur and throws them into you one after another, the last one a knockdown. Ultimate: Claw Storm |
| **Pandaman** | Panda | Athletic hero in a grey suit with a gold panda badge, black eye mask, small cat ears and a long black cape, the creator's own sculpted model: Panda Roll sends a panda bowling into you; his super sweeps the cape round in front of him and five pandas burst out of it to attack, the last one a big knockdown. Ultimate: Panda Parade |
| **Yellowman** | Web | Lean hero in a red, black and white suit with a glowing visor and a web reel on each wrist, the creator's own sculpted model: Web Shot snags you with a golden web; his super keeps shooting, three webs from each hand, until you are tied up. Ultimate: Six-Web Snare |
| **Glint** | Laser | Street hero in a black and white jacket with glowing pink piping and a pink visor: Eye Shot snaps a quick bolt from his eyes; his super holds one long laser on you. Ultimate: Starlight Gaze |
| **Electric Pole** | Voltage | A walking power line in heavy red armour, cracked and glowing from the charge inside: slow and hard-hitting, with a Spark Shot from range. Ultimate: High Voltage, lightning out of all ten fingers |

## Controls
| Action | Keys |
|---|---|
| Move / jump / crouch | A D / W / S |
| Punch / kick | ← / → |
| Double jump | W again in the air |
| Block | ↑ (stops everything from the front except crouching attacks and grabs; hits from behind go through) |
| Crouch-block | S + ↑ (stops crouching attacks like the sweep and launcher, but not jump-ins) |
| Grab and throw (beats a block) | Left Shift; hold back to throw them behind you; press it as you are grabbed to break the throw |
| Super (bar full) | Space (once it starts, both fighters are locked until it finishes) |
| Dodge roll | Double-tap back |
| Dash | Double-tap forward (attack out of it for a running strike). From close up it goes through the opponent to their other side |
| Turn round | Fighters do not turn by themselves: press towards the opponent when they are behind you |
| Graphics | Main menu or pause: Auto, Low, Medium, High, Ultra. Auto lowers the detail when the frame rate drops, down to Low; Ultra is only ever chosen by hand and wants a strong graphics card |

Specials: forward + punch for your element's special, forward + kick for a heavy strike, down + kick to sweep, down + punch to launch. Combos: punch punch punch, punch punch kick, punch kick kick, kick kick. In the air, punch is a flying kick and kick a dive stomp.

A block held when your opponent's super starts holds for the whole super; if they catch you mid-attack, the super lands. Esc pauses, M toggles music, N mutes everything.

## Cinematic supers
- Supers open with a low hero-shot camera that swings around the champion, with cinema letterbox bars and the super's title banner.

## Look
All of this is for display only, so it never changes the fight or online play.
- **Materials:** skin, cloth, leather, metal and mail have their own surface detail (`lib/surf.js`), on every level except Low.
- **Faces:** champions blink, shout through heavy blows, grimace when hit and close their eyes when out cold (`lib/faces.js`). Suzie, Clawman, Pandaman, Yellowman and Electric Pole keep their own fixed faces.
- **Movement:** capes are simulated cloth; planted feet stay on their spot and step when the body moves on; changes of pose glide instead of jumping.
- **Picture:** contact shading, bloom, a soft background blur and colour grading. Low turns off the expensive ones.

## Fair play
Borrowed from Street Fighter, Mortal Kombat and Tekken so nothing can be spammed or turtled to a win:
- **Jump-ins:** one attack per jump, a slower start-up, and landing recovery, so a blocked or whiffed jump-in can be punished; the computer anti-airs (uppercut or block).
- **Equal supers:** every super deals 200 damage in total, however many hits it has, wherever the opponent is standing, jumping or lying (40 if they are blocking). It turns you to face them, and a hit that misses is made up by the next.
- **Chip damage:** blocked normals still deal 5% (specials 12%, supers 20%).
- **No meter for blocking:** only the attacker builds a little super meter on a blocked hit.
- **Seeing a block:** a glowing shield and a BLOCK label show on anyone blocking (LOW BLOCK when crouch-blocking). It flares when it stops a hit and turns blue, orange, then red as the guard wears out.
- **Guard meter and guard break:** every blocked hit drains the guard: five normal hits or four heavy ones empty it, and the guard breaks and the blocker is stunned and open. It refills only while you're not blocking, from 1.5 seconds after the last blocked hit.
Simulated bots: jump-punch spam went from winning 72% against the hard computer to 0%; hit-once-then-block went from winning 29% to 0%.

## Bone breaks and finishers
- **Bone breaks:** the X-ray of the bone giving way appears only inside the finishers, never in the middle of a fight.
- **Finishers:** win the deciding round and the loser is left swaying. Every champion has three endings of their own, one each on punch (←), kick (→) and grab (Shift): 72 in all, each with its own moves, props, way of dying and title. The Champions tab of the moves list names them. Do nothing for about five seconds and the loser simply falls.
- Blood, wounds, cracks and rubble are display only, so they never affect the fight or online sync.

## Arenas
- **Molten Foundry**: a steelworks with a river of molten metal, pouring ladles, turning gears and barred furnaces.
- **Stormbreak Summit**: a mountain top in a thunderstorm, where a titan's sword draws the lightning.
- **Skyline Rooftop**: a helipad above a burning city at sunset, with gunships and a searchlight.
- **City Siege**: a wrecked avenue mid-invasion: a rift in the clouds, warships and fighter craft overhead, burning cabs, an overturned bus, a gutted tower, smoke, ash and explosions.
- **Airport Showdown**: a sunlit airport apron with parked airliners, the terminal's glass front and jet bridges, a control tower, ground crew and a jet taking off.
- **Last Stand**: a scorched battlefield at dusk: ruined compound walls with exposed rebar, a crashed warship, two armies charging across the plain, a beam of light from the sky, lightning and embers.
- **Jungle Falls**: golden-hour jungle ruins, a waterfall behind a colossal stone guardian, light shafts and fireflies.
- **Orbital Ring**: a station deck above a living blue planet, a turning habitat ring and passing ships.
- **Asgard**: a golden city of spires floating over a sea of clouds at sunset, waterfalls spilling off its cliffs, twin moons and the rainbow bridge.
- **Wyrm Dunes**: a sun-bleached deep desert: towering rock massifs, a sandstorm wall on the horizon, a buried colossus, and sandworms up to the size of mountains.

## Online play
**3-player free-for-all:** choose *Host a 3-player room*, send the code to two friends, and everyone joins the same room. Everyone can hit everyone; a knocked-out fighter is eliminated and the last one standing wins the round (first to two rounds wins). Starting spots rotate each round so nobody is always stuck in the middle.

In an online match each player sees themselves on the left: the joining player's view (and their left/right keys) is mirrored, so both of you always fight left to right.

One player chooses **Play online → Host a game** and shares the 2-digit code; the other types it in and presses **Join**. If someone leaves or reloads, the room stays open: they join again with the same code, even if it was the host who left (it closes once everyone has gone). The browsers connect directly to each other (WebRTC via PeerJS's public broker), with rollback netcode so your own inputs never wait for the network. Some strict networks block direct connections.

## Credits
- Characters: bodies, faces, hair and boots made with *MPFB2 / MakeHuman* (generated output and system assets are CC0), on the skeletons of *Universal Base Characters* by Quaternius (CC0)
- Animations: *Universal Animation Library* 1 and 2 by Quaternius (CC0), retargeted
- Fighting motion capture (stance, steps, punches, kicks, hit reactions, knockdowns, wins): Mixamo by Adobe, retargeted to the game skeleton; used under Mixamo's terms for use in games
- Facial expressions: mixed from *MakeHuman* expression units (CC0)
- Surface detail: leather, rock and cloth from *Poly Haven* scans (CC0), the rest generated
- Sounds: *Voiceover Pack: Fighter* by Kenney, *37 hits/punches* by independent.nu, *Punch* by qubodup, *10 impact/shield blocks* by StarNinjas, all CC0 via OpenGameArt
- Music: generated live by the game
- Libraries: three.js r147 (MIT), PeerJS 1.5.4 (MIT)

License texts are in `licenses/`.
