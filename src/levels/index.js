import { Level1Scene } from './level1/Level1Scene.js?v=20261129091347';

// Every playable episode, by number. Level select and main.js read this,
// so adding an episode is one line here.
export const LEVEL_SCENES = {
  1: Level1Scene,
};

export const LEVEL_COUNT = 10;
