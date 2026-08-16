/**
 * Sistema de Proyectos - Portfolio Developer
 * Renderiza tarjetas de proyectos dinámicamente desde datos estructurados
 * y gestiona previsualizaciones.
 */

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

/** @type {Project[]} */
const projects = [
  {
    id: "clinica-veterinaria",
    title: "Clínica Veterinaria - Gestión de Citas",
    description:
      "Aplicación web full stack para la gestión de una clínica veterinaria: clientes, mascotas y citas médicas. Construida con Kiro como entorno de desarrollo asistido por IA y probada en despliegue sobre infraestructura AWS. Incluye autenticación con JWT, validación de datos con Zod y una API REST completa.",
    technologies: [
      "React 19",
      "TypeScript",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Tailwind CSS",
      "TanStack Query",
      "JWT",
    ],
    imageUrl: "assets/images/proyecto-kiro.svg",
    liveUrl: "demos/veterinary/index.html",
    repoUrl: "https://github.com/Maria-Baquero/AWSProject.git",
    hasPreview: true,
    category: "Full Stack",
  },
  {
    id: "sistema-ticketing",
    title: "Sistema de Ticketing - TFG",
    description:
      "Sistema de gestión de tickets desarrollado con Laravel como Trabajo Final de Grado del ciclo superior. Incluye gestión de usuarios, creación y seguimiento de incidencias, y panel de administración.",
    technologies: ["Laravel", "PHP", "MySQL", "Bootstrap"],
    imageUrl: "assets/images/ticketing-system.svg",
    liveUrl: "demos/ticketing/index.html",
    repoUrl: "https://github.com/Maria-Baquero/Ticketing.git",
    hasPreview: true,
    category: "Full Stack",
  },
];

const ProjectManager = {
  /**
   * Inicializa el sistema de proyectos: valida datos y renderiza tarjetas.
   */
  init() {
    this.renderProjects();
  },

  /**
   * Valida un proyecto individual contra el esquema requerido.
   * @param {*} project - Objeto a validar
   * @param {Set<string>} seenIds - Conjunto de IDs ya procesados para detectar duplicados
   * @returns {boolean} true si el proyecto es válido
   */
  validateProject(project, seenIds) {
    if (!project || typeof project !== "object") {
      console.warn(
        "[ProjectManager] Proyecto omitido: no es un objeto válido.",
      );
      return false;
    }

    if (typeof project.id !== "string" || project.id.trim() === "") {
      console.warn(
        "[ProjectManager] Proyecto omitido: id debe ser un string no vacío.",
        project,
      );
      return false;
    }

    if (seenIds.has(project.id)) {
      console.warn(
        `[ProjectManager] Proyecto omitido: id duplicado "${project.id}".`,
        project,
      );
      return false;
    }

    if (typeof project.title !== "string" || project.title.trim() === "") {
      console.warn(
        `[ProjectManager] Proyecto omitido (id: "${project.id}"): title debe ser un string no vacío.`,
        project,
      );
      return false;
    }

    if (
      !Array.isArray(project.technologies) ||
      project.technologies.length === 0
    ) {
      console.warn(
        `[ProjectManager] Proyecto omitido (id: "${project.id}"): technologies debe ser un array con al menos un elemento.`,
        project,
      );
      return false;
    }

    // Verify all technology entries are non-empty strings
    const hasValidTech = project.technologies.every(
      (tech) => typeof tech === "string" && tech.trim() !== "",
    );
    if (!hasValidTech) {
      console.warn(
        `[ProjectManager] Proyecto omitido (id: "${project.id}"): todas las tecnologías deben ser strings no vacíos.`,
        project,
      );
      return false;
    }

    return true;
  },

  /**
   * Renderiza los proyectos en el contenedor #projects-grid.
   * Valida cada proyecto, omite los inválidos y muestra placeholder si no hay proyectos.
   */
  renderProjects() {
    const container = document.getElementById("projects-grid");
    if (!container) {
      console.warn(
        "[ProjectManager] Contenedor #projects-grid no encontrado en el DOM.",
      );
      return;
    }

    container.innerHTML = "";

    // Validate and filter projects
    const seenIds = new Set();
    const validProjects = [];

    for (const project of projects) {
      if (this.validateProject(project, seenIds)) {
        seenIds.add(project.id);
        validProjects.push(project);
      }
    }

    // Show placeholder if no valid projects
    if (validProjects.length === 0) {
      const placeholder = document.createElement("p");
      placeholder.className = "no-projects";
      placeholder.textContent = "Próximamente más proyectos...";
      container.appendChild(placeholder);
      return;
    }

    // Render each valid project card
    for (const project of validProjects) {
      const card = this.createProjectCard(project);
      container.appendChild(card);
    }
  },

  /**
   * Crea el elemento HTML de una tarjeta de proyecto.
   * @param {Project} project - Datos del proyecto
   * @returns {HTMLElement} Elemento article con la tarjeta del proyecto
   */
  createProjectCard(project) {
    const article = document.createElement("article");
    article.className = "project-card";
    article.setAttribute("data-project-id", project.id);

    // Image section
    const imageContainer = document.createElement("div");
    imageContainer.className = "card-image";

    const img = document.createElement("img");
    img.src = project.imageUrl;
    img.alt = project.title;
    img.loading = "lazy";
    img.onerror = function () {
      this.style.display = "none";
      imageContainer.classList.add("image-placeholder");
      imageContainer.setAttribute("aria-label", project.title);
    };
    imageContainer.appendChild(img);

    // Card content section
    const content = document.createElement("div");
    content.className = "card-content";

    const title = document.createElement("h3");
    title.textContent = project.title;

    const description = document.createElement("p");
    description.textContent = project.description;

    // Technology tags
    const techTags = document.createElement("div");
    techTags.className = "tech-tags";
    for (const tech of project.technologies) {
      const tag = document.createElement("span");
      tag.className = "tech-tag";
      tag.textContent = tech;
      techTags.appendChild(tag);
    }

    content.appendChild(title);
    content.appendChild(description);
    content.appendChild(techTags);

    // Action buttons
    const actions = document.createElement("div");
    actions.className = "card-actions";

    // "Ver Proyecto" button: only if hasPreview === true AND liveUrl is a non-empty string
    if (
      project.hasPreview === true &&
      typeof project.liveUrl === "string" &&
      project.liveUrl.trim() !== ""
    ) {
      const previewBtn = document.createElement("a");
      previewBtn.className = "btn btn-primary";
      previewBtn.textContent = "Ver Proyecto";
      previewBtn.href = project.liveUrl;
      previewBtn.target = "_blank";
      previewBtn.rel = "noopener noreferrer";
      previewBtn.setAttribute("role", "button");
      previewBtn.addEventListener("click", (e) => {
        e.preventDefault();
        ProjectManager.openPreview(project.liveUrl);
      });
      actions.appendChild(previewBtn);
    }

    // "Ver Código" button: only if repoUrl is a non-empty string
    if (typeof project.repoUrl === "string" && project.repoUrl.trim() !== "") {
      const repoLink = document.createElement("a");
      repoLink.className = "btn btn-secondary";
      repoLink.textContent = "Ver Código";
      repoLink.href = project.repoUrl;
      repoLink.target = "_blank";
      repoLink.rel = "noopener noreferrer";
      actions.appendChild(repoLink);
    }

    content.appendChild(actions);

    // Assemble card
    article.appendChild(imageContainer);
    article.appendChild(content);

    return article;
  },

  /** @type {number|null} Timeout ID for iframe load timeout */
  _previewTimeoutId: null,

  /** @type {string|null} Current project URL being previewed */
  _currentPreviewUrl: null,

  /** @type {HTMLElement|null} Element that triggered the modal open */
  _triggerElement: null,

  /** @type {Function|null} Bound keydown handler for modal */
  _modalKeydownHandler: null,

  /** @type {Function|null} Bound click handler for modal overlay */
  _modalClickHandler: null,

  /**
   * Abre el modal de preview con un iframe cargando la URL del proyecto.
   * Shows a loading indicator until iframe loads or 10-second timeout expires.
   * @param {string} url - URL del proyecto a previsualizar
   */
  openPreview(url) {
    if (!url) {
      console.warn("[ProjectManager] No preview URL available.");
      return;
    }

    const modal = document.getElementById("preview-modal");
    if (!modal) {
      console.warn(
        "[ProjectManager] Modal #preview-modal no encontrado en el DOM.",
      );
      return;
    }

    const modalContent = modal.querySelector(".modal-content");
    const iframe = modal.querySelector(".preview-iframe");
    if (!iframe || !modalContent) {
      return;
    }

    // Store trigger element to return focus on close
    this._triggerElement = document.activeElement;

    // Store current URL for error message link
    this._currentPreviewUrl = url;

    // Ensure iframe has sandbox attribute
    if (!iframe.hasAttribute("sandbox")) {
      iframe.setAttribute("sandbox", "allow-scripts allow-same-origin");
    }

    // Remove any existing loading/error elements
    this._clearModalState(modalContent);

    // Hide iframe while loading
    iframe.style.display = "none";

    // Create and show loading indicator
    const loading = document.createElement("div");
    loading.className = "modal-loading";
    loading.textContent = "Cargando preview...";
    modalContent.appendChild(loading);

    // Show modal and disable body scroll
    modal.classList.add("active");
    document.body.style.overflow = "hidden";

    // Set up modal listeners (Escape, click outside, focus trap)
    this._setupModalListeners(modal);

    // Move focus to close button (first interactive element)
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) {
      closeBtn.focus();
    }

    // Set iframe src to start loading
    iframe.src = url;

    // Listen for iframe load event
    const onLoad = () => {
      iframe.removeEventListener("load", onLoad);
      // Clear timeout since iframe loaded successfully
      if (this._previewTimeoutId !== null) {
        clearTimeout(this._previewTimeoutId);
        this._previewTimeoutId = null;
      }
      // Remove loading indicator and show iframe
      this._clearModalState(modalContent);
      iframe.style.display = "";
    };

    iframe.addEventListener("load", onLoad);

    // Start 10-second timeout
    this._previewTimeoutId = setTimeout(() => {
      this._previewTimeoutId = null;
      iframe.removeEventListener("load", onLoad);

      // Hide iframe and loading indicator
      iframe.style.display = "none";
      this._clearModalState(modalContent);

      // Show error message with direct link
      const error = document.createElement("div");
      error.className = "modal-error";

      const message = document.createElement("p");
      message.textContent = "La preview no está disponible en este momento.";

      const link = document.createElement("a");
      link.className = "btn btn-primary";
      link.href = this._currentPreviewUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Abrir en nueva pestaña";

      error.appendChild(message);
      error.appendChild(link);
      modalContent.appendChild(error);
    }, 10000);
  },

  /**
   * Removes loading and error elements from the modal content.
   * @param {HTMLElement} modalContent - The .modal-content element
   */
  _clearModalState(modalContent) {
    const loading = modalContent.querySelector(".modal-loading");
    if (loading) {
      loading.remove();
    }
    const error = modalContent.querySelector(".modal-error");
    if (error) {
      error.remove();
    }
  },

  /**
   * Cierra el modal de preview y limpia el iframe.
   * Clears any pending timeouts, removes loading/error states,
   * removes modal listeners, and returns focus to trigger element.
   */
  closePreview() {
    const modal = document.getElementById("preview-modal");
    if (!modal) {
      return;
    }

    // Clear pending timeout
    if (this._previewTimeoutId !== null) {
      clearTimeout(this._previewTimeoutId);
      this._previewTimeoutId = null;
    }

    const modalContent = modal.querySelector(".modal-content");
    const iframe = modal.querySelector(".preview-iframe");

    // Reset iframe
    if (iframe) {
      iframe.src = "";
      iframe.style.display = "";
    }

    // Remove loading/error elements
    if (modalContent) {
      this._clearModalState(modalContent);
    }

    // Hide modal and restore scroll
    modal.classList.remove("active");
    document.body.style.overflow = "";

    // Remove modal listeners
    this._removeModalListeners(modal);

    // Return focus to triggering element
    if (
      this._triggerElement &&
      typeof this._triggerElement.focus === "function"
    ) {
      this._triggerElement.focus();
    }
    this._triggerElement = null;

    // Clear stored URL
    this._currentPreviewUrl = null;
  },

  /**
   * Sets up keyboard and click listeners for the modal.
   * Handles Escape key, click outside, close button, and focus trapping.
   * @param {HTMLElement} modal - The modal element
   */
  _setupModalListeners(modal) {
    // Keydown handler: Escape to close, Tab for focus trap
    this._modalKeydownHandler = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        this.closePreview();
        return;
      }

      if (e.key === "Tab") {
        this._trapFocus(e, modal);
      }
    };

    // Click handler: close when clicking the overlay (not modal content)
    this._modalClickHandler = (e) => {
      if (e.target === modal) {
        this.closePreview();
      }
    };

    document.addEventListener("keydown", this._modalKeydownHandler);
    modal.addEventListener("click", this._modalClickHandler);

    // Close button click
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", this._handleCloseButtonClick);
    }
  },

  /**
   * Removes keyboard and click listeners from the modal.
   * @param {HTMLElement} modal - The modal element
   */
  _removeModalListeners(modal) {
    if (this._modalKeydownHandler) {
      document.removeEventListener("keydown", this._modalKeydownHandler);
      this._modalKeydownHandler = null;
    }

    if (this._modalClickHandler) {
      modal.removeEventListener("click", this._modalClickHandler);
      this._modalClickHandler = null;
    }

    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) {
      closeBtn.removeEventListener("click", this._handleCloseButtonClick);
    }
  },

  /**
   * Handler for close button click. Bound as a named reference for easy removal.
   */
  _handleCloseButtonClick() {
    ProjectManager.closePreview();
  },

  /**
   * Traps focus inside the modal content.
   * On Tab at last element, wraps to first. On Shift+Tab at first, wraps to last.
   * @param {KeyboardEvent} e - The keydown event
   * @param {HTMLElement} modal - The modal element
   */
  _trapFocus(e, modal) {
    const modalContent = modal.querySelector(".modal-content");
    if (!modalContent) return;

    const focusableSelectors =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), iframe';
    const focusableElements = Array.from(
      modalContent.querySelectorAll(focusableSelectors),
    ).filter((el) => !el.disabled && el.offsetParent !== null);

    if (focusableElements.length === 0) return;

    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    if (e.shiftKey) {
      // Shift+Tab: if on first element, wrap to last
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable.focus();
      }
    } else {
      // Tab: if on last element, wrap to first
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable.focus();
      }
    }
  },
};
