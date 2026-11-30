# Keep Quiet: blind playtest, Episodes 1 to 3 (blind2)

Setup: Chromium through Playwright at 393x659 with touch input sent over CDP, played in real time. Screenshots are in `scratchpad/blind2/shots/` (filenames below). I couldn't hear anything; every judgement here is visual. I played Ep1 on a fresh profile, then turned on Test mode (Dev mode stayed off) for Ep2 and Ep3. Ep2 had already unlocked after I finished Ep1.

## Summary
| Ep | Finished | Real time | Times caught |
|---|---|---|---|
| 1 The Hale House | Yes ("To be continued...") | about 11.5 min | 0 (the creature never appeared) |
| 2 The Cellar | Yes | about 24.5 min | 3 |
| 3 (gardens / gatehouse) | Yes | about 15 min | 1 |

The writing is the best thing in the game. The tension in Ep2 and Ep3 is real. The worst problems are navigation friction and input that punishes you (taps that miss throw a stone). Next is how much of the play is walking back and forth on fetch quests through dark, look-alike corridors.

## Episode 1: The Hale House
- **Delighted:** The letter (0004) is a strong hook. The writing is consistently excellent: the pendulum pulled out of the clock, the books stuffed with cotton, the pencil height marks that "stop at seven" (0049), DON'T LET HIM OUT (0030), Eli's unsent text, the diary. The ending works: Eli facing the wall with a finger to his lips, then "It's me, it's Eli! I found a way out!" from the hallway (0141 to 0144).
- **Confusion:**
  - Tapping an object that is slightly out of range does nothing, with no feedback. I tapped the clock twice and thought it wasn't interactive (0019 to 0021). The dining table also failed once until I tapped exactly on the sprite (0082 to 0085).
  - In the opening, "Your dare" seems to contradict the letter that Eli wrote. It's resolved later, but it read as a contradiction at first.
  - After the music box's "song" there is roughly 6 s of nothing on screen. That is presumably audio I couldn't hear, and without sound it looks like a hang (0106 to 0108).
- **Boring:** There is no threat at all for 11 minutes, so creep-walking a long hall at quiet speed is slow. It reads as a walking sim. That would be fine if the game said so, but the controls tutorial primes you to fear something that never comes.
- **Visual bugs:** World props draw on top of the minimap: the sideboard (0081) and the clock (0119). Object labels sit on top of the player sprite ("Front door", 0010).

## Episode 2: The Cellar
- **Story confusion:** The episode opens in a room that looks like the cellar. "The floor gives way" then happens with no visual change (0161), and you're "in the cellar" in the same room.
- **Caught #1 (about 3.5 min in, 0189 to 0195):** The creature's reveal ("Something tall is standing in the dark...") triggers while you are still walking. Movement doesn't stop for the reveal text, so I walked straight into it. **Not fair:** it reads as a scripted first catch, but nothing tells you it is.
- **Caught #2 (0318 to 0326):** It stood silently in an unlit crossing and I walked into it. There were no footstep ripples just before. Somewhat unfair.
- **Caught #3 (0328 to 0332):** The creature was clearly visible coming down the corridor and I kept a long drag going. **Fair**, my fault.
- **Biggest frustration: stones.** You get 3 stones, and *any tap on the floor that isn't on an object throws one*. I lost all 3 by accident:
  - one by tapping to advance text after the last line had already closed (0175 shows the ripple);
  - one by tapping where the stairs had been before the camera moved (0178);
  - one by tapping a coal heap that was slightly out of range (0284).

  The episode then told me "You'll have to draw it away... throw a stone" when I had none (0278 to 0280). There is no confirmation, no aiming cue, and no way to get more stones (the stone pile says "Nothing useful left", 0187).
- **Hiding UX:** "(Tap to come out.)" is ambiguous. Tapping the text box only advanced the text. I sat in the coal for about 30 s, trying to drag and getting nothing, until I tapped the player sprite (0286 to 0301). The sprite drawn while hidden is offset beside the heap, which is confusing.
- **Objective bug or confusion:** The objective changed to "Find the coal chute" (0370) *before* I had the crowbar, while I was standing in Margaret's corner. I thought I had picked something up. The crowbar is actually in an unlabeled workshop east of the boiler room (0384 to 0386).
- **After the chute opens:** "Hide. Then listen to Margaret's tape." Hiding seemed to do nothing. I waited about 30 s and no event fired (0424 to 0435). The tape then played fine without it. A player will also ask why you don't just climb out of the open chute. The motivation from Eli ("HER TAPE. WE HAVE TO KNOW") is thin.
- **Genuinely scary:** "Something cold brushes your arm... It walks straight past you" (0256). The creature walking *through* my position while I stood still (0336 to 0339, 0397). Margaret's tally marks, "There is no Day 32" (0369). The tape twist, "You've never been down here before. That tape is forty years old." (0467) is excellent.
- **Navigation:** Doorways are hard to line up with. I hit the wall beside openings about 10 times (0032, 0051, 0207, 0266, 0310, 0361). The lighting cone shapes make wall edges hard to read. The minimap is helpful but tiny.

## Episode 3: Gardens / Gatehouse
- Structure: gatehouse locked, then find the key in the well, then the phone line is cut, then find wire in the greenhouse. It's a clean loop, but it is three fetch steps in a row on long corridors.
- **Boring:** The opening east corridor is a dead end with nothing in it (0488 to 0490), and you have to backtrack about 25 s. The hedge corridors all look the same.
- **Caught #1 (0633 to 0635):** In a single-lane corridor the creature came toward me. Its only warning ripple was drawn at the very top of the screen, *behind the objective text* (0633). I had no way to see it or get round it. Borderline unfair.
- **Unfair-feeling moment:** At the well, "Footsteps on the path. Coming fast. Hide." appears, and the creature is already standing next to you when the text closes (0567). There was no time to hide. It didn't catch me, so it was only alarming, but a player will feel cheated.
- "The padlock opens... You slip inside" (0590) shows while you're still outside the gatehouse.
- Ripples and the creature also draw over the minimap (0612, 0549, 0625).
- **Scary or delightful:** The graveyard: Margaret with no death date and the grass trimmed recently, Thomas's grave with grass dead "in the shape of a boy", the blank new stone with the earth "not dug. Yet." (0531 to 0549). The ending is excellent: your mother's voice on 911, every light in town goes out, a hundred phones ring, "WE LET IT OUT" (0653 to 0657).

## Specific questions
- **(a) Could I tell where the creature was before it reached me?** Partly. Footstep ripple ellipses in the dark are a great idea and worked several times (0202, 0207, 0335). But:
  - they are faint and short-lived;
  - they get drawn under the HUD and minimap;
  - sometimes the creature stands silent in an unlit junction and you get no warning at all.

  The light radius is small (about 120 px), so in corridors you see the creature about one second before contact.
- **(b) Did the noise meter match my drag?** Mostly yes, and it's readable:
  - about 25 to 28 px of drag reads "quiet" (1 bar);
  - about 35 px reads "heard nearby" (2 bars);
  - pressing into a wall reads "silent".

  Two surprises: diagonal drags reach the louder band sooner (a −28,−20 drag gave 2 bars), and the threshold between quiet and loud is narrow (about 30 px) with no haptic or visual detent. I never deliberately tested a full sprint. The creature passed through or beside me several times while I walked "quiet" without catching me, which felt generous.
- **(c) Were catches clear and fair?** Catches are very clear: a black screen, "Its fingers close over your mouth... 'Found you.'", then "You were caught. You're back where you last felt safe." Respawn points are sensible and you keep your items. There's also a hint on later catches ("It's further away now. Creep, and use the dark."), which is good. Fairness was mixed: 1 of my 4 catches was clearly fair, 3 were walk-into-it-in-the-dark or a scripted reveal.
- **(d) Anything required I couldn't figure out?**
  - How to come out of a hiding spot (it's tap the player).
  - That missed taps throw stones. I learned this only by losing them.
  - Where the workshop was. It's never labeled until you're in it, and the objective text jumped ahead.

  Nothing hard-blocked me.

## Would a first-time player keep playing after Episode 3?
Probably yes, because of the story: the Ep2 and Ep3 twists are genuinely good. But many would quit during Ep2 from the stone-wasting and doorway fights. Ep1's 11 creature-free minutes risk losing impatient players before the game shows its hook.

## Top 5 fixes (most important first)
1. **Stop accidental stone throws.** Never throw on a tap that dismisses text or hits near an interactable. Require a deliberate gesture: long-press, or a throw button that appears once you have stones, then tap a target. Show a throw-target preview. Allow picking stones back up or restocking them.
2. **Make doorways forgiving.** Slide the player along walls toward openings and snap into doors when you're pushing roughly toward them. Draw door gaps with a clearer contrast or threshold mark. This was the single most frequent friction point across all three episodes.
3. **Make creature warnings readable and fair.** Ripples should never render under the HUD or minimap: put an edge-of-screen indicator in the safe area. Give the creature a faint silhouette or eye-glint just outside the light radius. Freeze player movement during scripted reveals (Ep2's first encounter). Don't have scripted "coming fast, hide" moments place the creature next to the player before they can act.
4. **Fix tap-to-inspect feedback.** Show an "out of reach" or "too far" cue (the label pulses, or the player turns toward it) instead of silently doing nothing. Make the hit area the label too. Hiding should say "Tap yourself to come out", or provide a visible Exit button.
5. **Pacing and draw-order polish.**
   - Put a little threat or atmosphere event into Ep1, or set expectations, and trim Ep3's empty dead-end corridor and the backtracking on fetch chains (maybe Eli carries the item, or shorter routes).
   - Fix props, ripples and the creature drawing over the minimap.
   - Fix the premature "Find the coal chute" objective and the "Hide" step in Ep2 that does nothing.
   - Add an on-screen cue for audio-only beats (the music box song) for players with sound off.
