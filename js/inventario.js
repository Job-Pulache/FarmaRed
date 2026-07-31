/* js/inventario.js */

function invEstado(item){
  const dias = frDaysUntil(item.vencimiento);
  if(dias <= 60 && dias >= 0) return 'venc';
  if(item.cantidad <= item.stockMinimo) return 'bajo';
  return 'disp';
}
const INV_ESTADO_META = {
  disp: { badge: 'ok', label: '🟢 Disponible' },
  bajo: { badge: 'warn', label: '🟡 Stock bajo' },
  venc: { badge: 'crit', label: '🔴 Próximo a vencer' },
};

function initInventario(){
  const sucursales = FR_DB.get('sucursales');
  const medicamentos = FR_DB.get('medicamentos');
  const medMap = Object.fromEntries(medicamentos.map(m => [m.id, m]));
  const sucMap = Object.fromEntries(sucursales.map(s => [s.id, s.nombre]));

  const selSuc = document.getElementById('filterSucursal');
  sucursales.forEach(s => selSuc.insertAdjacentHTML('beforeend', `<option value="${s.id}">${s.nombre}</option>`));

  function renderKpis(){
    const all = FR_DB.get('inventario');
    const disp = all.filter(i => invEstado(i) === 'disp').length;
    const bajo = all.filter(i => invEstado(i) === 'bajo').length;
    const venc = all.filter(i => invEstado(i) === 'venc').length;
    document.getElementById('invKpis').innerHTML = `
      <div class="kpi-card" style="--kpi-tint:var(--teal-050);--kpi-color:var(--teal-deep);">
        <div class="kpi-top"><div class="kpi-icon"><i class="fa-solid fa-circle-check"></i></div></div>
        <div class="kpi-value">${disp}</div><div class="kpi-label">Lotes disponibles</div>
      </div>
      <div class="kpi-card" style="--kpi-tint:var(--amber-050);--kpi-color:#8a5c14;">
        <div class="kpi-top"><div class="kpi-icon"><i class="fa-solid fa-battery-quarter"></i></div></div>
        <div class="kpi-value">${bajo}</div><div class="kpi-label">Con stock bajo</div>
      </div>
      <div class="kpi-card" style="--kpi-tint:var(--red-050);--kpi-color:var(--red);">
        <div class="kpi-top"><div class="kpi-icon"><i class="fa-solid fa-hourglass-end"></i></div></div>
        <div class="kpi-value">${venc}</div><div class="kpi-label">Próximos a vencer</div>
      </div>
    `;
  }
  renderKpis();

  const mod = createCrudModule({
    storageKey: 'inventario',
    title: 'Registro de inventario',
    tbodyId: 'tbody', pagerId: 'pager', countId: 'recordCount',
    addBtnId: null, searchId: 'searchBox',
    searchKeys: ['lote', '__medNombre'],
    perPage: 10,
    extraFilter: (list) => {
      const suc = selSuc.value, est = document.getElementById('filterEstadoInv').value;
      return list.filter(i =>
        (!suc || String(i.sucursalId) === suc) &&
        (!est || invEstado(i) === est)
      ).map(i => ({ ...i, __medNombre: medMap[i.medicamentoId]?.nombre || '' }));
    },
    columns: [
      { key: 'sucursalId', label: 'Sucursal', render: r => sucMap[r.sucursalId] || '—' },
      { key: '__medNombre', label: 'Medicamento' },
      { key: 'lote', label: 'Lote', mono: true },
      { key: 'vencimiento', label: 'Vencimiento', mono: true, render: r => frDate(r.vencimiento) },
      { key: 'cantidad', label: 'Cantidad', mono: true },
      { key: 'stockMinimo', label: 'Stock mínimo', mono: true },
      { key: 'estado', label: 'Estado', render: r => {
          const meta = INV_ESTADO_META[invEstado(r)];
          return `<span class="badge-fr ${meta.badge}">${meta.label}</span>`;
        } },
    ],
    fields: [
      { name: 'cantidad', label: 'Cantidad en stock', type: 'number', min: 0, required: true, col: 6 },
      { name: 'stockMinimo', label: 'Stock mínimo', type: 'number', min: 0, required: true, col: 6 },
      { name: 'vencimiento', label: 'Fecha de vencimiento', type: 'date', col: 12 },
    ],
  });
  mod.bindToolbar();
  selSuc.addEventListener('change', mod.render);
  document.getElementById('filterEstadoInv').addEventListener('change', mod.render);
  mod.render();
}
