let TICKETS = [];
let USUARIOS = [];
let CATEGORIAS = [];
let ESTADOS = [];
let ADMIN_CATEGORIAS = [];
let rolActual = localStorage.getItem('demoRol') || 'admin_maestro';

function demoAlert() {
  alert('Esto es una demo estática: la acción se ve en pantalla pero no modifica datos reales.');
}

function irACrearTicket() {
  const rol = localStorage.getItem('demoRol') || 'admin_maestro';
  window.location.href = (rol === 'usuario') ? 'crear-ticket-usuario.html' : 'crear-ticket.html';
}

function formatearFecha(fechaStr) {
  const [fecha] = fechaStr.split(' ');
  const [y, m, d] = fecha.split('-');
  return `${d}/${m}/${y}`;
}

async function cargarDatos() {
  const [tickets, usuarios, categorias, estados, adminCategorias] = await Promise.all([
    fetch('data/tickets.json').then(r => r.json()),
    fetch('data/usuarios.json').then(r => r.json()),
    fetch('data/categorias.json').then(r => r.json()),
    fetch('data/estados.json').then(r => r.json()),
    fetch('data/admin_categorias.json').then(r => r.json()),
  ]);
  TICKETS = tickets;
  USUARIOS = usuarios;
  CATEGORIAS = categorias;
  ESTADOS = estados;
  ADMIN_CATEGORIAS = adminCategorias;
}

// ---------- DASHBOARD USUARIO ----------
function renderDashboardUsuario() {
  const idUsuario = parseInt(localStorage.getItem('demoUsuarioId') || USUARIOS.find(u => u.rol === 'usuario').id, 10);
  const usuario = USUARIOS.find(u => u.id === idUsuario);
  const misTickets = TICKETS.filter(t => t.id_usuario === idUsuario);

  const contar = (nombreEstado) => misTickets.filter(t => t.estado_nombre === nombreEstado).length;

  document.getElementById('vistaDashboard').innerHTML = `
    <div class="mb-4">
      <h2>Hola, ${usuario?.name ?? 'Usuario'}</h2>
      <p class="text-muted">Aqui puedes consultar el estado de tus incidencias.</p>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-md-3">
        <div class="card text-center shadow-sm" style="background-color:#b8e6ff; color:black;">
          <div class="card-body"><h6>Total tickets</h6><h3>${misTickets.length}</h3></div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card text-center shadow-sm" style="background-color:#c6d8ff; color:black;">
          <div class="card-body"><h6>Abiertos</h6><h3>${contar('abierto')}</h3></div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card text-center shadow-sm" style="background-color:#d6c9ff; color:black;">
          <div class="card-body"><h6>En proceso</h6><h3>${contar('en_proceso')}</h3></div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card text-center shadow-sm" style="background-color:#e6dcff; color:black;">
          <div class="card-body"><h6>Resueltos</h6><h3>${contar('resuelto')}</h3></div>
        </div>
      </div>
    </div>

    <div class="mb-4">
      <a href="#" class="btn btn-outline-primary" onclick="irACrearTicket(); return false;">Crear nuevo ticket</a>
    </div>

    <div class="card shadow-sm">
      <div class="card-header"><strong>Ultimos tickets</strong></div>
      <div class="card-body p-0">
        ${misTickets.length === 0 ? `
          <p class="p-3 text-muted mb-0">No has creado ningun ticket todavia.</p>
        ` : `
          <table class="table mb-0 table-striped">
            <thead><tr><th>Titulo</th><th>Categoria</th><th>Estado</th><th>Fecha</th><th></th></tr></thead>
            <tbody>
              ${misTickets.slice(0, 5).map(t => `
                <tr>
                  <td>${t.titulo}</td>
                  <td>${t.categoria_nombre ?? '-'}</td>
                  <td>${t.estado_nombre.charAt(0).toUpperCase() + t.estado_nombre.slice(1)}</td>
                  <td>${formatearFecha(t.created_at)}</td>
                  <td><a href="ticket-detalle.html?id=${t.id}" class="btn btn-sm btn-outline-primary">Ver</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>
    </div>
  `;
}

// ---------- DASHBOARD ADMIN MAESTRO ----------
function renderDashboardAdminMaestro() {
  const usuariosTotales = USUARIOS.length;
  const adminsActivos = USUARIOS.filter(u => u.rol === 'admin' || u.rol === 'admin_maestro').length;
  const ticketsTotales = TICKETS.length;

  const ticketsPorEstado = ESTADOS.map(e => ({
    nombre: e.nombre,
    count: TICKETS.filter(t => t.id_estado === e.id).length,
  }));
  const ticketsPorCategoria = CATEGORIAS.map(c => ({
    nombre: c.nombre,
    count: TICKETS.filter(t => t.id_categoria === c.id).length,
  }));

  document.getElementById('vistaDashboard').innerHTML = `
    <h2 class="mb-4">Panel de control</h2>

    <div class="row mb-4">
      <div class="col-md-4">
        <div class="card shadow-sm text-center"><div class="card-body">
          <h5 class="card-title">Usuarios totales</h5><h2>${usuariosTotales}</h2>
        </div></div>
      </div>
      <div class="col-md-4">
        <div class="card shadow-sm text-center"><div class="card-body">
          <h5 class="card-title">Admins activos</h5><h2>${adminsActivos}</h2>
        </div></div>
      </div>
      <div class="col-md-4">
        <div class="card shadow-sm text-center"><div class="card-body">
          <h5 class="card-title">Tickets totales</h5><h2>${ticketsTotales}</h2>
        </div></div>
      </div>
    </div>

    <div class="row mb-4">
      <div class="col-md-6">
        <div class="card shadow-sm">
          <div class="card-header">Tickets por estado</div>
          <div class="card-body"><canvas id="graficoEstados"></canvas></div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card shadow-sm">
          <div class="card-header">Tickets por categoria</div>
          <div class="card-body"><canvas id="graficoCategorias"></canvas></div>
        </div>
      </div>
    </div>

    <div class="card shadow-sm">
      <div class="card-header">Accesos rapidos</div>
      <div class="card-body d-flex gap-3 flex-wrap">
        <a href="#" class="btn btn-outline-primary" onclick="irACrearTicket(); return false;">Crear ticket</a>
        <a href="#" class="btn btn-outline-secondary" onclick="demoAlert(); return false;">Crear usuario</a>
        <a href="#" class="btn btn-outline-success" onclick="demoAlert(); return false;">Crear categoria</a>
      </div>
    </div>
  `;

  new Chart(document.getElementById('graficoEstados'), {
    type: 'doughnut',
    data: {
      labels: ticketsPorEstado.map(e => e.nombre),
      datasets: [{ data: ticketsPorEstado.map(e => e.count), borderWidth: 1 }],
    },
  });

  new Chart(document.getElementById('graficoCategorias'), {
    type: 'polarArea',
    data: {
      labels: ticketsPorCategoria.map(c => c.nombre),
      datasets: [{ data: ticketsPorCategoria.map(c => c.count), borderWidth: 1 }],
    },
  });
}

// ---------- DASHBOARD ADMIN NORMAL ----------
function renderDashboardAdmin() {
  const bloqueSelector = document.getElementById('bloqueSelectorAdmin');
  bloqueSelector.classList.remove('d-none');
  const sel = document.getElementById('selectorAdminDemo');

  if (sel.options.length === 0) {
    ADMIN_CATEGORIAS.forEach(a => {
      sel.insertAdjacentHTML('beforeend', `<option value="${a.admin_id}">${a.admin_nombre}</option>`);
    });
    sel.addEventListener('change', (e) => {
      localStorage.setItem('demoAdminId', e.target.value);
      renderDashboardAdmin();
    });
  }

  const idAdmin = parseInt(localStorage.getItem('demoAdminId') || ADMIN_CATEGORIAS[0].admin_id, 10);
  sel.value = idAdmin;

  const asignacion = ADMIN_CATEGORIAS.find(a => a.admin_id === idAdmin);
  const categoriasIds = asignacion.categorias;
  const misTickets = TICKETS.filter(t => categoriasIds.includes(t.id_categoria));

  const contar = (nombreEstado) => misTickets.filter(t => t.estado_nombre === nombreEstado).length;

  const ticketsPorEstado = ESTADOS.map(e => ({
    nombre: e.nombre,
    count: misTickets.filter(t => t.id_estado === e.id).length,
  }));
  const ticketsPorCategoria = CATEGORIAS.filter(c => categoriasIds.includes(c.id)).map(c => ({
    nombre: c.nombre,
    count: misTickets.filter(t => t.id_categoria === c.id).length,
  }));

  document.getElementById('vistaDashboard').innerHTML = `
    <p class="text-muted mb-3">
      Gestiona: <strong>${CATEGORIAS.filter(c => categoriasIds.includes(c.id)).map(c => c.nombre).join(', ')}</strong>
    </p>
    <h2 class="mb-4">Mi panel de tickets</h2>

    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card shadow-sm text-center"><div class="card-body"><h6>Tickets totales</h6><h3>${misTickets.length}</h3></div></div>
      </div>
      <div class="col-md-3">
        <div class="card shadow-sm text-center"><div class="card-body"><h6>Abiertos</h6><h3>${contar('abierto')}</h3></div></div>
      </div>
      <div class="col-md-3">
        <div class="card shadow-sm text-center"><div class="card-body"><h6>En proceso</h6><h3>${contar('en_proceso')}</h3></div></div>
      </div>
      <div class="col-md-3">
        <div class="card shadow-sm text-center"><div class="card-body"><h6>Cerrados</h6><h3>${contar('cerrado')}</h3></div></div>
      </div>
    </div>

    <div class="row mb-4">
      <div class="col-md-6">
        <div class="card shadow-sm">
          <div class="card-header">Tickets por estado</div>
          <div class="card-body"><canvas id="graficoEstados"></canvas></div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card shadow-sm">
          <div class="card-header">Tickets por categoria</div>
          <div class="card-body"><canvas id="graficoCategorias"></canvas></div>
        </div>
      </div>
    </div>

    <div class="card shadow-sm mb-4">
      <div class="card-header">Ultimos tickets</div>
      <div class="card-body p-0">
        <table class="table mb-0">
          <thead><tr><th>Titulo</th><th>Categoria</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            ${misTickets.slice(0, 5).map(t => `
              <tr>
                <td>${t.titulo}</td>
                <td>${t.categoria_nombre}</td>
                <td>${t.estado_nombre}</td>
                <td><a href="ticket-detalle.html?id=${t.id}" class="btn btn-sm btn-primary">Ver</a></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="d-flex gap-3">
      <a href="index.html" class="btn btn-outline-primary">Ver tickets</a>
      <a href="#" class="btn btn-outline-success" onclick="irACrearTicket(); return false;">Crear ticket</a>
    </div>
  `;

  new Chart(document.getElementById('graficoEstados'), {
    type: 'doughnut',
    data: {
      labels: ticketsPorEstado.map(e => e.nombre),
      datasets: [{ data: ticketsPorEstado.map(e => e.count), borderWidth: 1 }],
    },
  });

  new Chart(document.getElementById('graficoCategorias'), {
    type: 'bar',
    data: {
      labels: ticketsPorCategoria.map(c => c.nombre),
      datasets: [{ data: ticketsPorCategoria.map(c => c.count), borderWidth: 1 }],
    },
  });
}

function render() {
  document.getElementById('bloqueSelectorAdmin').classList.add('d-none');
  if (rolActual === 'usuario') renderDashboardUsuario();
  else if (rolActual === 'admin_maestro') renderDashboardAdminMaestro();
  else renderDashboardAdmin();
}

(async function init() {
  await cargarDatos();
  render();
})();
