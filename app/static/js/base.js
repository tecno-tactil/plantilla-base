// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function () {
    // Inicializar componentes
    initTheme();
    initLoadingOverlay();
    initAlerts();
    initSkipLink();
    initNavbar();
});

// Manejo del tema claro/oscuro
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const htmlElement = document.documentElement;

    // Comprobar preferencia del usuario
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const savedTheme = localStorage.getItem('theme');

    // Aplicar tema guardado o preferencia del sistema
    if (savedTheme === 'dark' || (!savedTheme && prefersDarkScheme.matches)) {
        htmlElement.setAttribute('data-theme', 'dark');
        themeIcon.classList.remove('bi-sun-fill');
        themeIcon.classList.add('bi-moon-fill');
    }

    // Alternar tema al hacer clic
    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';

            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);

            // Cambiar icono
            if (newTheme === 'dark') {
                themeIcon.classList.remove('bi-sun-fill');
                themeIcon.classList.add('bi-moon-fill');
            } else {
                themeIcon.classList.remove('bi-moon-fill');
                themeIcon.classList.add('bi-sun-fill');
            }
        });
    }
}

// Manejo del overlay de carga
function initLoadingOverlay() {
    const loadingOverlay = document.getElementById('loadingOverlay');

    // Mostrar loading
    window.showLoading = function () {
        if (loadingOverlay) {
            loadingOverlay.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    };

    // Ocultar loading
    window.hideLoading = function () {
        if (loadingOverlay) {
            loadingOverlay.classList.remove('show');
            document.body.style.overflow = '';
        }
    };

    // Manejar eventos de carga de página
    window.addEventListener('beforeunload', function () {
        showLoading();
    });

    window.addEventListener('load', function () {
        // Pequeño delay para una transición más suave
        setTimeout(hideLoading, 300);
    });
}

// Auto-ocultar alertas después de un tiempo
function initAlerts() {
    const alerts = document.querySelectorAll('.app-base__alert');

    alerts.forEach(function (alert) {
        const closeButton = alert.querySelector('.btn-close');
        let autoCloseTimer;

        // Configurar auto-cierre después de 5 segundos
        autoCloseTimer = setTimeout(function () {
            if (alert && alert.parentNode) {
                bootstrap.Alert.getOrCreateInstance(alert).close();
            }
        }, 5000);

        // Cancelar auto-cierre si el usuario interactúa con la alerta
        if (closeButton) {
            closeButton.addEventListener('click', function () {
                clearTimeout(autoCloseTimer);
            });
        }

        alert.addEventListener('mouseenter', function () {
            clearTimeout(autoCloseTimer);
        });

        alert.addEventListener('mouseleave', function () {
            autoCloseTimer = setTimeout(function () {
                if (alert && alert.parentNode) {
                    bootstrap.Alert.getOrCreateInstance(alert).close();
                }
            }, 5000);
        });
    });
}

// Mejorar funcionalidad del skip link
function initSkipLink() {
    const skipLink = document.querySelector('.skip-link');
    const mainContent = document.getElementById('main-content');

    if (skipLink && mainContent) {
        skipLink.addEventListener('click', function (e) {
            e.preventDefault();

            // Enfocar el contenido principal
            mainContent.setAttribute('tabindex', '-1');
            mainContent.focus();

            // Scroll suave hasta el contenido principal
            mainContent.scrollIntoView({ behavior: 'smooth' });

            // Remover el tabindex después de un tiempo
            setTimeout(function () {
                mainContent.removeAttribute('tabindex');
            }, 1000);
        });
    }
}

// Mejoras para la navbar en móviles
function initNavbar() {
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');

    if (navbarToggler && navbarCollapse) {
        // Cerrar navbar al hacer clic en un enlace (útil en móviles)
        const navLinks = navbarCollapse.querySelectorAll('.nav-link');
        navLinks.forEach(function (link) {
            link.addEventListener('click', function () {
                const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                if (bsCollapse && window.innerWidth < 992) {
                    bsCollapse.hide();
                }
            });
        });
    }
}

// Utilidad para mostrar notificaciones toast
window.showNotification = function (message, type = 'info') {
    // Crear elemento toast si no existe el contenedor
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }

    // Crear toast
    const toastId = 'toast-' + Date.now();
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-bg-${type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    toast.id = toastId;

    toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

    toastContainer.appendChild(toast);

    // Mostrar toast
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();

    // Eliminar toast después de ocultarse
    toast.addEventListener('hidden.bs.toast', function () {
        toast.remove();
    });
};

// Manejo de errores global
window.addEventListener('error', function (e) {
    console.error('Error global capturado:', e.error);
    showNotification('Ha ocurrido un error inesperado', 'danger');
});

// Exportar funciones para uso global
window.appBase = {
    initTheme,
    initLoadingOverlay,
    initAlerts,
    initSkipLink,
    initNavbar,
    showNotification
};