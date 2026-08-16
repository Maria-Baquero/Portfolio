# Requirements Document

## Introduction

Este documento define los requisitos para un portfolio web moderno de un desarrollador junior. El sitio es estático (HTML, CSS, JavaScript vanilla), responsive y desplegable en GitHub Pages. Presenta secciones de información personal, formación académica, experiencia laboral (prácticas en programación) y proyectos destacados con funcionalidad de preview embebido.

## Glossary

- **Portfolio**: Sitio web estático que presenta la información profesional del desarrollador
- **Sistema_de_Navegación**: Componente JavaScript que gestiona el scroll suave, menú hamburguesa y tracking de sección activa
- **Sistema_de_Proyectos**: Componente JavaScript que renderiza tarjetas de proyectos dinámicamente desde datos estructurados y gestiona previsualizaciones
- **Controlador_Principal**: Módulo JavaScript que orquesta la inicialización de componentes y animaciones
- **Tarjeta_de_Proyecto**: Elemento HTML article que muestra la información de un proyecto individual
- **Modal_Preview**: Diálogo modal que contiene un iframe para previsualizar proyectos en vivo
- **Menú_Hamburguesa**: Botón de navegación visible en dispositivos móviles que despliega el menú principal
- **Sección**: Bloque HTML semántico que agrupa contenido temático del portfolio (Sobre Mí, Formación, Experiencia, Proyectos)
- **Proyecto**: Objeto de datos estructurado con id, título, descripción, tecnologías, URLs y categoría

## Requirements

### Requirement 1: Estructura de Secciones del Portfolio

**User Story:** Como visitante del portfolio, quiero ver secciones organizadas de información del desarrollador, para poder conocer su perfil profesional de forma clara.

#### Acceptance Criteria

1. THE Portfolio SHALL presentar una sección "Sobre Mí" implementada como un elemento HTML semántico `<section>` con id "sobre-mi" y un encabezado visible que contenga el nombre de la sección
2. THE Portfolio SHALL presentar una sección "Formación" implementada como un elemento HTML semántico `<section>` con id "formacion" y un encabezado visible que contenga el nombre de la sección
3. THE Portfolio SHALL presentar una sección "Experiencia" implementada como un elemento HTML semántico `<section>` con id "experiencia" y un encabezado visible que contenga el nombre de la sección
4. THE Portfolio SHALL presentar una sección "Proyectos" implementada como un elemento HTML semántico `<section>` con id "proyectos" y un encabezado visible que contenga el nombre de la sección
5. THE Portfolio SHALL organizar las secciones en el orden secuencial dentro del DOM: Sobre Mí, Formación, Experiencia, Proyectos
6. THE Portfolio SHALL renderizar cada Sección con al menos un elemento de contenido visible además de su encabezado

### Requirement 2: Sistema de Navegación

**User Story:** Como visitante del portfolio, quiero navegar entre secciones de forma fluida, para poder acceder rápidamente al contenido que me interesa.

#### Acceptance Criteria

1. WHEN un visitante hace click en un enlace de navegación, THE Sistema_de_Navegación SHALL realizar scroll suave (behavior: smooth) hasta la sección correspondiente cuyo id coincide con el href del enlace
2. WHILE el visitante hace scroll por la página, THE Sistema_de_Navegación SHALL resaltar el enlace de navegación correspondiente a la sección visible utilizando un IntersectionObserver con threshold de 0.3
3. THE Sistema_de_Navegación SHALL mantener exactamente un enlace de navegación con estado activo (clase CSS 'active') en todo momento
4. WHEN un visitante hace click en un enlace de navegación, THE Sistema_de_Navegación SHALL actualizar el hash de la URL con el identificador de la sección destino sin provocar un salto brusco de la página

### Requirement 3: Navegación Responsive (Menú Hamburguesa)

**User Story:** Como visitante en dispositivo móvil, quiero acceder al menú de navegación mediante un botón hamburguesa, para poder navegar cómodamente en pantallas pequeñas.

#### Acceptance Criteria

1. WHILE el ancho del viewport es menor a 768px, THE Sistema_de_Navegación SHALL mostrar el Menú_Hamburguesa y ocultar los enlaces de navegación en línea
2. WHEN un visitante pulsa el Menú_Hamburguesa, THE Sistema_de_Navegación SHALL desplegar el menú de navegación y actualizar el atributo aria-expanded a true
3. WHEN un visitante selecciona una sección desde el menú desplegado, THE Sistema_de_Navegación SHALL cerrar el menú automáticamente, actualizar aria-expanded a false, y navegar a la sección seleccionada
4. WHEN un visitante pulsa de nuevo el Menú_Hamburguesa estando el menú desplegado, THE Sistema_de_Navegación SHALL cerrar el menú y actualizar el atributo aria-expanded a false
5. WHEN el viewport se redimensiona a un ancho mayor o igual a 768px mientras el menú está desplegado, THE Sistema_de_Navegación SHALL cerrar el menú y mostrar los enlaces de navegación en línea

### Requirement 4: Renderizado Dinámico de Proyectos

**User Story:** Como desarrollador del portfolio, quiero que los proyectos se rendericen dinámicamente desde datos estructurados, para poder añadir nuevos proyectos sin modificar el HTML.

#### Acceptance Criteria

1. WHEN la página se carga completamente, THE Sistema_de_Proyectos SHALL renderizar una Tarjeta_de_Proyecto por cada proyecto definido en el array de datos, respetando el orden en que aparecen en dicho array
2. THE Sistema_de_Proyectos SHALL mostrar en cada Tarjeta_de_Proyecto el título, descripción, tecnologías utilizadas e imagen del proyecto
3. IF un Proyecto no tiene imagen definida, THEN THE Sistema_de_Proyectos SHALL mostrar una imagen placeholder por defecto en la Tarjeta_de_Proyecto
4. WHEN un nuevo Proyecto es añadido al array de datos, THE Sistema_de_Proyectos SHALL renderizarlo automáticamente en la siguiente carga de página sin requerir modificaciones en archivos HTML, CSS u otros módulos JavaScript
5. IF el array de proyectos está vacío, THEN THE Sistema_de_Proyectos SHALL mostrar un mensaje placeholder indicando que próximamente habrá más proyectos en lugar de la cuadrícula de tarjetas

### Requirement 5: Preview de Proyectos con Iframe

**User Story:** Como visitante del portfolio, quiero previsualizar el proyecto desplegado en AWS directamente en el sitio, para poder evaluarlo sin salir de la página.

#### Acceptance Criteria

1. WHEN un visitante hace click en "Ver Proyecto" en una tarjeta con hasPreview activado, THE Sistema_de_Proyectos SHALL abrir el Modal_Preview con un iframe cargando la URL del proyecto y mostrar un indicador de carga hasta que el iframe dispare el evento load o se agote el tiempo de espera
2. WHILE el Modal_Preview está abierto, THE Sistema_de_Proyectos SHALL deshabilitar el scroll de la página principal
3. WHEN un visitante pulsa la tecla Escape o hace click fuera del contenido del modal, THE Sistema_de_Proyectos SHALL cerrar el Modal_Preview, establecer el src del iframe a vacío y restaurar el scroll de la página principal
4. WHEN un visitante hace click en el botón de cerrar del modal, THE Sistema_de_Proyectos SHALL cerrar el Modal_Preview, establecer el src del iframe a vacío y restaurar el scroll de la página principal
5. IF el iframe no dispara el evento load en un máximo de 10 segundos tras la apertura del Modal_Preview, THEN THE Sistema_de_Proyectos SHALL ocultar el iframe, mostrar un mensaje indicando que la preview no está disponible y presentar un enlace directo a la URL del proyecto que se abra en nueva pestaña

### Requirement 6: Enlaces Externos de Proyectos

**User Story:** Como visitante del portfolio, quiero acceder al código fuente y demos de los proyectos, para poder explorarlos en detalle.

#### Acceptance Criteria

1. WHEN un Proyecto tiene repoUrl definido como cadena no vacía, THE Tarjeta_de_Proyecto SHALL mostrar un botón "Ver Código" que abre el repositorio en una nueva pestaña mediante target="_blank"
2. THE Portfolio SHALL incluir los atributos rel="noopener noreferrer" y target="_blank" en todos los enlaces externos de las tarjetas de proyecto
3. IF un Proyecto no tiene liveUrl definido como cadena no vacía, THEN THE Tarjeta_de_Proyecto SHALL omitir el botón de preview
4. IF un Proyecto no tiene repoUrl definido como cadena no vacía, THEN THE Tarjeta_de_Proyecto SHALL omitir el botón "Ver Código"

### Requirement 7: Animaciones al Scroll

**User Story:** Como visitante del portfolio, quiero que los elementos aparezcan con animaciones suaves al hacer scroll, para una experiencia visual atractiva.

#### Acceptance Criteria

1. WHEN una Sección con clase animate-on-scroll entra en el viewport con al menos un 10% de visibilidad (threshold 0.1), THE Controlador_Principal SHALL añadir la clase CSS 'animated' al elemento exactamente una vez
2. WHEN una Sección ya ha sido animada (tiene clase 'animated'), THE Controlador_Principal SHALL invocar unobserve sobre ese elemento para dejar de observarlo
3. IF el navegador no soporta IntersectionObserver, THEN THE Controlador_Principal SHALL añadir la clase 'animated' a todos los elementos animate-on-scroll inmediatamente durante la inicialización
4. THE Portfolio SHALL respetar la preferencia del usuario prefers-reduced-motion: si está activada, las animaciones de entrada se aplicarán sin transición visual (la clase 'animated' se añade pero sin efecto de transición)
5. WHEN la página se carga por primera vez, THE Controlador_Principal SHALL ocultar los elementos animate-on-scroll mediante CSS (opacity: 0) hasta que el observer los active

### Requirement 8: Accesibilidad

**User Story:** Como visitante con diversidad funcional, quiero que el portfolio sea accesible mediante teclado y tecnologías asistivas, para poder navegar el contenido sin barreras.

#### Acceptance Criteria

1. THE Portfolio SHALL incluir en el elemento de navegación los atributos role="navigation", aria-label con el nombre del menú, y aria-expanded indicando el estado del Menú_Hamburguesa
2. WHEN el Modal_Preview se abre, THE Sistema_de_Proyectos SHALL asignar los atributos role="dialog" y aria-modal="true" al modal, mover el foco al primer elemento interactivo dentro del modal, y restringir la navegación por teclado únicamente a los elementos dentro del modal
3. WHEN el Modal_Preview se cierra, THE Sistema_de_Proyectos SHALL devolver el foco al elemento que activó la apertura del modal
4. THE Portfolio SHALL permitir alcanzar y activar todos los elementos interactivos mediante la tecla Tab para navegación secuencial, Enter para activar enlaces y botones, y Escape para cerrar el Modal_Preview y el Menú_Hamburguesa
5. THE Portfolio SHALL incluir un atributo alt con texto que identifique el contenido de la imagen en todas las imágenes informativas, y un atributo alt vacío (alt="") en las imágenes decorativas
6. THE Portfolio SHALL mantener un orden de foco por teclado que siga la secuencia visual de los elementos en la página, de arriba a abajo y de izquierda a derecha

### Requirement 9: Diseño Responsive

**User Story:** Como visitante, quiero que el portfolio se vea correctamente en cualquier dispositivo, para poder consultarlo desde mi móvil, tablet u ordenador.

#### Acceptance Criteria

1. THE Portfolio SHALL adaptar su layout a los breakpoints 320px, 768px, 1024px y 1440px
2. WHILE el viewport es menor a 768px, THE Portfolio SHALL mostrar el contenido en una sola columna
3. THE Portfolio SHALL renderizar todo su contenido sin generar scroll horizontal en cualquier ancho de viewport entre 320px y 1440px
4. THE Portfolio SHALL mostrar todo el texto del cuerpo con un tamaño mínimo de 16px y los elementos interactivos con un área táctil mínima de 44x44px en viewports menores a 768px
5. THE Portfolio SHALL utilizar imágenes con carga diferida (loading="lazy") para elementos fuera del viewport inicial

### Requirement 10: Rendimiento y Despliegue

**User Story:** Como desarrollador del portfolio, quiero que el sitio se cargue rápidamente y se despliegue fácilmente en GitHub Pages, para ofrecer una experiencia óptima sin infraestructura compleja.

#### Acceptance Criteria

1. THE Portfolio SHALL funcionar sin enlaces a CDNs externos, sin paquetes npm, y sin hojas de estilo o scripts cargados desde dominios de terceros
2. THE Portfolio SHALL ser desplegable directamente en GitHub Pages sin proceso de build, transpilación ni bundling
3. THE Portfolio SHALL servir contenido exclusivamente sobre HTTPS a través del CDN de GitHub Pages
4. IF JavaScript está deshabilitado en el navegador, THEN THE Portfolio SHALL mostrar mediante un bloque noscript el nombre del desarrollador, los títulos de las secciones y enlaces directos a los repositorios de cada proyecto
5. THE Portfolio SHALL tener un peso total de página (HTML, CSS, JavaScript e imágenes visibles en el viewport inicial) no superior a 3 MB en la carga inicial

### Requirement 11: Seguridad

**User Story:** Como visitante del portfolio, quiero que el sitio sea seguro y no exponga mi navegador a vulnerabilidades, para navegar con confianza.

#### Acceptance Criteria

1. THE Modal_Preview SHALL aplicar el atributo sandbox="allow-scripts allow-same-origin" al iframe para limitar las capacidades del contenido embebido mientras permite la funcionalidad necesaria del proyecto
2. THE Portfolio SHALL incluir una meta tag Content-Security-Policy que restrinja script-src a 'self' y style-src a 'self' y 'unsafe-inline'
3. THE Portfolio SHALL incluir los atributos rel="noopener noreferrer" y target="_blank" en todos los elementos anchor que enlacen a dominios distintos al del portfolio

### Requirement 12: Validación de Datos de Proyectos

**User Story:** Como desarrollador del portfolio, quiero que los datos de proyectos sigan un esquema consistente, para evitar errores en el renderizado.

#### Acceptance Criteria

1. THE Sistema_de_Proyectos SHALL requerir que cada Proyecto tenga un id de tipo string, no vacío y único entre todos los proyectos del array
2. THE Sistema_de_Proyectos SHALL requerir que cada Proyecto tenga un título de tipo string no vacío
3. THE Sistema_de_Proyectos SHALL requerir que cada Proyecto tenga un array technologies con al menos un elemento de tipo string no vacío
4. WHEN un Proyecto tiene hasPreview con valor true, THE Sistema_de_Proyectos SHALL verificar que liveUrl es un string no vacío antes de habilitar el botón de preview; IF liveUrl es null, undefined o vacío, THEN SHALL omitir el botón de preview para ese proyecto
5. IF un Proyecto no cumple las validaciones de id, título o tecnologías, THEN THE Sistema_de_Proyectos SHALL omitir ese proyecto del renderizado y registrar un mensaje de advertencia en la consola del navegador
