# Keep Quiet: blind playtest, Episodes 1–3

Played on a 393x659 phone viewport with CDP touch input, in real time. I could not hear audio, so this report covers only what is on screen. Screenshots are in `scratchpad/blind/shots/`. Files 0001–0304 are run 1 (EP1 and EP2). Files 0401+ are run 2 (Test mode: an EP2 retry, then EP3).

## Episode 1: The Hale House
1. **Finished:** yes, in about 20.5 min. Caught 0 times. No threat ever appeared.
2. **Confusion**
   - The objective changed to "Wind Thomas's music box" before I had found the music box (0098). It reads like I'm supposed to know where it is.
   - Tapping things right after a drag sometimes did nothing. The first tap on the dining table was ignored (0076).
   - It is very dark and the light radius is small. Some props show no label until you are touching them. I couldn't tell which props mattered (the study bookshelf and the plain shelves aren't interactive, and nothing says so).
3. **Boring/empty:** the whole episode is walking from room to room and reading flavour text, with no danger. Creep speed is very slow. The house is about 9 rooms and 20 min with zero stakes; the writing is the only thing carrying it. The "keep quiet" mechanic is never taught or tested here (no noise meter shown).
4. **Tense/scary moments that worked**
   - The letter's P.S.
   - "Behind you, the front door eases shut. Click."
   - The mirror "fogged… from the inside" (0022).
   - Eli's unsent message "it keeps telling me to keep qu" (0043).
   - The music box blackout (0112).
   - The sheeted armchair "shape of someone sitting very, very still" (0119).
   - The ending: Eli in the corner with a finger to his lips while "Eli" calls from the hallway (0140–0142). Excellent.
   - The cotton-wool/felt motif builds nicely.
5. **Bugs/visual**
   - The player sprite overlaps props: mirror 0020, clock 0030, music box 0107.
   - The minimap draws over the top-right of the playfield (0024, 0089).
   - The typewriter text is slow, so tapping to finish a line and tapping to advance are easy to confuse. I skipped unread lines several times; on the final beat I may have skipped a line (0142 → 0143 went black).
   - The "drag here to move" hint stays on screen under the joystick (0487).
6. **Story:** yes, clear and compelling.

## Episode 2: The Cellar
1. **Finished:** NO. I got stuck at "Find something to pry the chute open." The game says the creature is "waiting in the workshop doorway… You'll have to draw it away. (Throw a stone far from you.)" (0175, 0443). I found no way to throw a stone. About 24 min over two runs, caught 8 times.
2. **Confusion (the blocker)**
   - **Throwing a stone is not discoverable.** I tried:
     - tapping far floor in several rooms
     - a long press on the floor
     - a swipe out from the player
     - a double tap
     - a tap on the player
     - a tap on the noise meter
     - a quick tap in the movement zone

     None of these gave any visible feedback (0223–0226, 0231–0237, 0263–0272, 0445–0448, 0458–0461, 0471–0473). There is no stone counter, no throw button and no pickup.
   - The noise meter reads "silent" whenever you are standing still. In run 1 I only saw it at rest, so I assumed my creep was silent. Mid-drag shots in run 2 showed:
     - a 25–28 px drag reads "heard nearby" (0416)
     - 12–18 px reads "quiet" (0419)
     - a big drag reads "LOUD"

     The quiet band is a tiny thumb movement, and the tutorial's "drag gently" doesn't say how gently. Most of my run-1 catches came from "creeping" that was actually audible.
   - On being caught, the scene teleports to the respawn point before the catch text plays. So "Don't run. Don't make a sound." and "Its fingers close over your mouth…" appear over a different room (0206 → 0207/0208). I didn't understand I'd been caught the first time.
   - I didn't know where the workshop was. It turned out to be the east stub off the boiler room, and I found it by walking into the creature.
3. **Boring:** walking back from the respawn point (the coal room) to the boiler room after every catch is about 1 min of creeping each time.
4. **Tense/scary**
   - Hiding in the coal heap while the creature walked right past (0281–0285). Best moment of the three episodes.
   - The giant-sprite jump scare on catch (0293).
   - "It has my voice. It can't see. It hears everything." is a great rule statement.
   - The first reveal "Something tall is standing in the dark, head tilted" (0430).
5. **Bugs/visual**
   - The creature is visible only inside a tiny light radius, so you see it about 1 s before contact (0273, 0250).
   - Catch/respawn text order is wrong (above).
   - The minimap border is only partly drawn at the start (0147).
   - The level title card was easy to miss (0404 is only shown dimly).
6. **Story:** yes. "The thing in the corner… It's Eli. Really Eli" pays off EP1 well, and Margaret's corner (tally marks, tape recorder, "DO NOT PLAY. M.") is intriguing.

## Episode 3: The Grounds (played via Test mode)
1. **Finished:** yes, "To be continued..." at about 25 min. Caught 8 times.
2. **Confusion**
   - Respawn is "where you last felt safe", which was the very start yard for the first 4 catches. Each catch cost about 2–3 min of re-creeping.
   - The creature parks on the single north–south spine path that every objective requires. You can't see it until it's on you:
     - caught within 1.5 s of stepping onto the path (0581, 0520)
     - caught at the greenhouse junction (0734)
     - caught standing still and "silent" at the first junction when it walked into me from behind (0548–0551)

     That last one contradicts "it can't see": standing still and silent should be safe.
   - After the well, "Footsteps on the path. Coming fast. Hide." The nearest bush was about 170 px away, and the creature reached me before I could tap it (0705–0708). The hide window is too short for a first-timer.
   - The minimap player dot is sometimes missing (0497, 0531). I misread which room the key marker was in (greenhouse vs family plot).
3. **Boring:** long dark corridors and the repeated trek after respawn. The hedge "maze" is basically one spine with 4 side rooms.
4. **Tense/scary**
   - Graves: "THOMAS HALE 1978–1985… dead grass in the shape of a boy" and "New stone… The earth in front of it hasn't been dug. Yet." (0649–0651). Great.
   - The spade sound "as if it heard you" (0634).
   - The well chain + "Coming fast. Hide." moment is a good setpiece, if more forgiving.
   - The ending — the 911 operator becomes your mother's voice, every light in town goes out, a hundred phones ring, "WE LET IT OUT" — is excellent (0769–0779).
5. **Bugs/visual**
   - Eli's sprite is buried in the floor, showing only his head, at the gatehouse respawn (0621, 0625).
   - The gatehouse phone and the well render under the minimap (0767, 0701).
   - "You slip inside" plays but the player doesn't move inside (0764).
   - When hidden, the player's dim sprite stays beside the bush rather than in it (0710).
   - The "Well courtyard" room banner shows over the black catch frame (0721).
   - The checkpoint was once the gatehouse and once the well. Good, but inconsistent.
6. **Story:** yes. Coherent across all three; EP3 ties back to EP1's "DON'T CALL FOR HELP. IT ANSWERS."

## Overall
The writing and the atmosphere are strong; the ending of each episode would make me want the next one. The stealth gameplay is the problem.
- EP1 has none.
- EP2 hard-blocks on a mechanic that is never shown.
- EP3 is mostly being caught by an enemy you can't see on the only path, then re-walking from far back.

A first-time player would very likely quit in EP2 at the stone throw. If they got past it, they would probably quit in EP3 after the 3rd or 4th unseen catch. The ones who reach the EP3 ending will want EP4.

## Top 5 fixes (most important first)
1. **Make throwing a stone explicit and visible.**
   - A stone counter in the HUD and a pickup the player can see.
   - A one-time prompt that names the gesture ("tap a spot far away to throw").
   - A visible arc and landing ripple, plus the creature visibly turning toward it.

   Right now EP2 cannot be finished by a blind player.
2. **Let the player see or sense the creature before contact.** Give it a larger reveal radius, footstep ripples or a screen-edge indicator showing its direction. Standing still and silent must never get you caught (0548–0551). That breaks the game's own rule.
3. **Make the noise meter legible while moving and widen the "quiet" band.** Show the meter during the drag in a larger form, make the creep threshold a bigger thumb distance, and tell the player in EP1 (where it's safe) what "quiet" feels like. EP1 is the right place for this tutorial.
4. **Fix catch/respawn sequencing and checkpoint placement.** Play the catch text before teleporting, and add a checkpoint after each objective (diary, key, wire, note) so a catch costs seconds, not minutes. Give a longer grace period on scripted "Hide." beats, or put the hide spot right next to the trigger.
5. **Clean up the UI collisions.**
   - The minimap covers interactables (phone, well); reserve that corner or shrink the map.
   - Sprites overlap props and Eli is buried in the floor (0625).
   - Taps right after a drag get ignored.
   - The objective can name an item before you've found it (0098).
   - Make the typewriter skip and the advance tap distinct, so story lines can't be skipped by accident.
