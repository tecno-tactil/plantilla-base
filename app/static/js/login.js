// Funciones específicas para login
document.addEventListener('DOMContentLoaded', function () {
    // Inicializar funciones comunes
    AuthCommon.init();

    // Funcionalidad específica de login
    const loginForm = document.querySelector('.auth-form');

    if (loginForm) {
        // Validación adicional para login
        loginForm.addEventListener('submit', function (e) {
            const passwordInput = this.querySelector('input[type="password"]');

            // Validar longitud mínima de contraseña
            if (passwordInput && passwordInput.value.length > 0 && passwordInput.value.length < 6) {
                AuthCommon.showFieldError(passwordInput, 'La contraseña debe tener al menos 6 caracteres');
                e.preventDefault();
                return;
            }

            // Mostrar loading
            if (typeof showLoading === 'function') {
                showLoading();
            }
        });

        // Recordar usuario funcionalidad
        const rememberMe = this.querySelector('#remember_me');
        if (rememberMe && localStorage.getItem('rememberedEmail')) {
            const emailInput = this.querySelector('input[type="email"]');
            if (emailInput) {
                emailInput.value = localStorage.getItem('rememberedEmail');
                rememberMe.checked = true;
            }
        }

        if (rememberMe) {
            rememberMe.addEventListener('change', function () {
                const emailInput = loginForm.querySelector('input[type="email"]');
                if (this.checked && emailInput.value) {
                    localStorage.setItem('rememberedEmail', emailInput.value);
                } else {
                    localStorage.removeItem('rememberedEmail');
                }
            });
        }
    }
});