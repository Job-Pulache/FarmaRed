/* js/recetas.js — módulo Recetas construido sobre el motor CRUD genérico (utils.js) */

const recetasModule = createCrudModule({
  storageKey: 'recetas',
  title: 'Receta',
  tbodyId: 'tbody',
  pagerId: 'pager',
  countId: 'recordCount',
  addBtnId: 'btnAdd',
  searchId: 'searchBox',
  searchKeys: ['paciente','medico','medicamento'],
  perPage: 8,
  columns: [
    { key:'paciente', label:'Paciente' },
    { key:'medico', label:'Médico' },
    { key:'medicamento', label:'Medicamento' },
    { key:'estado', label:'Estado', render: r => { const m={'Válida':'ok','Pendiente':'warn','Observada':'crit'}; return `<span class="badge-fr ${m[r.estado]||'neutral'}"><span class="dot"></span>${r.estado}</span>`; } },
    { key:'fecha', label:'Fecha', render: r => frDate(r.fecha) },
  ],
  fields: [
    { name:'paciente', label:'Paciente', required:true, col:6 },
    { name:'medico', label:'Médico tratante', required:true, col:6 },
    { name:'medicamento', label:'Medicamento recetado', required:true, col:12 },
    { name:'estado', label:'Estado', type:'select', options:['Válida','Pendiente','Observada'], col:6 },
    { name:'fecha', label:'Fecha de emisión', type:'date', col:6 },
  ],
});

function initRecetasModule(){
  recetasModule.bindToolbar();
  recetasModule.render();
}
