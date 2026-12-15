// render.js — draws each scene as one dense, layered SVG from named objects.
// renderScene(scene, side) returns SVG markup for a 640x480 panel. The left
// panel is the original; the right panel applies exactly the scene's ten
// differences (the `ch` set), nothing else, so every difference is fair and
// every other object is pixel-identical between panels.

const R = (x, y, w, h, f, rx = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
const C = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const E = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const L = (x1, y1, x2, y2, s, w = 3, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const T = (x, y, s, size, f, anchor = 'middle', weight = 700) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="${anchor}" font-weight="${weight}" font-family="Georgia, 'Times New Roman', serif" letter-spacing="1">${s}</text>`;
const G = (inner, o = '') => `<g ${o}>${inner}</g>`;

function cloud(x, y, s, f) {
  return G(E(x, y, 34 * s, 13 * s, f) + E(x - 24 * s, y + 5 * s, 24 * s, 10 * s, f) +
    E(x + 26 * s, y + 5 * s, 26 * s, 11 * s, f) + E(x + 2 * s, y - 9 * s, 22 * s, 12 * s, f));
}
function bird(x, y, s, f) {
  return P(`M${x - 13 * s} ${y} Q${x - 5 * s} ${y - 8 * s} ${x} ${y} Q${x + 5 * s} ${y - 8 * s} ${x + 13 * s} ${y}`,
    'none', `stroke="${f}" stroke-width="${2.4 * s}" fill="none" stroke-linecap="round"`);
}
function person(x, y, s, shirt, skin = '#b5764a', hair = '#2b1c12') {
  // y is the feet; a simple standing figure with head, torso, arms, legs.
  return G(
    L(x - 6 * s, y - 34 * s, x - 8 * s, y, '#3a3f5c', 7 * s) +
    L(x + 6 * s, y - 34 * s, x + 9 * s, y, '#3a3f5c', 7 * s) +
    P(`M${x - 13 * s} ${y - 66 * s} L${x + 13 * s} ${y - 66 * s} L${x + 10 * s} ${y - 30 * s} L${x - 10 * s} ${y - 30 * s} Z`, shirt) +
    L(x - 12 * s, y - 62 * s, x - 20 * s, y - 38 * s, shirt, 7 * s) +
    L(x + 12 * s, y - 62 * s, x + 20 * s, y - 38 * s, shirt, 7 * s) +
    C(x, y - 76 * s, 11 * s, skin) +
    P(`M${x - 11 * s} ${y - 78 * s} A${11 * s} ${11 * s} 0 0 1 ${x + 11 * s} ${y - 78 * s} Z`, hair));
}
function pile(x, y, cols, rows, r, fills) {
  let s = '';
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < cols - row; i++)
      s += C(x + i * r * 1.7 + row * r * 0.85, y - row * r * 1.45, r, fills[(i + row) % fills.length]) +
        C(x + i * r * 1.7 + row * r * 0.85 - r * 0.3, y - row * r * 1.45 - r * 0.35, r * 0.32, '#ffffff55');
  return s;
}
function crate(x, y, w, h, f = '#a9743f') {
  return G(R(x, y, w, h, f, 3) + L(x, y + h / 3, x + w, y + h / 3, '#7d5228', 3) +
    L(x, y + 2 * h / 3, x + w, y + 2 * h / 3, '#7d5228', 3) +
    L(x + 4, y, x + 4, y + h, '#7d5228', 3) + L(x + w - 4, y, x + w - 4, y + h, '#7d5228', 3));
}
function basket(x, y, w, h, fruit) {
  return G(pile(x + 12, y + 2, 4, 2, 10, fruit) +
    P(`M${x} ${y} L${x + w} ${y} L${x + w - 10} ${y + h} L${x + 10} ${y + h} Z`, '#b98a4e') +
    L(x + 4, y + h * 0.4, x + w - 4, y + h * 0.4, '#8a6234', 3) +
    L(x + 8, y + h * 0.75, x + w - 8, y + h * 0.75, '#8a6234', 3) +
    P(`M${x + 6} ${y} Q${x + w / 2} ${y - 26} ${x + w - 6} ${y}`, 'none', 'stroke="#8a6234" stroke-width="4" fill="none"'));
}
function tree(x, y, s, leaf = '#3f7d44') {
  return G(P(`M${x - 5 * s} ${y} L${x} ${y - 52 * s} L${x + 5 * s} ${y} Z`, '#6b4630') +
    C(x, y - 78 * s, 34 * s, leaf) + C(x - 28 * s, y - 58 * s, 24 * s, leaf) +
    C(x + 28 * s, y - 58 * s, 25 * s, leaf) + C(x - 10 * s, y - 92 * s, 20 * s, '#4c8a50'));
}
function bunting(x1, y1, x2, y2, cols, skip = -1, recolour = -1, newCol = '#e4572e') {
  let s = P(`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 26} ${x2} ${y2}`, 'none',
    'stroke="#5b4632" stroke-width="2.5" fill="none"');
  const n = 9;
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 26) + t * t * y2;
    s += P(`M${x - 9} ${y} L${x + 9} ${y} L${x} ${y + 20} Z`, i === recolour ? newCol : cols[i % cols.length]);
  }
  return s;
}
function awning(x, y, w, colA, colB = '#fdf3df') {
  let s = '';
  const n = 8, sw = w / n;
  for (let i = 0; i < n; i++)
    s += P(`M${x + i * sw} ${y + 34} L${x + 14 + i * sw * 0.92} ${y} L${x + 14 + (i + 1) * sw * 0.92} ${y} L${x + (i + 1) * sw} ${y + 34} Z`,
      i % 2 ? colB : colA);
  for (let i = 0; i < n; i++) s += E(x + (i + 0.5) * sw, y + 36, sw / 2, 7, i % 2 ? colB : colA);
  return s;
}
function clockFace(x, y, r, hourAngle, minAngle, rim = '#7a4a2b') {
  const hand = (a, len, w) => L(x, y, x + len * Math.sin(a), y - len * Math.cos(a), '#2b2118', w);
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ticks += L(x + (r - 6) * Math.sin(a), y - (r - 6) * Math.cos(a),
      x + (r - 2) * Math.sin(a), y - (r - 2) * Math.cos(a), '#2b2118', 2);
  }
  return G(C(x, y, r + 4, rim) + C(x, y, r, '#fdf6e3') + ticks +
    hand(hourAngle, r * 0.55, 5) + hand(minAngle, r * 0.8, 3.5) + C(x, y, 3.5, '#c0392b'));
}
function cat(x, y, f = '#e08a3c') {
  return G(E(x, y, 26, 15, f) + C(x + 24, y - 14, 13, f) +
    P(`M${x + 14} ${y - 24} L${x + 17} ${y - 36} L${x + 24} ${y - 26} Z`, f) +
    P(`M${x + 26} ${y - 26} L${x + 33} ${y - 36} L${x + 35} ${y - 23} Z`, f) +
    P(`M${x - 24} ${y - 4} Q${x - 44} ${y - 22} ${x - 36} ${y - 40}`, 'none',
      `stroke="${f}" stroke-width="7" fill="none" stroke-linecap="round"`) +
    L(x - 8, y - 14, x - 8, y - 2, '#b96a28', 4) + L(x + 4, y - 15, x + 4, y - 3, '#b96a28', 4) +
    C(x + 20, y - 15, 2, '#2b2118') + C(x + 29, y - 15, 2, '#2b2118'));
}

// ---------- Scene 1 · Pasar Pagi ----------
function pasar(p, ch) {
  const midAwning = ch.has('awning') ? '#8e3a6b' : '#12807a';
  const banana = ch.has('bananas') ? '#9fbf4d' : '#f6c945';
  const apple = ch.has('apples') ? ['#7fb069', '#95c26b', '#6a9a52'] : ['#d64541', '#e4572e', '#c0392b'];
  const umbrella = ch.has('umbrella') ? '#2e6fb7' : '#d64541';
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffd9a0"/><stop offset=".55" stop-color="#ffe9c4"/><stop offset="1" stop-color="#fff3da"/>
    </linearGradient></defs>`;
  s += R(0, 0, 640, 480, `url(#${p}sky)`);
  s += C(584, 52, 30, '#ffb347') + C(584, 52, 42, '#ffb34733');
  s += cloud(96, 44, 1, '#fff7e8') + cloud(430, 34, 0.8, '#fff2dd');
  s += bird(210, 52, 1, '#8a6a4a') + bird(248, 66, 0.8, '#8a6a4a');
  // back rooftops
  s += G(R(0, 104, 150, 60, '#e8b98a') + P('M-6 106 L75 66 L156 106 Z', '#b45a3c') +
    R(470, 100, 170, 64, '#eec39b') + P('M462 102 L555 60 L648 102 Z', '#a34f38') +
    R(28, 122, 26, 30, '#7a4a2b') + R(96, 122, 26, 30, '#7a4a2b') +
    R(500, 120, 26, 30, '#7a4a2b') + R(580, 120, 26, 30, '#7a4a2b'));
  if (!ch.has('rooster')) // rooster on the right roof
    s += G(E(522, 84, 15, 10, '#e4572e') + C(536, 74, 7, '#f2a03d') +
      P('M542 74 L552 78 L542 82 Z', '#f6c945') + C(536, 66, 4, '#d64541') +
      P('M508 80 Q492 62 498 50 Q510 64 514 74 Z', '#12807a') +
      L(520, 93, 520, 102, '#8a6234', 3) + L(528, 93, 528, 102, '#8a6234', 3));
  // market sign
  s += G(R(228, 40, 184, 40, '#7a3b2e', 8) + R(236, 47, 168, 26, '#fdf3df', 5) +
    T(320, 68, 'PASAR PAGI', 24, '#7a3b2e'));
  s += bunting(8, 96, 220, 84, ['#e4572e', '#f6c945', '#12807a', '#d64541']);
  s += bunting(428, 84, 634, 98, ['#12807a', '#d64541', '#f6c945', '#e4572e']);
  // ground
  s += R(0, 356, 640, 124, '#e9c493');
  for (let i = 0; i < 7; i++) s += L(0, 372 + i * 17, 640, 366 + i * 17, '#d9ae76', 3);
  for (let i = 0; i < 10; i++) s += L(i * 72 - 20, 480, i * 72 + 26, 358, '#dcb27e', 3);
  s += E(196, 446, 58, 10, '#bcd8dd') + E(196, 444, 40, 6, '#d7ecee');
  // three stalls
  const stall = (x, col, goods) => G(
    R(x + 6, 150, 8, 210, '#7a4a2b') + R(x + 166, 150, 8, 210, '#7a4a2b') +
    R(x, 298, 180, 62, '#9c6b3f', 4) + R(x, 298, 180, 12, '#b98a4e', 4) +
    L(x + 8, 330, x + 172, 330, '#7d5228', 3) + goods + awning(x - 6, 108, 192, col));
  s += person(330, 350, 0.95, '#e4572e') + person(520, 350, 0.95, '#12807a', '#8a5a38');
  s += stall(18, '#d64541',
    pile(38, 296, 4, 3, 11, ['#f28c28', '#f6a93b', '#e4572e']) +
    pile(118, 296, 3, 2, 10, ['#7fb069', '#95c26b']) +
    R(160, 262, 24, 34, '#c96f4a', 4) + R(160, 262, 24, 8, '#a34f38', 3));
  s += stall(230, midAwning,
    pile(300, 296, 4, 3, 11, ['#f6c945', '#f2d16b', '#e9b949']) +
    pile(368, 296, 3, 2, 10, ['#8e3a6b', '#a34f7d']) +
    R(238, 266, 20, 30, '#12807a', 4));
  s += stall(442, '#e9a13b',
    pile(462, 296, 4, 3, 11, ['#d64541', '#e4572e', '#c0392b']) +
    pile(540, 296, 3, 2, 10, ['#f6c945', '#f2d16b']) +
    R(596, 258, 26, 38, '#7fb069', 4) + R(596, 258, 26, 8, '#5d8a4c', 3));
  // shoppers in front of the stalls
  s += person(214, 430, 1, '#2e6fb7') + person(612, 438, 0.95, '#8e3a6b', '#8a5a38');
  s += basket(176, 402, 62, 42, ['#f28c28', '#f6a93b']);
  // hanging lamp, left stall
  if (!ch.has('lamp'))
    s += G(L(92, 142, 92, 160, '#5b4632', 3) + C(92, 166, 15, '#ffd166') + C(92, 166, 24, '#ffd16644') +
      P('M78 158 L106 158 L98 146 L86 146 Z', '#7a3b2e'));
  else s += L(92, 142, 92, 156, '#5b4632', 3);
  // second lamp, right stall (never changes)
  s += G(L(560, 142, 560, 160, '#5b4632', 3) + C(560, 166, 15, '#ffd166') + C(560, 166, 24, '#ffd16644') +
    P('M546 158 L574 158 L566 146 L554 146 Z', '#7a3b2e'));
  // banana bunch hanging at the left stall
  s += G(L(150, 196, 150, 216, '#5d8a4c', 4) +
    [0, 1, 2, 3, 4].map(i => P(`M150 216 Q${128 + i * 11} 246 ${132 + i * 10} 272 Q${142 + i * 10} 244 152 220 Z`, banana)).join(''));
  // chilli string at the right stall
  if (!ch.has('chili')) {
    let chillies = L(470, 142, 470, 206, '#5d8a4c', 3);
    for (let i = 0; i < 6; i++)
      chillies += P(`M470 ${150 + i * 10} q${i % 2 ? 16 : -16} 4 ${i % 2 ? 12 : -12} 18 q-8 -12 ${i % 2 ? -12 : 12} -18`, '#d64541');
    s += G(chillies);
  }
  // garlic string, centre stall (never changes)
  let garlic = L(404, 144, 404, 198, '#b98a4e', 3);
  for (let i = 0; i < 5; i++) garlic += E(404 + (i % 2 ? 7 : -7), 156 + i * 11, 8, 10, '#fdf6e3');
  s += G(garlic);
  // weighing scales on the centre counter — beam tips one way or the other
  const tilt = ch.has('scale') ? 1 : -1;
  s += G(L(262, 322, 262, 272, '#5b4632', 5) + E(262, 324, 18, 5, '#5b4632') +
    L(262 - 34, 282 + tilt * 9, 262 + 34, 282 - tilt * 9, '#8a6234', 4) +
    L(228, 282 + tilt * 9, 218, 302 + tilt * 9, '#5b4632', 2) + L(228, 282 + tilt * 9, 238, 302 + tilt * 9, '#5b4632', 2) +
    P(`M212 ${302 + tilt * 9} A16 8 0 0 0 244 ${302 + tilt * 9} Z`, '#c9a227') +
    L(296, 282 - tilt * 9, 286, 302 - tilt * 9, '#5b4632', 2) + L(296, 282 - tilt * 9, 306, 302 - tilt * 9, '#5b4632', 2) +
    P(`M280 ${302 - tilt * 9} A16 8 0 0 0 312 ${302 - tilt * 9} Z`, '#c9a227') +
    C(228, 298 + tilt * 9, 7, '#e4572e') + C(296, 298 - tilt * 9, 6, '#5b4632'));
  // price tags
  s += G(R(52, 312, 30, 18, '#fdf6e3', 2) + T(67, 326, '5rb', 12, '#7a3b2e') +
    R(322, 312, 30, 18, '#fdf6e3', 2) + T(337, 326, '8rb', 12, '#7a3b2e') +
    R(488, 312, 30, 18, '#fdf6e3', 2) + T(503, 326, '3rb', 12, '#7a3b2e'));
  // vendor umbrella, left foreground
  s += G(L(76, 262, 76, 392, '#5b4632', 5) +
    P('M14 268 A64 64 0 0 1 138 268 Q122 254 106 268 Q90 254 76 268 Q60 254 46 268 Q30 254 14 268 Z', umbrella) +
    P('M46 268 A64 64 0 0 1 76 206 L76 268 Q60 254 46 268 Z', '#ffffff38') +
    C(76, 202, 5, '#f6c945'));
  s += person(96, 424, 1, '#f6c945', '#8a5a38');
  s += basket(20, 408, 66, 44, ['#7fb069', '#95c26b', '#5d8a4c']);
  // apple basket in front of the centre stall
  s += basket(352, 348, 76, 50, apple);
  // crates, sacks, hen and (maybe) chick
  s += crate(448, 378, 64, 44) + crate(458, 338, 54, 40) + pile(466, 338, 3, 2, 9, ['#f28c28', '#f6a93b']);
  s += G(E(300, 428, 30, 24, '#c9b18c') + P('M282 408 Q300 396 318 408 L312 420 L288 420 Z', '#a98f66') +
    E(340, 436, 24, 19, '#bfa87e'));
  s += G(E(418, 426, 19, 13, '#fdf6e3') + C(434, 414, 9, '#fdf6e3') +
    P('M442 414 L452 418 L442 422 Z', '#f28c28') + C(434, 406, 4, '#d64541') +
    P('M402 420 Q388 404 394 394 Q406 404 408 416 Z', '#e8dcc4') +
    L(414, 438, 414, 448, '#f28c28', 3) + L(424, 438, 424, 448, '#f28c28', 3));
  if (ch.has('chick'))
    s += G(E(454, 428, 12, 9, '#ffd166') + C(464, 420, 7, '#ffd166') +
      P('M470 420 L477 423 L470 426 Z', '#f28c28') + C(466, 419, 1.8, '#2b2118') +
      L(452, 436, 452, 444, '#f28c28', 2.5) + L(459, 436, 459, 444, '#f28c28', 2.5));
  if (!ch.has('cat')) s += cat(548, 412);
  // potted plants and scattered leaves
  s += G(P('M592 448 L624 448 L618 476 L598 476 Z', '#c96f4a') +
    [0, 1, 2, 3, 4].map(i => P(`M608 448 Q${588 + i * 10} ${420 - (i % 2) * 8} ${584 + i * 12} 406 Q${600 + i * 8} 428 608 448`, '#4c8a50')).join(''));
  s += G(E(130, 462, 9, 4, '#95c26b') + E(262, 466, 9, 4, '#7fb069') + E(500, 462, 9, 4, '#95c26b'));
  return s;
}

// ---------- Scene 2 · Warung Kopi ----------
function warung(p, ch) {
  const kettle = ch.has('kettle') ? '#12807a' : '#c0392b';
  const jarFill = ch.has('jar') ? '#fdf6e3' : '#5b3a24';
  const flower = ch.has('flower') ? '#f6c945' : '#e5638c';
  let s = `<defs><linearGradient id="${p}wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f7e3c2"/><stop offset="1" stop-color="#f2d3a7"/></linearGradient></defs>`;
  s += R(0, 0, 640, 480, `url(#${p}wall)`);
  s += R(0, 300, 640, 104, '#2e7d74'); // teal wainscot
  for (let i = 0; i < 16; i++) s += L(i * 42, 300, i * 42, 404, '#25665f', 3);
  s += R(0, 296, 640, 8, '#7a4a2b');
  s += R(0, 404, 640, 76, '#a9743f'); // plank floor
  for (let i = 0; i < 6; i++) s += L(0, 416 + i * 13, 640, 416 + i * 13, '#8a5a30', 3);
  s += E(320, 448, 190, 24, '#b45a3c') + E(320, 448, 150, 17, '#c96f4a');
  // window with morning light, far left
  s += G(R(18, 44, 92, 128, '#8a5a30', 4) + R(26, 52, 76, 112, '#ffe9b8') +
    C(82, 78, 14, '#ffb347') + P('M26 164 L62 116 L88 140 L102 126 L102 164 Z', '#7fb069') +
    L(64, 52, 64, 164, '#8a5a30', 5) + L(26, 108, 102, 108, '#8a5a30', 5));
  // menu chalkboard
  s += G(R(112, 58, 96, 108, '#7a4a2b', 5) + R(120, 66, 80, 92, '#2f3e3a', 3) +
    T(160, 88, 'MENU', 17, '#fdf6e3') + L(132, 96, 188, 96, '#fdf6e3', 2) +
    T(134, 116, 'KOPI', 13, '#fdf6e3', 'start') + T(190, 116, ch.has('menu') ? '8' : '5', 15, '#ffd166', 'end') +
    T(134, 136, 'TEH', 13, '#fdf6e3', 'start') + T(190, 136, '3', 13, '#fdf6e3', 'end') +
    T(134, 154, 'ROTI', 13, '#fdf6e3', 'start') + T(190, 154, '4', 13, '#fdf6e3', 'end'));
  // poster: sun or moon over the sea
  s += G(R(412, 62, 80, 96, '#fdf6e3', 3) + R(418, 68, 68, 64, ch.has('poster') ? '#2b3a5c' : '#ffe0ae') +
    (ch.has('poster')
      ? P('M466 82 A17 17 0 1 0 466 116 A13 13 0 1 1 466 82 Z', '#fdf6e3') + C(432, 84, 2, '#fdf6e3') + C(444, 102, 2, '#fdf6e3')
      : C(452, 100, 16, '#ffb347') + C(452, 100, 23, '#ffb34744')) +
    P('M418 132 Q436 120 452 132 Q468 144 486 132 L486 132 L418 132 Z', '#2e7d74') +
    T(452, 150, 'PAGI', 12, '#7a3b2e'));
  // wall clock
  s += clockFace(540, 92, 30, ch.has('clock') ? 8.58 * Math.PI / 6 : 7 * Math.PI / 6,
    ch.has('clock') ? 35 * Math.PI / 30 : 0);
  // calendar and small shelf of bottles
  s += G(R(516, 140, 48, 58, '#fdf6e3', 3) + R(516, 140, 48, 16, '#d64541', 3) +
    T(540, 153, 'DES', 12, '#fdf6e3') + T(540, 182, '15', 24, '#2b2118'));
  // hanging bulbs
  const bulb = (x, lit) => G(L(x, 0, x, 48, '#5b4632', 3) +
    P(`M${x - 16} 60 L${x + 16} 60 L${x + 8} 46 L${x - 8} 46 Z`, '#2e7d74') +
    (lit ? C(x, 70, 11, '#ffd166') + C(x, 70, 20, '#ffd1663d') : C(x, 70, 11, '#cfc4ae')));
  s += bulb(150, true) + bulb(320, !ch.has('bulb')) + bulb(470, true);
  // shelves with jars, cups, bottles
  s += G(R(216, 196, 230, 10, '#7a4a2b', 3) + R(216, 248, 230, 10, '#7a4a2b', 3));
  const jar = (x, y, fill, lid) => G(R(x, y, 30, 40, '#e8f0ee', 5) + R(x + 3, y + 12, 24, 25, fill, 4) + R(x - 2, y - 6, 34, 9, lid, 3));
  s += jar(223, 156, jarFill, '#c0392b'); // the coffee (or sugar) jar at 238,180
  s += jar(266, 156, '#e9a13b', '#12807a') + jar(309, 156, '#7fb069', '#7a3b2e') + jar(352, 156, '#d64541', '#f6c945');
  s += G([0, 1, 2].map(i => G(R(398 + i * 16, 168, 12, 28, ['#2e6fb7', '#e4572e', '#12807a'][i], 3) +
    R(401 + i * 16, 158, 6, 12, ['#2e6fb7', '#e4572e', '#12807a'][i], 2))).join(''));
  // hanging mugs under the top shelf
  s += G([0, 1, 2, 3, 4].map(i => G(L(238 + i * 44, 206, 238 + i * 44, 216, '#5b4632', 2) +
    R(228 + i * 44, 216, 20, 18, ['#d64541', '#f6c945', '#12807a', '#e5638c', '#2e6fb7'][i], 3) +
    P(`M${248 + i * 44} 220 q10 5 0 11`, 'none', `stroke="${['#d64541', '#f6c945', '#12807a', '#e5638c', '#2e6fb7'][i]}" stroke-width="3" fill="none"`))).join(''));
  // plates and glasses on the lower shelf
  s += G([0, 1, 2].map(i => E(248 + i * 52, 240, 20, 7, '#fdf6e3') + E(248 + i * 52, 238, 13, 4, '#e8dcc4')).join('') +
    [0, 1, 2].map(i => P(`M${392 + i * 22} 222 L${406 + i * 22} 222 L${404 + i * 22} 246 L${394 + i * 22} 246 Z`, '#cfe4e2')).join(''));
  // radio on its own shelf, antenna flips
  const antTip = ch.has('antenna') ? [128, 198] : [58, 198];
  s += G(R(36, 298, 116, 9, '#7a4a2b', 3) +
    L(94, 252, antTip[0], antTip[1], '#8a8f98', 3.5) + C(antTip[0], antTip[1], 4, '#c0392b') +
    R(48, 250, 92, 50, '#a34f38', 7) + R(56, 258, 44, 34, '#f2d3a7', 4) +
    [0, 1, 2].map(i => L(60, 266 + i * 9, 96, 266 + i * 9, '#a34f38', 3)).join('') +
    C(118, 268, 9, '#f6c945') + L(118, 268, 124, 262, '#7a3b2e', 3) +
    C(112, 288, 5, '#2b2118') + C(126, 288, 5, '#2b2118'));
  // counter with kettle, stove, owner
  s += person(420, 352, 0.95, '#12807a', '#8a5a38');
  s += G(R(196, 306, 300, 98, '#8a5a30', 5) + R(188, 296, 316, 16, '#b98a4e', 5) +
    [0, 1, 2, 3].map(i => R(212 + i * 72, 326, 56, 62, '#7a4a2b', 4)).join(''));
  // kettle on the counter, steam curls
  s += G(P('M306 296 L314 262 Q330 250 346 262 L354 296 Z', kettle) +
    P('M312 272 L292 254 L300 246 L318 262 Z', kettle) +
    P('M330 252 Q330 232 348 236', 'none', 'stroke="#5b4632" stroke-width="5" fill="none" stroke-linecap="round"') +
    C(330, 250, 5, '#2b2118') + R(318, 282, 24, 6, '#ffffff44', 3) +
    P('M296 244 q-8 -14 2 -24 q10 -10 2 -22', 'none', 'stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"') +
    P('M318 240 q-8 -14 2 -24', 'none', 'stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"'));
  // stove pot, jars and bananas on the counter
  s += G(R(222, 272, 44, 26, '#5b6470', 5) + E(244, 272, 22, 6, '#8a8f98') + C(244, 266, 5, '#2b2118') +
    P('M244 258 q-6 -12 2 -20', 'none', 'stroke="#ffffff" stroke-width="4" fill="none" opacity=".7"') +
    [0, 1, 2].map(i => P(`M${462 + i * 8} 296 Q${452 + i * 10} 272 ${466 + i * 8} 262 Q${474 + i * 8} 280 ${472 + i * 8} 296 Z`, '#f6c945')).join('') +
    R(368, 274, 22, 24, '#e8f0ee', 4) + R(371, 284, 16, 11, '#5b3a24', 3));
  // table right with cups, teapot, newspaper
  s += G(E(472, 372, 86, 18, '#7a4a2b') + R(466, 372, 12, 52, '#5b3a24') + E(472, 428, 34, 8, '#5b3a24') +
    R(492, 344, 52, 26, '#fdf6e3', 2, 'transform="rotate(-6 518 357)"') +
    L(498, 352, 536, 348, '#b9a888', 3) + L(498, 360, 532, 356, '#b9a888', 3));
  const cup = (x, y, col) => G(E(x, y + 12, 17, 5, '#fdf6e3') + P(`M${x - 13} ${y} L${x + 13} ${y} L${x + 10} ${y + 13} L${x - 10} ${y + 13} Z`, col) +
    E(x, y, 13, 4, '#5b3a24') + P(`M${x + 13} ${y + 3} q11 4 0 10`, 'none', `stroke="${col}" stroke-width="3.5" fill="none"`) +
    P(`M${x - 4} ${y - 8} q-5 -9 1 -16`, 'none', 'stroke="#ffffff" stroke-width="3.5" fill="none" opacity=".8"'));
  if (!ch.has('cup')) s += cup(452, 348, '#d64541');
  s += cup(512, 356, '#12807a');
  s += G(E(420, 358, 17, 14, '#2e6fb7') + P('M406 354 L394 344 L400 338 L412 348 Z', '#2e6fb7') + C(420, 342, 4, '#2b2118'));
  // small table left with a customer
  s += G(E(104, 386, 62, 14, '#7a4a2b') + R(99, 386, 10, 40, '#5b3a24') + cup(84, 368, '#f6c945') +
    R(112, 362, 30, 18, '#e5638c', 2, 'transform="rotate(8 127 371)"'));
  s += person(160, 446, 1, '#e4572e');
  // stools — one may be gone
  const stool = (x, y) => G(E(x, y, 26, 9, '#c96f4a') + L(x - 16, y + 4, x - 20, y + 38, '#7a4a2b', 6) +
    L(x + 16, y + 4, x + 20, y + 38, '#7a4a2b', 6) + L(x - 18, y + 24, x + 18, y + 24, '#7a4a2b', 4));
  if (!ch.has('stool')) s += stool(210, 388);
  s += stool(322, 396) + stool(556, 400);
  // hibiscus plant in the corner
  s += G(P('M562 404 L610 404 L602 448 L570 448 Z', '#c96f4a') + R(558, 394, 56, 14, '#a34f38', 4) +
    [0, 1, 2, 3, 4, 5].map(i => P(`M586 396 Q${556 + i * 12} ${356 - (i % 3) * 14} ${548 + i * 16} ${330 - (i % 2) * 18} Q${572 + i * 8} 362 586 396`, '#3f7d44')).join('') +
    [0, 1, 2, 3, 4].map(i => E(586 + 13 * Math.cos(i * 1.257), 302 + 13 * Math.sin(i * 1.257), 11, 8, flower)).join('') +
    C(586, 302, 6, '#fdf6e3') + E(560, 338, 9, 7, flower) + E(614, 330, 9, 7, flower));
  // sleeping cat on the rug, wall fan, hanging plant
  s += G(E(262, 452, 30, 13, '#8a8f98') + C(290, 444, 11, '#8a8f98') +
    P('M282 436 L285 426 L291 434 Z', '#8a8f98') + P('M292 434 L298 426 L300 436 Z', '#8a8f98') +
    P('M234 448 Q216 440 220 428', 'none', 'stroke="#8a8f98" stroke-width="6" fill="none" stroke-linecap="round"'));
  s += G(C(596, 196, 26, '#e8f0ee') + C(596, 196, 26, 'none', 'stroke="#8a8f98" stroke-width="3"') +
    [0, 1, 2].map(i => E(596 + 13 * Math.cos(i * 2.09), 196 + 13 * Math.sin(i * 2.09), 12, 7, '#b9cdd6')).join('') +
    C(596, 196, 5, '#5b6470'));
  return s;
}

// ---------- Scene 3 · Stasiun Kecil ----------
function stasiun(p, ch) {
  const stripe = ch.has('stripe') ? '#e4572e' : '#12807a';
  const signal = ch.has('signal') ? '#3fa34d' : '#d64541';
  const suitcase = ch.has('suitcase') ? '#2e6fb7' : '#a9743f';
  const cap = ch.has('hat') ? '#f6c945' : '#d64541';
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#bfe3ee"/><stop offset=".6" stop-color="#fdf0d2"/><stop offset="1" stop-color="#ffe9c4"/>
    </linearGradient></defs>`;
  s += R(0, 0, 640, 480, `url(#${p}sky)`);
  s += C(70, 56, 26, '#ffb347') + C(70, 56, 38, '#ffb34733');
  s += cloud(500, 44, 1, '#ffffff') + cloud(196, 36, 0.75, '#ffffff');
  // volcano and hills
  s += P('M-20 250 L120 118 L190 190 L250 250 Z', '#7d9b76') + P('M96 142 L120 118 L146 144 L132 152 L120 142 L108 152 Z', '#fdf6e3');
  s += P('M420 250 L540 140 L660 250 Z', '#8fae84');
  // birds on a wire, one may join
  s += P('M0 52 Q160 92 330 58', 'none', 'stroke="#5b4632" stroke-width="2.5" fill="none"');
  const wireBird = (x, y) => G(E(x, y, 10, 7, '#3a3f5c') + C(x + 9, y - 5, 5.5, '#3a3f5c') +
    P(`M${x + 14} ${y - 5} L${x + 21} ${y - 3} L${x + 14} ${y - 1} Z`, '#f28c28') +
    P(`M${x - 9} ${y - 2} L${x - 20} ${y - 8} L${x - 17} ${y + 3} Z`, '#2b2f47') + L(x, y + 7, x, y + 13, '#5b4632', 2));
  s += wireBird(64, 62) + wireBird(196, 72);
  if (ch.has('bird')) s += wireBird(122, 68);
  s += bird(430, 96, 1, '#5b7a8a') + bird(468, 112, 0.8, '#5b7a8a');
  // station building with clock tower
  s += G(R(206, 150, 228, 150, '#fdf0d2') + P('M192 152 L320 104 L448 152 Z', '#b45a3c') +
    R(286, 44, 68, 84, '#fdf0d2') + P('M278 46 L320 14 L362 46 Z', '#8e3a2e') +
    R(206, 150, 228, 10, '#e8cfa3'));
  s += clockFace(320, 84, 26, ch.has('clock') ? 9.25 * Math.PI / 6 : 6.08 * Math.PI / 6,
    ch.has('clock') ? 15 * Math.PI / 30 : 5 * Math.PI / 30);
  s += G(R(238, 166, 164, 34, '#2e5e57', 5) + T(320, 190, 'STASIUN', 24, '#fdf6e3'));
  s += G(R(226, 216, 42, 84, '#7a4a2b') + R(232, 224, 30, 34, '#bfe3ee') +
    R(372, 216, 42, 84, '#7a4a2b') + R(378, 224, 30, 34, '#bfe3ee') +
    R(292, 224, 56, 76, '#5b3a24') + L(320, 224, 320, 300, '#3f2a18', 4) +
    C(312, 264, 3.5, '#f6c945') + C(328, 264, 3.5, '#f6c945'));
  // timetable board and hanging plants
  s += G(R(452, 176, 56, 74, '#fdf6e3', 3) + R(452, 176, 56, 18, '#d64541', 3) +
    T(480, 190, 'JADWAL', 12, '#fdf6e3') +
    [0, 1, 2, 3].map(i => L(460, 208 + i * 11, 500, 208 + i * 11, '#b9a888', 3)).join(''));
  s += G([0, 1].map(i => G(L(224 + i * 200, 160, 224 + i * 200, 178, '#5b4632', 2.5) +
    P(`M${210 + i * 200} 178 L${238 + i * 200} 178 L${232 + i * 200} 198 L${216 + i * 200} 198 Z`, '#c96f4a') +
    C(224 + i * 200, 176, 13, '#4c8a50') + C(214 + i * 200, 184, 9, '#3f7d44') + C(235 + i * 200, 184, 9, '#3f7d44'))).join(''));
  // platform and tracks
  s += R(0, 336, 640, 84, '#d9c39a') + R(0, 336, 640, 10, '#b98a4e');
  for (let i = 0; i < 12; i++) s += L(i * 56, 420, i * 56 + 30, 346, '#c9ad7e', 3);
  s += R(0, 420, 640, 60, '#8a7a63');
  for (let i = 0; i < 14; i++) s += R(8 + i * 47, 428, 30, 44, '#6b4630', 3);
  s += R(0, 434, 640, 7, '#c9ccd4') + R(0, 462, 640, 7, '#c9ccd4');
  // train: locomotive then carriage
  s += G(R(36, 252, 150, 78, '#2e5e57', 10) + R(36, 252, 150, 16, '#f6c945', 8) +
    R(128, 214, 58, 52, '#2e5e57', 6) + R(120, 204, 74, 14, '#b45a3c', 5) +
    R(138, 224, 38, 32, '#bfe3ee', 4) + C(157, 244, 10, '#b5764a') + P('M147 240 A10 10 0 0 1 167 240 Z', '#2b1c12') +
    R(78, 214, 22, 40, '#3a3f5c') + R(72, 206, 34, 12, '#2b2f47', 4) +
    C(72, 338, 20, '#2b2f47') + C(72, 338, 9, '#c9ccd4') + C(140, 338, 20, '#2b2f47') + C(140, 338, 9, '#c9ccd4') +
    C(52, 292, 10, '#ffd166') + R(28, 316, 18, 22, '#c0392b', 3));
  if (!ch.has('smoke'))
    s += G(C(88, 188, 15, '#ffffff') + C(104, 168, 19, '#ffffff') + C(84, 150, 14, '#ffffff') +
      C(112, 140, 16, '#ffffffdd'));
  else s += G(C(88, 190, 12, '#ffffff') + C(102, 172, 15, '#ffffff'));
  // carriage with windows; a passenger may duck away
  s += G(R(198, 232, 356, 100, '#fdf0d2', 10) + P('M198 244 Q376 214 554 244 L554 232 L198 232 Z', '#b45a3c') +
    R(198, 282, 356, 14, stripe) + R(198, 318, 356, 14, '#2e5e57'));
  for (let i = 0; i < 6; i++) {
    const x = 216 + i * 56;
    s += R(x, 248, 42, 40, '#bfe3ee', 5) + L(x + 21, 248, x + 21, 288, '#8a5a30', 3);
    if (i === 0 && !ch.has('passenger'))
      s += C(238, 268, 11, '#b5764a') + P('M227 264 A11 11 0 0 1 249 264 Z', '#2b1c12') +
        P('M226 288 Q238 276 250 288 Z', '#e5638c');
    if (i === 2) s += C(x + 21, 270, 10, '#8a5a38') + P(`M${x + 11} 266 A10 10 0 0 1 ${x + 31} 266 Z`, '#2b1c12');
    if (i === 4) s += C(x + 21, 270, 10, '#b5764a') + P(`M${x + 8} 262 L${x + 34} 262 L${x + 28} 250 L${x + 14} 250 Z`, '#f6c945');
  }
  s += G(C(248, 340, 17, '#2b2f47') + C(248, 340, 7, '#c9ccd4') + C(500, 340, 17, '#2b2f47') + C(500, 340, 7, '#c9ccd4') +
    T(376, 312, 'KERETA PAGI', 15, '#7a3b2e'));
  // platform lamp — may go dark
  s += G(L(192, 336, 192, 196, '#3a3f5c', 6) +
    (ch.has('lamp') ? C(192, 182, 13, '#cfc4ae') : C(192, 182, 13, '#ffd166') + C(192, 182, 23, '#ffd1663d')) +
    P('M176 174 L208 174 L199 160 L185 160 Z', '#2e5e57') + R(180, 193, 24, 6, '#2e5e57', 3));
  // signal, right
  s += G(L(586, 336, 586, 196, '#5b6470', 7) + R(568, 178, 36, 68, '#2b2f47', 8) +
    C(586, 196, 11, signal) + C(586, 196, 16, signal + '44') +
    C(586, 226, 11, ch.has('signal') ? '#5b6470' : '#3fa34d') +
    L(566, 336, 606, 336, '#5b6470', 6));
  // bench with a bag that may leave
  s += G([0, 1, 2].map(i => R(408, 356 + i * 11, 104, 8, '#a9743f', 3)).join('') +
    R(404, 388, 112, 9, '#b98a4e', 3) + L(414, 397, 410, 420, '#5b4632', 6) + L(506, 397, 510, 420, '#5b4632', 6));
  if (!ch.has('bag'))
    s += G(R(432, 336, 42, 36, '#8e3a6b', 8) + P('M442 336 Q453 320 464 336', 'none', 'stroke="#8e3a6b" stroke-width="5" fill="none"') +
      R(432, 350, 42, 7, '#f6c945'));
  // suitcase, crates, bicycle wheel, waiting people
  s += G(R(112, 368, 76, 52, suitcase, 8) + L(112, 394, 188, 394, '#5b3a24', 5) +
    P('M134 368 Q150 350 166 368', 'none', 'stroke="#5b3a24" stroke-width="6" fill="none"') +
    R(126, 378, 18, 12, '#fdf6e3', 2) + R(158, 400, 18, 12, '#e5638c', 2));
  s += crate(216, 382, 58, 40) + crate(226, 348, 48, 36);
  s += person(306, 422, 1, '#e4572e') + person(344, 422, 0.8, '#f6c945', '#8a5a38');
  // porter with a cap that changes colour
  s += person(542, 442, 1.05, '#2e6fb7', '#8a5a38') +
    G(P('M528 356 A15 13 0 0 1 558 356 Z', cap) + R(522, 354, 42, 6, cap, 3));
  s += tree(618, 340, 0.9) + tree(24, 344, 0.75, '#4c8a50');
  return s;
}

// ---------- Scene 4 · Pelabuhan Ikan ----------
function pelabuhan(p, ch) {
  const sail = ch.has('sail') ? '#d64541' : '#fdf3df';
  const hullStripe = ch.has('hull') ? '#e9a13b' : '#12807a';
  const crateFish = ch.has('cratefish') ? '#e5638c' : '#b9cdd6';
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffd9a0"/><stop offset="1" stop-color="#fff3da"/></linearGradient>
    <linearGradient id="${p}sea" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3d9db5"/><stop offset="1" stop-color="#1f6f8b"/></linearGradient></defs>`;
  s += R(0, 0, 640, 260, `url(#${p}sky)`) + R(0, 252, 640, 140, `url(#${p}sea)`);
  s += C(556, 60, 30, '#ffb347') + C(556, 60, 44, '#ffb34733');
  s += cloud(120, 44, 0.9, '#fff7e8') + cloud(360, 36, 0.75, '#fff2dd');
  s += P('M-10 254 L90 196 L180 254 Z', '#7d9b76') + P('M470 254 L570 202 L650 254 Z', '#8fae84');
  // gulls — one may fly off
  const gull = (x, y, sc) => G(E(x, y, 15 * sc, 8 * sc, '#f4f7f9', 'stroke="#9db4c0" stroke-width="1.6"') + C(x + 15 * sc, y - 6 * sc, 6.5 * sc, '#f4f7f9', 'stroke="#9db4c0" stroke-width="1.4"') +
    P(`M${x + 21 * sc} ${y - 6 * sc} L${x + 31 * sc} ${y - 3 * sc} L${x + 21 * sc} ${y - 1 * sc} Z`, '#f28c28') +
    P(`M${x - 4 * sc} ${y - 4 * sc} Q${x - 22 * sc} ${y - 20 * sc} ${x - 34 * sc} ${y - 16 * sc} Q${x - 18 * sc} ${y - 6 * sc} ${x - 2 * sc} ${y + 1 * sc} Z`, '#c9d6de') +
    C(x + 16 * sc, y - 7 * sc, 1.6 * sc, '#2b2118'));
  if (!ch.has('gull')) s += gull(150, 78, 1);
  s += gull(262, 58, 0.8) + gull(420, 92, 0.9) + bird(70, 120, 1, '#5b7a8a');
  // bunting between two poles over the dock — one flag changes colour
  s += bunting(392, 78, 622, 92, ['#12807a', '#f6c945', '#2e6fb7', '#e5638c'],
    -1, ch.has('flag') ? 3 : -1, '#2e6fb7');
  s += L(392, 78, 392, 150, '#7a4a2b', 5) + L(622, 92, 622, 170, '#7a4a2b', 5);
  // sea sparkle and waves
  for (let i = 0; i < 12; i++)
    s += P(`M${20 + i * 54} ${278 + (i % 3) * 30} q14 -8 28 0`, 'none', 'stroke="#ffffff88" stroke-width="3.5" fill="none" stroke-linecap="round"');
  s += E(556, 300, 42, 7, '#ffb34766') + E(556, 330, 30, 6, '#ffb34755');
  // big sailboat centre — sail may be dyed
  s += G(L(302, 292, 302, 96, '#7a4a2b', 6) +
    P('M310 104 L310 262 L392 262 Z', sail) + P('M294 118 L294 262 L228 262 Z', '#f2d3a7') +
    P('M302 96 L340 106 L302 118 Z', '#d64541') +
    P('M216 278 L400 278 L372 316 L244 316 Z', '#a34f38') + R(224, 278, 168, 10, '#f6c945') +
    C(272, 296, 8, '#fdf6e3') + C(308, 296, 8, '#fdf6e3') + C(344, 296, 8, '#fdf6e3') +
    person(330, 282, 0.62, '#e4572e'));
  // right fishing boat — hull stripe changes
  s += G(P('M396 292 L566 292 L536 332 L426 332 Z', '#2e6fb7') + R(402, 292, 158, 12, hullStripe) +
    R(452, 252, 62, 42, '#fdf0d2', 4) + P('M446 254 L520 254 L506 236 L460 236 Z', '#b45a3c') +
    R(464, 262, 22, 20, '#bfe3ee', 3) + L(540, 292, 540, 226, '#7a4a2b', 5) +
    P('M540 226 L574 240 L540 252 Z', '#f6c945') + C(438, 314, 7, '#fdf6e3') + C(524, 314, 7, '#fdf6e3'));
  // left small boat
  s += G(P('M36 306 L176 306 L152 338 L60 338 Z', '#12807a') + R(42, 306, 128, 9, '#f6c945') +
    L(106, 306, 106, 232, '#7a4a2b', 5) + P('M112 240 L112 298 L156 298 Z', '#fdf3df') +
    person(82, 310, 0.6, '#f6c945', '#8a5a38'));
  // leaping fish may appear
  if (ch.has('fishjump'))
    s += G(P('M230 350 Q254 316 280 346 Q258 358 230 350 Z', '#e9a13b') +
      P('M230 350 L212 336 L216 358 Z', '#e4572e') + C(268, 342, 3, '#2b2118') +
      P('M232 364 q22 -10 44 0', 'none', 'stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"'));
  // dock
  s += R(0, 382, 640, 98, '#a9743f');
  for (let i = 0; i < 13; i++) s += L(i * 52, 382, i * 52 - 14, 480, '#8a5a30', 4);
  s += R(0, 382, 640, 12, '#b98a4e');
  s += G([60, 300, 560].map(x => R(x, 392, 16, 70, '#7a4a2b')).join(''));
  // dock lantern on a pole — may go out
  s += G(L(86, 392, 86, 232, '#5b4632', 7) + L(86, 232, 116, 232, '#5b4632', 6) +
    L(110, 232, 110, 246, '#5b4632', 3) +
    (ch.has('lantern') ? C(110, 262, 14, '#cfc4ae') : C(110, 262, 14, '#ffd166') + C(110, 262, 24, '#ffd1663d')) +
    P('M94 252 L126 252 L117 240 L103 240 Z', '#2e5e57') + R(96, 274, 28, 6, '#2e5e57', 3));
  // drying net with a fish that may slip out
  let net = L(66, 392, 66, 268, '#7a4a2b', 6) + L(178, 392, 178, 268, '#7a4a2b', 6) + L(66, 272, 178, 272, '#7a4a2b', 5);
  for (let i = 0; i < 7; i++) net += L(74 + i * 16, 276, 66 + i * 16, 344, '#e8dcc4', 2);
  for (let i = 0; i < 5; i++) net += L(66, 284 + i * 15, 178, 284 + i * 15, '#e8dcc4', 2);
  s += G(net);
  if (!ch.has('netfish'))
    s += G(P('M96 316 Q122 296 148 316 Q122 332 96 316 Z', '#b9cdd6') +
      P('M96 316 L80 302 L84 330 Z', '#8fb4c4') + C(136, 312, 3.5, '#2b2118'));
  // crates of fish, barrels, rope, bucket
  const fishCrate = (x, y, col) => G(crate(x, y, 76, 46) +
    [0, 1, 2].map(i => P(`M${x + 8 + i * 22} ${y + 4} Q${x + 20 + i * 22} ${y - 12} ${x + 34 + i * 22} ${y + 4} Q${x + 20 + i * 22} ${y + 12} ${x + 8 + i * 22} ${y + 4} Z`, col)).join(''));
  s += fishCrate(264, 390, crateFish) + fishCrate(196, 404, '#b9cdd6');
  const barrel = (x, y) => G(P(`M${x} ${y} L${x + 44} ${y} L${x + 40} ${y + 56} L${x + 4} ${y + 56} Z`, '#8a5a30') +
    E(x + 22, y, 22, 7, '#b98a4e') + L(x + 2, y + 16, x + 42, y + 16, '#5b4632', 4) +
    L(x + 4, y + 42, x + 40, y + 42, '#5b4632', 4));
  s += barrel(492, 392);
  if (!ch.has('barrel')) s += barrel(540, 384);
  s += G(C(452, 440, 24, 'none', 'stroke="#c9b18c" stroke-width="7"') +
    C(452, 440, 13, 'none', 'stroke="#bfa87e" stroke-width="6"'));
  if (ch.has('bucket'))
    s += G(P('M376 402 L412 402 L406 442 L382 442 Z', '#d64541') + E(394, 402, 18, 6, '#bfe3ee') +
      P('M378 402 Q394 380 410 402', 'none', 'stroke="#8a8f98" stroke-width="4" fill="none"'));
  // fisherman, gull on a post, baskets
  s += person(612, 466, 1, '#e9a13b', '#8a5a38');
  s += G(R(356, 420, 14, 52, '#7a4a2b') + gull(356, 412, 0.75));
  s += basket(16, 420, 64, 42, ['#b9cdd6', '#8fb4c4']);
  s += G(E(150, 452, 44, 16, '#3f7d6b') + E(150, 444, 32, 12, '#4c8a7a') +
    P('M116 448 Q150 432 184 448', 'none', 'stroke="#2e5e57" stroke-width="3" fill="none"') +
    L(586, 452, 560, 392, '#b98a4e', 6) + P('M560 392 L548 368 L566 364 L574 388 Z', '#a9743f') +
    L(602, 452, 582, 396, '#b98a4e', 6) + P('M582 396 L572 372 L590 368 L596 392 Z', '#a9743f'));
  s += G(P('M596 252 L596 214 L618 252 Z', '#fdf3df') + P('M584 254 L626 254 L618 264 L592 264 Z', '#7a4a2b'));
  return s;
}

// ---------- Scene 5 · Sawah Senja ----------
function sawah(p, ch) {
  const sunY = ch.has('sun') ? 132 : 104;
  const hatCol = ch.has('scarehat') ? '#d64541' : '#e9c46a';
  const basketCol = ch.has('basket') ? '#8e3a6b' : '#b98a4e';
  let s = `<defs><linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7d5ba6"/><stop offset=".45" stop-color="#e5638c"/><stop offset=".8" stop-color="#ffb37a"/>
    <stop offset="1" stop-color="#ffd9a0"/></linearGradient></defs>`;
  s += R(0, 0, 640, 480, `url(#${p}sky)`);
  s += C(472, sunY, 34, '#ffdf8e') + C(472, sunY, 50, '#ffdf8e40');
  s += cloud(150, 70, 1, '#f7c8d8') + cloud(330, 48, 0.8, '#eec3dd') + cloud(580, 150, 0.7, '#f7c8d8');
  // volcano silhouette
  s += P('M-30 268 L150 128 L240 210 L300 268 Z', '#5b4a72') + P('M128 152 L150 128 L174 154 L160 162 L150 152 L140 162 Z', '#f7c8d8');
  s += P('M330 268 L450 176 L560 268 Z', '#6b5782');
  // evening birds — one may leave
  if (!ch.has('bird')) s += bird(252, 80, 1.1, '#3a2f4a');
  s += bird(292, 96, 0.9, '#3a2f4a') + bird(214, 102, 0.8, '#3a2f4a') + bird(392, 70, 0.9, '#3a2f4a');
  // terraces: curved bands down the hill
  const bands = [
    ['M0 268 Q200 238 420 262 Q560 276 640 258 L640 480 L0 480 Z', '#8fbf6b'],
    ['M0 306 Q220 278 440 300 Q560 312 640 298 L640 480 L0 480 Z', '#7fb069'],
    ['M0 348 Q240 320 460 342 Q570 352 640 340 L640 480 L0 480 Z', '#5d9a52'],
    ['M0 394 Q260 368 480 388 Q580 396 640 386 L640 480 L0 480 Z', '#4c8a50'],
    ['M0 438 Q300 416 640 432 L640 480 L0 480 Z', '#3f7d44'],
  ];
  for (const [dPath, fill] of bands) s += P(dPath, fill);
  // water strips catching the light
  s += P('M0 292 Q220 266 440 288 L440 296 Q220 276 0 300 Z', '#ffd9a088');
  s += P('M60 372 Q280 348 500 366 L500 374 Q280 358 60 380 Z', '#ffb37a77');
  // rice tufts
  let tufts = '';
  for (let i = 0; i < 26; i++) {
    const x = 24 + (i * 67) % 600, y = 322 + (i * 37) % 140;
    tufts += P(`M${x} ${y} q-6 -16 -12 -20 M${x} ${y} q0 -18 3 -24 M${x} ${y} q7 -15 13 -19`, 'none',
      'stroke="#2f6b3a" stroke-width="3" fill="none" stroke-linecap="round"');
  }
  s += G(tufts);
  s += G(P('M0 330 Q240 304 480 326', 'none', 'stroke="#2f6b3a66" stroke-width="4" fill="none"') +
    P('M0 376 Q260 352 520 372', 'none', 'stroke="#2f6b3a66" stroke-width="4" fill="none"') +
    P('M0 420 Q300 400 640 416', 'none', 'stroke="#2f6b3a55" stroke-width="4" fill="none"') +
    [[70, 352], [300, 344], [560, 392], [150, 402], [420, 300], [90, 300], [600, 330], [350, 428]]
      .map(([x, y]) => C(x, y, 4, '#f7c8d8') + C(x + 12, y + 5, 3.4, '#ffe98a')).join('') +
    P('M286 480 Q300 430 282 392 Q272 368 286 344 L306 344 Q296 392 312 428 Q322 456 318 480 Z', '#d9c39a88'));
  s += tree(330, 292, 0.55, '#3f7d44') + tree(36, 286, 0.5, '#4c8a50');
  // hut on stilts, window may go dark
  s += G(L(512, 300, 512, 348, '#5b3a24', 7) + L(586, 300, 586, 348, '#5b3a24', 7) +
    R(500, 238, 98, 64, '#a9743f', 4) + P('M488 242 L549 196 L610 242 Z', '#7a4a2b') +
    P('M488 242 L549 196 L610 242 L596 242 L549 208 L502 242 Z', '#8a5a30') +
    R(562, 258, 28, 44, '#5b3a24') +
    R(524, 236, 36, 32, ch.has('window') ? '#3a3f5c' : '#ffd166', 3) +
    L(542, 236, 542, 268, '#7a4a2b', 3) + L(524, 252, 560, 252, '#7a4a2b', 3) +
    R(500, 292, 98, 10, '#7a4a2b'));
  // palm trees; coconuts may be picked
  const palm = (x, y, sc, coconuts) => {
    let g = P(`M${x} ${y} Q${x + 8 * sc} ${y - 80 * sc} ${x + 26 * sc} ${y - 128 * sc}`, 'none',
      `stroke="#6b4630" stroke-width="${9 * sc}" fill="none" stroke-linecap="round"`);
    for (let i = 0; i < 6; i++) {
      const a = -0.3 - i * 0.52;
      g += P(`M${x + 26 * sc} ${y - 128 * sc} Q${x + 26 * sc + 52 * sc * Math.cos(a)} ${y - 128 * sc + 44 * sc * Math.sin(a) - 22 * sc} ${x + 26 * sc + 84 * sc * Math.cos(a)} ${y - 128 * sc + 62 * sc * Math.sin(a) + 16 * sc}`,
        'none', `stroke="#3f7d44" stroke-width="${6 * sc}" fill="none" stroke-linecap="round"`);
    }
    if (coconuts) g += C(x + 16 * sc, y - 116 * sc, 8 * sc, '#7a5a2e') + C(x + 32 * sc, y - 114 * sc, 8 * sc, '#8a6a38') +
      C(x + 24 * sc, y - 104 * sc, 8 * sc, '#7a5a2e');
    return G(g);
  };
  s += palm(62, 300, 1.05, !ch.has('coconuts'));
  s += palm(622, 330, 0.85, true);
  // scarecrow — hat changes colour
  s += G(L(180, 330, 180, 238, '#7a4a2b', 7) + L(138, 262, 222, 254, '#7a4a2b', 6) +
    P('M158 246 L202 246 L196 300 L164 300 Z', '#2e6fb7') +
    L(158, 254, 140, 266, '#2e6fb7', 10) + L(202, 252, 220, 260, '#2e6fb7', 10) +
    C(140, 268, 7, '#e9c46a') + C(220, 262, 7, '#e9c46a') +
    C(180, 232, 15, '#f2d3a7') + C(174, 230, 2.2, '#2b2118') + C(186, 230, 2.2, '#2b2118') +
    P('M172 240 Q180 246 188 240', 'none', 'stroke="#2b2118" stroke-width="2.5" fill="none"') +
    E(180, 220, 30, 8, hatCol) + P('M162 220 A18 15 0 0 1 198 220 Z', hatCol) +
    P('M166 300 L172 330 L180 304 L188 330 L194 300 Z', '#e9c46a'));
  // buffalo with a bell that may fall silent
  s += G(E(452, 338, 62, 34, '#5b4a52') + E(392, 352, 26, 20, '#4a3c44') +
    P('M372 336 Q350 322 344 300 Q366 306 378 326 Z', '#e8dcc4') +
    P('M404 330 Q424 314 428 296 Q410 304 400 322 Z', '#e8dcc4') +
    C(384, 348, 3.5, '#1d161c') + E(378, 364, 12, 8, '#6b5a63') +
    L(410, 366, 408, 404, '#4a3c44', 11) + L(440, 368, 442, 404, '#4a3c44', 11) +
    L(478, 366, 476, 404, '#4a3c44', 11) + L(502, 362, 506, 402, '#4a3c44', 11) +
    P('M512 322 Q532 350 524 384', 'none', 'stroke="#4a3c44" stroke-width="7" fill="none" stroke-linecap="round"') +
    P('M400 330 Q420 348 424 366', 'none', 'stroke="#c0392b" stroke-width="6" fill="none"'));
  if (!ch.has('bell'))
    s += G(C(424, 352, 11, '#f6c945') + C(424, 352, 11, 'none', 'stroke="#c9a227" stroke-width="3"') +
      L(416, 358, 432, 358, '#c9a227', 3) + C(424, 346, 3, '#c9a227'));
  // farmer with a basket that changes colour
  s += person(232, 428, 1.05, '#e4572e', '#8a5a38') +
    G(E(232, 344, 26, 7, '#e9c46a') + P('M216 344 A16 13 0 0 1 248 344 Z', '#e9c46a'));
  s += G(pile(246, 372, 3, 2, 9, ['#f6c945', '#f2d16b']) +
    P('M240 374 L292 374 L284 408 L248 408 Z', basketCol) +
    L(244, 388, 288, 388, '#00000033', 3) + L(248, 400, 284, 400, '#00000033', 3));
  // ducks in the channel — one may waddle off
  s += P('M0 430 Q160 414 330 428 L330 448 Q160 436 0 450 Z', '#7fb8c9aa');
  const duck = (x, y) => G(E(x, y, 19, 11, '#fdf6e3') + C(x + 17, y - 10, 8, '#fdf6e3') +
    P(`M${x + 24} ${y - 10} L${x + 34} ${y - 7} L${x + 24} ${y - 4} Z`, '#f28c28') +
    P(`M${x - 8} ${y - 4} Q${x + 4} ${y - 14} ${x + 12} ${y - 3} Q${x} ${y + 3} ${x - 8} ${y - 4} Z`, '#e8dcc4') +
    C(x + 19, y - 11, 1.8, '#2b2118'));
  s += duck(62, 436) + duck(178, 442);
  if (!ch.has('duck')) s += duck(122, 414);
  // sun reflection in the bottom channel — may vanish
  s += P('M360 446 Q500 434 640 444 L640 480 L360 480 Z', '#5d8aa8aa');
  if (!ch.has('reflection'))
    s += G(E(472, 456, 52, 8, '#ffb37a') + E(472, 470, 34, 6, '#ffd9a0'));
  // fireflies may come out early
  if (ch.has('fireflies'))
    s += G([[296, 286], [322, 302], [348, 288], [310, 320], [340, 322], [326, 272]]
      .map(([x, y]) => C(x, y, 4.5, '#ffe98a') + C(x, y, 10, '#ffe98a44')).join(''));
  // banana plant and fence
  s += G([0, 1, 2, 3].map(i => P(`M596 430 Q${560 + i * 22} ${386 - (i % 2) * 16} ${548 + i * 30} ${368 - (i % 3) * 10} Q${580 + i * 12} 402 596 430`, '#4c8a50')).join('') +
    L(596, 430, 596, 458, '#3f7d44', 8));
  s += G([0, 1, 2, 3, 4].map(i => R(20 + i * 44, 356, 7, 34, '#7a4a2b')).join('') +
    L(16, 366, 212, 362, '#8a5a30', 5) + L(16, 380, 212, 376, '#8a5a30', 5));
  return s;
}

const PAINTERS = { pasar, warung, stasiun, pelabuhan, sawah };

// Full SVG markup for one panel. side: 'left' (original) or 'right' (changed).
export function renderScene(scene, side) {
  const ch = side === 'right' ? new Set(scene.diffs.map((d) => d.id)) : new Set();
  const body = PAINTERS[scene.id](side === 'right' ? 'r' : 'l', ch);
  return `<svg viewBox="0 0 640 480" role="img" ` +
    `aria-label="${scene.title} ${side === 'right' ? 'changed' : 'original'} picture">${body}</svg>`;
}
