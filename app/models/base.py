# app/models/base.py
from app.extensions import db
from datetime import datetime

class BaseModel(db.Model):
    """
    Modelo base abstracto con campos y métodos comunes para todos los modelos.
    """
    __abstract__ = True  # Esto hace que sea un modelo abstracto (no crea tabla)
    
    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def save(self):
        """
        Guarda el objeto en la base de datos.
        """
        db.session.add(self)
        try:
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            raise e
    
    def delete(self):
        """
        Elimina el objeto de la base de datos.
        """
        db.session.delete(self)
        try:
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            raise e
    
    def update(self, **kwargs):
        """
        Actualiza los campos del objeto con los valores proporcionados.
        """
        for key, value in kwargs.items():
            if hasattr(self, key):
                setattr(self, key, value)
        self.updated_at = datetime.utcnow()
        self.save()
    
    def to_dict(self):
        """
        Convierte el objeto a diccionario (útil para APIs).
        """
        return {
            'id': self.id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    @classmethod
    def get_by_id(cls, id):
        """
        Obtiene un objeto por su ID.
        """
        return cls.query.get(id)
    
    @classmethod
    def get_all(cls):
        """
        Obtiene todos los objetos.
        """
        return cls.query.all()
    
    def __repr__(self):
        return f'<{self.__class__.__name__} {self.id}>'