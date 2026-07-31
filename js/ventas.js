/* js/ventas.js */

function initVentas(){
  const medicamentos = FR_DB.get('medicamentos');
  const clientes = FR_DB.get('clientes');
  const sucursales = FR_DB.get('sucursales');
  const session = FR_DB.getSession();
  const sucursalActualId = sucursales[0]?.id || 1;

  let cart = []; // { medicamentoId, nombre, precio, cantidad, stock }

  const selCliente = document.getElementById('posCliente');
  clientes.forEach(c => selCliente.insertAdjacentHTML('beforeend', `<option value="${c.id}">${c.nombre}</option>`));

  /* ---------- Búsqueda de productos ---------- */
  const posSearch = document.getElementById('posSearch');
  function renderResults(q){
    const list = q ? medicamentos.filter(m => m.estado==='activo' && (m.nombre.toLowerCase().includes(q.toLowerCase()) || m.codigo.toLowerCase().includes(q.toLowerCase()))) : medicamentos.filter(m=>m.estado==='activo').slice(0,25);
    const el = document.getElementById('posResults');
    if(!list.length){ el.innerHTML = `<div class="empty-state"><i class="fa-solid fa-magnifying-glass"></i><div>Sin resultados.</div></div>`; return; }
    el.innerHTML = list.slice(0,30).map(m => `
      <div class="prod-pick" data-id="${m.id}">
        <div>
          <div class="pp-name">${m.nombre}</div>
          <div class="pp-meta">${m.codigo} · Stock ${m.stock}</div>
        </div>
        <div class="text-end">
          <div class="font-mono" style="font-weight:700;">${frCurrency(m.precio)}</div>
          <span class="btn-fr sm outline mt-1"><i class="fa-solid fa-plus"></i></span>
        </div>
      </div>
    `).join('');
    el.querySelectorAll('.prod-pick').forEach(p => p.addEventListener('click', () => addToCart(Number(p.dataset.id))));
  }
  posSearch.addEventListener('input', () => renderResults(posSearch.value.trim()));
  renderResults('');

  function addToCart(medId){
    const med = medicamentos.find(m => m.id === medId);
    if(!med) return;
    if(med.stock <= 0){ frToast('warning', 'Este medicamento no tiene stock disponible.'); return; }
    const existing = cart.find(c => c.medicamentoId === medId);
    if(existing){
      if(existing.cantidad + 1 > med.stock){ frToast('warning', 'No hay más stock disponible.'); return; }
      existing.cantidad++;
    } else {
      cart.push({ medicamentoId: med.id, nombre: med.nombre, precio: med.precio, cantidad: 1, stock: med.stock });
    }
    renderCart();
    frToast('success', `${med.nombre} agregado al carrito.`);
  }

  function renderCart(){
    const el = document.getElementById('cartList');
    document.getElementById('cartCount').textContent = `${cart.length} ítem${cart.length===1?'':'s'}`;
    if(!cart.length){
      el.innerHTML = `<div class="empty-state" id="cartEmpty"><i class="fa-solid fa-cart-shopping"></i><div>El carrito está vacío.</div></div>`;
    } else {
      el.innerHTML = cart.map((c,i) => `
        <div class="cart-row">
          <div class="cr-name">${c.nombre}<div class="pp-meta">${frCurrency(c.precio)} c/u</div></div>
          <input type="number" min="1" max="${c.stock}" value="${c.cantidad}" class="input-fr cr-qty" data-i="${i}">
          <div class="font-mono" style="width:70px;text-align:right;">${frCurrency(c.precio*c.cantidad)}</div>
          <button class="icon-action danger" data-rm="${i}"><i class="fa-solid fa-xmark"></i></button>
        </div>
      `).join('');
      el.querySelectorAll('[data-i]').forEach(inp => inp.addEventListener('change', () => {
        const i = Number(inp.dataset.i);
        let v = Math.max(1, Math.min(Number(inp.value)||1, cart[i].stock));
        cart[i].cantidad = v;
        renderCart();
      }));
      el.querySelectorAll('[data-rm]').forEach(btn => btn.addEventListener('click', () => {
        cart.splice(Number(btn.dataset.rm), 1);
        renderCart();
      }));
    }
    const total = cart.reduce((a,c)=>a+c.precio*c.cantidad, 0);
    document.getElementById('posSubtotal').textContent = frCurrency(total);
    document.getElementById('posTotal').textContent = frCurrency(total);
  }

  document.getElementById('btnCobrar').addEventListener('click', () => {
    if(!cart.length){ frToast('warning', 'Agrega al menos un producto al carrito.'); return; }
    const total = cart.reduce((a,c)=>a+c.precio*c.cantidad, 0);
    const ventas = FR_DB.get('ventas');
    const venta = {
      id: FR_DB.nextId(ventas),
      numero: 'V-' + String(2026000 + ventas.length + 1),
      clienteId: selCliente.value ? Number(selCliente.value) : null,
      sucursalId: sucursalActualId,
      items: cart.map(c => ({ medicamentoId: c.medicamentoId, nombre: c.nombre, cantidad: c.cantidad, precio: c.precio })),
      total: Number(total.toFixed(2)),
      metodoPago: document.getElementById('posMetodo').value,
      fecha: new Date().toISOString(),
    };
    ventas.push(venta);
    FR_DB.set('ventas', ventas);

    // Descontar stock (simulado)
    const meds = FR_DB.get('medicamentos');
    cart.forEach(c => {
      const m = meds.find(x => x.id === c.medicamentoId);
      if(m){ m.stock = Math.max(0, m.stock - c.cantidad); if(m.stock===0) m.estado='agotado'; }
    });
    FR_DB.set('medicamentos', meds);

    frToast('success', `Venta ${venta.numero} generada por ${frCurrency(total)}.`);
    cart = [];
    renderCart();
    tableMod.render();
    openTicket(venta);
  });

  function openTicket(venta){
    const cliente = clientes.find(c => c.id === venta.clienteId);
    const suc = sucursales.find(s => s.id === venta.sucursalId);
    document.getElementById('ticketContent').innerHTML = `
      <div style="text-align:center;font-weight:700;">FARMARED ERP</div>
      <div style="text-align:center;font-size:10.5px;">${suc?.nombre || ''}</div>
      <hr>
      <div class="t-row"><span>N° Venta</span><span>${venta.numero}</span></div>
      <div class="t-row"><span>Fecha</span><span>${frDate(venta.fecha)}</span></div>
      <div class="t-row"><span>Cliente</span><span>${cliente ? cliente.nombre.split(' ').slice(0,2).join(' ') : 'Genérico'}</span></div>
      <div class="t-row"><span>Pago</span><span>${venta.metodoPago}</span></div>
      <hr>
      ${venta.items.map(it => `
        <div class="t-row"><span>${it.cantidad}x ${it.nombre.slice(0,20)}</span><span>${frCurrency(it.precio*it.cantidad)}</span></div>
      `).join('')}
      <hr>
      <div class="t-row" style="font-weight:700;font-size:14px;"><span>TOTAL</span><span>${frCurrency(venta.total)}</span></div>
      <div style="text-align:center;margin-top:10px;font-size:10px;">¡Gracias por su compra!</div>
    `;
    bootstrap.Modal.getOrCreateInstance(document.getElementById('ticketModal')).show();
  }

  /* ---------- Tabla de ventas recientes ---------- */
  const sucMap = Object.fromEntries(sucursales.map(s=>[s.id,s.nombre]));
  const cliMap = Object.fromEntries(clientes.map(c=>[c.id,c.nombre]));
  const tableMod = createCrudModule({
    storageKey: 'ventas',
    title: 'Venta',
    tbodyId: 'tbody', pagerId: 'pager', countId: 'recordCount',
    addBtnId: null, searchId: null,
    searchKeys: ['numero'],
    perPage: 8,
    columns: [
      { key: 'numero', label: 'N° Venta', mono: true },
      { key: 'clienteId', label: 'Cliente', render: r => r.clienteId ? (cliMap[r.clienteId] || '—') : 'Genérico' },
      { key: 'sucursalId', label: 'Sucursal', render: r => sucMap[r.sucursalId] || '—' },
      { key: 'metodoPago', label: 'Método' },
      { key: 'fecha', label: 'Fecha', render: r => frDate(r.fecha) },
      { key: 'total', label: 'Total', mono: true, render: r => frCurrency(r.total) },
    ],
    fields: [],
  });
  // Override para permitir reimprimir ticket desde la tabla en vez de editar
  const originalRender = tableMod.render;
  tableMod.render = function(){
    originalRender();
    const tbody = document.getElementById('tbody');
    tbody.querySelectorAll('tr').forEach(tr => {
      const editBtn = tr.querySelector('[data-act="edit"]');
      const delBtn = tr.querySelector('[data-act="del"]');
      if(editBtn){
        const id = Number(editBtn.dataset.id);
        editBtn.innerHTML = '<i class="fa-solid fa-receipt"></i>';
        editBtn.title = 'Ver ticket';
        editBtn.replaceWith(editBtn.cloneNode(true));
        tr.querySelector('[data-act="edit"]').addEventListener('click', () => {
          const venta = FR_DB.get('ventas').find(v => v.id === id);
          if(venta) openTicket(venta);
        });
      }
      if(delBtn) delBtn.closest('td').style.display = 'none' || delBtn.style.display; // se mantiene eliminar disponible
    });
  };

  renderCart();
  tableMod.render();
}
