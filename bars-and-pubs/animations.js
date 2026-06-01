/**
 * bars-and-pubs/animations.js
 * GSAP + Carbonation Bubble Particle + Interactive Bar Tab & ID Simulator logic for the Bars & Pubs POS Page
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
    // 2. CARBONATION BUBBLE PARTICLE SYSTEM (HERO & CTA)
    // ══════════════════════════════════════════════════════════════
    function setupBubbleCanvas(canvasId, color1 = '48, 142, 152', color2 = '245, 158, 11', opacityMultiplier = 1) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let particles = [];

        function resizeCanvas() {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }

        function createParticle() {
            return {
                x: Math.random() * canvas.width,
                y: canvas.height + Math.random() * 50, // Start below bottom
                vx: (Math.random() - 0.5) * 0.4,
                vy: -Math.random() * 0.8 - 0.3, // Slow float upwards
                radius: Math.random() * 2.8 + 0.8,
                alpha: (Math.random() * 0.35 + 0.1) * opacityMultiplier,
                color: Math.random() > 0.65 ? color2 : color1, // Mix of custom colors (e.g. Amber & Teal/White)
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

                // Reset particle when it floats past the top or sides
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

    // Initialize bubble canvases
    setupBubbleCanvas('hero-canvas', '48, 142, 152', '245, 158, 11', 0.9); // Teal & Amber
    setupBubbleCanvas('cta-canvas', '255, 255, 255', '245, 158, 11', 0.65); // White & Amber

    // ══════════════════════════════════════════════════════════════
    // 3. GSAP REVEAL ANIMATIONS & PARALLAX
    // ══════════════════════════════════════════════════════════════
    if (typeof gsap === 'undefined') {
        // Fallback: make elements visible if GSAP fails to load
        document.querySelectorAll('.gsap-reveal-left, .gsap-reveal-right, .gsap-reveal-up, .bar-faq__item, .casual-faq__item').forEach(el => {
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
    
    // Hero left elements
    gsap.set('.bar-hero__badge', { opacity: 0, y: 15 });
    gsap.set('.bar-hero__h1', { opacity: 0, y: 25 });
    gsap.set('.bar-hero__desc', { opacity: 0, y: 15 });
    
    // Hero Timeline
    const heroTl = timeline = gsap.timeline({ delay: 0.3 });
    heroTl
        .to('.bar-hero__badge', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
        .to('.bar-hero__h1', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.35')
        .to('.bar-hero__desc', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4');

    // Hero Mousemove Parallax Effect
    const heroSection = document.querySelector('.bar-hero');
    if (heroSection) {
        heroSection.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const { width, height } = heroSection.getBoundingClientRect();
            
            // Calculate offsets from center (-0.5 to 0.5)
            const moveX = (clientX / width) - 0.5;
            const moveY = (clientY / height) - 0.5;
            
            // Animate blobs with slow subtle movement
            gsap.to('.orb-1', { x: moveX * 25, y: moveY * 25, duration: 1.2, ease: 'power1.out' });
            gsap.to('.orb-2', { x: moveX * -20, y: moveY * -20, duration: 1.2, ease: 'power1.out' });
            gsap.to('.orb-3', { x: moveX * 15, y: moveY * -15, duration: 1.2, ease: 'power1.out' });
        });
    }

    // Generalized reveal on scroll
    document.querySelectorAll('.gsap-reveal-left').forEach(el => {
        ScrollTrigger.create({
            trigger: el,
            start: 'top 85%',
            once: true,
            onEnter: () => gsap.to(el, { opacity: 1, x: 0, duration: 0.85, ease: 'power3.out' })
        });
    });

    document.querySelectorAll('.gsap-reveal-right').forEach(el => {
        ScrollTrigger.create({
            trigger: el,
            start: 'top 85%',
            once: true,
            onEnter: () => gsap.to(el, { opacity: 1, x: 0, duration: 0.85, ease: 'power3.out' })
        });
    });

    document.querySelectorAll('.gsap-reveal-up').forEach(el => {
        ScrollTrigger.create({
            trigger: el,
            start: 'top 85%',
            once: true,
            onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
        });
    });

    // Testimonials
    const testiSection = document.querySelector('.bar-testimonials');
    if (testiSection) {
        document.querySelectorAll('.bar-testi-card').forEach((card, i) => {
            ScrollTrigger.create({
                trigger: card,
                start: 'top 85%',
                once: true,
                onEnter: () => gsap.to(card, { opacity: 1, y: 0, duration: 0.75, delay: i * 0.15, ease: 'power3.out' })
            });
        });
    }

    // FAQ Accordion logic
    const faqSection = document.querySelector('.bar-faq');
    if (faqSection) {
        // FAQ items reveal
        document.querySelectorAll('.casual-faq__item').forEach((item, i) => {
            ScrollTrigger.create({
                trigger: item,
                start: 'top 88%',
                once: true,
                onEnter: () => gsap.to(item, { opacity: 1, y: 0, duration: 0.6, delay: i * 0.08, ease: 'power3.out' })
            });
        });
        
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

    // CTA Reveal
    const ctaReveals = gsap.utils.toArray('.bar-cta .gsap-reveal-up-cta');
    if (ctaReveals.length > 0) {
        gsap.set(ctaReveals, { opacity: 0, y: 40 });
        ScrollTrigger.create({
            trigger: '.bar-cta',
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
    const barPanels = document.querySelectorAll('.fd-panel');
    if (barPanels.length > 0) {
        barPanels.forEach(panel => {
            const activatePanel = () => {
                if (panel.classList.contains('active')) return;

                barPanels.forEach(p => p.classList.remove('active'));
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
    const trustTicker = document.querySelector('.bar-intro__trust-ticker');
    if (trustTicker) {
        const badges = trustTicker.querySelectorAll('.bar-trust-badge');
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
    // 6. INTERACTIVE BAR TAB & ID SIMULATOR WIDGET LOGIC
    // ══════════════════════════════════════════════════════════════
    const barWidget = document.querySelector('.bar-simulator-widget');
    if (barWidget) {
        const menuItemBtns = barWidget.querySelectorAll('.menu-item-btn');
        const actionVerify = document.getElementById('action-verify-id');
        const actionAddRound = document.getElementById('action-add-round');
        const actionSplit = document.getElementById('action-split-tab');
        const actionClose = document.getElementById('action-close-tab');
        const billItems = document.getElementById('terminal-bill-items');
        const billTotal = document.getElementById('terminal-bill-total');
        const activeTabName = document.getElementById('active-tab-name');
        
        const idCard = document.getElementById('scanner-id-card');
        const scanningLaser = document.getElementById('scanning-laser');
        const statusDisplay = document.getElementById('scanner-status-display');
        
        const beerLiquid = document.getElementById('beer-liquid');
        const beerBubbles = document.getElementById('beer-bubbles');
        const pourLabel = document.getElementById('pour-status-label');

        let isIdVerified = false;
        let activeTabItems = [];
        let tabTotalAmount = 0.00;
        let selectedMenuItem = null;

        // Menu selection toggle
        menuItemBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                menuItemBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                selectedMenuItem = {
                    id: btn.getAttribute('data-id'),
                    name: btn.getAttribute('data-name'),
                    price: parseFloat(btn.getAttribute('data-price'))
                };

                if (isIdVerified) {
                    actionAddRound.disabled = false;
                }
            });
        });

        // Default item selection
        if (menuItemBtns.length > 0) {
            menuItemBtns[0].click();
        }

        // 1. Verify Customer ID Click
        actionVerify.addEventListener('click', () => {
            if (isIdVerified) return;

            // Lock controls during verification
            actionVerify.disabled = true;
            actionVerify.textContent = 'Verifying...';
            statusDisplay.textContent = 'SCANNING ID...';
            statusDisplay.style.color = '#0284c7';

            // Animate laser scanning line
            scanningLaser.style.opacity = '1';
            const laserTimeline = gsap.timeline({ repeat: 2 });
            laserTimeline
                .to(scanningLaser, { top: '100%', duration: 0.35, ease: 'sine.inOut' })
                .to(scanningLaser, { top: '0%', duration: 0.35, ease: 'sine.inOut' });

            // Slide ID card down into slot
            gsap.to(idCard, {
                top: '-10px',
                duration: 0.7,
                ease: 'back.out(1.2)',
                onComplete: () => {
                    // Simulating card read duration
                    setTimeout(() => {
                        // Complete scanner animation
                        scanningLaser.style.opacity = '0';
                        laserTimeline.kill();
                        
                        // Slide ID back up to reveal slot details slightly
                        gsap.to(idCard, { top: '-38px', duration: 0.5, ease: 'power2.out' });

                        // Update Verification Screen status
                        isIdVerified = true;
                        statusDisplay.textContent = 'STATUS: VERIFIED (24 YRS) ✓';
                        statusDisplay.classList.add('verified');
                        
                        // Update terminal logs
                        billItems.innerHTML = '<div class="bill-item-row" style="color: #10b981; font-weight: 800;"><span>>> SECURE PRE-AUTH APPROVED</span></div>' +
                                              '<div class="bill-item-row" style="color: #64748b;"><span>>> TAB OPENED ON VISA *4920</span></div>';

                        // Enable action button
                        actionVerify.textContent = 'Customer Verified ✓';
                        actionVerify.style.backgroundColor = '#1e293b';
                        actionVerify.style.color = '#10b981';
                        
                        actionAddRound.disabled = false;
                    }, 1400);
                }
            });
        });

        // Helper to generate dynamic bubbles
        function triggerBeerBubbles() {
            beerBubbles.innerHTML = '';
            const bubbleCount = 18;
            for (let i = 0; i < bubbleCount; i++) {
                const bubble = document.createElement('div');
                bubble.className = 'beer-bubble';
                bubble.style.left = Math.random() * 95 + '%';
                bubble.style.animationDelay = Math.random() * 1.5 + 's';
                bubble.style.animationDuration = (Math.random() * 0.8 + 0.9) + 's';
                beerBubbles.appendChild(bubble);
            }
        }

        // 2. Add Round Click
        actionAddRound.addEventListener('click', () => {
            if (!isIdVerified || !selectedMenuItem) return;

            // Lock menu & round actions momentarily during pour
            actionAddRound.disabled = true;
            actionAddRound.textContent = 'Firing Round...';
            pourLabel.classList.add('active');
            pourLabel.textContent = `Pouring ${selectedMenuItem.name}...`;

            // If Stout Pint is ordered, trigger pouring liquid animations
            if (selectedMenuItem.id === 'ipa') {
                beerLiquid.style.transition = 'height 2s cubic-bezier(0.25, 1, 0.5, 1)';
                
                // Increase beer height depending on total Stout rounds
                const currentHeight = parseFloat(beerLiquid.style.height) || 0;
                const newHeight = Math.min(currentHeight + 40, 82); // Cap at 82%
                beerLiquid.style.height = newHeight + '%';
                
                if (newHeight >= 40) {
                    beerLiquid.classList.add('filled');
                }
                triggerBeerBubbles();
            }

            // Stagger addition
            setTimeout(() => {
                // Add item to list array
                activeTabItems.push({
                    name: selectedMenuItem.name,
                    price: selectedMenuItem.price
                });

                // Re-render bill items list
                let itemsHTML = '';
                activeTabItems.forEach(item => {
                    itemsHTML += `<div class="bill-item-row"><span>1x ${item.name}</span><span>$${item.price.toFixed(2)}</span></div>`;
                });
                billItems.innerHTML = itemsHTML;

                // Update Sum Total
                tabTotalAmount += selectedMenuItem.price;
                billTotal.textContent = '$' + tabTotalAmount.toFixed(2);

                // Re-enable actions
                actionAddRound.textContent = 'Add Round';
                actionAddRound.disabled = false;
                pourLabel.textContent = 'Pour Complete ✓';
                
                actionSplit.disabled = false;
                actionClose.disabled = false;
            }, 1800);
        });

        // 3. Split Tab Click
        actionSplit.addEventListener('click', () => {
            if (activeTabItems.length === 0) return;

            actionSplit.disabled = true;
            const splitShare = tabTotalAmount / 2;

            billItems.innerHTML += '<div class="bill-item-row" style="border-top: 1px dashed rgba(255,255,255,0.08); padding-top:0.2rem; color: #308e98;"><span>Guest 1 Share (1/2):</span><span>$' + splitShare.toFixed(2) + '</span></div>' +
                                  '<div class="bill-item-row" style="color: #308e98;"><span>Guest 2 Share (2/2):</span><span>$' + splitShare.toFixed(2) + '</span></div>';

            billTotal.textContent = '$' + tabTotalAmount.toFixed(2) + ' (Split)';
            pourLabel.textContent = 'Tab Split 50/50 ✓';
        });

        // 4. Close Out Tab Click
        actionClose.addEventListener('click', () => {
            if (activeTabItems.length === 0) return;

            // Lock all controls
            actionVerify.disabled = true;
            actionAddRound.disabled = true;
            actionSplit.disabled = true;
            actionClose.disabled = true;
            actionClose.textContent = 'Charging Pre-Auth...';

            setTimeout(() => {
                actionClose.textContent = 'Paid ✓';
                actionClose.style.backgroundColor = '#10b981';
                pourLabel.textContent = 'TAB CLOSED — THANKS!';

                // Update bill status
                billItems.innerHTML += '<div class="bill-item-row" style="color:#10b981; font-weight:800; border-top:1px dashed rgba(255,255,255,0.08); padding-top:0.2rem;"><span>>> TRANSACTION APPROVED</span></div>' +
                                      '<div class="bill-item-row" style="color:#10b981;"><span>>> RECEIPT PRINTED</span></div>';

                // Drain glass smoothly representing drink close-out
                beerLiquid.style.transition = 'height 1.8s ease-in';
                beerLiquid.style.height = '0%';
                beerLiquid.classList.remove('filled');

                // Staggered Auto Reset
                setTimeout(() => {
                    // Reset variables
                    isIdVerified = false;
                    activeTabItems = [];
                    tabTotalAmount = 0.00;
                    selectedMenuItem = null;

                    // Reset terminal elements
                    billItems.innerHTML = '<div class="empty-bill-text">Scan Customer ID to open a tab and start pouring!</div>';
                    billTotal.textContent = '$0.00';
                    activeTabName.textContent = 'TAB #08 — ALEX M.';

                    // Reset buttons
                    actionVerify.textContent = 'Scan Customer ID';
                    actionVerify.style.backgroundColor = '';
                    actionVerify.style.color = '';
                    actionVerify.disabled = false;

                    actionAddRound.textContent = 'Add Round';
                    actionAddRound.disabled = true;
                    actionSplit.disabled = true;
                    actionClose.textContent = 'Close Out Tab';
                    actionClose.style.backgroundColor = '';
                    actionClose.disabled = true;

                    // Reset scanner and beer displays
                    gsap.to(idCard, { top: '-90px', duration: 0.6, ease: 'power2.in' });
                    statusDisplay.textContent = 'STATUS: ID SCAN REQUIRED';
                    statusDisplay.classList.remove('verified');
                    pourLabel.textContent = 'Pour Monitor';
                    pourLabel.classList.remove('active');
                    beerBubbles.innerHTML = '';

                    // Select first menu item by default again
                    if (menuItemBtns.length > 0) {
                        menuItemBtns[0].click();
                    }

                }, 5000);

            }, 1500);
        });
    }
});
