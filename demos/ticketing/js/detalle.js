// Recupera de dónde venimos (qué rol estábamos simulando en el listado)
const rolActual = localStorage.getItem('demoRol') || 'admin_maestro';

function getIdDeUrl() {
  const params = new URLSearchParams(window.location.search);
  return parseInt(params.get('id'), 10);
}

function demoAlert() {
  alert('Esto es una demo estática: la acción se ve en pantalla pero no modifica datos reales.');
}

function formatearFechaHora(fechaStr) {
  const [fecha, hora] = fechaStr.split(' ');
  const [y, m, d] = fecha.split('-');
  return `${d}/${m}/${y} ${hora.slice(0, 5)}`;
}

async function init() {
  const id = getIdDeUrl();

  const [tickets, usuarios, comentarios] = await Promise.all([
    fetch('data/tickets.json').then(r => r.json()),
    fetch('data/usuarios.json').then(r => r.json()),
    fetch('data/comentarios.json').then(r => r.json()),
  ]);

  const ticket = tickets.find(t => t.id === id);

  if (!ticket) {
    document.getElementById('contenidoTicket').innerHTML =
      `<div class="alert alert-warning">No se encontró el ticket #${id} en los datos de la demo.</div>`;
    return;
  }

  const usuario = usuarios.find(u => u.id === ticket.id_usuario);
  const comentariosTicket = comentarios.filter(c => c.id_ticket === id);

  document.getElementById('tituloTicket').textContent = `Ticket #${ticket.id} - ${ticket.titulo}`;

  document.getElementById('bloqueUsuario').innerHTML = `
    <p><strong>Nombre:</strong> ${usuario?.name ?? 'Desconocido'}</p>
    <p><strong>Email:</strong> ${usuario?.email ?? '—'}</p>
    <p><strong>Teléfono:</strong> ${usuario?.telefono ?? '—'}</p>
    <p><strong>DNI:</strong> ${usuario?.dni ?? '—'}</p>
  `;

  document.getElementById('bloqueTicket').innerHTML = `
    <p><strong>Descripcion:</strong><br>${ticket.descripcion}</p>
    <p><strong>Categoria:</strong> ${ticket.categoria_nombre}</p>
    <p><strong>Estado:</strong> ${ticket.estado_nombre}</p>
    <p><strong>Prioridad:</strong> ${ticket.prioridad.charAt(0).toUpperCase() + ticket.prioridad.slice(1)}</p>
    <p><strong>Admin asignado:</strong> ${ticket.admin_asignado_nombre ?? 'Sin asignar'}</p>
    <p><strong>Creado:</strong> ${formatearFechaHora(ticket.created_at)}</p>
  `;

  const bloqueComentarios = document.getElementById('bloqueComentarios');
  if (comentariosTicket.length === 0) {
    bloqueComentarios.innerHTML = `<p class="text-muted">No hay comentarios en este ticket.</p>`;
  } else {
    bloqueComentarios.innerHTML = comentariosTicket.map(c => `
      <div class="border rounded p-2 mb-2">
        <strong>${c.usuario_nombre}</strong>
        <small class="text-muted">${formatearFechaHora(c.created_at)}</small>
        <p class="mb-0">${c.contenido}</p>
      </div>
    `).join('');
  }

  // Botones según el rol simulado, igual que @if($rol == '...') en el blade real
  const bloqueBotones = document.getElementById('bloqueBotones');
  let botonesExtra = '';

  if (rolActual === 'admin_maestro' || rolActual === 'admin') {
    botonesExtra += `<a href="ticket-editar.html?id=${ticket.id}" class="btn btn-outline-primary">Editar ticket</a>`;
  }
  if (rolActual === 'admin_maestro') {
    botonesExtra += `<button type="button" class="btn btn-outline-danger btn-sm" onclick="demoAlert()">Eliminar</button>`;
  }
  bloqueBotones.insertAdjacentHTML('beforeend', botonesExtra);
}

init();
