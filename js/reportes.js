/* js/reportes.js */

function initReportes(){
  const ventas = FR_DB.get('ventas');
  const medicamentos = FR_DB.get('medicamentos');
  const categorias = FR_DB.get('categorias');
  const inventario = FR_DB.get('inventario');
  const sucursales = FR_DB.get('sucursales');
  const medMap = Object.fromEntries(medicamentos.map(m=>[m.id,m]));
  const catMap = Object.fromEntries(categorias.map(c=>[c.id,c.nombre]));
  const sucMap = Object.fromEntries(sucursales.map(s=>[s.id,s.nombre]));

  const c = {
    teal: '#0e6b5c', mint:'#a9e8cf', navy:'#1c3a52', amber:'#d99a2b', red:'#c14634', line:'rgba(16,32,31,0.12)'
  };

  document.getElementById('btnExportPdf').addEventListener('click', () => frToast('info', 'Generando reporte en PDF… (simulado)'));
  document.getElementById('btnExportExcel').addEventListener('click', () => frToast('info', 'Exportando datos a Excel… (simulado)'));
  document.getElementById('btnPrint').addEventListener('click', () => frToast('info', 'Enviando reporte a impresión… (simulado)'));

  /* Ventas mensuales (12 meses) */
  const labels12 = []; const data12 = [];
  for(let i = 11; i >= 0; i--){
    const d = new Date(); d.setMonth(d.getMonth() - i);
    labels12.push(d.toLocaleDateString('es-PE', { month:'short', year:'2-digit' }));
    const total = ventas.filter(v => { const vd = new Date(v.fecha); return vd.getMonth()===d.getMonth() && vd.getFullYear()===d.getFullYear(); }).reduce((a,v)=>a+v.total,0);
    data12.push(Number(total.toFixed(2)));
  }
  new Chart(document.getElementById('chartVentasMensual'), {
    type: 'bar',
    data: { labels: labels12, datasets: [{ data: data12, backgroundColor: c.teal, borderRadius: 5, maxBarThickness: 28 }] },
    options: { plugins:{legend:{display:false}}, scales:{ x:{grid:{display:false}}, y:{grid:{color:c.line}} } }
  });

  /* Top medicamentos vendidos */
  const ventasPorMed = {};
  ventas.forEach(v => v.items.forEach(it => { ventasPorMed[it.medicamentoId] = (ventasPorMed[it.medicamentoId]||0) + it.cantidad; }));
  const topMeds = Object.entries(ventasPorMed).sort((a,b)=>b[1]-a[1]).slice(0,7);
  new Chart(document.getElementById('chartTopMeds'), {
    type: 'bar',
    data: {
      labels: topMeds.map(([id]) => (medMap[id]?.nombre || '—').slice(0,18)),
      datasets: [{ data: topMeds.map(([,q])=>q), backgroundColor: c.navy, borderRadius: 5 }]
    },
    options: { indexAxis: 'y', plugins:{legend:{display:false}}, scales:{ x:{grid:{color:c.line}}, y:{grid:{display:false}} } }
  });

  /* Inventario por sucursal */
  new Chart(document.getElementById('chartInvSucursal'), {
    type: 'doughnut',
    data: {
      labels: sucursales.map(s=>s.nombre.replace('FarmaRed ','')),
      datasets: [{ data: sucursales.map(s => inventario.filter(i=>i.sucursalId===s.id).reduce((a,i)=>a+i.cantidad,0)), backgroundColor: [c.teal,c.navy,c.amber,c.mint,c.red,'#7a8f8b','#a4785a','#5c7fa6'] }]
    },
    options: { plugins:{ legend:{ position:'bottom', labels:{ boxWidth:8, font:{ size:10 } } } }, cutout:'55%' }
  });

  /* Stock crítico por categoría */
  const criticoPorCat = {};
  inventario.filter(i => i.cantidad <= i.stockMinimo).forEach(i => {
    const med = medMap[i.medicamentoId]; if(!med) return;
    const catName = catMap[med.categoriaId] || 'Otros';
    criticoPorCat[catName] = (criticoPorCat[catName]||0) + 1;
  });
  const critEntries = Object.entries(criticoPorCat).sort((a,b)=>b[1]-a[1]).slice(0,6);
  new Chart(document.getElementById('chartCriticoCat'), {
    type: 'bar',
    data: { labels: critEntries.map(e=>e[0]), datasets:[{ data: critEntries.map(e=>e[1]), backgroundColor: c.red, borderRadius: 5, maxBarThickness: 30 }] },
    options: { plugins:{legend:{display:false}}, scales:{ x:{grid:{display:false}, ticks:{font:{size:10}}}, y:{grid:{color:c.line}} } }
  });

  /* Tabla productos por vencer */
  const porVencer = inventario.filter(i => { const d = frDaysUntil(i.vencimiento); return d <= 90 && d >= 0; })
    .sort((a,b) => frDaysUntil(a.vencimiento) - frDaysUntil(b.vencimiento)).slice(0, 12);
  document.getElementById('tblVencer').innerHTML = porVencer.length ? porVencer.map(i => {
    const dias = frDaysUntil(i.vencimiento);
    const badge = dias <= 30 ? 'crit' : 'warn';
    return `<tr>
      <td>${medMap[i.medicamentoId]?.nombre || '—'}</td>
      <td>${sucMap[i.sucursalId] || '—'}</td>
      <td class="mono">${i.lote}</td>
      <td class="mono">${frDate(i.vencimiento)}</td>
      <td><span class="badge-fr ${badge}">${dias} días</span></td>
      <td class="mono">${i.cantidad}</td>
    </tr>`;
  }).join('') : `<tr><td colspan="6"><div class="empty-state"><i class="fa-solid fa-circle-check"></i><div>Nada por vencer en los próximos 90 días.</div></div></td></tr>`;

  /* Comparación por sucursal (ventas) */
  const maxV = Math.max(1, ...sucursales.map(s => ventas.filter(v=>v.sucursalId===s.id).reduce((a,v)=>a+v.total,0)));
  document.getElementById('branchCompareBars').innerHTML = sucursales.map(s => {
    const total = ventas.filter(v=>v.sucursalId===s.id).reduce((a,v)=>a+v.total,0);
    const pct = Math.round((total/maxV)*100);
    return `<div class="branch-bar-row">
      <div class="bl">${s.nombre.replace('FarmaRed ','')}</div>
      <div class="progress-fr flex-grow-1"><span style="width:${pct}%"></span></div>
      <div class="bv font-mono" style="width:90px;">${frCurrency(total)}</div>
    </div>`;
  }).join('');
}
