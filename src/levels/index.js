import { Level1Scene } from './level1/Level1Scene.js?v=20261129183549';
import { Level10Scene } from './level10/Level10Scene.js?v=20261129183549';
import { Level9Scene } from './level9/Level9Scene.js?v=20261129183549';
import { Level8Scene } from './level8/Level8Scene.js?v=20261129183549';
import { Level7Scene } from './level7/Level7Scene.js?v=20261129183549';
import { Level6Scene } from './level6/Level6Scene.js?v=20261129183549';
import { Level5Scene } from './level5/Level5Scene.js?v=20261129183549';
import { Level4Scene } from './level4/Level4Scene.js?v=20261129183549';
import { Level3Scene } from './level3/Level3Scene.js?v=20261129183549';
import { Level2Scene } from './level2/Level2Scene.js?v=20261129183549';

// Every playable episode, by number. Level select and main.js read this,
// so adding an episode is one line here.
export const LEVEL_SCENES = {
  1: Level1Scene,
  2: Level2Scene,
  3: Level3Scene,
  4: Level4Scene,
  5: Level5Scene,
  6: Level6Scene,
  7: Level7Scene,
  8: Level8Scene,
  9: Level9Scene,
  10: Level10Scene,
};

export const LEVEL_COUNT = 10;
