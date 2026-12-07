/* ==========================================================================
   Balaganesh V — Smooth Scroll & Reference Motion Controller
   ========================================================================== */
(function () {
    'use strict';

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
    if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);

    const renderIcons = () => {
        if (window.lucide && typeof lucide.createIcons === 'function') {
            lucide.createIcons();
        }
    };
    renderIcons();

    // ============================================================
    // Mobile Menu Toggle (Three-Line Icon)
    // ============================================================
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    const setMenuIcon = (name) => {
        const icon = document.getElementById('menu-icon');
        if (icon) icon.setAttribute('data-lucide', name);
        renderIcons();
    };

    const closeMenu = () => {
        if (!mobileMenu) return;
        mobileMenu.classList.add('hidden');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        setMenuIcon('menu');
    };

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            const isOpen = !mobileMenu.classList.contains('hidden');
            if (isOpen) {
                closeMenu();
            } else {
                mobileMenu.classList.remove('hidden');
                menuBtn.setAttribute('aria-expanded', 'true');
                setMenuIcon('x');
            }
        });
        mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });
    }

    // ============================================================
    // Sticky Navbar & Active Section Highlight
    // ============================================================
    const header = document.getElementById('site-header');
    const sections = Array.from(document.querySelectorAll('main section[data-nav-section]'));
    const navLinks = Array.from(document.querySelectorAll('.nav-cell'));
    const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));

    const updateNav = () => {
        if (header) header.classList.toggle('is-scrolled', window.scrollY > 20);
        const probe = window.scrollY + window.innerHeight * 0.35;
        let current = sections[0] ? sections[0].getAttribute('data-nav-section') : 'home';
        for (const sec of sections) {
            if (sec.getBoundingClientRect().top + window.scrollY <= probe) {
                current = sec.getAttribute('data-nav-section');
            }
        }
        navLinks.forEach((link) => {
            const active = link.getAttribute('href') === '#' + current;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        mobileNavLinks.forEach((link) => {
            const active = link.getAttribute('href') === '#' + current;
            link.classList.toggle('text-lime', active);
            link.classList.toggle('text-silver', !active);
        });
    };
    window.addEventListener('scroll', updateNav, { passive: true });
    updateNav();

    // ============================================================
    // Lenis Smooth Scroll & Anchor Links
    // ============================================================
    let lenis = null;
    if (!prefersReduced && window.Lenis && HAS_GSAP) {
        lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            const id = anchor.getAttribute('href');
            if (!id || id.length < 2) return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            const headerOffset = (header ? header.offsetHeight : 72) + 8;
            if (lenis) {
                lenis.scrollTo(target, {
                    offset: -headerOffset,
                    duration: prefersReduced ? 0 : 1.15,
                    easing: (t) => 1 - Math.pow(1 - t, 4)
                });
            } else {
                const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
                window.scrollTo({ top: Math.max(0, top), behavior: prefersReduced ? 'auto' : 'smooth' });
            }
            if (window.history && window.location.hash !== id) {
                window.history.pushState(null, '', id);
            }
        });
    });

    // ============================================================
    // About Me Photo Double-Click Flip (Sports <-> Professional)
    // ============================================================
    const aboutFlipCard = document.getElementById('about-flip-card');
    const aboutFlipTitle = document.getElementById('about-flip-title');
    const aboutFlipBadge = document.getElementById('about-flip-badge');

    const toggleAboutFlip = () => {
        if (!aboutFlipCard) return;
        const flipped = aboutFlipCard.classList.toggle('is-flipped');
        if (aboutFlipTitle) {
            aboutFlipTitle.textContent = flipped ? 'Balaganesh V · AIML Engineer' : 'Jersey #07 · Track & Hockey';
        }
        if (aboutFlipBadge) {
            aboutFlipBadge.textContent = flipped ? 'Professional' : 'Zone 11 Winner';
        }
    };

    if (aboutFlipCard) {
        aboutFlipCard.addEventListener('dblclick', toggleAboutFlip);
        aboutFlipCard.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleAboutFlip();
            }
        });
    }

    // ============================================================
    // Project Details Toggle
    // ============================================================
    document.querySelectorAll('[data-project-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-project-toggle');
            const panel = targetId ? document.getElementById(targetId) : null;
            if (!panel) return;
            const willOpen = panel.classList.contains('hidden');
            panel.classList.toggle('hidden', !willOpen);
            btn.setAttribute('aria-expanded', String(willOpen));
            const label = btn.querySelector('[data-toggle-label]');
            if (label) label.textContent = willOpen ? 'Hide Details' : 'Project Details';
            if (HAS_GSAP) ScrollTrigger.refresh();
        });
    });

    // ============================================================
    // Copy Email Toast
    // ============================================================
    const copyBtn = document.getElementById('copy-email-btn');
    const copyToast = document.getElementById('copy-toast');
    let toastTimer = null;
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.dataset.copy || 'balavijayan03@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                if (copyToast) {
                    copyToast.classList.add('show');
                    clearTimeout(toastTimer);
                    toastTimer = setTimeout(() => copyToast.classList.remove('show'), 2200);
                }
            } catch {
                // Silent fallback
            }
        });
    }

    // ============================================================
    // Contact Form Handler (Web3Forms)
    // ============================================================
    const formStatus = document.getElementById('form-status');
    const contactForm = document.getElementById('contact-form');

    const showFormStatus = (message, isError) => {
        if (!formStatus) return;
        formStatus.textContent = message;
        formStatus.classList.remove('hidden');
        formStatus.style.borderColor = isError ? '#FF6B6B' : '#A8FF1A';
        formStatus.style.background = isError ? 'rgba(255, 107, 107, 0.1)' : 'rgba(168, 255, 26, 0.08)';
        formStatus.style.color = isError ? '#FFB3B3' : '#D6FF80';
    };

    if (contactForm) {
        ['name', 'email', 'message'].forEach((fieldName) => {
            const field = contactForm.elements[fieldName];
            if (field) field.addEventListener('input', () => field.setAttribute('aria-invalid', 'false'));
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const form = e.target;
        const btn = document.getElementById('submit-btn');
        const name = form.elements.name;
        const email = form.elements.email;
        const message = form.elements.message;
        const fields = [name, email, message];

        fields.forEach((field) => field.setAttribute('aria-invalid', 'false'));

        if (!name.value.trim()) {
            name.setAttribute('aria-invalid', 'true');
            showFormStatus('Please enter your name.', true);
            name.focus();
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
            email.setAttribute('aria-invalid', 'true');
            showFormStatus('Please enter a valid email address.', true);
            email.focus();
            return;
        }
        if (!message.value.trim()) {
            message.setAttribute('aria-invalid', 'true');
            showFormStatus('Please enter your message.', true);
            message.focus();
            return;
        }

        const originalHTML = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = 'Sending... <i data-lucide="loader" class="h-4 w-4 animate-spin"></i>';
        renderIcons();

        try {
            const res = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                body: new FormData(form)
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                form.reset();
                showFormStatus('Thanks! Your message has been sent successfully.', false);
            } else {
                showFormStatus('Unable to send message right now. Please try email directly.', true);
            }
        } catch {
            showFormStatus('Network error. Please check your connection and try again.', true);
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalHTML;
            renderIcons();
        }
    }
    window.handleSubmit = handleSubmit;

    // ============================================================
    // Scroll Progress & GSAP Scroll Choreography
    // ============================================================
    if (HAS_GSAP && !prefersReduced) {
        const progressEl = document.getElementById('scroll-progress');
        if (progressEl) {
            ScrollTrigger.create({
                start: 0,
                end: 'max',
                onUpdate: (self) => {
                    progressEl.style.transform = `scaleX(${self.progress})`;
                }
            });
        }

        // Hero entrance
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.fromTo('.hero-badge', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.05)
          .fromTo('.hero-solid-title', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7 }, 0.1)
          .fromTo('.hero-outline-title', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7 }, 0.16)
          .fromTo('.hero-portrait-wrap', { opacity: 0, y: 28, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.85 }, 0.2)
          .fromTo('.hero-left-copy', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55 }, 0.3)
          .fromTo('.hero-right-cta', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55 }, 0.34);

        // Scroll-driven hero parallax ("i want scro")
        gsap.timeline({
            scrollTrigger: {
                trigger: '#home',
                start: 'top top',
                end: 'bottom top',
                scrub: true
            }
        })
            .to('.hero-solid-title', { xPercent: -3, opacity: 0.35, ease: 'none' }, 0)
            .to('.hero-outline-title', { xPercent: 4, opacity: 0.25, ease: 'none' }, 0)
            .to('.hero-portrait-wrap', { y: -26, ease: 'none' }, 0);

        // Scroll reveals
        gsap.utils.toArray('[data-reveal]').forEach((el) => {
            gsap.fromTo(
                el,
                { opacity: 0, y: 24 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.72,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 92%',
                        once: true
                    }
                }
            );
        });

        window.addEventListener('load', () => ScrollTrigger.refresh());
        setTimeout(() => ScrollTrigger.refresh(), 800);
        window.addEventListener('resize', () => ScrollTrigger.refresh());
    }
})();
