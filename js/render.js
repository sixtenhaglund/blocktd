// ===== Drawing everything on the canvas each frame =====
function draw(){
  ctx.clearRect(0, 0, W, H);

  // path
  ctx.strokeStyle = '#2c3e63';
  ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(PATH[0].x, PATH[0].y);
  for(let i = 1; i < PATH.length; i++) ctx.lineTo(PATH[i].x, PATH[i].y);
  ctx.stroke();

  // towers
  for(const t of state.towers){
    if(state.selected === t){                 // highlight the selected tower
      ctx.fillStyle = 'rgba(124,245,196,0.08)';
      ctx.beginPath(); ctx.arc(t.x, t.y, t.range, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(124,245,196,0.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.range, 0, 7); ctx.stroke();
    }
    // barrel (points where the tower is aiming)
    ctx.strokeStyle = '#9fb2ff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + Math.cos(t.angle) * 20, t.y + Math.sin(t.angle) * 20);
    ctx.stroke();
    // body
    ctx.fillStyle = state.selected === t ? '#7cf5c4' : '#5a7bff';
    ctx.beginPath(); ctx.arc(t.x, t.y, 13, 0, 7); ctx.fill();
  }

  // enemies + their health bars
  for(const e of state.enemies){
    if(e.dead) continue;
    ctx.fillStyle = '#e0574f';
    ctx.beginPath(); ctx.arc(e.x, e.y, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#000'; ctx.fillRect(e.x - 12, e.y - 19, 24, 4);
    ctx.fillStyle = '#7cf5c4';
    ctx.fillRect(e.x - 12, e.y - 19, 24 * (e.hp / e.maxHp), 4);
  }

  // bullets
  ctx.fillStyle = '#ffd479';
  for(const b of state.bullets){
    ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, 7); ctx.fill();
  }
}
