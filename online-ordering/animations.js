document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 0. SCROLL PROGRESS TRACKER
    // ==========================================
    const progressBar = document.querySelector('.oo-progress-bar');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }
    }, { passive: true });


    // ==========================================
    // 1. INTERACTIVE SAVINGS CALCULATOR (PROFIT VAULT)
    // ==========================================
    const revenueSlider = document.getElementById('rev-slider');
    const deliverySlider = document.getElementById('delivery-slider');
    const revenueVal = document.getElementById('rev-val');
    const deliveryVal = document.getElementById('delivery-val');
    const savingsAmount = document.getElementById('savings-amount');
    const vaultFill = document.querySelector('.vault-fill');
    const vaultContainer = document.querySelector('.vault-container');

    function formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(value);
    }

    function spawnCoin() {
        if (!vaultContainer) return;
        const coin = document.createElement('div');
        coin.className = 'coin-particle';
        
        // Randomize spawn position horizontally relative to vault top
        const startX = Math.random() * 100 + 30; // middle-ish
        coin.style.left = `${startX}px`;
        
        vaultContainer.appendChild(coin);

        // Animate falling coin
        gsap.to(coin, {
            top: '120px',
            opacity: 1,
            scale: 1.2,
            duration: 0.6,
            ease: 'power1.in',
            onComplete: () => {
                // Flash scale on impact
                gsap.to(coin, {
                    scale: 0.5,
                    opacity: 0,
                    duration: 0.15,
                    onComplete: () => coin.remove()
                });
            }
        });
    }

    let coinTimer = null;
    function triggerCoinShower(intensity) {
        if (coinTimer) clearInterval(coinTimer);
        if (intensity === 0) return;
        
        // Spawn interval based on intensity
        const interval = Math.max(80, 500 - (intensity * 4));
        coinTimer = setInterval(spawnCoin, interval);
        
        // Stop after 1.5 seconds of inactivity
        setTimeout(() => {
            clearInterval(coinTimer);
            coinTimer = null;
        }, 1500);
    }

    function calculateSavings() {
        if (!revenueSlider || !deliverySlider || !savingsAmount || !vaultFill) return;

        const monthlyRevenue = parseInt(revenueSlider.value, 10);
        const deliveryPercent = parseInt(deliverySlider.value, 10);

        if (revenueVal) revenueVal.textContent = formatCurrency(monthlyRevenue);
        if (deliveryVal) deliveryVal.textContent = `${deliveryPercent}%`;

        // 3rd party commission calculation: 25% avg cut
        const deliveryRevenue = monthlyRevenue * (deliveryPercent / 100);
        const commissionLoss = deliveryRevenue * 0.25;
        const annualSavings = Math.round(commissionLoss * 12);

        // Animate savings number counter
        const currentAmountText = savingsAmount.textContent.replace(/[$,]/g, '');
        const currentAmount = parseInt(currentAmountText, 10) || 0;

        const numObj = { val: currentAmount };
        gsap.to(numObj, {
            val: annualSavings,
            duration: 0.8,
            ease: 'power2.out',
            onUpdate: () => {
                savingsAmount.textContent = formatCurrency(numObj.val);
            }
        });

        // Update vault height (min 5%, max 100%)
        const maxPossibleSavings = 100000 * 1 * 0.25 * 12; // $300,000 max
        const fillPercent = Math.max(5, Math.min(100, (annualSavings / maxPossibleSavings) * 100));
        vaultFill.style.height = `${fillPercent}%`;

        // Trigger coin particles
        triggerCoinShower(Math.min(100, Math.round(fillPercent)));
    }

    if (revenueSlider && deliverySlider) {
        revenueSlider.addEventListener('input', calculateSavings);
        deliverySlider.addEventListener('input', calculateSavings);
        calculateSavings(); // Initial run
    }


    // ==========================================
    // 2. INTERACTIVE LIVE ORDER DISPATCH HUB
    // ==========================================
    const toggleOneQueue = document.getElementById('toggle-onequeue');
    const toggleChaos = document.getElementById('toggle-chaos');
    const chaosOverlay = document.querySelector('.chaos-overlay');
    const receiverDot = document.querySelector('.receiver-status-dot');
    const terminalDisplay = document.querySelector('.terminal-display');
    const terminalPlaceholder = document.querySelector('.terminal-placeholder');
    const sourceCards = document.querySelectorAll('.source-card');
    const activePaths = document.querySelectorAll('.hub-svg-paths path');
    const chaosTablets = document.querySelectorAll('.chaos-tablet');

    let currentMode = 'onequeue'; // 'onequeue' or 'chaos'

    function setDispatchMode(mode) {
        currentMode = mode;
        if (mode === 'onequeue') {
            if (toggleOneQueue) toggleOneQueue.classList.add('active');
            if (toggleChaos) toggleChaos.classList.remove('active');
            if (chaosOverlay) chaosOverlay.classList.remove('active');
            if (receiverDot) {
                receiverDot.className = 'receiver-status-dot';
            }
            
            // Restore paths color
            activePaths.forEach(p => {
                p.classList.remove('error-path');
                p.classList.add('active-path');
            });

            // Hide warning tablets
            chaosTablets.forEach(t => t.style.display = 'none');
        } else {
            if (toggleOneQueue) toggleOneQueue.classList.remove('active');
            if (toggleChaos) toggleChaos.classList.add('active');
            if (chaosOverlay) chaosOverlay.classList.add('active');
            if (receiverDot) {
                receiverDot.className = 'receiver-status-dot chaos';
            }

            // Set paths to red
            activePaths.forEach(p => {
                p.classList.remove('active-path');
                p.classList.add('error-path');
            });

            // Position and show random tablet warnings
            chaosTablets.forEach((t, index) => {
                t.style.display = 'block';
                // stagger positioning slightly
                if (index === 0) {
                    t.style.top = '15%';
                    t.style.left = '45%';
                } else {
                    t.style.bottom = '15%';
                    t.style.left = '35%';
                }
            });
        }
    }

    if (toggleOneQueue && toggleChaos) {
        toggleOneQueue.addEventListener('click', () => setDispatchMode('onequeue'));
        toggleChaos.addEventListener('click', () => setDispatchMode('chaos'));
    }

    // Dispatch simulation logic
    const orderItems = {
        web: ["Brick Oven Pizza", "Garlic Knots", "Diet Coke"],
        doordash: ["Cheeseburger", "French Fries", "Vanilla Shake"],
        ubereats: ["Chicken Alfredo", "Caesar Salad", "Iced Tea"],
        grubhub: ["Spicy Tuna Roll", "Edamame", "Sapporo Beer"]
    };

    function simulateOrder(sourceKey) {
        // Toggle card visual feedback
        const card = document.querySelector(`.source-card[data-source="${sourceKey}"]`);
        if (card) {
            card.classList.add('active');
            setTimeout(() => card.classList.remove('active'), 800);
        }

        // Get path elements
        const path = document.getElementById(`path-${sourceKey}`);
        if (!path) return;

        // Create animated packet
        const packet = document.createElement('div');
        packet.className = `order-packet ${sourceKey}`;
        document.querySelector('.hub-pathways').appendChild(packet);

        // Determine pathway animation duration
        const duration = currentMode === 'onequeue' ? 1.2 : 2.2;

        if (currentMode === 'chaos' && (sourceKey === 'doordash' || sourceKey === 'ubereats')) {
            // Simulate missed/lost order in chaos mode
            gsap.to(packet, {
                motionPath: {
                    path: path,
                    autoRotate: true,
                    align: path,
                    alignOrigin: [0.5, 0.5]
                },
                opacity: 1,
                duration: duration * 0.6,
                ease: 'power1.inOut',
                onComplete: () => {
                    // Explode or fade red packet showing loss
                    packet.style.backgroundColor = '#ef4444';
                    packet.style.boxShadow = '0 0 15px #ef4444';
                    gsap.to(packet, {
                        scale: 2.5,
                        opacity: 0,
                        duration: 0.4,
                        onComplete: () => {
                            packet.remove();
                            // Inject error item in display
                            addReceiptCard("ERROR", "Tablet Alert", "Missed Order Sync (Connection Timeout)", 0, true);
                        }
                    });
                }
            });
            return;
        }

        // Normal successful delivery flow
        gsap.to(packet, {
            motionPath: {
                path: path,
                autoRotate: true,
                align: path,
                alignOrigin: [0.5, 0.5]
            },
            opacity: 1,
            duration: duration,
            ease: 'power1.inOut',
            onComplete: () => {
                packet.remove();
                
                // Trigger terminal header flash
                const term = document.querySelector('.receiver-terminal');
                if (term) {
                    term.classList.add('active');
                    setTimeout(() => term.classList.remove('active'), 300);
                }

                // Append card to terminal
                const itemsList = orderItems[sourceKey];
                const itemPicked = itemsList[Math.floor(Math.random() * itemsList.length)];
                const orderNum = Math.floor(Math.random() * 900) + 100;
                const price = (Math.random() * 15 + 8).toFixed(2);
                
                addReceiptCard(sourceKey.toUpperCase(), `#${orderNum}`, itemPicked, price, false);
            }
        });
    }

    function addReceiptCard(source, orderId, item, price, isError) {
        if (terminalPlaceholder) {
            terminalPlaceholder.style.display = 'none';
        }

        const card = document.createElement('div');
        card.className = 'receipt-card';
        if (isError) {
            card.style.borderLeftColor = '#ef4444';
            card.innerHTML = `
                <div class="receipt-header" style="color: #fca5a5;">
                    <span>[!] TABLET FAIL</span>
                    <span>TIMEOUT</span>
                </div>
                <div class="receipt-body">
                    <span>${item}</span>
                    <span style="font-weight:800;">ERROR</span>
                </div>
            `;
        } else {
            const sourceClass = `tag-${source.toLowerCase()}`;
            card.innerHTML = `
                <div class="receipt-header">
                    <span class="${sourceClass}">${source}</span>
                    <span>${orderId}</span>
                </div>
                <div class="receipt-body">
                    <span>1x ${item}</span>
                    <span style="font-weight:800;">$${price}</span>
                </div>
            `;
        }

        if (terminalDisplay) {
            terminalDisplay.insertBefore(card, terminalDisplay.firstChild);
            // Limit receipts on screen
            if (terminalDisplay.children.length > 5) {
                terminalDisplay.lastChild.remove();
            }
        }
    }

    // Set up source trigger events
    sourceCards.forEach(card => {
        const btn = card.querySelector('.hub-btn');
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const source = card.dataset.source;
                simulateOrder(source);
            });
        }
        card.addEventListener('click', () => {
            const source = card.dataset.source;
            simulateOrder(source);
        });
    });


    // ==========================================
    // 3. INTERACTIVE MENU DISTRIBUTOR & LIVE SYNC
    // ==========================================
    const priceInput = document.getElementById('menu-item-price');
    const stockInput = document.getElementById('menu-item-stock');
    const editorCard = document.querySelector('.editor-card');
    const targetPrices = document.querySelectorAll('.target-item-price');
    const targetStocks = document.querySelectorAll('.target-item-stock');
    const targetTablets = document.querySelectorAll('.target-tablet');
    const syncRippleLayer = document.querySelector('.sync-ripple-layer');

    function triggerRipple() {
        if (!syncRippleLayer) return;
        const wave = document.createElement('div');
        wave.className = 'sync-wave active';
        syncRippleLayer.appendChild(wave);
        setTimeout(() => wave.remove(), 1200);
    }

    function syncMenuChanges() {
        if (!editorCard) return;

        editorCard.classList.add('syncing');
        triggerRipple();

        const newPrice = parseFloat(priceInput.value).toFixed(2);
        const inStock = stockInput.checked;

        // Staggered update of simulated channels to show API propagation
        targetTablets.forEach((tablet, idx) => {
            setTimeout(() => {
                tablet.classList.add('pulsing');
                
                // Update price
                const priceSpan = tablet.querySelector('.target-item-price');
                if (priceSpan) priceSpan.textContent = `$${newPrice}`;

                // Update stock tag
                const stockSpan = tablet.querySelector('.target-item-stock');
                if (stockSpan) {
                    if (inStock) {
                        stockSpan.className = 'target-item-stock in';
                        stockSpan.textContent = 'In Stock';
                    } else {
                        stockSpan.className = 'target-item-stock out';
                        stockSpan.textContent = 'Out Stock';
                    }
                }

                setTimeout(() => {
                    tablet.classList.remove('pulsing');
                }, 400);

            }, idx * 150); // 150ms delay per channel push
        });

        setTimeout(() => {
            editorCard.classList.remove('syncing');
        }, 1000);
    }

    if (priceInput && stockInput) {
        priceInput.addEventListener('change', syncMenuChanges);
        stockInput.addEventListener('change', syncMenuChanges);
    }


    // ==========================================
    // 4. INTERACTIVE TESTIMONIAL / DASHBOARD SYSTEM
    // ==========================================
    const testimonialData = {
        "1": {
            store: "Brick Oven Co.",
            savings: 4850,
            share: 40,
            errors: 0,
            quote: "\"Direct online ordering now makes up 40% of our takeout, and it's all commission-free. We're keeping money we used to hand straight to the apps.\"",
            name: "Anthony Russo",
            role: "Owner, Brick Oven Co."
        },
        "2": {
            store: "Golden Bowl",
            savings: 6210,
            share: 35,
            errors: 0,
            quote: "\"Pulling all three delivery apps into one queue ended our missed-order problem completely. The kitchen finally has one source of truth.\"",
            name: "Wei Chen",
            role: "Operations Manager, Golden Bowl"
        }
    };

    const selectorBars = document.querySelectorAll('.oo-testimonials .selector-bar');
    const dbStoreTitle = document.getElementById('db-store-title');
    const dbMetricSavings = document.getElementById('db-metric-savings');
    const dbMetricShare = document.getElementById('db-metric-share');
    const dbMetricAccuracy = document.getElementById('db-metric-accuracy');
    const dbQuoteContent = document.getElementById('db-quote-content');
    const dbAuthorName = document.getElementById('db-author-name');
    const dbAuthorSub = document.getElementById('db-author-sub');

    let currentOperatorId = "1";

    function animateValue(element, start, end, duration, formatFn) {
        if (!element) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const val = Math.floor(progress * (end - start) + start);
            element.textContent = formatFn ? formatFn(val) : val;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    function setDashboardOperator(opId) {
        const data = testimonialData[opId];
        if (!data) return;

        currentOperatorId = opId;

        selectorBars.forEach(bar => {
            if (bar.dataset.operatorId === opId) {
                bar.classList.add('active');
            } else {
                bar.classList.remove('active');
            }
        });

        if (typeof gsap !== 'undefined') {
            gsap.to(['#db-store-title', '#db-quote-content', '#db-author-name', '#db-author-sub'], {
                opacity: 0,
                y: -10,
                duration: 0.25,
                stagger: 0.05,
                onComplete: () => {
                    if (dbStoreTitle) dbStoreTitle.textContent = data.store;
                    if (dbQuoteContent) dbQuoteContent.textContent = data.quote;
                    if (dbAuthorName) dbAuthorName.textContent = data.name;
                    if (dbAuthorSub) dbAuthorSub.textContent = data.role;

                    gsap.to(['#db-store-title', '#db-quote-content', '#db-author-name', '#db-author-sub'], {
                        opacity: 1,
                        y: 0,
                        duration: 0.4,
                        stagger: 0.05,
                        ease: 'power2.out'
                    });
                }
            });
        } else {
            if (dbStoreTitle) dbStoreTitle.textContent = data.store;
            if (dbQuoteContent) dbQuoteContent.textContent = data.quote;
            if (dbAuthorName) dbAuthorName.textContent = data.name;
            if (dbAuthorSub) dbAuthorSub.textContent = data.role;
        }

        if (dbMetricSavings) {
            const currentSavingsText = dbMetricSavings.textContent.replace(/[$,]/g, '');
            const startSavings = parseInt(currentSavingsText, 10) || 0;
            animateValue(dbMetricSavings, startSavings, data.savings, 600, (v) => `$${v.toLocaleString()}`);
        }

        if (dbMetricShare) {
            const currentShareText = dbMetricShare.textContent.replace('%', '');
            const startShare = parseInt(currentShareText, 10) || 0;
            animateValue(dbMetricShare, startShare, data.share, 600, (v) => `${v}%`);
        }

        if (dbMetricAccuracy) {
            const currentAccuracyText = dbMetricAccuracy.textContent;
            const startAccuracy = parseInt(currentAccuracyText, 10) || 0;
            animateValue(dbMetricAccuracy, startAccuracy, data.errors, 600);
        }
    }

    selectorBars.forEach(bar => {
        bar.addEventListener('click', () => {
            const opId = bar.dataset.operatorId;
            if (opId !== currentOperatorId) {
                setDashboardOperator(opId);
            }
        });
    });


    // ==========================================
    // 5. FAQ POS TERMINAL INTERACTION
    // ==========================================
    const faqData = {
        "1": {
            question: "IS THE ONLINE ORDERING SYSTEM FOR RESTAURANTS REALLY COMMISSION-FREE?",
            answer: "Yes. Orders placed through your own branded site and app carry zero per-order commission, so you keep the full revenue and gain the customer data that third-party platforms typically hide from you."
        },
        "2": {
            question: "CAN I MANAGE DOORDASH, UBEREATS, AND GRUBHUB IN ONE PLACE?",
            answer: "You can. VizionPOS syncs all three aggregators into one unified order queue, eliminating tablet clutter on your line and dramatically reducing missed orders and mistakes."
        },
        "3": {
            question: "DO I HAVE TO UPDATE MY MENU SEPARATELY FOR EACH PLATFORM?",
            answer: "No. You manage a single menu in VizionPOS and push it to your website, app, and every delivery platform at once. One edit updates your prices and items everywhere."
        },
        "4": {
            question: "WHAT HAPPENS WHEN AN ITEM SELLS OUT?",
            answer: "Real-time inventory automatically hides sold-out items across every platform instantly, so customers can't order what you don't have and your kitchen avoids awkward cancellations."
        }
    };

    const posTimeEl = document.getElementById('pos-time');
    const receiptDateEl = document.getElementById('receipt-date');
    const receiptQuestionEl = document.getElementById('receipt-question');
    const receiptAnswerEl = document.getElementById('receipt-answer');
    const posReceiptEl = document.getElementById('pos-receipt');
    const posMenuBtns = document.querySelectorAll('.pos-menu-btn');

    function updateClock() {
        const now = new Date();
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        const timeStr = `${hours}:${minutes} ${ampm}`;
        if (posTimeEl) posTimeEl.textContent = timeStr;
    }

    function formatReceiptDate(date) {
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        const y = date.getFullYear();
        let hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        return `${m}/${d}/${y} ${hours}:${minutes} ${ampm}`;
    }

    if (posTimeEl) {
        updateClock();
        setInterval(updateClock, 30000);
    }

    posMenuBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const faqId = btn.dataset.faqId;
            const data = faqData[faqId];
            if (!data) return;

            posMenuBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            if (posReceiptEl) {
                posReceiptEl.classList.remove('print-animation');
                void posReceiptEl.offsetWidth; // Reflow trigger
            }

            if (receiptQuestionEl) receiptQuestionEl.textContent = data.question;
            if (receiptAnswerEl) receiptAnswerEl.textContent = data.answer;
            if (receiptDateEl) receiptDateEl.textContent = formatReceiptDate(new Date());

            if (posReceiptEl) {
                posReceiptEl.classList.add('print-animation');
            }
        });
    });


    // ==========================================
    // 6. GSAP AND SCROLLTRIGGER REVEALS
    // ==========================================
    if (typeof gsap !== 'undefined') {
        // Register MotionPathPlugin if available
        if (typeof MotionPathPlugin !== 'undefined') {
            gsap.registerPlugin(MotionPathPlugin);
        }

        // Hero reveals
        gsap.from('.oo-hero__h1, .oo-hero__desc, .oo-hero__actions > *', {
            opacity: 0,
            y: 30,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out'
        });

        gsap.from('.oo-hero__visual', {
            opacity: 0,
            scale: 0.9,
            duration: 1.2,
            ease: 'back.out(1.5)',
            delay: 0.3
        });

        // Scroll reveals for boxes
        const revealElements = document.querySelectorAll('.oo-intro__heading, .oo-intro__text, .calc-controls, .calc-visualizer, .hub-console, .oo-sync__content, .sync-visual, .showcase-console, .oo-testimonials__intro, .dashboard-mockup, .oo-faq__intro, .faq-terminal-wrap');
        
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
    }

    // ==========================================
    // 7. CLOSING CTA PARALLAX INTERACTION
    // ==========================================
    const ctaCard = document.querySelector('.oo-cta__card');
    const parallaxLayers = document.querySelectorAll('.parallax-layer');

    if (ctaCard) {
        ctaCard.addEventListener('mousemove', (e) => {
            const rect = ctaCard.getBoundingClientRect();
            const xVal = (e.clientX - rect.left) / rect.width - 0.5;
            const yVal = (e.clientY - rect.top) / rect.height - 0.5;

            parallaxLayers.forEach(layer => {
                const depth = parseFloat(layer.getAttribute('data-depth')) || 0;
                const xOffset = xVal * depth;
                const yOffset = yVal * depth;
                const rotateVal = xVal * (depth * 0.1);
                
                layer.style.transform = `translate3d(${xOffset}px, ${yOffset}px, ${Math.abs(depth)}px) rotateY(${rotateVal}deg) rotateX(${-yOffset * 0.1}deg)`;
            });
        });

        ctaCard.addEventListener('mouseleave', () => {
            parallaxLayers.forEach(layer => {
                layer.style.transform = 'translate3d(0px, 0px, 0px) rotateY(0deg) rotateX(0deg)';
            });
        });
    }

    // ==========================================
    // 8. INTERACTIVE FEATURE SHOWCASE SWITCHER
    // ==========================================
    const showcaseTabs = document.querySelectorAll('.showcase-tab');
    const showcaseScreens = document.querySelectorAll('.sc-screen');
    const simScreenTitle = document.getElementById('sim-screen-title');

    const showcaseTitles = {
        "1": "Live Simulator: Commission-Free",
        "2": "Live Simulator: Delivery App Sync",
        "3": "Live Simulator: One Menu Sync",
        "4": "Live Simulator: Inventory & QR"
    };

    function setShowcaseItem(showcaseId) {
        showcaseTabs.forEach(tab => {
            if (tab.dataset.showcaseId === showcaseId) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        showcaseScreens.forEach(screen => {
            if (screen.id === `sc-screen-${showcaseId}`) {
                screen.classList.add('active');
            } else {
                screen.classList.remove('active');
            }
        });

        if (simScreenTitle) {
            simScreenTitle.textContent = showcaseTitles[showcaseId] || "Live Simulator";
        }

        if (showcaseId === "2") {
            const orderCounter = document.getElementById('rec-order-count');
            if (orderCounter) {
                let startCount = 10;
                let targetCount = Math.floor(Math.random() * 20) + 24;
                let numObj = { val: startCount };
                gsap.to(numObj, {
                    val: targetCount,
                    duration: 1.5,
                    ease: 'power1.out',
                    onUpdate: () => {
                        orderCounter.textContent = Math.floor(numObj.val);
                    }
                });
            }
        } else if (showcaseId === "3") {
            const menuTargets = document.querySelectorAll('.sync-target-item');
            menuTargets.forEach(target => {
                target.classList.remove('updated');
                const priceEl = target.querySelector('.sync-price');
                if (priceEl) priceEl.textContent = "$18.99";
            });

            const pingRing = document.querySelector('.ping-ring');
            if (pingRing) {
                gsap.fromTo(pingRing, { scale: 0.8, opacity: 1 }, { scale: 1.8, opacity: 0, duration: 1, repeat: 2 });
            }

            menuTargets.forEach((target, idx) => {
                setTimeout(() => {
                    target.classList.add('updated');
                    const priceEl = target.querySelector('.sync-price');
                    if (priceEl) priceEl.textContent = "$21.99";
                    
                    gsap.fromTo(target, { backgroundColor: 'rgba(48,142,152,0.25)' }, { backgroundColor: 'rgba(255,255,255,0.03)', duration: 0.5 });
                }, 800 + idx * 250);
            });
        } else if (showcaseId === "4") {
            const stockBadge = document.getElementById('stock-badge');
            if (stockBadge) {
                stockBadge.className = "stock-status-badge in";
                stockBadge.textContent = "IN STOCK";
                
                setTimeout(() => {
                    stockBadge.className = "stock-status-badge out";
                    stockBadge.textContent = "OUT OF STOCK";
                }, 1500);
            }
        }
    }

    showcaseTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const id = tab.dataset.showcaseId;
            setShowcaseItem(id);
        });
    });

});
