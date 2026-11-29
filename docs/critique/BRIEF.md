# Critique brief: "Keep Quiet"

You are reviewing **Keep Quiet**, an episodic 8-bit horror game for phones held upright, built in
Phaser 3 and played in a mobile browser. Judge it the way a real reviewer or app-store player would
judge a game asking for their time and money. Do **not** grade it as a prototype or be encouraging
for its own sake. Be specific, honest and fair. Praise what works; be blunt about what doesn't.

## How the game plays

- Portrait phone screen. The bottom quarter is a control zone: drag from where you touch to walk in
  any direction (a faint droplet-shaped indicator shows the drag). A light drag creeps quietly; a hard
  drag walks fast, which is loud.
- The top area shows the world: a dark house lit only by a flashlight circle around the character,
  with line of sight (walls block light). Objects show their name when you're close; tap them to read
  typewriter-style text in a box at the top.
- Top-left: the current goal and carried items. Top-right: pause button and a minimap.
- From Episode 2, "the Listener" (a tall blind creature) hunts by sound: a noise meter shows how loud
  you are; it walks toward noises it hears; if it touches you, you restart at a checkpoint. You can
  hide in some objects, throw stones/chalk to make noise elsewhere, and (Episodes 9-10) knock on walls.
- All sound is synthesised in code. Each episode ends on a cliffhanger and "To be continued...".

## The season (for context)

See STORY.md (copied alongside this brief) for the full story and episode list.

## Your evidence

For each episode N there is a folder `epN/` with:
- `transcript.txt`: everything that happened during an automated playthrough, in order: every line of
  story text (marked "event" if it was triggered by the game, or "after inspecting" if the player
  tapped an object), every goal change, every sound played, every screenshot taken, and any problems
  (STUCK = the bot couldn't walk somewhere; TELEPORTED = it was moved there to continue; TAP-MISSED =
  tapping the object on screen didn't register; CAUGHT = the Listener caught the player).
- PNG screenshots (393x659 phone screen at 2x). Look at the ones your role needs.
- `log.json` with the same data plus a summary.

The bot creeps when the Listener is near and walks otherwise; it is a reasonably careful player,
not an expert. Its mechanical problems (stuck/teleported/tap-missed) are real findings about the
game, unless they're obviously an artefact of the bot.

## What you can't judge

You can't hear the audio or feel haptics; judge sound only from what plays and when. You see
screenshots, not motion.

## Output format (Markdown, under ~1,200 words)

1. **Verdict per episode** for the categories your role covers: PASS / BORDERLINE / FAIL, each with a
   one-line reason citing evidence (screenshot filename or quoted text).
2. **Top 5 problems** across the season, most important first, each with: what's wrong, evidence,
   and a concrete fix.
3. **What works** (3-5 bullets).
4. **Overall verdict** for your categories: would this pass a real-world critique today? One paragraph.
