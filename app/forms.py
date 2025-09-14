from flask_wtf import FlaskForm
from wtforms import StringField, EmailField, PasswordField, BooleanField, SubmitField, TelField
from wtforms.validators import (
    DataRequired, Email, Length, EqualTo, ValidationError, Optional, Regexp
)
from wtforms.widgets import TextInput, PasswordInput


class CustomEmailField(EmailField):
    """Campo de email personalizado con validaciones adicionales"""
    
    def __init__(self, label=None, validators=None, **kwargs):
        validators = validators or []
        validators.extend([
            DataRequired(message="El correo electrónico es obligatorio"),
            Email(message="Ingresa un correo electrónico válido"),
            Length(max=120, message="El correo no puede tener más de 120 caracteres")
        ])
        super().__init__(label, validators, **kwargs)


class CustomPasswordField(PasswordField):
    """Campo de contraseña personalizado con validaciones de seguridad"""
    
    def __init__(self, label=None, validators=None, **kwargs):
        validators = validators or []
        validators.extend([
            DataRequired(message="La contraseña es obligatoria"),
            Length(min=8, max=128, message="La contraseña debe tener entre 8 y 128 caracteres")
        ])
        super().__init__(label, validators, **kwargs)


class LoginForm(FlaskForm):
    """Formulario de inicio de sesión"""
    
    email = CustomEmailField(
        'Correo electrónico',
        render_kw={
            'placeholder': 'correo@ejemplo.com',
            'class': 'form-control',
            'id': 'email'
        }
    )
    
    password = PasswordField(
        'Contraseña',
        validators=[
            DataRequired(message="La contraseña es obligatoria")
        ],
        render_kw={
            'placeholder': 'Contraseña',
            'class': 'form-control',
            'id': 'password'
        }
    )
    
    remember_me = BooleanField(
        'Mantener sesión iniciada',
        render_kw={
            'class': 'form-check-input',
            'id': 'remember_me'
        }
    )

    def validate_email(self, field):
        """Validación personalizada para email"""
        # Aquí puedes agregar validaciones adicionales como verificar si el usuario existe
        from .models import User
        user = User.query.filter_by(email=field.data.lower()).first()
        if not user:
             raise ValidationError('No existe una cuenta con este correo electrónico.')
        pass


class RegisterForm(FlaskForm):
    """Formulario de registro de usuario"""
    
    username = StringField(
        'Nombre de usuario',
        validators=[
            DataRequired(message="El nombre de usuario es obligatorio"),
            Length(min=3, max=20, message="El nombre de usuario debe tener entre 3 y 20 caracteres"),
            Regexp(
                r'^[a-zA-Z0-9_]+$', 
                message="El nombre de usuario solo puede contener letras, números y guiones bajos"
            )
        ],
        render_kw={
            'placeholder': 'Nombre de usuario',
            'class': 'form-control',
            'id': 'username'
        }
    )
    
    first_name = StringField(
        'Nombre',
        validators=[
            DataRequired(message="El nombre es obligatorio"),
            Length(min=2, max=50, message="El nombre debe tener entre 2 y 50 caracteres"),
            Regexp(
                r'^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$', 
                message="El nombre solo puede contener letras y espacios"
            )
        ],
        render_kw={
            'placeholder': 'Nombre',
            'class': 'form-control',
            'id': 'first_name'
        }
    )
    
    last_name = StringField(
        'Apellido',
        validators=[
            DataRequired(message="El apellido es obligatorio"),
            Length(min=2, max=50, message="El apellido debe tener entre 2 y 50 caracteres"),
            Regexp(
                r'^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$', 
                message="El apellido solo puede contener letras y espacios"
            )
        ],
        render_kw={
            'placeholder': 'Apellido',
            'class': 'form-control',
            'id': 'last_name'
        }
    )
    
    email = CustomEmailField(
        'Correo electrónico',
        render_kw={
            'placeholder': 'correo@ejemplo.com',
            'class': 'form-control',
            'id': 'email'
        }
    )
    
    phone = TelField(
        'Teléfono',
        validators=[
            Optional(),
            Length(min=10, max=15, message="El teléfono debe tener entre 10 y 15 dígitos"),
            Regexp(
                r'^\+?[0-9\s\-\(\)]+$', 
                message="Formato de teléfono inválido"
            )
        ],
        render_kw={
            'placeholder': 'Teléfono (opcional)',
            'class': 'form-control',
            'id': 'phone'
        }
    )
    
    password = CustomPasswordField(
        'Contraseña',
        validators=[
            DataRequired(message="La contraseña es obligatoria"),
            Length(min=8, max=128, message="La contraseña debe tener entre 8 y 128 caracteres"),
        ],
        render_kw={
            'placeholder': 'Contraseña',
            'class': 'form-control',
            'id': 'password',
            'minlength': '8'
        }
    )
    
    confirm_password = PasswordField(
        'Confirmar contraseña',
        validators=[
            DataRequired(message="Confirma tu contraseña"),
            EqualTo('password', message='Las contraseñas no coinciden')
        ],
        render_kw={
            'placeholder': 'Confirmar contraseña',
            'class': 'form-control',
            'id': 'confirm_password'
        }
    )
    
    terms = BooleanField(
        'Acepto los términos y condiciones',
        validators=[
            DataRequired(message="Debes aceptar los términos y condiciones")
        ],
        render_kw={
            'class': 'form-check-input',
            'id': 'terms'
        }
    )
    
    newsletter = BooleanField(
        'Quiero recibir noticias y promociones',
        render_kw={
            'class': 'form-check-input',
            'id': 'newsletter'
        }
    )
    
    submit = SubmitField(
        'Registrarse',
        render_kw={
            'class': 'btn btn-primary w-100',
            'id': 'submit'
        }
    )

    def validate_email(self, field):
        """Validar que el email no esté ya registrado"""
        from .models import User
        user = User.query.filter_by(email=field.data.lower()).first()
        if user:
             raise ValidationError('Ya existe una cuenta con este correo electrónico.')
        pass
    
    def validate_username(self, field):
        """Validar que el username no esté ya registrado"""
        from .models import User
        user = User.query.filter_by(username=field.data).first()
        if user:
             raise ValidationError('Este nombre de usuario ya está en uso. Por favor elige otro.')
        pass
    
    def validate_password(self, field):
        """Validación adicional de contraseña"""
        password = field.data
        errors = []
        
        # Verificar mayúsculas
        if not any(c.isupper() for c in password):
            errors.append("al menos una mayúscula")
        
        # Verificar minúsculas
        if not any(c.islower() for c in password):
            errors.append("al menos una minúscula")
        
        # Verificar números
        if not any(c.isdigit() for c in password):
            errors.append("al menos un número")
        
        # Verificar caracteres especiales
        special_chars = "!@#$%^&*()_+-=[]{}|;:,.<>?"
        if not any(c in special_chars for c in password):
            errors.append("al menos un carácter especial (!@#$%^&*)")
        
        if errors:
            raise ValidationError(
                f"La contraseña debe contener: {', '.join(errors)}"
            )
class ForgotPasswordForm(FlaskForm):
    """Formulario para recuperar contraseña"""
    
    email = CustomEmailField(
        'Correo electrónico',
        render_kw={
            'placeholder': 'correo@ejemplo.com',
            'class': 'form-control',
            'id': 'email'
        }
    )

    def validate_email(self, field):
        """Validar que el email existe en la base de datos"""
        # from models import User
        # user = User.query.filter_by(email=field.data.lower()).first()
        # if not user:
        #     raise ValidationError('No existe una cuenta con este correo electrónico.')
        pass


class ResetPasswordForm(FlaskForm):
    """Formulario para restablecer contraseña"""
    
    password = CustomPasswordField(
        'Nueva contraseña',
        render_kw={
            'placeholder': 'Nueva contraseña',
            'class': 'form-control',
            'id': 'password',
            'minlength': '8'
        }
    )
    
    confirm_password = PasswordField(
        'Confirmar nueva contraseña',
        validators=[
            DataRequired(message="Confirma tu nueva contraseña"),
            EqualTo('password', message='Las contraseñas no coinciden')
        ],
        render_kw={
            'placeholder': 'Confirmar nueva contraseña',
            'class': 'form-control',
            'id': 'confirm_password'
        }
    )
    
    submit = SubmitField(
        'Registrarse',
        render_kw={
            'class': 'btn btn-primary w-100',
            'id': 'submit'
        }
    )

    def validate_password(self, field):
        """Usar la misma validación que en RegisterForm"""
        password = field.data
        errors = []
        
        if not any(c.isupper() for c in password):
            errors.append("al menos una mayúscula")
        
        if not any(c.islower() for c in password):
            errors.append("al menos una minúscula")
        
        if not any(c.isdigit() for c in password):
            errors.append("al menos un número")
        
        special_chars = "!@#$%^&*()_+-=[]{}|;:,.<>?"
        if not any(c in special_chars for c in password):
            errors.append("al menos un carácter especial (!@#$%^&*)")
        
        if errors:
            raise ValidationError(
                f"La contraseña debe contener: {', '.join(errors)}"
            )
            
            


class ChangePasswordForm(FlaskForm):
    """Formulario para cambiar contraseña (usuario autenticado)"""
    
    current_password = PasswordField(
        'Contraseña actual',
        validators=[
            DataRequired(message="Ingresa tu contraseña actual")
        ],
        render_kw={
            'placeholder': 'Contraseña actual',
            'class': 'form-control',
            'id': 'current_password'
        }
    )
    
    new_password = CustomPasswordField(
        'Nueva contraseña',
        render_kw={
            'placeholder': 'Nueva contraseña',
            'class': 'form-control',
            'id': 'new_password',
            'minlength': '8'
        }
    )
    
    confirm_password = PasswordField(
        'Confirmar nueva contraseña',
        validators=[
            DataRequired(message="Confirma tu nueva contraseña"),
            EqualTo('new_password', message='Las contraseñas no coinciden')
        ],
        render_kw={
            'placeholder': 'Confirmar nueva contraseña',
            'class': 'form-control',
            'id': 'confirm_password'
        }
    )
    
    # CAMPO SUBMIT AGREGADO AQUÍ
    submit = SubmitField(
        'Registrarse',
        render_kw={
            'class': 'btn btn-primary w-100',
            'id': 'submit'
        }
    )

    def validate_current_password(self, field):
        """Validar contraseña actual"""
        # from flask_login import current_user
        # if not current_user.check_password(field.data):
        #     raise ValidationError('Contraseña actual incorrecta.')
        pass

    def validate_new_password(self, field):
        """Usar la misma validación que en RegisterForm"""
        password = field.data
        errors = []
        
        if not any(c.isupper() for c in password):
            errors.append("al menos una mayúscula")
        
        if not any(c.islower() for c in password):
            errors.append("al menos una minúscula")
        
        if not any(c.isdigit() for c in password):
            errors.append("al menos un número")
        
        special_chars = "!@#$%^&*()_+-=[]{}|;:,.<>?"
        if not any(c in special_chars for c in password):
            errors.append("al menos un carácter especial (!@#$%^&*)")
        
        if errors:
            raise ValidationError(
                f"La contraseña debe contener: {', '.join(errors)}"
            )