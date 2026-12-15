// main.js — bootstrap and DOM rendering for Pasar Pagi.
// Owns the run, paints both panels (SVG art + found markers on each),
// keeps the HUD honest, and wires buttons, chips, input and the clock.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { renderScene } from './render.js';
import {
  createRun, currentScene, remaining, combo, guess, useHint, tick,
  togglePause, goToScene, nextScene, formatTime, foundLog,
} from './game.js';
import { attachInput } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';

const $ = (id) => document.getElementById(id);
const stages = { left: $('panel-left').querySelector('.stage'), right: $('panel-right').querySelector('.stage') };
for (const stage of Object.values(stages)) {
  const art = document.createElement('div');
  art.className = 'art';
  stage.appendChild(art);
}

let run = createRun();
const completed = new Set();
let hintTimer = null;
let wrongTimer = null;
let audio = null;

function blip(freq, dur = 0.12, type = 'sine') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch { /* sound is a garnish, never a blocker */ }
}

function markerEl(diff, pop) {
  const el = document.createElement('div');
  el.className = 'marker' + (pop ? ' pop' : '');
  const size = Math.max(diff.r * 1.55, 52);
  el.style.width = `${(size / PANEL_W) * 100}%`;
  el.style.aspectRatio = '1';
  el.style.left = `${(diff.x / PANEL_W) * 100}%`;
  el.style.top = `${(diff.y / PANEL_H) * 100}%`;
  el.title = diff.name;
  return el;
}

function render(popId = null) {
  const scene = currentScene(run);
  const st = run.scene;
  for (const [panel, stage] of Object.entries(stages)) {
    stage.querySelector('.art').innerHTML = renderScene(scene, panel);
    stage.querySelectorAll('.marker,.hint-ring,.wrong-x').forEach((el) => el.remove());
    for (const diff of scene.diffs) {
      if (st.found.has(diff.id)) stage.appendChild(markerEl(diff, diff.id === popId));
    }
    if (st.hintId) {
      const diff = scene.diffs.find((d) => d.id === st.hintId);
      const ring = document.createElement('div');
      ring.className = 'hint-ring';
      ring.style.width = '15%';
      ring.style.aspectRatio = '1';
      ring.style.left = `${(diff.x / PANEL_W) * 100}%`;
      ring.style.top = `${(diff.y / PANEL_H) * 100}%`;
      stage.appendChild(ring);
    }
    if (st.lastWrong && st.lastWrong.panel === panel) {
      const x = document.createElement('div');
      x.className = 'wrong-x';
      x.textContent = '✕';
      x.style.left = `${(st.lastWrong.x / PANEL_W) * 100}%`;
      x.style.top = `${(st.lastWrong.y / PANEL_H) * 100}%`;
      stage.appendChild(x);
    }
  }
  input.refreshMagnifiers();
  input.drawLens();
  renderHud();
  renderChips();
  renderOverlay();
}

function renderHud() {
  const scene = currentScene(run);
  const st = run.scene;
  $('remaining').textContent = remaining(run);
  $('timer').textContent = formatTime(st.secondsLeft);
  $('timer').className = st.secondsLeft <= 30 ? 'low' : '';
  $('score').textContent = run.score;
  $('streak').textContent = `×${combo(run).toFixed(2).replace(/0$/, '')}`;
  $('hints').textContent = st.hintsLeft;
  const pct = Math.max(0, Math.min(100, (st.secondsLeft / scene.seconds) * 100));
  $('timerbar').style.width = `${pct}%`;
  $('timerbar').className = st.secondsLeft <= 30 ? 'low' : '';
  $('scene-title').textContent = `${scene.title} — ${scene.subtitle}`;
  $('message').textContent = st.message;
  $('log').textContent = foundLog(run);
  $('btn-hint').disabled = st.hintsLeft <= 0 || st.status !== 'playing';
  $('btn-pause').textContent = st.status === 'paused' ? 'Resume (P)' : 'Pause (P)';
}

function renderChips() {
  const chips = $('chips');
  chips.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip' + (i === run.sceneIndex ? ' active' : completed.has(i) ? ' done' : '');
    chip.textContent = completed.has(i) && i !== run.sceneIndex ? '✓' : String(i + 1);
    chip.title = scene.title;
    chip.setAttribute('aria-label', `Scene ${i + 1}: ${scene.title}`);
    chip.addEventListener('click', () => { goToScene(run, i); render(); });
    chips.appendChild(chip);
  });
}

function renderOverlay() {
  const st = run.scene;
  const overlay = $('overlay');
  if (st.status === 'playing') { overlay.hidden = true; return; }
  overlay.hidden = false;
  const title = $('overlay-title');
  const text = $('overlay-text');
  const btn = $('overlay-btn');
  if (st.status === 'paused') {
    title.textContent = 'Paused';
    text.textContent = 'The market waits. Take a breath, then keep looking.';
    btn.textContent = 'Resume';
  } else if (st.status === 'won' && run.finished) {
    title.textContent = 'Pasar Pagi complete!';
    text.textContent = `All 5 scenes, all 50 differences. Final score ${run.score}. ` +
      'The town wakes, works, and settles into dusk — and you spotted every change.';
    btn.textContent = 'Play again';
  } else if (st.status === 'won') {
    title.textContent = `${currentScene(run).title} complete!`;
    text.textContent = `All 10 differences found. Score so far ${run.score}. ` +
      `Next: ${SCENES[run.sceneIndex + 1].title}.`;
    btn.textContent = 'Next scene →';
  } else {
    title.textContent = 'Time up!';
    text.textContent = `${remaining(run)} difference${remaining(run) === 1 ? '' : 's'} stayed hidden in ${currentScene(run).title}. ` +
      'Try the scene again — you know where to look now.';
    btn.textContent = 'Retry scene';
  }
}

function onGuess(x, y, panel) {
  const before = new Set(run.scene.found);
  const result = guess(run, x, y, panel);
  if (result === 'found') {
    const newId = [...run.scene.found].find((id) => !before.has(id));
    blip(660 + run.scene.streak * 60);
    if (run.scene.status === 'won') {
      completed.add(run.sceneIndex);
      blip(880, 0.25);
    }
    render(newId);
  } else if (result === 'wrong') {
    blip(160, 0.18, 'square');
    stages[panel].classList.remove('shake');
    void stages[panel].offsetWidth;
    stages[panel].classList.add('shake');
    render();
    clearTimeout(wrongTimer);
    wrongTimer = setTimeout(() => { run.scene.lastWrong = null; render(); }, 750);
  } else if (result === 'already') {
    render();
  }
}

function onHint() {
  const diff = useHint(run);
  if (!diff) return;
  blip(520);
  render();
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => { run.scene.hintId = null; render(); }, 3200);
}

function onPause() {
  togglePause(run);
  render();
}

function onRestart() {
  goToScene(run, run.sceneIndex);
  render();
}

const input = attachInput({
  stages,
  onGuess,
  onHint,
  onPause,
  onRestart,
  isPlaying: () => run.scene.status === 'playing',
});

$('btn-hint').addEventListener('click', onHint);
$('btn-pause').addEventListener('click', onPause);
$('btn-restart').addEventListener('click', onRestart);
$('overlay-btn').addEventListener('click', () => {
  const st = run.scene;
  if (st.status === 'paused') togglePause(run);
  else if (st.status === 'won' && run.finished) { run = createRun(); completed.clear(); }
  else if (st.status === 'won') nextScene(run);
  else goToScene(run, run.sceneIndex);
  render();
});

// Screenshot states freeze the clock so renders are deterministic.
const shot = shotFromUrl();
const frozen = shot ? applyShot(run, shot) : false;
if (shot === 'win') SCENES.forEach((_, i) => completed.add(i));
if (shot === 'warung') completed.add(0);
render();

if (!frozen) {
  setInterval(() => {
    if (run.scene.status !== 'playing') return;
    const expired = tick(run, 0.25);
    if (expired) render();
    else renderHud();
  }, 250);
}
