# Blind playtest 3: Episodes 1–3 (after the joystick, chevron and walker changes)

A fresh tester played with no access to the code, using screenshots only. Touch viewport 393×659,
captions on, sound off, storage cleared. Each finished episode unlocked the next.

| Ep | Finished? | Real time | Caught |
|---|---|---|---|
| 1 The Hale House | Yes | ~13.5 min | 0 |
| 2 The Cellar | Yes | ~27.5 min | 8 |
| 3 The Grounds | Yes | ~20 min | 5 (2 partly the tester's scripted input) |

## What worked
- The writing is the strongest part: the letter, the cotton in the keyholes, the sheeted chair, the
  scratched-out portrait, and the "Eli" twist ending.
- Ep2: "It walks straight past you" with the creature right beside you, and throwing a stone to draw
  it away. The tape ending.
- Ep3: the clearest objective chain; hiding in hedges and ferns; the graves; the 911 call in your
  mother's voice. The best ending of the three.

## Main problems
1. **The creature can't be read before contact.** It's invisible beyond about 60–80px of light.
   The white chevrons looked like wall scratches. Captions had no direction and arrived at the catch.
2. **No silent way to move.** The smallest push read "quiet", and about 60% of the stick was LOUD.
3. **Caught while still and silent** (Ep3), and caught right after "Don't run" on first sight (Ep2).
4. **Ep2 objective logic.** "Hide. Then listen to Margaret's tape" stayed after the hide. The tape
   had no marker on the minimap until you had been there.
5. **Ep3 "It's safe to come out"** appeared while it was walking toward you.
6. **UI.** Text overflowed to a 4th line. The objective clipped at the right. Labels and the
   creature showed through the minimap. The minimap frame was missing its border. Tap range was
   tight. The hidden player was drawn beside the bush, with Eli standing in it.
7. **Smaller issues.** A stone throw showed nothing where it landed. Nothing said what the wire was
   for. The Ep2 ending skipped the escape. "Tap to come out" clashed with tapping to read text.

## Fixes made (same day)
- A faint shape of the creature shows beyond your light when it's in sight and within ~140px.
- The chevron is bigger and red, and explained the first time it appears.
- Footstep captions show a direction arrow (e.g. `[footsteps ↓]`).
- Curved stick: about the first 30% of the push is a **silent** creep. Bands: silent, quiet,
  heard, loud.
- No catch if you've been silent for 0.5s (was 1.2s). After it brushes past, it moves on and is deaf
  for 2s.
- On first sight (Ep2 and Ep3), it stops and listens for 2.5s.
- Ep2: the objective changes to the tape once you come out of hiding.
- The goal ring always shows on the minimap: faint until you've been there, and bigger.
- "Safe to come out" only after it has been more than 170px away for 1.5s.
- Hiding draws you (faintly) inside the spot. Eli hides too. The hint says to push the stick to come out.
- Long text pages onto a second screen. The objective wraps narrower. The room name moved above
  the text box. The minimap fades when the creature is under it, and has a 2px border.
- Inspect range is 34px (was 26). "too far" shows within 28px of an object.
- Throws and knocks draw a visible double ring above the dark.
- Ep3: the phone says the line is cut and that's what the wire is for. Ep2's ending now shows
  the climb out of the chute.
- Ep1: the hall walker now casts the same faint shape, so it can be seen passing.
