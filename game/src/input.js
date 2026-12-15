// input.js — mouse and keyboard for Pasar Pagi.
// Click either picture to guess. Hovering shows a 2x magnifier lens.
// Arrow keys move a keyboard lens (Tab switches picture, Enter guesses),
// H spends a hint, P pauses, R restarts the scene. Coordinates handed to
// the game are always in the shared 640x480 panel space.

import { PANEL_W, PANEL_H } from './scenes.js';

export function attachInput({ stages, onGuess, onHint, onPause, onRestart, isPlaying }) {
  const lens = { panel: 'left', x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  const lensEls = {};
  const magnifiers = {};

  for (const [panel, stage] of Object.entries(stages)) {
    const lensEl = document.createElement('div');
    lensEl.className = 'lens';
    lensEl.style.width = '78px';
    lensEl.style.height = '78px';
    stage.appendChild(lensEl);
    lensEls[panel] = lensEl;

    const mag = document.createElement('div');
    mag.className = 'magnifier';
    mag.innerHTML = '<div class="zoom"></div>';
    stage.appendChild(mag);
    magnifiers[panel] = mag;

    const toPanel = (event) => {
      const rect = stage.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
        y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
        px: event.clientX - rect.left,
        py: event.clientY - rect.top,
        rect,
      };
    };

    stage.addEventListener('click', (event) => {
      const { x, y } = toPanel(event);
      lens.panel = panel;
      lens.x = x;
      lens.y = y;
      onGuess(x, y, panel);
    });

    stage.addEventListener('mousemove', (event) => {
      if (!isPlaying()) { mag.style.display = 'none'; return; }
      const { px, py, rect } = toPanel(event);
      const zoom = mag.firstElementChild;
      const scale = 2;
      zoom.style.width = `${rect.width * scale}px`;
      zoom.style.height = `${rect.height * scale}px`;
      zoom.style.transform = `translate(${84 - px * scale}px, ${84 - py * scale}px)`;
      mag.style.left = `${px}px`;
      mag.style.top = `${py}px`;
      mag.style.display = 'block';
    });
    stage.addEventListener('mouseleave', () => { mag.style.display = 'none'; });
  }

  function drawLens() {
    for (const [panel, el] of Object.entries(lensEls)) {
      const show = lens.visible && lens.panel === panel;
      el.style.display = show ? 'block' : 'none';
      if (show) {
        el.style.left = `${(lens.x / PANEL_W) * 100}%`;
        el.style.top = `${(lens.y / PANEL_H) * 100}%`;
      }
    }
  }

  // Re-clone each picture into its magnifier after a scene change.
  function refreshMagnifiers() {
    for (const [panel, stage] of Object.entries(stages)) {
      const art = stage.querySelector('.art');
      if (art) magnifiers[panel].firstElementChild.innerHTML = art.innerHTML;
    }
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    const step = event.shiftKey ? 52 : 18;
    if (key.startsWith('Arrow')) {
      event.preventDefault();
      lens.visible = true;
      if (key === 'ArrowLeft') lens.x -= step;
      if (key === 'ArrowRight') lens.x += step;
      if (key === 'ArrowUp') lens.y -= step;
      if (key === 'ArrowDown') lens.y += step;
      lens.x = Math.max(8, Math.min(PANEL_W - 8, lens.x));
      lens.y = Math.max(8, Math.min(PANEL_H - 8, lens.y));
      drawLens();
    } else if (key === 'Tab') {
      event.preventDefault();
      lens.visible = true;
      lens.panel = lens.panel === 'left' ? 'right' : 'left';
      drawLens();
    } else if (key === 'Enter' || key === ' ') {
      if (lens.visible) {
        event.preventDefault();
        onGuess(lens.x, lens.y, lens.panel);
      }
    } else if (key === 'h' || key === 'H') onHint();
    else if (key === 'p' || key === 'P') onPause();
    else if (key === 'r' || key === 'R') onRestart();
  });

  return { lens, drawLens, refreshMagnifiers };
}
