# app/models/__init__.py
"""
Archivo init de la carpeta models. 
Importa todos los modelos para que Flask-Migrate los detecte automáticamente.
"""

# Importar el modelo base primero
from .base import BaseModel

# Luego importar los modelos que heredan de BaseModel
from .user import User

# Lista de todos los modelos para facilitar importaciones
__all__ = ['BaseModel', 'User']