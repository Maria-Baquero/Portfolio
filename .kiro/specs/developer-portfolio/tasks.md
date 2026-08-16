# Implementation Plan: Developer Portfolio

## Overview

Implementación de un portfolio web estático moderno para un desarrollador junior usando HTML semántico, CSS responsive y JavaScript vanilla. El sitio se construye de forma modular con tres componentes JavaScript principales (navegación, proyectos, controlador principal) y se despliega directamente en GitHub Pages sin build tools.

## Tasks

- [x] 1. Set up project structure and base HTML
  - [x] 1.1 Create directory structure and index.html with semantic sections
    - Create `styles/`, `js/`, and `assets/images/` directories
    - Create `index.html` with full semantic HTML structure: nav, main with 4 sections (sobre-mi, formacion, experiencia, proyectos), preview modal, noscript fallback, meta tags (viewport, charset, CSP), and script/style links
    - Include aria attributes on nav (role="navigation", aria-label), hamburger button (aria-expanded), and modal (role="dialog", aria-modal="true")
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 8.1, 10.2, 10.4, 11.2_

  - [x] 1.2 Create main.css with base styles, layout, and component styles
    - Define CSS custom properties for colors, spacing, typography
    - Style navbar, sections, project cards, modal overlay, and animations
    - Include `.animate-on-scroll` initial state (opacity: 0) and `.animated` final state
    - Add `prefers-reduced-motion` media query to disable transitions
    - Style project grid, card layout, technology tags, action buttons
    - _Requirements: 7.4, 7.5, 9.4_

  - [x] 1.3 Create responsive.css with media queries for all breakpoints
    - Implement mobile-first responsive layout for breakpoints: 320px, 768px, 1024px, 1440px
    - Single column layout below 768px, hamburger menu visibility rules
    - Minimum font size 16px, touch target 44x44px on mobile
    - Ensure no horizontal scroll at any viewport width between 320px and 1440px
    - _Requirements: 3.1, 9.1, 9.2, 9.3, 9.4_

- [x] 2. Implement Navigation System
  - [x] 2.1 Implement js/navigation.js with scroll tracking and smooth navigation
    - Create `Navigation` object with `init()`, `scrollToSection(id)`, `updateActiveLink()`, `toggleMobileMenu()`, `closeMobileMenu()` methods
    - Implement smooth scroll using `scrollIntoView({ behavior: 'smooth' })` on nav link click
    - Set up IntersectionObserver with threshold 0.3 for active section tracking
    - Ensure exactly one nav link has 'active' class at all times
    - Update URL hash on navigation without causing page jump
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [x] 2.2 Implement hamburger menu toggle and responsive behavior
    - Toggle menu open/close on hamburger click, update `aria-expanded` attribute
    - Close menu automatically when a section is selected
    - Close menu when viewport resizes to >= 768px (window resize listener)
    - Close menu on Escape key press
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 8.4_

  - [x] 2.3 Write property tests for navigation system
    - **Property 1: Navegación scroll lleva a la sección correcta**
    - **Property 2: Invariante de enlace activo único**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4**

- [x] 3. Checkpoint - Verify navigation
  - Ensure navigation works correctly with smooth scroll, active link tracking, and responsive hamburger menu. Ask the user if questions arise.

- [x] 4. Implement Project System
  - [x] 4.1 Implement js/projects.js with data model and dynamic rendering
    - Define projects array with structured data (id, title, description, technologies, imageUrl, liveUrl, repoUrl, hasPreview, category)
    - Create `ProjectManager` object with `init()`, `renderProjects()`, `createProjectCard(project)`, `openPreview(url)`, `closePreview()` methods
    - Implement data validation: skip projects with invalid id/title/technologies, log console warning
    - Render project cards dynamically into `#projects-grid` container
    - Show placeholder message when projects array is empty
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 12.1, 12.2, 12.3, 12.5_

  - [x] 4.2 Implement project card creation with conditional buttons and accessibility
    - Create `<article>` elements with class `project-card` and `data-project-id`
    - Include image with `alt` attribute and `loading="lazy"`
    - Render technology tags from array
    - Conditionally show "Ver Proyecto" button only if `hasPreview === true` AND `liveUrl` is non-empty string
    - Conditionally show "Ver Código" button only if `repoUrl` is non-empty string
    - Add `rel="noopener noreferrer"` and `target="_blank"` on all external links
    - Handle missing images with CSS placeholder fallback
    - _Requirements: 4.2, 4.3, 5.1, 6.1, 6.2, 6.3, 6.4, 8.5, 9.5, 11.3, 12.4_

  - [x] 4.3 Write property tests for project rendering
    - **Property 3: Renderizado proporcional de proyectos**
    - **Property 4: Contenido completo en tarjetas de proyecto**
    - **Property 5: Botones de acción condicionados por datos del proyecto**
    - **Property 6: Seguridad de enlaces externos**
    - **Property 8: Accesibilidad y lazy loading de imágenes**
    - **Property 9: Validación de integridad de datos de proyectos**
    - **Validates: Requirements 4.1, 4.2, 4.3, 5.1, 6.1, 6.2, 6.3, 8.5, 9.5, 11.3, 12.1, 12.2, 12.3, 12.4**

- [x] 5. Implement Modal Preview System
  - [x] 5.1 Implement iframe modal preview with loading state and timeout
    - Open modal on "Ver Proyecto" click: set iframe src, show modal, disable body scroll
    - Show loading indicator until iframe fires `load` event or 10-second timeout
    - On timeout: hide iframe, show error message with direct link to project URL
    - Apply `sandbox="allow-scripts allow-same-origin"` to iframe
    - _Requirements: 5.1, 5.2, 5.5, 11.1_

  - [x] 5.2 Implement modal close behavior and focus management
    - Close modal on: Escape key, click outside modal content, close button click
    - On close: remove 'active' class, clear iframe src, restore body scroll
    - Trap focus inside modal while open (Tab cycles within modal elements)
    - Return focus to triggering element on close
    - _Requirements: 5.3, 5.4, 8.2, 8.3, 8.4_

- [x] 6. Implement Main Controller and Scroll Animations
  - [x] 6.1 Implement js/main.js as application entry point
    - Create `App` object with `init()`, `setupScrollAnimations()`, `handleResize()` methods
    - Initialize Navigation and ProjectManager on DOMContentLoaded
    - Set up IntersectionObserver for `.animate-on-scroll` elements with threshold 0.1
    - Add 'animated' class once on intersection, then unobserve
    - Fallback: if IntersectionObserver not supported, add 'animated' to all elements immediately
    - _Requirements: 7.1, 7.2, 7.3_

  - [x] 6.2 Write property test for scroll animations
    - **Property 7: Idempotencia de animaciones al scroll**
    - **Validates: Requirements 7.1, 7.2**

- [x] 7. Checkpoint - Full integration verification
  - Ensure all components work together: navigation, projects rendering, modal preview, animations. Verify responsive behavior across breakpoints. Ask the user if questions arise.

- [x] 8. Final polish and deployment readiness
  - [x] 8.1 Add sample content, placeholder images, and noscript fallback
    - Add representative content to About, Education, Experience sections
    - Create or add placeholder images for projects in `assets/images/`
    - Implement `<noscript>` block with developer name, section titles, and direct repo links
    - Verify total initial page weight is under 3 MB
    - _Requirements: 1.6, 10.1, 10.4, 10.5_

  - [x] 8.2 Create README.md with project documentation
    - Include project description, setup instructions, deployment steps for GitHub Pages
    - Document how to add new projects to the data array
    - _Requirements: 10.2_

- [x] 9. Final checkpoint - Complete verification
  - Ensure all tests pass, validate HTML and CSS, verify accessibility with keyboard navigation, confirm responsive layout at all breakpoints. Ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- The site uses no external dependencies — HTML, CSS, and vanilla JavaScript only
- All JavaScript modules follow the object literal pattern defined in the design
- Deployment is direct to GitHub Pages with no build step required

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["2.1", "4.1"] },
    { "id": 3, "tasks": ["2.2", "4.2"] },
    { "id": 4, "tasks": ["2.3", "4.3", "5.1"] },
    { "id": 5, "tasks": ["5.2", "6.1"] },
    { "id": 6, "tasks": ["6.2", "8.1"] },
    { "id": 7, "tasks": ["8.2"] }
  ]
}
```
