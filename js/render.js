// ===== Drawing everything on the canvas each frame =====
function draw(){
  ctx.clearRect(0, 0, W, H);

  // industrial grid floor
  ctx.strokeStyle = '#14161b'; ctx.lineWidth = 1;
  ctx.beginPath();
  for(let x = 0; x <= W; x += 40){ ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for(let y = 0; y <= H; y += 40){ ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();

  // path — a recessed metal channel (dark base + darker groove)
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(PATH[0].x, PATH[0].y);
  for(let i = 1; i < PATH.length; i++) ctx.lineTo(PATH[i].x, PATH[i].y);
  ctx.strokeStyle = '#2a2e35'; ctx.lineWidth = 34; ctx.stroke();
  ctx.strokeStyle = '#141619'; ctx.lineWidth = 22; ctx.stroke();

  // towers
  for(const t of state.towers){
    if(state.selected === t){                 // highlight the selected tower
      ctx.fillStyle = 'rgba(224,40,30,0.06)';
      ctx.beginPath(); ctx.arc(t.x, t.y, t.range, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(224,40,30,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.range, 0, 7); ctx.stroke();
    }
    // barrel (points where the tower is aiming)
    ctx.strokeStyle = '#c2c8d2'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + Math.cos(t.angle) * 20, t.y + Math.sin(t.angle) * 20);
    ctx.stroke();
    // body (steel), with a dark rim
    ctx.fillStyle = state.selected === t ? '#aab4c2' : '#69737f';
    ctx.beginPath(); ctx.arc(t.x, t.y, 13, 0, 7); ctx.fill();
    ctx.strokeStyle = '#0b0d11'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(t.x, t.y, 13, 0, 7); ctx.stroke();
  }

  // enemies + their health bars
  for(const e of state.enemies){
    if(e.dead) continue;
    ctx.fillStyle = '#9a1f1a';
    ctx.beginPath(); ctx.arc(e.x, e.y, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#380b09'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(e.x, e.y, 11, 0, 7); ctx.stroke();
    ctx.fillStyle = '#000'; ctx.fillRect(e.x - 12, e.y - 20, 24, 4);
    ctx.fillStyle = '#e8a326';               // amber health
    ctx.fillRect(e.x - 12, e.y - 20, 24 * (e.hp / e.maxHp), 4);
  }

  // bullets — orange tracers
  ctx.fillStyle = '#ff8a1e';
  for(const b of state.bullets){
    ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, 7); ctx.fill();
  }
}
