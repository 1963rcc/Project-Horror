import { LevelScene } from '../LevelScene.js';
import { LEVEL1_MAP } from './map.js';

export class Level1Scene extends LevelScene {
  constructor() {
    super('Level1');
    this.levelNumber = 1;
  }

  mapRows() {
    return LEVEL1_MAP;
  }

  buildLevel() {}
}
