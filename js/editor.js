// ===== The block editor panel on the right (with drag & drop) =====

function selectTower(t){
  state.selected = t;
  renderEditor();
}

// Build one block element. `extra` = palette-block / prog-block / drag-ghost.
// Each family has its own silhouette (shape).
function makeBlock(key, extra){
  const def = BLOCKS[key];
  let shape = 'puz';                          // normal: notch top, bump bottom
  if(key === 'start')   shape = 'hat-block';  // hat: no notch on top
  if(key === 'forever') shape = 'cblock-head';// C-block lid: notch top, flat bottom
  const el = document.createElement('div');
  el.className = 'block ' + shape + ' ' + def.cls + ' ' + extra;
  el.innerHTML = `<span class="emoji">${def.emoji}</span><span class="txt">${def.txt}</span>`;
  return el;
}

function renderEditor(){
  const t = state.selected;
  const area = document.getElementById('programArea');
  const pal = document.getElementById('palette');

  document.getElementById('editorTitle').textContent = t ? 'Tower program' : 'No tower selected';
  document.getElementById('editorHint').innerHTML = t
    ? 'Click a block to add it, or drag it in. Drag blocks to reorder — drag one out to delete it.'
    : 'Click a tower on the map to program it, then click or drag blocks into its script.';

  // ---- palette (drag sources) — always visible ----
  pal.innerHTML = '';
  const plbl = document.createElement('div');
  plbl.className = 'plabel'; plbl.textContent = 'Blocks — click or drag to add';
  pal.appendChild(plbl);
  for(const key in BLOCKS){
    const el = makeBlock(key, 'palette-block');
    el.addEventListener('pointerdown', e => armDrag(e, 'new', key, null, el));
    pal.appendChild(el);
  }

  // ---- the tower's script — only when a tower is selected ----
  area.innerHTML = '';
  if(!t) return;

  // copy / paste toolbar
  const bar = document.createElement('div');
  bar.className = 'toolbar';
  const copyBtn = document.createElement('button');
  copyBtn.className = 'btn tiny';
  copyBtn.textContent = '📋 Copy';
  copyBtn.title = "Copy this tower's program";
  copyBtn.addEventListener('click', () => {
    clipboard = [...t.program];
    setMsg('Copied program (' + clipboard.length + ' blocks).');
    renderEditor();
  });
  const pasteBtn = document.createElement('button');
  pasteBtn.className = 'btn tiny ghost';
  pasteBtn.textContent = '📥 Paste';
  pasteBtn.title = 'Paste the copied program onto this tower';
  pasteBtn.disabled = !clipboard;
  pasteBtn.addEventListener('click', () => {
    if(!clipboard) return;
    t.program = [...clipboard];
    setMsg('Pasted program onto this tower.');
    renderEditor();
  });
  bar.appendChild(copyBtn);
  bar.appendChild(pasteBtn);
  area.appendChild(bar);

  const stack = document.createElement('div');
  stack.className = 'stack'; stack.id = 'stack';

  if(t.program.length === 0){
    const hint = document.createElement('div');
    hint.id = 'stackEmpty';
    hint.textContent = 'Drop blocks here…';
    stack.appendChild(hint);
  }
  let container = stack;                  // where the next block is placed
  t.program.forEach((key, i) => {
    const el = makeBlock(key, 'prog-block');
    el.addEventListener('pointerdown', e => armDrag(e, 'move', key, i, el));

    if(key === 'forever'){
      // build the C-block: an arm + mouth that wraps everything after it
      const cblock = document.createElement('div'); cblock.className = 'cblock';
      const mid  = document.createElement('div');   mid.className  = 'cblock-mid';
      const arm  = document.createElement('div');   arm.className  = 'cblock-arm';
      const body = document.createElement('div');   body.className = 'cblock-body';
      const foot = document.createElement('div');   foot.className = 'cblock-foot';
      mid.appendChild(arm); mid.appendChild(body);
      cblock.appendChild(el); cblock.appendChild(mid); cblock.appendChild(foot);
      container.appendChild(cblock);
      container = body;                   // following blocks go INSIDE the loop
    } else {
      container.appendChild(el);
    }
  });

  area.appendChild(stack);
}

// ===== Click / drag & drop =====
let clipboard = null;       // a copied program (array of block keys)
let armed = null;           // a press that might become a drag OR a click
let drag = null;            // the block currently being dragged
let placeholderEl = null;   // the glowing gap showing where it will land

// A press on a block. We wait to see if it becomes a drag (pointer moves)
// or stays a click (pointer released without moving much).
function armDrag(e, kind, key, fromIndex, sourceEl){
  if(e.button !== undefined && e.button !== 0) return;   // left button only
  e.preventDefault();
  armed = {
    kind, key, fromIndex,
    startX: e.clientX, startY: e.clientY,
    rect: sourceEl.getBoundingClientRect(),
    started: false,
  };
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
}

function onPointerMove(e){
  if(!armed) return;
  if(!armed.started){
    // moved more than 5px? then it's a drag, not a click
    if(Math.hypot(e.clientX - armed.startX, e.clientY - armed.startY) < 5) return;
    beginDrag(e);
  }
  onDragMove(e);
}

// Turn the armed press into a real drag: make the ghost, lift the block out.
function beginDrag(e){
  armed.started = true;
  const r = armed.rect;
  drag = {
    kind: armed.kind, key: armed.key, fromIndex: armed.fromIndex, index: null,
    offX: e.clientX - r.left, offY: e.clientY - r.top,
  };
  const g = makeBlock(armed.key, 'drag-ghost');
  g.style.width = r.width + 'px';
  document.body.appendChild(g);
  drag.ghost = g;
  if(armed.kind === 'move'){
    state.selected.program.splice(armed.fromIndex, 1);   // lift it out of the script
    renderEditor();
  }
  positionGhost(e);
}

function onPointerUp(){
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerup', onPointerUp);
  const a = armed;
  armed = null;
  if(a && !a.started){ handleClick(a); return; }   // released without dragging = a click
  onDragEnd();                                      // otherwise it was a drag
}

// A plain click on a palette block: add it to the end of the script instantly.
function handleClick(a){
  if(a.kind !== 'new') return;                 // clicking a block already in the script does nothing
  if(!state.selected){ setMsg('Select a tower first.'); return; }
  state.selected.program.push(a.key);
  renderEditor();
}

function positionGhost(e){
  drag.ghost.style.left = (e.clientX - drag.offX) + 'px';
  drag.ghost.style.top  = (e.clientY - drag.offY) + 'px';
}

function onDragMove(e){
  positionGhost(e);
  removePlaceholder();

  const stack = document.getElementById('stack');
  if(!stack){ drag.index = null; return; }

  // is the cursor over the script area?
  const s = stack.getBoundingClientRect();
  const inside = e.clientX > s.left - 30 && e.clientX < s.right + 30 &&
                 e.clientY > s.top - 20 && e.clientY < s.bottom + 40;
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
  removePlaceholder();
  if(drag && drag.ghost) drag.ghost.remove();

  const t = state.selected;
  if(t && drag && drag.index !== null){
    t.program.splice(drag.index, 0, drag.key);   // drop it in
  }
  // (if index is null: a new block is cancelled; a moved block stays deleted)

  drag = null;
  renderEditor();
}
