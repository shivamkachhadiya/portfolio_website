/* ================================================================
   SHIVAMSYS.IN — main.js v9.0
   Scroll-driven cinematic reveals. Every element type has its
   own entrance. Bidirectional — resets on scroll-out so it
   re-animates every time. Premium, not a toy.
================================================================ */

/* ── 1. PRELOADER ─────────────────────────────────────────── */
window.addEventListener('load', () => {
    const el = document.getElementById('preloader');
    if (!el) return;
    setTimeout(() => {
        el.style.transition = 'opacity .55s ease';
        el.style.opacity    = '0';
        setTimeout(() => { el.style.display = 'none'; }, 560);
    }, 1600);
});

document.addEventListener('DOMContentLoaded', () => {

/* ── 2. NAV SCROLL STATE ──────────────────────────────────── */
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

/* ── 3. MOBILE NAV TOGGLE ─────────────────────────────────── */
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');
if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach(a =>
        a.addEventListener('click', () => {
            navLinks.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
        })
    );
    document.addEventListener('click', e => {
        if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
            navLinks.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

/* ── 4. ACTIVE NAV HIGHLIGHT ──────────────────────────────── */
const sections   = document.querySelectorAll('section[id], footer[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

const activateNav = id => {
    navAnchors.forEach(a => { a.classList.remove('active'); a.removeAttribute('aria-current'); });
    const hit = document.querySelector(`.nav-links a[href="#${id}"]`);
    if (hit) { hit.classList.add('active'); hit.setAttribute('aria-current', 'page'); }
};

new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) activateNav(e.target.id); });
}, { rootMargin: '-38% 0px -57% 0px', threshold: 0 }).observe
    ? sections.forEach(s =>
        new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) activateNav(e.target.id); });
        }, { rootMargin: '-38% 0px -57% 0px', threshold: 0 }).observe(s)
      )
    : null;

/* ================================================================
   5. SCROLL REVEAL SYSTEM
   Each element gets a data-anim attribute that maps to a CSS
   animation class. JS only adds/removes; CSS does the motion.
   Bidirectional: removing .is-visible resets the animation.
================================================================ */

/*  Animation types — maps to CSS classes in animations.css  */
const ANIM = {
    'fade-up':       'anim--fade-up',
    'fade-left':     'anim--fade-left',
    'fade-right':    'anim--fade-right',
    'scale-in':      'anim--scale-in',
    'clip-up':       'anim--clip-up',
    'line-in':       'anim--line-in',
};

/*  Tag every scroll target with its animation type  */
function tagElements() {
    /* Section labels — slide in from left */
    document.querySelectorAll('.section-label')
        .forEach(el => el.dataset.anim = 'fade-left');

    /* Section titles — slide from left, slightly delayed after label */
    document.querySelectorAll('.section-title')
        .forEach(el => { el.dataset.anim = 'fade-left'; el.dataset.delay = 60; el.classList.add('anim-ready'); });

    /* Dividers — line draws in */
    document.querySelectorAll('.section-divider')
        .forEach(el => el.dataset.anim = 'line-in');

    /* Bio cards — staggered fade-up */
    document.querySelectorAll('.bio-card')
        .forEach((el, i) => { el.dataset.anim = 'fade-up'; el.dataset.delay = i * 80; });

    /* Role cards — staggered fade-up */
    document.querySelectorAll('.role-card')
        .forEach((el, i) => { el.dataset.anim = 'fade-up'; el.dataset.delay = i * 70; });

    /* Perf stats — scale in staggered */
    document.querySelectorAll('.perf-stat')
        .forEach((el, i) => { el.dataset.anim = 'scale-in'; el.dataset.delay = i * 90; });

    /* Project cases — fade-up staggered */
    document.querySelectorAll('.project-case')
        .forEach((el, i) => { el.dataset.anim = 'fade-up'; el.dataset.delay = i * 100; });

    /* individual eng-badges — scale-in stagger within each container */
    document.querySelectorAll('.eng-badges').forEach(container => {
        container.querySelectorAll('.eng-badge').forEach((el, i) => {
            el.dataset.anim = 'scale-in';
            el.dataset.delay = i * 35;
        });
    });

    /* Stack categories */
    document.querySelectorAll('.stack-category')
        .forEach((el, i) => { el.dataset.anim = 'fade-up'; el.dataset.delay = i * 60; });

    /* Education box */
    document.querySelectorAll('.education-box')
        .forEach((el, i) => { el.dataset.anim = 'fade-up'; el.dataset.delay = i * 80; });

    /* edu list items */
    document.querySelectorAll('.edu-list li')
        .forEach((el, i) => { el.dataset.anim = 'fade-left'; el.dataset.delay = i * 60; });

    /* GitHub stat cards */
    document.querySelectorAll('.github-stat-card')
        .forEach((el, i) => { el.dataset.anim = 'scale-in'; el.dataset.delay = i * 80; });

    /* LeetCode topics */
    document.querySelectorAll('.lc-topic')
        .forEach((el, i) => { el.dataset.anim = 'scale-in'; el.dataset.delay = i * 25; });

    /* section subtitle */
    document.querySelectorAll('.section-subtitle')
        .forEach(el => { el.dataset.anim = 'fade-up'; el.dataset.delay = 120; });
}

tagElements();

/*  Stamp initial hidden state  */
document.querySelectorAll('[data-anim]').forEach(el => {
    el.classList.add('scroll-hidden');
    if (el.dataset.delay) el.style.setProperty('--anim-delay', el.dataset.delay + 'ms');
});

/*  Single observer — fires on enter AND leave  */
const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.remove('scroll-hidden');
            entry.target.classList.add('scroll-visible', ANIM[entry.target.dataset.anim] || 'anim--fade-up');
        } else {
            /* reset: strip visible state, re-hide */
            const animClass = ANIM[entry.target.dataset.anim] || 'anim--fade-up';
            entry.target.classList.remove('scroll-visible', animClass);
            entry.target.classList.add('scroll-hidden');
        }
    });
}, {
    threshold: 0.05,
    rootMargin: '0px 0px -20px 0px',
});

document.querySelectorAll('[data-anim]').forEach(el => revealObs.observe(el));

/* ── 6. PERFORMANCE COUNTERS ──────────────────────────────── */
const counterObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const span = entry.target.querySelector('[data-count]');
        if (!span || span._counted) return;
        span._counted = true;
        const target   = parseFloat(span.dataset.count);
        const suffix   = span.dataset.suffix  || '';
        const duration = parseInt(span.dataset.duration) || 1100;
        const isFloat  = String(target).includes('.');
        const start    = performance.now();
        const tick = now => {
            const p = Math.min((now - start) / duration, 1);
            const e = 1 - Math.pow(1 - p, 3);   /* ease-out-cubic */
            span.textContent = (isFloat ? (target * e).toFixed(1) : Math.floor(target * e)) + suffix;
            if (p < 1) requestAnimationFrame(tick);
            else span.textContent = target + suffix;
        };
        requestAnimationFrame(tick);
    });
}, { threshold: 0.4 });

document.querySelectorAll('.perf-stat').forEach(el => counterObs.observe(el));

/* ── 7. HERO PARALLAX ─────────────────────────────────────── */
(function () {
    const hero  = document.getElementById('hero');
    const hText = document.getElementById('heroText');
    const hImg  = document.getElementById('heroImage');
    if (!hero || !hText || !hImg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;
    const update = () => {
        const progress = Math.min(Math.max(-hero.getBoundingClientRect().top / window.innerHeight, 0), 1);
        const mob = window.innerWidth < 768;
        if (mob) { ticking = false; return; }
        const shift = progress * 80;
        const fade  = Math.max(0, 1 - progress * 1.3);
        hText.style.transform = `translate3d(${shift * .6}px, ${-shift * .2}px, 0)`;
        hImg.style.transform  = `translate3d(${-shift * .3}px, 0, 0)`;
        hText.style.opacity   = hImg.style.opacity = fade;
        ticking = false;
    };
    window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
})();

/* ── 8. CONTACT FORM ──────────────────────────────────────── */
const form   = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const btn    = document.getElementById('submit-btn');
if (form && status && btn) {
    form.addEventListener('submit', async e => {
        e.preventDefault();
        btn.textContent = 'Sending…'; btn.disabled = true;
        try {
            const res = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' },
            });
            status.style.display = 'block';
            if (res.ok) {
                status.textContent = '> MESSAGE_SENT: OK';
                status.style.color = 'var(--accent)';
                form.reset();
            } else {
                status.textContent = '> ERROR: Please email directly.';
                status.style.color = '#f87171';
            }
        } catch {
            status.style.display = 'block';
            status.textContent = '> ERROR: Network issue.';
            status.style.color = '#f87171';
        }
        btn.textContent = 'Send →'; btn.disabled = false;
    });
}

/* ── 9. SMOOTH ANCHOR SCROLL ──────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const id = a.getAttribute('href').slice(1);
        if (!id) return;
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        window.scrollTo({
            top: target.getBoundingClientRect().top + window.scrollY - 60,
            behavior: 'smooth',
        });
    });
});

}); // end DOMContentLoaded
