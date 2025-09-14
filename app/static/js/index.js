document.addEventListener('DOMContentLoaded', function () {
    // Animar contadores
    animateCounters();

    // Intersection Observer para animaciones
    setupScrollAnimations();
});

function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach(counter => {
        const text = counter.textContent;
        const isPercentage = text.includes('%');
        const hasPlus = text.includes('+');
        const isRatio = text.includes('/');

        if (!isPercentage && !hasPlus && !isRatio) return;

        let target;
        if (isPercentage) {
            target = parseFloat(text.replace('%', ''));
        } else if (hasPlus) {
            target = parseInt(text.replace('+', ''));
        } else {
            return; // Skip ratios like "24/7"
        }

        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                if (isPercentage) {
                    counter.textContent = target + '%';
                } else if (hasPlus) {
                    counter.textContent = target + '+';
                }
                clearInterval(timer);
            } else {
                if (isPercentage) {
                    counter.textContent = Math.floor(current) + '%';
                } else if (hasPlus) {
                    counter.textContent = Math.floor(current) + '+';
                }
            }
        }, 50);
    });
}

function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, { threshold: 0.1 });

    // Observe all feature cards
    document.querySelectorAll('.feature-card').forEach(card => {
        observer.observe(card);
    });
}

// Efecto de hover mejorado para las cards
document.querySelectorAll('.feature-card').forEach(card => {
    card.addEventListener('mouseenter', function () {
        this.style.transform = 'translateY(-8px) scale(1.02)';
    });

    card.addEventListener('mouseleave', function () {
        this.style.transform = 'translateY(0) scale(1)';
    });
});