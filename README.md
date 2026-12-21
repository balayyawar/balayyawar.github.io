# Shardstrike

A 3D fighting game that runs in the browser. A star shattered over the world, and five people who caught its shards became living elements. Fight the AI, a friend on the same keyboard, or a friend online with a room code.

**Play:** open `index.html` in Chrome, Edge, Firefox or Safari. No install, no build step.

## Champions
| | Element | Style |
|---|---|---|
| **Volkar** | Thunder | Glaive warrior. Slow, long reach. Ultimate: Skyfall |
| **Kade** | Plasma | Fastest fighter with plasma blades. Ultimate: Orbital Lance |
| **Ravenna** | Shadow | Chain whip and teleport strikes. Ultimate: Hundred Shadows |
| **Bulwark** | Stone | Most health, ground shockwaves. Ultimate: Tectonic Rage |
| **Ember** | Fire | Fireballs, then burns you up close. Ultimate: Cinderfall |

## Controls
| | Player 1 | Player 2 |
|---|---|---|
| Move / jump / block | A D / W / S | ← → / ↑ / ↓ |
| Punch / heavy / special / ultimate | F / G / H / R | K / L / ; / O |

Punch three times for a combo. Forward + heavy is a roundhouse, back + heavy a launcher, block + punch a sweep, block + heavy a throw, block + jump a dodge roll. In the air, punch is a flying kick and heavy a dive stomp. M toggles music, Esc pauses (offline only).

## Online play
One player chooses **Play online → Host a game** and shares the 6-letter code; the other types it in and presses **Join**. The browsers connect directly to each other (WebRTC via PeerJS's public broker), with rollback netcode so your own inputs never wait for the network. Some strict networks block direct connections.

## Credits
- Characters: *Universal Base Characters* by Quaternius (CC0)
- Animations: *Universal Animation Library* 1 and 2 by Quaternius (CC0), retargeted
- Sounds: *Voiceover Pack: Fighter* by Kenney, *37 hits/punches* by independent.nu, *Punch* by qubodup, *10 impact/shield blocks* by StarNinjas, all CC0 via OpenGameArt
- Music: generated live by the game
- Libraries: three.js r147 (MIT), PeerJS 1.5.4 (MIT)

License texts are in `licenses/`.
