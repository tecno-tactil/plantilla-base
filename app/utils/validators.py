# app/utils/validators.py
"""
Validadores personalizados para formularios.
Incluye validador de fortaleza de contraseña.
"""

import re
from wtforms import ValidationError

def validate_password_strength(form, field):
    """
    Valida que la contraseña cumpla con requisitos de seguridad:
    - Al menos 8 caracteres
    - Al menos una letra mayúscula
    - Al menos una letra minúscula
    - Al menos un número
    - Al menos un carácter especial
    """
    password = field.data
    
    # Verificar longitud mínima
    if len(password) < 8:
        raise ValidationError('La contraseña debe tener al menos 8 caracteres.')
    
    # Verificar mayúsculas
    if not re.search(r'[A-Z]', password):
        raise ValidationError('La contraseña debe contener al menos una letra mayúscula.')
    
    # Verificar minúsculas
    if not re.search(r'[a-z]', password):
        raise ValidationError('La contraseña debe contener al menos una letra minúscula.')
    
    # Verificar números
    if not re.search(r'[0-9]', password):
        raise ValidationError('La contraseña debe contener al menos un número.')
    
    # Verificar caracteres especiales
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        raise ValidationError('La contraseña debe contener al menos un carácter especial.')