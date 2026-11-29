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

---

# Episodes 2-10: creative choices

The full season outline is in `STORY.md`. Below: the specific choices in each episode, and what I
was unsure about. Every episode has its own map, objects with names, a goal line, and a cliffhanger.

## Shared mechanics (from Episode 2)

- **The Listener:** a tall, thin outline figure with long arms and no face. It's blind: it walks
  between patrol points, and when it hears a noise that reaches it, it walks to that spot. If it
  touches you, the screen goes black ("It heard you.") and you restart at your last checkpoint
  with your items and progress kept.
- **Noise:** walking fast is loud (a red **LOUD** on the meter at the bottom left); a light drag
  creeps almost silently. You can hear its heavy steps get louder as it gets closer.
- **Hiding spots:** barrels, coal heaps, bushes, lockers, confessionals, wardrobes. Tap to hide, tap
  again to come out.
- **Throwing** stones or chalk: tap the floor away from you; the clatter draws it there.
- **Knocking** (Episodes 9-10): tap a wall near you.
- **Sleepwalkers:** people whose voices it took. They scream (a very loud noise) if you rush past.
- **Eli** follows a few steps behind you from Episode 2 on. He can't speak, so he writes on your palm.
- **Dev mode** turns the Listener off and skips intros, so you can roam any episode.

## Per episode

- **2, The Cellar:** stone floor. A bottle shatters near you in the wine cellar (it makes real
  noise). Prying the chute is deliberately loud, to teach hiding. *Unsure:* the hunt speed (37)
  might feel too slow or too fast on a real phone.
- **3, The Grounds:** grass floor; hedges are the walls. Margaret's grave has no death date; a new
  blank stone waits; the stone angel turns to face you after the well.
- **4, The Switchboard:** two voices, one real (Mr. Okafor the janitor, in a dryer) and one a trap
  (your mother's voice from a dangling receiver, with the Listener moved right behind you). The
  ringing switchboard is a constant noise it keeps drifting back to.
- **5, Margaret's Radio:** the shack is a quiet zone (your noise carries a quarter as far inside). The
  generator runs out after a couple of minutes; if it dies, the Listener heads for the shack.
  *Unsure:* whether the fuel timer feels stressful in a good way or just fiddly.
- **6, The School:** ten sleepwalkers, chalk to throw, the principal still standing at her desk. The
  PA laughs; a basketball bounces by itself.
- **7, The Church:** three shifts (the entrance seals at the altar, a pillar gap moves in the sacristy,
  the tower stairs swap sides once you have the knife). I checked that every goal stays reachable
  after each shift.
- **8, Home:** the "Mom" in the kitchen has an ear where her mouth should be (the episode's main
  jump scare). Your closet is the one place you *mustn't* hide (it knows). The real Mom follows your
  flashlight like a moth.
- **9, Inside the Walls:** a maze generated once from a fixed seed, then frozen, with one way into the
  heart and 7 chalk arrows along an 84-tile route. Something knocks back from inside the wall.
- **10, The Song:** the whole Hale house again. The Listener waits in the foyer; you lead it up the
  hall by being loud. Its hunt speed (36) is below your running speed (48), so running away works,
  but only just.

## Things I was unsure about

- **Difficulty** is untested by real players. The key numbers (hunt speeds, hearing distances, fuel
  time) are easy to change in each episode file and in `src/levels/mechanics.js`.
- **Your character's lost voice (from Episode 7):** I show your lines as narration ("Nothing comes
  out") rather than dialogue.
- **Mom and Margaret** are generic outline figures in warmer colours; they could use their own art.
- **Episode 10's ending** closes the season but sets up Season Two with the letter. Tell me if you'd
  rather it end cleanly.
