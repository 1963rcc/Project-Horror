# Keep Quiet: Real-World Critique Report

**Date:** 29 Nov 2026. **Build:** commit `6ddbe6a` (all 10 episodes, plus the Episode 4 and 7 soft-lock fixes).

## Verdict

**It does not pass a real-world critique today. It passes on concept and writing, and fails on
gameplay fairness, clarity and polish.**

Every critic praised the premise and the writing; the story editor called it "unusually good
writing for a mobile horror game". Episodes 1, 2 and 8 come closest to passing. A real reviewer
would like the first two nights, then hit unfair catches, a broken hiding mechanic, an overlapping
HUD and a finale that can't be won, and stop.

The good news: most of the failures are fixable without new levels. The top three problems are
bugs and tuning, not design rewrites.

## How this was tested

1. **Bot playthroughs:** a bot played all 10 episodes on a phone-sized screen (393×659) through
   the real touch controls, at 2× game speed. It drags to walk, creeps when the monster is near and
   taps objects. It inspected 133 objects and recorded about 250 screenshots, every line of text,
   every sound and every incident. Episodes 1-9 reached their endings. **Episode 10 did not**: it
   was caught 6 times trying to lure the Listener. Its finale text was recorded separately.
2. **Five critics** reviewed the recordings independently, each judging as a reviewer would for a
   game asking for people's time: a first-time phone player, a horror critic, a story editor, a
   level designer and a visual/UI reviewer.
3. **I checked the critics' claims against the code** where I could. One major one is confirmed
   below (#1).

Full reviews: `docs/critique/critic-*.md`. Playthrough transcripts: `docs/critique/ep*-transcript.txt`.

**Limits:** the bots can't hear the audio or feel the haptics, and they see screenshots rather than
motion. Some "stuck" and "missed tap" events are the bot's own clumsiness rather than the game's.
Five to ten real players are still the final test.

## Scorecard

P = pass, **B** = borderline, **F** = fail.

| Ep | First 5 min | Clarity | Horror | Story | Gameplay | Presentation | Polish |
|---|---|---|---|---|---|---|---|
| 1 The Hale House | P | B | P | P | P | B | B |
| 2 The Cellar | P | B | P | P | B | B | **F** |
| 3 The Grounds | B | **F** | B | P | **F** | P | B |
| 4 The Switchboard | B | **F** | B | B | **F** | B | B |
| 5 Margaret's Radio | B | **F** | B | P | B | B | **F** |
| 6 The School | P | B | P | B | B | P | B |
| 7 The Church | P | B | B | **F** | B | B | B |
| 8 Home | P | B | P | B | P | B | **F** |
| 9 Inside the Walls | B | **F** | B | P | **F** | B | **F** |
| 10 The Song | **F** | **F** | **F** | B | **F** | B | **F** |

**By category:**

| Category | Verdict |
|---|---|
| First five minutes (the hook) | **Pass.** The letter, the sampler, "The marks stop at seven", and the Listener's first appearance |
| Story (per episode) | **Pass for Ep 1-5.** The season doesn't hold together after Ep 6 |
| Horror | **Fail overall.** The writing is creepy, but catches are repetitive, the monster is visually weak, and it's over-signalled |
| Clarity | **Fail.** "Hide" moments with nothing to hide in, an unexplained battery, contradictory messages |
| Gameplay | **Fail.** Unfair catches, untaught or unrequired mechanics, a finale that can't be won |
| Presentation | **Borderline.** Atmospheric, but every location looks the same and the finale isn't staged |
| Polish | **Fail.** The HUD overlaps itself on many screens |

## Ranked fixes (most important first)

1. **Hiding doesn't work at all (confirmed bug).** None of the 19 hiding spots in Episodes 2-8 can
   be used. They're never registered as tappable, because the game only registers objects that have
   text or an action. Every "Hide!" moment is impossible, which explains the instant catches in
   Ep 2/3. *Fix:* a one-line code change, then retest.
2. **The finale can't be won.** Ep 10 is one straight hall; you respawn at the far end; each attempt
   died about 2 seconds after the first footstep, doing exactly what the text says ("Run... lead it
   up here"). *Fix:*
   - let it hear you from much further away and cap its chase at 0.8× your running speed
   - add mid-hall checkpoints that keep it following you
   - add a loop or side room to dodge through
   - give the finale its own catch message (it currently says "Move slower. Stay quiet." while the
     goal says "Make noise")
3. **Catches feel unfair.** The monster arrives about 1 second after scripted loud moments
   (Ep 3: caught 1.3s after "Hide"; Ep 4: caught 1s after the breaker). Respawns don't move it away.
   Ep 9 sends you back to the very start every time. *Fix:*
   - after a scripted noise, spawn or hold it at least 10 tiles away for at least 4 seconds
   - after a respawn, move it at least 12 tiles away and make it deaf for 3 seconds
   - add checkpoints at progress points (each chalk arrow, breaker and fuel can)
   - restore some battery on respawn
4. **The HUD overlaps itself.** Overlaps seen in playthrough screenshots:
   - the pause button sits on the minimap
   - "battery 87%" prints inside the minimap
   - the item line hides under the text box
   - object names draw across the player
   - Eli spawns stacked on the player

   The epilogue also runs over the live HUD ("drag here to move"), with no end card. *Fix:* a fixed
   HUD layout, hide the HUD during cutscenes and endings, and offset spawns.
5. **Getting caught is a dull reset.** It's the same "It heard you" text every time (6 times in
   Ep 10 alone). *Fix:* a 1-2 second authored catch (its silhouette filling the light, your stolen
   voice saying your name), plus context-specific messages.
6. **The monster isn't frightening on screen, and is over-signalled.** It's drawn as a plain stick
   figure, and its footsteps played about 1,400 times across the season. *Fix:*
   - a more distinctive Listener sprite
   - three proximity tiers (far, near, danger), with the danger signal held for 1.5 seconds before
     a catch is possible
   - distinct sprites or colours for the player, Eli, Mom and the sleepwalkers (currently hard to
     tell apart)
7. **The story's back half stops making sense** (about a dozen lines to rewrite):
   - the Ep 7 bell goal is a retcon that contradicts the front of Margaret's note
   - the Ep 6 sheet music is never used again
   - losing your voice in Ep 7 has no stated cause and breaks the "a voice must be given" rule
   - "It's lived here for weeks" (Ep 8) contradicts the forty years
   - the Ep 8 note in your handwriting spends the finale's twist early
   - small slips: the Morse code spells A-I, not M; the real janitor's whisper plays after you've
     already met him; the music box gains a "dancer" in the finale; Thomas "can't sing" right after
     laughing; US and UK spellings are mixed
8. **Clarity gaps:**
   - Ep 5's battery drains to 0% by about 88 seconds of bot time (about 3 minutes of real play)
     with no explanation
   - sounds the text describes don't play (Ep 7 "the whole town wakes up screaming", the Ep 4 Morse
     taps)
   - only 4 of 10 cliffhangers get a sting
   - knocking is taught only in a parenthesis
9. **Taps and movement:** 12 missed taps and about 31 stuck moments (some of them are the bot).
   *Fix:* bigger tap targets (at least 44pt; let a tap on the name label count) and smoother
   sliding around corners.
10. **Variety:**
    - every location uses the same floor texture
    - mechanics are taught but never required (you never *have* to throw, hide or knock)
    - Ep 4-7 repeat the "find the key for the door" loop
    - Ep 5's generator is at 0% from 42 seconds in, so it never works as a timer

    *Fix:* per-location tilesets; one required use of each mechanic; Ep 4's trap voice played
    *before* you meet the janitor; Ep 5's generator starting at 60%.

## What works (all critics agreed)

- **The writing.** It's spare and specific, with lines that stick: "The marks stop at seven"; "From
  it, very small: your own breathing"; "Not the kind you keep. The kind that's just... over."
- **Cliffhangers.** Ep 2's tape playing back your own words from Ep 1 ("That tape is forty years
  old") and Ep 5's radio voice while Margaret's mouth stays closed are the standouts.
- **The core idea.** A monster that hunts by sound, in a game called *Keep Quiet*, where your own
  movement makes noise.
- **Ep 1's slow burn, Ep 6's three-scare opening, and Ep 8's fake Mom** (the scariest writing in the
  game).
- **Atmosphere.** The home screen, the flashlight with line of sight, and the letter cards.
