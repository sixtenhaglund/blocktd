// ===== Waves: spawn groups of enemies and hand out rewards =====

function startWave(){
  if(state.waveActive) return;              // one wave at a time
  state.wave++;
  state.spawnQueue = 5 + state.wave * 2;     // how many enemies this wave
  state.spawnTimer = 0;
  state.waveActive = true;
  state.running = true;
  updateHud();
  setMsg('Wave ' + state.wave + ' incoming!');
}

function updateSpawning(){
  if(state.spawnQueue > 0){
    state.spawnTimer--;
    if(state.spawnTimer <= 0){
      spawnEnemy();
      state.spawnQueue--;
      state.spawnTimer = 45;                 // gap between enemies (frames)
    }
  } else if(state.waveActive && state.enemies.length === 0){
    state.waveActive = false;
    state.money += 30;                        // wave-clear bonus
    updateHud();
    setMsg('Wave cleared! +30 💰  Press Start for the next one.');
  }
}

function gameOver(){
  state.running = false;
  setMsg('💀 Game over! Reload the page to try again.');
}
