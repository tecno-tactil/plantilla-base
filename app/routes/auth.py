# app/routes/auth.py
"""
Blueprint para rutas de autenticación (login, registro, logout).
Todas las vistas están protegidas con CSRF.
"""

from flask import Blueprint, current_app, render_template, redirect, url_for, flash, request
from flask_login import login_user, logout_user, current_user
from ..extensions import db
from ..forms import RegisterForm, LoginForm
from ..models.user import User

# Crear blueprint para autenticación
auth_bp = Blueprint('auth', __name__, url_prefix='/auth')

@auth_bp.route('/register', methods=['GET', 'POST'])
def register():
    """
    Vista para registro de nuevos usuarios con debugging mejorado.
    """
    # Si el usuario ya está autenticado, redirigir al inicio
    if current_user.is_authenticated:
        return redirect(url_for('main.index'))
    
    form = RegisterForm()
    
    # Debug: Verificar si el formulario se está enviando
    print(f"Método de request: {request.method}")
    print(f"Datos del formulario: {form.data}")
    
    if request.method == 'POST':
        print("POST detectado")
        print(f"Form valid: {form.validate()}")
        print(f"Form errors: {form.errors}")
    
    if form.validate_on_submit():
        print("Formulario validado correctamente")
        
        try:
            # Verificar si el usuario ya existe
            existing_user_by_username = User.query.filter_by(username=form.username.data).first()
            existing_user_by_email = User.query.filter_by(email=form.email.data).first()
            
            if existing_user_by_username:
                flash('El nombre de usuario ya existe.', 'error')
                return render_template('auth/register.html', title='Registro', form=form)
            
            if existing_user_by_email:
                flash('El email ya está registrado.', 'error')
                return render_template('auth/register.html', title='Registro', form=form)
            
            # Crear nuevo usuario
            user = User(
                username=form.username.data,
                email=form.email.data
            )
            user.set_password(form.password.data)
            
            print(f"Usuario creado: {user.username}, {user.email}")
            
            # Verificar conexión a la base de datos
            print(f"Database URI: {current_app.config.get('SQLALCHEMY_DATABASE_URI')}")
            
            # Guardar usuario en la base de datos con manejo de errores
            db.session.add(user)
            print("Usuario agregado a la sesión")
            
            # Forzar el flush para detectar errores antes del commit
            db.session.flush()
            print("Flush exitoso")
            
            db.session.commit()
            print("Commit exitoso")
            
            # Verificar que el usuario se guardó
            saved_user = User.query.filter_by(username=form.username.data).first()
            if saved_user:
                print(f"Usuario guardado correctamente con ID: {saved_user.id}")
                flash('¡Registro exitoso! Por favor inicia sesión.', 'success')
                return redirect(url_for('auth.login'))
            else:
                print("ERROR: Usuario no encontrado después del commit")
                flash('Error al guardar el usuario.', 'error')
                
        except Exception as e:
            print(f"Error durante el registro: {str(e)}")
            print(f"Tipo de error: {type(e).__name__}")
            
            # Rollback en caso de error
            db.session.rollback()
            
            # Manejar diferentes tipos de errores
            if 'duplicate key' in str(e).lower() or 'unique constraint' in str(e).lower():
                flash('El usuario o email ya existe.', 'error')
            elif 'connection' in str(e).lower():
                flash('Error de conexión a la base de datos.', 'error')
            else:
                flash(f'Error al registrar usuario: {str(e)}', 'error')
    
    else:
        if request.method == 'POST':
            print("Formulario NO validado")
            for field, errors in form.errors.items():
                for error in errors:
                    print(f"Error en {field}: {error}")
                    flash(f'Error en {field}: {error}', 'error')
    
    return render_template('auth/register.html', title='Registro', form=form)

@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    """
    Vista de login corregida para funcionar con tu modelo
    """
    if current_user.is_authenticated:
        return redirect(url_for('main.index'))
    
    form = LoginForm()
    
    if form.validate_on_submit():
        try:
            # Buscar usuario por username o email
            user = User.query.filter_by(email=form.email.data).first()
           
            
            if not user:
                flash('Usuario no encontrado.', 'error')
                return render_template('auth/login.html', title='Iniciar Sesión', form=form)
            
            if not user.check_password(form.password.data):
                flash('Contraseña incorrecta.', 'error')
                return render_template('auth/login.html', title='Iniciar Sesión', form=form)
            
            # Verificar que el usuario esté activo
            if not user.is_active:
                flash('Tu cuenta está desactivada. Contacta al administrador.', 'error')
                return render_template('auth/login.html', title='Iniciar Sesión', form=form)
            
            # Debug info
            print(f"Intentando login para usuario: {user.username}")
            print(f"ID del usuario: {user.id}")
            print(f"Usuario activo: {user.is_active}")
            
            # Hacer login
            login_user(user, remember=form.remember_me.data)
            
            flash('¡Inicio de sesión exitoso!', 'success')
            
            # Redirigir a la página solicitada o al inicio
            next_page = request.args.get('next')
            if not next_page or not next_page.startswith('/'):
                next_page = url_for('main.index')
            
            return redirect(next_page)
            
        except Exception as e:
            print(f"Error durante el login: {e}")
            flash('Error durante el inicio de sesión. Inténtalo de nuevo.', 'error')
            db.session.rollback()  # Por si hay algún problema de sesión de DB
    
    return render_template('auth/login.html', title='Iniciar Sesión', form=form)

@auth_bp.route('/logout')
def logout():
    """
    Vista para cerrar sesión.
    """
    logout_user()
    flash('Has cerrado sesión correctamente.', 'info')
    return redirect(url_for('main.index'))