// ===== All the game's changing data lives in one place =====
let state = {
  lives: 10, money: 250, wave: 0,
  enemies: [], towers: [], bullets: [],
  spawnQueue: 0, spawnTimer: 0,
  running: false, placing: false, selected: null,
  waveActive: false,
};

// Refresh the numbers at the top of the screen.
function updateHud(){
  document.getElementById('lives').textContent = state.lives;
  document.getElementById('money').textContent = state.money;
  document.getElementById('wave').textContent = state.wave;
}

// Show a little message in the top bar.
function setMsg(t){ document.getElementById('msg').textContent = t; }
