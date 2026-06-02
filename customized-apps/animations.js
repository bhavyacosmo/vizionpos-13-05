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
    // 2. FAQ ACCORDION TRANSITIONS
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
    // 3. INTERACTIVE FEATURES SHOWCASE CONTROLLER
    // ==========================================
    const thumbCards = document.querySelectorAll('.thumb-card');
    const detailEl = document.querySelector('.pos-showcase__detail');

    const showcaseData = [
        {
            category: "Feature 01",
            iconClass: "fa-solid fa-palette",
            title: "Fully Branded, Fully Yours",
            text: "Own your customer relationship. Our custom POS app for business is fully branded with your name, colors, and logo, so customers connect with you — not a third-party marketplace.",
            image: "app_branded.png",
            list: [
                "Your branding, logo, and colors throughout the app",
                "A white-label POS app published under your business name",
                "A direct channel free of marketplace commissions"
            ]
        },
        {
            category: "Feature 02",
            iconClass: "fa-solid fa-trophy",
            title: "Loyalty Points & Rewards Integrated",
            text: "Keep customers coming back. Points and rewards are built right into your custom POS app, earned and redeemed automatically with every order.",
            image: "app_loyalty.png",
            list: [
                "Integrated rewards that sync directly with your POS",
                "Custom point values and reward tiers you control",
                "Tiered VIP levels to reward your most loyal guests"
            ]
        },
        {
            category: "Feature 03",
            iconClass: "fa-solid fa-comment-sms",
            title: "Push Notifications That Bring Them Back",
            text: "Reach your customers directly on their screens. Send specials, events, and rewards straight to their phones with no per-message fee.",
            image: "app_push.png",
            list: [
                "Unlimited custom notifications to active users",
                "Time-sensitive announcements and holiday deals",
                "Direct-to-screen alerts that bypass busy email inboxes"
            ]
        },
        {
            category: "Feature 04",
            iconClass: "fa-solid fa-cart-shopping",
            title: "Seamless Mobile Ordering & Fast Checkout",
            text: "Give customers the convenience they expect. Our mobile ordering app flows straight into your kitchen KDS and registers for seamless checkout.",
            image: "app_ordering.png",
            list: [
                "Real-time menu updates and inventory syncing",
                "Customizable pickup or delivery options at checkout",
                "Commission-free ordering channel that saves you money"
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
    // 4. GSAP SCROLL REVEAL ANIMATIONS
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
