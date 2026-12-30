document.addEventListener('DOMContentLoaded', () => {
    // --- Theme Switcher ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlEl = document.documentElement;

    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    htmlEl.setAttribute('data-bs-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlEl.getAttribute('data-bs-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';

            htmlEl.setAttribute('data-bs-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }

    function updateThemeIcon(theme) {
        if (!themeToggleBtn) return;
        const icon = themeToggleBtn.querySelector('i');
        if (theme === 'dark') {
            icon.classList.remove('bi-moon-fill');
            icon.classList.add('bi-sun-fill');
        } else {
            icon.classList.remove('bi-sun-fill');
            icon.classList.add('bi-moon-fill');
        }
    }

    // --- Client-Side Router ---
    document.addEventListener('click', async (e) => {
        const link = e.target.closest('a');

        // Only intercept internal links, ignore hash links or external
        if (link &&
            link.href.startsWith(window.location.origin) &&
            !link.getAttribute('target') &&
            !link.href.includes('#')) {

            e.preventDefault();
            const url = link.href;

            try {
                // Show loading state (optional)
                document.querySelector('main').style.opacity = '0.5';

                const response = await fetch(url);
                const html = await response.text();

                // Parse HTML
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');

                // Swap Main Content
                const newMain = doc.querySelector('main').innerHTML;
                document.querySelector('main').innerHTML = newMain;

                // Update Title
                document.title = doc.title;

                // Push State
                history.pushState({}, '', url);

                // Restore Opacity & Re-init dynamic scripts
                document.querySelector('main').style.opacity = '1';
                initPageScripts();

            } catch (error) {
                console.error('Navigation failed:', error);
                window.location.href = url; // Fallback to full reload
            }
        }
    });

    window.addEventListener('popstate', async () => {
        // Handle Back/Forward buttons
        const response = await fetch(window.location.href);
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        document.querySelector('main').innerHTML = doc.querySelector('main').innerHTML;
        document.title = doc.title;
        initPageScripts();
    });

    // Initial run
    initPageScripts();
});

// --- Page Specific Scripts (Dynamic Validation & DOM) ---
function initPageScripts() {
    const orderForm = document.getElementById('orderForm');

    if (orderForm) {
        const qtyInput = document.getElementById('quantity');
        const productSelect = document.getElementById('product');
        const totalPriceEl = document.getElementById('total-price-display'); // We need to add this to EJS
        const phoneInput = document.getElementById('phone');
        const addressInput = document.getElementById('address');
        const submitBtn = orderForm.querySelector('button[type="submit"]');

        const prices = {
            'Neon Cyber Headset': 199.99,
            'Holographic Keyboard': 149.50,
            'Quantum Mouse': 89.99,
            'Data Stream Monitor': 499.00
        };

        // 1. Dynamic Total Price Calculation
        function updatePrice() {
            const product = productSelect.value;
            const qty = parseInt(qtyInput.value) || 0;
            const price = prices[product] || 0;
            const total = (price * qty).toFixed(2);

            if (totalPriceEl) {
                totalPriceEl.textContent = `$${total}`;
                // Animation effect
                totalPriceEl.style.transform = 'scale(1.1)';
                setTimeout(() => totalPriceEl.style.transform = 'scale(1)', 200);
            }
        }

        if (productSelect && qtyInput) {
            productSelect.addEventListener('change', updatePrice);
            qtyInput.addEventListener('input', updatePrice);
        }

        // 2. Real-time Complex Validation (Phone)
        if (phoneInput) {
            phoneInput.addEventListener('input', () => {
                const isValid = /^[\d\+\-\(\)\s]{10,}$/.test(phoneInput.value);
                if (isValid) {
                    phoneInput.classList.remove('is-invalid');
                    phoneInput.classList.add('is-valid');
                } else {
                    phoneInput.classList.remove('is-valid');
                    phoneInput.classList.add('is-invalid');
                }
            });
        }

        // 3. Address Length Validation
        if (addressInput) {
            addressInput.addEventListener('input', () => {
                if (addressInput.value.length >= 10) {
                    addressInput.classList.remove('is-invalid');
                    addressInput.classList.add('is-valid');
                } else {
                    addressInput.classList.remove('is-valid');
                    addressInput.classList.add('is-invalid');
                }
            });
        }

        // Re-attach Bootstrap validation
        orderForm.addEventListener('submit', function (event) {
            if (!orderForm.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            orderForm.classList.add('was-validated');
        }, false);

        // Initial Price Update
        updatePrice();
    }
}
