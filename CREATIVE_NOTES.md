# Keep Quiet: Creative Notes (Level 1)

Everything below was my call. Tell me what to keep, cut or change.

## Story: "The Hale House"

- **Who you are:** a teenager (unnamed, no gender stated) whose friend **Eli** went into the abandoned
  Hale house last night on a dare and never came out.
- **The letter (opening):** pushed under your door this morning, in Eli's handwriting. It tells you
  where he is (the nursery at the end of the long hall), that Mrs. Hale's diary says where the key is,
  and to keep quiet. The P.S. is a hook: *"It's been listening to me talk about you. It knows your
  name now."* After the ending you realise the letter may not have been written by Eli at all.
  You can tap the letter at the top-left to reread it whenever you like.
- **What happened in the house:** the Hales (mother, father, a girl, Margaret, and a little boy,
  Thomas) lived by one rule: *keep quiet*. Something in the house hunts by sound, and it learns to
  **copy the voices it hears**. Thomas laughed at supper; the knocking started in the walls. It
  later called Margaret down to the cellar in her mother's voice. Mrs. Hale locked the nursery and
  hid the key in Thomas's music box.
- **The theme of "Keep Quiet":** every room shows a family trying to be silent: cotton wool in
  coat pockets, keyholes and books, cutlery wrapped in felt and napkins, plates wrapped in towels,
  the clock's pendulum pulled out, quilts nailed over the nursery walls, a cut phone cord with
  *DON'T CALL FOR HELP. IT ANSWERS.*
- **Open threads for later episodes:** where Thomas and Margaret went, the cellar (mentioned in
  the diary but not seen), the torn-out diary pages, who wrote the letter, and what the "Eli" in the
  corner is.

## Layout

One floor, about 36 x 42 tiles. Rooms are joined by doorways and the long main hall:

```
                [ NURSERY ]              (locked door at the top of the hall)
                     |
 [ STUDY ]---- MAIN HALL ----[ linen closet, dead end ]
                     |              [ KITCHEN ]
 [ PARLOR ]--- MAIN HALL ---[ DINING ]---'
                     |
 [ BATHROOM ]---[ FOYER ]  (front door shuts behind you)
```

The flashlight radius is about a third of the screen, so you can never see a whole room at once.

## Objects and what they say

| Where | Object | Line (short version) |
|---|---|---|
| Foyer | Front door | Won't open. "Something on the other side is holding it shut." |
| Foyer | Coat rack | Four coats, one child-sized; pockets stuffed with cotton |
| Foyer | Sampler | "A QUIET HOUSE IS A SAFE HOUSE" + "so please. please. keep quiet." |
| Hall | Grandfather clock | Pendulum pulled out: someone wanted the ticking to stop |
| Hall | Pencil height marks | THOMAS age 5, 6, 7... they stop at seven |
| Hall | Nursery door | THOMAS painted on it; "DON'T LET HIM OUT" scratched in |
| Parlor | Music box | House-shaped, THOMAS over the door; missing its winding key |
| Parlor | Fireplace | Burnt scrap: "...it only comes when it hears you..." |
| Parlor | Portrait | The boy's face carefully scratched out |
| Parlor | Sheeted sofa | "The shape of someone sitting very, very still." / "You don't lift the sheet." |
| Dining | Table | Set for four; cutlery wrapped so nothing clinks |
| Dining | Sideboard | **Winding key**, under felt-wrapped silver |
| Kitchen | Phone | Cord cut; "DON'T CALL FOR HELP. IT ANSWERS." |
| Kitchen | Sink | Every dish wrapped in towels |
| Kitchen | Icebox list | "cotton wool. felt. nails..." + child: "pleese can I sing on my birthday" |
| Study | Diary (main clue) | Days 40, 46, 51: the laugh, the mimicry, the key in the music box |
| Study | Bookshelf | Cotton between the pages of every book |
| Study | Window | Boarded; Eli's bike visible by the gate |
| Bathroom | Mirror | Fogged "from the inside" (with a whisper) |
| Bathroom | Bathtub | Full of towels; drain plugged with cotton |
| Closet | Eli's phone | 1%: "theres someone else in here. it keeps telling me to keep qu" |
| Nursery | Crib, rocking horse, quilts | Dent in the cotton; horse still rocking; quilts swallow sound |

A small row of dots hovers over whatever you're close enough to inspect.

## Puzzle (gates the ending)

1. The nursery door is locked → the goal line tells you to find the diary.
2. The diary says the key is in Thomas's music box.
3. The music box is missing its winding key → it's in the dining-room sideboard.
4. Wind the music box → it plays the lullaby → a hidden drawer opens with the **brass key**.
5. Use the key on the nursery door.

You can do these in any order (e.g. find the winding key before the diary). The goal line at the
top-left always shows your next step.

## Scares (one-time, quiet first, loud later)

1. **Hall glimpse (subtle):** walking north up the hall, a figure stands at the edge of your light
   for half a second with a faint whisper, then vanishes in a flicker.
2. **Footsteps upstairs (subtle):** entering the dining room, slow footsteps above you, then nothing.
3. **Kitchen cupboard (subtle):** a creak as you walk in.
4. **The music box (loud):** the song is the loudest thing anyone has done in the house for years.
   Three knocks from inside the walls, each closer and louder, then a door slams upstairs, the
   screen shakes, a strong haptic, and the flashlight dies for 1.6 seconds.
5. **Nursery:** the rocking horse starts rocking as you walk in.
6. **Finale sting:** see below.

Plus random flashlight flickers every 8 to 18 seconds, and random creaks in the ambience.

## Cliffhanger

You find "Eli" sitting in the nursery corner, facing the wall. You say his name. He lifts a
finger to his lips. Then, **from the hallway behind you, Eli's voice calls out**: *"Hey! Is
somebody in there? It's me, it's Eli! I found a way out!"* The figure in the corner turns its
head: two pale eyes. A heartbeat, a sting, the light dies, fade to black: **To be continued...**

## Sound design (all generated in code)

- **House ambience:** low detuned drone through a slowly moving filter, a breathing draught
  (filtered noise), and random wooden creaks.
- **Menus:** soft night wind with an occasional far-off wolf howl.
- **Footsteps:** a soft thump every few steps, louder when walking faster.
- **Effects:** door creaks (stick-slip wobble), lock clicks, a rattling locked handle, a plucked,
  slowing music-box lullaby, knocks, the slam, whispers panned to one side, a typewriter tick for
  text, a heartbeat, a dissonant sting, and a flashlight buzz on flickers.
- Mute on the Home screen silences everything, and the setting is remembered.

## Small visual details

- Objects are outlined in a grey one step brighter than the walls, so they read as "things".
- The flashlight has a stepped, dithered edge (8-bit look), centred on the character.
- The figure's two pale eye pixels are the only near-white pixels in the level.

## Things I was unsure about

- **Tone:** the house hints at a child being "taken into the walls" but never shows anything
  graphic. I kept it unsettling rather than gory. Tell me if you want it darker or lighter.
- **Eli's gender:** Eli is "he" in the text (needed for "DON'T LET HIM OUT" to be ambiguous between
  Thomas and the thing). The player character is never gendered.
- **Furniture collision:** big furniture blocks you; small things don't.
- **Difficulty:** there's no fail state (nothing can catch you yet). The tension is all
  atmosphere. A "noise meter" or a creature that reacts to running is an idea for later episodes
  (see the evolution notes in the chat).
- **Length:** a first-time player should take about 4 to 6 minutes if they read everything.
- **Flashlight size:** about a third of the screen. Smaller is scarier but makes exploring slower.
- **The letter's P.S.** might be too on-the-nose. It could be cut to keep the twist subtler.
