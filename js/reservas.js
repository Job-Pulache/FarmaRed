/* js/reservas.js — módulo Reservas construido sobre el motor CRUD genérico (utils.js) */

const reservasModule = createCrudModule({
  storageKey: 'reservas',
  title: 'Reserva',
  tbodyId: 'tbody',
  pagerId: 'pager',
  countId: 'recordCount',
  addBtnId: 'btnAdd',
  searchId: 'searchBox',
  searchKeys: ['cliente','medicamento'],
  perPage: 8,
  columns: [
    { key:'cliente', label:'Cliente' },
    { key:'medicamento', label:'Medicamento' },
    { key:'cantidad', label:'Cantidad', mono:true },
    { key:'estado', label:'Estado', render: r => { const m={'Confirmada':'ok','Pendiente':'warn','Cancelada':'crit'}; return `<span class="badge-fr ${m[r.estado]||'neutral'}"><span class="dot"></span>${r.estado}</span>`; } },
    { key:'fecha', label:'Fecha', render: r => frDate(r.fecha) },
  ],
  fields: [
    { name:'cliente', label:'Cliente', required:true, col:12 },
    { name:'medicamento', label:'Medicamento', required:true, col:12 },
    { name:'cantidad', label:'Cantidad', type:'number', min:1, required:true, col:6 },
    { name:'estado', label:'Estado', type:'select', options:['Pendiente','Confirmada','Cancelada'], col:6 },
    { name:'fecha', label:'Fecha de recojo', type:'date', col:12 },
  ],
});

function initReservasModule(){
  reservasModule.bindToolbar();
  reservasModule.render();
}
