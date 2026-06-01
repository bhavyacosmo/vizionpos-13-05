/**
 * bakeries/animations.js
 * GSAP + Canvas Particle + Interactive Bakery Production Board logic for the Bakeries POS Page
 */

document.addEventListener('DOMContentLoaded', () => {

    // ══════════════════════════════════════════════════════════════
    // 1. PAGE SCROLL PROGRESS BAR (CROISSANT)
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
    // 2. HERO CANVAS GLOWING WARM GLOW PARTICLE SYSTEM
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
                vx: (Math.random() - 0.5) * 0.35,
                vy: -Math.random() * 0.6 - 0.2, // Upward movement
                radius: Math.random() * 2.5 + 0.8,
                alpha: Math.random() * 0.45 + 0.1,
                color: Math.random() > 0.5 ? '48, 142, 152' : '245, 158, 11', // Teal & Warm Gold particles
            };
        }

        function initParticles() {
            particles = [];
            const count = Math.floor((canvas.width * canvas.height) / 13000);
            for (let i = 0; i < count; i++) particles.push(createParticle());
        }

        function tick() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy;

                // Reset particle when it goes out of boundaries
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
    gsap.set('.bakery-hero__badge', { opacity: 0, y: 15 });
    gsap.set('.bakery-hero__h1', { opacity: 0, y: 25 });
    gsap.set('.bakery-hero__desc', { opacity: 0, y: 15 });
    gsap.set('.bakery-hero__actions', { opacity: 0, y: 15 });

    // Hero timeline reveal
    const heroTl = gsap.timeline({ delay: 0.3 });
    heroTl
        .to('.bakery-hero__badge', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
        .to('.bakery-hero__h1', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.35')
        .to('.bakery-hero__desc', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .to('.bakery-hero__actions', { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.35');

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

    revealOnScroll('.bakery-intro .gsap-reveal-left', { duration: 0.85 });
    revealOnScroll('.bakery-intro .gsap-reveal-right', { duration: 0.85 });
    revealOnScroll('#bakery-features .gsap-reveal-up', { duration: 0.75 });

    // Feature rows reveal
    document.querySelectorAll('.truck-feat-row').forEach(row => {
        const lefts = row.querySelectorAll('.gsap-reveal-left');
        const rights = row.querySelectorAll('.gsap-reveal-right');

        // Only trigger animations on active row
        lefts.forEach(el => gsap.set(el, { opacity: 1, x: 0 }));
        rights.forEach(el => gsap.set(el, { opacity: 1, x: 0 }));
    });

    // Testimonials reveal
    const testiSection = document.querySelector('.truck-testimonials');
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
        document.querySelectorAll('.truck-testimonial-card').forEach((card, i) => {
            ScrollTrigger.create({
                trigger: card,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.75, delay: i * 0.15, ease: 'power3.out' })
            });
        });
    }

    // FAQ reveal
    const faqSection = document.getElementById('bakery-faq');
    if (faqSection) {
        const faqHeader = faqSection.querySelector('.gsap-reveal-left');
        if (faqHeader) {
            ScrollTrigger.create({
                trigger: faqHeader,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(faqHeader, { opacity: 1, x: 0, duration: 0.85, ease: 'power3.out' })
            });
        }
        const faqRight = faqSection.querySelector('.gsap-reveal-right');
        if (faqRight) {
            ScrollTrigger.create({
                trigger: faqRight,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(faqRight, { opacity: 1, x: 0, duration: 0.85, ease: 'power3.out' })
            });
        }
    }

    // Closing CTA reveal
    const ctaReveals = gsap.utils.toArray('.truck-cta .gsap-reveal-up-cta');
    if (ctaReveals.length > 0) {
        gsap.set(ctaReveals, { opacity: 0, y: 35 });
        ScrollTrigger.create({
            trigger: '.truck-cta',
            start: 'top 80%',
            once: true,
            onEnter: () => {
                gsap.to(ctaReveals, {
                    opacity: 1,
                    y: 0,
                    duration: 1.0,
                    ease: 'power3.out',
                    stagger: 0.12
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
    // 5. FAQ ACCORDION DROPDOWNS
    // ══════════════════════════════════════════════════════════════
    if (faqSection) {
        const questions = faqSection.querySelectorAll('.truck-faq__question');
        questions.forEach(q => {
            q.addEventListener('click', () => {
                const item = q.parentElement;
                const answer = item.querySelector('.truck-faq__answer');
                const isActive = item.classList.contains('active');

                // Close other items
                faqSection.querySelectorAll('.truck-faq__item').forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        otherItem.querySelector('.truck-faq__answer').style.maxHeight = null;
                        otherItem.querySelector('.truck-faq__question').setAttribute('aria-expanded', 'false');
                    }
                });

                // Toggle selected item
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

    // ══════════════════════════════════════════════════════════════
    // 6. DYNAMIC TRUST TICKER LOOP
    // ══════════════════════════════════════════════════════════════
    const trustTicker = document.querySelector('.bakery-intro__trust-ticker');
    if (trustTicker) {
        const badges = trustTicker.querySelectorAll('.bakery-trust-badge');
        let currentBadgeIndex = 0;

        function rotateBadges() {
            if (badges.length <= 1) return;

            // Fade out current badge
            badges[currentBadgeIndex].classList.remove('active');

            // Increment
            currentBadgeIndex = (currentBadgeIndex + 1) % badges.length;

            // Fade in new badge
            badges[currentBadgeIndex].classList.add('active');
        }

        // Rotate every 3.5 seconds
        setInterval(rotateBadges, 3500);
    }

    // ══════════════════════════════════════════════════════════════
    // 7. INTERACTIVE KANBAN BOARD (PRODUCTION BOARD) SIMULATION LOGIC
    // ══════════════════════════════════════════════════════════════
    const board = document.querySelector('.bakery-board');
    if (board) {
        const addBtn = document.getElementById('simulate-order-btn');
        const colDepositList = document.querySelector('#col-deposit .col-list');
        const colBakingList = document.querySelector('#col-baking .col-list');
        const colReadyList = document.querySelector('#col-ready .col-list');

        let orderNumberCounter = 1207;

        const bakeryItems = [
            "1x Chocolate Fudge Cake",
            "3 Dozen Raisin Scones",
            "2x Vegan Blueberry Muffins",
            "1x Custom Birthday Cake",
            "1 Dozen Glazed Donuts",
            "1x Fresh Baguette Basket"
        ];

        const pickupTimes = [
            "Pickup: Tomorrow, 4:00 PM",
            "Pickup: Sunday, 12:00 PM",
            "Pickup: Sat, 10:00 AM",
            "Pickup: Today, 5:30 PM"
        ];

        // Function to bind card click listeners
        function bindCardEvents(card) {
            card.addEventListener('click', () => {
                const currentStatus = card.getAttribute('data-status');

                if (currentStatus === 'deposit') {
                    // Transition to baking column
                    card.setAttribute('data-status', 'baking');
                    const badge = card.querySelector('.order-badge');
                    badge.className = 'order-badge baking';
                    badge.textContent = 'In Oven';

                    // Animate transition using simple scale
                    card.style.transform = 'scale(0.8) translateY(-10px)';
                    card.style.opacity = '0';

                    setTimeout(() => {
                        colBakingList.appendChild(card);
                        card.style.transform = 'none';
                        card.style.opacity = '1';
                    }, 300);

                } else if (currentStatus === 'baking') {
                    // Transition to ready column
                    card.setAttribute('data-status', 'ready');
                    const badge = card.querySelector('.order-badge');
                    badge.className = 'order-badge ready';
                    badge.textContent = 'Ready';

                    card.style.transform = 'scale(0.8) translateY(-10px)';
                    card.style.opacity = '0';

                    setTimeout(() => {
                        colReadyList.appendChild(card);
                        card.style.transform = 'none';
                        card.style.opacity = '1';
                    }, 300);

                } else if (currentStatus === 'ready') {
                    // Complete order and fade card out
                    card.style.transform = 'scale(0.6)';
                    card.style.opacity = '0';
                    setTimeout(() => {
                        card.remove();
                    }, 350);
                }
            });
        }

        // Bind initial cards
        document.querySelectorAll('.order-card').forEach(card => {
            bindCardEvents(card);
        });

        // Add order button listener
        addBtn.addEventListener('click', () => {
            const randomItem = bakeryItems[Math.floor(Math.random() * bakeryItems.length)];
            const randomTime = pickupTimes[Math.floor(Math.random() * pickupTimes.length)];
            const id = orderNumberCounter++;

            // Create card HTML element
            const newCard = document.createElement('div');
            newCard.className = 'order-card';
            newCard.id = `order-${id}`;
            newCard.setAttribute('data-status', 'deposit');
            newCard.innerHTML = `
                <div class="order-id">Order #${id}</div>
                <div class="order-title">${randomItem}</div>
                <div class="order-meta">${randomTime}</div>
                <div class="order-badge deposit">Paid 50%</div>
            `;

            // Bind click event & append
            bindCardEvents(newCard);
            colDepositList.appendChild(newCard);
        });
    }
});
