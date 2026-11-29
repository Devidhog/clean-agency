// public/js/ui.js — presentation-only helpers (no business logic)
(function () {
    const nav = document.getElementById('nav');

    // Header: transparent over the hero, solid after scrolling
    function onScroll() {
        if (!nav) return;
        nav.classList.toggle('scrolled', window.scrollY > 40);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Lock page scroll while the mobile menu is open
    const menu = document.getElementById('mobileMenu');
    if (menu) {
        new MutationObserver(() => {
            document.body.classList.toggle('menu-open', menu.classList.contains('visible'));
        }).observe(menu, { attributes: true, attributeFilter: ['class'] });
    }

    // Reveal-on-scroll
    function observeReveals(root) {
        const items = (root || document).querySelectorAll('.reveal:not(.in), .why-media:not(.in)');
        if (!('IntersectionObserver' in window)) {
            items.forEach(el => el.classList.add('in'));
            return;
        }
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
        items.forEach(el => io.observe(el));
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => observeReveals());
    } else {
        observeReveals();
    }

    // Scroll progress bar
    const progress = document.getElementById('progress');
    let ticking = false;
    function onFrame() {
        ticking = false;
        if (progress) {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
        }
        updateStatement();
    }
    window.addEventListener('scroll', () => {
        if (!ticking) { ticking = true; requestAnimationFrame(onFrame); }
    }, { passive: true });

    // Statement: split into words, light them up while scrolling
    const statement = document.getElementById('statementText');
    let words = [];
    function splitStatement() {
        if (!statement || statement.querySelector('.w')) return;
        const text = statement.textContent.trim();
        const parts = text.split(/\s+/);
        const accentFrom = Math.max(0, parts.length - 4); // last words in brass italic
        statement.innerHTML = parts.map((w, i) =>
            '<span class="w' + (i >= accentFrom ? ' acc' : '') + '">' + w + '</span>'
        ).join(' ');
        words = Array.from(statement.querySelectorAll('.w'));
        updateStatement();
    }
    function updateStatement() {
        if (!statement || !words.length) return;
        const r = statement.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
        const lit = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
    }
    if (statement) {
        // applyLang() replaces textContent on language switch → re-split
        new MutationObserver(() => {
            if (!statement.querySelector('.w')) splitStatement();
        }).observe(statement, { childList: true });
        splitStatement();
    }

    // Magnetic primary buttons (desktop only)
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
        document.querySelectorAll('.magnetic').forEach(el => {
            el.addEventListener('mousemove', e => {
                const r = el.getBoundingClientRect();
                const x = (e.clientX - r.left - r.width / 2) * 0.25;
                const y = (e.clientY - r.top - r.height / 2) * 0.35;
                el.style.translate = x + 'px ' + y + 'px';
            });
            el.addEventListener('mouseleave', () => { el.style.translate = '0 0'; });
        });
    }

    // Mobile: floating "Book" button on the landing page (after the hero, hidden near the final CTA)
    const mcta = document.getElementById('mcta');
    const hero = document.querySelector('.hero');
    const endZone = document.querySelector('.cta-band');
    function updateMcta() {
        if (!mcta || !hero) return;
        const pastHero = hero.getBoundingClientRect().bottom < 80;
        const nearEnd = endZone && endZone.getBoundingClientRect().top < window.innerHeight;
        mcta.classList.toggle('show', pastHero && !nearEnd && !document.body.classList.contains('menu-open'));
    }

    // Mobile: sticky total on the booking page
    const mbar = document.getElementById('mbar');
    const summary = document.getElementById('priceSummary');
    const mbarTotal = document.getElementById('mbarTotal');
    function syncTotal() {
        if (!summary || !mbarTotal) return;
        const t = summary.querySelector('.price-line.total span:last-child');
        if (t) mbarTotal.textContent = t.textContent.trim();
    }
    function updateMbar() {
        if (!mbar || !summary) return;
        const form = document.getElementById('bookForm');
        const success = document.getElementById('successScreen');
        const formTop = form ? form.getBoundingClientRect().top : 0;
        const sumTop = summary.getBoundingClientRect().top;
        const show = formTop < window.innerHeight * 0.5
            && sumTop > window.innerHeight - 40
            && !(success && success.classList.contains('visible'));
        mbar.classList.toggle('show', show);
    }
    if (summary) {
        new MutationObserver(syncTotal).observe(summary, { childList: true, subtree: true, characterData: true });
        syncTotal();
        const btn = document.getElementById('mbarBtn');
        if (btn) btn.addEventListener('click', () => summary.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    }
    window.addEventListener('scroll', () => { updateMcta(); updateMbar(); }, { passive: true });
    window.addEventListener('resize', () => { updateMcta(); updateMbar(); });
    updateMcta(); updateMbar();

    // Only one FAQ item open at a time
    document.querySelectorAll('.faq-list details').forEach(d => {
        d.addEventListener('toggle', () => {
            if (!d.open) return;
            document.querySelectorAll('.faq-list details[open]').forEach(o => { if (o !== d) o.open = false; });
        });
    });
})();
