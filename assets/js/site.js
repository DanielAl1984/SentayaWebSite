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

/* Evaluation request form: validation on blur and submit, then a confirmation.
   Posts JSON to data-endpoint (FormSubmit). If that fails, offers an email fallback. */
(function () {
    'use strict';
    var form = document.getElementById('evalForm');
    if (!form) return;
    var status = document.getElementById('evalStatus');
    var button = form.querySelector('button[type="submit"]');
    var inbox = 'daniel@sentaya.ai';
    var freeMail = /@(gmail|googlemail|yahoo|hotmail|outlook|live|icloud|me|aol|proton|protonmail|gmx|mail|yandex)\.[a-z.]+$/i;

    var rules = {
        name: function (v) { return v ? '' : 'Enter your name.'; },
        email: function (v) {
            if (!v) return 'Enter your work email.';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter an email address like name@company.com.';
            if (freeMail.test(v)) return 'Use your work email, not a personal address.';
            return '';
        },
        company: function (v) { return v ? '' : 'Enter your company or organization.'; },
        application: function (v) { return v ? '' : 'Choose the application closest to yours.'; },
        message: function (v) { return v.length > 1000 ? 'Keep the message under 1,000 characters.' : ''; }
    };

    function check(field) {
        var rule = rules[field.name];
        if (!rule) return true;
        var msg = rule(field.value.trim());
        var err = document.getElementById(field.id + '-err');
        field.setAttribute('aria-invalid', msg ? 'true' : 'false');
        err.textContent = msg;
        err.hidden = !msg;
        return !msg;
    }

    Array.prototype.forEach.call(form.elements, function (f) {
        if (!rules[f.name]) return;
        f.addEventListener('blur', function () { if (f.value.trim() || f.getAttribute('aria-invalid')) check(f); });
        f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') check(f); });
        f.addEventListener('change', function () { if (f.tagName === 'SELECT') check(f); });
    });

    function show(kind, title, lines) {
        status.className = 'form-status is-' + kind;
        status.innerHTML = '';
        var h = document.createElement('h3'); h.textContent = title; status.appendChild(h);
        lines.forEach(function (line) {
            var p = document.createElement('p'); p.textContent = line.text;
            if (line.href) { var a = document.createElement('a'); a.href = line.href; a.textContent = line.link; p.appendChild(document.createTextNode(' ')); p.appendChild(a); }
            status.appendChild(p);
        });
        status.hidden = false;
        status.focus();
    }
    function sent(data) {
        form.classList.add('is-sent');
        show('success', 'Thank you. Your request has been sent.', [
            { text: 'We will reply to ' + data.email + ' about ' + (/^Investor/.test(data.application) ? 'the investor deck.' : 'an evaluation for ' + data.company + '.') }
        ]);
    }

    /* Back from a normal Web3Forms submit */
    if (/[?&]sent=1/.test(location.search)) {
        form.classList.add('is-sent');
        show('success', 'Thank you. Your request has been sent.', [{ text: 'We will reply by email shortly.' }]);
        if (history.replaceState) history.replaceState(null, '', location.pathname + '#evaluate');
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var first = null;
        Array.prototype.forEach.call(form.elements, function (f) { if (rules[f.name] && !check(f) && !first) first = f; });
        if (first) { first.focus(); return; }

        var data = {};
        Array.prototype.forEach.call(form.elements, function (f) { if (rules[f.name]) data[f.name] = f.value.trim(); });
        var honey = form.querySelector('[name="_honey"]');
        if (honey && honey.value) { sent(data); return; }

        var subject = /^Investor/.test(data.application) ? 'Investor deck request: ' + data.company : 'Evaluation request: ' + data.company + ' (' + data.application + ')';
        var mailto = 'mailto:' + inbox + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(
            'Name: ' + data.name + '\nWork email: ' + data.email + '\nCompany: ' + data.company + '\nApplication: ' + data.application + (data.message ? '\n\n' + data.message : ''));
        var payload = {
            name: data.name, email: data.email, company: data.company, application: data.application, message: data.message,
            _subject: subject, _replyto: data.email, _template: 'table', _captcha: 'false'
        };

        button.disabled = true;
        button.textContent = 'Sending…';
        status.hidden = true;

        /* Web3Forms when the form carries an access key, FormSubmit otherwise.
           Sent as form fields (no CORS preflight) and abandoned after 15 s. */
        var key = form.getAttribute('data-access-key');
        var endpoint = key ? 'https://api.web3forms.com/submit' : form.getAttribute('data-endpoint');
        var body = new FormData();
        Object.keys(payload).forEach(function (k) { if (payload[k] != null && payload[k] !== '') body.append(k, payload[k]); });
        if (key) { body.append('access_key', key); body.append('from_name', 'sentaya.ai website'); body.append('replyto', data.email); }
        var ctrl = 'AbortController' in window ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
        fetch(endpoint, { method: 'POST', headers: { 'Accept': 'application/json' }, body: body, signal: ctrl ? ctrl.signal : undefined })
            .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.success === false || j.success === 'false') throw new Error(j.message || 'HTTP ' + r.status); }); })
            .then(function () { sent(data); })
            .catch(function () {
                /* Background send failed: do a normal page submit to Web3Forms (no CORS involved),
                   which returns the visitor to ?sent=1. Without a key, offer the email instead. */
                if (key && !form.getAttribute('data-native-tried')) {
                    form.setAttribute('data-native-tried', '1');
                    var subj = form.querySelector('input[name="subject"]'); if (subj) subj.value = subject;
                    HTMLFormElement.prototype.submit.call(form);
                    return;
                }
                show('error', 'Your request was not sent.', [
                    { text: 'Our form service did not answer. Your request is ready to send by email:', href: mailto, link: 'Email ' + inbox }
                ]);
            })
            .then(function () { clearTimeout(timer); button.disabled = false; button.textContent = 'Request evaluation'; });
    });
})();

/* Applications: tap or click a system to pin its use-case panel; hover and keyboard focus open it via CSS */
(function () {
    var items = document.querySelectorAll('.system');
    /* (in-flow panels: see site.css 'In-flow hover') */
    if (!items.length) return;
    function closeAll(except) {
        items.forEach(function (li) {
            if (li === except) return;
            li.classList.remove('is-open');
            li.querySelector('.system-btn').setAttribute('aria-expanded', 'false');
        });
    }
    items.forEach(function (li) {
        var btn = li.querySelector('.system-btn');
        btn.addEventListener('click', function () {
            var open = !li.classList.contains('is-open');
            closeAll(li);
            li.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', String(open));
        });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.system')) closeAll(null); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
})();

/* How it works: tap or click a week card to pin it open; hover and keyboard focus open it via CSS */
(function () {
    var items = document.querySelectorAll('.pstep');
    if (!items.length) return;
    function closeAll(except) {
        items.forEach(function (li) {
            if (li === except) return;
            li.classList.remove('is-open');
            li.querySelector('.pstep-btn').setAttribute('aria-expanded', 'false');
        });
    }
    items.forEach(function (li) {
        var btn = li.querySelector('.pstep-btn');
        btn.addEventListener('click', function () {
            var open = !li.classList.contains('is-open');
            closeAll(li);
            li.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', String(open));
        });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.pstep')) closeAll(null); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
})();
