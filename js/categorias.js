/* js/categorias.js — módulo Categorías construido sobre el motor CRUD genérico (utils.js) */

const categoriasModule = createCrudModule({
  storageKey: 'categorias',
  title: 'Categoría',
  tbodyId: 'tbody',
  pagerId: 'pager',
  countId: 'recordCount',
  addBtnId: 'btnAdd',
  searchId: 'searchBox',
  searchKeys: ['nombre','descripcion'],
  perPage: 8,
  columns: [
    { key:'nombre', label:'Categoría' },
    { key:'descripcion', label:'Descripción' },
  ],
  fields: [
    { name:'nombre', label:'Nombre de la categoría', required:true, col:12 },
    { name:'descripcion', label:'Descripción', type:'textarea', col:12 },
  ],
});

function initCategoriasModule(){
  categoriasModule.bindToolbar();
  categoriasModule.render();
}
