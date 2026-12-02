// js/hover.js
// Cursor-driven tilt, spotlight, border light and artwork parallax for catalog cards.
// All values are eased inside a single requestAnimationFrame loop per card, so the
// motion stays smooth instead of snapping between pointer positions.
document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const MAX_TILT = 0;      // degrees (minimal design: no 3D tilt)
    const MAX_PARALLAX = 0;  // px
    const HOVER_LIFT = reduceMotion ? -3 : -4; // px
    const HOVER_ZOOM = 1.03;

    const EASE_MOVE = 0.16;  // chase speed while the pointer is over the card
    const EASE_SETTLE = 0.11; // settle speed after the pointer leaves

    // name -> [unit, epsilon]
    const PROPS = {
        mx: ['px', 0.4],
        my: ['px', 0.4],
        rx: ['deg', 0.05],
        ry: ['deg', 0.05],
        px: ['px', 0.2],
        py: ['px', 0.2],
        lift: ['px', 0.2],
        zoom: ['', 0.002]
    };

    document.querySelectorAll('.catalog-card, .rate-card, .contact-card').forEach(card => {
        const cur = {};
        const target = {};
        for (const name in PROPS) { cur[name] = 0; target[name] = 0; }
        cur.zoom = target.zoom = 1;

        let hovering = false;
        let raf = null;

        function tick() {
            raf = null;
            const ease = hovering ? EASE_MOVE : EASE_SETTLE;
            let settled = true;

            for (const name in PROPS) {
                const [unit, epsilon] = PROPS[name];
                const diff = target[name] - cur[name];
                if (Math.abs(diff) <= epsilon) {
                    cur[name] = target[name];
                } else {
                    cur[name] += diff * ease;
                    settled = false;
                }
                card.style.setProperty(`--${name}`, `${cur[name].toFixed(name === 'zoom' ? 3 : 2)}${unit}`);
            }

            if (!settled || hovering) raf = requestAnimationFrame(tick);
        }

        function start() {
            if (raf === null) raf = requestAnimationFrame(tick);
        }

        function setTargets(rect, clientX, clientY) {
            const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
            const y = Math.min(Math.max(clientY - rect.top, 0), rect.height);
            const nx = x / rect.width - 0.5;   // -0.5 .. 0.5
            const ny = y / rect.height - 0.5;

            target.mx = x;
            target.my = y;
            target.ry = nx * MAX_TILT;
            target.rx = -ny * MAX_TILT;
            // Artwork drifts opposite the tilt for depth
            target.px = -nx * MAX_PARALLAX;
            target.py = -ny * MAX_PARALLAX;
        }

        card.addEventListener('pointerenter', event => {
            if (event.pointerType === 'touch') return;
            hovering = true;

            const rect = card.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            // Start the glow from the card centre so it glides out to the cursor
            if (!card.style.getPropertyValue('--mx')) {
                cur.mx = rect.width / 2;
                cur.my = rect.height / 2;
            }

            target.zoom = HOVER_ZOOM;
            target.lift = HOVER_LIFT;
            setTargets(rect, event.clientX, event.clientY);
            start();
        }, { passive: true });

        card.addEventListener('pointermove', event => {
            if (event.pointerType === 'touch') return;
            const rect = card.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            setTargets(rect, event.clientX, event.clientY);
            start();
        }, { passive: true });

        card.addEventListener('pointerleave', event => {
            if (event.pointerType === 'touch') return;
            hovering = false;

            const rect = card.getBoundingClientRect();
            // Drift back to centre and level out
            target.mx = rect.width / 2;
            target.my = rect.height / 2;
            target.rx = 0;
            target.ry = 0;
            target.px = 0;
            target.py = 0;
            target.lift = 0;
            target.zoom = 1;
            start();
        });
    });
});
