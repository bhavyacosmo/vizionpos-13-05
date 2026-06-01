/**
 * food-trucks/animations.js
 * GSAP + Canvas Particle + Interactive Food Truck Widgets logic for the Food Truck Page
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
    // 2. HERO CANVAS GLOWING ORANGE/SLATE PARTICLE SYSTEM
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
                vx: (Math.random() - 0.5) * 0.3,
                vy: -Math.random() * 0.5 - 0.25, // Upward movement
                radius: Math.random() * 2.2 + 0.8,
                alpha: Math.random() * 0.4 + 0.1,
                color: Math.random() > 0.5 ? '48, 142, 152' : '10, 66, 93', // Teal & Navy particles
            };
        }

        function initParticles() {
            particles = [];
            const count = Math.floor((canvas.width * canvas.height) / 14000);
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
    gsap.set('.truck-hero__badge', { opacity: 0, y: 15 });
    gsap.set('.truck-hero__h1', { opacity: 0, y: 25 });
    gsap.set('.truck-hero__desc', { opacity: 0, y: 15 });
    gsap.set('.truck-hero__actions', { opacity: 0, y: 15 });

    // Hero timeline reveal
    const heroTl = gsap.timeline({ delay: 0.3 });
    heroTl
        .to('.truck-hero__badge', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
        .to('.truck-hero__h1', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.35')
        .to('.truck-hero__desc', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .to('.truck-hero__actions', { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.35');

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

    revealOnScroll('.truck-intro .gsap-reveal-left', { duration: 0.85 });
    revealOnScroll('.truck-intro .gsap-reveal-right', { duration: 0.85 });
    revealOnScroll('#truck-features .gsap-reveal-up', { duration: 0.75 });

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
    const faqSection = document.querySelector('.truck-faq');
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
    const trustTicker = document.querySelector('.truck-intro__trust-ticker');
    if (trustTicker) {
        const badges = trustTicker.querySelectorAll('.truck-trust-badge');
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
    // 7. INTERACTIVE OFFLINE POS SIMULATOR WIDGET LOGIC
    // ══════════════════════════════════════════════════════════════
    const widget = document.querySelector('.truck-widget');
    if (widget) {
        const toggleNetworkBtn = document.getElementById('toggle-network');
        const payBtn = document.getElementById('simulate-card-pay');
        const networkStatus = widget.querySelector('.widget-network-status');
        const statusText = widget.querySelector('.status-text');
        const terminalWifiIcon = widget.querySelector('.network-indicator i');
        const defaultView = widget.querySelector('.terminal-default-view');
        const statusView = widget.querySelector('.terminal-status-view');
        const statusMsg = widget.querySelector('.terminal-status-msg');
        const syncLogsList = widget.querySelector('.sync-logs-list');
        const syncCount = widget.querySelector('.sync-count');
        const emptySyncMsg = widget.querySelector('.empty-sync-msg');

        let isOnline = true;
        let storedSalesCount = 0;
        let offlineSalesQueue = [];

        // Connection switch toggler
        toggleNetworkBtn.addEventListener('click', () => {
            isOnline = !isOnline;

            if (isOnline) {
                // Return to Online Mode
                toggleNetworkBtn.textContent = 'Simulate Offline Mode';
                networkStatus.classList.remove('offline');
                networkStatus.classList.add('online');
                statusText.textContent = 'SYSTEM ONLINE (Wi-Fi)';

                terminalWifiIcon.className = 'fa-solid fa-wifi';
                terminalWifiIcon.classList.remove('offline-mode');

                payBtn.textContent = 'Tap to Pay Card ($12.00)';

                // Sync the queued payments
                syncStoredTransactions();
            } else {
                // Enter Offline Mode
                toggleNetworkBtn.textContent = 'Reconnect to Wi-Fi';
                networkStatus.classList.remove('online');
                networkStatus.classList.add('offline');
                statusText.textContent = 'OFFLINE MODE ACTIVE';

                terminalWifiIcon.className = 'fa-solid fa-wifi-slash';
                terminalWifiIcon.classList.add('offline-mode');

                payBtn.textContent = 'Tap to Pay (Store Offline - $12.00)';
            }
        });

        // Pay action click
        payBtn.addEventListener('click', () => {
            // Temporarily disable buttons
            payBtn.disabled = true;
            toggleNetworkBtn.disabled = true;

            // Show Terminal authorizing state
            defaultView.style.display = 'none';
            statusView.style.display = 'flex';
            statusMsg.textContent = 'Authorizing...';

            setTimeout(() => {
                if (isOnline) {
                    statusMsg.textContent = 'Payment Approved! ✓';
                    setTimeout(() => {
                        // Reset terminal
                        defaultView.style.display = 'block';
                        statusView.style.display = 'none';
                        payBtn.disabled = false;
                        toggleNetworkBtn.disabled = false;
                    }, 1200);
                } else {
                    // Offline swipe success
                    statusMsg.textContent = 'Encrypted & Stored!';

                    const saleId = Math.floor(4000 + Math.random() * 5999);
                    const tx = { id: saleId, amount: '$12.00' };
                    offlineSalesQueue.push(tx);
                    storedSalesCount++;

                    // Update local sync badge
                    syncCount.textContent = `${storedSalesCount} sales stored`;

                    if (emptySyncMsg) {
                        emptySyncMsg.style.display = 'none';
                    }

                    // Create queue item line
                    const logRow = document.createElement('div');
                    logRow.className = 'sync-log-item';
                    logRow.id = `tx-${saleId}`;
                    logRow.innerHTML = `
                        <span>Sale #${saleId} - $12.00</span>
                        <span class="log-status pending"><i class="fa-solid fa-clock"></i> Offline Pending</span>
                    `;
                    syncLogsList.insertBefore(logRow, syncLogsList.firstChild);

                    setTimeout(() => {
                        defaultView.style.display = 'block';
                        statusView.style.display = 'none';
                        payBtn.disabled = false;
                        toggleNetworkBtn.disabled = false;
                    }, 1200);
                }
            }, 1400);
        });

        // Sync stored local database payments
        function syncStoredTransactions() {
            if (offlineSalesQueue.length === 0) return;

            // Set all pending items to syncing
            const statuses = syncLogsList.querySelectorAll('.log-status.pending');
            statuses.forEach(statusEl => {
                statusEl.className = 'log-status syncing';
                statusEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Syncing...';
                statusEl.style.color = '#308e98';
            });

            let currentSyncIndex = 0;

            function syncNextItem() {
                if (currentSyncIndex < offlineSalesQueue.length) {
                    const tx = offlineSalesQueue[currentSyncIndex];
                    const itemRow = document.getElementById(`tx-${tx.id}`);
                    if (itemRow) {
                        const statusIndicator = itemRow.querySelector('.log-status');
                        if (statusIndicator) {
                            statusIndicator.className = 'log-status synced';
                            statusIndicator.innerHTML = '<i class="fa-solid fa-check-circle"></i> Synced to Cloud';
                            statusIndicator.style.color = '#10b981';
                        }
                    }

                    storedSalesCount--;
                    syncCount.textContent = `${storedSalesCount} sales stored`;
                    currentSyncIndex++;
                    setTimeout(syncNextItem, 600);
                } else {
                    // Sync finished successfully
                    offlineSalesQueue = [];
                    storedSalesCount = 0;
                    syncCount.textContent = '0 sales stored';

                    // Add a sync completed notification line
                    const syncCompletedRow = document.createElement('div');
                    syncCompletedRow.className = 'sync-log-item';
                    syncCompletedRow.style.background = 'rgba(16, 185, 129, 0.08)';
                    syncCompletedRow.style.borderColor = 'rgba(16, 185, 129, 0.2)';
                    syncCompletedRow.innerHTML = `
                        <span style="color: #10b981; font-weight:700;">Database Sync Completed!</span>
                        <span class="log-status synced" style="color: #10b981;"><i class="fa-solid fa-cloud-arrow-up"></i> Connected</span>
                    `;
                    syncLogsList.insertBefore(syncCompletedRow, syncLogsList.firstChild);
                }
            }

            // Start processing queue after 1s delay
            setTimeout(syncNextItem, 1000);
        }
    }
});
