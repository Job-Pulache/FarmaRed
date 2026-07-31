/* data/fakeData.js
   Genera un dataset ficticio pero realista (medicamentos, sucursales,
   proveedores, laboratorios, clientes, compras, ventas, transferencias,
   recetas, reservas, categorías) y lo persiste en LocalStorage la
   primera vez que se abre el sistema. En cargas siguientes se reutiliza
   lo ya guardado, de forma que el CRUD simulado "recuerda" los cambios. */

(function seedDatabase(){
  if(localStorage.getItem('farmared_seeded') === '1') return;

  const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[rnd(0, arr.length - 1)];
  const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString(); };
  const daysFromNow = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); };

  /* ---------------- Sucursales ---------------- */
  const sucursales = [
    { id: 1, nombre: 'FarmaRed Piura Centro', ciudad: 'Piura' },
    { id: 2, nombre: 'FarmaRed Castilla', ciudad: 'Piura' },
    { id: 3, nombre: 'FarmaRed Sullana', ciudad: 'Sullana' },
    { id: 4, nombre: 'FarmaRed Chiclayo Real Plaza', ciudad: 'Chiclayo' },
    { id: 5, nombre: 'FarmaRed Trujillo España', ciudad: 'Trujillo' },
    { id: 6, nombre: 'FarmaRed Lima San Isidro', ciudad: 'Lima' },
    { id: 7, nombre: 'FarmaRed Lima Surco', ciudad: 'Lima' },
    { id: 8, nombre: 'FarmaRed Talara', ciudad: 'Talara' },
  ];

  /* ---------------- Laboratorios ---------------- */
  const laboratorios = [
    { id: 1, nombre: 'Laboratorios Bagó', pais: 'Argentina', contacto: 'ventas@bago.com' },
    { id: 2, nombre: 'Farmindustria', pais: 'Perú', contacto: 'contacto@farmindustria.pe' },
    { id: 3, nombre: 'Genfar', pais: 'Colombia', contacto: 'pedidos@genfar.com' },
    { id: 4, nombre: 'Laboratorios Portugal', pais: 'Perú', contacto: 'info@labportugal.pe' },
    { id: 5, nombre: 'Química Suiza', pais: 'Perú', contacto: 'comercial@quimicasuiza.pe' },
    { id: 6, nombre: 'Roche', pais: 'Suiza', contacto: 'peru@roche.com' },
    { id: 7, nombre: 'Pfizer', pais: 'EE.UU.', contacto: 'peru@pfizer.com' },
    { id: 8, nombre: 'Bayer', pais: 'Alemania', contacto: 'contacto@bayer.pe' },
    { id: 9, nombre: 'Medifarma', pais: 'Perú', contacto: 'ventas@medifarma.pe' },
    { id: 10, nombre: 'Laboratorios Hersil', pais: 'Perú', contacto: 'info@hersil.pe' },
  ];

  /* ---------------- Categorías ---------------- */
  const categorias = [
    { id: 1, nombre: 'Analgésicos', descripcion: 'Alivio del dolor y fiebre', creado: daysAgo(200) },
    { id: 2, nombre: 'Antibióticos', descripcion: 'Tratamiento de infecciones bacterianas', creado: daysAgo(200) },
    { id: 3, nombre: 'Antiinflamatorios', descripcion: 'Reducción de inflamación', creado: daysAgo(200) },
    { id: 4, nombre: 'Antialérgicos', descripcion: 'Control de reacciones alérgicas', creado: daysAgo(200) },
    { id: 5, nombre: 'Gastrointestinales', descripcion: 'Salud digestiva', creado: daysAgo(200) },
    { id: 6, nombre: 'Cardiovasculares', descripcion: 'Presión arterial y corazón', creado: daysAgo(200) },
    { id: 7, nombre: 'Vitaminas y suplementos', descripcion: 'Complementos nutricionales', creado: daysAgo(200) },
    { id: 8, nombre: 'Dermatológicos', descripcion: 'Cuidado de la piel', creado: daysAgo(200) },
    { id: 9, nombre: 'Respiratorios', descripcion: 'Tos, gripe y vías respiratorias', creado: daysAgo(200) },
    { id: 10, nombre: 'Cuidado personal', descripcion: 'Higiene y bienestar general', creado: daysAgo(200) },
  ];

  /* ---------------- Medicamentos (80+) ---------------- */
  const baseMeds = [
    ['Paracetamol', 'Paracetamol', 1, 1], ['Ibuprofeno', 'Ibuprofeno', 3, 1],
    ['Amoxicilina', 'Amoxicilina', 2, 2], ['Azitromicina', 'Azitromicina', 2, 9],
    ['Loratadina', 'Loratadina', 4, 3], ['Cetirizina', 'Cetirizina', 4, 2],
    ['Omeprazol', 'Omeprazol', 5, 1], ['Ranitidina', 'Ranitidina', 5, 4],
    ['Losartán', 'Losartán potásico', 6, 8], ['Enalapril', 'Enalapril', 6, 3],
    ['Atorvastatina', 'Atorvastatina', 6, 7], ['Metformina', 'Metformina', 6, 2],
    ['Complejo B', 'Vitaminas del complejo B', 7, 9], ['Ácido Fólico', 'Ácido fólico', 7, 4],
    ['Vitamina C', 'Ácido ascórbico', 7, 2], ['Sulfato Ferroso', 'Sulfato ferroso', 7, 1],
    ['Clotrimazol', 'Clotrimazol', 8, 3], ['Hidrocortisona', 'Hidrocortisona', 8, 8],
    ['Dexametasona', 'Dexametasona', 3, 1], ['Salbutamol', 'Salbutamol', 9, 6],
    ['Ambroxol', 'Ambroxol', 9, 2], ['Loperamida', 'Loperamida', 5, 4],
    ['Diclofenaco', 'Diclofenaco sódico', 3, 1], ['Naproxeno', 'Naproxeno', 3, 3],
    ['Clindamicina', 'Clindamicina', 2, 6], ['Ciprofloxacino', 'Ciprofloxacino', 2, 8],
    ['Metronidazol', 'Metronidazol', 2, 9], ['Fluconazol', 'Fluconazol', 2, 5],
    ['Levotiroxina', 'Levotiroxina sódica', 6, 6], ['Furosemida', 'Furosemida', 6, 4],
    ['Insulina Glargina', 'Insulina glargina', 6, 6], ['Salbutamol Inhalador', 'Salbutamol', 9, 6],
    ['Budesonida', 'Budesonida', 9, 8], ['Melatonina', 'Melatonina', 7, 2],
    ['Zinc', 'Sulfato de zinc', 7, 4], ['Alcohol en gel', 'Etanol 70%', 10, 2],
    ['Jabón Antibacterial', 'Triclosán', 10, 9], ['Suero Fisiológico', 'Cloruro de sodio 0.9%', 10, 1],
    ['Pañal Adulto', 'N/A', 10, 4], ['Test de Embarazo', 'N/A', 10, 9],
    ['Alcohol Isopropílico', 'Alcohol isopropílico', 10, 2], ['Vendas Elásticas', 'N/A', 10, 4],
  ];
  const presentaciones = ['500mg x 10 tab', '850mg x 20 tab', 'Jarabe 120ml', '250mg x 10 cáp',
    '20mg x 14 tab', 'Susp. 60ml', 'Crema 20g', 'Ampolla 2ml', 'Gotas 15ml', 'Inhalador 200 dosis', '1g x 6 tab'];

  const medicamentos = [];
  let medId = 1;
  baseMeds.forEach(([nombre, principio, catId, labId]) => {
    const variantes = rnd(2, 3);
    for(let v = 0; v < variantes; v++){
      const stock = rnd(0, 620);
      medicamentos.push({
        id: medId,
        codigo: 'MED-' + String(1000 + medId),
        nombre: `${nombre} ${pick(presentaciones)}`,
        principioActivo: principio,
        laboratorioId: labId,
        categoriaId: catId,
        precio: Number((rnd(3, 180) + Math.random()).toFixed(2)),
        stock,
        unidad: pick(['Caja', 'Blíster', 'Frasco', 'Unidad']),
        estado: stock === 0 ? 'agotado' : (Math.random() < 0.05 ? 'descontinuado' : 'activo'),
        creado: daysAgo(rnd(10, 400)),
      });
      medId++;
    }
  });

  /* ---------------- Proveedores (20) ---------------- */
  const empresasProv = ['Distribuidora Andina', 'Droguería del Norte', 'Corporación Farma Perú',
    'Suministros Médicos SAC', 'Grupo Salud Total', 'Importadora Boticas Unidas', 'Distribuidora San Rafael',
    'Farma Express EIRL', 'Droguería Continental', 'Comercial Salud Perú', 'Grupo Inca Pharma',
    'Distribuidora Pacífico', 'Importadora Vitalis', 'Droguería del Pacífico', 'Suministros Sanitarios SAC',
    'Corporación Medisur', 'Farma Logística Perú', 'Distribuidora del Sol', 'Boticas Unión SAC', 'Grupo Andes Salud'];
  const ciudadesPe = ['Piura', 'Lima', 'Trujillo', 'Chiclayo', 'Sullana', 'Arequipa', 'Cusco'];
  const proveedores = empresasProv.map((nombre, i) => ({
    id: i + 1,
    nombre,
    ruc: '20' + rnd(100000000, 599999999),
    contacto: pick(['María Torres', 'Carlos Ruiz', 'Ana Vega', 'Jorge Salinas', 'Lucía Paz', 'Diego Flores']),
    telefono: '9' + rnd(10000000, 99999999),
    email: nombre.toLowerCase().replace(/[^a-z]+/g, '.') + '@proveedor.pe',
    ciudad: pick(ciudadesPe),
    creado: daysAgo(rnd(30, 500)),
  }));

  /* ---------------- Clientes (40) ---------------- */
  const nombresCli = ['José', 'María', 'Luis', 'Ana', 'Carlos', 'Rosa', 'Miguel', 'Carmen', 'Jorge', 'Elena',
    'Pedro', 'Lucía', 'Manuel', 'Patricia', 'Fernando', 'Gloria', 'Ricardo', 'Silvia', 'Andrés', 'Karina'];
  const apellidosCli = ['García', 'Rodríguez', 'Chunga', 'Vílchez', 'Zapata', 'Morales', 'Ramírez', 'Flores',
    'Neyra', 'Saavedra', 'Cruz', 'Reyes', 'Purizaca', 'Otero', 'Namuche', 'Juárez'];
  const clientes = [];
  for(let i = 1; i <= 40; i++){
    const nombre = `${pick(nombresCli)} ${pick(apellidosCli)} ${pick(apellidosCli)}`;
    clientes.push({
      id: i,
      nombre,
      dni: String(rnd(10000000, 79999999)),
      telefono: '9' + rnd(10000000, 99999999),
      email: nombre.toLowerCase().replace(/\s+/g,'.') + '@correo.com',
      direccion: `Calle ${pick(['Los Álamos','Grau','Libertad','Loreto','Las Palmeras','San Martín'])} ${rnd(100,999)}`,
      tipo: Math.random() < 0.35 ? 'frecuente' : 'regular',
      creado: daysAgo(rnd(5, 600)),
    });
  }

  /* ---------------- Inventario por sucursal ---------------- */
  const inventario = [];
  let invId = 1;
  sucursales.forEach(s => {
    medicamentos.forEach(m => {
      if(Math.random() < 0.55){
        const cantidad = rnd(0, 260);
        const stockMinimo = rnd(15, 40);
        inventario.push({
          id: invId++,
          sucursalId: s.id,
          medicamentoId: m.id,
          lote: 'L' + rnd(2024, 2026) + '-' + frPad2(rnd(1, 999)),
          vencimiento: daysFromNow(rnd(-20, 540)),
          cantidad,
          stockMinimo,
        });
      }
    });
  });
  function frPad2(n){ return String(n).padStart(3,'0'); }

  /* ---------------- Compras (100) ---------------- */
  const compras = [];
  for(let i = 1; i <= 100; i++){
    const med = pick(medicamentos);
    const cantidad = rnd(10, 300);
    compras.push({
      id: i,
      proveedorId: pick(proveedores).id,
      medicamentoId: med.id,
      cantidad,
      lote: 'L' + rnd(2024, 2026) + '-' + frPad2(rnd(1, 999)),
      fecha: daysAgo(rnd(0, 260)),
      total: Number((cantidad * med.precio * 0.62).toFixed(2)),
    });
  }

  /* ---------------- Ventas (200) ---------------- */
  const metodosPago = ['Efectivo', 'Tarjeta', 'Yape', 'Plin', 'Transferencia'];
  const ventas = [];
  for(let i = 1; i <= 200; i++){
    const nItems = rnd(1, 4);
    const items = [];
    let total = 0;
    for(let k = 0; k < nItems; k++){
      const med = pick(medicamentos);
      const cantidad = rnd(1, 5);
      items.push({ medicamentoId: med.id, nombre: med.nombre, cantidad, precio: med.precio });
      total += cantidad * med.precio;
    }
    ventas.push({
      id: i,
      numero: 'V-' + String(2026000 + i),
      clienteId: Math.random() < 0.85 ? pick(clientes).id : null,
      sucursalId: pick(sucursales).id,
      items,
      total: Number(total.toFixed(2)),
      metodoPago: pick(metodosPago),
      fecha: daysAgo(rnd(0, 180)),
    });
  }

  /* ---------------- Transferencias (50) ---------------- */
  const estadosTransf = ['Pendiente', 'En tránsito', 'Recibida', 'Cancelada'];
  const transferencias = [];
  for(let i = 1; i <= 50; i++){
    let origen = pick(sucursales), destino = pick(sucursales);
    while(destino.id === origen.id) destino = pick(sucursales);
    transferencias.push({
      id: i,
      origenId: origen.id,
      destinoId: destino.id,
      medicamentoId: pick(medicamentos).id,
      cantidad: rnd(5, 120),
      estado: pick(estadosTransf),
      fecha: daysAgo(rnd(0, 120)),
    });
  }

  /* ---------------- Recetas ---------------- */
  const estadosReceta = ['Válida', 'Pendiente', 'Observada'];
  const medicos = ['Dr. Alberto Chávez', 'Dra. Fiorella Namuche', 'Dr. Renzo Palacios', 'Dra. Katherine Sosa', 'Dr. Iván Correa'];
  const recetas = [];
  for(let i = 1; i <= 26; i++){
    recetas.push({
      id: i,
      paciente: `${pick(nombresCli)} ${pick(apellidosCli)}`,
      medico: pick(medicos),
      medicamento: pick(medicamentos).nombre,
      estado: pick(estadosReceta),
      fecha: daysAgo(rnd(0, 60)),
      creado: daysAgo(rnd(0, 60)),
    });
  }

  /* ---------------- Reservas ---------------- */
  const estadosReserva = ['Pendiente', 'Confirmada', 'Cancelada'];
  const reservas = [];
  for(let i = 1; i <= 22; i++){
    reservas.push({
      id: i,
      cliente: `${pick(nombresCli)} ${pick(apellidosCli)}`,
      medicamento: pick(medicamentos).nombre,
      cantidad: rnd(1, 6),
      fecha: daysFromNow(rnd(-5, 25)),
      estado: pick(estadosReserva),
      creado: daysAgo(rnd(0, 30)),
    });
  }

  /* ---------------- Persistencia ---------------- */
  FR_DB.set('sucursales', sucursales);
  FR_DB.set('laboratorios', laboratorios);
  FR_DB.set('categorias', categorias);
  FR_DB.set('medicamentos', medicamentos);
  FR_DB.set('proveedores', proveedores);
  FR_DB.set('clientes', clientes);
  FR_DB.set('inventario', inventario);
  FR_DB.set('compras', compras);
  FR_DB.set('ventas', ventas);
  FR_DB.set('transferencias', transferencias);
  FR_DB.set('recetas', recetas);
  FR_DB.set('reservas', reservas);

  localStorage.setItem('farmared_seeded', '1');
})();
