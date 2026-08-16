// js/main.js - Controlador Principal del Portfolio
document.addEventListener('DOMContentLoaded', function () {
  App.init();
});

const App = {
  /**
   * Punto de entrada principal.
   * Inicializa Navigation, ProjectManager, animaciones y resize listener.
   */
  init() {
    Navigation.init();
    ProjectManager.init();
    this.setupScrollAnimations();
    window.addEventListener('resize', function () {
      App.handleResize();
    });
  },

  /**
   * Configura animaciones de entrada al scroll usando IntersectionObserver.
   * Añade clase 'animated' una vez al entrar en viewport (threshold 0.1).
   * Fallback: si IntersectionObserver no está soportado, añade 'animated' inmediatamente.
   */
  setupScrollAnimations() {
    var elements = document.querySelectorAll('.animate-on-scroll');

    if (!('IntersectionObserver' in window)) {
      // Fallback: make all elements visible immediately
      elements.forEach(function (el) {
        el.classList.add('animated');
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    elements.forEach(function (el) {
      observer.observe(el);
    });
  },

  /**
   * Maneja cambios de tamaño de viewport.
   * Stub actual — el responsive se gestiona principalmente via CSS media queries.
   */
  handleResize() {
    // Handle any viewport change adjustments if needed
  }
};
