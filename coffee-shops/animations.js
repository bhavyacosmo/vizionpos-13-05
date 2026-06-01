/**
 * coffee-shops/animations.js
 * GSAP + Canvas Particle + Interactive Café Widgets logic for the Coffee Shops Page
 */

document.addEventListener('DOMContentLoaded', () => {

    // ══════════════════════════════════════════════════════════════
    // 1. PAGE SCROLL PROGRESS BAR
    // ══════════════════════════════════════════════════════════════
    const progressLine = document.querySelector('.page-scroll-progress-line');
    if (progressLine) {
        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            progressLine.style.width = progress + '%';
        }, { passive: true });
    }

    // ══════════════════════════════════════════════════════════════
    // 2. HERO CANVAS STEAM/GLOW PARTICLE SYSTEM
    // ══════════════════════════════════════════════════════════════
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];

        function resizeCanvas() {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }

        function createParticle() {
            return {
                x: Math.random() * canvas.width,
                y: canvas.height + Math.random() * 50, // Start slightly below bottom
                vx: (Math.random() - 0.5) * 0.25,
                vy: -Math.random() * 0.45 - 0.2, // Upward movement (steam style)
                radius: Math.random() * 2.2 + 0.8,
                alpha: Math.random() * 0.4 + 0.1,
                color: Math.random() > 0.5 ? '48, 142, 152' : '244, 234, 224', // Teal & cream particles
            };
        }

        function initParticles() {
            particles = [];
            const count = Math.floor((canvas.width * canvas.height) / 15000);
            for (let i = 0; i < count; i++) particles.push(createParticle());
        }

        function tick() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy;

                // Reset particle to bottom when it exits top or sides
                if (p.y < 0 || p.x < 0 || p.x > canvas.width) {
                    particles[i] = createParticle();
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
                ctx.fill();
            });
            requestAnimationFrame(tick);
        }

        resizeCanvas();
        initParticles();
        tick();

        window.addEventListener('resize', () => { resizeCanvas(); initParticles(); }, { passive: true });
    }

    // ══════════════════════════════════════════════════════════════
    // 3. GSAP SETUP
    // ══════════════════════════════════════════════════════════════
    if (typeof gsap === 'undefined') {
        // Fallback: make elements visible if GSAP fails to load
        document.querySelectorAll('.gsap-reveal-left, .gsap-reveal-right, .gsap-reveal-up').forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'none';
        });
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Initial hidden states
    gsap.set('.gsap-reveal-left', { opacity: 0, x: -60 });
    gsap.set('.gsap-reveal-right', { opacity: 0, x: 60 });
    gsap.set('.gsap-reveal-up', { opacity: 0, y: 50 });
    gsap.set('.coffee-hero__badge', { opacity: 0, y: 20 });
    gsap.set('.coffee-hero__h1', { opacity: 0, y: 30 });
    gsap.set('.coffee-hero__desc', { opacity: 0, y: 20 });
    gsap.set('.coffee-hero__actions', { opacity: 0, y: 20 });
    gsap.set('.coffee-hero__scroll-indicator', { opacity: 0 });

    // Hero Timeline
    const heroTl = gsap.timeline({ delay: 0.3 });
    heroTl
        .to('.coffee-hero__badge',           { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
        .to('.coffee-hero__h1',              { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
        .to('.coffee-hero__desc',            { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.45')
        .to('.coffee-hero__actions',         { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .to('.coffee-hero__scroll-indicator',{ opacity: 1,        duration: 0.6, ease: 'power2.out' }, '-=0.2');

    // Scroll trigger reveals
    function revealOnScroll(selector, vars) {
        document.querySelectorAll(selector).forEach((el) => {
            ScrollTrigger.create({
                trigger: el,
                start: 'top 85%',
                once: true,
                onEnter: () => {
                    gsap.to(el, {
                        opacity: 1,
                        x: 0, y: 0,
                        duration: vars.duration || 0.8,
                        ease: vars.ease || 'power3.out',
                        overwrite: 'auto'
                    });
                }
            });
        });
    }

    revealOnScroll('.coffee-intro .gsap-reveal-left', { duration: 0.9 });
    revealOnScroll('.coffee-intro .gsap-reveal-right', { duration: 0.9 });
    revealOnScroll('#coffee-features .gsap-reveal-up', { duration: 0.8 });

    // ══════════════════════════════════════════════════════════════
    // 4. ACCORDION FEATURES INTERFACE LOGIC
    // ══════════════════════════════════════════════════════════════
    const fdPanels = document.querySelectorAll('.fd-panel');
    if (fdPanels.length > 0) {
        fdPanels.forEach(panel => {
            const activatePanel = () => {
                if (panel.classList.contains('active')) return;

                fdPanels.forEach(p => p.classList.remove('active'));
                panel.classList.add('active');

                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.refresh();
                }
            };

            panel.addEventListener('mouseenter', activatePanel);
            panel.addEventListener('click', activatePanel);
        });
    }

    // Testimonials
    const testiSection = document.querySelector('.coffee-testimonials');
    if (testiSection) {
        const testiHeader = testiSection.querySelector('.gsap-reveal-up');
        if (testiHeader) {
            ScrollTrigger.create({
                trigger: testiHeader,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(testiHeader, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
            });
        }
        document.querySelectorAll('.coffee-testi-card').forEach((card, i) => {
            ScrollTrigger.create({
                trigger: card,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.75, delay: i * 0.15, ease: 'power3.out' })
            });
        });
    }

    // FAQ
    const faqSection = document.querySelector('.coffee-faq');
    if (faqSection) {
        const faqHeader = faqSection.querySelector('.gsap-reveal-up');
        if (faqHeader) {
            ScrollTrigger.create({
                trigger: faqHeader,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(faqHeader, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
            });
        }
        document.querySelectorAll('.coffee-faq__item').forEach((item, i) => {
            ScrollTrigger.create({
                trigger: item,
                start: 'top 88%',
                once: true,
                onEnter: () => gsap.to(item, { opacity: 1, x: 0, duration: 0.6, delay: i * 0.08, ease: 'power3.out' })
            });
        });
        
        // FAQ Accordion logic
        const questions = faqSection.querySelectorAll('.coffee-faq__question');
        questions.forEach(q => {
            q.addEventListener('click', () => {
                const item = q.parentElement;
                const answer = item.querySelector('.coffee-faq__answer');
                const isActive = item.classList.contains('active');

                // Close other items
                faqSection.querySelectorAll('.coffee-faq__item').forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        otherItem.querySelector('.coffee-faq__answer').style.maxHeight = null;
                        otherItem.querySelector('.coffee-faq__question').setAttribute('aria-expanded', 'false');
                    }
                });

                // Toggle active item
                item.classList.toggle('active');
                if (isActive) {
                    answer.style.maxHeight = null;
                    q.setAttribute('aria-expanded', 'false');
                } else {
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                    q.setAttribute('aria-expanded', 'true');
                }
            });
        });
    }

    // CTA
    const ctaReveals = gsap.utils.toArray('.coffee-cta .gsap-reveal-up-cta');
    if (ctaReveals.length > 0) {
        gsap.set(ctaReveals, { opacity: 0, y: 40 });
        ScrollTrigger.create({
            trigger: '.coffee-cta',
            start: 'top 80%',
            once: true,
            onEnter: () => {
                gsap.to(ctaReveals, {
                    opacity: 1,
                    y: 0,
                    duration: 1.2,
                    ease: 'power3.out',
                    stagger: 0.15
                });
            }
        });
    }

    // ══════════════════════════════════════════════════════════════
    // 4. INTERACTIVE WIDGETS LOGIC
    // ══════════════════════════════════════════════════════════════

    // --- WIDGET 1: Interactive Cup Simulator ---
    const cupWidget = document.querySelector('.coffee-cup-widget');
    if (cupWidget) {
        const badges = cupWidget.querySelectorAll('.tag-badge');
        const cupFill = cupWidget.querySelector('.cup-fill');
        const coffeeLayer = cupWidget.querySelector('.coffee-layer');
        const foamLayer = cupWidget.querySelector('.foam-layer');
        const priceDisplay = cupWidget.querySelector('.drink-price');

        badges.forEach(badge => {
            badge.addEventListener('click', () => {
                badge.classList.toggle('active');
                updateCupUI();
            });
        });

        function updateCupUI() {
            let total = 4.50; // base price
            let activeMilks = 0;
            let noFoamActive = false;
            let extraShotActive = false;

            badges.forEach(badge => {
                if (badge.classList.contains('active')) {
                    const cost = parseFloat(badge.getAttribute('data-cost'));
                    total += cost;

                    const type = badge.getAttribute('data-type');
                    if (type === 'milk') activeMilks++;
                    if (type === 'foam') noFoamActive = true;
                    if (type === 'shot') extraShotActive = true;
                }
            });

            // Update Price Display
            priceDisplay.textContent = '$' + total.toFixed(2);

            // Update Cup layers styling
            if (noFoamActive) {
                foamLayer.style.height = '0px';
                foamLayer.style.opacity = '0';
            } else {
                foamLayer.style.height = '20px';
                foamLayer.style.opacity = '1';
            }

            if (extraShotActive) {
                coffeeLayer.style.backgroundColor = '#2c1e13'; // Dark espresso color
                cupFill.style.height = '90%'; // Fuller cup
            } else {
                coffeeLayer.style.backgroundColor = '#543d2b'; // Standard latte color
                cupFill.style.height = '80%';
            }

            if (activeMilks > 0) {
                // Lighten the coffee layer a bit to simulate milk mix
                if (extraShotActive) {
                    coffeeLayer.style.backgroundColor = '#4e3320';
                } else {
                    coffeeLayer.style.backgroundColor = '#8a654c';
                }
            }
        }

        // Checkout animation trigger
        const checkoutBtn = cupWidget.querySelector('.widget-checkout-btn');
        checkoutBtn.addEventListener('click', () => {
            checkoutBtn.textContent = 'Order Sent to Bar! ☕';
            checkoutBtn.style.backgroundColor = '#10b981';
            setTimeout(() => {
                checkoutBtn.textContent = 'Simulate Checkout ➔';
                checkoutBtn.style.backgroundColor = '';
            }, 3000);
        });

        // Initialize UI
        updateCupUI();
    }


    // ══════════════════════════════════════════════════════════════
    // 9. DYNAMIC TRUST TICKER (ROTATING BADGES)
    // ══════════════════════════════════════════════════════════════
    const trustTicker = document.querySelector('.coffee-intro__trust-ticker');
    if (trustTicker) {
        const badges = trustTicker.querySelectorAll('.coffee-trust-badge');
        let currentBadgeIndex = 0;

        function rotateBadges() {
            if (badges.length <= 1) return;

            // Remove active class from current badge
            badges[currentBadgeIndex].classList.remove('active');

            // Increment index
            currentBadgeIndex = (currentBadgeIndex + 1) % badges.length;

            // Add active class to new badge
            badges[currentBadgeIndex].classList.add('active');
        }

        // Rotate every 3.5 seconds
        setInterval(rotateBadges, 3500);
    }
});
