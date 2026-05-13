/**
 * script.js — Mangalam HDPE Pipes
 *
 * Sections:
 *  1. Navbar – Products dropdown (click + keyboard) + hamburger
 *  2. Product image carousel — fade slides, thumbnails, auto-advance
 *  3. Zoom preview on hover — magnifier overlay follows cursor
 *  4. Manufacturing process tabs — click to switch panel
 *  5. Applications carousel — horizontal scroll with partial card bleed
 *  6. FAQ accordion
 *  7. Testimonials carousel
 *  8. Contact form
 *  9. Smooth anchor scroll
 * 10. Modal – Download Datasheet
 * 11. Modal – Request a Quote
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     1. NAVBAR — Hamburger + Products Dropdown
  ============================================================ */
  const hamburger   = document.getElementById('hamburger');
  const navLinks    = document.querySelector('.nav-links');
  const navDropdown = document.querySelector('.nav-dropdown');
  const dropToggle  = navDropdown ? navDropdown.querySelector('.dropdown-toggle') : null;
  const dropMenu    = navDropdown ? navDropdown.querySelector('.dropdown-menu')    : null;

  /* --- Hamburger toggle --- */
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(open));
      hamburger.textContent = open ? '✕' : '☰';
    });
  }

  /* --- Products dropdown (click-based, works on touch & desktop) --- */
  if (dropToggle && dropMenu) {
    dropToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dropMenu.classList.toggle('open');
      dropToggle.setAttribute('aria-expanded', String(isOpen));
    });

    /* Keep hover working on non-touch devices */
    if (navDropdown) {
      navDropdown.addEventListener('mouseenter', () => {
        dropMenu.classList.add('open');
        dropToggle.setAttribute('aria-expanded', 'true');
      });
      navDropdown.addEventListener('mouseleave', () => {
        dropMenu.classList.remove('open');
        dropToggle.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* --- Close dropdown / mobile nav when clicking outside --- */
  document.addEventListener('click', (e) => {
    if (dropMenu && !navDropdown.contains(e.target)) {
      dropMenu.classList.remove('open');
      if (dropToggle) dropToggle.setAttribute('aria-expanded', 'false');
    }
    if (navLinks && !navLinks.contains(e.target) && e.target !== hamburger) {
      navLinks.classList.remove('open');
      if (hamburger) {
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.textContent = '☰';
      }
    }
  });

  /* Close mobile nav when a nav link is clicked */
  if (navLinks) {
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        if (hamburger) {
          hamburger.setAttribute('aria-expanded', 'false');
          hamburger.textContent = '☰';
        }
      });
    });
  }

  /* ============================================================
     2. PRODUCT IMAGE CAROUSEL
  ============================================================ */
  const slides  = Array.from(document.querySelectorAll('.carousel-slide'));
  const thumbs  = Array.from(document.querySelectorAll('.thumb'));
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  let currentSlide   = 0;
  let autoSlideTimer = null;

  function goToSlide(index) {
    if (!slides.length) return;
    currentSlide = ((index % slides.length) + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
    thumbs.forEach((t, i) => t.classList.toggle('active', i === currentSlide));
    const activeImg = slides[currentSlide].querySelector('img');
    if (zoomImg && activeImg) zoomImg.src = activeImg.src;
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { goToSlide(currentSlide - 1); resetAutoSlide(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goToSlide(currentSlide + 1); resetAutoSlide(); });

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      goToSlide(parseInt(thumb.dataset.index, 10));
      resetAutoSlide();
    });
  });

  function startAutoSlide() { autoSlideTimer = setInterval(() => goToSlide(currentSlide + 1), 4000); }
  function resetAutoSlide()  { clearInterval(autoSlideTimer); startAutoSlide(); }
  if (slides.length) startAutoSlide();

  /* ============================================================
     3. ZOOM PREVIEW ON HOVER
  ============================================================ */
  const mainImageContainer = document.getElementById('mainImageContainer');
  const zoomOverlay        = document.getElementById('zoomOverlay');
  const zoomImg            = document.getElementById('zoomImg');

  if (zoomImg && slides.length) {
    const firstImg = slides[0].querySelector('img');
    if (firstImg) zoomImg.src = firstImg.src;
  }

  if (mainImageContainer && zoomOverlay) {
    mainImageContainer.addEventListener('mouseenter', () => {
      const img = slides[currentSlide] && slides[currentSlide].querySelector('img');
      if (img && zoomImg) zoomImg.src = img.src;
      zoomOverlay.classList.add('show');
    });
    mainImageContainer.addEventListener('mouseleave', () => zoomOverlay.classList.remove('show'));
    mainImageContainer.addEventListener('mousemove', (e) => {
      const rect  = mainImageContainer.getBoundingClientRect();
      const relX  = e.clientX - rect.left;
      const relY  = e.clientY - rect.top;
      const zoomW = zoomOverlay.offsetWidth;
      const zoomH = zoomOverlay.offsetHeight;
      let left = relX + 18;
      let top  = relY - zoomH / 2;
      if (rect.left + left + zoomW > window.innerWidth - 16) left = relX - zoomW - 18;
      top = Math.max(-rect.top + 4, Math.min(top, rect.height - zoomH + 4));
      zoomOverlay.style.left  = left + 'px';
      zoomOverlay.style.top   = top  + 'px';
      zoomOverlay.style.right = 'auto';
    });
  }

  /* ============================================================
     4. MANUFACTURING PROCESS TABS + PANEL ARROWS
     Clicking a tab shows its panel.
     ← / → arrows inside each panel navigate to prev/next step.
     First panel hides ←; last panel hides →.
  ============================================================ */
  const processTabs   = document.querySelectorAll('.process-tab');
  const processPanels = document.querySelectorAll('.process-panel');
  const TOTAL_STEPS   = processTabs.length;

  /** Switch to step index, updating tabs, panels, and arrow visibility */
  function goToStep(index) {
    // Clamp within range
    index = Math.max(0, Math.min(index, TOTAL_STEPS - 1));

    // Update tab active states
    processTabs.forEach((t, i) => {
      t.classList.toggle('active', i === index);
      t.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });

    // Update panel visibility
    processPanels.forEach((panel, i) => {
      panel.classList.toggle('active', i === index);
    });

    // Update arrow disabled states for the now-active panel
    const activePanel = processPanels[index];
    if (activePanel) {
      const prevBtn = activePanel.querySelector('.panel-img-prev');
      const nextBtn = activePanel.querySelector('.panel-img-next');
      if (prevBtn) prevBtn.disabled = (index === 0);
      if (nextBtn) nextBtn.disabled = (index === TOTAL_STEPS - 1);
    }
  }

  // Wire up tab clicks
  processTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => goToStep(i));
  });

  // Wire up panel arrow clicks (delegated on process-panels container)
  document.querySelectorAll('.panel-img-prev').forEach((btn) => {
    btn.addEventListener('click', () => {
      const currentStep = parseInt(
        btn.closest('.process-panel').dataset.panel, 10
      );
      goToStep(currentStep - 1);
    });
  });

  document.querySelectorAll('.panel-img-next').forEach((btn) => {
    btn.addEventListener('click', () => {
      const currentStep = parseInt(
        btn.closest('.process-panel').dataset.panel, 10
      );
      goToStep(currentStep + 1);
    });
  });

  // Initialise arrow states for panel 0
  goToStep(0);

  /* ============================================================
     5. APPLICATIONS CAROUSEL
  ============================================================ */
  const appsTrack = document.getElementById('appsTrack');
  const appsPrev  = document.getElementById('appsPrev');
  const appsNext  = document.getElementById('appsNext');

  let appsIndex = 0;

  function getMoveAmount() {
    if (!appsTrack) return 0;
    const firstCard = appsTrack.querySelector('.app-card');
    if (!firstCard) return 0;
    const trackStyle = window.getComputedStyle(appsTrack);
    const gap = parseInt(trackStyle.columnGap || trackStyle.gap || 0);
    return firstCard.offsetWidth + gap;
  }

  function getMaxAppsIndex() {
    if (!appsTrack) return 0;
    const moveAmount  = getMoveAmount();
    const visibleWidth = appsTrack.parentElement.offsetWidth;
    const totalWidth   = appsTrack.scrollWidth;
    return Math.max(0, Math.ceil((totalWidth - visibleWidth) / moveAmount));
  }

  function updateAppsSlider() {
    if (!appsTrack) return;
    const moveAmount = getMoveAmount();
    appsTrack.style.transform = `translateX(-${appsIndex * moveAmount}px)`;
    if (appsPrev) appsPrev.disabled = appsIndex === 0;
    if (appsNext) appsNext.disabled = appsIndex >= getMaxAppsIndex();
  }

  if (appsNext) appsNext.addEventListener('click', () => { if (appsIndex < getMaxAppsIndex()) { appsIndex++; updateAppsSlider(); } });
  if (appsPrev) appsPrev.addEventListener('click', () => { if (appsIndex > 0) { appsIndex--; updateAppsSlider(); } });
  window.addEventListener('resize', updateAppsSlider);
  updateAppsSlider();

  /* ============================================================
     6. FAQ ACCORDION
  ============================================================ */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    if (!question) return;
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((fi) => {
        fi.classList.remove('open');
        const q = fi.querySelector('.faq-question');
        if (q) q.setAttribute('aria-expanded', 'false');
        const icon = fi.querySelector('.faq-icon');
        if (icon) icon.textContent = '⌄';
      });
      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
        const icon = item.querySelector('.faq-icon');
        if (icon) icon.textContent = '⌃';
      }
    });
  });

  /* ============================================================
     7. TESTIMONIALS CAROUSEL
  ============================================================ */
  const testiTrack = document.getElementById('testiTrack');
  const testiDots  = document.querySelectorAll('.testi-dot');
  const testiCards = testiTrack ? Array.from(testiTrack.querySelectorAll('.testi-card')) : [];

  let testiIndex = 0;
  let testiTimer = null;
  const VISIBLE  = 3;

  function slideTesti(index) {
    if (!testiTrack || !testiCards.length) return;
    const maxIndex = testiCards.length - VISIBLE;
    testiIndex = Math.max(0, Math.min(index, maxIndex));
    const cardW = testiCards[0].offsetWidth + 24;
    testiTrack.style.transform = `translateX(-${testiIndex * cardW}px)`;
    const page = Math.round((testiIndex / Math.max(1, maxIndex)) * (testiDots.length - 1));
    testiDots.forEach((d, i) => d.classList.toggle('active', i === page));
  }

  function startTestiAuto() {
    testiTimer = setInterval(() => {
      const maxIndex = testiCards.length - VISIBLE;
      slideTesti(testiIndex < maxIndex ? testiIndex + 1 : 0);
    }, 5000);
  }

  testiDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(testiTimer);
      const maxIndex = testiCards.length - VISIBLE;
      slideTesti(Math.round(i * maxIndex / (testiDots.length - 1)));
      startTestiAuto();
    });
  });

  if (testiCards.length) startTestiAuto();

  /* ============================================================
     8. CONTACT FORM
  ============================================================ */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('.cf-submit');
      if (btn) {
        btn.textContent = '✓ Request Sent!';
        btn.style.background = '#16a34a';
        setTimeout(() => { btn.textContent = 'Request Custom Quote'; btn.style.background = ''; }, 3000);
      }
    });
  }

  /* ============================================================
     9. SMOOTH ANCHOR SCROLL
  ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href   = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ============================================================
    10. MODAL — Download Full Technical Datasheet
  ============================================================ */
  const datasheetModal   = document.getElementById('datasheetModal');
  const datasheetClose   = document.getElementById('datasheetClose');
  const datasheetTrigger = document.getElementById('datasheetBtn');

  function openDatasheetModal() {
    if (datasheetModal) {
      datasheetModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }
  function closeDatasheetModal() {
    if (datasheetModal) {
      datasheetModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (datasheetTrigger) datasheetTrigger.addEventListener('click', openDatasheetModal);
  if (datasheetClose)   datasheetClose.addEventListener('click', closeDatasheetModal);
  if (datasheetModal) {
    datasheetModal.addEventListener('click', (e) => {
      if (e.target === datasheetModal) closeDatasheetModal();
    });
  }

  /* ============================================================
    11. MODAL — Request a Quote
  ============================================================ */
  const quoteModal   = document.getElementById('quoteModal');
  const quoteClose   = document.getElementById('quoteClose');
  const quoteTriggers = document.querySelectorAll('.open-quote-modal');

  function openQuoteModal() {
    if (quoteModal) {
      quoteModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }
  function closeQuoteModal() {
    if (quoteModal) {
      quoteModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  quoteTriggers.forEach(btn => btn.addEventListener('click', (e) => { e.preventDefault(); openQuoteModal(); }));
  if (quoteClose) quoteClose.addEventListener('click', closeQuoteModal);
  if (quoteModal) {
    quoteModal.addEventListener('click', (e) => {
      if (e.target === quoteModal) closeQuoteModal();
    });
  }

  /* Quote form submission */
  const quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = quoteForm.querySelector('.qf-submit');
      if (btn) {
        btn.textContent = '✓ Quote Requested!';
        btn.style.background = '#16a34a';
        setTimeout(() => { btn.textContent = 'Submit Request'; btn.style.background = ''; closeQuoteModal(); }, 2500);
      }
    });
  }

  /* Datasheet form submission */
  const datasheetForm = document.getElementById('datasheetForm');
  if (datasheetForm) {
    datasheetForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = datasheetForm.querySelector('.df-submit');
      if (btn) {
        btn.textContent = '✓ Sending Datasheet…';
        btn.style.background = '#16a34a';
        setTimeout(() => { btn.textContent = 'Download Datasheet'; btn.style.background = ''; closeDatasheetModal(); }, 2500);
      }
    });
  }

  /* Close modals with Escape key */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeDatasheetModal(); closeQuoteModal(); }
  });

}); // end DOMContentLoaded
