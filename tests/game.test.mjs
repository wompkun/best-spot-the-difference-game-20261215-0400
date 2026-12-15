// Tests for Pasar Pagi: difference data integrity and the pure game rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, TOTAL_DIFFS, PANEL_W, PANEL_H } from '../game/src/scenes.js';
import { renderScene } from '../game/src/render.js';
import {
  createRun, guess, useHint, tick, togglePause, goToScene, nextScene,
  remaining, combo, formatTime, foundLog, WRONG_PENALTY_SEC,
} from '../game/src/game.js';

test('five scenes, fifty differences, ten per scene', () => {
  assert.equal(SCENES.length, 5);
  assert.equal(TOTAL_DIFFS, 50);
  for (const scene of SCENES) assert.equal(scene.diffs.length, 10, scene.id);
});

test('difference ids and names are unique, coordinates inside the panel', () => {
  const ids = new Set();
  const names = new Set();
  for (const scene of SCENES) {
    for (const diff of scene.diffs) {
      const key = `${scene.id}/${diff.id}`;
      assert.ok(!ids.has(key), key);
      ids.add(key);
      assert.ok(!names.has(diff.name), diff.name);
      names.add(diff.name);
      assert.ok(diff.x > 0 && diff.x < PANEL_W, key);
      assert.ok(diff.y > 0 && diff.y < PANEL_H, key);
      assert.ok(diff.r >= 28 && diff.r <= 60, key);
      assert.ok(['vanish', 'colour', 'shift', 'flip', 'appear'].includes(diff.kind), key);
    }
  }
});

test('differences in a scene do not overlap each other', () => {
  for (const scene of SCENES) {
    const diffs = scene.diffs;
    for (let i = 0; i < diffs.length; i++) {
      for (let j = i + 1; j < diffs.length; j++) {
        const dist = Math.hypot(diffs[i].x - diffs[j].x, diffs[i].y - diffs[j].y);
        assert.ok(dist > 55, `${scene.id}: ${diffs[i].id} vs ${diffs[j].id} at ${dist.toFixed(0)}px`);
      }
    }
  }
});

test('timers tighten as scenes progress', () => {
  const seconds = SCENES.map((s) => s.seconds);
  assert.deepEqual(seconds, [...seconds].sort((a, b) => b - a));
  assert.ok(seconds[0] >= 180 && seconds[4] >= 120);
});

test('every scene renders two different, dense SVG panels', () => {
  for (const scene of SCENES) {
    const left = renderScene(scene, 'left');
    const right = renderScene(scene, 'right');
    assert.ok(left.startsWith('<svg'), scene.id);
    assert.notEqual(left, right, scene.id);
    // Density guard: a sparse scene would be a short string.
    assert.ok(left.length > 6000, `${scene.id} left only ${left.length} chars`);
    assert.ok(right.length > 6000, `${scene.id} right only ${right.length} chars`);
    assert.ok(!left.includes('http://') && !left.includes('https://'), scene.id);
  }
});

test('finding a difference scores, builds streak and combo', () => {
  const run = createRun();
  const diffs = SCENES[0].diffs;
  assert.equal(guess(run, diffs[0].x, diffs[0].y, 'left'), 'found');
  assert.equal(run.score, 100);
  assert.equal(remaining(run), 9);
  assert.equal(guess(run, diffs[0].x, diffs[0].y, 'right'), 'already');
  guess(run, diffs[1].x, diffs[1].y, 'right');
  guess(run, diffs[2].x, diffs[2].y, 'left');
  assert.equal(run.scene.streak, 3);
  assert.equal(combo(run), 1.25);
  const before = run.score;
  guess(run, diffs[3].x, diffs[3].y, 'left');
  assert.equal(run.score - before, Math.round((100 + 3 * 10) * 1.25));
});

test('a wrong click costs five seconds and the streak', () => {
  const run = createRun();
  guess(run, SCENES[0].diffs[0].x, SCENES[0].diffs[0].y, 'left');
  const seconds = run.scene.secondsLeft;
  assert.equal(guess(run, 320, 470, 'right'), 'wrong');
  assert.equal(run.scene.secondsLeft, seconds - WRONG_PENALTY_SEC);
  assert.equal(run.scene.streak, 0);
});

test('hints are limited, cost points and name a real difference', () => {
  const run = createRun();
  guess(run, SCENES[0].diffs[0].x, SCENES[0].diffs[0].y, 'left');
  const hinted = useHint(run);
  assert.equal(hinted.id, SCENES[0].diffs[1].id);
  assert.equal(run.scene.hintsLeft, 2);
  assert.equal(run.score, 50);
  useHint(run);
  useHint(run);
  assert.equal(useHint(run), null);
});

test('timer expiry loses the scene; pause freezes it', () => {
  const run = createRun();
  togglePause(run);
  assert.equal(tick(run, 999), false);
  assert.equal(run.scene.status, 'paused');
  togglePause(run);
  assert.equal(tick(run, 9999), true);
  assert.equal(run.scene.status, 'lost');
  assert.equal(guess(run, SCENES[0].diffs[0].x, SCENES[0].diffs[0].y, 'left'), 'ignored');
});

test('completing a scene banks a time bonus and advances', () => {
  const run = createRun();
  run.scene.secondsLeft = 60;
  for (const diff of SCENES[0].diffs) guess(run, diff.x, diff.y, 'left');
  assert.equal(run.scene.status, 'won');
  const banked = run.score;
  assert.ok(banked > 1100);
  nextScene(run);
  assert.equal(run.sceneIndex, 1);
  assert.equal(run.score, banked);
  assert.equal(remaining(run), 10);
});

test('replaying a scene refunds its points (no farming)', () => {
  const run = createRun();
  guess(run, SCENES[0].diffs[0].x, SCENES[0].diffs[0].y, 'left');
  guess(run, SCENES[0].diffs[1].x, SCENES[0].diffs[1].y, 'left');
  assert.ok(run.score > 0);
  goToScene(run, 0);
  assert.equal(run.score, 0);
  assert.equal(run.totalFound, 0);
  assert.equal(remaining(run), 10);
});

test('the found log tells the story by name', () => {
  const run = createRun();
  assert.match(foundLog(run), /nothing yet/);
  guess(run, SCENES[0].diffs[5].x, SCENES[0].diffs[5].y, 'right'); // the cat
  assert.match(foundLog(run), /Found so far: the market cat slipped away/);
});

test('formatTime pads seconds', () => {
  assert.equal(formatTime(240), '4:00');
  assert.equal(formatTime(187), '3:07');
  assert.equal(formatTime(0), '0:00');
});
