// SEVEN LIES — level catalogue. Every scene hides exactly seven lies:
// an object vanished, appeared, changed colour, moved, or multiplied.
// Coordinates are in scene space: each picture is 460 x 430 units.

export const SCENE_W = 460;
export const SCENE_H = 430;

export const HINT_TIERS = [
  { id: 'whisper', name: 'WHISPER', price: 50,  desc: 'names the zone' },
  { id: 'pulse',   name: 'PULSE',   price: 120, desc: 'rings the area' },
  { id: 'reveal',  name: 'REVEAL',  price: 300, desc: 'marks the lie' },
];

export const COMBO_TABLE = [
  { streak: '1st find', mult: 'x1', pts: 100 },
  { streak: '2 in a row', mult: 'x2', pts: 200 },
  { streak: '3 in a row', mult: 'x3', pts: 300 },
  { streak: '4+ in a row', mult: 'x4', pts: 400 },
];

export const LEVELS = [
  {
    id: 'market', name: 'Lantern Market', place: 'NIGHT MARKET · STALL ROW',
    difficulty: 'EASY', time: 150, reward: 700, sky: ['#2b2350', '#6b3a6e'],
    diffs: [
      { id: 'cat',      x: 356, y: 352, r: 34, zone: 'lower right', label: 'the cat vanished' },
      { id: 'lantern',  x: 92,  y: 96,  r: 30, zone: 'upper left',  label: 'a lantern turned teal' },
      { id: 'balloons', x: 404, y: 120, r: 34, zone: 'upper right', label: 'one balloon popped' },
      { id: 'clock',    x: 232, y: 126,  r: 30, zone: 'top centre',  label: 'the clock lost its hands' },
      { id: 'apples',   x: 128, y: 300, r: 34, zone: 'lower left',  label: 'apples became oranges' },
      { id: 'sign',     x: 300, y: 196, r: 32, zone: 'centre right',label: 'the sign flipped its arrow' },
      { id: 'moon',     x: 48,  y: 44,  r: 28, zone: 'top left',    label: 'the moon grew a star' },
    ],
  },
  {
    id: 'study', name: 'The Clockmaker', place: 'STUDY · MIDNIGHT DESK',
    difficulty: 'MEDIUM', time: 135, reward: 900, sky: ['#241a12', '#4a3220'],
    diffs: [
      { id: 'owl',      x: 392, y: 92,  r: 32, zone: 'upper right', label: 'the owl blinked shut' },
      { id: 'books',    x: 84,  y: 170, r: 34, zone: 'left shelf',  label: 'a red book went missing' },
      { id: 'candle',   x: 318, y: 268, r: 30, zone: 'desk right',  label: 'the candle flame doubled' },
      { id: 'globe',    x: 150, y: 318, r: 34, zone: 'lower left',  label: 'the globe turned purple' },
      { id: 'key',      x: 238, y: 356, r: 28, zone: 'bottom centre',label: 'a brass key appeared' },
      { id: 'window',   x: 236, y: 108, r: 34, zone: 'top centre',  label: 'rain started at the window' },
      { id: 'teacup',   x: 96,  y: 330, r: 28, zone: 'lower left',  label: 'the teacup lost its steam' },
    ],
  },
  {
    id: 'harbor', name: 'Harbor at Dawn', place: 'PIER 9 · FIRST LIGHT',
    difficulty: 'MEDIUM', time: 130, reward: 1000, sky: ['#f2a65a', '#7fb2c9'],
    diffs: [
      { id: 'gull',     x: 120, y: 70,  r: 30, zone: 'upper left',  label: 'a gull flew away' },
      { id: 'sail',     x: 330, y: 190, r: 36, zone: 'centre right',label: 'the sail changed stripe' },
      { id: 'lighthouse',x: 416,y: 150, r: 30, zone: 'far right',   label: 'the lighthouse lit up' },
      { id: 'barrels',  x: 68,  y: 340, r: 32, zone: 'lower left',  label: 'one barrel rolled off' },
      { id: 'flag',     x: 232, y: 96,  r: 28, zone: 'top centre',  label: 'the flag changed colour' },
      { id: 'fish',     x: 268, y: 372, r: 30, zone: 'bottom centre',label: 'a fish jumped' },
      { id: 'buoy',     x: 150, y: 320, r: 28, zone: 'lower left',  label: 'the buoy sank lower' },
    ],
  },
  {
    id: 'bakery', name: 'Corner Bakery', place: 'BAKERY · 7 AM QUEUE',
    difficulty: 'HARD', time: 120, reward: 1200, sky: ['#f7d9a8', '#e88ca0'],
    diffs: [
      { id: 'croissant',x: 118, y: 286, r: 30, zone: 'counter left',label: 'a croissant was eaten' },
      { id: 'awning',   x: 230, y: 120, r: 36, zone: 'top centre',  label: 'awning stripes swapped' },
      { id: 'dog',      x: 372, y: 356, r: 32, zone: 'lower right', label: 'the dog got a hat' },
      { id: 'menu',     x: 372, y: 196, r: 30, zone: 'right wall',  label: 'the menu price rose' },
      { id: 'bicycle',  x: 64,  y: 366, r: 32, zone: 'lower left',  label: 'the bicycle bell vanished' },
      { id: 'cake',     x: 240, y: 276, r: 32, zone: 'counter centre',label: 'the cake gained a cherry' },
      { id: 'pigeons',  x: 300, y: 64,  r: 28, zone: 'roof',        label: 'one pigeon left' },
    ],
  },
  {
    id: 'garden', name: 'Moon Garden', place: 'GARDEN · AFTER RAIN',
    difficulty: 'HARD', time: 115, reward: 1400, sky: ['#173a2e', '#3f7d5a'],
    diffs: [
      { id: 'frog',     x: 140, y: 366, r: 30, zone: 'pond left',   label: 'the frog hopped off' },
      { id: 'mushrooms',x: 368, y: 340, r: 32, zone: 'lower right', label: 'a mushroom sprouted' },
      { id: 'butterfly',x: 300, y: 130, r: 28, zone: 'upper right', label: 'the butterfly changed wing' },
      { id: 'gate',     x: 230, y: 230, r: 34, zone: 'centre',      label: 'the gate swung open' },
      { id: 'sunflower',x: 66,  y: 180, r: 32, zone: 'left bed',    label: 'a sunflower bowed' },
      { id: 'snail',    x: 250, y: 388, r: 26, zone: 'bottom centre',label: 'a snail trail appeared' },
      { id: 'fireflies',x: 110, y: 80,  r: 30, zone: 'upper left',  label: 'fireflies multiplied' },
    ],
  },
  {
    id: 'observatory', name: 'Star Observatory', place: 'DOME · CLEAR NIGHT',
    difficulty: 'EXPERT', time: 105, reward: 1800, sky: ['#0d1230', '#2c3e70'],
    diffs: [
      { id: 'telescope',x: 300, y: 250, r: 36, zone: 'centre right',label: 'the telescope tilted' },
      { id: 'planet',   x: 96,  y: 84,  r: 32, zone: 'upper left',  label: 'the ringed planet lost its ring' },
      { id: 'comet',    x: 370, y: 70,  r: 30, zone: 'upper right', label: 'a comet arrived' },
      { id: 'charts',   x: 104, y: 320, r: 32, zone: 'lower left',  label: 'a star chart unrolled' },
      { id: 'cat2',     x: 396, y: 372, r: 30, zone: 'lower right', label: 'the dome cat woke up' },
      { id: 'lamp',     x: 196, y: 356, r: 28, zone: 'bottom centre',label: 'the red lamp turned green' },
      { id: 'constellation',x:232,y:136,r:32, zone: 'top centre',  label: 'a star joined the constellation' },
    ],
  },
];

export const TOTALS = {
  scenes: LEVELS.length,
  lies: LEVELS.reduce((n, l) => n + l.diffs.length, 0),
  hintTiers: HINT_TIERS.length,
  maxScore: LEVELS.reduce((n, l) => n + l.reward, 0) + 42 * 400,
};
