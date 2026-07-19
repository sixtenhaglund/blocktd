// ===== Bullets: move them, and check if they hit an enemy =====
function updateBullets(){
  for(const b of state.bullets){
    b.x += b.vx; b.y += b.vy; b.life--;
    for(const e of state.enemies){
      if(!e.dead && dist(b, e) < 14){        // close enough = a hit
        e.hp -= b.dmg; b.life = 0;
        if(e.hp <= 0 && !e.dead){
          e.dead = true;
          state.money += 8;                  // reward for a kill
          updateHud();
        }
        break;
      }
    }
  }
  // throw away dead bullets and ones that flew off-screen
  state.bullets = state.bullets.filter(b => b.life > 0 &&
    b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20);
}
