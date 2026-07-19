// ===== Enemies: the red dots that walk the path =====

function spawnEnemy(){
  const hp = 3 + state.wave * 2;      // later waves are tougher
  state.enemies.push({
    x: PATH[0].x, y: PATH[0].y,
    hp: hp, maxHp: hp,
    speed: 0.9 + state.wave * 0.04,
    seg: 0, dead: false,              // seg = which path corner we're heading to
  });
}

function updateEnemy(e){
  const target = PATH[e.seg + 1];
  if(!target){                        // reached the end of the path
    e.dead = true;
    state.lives--;
    updateHud();
    if(state.lives <= 0) gameOver();
    return;
  }
  const d = dist(e, target);
  if(d < e.speed){ e.x = target.x; e.y = target.y; e.seg++; }  // snap to corner
  else {
    const a = angleTo(e, target);
    e.x += Math.cos(a) * e.speed;
    e.y += Math.sin(a) * e.speed;
  }
}
