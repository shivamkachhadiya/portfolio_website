/* ======================================================
   SHIVAMSYS.IN — main.js v8.0
   ====================================================== */

/* ── 1. PRELOADER ─────────────────────────────────────── */
window.addEventListener('load', () => {
    const el = document.getElementById('preloader');
    if (!el) return;
    setTimeout(() => {
        el.style.transition = 'opacity .5s ease';
        el.style.opacity = '0';
        setTimeout(() => { el.style.display = 'none'; }, 500);
    }, 1800);
});

document.addEventListener('DOMContentLoaded', () => {

/* ── 2. NAV SCROLL STATE ──────────────────────────────── */
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ── 3. MOBILE NAV TOGGLE ─────────────────────────────── */
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');
if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            navLinks.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });
    document.addEventListener('click', e => {
        if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
            navLinks.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

/* ── 4. ACTIVE NAV ON SCROLL ──────────────────────────── */
const sections   = document.querySelectorAll('section[id], footer[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

const activateNav = (id) => {
    navAnchors.forEach(a => { a.classList.remove('active'); a.removeAttribute('aria-current'); });
    const match = document.querySelector(`.nav-links a[href="#${id}"]`);
    if (match) { match.classList.add('active'); match.setAttribute('aria-current', 'page'); }
};

const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) activateNav(entry.target.id); });
}, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
sections.forEach(s => sectionObs.observe(s));

/* ── 5. SCROLL REVEAL — bidirectional ─────────────────── */
// Elements animate in when entering, reset when leaving so
// they re-animate on next entry (scroll up then down again).
const STAGGER_KIDS = '.skill-card,.bio-card,.metric-card,.edu-list li,.philosophy-card,.sys-card,.github-stat-card,.perf-stat,.stack-category,.role-card';
const REVEAL_SELS  = '.projects-grid,.about-grid-3,.metrics-grid,.education-box,.section-title,.philosophy-grid,.systems-grid,.perf-stat-group,.flagship-grid,.github-dashboard,.lc-section-inner,.stack-categories,.project-case,.stagger-children,.eng-badges,.lc-topics,.section-divider,.section-label,.rolefit-grid';

const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            const kids = entry.target.querySelectorAll(STAGGER_KIDS);
            kids.forEach((k, i) => {
                k.classList.add('reveal');
                k.style.transitionDelay = `${i * 60}ms`;
                setTimeout(() => k.classList.add('active'), i * 60 + 10);
            });
        } else {
            // reset so element re-animates on next scroll into view
            entry.target.classList.remove('active');
            entry.target.querySelectorAll(STAGGER_KIDS).forEach(k => {
                k.classList.remove('active');
                k.style.transitionDelay = '0ms';
            });
        }
    });
}, { threshold: 0.07, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll(REVEAL_SELS).forEach(el => {
    el.classList.add('reveal');
    revealObs.observe(el);
});

/* ── 6. PERFORMANCE COUNTER ───────────────────────────── */
const counterObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const span = entry.target.querySelector('[data-count]');
        if (!span) return;
        const target   = parseFloat(span.dataset.count);
        const suffix   = span.dataset.suffix || '';
        const duration = parseInt(span.dataset.duration) || 1200;
        const start    = performance.now();
        const isFloat  = String(target).includes('.');
        entry.target.classList.add('count-enter');
        const tick = now => {
            const p    = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - p, 3);
            span.textContent = (isFloat ? (target * ease).toFixed(1) : Math.floor(target * ease)) + suffix;
            if (p < 1) requestAnimationFrame(tick);
            else span.textContent = target + suffix;
        };
        requestAnimationFrame(tick);
        counterObs.unobserve(entry.target);
    });
}, { threshold: 0.3 });
document.querySelectorAll('.perf-stat').forEach(el => counterObs.observe(el));

/* ── 7. CUSTOM CURSOR ─────────────────────────────────── */
const dot  = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
if (dot && ring && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let mX = -200, mY = -200, rX = 0, rY = 0, on = false;
    window.addEventListener('mousemove', e => {
        mX = e.clientX; mY = e.clientY;
        if (!on) { dot.style.opacity = ring.style.opacity = '1'; on = true; }
    }, { passive: true });
    document.addEventListener('mouseleave', () => { dot.style.opacity = ring.style.opacity = '0'; on = false; });
    (function tick() {
        rX += (mX - rX) * 0.15; rY += (mY - rY) * 0.15;
        dot.style.transform  = `translate3d(${mX - 2.5}px,${mY - 2.5}px,0)`;
        ring.style.transform = `translate3d(${rX - 13}px,${rY - 13}px,0)`;
        requestAnimationFrame(tick);
    })();
    document.querySelectorAll('a,button,.skill-card,.bio-card,.project-case,.sys-card,.philosophy-card,.github-stat-card,.role-card').forEach(el => {
        el.addEventListener('mouseenter', () => { ring.style.width = ring.style.height = '44px'; ring.style.borderColor = 'var(--blue)'; });
        el.addEventListener('mouseleave', () => { ring.style.width = ring.style.height = '26px'; ring.style.borderColor = 'rgba(0,255,157,.7)'; });
    });
}

/* ── 8. CARD TILT ─────────────────────────────────────── */
if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('.skill-card,.project-case,.sys-card,.philosophy-card,.bio-card,.github-stat-card,.role-card').forEach(card => {
        card.style.transformStyle = 'preserve-3d';
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width  - 0.5;
            const y = (e.clientY - r.top)  / r.height - 0.5;
            card.style.transform = `translateY(-5px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
}

/* ── 9. HERO PARALLAX ─────────────────────────────────── */
(function () {
    const hero  = document.getElementById('hero');
    const hText = document.getElementById('heroText');
    const hImg  = document.getElementById('heroImage');
    if (!hero || !hText || !hImg) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    let ticking = false;
    const update = () => {
        const p    = Math.min(Math.max(-hero.getBoundingClientRect().top / window.innerHeight, 0), 1);
        const mob  = window.innerWidth < 768;
        const mv   = p * (mob ? 20 : 120);
        const fade = Math.max(0, 1 - p * 1.2);
        hText.style.transform = `translate3d(${mv}px,0,0)`;
        hImg.style.transform  = `translate3d(${-mv * .45}px,0,0)`;
        hText.style.opacity   = hImg.style.opacity = fade;
        if (!mob) { hText.style.filter = hImg.style.filter = `blur(${(p * 4).toFixed(1)}px)`; }
        ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
})();

/* ── 10. CONTACT FORM ─────────────────────────────────── */
const form   = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const btn    = document.getElementById('submit-btn');
if (form && status && btn) {
    form.addEventListener('submit', async e => {
        e.preventDefault();
        btn.textContent = 'Sending...'; btn.disabled = true;
        try {
            const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
            status.style.display = 'block';
            if (res.ok) { status.textContent = '> MESSAGE_SENT: OK'; status.style.color = 'var(--accent)'; form.reset(); }
            else        { status.textContent = '> ERROR: Please email directly.'; status.style.color = '#f87171'; }
        } catch { status.style.display = 'block'; status.textContent = '> ERROR: Network issue.'; status.style.color = '#f87171'; }
        btn.textContent = 'Send →'; btn.disabled = false;
    });
}

/* ── 11. SMOOTH ANCHOR SCROLL ─────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const id = a.getAttribute('href').slice(1);
        if (!id) return;
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 64, behavior: 'smooth' });
    });
});

/* ── 12. SECTION TITLE ANIM-READY CLASS ──────────────── */
document.querySelectorAll('.section-title').forEach(el => el.classList.add('anim-ready'));

}); // end DOMContentLoaded
