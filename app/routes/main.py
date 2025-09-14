# app/routes/main.py
"""
Blueprint para rutas principales de la aplicación.
Incluye la página de inicio y otras páginas principales.
"""

from flask import Blueprint, render_template
from app.utils.decorators import login_required

# Crear blueprint para rutas principales
main_bp = Blueprint('main', __name__)

@main_bp.route('/')
@main_bp.route('/index')
def index():
    """
    Página principal de la aplicación.
    """
    return render_template('index.html', title='Inicio')

@main_bp.route('/dashboard')
@login_required
def dashboard():
    """
    Dashboard de usuario (requiere autenticación).
    """
    return render_template('dashboard.html', title='Dashboard')

# Aquí puedes agregar más rutas según necesites