// js/navigation.js
document.addEventListener('DOMContentLoaded', () => {
    const triggers = document.querySelectorAll('[data-page]');
    const pages = document.querySelectorAll('.page');
    const order = ['home', 'items', 'robux', 'contacts'];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const activePage = document.querySelector('.page.active');
    let current = activePage ? activePage.id : 'home';
    let timer = null;

    function setNavActive(pageId) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.page === pageId);
        });
    }

    function go(pageId) {
        const target = document.getElementById(pageId);
        if (!target) return;

        // Cancel any transition in progress
        window.clearTimeout(timer);
        pages.forEach(p => p.classList.remove('is-leaving', 'walk-in'));
        setNavActive(pageId);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Make sure only the current page is visible before starting
        pages.forEach(p => p.classList.toggle('active', p.id === current));
        if (pageId === current) return;

        const from = document.getElementById(current);
        const dir = order.indexOf(pageId) >= order.indexOf(current) ? 1 : -1;

        const finish = () => {
            if (from) from.classList.remove('active', 'is-leaving');
            target.style.setProperty('--dir', dir);
            target.classList.add('active');
            if (!reduceMotion) {
                void target.offsetWidth; // restart animation
                target.classList.add('walk-in');
            }
            current = pageId;
            window.dispatchEvent(new CustomEvent('pageopened', { detail: { page: target } }));
        };

        if (reduceMotion || !from) {
            finish();
            return;
        }

        from.style.setProperty('--dir', dir);
        from.classList.add('is-leaving');
        timer = window.setTimeout(finish, 220);
    }

    triggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            go(trigger.dataset.page);
        });
    });
});