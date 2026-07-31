/* components/modal.js
   Modal de formulario genérico y reutilizable. Cada módulo CRUD pasa
   una lista de "fields" y este componente arma el HTML, valida y
   devuelve los valores mediante un callback onSave. Un único modal
   en el DOM (#frFormModal) se reutiliza para toda la app. */

function ensureFormModalMounted(){
  if(document.getElementById('frFormModal')) return;
  const div = document.createElement('div');
  div.innerHTML = `
    <div class="modal fade" id="frFormModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content fr-modal">
          <div class="modal-header">
            <h5 class="modal-title" id="frFormModalTitle">Registro</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="frFormModalForm" class="row g-3"></form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-fr ghost" data-bs-dismiss="modal">Cancelar</button>
            <button type="button" class="btn-fr primary" id="frFormModalSave"><i class="fa-solid fa-floppy-disk"></i> Guardar</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(div.firstElementChild);
}

/**
 * Abre el modal de formulario.
 * @param {Object} opts
 * @param {string} opts.title
 * @param {Array}  opts.fields  [{name,label,type('text'|'number'|'select'|'date'|'textarea'),options,required,col,value}]
 * @param {Object} opts.values  valores iniciales (edición)
 * @param {Function} opts.onSave  recibe (data) -> puede devolver false para impedir el cierre
 */
function openFormModal({ title, fields, values = {}, onSave }){
  ensureFormModalMounted();
  document.getElementById('frFormModalTitle').textContent = title;
  const form = document.getElementById('frFormModalForm');

  form.innerHTML = fields.map(f => {
    const val = values[f.name] ?? f.value ?? '';
    const col = f.col || 6;
    const req = f.required ? 'required' : '';
    let control = '';
    if(f.type === 'select'){
      control = `<select class="input-fr w-100" name="${f.name}" ${req}>
        ${(f.options||[]).map(o => {
          const ov = typeof o === 'object' ? o.value : o;
          const ol = typeof o === 'object' ? o.label : o;
          return `<option value="${ov}" ${String(ov)===String(val)?'selected':''}>${ol}</option>`;
        }).join('')}
      </select>`;
    } else if(f.type === 'textarea'){
      control = `<textarea class="input-fr w-100" name="${f.name}" rows="3" ${req}>${val}</textarea>`;
    } else {
      control = `<input class="input-fr w-100" type="${f.type||'text'}" name="${f.name}" value="${val}" ${req} ${f.step?`step="${f.step}"`:''} ${f.min!==undefined?`min="${f.min}"`:''}>`;
    }
    return `<div class="col-${col}">
      <label class="field-label">${f.label}${f.required?' *':''}</label>
      ${control}
    </div>`;
  }).join('');

  const modalEl = document.getElementById('frFormModal');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  const saveBtn = document.getElementById('frFormModalSave');

  const handler = () => {
    if(!form.reportValidity()) return;
    const fd = new FormData(form);
    const data = {};
    fields.forEach(f => { data[f.name] = fd.get(f.name); });
    const result = onSave(data);
    if(result !== false){ modal.hide(); }
  };

  saveBtn.replaceWith(saveBtn.cloneNode(true)); // limpia listeners previos
  document.getElementById('frFormModalSave').addEventListener('click', handler);

  modal.show();
}

/** Confirmación de borrado estandarizada (SweetAlert2 con fallback a confirm nativo). */
function confirmDelete(msg = '¿Deseas eliminar este registro? Esta acción no se puede deshacer.'){
  return new Promise((resolve) => {
    if(window.Swal){
      Swal.fire({
        title: 'Confirmar eliminación',
        text: msg,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#c14634',
        cancelButtonColor: '#4a5c5a',
      }).then(r => resolve(r.isConfirmed));
    } else {
      resolve(window.confirm(msg));
    }
  });
}
