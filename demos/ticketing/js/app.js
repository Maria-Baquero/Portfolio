// --- Estado de la demo (todo en memoria, nada se guarda de verdad) ---
let TICKETS = [];
let USUARIOS = [];
let CATEGORIAS = [];
let ESTADOS = [];
let rolActual = localStorage.getItem('demoRol') || 'admin_maestro'; // rol con el que empieza la demo

async function cargarDatos() {
  const [tickets, usuarios, categorias, estados] = await Promise.all([
    fetch('data/tickets.json').then(r => r.json()),
    fetch('data/usuarios.json').then(r => r.json()),
    fetch('data/categorias.json').then(r => r.json()),
    fetch('data/estados.json').then(r => r.json()),
  ]);
  TICKETS = tickets;
  USUARIOS = usuarios;
  CATEGORIAS = categorias;
  ESTADOS = estados;
}

function poblarSelectorUsuarioDemo() {
  const sel = document.getElementById('selectorUsuarioDemo');
  USUARIOS.filter(u => u.rol === 'usuario').forEach(u => {
    sel.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.name}</option>`);
  });
}

function poblarSelectoresFiltro() {
  const selEstado = document.getElementById('filtroEstado');
  const selCategoria = document.getElementById('filtroCategoria');
  const selAdmin = document.getElementById('filtroAdmin');

  ESTADOS.forEach(e => {
    selEstado.insertAdjacentHTML('beforeend', `<option value="${e.id}">${e.nombre}</option>`);
  });
  CATEGORIAS.forEach(c => {
    selCategoria.insertAdjacentHTML('beforeend', `<option value="${c.id}">${c.nombre}</option>`);
  });
  USUARIOS.filter(u => u.rol === 'admin_maestro').forEach(a => {
    selAdmin.insertAdjacentHTML('beforeend', `<option value="${a.id}">${a.name}</option>`);
  });
}

function aplicarFiltros(lista) {
  // Si estamos viendo la demo como "usuario", primero recortamos a SOLO sus tickets,
  // igual que haría el Controller real antes de pasar los datos a la vista.
  if (rolActual === 'usuario') {
    const idUsuarioDemo = document.getElementById('selectorUsuarioDemo').value;
    lista = lista.filter(t => String(t.id_usuario) === idUsuarioDemo);
  }

  const estado = document.getElementById('filtroEstado').value;
  const categoria = document.getElementById('filtroCategoria').value;
  const admin = document.getElementById('filtroAdmin').value;
  const fecha = document.getElementById('filtroFecha').value;

  return lista.filter(t => {
    if (estado && String(t.id_estado) !== estado) return false;
    if (categoria && String(t.id_categoria) !== categoria) return false;
    if (admin && String(t.admin_asignado) !== admin) return false;
    if (fecha && !t.created_at.startsWith(fecha)) return false;
    return true;
  });
}

function badgeEstado(nombre) {
  const colores = {
    abierto: 'primary',
    en_proceso: 'warning',
    resuelto: 'success',
    cerrado: 'secondary',
  };
  return `<span class="badge bg-${colores[nombre] || 'secondary'}">${nombre}</span>`;
}

function badgePrioridad(nombre) {
  const colores = {
    baja: 'success',
    media: 'info',
    alta: 'warning',
    urgente: 'danger',
  };
  return `<span class="badge bg-${colores[nombre] || 'secondary'}">${nombre}</span>`;
}

function formatearFecha(fechaStr) {
  const [fecha] = fechaStr.split(' ');
  const [y, m, d] = fecha.split('-');
  return `${d}/${m}/${y}`;
}

function renderTabla() {
  const cuerpo = document.getElementById('cuerpoTabla');
  const lista = aplicarFiltros(TICKETS);

  if (lista.length === 0) {
    cuerpo.innerHTML = `<tr><td colspan="9" class="text-center text-muted py-4">No hay tickets disponibles.</td></tr>`;
    return;
  }

  cuerpo.innerHTML = lista.map(t => `
    <tr>
      <td>${t.id}</td>
      <td>${t.usuario_nombre ?? 'Desconocido'}</td>
      <td>${t.titulo}</td>
      <td class="text-truncate" style="max-width: 220px;" title="${t.descripcion}">${t.descripcion}</td>
      <td>${t.categoria_nombre ?? 'Sin categoria'}</td>
      <td>${badgeEstado(t.estado_nombre)}</td>
      <td>${formatearFecha(t.created_at)}</td>
      <td>${t.admin_asignado_nombre ?? 'No asignado'}</td>
      <td class="text-end">
        <a href="#" class="btn btn-sm my-1 btn-primary" onclick="verTicket(${t.id}); return false;">Ver</a>
        ${rolActual === 'admin_maestro' ? `
          <button type="button" class="btn btn-danger btn-sm" onclick="demoAlert()">Eliminar</button>
        ` : ''}
      </td>
    </tr>
  `).join('');
}

function verTicket(id) {
  // Guardamos qué rol/usuario estamos simulando para mantenerlo al cambiar de página
  localStorage.setItem('demoRol', rolActual);
  if (rolActual === 'usuario') {
    localStorage.setItem('demoUsuarioId', document.getElementById('selectorUsuarioDemo').value);
  }
  window.location.href = `ticket-detalle.html?id=${id}`;
}

function demoAlert() {
  alert('Esto es una demo estática: la acción se ve en pantalla pero no modifica datos reales.');
}

function irACrearTicket() {
  const rol = localStorage.getItem('demoRol') || 'admin_maestro';
  window.location.href = (rol === 'usuario') ? 'crear-ticket-usuario.html' : 'crear-ticket.html';
}

function actualizarVisibilidadPorRol() {
  const esAdminOMaestro = rolActual === 'admin' || rolActual === 'admin_maestro';
  document.getElementById('bloqueFiltros').classList.toggle('d-none', !esAdminOMaestro);
  document.getElementById('bloqueSelectorUsuario').classList.toggle('d-none', rolActual !== 'usuario');
  document.getElementById('btnCrearTicket').textContent =
    esAdminOMaestro ? '+ Crear nuevo ticket (admin)' : '+ Crear nuevo ticket';
}

function restaurarRolGuardado() {
  const rolGuardado = localStorage.getItem('demoRol');
  if (rolGuardado) {
    rolActual = rolGuardado;
    document.getElementById('selectorRol').value = rolGuardado;
  }
  const usuarioGuardado = localStorage.getItem('demoUsuarioId');
  if (usuarioGuardado) {
    document.getElementById('selectorUsuarioDemo').value = usuarioGuardado;
  }
}
function initSelectorRol() {
  document.getElementById('selectorRol').addEventListener('change', (e) => {
    rolActual = e.target.value;
    localStorage.setItem('demoRol', rolActual);
    actualizarVisibilidadPorRol();
    renderTabla();
  });
  document.getElementById('selectorUsuarioDemo').addEventListener('change', (e) => {
    localStorage.setItem('demoUsuarioId', e.target.value);
    renderTabla();
  });
}

function initFiltros() {
  document.getElementById('formFiltros').addEventListener('submit', (e) => {
    e.preventDefault();
    renderTabla();
  });
  document.getElementById('btnLimpiarFiltros').addEventListener('click', () => {
    document.getElementById('formFiltros').reset();
    renderTabla();
  });
}

(async function init() {
  await cargarDatos();
  poblarSelectorUsuarioDemo();
  poblarSelectoresFiltro();
  restaurarRolGuardado();
  initSelectorRol();
  initFiltros();
  actualizarVisibilidadPorRol();
  renderTabla();
})();
