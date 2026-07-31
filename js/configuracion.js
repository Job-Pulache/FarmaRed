/* js/configuracion.js */

function initConfiguracion(){
  const dark = document.getElementById('switchDark');
  const collapsed = document.getElementById('switchCollapsed');
  dark.checked = localStorage.getItem('fr_dark_mode') === '1';
  collapsed.checked = localStorage.getItem('fr_sidebar_collapsed') === '1';

  dark.addEventListener('change', () => {
    document.body.classList.toggle('dark-mode', dark.checked);
    localStorage.setItem('fr_dark_mode', dark.checked ? '1' : '0');
    frToast('success', `Modo oscuro ${dark.checked ? 'activado' : 'desactivado'}.`);
  });
  collapsed.addEventListener('change', () => {
    localStorage.setItem('fr_sidebar_collapsed', collapsed.checked ? '1' : '0');
    document.body.classList.toggle('sidebar-collapsed', collapsed.checked);
    frToast('success', 'Preferencia de menú guardada.');
  });

  document.getElementById('btnSaveOrg').addEventListener('click', () => frToast('success', 'Datos de la organización actualizados.'));
  document.getElementById('btnAddUser').addEventListener('click', () => frToast('info', 'Alta de usuarios disponible en el plan Enterprise. (simulado)'));

  document.getElementById('btnResetDemo').addEventListener('click', async () => {
    const ok = await confirmDelete('Esto borrará todos los datos simulados guardados en este navegador y generará un nuevo set de datos ficticios. ¿Continuar?');
    if(!ok) return;
    Object.keys(localStorage).filter(k => k.startsWith('farmared_')).forEach(k => localStorage.removeItem(k));
    frToast('success', 'Datos reiniciados. Recargando…');
    setTimeout(() => window.location.href = 'dashboard.html', 900);
  });
}
