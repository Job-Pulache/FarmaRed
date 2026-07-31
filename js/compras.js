/* js/compras.js */

function initCompras(){
  const proveedores = FR_DB.get('proveedores');
  const medicamentos = FR_DB.get('medicamentos');
  const provMap = Object.fromEntries(proveedores.map(p => [p.id, p.nombre]));
  const medMap = Object.fromEntries(medicamentos.map(m => [m.id, m]));

  function renderKpis(){
    const compras = FR_DB.get('compras');
    const mes = compras.filter(c => (new Date() - new Date(c.fecha)) < 30*24*60*60*1000);
    const totalMes = mes.reduce((a,c) => a + c.total, 0);
    const unidades = mes.reduce((a,c) => a + c.cantidad, 0);
    document.getElementById('compraKpis').innerHTML = `
      <div class="kpi-card" style="--kpi-tint:var(--teal-050);--kpi-color:var(--teal-deep);">
        <div class="kpi-top"><div class="kpi-icon"><i class="fa-solid fa-sack-dollar"></i></div></div>
        <div class="kpi-value">${frCurrency(totalMes)}</div><div class="kpi-label">Invertido este mes</div>
      </div>
      <div class="kpi-card" style="--kpi-tint:var(--navy-050);--kpi-color:var(--navy);">
        <div class="kpi-top"><div class="kpi-icon"><i class="fa-solid fa-boxes-packing"></i></div></div>
        <div class="kpi-value">${unidades}</div><div class="kpi-label">Unidades ingresadas</div>
      </div>
      <div class="kpi-card" style="--kpi-tint:var(--amber-050);--kpi-color:#8a5c14;">
        <div class="kpi-top"><div class="kpi-icon"><i class="fa-solid fa-file-invoice"></i></div></div>
        <div class="kpi-value">${mes.length}</div><div class="kpi-label">Órdenes este mes</div>
      </div>
    `;
  }
  renderKpis();

  const mod = createCrudModule({
    storageKey: 'compras',
    title: 'Compra',
    tbodyId: 'tbody', pagerId: 'pager', countId: 'recordCount',
    addBtnId: null, searchId: 'searchBox',
    searchKeys: ['lote'],
    perPage: 8,
    columns: [
      { key: 'proveedorId', label: 'Proveedor', render: r => provMap[r.proveedorId] || '—' },
      { key: 'medicamentoId', label: 'Medicamento', render: r => medMap[r.medicamentoId]?.nombre || '—' },
      { key: 'lote', label: 'Lote', mono: true },
      { key: 'cantidad', label: 'Cantidad', mono: true },
      { key: 'fecha', label: 'Fecha', render: r => frDate(r.fecha) },
      { key: 'total', label: 'Total', mono: true, render: r => frCurrency(r.total) },
    ],
    fields: [
      { name: 'proveedorId', label: 'Proveedor', type: 'select', required: true, col: 12,
        options: proveedores.map(p => ({ value: p.id, label: p.nombre })) },
      { name: 'medicamentoId', label: 'Medicamento', type: 'select', required: true, col: 12,
        options: medicamentos.map(m => ({ value: m.id, label: `${m.nombre} (${m.codigo})` })) },
      { name: 'cantidad', label: 'Cantidad', type: 'number', min: 1, required: true, col: 6 },
      { name: 'lote', label: 'N° de lote', required: true, col: 6 },
      { name: 'fecha', label: 'Fecha de compra', type: 'date', col: 12 },
    ],
  });

  // No usamos mod.bindToolbar() porque el alta de compras necesita lógica propia:
  // calcular el total automáticamente y aumentar el stock del medicamento comprado.
  document.getElementById('btnAdd').addEventListener('click', () => {
    openFormModal({
      title: 'Registrar compra',
      fields: [
        { name: 'proveedorId', label: 'Proveedor', type: 'select', required: true, col: 12, options: proveedores.map(p => ({ value: p.id, label: p.nombre })) },
        { name: 'medicamentoId', label: 'Medicamento', type: 'select', required: true, col: 12, options: medicamentos.map(m => ({ value: m.id, label: `${m.nombre} (${m.codigo})` })) },
        { name: 'cantidad', label: 'Cantidad', type: 'number', min: 1, required: true, col: 6 },
        { name: 'lote', label: 'N° de lote', required: true, col: 6 },
        { name: 'fecha', label: 'Fecha de compra', type: 'date', col: 12 },
      ],
      values: {},
      onSave: (data) => {
        const compras = FR_DB.get('compras');
        const med = medMap[data.medicamentoId];
        const cantidad = Number(data.cantidad);
        const total = Number((cantidad * (med?.precio || 0) * 0.62).toFixed(2));
        compras.push({
          id: FR_DB.nextId(compras),
          proveedorId: Number(data.proveedorId),
          medicamentoId: Number(data.medicamentoId),
          cantidad, lote: data.lote,
          fecha: data.fecha ? new Date(data.fecha).toISOString() : new Date().toISOString(),
          total,
        });
        FR_DB.set('compras', compras);

        // Simulación: el stock general del medicamento aumenta.
        const meds = FR_DB.get('medicamentos');
        const m = meds.find(x => x.id === Number(data.medicamentoId));
        if(m){ m.stock += cantidad; FR_DB.set('medicamentos', meds); }

        frToast('success', `Compra registrada · ${frCurrency(total)} · stock actualizado.`);
        renderKpis();
        mod.render();
      }
    });
  });

  mod.bindToolbar(); // seguro: addBtnId es null, solo conecta la búsqueda
  mod.render();
}
