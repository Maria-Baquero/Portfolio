function demoAlert() {
  alert('Esto es una demo estática: la acción se ve en pantalla pero no modifica datos reales.');
}

let USUARIOS = [];
let CATEGORIAS = [];
let ADMIN_CATEGORIAS = [];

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

function poblarCategorias() {
  const sel = document.getElementById('id_categoria');
  CATEGORIAS.forEach(c => {
    sel.insertAdjacentHTML('beforeend', `<option value="${c.id}">${c.nombre}</option>`);
  });
}

// ---------- Buscador de DNI (simula el AJAX /buscar-usuarios-dni/{dni}) ----------
function initBuscadorDni() {
  const inputDni = document.getElementById('dni_usuario');
  const lista = document.getElementById('autocomplete_lista');
  const inputIdUsuario = document.getElementById('id_usuario');

  inputDni.addEventListener('keyup', () => {
    const dni = inputDni.value.trim().toUpperCase();

    if (dni.length < 2) {
      lista.style.display = 'none';
      return;
    }

    const resultados = USUARIOS.filter(u => u.dni && u.dni.toUpperCase().includes(dni));

    lista.innerHTML = '';

    if (resultados.length === 0) {
      lista.innerHTML = '<div class="p-2 text-muted">No hay resultados</div>';
      lista.style.display = 'block';
      return;
    }

    resultados.forEach(u => {
      const item = document.createElement('div');
      item.classList.add('p-2');
      item.style.cursor = 'pointer';
      item.textContent = `ID ${u.id} - ${u.name} - DNI ${u.dni}`;
      item.onmouseenter = () => item.classList.add('bg-light');
      item.onmouseleave = () => item.classList.remove('bg-light');
      item.onclick = () => {
        inputDni.value = u.dni;
        inputIdUsuario.value = u.id;
        lista.style.display = 'none';
      };
      lista.appendChild(item);
    });

    lista.style.display = 'block';
  });

  document.addEventListener('click', (e) => {
    if (!inputDni.contains(e.target) && !lista.contains(e.target)) {
      lista.style.display = 'none';
    }
  });
}

// ---------- Filtrar "Asignado a" según la categoría (simula /admins-por-categoria/{id}) ----------
function initFiltroAdminsPorCategoria() {
  document.getElementById('id_categoria').addEventListener('change', function () {
    const categoriaId = parseInt(this.value, 10);
    const selectAdmin = document.getElementById('admin_asignado');

    if (!categoriaId) {
      selectAdmin.innerHTML = '<option value="">-- Sin asignar --</option>';
      return;
    }

    // Admins normales asignados a esa categoria concreta
    const adminsDeCategoria = ADMIN_CATEGORIAS
      .filter(a => a.categorias.includes(categoriaId))
      .map(a => ({ id: a.admin_id, name: a.admin_nombre, rol: 'admin' }));

    // Los admin_maestro gestionan todas las categorias (según tu seeder real)
    const maestros = USUARIOS
      .filter(u => u.rol === 'admin_maestro')
      .map(u => ({ id: u.id, name: u.name, rol: 'admin_maestro' }));

    const disponibles = [...adminsDeCategoria, ...maestros];

    selectAdmin.innerHTML = '<option value="">-- Sin asignar --</option>';

    if (disponibles.length === 0) {
      selectAdmin.innerHTML += '<option disabled>No hay admins para esta categoria</option>';
      return;
    }

    disponibles.forEach(a => {
      selectAdmin.insertAdjacentHTML('beforeend', `<option value="${a.id}">${a.name} (${a.rol})</option>`);
    });
  });
}

(async function init() {
  await cargarDatos();
  poblarCategorias();
  initBuscadorDni();
  initFiltroAdminsPorCategoria();
})();
