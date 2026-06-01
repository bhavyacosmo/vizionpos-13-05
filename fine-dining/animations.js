/**
 * fine-dining/animations.js
 * GSAP + Canvas Particle + Interactive Table Pacing Board logic for the Fine Dining POS Page
 */

document.addEventListener('DOMContentLoaded', () => {

    // ══════════════════════════════════════════════════════════════
    // 1. PAGE SCROLL PROGRESS BAR (WINE GLASS)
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
    // 2. HERO CANVAS GLOWING EMBERS PARTICLE SYSTEM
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
                y: canvas.height + Math.random() * 50,
                vx: (Math.random() - 0.5) * 0.3,
                vy: -Math.random() * 0.5 - 0.15,
                radius: Math.random() * 2 + 0.6,
                alpha: Math.random() * 0.4 + 0.1,
                color: Math.random() > 0.5 ? '48, 142, 152' : '255, 255, 255', // Teal & soft white particles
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
    gsap.set('.fd-hero__badge', { opacity: 0, y: 15 });
    gsap.set('.fd-hero__h1', { opacity: 0, y: 25 });
    gsap.set('.fd-hero__desc', { opacity: 0, y: 15 });
    gsap.set('.fd-hero__actions', { opacity: 0, y: 15 });

    // Hero timeline reveal
    const heroTl = gsap.timeline({ delay: 0.3 });
    heroTl
        .to('.fd-hero__badge', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
        .to('.fd-hero__h1', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.35')
        .to('.fd-hero__desc', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .to('.fd-hero__actions', { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.35');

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

    revealOnScroll('.fd-intro .gsap-reveal-left', { duration: 0.85 });
    revealOnScroll('.fd-intro .gsap-reveal-right', { duration: 0.85 });
    revealOnScroll('#fd-features .gsap-reveal-up', { duration: 0.75 });

    // Character splitting helper function for heading typewriter reveal
    function splitTextIntoSpans(element) {
        const originalNodes = Array.from(element.childNodes);
        element.innerHTML = '';
        
        originalNodes.forEach((node, nodeIndex) => {
            if (node.nodeType === Node.TEXT_NODE) {
                let text = node.textContent;
                
                // Collapse whitespace sequences into a single space
                text = text.replace(/\s+/g, ' ');
                
                // Trim leading whitespace on the first text node
                if (nodeIndex === 0) {
                    text = text.trimStart();
                }
                // Trim trailing whitespace on the last text node
                if (nodeIndex === originalNodes.length - 1) {
                    text = text.trimEnd();
                }
                
                if (text.length === 0) return;

                const words = text.split(/(\s+)/);
                words.forEach(word => {
                    if (word.trim().length === 0) {
                        const spaceSpan = document.createElement('span');
                        spaceSpan.innerHTML = word.replace(/\s/g, '&nbsp;');
                        element.appendChild(spaceSpan);
                    } else {
                        const wordSpan = document.createElement('span');
                        wordSpan.style.display = 'inline-block';
                        wordSpan.style.whiteSpace = 'nowrap';
                        
                        for (let i = 0; i < word.length; i++) {
                            const charSpan = document.createElement('span');
                            charSpan.className = 'char-animate';
                            charSpan.textContent = word[i];
                            wordSpan.appendChild(charSpan);
                        }
                        element.appendChild(wordSpan);
                    }
                });
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                const clone = node.cloneNode(false);
                splitTextIntoSpans(node); // recurse
                while (node.firstChild) {
                    clone.appendChild(node.firstChild);
                }
                element.appendChild(clone);
            }
        });
    }
    // Set up intro heading typewriter animation
    const introHeading = document.querySelector('.fd-intro__heading');
    if (introHeading) {
        splitTextIntoSpans(introHeading);
        gsap.set('.fd-intro__heading .char-animate', { opacity: 0 });
        
        ScrollTrigger.create({
            trigger: introHeading,
            start: 'top 85%',
            once: true,
            onEnter: () => {
                gsap.to('.fd-intro__heading .char-animate', {
                    opacity: 1,
                    stagger: 0.025, // speed of typing (25ms per char)
                    duration: 0.05,
                    ease: 'none'
                });
            }
        });
    }

    // Testimonials reveal
    const testiSection = document.querySelector('.fd-testimonials');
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
        document.querySelectorAll('.fd-testimonial-card').forEach((card, i) => {
            ScrollTrigger.create({
                trigger: card,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.75, delay: i * 0.15, ease: 'power3.out' })
            });
        });
    }

    // FAQ reveal
    const faqSection = document.getElementById('fd-faq');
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
    const ctaReveals = gsap.utils.toArray('.fd-cta .gsap-reveal-up-cta');
    if (ctaReveals.length > 0) {
        gsap.set(ctaReveals, { opacity: 0, y: 35 });
        ScrollTrigger.create({
            trigger: '.fd-cta',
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
        const questions = faqSection.querySelectorAll('.fd-faq__question');
        questions.forEach(q => {
            q.addEventListener('click', () => {
                const item = q.parentElement;
                const answer = item.querySelector('.fd-faq__answer');
                const isActive = item.classList.contains('active');

                // Close other items
                faqSection.querySelectorAll('.fd-faq__item').forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        otherItem.querySelector('.fd-faq__answer').style.maxHeight = null;
                        otherItem.querySelector('.fd-faq__question').setAttribute('aria-expanded', 'false');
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
    const trustTicker = document.querySelector('.fd-intro__trust-ticker');
    if (trustTicker) {
        const badges = trustTicker.querySelectorAll('.fd-trust-badge');
        let currentBadgeIndex = 0;

        function rotateBadges() {
            if (badges.length <= 1) return;

            badges[currentBadgeIndex].classList.remove('active');
            currentBadgeIndex = (currentBadgeIndex + 1) % badges.length;
            badges[currentBadgeIndex].classList.add('active');
        }

        setInterval(rotateBadges, 3500);
    }

    // ══════════════════════════════════════════════════════════════
    // 7. INTERACTIVE TABLE PACING & GUEST PROFILER WIDGET LOGIC
    // ══════════════════════════════════════════════════════════════
    const guestsDb = {
        "101": {
            name: "Eleanor Vance",
            tier: "VIP Regular",
            allergy: "Gluten-Free",
            occasion: "25th Anniversary",
            pairing: "Chablis Premier Cru 2021",
            pacing: 2 // Entree
        },
        "102": {
            name: "Marcus Aurelius",
            tier: "First Visit",
            allergy: "None",
            occasion: "Business Dinner",
            pairing: "Barolo DOCG 2018",
            pacing: 1 // Appetizer
        },
        "103": {
            name: "Dr. Julia Zhang",
            tier: "Frequent Diner",
            allergy: "Shellfish",
            occasion: "Birthday Party",
            pairing: "Dom Pérignon Champagne 2012",
            pacing: 3 // Dessert
        },
        "104": {
            name: "Arthur Pendragon",
            tier: "VIP Regular",
            allergy: "Nut Allergy",
            occasion: "Tasting Menu",
            pairing: "Puligny-Montrachet 2020",
            pacing: 4 // Bill
        }
    };

    let activeTableId = "101";

    const tableButtons = document.querySelectorAll('.map-table');
    const advanceBtn = document.getElementById('advance-pacing-btn');

    // DOM References
    const gName = document.getElementById('g-name');
    const gTier = document.getElementById('g-tier');
    const gTableTag = document.getElementById('g-table-tag');
    const gAllergy = document.getElementById('g-allergy');
    const gOccasion = document.getElementById('g-occasion');
    const gPairing = document.getElementById('g-pairing');
    const pacingSteps = document.querySelectorAll('.pacing-step');

    let currentTypewriterIntervals = [];

    function clearAllTypewriters() {
        currentTypewriterIntervals.forEach(interval => clearInterval(interval));
        currentTypewriterIntervals = [];
    }

    function typeWriterSequence(tasks, callback) {
        clearAllTypewriters();
        let taskIndex = 0;

        function runNextTask() {
            if (taskIndex >= tasks.length) {
                if (callback) callback();
                return;
            }

            const { element, text, speed } = tasks[taskIndex];
            element.textContent = '';
            let charIndex = 0;

            const interval = setInterval(() => {
                if (charIndex < text.length) {
                    element.textContent = text.slice(0, charIndex + 1) + '|';
                    charIndex++;
                } else {
                    clearInterval(interval);
                    element.textContent = text; // Clean layout

                    const idx = currentTypewriterIntervals.indexOf(interval);
                    if (idx > -1) currentTypewriterIntervals.splice(idx, 1);

                    taskIndex++;
                    runNextTask();
                }
            }, speed || 20);

            currentTypewriterIntervals.push(interval);
        }

        runNextTask();
    }

    function updateWidgetDetails(tableId) {
        const guest = guestsDb[tableId];
        if (!guest) return;

        // Apply scale transition to guest card content
        const guestCard = document.getElementById('active-guest-details');
        guestCard.style.opacity = '0.5';
        guestCard.style.transform = 'scale(0.99)';

        setTimeout(() => {
            gTier.textContent = guest.tier;
            gTier.className = `guest-tier ${guest.tier.toLowerCase().includes('vip') ? 'vip' : 'regular'}`;
            gTableTag.textContent = `T-${tableId}`;

            // Update pacing steps
            pacingSteps.forEach(step => {
                const stepNum = parseInt(step.getAttribute('data-step'));
                if (stepNum <= guest.pacing) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }
            });

            // Update button label
            if (guest.pacing === 4) {
                advanceBtn.innerHTML = `Process Payment & Reset <i class="fa-solid fa-rotate-left"></i>`;
            } else {
                advanceBtn.innerHTML = `Advance Course <i class="fa-solid fa-chevron-right"></i>`;
            }

            guestCard.style.opacity = '1';
            guestCard.style.transform = 'scale(1)';

            // Trigger sequence typing
            typeWriterSequence([
                { element: gName, text: guest.name, speed: 20 },
                { element: gAllergy, text: guest.allergy, speed: 15 },
                { element: gOccasion, text: guest.occasion, speed: 15 },
                { element: gPairing, text: guest.pairing, speed: 10 }
            ]);
        }, 150);
    }

    // Bind table map clicks
    tableButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tableId = btn.getAttribute('data-table');
            if (tableId === activeTableId) return;

            tableButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTableId = tableId;

            updateWidgetDetails(tableId);
        });
    });

    // Bind advance pacing button click
    if (advanceBtn) {
        advanceBtn.addEventListener('click', () => {
            const guest = guestsDb[activeTableId];
            if (!guest) return;

            if (guest.pacing < 4) {
                guest.pacing++;
            } else {
                guest.pacing = 1; // Reset loop
            }

            // Update dot indicator on the active map table element
            const activeTableMapEl = document.getElementById(`table-${activeTableId}`);
            const dot = activeTableMapEl.querySelector('.table-status-dot');
            if (dot) {
                dot.className = 'table-status-dot';
                if (guest.pacing === 1) dot.classList.add('appetizer');
                else if (guest.pacing === 2) dot.classList.add('main-course');
                else if (guest.pacing === 3) dot.classList.add('dessert');
                else if (guest.pacing === 4) dot.classList.add('bills');
            }

            updateWidgetDetails(activeTableId);
        });
    }

    // Initialize details
    updateWidgetDetails("101");
});
