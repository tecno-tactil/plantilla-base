# app/models/user.py
# app/models/user.py
from flask_login import UserMixin
from ..models.base import BaseModel
from ..extensions import db
from werkzeug.security import generate_password_hash, check_password_hash

class User(BaseModel, UserMixin):
    """
    Modelo de usuario para autenticación.
    Hereda de BaseModel, por lo que tiene todos sus campos y métodos.
    """
    __tablename__ = 'users'
    
    # Campos específicos de User
    username = db.Column(db.String(64), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.Text, nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    is_admin = db.Column(db.Boolean, default=False)
    
    # Relaciones (si necesitas agregarlas después)
    # posts = db.relationship('Post', backref='author', lazy='dynamic')
    
    def set_password(self, password):
        """
        Hashea y guarda la contraseña del usuario.
        """
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """
        Verifica si la contraseña proporcionada coincide con el hash almacenado.
        """
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        """
        Sobrescribe el método to_dict para incluir campos específicos de User.
        """
        base_dict = super().to_dict()
        user_dict = {
            'username': self.username,
            'email': self.email,
            'is_active': self.is_active,
            'is_admin': self.is_admin
        }
        return {**base_dict, **user_dict}
    
    def __repr__(self):
        return f'<User {self.username}>'