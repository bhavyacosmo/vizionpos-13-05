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

    const introHeading = document.querySelector('.supermarket-intro__heading');
    if (introHeading) {
        prepareTypewriter(introHeading);
    }

    // ==========================================
    // 0.5. ROTATING TRUST BADGE
    // ==========================================
    const rotatingBadge = document.getElementById('rotating-trust-badge');
    if (rotatingBadge) {
        const badgeData = [
            { icon: "fa-scale-balanced", text: "NTEP Certified Scales" },
            { icon: "fa-weight-hanging", text: "Self-Checkout Loss Prevention" },
            { icon: "fa-barcode", text: "100,000+ SKU Support" }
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
    // 2. INTERACTIVE SELF-CHECKOUT SIMULATOR (Laser Scan & Weighing Animation)
    // ==========================================
    const kioskDisplay = document.getElementById('kiosk-display');
    const kioskButtons = document.querySelectorAll('.kiosk-btn');
    const confirmWeightBtn = document.getElementById('kiosk-confirm-weight-btn');

    const scanScenarios = {
        milk: {
            message: "Scan verified. Item weight matches bagging area sensor. Scan next item.",
            class: "status-valid"
        },
        avocado: {
            message: "Scale integration registered 0.40 lbs. Price applied: $0.79. Added to receipt.",
            class: "status-valid"
        },
        candy: {
            message: "BAGGING MISMATCH: Weight change in bagging area without scanned item. System locked.",
            class: "status-underage" // Reuse red border styling
        }
    };

    const mockCardDetails = {
        milk: {
            name: "GALLON MILK",
            dob: "8.60 LBS",
            status: "VERIFIED",
            stamp: "PASSED",
            cardClass: "valid"
        },
        avocado: {
            name: "FRESH AVOCADO",
            dob: "0.40 LBS",
            status: "WEIGHTED OK",
            stamp: "PASSED",
            cardClass: "valid"
        },
        candy: {
            name: "CANDY BAR",
            dob: "0.20 LBS",
            status: "UNSCANNED",
            stamp: "ALERT",
            cardClass: "underage" // Reuse red styling
        }
    };

    kioskButtons.forEach(btn => {
        // Skip produce confirm weight button itself
        if (btn.id === 'kiosk-confirm-weight-btn') return;

        btn.addEventListener('click', () => {
            const scenarioKey = btn.dataset.scan;
            const data = scanScenarios[scenarioKey];
            if (!data) return;

            const scanLine = document.getElementById('kiosk-scan-line');
            const stateAwaiting = document.getElementById('state-awaiting');
            const stateScanning = document.getElementById('state-scanning');
            const stateWeightPrompt = document.getElementById('state-weight-prompt');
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
            if (stateWeightPrompt) stateWeightPrompt.classList.remove('active');
            if (stateScanning) stateScanning.classList.add('active');

            // Fire laser scan sweep line
            if (scanLine) {
                scanLine.classList.remove('scanning');
                void scanLine.offsetWidth; // force reflow
                scanLine.classList.add('scanning');
            }

            // Process data after scanning animation ends
            setTimeout(() => {
                if (scanLine) scanLine.classList.remove('scanning');

                if (scenarioKey === 'avocado') {
                    // Switch to weight prompt mode for produce item
                    if (stateScanning) stateScanning.classList.remove('active');
                    if (stateWeightPrompt) stateWeightPrompt.classList.add('active');
                } else {
                    // Switch display borders to target state
                    kioskDisplay.className = "kiosk-screen " + data.class;

                    // Populate receipt card details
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

                    // Slam stamp
                    setTimeout(() => {
                        if (mockCard) {
                            mockCard.classList.add('stamped');
                        }
                    }, 80);
                }
            }, 850);
        });
    });

    // Produce weight verification action
    if (confirmWeightBtn) {
        confirmWeightBtn.addEventListener('click', () => {
            const scanLine = document.getElementById('kiosk-scan-line');
            const stateWeightPrompt = document.getElementById('state-weight-prompt');
            const stateScanning = document.getElementById('state-scanning');
            const stateResult = document.getElementById('state-result');
            const mockCard = document.getElementById('mock-id-card');
            
            const cardName = document.getElementById('mock-card-name');
            const cardDob = document.getElementById('mock-card-dob');
            const cardStatus = document.getElementById('mock-card-status');
            const cardStamp = document.getElementById('mock-card-stamp');
            const resultMsgText = document.getElementById('kiosk-message-text');

            if (stateWeightPrompt) stateWeightPrompt.classList.remove('active');
            if (stateScanning) stateScanning.classList.add('active');

            // Fire laser scan sweep line for scale registering
            if (scanLine) {
                scanLine.classList.remove('scanning');
                void scanLine.offsetWidth;
                scanLine.classList.add('scanning');
            }

            setTimeout(() => {
                if (scanLine) scanLine.classList.remove('scanning');

                // Switch display borders to valid state
                kioskDisplay.className = "kiosk-screen status-valid";

                // Populate receipt card details
                const cardDetails = mockCardDetails['avocado'];
                if (cardDetails) {
                    if (cardName) cardName.textContent = cardDetails.name;
                    if (cardDob) cardDob.textContent = cardDetails.dob;
                    if (cardStatus) cardStatus.textContent = cardDetails.status;
                    if (cardStamp) cardStamp.textContent = cardDetails.stamp;
                    
                    if (mockCard) {
                        mockCard.className = "mock-id-card " + cardDetails.cardClass;
                    }
                }

                // Inject success message
                if (resultMsgText) {
                    resultMsgText.textContent = scanScenarios['avocado'].message;
                }

                // Switch visible screen state
                if (stateScanning) stateScanning.classList.remove('active');
                if (stateResult) stateResult.classList.add('active');

                // Slam stamp
                setTimeout(() => {
                    if (mockCard) {
                        mockCard.classList.add('stamped');
                    }
                }, 80);

            }, 900);
        });
    }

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
            title: "DATABASE STATUS: OPTIMIZED",
            header: "100,000+ SKU Indexer",
            desc: "Catalog index operational. Bulk updates completed. Response time < 0.02s across all grocery divisions.",
            iconId: "faq-icon-0"
        },
        '1': {
            title: "SCALE COMMUNICATOR: ONLINE",
            header: "NTEP Scale Engine",
            desc: "Certified scales calibrated. Auto-tare reading: active. Weight mapping: 1 lb = $price/lb verified at register.",
            iconId: "faq-icon-1"
        },
        '2': {
            title: "LOSS PREVENTION: SHIELD ACTIVE",
            header: "Weight Validator",
            desc: "Bagging area scale active. Tolerance range: ±0.05 lbs. Automatic lock enabled on scan-and-bag mismatches.",
            iconId: "faq-icon-2"
        },
        '3': {
            title: "INVENTORY DISPATCHER: IDLE",
            header: "Aisle-Level Auto Order",
            desc: "Stock level monitoring active. Automated purchase orders queued for items hitting critical reorder triggers.",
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
        gsap.from('.supermarket-hero__content > *', {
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
