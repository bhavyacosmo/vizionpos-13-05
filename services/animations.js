/**
 * services/animations.js
 * GSAP + Canvas Particle + 3D Tilt Animations for the Services POS Page
 *
 * KEY FIX: Use gsap.set() to establish initial hidden state,
 * then gsap.to() to animate to visible. Never use gsap.from()
 * when the CSS also defines opacity:0, as it creates a 0→0 no-op.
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
    // 2. HERO CANVAS PARTICLE SYSTEM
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
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,
                radius: Math.random() * 1.8 + 0.5,
                alpha: Math.random() * 0.5 + 0.1,
                color: Math.random() > 0.5 ? '48, 142, 152' : '100, 200, 220',
            };
        }

        function initParticles() {
            particles = [];
            const count = Math.floor((canvas.width * canvas.height) / 10000);
            for (let i = 0; i < count; i++) particles.push(createParticle());
        }

        function tick() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const maxDist = 110;

            particles.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < maxDist) {
                        const alpha = (1 - dist / maxDist) * 0.12;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(48, 142, 152, ${alpha})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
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
        // GSAP failed to load — make everything visible as fallback
        document.querySelectorAll('.gsap-reveal-left, .gsap-reveal-right, .gsap-reveal-up').forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'none';
        });
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // ── STEP 1: Set initial hidden states for all animated elements ──
    // We do this BEFORE any ScrollTrigger fires, so elements start hidden
    gsap.set('.gsap-reveal-left', { opacity: 0, x: -60 });
    gsap.set('.gsap-reveal-right', { opacity: 0, x: 60 });
    gsap.set('.gsap-reveal-up', { opacity: 0, y: 50 });
    gsap.set('.svc-hero__badge', { opacity: 0, y: 20 });
    gsap.set('.svc-hero__h1', { opacity: 0, y: 30 });
    gsap.set('.svc-hero__desc', { opacity: 0, y: 20 });
    gsap.set('.svc-hero__actions', { opacity: 0, y: 20 });
    gsap.set('.svc-hero__scroll-indicator', { opacity: 0 });
    // Stat cards, cat cards, testi cards, faq items already have CSS opacity:0

    // ── STEP 2: Hero Entrance Timeline ──
    const heroTl = gsap.timeline({ delay: 0.3 });
    heroTl
        .to('.svc-hero__badge',           { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
        .to('.svc-hero__h1',              { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
        .to('.svc-hero__desc',            { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.45')
        .to('.svc-hero__actions',         { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .to('.svc-hero__scroll-indicator',{ opacity: 1,        duration: 0.6, ease: 'power2.out' }, '-=0.2');

    // ── STEP 3: Typewriter effect ──
    const typeEl = document.getElementById('typewriter-target');
    if (typeEl) {
        const words = ['Service Businesses', 'Salons & Spas', 'Barbershops', 'Fitness Studios', 'Professional Firms'];
        let wordIdx = 0;
        let charIdx = 0;
        let isDeleting = false;

        function typeWrite() {
            const word = words[wordIdx];
            if (isDeleting) {
                typeEl.textContent = word.substring(0, charIdx - 1);
                charIdx--;
            } else {
                typeEl.textContent = word.substring(0, charIdx + 1);
                charIdx++;
            }
            let delay = isDeleting ? 60 : 100;
            if (!isDeleting && charIdx === word.length) {
                delay = 2000;
                isDeleting = true;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                wordIdx = (wordIdx + 1) % words.length;
                delay = 300;
            }
            setTimeout(typeWrite, delay);
        }
        setTimeout(typeWrite, 1400);
    }

    // ── STEP 4: Scroll-triggered reveals — use gsap.TO since set() defined the start ──

    // Helper: create a ScrollTrigger reveal per-element to avoid stagger issues
    function revealOnScroll(selector, vars, triggerEl) {
        document.querySelectorAll(selector).forEach((el, i) => {
            const trigger = triggerEl || el;
            ScrollTrigger.create({
                trigger: trigger,
                start: 'top 82%',
                once: true,
                onEnter: () => {
                    gsap.to(el, {
                        opacity: 1,
                        x: 0, y: 0,
                        duration: vars.duration || 0.8,
                        delay: (vars.stagger || 0) * i,
                        ease: vars.ease || 'power3.out',
                        overwrite: 'auto'
                    });
                }
            });
        });
    }

    // Intro section reveals (triggered by their own position)
    revealOnScroll('.svc-intro .gsap-reveal-left', { duration: 0.9 });
    revealOnScroll('.svc-intro .gsap-reveal-right', { duration: 0.9 });

    // Features section header
    revealOnScroll('.svc-features .gsap-reveal-up', { duration: 0.8 });

    // Feature row reveals — each row triggered individually
    document.querySelectorAll('.svc-feature-row').forEach(row => {
        const lefts = row.querySelectorAll('.gsap-reveal-left');
        const rights = row.querySelectorAll('.gsap-reveal-right');
        lefts.forEach(el => {
            ScrollTrigger.create({
                trigger: el,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(el, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' })
            });
        });
        rights.forEach(el => {
            ScrollTrigger.create({
                trigger: el,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(el, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' })
            });
        });
    });

    // Stats section: header + stat cards with counters
    const statsSection = document.querySelector('.svc-stats');
    if (statsSection) {
        // Reveal section header (it has gsap-reveal-up)
        const statsHeader = statsSection.querySelector('.gsap-reveal-up');
        if (statsHeader) {
            ScrollTrigger.create({
                trigger: statsHeader,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(statsHeader, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
            });
        }

        // Stat cards (CSS starts them at opacity:0 translateY(40px))
        ScrollTrigger.create({
            trigger: statsSection,
            start: 'top 70%',
            once: true,
            onEnter: () => {
                gsap.to('.svc-stat-card', {
                    opacity: 1, y: 0,
                    duration: 0.7, ease: 'power3.out',
                    stagger: 0.12
                });
                // Counter animation
                document.querySelectorAll('.svc-stat-card__num').forEach(counter => {
                    const target = parseFloat(counter.getAttribute('data-target'));
                    const suffix = counter.getAttribute('data-suffix') || '';
                    const decimals = parseInt(counter.getAttribute('data-decimals') || '0');
                    const obj = { val: 0 };
                    gsap.to(obj, {
                        val: target, duration: 2, ease: 'power2.out', delay: 0.4,
                        onUpdate: () => { counter.textContent = obj.val.toFixed(decimals) + suffix; }
                    });
                });
            }
        });
    }

    // Categories section — horizontal deck cards entrance
    const catSection = document.querySelector('.svc-categories');
    if (catSection) {
        const catHeader = catSection.querySelector('.gsap-reveal-up');
        if (catHeader) {
            ScrollTrigger.create({
                trigger: catHeader,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(catHeader, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
            });
        }

        // Deck cards: staggered slide-up entrance from below
        const deckCards = document.querySelectorAll('.svc-deck-card');
        if (deckCards.length > 0) {
            ScrollTrigger.create({
                trigger: '.svc-deck',
                start: 'top 78%',
                once: true,
                onEnter: () => {
                    gsap.to(deckCards, {
                        opacity: 1,
                        y: 0,
                        duration: 0.65,
                        ease: 'power3.out',
                        stagger: {
                            each: 0.1,
                            from: 'start'
                        }
                    });
                }
            });
        }
    }

    // Testimonials section
    const testiSection = document.querySelector('.svc-testimonials');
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
        document.querySelectorAll('.svc-testi-card').forEach((card, i) => {
            ScrollTrigger.create({
                trigger: card,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.75, delay: i * 0.15, ease: 'power3.out' })
            });
        });
    }

    // FAQ section
    const faqSection = document.querySelector('.svc-faq');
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
        document.querySelectorAll('.svc-faq__item').forEach((item, i) => {
            ScrollTrigger.create({
                trigger: item,
                start: 'top 88%',
                once: true,
                onEnter: () => gsap.to(item, { opacity: 1, x: 0, duration: 0.6, delay: i * 0.08, ease: 'power3.out' })
            });
        });
    }

    // CTA Staggered Reveals
    const ctaReveals = gsap.utils.toArray('.svc-cta .gsap-reveal-up-cta');
    if (ctaReveals.length > 0) {
        gsap.set(ctaReveals, { opacity: 0, y: 40 });
        ScrollTrigger.create({
            trigger: '.svc-cta',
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

    // ── SMS Bubbles sequential reveal ──
    const smsMsgs = document.querySelectorAll('.sms-msg');
    if (smsMsgs.length > 0) {
        gsap.set(smsMsgs, { opacity: 0, y: 18, scale: 0.95 });
        ScrollTrigger.create({
            trigger: '.reminder-visual',
            start: 'top 75%',
            once: true,
            onEnter: () => {
                gsap.to(smsMsgs, {
                    opacity: 1, y: 0, scale: 1,
                    duration: 0.45, stagger: 0.35, ease: 'back.out(1.2)'
                });
            }
        });
    }

    // ── Calendar cells scatter-in ──
    ScrollTrigger.create({
        trigger: '.svc-calendar-card',
        start: 'top 80%',
        once: true,
        onEnter: () => {
            gsap.from('.svc-cal__grid span', {
                opacity: 0, scale: 0.4, duration: 0.3,
                stagger: { each: 0.015, from: 'random' },
                ease: 'back.out(1.5)'
            });
            gsap.from('.svc-cal__popover', {
                opacity: 0, y: 18, duration: 0.5, delay: 0.7, ease: 'power3.out'
            });
        }
    });

    // ── Client Card 3D mouse tilt ──
    const clientCard = document.getElementById('client-card-3d');
    if (clientCard) {
        const wrapper = clientCard.closest('.svc-feature-visual');
        if (wrapper) {
            wrapper.addEventListener('mousemove', (e) => {
                const rect = clientCard.getBoundingClientRect();
                const rotX = ((e.clientY - rect.top - rect.height / 2) / (rect.height / 2)) * -10;
                const rotY = ((e.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 10;
                gsap.to(clientCard, {
                    rotationX: rotX, rotationY: rotY,
                    transformPerspective: 1000,
                    duration: 0.25, ease: 'power2.out', overwrite: 'auto'
                });
            });
            wrapper.addEventListener('mouseleave', () => {
                gsap.to(clientCard, {
                    rotationX: -3, rotationY: 6,
                    duration: 0.6, ease: 'power3.out'
                });
            });
        }
    }

    // ══════════════════════════════════════════════════════════════
    // 4. FAQ ACCORDION
    // ══════════════════════════════════════════════════════════════
    document.querySelectorAll('.svc-faq__question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const answer = item.querySelector('.svc-faq__answer');
            const isActive = item.classList.contains('active');

            document.querySelectorAll('.svc-faq__item').forEach(i => {
                i.classList.remove('active');
                const ans = i.querySelector('.svc-faq__answer');
                if (ans) ans.style.maxHeight = null;
                i.querySelector('.svc-faq__question')?.setAttribute('aria-expanded', 'false');
            });

            if (!isActive) {
                item.classList.add('active');
                btn.setAttribute('aria-expanded', 'true');
                if (answer) answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // ══════════════════════════════════════════════════════════════
    // 5. MAGNETIC BUTTON EFFECT
    // ══════════════════════════════════════════════════════════════
    document.querySelectorAll('.cta-btn, .svc-hero__secondary-btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = (e.clientX - rect.left - rect.width / 2) * 0.25;
            const y = (e.clientY - rect.top - rect.height / 2) * 0.25;
            btn.style.transform = `translate(${x}px, ${y}px)`;
        });
        btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });

    // ══════════════════════════════════════════════════════════════
    // 6. BOOKING SCREEN: Cycle selected time slot
    // ══════════════════════════════════════════════════════════════
    const availableSlots = document.querySelectorAll('.bk-time:not(.booked)');
    if (availableSlots.length > 0) {
        let slotIdx = 0;
        setInterval(() => {
            availableSlots.forEach(s => s.classList.remove('selected'));
            slotIdx = (slotIdx + 1) % availableSlots.length;
            availableSlots[slotIdx].classList.add('selected');
        }, 1800);
    }

    // ══════════════════════════════════════════════════════════════
    // 7. PAYMENT TERMINAL: Cycle tip options
    // ══════════════════════════════════════════════════════════════
    const tipOpts = document.querySelectorAll('.tip-opt:not(.custom)');
    if (tipOpts.length > 0) {
        let tipIdx = 1;
        setInterval(() => {
            tipOpts.forEach(t => t.classList.remove('active'));
            tipIdx = (tipIdx + 1) % tipOpts.length;
            tipOpts[tipIdx].classList.add('active');
        }, 2200);
    }

});
