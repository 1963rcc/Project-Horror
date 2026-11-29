import { Level1Scene } from './level1/Level1Scene.js?v=20261129092249';
import { Level3Scene } from './level3/Level3Scene.js?v=20261129092249';
import { Level2Scene } from './level2/Level2Scene.js?v=20261129092249';

// Every playable episode, by number. Level select and main.js read this,
// so adding an episode is one line here.
export const LEVEL_SCENES = {
  1: Level1Scene,
  2: Level2Scene,
  3: Level3Scene,
};

export const LEVEL_COUNT = 10;
