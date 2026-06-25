/* ================================================================
   SHIVAMSYS.IN — bg.js v9.1
   Single canvas. Sparse node graph — premium, not gimmicky.
   Scroll adds kinetic energy. Mouse subtly deflects nodes.
   60fps, pauses when tab hidden.
   ================================================================ */
(function () {
    'use strict';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    /* ── canvas setup ── */
    const cv = document.getElementById('neural-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');

    let W, H;
    function resize() {
        W = cv.width  = window.innerWidth;
        H = cv.height = window.innerHeight;
        rebuild();
    }

    /* ── state ── */
    let nodes = [];
    let mouse = { x: -999, y: -999 };
    let scrollVel = 0, lastScrollY = 0;
    let raf;

    const PI2 = Math.PI * 2;

    /* palette: very subtle — engineer colours, not rainbow */
    const PALETTE = [
        [0,   255, 157, .55],   // green — dominant
        [0,   200, 255, .45],   // blue
        [0,   255, 157, .35],   // green dim
        [100,  90, 255, .30],   // indigo — rare
    ];

    /* ── build nodes ── */
    function rebuild() {
        const count = Math.min(Math.floor(W * H / 12000), 90);
        nodes = Array.from({ length: count }, () => {
            const [r,g,b,a] = PALETTE[Math.floor(Math.random() * PALETTE.length)];
            return {
                x:  Math.random() * W,
                y:  Math.random() * H,
                vx: (Math.random() - .5) * .22,
                vy: (Math.random() - .5) * .22,
                r:  .8 + Math.random() * 1.4,
                cr: r, cg: g, cb: b, ca: a,
                t:  Math.random() * PI2,        // individual phase
                ts: .004 + Math.random() * .008, // phase speed
            };
        });
    }

    /* ── aurora layer: 3 fixed CSS blobs, set once ── */
    function buildAurora() {
        const layer = document.getElementById('aurora-layer');
        if (!layer) return;
        const cfg = [
            { c: 'rgba(0,255,140,.04)',  s: '70vw', t: '-18vh', l: '-6vw',  d: 22 },
            { c: 'rgba(0,160,255,.035)', s: '55vw', t: '40vh',  l: '45vw',  d: 28 },
            { c: 'rgba(80,40,220,.025)', s: '45vw', t: '62vh',  l: '-2vw',  d: 34 },
        ];
        let kf = '';
        cfg.forEach((b, i) => {
            const el = document.createElement('div');
            el.style.cssText = `position:absolute;width:${b.s};height:${b.s};top:${b.t};left:${b.l};background:radial-gradient(ellipse,${b.c} 0%,transparent 68%);border-radius:50%;filter:blur(clamp(55px,8vw,120px));pointer-events:none;animation:_ab${i} ${b.d}s ease-in-out infinite alternate;`;
            layer.appendChild(el);
            const tx = (Math.random()*6-3).toFixed(1), ty = (Math.random()*8-4).toFixed(1);
            kf += `@keyframes _ab${i}{from{transform:translate(0,0)}to{transform:translate(${tx}vw,${ty}vh)}}`;
        });
        const s = document.createElement('style');
        s.textContent = kf;
        document.head.appendChild(s);
    }

    /* ── draw ── */
    function draw(ts) {
        ctx.clearRect(0, 0, W, H);

        /* scroll energy: add vertical impulse to all nodes */
        nodes.forEach(n => {
            n.t  += n.ts;
            n.vx += (mouse.x - n.x < 120 && mouse.x > 0)
                    ? (n.x - mouse.x) * .00015 : 0;
            n.vy += (mouse.y - n.y < 120 && mouse.y > 0)
                    ? (n.y - mouse.y) * .00015 : 0;
            n.vy += scrollVel * .004;     // scroll kick
            n.vx *= .978; n.vy *= .978;
            n.x  += n.vx; n.y  += n.vy;
            if (n.x < -30) n.x = W + 30;
            else if (n.x > W + 30) n.x = -30;
            if (n.y < -30) n.y = H + 30;
            else if (n.y > H + 30) n.y = -30;
        });

        scrollVel *= .88;   // decay scroll energy

        const CONN = Math.min(W, H) * .18;   // responsive connection distance

        /* edges */
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const dx = a.x - b.x, dy = a.y - b.y;
                const d2 = dx*dx + dy*dy;
                if (d2 > CONN * CONN) continue;
                const t = 1 - Math.sqrt(d2) / CONN;
                const alpha = t * t * .18;
                const grd = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
                grd.addColorStop(0, `rgba(${a.cr},${a.cg},${a.cb},${alpha})`);
                grd.addColorStop(1, `rgba(${b.cr},${b.cg},${b.cb},${alpha})`);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = grd;
                ctx.lineWidth = .45 + t * .55;
                ctx.stroke();
            }
        }

        /* nodes */
        nodes.forEach(n => {
            const pulse = .55 + .45 * Math.sin(n.t);
            const alpha = n.ca * pulse;
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r, 0, PI2);
            ctx.fillStyle = `rgba(${n.cr},${n.cg},${n.cb},${alpha})`;
            ctx.fill();
        });

        raf = requestAnimationFrame(draw);
    }

    /* ── scroll tracking ── */
    window.addEventListener('scroll', () => {
        const dy = window.scrollY - lastScrollY;
        lastScrollY = window.scrollY;
        scrollVel += dy * .6;
    }, { passive: true });

    window.addEventListener('mousemove', e => {
        mouse.x = e.clientX; mouse.y = e.clientY;
    }, { passive: true });

    let rsz;
    window.addEventListener('resize', () => {
        clearTimeout(rsz);
        rsz = setTimeout(resize, 120);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) cancelAnimationFrame(raf);
        else raf = requestAnimationFrame(draw);
    });

    /* ── init ── */
    buildAurora();
    resize();
    raf = requestAnimationFrame(draw);

})();
