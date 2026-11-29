# Keep Quiet: first-time phone player review

**Role:** someone who tapped a link a friend sent. **Categories:** First five minutes, Clarity.

## 1. Verdict per episode

| Ep | First five minutes | Clarity |
|---|---|---|
| 1 | **PASS.** The letter (`ep1/03-letter.png`) is a great hook: "P.S. It's been listening to me talk about you. It knows your name now." The sampler, "THOMAS, age 7. The marks stop at seven." and the scratched-out portrait kept me reading. But there is no threat for 6.5 minutes. | **BORDERLINE.** The goal chain (door, diary, music box, winding key, brass key) is clear and every step updates the goal line. But there were 3 TAP-MISSED (Grandfather clock 59.2s, Fireplace 115.0s, Diary 164.6s) and 2 STUCK in a tutorial level. The text box covers the nursery door you are standing under (`11/12-inspect-Nursery-door.png`). |
| 2 | **PASS.** The best opening of the season. The Listener appears at 86s, 1.5 tiles from you, and the text says "Don't run. Don't make a sound." (`ep2/14-event.png`). Creep and the noise meter are taught in one line (`07-event.png`). | **BORDERLINE.** The goal "Hide. Then listen to Margaret's tape." comes with no hiding spot the bot could find (MISSING "Coal heap (hide)"). After a catch at 214.7s you respawn in the "Workshop" with no Listener on screen and no idea what heard you (`22-event.png`). |
| 3 | **BORDERLINE.** "Behind you, under the house, something climbs the coal chute" is a good open, but the first catch comes at 108s with no warning text in between. | **FAIL.** You pick up a "spool of copper wire" (92.6s) with no reason given: nothing said the gatehouse phone line was cut. Straight after "Footsteps on the path. Coming fast. Hide." the hide spot is MISSING and you are CAUGHT 0.7s later (`16-event.png`: no Listener, no obvious bush). 2 STUCK. |
| 4 | **BORDERLINE.** "From it, very small: your own breathing." is a strong first inspect. | **FAIL.** 5 CAUGHT, 5 STUCK in 3.7 minutes. Okafor's "Psst. Kid. Quietly. Over here." plays at 89.8s, 19 seconds *after* you already found him in the dryer (70.5s), so the hint arrives late and out of order. |
| 5 | **BORDERLINE.** Margaret's speech is good, but it is a wall of exposition before you can move. | **FAIL.** The new battery drain is never explained in text. By 88s both read "battery 0%" and "generator 0%" in red (`ep5/09-event.png`), and I'd have had no idea why it was dark. The goal "(0 of 3)" turns into "Pour the fuel into the generator" and the count is lost. 4 STUCK. |
| 6 | **PASS.** "Teachers. Neighbours. Standing completely still" and "D-O-N-T. T-O-U-C-H. T-H-E-M." are clear stakes. | **BORDERLINE.** The goal chain (door, office key, piano bench) is very clear. But sleepwalkers use the same white outline sprite as you and Eli (`ep6/07-event.png`), so I can't tell which figure is me. 2 TAP-MISSED. |
| 7 | **PASS.** "The newest one has yours" (16s) is a superb first inspect. | **BORDERLINE.** Signposting is decent ("You'd need something sharp", the knife in the sacristy). But CAUGHT at 42.6s, right after the doors vanish, and the patched goal "(The tower stairs have moved.)" with no marker of where to go now. |
| 8 | **PASS.** Mom's "Dinner's ready, sweetheart!" while you can't speak is the strongest cold open. | **BORDERLINE.** The "follows your light like a moth" mechanic is explained well in text. But the "Front door" label is drawn over the player sprite (`ep8/05-start.png`), and the order "Get the music box" then "Lead Mom out" while Mom trails you is never made explicit on screen. |
| 9 | **BORDERLINE.** The knocking mechanic is taught only in a parenthesis inside a 4-line intro. | **FAIL.** The chalk arrows are a great wayfinding idea, but 5 CAUGHT and 5 STUCK in 3.5 minutes. Each catch sends you back to the corridor where you started (`ep9/06-event.png`), with the advice "Move slower. Stay quiet." |
| 10 | **FAIL.** The run was **not completed**: 6 CAUGHT, 7 STUCK, mostly at the same tiles [18,5] and [18,9]. | **FAIL.** The goal says "Make noise", and every catch says "Move slower. Stay quiet." (`ep10/08-event.png`). You respawn in the nursery, the opposite end from the foyer where you have to fetch the Listener (`09-lure-0-foyer.png`, minimap). |

## 2. Top 5 problems

**1. Getting caught teaches nothing.**
- *What's wrong:* Every catch shows the same two lines, "It heard you. You're back where you last felt safe. Move slower. Stay quiet." The screen then shows no Listener and no hint of what made the noise (`ep2/22-event.png`, `ep9/06-event.png`). There were 24 catches across the season. In Ep10 the advice is the opposite of the goal.
- *Fix:* Before the fade, freeze for half a second with the Listener visible and a ripple at the noise source. Then name the cause: "You ran", "The chain rattled", "You knocked over a bottle". In Ep10 use episode-specific text, such as "Too close. Stay ahead of it." Put checkpoints next to the hard part, not at the episode start.

**2. Navigation breaks constantly.**
- *What's wrong:* There were 31 STUCK events (Ep4: 5, Ep9: 5, Ep10: 7) and 12 TAP-MISSED. A careful bot is not an expert, but neither is my friend's link-clicker. Tapping an object that is clearly on screen and getting nothing ("Grandfather clock", "Diary", "Wine rack", "Scratched notes", "Trophy case", "A little boy") makes me think the game is broken. In each case the text then appears anyway as an "event" when you walk near.
- *Fix:* Enlarge tap targets to at least 44pt around each object. Let a tap anywhere on an object's highlighted label count. Smooth wall corners so a drag slides along walls instead of snagging. Widen the Ep9 passages and the Ep10 corridor at [18,5]-[18,9].

**3. "Hide" goals with no visible place to hide.**
- *What's wrong:* In Ep2 and Ep3 the story yells "Hide." and the goal line says "Hide." Both times the hide object was MISSING to the bot, and in Ep3 you are caught 0.7s later (`ep3/16-event.png`). Hiding is a core mechanic and is never taught on screen.
- *Fix:* When a "Hide" beat fires, pulse the nearest hide spot and label it ("Coal heap: tap to hide"). Hold the Listener's arrival for about 3 seconds the first time. Teach hiding once in a safe moment in Ep2 before it is needed.

**4. The screen layout hides the world.**
- *What's wrong:* The text box covers the top ~26% of the screen, which is the area just above the player (`ep1/11-inspect-Nursery-door.png`, where the door you're inspecting is under the box). It also covers the minimap whenever it is open. Meanwhile the band from y≈450 to the control zone is empty black on every screenshot. Labels collide with the player (`ep8/05-start.png`). Player, Eli, Mom-figures and sleepwalkers all share one tiny white sprite (`ep6/07-event.png`, `ep8/11-event.png`).
- *Fix:* Move story text into the empty band above the control zone, or lift the camera so the player sits lower. Keep the minimap visible at all times. Give the player a distinct colour or flashlight cone. Give Eli a hoodie and sleepwalkers a grey, slumped pose.

**5. New mechanics and items arrive without a stated reason.**
- *What's wrong:* In Ep3 you pick up copper wire before learning the phone line is cut. The Ep5 battery drain is never introduced, and it hits 0% by 88s. The Ep5 fuel count disappears from the goal. In Ep4 Okafor's call for help plays after you've met him. The Ep9 knocking tutorial is buried in parentheses inside the intro.
- *Fix:* Make each new mechanic a one-line tutorial card of its own at the moment you first need it, as Ep2's creep line does well. Keep counters in the goal ("Fuel 1 of 3"). Have the Ep3 gatehouse door inspect mention "the cord is cut". Check that every "event" trigger fires before the scene it sets up.

## 3. What works

- **The hook is genuinely strong.** The letter in Eli's handwriting, the "keep quiet" sampler, and Eli's dying phone ("it keeps telling me to keep qu" / "The screen goes dark.") made me want to know what happens. Each cliffhanger (Ep2's tape in *your* voice, Ep3's 911 call in your mother's voice) would make me tap "next night".
- **Goals are almost always one clear sentence that updates the moment you learn something.** Examples: "Find Mrs. Hale's diary. It says where the key is." and "Get the music room key from the principal's office." I always knew *what* to do, even when I didn't know *where*.
- **The tutorial lines are short and in-voice when they exist:** "(Tap the floor away from you to throw one. The clatter will draw it there instead of to you.)"
- **The Listener's first reveal in Ep2 is staged well:** a sound first, then "Something tall is standing in the dark, head tilted. Listening.", then the tall figure (`ep2/14-event.png`).
- **The home screen and night select look polished and readable** (`ep1/01-home-screen.png`, `02-level-select.png`), and "drag here to move" is visible from the first frame.

## 4. Overall verdict

For a first-time player, Episode 1 and the first two minutes of Episode 2 would pass a real critique. The writing is the best thing here, and the letter alone would make me play on. Clarity does not pass. From Episode 3 the game keeps asking me to do things it hasn't shown me how to do: hide where there is no visible hiding spot, keep a battery alive that was never introduced, make noise in a finale that tells me to stay quiet. Each failure ends with the same unhelpful "Move slower. Stay quiet." The STUCK and TAP-MISSED counts mean many objects and doorways feel broken under a thumb. The bot could not finish the finale, and I doubt my friend would either. **Today: PASS on hook, FAIL on clarity.** I'd play the first night and recommend it for that. I'd quit around Night 4 or 5 after the third unexplained catch.
