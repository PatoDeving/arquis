/* ========================================
   ZONA STUDIO — Main JavaScript
   ======================================== */

(function () {
  'use strict';

  // ── Loader ──────────────────────────────
  const loader = document.getElementById('loader');
  const loaderAnim = document.getElementById('loaderAnim');

  // Sprite animation: 89 frames in a 10-column x 9-row grid (240x135 per frame)
  if (loaderAnim) {
    const COLS = 10, ROWS = 9, TOTAL = 89;
    const FW = 240, FH = 135;
    const FPS = 30;
    let frame = 0;
    const spriteInterval = setInterval(() => {
      const col = frame % COLS;
      const row = Math.floor(frame / COLS);
      loaderAnim.style.backgroundPosition = `-${col * FW}px -${row * FH}px`;
      frame++;
      if (frame >= TOTAL) frame = 0; // loop
    }, 1000 / FPS);

    // Stop animation when loader hides
    loader.addEventListener('transitionend', () => {
      clearInterval(spriteInterval);
    });
  }

  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('is-hidden'), 2500);
    });
    // Fallback: hide loader after 5s no matter what
    setTimeout(() => loader.classList.add('is-hidden'), 5000);
  }

  // ── Header scroll ──────────────────────
  const header = document.getElementById('header');
  let lastScroll = 0;

  function onScroll() {
    const y = window.scrollY;
    if (header && !header.classList.contains('header--solid')) {
      header.classList.toggle('header--scrolled', y > 50);
    }
    // Fade scroll indicator near bottom of page
    if (scrollIndicator) {
      const nearBottom = (window.innerHeight + y) >= (document.body.scrollHeight - 300);
      scrollIndicator.classList.toggle('is-faded', nearBottom);
    }
    lastScroll = y;
  }

  const scrollIndicator = document.getElementById('scrollIndicator');

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── Mobile menu ────────────────────────
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('is-active');
      mobileNav.classList.toggle('is-open');
      document.body.style.overflow = mobileNav.classList.contains('is-open') ? 'hidden' : '';
    });

    // Close on link click
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('is-active');
        mobileNav.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  // ── Scroll reveal ──────────────────────
  const reveals = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback: show everything
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  // ── Counter animation ──────────────────
  const counters = document.querySelectorAll('[data-count]');

  if (counters.length && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(el => counterObserver.observe(el));
  }

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 2500;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * ease);

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // ── Project filters ────────────────────
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card[data-category]');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active button
      filterBtns.forEach(b => b.classList.remove('filter-btn--active'));
      btn.classList.add('filter-btn--active');

      // Filter cards
      projectCards.forEach(card => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // ── Lightbox ───────────────────────────
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxInfo = document.getElementById('lightboxInfo');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let lightboxItems = [];
  let lightboxIndex = 0;

  // Collect project cards on the projects page
  if (lightbox) {
    const cards = document.querySelectorAll('.projects-masonry .project-card');

    cards.forEach((card, i) => {
      const img = card.querySelector('.project-card__img');
      const title = card.querySelector('.project-card__title');
      const location = card.querySelector('.project-card__location');

      lightboxItems.push({
        src: img ? img.src.replace('w=800', 'w=1400') : '',
        title: title ? title.textContent : '',
        desc: location ? location.textContent : '',
      });

      card.addEventListener('click', (e) => {
        e.preventDefault();
        openLightbox(i);
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
    }

    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => navigateLightbox(1));
    }

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    });
  }

  function openLightbox(index) {
    lightboxIndex = index;
    updateLightbox();
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function navigateLightbox(dir) {
    lightboxIndex = (lightboxIndex + dir + lightboxItems.length) % lightboxItems.length;
    updateLightbox();
  }

  function updateLightbox() {
    const item = lightboxItems[lightboxIndex];
    if (!item) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;

    const titleEl = lightboxInfo.querySelector('.lightbox__title');
    const descEl = lightboxInfo.querySelector('.lightbox__desc');
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
  }

  // ── Contact form ───────────────────────
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // Simulate submission
      contactForm.style.display = 'none';
      formSuccess.classList.add('is-visible');
    });
  }

  // ── Smooth anchor links ────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── Image lazy load with fade ──────────
  if ('IntersectionObserver' in window) {
    const imgObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
            }
            img.style.opacity = '1';
            imgObserver.unobserve(img);
          }
        });
      },
      { rootMargin: '100px' }
    );

    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
      img.style.opacity = '0';
      img.style.transition = 'opacity 1.2s ease';
      if (img.complete) {
        img.style.opacity = '1';
      } else {
        img.addEventListener('load', () => {
          img.style.opacity = '1';
        });
        imgObserver.observe(img);
      }
    });
  }

})();
