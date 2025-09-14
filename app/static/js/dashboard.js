/**
 * JavaScript específico para Dashboard
 * static/js/dashboard.js
 */

class Dashboard {
    constructor() {
        this.charts = {};
        this.updateInterval = null;
        this.init();
    }

    init() {
        document.addEventListener('DOMContentLoaded', () => {
            this.initializeCharts();
            this.setupEvents();
            this.startAutoRefresh();
            console.log('Dashboard initialized successfully');
        });
    }

    // ==========================================
    // Inicialización de Gráficos
    // ==========================================
    initializeCharts() {
        this.initSalesChart();
        this.initCategoryChart();
    }

    initSalesChart() {
        const salesCtx = document.getElementById('salesChart');
        if (!salesCtx) return;

        this.charts.sales = new Chart(salesCtx.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
                datasets: [{
                    label: 'Ventas',
                    data: [65, 78, 90, 81, 96, 85, 98, 87, 105, 91, 114, 94],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: '#2563eb',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            color: '#64748b'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#64748b'
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    }

    initCategoryChart() {
        const categoryCtx = document.getElementById('categoryChart');
        if (!categoryCtx) return;

        this.charts.category = new Chart(categoryCtx.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Productos', 'Servicios', 'Otros'],
                datasets: [{
                    data: [45, 35, 20],
                    backgroundColor: ['#2563eb', '#10b981', '#f59e0b'],
                    borderWidth: 0,
                    hoverBackgroundColor: ['#1d4ed8', '#059669', '#d97706'],
                    hoverBorderWidth: 2,
                    hoverBorderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 14
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        callbacks: {
                            label: function (context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${percentage}%`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }

    // ==========================================
    // Configuración de Eventos
    // ==========================================
    setupEvents() {
        this.animateCounters();
        this.setupTooltips();
        this.setupModalEvents();

        // Event listeners para botones de acción
        const refreshBtn = document.querySelector('[onclick="refreshDashboard()"]');
        if (refreshBtn) {
            refreshBtn.removeAttribute('onclick');
            refreshBtn.addEventListener('click', () => this.refreshDashboard());
        }

        const newItemBtn = document.querySelector('[onclick="createNewItem()"]');
        if (newItemBtn) {
            newItemBtn.removeAttribute('onclick');
            newItemBtn.addEventListener('click', () => this.createNewItem());
        }

        // Configurar dropdowns de filtros
        this.setupFilterDropdowns();

        // Configurar búsqueda en tiempo real
        this.setupSearchFilters();
    }

    setupTooltips() {
        // Inicializar todos los tooltips
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl, {
                delay: { show: 500, hide: 100 }
            });
        });
    }

    setupModalEvents() {
        const modal = document.getElementById('newItemModal');
        if (modal) {
            modal.addEventListener('shown.bs.modal', () => {
                const firstInput = modal.querySelector('input, textarea, select');
                if (firstInput) firstInput.focus();
            });

            modal.addEventListener('hidden.bs.modal', () => {
                this.resetModalForm();
            });
        }
    }

    setupFilterDropdowns() {
        const filterDropdowns = document.querySelectorAll('.dropdown-menu a');
        filterDropdowns.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const filterValue = link.textContent.trim();
                const dropdown = link.closest('.dropdown');
                const button = dropdown.querySelector('.dropdown-toggle');

                // Actualizar texto del botón
                const buttonText = button.querySelector('.dropdown-text') || button;
                buttonText.textContent = filterValue;

                // Aplicar filtro
                this.applyFilter(filterValue);
            });
        });
    }

    setupSearchFilters() {
        const searchInputs = document.querySelectorAll('.search-filter');
        searchInputs.forEach(input => {
            input.addEventListener('input', debounce((e) => {
                this.filterTable(e.target.value);
            }, 300));
        });
    }

    // ==========================================
    // Animaciones
    // ==========================================
    animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(counter => {
            observer.observe(counter);
        });
    }

    animateCounter(element) {
        const target = parseInt(element.textContent.replace(/[^\d]/g, ''));
        const formatNumber = element.textContent.includes('€');
        const hasComma = element.textContent.includes(',');

        let current = 0;
        const increment = target / 100;
        const duration = 2000; // 2 segundos
        const stepTime = duration / 100;

        element.classList.add('counting');

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                if (formatNumber) {
                    element.textContent = `€${target.toLocaleString()}`;
                } else if (hasComma) {
                    element.textContent = target.toLocaleString();
                } else {
                    element.textContent = target.toString();
                }
                element.classList.remove('counting');
                clearInterval(timer);
            } else {
                let displayValue = Math.floor(current);
                if (formatNumber) {
                    element.textContent = `€${displayValue.toLocaleString()}`;
                } else if (hasComma) {
                    element.textContent = displayValue.toLocaleString();
                } else {
                    element.textContent = displayValue.toString();
                }
            }
        }, stepTime);
    }

    // ==========================================
    // Actualización de Datos
    // ==========================================
    async refreshDashboard() {
        try {
            window.flaskApp.showLoading();

            // Simular llamada a la API
            await this.fetchDashboardData();

            // Actualizar gráficos
            this.updateCharts();

            // Actualizar contadores
            this.updateCounters();

            // Actualizar tabla
            this.updateActivityTable();

            window.flaskApp.showAlert('Dashboard actualizado correctamente', 'success');

        } catch (error) {
            window.flaskApp.handleError(error, 'dashboard-refresh');
        } finally {
            window.flaskApp.hideLoading();
        }
    }

    async fetchDashboardData() {
        // Simular carga de datos - reemplazar con llamada real a la API
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    stats: {
                        users: Math.floor(Math.random() * 1000) + 1000,
                        sales: Math.floor(Math.random() * 5000) + 5000,
                        revenue: Math.floor(Math.random() * 50000) + 80000,
                        issues: Math.floor(Math.random() * 50) + 10
                    },
                    chartData: {
                        sales: Array.from({ length: 12 }, () => Math.floor(Math.random() * 50) + 50),
                        categories: [
                            Math.floor(Math.random() * 20) + 40,
                            Math.floor(Math.random() * 20) + 30,
                            Math.floor(Math.random() * 10) + 15
                        ]
                    }
                });
            }, 1500);
        });
    }

    updateCharts() {
        // Actualizar gráfico de ventas con nuevos datos
        if (this.charts.sales) {
            const newData = Array.from({ length: 12 }, () => Math.floor(Math.random() * 50) + 50);
            this.charts.sales.data.datasets[0].data = newData;
            this.charts.sales.update('active');
        }

        // Actualizar gráfico de categorías
        if (this.charts.category) {
            const newData = [
                Math.floor(Math.random() * 20) + 40,
                Math.floor(Math.random() * 20) + 30,
                Math.floor(Math.random() * 10) + 15
            ];
            this.charts.category.data.datasets[0].data = newData;
            this.charts.category.update('active');
        }
    }

    updateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        counters.forEach(counter => {
            // Generar nuevos valores aleatorios
            const currentValue = parseInt(counter.textContent.replace(/[^\d]/g, ''));
            const variation = Math.floor(Math.random() * 20) - 10; // -10 a +10
            const newValue = Math.max(0, currentValue + variation);

            // Animar al nuevo valor
            this.animateCounterUpdate(counter, newValue);
        });
    }

    animateCounterUpdate(element, targetValue) {
        const currentValue = parseInt(element.textContent.replace(/[^\d]/g, ''));
        const formatNumber = element.textContent.includes('€');
        const hasComma = element.textContent.includes(',');

        let current = currentValue;
        const increment = (targetValue - currentValue) / 30;

        const timer = setInterval(() => {
            current += increment;
            const shouldStop = increment > 0 ? current >= targetValue : current <= targetValue;

            if (shouldStop) {
                if (formatNumber) {
                    element.textContent = `€${targetValue.toLocaleString()}`;
                } else if (hasComma) {
                    element.textContent = targetValue.toLocaleString();
                } else {
                    element.textContent = targetValue.toString();
                }
                clearInterval(timer);
            } else {
                let displayValue = Math.floor(current);
                if (formatNumber) {
                    element.textContent = `€${displayValue.toLocaleString()}`;
                } else if (hasComma) {
                    element.textContent = displayValue.toLocaleString();
                } else {
                    element.textContent = displayValue.toString();
                }
            }
        }, 50);
    }

    updateActivityTable() {
        // Simular actualización de la tabla de actividad
        const tbody = document.querySelector('.table tbody');
        if (tbody) {
            // Añadir efecto de "actualización"
            tbody.style.opacity = '0.5';
            setTimeout(() => {
                tbody.style.opacity = '1';
                // Aquí podrías actualizar realmente los datos de la tabla
            }, 500);
        }
    }

    // ==========================================
    // Gestión de Modals y Formularios
    // ==========================================
    async createNewItem() {
        const form = document.getElementById('newItemForm');
        if (!form) return;

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        try {
            window.flaskApp.showLoading();

            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            // Simular creación del item
            await this.submitNewItem(data);

            window.flaskApp.showAlert('Item creado correctamente', 'success');

            // Cerrar modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('newItemModal'));
            modal.hide();

            // Actualizar dashboard
            setTimeout(() => this.refreshDashboard(), 500);

        } catch (error) {
            window.flaskApp.handleError(error, 'create-item');
        } finally {
            window.flaskApp.hideLoading();
        }
    }

    async submitNewItem(data) {
        // Simular envío - reemplazar con llamada real a la API
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (Math.random() > 0.1) { // 90% success rate
                    resolve({ success: true, id: Date.now() });
                } else {
                    reject(new Error('Error al crear el item'));
                }
            }, 1000);
        });
    }

    resetModalForm() {
        const form = document.getElementById('newItemForm');
        if (form) {
            form.reset();
            form.classList.remove('was-validated');
        }
    }

    // ==========================================
    // Filtros y Búsqueda
    // ==========================================
    applyFilter(filterValue) {
        console.log('Aplicando filtro:', filterValue);
        // Lógica para filtrar datos según el valor seleccionado
        // Esto dependería de tu implementación específica
    }

    filterTable(searchTerm) {
        const table = document.querySelector('.table tbody');
        if (!table) return;

        const rows = table.querySelectorAll('tr');
        const term = searchTerm.toLowerCase();

        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            const shouldShow = text.includes(term);
            row.style.display = shouldShow ? '' : 'none';
        });
    }

    // ==========================================
    // Auto-refresh
    // ==========================================
    startAutoRefresh() {
        // Auto-refresh cada 5 minutos
        this.updateInterval = setInterval(() => {
            this.refreshDashboard();
        }, 5 * 60 * 1000);
    }

    stopAutoRefresh() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    // ==========================================
    // Exportar datos
    // ==========================================
    exportDashboardData(format = 'json') {
        const data = this.collectDashboardData();

        switch (format.toLowerCase()) {
            case 'json':
                this.downloadJSON(data, 'dashboard-data.json');
                break;
            case 'csv':
                this.downloadCSV(data, 'dashboard-data.csv');
                break;
            default:
                console.warn('Formato no soportado:', format);
        }
    }

    collectDashboardData() {
        return {
            timestamp: new Date().toISOString(),
            stats: {
                users: document.querySelector('.stat-number').textContent,
                // Recopilar más datos según necesites
            }
        };
    }

    downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        this.downloadBlob(blob, filename);
    }

    downloadCSV(data, filename) {
        // Convertir data a CSV
        const csv = this.convertToCSV(data);
        const blob = new Blob([csv], { type: 'text/csv' });
        this.downloadBlob(blob, filename);
    }

    downloadBlob(blob, filename) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    convertToCSV(data) {
        // Implementar conversión a CSV según estructura de datos
        return 'timestamp,metric,value\n' +
            Object.entries(data.stats)
                .map(([key, value]) => `${data.timestamp},${key},${value}`)
                .join('\n');
    }

    // ==========================================
    // Cleanup
    // ==========================================
    destroy() {
        this.stopAutoRefresh();

        // Destruir gráficos
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });

        this.charts = {};
        console.log('Dashboard destroyed');
    }
}

// ==========================================
// Funciones globales para compatibilidad
// ==========================================
let dashboardInstance = null;

// Inicializar dashboard cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function () {
    dashboardInstance = new Dashboard();
});

// Funciones globales para mantener compatibilidad con HTML existente
function refreshDashboard() {
    if (dashboardInstance) {
        dashboardInstance.refreshDashboard();
    }
}

function createNewItem() {
    if (dashboardInstance) {
        dashboardInstance.createNewItem();
    }
}

function updateDashboardData() {
    if (dashboardInstance) {
        dashboardInstance.refreshDashboard();
    }
}

// Cleanup cuando se sale de la página
window.addEventListener('beforeunload', function () {
    if (dashboardInstance) {
        dashboardInstance.destroy();
    }
});

// Exportar la clase para uso en otros archivos si es necesario
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Dashboard;
}