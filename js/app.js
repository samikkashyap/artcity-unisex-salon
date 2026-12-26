/* ============================================================
   ARTCITY UNISEX SALON — Zero-Jank Fast UI Controller
   ============================================================ */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------- 1. SMOOTH ANCHOR SCROLL -------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    });
  });

  /* -------------------- 2. SCROLL PROGRESS (CACHED, ZERO REFLOW) -------------------- */
  const progressBar = document.getElementById('scrollProgress');
  const siteNav = document.getElementById('siteNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const slides = Array.from(document.querySelectorAll('.slide'));

  let docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  let rafId = 0;

  const measureHeight = () => {
    docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  };

  const paintScroll = () => {
    rafId = 0;
    const y = window.scrollY;
    if (progressBar) {
      const ratio = Math.min(Math.max(y / docH, 0), 1);
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (siteNav) {
      siteNav.classList.toggle('scrolled', y > 20);
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!rafId) rafId = requestAnimationFrame(paintScroll);
    },
    { passive: true }
  );
  window.addEventListener('resize', () => {
    measureHeight();
    paintScroll();
  }, { passive: true });
  window.addEventListener('load', () => {
    measureHeight();
    paintScroll();
  });

  /* -------------------- 3. NAV SPY & ONE-SHOT COUNTERS -------------------- */
  const animateCounter = (el) => {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    const target = parseInt(el.dataset.target || '0', 10);
    if (prefersReduced) {
      el.textContent = target;
      return;
    }
    const duration = 600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.dataset.section === id);
            });
            entry.target.querySelectorAll('.counter').forEach(animateCounter);
          }
        });
      },
      { threshold: 0.25 }
    );
    slides.forEach((s) => spyObserver.observe(s));
  }

  /* -------------------- 4. BUTTON RIPPLE -------------------- */
  document.querySelectorAll('.btn-dark, .btn-outline').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const circle = document.createElement('span');
      circle.className = 'ripple';
      circle.style.width = circle.style.height = `${size}px`;
      circle.style.left = `${e.clientX - rect.left - size / 2}px`;
      circle.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(circle);
      setTimeout(() => circle.remove(), 550);
    });
  });

  /* -------------------- 5. MOBILE DRAWER -------------------- */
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
    link.addEventListener('click', closeDrawer);
  });

  /* -------------------- 6. WOMEN'S GALLERY FILTER -------------------- */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const womensCards = Array.from(document.querySelectorAll('#womensGrid .photo-card'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      womensCards.forEach((card) => {
        card.classList.toggle('is-hidden', !(cat === 'all' || card.dataset.category === cat));
      });
      measureHeight();
    });
  });

  /* -------------------- 7. FULLSCREEN LIGHTBOX -------------------- */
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

  document.querySelectorAll('.lightbox-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      lbItems = Array.from(document.querySelectorAll('.lightbox-trigger')).filter(
        (el) => !el.classList.contains('is-hidden')
      );
      const idx = lbItems.indexOf(trigger);
      if (idx >= 0) openLightbox(idx);
    });
  });

  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => stepLightbox(-1));
  lbNext?.addEventListener('click', () => stepLightbox(1));
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox?.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  let touchStartX = 0;
  lightbox?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  lightbox?.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) stepLightbox(dx > 0 ? -1 : 1);
  }, { passive: true });

  /* -------------------- 8. COPY CONTACT TOAST -------------------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  };

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast('Copied to clipboard');
    });
  });
})();
