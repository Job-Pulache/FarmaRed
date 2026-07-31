/* components/navbar.js
   Inyecta el topbar en #navbarMount: breadcrumbs, búsqueda global,
   notificaciones, dark mode y chip de usuario con logout simulado. */

function renderNavbar(crumb){
  const mount = document.getElementById('navbarMount');
  if(!mount) return;

  const session = FR_DB.getSession();
  const initials = (session?.nombre || 'AD').split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();

  mount.innerHTML = `
    <header class="fr-topbar">
      <div class="d-flex align-items-center gap-3" style="min-width:0;">
        <div class="search-wrap d-none d-md-block">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" class="global-search" id="globalSearch" placeholder="Buscar medicamento, cliente, N° de venta…">
        </div>
      </div>
      <div class="topbar-actions">
        <button class="icon-btn" id="btnDarkMode" title="Cambiar tema" type="button"><i class="fa-solid fa-circle-half-stroke"></i></button>
        <button class="icon-btn" id="btnNotif" title="Notificaciones" type="button">
          <i class="fa-regular fa-bell"></i><span class="dot" id="notifDot"></span>
        </button>
        <div class="user-chip dropdown">
          <div class="avatar">${initials}</div>
          <div class="who d-none d-sm-block">
            <b>${session?.nombre || 'Administrador'}</b>
            <span>${session?.rol || 'admin'} · ${session?.sucursal || 'Sede Central'}</span>
          </div>
          <i class="fa-solid fa-chevron-down" style="font-size:10px;color:var(--ink-soft)"></i>
        </div>
      </div>
    </header>
  `;

  document.getElementById('btnDarkMode').addEventListener('click', toggleDarkMode);
  document.getElementById('btnNotif').addEventListener('click', showNotifPanel);
  document.getElementById('globalSearch')?.addEventListener('keydown', (e) => {
    if(e.key === 'Enter' && e.target.value.trim()){
      frToast('info', `Buscando "${e.target.value.trim()}"… (demostración)`);
    }
  });

  document.querySelector('.user-chip').addEventListener('click', () => {
    if(window.Swal){
      Swal.fire({
        title: 'Cerrar sesión',
        text: '¿Deseas cerrar la sesión actual de FarmaRed ERP?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Cerrar sesión',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#0e6b5c',
      }).then(r => { if(r.isConfirmed){ FR_DB.clearSession(); window.location.href = 'login.html'; } });
    }
  });

  applyStoredTheme();
}

function toggleDarkMode(){
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('fr_dark_mode', document.body.classList.contains('dark-mode') ? '1' : '0');
}
function applyStoredTheme(){
  if(localStorage.getItem('fr_dark_mode') === '1'){ document.body.classList.add('dark-mode'); }
}

function showNotifPanel(){
  document.getElementById('notifDot')?.style.setProperty('display','none');
  const items = [
    ['warn','12 medicamentos con stock crítico'],
    ['crit','5 lotes vencen en menos de 30 días'],
    ['info','3 transferencias pendientes de recepción'],
  ];
  if(window.Swal){
    Swal.fire({
      title: 'Notificaciones',
      html: `<div style="text-align:left">${items.map(i=>`<div style="padding:8px 0;border-bottom:1px dashed #ddd;font-size:13px;">${i[1]}</div>`).join('')}</div>`,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#0e6b5c',
    });
  }
}
