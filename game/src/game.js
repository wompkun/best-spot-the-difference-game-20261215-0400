// game.js — pure game state and rules for Pasar Pagi (no DOM here, so the
// node tests can exercise scoring, the timer and guesses directly).
// A run is five scenes; each scene hides ten differences. Finding one scores
// 100 plus a streak bonus; a wrong click costs five seconds and the streak;
// a hint costs 50 points and one of three hints per scene.

import { SCENES } from './scenes.js';

export const WRONG_PENALTY_SEC = 5;
export const HINTS_PER_SCENE = 3;
export const HINT_COST = 50;
export const BASE_POINTS = 100;

export function createRun() {
  return {
    sceneIndex: 0,
    score: 0,
    sceneScore: 0,
    totalFound: 0,
    finished: false,
    scene: freshScene(0),
  };
}

export function freshScene(index) {
  const scene = SCENES[index];
  return {
    index,
    found: new Set(),
    foundOrder: [],
    hintsLeft: HINTS_PER_SCENE,
    hintId: null,
    streak: 0,
    bestStreak: 0,
    secondsLeft: scene.seconds,
    status: 'playing', // playing | paused | won | lost
    lastWrong: null, // {x, y, panel, at} for the red X flash
    message: 'Click a difference in either picture.',
  };
}

export const currentScene = (run) => SCENES[run.sceneIndex];
export const remaining = (run) => currentScene(run).diffs.length - run.scene.found.size;
export const combo = (run) => Math.min(1 + 0.25 * Math.floor(run.scene.streak / 3), 1.75);

// Guess at panel coordinates (640x480 space). Returns 'found' | 'wrong' |
// 'already' | 'ignored'. Either panel counts; coordinates are shared.
export function guess(run, x, y, panel) {
  const st = run.scene;
  if (st.status !== 'playing') return 'ignored';
  const scene = currentScene(run);
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene.diffs) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= Math.max(diff.r, 34) && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  if (best && st.found.has(best.id)) {
    st.message = 'Already found that one.';
    return 'already';
  }
  if (best) {
    st.found.add(best.id);
    st.foundOrder.push(best.id);
    st.streak += 1;
    st.bestStreak = Math.max(st.bestStreak, st.streak);
    const points = Math.round((BASE_POINTS + (st.streak - 1) * 10) * combo(run));
    run.score += points;
    run.sceneScore += points;
    run.totalFound += 1;
    if (st.hintId === best.id) st.hintId = null;
    st.message = `Found: ${best.name} (+${points})`;
    if (st.found.size === scene.diffs.length) {
      const bonus = Math.round(st.secondsLeft) * 2;
      run.score += bonus;
      run.sceneScore += bonus;
      st.status = 'won';
      st.message = `Scene complete! Time bonus +${bonus}.`;
      if (run.sceneIndex === SCENES.length - 1) run.finished = true;
    }
    return 'found';
  }
  st.streak = 0;
  st.secondsLeft = Math.max(0, st.secondsLeft - WRONG_PENALTY_SEC);
  st.lastWrong = { x, y, panel };
  st.message = `Not there — minus ${WRONG_PENALTY_SEC} seconds.`;
  if (st.secondsLeft <= 0) st.status = 'lost';
  return 'wrong';
}

// Spend a hint: reveal one unfound difference (the first in scene order, so
// shot mode and tests stay deterministic).
export function useHint(run) {
  const st = run.scene;
  if (st.status !== 'playing' || st.hintsLeft <= 0) return null;
  const next = currentScene(run).diffs.find((d) => !st.found.has(d.id));
  if (!next) return null;
  st.hintsLeft -= 1;
  st.hintId = next.id;
  const cost = Math.min(HINT_COST, run.sceneScore);
  run.score -= cost;
  run.sceneScore -= cost;
  st.message = `Hint: look for where ${next.name}.`;
  return next;
}

// Advance the clock by dt seconds; returns true when time runs out.
export function tick(run, dt) {
  const st = run.scene;
  if (st.status !== 'playing') return false;
  st.secondsLeft = Math.max(0, st.secondsLeft - dt);
  if (st.secondsLeft <= 0) {
    st.status = 'lost';
    st.message = 'Time up! The market moves on without you.';
    return true;
  }
  return false;
}

export function togglePause(run) {
  const st = run.scene;
  if (st.status === 'playing') st.status = 'paused';
  else if (st.status === 'paused') st.status = 'playing';
  return st.status;
}

// Move to a scene (next, a level chip, or restart). Replaying a scene gives
// back the points it earned so the total can never be farmed.
export function goToScene(run, index) {
  run.score -= run.sceneScore;
  run.totalFound -= run.scene.found.size;
  run.sceneScore = 0;
  run.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  run.finished = false;
  run.scene = freshScene(run.sceneIndex);
  return run;
}

export function nextScene(run) {
  if (run.sceneIndex >= SCENES.length - 1) return run;
  // Keep the finished scene's points: bank them before resetting sceneScore.
  run.sceneScore = 0;
  run.sceneIndex += 1;
  run.scene = freshScene(run.sceneIndex);
  return run;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Narrative log line, e.g. "Found so far: the cat slipped away · ...".
export function foundLog(run) {
  const scene = currentScene(run);
  const names = run.scene.foundOrder.map((id) => scene.diffs.find((d) => d.id === id).name);
  return names.length ? `Found so far: ${names.join(' · ')}` : 'Found so far: nothing yet — trust your eyes.';
}
