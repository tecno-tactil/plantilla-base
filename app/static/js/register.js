// Funciones específicas para registro
document.addEventListener('DOMContentLoaded', function () {
    // Inicializar funciones comunes
    AuthCommon.init();

    // Configurar indicador de fortaleza de contraseña
    const passwordInput = document.querySelector('input[type="password"][name="password"]');
    const confirmPasswordInput = document.querySelector('input[type="password"][name="confirm_password"]');

    if (passwordInput) {
        passwordInput.addEventListener('input', function () {
            AuthRegister.checkPasswordStrength(this.value);
        });
    }

    if (confirmPasswordInput && passwordInput) {
        confirmPasswordInput.addEventListener('input', function () {
            AuthRegister.validatePasswordMatch(passwordInput.value, this.value);
        });
    }

    // Validación específica de registro
    const registerForm = document.querySelector('.auth-form');

    if (registerForm) {
        registerForm.addEventListener('submit', function (e) {
            if (!AuthRegister.validateRegistrationForm(this)) {
                e.preventDefault();
            } else if (typeof showLoading === 'function') {
                showLoading();
            }
        });
    }
});

class AuthRegister {
    // Validar formulario de registro
    static validateRegistrationForm(form) {
        let isValid = true;

        // Validar que las contraseñas coincidan
        const password = form.querySelector('input[name="password"]');
        const confirmPassword = form.querySelector('input[name="confirm_password"]');

        if (password && confirmPassword && password.value !== confirmPassword.value) {
            AuthCommon.showFieldError(confirmPassword, 'Las contraseñas no coinciden');
            isValid = false;
        }

        // Validar términos y condiciones
        const terms = form.querySelector('input[name="terms"]');
        if (terms && !terms.checked) {
            AuthCommon.showFieldError(terms, 'Debes aceptar los términos y condiciones');
            isValid = false;
        }

        return isValid;
    }

    // Verificar fortaleza de contraseña
    static checkPasswordStrength(password) {
        let strength = 0;
        let text = '';
        let color = '';

        // Eliminar indicador anterior si existe
        this.removePasswordStrengthIndicator();

        if (password.length > 0) {
            // Longitud
            if (password.length >= 8) strength++;

            // Contiene letras minúsculas y mayúsculas
            if (password.match(/([a-z].*[A-Z])|([A-Z].*[a-z])/)) strength++;

            // Contiene números
            if (password.match(/([0-9])/)) strength++;

            // Contiene caracteres especiales
            if (password.match(/([!,@,#,$,%,^,&,*,?,_,~])/)) strength++;

            // Determinar texto y color según fuerza
            switch (strength) {
                case 0:
                case 1:
                    text = 'Muy débil';
                    color = '#dc3545';
                    break;
                case 2:
                    text = 'Débil';
                    color = '#fd7e14';
                    break;
                case 3:
                    text = 'Regular';
                    color = '#ffc107';
                    break;
                case 4:
                    text = 'Fuerte';
                    color = '#20c997';
                    break;
                default:
                    text = 'Muy fuerte';
                    color = '#198754';
            }

            // Crear y mostrar indicador
            this.createPasswordStrengthIndicator(strength, text, color);
        }
    }

    // Crear indicador de fortaleza de contraseña
    static createPasswordStrengthIndicator(strength, text, color) {
        const strengthMeter = document.createElement('div');
        strengthMeter.className = 'auth-password-strength';

        strengthMeter.innerHTML = `
            <div class="auth-password-strength__bar">
                <div class="auth-password-strength__progress" style="width: ${strength * 25}%; background-color: ${color};"></div>
            </div>
            <div class="auth-password-strength__text" style="color: ${color};">${text}</div>
        `;

        const passwordInput = document.querySelector('input[name="password"]');
        if (passwordInput) {
            passwordInput.parentElement.parentElement.appendChild(strengthMeter);
        }
    }

    // Eliminar indicador de fortaleza
    static removePasswordStrengthIndicator() {
        const existingIndicator = document.querySelector('.auth-password-strength');
        if (existingIndicator) {
            existingIndicator.remove();
        }
    }

    // Validar coincidencia de contraseñas
    static validatePasswordMatch(password, confirmPassword) {
        const confirmInput = document.querySelector('input[name="confirm_password"]');

        if (confirmPassword.length > 0 && password !== confirmPassword) {
            AuthCommon.showFieldError(confirmInput, 'Las contraseñas no coinciden');
        } else {
            AuthCommon.clearFieldError(confirmInput);
        }
    }
}