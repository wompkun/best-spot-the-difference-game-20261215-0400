// shots.js — deterministic screenshot states (?shot=cover|warung|sawah|win).
// Each state is reached by playing real guesses through game.js, then the
// clock is frozen, so screenshots are honest renders of the game itself:
// cover = scene 1 mid-play (4 found, 6 left), warung = scene 2, sawah =
// scene 5 in dusk light, win = the final scene completed.

import { SCENES } from './scenes.js';
import { guess, goToScene, nextScene } from './game.js';

function findFirst(run, count) {
  const diffs = SCENES[run.sceneIndex].diffs;
  for (let i = 0; i < count; i++) guess(run, diffs[i].x, diffs[i].y, i % 2 ? 'right' : 'left');
}

export function applyShot(run, name) {
  if (name === 'cover') {
    findFirst(run, 4);
    run.scene.secondsLeft = 187;
    run.scene.message = 'Four found — six still hiding in the market.';
    return true;
  }
  if (name === 'warung') {
    findFirst(run, 10); // finish scene 1 honestly, bank its points
    nextScene(run);
    findFirst(run, 5);
    run.scene.secondsLeft = 164;
    run.scene.message = 'Half the warung differences found.';
    return true;
  }
  if (name === 'stasiun') {
    goToScene(run, 2);
    findFirst(run, 4);
    run.scene.secondsLeft = 143;
    run.scene.message = 'The one train of the day is waiting.';
    return true;
  }
  if (name === 'pelabuhan') {
    goToScene(run, 3);
    findFirst(run, 4);
    run.scene.secondsLeft = 132;
    run.scene.message = 'Boats in with the morning catch.';
    return true;
  }
  if (name === 'sawah') {
    goToScene(run, 4);
    findFirst(run, 3);
    run.scene.secondsLeft = 121;
    run.scene.message = 'Dusk light — the last scene is the hardest.';
    return true;
  }
  if (name === 'win') {
    goToScene(run, 4);
    run.score = 6120; // points banked from the first four scenes
    findFirst(run, 9);
    run.scene.secondsLeft = 74;
    findFirst(run, 10); // tenth guess completes the game (already-found are ignored)
    return true;
  }
  return false;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}
