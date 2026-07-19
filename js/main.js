// ===== The main game loop + start-up =====
// requestAnimationFrame calls loop() ~60 times a second — that's our heartbeat.
function loop(){
  if(state.running){
    updateSpawning();
    for(const e of state.enemies) if(!e.dead) updateEnemy(e);
    state.enemies = state.enemies.filter(e => !e.dead);   // drop dead ones once
    for(const t of state.towers) runTower(t, state.enemies);
    updateBullets();
  }
  draw();
  requestAnimationFrame(loop);
}

// Kick things off.
updateHud();
renderEditor();            // show the command reference straight away
setMsg('Place a tower, then press Start wave.');
loop();
