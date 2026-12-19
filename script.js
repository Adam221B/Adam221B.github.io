/* ==========================================================================
   Nipun Gunathilake — Portfolio Interactivity (Pure Vanilla JS)
   ========================================================================== */

(() => {
  'use strict';

  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id], footer[id]'));

  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const projectsCount = document.getElementById('projectsCount');

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyEmailLabel = document.getElementById('copyEmailLabel');
  const emailAddressEl = document.getElementById('emailAddress');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  const currentYearEl = document.getElementById('currentYear');

  const EMAIL = emailAddressEl ? emailAddressEl.textContent.trim() : 'nipungunathilake2002@gmail.com';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  if (currentYearEl) {
    currentYearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header State & Scroll Progress Bar
     ------------------------------------------------------------------------ */
  let scrollTicking = false;

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 24);
    }

    if (scrollProgress) {
      scrollProgress.style.width = `${progress.toFixed(2)}%`;
    }

    scrollTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  updateScrollUI();

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const setMenuOpen = (isOpen) => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navMenu.classList.toggle('is-open', isOpen);
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    });

    document.addEventListener('click', (event) => {
      const target = event.target;
      if (
        navMenu.classList.contains('is-open') &&
        !navMenu.contains(target) &&
        !navToggle.contains(target)
      ) {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 780) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Active Navigation Link on Scroll
     ------------------------------------------------------------------------ */
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const linkById = new Map();
    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        linkById.set(href.slice(1), link);
      }
    });

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          const activeLink = linkById.get(id);
          if (!activeLink) return;

          navLinks.forEach((l) => l.classList.remove('is-active'));
          activeLink.classList.add('is-active');
        });
      },
      {
        rootMargin: '-32% 0px -56% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => {
      if (linkById.has(section.id)) {
        sectionObserver.observe(section);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Interactive Project Category Filtering
     ------------------------------------------------------------------------ */
  const totalProjects = projectCards.length;

  const applyFilter = (category) => {
    let visibleCount = 0;

    filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === category;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    projectCards.forEach((card) => {
      const matches = category === 'all' || card.dataset.category === category;

      if (matches) {
        visibleCount += 1;
        card.classList.remove('is-hidden');
        card.classList.add('is-visible');

        if (!prefersReducedMotion) {
          card.classList.remove('is-entering');
          // Force reflow so the subtle entrance animation replays cleanly
          void card.offsetWidth;
          card.classList.add('is-entering');
        }
      } else {
        card.classList.add('is-hidden');
        card.classList.remove('is-entering');
      }
    });

    if (projectsCount) {
      const label = visibleCount === 1 ? 'project' : 'projects';
      projectsCount.textContent = `Showing ${visibleCount} of ${totalProjects} ${label}`;
    }
  };

  filterButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
      applyFilter(button.dataset.filter || 'all');
    });

    // Accessible Left/Right arrow navigation between filter tabs
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + direction + filterButtons.length) % filterButtons.length;
      const nextButton = filterButtons[nextIndex];
      nextButton.focus();
      applyFilter(nextButton.dataset.filter || 'all');
    });
  });

  /* ------------------------------------------------------------------------
     7. Copy Email to Clipboard + Toast Notification
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  let buttonTimer = null;

  const showToast = (message) => {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add('is-visible');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  };

  const fallbackCopyText = (text) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.setAttribute('readonly', '');
    textArea.style.position = 'fixed';
    textArea.style.top = '-9999px';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }

    document.body.removeChild(textArea);
    return copied;
  };

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      let copied = false;

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(EMAIL);
          copied = true;
        } catch {
          copied = fallbackCopyText(EMAIL);
        }
      } else {
        copied = fallbackCopyText(EMAIL);
      }

      if (copied) {
        copyEmailBtn.classList.add('is-copied');
        if (copyEmailLabel) copyEmailLabel.textContent = 'Copied!';
        showToast(`Copied ${EMAIL}`);

        window.clearTimeout(buttonTimer);
        buttonTimer = window.setTimeout(() => {
          copyEmailBtn.classList.remove('is-copied');
          if (copyEmailLabel) copyEmailLabel.textContent = 'Copy Email';
        }, 2200);
      } else {
        showToast(`Please copy manually: ${EMAIL}`);
      }
    });
  }
})();
