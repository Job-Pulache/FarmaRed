/* js/medicamentos.js */

function initMedicamentos(){
  const categorias = FR_DB.get('categorias');
  const laboratorios = FR_DB.get('laboratorios');
  const catMap = Object.fromEntries(categorias.map(c => [c.id, c.nombre]));
  const labMap = Object.fromEntries(laboratorios.map(l => [l.id, l.nombre]));

  const selCat = document.getElementById('filterCategoria');
  const selLab = document.getElementById('filterLab');
  categorias.forEach(c => selCat.insertAdjacentHTML('beforeend', `<option value="${c.id}">${c.nombre}</option>`));
  laboratorios.forEach(l => selLab.insertAdjacentHTML('beforeend', `<option value="${l.id}">${l.nombre}</option>`));

  const estadoBadge = { activo: 'ok', agotado: 'crit', descontinuado: 'neutral' };

  const mod = createCrudModule({
    storageKey: 'medicamentos',
    title: 'Medicamento',
    tbodyId: 'tbody', pagerId: 'pager', countId: 'recordCount',
    addBtnId: 'btnAdd', searchId: 'searchBox',
    searchKeys: ['nombre', 'codigo', 'principioActivo'],
    perPage: 10,
    extraFilter: (list) => {
      const cat = selCat.value, lab = selLab.value, est = document.getElementById('filterEstado').value;
      return list.filter(m =>
        (!cat || String(m.categoriaId) === cat) &&
        (!lab || String(m.laboratorioId) === lab) &&
        (!est || m.estado === est)
      );
    },
    columns: [
      { key: 'codigo', label: 'Código', mono: true },
      { key: 'nombre', label: 'Nombre' },
      { key: 'principioActivo', label: 'Principio activo' },
      { key: 'laboratorioId', label: 'Laboratorio', render: r => labMap[r.laboratorioId] || '—' },
      { key: 'categoriaId', label: 'Categoría', render: r => catMap[r.categoriaId] || '—' },
      { key: 'precio', label: 'Precio', mono: true, render: r => frCurrency(r.precio) },
      { key: 'stock', label: 'Stock', mono: true, render: r => `<span class="${r.stock<=20?'text-danger':''}">${r.stock}</span>` },
      { key: 'estado', label: 'Estado', render: r => `<span class="badge-fr ${estadoBadge[r.estado]||'neutral'}"><span class="dot"></span>${r.estado}</span>` },
    ],
    fields: [
      { name: 'codigo', label: 'Código interno', required: true, col: 6 },
      { name: 'nombre', label: 'Nombre comercial', required: true, col: 6 },
      { name: 'principioActivo', label: 'Principio activo', required: true, col: 12 },
      { name: 'laboratorioId', label: 'Laboratorio', type: 'select', required: true, col: 6,
        options: laboratorios.map(l => ({ value: l.id, label: l.nombre })) },
      { name: 'categoriaId', label: 'Categoría', type: 'select', required: true, col: 6,
        options: categorias.map(c => ({ value: c.id, label: c.nombre })) },
      { name: 'precio', label: 'Precio unitario (S/)', type: 'number', step: '0.01', min: 0, required: true, col: 4 },
      { name: 'stock', label: 'Stock general', type: 'number', min: 0, required: true, col: 4 },
      { name: 'unidad', label: 'Unidad', type: 'select', col: 4, options: ['Caja', 'Blíster', 'Frasco', 'Unidad'] },
      { name: 'estado', label: 'Estado', type: 'select', col: 12, options: ['activo', 'agotado', 'descontinuado'] },
    ],
  });

  mod.bindToolbar();
  selCat.addEventListener('change', mod.render);
  selLab.addEventListener('change', mod.render);
  document.getElementById('filterEstado').addEventListener('change', mod.render);
  mod.render();
}
