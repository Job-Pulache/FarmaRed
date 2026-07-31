# FarmaRed ERP — Prototipo visual

Prototipo de sistema ERP farmacéutico **100% frontend** (HTML5, CSS3,
Bootstrap 5, JavaScript ES6, Chart.js, Font Awesome, SweetAlert2). No
tiene backend, base de datos ni APIs reales: todo se simula con
`LocalStorage`, que actúa como una base de datos persistente en el
navegador.

## Cómo abrirlo

Abre `login.html` (o `index.html`, que redirige automáticamente) en
cualquier navegador moderno. No requiere servidor ni instalación.

**Usuario de acceso (demo):**
- Usuario: `admin`
- Contraseña: `123456`

## Estructura

```
FarmaRed/
├── index.html            → redirige a login/dashboard según sesión
├── login.html
├── dashboard.html
├── medicamentos.html      → catálogo con filtros por categoría/laboratorio/estado
├── inventario.html        → stock por sucursal, alertas por semáforo
├── compras.html           → registro de compras, aumenta stock simulado
├── ventas.html             → punto de venta con carrito y ticket
├── transferencias.html    → movimientos entre sucursales
├── clientes.html / proveedores.html / laboratorios.html / categorias.html
├── recetas.html / reservas.html
├── reportes.html          → gráficos Chart.js y exportación simulada
├── configuracion.html     → apariencia, usuarios, reinicio de datos demo
├── 404.html
├── css/
│   ├── style.css          → sistema de diseño (variables, layout, componentes)
│   └── dashboard.css      → estilos específicos de gráficos/KPIs
├── components/
│   ├── sidebar.js         → navegación inyectada por JS
│   ├── navbar.js          → topbar, dark mode, notificaciones
│   └── modal.js           → modal de formulario genérico + confirmación de borrado
├── js/
│   ├── utils.js           → acceso a LocalStorage, toasts, paginación, motor CRUD genérico
│   └── <modulo>.js        → lógica particular de cada pantalla
└── data/
    └── fakeData.js        → genera ~180 medicamentos/variantes, 8 sucursales, 20
                              proveedores, 40 clientes, 200 ventas, 100 compras,
                              50 transferencias y más, una sola vez por navegador
```

## Notas de diseño

Dirección estética: "reporte clínico de laboratorio" — papel cálido,
tinta teal profunda, datos en tipografía monoespaciada (JetBrains
Mono), titulares en Unbounded, cuerpo en Manrope. Bordes finos en vez
de sombras pesadas y una trama de puntos sutil de fondo, para
diferenciarse de las plantillas SaaS genéricas de gradiente morado.
Incluye modo oscuro completo.

## Reiniciar los datos de demostración

Desde **Configuración → Zona de riesgo → Reiniciar demo**, o
manualmente borrando las claves que empiezan con `farmared_` en
LocalStorage del navegador.
