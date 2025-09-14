# config.py (debe estar en /home/felix/Documentos/programacion/chat-TCP/config.py)
import os
from datetime import timedelta

class Config:
    """Configuración base para todos los entornos"""
    # Clave secreta para sesiones y protección CSRF
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'una-clave-secreta-muy-segura-aqui-2024'
    
    # Configuración de base de datos PostgreSQL
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'postgresql://postgres:tu_password@localhost:5432/mi_basedatos'
    
    # Desactivar track modifications para evitar warnings
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Configuración para protección CSRF
    WTF_CSRF_TIME_LIMIT = 3600  # 1 hora en segundos
    
    # Configuración para sesiones
    PERMANENT_SESSION_LIFETIME = timedelta(hours=1)
    
    # Configuración para uploads
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max-limit

class DevelopmentConfig(Config):
    """Configuración para entorno de desarrollo"""
    DEBUG = True
    SQLALCHEMY_ECHO = True  # Mostrar queries SQL en consola

class ProductionConfig(Config):
    """Configuración para entorno de producción"""
    DEBUG = False

class TestingConfig(Config):
    """Configuración para entorno de testing"""
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///test.db'
    WTF_CSRF_ENABLED = False  # Deshabilitar CSRF para tests