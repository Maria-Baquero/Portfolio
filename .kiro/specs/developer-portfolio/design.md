# Documento de Diseño: Developer Portfolio

## Resumen

Portfolio web moderno y responsive para un desarrollador junior, diseñado como sitio estático desplegable en GitHub Pages. El sitio presenta información personal, formación académica, experiencia laboral (prácticas en programación), y una sección de proyectos escalable que actualmente muestra dos proyectos: uno construido con Kiro y desplegado en AWS (con vista embebida/navegable), y un sistema de ticketing construido con Laravel como TFG del grado superior.

El diseño prioriza la simplicidad, el rendimiento y la mantenibilidad. Al ser un sitio estático puro (HTML, CSS, JavaScript vanilla), no requiere frameworks ni build tools, lo que facilita el despliegue directo en GitHub Pages y garantiza tiempos de carga rápidos. La arquitectura modular permite añadir nuevos proyectos fácilmente en el futuro.

## Arquitectura

El portfolio sigue una arquitectura de Single Page Application (SPA) estática con navegación suave entre secciones. Toda la lógica reside en el cliente sin necesidad de backend.

```mermaid
graph TD
    A[GitHub Pages CDN] --> B[index.html]
    B --> C[styles/main.css]
    B --> D[styles/responsive.css]
    B --> E[js/main.js]
    B --> F[js/projects.js]
    B --> G[js/navigation.js]
    E --> H[Navegación Suave]
    E --> I[Animaciones Scroll]
    F --> J[Datos Proyectos JSON]
    F --> K[Renderizado Dinámico]
    F --> L[Modal/Iframe Preview]
    G --> M[Menu Hamburguesa Mobile]
    G --> N[Active Section Tracking]
```

### Estructura de Archivos

```mermaid
graph LR
    ROOT[developer-portfolio/] --> INDEX[index.html]
    ROOT --> STYLES[styles/]
    ROOT --> JS[js/]
    ROOT --> ASSETS[assets/]
    ROOT --> README[README.md]
    STYLES --> MAIN_CSS[main.css]
    STYLES --> RESP_CSS[responsive.css]
    JS --> MAIN_JS[main.js]
    JS --> PROJ_JS[projects.js]
    JS --> NAV_JS[navigation.js]
    ASSETS --> IMG[images/]
    ASSETS --> ICONS[icons/]
```

## Diagramas de Secuencia

### Flujo de Navegación Principal

```mermaid
sequenceDiagram
    participant U as Usuario
    participant NAV as Navegación
    participant DOM as DOM
    participant SEC as Secciones

    U->>NAV: Click en enlace de sección
    NAV->>NAV: preventDefault()
    NAV->>DOM: Obtener elemento destino
    DOM->>SEC: scrollIntoView (smooth)
    NAV->>NAV: Actualizar clase activa
    NAV->>NAV: Actualizar URL hash
```

### Flujo de Visualización de Proyecto

```mermaid
sequenceDiagram
    participant U as Usuario
    participant CARD as Tarjeta Proyecto
    participant MODAL as Modal/Preview
    participant EXT as Sitio Externo

    U->>CARD: Click "Ver Proyecto"
    CARD->>MODAL: Abrir modal con iframe
    MODAL->>EXT: Cargar URL del proyecto
    EXT-->>MODAL: Renderizar contenido
    U->>MODAL: Click "Cerrar" o ESC
    MODAL->>MODAL: Cerrar y limpiar iframe
    
    U->>CARD: Click "Ver Código"
    CARD->>EXT: Abrir GitHub repo (nueva pestaña)
```

### Flujo de Carga Inicial

```mermaid
sequenceDiagram
    participant B as Browser
    participant GH as GitHub Pages
    participant JS as JavaScript
    participant DATA as Datos Proyectos

    B->>GH: GET index.html
    GH-->>B: HTML + CSS + JS
    B->>JS: DOMContentLoaded
    JS->>DATA: Leer configuración proyectos
    DATA-->>JS: Array de proyectos
    JS->>JS: Renderizar tarjetas
    JS->>JS: Inicializar navegación
    JS->>JS: Configurar observers scroll
    JS->>B: Sitio interactivo listo
```

## Componentes e Interfaces

### Componente 1: Sistema de Navegación

**Propósito**: Gestionar la navegación entre secciones con scroll suave, menú responsive y tracking de sección activa.

**Interfaz**:
```javascript
// js/navigation.js
const Navigation = {
  init() {},              // Inicializar eventos y observers
  scrollToSection(id) {}, // Navegar a sección específica
  updateActiveLink() {},  // Actualizar enlace activo basado en scroll
  toggleMobileMenu() {},  // Abrir/cerrar menú hamburguesa
  closeMobileMenu() {}    // Cerrar menú móvil
};
```

**Responsabilidades**:
- Scroll suave al hacer click en enlaces de navegación
- Highlight del enlace activo según la posición de scroll (IntersectionObserver)
- Menú hamburguesa responsive para dispositivos móviles
- Cierre automático del menú al seleccionar una sección

### Componente 2: Sistema de Proyectos

**Propósito**: Renderizar tarjetas de proyectos dinámicamente desde datos estructurados y gestionar previsualizaciones.

**Interfaz**:
```javascript
// js/projects.js
const ProjectManager = {
  projects: [],                    // Array de datos de proyectos
  init() {},                       // Cargar y renderizar proyectos
  renderProjects() {},             // Generar HTML de tarjetas
  createProjectCard(project) {},   // Crear HTML de una tarjeta
  openPreview(projectUrl) {},      // Abrir modal con iframe
  closePreview() {}                // Cerrar modal de preview
};
```

**Responsabilidades**:
- Renderizado dinámico de tarjetas desde datos JSON
- Modal con iframe para preview del proyecto AWS/Kiro
- Enlaces externos a repositorios y demos
- Estructura escalable para añadir proyectos futuros

### Componente 3: Controlador Principal

**Propósito**: Orquestar la inicialización de todos los componentes y gestionar animaciones globales.

**Interfaz**:
```javascript
// js/main.js
const App = {
  init() {},                    // Punto de entrada principal
  setupScrollAnimations() {},   // Configurar animaciones al scroll
  setupThemeToggle() {},        // Tema claro/oscuro (opcional)
  handleResize() {}             // Manejar cambios de viewport
};
```

**Responsabilidades**:
- Inicialización coordinada de módulos
- Animaciones de entrada al hacer scroll (IntersectionObserver)
- Adaptación a cambios de tamaño de ventana

## Modelos de Datos

### Modelo: Project

```javascript
/**
 * @typedef {Object} Project
 * @property {string} id - Identificador único del proyecto
 * @property {string} title - Nombre del proyecto
 * @property {string} description - Descripción breve
 * @property {string[]} technologies - Tecnologías utilizadas
 * @property {string} imageUrl - Ruta a imagen/screenshot del proyecto
 * @property {string|null} liveUrl - URL del proyecto en vivo (null si no aplica)
 * @property {string|null} repoUrl - URL del repositorio en GitHub
 * @property {boolean} hasPreview - Si permite vista embebida en iframe
 * @property {string} category - Categoría del proyecto
 */

const projectSchema = {
  id: "string (required)",
  title: "string (required)",
  description: "string (required)",
  technologies: "string[] (required)",
  imageUrl: "string (required)",
  liveUrl: "string | null",
  repoUrl: "string | null",
  hasPreview: "boolean (default: false)",
  category: "string (required)"
};
```

**Reglas de Validación**:
- `id` debe ser único entre todos los proyectos
- `title` no puede estar vacío
- `technologies` debe tener al menos un elemento
- `hasPreview` solo debe ser `true` si `liveUrl` es accesible y permite iframes

### Modelo: Section

```javascript
/**
 * @typedef {Object} Section
 * @property {string} id - ID del elemento HTML de la sección
 * @property {string} label - Texto mostrado en navegación
 * @property {string} icon - Icono asociado (clase o SVG)
 */

const sections = [
  { id: "sobre-mi", label: "Sobre Mí", icon: "user" },
  { id: "formacion", label: "Formación", icon: "graduation-cap" },
  { id: "experiencia", label: "Experiencia", icon: "briefcase" },
  { id: "proyectos", label: "Proyectos", icon: "code" }
];
```

## Pseudocódigo Algorítmico

### Algoritmo: Renderizado Dinámico de Proyectos

```javascript
/**
 * ALGORITMO: renderProjects
 * INPUT: projects - Array de objetos Project
 * OUTPUT: HTML renderizado en el contenedor de proyectos
 * 
 * PRECONDICIONES:
 * - El contenedor #projects-grid existe en el DOM
 * - projects es un array válido (puede estar vacío)
 * - Cada elemento cumple el schema Project
 * 
 * POSTCONDICIONES:
 * - El contenedor muestra una tarjeta por cada proyecto
 * - Cada tarjeta tiene eventos de click configurados
 * - Si projects está vacío, muestra mensaje placeholder
 * 
 * INVARIANTE DE BUCLE:
 * - Después de cada iteración i, exactamente i tarjetas están en el DOM
 * - Cada tarjeta renderizada tiene sus event listeners adjuntos
 */
function renderProjects(projects) {
  const container = document.getElementById('projects-grid');
  container.innerHTML = '';

  if (projects.length === 0) {
    container.innerHTML = '<p class="no-projects">Próximamente más proyectos...</p>';
    return;
  }

  for (let i = 0; i < projects.length; i++) {
    const card = createProjectCard(projects[i]);
    container.appendChild(card);
    // INVARIANTE: container.children.length === i + 1
  }
}
```

### Algoritmo: Navegación con IntersectionObserver

```javascript
/**
 * ALGORITMO: setupScrollTracking
 * INPUT: sections - Array de IDs de secciones
 * OUTPUT: Observer activo que actualiza navegación
 * 
 * PRECONDICIONES:
 * - Todas las secciones referenciadas existen en el DOM
 * - La navegación tiene enlaces con href="#seccion-id"
 * - IntersectionObserver está soportado por el navegador
 * 
 * POSTCONDICIONES:
 * - Exactamente un enlace de navegación tiene clase 'active' en todo momento
 * - El enlace activo corresponde a la sección más visible en viewport
 * 
 * INVARIANTE:
 * - Siempre hay exactamente una sección considerada "activa"
 */
function setupScrollTracking(sections) {
  const navLinks = document.querySelectorAll('.nav-link');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Remover active de todos
        navLinks.forEach(link => link.classList.remove('active'));
        // Añadir active al correspondiente
        const activeLink = document.querySelector(
          `.nav-link[href="#${entry.target.id}"]`
        );
        if (activeLink) activeLink.classList.add('active');
      }
    });
  }, { threshold: 0.3 });

  sections.forEach(id => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
}
```

### Algoritmo: Modal de Preview de Proyecto

```javascript
/**
 * ALGORITMO: openProjectPreview
 * INPUT: projectUrl - URL del proyecto a previsualizar
 * OUTPUT: Modal visible con iframe cargando el proyecto
 * 
 * PRECONDICIONES:
 * - projectUrl es una URL válida y accesible
 * - El proyecto permite ser embebido en iframe (X-Frame-Options)
 * - El elemento #preview-modal existe en el DOM
 * 
 * POSTCONDICIONES:
 * - Modal es visible con overlay de fondo
 * - Iframe carga la URL especificada
 * - Scroll del body está deshabilitado
 * - Event listener de ESC está activo para cerrar
 * - Click en overlay cierra el modal
 * 
 * MANEJO DE ERRORES:
 * - Si iframe no carga: mostrar mensaje de error con enlace directo
 * - Si URL es null: abrir en nueva pestaña directamente
 */
function openProjectPreview(projectUrl) {
  if (!projectUrl) {
    console.warn('No preview URL available');
    return;
  }

  const modal = document.getElementById('preview-modal');
  const iframe = modal.querySelector('.preview-iframe');
  
  // Configurar iframe
  iframe.src = projectUrl;
  
  // Mostrar modal
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  
  // Configurar cierre
  const closeHandler = (e) => {
    if (e.key === 'Escape' || e.target === modal) {
      closePreview();
      document.removeEventListener('keydown', closeHandler);
    }
  };
  
  document.addEventListener('keydown', closeHandler);
  modal.addEventListener('click', closeHandler);
}

function closePreview() {
  const modal = document.getElementById('preview-modal');
  const iframe = modal.querySelector('.preview-iframe');
  
  modal.classList.remove('active');
  iframe.src = '';
  document.body.style.overflow = '';
}
```

## Funciones Clave con Especificaciones Formales

### Función: createProjectCard()

```javascript
/**
 * @param {Project} project - Datos del proyecto
 * @returns {HTMLElement} - Elemento article con la tarjeta del proyecto
 */
function createProjectCard(project) { /* ... */ }
```

**Precondiciones:**
- `project` no es null ni undefined
- `project.id` es un string no vacío
- `project.title` es un string no vacío
- `project.technologies` es un array con al menos 1 elemento

**Postcondiciones:**
- Retorna un elemento `<article>` con clase `project-card`
- El elemento contiene: imagen, título, descripción, tags de tecnología, botones de acción
- Si `project.hasPreview === true`, incluye botón "Ver Proyecto" que abre modal
- Si `project.repoUrl !== null`, incluye botón "Ver Código" con enlace externo
- El elemento tiene `data-project-id` igual a `project.id`

**Invariantes de Bucle:** N/A (sin bucles internos significativos)

### Función: toggleMobileMenu()

```javascript
/**
 * @returns {void}
 */
function toggleMobileMenu() { /* ... */ }
```

**Precondiciones:**
- Elemento `.nav-menu` existe en el DOM
- Elemento `.hamburger` existe en el DOM

**Postcondiciones:**
- Si menú estaba cerrado: se abre (clase `active` añadida)
- Si menú estaba abierto: se cierra (clase `active` removida)
- Atributo `aria-expanded` del hamburguesa se actualiza
- Animación CSS se ejecuta por transición de clase

### Función: initScrollAnimations()

```javascript
/**
 * @returns {void}
 */
function initScrollAnimations() { /* ... */ }
```

**Precondiciones:**
- Elementos con clase `.animate-on-scroll` existen en el DOM
- IntersectionObserver está soportado

**Postcondiciones:**
- Cada elemento `.animate-on-scroll` es observado
- Al entrar en viewport (threshold 0.1), se añade clase `.animated`
- Una vez animado, el observer deja de observar ese elemento (unobserve)
- Los elementos sin soporte de IntersectionObserver son visibles por defecto

## Ejemplo de Uso

### Datos de Proyectos (Configuración)

```javascript
// js/projects.js - Datos de proyectos
const projects = [
  {
    id: "proyecto-kiro-aws",
    title: "Aplicación Web con Kiro + AWS",
    description: "Aplicación web completa construida utilizando Kiro como entorno de desarrollo AI y desplegada en infraestructura AWS. Demuestra el uso de herramientas modernas de desarrollo asistido por IA.",
    technologies: ["Kiro", "AWS", "JavaScript", "HTML", "CSS"],
    imageUrl: "assets/images/proyecto-kiro.png",
    liveUrl: "https://mi-proyecto-kiro.aws-url.com",
    repoUrl: "https://github.com/usuario/proyecto-kiro-aws",
    hasPreview: true,
    category: "Web App"
  },
  {
    id: "sistema-ticketing",
    title: "Sistema de Ticketing - TFG",
    description: "Sistema de gestión de tickets desarrollado con Laravel como Trabajo Final de Grado del ciclo superior. Incluye gestión de usuarios, creación y seguimiento de incidencias, y panel de administración.",
    technologies: ["Laravel", "PHP", "MySQL", "Bootstrap"],
    imageUrl: "assets/images/ticketing-system.png",
    liveUrl: null,
    repoUrl: "https://github.com/usuario/sistema-ticketing-tfg",
    hasPreview: false,
    category: "Full Stack"
  }
];
```

### Estructura HTML Principal

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Portfolio - Desarrollador Web</title>
  <link rel="stylesheet" href="styles/main.css">
  <link rel="stylesheet" href="styles/responsive.css">
</head>
<body>
  <!-- Navegación -->
  <nav class="navbar" role="navigation" aria-label="Navegación principal">
    <div class="nav-brand">
      <a href="#inicio">Mi Portfolio</a>
    </div>
    <button class="hamburger" aria-expanded="false" aria-label="Menú">
      <span></span><span></span><span></span>
    </button>
    <ul class="nav-menu">
      <li><a href="#sobre-mi" class="nav-link">Sobre Mí</a></li>
      <li><a href="#formacion" class="nav-link">Formación</a></li>
      <li><a href="#experiencia" class="nav-link">Experiencia</a></li>
      <li><a href="#proyectos" class="nav-link">Proyectos</a></li>
    </ul>
  </nav>

  <!-- Secciones -->
  <main>
    <section id="sobre-mi" class="section animate-on-scroll">...</section>
    <section id="formacion" class="section animate-on-scroll">...</section>
    <section id="experiencia" class="section animate-on-scroll">...</section>
    <section id="proyectos" class="section animate-on-scroll">
      <div id="projects-grid" class="projects-grid"></div>
    </section>
  </main>

  <!-- Modal Preview -->
  <div id="preview-modal" class="modal" role="dialog" aria-modal="true">
    <div class="modal-content">
      <button class="modal-close" aria-label="Cerrar">&times;</button>
      <iframe class="preview-iframe" title="Preview del proyecto"></iframe>
    </div>
  </div>

  <!-- Scripts -->
  <script src="js/navigation.js"></script>
  <script src="js/projects.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
```

### Inicialización

```javascript
// js/main.js
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

const App = {
  init() {
    Navigation.init();
    ProjectManager.init();
    this.setupScrollAnimations();
  },

  setupScrollAnimations() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    elements.forEach(el => observer.observe(el));
  }
};
```

## Correctness Properties

*Una propiedad es una característica o comportamiento que debe ser verdadero en todas las ejecuciones válidas del sistema — esencialmente, una declaración formal sobre lo que el sistema debe hacer. Las propiedades sirven como puente entre especificaciones legibles y garantías de corrección verificables.*

### Property 1: Navegación scroll lleva a la sección correcta

*Para cualquier* enlace de navegación en el portfolio, al hacer click en él, la página debe desplazarse hasta la sección cuyo id coincide con el href del enlace, y el hash de la URL debe actualizarse con ese identificador.

**Validates: Requirements 2.1, 2.4, 3.3**

### Property 2: Invariante de enlace activo único

*Para cualquier* estado de scroll de la página, exactamente un enlace de navegación debe tener el estado activo, y ese enlace debe corresponder a la sección actualmente visible en el viewport.

**Validates: Requirements 2.2, 2.3**

### Property 3: Renderizado proporcional de proyectos

*Para cualquier* array de N proyectos válidos (N ≥ 1), el Sistema de Proyectos debe renderizar exactamente N tarjetas en el contenedor de proyectos.

**Validates: Requirements 4.1, 4.3**

### Property 4: Contenido completo en tarjetas de proyecto

*Para cualquier* proyecto válido, la tarjeta renderizada debe contener el título, la descripción, todas las tecnologías del array y la imagen del proyecto.

**Validates: Requirements 4.2**

### Property 5: Botones de acción condicionados por datos del proyecto

*Para cualquier* proyecto, el botón de preview solo debe aparecer si hasPreview es true y liveUrl está definido, y el botón "Ver Código" solo debe aparecer si repoUrl está definido. Si hasPreview es false o liveUrl es null, no debe mostrarse opción de preview.

**Validates: Requirements 5.1, 6.1, 6.3, 12.4**

### Property 6: Seguridad de enlaces externos

*Para cualquier* enlace externo renderizado en el portfolio (enlaces a repositorios, demos, proyectos en vivo), el elemento debe incluir los atributos rel="noopener noreferrer" y target="_blank".

**Validates: Requirements 6.2, 11.3**

### Property 7: Idempotencia de animaciones al scroll

*Para cualquier* sección con animación, la animación de entrada debe aplicarse exactamente una vez al entrar en el viewport. Si la sección sale y vuelve a entrar en el viewport, la animación no debe repetirse.

**Validates: Requirements 7.1, 7.2**

### Property 8: Accesibilidad y lazy loading de imágenes

*Para cualquier* imagen renderizada dinámicamente en una tarjeta de proyecto, la imagen debe tener un atributo alt descriptivo no vacío y un atributo loading="lazy".

**Validates: Requirements 8.4, 9.4**

### Property 9: Validación de integridad de datos de proyectos

*Para cualquier* conjunto de proyectos en el array de datos, todos los ids deben ser únicos, todos los títulos deben ser strings no vacíos, y todos los arrays de tecnologías deben contener al menos un elemento.

**Validates: Requirements 12.1, 12.2, 12.3**

## Manejo de Errores

### Escenario 1: Iframe no puede cargar proyecto

**Condición**: El sitio del proyecto no permite embebido (X-Frame-Options: DENY) o URL no accesible
**Respuesta**: Mostrar mensaje dentro del modal indicando que la preview no está disponible, con enlace directo al proyecto
**Recuperación**: Botón "Abrir en nueva pestaña" como fallback

### Escenario 2: JavaScript deshabilitado

**Condición**: El usuario tiene JavaScript deshabilitado en el navegador
**Respuesta**: El HTML incluye tarjetas de proyecto estáticas en un `<noscript>` con enlaces directos
**Recuperación**: Funcionalidad básica accesible sin JS (enlaces directos, navegación por anclas)

### Escenario 3: Imágenes no disponibles

**Condición**: Las imágenes de proyecto no cargan (404 o red lenta)
**Respuesta**: Placeholder CSS con gradiente y nombre del proyecto como texto
**Recuperación**: Atributo `loading="lazy"` y `alt` descriptivo en todas las imágenes

### Escenario 4: Viewport muy estrecho (< 320px)

**Condición**: Pantalla extremadamente pequeña
**Respuesta**: Layout se adapta a una columna con tipografía reducida proporcionalmente
**Recuperación**: Media queries con min-width progresivas garantizan legibilidad

## Estrategia de Testing

### Testing Manual

Al ser un sitio estático sin framework de testing, la validación se realiza mediante:

1. **Validación HTML**: W3C Markup Validator para asegurar HTML semántico válido
2. **Validación CSS**: W3C CSS Validator
3. **Testing Responsive**: Chrome DevTools device emulation en breakpoints clave (320px, 768px, 1024px, 1440px)
4. **Testing de Accesibilidad**: Lighthouse audit + verificación manual de navegación por teclado
5. **Testing Cross-Browser**: Chrome, Firefox, Safari, Edge

### Property-Based Testing (Conceptual)

Aunque no se implementa un framework de testing formal, estas propiedades se verifican manualmente:

- **Propiedad de Escalabilidad**: Añadir N proyectos al array resulta en exactamente N tarjetas renderizadas
- **Propiedad de Navegación**: Click en cualquier nav-link resulta en scroll a la sección correcta
- **Propiedad de Responsive**: En cualquier viewport width, todo el contenido es accesible y legible
- **Propiedad de Accesibilidad**: Toda funcionalidad es alcanzable via teclado (Tab, Enter, Escape)

### Checklist de Deploy

- [ ] HTML válido (W3C)
- [ ] CSS válido (W3C)
- [ ] Lighthouse Performance > 90
- [ ] Lighthouse Accessibility > 90
- [ ] Links funcionales (internos y externos)
- [ ] Responsive en todos los breakpoints
- [ ] Imágenes optimizadas (WebP con fallback)
- [ ] Meta tags para SEO y compartir en redes

## Consideraciones de Rendimiento

- **Sin dependencias externas**: No jQuery, no frameworks CSS pesados → bundle mínimo
- **CSS crítico inline**: Estilos above-the-fold inline en `<head>` para First Contentful Paint rápido
- **Lazy loading de imágenes**: `loading="lazy"` en imágenes below-the-fold
- **Minificación**: CSS y JS minificados para producción (puede hacerse con herramienta CLI simple)
- **Caché de GitHub Pages**: Aprovecha CDN de GitHub para tiempos de respuesta globales
- **Imágenes WebP**: Formato moderno con fallback PNG/JPG para navegadores antiguos

## Consideraciones de Seguridad

- **Sin datos sensibles**: El portfolio es 100% público, sin formularios ni autenticación
- **Iframe sandboxing**: Preview de proyectos usa atributo `sandbox` para limitar capacidades del iframe
- **Enlaces externos**: Todos con `rel="noopener noreferrer"` para prevenir tab-napping
- **Content Security Policy**: Meta tag CSP básico para prevenir inyección de scripts
- **HTTPS**: GitHub Pages sirve por defecto sobre HTTPS

## Dependencias

### Dependencias de Producción
- **Ninguna**: Sitio construido con HTML, CSS y JavaScript vanilla
- **Fuentes**: Google Fonts (opcional, puede usar system fonts para mayor rendimiento)
- **Iconos**: SVG inline o sprite de iconos (sin dependencia de Font Awesome CDN)

### Dependencias de Desarrollo
- **Git**: Control de versiones y deploy a GitHub Pages
- **Editor de código**: VS Code / Kiro
- **Navegador moderno**: Para desarrollo y testing

### Servicios Externos
- **GitHub Pages**: Hosting estático gratuito
- **GitHub**: Repositorio de código fuente
