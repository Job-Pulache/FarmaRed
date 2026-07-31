/* components/sidebar.js
   Inyecta el sidebar en #sidebarMount y marca el enlace activo según
   la página actual. Un solo lugar para mantener la navegación. */

const FR_NAV = [
  { group: 'General', items: [
    { href: 'dashboard.html', icon: 'fa-gauge-high', label: 'Dashboard' },
  ]},
  { group: 'Catálogo', items: [
    { href: 'medicamentos.html', icon: 'fa-pills', label: 'Medicamentos' },
    { href: 'categorias.html', icon: 'fa-tags', label: 'Categorías' },
    { href: 'laboratorios.html', icon: 'fa-flask', label: 'Laboratorios' },
  ]},
  { group: 'Operaciones', items: [
    { href: 'inventario.html', icon: 'fa-boxes-stacked', label: 'Inventario' },
    { href: 'compras.html', icon: 'fa-cart-arrow-down', label: 'Compras' },
    { href: 'ventas.html', icon: 'fa-cash-register', label: 'Ventas' },
    { href: 'transferencias.html', icon: 'fa-truck-arrow-right', label: 'Transferencias' },
  ]},
  { group: 'Personas', items: [
    { href: 'clientes.html', icon: 'fa-user-group', label: 'Clientes' },
    { href: 'proveedores.html', icon: 'fa-truck-field', label: 'Proveedores' },
  ]},
  { group: 'Clínico', items: [
    { href: 'recetas.html', icon: 'fa-file-medical', label: 'Recetas' },
    { href: 'reservas.html', icon: 'fa-calendar-check', label: 'Reservas' },
  ]},
  { group: 'Análisis', items: [
    { href: 'reportes.html', icon: 'fa-chart-column', label: 'Reportes' },
    { href: 'configuracion.html', icon: 'fa-gear', label: 'Configuración' },
  ]},
];

function renderSidebar(activePage){
  const mount = document.getElementById('sidebarMount');
  if(!mount) return;

  const groupsHtml = FR_NAV.map(g => `
    <div class="nav-group-label">${g.group}</div>
    ${g.items.map(it => `
      <a href="${it.href}" class="${activePage === it.href ? 'active' : ''}" title="${it.label}">
        <i class="fa-solid ${it.icon}"></i><span>${it.label}</span>
      </a>
    `).join('')}
  `).join('');

  mount.innerHTML = `
    <aside class="fr-sidebar">
      <div class="brand">
        <div class="brand-mark">FR</div>
        <div class="brand-text">
          <b>FarmaRed</b>
          <span>ERP Farmacéutico</span>
        </div>
      </div>
      <nav class="fr-nav">${groupsHtml}</nav>
      <div class="sidebar-foot">
        <button class="collapse-btn" id="btnCollapseSidebar" type="button">
          <i class="fa-solid fa-angles-left"></i>
          <span class="collapse-label">Contraer menú</span>
        </button>
      </div>
    </aside>
  `;

  const btn = document.getElementById('btnCollapseSidebar');
  const collapsed = localStorage.getItem('fr_sidebar_collapsed') === '1';
  if(collapsed){ document.body.classList.add('sidebar-collapsed'); }
  updateCollapseIcon();

  btn.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-collapsed');
    localStorage.setItem('fr_sidebar_collapsed', document.body.classList.contains('sidebar-collapsed') ? '1':'0');
    updateCollapseIcon();
  });

  function updateCollapseIcon(){
    const isCollapsed = document.body.classList.contains('sidebar-collapsed');
    btn.querySelector('i').className = 'fa-solid ' + (isCollapsed ? 'fa-angles-right' : 'fa-angles-left');
    const lbl = btn.querySelector('.collapse-label');
    if(lbl) lbl.style.display = isCollapsed ? 'none' : 'inline';
  }
}
