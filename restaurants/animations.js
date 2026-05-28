/**
 * restaurants/animations.js
 * GSAP + Canvas Particle + Interactive Layout Timers for the Restaurants POS Page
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

    // Set initial hidden states
    gsap.set('.gsap-reveal-left', { opacity: 0, x: -60 });
    gsap.set('.gsap-reveal-right', { opacity: 0, x: 60 });
    gsap.set('.gsap-reveal-up', { opacity: 0, y: 50 });
    gsap.set('.rst-hero__badge', { opacity: 0, y: 20 });
    gsap.set('.rst-hero__h1', { opacity: 0, y: 30 });
    gsap.set('.rst-hero__desc', { opacity: 0, y: 20 });
    gsap.set('.rst-hero__actions', { opacity: 0, y: 20 });
    gsap.set('.rst-hero__scroll-indicator', { opacity: 0 });
    gsap.set('.rst-stat-card', { opacity: 0, y: 30 });

    // Hero Timeline
    const heroTl = gsap.timeline({ delay: 0.3 });
    heroTl
        .to('.rst-hero__badge',           { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
        .to('.rst-hero__h1',              { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
        .to('.rst-hero__desc',            { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.45')
        .to('.rst-hero__actions',         { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .to('.rst-hero__scroll-indicator',{ opacity: 1,        duration: 0.6, ease: 'power2.out' }, '-=0.2');



    // Reveals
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

    revealOnScroll('.rst-intro .gsap-reveal-left', { duration: 0.9 });
    revealOnScroll('.rst-intro .gsap-reveal-right', { duration: 0.9 });
    revealOnScroll('.rst-features .gsap-reveal-up', { duration: 0.8 });

    // Feature row reveals — each row triggered individually
    document.querySelectorAll('.rst-feat-row').forEach(row => {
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

    // Stats Section Reveals & Counters
    const statsSection = document.querySelector('.rst-stats');
    if (statsSection) {
        const statsHeader = statsSection.querySelector('.gsap-reveal-up');
        if (statsHeader) {
            ScrollTrigger.create({
                trigger: statsHeader,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(statsHeader, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
            });
        }

        ScrollTrigger.create({
            trigger: statsSection,
            start: 'top 70%',
            once: true,
            onEnter: () => {
                gsap.to('.rst-stat-card', {
                    opacity: 1, y: 0,
                    duration: 0.7, ease: 'power3.out',
                    stagger: 0.12
                });
                document.querySelectorAll('.rst-stat-card__num').forEach(counter => {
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

    // Testimonials
    const testiSection = document.querySelector('.rst-testimonials');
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
        document.querySelectorAll('.rst-testi-card').forEach((card, i) => {
            ScrollTrigger.create({
                trigger: card,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.75, delay: i * 0.15, ease: 'power3.out' })
            });
        });
    }

    // FAQ
    const faqSection = document.querySelector('.rst-faq');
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
        document.querySelectorAll('.rst-faq__item').forEach((item, i) => {
            ScrollTrigger.create({
                trigger: item,
                start: 'top 88%',
                once: true,
                onEnter: () => gsap.to(item, { opacity: 1, x: 0, duration: 0.6, delay: i * 0.08, ease: 'power3.out' })
            });
        });
    }

    // CTA Staggered Reveals
    const ctaReveals = gsap.utils.toArray('.rst-cta .gsap-reveal-up-cta');
    if (ctaReveals.length > 0) {
        gsap.set(ctaReveals, { opacity: 0, y: 40 });
        ScrollTrigger.create({
            trigger: '.rst-cta',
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
    // 4. INTERACTIVE SIMULATORS (Live Table Planner & KDS Loops)
    // ══════════════════════════════════════════════════════════════

    // 1. Live Table Shifts (Floor visual)
    const tables = document.querySelectorAll('.table-node');
    if (tables.length > 0) {
        const states = ['open', 'occupied', 'billing', 'dirty'];
        setInterval(() => {
            const randomTbl = tables[Math.floor(Math.random() * tables.length)];
            let currState = states.findIndex(s => randomTbl.classList.contains(s));
            let nextState = (currState + 1) % states.length;
            
            states.forEach(s => randomTbl.classList.remove(s));
            randomTbl.classList.add(states[nextState]);
        }, 3200);
    }

    // ══════════════════════════════════════════════════════════════
    // 3.5. INTERACTIVE 3D PARALLAX FLOOR TILT
    // ══════════════════════════════════════════════════════════════
    const introVisual = document.querySelector('.rst-intro__visual');
    const floorCard = document.querySelector('.rst-floor-card');
    const floatPills = document.querySelectorAll('.rst-float-pill');

    if (introVisual && floorCard) {
        introVisual.addEventListener('mousemove', (e) => {
            const rect = introVisual.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            // Compute dynamic rotations for the card
            const rotateX = 20 - (y * 40); 
            const rotateY = -15 + (x * 40);
            const rotateZ = 3 + (x * y * 15);

            floorCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`;

            // Displace floating pills slightly in 3D space
            floatPills.forEach((pill, idx) => {
                const baseDepth = (idx === 0) ? 90 : (idx === 1) ? 130 : 110;
                const displaceX = x * (idx + 1) * 20;
                const displaceY = y * (idx + 1) * 20;
                pill.style.transform = `translate3d(${displaceX}px, ${displaceY}px, ${baseDepth}px)`;
            });
        });

        introVisual.addEventListener('mouseleave', () => {
            floorCard.style.transform = `rotateX(20deg) rotateY(-15deg) rotateZ(3deg)`;
            floatPills.forEach((pill, idx) => {
                const baseDepth = (idx === 0) ? 90 : (idx === 1) ? 130 : 110;
                pill.style.transform = `translate3d(0px, 0px, ${baseDepth}px)`;
            });
        });
    }

    // 2. KDS Ticket Timers
    const timers = document.querySelectorAll('.kds-ticket .timer');
    timers.forEach(t => {
        let mins = parseInt(t.textContent.split(':')[0]);
        let secs = parseInt(t.textContent.split(':')[1]);
        setInterval(() => {
            secs++;
            if (secs >= 60) {
                secs = 0;
                mins++;
            }
            t.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }, 1000);
    });

    // 3. QR Order Simulator Loop
    const phoneBtn = document.querySelector('.phone-order-btn');
    const actionBox = document.querySelector('.phone-action-box');
    const successBox = document.querySelector('.phone-success-box');
    if (phoneBtn && actionBox && successBox) {
        setInterval(() => {
            // Trigger tap
            gsap.to(phoneBtn, { scale: 0.92, duration: 0.1, yoyo: true, repeat: 1 });
            setTimeout(() => {
                actionBox.style.display = 'none';
                successBox.style.opacity = '1';
                successBox.style.transform = 'scale(1)';
            }, 250);

            setTimeout(() => {
                successBox.style.opacity = '0';
                successBox.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    actionBox.style.display = 'flex';
                }, 400);
            }, 3000);
        }, 5500);
    }

    // 4. Tender/Split Loop
    const splitRows = document.querySelectorAll('.split-row');
    const splitTenders = document.querySelectorAll('.split-pay-bar .pay-method');
    if (splitRows.length > 0 && splitTenders.length > 0) {
        let activeIdx = 2; // Start at Seat 3
        setInterval(() => {
            splitRows.forEach(r => r.classList.remove('font-active'));
            splitTenders.forEach(t => t.classList.remove('active'));

            activeIdx = (activeIdx + 1) % splitRows.length;
            splitRows[activeIdx].classList.add('font-active');
            
            // Randomize active tender for real simulation
            const randTender = splitTenders[Math.floor(Math.random() * splitTenders.length)];
            randTender.classList.add('active');
        }, 2500);
    }

    // ══════════════════════════════════════════════════════════════
    // 4.5. FEATURE SHOWCASE TABS CONTROLLER
    // ══════════════════════════════════════════════════════════════
    const tabButtons = document.querySelectorAll('.rst-tab-btn');
    const featurePanels = document.querySelectorAll('.rst-feature-panel');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Swap active button state
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Swap active panel state
            featurePanels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.id === `tab-${targetTab}`) {
                    panel.classList.add('active');
                }
            });

            // Trigger window resize event to force visual components (like KDS or 3D floor plan) to recalculate properly
            window.dispatchEvent(new Event('resize'));
        });
    });

    // ══════════════════════════════════════════════════════════════
    // 5. FAQ ACCORDION INTERACTION
    // ══════════════════════════════════════════════════════════════
    document.querySelectorAll('.rst-faq__question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const answer = item.querySelector('.rst-faq__answer');
            const isActive = item.classList.contains('active');

            document.querySelectorAll('.rst-faq__item').forEach(i => {
                i.classList.remove('active');
                const ans = i.querySelector('.rst-faq__answer');
                if (ans) ans.style.maxHeight = null;
                i.querySelector('.rst-faq__question')?.setAttribute('aria-expanded', 'false');
            });

            if (!isActive) {
                item.classList.add('active');
                btn.setAttribute('aria-expanded', 'true');
                if (answer) answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // ══════════════════════════════════════════════════════════════
    // 6. MAGNETIC BUTTON EFFECT
    // ══════════════════════════════════════════════════════════════
    document.querySelectorAll('.cta-btn, .rst-cta__primary').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = (e.clientX - rect.left - rect.width / 2) * 0.25;
            const y = (e.clientY - rect.top - rect.height / 2) * 0.25;
            btn.style.transform = `translate(${x}px, ${y}px)`;
        });
        btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });

});
