// ===== The block editor panel on the right (with drag & drop) =====

function selectTower(t){
  state.selected = t;
  renderEditor();
}

// Build one puzzle-block element. `extra` = palette-block / prog-block / ghost.
function makeBlock(key, extra){
  const def = BLOCKS[key];
  const el = document.createElement('div');
  el.className = 'block puz ' + def.cls + ' ' + extra;
  el.innerHTML = `<span class="emoji">${def.emoji}</span><span class="txt">${def.txt}</span>`;
  return el;
}

function renderEditor(){
  const t = state.selected;
  const area = document.getElementById('programArea');
  const pal = document.getElementById('palette');

  document.getElementById('editorTitle').textContent = t ? 'Tower program' : 'No tower selected';
  document.getElementById('editorHint').innerHTML = t
    ? 'Drag blocks from below into the <b>forever</b> loop. Drag them around to reorder, or drag one out to delete it.'
    : 'Click a tower on the map to program it, then drag blocks into its script.';

  // ---- palette (drag sources) — always visible ----
  pal.innerHTML = '';
  const plbl = document.createElement('div');
  plbl.className = 'plabel'; plbl.textContent = 'Blocks — drag into the script';
  pal.appendChild(plbl);
  for(const key in BLOCKS){
    const el = makeBlock(key, 'palette-block');
    el.addEventListener('pointerdown', e => startDrag(e, 'new', key, null, el));
    pal.appendChild(el);
  }

  // ---- the script (hat + forever loop) — only when a tower is selected ----
  area.innerHTML = '';
  if(!t) return;

  const hat = document.createElement('div');
  hat.className = 'block puz hat c-hat';
  hat.innerHTML = `<span class="emoji">🏁</span><span class="txt">when game starts</span>`;
  area.appendChild(hat);

  const forever = document.createElement('div');
  forever.className = 'forever'; forever.id = 'forever';
  forever.innerHTML = '<div class="forever-label">🔁 forever</div>';
  const stack = document.createElement('div');
  stack.className = 'stack'; stack.id = 'stack';

  if(t.program.length === 0){
    const hint = document.createElement('div');
    hint.id = 'stackEmpty';
    hint.textContent = 'Drop blocks here…';
    stack.appendChild(hint);
  }
  t.program.forEach((key, i) => {
    const el = makeBlock(key, 'prog-block');
    el.addEventListener('pointerdown', e => startDrag(e, 'move', key, i, el));
    stack.appendChild(el);
  });

  forever.appendChild(stack);
  area.appendChild(forever);
}

// ===== Drag & drop =====
let drag = null;            // the block currently being dragged
let placeholderEl = null;   // the glowing gap showing where it will land

function startDrag(e, kind, key, fromIndex, sourceEl){
  if(e.button !== undefined && e.button !== 0) return;   // left button only
  e.preventDefault();
  const r = sourceEl.getBoundingClientRect();
  drag = {
    kind, key, fromIndex, index: null,
    offX: e.clientX - r.left, offY: e.clientY - r.top,
  };

  // a "ghost" copy that follows the cursor
  const g = makeBlock(key, 'drag-ghost');
  g.style.width = r.width + 'px';
  document.body.appendChild(g);
  drag.ghost = g;

  // picking up an existing block lifts it out of the script right away
  if(kind === 'move'){
    state.selected.program.splice(fromIndex, 1);
    renderEditor();
  }

  positionGhost(e);
  window.addEventListener('pointermove', onDragMove);
  window.addEventListener('pointerup', onDragEnd);
}

function positionGhost(e){
  drag.ghost.style.left = (e.clientX - drag.offX) + 'px';
  drag.ghost.style.top  = (e.clientY - drag.offY) + 'px';
}

function onDragMove(e){
  positionGhost(e);
  removePlaceholder();

  const forever = document.getElementById('forever');
  const stack = document.getElementById('stack');
  if(!forever){ drag.index = null; return; }

  // is the cursor over the forever loop's area?
  const f = forever.getBoundingClientRect();
  const inside = e.clientX > f.left - 25 && e.clientX < f.right + 25 &&
                 e.clientY > f.top - 10 && e.clientY < f.bottom + 30;
  if(inside){
    drag.index = dropIndex(stack, e.clientY);
    showPlaceholder(stack, drag.index);
  } else {
    drag.index = null;    // outside = will be deleted / cancelled
  }
}

// Where in the list would a drop at height `y` land?
function dropIndex(stack, y){
  const kids = [...stack.querySelectorAll('.prog-block')];
  for(let i = 0; i < kids.length; i++){
    const r = kids[i].getBoundingClientRect();
    if(y < r.top + r.height / 2) return i;
  }
  return kids.length;
}

function showPlaceholder(stack, idx){
  const ph = document.createElement('div');
  ph.className = 'placeholder';
  const kids = [...stack.querySelectorAll('.prog-block')];
  if(idx >= kids.length) stack.appendChild(ph);
  else stack.insertBefore(ph, kids[idx]);
  placeholderEl = ph;
}
function removePlaceholder(){
  if(placeholderEl){ placeholderEl.remove(); placeholderEl = null; }
}

function onDragEnd(){
  window.removeEventListener('pointermove', onDragMove);
  window.removeEventListener('pointerup', onDragEnd);
  removePlaceholder();
  if(drag.ghost) drag.ghost.remove();

  const t = state.selected;
  if(t && drag.index !== null){
    t.program.splice(drag.index, 0, drag.key);   // drop it in
  }
  // (if index is null: a new block is cancelled; a moved block stays deleted)

  drag = null;
  renderEditor();
}
