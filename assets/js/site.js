/* Sentaya AI: homepage behaviour
   Nav background on scroll, mobile menu, active section link, reveal on scroll. */
(function () {
    'use strict';

    var nav = document.getElementById('nav');
    var toggle = document.getElementById('navToggle');
    var menu = document.getElementById('menu');
    var mobileMenu = window.matchMedia('(max-width: 1080px)');

    /* Nav: solid once the page leaves the hero */
    function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 24); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    /* Mobile menu */
    function setMenu(open) {
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.style.overflow = open ? 'hidden' : '';
    }
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    mobileMenu.addEventListener('change', function (e) { if (!e.matches) setMenu(false); });

    /* Hero video: pause control, reduced motion, and no decoding while off screen */
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var heroVideo = document.getElementById('heroVideo');
    var heroToggle = document.getElementById('heroToggle');
    if (heroVideo && heroToggle) {
        var heroPausedByUser = reduceMotion.matches;
        var label = heroToggle.querySelector('.hero-toggle-text');
        var setHeroState = function (paused) {
            heroToggle.setAttribute('aria-pressed', String(paused));
            heroToggle.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
            label.textContent = paused ? 'Play' : 'Pause';
        };
        if (heroPausedByUser) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }
        setHeroState(heroPausedByUser);
        heroToggle.addEventListener('click', function () {
            heroPausedByUser = !heroPausedByUser;
            if (heroPausedByUser) heroVideo.pause(); else heroVideo.play().catch(function () {});
            setHeroState(heroPausedByUser);
        });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                var visible = entries[0].isIntersecting;
                if (!visible) heroVideo.pause();
                else if (!heroPausedByUser) heroVideo.play().catch(function () {});
            }).observe(heroVideo);
        }
    }

    /* Muted demo videos play while on screen, unless the user paused them */
    document.querySelectorAll('video[data-autoplay]').forEach(function (v) {
        if (reduceMotion.matches || !('IntersectionObserver' in window)) return;
        var userPaused = false, auto = false;
        v.addEventListener('pause', function () { if (!auto) userPaused = true; auto = false; });
        v.addEventListener('play', function () { userPaused = false; });
        new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) { if (!userPaused) v.play().catch(function () {}); }
            else if (!v.paused) { auto = true; v.pause(); }
        }, { threshold: 0.35 }).observe(v);
    });

    /* Active section in the nav */
    var links = Array.prototype.slice.call(menu.querySelectorAll('a[href^="#"]'));
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var sections = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);

    if ('IntersectionObserver' in window) {
        var current = null;
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                if (current) current.removeAttribute('aria-current');
                current = byId[entry.target.id];
                if (current) current.setAttribute('aria-current', 'location');
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(function (s) { spy.observe(s); });

        /* Reveal on scroll */
        var reveal = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                reveal.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
        document.querySelectorAll('[data-reveal]').forEach(function (el) { reveal.observe(el); });
    } else {
        document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-visible'); });
    }
})();
