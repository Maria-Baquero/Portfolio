# Portfolio de Desarrollador Web

Portfolio web moderno y responsive para un desarrollador junior, construido con HTML, CSS y JavaScript vanilla. Sin dependencias, sin herramientas de build. Desplegable directamente en GitHub Pages.

## Características

- Diseño responsive (mobile-first) con breakpoints en 320px, 768px, 1024px y 1440px
- Navegación suave con tracking de sección activa
- Menú hamburguesa accesible para dispositivos móviles
- Tarjetas de proyecto dinámicas renderizadas desde datos JavaScript
- Preview embebido de proyectos mediante iframe con modal
- Animaciones de entrada al hacer scroll (IntersectionObserver)
- Accesible por teclado y compatible con tecnologías asistivas
- Funciona sin JavaScript (contenido básico via `<noscript>`)

## Estructura del Proyecto

```
portfolio/
├── index.html              # Página principal del portfolio
├── styles/
│   ├── main.css            # Estilos principales
│   └── responsive.css      # Media queries y estilos responsive
├── js/
│   ├── main.js             # Controlador principal e inicialización
│   ├── navigation.js       # Sistema de navegación y menú
│   └── projects.js         # Renderizado dinámico de proyectos
├── assets/
│   └── images/             # Imágenes y screenshots de proyectos
├── tests/
│   ├── navigation.test.js  # Tests del sistema de navegación
│   ├── projects.test.js    # Tests del sistema de proyectos
│   └── animations.test.js  # Tests de animaciones al scroll
└── README.md               # Este archivo
```

## Configuración e Instalación

### Requisitos

- Un navegador web moderno (Chrome, Firefox, Safari, Edge)
- Git (para clonar el repositorio)

### Instalación

1. Clona el repositorio:

```bash
git clone https://github.com/usuario/portfolio.git
cd portfolio
```

2. Abre `index.html` directamente en el navegador:

```bash
# En Windows
start index.html

# En macOS
open index.html

# En Linux
xdg-open index.html
```

No se necesita servidor ni instalación de dependencias para uso básico.

### Desarrollo Local

Para desarrollo con recarga automática, puedes usar cualquier servidor estático:

```bash
# Con Python (incluido en la mayoría de sistemas)
python -m http.server 8000

# Con VS Code
# Instala la extensión "Live Server" y haz click derecho en index.html > "Open with Live Server"
```

## Despliegue en GitHub Pages

1. Sube el repositorio a GitHub:

```bash
git remote add origin https://github.com/tu-usuario/portfolio.git
git push -u origin main
```

2. Ve a **Settings** > **Pages** en tu repositorio de GitHub

3. En "Source", selecciona la rama `main` y la carpeta `/ (root)`

4. Haz click en **Save**

5. Tu sitio estará disponible en: `https://tu-usuario.github.io/portfolio/`

> El despliegue es directo, sin proceso de build ni transpilación. GitHub Pages sirve los archivos estáticos tal cual.

## Cómo Añadir Nuevos Proyectos

Los proyectos se gestionan desde el archivo `js/projects.js`. Para añadir un nuevo proyecto:

1. Abre `js/projects.js`
2. Añade un nuevo objeto al array `projects` siguiendo el esquema

### Esquema de un Proyecto

| Campo          | Tipo       | Requerido | Descripción                                           |
|----------------|------------|-----------|-------------------------------------------------------|
| `id`           | string     | Sí        | Identificador único del proyecto                      |
| `title`        | string     | Sí        | Nombre del proyecto                                   |
| `description`  | string     | Sí        | Descripción breve del proyecto                        |
| `technologies` | string[]   | Sí        | Array de tecnologías utilizadas (mínimo 1)            |
| `imageUrl`     | string     | Sí        | Ruta a la imagen/screenshot del proyecto              |
| `liveUrl`      | string\|null | No      | URL del proyecto en vivo (null si no aplica)           |
| `repoUrl`      | string\|null | No      | URL del repositorio en GitHub (null si no aplica)      |
| `hasPreview`   | boolean    | Sí        | Si permite vista embebida en iframe                   |
| `category`     | string     | Sí        | Categoría del proyecto (ej: "Web App", "Full Stack")  |

### Ejemplo: Añadir un Nuevo Proyecto

```javascript
// En js/projects.js, añade al array projects:
{
  id: "mi-nuevo-proyecto",
  title: "Mi Nuevo Proyecto",
  description: "Descripción breve de lo que hace el proyecto y tecnologías principales.",
  technologies: ["React", "Node.js", "MongoDB"],
  imageUrl: "assets/images/mi-nuevo-proyecto.png",
  liveUrl: "https://mi-nuevo-proyecto.vercel.app",
  repoUrl: "https://github.com/usuario/mi-nuevo-proyecto",
  hasPreview: true,
  category: "Full Stack"
}
```

### Notas Importantes

- El `id` debe ser único entre todos los proyectos
- Si `hasPreview` es `true`, asegúrate de que `liveUrl` no sea null y que el sitio permita ser embebido en iframe
- Si un proyecto no tiene repositorio público, usa `repoUrl: null` y no se mostrará el botón "Ver Código"
- Si un proyecto no tiene demo en vivo, usa `liveUrl: null` y `hasPreview: false`
- Los proyectos inválidos (sin id, título o tecnologías) se omiten automáticamente con un aviso en consola
- No necesitas modificar HTML, CSS ni otros archivos JavaScript — la tarjeta se genera automáticamente en la siguiente carga

## Ejecutar Tests

Los tests se ejecutan directamente con Node.js sin dependencias adicionales:

```bash
node tests/navigation.test.js
node tests/projects.test.js
node tests/animations.test.js
```

## Tecnologías Utilizadas

- **HTML5** — Estructura semántica y accesible
- **CSS3** — Estilos, animaciones y diseño responsive
- **JavaScript (ES6+)** — Lógica de navegación, renderizado dinámico y modal
- **GitHub Pages** — Hosting y despliegue

## Licencia

Este proyecto es de uso personal como portfolio profesional.
