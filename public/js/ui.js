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

    // Only one FAQ item open at a time
    document.querySelectorAll('.faq-list details').forEach(d => {
        d.addEventListener('toggle', () => {
            if (!d.open) return;
            document.querySelectorAll('.faq-list details[open]').forEach(o => { if (o !== d) o.open = false; });
        });
    });
})();
