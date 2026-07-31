/* js/proveedores.js — módulo Proveedores construido sobre el motor CRUD genérico (utils.js) */

const proveedoresModule = createCrudModule({
  storageKey: 'proveedores',
  title: 'Proveedor',
  tbodyId: 'tbody',
  pagerId: 'pager',
  countId: 'recordCount',
  addBtnId: 'btnAdd',
  searchId: 'searchBox',
  searchKeys: ['nombre','ruc','contacto'],
  perPage: 8,
  columns: [
    { key:'nombre', label:'Proveedor' },
    { key:'ruc', label:'RUC', mono:true },
    { key:'contacto', label:'Contacto' },
    { key:'ciudad', label:'Ciudad' },
    { key:'creado', label:'Registrado', render: r => frDate(r.creado) },
  ],
  fields: [
    { name:'nombre', label:'Razón social', required:true, col:12 },
    { name:'ruc', label:'RUC', required:true, col:6 },
    { name:'ciudad', label:'Ciudad', col:6 },
    { name:'contacto', label:'Persona de contacto', col:6 },
    { name:'telefono', label:'Teléfono', col:6 },
    { name:'email', label:'Correo', col:12 },
  ],
});

function initProveedoresModule(){
  proveedoresModule.bindToolbar();
  proveedoresModule.render();
}
