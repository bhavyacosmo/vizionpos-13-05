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
            title: "Restaurant Menu Website",
            desc: "Modern ordering interface showing dynamic item selection, cart updates, and direct-to-kitchen routing.",
            html: `
                <div class="sim-bill-layout">
                    <div class="sim-bill-item">
                        <span>🍔 Gourmet Truffle Burger</span>
                        <strong>$14.50</strong>
                    </div>
                    <div class="sim-bill-item">
                        <span>🍟 Hand-Cut Sweet Potato Fries</span>
                        <strong>$4.50</strong>
                    </div>
                    <div class="sim-bill-item">
                        <span>🥤 Fresh Craft Lemonade</span>
                        <strong>$3.50</strong>
                    </div>
                    <div class="sim-bill-total">
                        <span>Zero-Commission Cart:</span>
                        <span style="color: var(--pos-lime)">$22.50</span>
                    </div>
                </div>
            `
        },
        retail: {
            title: "Retail Shop e-Commerce",
            desc: "E-commerce interface showing real-time inventory counter, product variants, and unified catalog sync.",
            html: `
                <div class="sim-bill-layout">
                    <div class="sim-bill-item">
                        <span>👕 Vintage Graphic Tee (White / Large)</span>
                        <strong style="color: #ffaa00">Stock: 2 left</strong>
                    </div>
                    <div class="sim-bill-item">
                        <span>🧢 Embroidered Logo Cap</span>
                        <strong style="color: var(--pos-lime)">In Stock</strong>
                    </div>
                    <div class="sim-bill-item">
                        <span>🧦 Merino Wool Running Socks</span>
                        <strong style="color: #ef4444">Sold Out</strong>
                    </div>
                    <div class="sim-bill-total">
                        <span>Live Sync Status:</span>
                        <span style="color: var(--pos-lime)">Fully Synchronized</span>
                    </div>
                </div>
            `
        },
        services: {
            title: "Live settings & Branding",
            desc: "Brand customization settings showing live color themes, custom domain support, and white-label badges.",
            html: `
                <div class="sim-service-layout">
                    <div class="sim-service-row">
                        <span class="sim-service-time">Brand Style</span>
                        <div class="sim-service-box highlight">
                            <span>Colors: Dark Navy / Teal Gold</span>
                            <strong style="color: var(--pos-lime)">Applied</strong>
                        </div>
                    </div>
                    <div class="sim-service-row">
                        <span class="sim-service-time">Domain</span>
                        <div class="sim-service-box">
                            <span>URL: https://mybrandsite.com</span>
                            <span style="color: var(--pos-lime)">Connected</span>
                        </div>
                    </div>
                    <div class="sim-service-row">
                        <span class="sim-service-time">Support</span>
                        <div class="sim-service-box">
                            <span>VizionPOS Managed Updates</span>
                            <span style="color: #ffffff">Active</span>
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
    // 3. FAQ ACCORDION TRANSITIONS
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
    // 4. INTERACTIVE FEATURES SHOWCASE CONTROLLER
    // ==========================================
    const thumbCards = document.querySelectorAll('.thumb-card');
    const detailEl = document.querySelector('.pos-showcase__detail');

    const showcaseData = [
        {
            category: "Feature 01",
            iconClass: "fa-solid fa-compass-drafting",
            title: "A Custom Website, Built to Convert",
            text: "Make a first impression that sells. Your custom website for restaurant or retail business is professionally designed, fast, and built around turning visitors into paying customers.",
            image: "/customized-websites/web_branded.png",
            list: [
                "Fully branded design matched to your business identity",
                "Conversion-focused layouts for ordering and shopping",
                "Built and maintained for you — no website headaches"
            ]
        },
        {
            category: "Feature 02",
            iconClass: "fa-solid fa-cart-shopping",
            title: "Integrated Online Ordering Website",
            text: "Sell directly, keep every dollar. Your online ordering website connects straight to VizionPOS, so orders flow to your kitchen or fulfillment without third-party fees.",
            image: "/customized-websites/web_ordering.png",
            list: [
                "Commission-free online ordering built into your site",
                "Orders route directly to your POS and kitchen",
                "Pickup, delivery, and order-ahead supported"
            ]
        },
        {
            category: "Feature 03",
            iconClass: "fa-solid fa-rotate",
            title: "Real-Time Inventory Sync",
            text: "Never sell what you don't have. Your site's menu or catalog updates in real time with your VizionPOS inventory, so sold-out items disappear automatically.",
            image: "/customized-websites/web_inventory.png",
            list: [
                "Live menu and product availability on your site",
                "Automatic out-of-stock updates across channels",
                "One catalog powers your store and your website"
            ]
        },
        {
            category: "Feature 04",
            iconClass: "fa-solid fa-mobile-screen-button",
            title: "Mobile-Responsive, SEO-Optimized Pages",
            text: "Get found and look great everywhere. Every site is mobile-responsive and built on SEO-optimized pages so customers find you on Google and enjoy a flawless experience on any device.",
            image: "/customized-websites/web_responsive.png",
            list: [
                "Mobile-first design that looks great on every screen",
                "SEO-optimized structure to help you rank on Google",
                "Fast load times that keep visitors from bouncing"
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
