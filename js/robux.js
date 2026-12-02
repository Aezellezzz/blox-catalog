// js/robux.js
// The Robux page opens on a delivery picker (Via Plus / Via Game Gifting) and
// swaps to the matching rate list. A Back pill returns to the picker.
document.addEventListener('DOMContentLoaded', () => {
    const page = document.getElementById('robux');
    if (!page) return;

    const chooser = page.querySelector('#robuxChooser');
    const backButton = page.querySelector('[data-robux-back]');
    const choices = page.querySelectorAll('[data-robux-mode]');
    const views = page.querySelectorAll('[data-robux-view]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let activeMode = null;
    let swapTimer = null;

    const viewFor = mode =>
        Array.from(views).find(view => view.dataset.robuxView === mode);

    function reset() {
        window.clearTimeout(swapTimer);
        activeMode = null;
        views.forEach(view => {
            view.hidden = true;
            view.classList.remove('is-entering', 'is-leaving');
        });
        chooser.hidden = false;
        chooser.classList.remove('is-entering', 'is-leaving');
        backButton.hidden = true;
    }

    function swapIn(element) {
        if (reduceMotion) return;
        void element.offsetWidth; // restart the animation
        element.classList.add('is-entering');
        element.addEventListener(
            'animationend',
            event => {
                if (event.animationName === 'robuxSwapIn') {
                    element.classList.remove('is-entering');
                }
            },
            { once: true }
        );
    }

    function showMode(mode) {
        const view = viewFor(mode);
        if (!view || mode === activeMode) return;

        window.clearTimeout(swapTimer);
        const settle = () => {
            chooser.hidden = true;
            views.forEach(item => {
                item.hidden = item !== view;
                item.classList.remove('is-leaving');
            });
            backButton.hidden = false;
            activeMode = mode;
            swapIn(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        if (reduceMotion || !chooser.offsetParent) {
            settle();
            return;
        }

        chooser.classList.add('is-leaving');
        swapTimer = window.setTimeout(() => {
            chooser.classList.remove('is-leaving');
            settle();
        }, 170);
    }

    function showChooser() {
        if (!activeMode) return;

        const current = viewFor(activeMode);
        const settle = () => {
            reset();
            swapIn(chooser);
        };

        if (reduceMotion || !current) {
            settle();
            return;
        }

        window.clearTimeout(swapTimer);
        current.classList.add('is-leaving');
        swapTimer = window.setTimeout(settle, 170);
    }

    choices.forEach(choice => {
        choice.addEventListener('click', () => showMode(choice.dataset.robuxMode));
    });

    if (backButton) backButton.addEventListener('click', showChooser);

    // Re-entering the Robux page from the navbar always starts at the picker.
    window.addEventListener('pageopened', event => {
        if (event.detail && event.detail.page === page && activeMode) reset();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && activeMode && page.classList.contains('active')) {
            showChooser();
        }
    });
});
