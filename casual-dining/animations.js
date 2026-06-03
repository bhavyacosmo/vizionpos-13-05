/**
 * casual-dining/animations.js
 * GSAP + Canvas Particle + Interactive QR Menu & Ticket Simulator logic for the Casual Dining POS Page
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
                vy: -Math.random() * 0.4 - 0.15, // Upward movement
                radius: Math.random() * 2.2 + 0.8,
                alpha: Math.random() * 0.4 + 0.1,
                color: Math.random() > 0.5 ? '48, 142, 152' : '255, 255, 255', // Teal & white particles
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
    gsap.set('.gsap-reveal-left', { opacity: 0, x: -50 });
    gsap.set('.gsap-reveal-right', { opacity: 0, x: 50 });
    gsap.set('.gsap-reveal-up', { opacity: 0, y: 40 });
    gsap.set('.casual-hero__badge', { opacity: 0, y: 15 });
    gsap.set('.casual-hero__h1', { opacity: 0, y: 25 });
    gsap.set('.casual-hero__desc', { opacity: 0, y: 15 });
    gsap.set('.casual-hero__actions', { opacity: 0, y: 15 });

    // Hero Timeline
    const heroTl = gsap.timeline({ delay: 0.3 });
    heroTl
        .to('.casual-hero__badge', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
        .to('.casual-hero__h1', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.35')
        .to('.casual-hero__desc', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .to('.casual-hero__actions', { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.35');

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

    revealOnScroll('.casual-intro .gsap-reveal-left', { duration: 0.85 });
    revealOnScroll('.casual-intro .gsap-reveal-right', { duration: 0.85 });
    revealOnScroll('#casual-features .gsap-reveal-up', { duration: 0.8 });

    // Testimonials
    const testiSection = document.querySelector('.casual-testimonials');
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
        document.querySelectorAll('.casual-testi-card').forEach((card, i) => {
            ScrollTrigger.create({
                trigger: card,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.75, delay: i * 0.15, ease: 'power3.out' })
            });
        });
    }

    // FAQ
    const faqSection = document.querySelector('.casual-faq');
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
        document.querySelectorAll('.casual-faq__item').forEach((item, i) => {
            ScrollTrigger.create({
                trigger: item,
                start: 'top 88%',
                once: true,
                onEnter: () => gsap.to(item, { opacity: 1, x: 0, duration: 0.6, delay: i * 0.08, ease: 'power3.out' })
            });
        });
        
        // FAQ Accordion logic
        const questions = faqSection.querySelectorAll('.casual-faq__question');
        questions.forEach(q => {
            q.addEventListener('click', () => {
                const item = q.parentElement;
                const answer = item.querySelector('.casual-faq__answer');
                const isActive = item.classList.contains('active');

                // Close other items
                faqSection.querySelectorAll('.casual-faq__item').forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        otherItem.querySelector('.casual-faq__answer').style.maxHeight = null;
                        otherItem.querySelector('.casual-faq__question').setAttribute('aria-expanded', 'false');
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
    const ctaReveals = gsap.utils.toArray('.casual-cta .gsap-reveal-up-cta');
    if (ctaReveals.length > 0) {
        gsap.set(ctaReveals, { opacity: 0, y: 40 });
        ScrollTrigger.create({
            trigger: '.casual-cta',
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

    // ══════════════════════════════════════════════════════════════
    // 5. DYNAMIC TRUST TICKER (ROTATING BADGES)
    // ══════════════════════════════════════════════════════════════
    const trustTicker = document.querySelector('.casual-intro__trust-ticker');
    if (trustTicker) {
        const badges = trustTicker.querySelectorAll('.casual-trust-badge');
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

    // ══════════════════════════════════════════════════════════════
    // 6. INTERACTIVE QR MENU & TICKET SIMULATOR WIDGET LOGIC
    // ══════════════════════════════════════════════════════════════
    const qrWidget = document.querySelector('.qr-simulator-widget');
    if (qrWidget) {
        const menuItems = qrWidget.querySelectorAll('.menu-item');
        const cartSum = document.getElementById('cart-sum');
        const sendBtn = document.getElementById('send-order-kitchen');
        const printedTicket = document.getElementById('kitchen-ticket');
        const ticketItemsList = document.getElementById('ticket-items-list');
        const ticketTime = document.getElementById('ticket-time');

        let cart = {};

        menuItems.forEach(item => {
            const addBtn = item.querySelector('.add-to-cart-btn');
            addBtn.addEventListener('click', () => {
                const id = item.getAttribute('data-id');
                const name = item.getAttribute('data-name');
                const price = parseFloat(item.getAttribute('data-price'));

                if (cart[id]) {
                    // Remove from cart if already in it (toggle behavior)
                    delete cart[id];
                    item.classList.remove('selected');
                    addBtn.innerHTML = '<i class="fa-solid fa-plus"></i>';
                } else {
                    // Add to cart
                    cart[id] = { name, price };
                    item.classList.add('selected');
                    addBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
                }

                updateCartUI();
            });
        });

        function updateCartUI() {
            let total = 0;
            let count = 0;

            for (let id in cart) {
                total += cart[id].price;
                count++;
            }

            cartSum.textContent = '$' + total.toFixed(2);

            if (count > 0) {
                sendBtn.disabled = false;
            } else {
                sendBtn.disabled = true;
            }
        }

        sendBtn.addEventListener('click', () => {
            // Disable actions during simulation
            sendBtn.disabled = true;
            sendBtn.textContent = 'Sending...';
            menuItems.forEach(item => {
                item.querySelector('.add-to-cart-btn').disabled = true;
            });

            // Simulate Network / Payment delay (1.2s)
            setTimeout(() => {
                sendBtn.textContent = 'Sent! ✓';
                sendBtn.style.backgroundColor = '#10b981';

                // Populate and print ticket
                const now = new Date();
                ticketTime.textContent = now.toTimeString().split(' ')[0];

                ticketItemsList.innerHTML = '';
                for (let id in cart) {
                    const row = document.createElement('div');
                    row.className = 'ticket-item-row';
                    row.innerHTML = `<span>1x ${cart[id].name}</span><span>$${cart[id].price.toFixed(2)}</span>`;
                    ticketItemsList.appendChild(row);
                }

                // Add total line
                const divider = document.createElement('div');
                divider.className = 'ticket-divider';
                ticketItemsList.appendChild(divider);

                let total = 0;
                for (let id in cart) total += cart[id].price;

                const totalRow = document.createElement('div');
                totalRow.className = 'ticket-item-row';
                totalRow.style.fontWeight = '900';
                totalRow.innerHTML = `<span>TOTAL DUE</span><span>$${total.toFixed(2)}</span>`;
                ticketItemsList.appendChild(totalRow);

                // Run print slide down animation
                printedTicket.classList.add('print-active');

                // Auto reset simulator after 6 seconds
                setTimeout(() => {
                    // Reset cart
                    cart = {};
                    menuItems.forEach(item => {
                        item.classList.remove('selected');
                        const addBtn = item.querySelector('.add-to-cart-btn');
                        addBtn.innerHTML = '<i class="fa-solid fa-plus"></i>';
                        addBtn.disabled = false;
                    });

                    // Reset button
                    sendBtn.textContent = 'Send Order';
                    sendBtn.style.backgroundColor = '';
                    sendBtn.disabled = true;
                    cartSum.textContent = '$0.00';

                    // Reset printed ticket
                    printedTicket.classList.remove('print-active');
                    setTimeout(() => {
                        ticketItemsList.innerHTML = '<div class="empty-ticket-text">Add items on the phone and press "Send Order" to print kitchen ticket!</div>';
                    }, 800);

                }, 6000);

            }, 1200);
        });
    }
});
