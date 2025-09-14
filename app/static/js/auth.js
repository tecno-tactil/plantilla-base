// Funciones comunes para autenticación

class AuthCommon {
    static init() {
        this.setupPasswordToggles();
        this.setupInputEffects();
        this.setupFormValidation();
    }

    // Alternar visibilidad de contraseña
    static setupPasswordToggles() {
        document.querySelectorAll('.auth-form__password-toggle').forEach(toggle => {
            toggle.addEventListener('click', function () {
                const input = this.parentElement.querySelector('.auth-form__input');
                if (input.type === 'password') {
                    input.type = 'text';
                    this.innerHTML = '<i class="bi bi-eye-slash"></i>';
                } else {
                    input.type = 'password';
                    this.innerHTML = '<i class="bi bi-eye"></i>';
                }
            });
        });
    }

    // Efectos visuales en inputs
    static setupInputEffects() {
        document.querySelectorAll('.auth-form__input').forEach(input => {
            input.addEventListener('focus', function () {
                this.parentElement.classList.add('focused');
            });

            input.addEventListener('blur', function () {
                this.parentElement.classList.remove('focused');
            });
        });
    }

    // Validación básica de formularios
    static setupFormValidation() {
        document.querySelectorAll('.auth-form').forEach(form => {
            form.addEventListener('submit', function (e) {
                let isValid = true;

                // Validar campos requeridos
                this.querySelectorAll('[required]').forEach(input => {
                    if (!input.value.trim()) {
                        isValid = false;
                        AuthCommon.showFieldError(input, 'Este campo es requerido');
                    } else {
                        AuthCommon.clearFieldError(input);
                    }
                });

                // Validar email
                const emailInput = this.querySelector('input[type="email"]');
                if (emailInput && emailInput.value && !AuthCommon.isValidEmail(emailInput.value)) {
                    isValid = false;
                    AuthCommon.showFieldError(emailInput, 'Por favor ingresa un email válido');
                }

                if (!isValid) {
                    e.preventDefault();
                    AuthCommon.showNotification('Por favor completa todos los campos requeridos', 'error');
                }
            });
        });
    }

    // Mostrar error en campo
    static showFieldError(field, message) {
        this.clearFieldError(field);
        field.classList.add('is-invalid');

        const errorDiv = document.createElement('div');
        errorDiv.className = 'auth-form__error';
        errorDiv.textContent = message;

        field.parentElement.parentElement.appendChild(errorDiv);
    }

    // Limpiar error de campo
    static clearFieldError(field) {
        field.classList.remove('is-invalid');

        const errorDiv = field.parentElement.parentElement.querySelector('.auth-form__error');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    // Validar email
    static isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // Mostrar notificación
    static showNotification(message, type = 'info') {
        if (typeof showNotification === 'function') {
            showNotification(message, type);
        } else {
            alert(message);
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function () {
    AuthCommon.init();
});