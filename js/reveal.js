// js/reveal.js
// Staggered "section opening" animation shared by every page.
document.addEventListener('DOMContentLoaded', () => {
    const SELECTOR = [
        '.section-heading',
        '.hero > *',
        '.catalog-switcher',
        '.catalog-search',
        '.catalog-info',
        '.catalog-card',
        '.catalog-actions',
        '.contact-card',
        '.payment-block',
        '.robux-note'
    ].join(',');

    function reveal(page) {
        if (!page || !page.animate) return;

        // Rate cards animate themselves via CSS; skip them here.
        const elements = Array.from(page.querySelectorAll(SELECTOR))
            .filter(el => !el.closest('.rate-card') && !el.closest('.detail-view'));

        elements.forEach((el, index) => {
            const animation = el.animate(
                [
                    { opacity: 0, transform: 'translateY(18px) scale(0.985)' },
                    { opacity: 1, transform: 'translateY(0) scale(1)' }
                ],
                {
                    duration: 520,
                    delay: Math.min(index * 24, 640),
                    easing: 'cubic-bezier(0.22, 0.8, 0.28, 1)',
                    fill: 'backwards'
                }
            );

            animation.finished
                .then(() => animation.cancel())
                .catch(() => {});
        });
    }

    window.addEventListener('pageopened', event => {
        reveal(event.detail ? event.detail.page : null);
    });

    reveal(document.querySelector('.page.active'));
});
