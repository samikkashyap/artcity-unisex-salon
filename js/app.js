/* ============================================================
   ARTCITY UNISEX SALON — Interactive Motion & UI Controller
   ============================================================ */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* -------------------- 1. PRELOADER -------------------- */
  const preloader = document.getElementById('preloader');
  const finishPreloader = () => {
    if (preloader && !preloader.classList.contains('done')) {
      preloader.classList.add('done');
      document.body.classList.remove('no-scroll');
      triggerVisibleOnSlide(document.querySelector('#intro'));
    }
  };

  if (preloader && !prefersReduced) {
    document.body.classList.add('no-scroll');
    window.addEventListener('load', () => setTimeout(finishPreloader, 750));
    setTimeout(finishPreloader, 1800); // safety fallback
  } else if (preloader) {
    preloader.classList.add('done');
  }

  /* -------------------- 2. SPARKLE PARTICLES -------------------- */
  if (!prefersReduced) {
    document.querySelectorAll('.has-sparkles').forEach((section) => {
      const layer = document.createElement('div');
      layer.className = 'sparkle-layer';
      layer.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 16; i++) {
        const s = document.createElement('span');
        s.className = 'sparkle';
        s.textContent = i % 3 === 0 ? '✦' : '✧';
        s.style.left = `${(Math.random() * 94 + 3).toFixed(1)}%`;
        s.style.top = `${(Math.random() * 90 + 5).toFixed(1)}%`;
        s.style.fontSize = `${(Math.random() * 10 + 9).toFixed(0)}px`;
        s.style.setProperty('--dur', `${(Math.random() * 4 + 4).toFixed(1)}s`);
        s.style.setProperty('--delay', `${(Math.random() * 4).toFixed(1)}s`);
        layer.appendChild(s);
      }
      section.prepend(layer);
    });
  }

  /* -------------------- 3. STAGGER DELAYS & REVEALS -------------------- */
  document.querySelectorAll('.stagger-group').forEach((group) => {
    Array.from(group.children).forEach((child, idx) => {
      if (!child.style.transitionDelay) {
        child.style.transitionDelay = `${Math.min(idx * 65, 560)}ms`;
      }
    });
  });

  function animateCounters(scope) {
    scope.querySelectorAll('.counter').forEach((el) => {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';
      const target = parseInt(el.dataset.target || '0', 10);
      if (prefersReduced) {
        el.textContent = target;
        return;
      }
      const duration = 1100;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function triggerVisibleOnSlide(slide) {
    if (!slide) return;
    slide.querySelectorAll('.reveal-up, .reveal-fade, .reveal-scale, .reveal-curtain, .line-inner').forEach((el) => {
      el.classList.add('in');
    });
    animateCounters(slide);
  }

  const revealTargets = Array.from(document.querySelectorAll('.reveal-up, .reveal-fade, .reveal-scale, .reveal-curtain, .line-inner'));

  if (!prefersReduced) {
    document.body.classList.add('js-anim');
  }

  const revealInViewport = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealTargets.forEach((el) => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh + 120 && r.bottom > -120) {
        el.classList.add('in');
      }
    });
    document.querySelectorAll('.slide').forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top < vh + 80 && r.bottom > -80) {
        animateCounters(s);
      }
    });
  };

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          if (entry.target.classList.contains('slide')) {
            animateCounters(entry.target);
          }
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '120px 0px 120px 0px' }
  );

  revealTargets.forEach((el) => {
    if (prefersReduced) {
      el.classList.add('in');
    } else {
      revealObserver.observe(el);
    }
  });

  document.querySelectorAll('.slide').forEach((s) => revealObserver.observe(s));

  // Safety sweep on scroll, resize, hashchange, and right after load
  window.addEventListener('scroll', revealInViewport, { passive: true });
  window.addEventListener('resize', revealInViewport, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealInViewport, 80));
  window.addEventListener('load', () => {
    revealInViewport();
    setTimeout(revealInViewport, 250);
  });
  revealInViewport();

  /* -------------------- 4. SCROLL PROGRESS + NAV SPY -------------------- */
  const progressBar = document.getElementById('scrollProgress');
  const siteNav = document.getElementById('siteNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const slides = Array.from(document.querySelectorAll('.slide'));

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    if (progressBar) {
      progressBar.style.width = `${(scrollTop / docH) * 100}%`;
    }
    if (siteNav) {
      siteNav.classList.toggle('scrolled', scrollTop > 20);
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.dataset.section === id);
          });
        }
      });
    },
    { threshold: 0.4 }
  );
  slides.forEach((s) => spyObserver.observe(s));

  /* -------------------- 5. SMOOTH PARALLAX -------------------- */
  if (!prefersReduced && !isTouch) {
    const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
    let ticking = false;
    const applyParallax = () => {
      const vh = window.innerHeight;
        parallaxEls.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const speed = parseFloat(el.dataset.parallax || '0.04');
          const offset = (rect.top + rect.height / 2 - vh / 2) * speed;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(applyParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* -------------------- 6. CUSTOM CURSOR + MAGNETIC + TILT -------------------- */
  if (!isTouch && !prefersReduced) {
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    let mx = 0, my = 0, rx = 0, ry = 0;
    let cursorReady = false;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!cursorReady) {
        cursorReady = true;
        rx = mx;
        ry = my;
        document.body.classList.add('has-cursor');
      }
      if (dot) {
        dot.style.left = `${mx}px`;
        dot.style.top = `${my}px`;
      }
    });

    const animateRing = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ring) {
        ring.style.left = `${rx}px`;
        ring.style.top = `${ry}px`;
      }
      requestAnimationFrame(animateRing);
    };
    requestAnimationFrame(animateRing);

    document.querySelectorAll('a, button, .filter-btn, .toc-row').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    document.querySelectorAll('.lightbox-trigger').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-view'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-view'));
    });

    // Magnetic buttons
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    // Subtle 3D Tilt on cards
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Click ripple on buttons
  document.querySelectorAll('.btn-dark, .btn-outline, .nav-cta').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const circle = document.createElement('span');
      circle.className = 'ripple';
      circle.style.width = circle.style.height = `${size}px`;
      circle.style.left = `${e.clientX - rect.left - size / 2}px`;
      circle.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(circle);
      setTimeout(() => circle.remove(), 650);
    });
  });

  /* -------------------- 7. MOBILE DRAWER -------------------- */
  const burger = document.getElementById('menuBurger');
  const drawer = document.getElementById('mobileDrawer');
  const closeDrawer = () => {
    burger?.classList.remove('open');
    drawer?.classList.remove('open');
    burger?.setAttribute('aria-expanded', 'false');
    drawer?.setAttribute('aria-hidden', 'true');
  };

  burger?.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    drawer.setAttribute('aria-hidden', String(!isOpen));
  });

  document.querySelectorAll('.drawer-link').forEach((link) => {
    link.addEventListener('click', () => closeDrawer());
  });

  /* -------------------- 8. WOMEN'S GALLERY FILTER -------------------- */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const womensCards = Array.from(document.querySelectorAll('#womensGrid .photo-card'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      womensCards.forEach((card, i) => {
        const show = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.remove('in');
          card.style.transitionDelay = `${i * 40}ms`;
          requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('in')));
        }
      });
    });
  });

  /* -------------------- 9. FULLSCREEN LIGHTBOX -------------------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  let lbItems = [];
  let lbIndex = 0;

  const openLightbox = (index) => {
    const item = lbItems[index];
    if (!item) return;
    lbIndex = index;
    const img = item.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || '';
    lbCap.textContent = item.dataset.caption || img.alt || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  };

  const stepLightbox = (dir) => {
    if (!lbItems.length) return;
    lbIndex = (lbIndex + dir + lbItems.length) % lbItems.length;
    openLightbox(lbIndex);
  };

  const bindLightboxTriggers = () => {
    const allTriggers = Array.from(document.querySelectorAll('.lightbox-trigger'));
    allTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        lbItems = Array.from(document.querySelectorAll('.lightbox-trigger')).filter((el) => !el.classList.contains('is-hidden'));
        const idx = lbItems.indexOf(trigger);
        if (idx >= 0) openLightbox(idx);
      });
    });
  };
  bindLightboxTriggers();

  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => stepLightbox(-1));
  lbNext?.addEventListener('click', () => stepLightbox(1));
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* -------------------- 10. LIGHTBOX KEYBOARD & SWIPE -------------------- */
  document.addEventListener('keydown', (e) => {
    if (lightbox?.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  // Touch swipe for Lightbox
  let touchStartX = 0;
  lightbox?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  lightbox?.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) stepLightbox(dx > 0 ? -1 : 1);
  }, { passive: true });

  /* -------------------- 11. COPY CONTACT TOAST -------------------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Copied to clipboard');
      }
    });
  });
})();
