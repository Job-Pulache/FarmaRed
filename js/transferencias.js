/* js/transferencias.js */

function initTransferencias(){
  const sucursales = FR_DB.get('sucursales');
  const medicamentos = FR_DB.get('medicamentos');
  const sucMap = Object.fromEntries(sucursales.map(s => [s.id, s.nombre]));
  const medMap = Object.fromEntries(medicamentos.map(m => [m.id, m.nombre]));
  const estadoBadge = { 'Pendiente':'warn', 'En tránsito':'info', 'Recibida':'ok', 'Cancelada':'crit' };

  const mod = createCrudModule({
    storageKey: 'transferencias',
    title: 'Transferencia',
    tbodyId: 'tbody', pagerId: 'pager', countId: 'recordCount',
    addBtnId: 'btnAdd', searchId: 'searchBox',
    searchKeys: ['estado'],
    perPage: 8,
    columns: [
      { key: 'origenId', label: 'Origen', render: r => sucMap[r.origenId] || '—' },
      { key: 'destinoId', label: 'Destino', render: r => sucMap[r.destinoId] || '—' },
      { key: 'medicamentoId', label: 'Medicamento', render: r => medMap[r.medicamentoId] || '—' },
      { key: 'cantidad', label: 'Cantidad', mono: true },
      { key: 'estado', label: 'Estado', render: r => `<span class="badge-fr ${estadoBadge[r.estado]||'neutral'}"><span class="dot"></span>${r.estado}</span>` },
      { key: 'fecha', label: 'Fecha', render: r => frDate(r.fecha) },
    ],
    fields: [
      { name: 'origenId', label: 'Sucursal origen', type: 'select', required: true, col: 6,
        options: sucursales.map(s => ({ value: s.id, label: s.nombre })) },
      { name: 'destinoId', label: 'Sucursal destino', type: 'select', required: true, col: 6,
        options: sucursales.map(s => ({ value: s.id, label: s.nombre })) },
      { name: 'medicamentoId', label: 'Medicamento', type: 'select', required: true, col: 12,
        options: medicamentos.map(m => ({ value: m.id, label: m.nombre })) },
      { name: 'cantidad', label: 'Cantidad', type: 'number', min: 1, required: true, col: 6 },
      { name: 'estado', label: 'Estado', type: 'select', col: 6, options: ['Pendiente','En tránsito','Recibida','Cancelada'] },
      { name: 'fecha', label: 'Fecha', type: 'date', col: 12 },
    ],
  });

  mod.bindToolbar();
  mod.render();
}
