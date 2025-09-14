# app/utils/decorators.py
"""
Decoradores personalizados para la aplicación.
Incluye decorador para requerir autenticación.
"""

from functools import wraps
from flask import flash, redirect, url_for, request
from flask_login import current_user

def login_required(f):
    """
    Decorador que requiere que el usuario esté autenticado.
    Si no está autenticado, redirige a la página de login.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated:
            flash('Por favor inicia sesión para acceder a esta página.', 'warning')
            return redirect(url_for('auth.login', next=request.url))
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    """
    Decorador que requiere que el usuario sea administrador.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or not current_user.is_admin:
            flash('No tienes permisos para acceder a esta página.', 'danger')
            return redirect(url_for('main.index'))
        return f(*args, **kwargs)
    return decorated_function