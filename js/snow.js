/**
 * Holiday Snow Effect for Cybat AI
 *
 * Requirements:
 * - Beautiful, lightweight, compositor-accelerated falling snow.
 * - Auto-disables on January 1st, 2027 (or subsequent seasons).
 * - Fully respects WCAG 2.2.2 and 'prefers-reduced-motion'.
 * - Non-intrusive: pointer-events: none, no layout shift or CPU spikes.
 * - Test override supported: ?snow=true to preview, ?snow=false to test disable.
 */
(function initHolidaySnow() {
    // 1. Date check: Auto-disable starting January 1st, 2027 (00:00:00)
    const EXPIRATION_DATE = new Date(2027, 0, 1, 0, 0, 0);
    const now = new Date();

    const urlParams = new URLSearchParams(window.location.search);
    const forceEnable = urlParams.get('snow') === 'true' || urlParams.get('snow') === '1';
    const forceDisable = urlParams.get('snow') === 'false' || urlParams.get('snow') === '0';

    // If disabled by query or expired (on/after Jan 1st), exit completely without modifying DOM
    if (forceDisable || (!forceEnable && now >= EXPIRATION_DATE)) {
        return;
    }

    // 2. Accessibility: Respect prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (prefersReducedMotion.matches && !forceEnable) {
        return;
    }

    // 3. User preference check (in case user paused/closed it during this session)
    if (sessionStorage.getItem('cybat_snow_disabled') === 'true' && !forceEnable) {
        return;
    }

    // 4. Inject scoped CSS
    const styleId = 'holiday-snow-styles';
    if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            .holiday-snow-container {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                pointer-events: none;
                overflow: hidden;
                z-index: 45;
            }

            .holiday-snowflake {
                position: fixed;
                top: -30px;
                border-radius: 50%;
                background: radial-gradient(circle at 35% 35%, #ffffff 0%, #e0e7ff 65%, rgba(165, 180, 252, 0.7) 100%);
                box-shadow: 0 0 5px rgba(165, 180, 252, 0.5), 0 1px 2px rgba(15, 23, 42, 0.12);
                pointer-events: none;
                will-change: transform;
                animation-name: holiday-snowfall;
                animation-timing-function: linear;
                animation-iteration-count: infinite;
            }

            @keyframes holiday-snowfall {
                0% {
                    transform: translate3d(var(--x-start), -30px, 0);
                }
                25% {
                    transform: translate3d(calc(var(--x-start) + var(--x-drift)), 25vh, 0);
                }
                50% {
                    transform: translate3d(calc(var(--x-start) - var(--x-drift)), 50vh, 0);
                }
                75% {
                    transform: translate3d(calc(var(--x-start) + (var(--x-drift) * 0.5)), 75vh, 0);
                }
                100% {
                    transform: translate3d(var(--x-end), calc(100vh + 30px), 0);
                }
            }

            .holiday-snow-toggle {
                position: fixed;
                bottom: 16px;
                right: 16px;
                z-index: 50;
                background: rgba(15, 23, 42, 0.75);
                backdrop-filter: blur(8px);
                -webkit-backdrop-filter: blur(8px);
                border: 1px solid rgba(226, 232, 240, 0.2);
                color: #e2e8f0;
                border-radius: 9999px;
                padding: 6px 10px;
                font-family: 'Roboto Mono', ui-monospace, monospace;
                font-size: 11px;
                display: flex;
                align-items: center;
                gap: 6px;
                cursor: pointer;
                transition: all 0.2s ease;
                opacity: 0.7;
                user-select: none;
            }

            .holiday-snow-toggle:hover {
                opacity: 1;
                background: rgba(15, 23, 42, 0.95);
                border-color: rgba(167, 139, 250, 0.5);
                transform: translateY(-1px);
            }

            /* Option 1: Micro Santa Hat perched on Cybat status dot */
            .site-dot {
                position: relative !important;
                overflow: visible !important;
            }

            .site-dot::before {
                content: '';
                position: absolute;
                top: -12px;
                left: -3px;
                width: 22px;
                height: 18px;
                background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2032%2028%22%20fill%3D%22none%22%3E%0A%20%20%3Cpath%20d%3D%22M%205%2021%20C%208%2013%2015%206%2025%205%20C%2023%2010%2022%2016%2023%2021%20Z%22%20fill%3D%22%23DC2626%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M%2012%2017%20C%2016%2012%2021%207%2025%205%20C%2023%2010%2022%2016%2023%2021%20C%2019%2021%2015%2020%2012%2017%20Z%22%20fill%3D%22%23991B1B%22%20opacity%3D%220.35%22%2F%3E%0A%20%20%3Crect%20x%3D%223%22%20y%3D%2218.5%22%20width%3D%2222%22%20height%3D%226.5%22%20rx%3D%223.25%22%20fill%3D%22%23FFFFFF%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2226%22%20cy%3D%225%22%20r%3D%223.5%22%20fill%3D%22%23FFFFFF%22%2F%3E%0A%3C%2Fsvg%3E");
                background-size: contain;
                background-repeat: no-repeat;
                pointer-events: none;
                z-index: 25;
                transform: rotate(-8deg);
                filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.3));
            }

            @media (prefers-reduced-motion: reduce) {
                .holiday-snow-container,
                .holiday-snow-toggle {
                    display: none !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // 5. Generate Snowflakes
    function createSnowContainer() {
        if (document.getElementById('holiday-snow-layer')) return;

        const container = document.createElement('div');
        container.id = 'holiday-snow-layer';
        container.className = 'holiday-snow-container';
        container.setAttribute('aria-hidden', 'true');

        // Optimal count: 32 flakes for elegant seasonal ambiance without visual noise
        const flakeCount = 32;

        for (let i = 0; i < flakeCount; i++) {
            const flake = document.createElement('span');
            flake.className = 'holiday-snowflake';

            // Randomize position, size, sway, duration, and stagger
            const startX = Math.random() * 100; // 0vw to 100vw
            const endX = startX + (Math.random() * 10 - 5); // drift slightly left/right
            const drift = 15 + Math.random() * 25; // px sway amplitude
            const size = (3 + Math.random() * 4.5).toFixed(1); // 3px - 7.5px
            const duration = (7 + Math.random() * 7).toFixed(1); // 7s - 14s
            const delay = (-Math.random() * 14).toFixed(1); // negative delay so screen starts pre-filled
            const opacity = (0.35 + Math.random() * 0.55).toFixed(2); // 0.35 - 0.9

            flake.style.setProperty('--x-start', `${startX}vw`);
            flake.style.setProperty('--x-end', `${endX}vw`);
            flake.style.setProperty('--x-drift', `${drift}px`);
            flake.style.width = `${size}px`;
            flake.style.height = `${size}px`;
            flake.style.opacity = opacity;
            flake.style.animationDuration = `${duration}s`;
            flake.style.animationDelay = `${delay}s`;

            // A few larger flakes get a subtle soft depth blur
            if (parseFloat(size) > 6) {
                flake.style.filter = 'blur(0.8px)';
            }

            container.appendChild(flake);
        }

        document.body.appendChild(container);

        // 6. Accessible toggle button (WCAG 2.2.2 Pause/Stop control)
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'holiday-snow-toggle';
        toggleBtn.setAttribute('aria-label', 'Pause falling snow animation');
        toggleBtn.innerHTML = `<span>❄️</span><span>Snow: ON</span>`;

        toggleBtn.addEventListener('click', () => {
            const isPaused = container.style.display === 'none';
            if (isPaused) {
                container.style.display = 'block';
                toggleBtn.innerHTML = `<span>❄️</span><span>Snow: ON</span>`;
                toggleBtn.setAttribute('aria-label', 'Pause falling snow animation');
                sessionStorage.removeItem('cybat_snow_disabled');
            } else {
                container.style.display = 'none';
                toggleBtn.innerHTML = `<span>❄️</span><span>Snow: OFF</span>`;
                toggleBtn.setAttribute('aria-label', 'Enable falling snow animation');
                sessionStorage.setItem('cybat_snow_disabled', 'true');
            }
        });

        document.body.appendChild(toggleBtn);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createSnowContainer);
    } else {
        createSnowContainer();
    }
})();
