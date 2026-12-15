// Procedural scene painting. drawScene(ctx, level, lied) paints one picture;
// `lied` is false for the honest left picture and true for the right picture,
// where every one of the seven lies is told. All art is original canvas work.

function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ell(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function tri(c, x1, y1, x2, y2, x3, y3, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, col, w = 3) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function text(c, s, x, y, size, col, align = 'center', weight = 700) {
  c.fillStyle = col; c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function sky(c, level, ground, gy = 330) {
  const g = c.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, level.sky[0]); g.addColorStop(1, level.sky[1]);
  c.fillStyle = g; c.fillRect(0, 0, 460, 430);
  rect(c, 0, gy, 460, 430 - gy, ground);
}
function stars(c, n, seed = 7) {
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s % 450 + 5, y = (s >> 4) % 190 + 8;
    circ(c, x, y, (s % 3) * 0.7 + 0.8, 'rgba(255,244,200,0.85)');
  }
}
function lantern(c, x, y, col) {
  line(c, x, y - 34, x, y - 16, '#1c1426', 2);
  ell(c, x, y, 17, 21, col);
  ell(c, x - 5, y - 5, 6, 10, 'rgba(255,255,255,0.35)');
  rect(c, x - 8, y - 24, 16, 6, '#8a5a2b'); rect(c, x - 8, y + 18, 16, 6, '#8a5a2b');
  line(c, x, y + 24, x, y + 38, '#e8b64c', 3);
}
function cat(c, x, y, col = '#2e2a33', awake = false) {
  ell(c, x, y, 26, 15, col); circ(c, x - 22, y - 12, 13, col);
  tri(c, x - 33, y - 20, x - 28, y - 34, x - 20, y - 22, col);
  tri(c, x - 18, y - 23, x - 12, y - 35, x - 7, y - 20, col);
  c.strokeStyle = col; c.lineWidth = 6; c.beginPath();
  c.moveTo(x + 24, y + 4); c.quadraticCurveTo(x + 44, y - 6, x + 38, y - 26); c.stroke();
  if (awake) { circ(c, x - 26, y - 13, 2.6, '#ffd94d'); circ(c, x - 17, y - 13, 2.6, '#ffd94d'); }
  else line(c, x - 29, y - 12, x - 15, y - 12, '#8f8a9c', 2);
}
function crate(c, x, y, fruit) {
  rect(c, x - 34, y - 6, 68, 38, '#8a5a2b'); rect(c, x - 34, y - 6, 68, 8, '#a06a34');
  for (let i = 0; i < 5; i++) circ(c, x - 24 + i * 12, y - 12 - (i % 2) * 7, 9, fruit);
  for (let i = 0; i < 4; i++) circ(c, x - 18 + i * 12, y - 24, 9, fruit);
}
function stall(c, x, y, awnA, awnB) {
  rect(c, x - 62, y, 124, 96, '#5d3a24');
  rect(c, x - 52, y + 14, 104, 52, '#7a4c2c');
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? awnA : awnB;
    c.beginPath();
    c.moveTo(x - 72 + i * 24, y - 34); c.lineTo(x - 48 + i * 24, y - 34);
    c.lineTo(x - 42 + i * 24, y - 2); c.lineTo(x - 66 + i * 24, y - 2);
    c.closePath(); c.fill();
  }
  line(c, x - 60, y, x - 60, y + 96, '#3f2716', 6);
  line(c, x + 60, y, x + 60, y + 96, '#3f2716', 6);
  // stocked shelves: jars, bottles, stacked bowls
  rect(c, x - 50, y + 38, 100, 5, '#3f2716');
  const jarCols = ['#e86aa8', '#2ed3c6', '#ffd94d', '#ff8c5a', '#9be15d', '#c39be8'];
  for (let i = 0; i < 6; i++) {
    rect(c, x - 46 + i * 16, y + 20, 11, 18, jarCols[i]);
    rect(c, x - 44 + i * 16, y + 16, 7, 5, '#3f2716');
  }
  for (let i = 0; i < 4; i++) ell(c, x - 36 + i * 24, y + 56, 11, 6, jarCols[(i + 2) % 6]);
  for (let i = 0; i < 5; i++) circ(c, x - 40 + i * 20, y + 82, 8, jarCols[(i + 4) % 6]);
}

function market(c, lied) {
  sky(c, { sky: ['#2b2350', '#6b3a6e'] }, '#3a2a44', 348);
  stars(c, 46);
  circ(c, 48, 44, 22, '#f6e7b8'); circ(c, 58, 38, 19, '#332a5c');
  if (lied) { text(c, '★', 82, 62, 22, '#ffd94d'); }
  // bunting
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 50, y = 128 + Math.sin(i * 0.9) * 10;
    tri(c, x, y, x + 26, y + 4, x + 13, y + 30, ['#e4572e', '#f2b134', '#2ea8a0', '#e86aa8'][i % 4]);
  }
  line(c, 16, 126, 448, 132, '#1c1426', 2);
  stall(c, 128, 238, '#e4572e', '#f6e7b8');
  stall(c, 330, 238, '#2ea8a0', '#f6e7b8');
  lantern(c, 92, 96, lied ? '#2ed3c6' : '#ff9f43');
  lantern(c, 168, 82, '#ff6b81'); lantern(c, 292, 82, '#ffd94d');
  // clock tower centre
  rect(c, 214, 96, 36, 150, '#4a3566'); tri(c, 206, 96, 258, 96, 232, 58, '#2c1e44');
  circ(c, 232, 74 + 52, 21, '#f6e7b8'); circ(c, 232, 126, 21, '#f6e7b8');
  if (!lied) { line(c, 232, 126, 232, 112, '#2c1e44', 4); line(c, 232, 126, 243, 131, '#2c1e44', 4); }
  circ(c, 232, 126, 3, '#e4572e');
  // balloons right
  const cols = ['#e86aa8', '#2ed3c6', '#ffd94d', '#ff6b81'];
  const n = lied ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const x = 388 + (i % 2) * 34, y = 96 + Math.floor(i / 2) * 46;
    ell(c, x, y, 17, 21, cols[i]); line(c, x, y + 21, 404, 210, '#d8cfe8', 1.5);
  }
  crate(c, 128, 312, lied ? '#ff8c1a' : '#d63b2f');
  crate(c, 330, 312, '#7bc950');
  crate(c, 228, 330, '#f2b134');
  // signpost
  rect(c, 296, 196, 7, 92, '#5d3a24');
  c.fillStyle = '#f6e7b8';
  c.beginPath();
  if (!lied) { c.moveTo(268, 182); c.lineTo(322, 182); c.lineTo(336, 196); c.lineTo(322, 210); c.lineTo(268, 210); }
  else { c.moveTo(336, 182); c.lineTo(282, 182); c.lineTo(268, 196); c.lineTo(282, 210); c.lineTo(336, 210); }
  c.closePath(); c.fill();
  text(c, 'TEA', 300, 197, 15, '#5d3a24');
  if (!lied) cat(c, 356, 368);
  ell(c, 356, 388, 34, 7, 'rgba(0,0,0,0.3)');
  for (let i = 0; i < 12; i++) rect(c, 14 + i * 38, 404, 26, 5, 'rgba(255,230,180,0.18)');
}

function study(c, lied) {
  sky(c, { sky: ['#241a12', '#4a3220'] }, '#33200f', 356);
  rect(c, 0, 0, 460, 356, '#3d2a18');
  for (let i = 0; i < 8; i++) rect(c, i * 60, 0, 3, 356, 'rgba(0,0,0,0.25)');
  // window
  rect(c, 182, 44, 108, 128, '#16233f'); rect(c, 182, 44, 108, 128, 'rgba(0,0,0,0)');
  c.strokeStyle = '#6b4a26'; c.lineWidth = 8; c.strokeRect(182, 44, 108, 128);
  line(c, 236, 44, 236, 172, '#6b4a26', 6); line(c, 182, 108, 290, 108, '#6b4a26', 6);
  circ(c, 262, 74, 15, '#f6e7b8'); stars(c, 14, 31);
  if (lied) for (let i = 0; i < 9; i++) line(c, 192 + i * 11, 56 + (i % 3) * 22, 186 + i * 11, 78 + (i % 3) * 22, '#9fd4ff', 2);
  // bookshelf left
  rect(c, 26, 66, 116, 196, '#54371d');
  const bookCols = ['#b03a2e', '#2e6fb0', '#3f9e4d', '#e0a81c', '#7d4fa0', '#c96a2c'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 96 + shelf * 58;
    rect(c, 32, y + 34, 104, 7, '#6b4a26');
    for (let i = 0; i < 6; i++) {
      if (lied && shelf === 1 && i === 2) continue; // red book gone (shelf 2)
      rect(c, 38 + i * 16, y - 6 + (i % 3) * 3, 12, 40 - (i % 3) * 3,
        shelf === 1 && i === 2 ? '#d63b2f' : bookCols[(i + shelf * 2) % 6]);
    }
  }
  // owl right
  rect(c, 340, 150, 96, 8, '#6b4a26');
  ell(c, 392, 104, 27, 34, '#8a6a42'); ell(c, 392, 116, 18, 24, '#d9bd8f');
  circ(c, 381, 88, 10, '#f6e7b8'); circ(c, 403, 88, 10, '#f6e7b8');
  if (lied) { line(c, 374, 88, 388, 88, '#33200f', 3); line(c, 396, 88, 410, 88, '#33200f', 3); }
  else { circ(c, 381, 88, 4.5, '#1c1426'); circ(c, 403, 88, 4.5, '#1c1426'); }
  tri(c, 387, 98, 397, 98, 392, 106, '#e0a81c');
  tri(c, 368, 74, 376, 56, 382, 76, '#8a6a42'); tri(c, 402, 76, 408, 56, 416, 74, '#8a6a42');
  // desk
  rect(c, 60, 338, 360, 16, '#6b4a26'); rect(c, 76, 354, 14, 60, '#54371d'); rect(c, 396, 354, 14, 60, '#54371d');
  // globe
  circ(c, 150, 300, 34, lied ? '#9b59d0' : '#3a7bd5');
  ell(c, 138, 290, 15, 10, lied ? '#c39be8' : '#7bc950'); ell(c, 164, 314, 12, 8, lied ? '#c39be8' : '#7bc950');
  line(c, 150, 334, 150, 344, '#c9a227', 5);
  // teacup
  ell(c, 96, 332, 20, 10, '#f2ede2'); rect(c, 78, 318, 36, 14, '#f2ede2');
  ell(c, 96, 319, 17, 5, '#8a4b2a');
  if (!lied) { line(c, 88, 310, 92, 296, 'rgba(255,255,255,0.7)', 3); line(c, 102, 310, 98, 296, 'rgba(255,255,255,0.7)', 3); }
  // papers + gears
  rect(c, 210, 318, 74, 20, '#efe6cf'); circ(c, 232, 328, 11, 'none');
  c.strokeStyle = '#c9a227'; c.lineWidth = 5; c.beginPath(); c.arc(232, 328, 11, 0, 7); c.stroke();
  c.beginPath(); c.arc(258, 328, 8, 0, 7); c.stroke();
  // candle
  rect(c, 308, 292, 18, 44, '#f2ede2'); ell(c, 317, 280, 7, 13, '#ffb340');
  ell(c, 317, 283, 3.5, 7, '#fff3c4');
  if (lied) { ell(c, 334, 284, 6, 11, '#ffb340'); ell(c, 334, 287, 3, 6, '#fff3c4'); }
  circ(c, 317, 282, 42, 'rgba(255,190,80,0.13)');
  // key appears
  if (lied) {
    circ(c, 224, 356, 10, 'rgba(0,0,0,0)');
    c.strokeStyle = '#e8c84c'; c.lineWidth = 5; c.beginPath(); c.arc(222, 356, 10, 0, 7); c.stroke();
    line(c, 231, 356, 258, 356, '#e8c84c', 5);
    line(c, 248, 356, 248, 366, '#e8c84c', 5); line(c, 258, 356, 258, 368, '#e8c84c', 5);
  }
  // wall clock small
  circ(c, 392, 216, 26, '#efe6cf'); c.strokeStyle = '#6b4a26'; c.lineWidth = 5;
  c.beginPath(); c.arc(392, 216, 26, 0, 7); c.stroke();
  line(c, 392, 216, 392, 200, '#33200f', 4); line(c, 392, 216, 404, 222, '#33200f', 4);
}

function harbor(c, lied) {
  sky(c, { sky: ['#f7b267', '#a8d3e6'] }, '#2e7d9e', 268);
  circ(c, 388, 58, 30, '#fff3c4'); circ(c, 388, 58, 44, 'rgba(255,240,190,0.35)');
  ell(c, 90, 62, 52, 16, 'rgba(255,255,255,0.8)'); ell(c, 250, 44, 64, 15, 'rgba(255,255,255,0.65)');
  // gulls
  const gull = (x, y) => { line(c, x - 14, y, x, y - 8, '#33505e', 3); line(c, x, y - 8, x + 14, y, '#33505e', 3); };
  if (!lied) gull(120, 70);
  gull(176, 92); gull(64, 108);
  // lighthouse
  rect(c, 398, 108, 34, 160, '#f2ede2');
  rect(c, 398, 140, 34, 26, '#d63b2f'); rect(c, 398, 196, 34, 26, '#d63b2f');
  rect(c, 404, 84, 22, 24, '#33505e'); tri(c, 398, 84, 432, 84, 415, 62, '#d63b2f');
  if (lied) { circ(c, 415, 96, 8, '#ffe94d'); tri(c, 415, 96, 330, 70, 330, 124, 'rgba(255,233,77,0.35)'); }
  // distant hills + boats
  tri(c, 0, 268, 120, 196, 250, 268, '#5e8f7b');
  // main sailboat
  line(c, 330, 108, 330, 268, '#5d3a24', 5);
  tri(c, 330, 116, 330, 252, 392, 252, lied ? '#2ea8a0' : '#f6e7b8');
  tri(c, 330, 132, 330, 252, 282, 252, lied ? '#f6e7b8' : '#e4572e');
  if (lied) line(c, 338, 160, 372, 226, '#f6e7b8', 7);
  c.fillStyle = '#8a4b2a'; c.beginPath();
  c.moveTo(272, 268); c.lineTo(398, 268); c.lineTo(378, 296); c.lineTo(292, 296); c.closePath(); c.fill();
  // flag on mast (232,96) — second small boat
  line(c, 232, 96, 232, 250, '#5d3a24', 4);
  tri(c, 232, 96, 232, 118, 264, 107, lied ? '#7d4fa0' : '#d63b2f');
  tri(c, 232, 126, 232, 244, 276, 244, '#ffffff');
  tri(c, 232, 146, 232, 244, 196, 244, '#ffd94d');
  c.fillStyle = '#33505e'; c.beginPath();
  c.moveTo(186, 250); c.lineTo(284, 250); c.lineTo(268, 272); c.lineTo(202, 272); c.closePath(); c.fill();
  // waves
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++)
    line(c, 18 + i * 52 + (r % 2) * 22, 292 + r * 26, 44 + i * 52 + (r % 2) * 22, 292 + r * 26, 'rgba(255,255,255,0.5)', 3);
  // pier
  rect(c, 0, 378, 300, 14, '#7a4c2c');
  for (let i = 0; i < 6; i++) rect(c, 16 + i * 52, 392, 10, 38, '#5d3a24');
  // barrels
  const barrel = (x, y) => { rect(c, x - 17, y - 26, 34, 44, '#a06a34'); rect(c, x - 17, y - 14, 34, 6, '#5d3a24'); rect(c, x - 17, y + 6, 34, 6, '#5d3a24'); };
  barrel(44, 356); barrel(84, 356);
  if (!lied) barrel(66, 322);
  // buoy
  const by = lied ? 338 : 320;
  tri(c, 150, by - 26, 132, by + 14, 168, by + 14, '#e4572e');
  rect(c, 138, by - 4, 24, 8, '#ffffff'); circ(c, 150, by - 30, 6, '#ffd94d');
  // fish jump
  if (lied) {
    ell(c, 268, 360, 22, 10, '#7fd4e8'); tri(c, 246, 360, 232, 348, 232, 372, '#4aa8c9');
    circ(c, 280, 356, 3, '#173a4a');
    line(c, 250, 386, 286, 386, 'rgba(255,255,255,0.8)', 3);
  }
}

function bakery(c, lied) {
  sky(c, { sky: ['#f7d9a8', '#f3b8c6'] }, '#c9a184', 384);
  circ(c, 52, 48, 26, '#fff3c4');
  // building
  rect(c, 70, 84, 320, 300, '#f2ddc0');
  tri(c, 52, 88, 408, 88, 230, 30, '#b0563a');
  // pigeons on roof
  const pigeon = (x, y) => { ell(c, x, y, 13, 9, '#8d99ae'); circ(c, x + 12, y - 7, 6, '#6b7a90'); tri(c, x - 12, y, x - 24, y - 6, x - 22, y + 5, '#6b7a90'); };
  pigeon(272, 64); pigeon(330, 58);
  if (!lied) pigeon(300, 50);
  // awning
  for (let i = 0; i < 8; i++) {
    const a = lied ? (i % 2 ? '#f6e7b8' : '#d63b2f') : (i % 2 ? '#d63b2f' : '#f6e7b8');
    c.fillStyle = a; c.beginPath();
    c.moveTo(84 + i * 37, 108); c.lineTo(121 + i * 37, 108);
    c.lineTo(114 + i * 37, 146); c.lineTo(90 + i * 37, 146);
    c.closePath(); c.fill();
    circ(c, 102 + i * 37, 146, 9, a);
  }
  text(c, 'BAKERY', 230, 96, 24, '#7a3b24');
  // window + counter
  rect(c, 92, 168, 276, 150, '#ffe9c9');
  c.strokeStyle = '#a06a34'; c.lineWidth = 6; c.strokeRect(92, 168, 276, 150);
  rect(c, 92, 256, 276, 10, '#a06a34');
  // bread rows
  for (let i = 0; i < 5; i++) ell(c, 126 + i * 30, 238, 14, 9, '#d98e4a');
  for (let i = 0; i < 4; i++) { circ(c, 140 + i * 34, 206, 12, '#e8b64c'); circ(c, 140 + i * 34, 206, 5, '#b0563a'); }
  // croissants on counter
  const croissant = (x, y) => { ell(c, x, y, 17, 9, '#e0a050'); ell(c, x - 12, y + 2, 8, 6, '#c9822e'); ell(c, x + 12, y + 2, 8, 6, '#c9822e'); };
  if (!lied) croissant(118, 292);
  croissant(160, 292); croissant(202, 292);
  // cake
  rect(c, 212, 282, 54, 26, '#f6c6d8'); rect(c, 220, 262, 38, 22, '#ffffff');
  circ(c, 232, 256, 7, '#d63b2f');
  if (lied) circ(c, 250, 256, 7, '#d63b2f');
  // menu board right
  rect(c, 344, 162, 56, 72, '#33503e');
  text(c, 'MENU', 372, 178, 13, '#f6e7b8');
  text(c, lied ? '9' : '6', 372, 206, 26, '#ffd94d');
  line(c, 354, 220, 390, 220, '#f6e7b8', 2);
  // door left
  rect(c, 96, 330, 44, 54, '#7a4c2c'); circ(c, 132, 358, 4, '#e8c84c');
  // bicycle
  c.strokeStyle = '#33505e'; c.lineWidth = 4;
  c.beginPath(); c.arc(40, 392, 20, 0, 7); c.stroke();
  c.beginPath(); c.arc(96, 392, 20, 0, 7); c.stroke();
  line(c, 40, 392, 66, 360, '#33505e', 4); line(c, 66, 360, 96, 392, '#33505e', 4);
  line(c, 66, 360, 88, 356, '#33505e', 4); line(c, 88, 356, 96, 392, '#33505e', 4);
  if (!lied) circ(c, 64, 352, 7, '#e8c84c');
  // dog with/without hat
  ell(c, 386, 378, 30, 17, '#c98d54'); circ(c, 356, 362, 15, '#c98d54');
  ell(c, 348, 354, 7, 13, '#a06a34'); circ(c, 352, 360, 3, '#241a12');
  rect(c, 366, 388, 8, 24, '#a06a34'); rect(c, 398, 388, 8, 24, '#a06a34');
  line(c, 414, 370, 434, 352, '#c98d54', 7);
  if (lied) { rect(c, 340, 338, 32, 8, '#d63b2f'); rect(c, 347, 318, 18, 22, '#d63b2f'); }
  // flower pots
  for (const x of [168, 300]) {
    tri(c, x - 14, 384, x + 14, 384, x + 9, 410, '#b0563a'); tri(c, x - 14, 384, x - 9, 410, x + 9, 410, '#b0563a');
    circ(c, x - 8, 372, 8, '#e86aa8'); circ(c, x + 8, 368, 8, '#ffd94d'); circ(c, x, 360, 8, '#ff6b81');
  }
}

function garden(c, lied) {
  sky(c, { sky: ['#173a2e', '#3f7d5a'] }, '#245c3e', 300);
  circ(c, 404, 52, 24, '#f6e7b8'); stars(c, 26, 53);
  // fireflies
  const ff = lied ? 12 : 5;
  for (let i = 0; i < ff; i++) circ(c, 66 + (i * 37) % 120, 56 + (i * 23) % 70, 3.4, '#ffe94d');
  // trees
  for (const [x, s] of [[52, 1], [408, 1.15], [330, 0.8]]) {
    rect(c, x - 7 * s, 210 * s, 14 * s, 110 * s, '#4a3220');
    circ(c, x, 168 * s, 52 * s, '#2e6b45'); circ(c, x - 36 * s, 196 * s, 36 * s, '#357a4e');
    circ(c, x + 36 * s, 196 * s, 36 * s, '#2a5f3d');
  }
  // fence + gate centre
  for (let i = 0; i < 12; i++) {
    if (i >= 5 && i <= 6) continue;
    rect(c, 18 + i * 38, 252, 9, 62, '#e8dcc0'); tri(c, 18 + i * 38, 252, 27 + i * 38, 252, 22 + i * 38, 240, '#e8dcc0');
  }
  line(c, 10, 272, 450, 272, '#d8c8a8', 5); line(c, 10, 300, 450, 300, '#d8c8a8', 5);
  c.save(); c.translate(196, 252);
  if (lied) c.transform(0.55, 0.12, 0, 1, 0, 0);
  for (let i = 0; i < 3; i++) rect(c, i * 24, 0, 9, 62, '#c96a2c');
  line(c, 0, 16, 66, 16, '#a8551f', 6); line(c, 0, 46, 66, 46, '#a8551f', 6);
  c.restore();
  // path
  tri(c, 206, 430, 262, 430, 242, 316, '#cbb98f'); tri(c, 206, 430, 242, 316, 222, 316, '#cbb98f');
  // sunflowers left
  const sunflower = (x, y, bow) => {
    line(c, x, y + 70, x + (bow ? 16 : 0), y + 14, '#2e6b45', 5);
    const hx = x + (bow ? 20 : 0), hy = y + (bow ? 16 : 0);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ell(c, hx + Math.cos(a) * 17, hy + Math.sin(a) * 17, 9, 6, '#f2b134');
    }
    circ(c, hx, hy, 13, '#6b4a26');
  };
  sunflower(66, 166, lied); sunflower(112, 196, false);
  // butterfly
  const bw = lied ? '#e86aa8' : '#7fb2e8';
  ell(c, 286, 122, 15, 10, bw); ell(c, 314, 122, 15, 10, bw);
  ell(c, 288, 140, 11, 8, bw); ell(c, 312, 140, 11, 8, bw);
  ell(c, 300, 132, 4, 14, '#241a2e');
  // pond + frog
  ell(c, 128, 382, 92, 34, '#3a8fb7'); ell(c, 108, 374, 40, 12, 'rgba(255,255,255,0.35)');
  ell(c, 176, 390, 20, 8, '#3f9e4d');
  if (!lied) {
    ell(c, 140, 362, 19, 13, '#58b368'); circ(c, 130, 350, 7, '#58b368'); circ(c, 150, 350, 7, '#58b368');
    circ(c, 130, 349, 3, '#173a2e'); circ(c, 150, 349, 3, '#173a2e');
  }
  // mushrooms right
  const mush = (x, y, s) => {
    rect(c, x - 6 * s, y, 12 * s, 20 * s, '#f2ede2');
    c.fillStyle = '#d63b2f'; c.beginPath(); c.arc(x, y, 19 * s, Math.PI, 0); c.fill();
    circ(c, x - 8 * s, y - 8 * s, 3.4 * s, '#fff'); circ(c, x + 7 * s, y - 11 * s, 2.8 * s, '#fff');
  };
  mush(340, 352, 1); mush(398, 366, 0.8);
  if (lied) mush(368, 330, 0.9);
  // flowers bed
  for (let i = 0; i < 14; i++) {
    const x = 24 + (i * 61) % 420, y = 402 + (i * 17) % 22;
    circ(c, x, y, 6, ['#e86aa8', '#ffd94d', '#ff6b81', '#c39be8'][i % 4]);
  }
  // snail trail
  if (lied) {
    c.strokeStyle = 'rgba(230,245,255,0.85)'; c.lineWidth = 4; c.beginPath();
    c.moveTo(196, 398); c.quadraticCurveTo(226, 384, 248, 392); c.stroke();
    circ(c, 258, 388, 12, '#e0a050'); circ(c, 258, 388, 6, '#b0563a');
    ell(c, 274, 396, 12, 6, '#a8c69f');
  }
}

function observatory(c, lied) {
  sky(c, { sky: ['#0d1230', '#2c3e70'] }, '#1c2447', 372);
  stars(c, 70, 97);
  // ringed planet
  circ(c, 96, 84, 27, '#e8a86b'); ell(c, 86, 76, 12, 7, '#c9822e'); ell(c, 108, 94, 10, 6, '#c9822e');
  if (!lied) {
    c.strokeStyle = '#f2d8a8'; c.lineWidth = 7; c.beginPath();
    c.ellipse(96, 84, 48, 14, -0.32, 0, 7); c.stroke();
  }
  // constellation centre-top
  const pts = [[196, 96], [222, 76], [248, 92], [268, 66], [238, 124]];
  for (let i = 0; i < pts.length - 1; i++) line(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'rgba(180,210,255,0.6)', 2);
  for (const [x, y] of pts) text(c, '★', x, y, 17, '#cfe4ff');
  if (lied) { line(c, 238, 124, 230, 150, 'rgba(180,210,255,0.6)', 2); text(c, '★', 230, 156, 19, '#ffe94d'); }
  // comet
  if (lied) {
    circ(c, 388, 62, 11, '#cfeaff');
    tri(c, 382, 56, 316, 96, 392, 74, 'rgba(140,200,255,0.55)');
    tri(c, 384, 52, 330, 66, 394, 70, 'rgba(255,255,255,0.5)');
  }
  circ(c, 356, 128, 17, '#e8ecf4'); circ(c, 350, 122, 4, '#c3cadb'); circ(c, 362, 134, 3, '#c3cadb');
  // dome building
  rect(c, 120, 300, 250, 76, '#39466e');
  c.fillStyle = '#57648f'; c.beginPath(); c.arc(245, 302, 128, Math.PI, 0); c.fill();
  c.fillStyle = '#0d1230'; c.beginPath();
  c.moveTo(268, 302); c.lineTo(300, 196); c.lineTo(336, 208); c.lineTo(322, 302); c.closePath(); c.fill();
  for (let i = 0; i < 5; i++) rect(c, 142 + i * 46, 324, 22, 30, i % 2 ? '#ffd94d' : '#9fd4ff');
  // telescope
  c.save(); c.translate(300, 252); c.rotate(lied ? -0.95 : -0.62);
  rect(c, -14, -72, 28, 96, '#c9a227'); rect(c, -18, -84, 36, 18, '#8a6a1c');
  rect(c, -10, 24, 20, 22, '#57648f');
  c.restore();
  line(c, 300, 262, 268, 330, '#8d99ae', 6); line(c, 300, 262, 334, 330, '#8d99ae', 6);
  circ(c, 300, 258, 11, '#39466e');
  // star charts left
  rect(c, 44, 306, 92, 62, '#efe6cf');
  for (let i = 0; i < 7; i++) circ(c, 58 + (i * 23) % 66, 318 + (i * 13) % 38, 2.6, '#39466e');
  line(c, 58, 344, 84, 324, '#7fb2e8', 2); line(c, 84, 324, 112, 338, '#7fb2e8', 2);
  if (lied) { rect(c, 66, 282, 80, 34, '#f6efdb'); text(c, '★ ★ ★', 106, 299, 15, '#39466e'); }
  // red/green lamp
  rect(c, 192, 362, 8, 34, '#39466e');
  circ(c, 196, 352, 13, lied ? '#3fe08a' : '#ff5252');
  circ(c, 196, 352, 26, lied ? 'rgba(63,224,138,0.18)' : 'rgba(255,82,82,0.18)');
  // dome cat
  cat(c, 396, 384, '#57648f', lied);
  // ground details
  for (let i = 0; i < 10; i++) circ(c, 26 + i * 46, 404 + (i % 3) * 8, 4, 'rgba(200,215,255,0.35)');
}

const PAINTERS = { market, study, harbor, bakery, garden, observatory };

export function drawScene(ctx, level, lied) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 460, 430); ctx.clip();
  PAINTERS[level.id](ctx, lied);
  ctx.restore();
}
