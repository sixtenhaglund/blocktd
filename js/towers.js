// ===== Towers: run each tower's block program every frame =====
// This IS the "forever" loop — read the block list top to bottom, over and over.
// `enemies` is built once per frame in main.js and shared by every tower.
function runTower(t, enemies){
  if(t.cooldown > 0) t.cooldown--;

  // Find the closest in-range enemy ONCE. If it exists, something is in range,
  // so we reuse it both for aiming (point) and for the shoot check.
  const near = nearest(t, enemies);

  for(const block of t.program){
    switch(block){
      case 'point':
        if(near) t.angle = angleTo(t, near);
        break;
      case 'lead': {
        const e = leader(enemies);           // enemy furthest along the path
        if(e) t.angle = angleTo(t, e);
        break;
      }
      case 'rotate':
        t.angle += 0.12;
        break;
      case 'shoot':
        if(t.cooldown <= 0 && near){
          fire(t, t.angle);
          t.cooldown = t.fireRate;
        }
        break;
      case 'spread':
        if(t.cooldown <= 0 && near){
          fire(t, t.angle - 0.25);
          fire(t, t.angle);
          fire(t, t.angle + 0.25);
          t.cooldown = t.fireRate;
        }
        break;
    }
  }
}

function nearest(t, enemies){
  let best = null, bd = t.range;
  for(const e of enemies){
    const d = dist(t, e);
    if(d < bd){ bd = d; best = e; }
  }
  return best;
}

function leader(enemies){
  let best = null, bs = -1;
  for(const e of enemies){
    const score = e.seg * 10000 + e.x + e.y;   // bigger = further along
    if(score > bs){ bs = score; best = e; }
  }
  return best;
}

function fire(t, angle){
  state.bullets.push({
    x: t.x, y: t.y,
    vx: Math.cos(angle) * 5,
    vy: Math.sin(angle) * 5,
    dmg: 1, life: 90,
  });
}
