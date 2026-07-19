// ===== Mouse clicks and buttons =====

// Is this spot too close to the path? (can't build on the road)
function nearPath(x, y){
  for(let i = 0; i < PATH.length - 1; i++){
    const a = PATH[i], b = PATH[i+1];
    const t = Math.max(0, Math.min(1,
      ((x-a.x)*(b.x-a.x) + (y-a.y)*(b.y-a.y)) / ((b.x-a.x)**2 + (b.y-a.y)**2 || 1)));
    const px = a.x + t*(b.x-a.x), py = a.y + t*(b.y-a.y);
    if(Math.hypot(x-px, y-py) < 30) return true;
  }
  return false;
}

// Find a tower under the mouse (or null if none).
function towerAt(x, y){
  for(const t of state.towers){
    if(dist({x, y}, t) < 18) return t;      // 18 = comfy click radius
  }
  return null;
}

canvas.addEventListener('click', (ev) => {
  const r = canvas.getBoundingClientRect();
  const x = ev.clientX - r.left, y = ev.clientY - r.top;

  // Placing mode: this click drops a new tower.
  if(state.placing){
    if(nearPath(x, y)){ setMsg("Can't build on the path!"); return; }
    if(state.money < 50){ setMsg('Not enough scrap.'); return; }
    state.money -= 50;
    const tower = {
      x, y, angle: -Math.PI/2, range: 130, fireRate: 30, cooldown: 0,
      program: ['start', 'forever', 'point', 'shoot'],   // the starter script
    };
    state.towers.push(tower);
    state.placing = false;
    document.getElementById('hint').textContent = '';
    selectTower(tower);
    updateHud();
    return;
  }

  // Normal mode: click a tower to select it, or empty ground to deselect.
  const t = towerAt(x, y);
  if(t){
    selectTower(t);
    setMsg('Selected a tower — edit its blocks on the right. →');
  } else {
    state.selected = null;
    renderEditor();
  }
});

document.getElementById('startBtn').addEventListener('click', startWave);
document.getElementById('placeBtn').addEventListener('click', () => {
  state.placing = true;
  document.getElementById('hint').textContent = 'Click an empty spot to build.';
  setMsg('');
});
