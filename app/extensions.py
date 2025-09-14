# app/extensions.py
"""
Archivo centralizado para todas las extensiones de Flask.
Evita importaciones circulares y centraliza la inicialización de extensiones.
"""

from flask_sqlalchemy import SQLAlchemy
from flask_wtf.csrf import CSRFProtect
from flask_migrate import Migrate
from flask_login import LoginManager

# Inicializar extensiones
db = SQLAlchemy()
csrf = CSRFProtect()
migrate = Migrate()
login_manager = LoginManager()

# Configuración de Flask-Login
login_manager.login_view = 'auth.login'  # Ruta para redirigir si no autenticado
login_manager.login_message = 'Por favor inicia sesión para acceder a esta página.'
login_manager.login_message_category = 'warning'

@login_manager.user_loader
def load_user(id):
    from .models.user import User  # ← Importar desde la nueva ubicación
    return User.query.get(int(id))