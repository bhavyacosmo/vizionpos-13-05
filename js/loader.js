(function () {
    // Utility to load HTML into a placeholder element
    async function loadComponent(placeholderId, filePath) {
        const placeholder = document.getElementById(placeholderId);
        if (!placeholder) return null;

        try {
            const response = await fetch(filePath);
            if (!response.ok) {
                throw new Error(`Failed to fetch component: ${filePath}`);
            }
            const htmlContent = await response.text();
            placeholder.innerHTML = htmlContent;
            return placeholder;
        } catch (error) {
            console.error(error);
            return null;
        }
    }

    // Initialize navbar logic
    function initNavbar() {
        // --- 1. Nav scroll behavior ---
        const nav = document.querySelector('nav');
        if (nav) {
            function checkScroll() {
                if (window.scrollY > 50) {
                    nav.classList.add('scrolled');
                } else {
                    nav.classList.remove('scrolled');
                }
            }
            window.addEventListener('scroll', checkScroll, { passive: true });
            checkScroll(); // Check immediately on load
        }

        // --- 2. Hamburger menu overlay toggle logic ---
        const hamburgerBtn = document.getElementById('hamburger-btn');
        const menuOverlay = document.getElementById('menu-overlay');
        const body = document.body;
        const subNav = document.querySelector('.sub-nav');

        if (hamburgerBtn && menuOverlay) {
            hamburgerBtn.addEventListener('click', () => {
                hamburgerBtn.classList.toggle('active');
                menuOverlay.classList.toggle('active');

                if (menuOverlay.classList.contains('active')) {
                    body.style.overflow = 'hidden'; // Prevent page scrolling
                    if (nav) nav.classList.add('menu-open');
                    if (subNav) subNav.classList.add('menu-open');
                } else {
                    body.style.overflow = ''; // Restore page scrolling
                    if (nav) nav.classList.remove('menu-open');
                    if (subNav) subNav.classList.remove('menu-open');
                }
            });
        }
    }

    // Initialize footer logic (mobile accordion toggle)
    function initFooter() {
        const footerColHeaders = document.querySelectorAll('.footer-col h5');
        
        footerColHeaders.forEach(header => {
            header.addEventListener('click', () => {
                // Only run on mobile (width <= 768px)
                if (window.innerWidth > 768) return;

                const col = header.parentElement;
                const list = col.querySelector('ul');
                const isActive = col.classList.contains('active');

                // Accordion behavior: close other columns
                document.querySelectorAll('.footer-col').forEach(c => {
                    if (c !== col) {
                        c.classList.remove('active');
                        const otherList = c.querySelector('ul');
                        if (otherList) otherList.style.maxHeight = null;
                    }
                });

                // Toggle this column
                col.classList.toggle('active');
                if (list) {
                    if (!isActive) {
                        list.style.maxHeight = list.scrollHeight + "px";
                    } else {
                        list.style.maxHeight = null;
                    }
                }
            });
        });

        // Add resize listener to clear any inline max-height on desktop
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                document.querySelectorAll('.footer-col').forEach(col => {
                    col.classList.remove('active');
                    const list = col.querySelector('ul');
                    if (list) list.style.maxHeight = null;
                });
            }
        });
    }

    // Run loader
    document.addEventListener('DOMContentLoaded', async () => {
        // Load navbar
        const navPlaceholder = document.getElementById('navbar-placeholder');
        if (navPlaceholder) {
            const loaded = await loadComponent('navbar-placeholder', '/components/navbar.html');
            if (loaded) {
                initNavbar();
                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.refresh();
                }
                
                // Re-bind Cal.com buttons dynamically if the embed script exists on the page
                if (typeof Cal !== 'undefined' && window.Cal) {
                    const ctas = navPlaceholder.querySelectorAll('.cta-btn, .specialist-link');
                    ctas.forEach(cta => {
                        cta.addEventListener('click', (e) => e.preventDefault());
                        cta.setAttribute('data-cal-link', 'piyushchandak/30min');
                        cta.setAttribute('data-cal-config', '{"layout":"month_view"}');
                    });
                }
            }
        }

        // Load footer
        const footerPlaceholder = document.getElementById('footer-placeholder');
        if (footerPlaceholder) {
            const loaded = await loadComponent('footer-placeholder', '/components/footer.html');
            if (loaded) {
                initFooter();
                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.refresh();
                }
            }
        }
    });
})();
