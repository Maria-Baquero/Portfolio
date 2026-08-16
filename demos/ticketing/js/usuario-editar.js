function demoAlert() {
  alert('Esto es una demo estática: la acción se ve en pantalla pero no modifica datos reales.');
}

function getIdDeUrl() {
  const params = new URLSearchParams(window.location.search);
  return parseInt(params.get('id'), 10);
}

// Misma lógica que en usuarios.js: qué categorías tiene cada usuario según su rol
function categoriasDeUsuario(usuario, adminCategorias, categorias) {
  if (usuario.rol === 'admin_maestro') return categorias.map(c => c.id);
  if (usuario.rol === 'admin') {
    const asignacion = adminCategorias.find(a => a.admin_id === usuario.id);
    return asignacion ? asignacion.categorias : [];
  }
  return [];
}

async function init() {
  const id = getIdDeUrl();

  const [usuarios, categorias, adminCategorias] = await Promise.all([
    fetch('data/usuarios.json').then(r => r.json()),
    fetch('data/categorias.json').then(r => r.json()),
    fetch('data/admin_categorias.json').then(r => r.json()),
  ]);

  const usuario = usuarios.find(u => u.id === id);

  if (!usuario) {
    document.getElementById('contenidoEditarUsuario').innerHTML =
      `<div class="alert alert-warning">No se encontró el usuario #${id} en los datos de la demo.</div>`;
    return;
  }

  document.getElementById('name').value = usuario.name;
  document.getElementById('email').value = usuario.email;
  document.getElementById('telefono').value = usuario.telefono ?? '';
  document.getElementById('dni').value = usuario.dni ?? '';
  document.getElementById('rol').value = usuario.rol;
  document.getElementById('btnVolver').href = `usuario-ver.html?id=${usuario.id}`;

  const selCategorias = document.getElementById('categorias');
  const idsAsignados = categoriasDeUsuario(usuario, adminCategorias, categorias);

  function pintarCategorias() {
    selCategorias.innerHTML = categorias.map(c => `
      <option value="${c.id}" ${idsAsignados.includes(c.id) ? 'selected' : ''}>${c.nombre}</option>
    `).join('');
  }
  pintarCategorias();

  function actualizarVisibilidadCategorias() {
    const rolSeleccionado = document.getElementById('rol').value;
    const necesitaCategorias = rolSeleccionado === 'admin' || rolSeleccionado === 'admin_maestro';
    document.getElementById('bloqueCategorias').classList.toggle('d-none', !necesitaCategorias);
  }

  actualizarVisibilidadCategorias();
  document.getElementById('rol').addEventListener('change', actualizarVisibilidadCategorias);
}

init();
