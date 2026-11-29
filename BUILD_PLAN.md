# Keep Quiet: Build Plan (resume here)

Status: ALL DONE. Steps 1-5 complete: movement, shared mechanics, 10-episode level select,
Episodes 2-10, docs (STORY.md, CREATIVE_NOTES.md). Next: playtesting feedback.
Story bible for all 10 episodes: see the season outline in the chat
(Episodes 1-10: Hale House, Cellar, Grounds, Switchboard, Margaret's Radio,
School, Church, Home, Inside the Walls, The Song).

IMPORTANT workflow
- Run `python3 tools/release.py` before every test run AND before every push
  (it stamps ?v= on all imports; mixed stamped/unstamped imports create
  duplicate module instances and break things).
- Test with Playwright on a 393x659 @3x touch viewport; push after each step.

## Step 1: Movement (user request: walk, don't float)
- Remove bob and lean (no rotation). accelTime ~0.12s, stopTime ~0.15s.
- Walk cycle frames: player-idle, player-walk0/1 (front/back: alternate
  legs + arms), player-side0/1 (profile stride; flipX for left).
- Frame advances by distance walked (~6px); idle below ~2px/s.

## Step 2: Shared mechanics in LevelScene (opt-in per level)
- Noise: from player speed (creep = quiet, full drag = loud); small noise
  meter above the control zone; tutorial line in Ep 2.
- The Listener: tall thin outline figure; wanders patrol points; BFS path
  to the last loud noise heard; catches on touch -> "It heard you." fade,
  respawn at last checkpoint, objects/flags kept.
- Hiding: props with hide:true; inspect to hide/leave; silent while hidden.
- Eli follower (Ep 2-9): trails the player's path, mute; notes via text.
- Throwables (stones/chalk): with item, tap floor to throw -> noise there.
- Flashlight battery (Ep 5): drains, pickups, light radius shrinks.
- Sleepwalkers (Ep 6): static figures; scream (loud noise) if you bump them.
- Shifting doors (Ep 7): triggers open/close D tiles behind you.
- Knock (Ep 9): tap a wall near you to make noise there.

## Step 3: Level select
- 10 buttons; LEVELS map 1..10; level n unlocks when n-1 is complete;
  Dev mode unlocks all. Story letter/intro card at the start of each.

## Step 4: Episodes 2-10 (one file per level in src/levels/levelN/)
Build in order, push after each. Each: map (carve script + connectivity
check), rooms, props with names, letter/intro, objectives with targets,
puzzle, scares, ending + "To be continued...", Dev mode roam.

## Step 5: Docs
- STORY.md (season bible), update CREATIVE_NOTES.md per episode, README.
