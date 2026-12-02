// js/script.js
document.addEventListener('DOMContentLoaded', initCatalog);

function initCatalog() {
    const tabs = document.querySelectorAll('.catalog-tab');
    const cardGrid = document.querySelector('.gallery-grid[data-gallery-grid="all"]');
    const cards = cardGrid ? cardGrid.querySelectorAll('.catalog-card') : [];
    const groups = cardGrid ? cardGrid.querySelectorAll('.catalog-group') : [];
    const detailLaunchCards = cardGrid ? cardGrid.querySelectorAll('[data-detail]') : [];
    const detailViews = document.querySelectorAll('.detail-view');
    const search = document.getElementById('catalogSearch');
    const searchWrap = document.querySelector('.catalog-search');
    const countLabel = document.getElementById('countLabel');
    const galleryCount = document.getElementById('galleryCount');
    const catalogActions = document.querySelector('.catalog-actions');
    const emptyState = document.getElementById('emptyState');

    const currencySelect = document.getElementById('currencySelect');
    const CURRENCY_FACTORS = {
        PHP: { symbol: '\u20B1', divisor: 1, multiplier: 1, decimals: 0 },
        USD: { symbol: '$', divisor: 55, multiplier: 0, decimals: 2 },
        VND: { symbol: '\u20AB', divisor: 55, multiplier: 25000, decimals: 0 },
    };
    const basePrices = new Map();

    function formatRatePrice(php, currency) {
        const factor = CURRENCY_FACTORS[currency] || CURRENCY_FACTORS.PHP;
        const value = factor.multiplier === 0 ? php / factor.divisor : (php / factor.divisor) * factor.multiplier;
        const num = factor.decimals
            ? (Math.round(value * 10 ** factor.decimals) / 10 ** factor.decimals).toFixed(factor.decimals)
            : String(Math.round(value));
        return factor.symbol + num;
    }

    const PRICE_SELECTOR = '.rate-card-price, .price-label';

    function parsePhp(text) {
        return parseFloat((text || '').replace(/[^0-9.]/g, ''));
    }

    // Wrap the element's own price text in a dedicated span so a nested
    // .price-note (e.g. "per 2 Belt") is never overwritten by conversion.
    function ensureAmountNode(el) {
        let amount = el.querySelector(':scope > .price-amount');
        if (amount) return amount;
        amount = document.createElement('span');
        amount.className = 'price-amount';
        const textNodes = [...el.childNodes].filter(n => n.nodeType === Node.TEXT_NODE);
        el.insertBefore(amount, el.firstChild);
        textNodes.forEach(n => amount.appendChild(n));
        return amount;
    }

    function applyCurrency() {
        const currency = (currencySelect && currencySelect.value) || 'PHP';
        document.querySelectorAll(PRICE_SELECTOR).forEach(el => {
            const amount = ensureAmountNode(el);
            if (!basePrices.has(el)) {
                // Capture the original PHP value once, before any conversion runs.
                const php = parsePhp(amount.textContent);
                if (!isNaN(php)) basePrices.set(el, php);
            }
            const base = basePrices.get(el);
            if (base == null || isNaN(base)) return; // don't clobber non-price text
            amount.textContent = formatRatePrice(base, currency);
        });
    }

    if (currencySelect) {
        currencySelect.addEventListener('change', applyCurrency);
        applyCurrency();
    }

    function closeDetailViews() {
        detailViews.forEach(view => {
            view.hidden = true;
            view.classList.remove('is-closing');
        });
        if (cardGrid) cardGrid.style.display = '';
        if (catalogActions) catalogActions.style.display = '';
        if (searchWrap) searchWrap.style.display = '';
        detailLaunchCards.forEach(card => card.setAttribute('aria-expanded', 'false'));
    }

    function openDetailView(card) {
        const detailView = document.getElementById(card.dataset.detail);
        if (!detailView) return;

        window.clearTimeout(transitionTimer);
        cards.forEach(c => c.classList.remove('is-leaving', 'is-entering'));
        closeDetailViews();
        if (cardGrid) cardGrid.style.display = 'none';
        if (catalogActions) catalogActions.style.display = 'none';
        if (searchWrap) searchWrap.style.display = 'none';
        if (emptyState) emptyState.hidden = true;
        detailView.hidden = false;
        card.setAttribute('aria-expanded', 'true');
        const title = detailView.querySelector('h2');
        if (countLabel) countLabel.textContent = title ? title.textContent : '';
        if (galleryCount) galleryCount.textContent = detailView.querySelectorAll('.catalog-card').length;
    }

    function updateCards() {
        closeDetailViews();
        const activeTab = document.querySelector('.catalog-tab.active');
        if (!activeTab) return;

        const category = activeTab.dataset.gallery;
        const query = search ? search.value.trim().toLowerCase() : '';
        let visibleCount = 0;

        cards.forEach(card => {
            const matchesCategory = category === 'all' || card.dataset.category === category;
            const titleEl = card.querySelector('h3');
            const name = titleEl ? titleEl.textContent.toLowerCase() : '';
            const matchesSearch = name.includes(query);
            const isVisible = matchesCategory && matchesSearch;

            card.style.display = isVisible ? '' : 'none';
            if (isVisible) visibleCount++;
        });

        if (countLabel) countLabel.textContent = activeTab.dataset.label;
        if (galleryCount) galleryCount.textContent = visibleCount;
        if (emptyState) emptyState.hidden = visibleCount !== 0;

        // Category headings only make sense in the combined "All" view,
        // and only while their group still has a visible item.
        groups.forEach(group => {
            group.hidden = true;
        });

        if (category === 'all' && cardGrid) {
            let currentGroup = null;
            let visibleInGroup = 0;

            Array.from(cardGrid.children).forEach(node => {
                if (node.classList.contains('catalog-group')) {
                    if (currentGroup) currentGroup.hidden = visibleInGroup === 0;
                    currentGroup = node;
                    visibleInGroup = 0;
                } else if (node.classList.contains('catalog-card') && node.style.display !== 'none') {
                    visibleInGroup++;
                }
            });

            if (currentGroup) currentGroup.hidden = visibleInGroup === 0;
        }
    }

    let transitionTimer = null;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Single cancellable transition: fade cards out, refilter, stagger them back in.
    function transitionCards(dir = 1) {
        window.clearTimeout(transitionTimer);

        if (reduceMotion) {
            updateCards();
            return;
        }

        cards.forEach(card => {
            card.style.setProperty('--dir', dir);
            card.classList.remove('is-entering');
            card.classList.add('is-leaving');
        });

        transitionTimer = window.setTimeout(() => {
            updateCards();
            let index = 0;
            cards.forEach(card => {
                card.classList.remove('is-leaving');
                if (card.style.display === 'none') return;
                card.style.setProperty('--i', index++);
                void card.offsetWidth; // restart animation
                card.classList.add('is-entering');
            });
        }, 160);
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            if (tab.classList.contains('active') && !(search && search.value)) return;
            const tabList = Array.from(tabs);
            const prevIndex = tabList.findIndex(item => item.classList.contains('active'));
            const nextIndex = tabList.indexOf(tab);
            tabs.forEach(item => item.classList.remove('active'));
            tab.classList.add('active');
            if (search) search.value = '';
            transitionCards(nextIndex >= prevIndex ? 1 : -1);
        });
    });

    if (search) search.addEventListener('input', () => transitionCards(1));
    detailLaunchCards.forEach(card => {
        card.addEventListener('click', () => openDetailView(card));
        card.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openDetailView(card);
            }
        });
    });

    detailViews.forEach(view => {
        const backButton = view.querySelector('.detail-back');
        if (!backButton) return;

        backButton.addEventListener('click', () => {
            view.classList.add('is-closing');
            let closeFinished = false;
            const completeClose = () => {
                if (closeFinished || !view.classList.contains('is-closing')) return;
                closeFinished = true;
                view.removeEventListener('animationend', finishClose);
                closeDetailViews();

                const categoryTab = Array.from(tabs).find(tab => tab.dataset.gallery === view.dataset.backCategory);
                if (categoryTab) {
                    tabs.forEach(tab => tab.classList.remove('active'));
                    categoryTab.classList.add('active');
                    if (search) search.value = '';
                    updateCards();
                }
            };
            const finishClose = event => {
                if (event.animationName === 'detail-slide-out') completeClose();
            };
            view.addEventListener('animationend', finishClose);
            window.setTimeout(completeClose, 300);
        });
    });

    // Image fallback handling
    document.querySelectorAll('.card-image img').forEach(img => {
        img.addEventListener('error', () => {
            const wrapper = img.closest('.card-image');
            if (wrapper) {
                wrapper.classList.add('no-image');
                wrapper.setAttribute('data-fallback', img.alt || 'Image unavailable');
            }
            img.style.display = 'none';
        });
    });

    // Drop the entrance class once it finishes so its animation never replays
    // when a hover bob ends and the animation list changes back.
    cards.forEach(card => {
        card.addEventListener('animationend', event => {
            if (event.animationName === 'cardWalkIn') {
                card.classList.remove('is-entering');
            }
        });
    });

    updateCards();
}
