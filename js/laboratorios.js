/* js/laboratorios.js — módulo Laboratorios construido sobre el motor CRUD genérico (utils.js) */

const laboratoriosModule = createCrudModule({
  storageKey: 'laboratorios',
  title: 'Laboratorio',
  tbodyId: 'tbody',
  pagerId: 'pager',
  countId: 'recordCount',
  addBtnId: 'btnAdd',
  searchId: 'searchBox',
  searchKeys: ['nombre','pais','contacto'],
  perPage: 8,
  columns: [
    { key:'nombre', label:'Laboratorio' },
    { key:'pais', label:'País' },
    { key:'contacto', label:'Contacto', mono:true },
  ],
  fields: [
    { name:'nombre', label:'Nombre del laboratorio', required:true, col:12 },
    { name:'pais', label:'País de origen', required:true, col:6 },
    { name:'contacto', label:'Correo de contacto', col:6 },
  ],
});

function initLaboratoriosModule(){
  laboratoriosModule.bindToolbar();
  laboratoriosModule.render();
}
