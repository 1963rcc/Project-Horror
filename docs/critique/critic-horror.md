# Keep Quiet: Horror review (horror game critic)

Category judged: **Horror** (scares, tension and release, pacing, atmosphere, the monster, escalation).

## 1. Verdict per episode

| Ep | Verdict | Reason |
|---|---|---|
| 1 | **PASS** | A real slow burn: a whisper (46s), footsteps above (194s), knock-knock-knock-slam (289-291s), then Eli's shush plus fake-Eli calling, with heartbeat and sting (369-374s). "The marks stop at seven." |
| 2 | **PASS** | Good first sighting: the bottle shatters (83s), then "Something tall is standing in the dark, head tilted." The tape in your own voice is the season's best sting (264-269s). The monster on screen is a stick figure (`ep2/15-event.png`). |
| 3 | **BORDERLINE** | "Coming fast. Hide." The bush is MISSING, and you're CAUGHT 5s later (156→161s). The 911 call in Mom's voice chills, but the cliffhanger gets no sting. |
| 4 | **BORDERLINE** | Great lines ("very small: your own breathing"), but 5 CAUGHTs in 54s (126-180s) turn dread into a retry loop. The Morse "tap. Tap-tap." plays no knock sound. |
| 5 | **BORDERLINE** | A superb cliffhanger: Margaret's voice comes from the radio while "her mouth is closed", with a sting at 184.9s (`ep5/17-after-plan.png`). But 42-162s is a fetch quest with no authored scare. |
| 6 | **PASS** | The tightest staging in the game: breath (33.7s), the PA laughs (40.8s), "It screams, with someone else's voice" (47.9s). The piano plays itself plus a sting. It already uses 4 screams, though. |
| 7 | **BORDERLINE** | "The doors... are gone. Just wall." is good. But "the whole town wakes up screaming" plays no scream, and losing your voice ends with no sting. |
| 8 | **PASS** | The scariest writing: the TV shows "something leaning down to listen" behind you; Mom's face is "like a thumb pressed into clay... an ear". The visuals undercut it: "Mom" is a plain sprite (`ep8/10-inspect-Mom-.png`), and the cliffhanger is soft. |
| 9 | **BORDERLINE** | The chalk notes escalate well (NEARLY → DON'T ANSWER HIM → HE IS STILL LITTLE), and the scream+slam ending lands. But the wall-breath fires every 4.5s (41 times), with 5 CAUGHTs in 110s on identical screens (`ep9/06-event.png`, `ep9/12-event.png`). |
| 10 | **FAIL** | Never completed: 6 CAUGHTs in roughly 40s cycles and 7 STUCKs. The only scare text is "It heard you... Move slower. Stay quiet.", which contradicts the goal "Make noise". In the finale (`finale-1.png`) the Listener isn't on screen, the HUD and "drag here to move" remain, and no sound is logged. |

## 2. Top 5 problems

**1. Getting caught is routine, not terror, and Ep10 is nothing but that.**
- *What's wrong:* Catches per episode run 0, 1, 2, 5, 2, 1, 1, 2, 5, 6. Every catch is the same `caught` sound, the same text and an empty respawn room (`ep2/22-event.png`, `ep4/27-event.png`, `ep10/18-event.png`). You never see it grab you.
- *Fix:* Make each catch a 1-2 second authored moment: its silhouette filling the light, your stolen voice saying your name. Give Ep10 its own fail line. Make luring forgiving, and add an assist after 3 catches.

**2. The monster doesn't look like anything.**
- *What's wrong:* It's a thin stick figure about 1.5x the player's height (`ep3/05-event.png`, `ep6/06-event.png`). Its scariest traits (the ear-face, the stoop, "fold itself almost in half") live only in text.
- *Fix:* Draw a bespoke hunched sprite with the ear-face. Animate the head tilt when it hears something and the stoop through doors. Show it half-seen at the edge of the light, the way *Faith* uses sudden detailed frames.

**3. Sound is overused where it should be rare and missing where it should hit.**
- *What's wrong:*
  - `distantStep` plays about 1,420 times across the season (248 in Ep2), so footsteps become wallpaper.
  - Ep9's breathing is a metronome.
  - Described sounds never play: the Morse taps (Ep4) and the town screaming (Ep7).
  - Only 4 of 10 cliffhangers get a `sting`.
  - The finale logs no music box and no lullaby.
- *Fix:*
  - Play footsteps only within hearing range, with distance cues.
  - Randomise the ambient breath.
  - Audit every scare line so the described sound plays.
  - Give every cliffhanger a signature sting.
  - Score the finale with a detuned lullaby in "your" voice.

**4. The hiding set pieces, the core tension-and-release beat, don't work.**
- *What's wrong:* "Hide." in Ep2 (Coal heap MISSING) and Ep3 (Thick bush MISSING, caught in 5s). The best horror verb, holding still while it searches inches away, is never delivered.
- *Fix:* Put the hiding spot in the light when the prompt fires. Show a clear hidden state. Script the Listener to linger and sniff beside you for 4-6s before it leaves: the *Alien: Isolation* locker beat.

**5. Horror is told in a text box, not shown.**
- *What's wrong:* Scares are typewriter lines over tiny generic rooms, with half the screen empty black (`ep1/16-inspect-Sheeted-armchair.png`). The box covers the top of the world, where the Listener appears (`ep2/15-event.png`). The meter reads "silent" right after "Loud. So loud." (`ep3/16-event.png`).
- *Fix:* Add one hand-drawn reveal vignette per episode (Mom's face, the TV, Thomas). Use screen shake and flashlight stutter on loud beats. Move scare text out of the play area.

## 3. What works

- **Specific, restrained prose:** the pendulum "laid at its feet", forks wrapped "so nothing can clink", "and pleese can I sing on my birthday", a new gravestone "hasn't been dug. Yet."
- **Mimicry escalates well:** fake Eli → your voice on a 40-year-old tape → 911 as Mom → Margaret from the radio → your voice below the bell. Each betrayal is closer to home.
- **Ep1's pacing** lets the silence build for minutes before a single knock.
- **Theme and mechanic fit:** silence equals safety, so "For the first time in your life: make noise" is a smart inversion, on paper.
- **Ep6's triple-beat opening** shows the team can stage a scare sequence.

## 4. Overall verdict

As a horror *story*, Keep Quiet is strong. As a horror *game*, it would not pass a real-world critique today. Its best moments land through prose that would work nearly as well as a podcast script; the interactive layer rarely adds fear.

The monster is a stick figure, and the hiding beats are broken. Footsteps play so constantly that they lose meaning. Getting caught is a faceless reset, and in the finale that reset becomes the whole episode.

Against *Faith*, *Inside* or even *Granny*, the fear here comes from reading, not from being hunted. Fear escalates across the season in the script, but in play it plateaus by Episode 4 into "creep, get caught, respawn". Fix the catch moment, the monster's look, the hide beats and the Ep10 loop, and the writing would finally have a game worthy of it.
