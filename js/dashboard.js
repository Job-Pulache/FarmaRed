/* js/dashboard.js */

function initDashboard(){
  const sucursales = FR_DB.get('sucursales');
  const medicamentos = FR_DB.get('medicamentos');
  const ventas = FR_DB.get('ventas');
  const inventario = FR_DB.get('inventario');
  const transferencias = FR_DB.get('transferencias');
  const clientes = FR_DB.get('clientes');
  const categorias = FR_DB.get('categorias');

  const sel = document.getElementById('filterSucursal');
  sucursales.forEach(s => sel.insertAdjacentHTML('beforeend', `<option value="${s.id}">${s.nombre}</option>`));
  sel.addEventListener('change', renderAll);
  document.getElementById('btnExportDash').addEventListener('click', () => frToast('info', 'Generando exportación PDF del dashboard… (simulado)'));

  let chartVentas, chartCategorias, chartStockEstado;

  function renderAll(){
    const sucId = sel.value ? Number(sel.value) : null;
    const ventasF = sucId ? ventas.filter(v => v.sucursalId === sucId) : ventas;
    const invF = sucId ? inventario.filter(i => i.sucursalId === sucId) : inventario;
    const transfF = sucId ? transferencias.filter(t => t.origenId === sucId || t.destinoId === sucId) : transferencias;

    renderKpis(ventasF, invF, transfF, medicamentos, clientes);
    renderVentas14(ventasF);
    renderCategorias(ventasF, medicamentos, categorias);
    renderBranchBars(sucId ? sucursales.filter(s=>s.id===sucId) : sucursales, inventario);
    renderStockEstado(invF);
    renderAlerts(invF, medicamentos, sucursales, transfF);
    renderActivity(ventasF, transfF, sucursales);
  }

  function renderKpis(ventasF, invF, transfF, medicamentos, clientes){
    const today = new Date().toDateString();
    const ventasHoy = ventasF.filter(v => new Date(v.fecha).toDateString() === today);
    const ventasMes = ventasF.filter(v => (new Date() - new Date(v.fecha)) < 30*24*60*60*1000);
    const porVencer = invF.filter(i => frDaysUntil(i.vencimiento) <= 60 && frDaysUntil(i.vencimiento) >= 0).length;
    const stockCritico = invF.filter(i => i.cantidad <= i.stockMinimo).length;
    const transfPend = transfF.filter(t => t.estado === 'Pendiente' || t.estado === 'En tránsito').length;
    const unidadesVendidas = ventasMes.reduce((acc,v) => acc + v.items.reduce((a,i)=>a+i.cantidad,0), 0);
    const clientesAtendidos = new Set(ventasMes.map(v => v.clienteId).filter(Boolean)).size;
    const medDisponibles = medicamentos.filter(m => m.estado === 'activo' && m.stock > 0).length;

    const kpis = [
      { label:'Ventas del día', value: frCurrency(ventasHoy.reduce((a,v)=>a+v.total,0)), icon:'fa-sack-dollar', tint:'var(--teal-050)', color:'var(--teal-deep)', delta: `+${ventasHoy.length} tickets`, up:true },
      { label:'Ventas del mes', value: frCurrency(ventasMes.reduce((a,v)=>a+v.total,0)), icon:'fa-chart-line', tint:'var(--navy-050)', color:'var(--navy)', delta: `${ventasMes.length} tickets`, up:true },
      { label:'Productos por vencer (60d)', value: porVencer, icon:'fa-hourglass-half', tint:'var(--amber-050)', color:'#8a5c14', delta: 'Revisar lotes', up:false },
      { label:'Stock crítico', value: stockCritico, icon:'fa-triangle-exclamation', tint:'var(--red-050)', color:'var(--red)', delta: 'Bajo mínimo', up:false },
      { label:'Transferencias pendientes', value: transfPend, icon:'fa-truck-arrow-right', tint:'var(--navy-050)', color:'var(--navy)', delta: 'En proceso', up:true },
      { label:'Unidades vendidas (mes)', value: unidadesVendidas.toLocaleString('es-PE'), icon:'fa-boxes-stacked', tint:'var(--teal-050)', color:'var(--teal-deep)', delta: 'Acumulado', up:true },
      { label:'Clientes atendidos (mes)', value: clientesAtendidos, icon:'fa-user-group', tint:'var(--teal-050)', color:'var(--teal-deep)', delta: `${clientes.length} en cartera`, up:true },
      { label:'Medicamentos disponibles', value: medDisponibles, icon:'fa-pills', tint:'var(--amber-050)', color:'#8a5c14', delta: `${medicamentos.length} SKU totales`, up:true },
    ];

    document.getElementById('kpiGrid').innerHTML = kpis.map(k => `
      <div class="kpi-card" style="--kpi-tint:${k.tint};--kpi-color:${k.color};">
        <div class="kpi-top">
          <div class="kpi-icon"><i class="fa-solid ${k.icon}"></i></div>
        </div>
        <div class="kpi-value">${k.value}</div>
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-delta ${k.up?'up':'down'}"><i class="fa-solid fa-arrow-${k.up?'up':'down'}" style="font-size:9px;"></i> ${k.delta}</div>
      </div>
    `).join('');
  }

  function themeColors(){
    return {
      teal: getComputedStyle(document.body).getPropertyValue('--teal').trim() || '#0e6b5c',
      mint: getComputedStyle(document.body).getPropertyValue('--mint').trim() || '#a9e8cf',
      navy: getComputedStyle(document.body).getPropertyValue('--navy').trim() || '#1c3a52',
      amber: getComputedStyle(document.body).getPropertyValue('--amber').trim() || '#d99a2b',
      red: getComputedStyle(document.body).getPropertyValue('--red').trim() || '#c14634',
      ink: getComputedStyle(document.body).getPropertyValue('--ink').trim() || '#10201f',
      line: getComputedStyle(document.body).getPropertyValue('--line').trim() || '#ddd',
    };
  }

  function renderVentas14(ventasF){
    const c = themeColors();
    const labels = []; const data = [];
    for(let i = 13; i >= 0; i--){
      const d = new Date(); d.setDate(d.getDate() - i);
      labels.push(d.toLocaleDateString('es-PE', { day:'2-digit', month:'2-digit' }));
      const total = ventasF.filter(v => new Date(v.fecha).toDateString() === d.toDateString()).reduce((a,v)=>a+v.total,0);
      data.push(Number(total.toFixed(2)));
    }
    const ctx = document.getElementById('chartVentas14');
    if(chartVentas) chartVentas.destroy();
    chartVentas = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: [{
        label: 'Ventas', data,
        borderColor: c.teal, borderWidth: 2.4, tension: .35,
        pointRadius: 2, pointBackgroundColor: c.teal,
        fill: true, backgroundColor: (ctx2) => {
          const g = ctx2.chart.ctx.createLinearGradient(0,0,0,220);
          g.addColorStop(0, 'rgba(14,107,92,0.28)'); g.addColorStop(1, 'rgba(14,107,92,0.02)');
          return g;
        }
      }]},
      options: { plugins:{legend:{display:false}}, scales:{ x:{grid:{display:false}}, y:{grid:{color:c.line}} } }
    });
  }

  function renderCategorias(ventasF, medicamentos, categorias){
    const c = themeColors();
    const medMap = Object.fromEntries(medicamentos.map(m=>[m.id,m]));
    const totals = {};
    ventasF.forEach(v => v.items.forEach(it => {
      const med = medMap[it.medicamentoId]; if(!med) return;
      const cat = categorias.find(cc=>cc.id===med.categoriaId);
      const key = cat ? cat.nombre : 'Otros';
      totals[key] = (totals[key]||0) + it.cantidad*it.precio;
    }));
    const entries = Object.entries(totals).sort((a,b)=>b[1]-a[1]).slice(0,6);
    const palette = [c.teal, c.navy, c.amber, c.mint, c.red, '#7a8f8b'];
    const ctx = document.getElementById('chartCategorias');
    if(chartCategorias) chartCategorias.destroy();
    chartCategorias = new Chart(ctx, {
      type: 'doughnut',
      data: { labels: entries.map(e=>e[0]), datasets:[{ data: entries.map(e=>Number(e[1].toFixed(2))), backgroundColor: palette, borderWidth: 2, borderColor: getComputedStyle(document.body).getPropertyValue('--paper-raised') }] },
      options: { plugins:{ legend:{ position:'bottom', labels:{ boxWidth:9, font:{ family:'Manrope', size:11 } } } }, cutout:'62%' }
    });
  }

  function renderBranchBars(sucursalesF, inventario){
    const max = Math.max(1, ...sucursalesF.map(s => inventario.filter(i=>i.sucursalId===s.id).reduce((a,i)=>a+i.cantidad,0)));
    document.getElementById('branchStockBars').innerHTML = sucursalesF.map(s => {
      const total = inventario.filter(i=>i.sucursalId===s.id).reduce((a,i)=>a+i.cantidad,0);
      const pct = Math.round((total/max)*100);
      return `<div class="branch-bar-row">
        <div class="bl">${s.nombre.replace('FarmaRed ','')}</div>
        <div class="progress-fr flex-grow-1"><span style="width:${pct}%"></span></div>
        <div class="bv">${total}</div>
      </div>`;
    }).join('');
  }

  function renderStockEstado(invF){
    const c = themeColors();
    const disp = invF.filter(i => i.cantidad > i.stockMinimo && frDaysUntil(i.vencimiento) > 60).length;
    const bajo = invF.filter(i => i.cantidad <= i.stockMinimo).length;
    const vence = invF.filter(i => frDaysUntil(i.vencimiento) <= 60).length;
    const ctx = document.getElementById('chartStockEstado');
    if(chartStockEstado) chartStockEstado.destroy();
    chartStockEstado = new Chart(ctx, {
      type: 'bar',
      data: { labels:['Disponible','Stock bajo','Por vencer'], datasets:[{ data:[disp,bajo,vence], backgroundColor:[c.teal, c.amber, c.red], borderRadius:6, maxBarThickness: 46 }] },
      options: { plugins:{legend:{display:false}}, scales:{ x:{grid:{display:false}}, y:{grid:{color:c.line}, beginAtZero:true} } }
    });
  }

  function renderAlerts(invF, medicamentos, sucursales, transfF){
    const medMap = Object.fromEntries(medicamentos.map(m=>[m.id,m]));
    const sucMap = Object.fromEntries(sucursales.map(s=>[s.id,s]));
    const alerts = [];
    invF.filter(i => i.cantidad <= i.stockMinimo).slice(0,4).forEach(i => {
      alerts.push({ type:'warn', icon:'fa-battery-quarter', title:`Stock bajo — ${medMap[i.medicamentoId]?.nombre || 'Medicamento'}`, sub:`${sucMap[i.sucursalId]?.nombre} · quedan ${i.cantidad} unid.` });
    });
    invF.filter(i => frDaysUntil(i.vencimiento) <= 30 && frDaysUntil(i.vencimiento) >= 0).slice(0,3).forEach(i => {
      alerts.push({ type:'crit', icon:'fa-hourglass-end', title:`Vence pronto — ${medMap[i.medicamentoId]?.nombre || 'Medicamento'}`, sub:`Lote ${i.lote} · en ${frDaysUntil(i.vencimiento)} días` });
    });
    transfF.filter(t => t.estado === 'Pendiente').slice(0,2).forEach(t => {
      alerts.push({ type:'info', icon:'fa-truck', title:`Transferencia pendiente`, sub:`${sucMap[t.origenId]?.nombre} → ${sucMap[t.destinoId]?.nombre}` });
    });

    document.getElementById('alertCount').textContent = alerts.length;
    const colorMap = { warn:['var(--amber-050)','#8a5c14'], crit:['var(--red-050)','var(--red)'], info:['var(--navy-050)','var(--navy)'] };
    document.getElementById('alertsList').innerHTML = alerts.length ? alerts.map(a => `
      <div class="alert-item">
        <div class="ai-ic" style="background:${colorMap[a.type][0]};color:${colorMap[a.type][1]};"><i class="fa-solid ${a.icon}"></i></div>
        <div class="ai-tx"><b>${a.title}</b><span>${a.sub}</span></div>
      </div>
    `).join('') : `<div class="empty-state"><i class="fa-solid fa-circle-check"></i><div>Sin alertas activas.</div></div>`;
  }

  function renderActivity(ventasF, transfF, sucursales){
    const sucMap = Object.fromEntries(sucursales.map(s=>[s.id,s]));
    const items = [];
    ventasF.slice().sort((a,b)=>new Date(b.fecha)-new Date(a.fecha)).slice(0,5).forEach(v => {
      items.push({ dot:'var(--teal)', html:`Venta <b>${v.numero}</b> por ${frCurrency(v.total)} en ${sucMap[v.sucursalId]?.nombre || ''}`, time: v.fecha });
    });
    transfF.slice().sort((a,b)=>new Date(b.fecha)-new Date(a.fecha)).slice(0,4).forEach(t => {
      items.push({ dot:'var(--navy)', html:`Transferencia ${t.estado.toLowerCase()} de <b>${t.cantidad}</b> unidades`, time: t.fecha });
    });
    items.sort((a,b)=>new Date(b.time)-new Date(a.time));

    document.getElementById('activityList').innerHTML = items.slice(0,8).map(it => `
      <div class="activity-item">
        <div class="av-dot" style="background:${it.dot}"></div>
        <div class="av-tx flex-grow-1">${it.html}</div>
        <div class="av-time">${frDate(it.time)}</div>
      </div>
    `).join('') || `<div class="empty-state"><i class="fa-solid fa-clock"></i><div>Sin actividad reciente.</div></div>`;
  }

  renderAll();
}
