# app/__init__.py
import os
import sys
from flask import Flask
from flask_login import LoginManager

# SOLUCIÓN: Añadir el directorio raíz al path de Python
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(current_dir)
if project_root not in sys.path:
    sys.path.insert(0, project_root)

from app.extensions import db, csrf, migrate, login_manager

def create_app():
    app = Flask(__name__)
    
    # SOLUCIÓN: Importación ABSOLUTA con ruta completa
    try:
        # Intenta importar directamente desde la raíz
        import config
        app.config.from_object(config.Config)
        print("✓ Configuración cargada desde config.py")
        
    except ImportError as e:
        print(f"⚠ Error importando config: {e}")
        print("⚠ Usando configuración de fallback")
        
        # Configuración de fallback
        app.config['SECRET_KEY'] = 'clave-temporal-desarrollo-' + os.urandom(16).hex()
        app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///app.db'
        app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
        app.config['DEBUG'] = True
        app.config['WTF_CSRF_ENABLED'] = True
    
    # Inicializar extensiones con la app
    db.init_app(app)
    csrf.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)
    
    # Importar modelos para que Flask-Migrate los detecte
    with app.app_context():
        from app.models import base, user  # Importar los modelos
        
        # Forzar la configuración de los mappers
        db.configure_mappers()
    
    # Registrar blueprints
    from app.routes.auth import auth_bp
    from app.routes.main import main_bp
    app.register_blueprint(auth_bp)
    app.register_blueprint(main_bp)
    
    
    
    
    return app