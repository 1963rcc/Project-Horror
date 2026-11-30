# Keep Quiet: real-player playtest kit

Bots and AI playtesters find bugs and confusion. Only real people tell you whether it's **scary**,
whether they **care**, and whether they'd **pay**. Use this kit for every round.

## Who
- 5 people per round is enough to find most problems; 20–50 across all rounds.
- Mix: 2 who play horror games, 2 who play phone games casually, 1 who rarely plays games.
- Nobody who has seen it built or heard the story.

## Setup
- Their own phone, sound **on**, headphones if they have them. (Run one person with sound off on
  purpose, to test the captions.)
- Link: https://1963rcc.github.io/Project-Horror/ (for later episodes, Settings → Test mode).
- A quiet room, in the evening if possible. Lights low.
- If remote: ask them to screen-record with their voice (iPhone: Control Centre → Screen Recording,
  long-press → Microphone on).

## Your script (say this, then stop talking)
> "This is an early horror game for phones. Play it like you found it on the App Store. Please think
> out loud: say what you're trying to do, what you expect, anything that confuses or scares you.
> I can't help you while you play; that's the point. Stop whenever you'd stop in real life."

Then **say nothing** until they stop or 30 minutes pass. Don't explain controls. Don't rescue them.

## What to write down (timestamps)
| What | Example |
|---|---|
| First 60 seconds | Did they find how to move? How long did it take? |
| Every "huh?" | "I don't know what to do now" at 4:10, in the dining room |
| Every reaction | Flinched at the marble at 1:05. Laughed at the catch at 7:30 (bad sign) |
| Every catch | Where, and did they understand why? |
| Every stuck moment | Where, for how long, what they tried |
| When they stopped | And whether they chose to or got bored or frustrated |

## Questions afterwards (ask in this order)
1. In one sentence, what was this game about?
2. What was the scariest moment? What was the most boring moment?
3. Was there a moment you didn't know what to do? What did you try?
4. When the creature caught you, did it feel fair? Why?
5. What do you think "the noise meter" did? (Don't explain it.)
6. Would you play the next episode? Right now, or someday?
7. If this cost $4.99 on the App Store, would you buy it? What would make you say yes?
8. Anything else?

## Scoring a round (fill in per player)
| Player | Finished Ep1? | Minutes | Catches | Stuck spots | Scariest | Most boring | Next episode? (Y/Maybe/N) | Pay $4.99? |
|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | |
| 2 | | | | | | | | |
| 3 | | | | | | | | |
| 4 | | | | | | | | |
| 5 | | | | | | | | |

**A round "passes" when** 4 of 5 players finish the episode without help, nobody is stuck for more
than 2 minutes, and at least 3 of 5 say "Yes" to the next episode.

## After each round
Paste the notes and the table into a new file `docs/playtests/round-N.md` and ask Claude to turn
them into fixes. Fix, then run the next round with **new** people.
