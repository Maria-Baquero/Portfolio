function demoAlert() {
  alert('Esto es una demo estática: la acción se ve en pantalla pero no modifica datos reales.');
}

function getIdDeUrl() {
  const params = new URLSearchParams(window.location.search);
  return parseInt(params.get('id'), 10);
}

async function init() {
  const id = getIdDeUrl();
  const rolActual = localStorage.getItem('demoRol') || 'admin_maestro';

  const [tickets, usuarios, categorias, estados] = await Promise.all([
    fetch('data/tickets.json').then(r => r.json()),
    fetch('data/usuarios.json').then(r => r.json()),
    fetch('data/categorias.json').then(r => r.json()),
    fetch('data/estados.json').then(r => r.json()),
  ]);

  const ticket = tickets.find(t => t.id === id);

  if (!ticket) {
    document.getElementById('contenidoEditar').innerHTML =
      `<div class="alert alert-warning">No se encontró el ticket #${id} en los datos de la demo.</div>`;
    return;
  }

  const usuario = usuarios.find(u => u.id === ticket.id_usuario);

  document.getElementById('opcionUsuario').textContent =
    `${usuario?.id} - ${usuario?.name} - ${usuario?.dni}`;

  document.getElementById('titulo').value = ticket.titulo;
  document.getElementById('descripcion').value = ticket.descripcion;

  const selCategoria = document.getElementById('id_categoria');
  categorias.forEach(c => {
    const sel = c.id === ticket.id_categoria ? 'selected' : '';
    selCategoria.insertAdjacentHTML('beforeend', `<option value="${c.id}" ${sel}>${c.nombre}</option>`);
  });

  const selEstado = document.getElementById('id_estado');
  estados.forEach(e => {
    const sel = e.id === ticket.id_estado ? 'selected' : '';
    selEstado.insertAdjacentHTML('beforeend', `<option value="${e.id}" ${sel}>${e.nombre}</option>`);
  });

  document.getElementById('prioridad').value = ticket.prioridad;

  // "Asignado a" solo lo puede tocar admin_maestro, igual que en tu blade real
  if (rolActual === 'admin_maestro') {
    document.getElementById('bloqueAdminAsignado').classList.remove('d-none');
    const selAdmin = document.getElementById('admin_asignado');
    usuarios.filter(u => u.rol === 'admin' || u.rol === 'admin_maestro').forEach(u => {
      const sel = u.id === ticket.admin_asignado ? 'selected' : '';
      selAdmin.insertAdjacentHTML('beforeend', `<option value="${u.id}" ${sel}>${u.name} (${u.rol})</option>`);
    });
  }
}

init();
