/* Sentaya AI: benchmark pages
   Muted, looping comparison videos load their first frame and play while on screen,
   so no panel sits empty. A video the user pauses stays paused. Reduced motion: no autoplay. */
(function () {
    'use strict';
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var videos = Array.prototype.slice.call(document.querySelectorAll('video[muted][loop], video[loop][muted]'));

    videos.forEach(function (v) {
        if (v.getAttribute('preload') === 'none') v.setAttribute('preload', 'metadata');
        var userPaused = false, auto = false, inView = false;

        function tryPlay() {
            if (reduceMotion || userPaused || !inView || v.hidden || !v.currentSrc && !v.src) return;
            v.play().catch(function () {});
        }
        v.addEventListener('pause', function () { if (!auto) userPaused = true; auto = false; });
        v.addEventListener('play', function () { userPaused = false; });
        /* Pages swap the src when you change scene; start the new clip if it is on screen */
        v.addEventListener('loadeddata', tryPlay);

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                inView = entries[0].isIntersecting;
                if (inView) tryPlay();
                else if (!v.paused) { auto = true; v.pause(); }
            }, { threshold: 0.3 }).observe(v);
        }
        /* A src set before this script ran with preload="none" never loaded: load it now */
        if ((v.currentSrc || v.src) && v.readyState === 0) v.load();
    });
})();
