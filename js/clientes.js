/* js/clientes.js — módulo Clientes construido sobre el motor CRUD genérico (utils.js) */

const clientesModule = createCrudModule({
  storageKey: 'clientes',
  title: 'Cliente',
  tbodyId: 'tbody',
  pagerId: 'pager',
  countId: 'recordCount',
  addBtnId: 'btnAdd',
  searchId: 'searchBox',
  searchKeys: ['nombre','dni','telefono'],
  perPage: 8,
  columns: [
    { key:'nombre', label:'Cliente' },
    { key:'dni', label:'DNI', mono:true },
    { key:'telefono', label:'Teléfono', mono:true },
    { key:'tipo', label:'Tipo', render: r => `<span class="badge-fr ${r.tipo==='frecuente'?'ok':'neutral'}"><span class="dot"></span>${r.tipo}</span>` },
    { key:'creado', label:'Registrado', render: r => frDate(r.creado) },
  ],
  fields: [
    { name:'nombre', label:'Nombre completo', required:true, col:12 },
    { name:'dni', label:'DNI', required:true, col:6 },
    { name:'telefono', label:'Teléfono', col:6 },
    { name:'email', label:'Correo', col:6 },
    { name:'direccion', label:'Dirección', col:6 },
    { name:'tipo', label:'Tipo de cliente', type:'select', options:[{value:'regular',label:'Regular'},{value:'frecuente',label:'Frecuente'}], col:12 },
  ],
});

function initClientesModule(){
  clientesModule.bindToolbar();
  clientesModule.render();
}
