/* js/utils.js
   Núcleo compartido por todos los módulos: acceso a "base de datos"
   simulada en LocalStorage, toasts, formato de moneda/fecha, paginación
   y un renderer de tabla genérico para no repetir <tbody> a mano en
   cada módulo (clientes, proveedores, laboratorios, categorías, etc). */

const FR_DB = (() => {
  const PREFIX = 'farmared_';

  function get(key, fallback = []){
    try{
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    }catch(e){ return fallback; }
  }
  function set(key, value){
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  }
  function nextId(list){
    return list.length ? Math.max(...list.map(x => x.id)) + 1 : 1;
  }

  function getSession(){
    try{ return JSON.parse(sessionStorage.getItem(PREFIX + 'session')); }catch(e){ return null; }
  }
  function setSession(data){ sessionStorage.setItem(PREFIX + 'session', JSON.stringify(data)); }
  function clearSession(){ sessionStorage.removeItem(PREFIX + 'session'); }

  return { get, set, nextId, getSession, setSession, clearSession, PREFIX };
})();

/* ---------------- Guard de sesión ---------------- */
function requireSession(){
  if(!FR_DB.getSession()){
    window.location.href = 'login.html';
  }
}

/* ---------------- Formato ---------------- */
function frCurrency(n){
  return 'S/ ' + Number(n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function frDate(iso){
  if(!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('es-PE', { day:'2-digit', month:'short', year:'numeric' });
}
function frDaysUntil(iso){
  const diff = (new Date(iso) - new Date());
  return Math.ceil(diff / (1000*60*60*24));
}
function frPad(n, len=4){ return String(n).padStart(len,'0'); }

/* ---------------- Toasts ---------------- */
function ensureToastMount(){
  if(document.getElementById('frToastStack')) return;
  const el = document.createElement('div');
  el.id = 'frToastStack';
  el.className = 'toast-container position-fixed bottom-0 end-0 p-3';
  el.style.zIndex = 1080;
  document.body.appendChild(el);
}
function frToast(type, message){
  ensureToastMount();
  const icons = { success:'fa-circle-check', danger:'fa-circle-exclamation', info:'fa-circle-info', warning:'fa-triangle-exclamation' };
  const colors = { success:'#0e6b5c', danger:'#c14634', info:'#1c3a52', warning:'#d99a2b' };
  const id = 'toast' + Date.now() + Math.floor(Math.random()*999);
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div id="${id}" class="toast align-items-center border-0" role="alert" style="background:#fbf9f3;border-left:4px solid ${colors[type]||colors.info} !important;">
      <div class="d-flex">
        <div class="toast-body d-flex align-items-center gap-2" style="font-family:'Manrope',sans-serif;font-size:13px;color:#10201f;">
          <i class="fa-solid ${icons[type]||icons.info}" style="color:${colors[type]||colors.info}"></i> ${message}
        </div>
        <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>
  `;
  const node = wrap.firstElementChild;
  document.getElementById('frToastStack').appendChild(node);
  const t = new bootstrap.Toast(node, { delay: 3200 });
  t.show();
  node.addEventListener('hidden.bs.toast', () => node.remove());
}

/* ---------------- Loading screen ---------------- */
function hideLoadingScreen(){
  const ls = document.getElementById('frLoadingScreen');
  if(!ls) return;
  ls.style.transition = 'opacity .25s ease';
  ls.style.opacity = '0';
  setTimeout(() => ls.remove(), 260);
}

/* ---------------- Paginación ---------------- */
function paginate(array, page, perPage){
  const total = array.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const cur = Math.min(Math.max(1, page), pages);
  const start = (cur - 1) * perPage;
  return { rows: array.slice(start, start + perPage), pages, cur, total };
}

function renderPager(mountId, pages, cur, onChange){
  const el = document.getElementById(mountId);
  if(!el) return;
  if(pages <= 1){ el.innerHTML = ''; return; }
  let html = '';
  html += `<button ${cur===1?'disabled':''} data-p="${cur-1}"><i class="fa-solid fa-chevron-left" style="font-size:10px"></i></button>`;
  const windowSize = 5;
  let startP = Math.max(1, cur - Math.floor(windowSize/2));
  let endP = Math.min(pages, startP + windowSize - 1);
  startP = Math.max(1, endP - windowSize + 1);
  for(let p = startP; p <= endP; p++){
    html += `<button class="${p===cur?'active':''}" data-p="${p}">${p}</button>`;
  }
  html += `<button ${cur===pages?'disabled':''} data-p="${cur+1}"><i class="fa-solid fa-chevron-right" style="font-size:10px"></i></button>`;
  el.innerHTML = html;
  el.querySelectorAll('button[data-p]').forEach(b => {
    b.addEventListener('click', () => onChange(Number(b.dataset.p)));
  });
}

/* ---------------- Búsqueda genérica ---------------- */
function frMatchesQuery(obj, query, keys){
  if(!query) return true;
  const q = query.toLowerCase();
  return keys.some(k => String(obj[k] ?? '').toLowerCase().includes(q));
}

/* ==========================================================================
   Motor CRUD genérico y reutilizable.
   Se usa en: clientes, proveedores, laboratorios, categorías, recetas,
   reservas. Cada módulo solo declara columnas + campos de formulario;
   el motor arma tabla, búsqueda, paginación, modal y toasts.
   ========================================================================== */
function createCrudModule(cfg){
  // cfg: { storageKey, searchKeys, columns:[{key,label,render?}], fields:[...], title, perPage, extraFilter? }
  const perPage = cfg.perPage || 8;
  let state = { page: 1, query: '' };

  function getAll(){ return FR_DB.get(cfg.storageKey, []); }
  function saveAll(list){ FR_DB.set(cfg.storageKey, list); }

  function filtered(){
    let list = getAll();
    if(cfg.extraFilter) list = cfg.extraFilter(list);
    if(state.query) list = list.filter(o => frMatchesQuery(o, state.query, cfg.searchKeys));
    return list.slice().reverse();
  }

  function render(){
    const list = filtered();
    const { rows, pages, cur } = paginate(list, state.page, perPage);
    const tbody = document.getElementById(cfg.tbodyId);
    if(!tbody) return;

    if(!rows.length){
      tbody.innerHTML = `<tr><td colspan="${cfg.columns.length+1}">
        <div class="empty-state"><i class="fa-solid fa-inbox"></i><div>Sin registros para mostrar.</div></div>
      </td></tr>`;
    } else {
      tbody.innerHTML = rows.map(row => `
        <tr>
          ${cfg.columns.map(c => `<td class="${c.mono?'mono':''}">${c.render ? c.render(row) : (row[c.key] ?? '—')}</td>`).join('')}
          <td class="text-end">
            <div class="d-flex gap-1 justify-content-end">
              <button class="icon-action" data-act="edit" data-id="${row.id}" title="Editar"><i class="fa-solid fa-pen"></i></button>
              <button class="icon-action danger" data-act="del" data-id="${row.id}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    document.getElementById(cfg.countId) && (document.getElementById(cfg.countId).textContent = `${list.length} registro${list.length===1?'':'s'}`);

    tbody.querySelectorAll('[data-act="edit"]').forEach(b => b.addEventListener('click', () => openEdit(Number(b.dataset.id))));
    tbody.querySelectorAll('[data-act="del"]').forEach(b => b.addEventListener('click', () => doDelete(Number(b.dataset.id))));

    renderPager(cfg.pagerId, pages, cur, (p) => { state.page = p; render(); });
  }

  function openCreate(){
    openFormModal({
      title: `Nuevo ${cfg.title}`,
      fields: cfg.fields,
      values: {},
      onSave: (data) => {
        const list = getAll();
        const record = { id: FR_DB.nextId(list), ...coerce(data), creado: new Date().toISOString() };
        list.push(record);
        saveAll(list);
        frToast('success', `${cfg.title} registrado correctamente.`);
        state.page = 1;
        render();
      }
    });
  }

  function openEdit(id){
    const list = getAll();
    const record = list.find(x => x.id === id);
    if(!record) return;
    openFormModal({
      title: `Editar ${cfg.title}`,
      fields: cfg.fields,
      values: record,
      onSave: (data) => {
        Object.assign(record, coerce(data));
        saveAll(list);
        frToast('success', `${cfg.title} actualizado correctamente.`);
        render();
      }
    });
  }

  function coerce(data){
    const out = { ...data };
    cfg.fields.forEach(f => { if(f.type === 'number') out[f.name] = Number(out[f.name]); });
    return out;
  }

  async function doDelete(id){
    const ok = await confirmDelete(`¿Eliminar este ${cfg.title.toLowerCase()}? Esta acción no se puede deshacer.`);
    if(!ok) return;
    const list = getAll().filter(x => x.id !== id);
    saveAll(list);
    frToast('danger', `${cfg.title} eliminado.`);
    render();
  }

  function bindToolbar(){
    document.getElementById(cfg.addBtnId)?.addEventListener('click', openCreate);
    const search = document.getElementById(cfg.searchId);
    if(search){
      search.addEventListener('input', () => { state.query = search.value; state.page = 1; render(); });
    }
  }

  return { render, bindToolbar, getAll, openCreate };
}
