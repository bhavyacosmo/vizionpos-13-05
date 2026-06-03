document.addEventListener('DOMContentLoaded', () => {

    // Helper function for character-by-character typewriter effect wrapping
    function prepareTypewriter(element) {
        const nodes = Array.from(element.childNodes);
        element.innerHTML = '';

        nodes.forEach((node, nodeIdx) => {
            if (node.nodeType === Node.TEXT_NODE) {
                let text = node.textContent;

                // 1. Collapse all consecutive whitespace into a single space
                text = text.replace(/\s+/g, ' ');

                // 2. If it's the first child node of the heading, remove leading space
                if (nodeIdx === 0) {
                    text = text.replace(/^\s+/, '');
                }
                // 3. If it's the last child node of the heading, remove trailing space
                if (nodeIdx === nodes.length - 1) {
                    text = text.replace(/\s+$/, '');
                }

                const fragment = document.createDocumentFragment();
                for (let i = 0; i < text.length; i++) {
                    const charSpan = document.createElement('span');
                    charSpan.className = 'typewriter-char';
                    charSpan.textContent = text[i];
                    if (text[i] === ' ') {
                        charSpan.style.whiteSpace = 'pre';
                    }
                    fragment.appendChild(charSpan);
                }
                element.appendChild(fragment);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                const clonedNode = node.cloneNode(false);
                prepareTypewriter(node);
                while (node.firstChild) {
                    clonedNode.appendChild(node.firstChild);
                }
                element.appendChild(clonedNode);
            }
        });
    }

    const introHeading = document.querySelector('.pos-intro__heading');
    if (introHeading) {
        prepareTypewriter(introHeading);
    }

    // ==========================================
    // 1. SCROLL PROGRESS TRACKER
    // ==========================================
    const progressBar = document.querySelector('.scroll-progress-bar');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }
    }, { passive: true });

    // ==========================================
    // 2. WORKFLOW SIMULATOR MORPHING LOGIC
    // ==========================================
    const simTabs = document.querySelectorAll('.sim-tab-btn');
    const workflowTitle = document.getElementById('active-workflow-name');
    const layoutContent = document.getElementById('terminal-layout-content');
    const descText = document.getElementById('simulator-desc-text');

    const simulatorData = {
        restaurant: {
            title: "Restaurant Workflow",
            desc: "Dynamic floor table management and quick kitchen routing built to handle high-volume dining.",
            html: `
                <div class="sim-grid-layout">
                    <div class="sim-grid-item active">
                        <i class="fa-solid fa-circle-dot"></i>
                        <span>Table 12</span>
                        <strong style="color: var(--pos-lime)">Active</strong>
                    </div>
                    <div class="sim-grid-item active">
                        <i class="fa-solid fa-circle-dot"></i>
                        <span>Table 14</span>
                        <strong style="color: var(--pos-lime)">Ordered</strong>
                    </div>
                    <div class="sim-grid-item">
                        <i class="fa-solid fa-circle-dot"></i>
                        <span>Table 15</span>
                        <span style="color: var(--pos-text-muted)">Empty</span>
                    </div>
                    <div class="sim-grid-item active">
                        <i class="fa-solid fa-circle-dot"></i>
                        <span>Bar Seat 3</span>
                        <strong style="color: var(--pos-lime)">Active</strong>
                    </div>
                    <div class="sim-grid-item">
                        <i class="fa-solid fa-circle-dot"></i>
                        <span>Table 20</span>
                        <span style="color: var(--pos-text-muted)">Empty</span>
                    </div>
                    <div class="sim-grid-item">
                        <i class="fa-solid fa-circle-dot"></i>
                        <span>Table 22</span>
                        <span style="color: var(--pos-text-muted)">Empty</span>
                    </div>
                </div>
            `
        },
        retail: {
            title: "Retail Checkout Workflow",
            desc: "Fast barcode scan listings, instant inventory deductions, and clean checkout transactions.",
            html: `
                <div class="sim-bill-layout">
                    <div class="sim-bill-item">
                        <span>1x Heavyweight T-Shirt</span>
                        <strong>$25.00</strong>
                    </div>
                    <div class="sim-bill-item">
                        <span>1x Embroidered Cap</span>
                        <strong>$15.00</strong>
                    </div>
                    <div class="sim-bill-item">
                        <span>2x Athletic Socks</span>
                        <strong>$8.00</strong>
                    </div>
                    <div class="sim-bill-total">
                        <span>Checkout Total:</span>
                        <span style="color: var(--pos-lime)">$48.00</span>
                    </div>
                </div>
            `
        },
        services: {
            title: "Services Scheduling Workflow",
            desc: "Time block appointments, staff assignments, and checkout integration on one dashboard.",
            html: `
                <div class="sim-service-layout">
                    <div class="sim-service-row">
                        <span class="sim-service-time">10:00 AM</span>
                        <div class="sim-service-box highlight">
                            <span>Haircut (Clara J.)</span>
                            <strong style="color: var(--pos-lime)">Paid</strong>
                        </div>
                    </div>
                    <div class="sim-service-row">
                        <span class="sim-service-time">11:30 AM</span>
                        <div class="sim-service-box">
                            <span>Massage (Trevor N.)</span>
                            <span style="color: var(--pos-text-muted)">Pending</span>
                        </div>
                    </div>
                    <div class="sim-service-row">
                        <span class="sim-service-time">01:00 PM</span>
                        <div class="sim-service-box">
                            <span>Styling (Clara J.)</span>
                            <span style="color: var(--pos-text-muted)">Awaiting</span>
                        </div>
                    </div>
                </div>
            `
        }
    };

    function loadWorkflow(industry) {
        const data = simulatorData[industry];
        if (!data) return;

        // Apply fading effect transition
        layoutContent.style.opacity = 0;
        layoutContent.style.transform = "translateY(5px)";

        setTimeout(() => {
            workflowTitle.textContent = data.title;
            layoutContent.innerHTML = data.html;
            descText.textContent = data.desc;

            layoutContent.style.opacity = 1;
            layoutContent.style.transform = "translateY(0)";
        }, 200);
    }

    // Attach click events to simulator tabs
    simTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            simTabs.forEach(btn => btn.classList.remove('active'));
            tab.classList.add('active');
            loadWorkflow(tab.dataset.industry);
        });
    });

    // Load initial workflow
    loadWorkflow('restaurant');

    // ==========================================
    // 3. TESTIMONIALS SLIDER CAROUSEL
    // ==========================================
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.querySelector('.btn-prev');
    const nextBtn = document.querySelector('.btn-next');
    const dotsContainer = document.getElementById('slider-dots-container');
    let currentSlideIndex = 0;
    let sliderTimer = null;

    // Generate Dots
    slides.forEach((_, idx) => {
        const dot = document.createElement('span');
        dot.className = `slider-dot ${idx === 0 ? 'active' : ''}`;
        dot.setAttribute('data-index', idx);
        dotsContainer.appendChild(dot);

        dot.addEventListener('click', () => {
            goToSlide(idx);
            resetAutoSlide();
        });
    });

    const dots = document.querySelectorAll('.slider-dot');

    function goToSlide(index) {
        slides[currentSlideIndex].classList.remove('active');
        dots[currentSlideIndex].classList.remove('active');

        currentSlideIndex = (index + slides.length) % slides.length;

        slides[currentSlideIndex].classList.add('active');
        dots[currentSlideIndex].classList.add('active');
    }

    function handleNext() {
        goToSlide(currentSlideIndex + 1);
    }

    function handlePrev() {
        goToSlide(currentSlideIndex - 1);
    }

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => {
            handlePrev();
            resetAutoSlide();
        });
        nextBtn.addEventListener('click', () => {
            handleNext();
            resetAutoSlide();
        });
    }

    function startAutoSlide() {
        sliderTimer = setInterval(handleNext, 6000);
    }

    function resetAutoSlide() {
        clearInterval(sliderTimer);
        startAutoSlide();
    }

    startAutoSlide();

    // ==========================================
    // 4. FAQ ACCORDION TRANSITIONS
    // ==========================================
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.parentElement;
            const answer = card.querySelector('.faq-answer');
            const isActive = card.classList.contains('active');

            // Close all other FAQ cards
            document.querySelectorAll('.faq-card').forEach(otherCard => {
                if (otherCard !== card) {
                    otherCard.classList.remove('active');
                    otherCard.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
                    otherCard.querySelector('.faq-answer').style.maxHeight = null;
                }
            });

            // Toggle active state
            if (isActive) {
                card.classList.remove('active');
                btn.setAttribute('aria-expanded', 'false');
                answer.style.maxHeight = null;
            } else {
                card.classList.add('active');
                btn.setAttribute('aria-expanded', 'true');
                answer.style.maxHeight = `${answer.scrollHeight}px`;
            }
        });
    });

    // ==========================================
    // 4.5. INTERACTIVE FEATURES SHOWCASE CONTROLLER
    // ==========================================
    const thumbCards = document.querySelectorAll('.thumb-card');
    const detailEl = document.querySelector('.pos-showcase__detail');

    const showcaseData = [
        {
            category: "Feature 01",
            iconClass: "fa-solid fa-cubes",
            title: "One POS System for Every Industry",
            text: "Run any business on one platform. Our all-in-one POS system flexes to fit restaurants, retail, and services, so you're never forced into software built for someone else's business.",
            image: "pos_hero_tablet.png",
            list: [
                "Configurable for restaurant, retail, and services",
                "Add inventory, loyalty, and KDS as you grow",
                "Industry-agnostic flexibility with no patchwork"
            ]
        },
        {
            category: "Feature 02",
            iconClass: "fa-solid fa-chart-line",
            title: "Cloud Back-Office & Real-time Reports",
            text: "Access your business data anywhere, anytime. Track sales trends, monitor stock levels, and make informed choices with instant cloud reporting updates.",
            image: "pos_cloud_reports.png",
            list: [
                "Live dashboard access from phone or desktop",
                "Multi-location inventory tracking",
                "Detailed sales reports and staff performance"
            ]
        },
        {
            category: "Feature 03",
            iconClass: "fa-solid fa-users-gear",
            title: "Integrated Employee & Shift Scheduling",
            text: "Manage schedules, track hours, and coordinate your team right from the register. Eliminate clock-in leaks and keep labor costs in line.",
            image: "pos_employee_schedule.png",
            list: [
                "Built-in clock-in / clock-out terminal tracker",
                "Schedule creation and shift trades management",
                "Direct timesheet exports for easy payroll processing"
            ]
        },
        {
            category: "Feature 04",
            iconClass: "fa-solid fa-server",
            title: "99.9% Uptime & 24/7 Live Support",
            text: "Never miss a sale. Our hybrid-cloud local mode keeps you selling even when the internet goes down, backed by 24/7 human technical assistance.",
            image: "pos_uptime_support.png",
            list: [
                "Fully operational offline mode holds transaction queues",
                "Automatic cloud sync once connection recovers",
                "Round-the-clock live chat and phone support engineers"
            ]
        }
    ];

    let currentFeatureIndex = 0;

    function switchFeature(index) {
        if (index === currentFeatureIndex) return;

        const data = showcaseData[index];
        if (!data) return;

        // 1. Update thumbnail active state
        thumbCards.forEach((card, idx) => {
            if (idx === index) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

        // 2. Cross-fade Background Images
        const activeBg = document.querySelector('.pos-showcase__bg.active');
        const inactiveBg = document.querySelector('.pos-showcase__bg:not(.active)');

        if (activeBg && inactiveBg) {
            inactiveBg.style.backgroundImage = `url('${data.image}')`;
            inactiveBg.classList.add('active');
            activeBg.classList.remove('active');
        }

        // 3. Text detail slide & fade transition
        if (detailEl) {
            detailEl.classList.add('transitioning');
            setTimeout(() => {
                const iconEl = document.getElementById('showcase-icon');
                const categoryEl = document.getElementById('showcase-category');
                const titleEl = document.getElementById('showcase-title');
                const textEl = document.getElementById('showcase-text');
                const listEl = document.getElementById('showcase-list');

                if (iconEl) iconEl.className = data.iconClass;
                if (categoryEl) categoryEl.textContent = data.category;
                if (titleEl) titleEl.textContent = data.title;
                if (textEl) textEl.textContent = data.text;
                if (listEl) {
                    listEl.innerHTML = data.list.map(item => `<li><i class="fa-solid fa-circle-check"></i> ${item}</li>`).join('');
                }

                detailEl.classList.remove('transitioning');
            }, 350);
        }

        currentFeatureIndex = index;
    }

    thumbCards.forEach(card => {
        card.addEventListener('click', () => {
            const index = parseInt(card.getAttribute('data-feature'), 10);
            if (!isNaN(index)) {
                switchFeature(index);
            }
        });
    });

    // ==========================================
    // 5. GSAP SCROLL REVEAL ANIMATIONS
    // ==========================================
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Typewriter animation for intro section heading
        if (introHeading) {
            gsap.to(introHeading.querySelectorAll('.typewriter-char'), {
                opacity: 1,
                duration: 0.01,
                stagger: 0.035,
                ease: 'none',
                scrollTrigger: {
                    trigger: introHeading,
                    start: 'top 80%',
                    once: true
                }
            });
        }

        // Hero Content fades in
        gsap.from('.pos-hero__content > *', {
            opacity: 0,
            y: 30,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out'
        });

        // Reveal animations for all sections
        const revealElements = document.querySelectorAll('.gsap-reveal');
        revealElements.forEach(el => {
            gsap.from(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                },
                opacity: 0,
                y: 35,
                duration: 0.8,
                ease: 'power3.out'
            });
        });
    } else {
        // Fallback: reveal characters immediately if GSAP is unavailable
        if (introHeading) {
            introHeading.querySelectorAll('.typewriter-char').forEach(c => c.style.opacity = '1');
        }
    }
});
