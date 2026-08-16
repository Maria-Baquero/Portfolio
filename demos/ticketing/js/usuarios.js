function demoAlert() {
  alert('Esto es una demo estática: la acción se ve en pantalla pero no modifica datos reales.');
}

let USUARIOS = [];
let CATEGORIAS = [];
let ADMIN_CATEGORIAS = [];
const rolActual = localStorage.getItem('demoRol') || 'admin_maestro';

async function cargarDatos() {
  const [usuarios, categorias, adminCategorias] = await Promise.all([
    fetch('data/usuarios.json').then(r => r.json()),
    fetch('data/categorias.json').then(r => r.json()),
    fetch('data/admin_categorias.json').then(r => r.json()),
  ]);
  USUARIOS = usuarios;
  CATEGORIAS = categorias;
  ADMIN_CATEGORIAS = adminCategorias;
}

// Réplica de la relación categorias() del modelo User:
// - admin: solo sus categorías asignadas (admin_categorias.json)
// - admin_maestro: todas las categorías (asignadas por el seeder)
// - usuario: ninguna
function categoriasDeUsuario(usuario) {
  if (usuario.rol === 'admin_maestro') {
    return CATEGORIAS.map(c => c.id);
  }
  if (usuario.rol === 'admin') {
    const asignacion = ADMIN_CATEGORIAS.find(a => a.admin_id === usuario.id);
    return asignacion ? asignacion.categorias : [];
  }
  return [];
}

function nombresCategorias(idsCategoria) {
  if (idsCategoria.length === 0) return 'Sin categoria';
  return CATEGORIAS.filter(c => idsCategoria.includes(c.id)).map(c => c.nombre).join(', ');
}

function aplicarFiltros(lista) {
  const nombre = document.getElementById('filtroNombre').value.trim().toLowerCase();
  const dni = document.getElementById('filtroDni').value.trim().toLowerCase();
  const rol = document.getElementById('filtroRol').value;
  const categoria = document.getElementById('filtroCategoria').value;

  return lista.filter(u => {
    if (nombre && !u.name.toLowerCase().includes(nombre)) return false;
    if (dni && !(u.dni || '').toLowerCase().includes(dni)) return false;
    if (rol && u.rol !== rol) return false;
    if (categoria && !categoriasDeUsuario(u).includes(parseInt(categoria, 10))) return false;
    return true;
  });
}

function renderTabla() {
  const cuerpo = document.getElementById('cuerpoTablaUsuarios');
  const lista = aplicarFiltros(USUARIOS);

  if (lista.length === 0) {
    cuerpo.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">No hay usuarios disponibles.</td></tr>`;
    return;
  }

  cuerpo.innerHTML = lista.map(u => `
    <tr>
      <td>${u.id}</td>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>${u.telefono ?? '-'}</td>
      <td>${u.dni ?? '-'}</td>
      <td>${u.rol.charAt(0).toUpperCase() + u.rol.slice(1)}</td>
      <td>${nombresCategorias(categoriasDeUsuario(u))}</td>
      <td>
        <a href="usuario-ver.html?id=${u.id}" class="btn btn-dark btn-sm">Ver</a>
      </td>
    </tr>
  `).join('');
}

function renderAccesoRestringido() {
  document.getElementById('contenidoUsuarios').innerHTML = `
    <div class="alert alert-warning mt-3">
      Esta pantalla solo es visible para el rol <strong>Admin Maestro</strong>.
      Cambia el rol simulado desde el <a href="index.html">listado de tickets</a> para verla.
    </div>
  `;
}

function renderPantallaCompleta() {
  document.getElementById('contenidoUsuarios').innerHTML = `
    <div class="card shadow-sm border-0 p-3">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="mb-0 h4">Listado de usuarios</h2>
      </div>

      <div class="d-flex justify-content-end mb-3">
        <a href="usuario-crear.html" class="btn btn-sm btn-primary">+ Nuevo usuario</a>
      </div>

      <h6>Busqueda avanzada:</h6>
      <form id="formFiltrosUsuarios" class="row mb-3 g-2">
        <div class="col-md-3">
          <input type="text" id="filtroNombre" class="form-control" placeholder="Buscar por nombre">
        </div>
        <div class="col-md-3">
          <input type="text" id="filtroDni" class="form-control" placeholder="Buscar por DNI">
        </div>
        <div class="col-md-3">
          <select id="filtroRol" class="form-select">
            <option value="">Todos los roles</option>
            <option value="usuario">Usuario</option>
            <option value="admin">Admin</option>
            <option value="admin_maestro">Admin Maestro</option>
          </select>
        </div>
        <div class="col-md-3">
          <select id="filtroCategoria" class="form-select">
            <option value="">Todas las categorias</option>
            ${CATEGORIAS.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('')}
          </select>
        </div>
        <div class="col-12">
          <button type="submit" class="btn btn-primary">Buscar</button>
          <button type="button" id="btnLimpiarFiltrosUsuarios" class="btn btn-secondary">Limpiar</button>
        </div>
      </form>

      <div class="d-flex justify-content-end mb-3">
        <a href="#" class="btn btn-danger btn-sm" onclick="demoAlert(); return false;">Descargar PDF</a>
      </div>

      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table align-middle mb-0 table-hover">
            <thead class="bg-light text-secondary small text-uppercase">
              <tr>
                <th>ID</th><th>Nombre</th><th>Email</th><th>Telefono</th>
                <th>DNI</th><th>Rol</th><th>Categoria</th><th class="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody id="cuerpoTablaUsuarios"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('formFiltrosUsuarios').addEventListener('submit', (e) => {
    e.preventDefault();
    renderTabla();
  });
  document.getElementById('btnLimpiarFiltrosUsuarios').addEventListener('click', () => {
    document.getElementById('formFiltrosUsuarios').reset();
    renderTabla();
  });

  renderTabla();
}

(async function init() {
  await cargarDatos();
  if (rolActual !== 'admin_maestro') {
    renderAccesoRestringido();
  } else {
    renderPantallaCompleta();
  }
})();
