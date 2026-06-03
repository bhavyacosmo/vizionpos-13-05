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

    const introHeading = document.querySelector('.smoke-intro__heading');
    if (introHeading) {
        prepareTypewriter(introHeading);
    }

    // ==========================================
    // 0.5. ROTATING TRUST BADGE
    // ==========================================
    const rotatingBadge = document.getElementById('rotating-trust-badge');
    if (rotatingBadge) {
        const badgeData = [
            { icon: "fa-id-card", text: "50-State ID Verification" },
            { icon: "fa-file-invoice-dollar", text: "Automated MSA Exports" },
            { icon: "fa-coins", text: "Excise Tax Engine" }
        ];
        
        let currentIndex = 0;
        
        setInterval(() => {
            // Fade-out and slide down slightly
            rotatingBadge.style.opacity = '0';
            rotatingBadge.style.transform = 'translateY(8px)';
            
            setTimeout(() => {
                currentIndex = (currentIndex + 1) % badgeData.length;
                const nextItem = badgeData[currentIndex];
                
                // Update text & icon content
                rotatingBadge.innerHTML = `<i class="fa-solid ${nextItem.icon}"></i> <span>${nextItem.text}</span>`;
                
                // Slide up slightly to prepare fade-in
                rotatingBadge.style.transform = 'translateY(-8px)';
                
                // Force layout reflow
                rotatingBadge.offsetHeight;
                
                // Transition to active
                rotatingBadge.style.opacity = '1';
                rotatingBadge.style.transform = 'translateY(0)';
            }, 300);
        }, 2600);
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
    // 2. INTERACTIVE TOBACCO KIOSK SIMULATOR (Laser Scan & Stamp ID Card Animation)
    // ==========================================
    const kioskDisplay = document.getElementById('kiosk-display');
    const kioskButtons = document.querySelectorAll('.kiosk-btn');

    const scanScenarios = {
        valid: {
            title: "Access Granted",
            message: "Age: 24. Valid customer, transaction unlocked. Age compliance record logged in POS memory.",
            class: "status-valid"
        },
        underage: {
            title: "Access Denied",
            message: "Age: 19. Customer is underage (under 21 restriction). Register locked, sale cancelled.",
            class: "status-underage"
        },
        expired: {
            title: "Access Denied",
            message: "Age: 30. ID expired 6 months ago. Transaction cancelled. Invalid compliance check.",
            class: "status-expired"
        }
    };

    const mockCardDetails = {
        valid: {
            name: "JOHN DOE",
            dob: "10/12/2001",
            status: "VALID ADULT (24)",
            stamp: "APPROVED",
            cardClass: "valid"
        },
        underage: {
            name: "JANE SMITH",
            dob: "05/18/2007",
            status: "REJECTED (19)",
            stamp: "DENIED",
            cardClass: "underage"
        },
        expired: {
            name: "MIKE JOHNSON",
            dob: "04/03/1996",
            status: "EXPIRED (30)",
            stamp: "EXPIRED",
            cardClass: "expired"
        }
    };

    kioskButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const scenarioKey = btn.dataset.scan;
            const data = scanScenarios[scenarioKey];
            if (!data) return;

            const scanLine = document.getElementById('kiosk-scan-line');
            const stateAwaiting = document.getElementById('state-awaiting');
            const stateScanning = document.getElementById('state-scanning');
            const stateResult = document.getElementById('state-result');
            const mockCard = document.getElementById('mock-id-card');
            
            const cardName = document.getElementById('mock-card-name');
            const cardDob = document.getElementById('mock-card-dob');
            const cardStatus = document.getElementById('mock-card-status');
            const cardStamp = document.getElementById('mock-card-stamp');
            const resultMsgText = document.getElementById('kiosk-message-text');

            // Reset UI states
            kioskDisplay.className = "kiosk-screen";
            if (mockCard) mockCard.className = "mock-id-card";

            if (stateAwaiting) stateAwaiting.classList.remove('active');
            if (stateResult) stateResult.classList.remove('active');
            if (stateScanning) stateScanning.classList.add('active');

            // Fire laser scan sweep line
            if (scanLine) {
                scanLine.classList.remove('scanning');
                void scanLine.offsetWidth; // force reflow to restart animation keyframes
                scanLine.classList.add('scanning');
            }

            // Process data after scanning animation ends
            setTimeout(() => {
                if (scanLine) scanLine.classList.remove('scanning');

                // Switch display borders to target state
                kioskDisplay.className = "kiosk-screen " + data.class;

                // Populate ID card details
                const cardDetails = mockCardDetails[scenarioKey];
                if (cardDetails) {
                    if (cardName) cardName.textContent = cardDetails.name;
                    if (cardDob) cardDob.textContent = cardDetails.dob;
                    if (cardStatus) cardStatus.textContent = cardDetails.status;
                    if (cardStamp) cardStamp.textContent = cardDetails.stamp;
                    
                    if (mockCard) {
                        mockCard.className = "mock-id-card " + cardDetails.cardClass;
                    }
                }

                // Inject compliance log details
                if (resultMsgText) {
                    resultMsgText.textContent = data.message;
                }

                // Switch visible screen state
                if (stateScanning) stateScanning.classList.remove('active');
                if (stateResult) stateResult.classList.add('active');

                // Slam stamp with bounce physics
                setTimeout(() => {
                    if (mockCard) {
                        mockCard.classList.add('stamped');
                    }
                }, 80);

            }, 850);
        });
    });

    // ==========================================
    // 2.5. 3D INTERACTIVE TESTIMONIAL DECK
    // ==========================================
    const deckTabs = document.querySelectorAll('.deck-ctrl-btn');
    const deckCards = document.querySelectorAll('.smoke-testi-card');

    function setActiveCard(index) {
        // Update tab buttons active state
        deckTabs.forEach((tab, idx) => {
            if (idx === index) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        // Update card 3D states
        deckCards.forEach((card) => {
            const cardIdx = parseInt(card.dataset.deckIdx, 10);
            if (cardIdx === index) {
                card.className = "smoke-testi-card active";
            } else {
                card.className = "smoke-testi-card back";
            }
        });
    }

    // Tab button click triggers swap
    deckTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const index = parseInt(tab.dataset.deckCard, 10);
            if (!isNaN(index)) {
                setActiveCard(index);
            }
        });
    });

    // Clicking the background/back card also brings it to the front
    deckCards.forEach((card) => {
        card.addEventListener('click', () => {
            if (card.classList.contains('back')) {
                const index = parseInt(card.dataset.deckIdx, 10);
                if (!isNaN(index)) {
                    setActiveCard(index);
                }
            }
        });
    });

    // Auto rotate every 7 seconds
    let deckTimer = setInterval(() => {
        const activeCard = document.querySelector('.smoke-testi-card.active');
        if (activeCard) {
            const currentIdx = parseInt(activeCard.dataset.deckIdx, 10);
            const nextIdx = (currentIdx + 1) % deckCards.length;
            setActiveCard(nextIdx);
        }
    }, 7000);

    // Reset auto-rotate timer on user interaction
    function resetDeckTimer() {
        clearInterval(deckTimer);
        deckTimer = setInterval(() => {
            const activeCard = document.querySelector('.smoke-testi-card.active');
            if (activeCard) {
                const currentIdx = parseInt(activeCard.dataset.deckIdx, 10);
                const nextIdx = (currentIdx + 1) % deckCards.length;
                setActiveCard(nextIdx);
            }
        }, 7000);
    }

    deckTabs.forEach(tab => tab.addEventListener('click', resetDeckTimer));
    deckCards.forEach(card => card.addEventListener('click', resetDeckTimer));

    // ==========================================
    // 3. INTERACTIVE FAQ ACCORDION WITH LIVE MONITOR
    // ==========================================
    const faqToggles = document.querySelectorAll('.faq-toggle');
    const faqMonitorTitle = document.getElementById('faq-monitor-title');
    const faqStatusHeader = document.getElementById('faq-status-header');
    const faqStatusDesc = document.getElementById('faq-status-desc');
    const faqStatusIcons = document.querySelectorAll('.faq-status-icon');
    const faqStatusScreen = document.querySelector('.faq-status-panel__screen');

    const faqMonitorData = {
        'default': {
            title: "SYSTEM MONITOR: STANDBY",
            header: "VizionPOS Core Engine",
            desc: "Click any frequency-asked question on the right to query the live system modules.",
            iconId: "faq-icon-default"
        },
        '0': {
            title: "ID VERIFY SYSTEM: OK",
            header: "Age Scanner Module",
            desc: "Scanner online. Auto-calculating DOB cutoff in real time. Age check is active and logged in compliance log.",
            iconId: "faq-icon-0"
        },
        '1': {
            title: "FINANCIAL COMPLIANCE: READY",
            header: "MSA & Excise Engine",
            desc: "MSA report file formatted to state requirements. Excise calculations live-applied to tax category vapes.",
            iconId: "faq-icon-1"
        },
        '2': {
            title: "MATRIX ENGINE: OPTIMIZED",
            header: "Inventory Grid",
            desc: "Variant grid loaded. Standard indexing time < 0.05s. Auto-linking flavor, nicotine strength, and size.",
            iconId: "faq-icon-2"
        },
        '3': {
            title: "STOCK MANAGEMENT: SYNCED",
            header: "Carton-to-Pack Splitter",
            desc: "Breakdown triggers active. Automatic decrement mapping: 1 carton = 10 packs. Real-time counts synchronized.",
            iconId: "faq-icon-3"
        }
    };

    function updateMonitor(faqIndex) {
        const data = faqMonitorData[faqIndex] || faqMonitorData['default'];
        
        // Add querying animation to screen
        if (faqStatusScreen) {
            faqStatusScreen.classList.add('querying');
        }

        // Fade elements slightly during transition
        if (faqStatusHeader) faqStatusHeader.style.opacity = 0.3;
        if (faqStatusDesc) faqStatusDesc.style.opacity = 0.3;

        setTimeout(() => {
            if (faqMonitorTitle) faqMonitorTitle.textContent = data.title;
            if (faqStatusHeader) {
                faqStatusHeader.textContent = data.header;
                faqStatusHeader.style.opacity = 1;
            }
            if (faqStatusDesc) {
                faqStatusDesc.textContent = data.desc;
                faqStatusDesc.style.opacity = 0.85;
            }

            // Switch icons
            faqStatusIcons.forEach(icon => {
                if (icon.id === data.iconId) {
                    icon.classList.add('active');
                } else {
                    icon.classList.remove('active');
                }
            });

            // Remove querying animation
            if (faqStatusScreen) {
                faqStatusScreen.classList.remove('querying');
            }
        }, 250);
    }

    faqToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const row = toggle.parentElement;
            const content = row.querySelector('.faq-content');
            const isActive = row.classList.contains('active');
            const faqIndex = row.getAttribute('data-faq-index');

            // Close other FAQs
            document.querySelectorAll('.faq-row').forEach(otherRow => {
                if (otherRow !== row) {
                    otherRow.classList.remove('active');
                    otherRow.querySelector('.faq-toggle').setAttribute('aria-expanded', 'false');
                    otherRow.querySelector('.faq-content').style.maxHeight = null;
                }
            });

            // Toggle active class
            if (isActive) {
                row.classList.remove('active');
                toggle.setAttribute('aria-expanded', 'false');
                content.style.maxHeight = null;
                updateMonitor('default');
            } else {
                row.classList.add('active');
                toggle.setAttribute('aria-expanded', 'true');
                content.style.maxHeight = `${content.scrollHeight}px`;
                updateMonitor(faqIndex);
            }
        });
    });

    // ==========================================
    // 4. GSAP SCROLL REVEAL ANIMATIONS
    // ==========================================
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Pinned Stacked Features Animation (min-width: 1025px)
        const mm = gsap.matchMedia();
        mm.add("(min-width: 1025px)", () => {
            const blocks = document.querySelectorAll('.smoke-sticky-content-block');
            const imgWrappers = document.querySelectorAll('.smoke-sticky-image-wrapper');

            blocks.forEach((block, idx) => {
                ScrollTrigger.create({
                    trigger: block,
                    start: 'top 50%',
                    end: 'bottom 50%',
                    onEnter: () => activateImage(idx),
                    onEnterBack: () => activateImage(idx)
                });
            });

            function activateImage(index) {
                imgWrappers.forEach((wrapper, idx) => {
                    wrapper.classList.remove('active', 'prev');
                    if (idx === index) {
                        wrapper.classList.add('active');
                    } else if (idx < index) {
                        wrapper.classList.add('prev');
                    }
                });
            }
        });

        // Typewriter animation for intro heading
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
        gsap.from('.smoke-hero__content > *', {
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
        // Fallback if GSAP is unavailable
        if (introHeading) {
            introHeading.querySelectorAll('.typewriter-char').forEach(c => c.style.opacity = '1');
        }
    }
});
