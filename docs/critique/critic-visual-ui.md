# Keep Quiet: Visual & UI review (Presentation, Polish)

Reviewer role: mobile visual/UI critic. About 55 screenshots viewed across all ten episodes, plus `ep10/finale-1.png` and `finale-end.png`. Transcripts were checked only for TAP-MISSED/STUCK events and context.

## 1. Verdict per episode

| Ep | Presentation | Polish | Reason |
|---|---|---|---|
| 1 | BORDERLINE | BORDERLINE | The home screen (`01-home-screen.png`) is moody and looks finished. In the level select (`02-level-select.png`), node 7 is clipped by the header, sits under the "Choose a night" title, and node 5 overlaps the moon. In-game, the opening quote renders as a closing one (`”Day 51...`, `20-inspect-Diary.png`). |
| 2 | BORDERLINE | FAIL | The Listener's first appearance reads well (`14-event.png`). But the inventory line is hidden behind the text box border (`14-event.png`, a garbled scrap under the 2-line goal). `04-start.png` is almost all black, with the world faded out under a text box that is still typing. The wall tally marks are drawn outside the room, over the void (`27-after-plan.png`). |
| 3 | PASS | BORDERLINE | The speckled-earth graveyard is the one room that looks clearly different from the others (`12-inspect-Small-grave.png`). The Listener's head is hidden under the text box (`18-event.png`). Eli's sprite is stacked on top of the phone (`25-inspect-Gatehouse-phone.png`). |
| 4 | BORDERLINE | BORDERLINE | The bakery, laundromat and exchange all use the same grey brick (`01-intro.png`, `14-...Big-dryer.png`, `33-after-plan.png`). The player and Eli fuse into one two-headed sprite (`09-event.png`). The text says "It heard you." while the meter says "silent" (`28-event.png`). |
| 5 | BORDERLINE | FAIL | The HUD collides with itself. "battery 87%" is printed inside the minimap frame, and the pause button sits on the minimap's top edge (`02-start.png`). The red/grey battery and generator readouts are jammed under the text box's ▼ marker (`07-...Mattress-walls.png`, `12-inspect-Generator.png`). |
| 6 | PASS | BORDERLINE | The letter card is clean and readable (`01-letter.png`). The Listener stepping between two children reads well (`07-event.png`). The minimap is a nearly empty box clipped by the pause button (`03-start.png`). The goal line plus three inventory items crowd the right edge (`19-after-plan.png`). |
| 7 | BORDERLINE | BORDERLINE | The church looks exactly like the house (`04-start.png`). The bell sprite is a nice touch (`11-inspect-The-bell.png`). The full-black flicker frame works as a moment (`13-after-plan.png`), but the "silent" meter stays on screen through it. |
| 8 | BORDERLINE | FAIL | The world label "Front door" is drawn straight across the player sprite (`05-start.png`). Mom and the player stand as identical outlines that are hard to tell apart (`12-event.png`, `21-inspect-Bathtub.png`). |
| 9 | BORDERLINE | FAIL | The minimap frame is broken: only the right border is drawn and the content is blank (`04-start.png`). Corridor screens are about 90% black (`01-intro.png`, `13-event.png`), so the episode looks empty rather than tense. |
| 10 | BORDERLINE | FAIL | The two-line goal plus the item line collide with the minimap and the text box top (`06-start.png`). The item line is hidden under the box again (`13-event.png`). The finale's climax (the Listener singing and shrinking) shows nothing: `finale-1.png` is a static nursery with no creature. The epilogue (`finale-end.png`) runs over live HUD ("stones ×3", "silent" meter, "drag here to move"), with no end card. |

## 2. Top 5 problems

**1. The HUD elements overlap each other and there is no layout system.**
- **What's wrong:** The goal text, item line, pause button, minimap, the ep5 battery/generator readouts and the story text box all share the top ~170 px with no reserved slots.
- **Evidence:**
  - The pause button sits on the minimap border (ep5 `02-start.png`, ep6 `03-start.png`, ep7 `04-start.png`).
  - "battery 87%" is printed inside the minimap (ep5 `02-start.png`).
  - The item line is hidden under the text box when the goal wraps (ep2 `14-event.png`, ep10 `13-event.png`).
  - The readouts are tucked under the box's ▼ (ep5 `07-...`, `12-...`).
  - The minimap frame is half-drawn (ep9 `04-start.png`).
- **Fix:** Define a fixed top bar:
  - Goal on the left, limited to 2 lines and truncated with an ellipsis after that.
  - Items on their own row under the goal, which the text box never covers.
  - Pause button above the minimap, not on it.
  - Readouts under the minimap, inside a reserved slot.
  - Push the text box down by the bar's measured height instead of a fixed y=67.

**2. The text box covers the most important part of the world.**
- **What's wrong:** The box spans the full width at y≈67–171 and is on screen in almost every frame. The camera centres the player at y≈250, so the box hides most of the view in the direction the threat usually comes from. Meanwhile y≈300–659 (more than half the screen) is empty black.
- **Evidence:** The Listener is half-hidden under the box during "It heard you." (ep3 `18-event.png`), and a figure is cut by the box edge in ep6 `16-inspect-Piano.png`.
- **Fix:** Move the camera centre up so the player sits at about 40% of the world area, or dock the text box just above the control zone (y≈420–520), where nothing is drawn today. Make the box semi-transparent, or let it shrink to its text height (most lines are 1–2 lines in a 3-line box).

**3. Sprites overlap and run together.**
- **What's wrong:** Eli spawns directly on top of the player in nearly every episode start, which reads as a single two-headed figure. Characters also stack onto objects. All humans are the same white outline at about 12×30 px, so the player, Eli, Mom and Thomas are hard to tell apart on a phone.
- **Evidence:**
  - Eli stacked on the player: ep2 `04-start.png`, ep3 `03-start.png`, ep4 `09-event.png`, ep7 `04-start.png`, ep10 `09-lure-0-foyer.png`.
  - Eli on the phone: ep3 `25-...phone.png`.
  - Hard-to-separate outlines: ep8 `12-event.png`.
- **Fix:**
  - Spawn the follower one tile behind the player.
  - Give each character one distinguishing pixel feature or a tint (Eli's cap, Mom's hair, Thomas in dimmer grey).
  - Sort sprites by depth.
  - Keep followers out of the tile in front of interactable objects.

**4. The locations look the same.**
- **What's wrong:** The Hale house, basement, bakery, laundromat, telephone exchange, school, church and Mom's house all use the same dark brick floor with thin dashed wall lines. Only the graveyard (ep3) has its own texture. Rooms are almost empty apart from one or two small icons. The 8-bit, monochrome style itself is coherent, but within it the game looks bare and unfinished rather than minimal.
- **Evidence:** Compare ep1 `24-...Dining-table.png`, ep4 `14-...Big-dryer.png`, ep6 `03-start.png`, ep7 `04-start.png` and ep8 `21-...Bathtub.png`: they are interchangeable.
- **Fix:**
  - Add a floor/wall tileset per location (floorboards, lino, laundromat tile, school parquet, church flagstones).
  - Give walls real thickness and a top face.
  - Add 3–5 non-interactive props per room.
  - Use the same greyscale palette throughout; this is about variety in pattern, not colour.

**5. The finale and the transitions are unfinished, and small text errors break immersion.**
- **What's wrong:**
  - The season's climax is delivered entirely as text over a static room, with no Listener sprite (`ep10/finale-1.png`).
  - The epilogue keeps the gameplay HUD and the "drag here to move" hint (`finale-end.png`).
  - Every episode ends on the same bare "To be continued..." card with a "Level select" button, without even the episode title (`ep1/35-final.png`, `ep3/30-final.png`, `ep9/18-final.png`).
  - Opening double quotes render as closing quotes throughout (ep1 `20`, ep4 `01`, ep7 `13`, ep8 `01`).
  - "It heard you." appears while the meter reads "silent" (ep3 `18`, ep4 `28`).
  - The room-name toast ("Workshop", "Line room B", "Nursery") floats in the black void rather than in a HUD slot (ep2 `22`, ep4 `28`, ep10 `13`).
- **Fix:**
  - Hide the HUD during cutscenes and the epilogue, and stage the climax with sprites (creature shrinking toward the box).
  - Make an end card showing the episode number, title and a "Next night" button.
  - Use proper curly opening quotes.
  - Show the noise spike that triggered "It heard you" on the meter.
  - Anchor the room toast near the top.

Also noted: there were 13 TAP-MISSED events across the season (e.g. ep1 Grandfather clock, Fireplace and Diary; ep6 Trophy case and Scoreboard; ep9 "A little boy"). Object icons are about 20–30 px, which is below a comfortable thumb target. Enlarge the tap hit areas beyond the sprite bounds.

## 3. What works

- The **home screen** (`ep1/01-home-screen.png`) is atmospheric: a starfield, a pixel moon, a bare-tree silhouette and a lone figure. It looks like a real product. The night-path level select is a good concept (`02-level-select.png`).
- The **flashlight and line-of-sight cone** is the strongest visual idea. The light wedges spilling through doorways (ep6 `16`, ep7 `08`, ep10 `19`) create real dread with almost no art.
- **The Listener's sprite** is tall, thin and clearly not human, and it reads instantly against the brick (ep2 `14-event.png`, ep6 `07-event.png`).
- The **full-screen letters** (`ep1/03-letter.png`, `ep6/01-letter.png`) and the serif typewriter text are elegant, readable at phone size and consistent across all ten episodes.
- The deliberate full-black frame in ep7 (`13-after-plan.png`) shows the team understands restraint.

## 4. Overall verdict

The art direction is coherent: monochrome, outline characters, a flashlight-only world. The menus look professional. But the in-game screen would not pass a real-world critique today. On almost every gameplay screenshot something is overlapping: the pause button on the minimap, labels inside the minimap, inventory hidden under the text box, a room label across the player, or Eli fused with the player. Screen space is badly used, with the text box sitting over the threat and the bottom half of the screen empty. Eight very different locations share one brick texture and a handful of tiny icons, so the season looks like one level repeated. The finale, which should be the visual payoff, is a text box over a static room with gameplay HUD still visible. Fixing the HUD layout (problems 1–3) is a few days' work and would move most episodes to PASS on Polish. Presentation needs per-location tilesets and a staged finale before it can compete with paid mobile horror.
