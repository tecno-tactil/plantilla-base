// Ejemplo de función para mostrar toasts
document.addEventListener('DOMContentLoaded', function () {
    if (window.flaskMessages && window.flaskMessages.length > 0) {
        window.flaskMessages.forEach(function (msg) {
            showToast(msg.message, msg.category);
        });
    }
});

function showToast(message, category = 'info') {
    // Tu lógica para mostrar toasts aquí
    console.log('Mostrando toast:', category, message);
}