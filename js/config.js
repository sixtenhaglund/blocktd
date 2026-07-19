// ===== Setup + data everything else uses =====

// Grab the drawing surface. ctx is the "pen" we draw with.
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

// The path enemies walk along (a list of corner points).
const PATH = [
  {x:-30, y:90}, {x:180, y:90}, {x:180, y:330},
  {x:430, y:330}, {x:430, y:150}, {x:670, y:150}
];

// Every block you can drag onto a tower ("code" the tower runs).
const BLOCKS = {
  start:   { cls:'c-start',   emoji:'🏁', txt:'when game starts' },
  forever: { cls:'c-forever', emoji:'🔁', txt:'forever' },
  point:   { cls:'c-point',   emoji:'🎯', txt:'point → nearest enemy' },
  lead:    { cls:'c-lead',    emoji:'🚩', txt:'point → leader' },
  shoot:   { cls:'c-shoot',   emoji:'💥', txt:'shoot' },
  spread:  { cls:'c-spread',  emoji:'🌟', txt:'shoot spread (x3)' },
  rotate:  { cls:'c-rotate',  emoji:'🔄', txt:'rotate a bit' },
};

// Little math helpers, used all over the place.
function dist(a, b){ return Math.hypot(a.x - b.x, a.y - b.y); }
function angleTo(a, b){ return Math.atan2(b.y - a.y, b.x - a.x); }
