/* ======================================================
   SHIVAMSYS.IN — bg.js v9.0
   Premium background: neural mesh + hex pulse + circuit
   traces + aurora. Scroll-reactive, mouse-reactive,
   60fps with requestAnimationFrame. O(n) per frame.
   ====================================================== */
(function () {
    'use strict';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const PI2 = Math.PI * 2;
    let W = innerWidth, H = innerHeight;
    let scrollY = 0, scrollDir = 0, lastScroll = 0;
    let mouse = { x: W * .5, y: H * .5 };
    let raf;

    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener('scroll',    () => {
        scrollDir = window.scrollY > lastScroll ? 1 : -1;
        lastScroll = scrollY = window.scrollY;
    }, { passive: true });

    /* ── resize ── */
    let rsz;
    window.addEventListener('resize', () => {
        clearTimeout(rsz);
        rsz = setTimeout(() => { W = innerWidth; H = innerHeight; onResize(); }, 100);
    }, { passive: true });

    /* ── helpers ── */
    const lerp = (a, b, t) => a + (b - a) * t;
    const rand = (lo, hi) => lo + Math.random() * (hi - lo);
    const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;

    /* ================================================================
       LAYER 1 — AURORA  (CSS-only, zero JS each frame, cheapest)
    ================================================================ */
    function initAurora() {
        const el = document.getElementById('aurora-layer');
        if (!el) return;
        const blobs = [
            { c:'rgba(0,255,140,.042)', s:'75vw', t:'-15vh', l:'-8vw',  d:22, dl:0    },
            { c:'rgba(0,160,255,.038)', s:'60vw', t:'35vh',  l:'42vw',  d:28, dl:-9   },
            { c:'rgba(110,50,240,.03)', s:'50vw', t:'58vh',  l:'-4vw',  d:32, dl:-16  },
            { c:'rgba(0,210,170,.026)', s:'42vw', t:'8vh',   l:'58vw',  d:24, dl:-5   },
            { c:'rgba(255,80,120,.018)',s:'35vw', t:'70vh',  l:'25vw',  d:36, dl:-20  },
        ];
        let kf = '';
        blobs.forEach((b, i) => {
            const d = document.createElement('div');
            d.style.cssText = `position:absolute;width:${b.s};height:${b.s};top:${b.t};left:${b.l};background:radial-gradient(ellipse,${b.c} 0%,transparent 68%);border-radius:50%;filter:blur(clamp(50px,7vw,110px));pointer-events:none;will-change:transform;animation:ab${i} ${b.d}s ease-in-out ${b.dl}s infinite alternate;`;
            el.appendChild(d);
            const tx = rand(-4,4), ty = rand(-5,5), sc = rand(.92,1.08);
            kf += `@keyframes ab${i}{from{transform:translate(0,0) scale(1)}to{transform:translate(${tx}vw,${ty}vh) scale(${sc.toFixed(2)})}}`;
        });
        const s = document.createElement('style'); s.textContent = kf;
        document.head.appendChild(s);
    }

    /* ================================================================
       LAYER 2 — NEURAL MESH  (canvas, main visual)
       Dense node graph with edges, mouse repulsion, scroll parallax,
       and scroll-direction-reactive wave that sweeps through nodes
    ================================================================ */
    function initNeural() {
        const cv = document.getElementById('neural-canvas');
        if (!cv) return;
        const cx = cv.getContext('2d');

        const COLORS = [
            [0,255,157],   // green
            [0,212,255],   // blue
            [139,92,246],  // purple
            [245,158,11],  // orange (accent, rarer)
        ];
        const WEIGHTS = [.45, .35, .15, .05];

        let nodes = [], W2, H2;
        const CONN = 150;       // connection distance px
        const MOUSE_R = 100;    // repulsion radius

        function pickColor() {
            const r = Math.random();
            let acc = 0;
            for (let i = 0; i < WEIGHTS.length; i++) {
                acc += WEIGHTS[i];
                if (r < acc) return COLORS[i];
            }
            return COLORS[0];
        }

        function spawn() {
            nodes = [];
            const density = clamp(Math.floor(W * H / 9500), 55, 160);
            for (let i = 0; i < density; i++) {
                const col = pickColor();
                nodes.push({
                    x: rand(0, W), y: rand(0, H),
                    vx: rand(-.28, .28), vy: rand(-.28, .28),
                    r: rand(.7, 2.1),
                    col,
                    alpha: rand(.3, .85),
                    pulse: rand(0, PI2),
                    pSpeed: rand(.006, .016),
                    wave: 0,          // 0..1 wave intensity from scroll
                    waveDecay: .94,
                });
            }
        }

        function resize() {
            cv.width = W2 = W;
            cv.height = H2 = H;
            spawn();
        }

        let lastScrollY = 0, wavePhase = 0;
        function draw(ts) {
            cx.clearRect(0, 0, W2, H2);

            // scroll wave trigger
            const dy = scrollY - lastScrollY;
            lastScrollY = scrollY;
            if (Math.abs(dy) > 1) {
                wavePhase += dy * .003;
                const spread = Math.abs(dy) * .25;
                nodes.forEach(n => {
                    const ny = (n.y - scrollY * .1 + H2) % H2;
                    const wavefront = ((wavePhase * H2) % H2 + H2) % H2;
                    const dist = Math.abs(ny - wavefront);
                    if (dist < 120) n.wave = Math.max(n.wave, (1 - dist / 120) * spread);
                });
            }

            const py = scrollY * .1;   // parallax offset

            // update
            nodes.forEach(n => {
                n.pulse += n.pSpeed;
                n.wave  *= n.waveDecay;

                // mouse repulsion
                const mdx = mouse.x - n.x, mdy = mouse.y - (n.y - py);
                const md2 = mdx*mdx + mdy*mdy;
                if (md2 < MOUSE_R * MOUSE_R) {
                    const f = (1 - Math.sqrt(md2) / MOUSE_R) * .018;
                    n.vx -= mdx * f; n.vy -= mdy * f;
                }

                // wave displacement
                n.x += n.vx + Math.sin(n.pulse * 1.3 + wavePhase) * n.wave * .5;
                n.y += n.vy + Math.cos(n.pulse       + wavePhase) * n.wave * .4;
                n.vx *= .982; n.vy *= .982;

                // wrap
                if (n.x < -20) n.x = W2+20; else if (n.x > W2+20) n.x = -20;
                if (n.y < -20) n.y = H2+20; else if (n.y > H2+20) n.y = -20;
            });

            // edges
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                const ay = a.y - py;
                for (let j = i+1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dx = a.x - b.x, dy2 = ay - (b.y - py);
                    const d2 = dx*dx + dy2*dy2;
                    if (d2 > CONN*CONN) continue;
                    const t = 1 - Math.sqrt(d2) / CONN;
                    const baseA = t * t * .22;
                    const waveBoost = (a.wave + b.wave) * .15;
                    const alpha = clamp(baseA + waveBoost, 0, .55);

                    const grd = cx.createLinearGradient(a.x, ay, b.x, b.y - py);
                    grd.addColorStop(0, `rgba(${a.col.join(',')},${alpha})`);
                    grd.addColorStop(1, `rgba(${b.col.join(',')},${alpha})`);
                    cx.beginPath();
                    cx.moveTo(a.x, ay);
                    cx.lineTo(b.x, b.y - py);
                    cx.strokeStyle = grd;
                    cx.lineWidth = .55 + t * .6;
                    cx.stroke();
                }
            }

            // nodes
            nodes.forEach(n => {
                const ny = n.y - py;
                const pulse = .65 + .35 * Math.sin(n.pulse);
                const wv = n.wave * 2;
                const a = clamp(n.alpha * pulse + wv * .3, 0, 1);
                const r = n.r * (1 + wv * .4);
                const [rc,gc,bc] = n.col;

                // glow halo
                const grd = cx.createRadialGradient(n.x,ny,0,n.x,ny,r*4.5);
                grd.addColorStop(0, `rgba(${rc},${gc},${bc},${a*.12})`);
                grd.addColorStop(1, `rgba(${rc},${gc},${bc},0)`);
                cx.beginPath(); cx.arc(n.x, ny, r*4.5, 0, PI2);
                cx.fillStyle = grd; cx.fill();

                // dot
                cx.beginPath(); cx.arc(n.x, ny, r, 0, PI2);
                cx.fillStyle = `rgba(${rc},${gc},${bc},${a})`;
                cx.fill();
            });
        }

        resize();
        window.addEventListener('resize', resize, { passive: true });
        return draw;
    }

    /* ================================================================
       LAYER 3 — HEX GRID PULSE  (canvas)
       Hexagonal grid, traveling circular wave pulses on scroll
    ================================================================ */
    function initHex() {
        const cv = document.getElementById('hex-canvas');
        if (!cv) return;
        const cx = cv.getContext('2d');

        const SZ = 38;
        const ROW_H = SZ * Math.sqrt(3);
        let hexes = [], pulses = [];

        function buildHexes() {
            hexes = [];
            const cols = Math.ceil(W / (SZ*1.5)) + 2;
            const rows = Math.ceil(H / ROW_H) + 2;
            for (let c = -1; c < cols; c++)
                for (let r = -1; r < rows; r++)
                    hexes.push({
                        x: c * SZ * 1.5,
                        y: r * ROW_H + (c&1 ? ROW_H*.5 : 0),
                        b: 0,  // brightness 0..1
                    });
        }

        function resize() { cv.width = W; cv.height = H; buildHexes(); }

        let lastS = 0, pCooldown = 0;
        function draw(ts) {
            cx.clearRect(0, 0, W, H);
            const py = scrollY * .03;

            // spawn pulse on scroll
            const ds = Math.abs(scrollY - lastS);
            lastS = scrollY;
            pCooldown--;
            if (ds > 4 && pCooldown < 0 && hexes.length) {
                pCooldown = 18;
                // pick a hex near vertical center of screen
                const candidates = hexes.filter(h => Math.abs((h.y - py) - H*.5) < H*.3);
                const src = candidates[Math.floor(Math.random() * candidates.length)] || hexes[Math.floor(Math.random()*hexes.length)];
                pulses.push({ x: src.x, y: src.y, r: 0, max: Math.hypot(W, H)*.6, spd: 2.2 + ds*.04 });
            }

            pulses = pulses.filter(p => p.r < p.max);
            pulses.forEach(p => p.r += p.spd);

            hexes.forEach(h => {
                let intensity = 0;
                pulses.forEach(p => {
                    const dx = h.x - p.x, dy = h.y - p.y;
                    const d = Math.sqrt(dx*dx + dy*dy);
                    const w = Math.sin((d - p.r) * .09) * Math.exp(-Math.abs(d - p.r) * .013);
                    if (w > 0) intensity = Math.max(intensity, w);
                });
                h.b += (intensity - h.b) * .1;
                if (h.b < .008) return;

                const hy = h.y - py;
                if (hy < -SZ*2 || hy > H + SZ*2) return;

                const a = h.b;
                cx.beginPath();
                for (let i = 0; i < 6; i++) {
                    const ang = PI2/6*i - Math.PI/6;
                    const px2 = h.x + (SZ-2) * Math.cos(ang);
                    const py2 = hy  + (SZ-2) * Math.sin(ang);
                    i ? cx.lineTo(px2,py2) : cx.moveTo(px2,py2);
                }
                cx.closePath();
                cx.strokeStyle = `rgba(0,255,170,${a*.25})`;
                cx.lineWidth = .7;
                cx.stroke();
                if (a > .2) {
                    cx.fillStyle = `rgba(0,255,157,${a*.04})`;
                    cx.fill();
                }
            });
        }

        resize();
        window.addEventListener('resize', resize, { passive: true });
        return draw;
    }

    /* ================================================================
       LAYER 4 — CIRCUIT TRACES  (canvas)
       PCB right-angle traces with animated glowing dot heads.
       Scroll direction flips the flow direction of new traces.
    ================================================================ */
    function initCircuit() {
        const cv = document.getElementById('circuit-canvas');
        if (!cv) return;
        const cx = cv.getContext('2d');

        let traces = [];

        function resize() { cv.width = W; cv.height = H; }

        const PALETTE = [
            [0,255,157], [0,212,255], [139,92,246]
        ];

        function spawn(forced) {
            if (traces.length > 10 && !forced) return;
            const fromLeft = Math.random() > .5;
            const [rc,gc,bc] = PALETTE[Math.floor(Math.random()*PALETTE.length)];
            const dir = fromLeft ? 1 : -1;
            const yStart = rand(H * .1, H * .9);
            const segs = [];
            let cx2 = fromLeft ? -10 : W+10, cy2 = yStart;
            const steps = 3 + Math.floor(Math.random() * 4);
            for (let i = 0; i <= steps; i++) {
                cx2 += dir * rand(30, 90);
                cy2 += (Math.random() - .5) * 70;
                segs.push({ x: cx2, y: cy2 });
            }
            segs.push({ x: cx2 + dir*80, y: cy2 });
            traces.push({
                segs,
                prog: 0,
                spd: rand(.0014, .002),
                col: [rc,gc,bc],
                alpha: rand(.07, .16),
                tailLen: rand(80, 160),
            });
        }

        function segLen(a, b) { return Math.hypot(b.x-a.x, b.y-a.y); }
        function totalLen(segs) {
            let l = 0;
            for (let i = 1; i < segs.length; i++) l += segLen(segs[i-1],segs[i]);
            return l;
        }

        function drawTrace(t, scrollPY) {
            const tot = totalLen(t.segs);
            const head = t.prog * tot;
            const tail = Math.max(0, head - t.tailLen);
            let acc = 0;
            for (let i = 1; i < t.segs.length; i++) {
                const A = t.segs[i-1], B = t.segs[i];
                const sl = segLen(A, B);
                const se = acc + sl;
                if (se < tail) { acc = se; continue; }
                if (acc > head) break;
                const t0 = clamp((tail - acc) / sl, 0, 1);
                const t1 = clamp((head - acc) / sl, 0, 1);
                const x0 = A.x + (B.x-A.x)*t0, y0 = (A.y + (B.y-A.y)*t0) - scrollPY;
                const x1 = A.x + (B.x-A.x)*t1, y1 = (A.y + (B.y-A.y)*t1) - scrollPY;

                const fade = 1 - Math.abs(t.prog - .6) / .6;
                const a = t.alpha * clamp(fade, 0, 1);
                const [rc,gc,bc] = t.col;

                // line with gradient (bright head, fading tail)
                const grd = cx.createLinearGradient(x0,y0,x1,y1);
                grd.addColorStop(0, `rgba(${rc},${gc},${bc},${a*.3})`);
                grd.addColorStop(1, `rgba(${rc},${gc},${bc},${a})`);
                cx.beginPath(); cx.moveTo(x0,y0); cx.lineTo(x1,y1);
                cx.strokeStyle = grd; cx.lineWidth = .9; cx.stroke();

                // junction dots
                if (t0 === 0 && i > 1) {
                    const jy = A.y - scrollPY;
                    cx.beginPath(); cx.arc(A.x, jy, 1.8, 0, PI2);
                    cx.fillStyle = `rgba(${rc},${gc},${bc},${a*.7})`; cx.fill();
                }
                acc = se;
            }

            // glowing head dot
            if (head < tot) {
                let acc2 = 0;
                for (let i = 1; i < t.segs.length; i++) {
                    const A = t.segs[i-1], B = t.segs[i];
                    const sl = segLen(A, B);
                    if (acc2 + sl >= head) {
                        const tt = (head - acc2) / sl;
                        const hx = A.x + (B.x-A.x)*tt;
                        const hy = (A.y + (B.y-A.y)*tt) - scrollPY;
                        const [rc,gc,bc] = t.col;
                        // outer glow
                        const grd = cx.createRadialGradient(hx,hy,0,hx,hy,12);
                        grd.addColorStop(0, `rgba(${rc},${gc},${bc},.4)`);
                        grd.addColorStop(1, `rgba(${rc},${gc},${bc},0)`);
                        cx.beginPath(); cx.arc(hx,hy,12,0,PI2);
                        cx.fillStyle = grd; cx.fill();
                        // core dot
                        cx.beginPath(); cx.arc(hx,hy,2.2,0,PI2);
                        cx.fillStyle = `rgba(${rc},${gc},${bc},.95)`; cx.fill();
                        break;
                    }
                    acc2 += sl;
                }
            }
        }

        for (let i = 0; i < 6; i++) spawn(true);
        resize();

        let spawnTimer = 0;
        function draw(ts) {
            cx.clearRect(0, 0, W, H);
            spawnTimer++;
            if (spawnTimer % 90 === 0) spawn();
            const py = scrollY * .02;
            traces = traces.filter(t => t.prog < 1.5);
            traces.forEach(t => { t.prog += t.spd; drawTrace(t, py); });
        }

        window.addEventListener('resize', resize, { passive: true });
        return draw;
    }

    /* ================================================================
       MASTER LOOP — single rAF, all layers share one frame
    ================================================================ */
    function initAurora_() { initAurora(); }  // CSS only, no draw fn

    const drawNeural  = initNeural();
    const drawHex     = initHex();
    const drawCircuit = initCircuit();
    initAurora_();

    function onResize() {
        W = innerWidth; H = innerHeight;
        // canvas resize handled inside each layer
    }

    let frameCount = 0;
    function loop(ts) {
        frameCount++;
        drawNeural(ts);
        // hex and circuit are cheaper — run every frame
        drawHex(ts);
        drawCircuit(ts);
        raf = requestAnimationFrame(loop);
    }

    raf = requestAnimationFrame(loop);

    // pause when tab is hidden — saves CPU
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) { cancelAnimationFrame(raf); }
        else { raf = requestAnimationFrame(loop); }
    });

})();
