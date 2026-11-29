# Keep Quiet: Gameplay review (senior level and game designer)

Catches per episode: 0, 1, 2, **5**, 2, 1, 1, 1, **5**, **6 (not completed)**. That is not a difficulty ramp. It is a spike at Ep4, a long flat stretch from Ep5 to Ep8, and then a wall. Almost every catch lands in one of three situations: a scripted "loud action" that puts the Listener on top of you with no time to react, a respawn into the same danger, or a corridor one tile wide with no way around the monster.

## 1. Verdict per episode (Gameplay)

| Ep | Verdict | Reason |
|---|---|---|
| 1 | PASS | A clear, gentle chain (pencil marks → diary → music box → winding key → nursery) with 0 catches works as an onboarding level. But the critical-path Diary was a TAP-MISS (164.6s), and about 13 minutes of real time with no threat is long. |
| 2 | BORDERLINE | The Listener's introduction is fine. The scripted beat "Footsteps. Fast. Coming this way. Hide." has no teeth: no "Coal heap (hide)" could be found (MISSING), the bot never hid and was not punished. You pick up stones and never need them. |
| 3 | FAIL | An unfair ambush. In `17-event.png` the Listener appears about 2 tiles from the player while the text box is still up. The "Hide" goal appears at 159.8s and the catch comes at 161.1s. The "Thick bush" was not reachable (MISSING). |
| 4 | FAIL | 5 catches. Two came within about 1s of a scripted noise: breaker A "That was loud. Move." at 132.6s, caught at 133.6s; master switch goal at 166.8s, caught at 167.3s. A respawn led straight to another catch (167.3s → 179.7s). The trap voice ("Psst. Kid...", 89.8s) plays *after* you already found the real janitor, so the "one real, one trap" choice never happens. |
| 5 | BORDERLINE | The episode is a fetch quest for 3 cans. The generator timer is at 0% from 42s, so it never acts as a timer. After a catch you respawn at "battery 0% / generator 0%" (`09-event.png`), which punishes a failure twice. |
| 6 | BORDERLINE | It is the third locked-door/key loop in a row (office key → music room → bench). Chalk is introduced and never needed. The sleepwalkers ("Don't touch them") have no visible rule or consequence. |
| 7 | BORDERLINE | The church "shifting" amounts to a line of text and a goal suffix "(The tower stairs have moved.)". The catch at 42.6s came 3s after the "doors are gone" event. The bell → knife → bell backtrack is fine. |
| 8 | PASS | The most varied episode: the fake Mom, the closet subversion ("You don't open it"), and an escort by flashlight. It needs a fail state for the escort, though: Mom followed perfectly with no tension. |
| 9 | FAIL | 5 catches in 3.5 minutes, and every respawn is at the same start tile ([5,29], [6,28], [6,29]). The 7 chalk arrows give no checkpoints. The passages are 1 tile wide (`04-start.png`), so you cannot pass the monster. Knocking is taught in one line of text and never in a safe practice space. |
| 10 | FAIL | The finale could not be finished in 6 attempts. The respawn is always back in the nursery (`07-event.png`) at the far end of a single straight hall (minimap in `19-lure-5-foyer.png`). Each attempt dies about 2s after the first audible footstep (35.3s → 37.5s, 75.9s → 77.6s, 113.7s → 114.7s). |

## 2. Top 5 problems

**1. The finale lure cannot be won as designed.**
*What's wrong:* the game tells you to "Run. Knock on the walls. Throw things. Lead it up here." The level is one long hall with side stubs that don't loop. The Listener is fast enough to close the gap on a running player inside about 2s of audible warning, and every failure sends you back to the nursery for a 30-40s walk. The bot did exactly what the text says (run toward it, then turn back) and lost 6 times. A human will lose the same way. This is a design problem, not a bot artefact.
*Fix:*
- Make the lure about **range**, not contact. The Listener should hear noise from the foyer when the player is 10+ tiles away, so a knock or thrown stone from the landing is enough to start the chase.
- Cap the Listener's chase speed at **0.8× the player's run speed** in this episode.
- Add **one loop**, such as a side room with two doors, so the player can kite it around.
- Add **checkpoints that save the lure** at the stairs landing and the mid-hall ("it's following you" state kept, Listener respawns 8 tiles behind).
- Add a **0.75s turn-around grace** when the Listener first locks onto you.

**2. Respawns and scripted noises place the Listener on top of the player.**
*What's wrong:* in Ep4, catches at 133.6s and 167.3s fall within 1s of scripted loud events, and a respawn led to another catch 12s later. In Ep3, the monster appears about 2 tiles away while the text box is still open (`17-event.png`). "Footsteps… Hide" with 1.3s of control is not a test of skill.
*Fix:*
- After any scripted summon, spawn the Listener at least **10 tiles away** (pathing distance).
- Freeze it until the text box closes, then give at least **4s** before it can arrive.
- On respawn: move the Listener at least **12 tiles away** and make it **deaf for 3s**.
- Never make a checkpoint the spot where a scripted noise just went off.
- Always place a hiding spot within **4 tiles** of any "Hide." prompt and highlight it.

**3. Checkpoints are too sparse and too harsh.**
*What's wrong:* the Ep9 respawns all land at the start tile despite 7 arrows of progress. In Ep10 every death sends you back to the nursery. In Ep5 you come back with a 0% battery. The 31 STUCK events across the season cluster immediately after respawns ([18,5] five times in Ep10, [5,29] repeatedly in Ep9), which suggests spawn points are pressed against walls.
*Fix:*
- Every inspected chalk arrow, breaker or fuel can should set a checkpoint.
- Restore the battery to at least 40% on respawn.
- Move every spawn point at least 1 tile clear of collision. Validate this automatically by pathing from each checkpoint to the next goal.

**4. Mechanics are introduced and then dropped, so there is not enough variety.**
*What's wrong:*
- Stones (Ep2) are never required.
- Hiding is prompted twice, and the hiding objects were missing both times.
- The "fake voices" trap in Ep4 comes after the real answer.
- The generator timer in Ep5 is already dead.
- Chalk in Ep6 and knocking in Ep9 are optional or taught only in text.
- Sleepwalkers in Ep4 and Ep6 do nothing visible.
- The Ep7 "shift" is a line of text.

The core loop in 9 of 10 episodes is "find key X, open door Y". By the finale, the player has never *had* to use any of the three noise verbs the finale requires.
*Fix:* give each mechanic one **mandatory, safe tutorial beat** followed by one **mandatory test**:
- **Ep2:** a stone throw that is required to get past the Listener at a doorway.
- **Ep4:** play the trap voice *before* Okafor, from a wrong door (the door the Listener is behind).
- **Ep5:** start the generator at 60% so it drains at 1% per 2s, and gate the conversation on keeping it above 0.
- **Ep6:** sleepwalkers wake and scream if you walk within 1 tile of them at more than creep speed.
- **Ep7:** a room that visibly rearranges when you leave it.
- **Ep9:** a knock tutorial in a dead-end alcove where the Listener is visible and cannot reach you.

**5. The Listener is hard to read.**
*What's wrong:* the audio log is one `distantStep` sample about 0.3s apart (85-248 per episode). `heartbeat` fires only 1-2 times per episode, and **never** in Ep10. Catches follow 1.5-2.5s of steps with no escalation. In most catch screenshots (`24-event.png`, `22-event.png`, `07-event.png`) the monster isn't in the light at all.
*Fix:*
- Use three distance tiers: **far** (more than 10 tiles: soft step), **near** (5-10 tiles: louder step plus breath), **danger** (fewer than 5 tiles: heartbeat plus edge vignette and haptic pulse). Danger should hold for at least **1.5s of game time** before a catch is possible.
- Add a "listening" pose with a 1s pause when it reaches a noise source.
- Add a minimap ping when it locks onto you.

## 3. What works

- The core idea is strong and fits a phone: noise from how hard you drag, a blind hunter, and flashlight line of sight. The finale's "now make noise" reversal is exactly the right payoff for the season, in principle.
- Ep8 is a properly varied level. The closet beat ("It knows that too. You don't open it.") uses the player's instinct against them, and the flashlight escort is a fresh verb.
- Objectives are clear and update quickly, and inventory is always visible (`16-event.png`: "wire, gatehouse key"). Nobody gets lost about *what* to do.
- Rooms are compact and the minimap is readable (`19-lure-5-foyer.png`). Apart from the respawn spawns, there are few true dead ends.
- Scripted loud actions (breakers, well chain, bell) are a good way to make the player's own progress dangerous. They only need fair timing.

## 4. Overall verdict

On gameplay, this would not pass a real-world critique today. The premise and the season arc of mechanics are well conceived on paper, but the build does not deliver them. Most mechanics appear once and are never required. Difficulty swings from trivial in Episodes 5-8 to punishing in Episodes 4 and 9. The finale, the one moment the whole design builds toward, could not be completed in six attempts. The causes are a single-lane level, a chase speed that leaves no margin, and a checkpoint at the far end. Most catches in the evidence come from spawn timing, not player error, and players read that as "cheap". The fixes are tuning and structure, not a rethink:

- spawn distances and grace windows;
- denser checkpoints;
- one mandatory use of every mechanic before the finale;
- a three-tier proximity warning;
- a finale built around ranged noise and a loop rather than head-on contact.

With those in place, I would expect Episodes 3, 4, 9 and 10 to move to PASS.
