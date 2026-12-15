// SEVEN LIES — every picture hides 7 lies. Click a lie before the clock dies.
// Two near-identical pictures side by side; ring each difference on either
// picture. Wrong clicks burn 5 seconds and break your combo; three strikes
// cost a heart. Hints are priced: whisper 50, pulse 120, reveal 300.

import { LEVELS, HINT_TIERS, COMBO_TABLE, TOTALS, SCENE_W, SCENE_H } from './levels.js';
import { drawScene } from './scenes.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const INK = '#f4ead8', DIM = '#b8a888', GOLD = '#e8b64c', RED = '#ff6b5e';
const TEAL = '#2ed3c6', PANEL = '#241c14', PANEL2 = '#2f2418', LINE = '#57452c';

const state = {
  screen: 'play',           // play | levels | end
  levelIdx: 0,
  found: new Set(),
  score: 0, combo: 0, bestCombo: 0,
  hearts: 3, strikes: 0, mistakes: 0, hintsUsed: 0,
  timeLeft: LEVELS[0].time, paused: false, over: false, won: false,
  log: [],                  // {text, pts, good}
  marks: [],                // wrong-click X marks {side,x,y,t}
  pulse: null,              // {x,y,t} hint ring
  whisper: '',
  cross: { side: 0, x: 230, y: 215, show: false },
  results: [],              // per-level {name, found, timeUsed, score}
  levelScore: 0, elapsed: 0,
  message: 'Click a difference on either picture.',
  buttons: [],
};

const level = () => LEVELS[state.levelIdx];
const remain = () => level().diffs.length - state.found.size;

// ---------- audio: tiny WebAudio blips, no assets ----------
let audio = null;
function beep(freq, dur = 0.09, type = 'sine', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
const sfx = {
  find: () => { beep(880); setTimeout(() => beep(1320), 70); },
  miss: () => beep(160, 0.16, 'square', 0.035),
  hint: () => beep(520, 0.12, 'triangle'),
  win: () => [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.16), i * 110)),
  lose: () => [440, 330, 220].forEach((f, i) => setTimeout(() => beep(f, 0.2, 'triangle'), i * 140)),
};

// ---------- game flow ----------
function startLevel(idx, keepScore = true) {
  state.levelIdx = idx;
  state.found = new Set();
  state.timeLeft = level().time;
  state.strikes = 0; state.combo = 0; state.levelScore = 0; state.elapsed = 0;
  state.over = false; state.won = false; state.paused = false;
  state.marks = []; state.pulse = null; state.whisper = '';
  if (!keepScore) { state.score = 0; state.hearts = 3; state.mistakes = 0; state.hintsUsed = 0; state.log = []; state.results = []; }
  state.screen = 'play';
  state.message = `${level().name}: 7 lies hide in the right picture. Find them all.`;
  announce(state.message);
}

function announce(s) { statusEl.textContent = s; }

function addLog(text, pts, good = true) {
  state.log.unshift({ text, pts, good });
  if (state.log.length > 9) state.log.pop();
}

function findDiff(diff, viaHint = false) {
  state.found.add(diff.id);
  state.combo = viaHint ? state.combo : state.combo + 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const mult = Math.min(Math.max(state.combo, 1), 4);
  const pts = viaHint ? 0 : 100 * mult;
  state.score += pts; state.levelScore += pts;
  addLog(`✓ ${diff.label}`, pts ? `+${pts}` : 'hint');
  state.message = remain() > 0
    ? `Found: ${diff.label}. ${remain()} ${remain() === 1 ? 'lie' : 'lies'} remain.`
    : 'All seven lies found!';
  announce(state.message);
  if (remain() === 0) finishLevel(true);
}

function finishLevel(won) {
  state.over = true; state.won = won;
  const timeBonus = won ? Math.round(state.timeLeft) * 5 : 0;
  if (won) { state.score += timeBonus; state.levelScore += timeBonus; }
  state.results[state.levelIdx] = {
    name: level().name, found: state.found.size,
    timeUsed: Math.round(state.elapsed), score: state.levelScore, timeBonus, won,
  };
  addLog(won ? `★ ${level().name} cleared` : `✗ ${level().name} failed`,
    timeBonus ? `+${timeBonus} time` : '', won);
  if (won) sfx.win(); else sfx.lose();
}

function clickScene(side, x, y) {
  if (state.screen !== 'play' || state.over || state.paused) return;
  const hit = level().diffs.find(d => !state.found.has(d.id)
    && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (hit) { sfx.find(); findDiff(hit); return; }
  // already-found ring: gentle nudge, no penalty
  const old = level().diffs.find(d => state.found.has(d.id)
    && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (old) { state.message = `Already ringed: ${old.label}.`; return; }
  state.mistakes++; state.combo = 0; state.strikes++;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.marks.push({ side, x, y, t: performance.now() });
  sfx.miss();
  addLog('✗ wrong click — 5 seconds burned', '-5s', false);
  state.message = `No lie there. -5s · strike ${state.strikes}/3.`;
  if (state.strikes >= 3) {
    state.strikes = 0; state.hearts--;
    addLog('♥ a heart is lost', `${state.hearts} left`, false);
    state.message = state.hearts > 0 ? `Three strikes: a heart is lost. ${state.hearts} left.` : 'No hearts left.';
    if (state.hearts <= 0) { finishLevel(false); return; }
  }
  if (state.timeLeft <= 0) finishLevel(false);
}

function useHint(tier) {
  if (state.screen !== 'play' || state.over || remain() === 0) return;
  if (state.score < tier.price) {
    state.message = `${tier.name} costs ${tier.price} pts — you have ${state.score}. Find a lie first.`;
    return;
  }
  const target = level().diffs.find(d => !state.found.has(d.id));
  state.score -= tier.price; state.levelScore -= tier.price; state.hintsUsed++;
  sfx.hint();
  if (tier.id === 'whisper') {
    state.whisper = `A lie hides in the ${target.zone}.`;
    state.message = state.whisper;
    addLog(`? whisper: ${target.zone}`, `-${tier.price}`, false);
  } else if (tier.id === 'pulse') {
    state.pulse = { x: target.x, y: target.y, t: performance.now() };
    state.message = 'The pulse rings one lie. Click inside it.';
    addLog('◎ pulse ring shown', `-${tier.price}`, false);
  } else {
    addLog(`★ reveal: ${target.label}`, `-${tier.price}`, false);
    findDiff(target, true);
  }
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
}
function txt(s, x, y, size, col = INK, align = 'left', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = col; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function button(x, y, w, h, label, sub, action, accent = GOLD) {
  rr(x, y, w, h, 9, PANEL2, LINE);
  txt(label, x + w / 2, y + h / 2 - (sub ? 9 : 0), 16, accent, 'center');
  if (sub) txt(sub, x + w / 2, y + h / 2 + 12, 12, DIM, 'center', 400);
  state.buttons.push({ x, y, w, h, action });
}

const SCENE_X = [24, 500], SCENE_Y = 86;

function drawHUD() {
  rr(0, 0, W, 70, 0, '#1d150e');
  txt('SEVEN LIES', 24, 26, 30, GOLD);
  txt('every picture hides 7 lies — click a lie before the clock dies', 24, 54, 14, DIM, 'left', 400);
  const cells = [
    ['SCORE', String(state.score)],
    ['TIME', `${Math.ceil(state.timeLeft)}s`],
    ['FOUND', `${state.found.size} / 7`],
    ['REMAIN', String(remain())],
    ['COMBO', state.combo ? `x${Math.min(state.combo, 4)}` : '—'],
    ['HEARTS', '♥'.repeat(Math.max(state.hearts, 0)) + '♡'.repeat(Math.max(3 - state.hearts, 0))],
  ];
  cells.forEach(([k, v], i) => {
    const x = 560 + i * 118;
    txt(k, x, 20, 12, DIM, 'center');
    txt(v, x, 46, 26, k === 'TIME' && state.timeLeft <= 20 ? RED : k === 'REMAIN' ? TEAL : INK, 'center');
  });
  // countdown bar
  const frac = Math.max(state.timeLeft / level().time, 0);
  rr(24, 72, 932, 6, 3, '#3a2c1c');
  rr(24, 72, 932 * frac, 6, 3, frac < 0.18 ? RED : TEAL);
}

function drawScenes(now) {
  for (let side = 0; side < 2; side++) {
    const x = SCENE_X[side];
    rr(x - 4, SCENE_Y - 4, SCENE_W + 8, SCENE_H + 8, 12, '#0f0b08', LINE);
    ctx.save(); ctx.translate(x, SCENE_Y);
    drawScene(ctx, level(), side === 1);
    // rings on found lies, both pictures
    for (const d of level().diffs) {
      if (!state.found.has(d.id)) continue;
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(20,12,4,0.85)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 3.5, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 11, 0, 7); ctx.fill();
      txt('✓', d.x + d.r * 0.72, d.y - d.r * 0.72 + 1, 14, '#241a08', 'center');
    }
    // pulse hint ring
    if (state.pulse && now - state.pulse.t < 4000) {
      const p = 1 + 0.16 * Math.sin((now - state.pulse.t) / 160);
      ctx.strokeStyle = TEAL; ctx.lineWidth = 4; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.arc(state.pulse.x, state.pulse.y, 58 * p, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
    }
    // wrong-click X marks fade after 1.2s
    state.marks = state.marks.filter(m => now - m.t < 1200);
    for (const m of state.marks) {
      if (m.side !== side) continue;
      ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(m.x - 14, m.y - 14); ctx.lineTo(m.x + 14, m.y + 14);
      ctx.moveTo(m.x + 14, m.y - 14); ctx.lineTo(m.x - 14, m.y + 14);
      ctx.stroke();
    }
    // keyboard crosshair
    if (state.cross.show && state.cross.side === side) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(state.cross.x, state.cross.y, 20, 0, 7); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(state.cross.x - 30, state.cross.y); ctx.lineTo(state.cross.x - 10, state.cross.y);
      ctx.moveTo(state.cross.x + 10, state.cross.y); ctx.lineTo(state.cross.x + 30, state.cross.y);
      ctx.moveTo(state.cross.x, state.cross.y - 30); ctx.lineTo(state.cross.x, state.cross.y - 10);
      ctx.moveTo(state.cross.x, state.cross.y + 10); ctx.lineTo(state.cross.x, state.cross.y + 30);
      ctx.stroke();
    }
    ctx.restore();
    txt(side === 0 ? 'ORIGINAL' : 'SEVEN LIES HIDE HERE', x + SCENE_W / 2, SCENE_Y + SCENE_H + 20,
      15, side === 0 ? DIM : GOLD, 'center');
  }
}

function drawRail() {
  const x = 976, w = 280;
  rr(x, SCENE_Y - 4, w, 438, 12, PANEL, LINE);
  txt(level().name.toUpperCase(), x + 16, SCENE_Y + 20, 19, GOLD);
  txt(`${level().place} · ${level().difficulty}`, x + 16, SCENE_Y + 44, 12.5, DIM, 'left', 400);
  txt(`${remain()}`, x + 44, SCENE_Y + 92, 54, TEAL, 'center');
  txt('lies remain', x + 44, SCENE_Y + 126, 13, DIM, 'center', 400);
  txt(`${state.found.size} ringed`, x + 150, SCENE_Y + 80, 17, INK);
  txt(`strikes ${state.strikes}/3 · 3 = lose ♥`, x + 150, SCENE_Y + 104, 13.5, DIM, 'left', 400);
  txt(`wrong clicks ${state.mistakes} · hints ${state.hintsUsed}`, x + 150, SCENE_Y + 126, 13.5, DIM, 'left', 400);
  // find log
  txt('FIND LOG', x + 16, SCENE_Y + 156, 14, GOLD);
  state.log.slice(0, 7).forEach((e, i) => {
    const y = SCENE_Y + 182 + i * 26;
    txt(e.text.length > 34 ? e.text.slice(0, 33) + '…' : e.text, x + 16, y, 13.5,
      e.good ? INK : '#e8a09a', 'left', 400);
    if (e.pts) txt(e.pts, x + w - 14, y, 13.5, e.good ? TEAL : RED, 'right');
  });
  if (!state.log.length) txt('nothing found yet — click a difference', x + 16, SCENE_Y + 182, 13.5, DIM, 'left', 400);
  // hint price table = the decision on screen
  const hy = SCENE_Y + 372;
  txt('HINTS — PAY POINTS, BUY CERTAINTY', x + 16, hy - 14, 13, GOLD);
  HINT_TIERS.forEach((t, i) => {
    button(x + 12 + i * 88, hy, 82, 52, t.name, `${t.price} pts`, () => useHint(t),
      state.score >= t.price ? GOLD : DIM);
  });
}

function drawBottomBar() {
  // combo table + message + totals strip
  const y = 548;
  rr(24, y, 452, 96, 12, PANEL, LINE);
  txt('COMBO TABLE — FINDS IN A ROW PAY MORE', 40, y + 20, 14, GOLD);
  COMBO_TABLE.forEach((r, i) => {
    const x = 40 + i * 112;
    txt(r.streak, x, y + 48, 13, DIM, 'left', 400);
    txt(`${r.mult} · ${r.pts}`, x, y + 74, 19, state.combo >= i + 1 ? TEAL : INK);
  });
  rr(500, y, 460, 96, 12, PANEL, LINE);
  txt(state.over ? (state.won ? '★ SCENE CLEARED' : '✗ SCENE FAILED') : 'DETECTIVE’S NOTE', 516, y + 20, 14, GOLD);
  wrap(state.whisper && !state.over ? `${state.message}` : state.message, 516, y + 48, 428, 16, INK);
  if (state.over) {
    const next = state.levelIdx + 1;
    if (state.won && next < LEVELS.length)
      button(700, y + 56, 240, 34, `NEXT: ${LEVELS[next].name.toUpperCase()} →`, '', () => startLevel(next), TEAL);
    else if (state.won)
      button(700, y + 56, 240, 34, 'SEE FINAL LEDGER →', '', () => { state.screen = 'end'; }, TEAL);
    else
      button(700, y + 56, 240, 34, 'RETRY THIS SCENE', '', () => startLevel(state.levelIdx), RED);
  }
  button(976, y, 136, 44, 'SCENES', 'pick a picture', () => { state.screen = 'levels'; });
  button(1120, y, 136, 44, state.paused ? 'RESUME' : 'PAUSE', 'key P', () => { state.paused = !state.paused; });
  button(976, y + 52, 280, 44, 'RESTART SCENE', 'same 7 lies, fresh clock', () => startLevel(state.levelIdx));
  // totals strip
  rr(0, 664, W, 56, 0, '#1d150e');
  txt(`${TOTALS.scenes} SCENES · ${TOTALS.lies} LIES · 7 PER PICTURE · 3 HINT TIERS (50/120/300) · ` +
      `WRONG CLICK −5s · 3 STRIKES = −1 ♥ · TIME BONUS 5 PTS/S · MAX ≈ ${TOTALS.maxScore.toLocaleString()} PTS`,
    W / 2, 692, 16.5, DIM, 'center');
}

function wrap(s, x, y, maxW, size, col) {
  ctx.font = `400 ${size}px Georgia, serif`;
  const words = s.split(' '); let lineS = '', ly = y;
  for (const w of words) {
    if (ctx.measureText(lineS + w).width > maxW && lineS) {
      txt(lineS, x, ly, size, col, 'left', 400); ly += size + 6; lineS = '';
    }
    lineS += w + ' ';
  }
  if (lineS) txt(lineS, x, ly, size, col, 'left', 400);
}

function drawPlay(now) {
  drawHUD(); drawScenes(now); drawRail(); drawBottomBar();
  if (state.paused) {
    ctx.fillStyle = 'rgba(10,6,3,0.72)'; ctx.fillRect(0, 70, W, 594);
    txt('PAUSED', W / 2, 340, 54, GOLD, 'center');
    txt('the lies wait. press P to resume', W / 2, 390, 18, DIM, 'center', 400);
  }
}

function drawLevels() {
  rr(0, 0, W, 92, 0, '#1d150e');
  txt('SEVEN LIES — CHOOSE YOUR PICTURE', 24, 34, 32, GOLD);
  txt('six scenes, seven lies each, one clock. harder scenes pay more and tick faster.', 24, 66, 16, DIM, 'left', 400);
  txt(`SCORE ${state.score}`, 1256, 34, 24, INK, 'right');
  txt(`HEARTS ${'♥'.repeat(Math.max(state.hearts, 0))}`, 1256, 66, 16, RED, 'right');
  LEVELS.forEach((lv, i) => {
    const x = 24 + (i % 3) * 420, y = 112 + Math.floor(i / 3) * 252, w = 392, h = 232;
    const done = state.results[i];
    rr(x, y, w, h, 14, PANEL, done?.won ? TEAL : LINE);
    ctx.save(); ctx.translate(x + 14, y + 14); ctx.scale(168 / SCENE_W, 168 / SCENE_W);
    ctx.beginPath(); ctx.rect(0, 0, SCENE_W, SCENE_H); ctx.clip();
    drawScene(ctx, lv, true);
    ctx.restore();
    const tx = x + 198;
    txt(`${i + 1}. ${lv.name}`, tx, y + 34, 20, INK);
    txt(lv.place, tx, y + 60, 12, DIM, 'left', 400);
    txt(`difficulty  ${lv.difficulty}`, tx, y + 92, 15, GOLD, 'left', 400);
    txt(`lies        7`, tx, y + 118, 15, INK, 'left', 400);
    txt(`clock       ${lv.time}s`, tx, y + 144, 15, INK, 'left', 400);
    txt(`clear bonus ${lv.reward} pts`, tx, y + 170, 15, TEAL, 'left', 400);
    if (done) txt(done.won ? `✓ cleared · ${done.score} pts` : `✗ failed · ${done.found}/7 found`,
      tx, y + 198, 14, done.won ? TEAL : RED, 'left', 400);
    button(x + 14, y + h - 46, 168, 34, 'PLAY THIS SCENE', '', () => startLevel(i), TEAL);
  });
  rr(0, 664, W, 56, 0, '#1d150e');
  txt(`${TOTALS.scenes} SCENES · ${TOTALS.lies} LIES · HINTS 50/120/300 PTS · COMBO UP TO x4 (400 PTS A FIND) · ` +
      `WRONG CLICK −5s · 3 STRIKES = −1 ♥`, W / 2, 692, 16.5, DIM, 'center');
}

function drawEnd() {
  rr(0, 0, W, 92, 0, '#1d150e');
  txt('THE LEDGER — EVERY LIE, ACCOUNTED', 24, 34, 32, GOLD);
  txt('seven lies a picture, six pictures, one detective.', 24, 66, 16, DIM, 'left', 400);
  txt(`FINAL SCORE ${state.score}`, 1256, 40, 30, TEAL, 'right');
  // results table
  const x = 24, y = 116, w = 760;
  rr(x, y, w, 400, 14, PANEL, LINE);
  txt('SCENE', x + 24, y + 32, 14, DIM);
  txt('LIES FOUND', x + 330, y + 32, 14, DIM, 'center');
  txt('TIME USED', x + 470, y + 32, 14, DIM, 'center');
  txt('TIME BONUS', x + 590, y + 32, 14, DIM, 'center');
  txt('POINTS', x + w - 24, y + 32, 14, DIM, 'right');
  LEVELS.forEach((lv, i) => {
    const r = state.results[i], ry = y + 76 + i * 50;
    if (i % 2 === 0) rr(x + 12, ry - 22, w - 24, 44, 8, PANEL2);
    txt(`${i + 1}. ${lv.name}`, x + 24, ry, 18, INK);
    txt(r ? `${r.found} / 7` : '— / 7', x + 330, ry, 18, r?.won ? TEAL : INK, 'center');
    txt(r ? `${r.timeUsed}s` : '—', x + 470, ry, 18, INK, 'center');
    txt(r?.timeBonus ? `+${r.timeBonus}` : '—', x + 590, ry, 18, GOLD, 'center');
    txt(r ? String(r.score) : '0', x + w - 24, ry, 18, INK, 'right');
  });
  const totalFound = state.results.reduce((n, r) => n + (r?.found || 0), 0);
  txt(`TOTAL LIES RINGED  ${totalFound} / ${TOTALS.lies}`, x + 24, y + 376, 19, GOLD);
  txt(`SCORE ${state.score}`, x + w - 24, y + 376, 19, TEAL, 'right');
  // detective stats + log
  const rx = 808, rw = 448;
  rr(rx, y, rw, 400, 14, PANEL, LINE);
  txt('DETECTIVE’S RECORD', rx + 24, y + 32, 16, GOLD);
  const stats = [
    ['best combo', `x${Math.min(Math.max(state.bestCombo, 1), 4)} (${state.bestCombo} in a row)`],
    ['wrong clicks', String(state.mistakes)],
    ['hints bought', String(state.hintsUsed)],
    ['hearts left', '♥'.repeat(Math.max(state.hearts, 0)) || 'none'],
    ['accuracy', totalFound + state.mistakes
      ? `${Math.round(100 * totalFound / (totalFound + state.mistakes))}% of clicks rang true` : '—'],
  ];
  stats.forEach(([k, v], i) => {
    txt(k, rx + 24, y + 72 + i * 34, 15.5, DIM, 'left', 400);
    txt(v, rx + rw - 24, y + 72 + i * 34, 15.5, INK, 'right');
  });
  txt('RECENT FINDS', rx + 24, y + 262, 14, GOLD);
  state.log.slice(0, 4).forEach((e, i) => {
    txt(e.text.length > 42 ? e.text.slice(0, 41) + '…' : e.text, rx + 24, y + 292 + i * 26, 14,
      e.good ? INK : '#e8a09a', 'left', 400);
    if (e.pts) txt(e.pts, rx + rw - 24, y + 292 + i * 26, 14, e.good ? TEAL : RED, 'right');
  });
  button(24, 540, 360, 56, 'PLAY AGAIN — FRESH LEDGER', 'score, hearts and log reset',
    () => startLevel(0, false), TEAL);
  button(404, 540, 360, 56, 'CHOOSE A SCENE', 'replay any picture', () => { state.screen = 'levels'; });
  rr(808, 540, 448, 56, 12, PANEL, LINE);
  txt('hint prices 50 / 120 / 300 · combo x1–x4 · −5s a miss', 1032, 568, 15, DIM, 'center', 400);
  rr(0, 664, W, 56, 0, '#1d150e');
  txt(`${TOTALS.scenes} SCENES · ${TOTALS.lies} LIES · 7 PER PICTURE · MAX ≈ ${TOTALS.maxScore.toLocaleString()} PTS · ` +
      `EVERY LIE RINGED ON BOTH PICTURES`, W / 2, 692, 16.5, DIM, 'center');
}

// ---------- input ----------
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
}
canvas.addEventListener('pointerdown', e => {
  const p = toLogical(e);
  for (const b of state.buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return; }
  }
  if (state.screen !== 'play') return;
  for (let side = 0; side < 2; side++) {
    const x = p.x - SCENE_X[side], y = p.y - SCENE_Y;
    if (x >= 0 && x <= SCENE_W && y >= 0 && y <= SCENE_H) clickScene(side, x, y);
  }
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'p') state.paused = !state.paused;
  if (k === 'l') state.screen = state.screen === 'levels' ? 'play' : 'levels';
  if (k >= '1' && k <= '6' && state.screen === 'levels') startLevel(Number(k) - 1);
  if (k === 'h') useHint(HINT_TIERS[0]);
  const step = e.shiftKey ? 4 : 16;
  if (k.startsWith('arrow')) {
    state.cross.show = true; e.preventDefault();
    if (k === 'arrowleft') state.cross.x -= step;
    if (k === 'arrowright') state.cross.x += step;
    if (k === 'arrowup') state.cross.y -= step;
    if (k === 'arrowdown') state.cross.y += step;
    if (state.cross.x < 0 && state.cross.side === 1) { state.cross.side = 0; state.cross.x = SCENE_W - 8; }
    if (state.cross.x > SCENE_W && state.cross.side === 0) { state.cross.side = 1; state.cross.x = 8; }
    state.cross.x = Math.max(0, Math.min(SCENE_W, state.cross.x));
    state.cross.y = Math.max(0, Math.min(SCENE_H, state.cross.y));
  }
  if (k === 'enter' || k === ' ') {
    if (state.cross.show && state.screen === 'play') clickScene(state.cross.side, state.cross.x, state.cross.y);
    e.preventDefault();
  }
  if (k === 'tab') { state.cross.show = true; state.cross.side = 1 - state.cross.side; e.preventDefault(); }
});

// ---------- staged screenshots (?shot=...) and self-test (?test=1) ----------
const params = new URLSearchParams(location.search);
function stage(shot) {
  if (shot === 'play') {
    startLevel(0, false);
    state.score = 600; state.levelScore = 600; state.combo = 3; state.bestCombo = 3;
    state.timeLeft = 87; state.elapsed = 63; state.mistakes = 1; state.strikes = 1;
    for (const id of ['cat', 'lantern', 'clock']) state.found.add(id);
    state.log = [
      { text: '✓ the clock lost its hands', pts: '+300', good: true },
      { text: '✓ a lantern turned teal', pts: '+200', good: true },
      { text: '✓ the cat vanished', pts: '+100', good: true },
      { text: '✗ wrong click — 5 seconds burned', pts: '-5s', good: false },
    ];
    state.message = 'Three ringed, four still hiding. Combo x3 — the next find pays 400.';
  } else if (shot === 'harbor') {
    startLevel(2, false);
    state.score = 1750; state.levelScore = 1150; state.combo = 4; state.bestCombo = 5;
    state.timeLeft = 41; state.elapsed = 89; state.mistakes = 2; state.hintsUsed = 1;
    state.results[0] = { name: LEVELS[0].name, found: 7, timeUsed: 63, score: 1035, timeBonus: 435, won: true };
    state.results[1] = { name: LEVELS[1].name, found: 7, timeUsed: 88, score: 1215, timeBonus: 235, won: true };
    for (const id of ['gull', 'sail', 'flag', 'barrels', 'buoy']) state.found.add(id);
    state.pulse = { x: 416, y: 150, t: performance.now() };
    state.log = [
      { text: '◎ pulse ring shown', pts: '-120', good: false },
      { text: '✓ the buoy sank lower', pts: '+400', good: true },
      { text: '✓ one barrel rolled off', pts: '+400', good: true },
      { text: '✓ the flag changed colour', pts: '+300', good: true },
      { text: '✓ the sail changed stripe', pts: '+200', good: true },
      { text: '✓ a gull flew away', pts: '+100', good: true },
    ];
    state.message = 'Five ringed. The pulse rings a sixth lie — click inside it before 41s runs out.';
  } else if (shot === 'levels') {
    startLevel(0, false);
    state.score = 2250; state.hearts = 3;
    state.results[0] = { name: LEVELS[0].name, found: 7, timeUsed: 63, score: 1035, timeBonus: 435, won: true };
    state.results[1] = { name: LEVELS[1].name, found: 7, timeUsed: 88, score: 1215, timeBonus: 235, won: true };
    state.screen = 'levels';
  } else if (shot === 'end') {
    startLevel(5, false);
    state.score = 6840; state.bestCombo = 6; state.mistakes = 5; state.hintsUsed = 3; state.hearts = 2;
    const rows = [
      [7, 63, 1035, 435], [7, 88, 1215, 235], [7, 92, 1190, 190],
      [7, 84, 1280, 180], [6, 115, 940, 0], [7, 71, 1180, 170],
    ];
    rows.forEach(([found, timeUsed, score, timeBonus], i) => {
      state.results[i] = { name: LEVELS[i].name, found, timeUsed, score, timeBonus, won: found === 7 };
    });
    state.log = [
      { text: '★ Star Observatory cleared', pts: '+170 time', good: true },
      { text: '✓ a star joined the constellation', pts: '+400', good: true },
      { text: '✓ the dome cat woke up', pts: '+400', good: true },
      { text: '✓ a comet arrived', pts: '+300', good: true },
    ];
    state.screen = 'end';
  }
}

function selfTest() {
  const out = [];
  const ok = (name, cond) => out.push(`${cond ? 'ok' : 'FAIL'} ${name}`);
  ok('six scenes', LEVELS.length === 6);
  ok('42 lies', TOTALS.lies === 42);
  ok('every scene 7 lies inside frame', LEVELS.every(l => l.diffs.length === 7
    && l.diffs.every(d => d.x > 0 && d.x < SCENE_W && d.y > 0 && d.y < SCENE_H)));
  startLevel(0, false);
  const d0 = level().diffs[0];
  clickScene(1, d0.x, d0.y);
  ok('click finds a lie', state.found.size === 1 && state.score === 100);
  clickScene(0, 230, 415);
  ok('wrong click burns 5s', state.mistakes === 1 && state.timeLeft === level().time - 5);
  state.score = 500;
  useHint(HINT_TIERS[2]);
  ok('reveal hint rings a lie for 300', state.found.size === 2 && state.score === 200);
  for (const d of [...level().diffs]) if (!state.found.has(d.id)) findDiff(d);
  ok('clearing all 7 finishes the scene', state.over && state.won && state.results[0].found === 7);
  const pass = out.every(l => l.startsWith('ok'));
  document.title = pass ? 'TEST PASS' : 'TEST FAIL';
  console.log(out.join('\n'));
  const pre = document.createElement('pre');
  pre.id = 'test-output'; pre.textContent = (pass ? 'TEST PASS\n' : 'TEST FAIL\n') + out.join('\n');
  document.body.appendChild(pre);
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1); last = now;
  if (state.screen === 'play' && !state.over && !state.paused && !params.has('shot')) {
    state.timeLeft -= dt; state.elapsed += dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; finishLevel(false); }
  }
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(r.width * dpr) || canvas.height !== Math.round(r.height * dpr)) {
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#14100d'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  state.buttons = [];
  if (state.screen === 'play') drawPlay(now);
  else if (state.screen === 'levels') drawLevels();
  else drawEnd();
  requestAnimationFrame(frame);
}

if (params.has('shot')) stage(params.get('shot'));
else if (params.has('test')) selfTest();
else startLevel(0, false);
requestAnimationFrame(frame);
