# Portfolio María Baquero

Portfolio web de una desarrolladora junior, construido con HTML, CSS y JavaScript vanilla.
Portfolio web de una desarrolladora junior, construido con HTML, CSS y JavaScript vanilla.

## Características

- Diseño responsive (mobile-first) con breakpoints en 320px, 768px, 1024px y 1440px
- Navegación suave con tracking de sección activa
- Menú hamburguesa accesible para dispositivos móviles
- Tarjetas de proyecto dinámicas renderizadas desde datos JavaScript
- Preview embebido de proyectos mediante iframe con modal
- Animaciones de entrada al hacer scroll (IntersectionObserver)
- Accesible por teclado y compatible con tecnologías asistivas
- Funciona sin JavaScript (contenido básico via `<noscript>`)

## Configuración e Instalación

### Requisitos

- Un navegador web moderno (Chrome, Firefox, Safari, Edge)
- Git (para clonar el repositorio)

### Desarrollo Local

Para desarrollo con recarga automática, puedes usar cualquier servidor estático:

```bash
# Con Python (incluido en la mayoría de sistemas)
python -m http.server 8000

# Con VS Code
# Instala la extensión "Live Server" y haz click derecho en index.html > "Open with Live Server"
```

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
