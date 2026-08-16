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

  const [usuarios, tickets] = await Promise.all([
    fetch('data/usuarios.json').then(r => r.json()),
    fetch('data/tickets.json').then(r => r.json()),
  ]);

  const usuario = usuarios.find(u => u.id === id);

  if (!usuario) {
    document.getElementById('contenidoUsuario').innerHTML =
      `<div class="alert alert-warning">No se encontró el usuario #${id} en los datos de la demo.</div>`;
    return;
  }

  const misTickets = tickets.filter(t => t.id_usuario === id);

  document.getElementById('contenidoUsuario').innerHTML = `
    <h2 class="mb-4">Detalle del usuario</h2>

    <div class="card mb-4">
      <div class="card-body">
        <p><strong>Nombre:</strong> ${usuario.name}</p>
        <p><strong>Email:</strong> ${usuario.email}</p>
        <p><strong>DNI:</strong> ${usuario.dni ?? '-'}</p>
        <p><strong>Telefono:</strong> ${usuario.telefono ?? '-'}</p>
        <p><strong>Rol:</strong> ${usuario.rol.charAt(0).toUpperCase() + usuario.rol.slice(1)}</p>

        <div class="mt-3">
          <a href="usuario-editar.html?id=${usuario.id}" class="btn btn-warning btn-sm me-2">Editar usuario</a>
          <button class="btn btn-danger btn-sm" onclick="demoAlert()">Eliminar usuario</button>
        </div>
      </div>
    </div>

    <h4 class="mb-3">Tickets creados por el usuario</h4>

    ${misTickets.length === 0 ? `
      <p class="text-muted">Este usuario no ha creado ningun ticket.</p>
    ` : `
      <table class="table table-striped">
        <thead><tr><th>ID</th><th>Titulo</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          ${misTickets.map(t => `
            <tr>
              <td>${t.id}</td>
              <td>${t.titulo}</td>
              <td>${t.estado_nombre ?? 'Sin estado'}</td>
              <td>
                <a href="ticket-detalle.html?id=${t.id}" class="btn btn-primary btn-sm">Ver</a>
                ${rolActual === 'admin_maestro' ? `<button class="btn btn-danger btn-sm" onclick="demoAlert()">Eliminar</button>` : ''}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `}

    <a href="usuarios.html" class="btn btn-secondary">Volver</a>
  `;
}

init();
