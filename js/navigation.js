// js/navigation.js - Sistema de Navegación
const Navigation = {
  /** @type {IntersectionObserver|null} */
  _observer: null,

  /** @type {NodeListOf<Element>|null} */
  _navLinks: null,

  /** @type {string[]} */
  _sectionIds: ["sobre-mi", "formacion", "experiencia", "proyectos"],

  /**
   * Inicializar eventos de navegación y observers.
   * Adjunta click listeners a nav links, configura IntersectionObserver
   * y establece el enlace activo por defecto.
   */
  init() {
    this._navLinks = document.querySelectorAll(".nav-link");
    const hamburger = document.querySelector(".hamburger");

    // Attach click listeners to nav links
    this._navLinks.forEach(function (link) {
      link.addEventListener("click", function (e) {
        var href = link.getAttribute("href");

        // Enlaces externos (LinkedIn, etc.): no interceptamos el clic,
        // dejamos que el navegador los abra con normalidad.
        if (!href.startsWith("#")) return;

        e.preventDefault();
        var targetId = href.substring(1);
        Navigation.scrollToSection(targetId);
        Navigation.closeMobileMenu();
      });
    });

    // Hamburger toggle
    if (hamburger) {
      hamburger.addEventListener("click", function () {
        Navigation.toggleMobileMenu();
      });
    }

    // Close mobile menu on resize to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 768) {
        Navigation.closeMobileMenu();
      }
    });

    // Close mobile menu on Escape key press
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        var navMenu = document.querySelector(".nav-menu");
        if (navMenu && navMenu.classList.contains("active")) {
          Navigation.closeMobileMenu();
        }
      }
    });

    // Setup IntersectionObserver for active section tracking
    this._setupScrollTracking();

    // Set default active link (first section)
    this._setDefaultActive();
  },

  /**
   * Navegar suavemente a una sección por su id.
   * Actualiza el hash de la URL usando history.replaceState para evitar salto.
   * @param {string} id - El id de la sección destino
   */
  scrollToSection(id) {
    var section = document.getElementById(id);
    if (!section) return;

    section.scrollIntoView({ behavior: "smooth" });

    // Update URL hash without causing page jump
    history.replaceState(null, "", "#" + id);
  },

  /**
   * Actualizar el enlace activo basado en la sección visible.
   * Remueve 'active' de todos los links y lo añade al correspondiente.
   * @param {string} sectionId - El id de la sección actualmente visible
   */
  updateActiveLink(sectionId) {
    if (!this._navLinks) return;

    this._navLinks.forEach(function (link) {
      link.classList.remove("active");
    });

    var activeLink = document.querySelector(
      '.nav-link[href="#' + sectionId + '"]',
    );
    if (activeLink) {
      activeLink.classList.add("active");
    }
  },

  /**
   * Abrir o cerrar el menú hamburguesa.
   * Alterna la clase 'active' en el menú y actualiza aria-expanded.
   */
  toggleMobileMenu() {
    var navMenu = document.querySelector(".nav-menu");
    var hamburger = document.querySelector(".hamburger");
    if (!navMenu || !hamburger) return;

    var isOpen = navMenu.classList.contains("active");

    if (isOpen) {
      navMenu.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
    } else {
      navMenu.classList.add("active");
      hamburger.setAttribute("aria-expanded", "true");
    }
  },

  /**
   * Cerrar el menú móvil si está abierto.
   * Remueve clase 'active' y actualiza aria-expanded a false.
   */
  closeMobileMenu() {
    var navMenu = document.querySelector(".nav-menu");
    var hamburger = document.querySelector(".hamburger");
    if (!navMenu || !hamburger) return;

    navMenu.classList.remove("active");
    hamburger.setAttribute("aria-expanded", "false");
  },

  /**
   * Configurar IntersectionObserver con threshold 0.3 para tracking de sección activa.
   * @private
   */
  _setupScrollTracking() {
    if (!("IntersectionObserver" in window)) {
      // Fallback: just keep default active
      return;
    }

    var self = this;

    this._observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            self.updateActiveLink(entry.target.id);
          }
        });
      },
      { threshold: 0.3 },
    );

    this._sectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (section) {
        self._observer.observe(section);
      }
    });
  },

  /**
   * Establecer el enlace activo por defecto al primer enlace de navegación.
   * Garantiza que siempre hay exactamente un enlace activo al cargar.
   * @private
   */
  _setDefaultActive() {
    if (!this._navLinks || this._navLinks.length === 0) return;

    // Check if any link already has 'active'
    var hasActive = false;
    this._navLinks.forEach(function (link) {
      if (link.classList.contains("active")) {
        hasActive = true;
      }
    });

    // If none is active, set the first one
    if (!hasActive) {
      this._navLinks[0].classList.add("active");
    }
  },
};
