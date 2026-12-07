(function () {
  'use strict';

  try {
    const CONTENT_DIR = './content';
    const CSV_FILES = [
      'profile.csv',
      'summary.csv',
      'experience.csv',
      'education.csv',
      'skills.csv',
      'contact.csv'
    ];

    const header = document.getElementById('site-header');
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('back-to-top');
    const menuToggle = document.getElementById('menu-toggle');
    const menuClose = document.getElementById('menu-close');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileBackdrop = document.getElementById('mobile-backdrop');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');
    const expFiltersEl = document.getElementById('exp-filters');
    const timelineEl = document.getElementById('experience-timeline');
    const portraitCard = document.getElementById('portrait-card');
    const toastEl = document.getElementById('toast');
    const yearEl = document.getElementById('current-year');
    const localPreviewBanner = document.getElementById('local-preview-banner');
    const folderInput = document.getElementById('csv-folder-input');
    const filesInput = document.getElementById('csv-files-input');

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let revealObserver = null;
    let toastTimer = null;
    const localBlobUrls = {};

    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    /* ====================================================================
       1. ICON LIBRARY (ALLOWLISTED SVGS FOR CSV ICON KEYS)
       ==================================================================== */
    const ICONS = {
      activity: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>',
      graduation: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>',
      message: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
      card: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>',
      shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
      globe: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
      heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>',
      briefcase: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>',
      star: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
      book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
      check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
      award: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>',
      mail: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>',
      phone: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>',
      pin: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
      linkedin: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>'
    };

    /* ====================================================================
       2. SANITIZATION & PARSING UTILITIES
       ==================================================================== */
    function escapeHTML(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function sanitizeUrl(raw, allowRelative) {
      const value = String(raw || '').trim();
      if (!value) return '';
      // Strip invisible control chars before checking protocol
      const normalized = value.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();
      if (
        normalized.startsWith('javascript:') ||
        normalized.startsWith('data:') ||
        normalized.startsWith('vbscript:')
      ) {
        return '';
      }
      if (/^https?:\/\//i.test(value)) {
        return value;
      }
      if (allowRelative && !/^[a-z][a-z0-9+.-]*:/i.test(normalized)) {
        return value;
      }
      return '';
    }

    function sanitizeEmail(raw) {
      const value = String(raw || '').trim();
      if (!value || /[\s<>"'`]/.test(value)) return '';
      return value;
    }

    // Split pipe-separated OR newline-separated lists (both work in Excel/Sheets)
    function splitList(str) {
      return String(str || '')
        .split(/\||\r?\n/)
        .map(function (s) { return s.trim(); })
        .filter(Boolean);
    }

    function formatDateRange(str) {
      return String(str || '').replace(/\s+-\s+/g, ' \u2013 ');
    }

    function titleCase(str) {
      return String(str || '')
        .replace(/[_-]+/g, ' ')
        .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    }

    function isTruthy(val) {
      const v = String(val || '').trim().toLowerCase();
      return v === 'yes' || v === 'true' || v === '1';
    }

    function setText(id, value) {
      const el = document.getElementById(id);
      if (el && value !== undefined && value !== null) {
        el.textContent = value;
      }
    }

    // RFC-4180 compliant CSV parser (handles BOM, quoted commas, escaped quotes, multiline cells, CRLF/LF)
    function parseCSV(text) {
      const cleanText = String(text || '').replace(/^\uFEFF/, '');
      const rows = [];
      let row = [];
      let field = '';
      let inQuotes = false;

      for (let i = 0; i < cleanText.length; i++) {
        const ch = cleanText[i];
        const next = cleanText[i + 1];

        if (inQuotes) {
          if (ch === '"' && next === '"') {
            field += '"';
            i++;
          } else if (ch === '"') {
            inQuotes = false;
          } else {
            field += ch;
          }
        } else {
          if (ch === '"') {
            inQuotes = true;
          } else if (ch === ',') {
            row.push(field.trim());
            field = '';
          } else if (ch === '\r' && next === '\n') {
            row.push(field.trim());
            rows.push(row);
            row = [];
            field = '';
            i++;
          } else if (ch === '\n' || ch === '\r') {
            row.push(field.trim());
            rows.push(row);
            row = [];
            field = '';
          } else {
            field += ch;
          }
        }
      }

      if (field.length > 0 || row.length > 0) {
        row.push(field.trim());
        rows.push(row);
      }

      if (rows.length < 2) return [];
      const headers = rows[0].map(function (h) { return h.trim().toLowerCase(); });

      return rows
        .slice(1)
        .filter(function (r) {
          return r.some(function (cell) { return cell !== ''; });
        })
        .map(function (r) {
          const obj = {};
          headers.forEach(function (h, idx) {
            if (h) {
              obj[h] = r[idx] !== undefined ? r[idx] : '';
            }
          });
          return obj;
        });
    }

    function rowsToMap(rows) {
      const map = {};
      rows.forEach(function (r) {
        if (r.field) {
          map[r.field.trim().toLowerCase()] = r.value !== undefined ? r.value : '';
        }
      });
      return map;
    }

    /* ====================================================================
       3. SMOOTH ANCHOR SCROLLING WITH FIXED-HEADER OFFSET
       ==================================================================== */
    document.addEventListener('click', function (event) {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      closeMobileMenu();

      const headerOffset = header ? header.offsetHeight + 12 : 84;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });

    /* ====================================================================
       4. MOBILE DRAWER MENU (OPEN, CLOSE, ESCAPE, SCROLL LOCK)
       ==================================================================== */
    function openMobileMenu() {
      if (!mobileDrawer || !mobileBackdrop) return;
      mobileDrawer.classList.add('open');
      mobileBackdrop.classList.add('open');
      mobileDrawer.setAttribute('aria-hidden', 'false');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
    }

    function closeMobileMenu() {
      if (!mobileDrawer || !mobileBackdrop) return;
      mobileDrawer.classList.remove('open');
      mobileBackdrop.classList.remove('open');
      mobileDrawer.setAttribute('aria-hidden', 'true');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    }

    if (menuToggle) menuToggle.addEventListener('click', openMobileMenu);
    if (menuClose) menuClose.addEventListener('click', closeMobileMenu);
    if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeMobileMenu);

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMobileMenu();
    });

    /* ====================================================================
       5. SCROLL-AWARE HEADER, PROGRESS BAR, BACK-TO-TOP & TIMELINE SPINE
       ==================================================================== */
    let scrollTicking = false;

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      if (header) {
        header.classList.toggle('scrolled', scrollY > 18);
      }

      if (scrollProgress && docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
        scrollProgress.style.width = pct + '%';
      }

      if (backToTop) {
        backToTop.classList.toggle('visible', scrollY > 420);
      }

      const progressEl = document.getElementById('timeline-progress');
      if (timelineEl && progressEl) {
        const rect = timelineEl.getBoundingClientRect();
        const trackTopOffset = 16;
        const maxTrackHeight = Math.max(0, timelineEl.offsetHeight - 32);
        const triggerPoint = window.innerHeight * 0.62;
        const rawFill = triggerPoint - (rect.top + trackTopOffset);
        const filledPx = Math.min(maxTrackHeight, Math.max(0, rawFill));

        progressEl.style.height = filledPx + 'px';

        const spineTipViewportY = rect.top + trackTopOffset + filledPx;
        document.querySelectorAll('.exp-item').forEach(function (item) {
          if (item.classList.contains('is-hidden')) {
            item.classList.remove('is-reached');
            return;
          }
          const marker = item.querySelector('.exp-marker');
          if (!marker) return;
          const markerRect = marker.getBoundingClientRect();
          const markerCenterY = markerRect.top + markerRect.height / 2;
          item.classList.toggle('is-reached', spineTipViewportY >= markerCenterY - 8);
        });
      }

      scrollTicking = false;
    }

    function requestScrollUpdate() {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    }

    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', requestScrollUpdate, { passive: true });

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    /* ====================================================================
       6. ACTIVE SECTION HIGHLIGHT & SCROLL-REVEAL INTERSECTION OBSERVERS
       ==================================================================== */
    if ('IntersectionObserver' in window) {
      const sectionObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute('id');
              navLinks.forEach(function (link) {
                const isMatch = link.getAttribute('href') === '#' + id;
                link.classList.toggle('active', isMatch);
              });
            }
          });
        },
        { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
      );

      sections.forEach(function (sec) {
        sectionObserver.observe(sec);
      });

      const revealElements = document.querySelectorAll('.reveal');
      if (prefersReducedMotion) {
        revealElements.forEach(function (el) {
          el.classList.add('is-visible');
        });
      } else {
        revealObserver = new IntersectionObserver(
          function (entries, observer) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
        );

        revealElements.forEach(function (el) {
          revealObserver.observe(el);
        });
      }
    } else {
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('is-visible');
      });
    }

    function observeNewReveals(container) {
      if (!container) return;
      const targets = container.querySelectorAll('.reveal');
      if (prefersReducedMotion || !revealObserver) {
        targets.forEach(function (el) {
          el.classList.add('is-visible');
        });
      } else {
        targets.forEach(function (el) {
          revealObserver.observe(el);
        });
      }
    }

    function revealVisibleElements() {
      const vh = window.innerHeight || 900;
      document.querySelectorAll('.reveal:not(.is-visible)').forEach(function (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 40 && rect.bottom > -40) {
          el.classList.add('is-visible');
          if (revealObserver) revealObserver.unobserve(el);
        }
      });
    }

    /* ====================================================================
       7. INTERACTIVE EXPERIENCE FILTER TABS (EVENT DELEGATION)
       ==================================================================== */
    if (expFiltersEl) {
      expFiltersEl.addEventListener('click', function (event) {
        const btn = event.target.closest('.filter-btn');
        if (!btn) return;
        const filter = btn.getAttribute('data-filter');

        expFiltersEl.querySelectorAll('.filter-btn').forEach(function (other) {
          const isActive = other === btn;
          other.classList.toggle('active', isActive);
          other.setAttribute('aria-pressed', String(isActive));
        });

        document.querySelectorAll('.exp-item').forEach(function (item) {
          const category = item.getAttribute('data-category');
          const matches = filter === 'all' || category === filter;
          item.classList.remove('is-filtering-in');

          if (matches) {
            item.classList.remove('is-hidden');
            item.classList.add('is-visible');
            void item.offsetWidth;
            item.classList.add('is-filtering-in');
          } else {
            item.classList.add('is-hidden');
          }
        });

        requestScrollUpdate();
      });
    }

    /* ====================================================================
       8. SUBTLE 3D PORTRAIT TILT ON DESKTOP POINTER DEVICES
       ==================================================================== */
    if (portraitCard && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
      portraitCard.addEventListener('mousemove', function (event) {
        const rect = portraitCard.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        portraitCard.style.transform =
          'rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 7).toFixed(2) + 'deg)';
      });

      portraitCard.addEventListener('mouseleave', function () {
        portraitCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    }

    /* ====================================================================
       9. COPY-TO-CLIPBOARD WITH TOAST FEEDBACK
       ==================================================================== */
    function showToast(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.classList.remove('show');
      }, 2200);
    }

    function copyTextFallback(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return Promise.resolve();
    }

    document.addEventListener('click', function (event) {
      const btn = event.target.closest('.copy-btn');
      if (!btn) return;
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-label') || 'Text';
      if (!value) return;

      Promise.resolve(copyTextFallback(value))
        .then(function () {
          btn.textContent = 'Copied';
          showToast(label + ' copied to clipboard');
          setTimeout(function () {
            btn.textContent = 'Copy';
          }, 1800);
        })
        .catch(function () {
          showToast('Unable to copy automatically');
        });
    });

    /* ====================================================================
       10. CSV SECTION RENDERERS (100% DRIVEN BY ./content/*.csv)
       ==================================================================== */
    function renderMissingNotice(containerId, filename) {
      const el = document.getElementById(containerId);
      if (!el) return;
      el.innerHTML =
        '<div class="csv-notice">' +
          'Could not load <code>content/' + escapeHTML(filename) + '</code>. ' +
          'Please verify the file exists and has valid CSV formatting.' +
        '</div>';
    }

    function buildAssetCandidates(rawUrl) {
      const safe = sanitizeUrl(rawUrl, true);
      if (!safe) return [];
      const base = safe.split('/').pop().toLowerCase();
      const candidates = [];

      if (localBlobUrls[base]) {
        candidates.push(localBlobUrls[base]);
      }

      candidates.push(safe);

      // Auto-fallback between root folder and ./content/ folder for simple filenames
      if (!/^https?:\/\//i.test(safe)) {
        const clean = safe.replace(/^\.\//, '');
        if (clean.startsWith('content/')) {
          candidates.push(clean.slice('content/'.length));
        } else if (clean.indexOf('/') === -1) {
          candidates.push(CONTENT_DIR + '/' + clean);
        }
      }

      return candidates;
    }

    function setHeroBackground(rawUrl) {
      const bgImg = document.getElementById('hero-bg-img');
      if (!bgImg) return;
      const candidates = buildAssetCandidates(rawUrl);
      if (candidates.length === 0) {
        bgImg.classList.remove('is-loaded');
        bgImg.removeAttribute('src');
        return;
      }

      let idx = 0;
      bgImg.onload = function () {
        bgImg.classList.add('is-loaded');
      };
      bgImg.onerror = function () {
        idx++;
        if (idx < candidates.length) {
          bgImg.src = candidates[idx];
        } else {
          bgImg.classList.remove('is-loaded');
        }
      };
      bgImg.src = candidates[0];
      if (bgImg.complete && bgImg.naturalWidth > 0) {
        bgImg.classList.add('is-loaded');
      }
    }

    function setPortraitPhoto(rawUrl) {
      const heroPhotoEl = document.getElementById('hero-photo');
      if (!heroPhotoEl) return;
      const candidates = buildAssetCandidates(rawUrl);
      if (candidates.length === 0) return;

      let idx = 0;
      heroPhotoEl.onerror = function () {
        idx++;
        if (idx < candidates.length) {
          heroPhotoEl.src = candidates[idx];
        }
      };
      heroPhotoEl.src = candidates[0];
    }

    function renderProfile(rows) {
      const map = rowsToMap(rows);

      if (map.page_title) {
        document.title = map.page_title;
      }

      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && map.meta_description) {
        metaDesc.setAttribute('content', map.meta_description);
      }

      if (map.brand_initials) {
        document.querySelectorAll('[data-brand-initials]').forEach(function (el) {
          el.textContent = map.brand_initials;
        });
      }

      if (map.brand_name) {
        document.querySelectorAll('[data-brand-name]').forEach(function (el) {
          el.textContent = map.brand_name;
        });
        const brandLink = document.getElementById('brand-home-link');
        if (brandLink) brandLink.setAttribute('aria-label', map.brand_name + ' Home');
      }

      const statusPillEl = document.getElementById('hero-status-pill');
      const statusTextEl = document.getElementById('hero-status-text');
      if (statusTextEl && map.status_pill) {
        statusTextEl.textContent = map.status_pill;
        if (statusPillEl) statusPillEl.hidden = false;
      } else if (statusPillEl && !map.status_pill) {
        statusPillEl.hidden = true;
      }

      setText('hero-title', map.full_name);
      setText('hero-subtitle', map.headline);
      setText('hero-summary', map.hero_summary);

      const langWrap = document.getElementById('hero-languages-wrap');
      const langEl = document.getElementById('hero-languages');
      if (langEl && map.languages) {
        langEl.textContent = map.languages;
        if (langWrap) langWrap.hidden = false;
      } else if (langWrap) {
        langWrap.hidden = true;
      }

      const heroPhotoEl = document.getElementById('hero-photo');
      if (heroPhotoEl && map.portrait_alt) {
        heroPhotoEl.alt = map.portrait_alt;
      }
      if (map.photo_file) {
        setPortraitPhoto(map.photo_file);
      }

      if (map.background_file !== undefined) {
        setHeroBackground(map.background_file);
      }

      const badgeEl = document.getElementById('floating-badge');
      if (badgeEl) {
        if (map.badge_title || map.badge_subtitle) {
          setText('floating-badge-title', map.badge_title || '');
          setText('floating-badge-sub', map.badge_subtitle || '');
          badgeEl.hidden = false;
        } else {
          badgeEl.hidden = true;
        }
      }

      if (map.email_button_label) {
        setText('mobile-email-btn', map.email_button_label);
      }

      // Section headers (only override when provided in profile.csv)
      if (map.about_kicker) setText('about-kicker', map.about_kicker);
      if (map.about_title) setText('about-title', map.about_title);
      if (map.about_lead) setText('about-lead', map.about_lead);
      if (map.about_highlights_heading) setText('about-highlights-heading', map.about_highlights_heading);

      if (map.experience_kicker) setText('experience-kicker', map.experience_kicker);
      if (map.experience_title) setText('experience-title', map.experience_title);
      if (map.experience_lead) setText('experience-lead', map.experience_lead);

      if (map.education_kicker) setText('education-kicker', map.education_kicker);
      if (map.education_title) setText('education-title', map.education_title);
      if (map.education_lead) setText('education-lead', map.education_lead);

      if (map.skills_kicker) setText('skills-kicker', map.skills_kicker);
      if (map.skills_title) setText('skills-title', map.skills_title);
      if (map.skills_lead) setText('skills-lead', map.skills_lead);

      if (map.contact_kicker) setText('contact-kicker', map.contact_kicker);

      setText('footer-name', map.copyright_name || map.full_name || map.brand_name || '');
    }

    function renderSummary(rows) {
      const cards = rows.filter(function (r) { return (r.type || '').toLowerCase() === 'card'; });
      const introHeading = rows.find(function (r) { return (r.type || '').toLowerCase() === 'about_heading'; });
      const introParas = rows.filter(function (r) { return (r.type || '').toLowerCase() === 'about_paragraph'; });
      const bullets = rows.filter(function (r) { return (r.type || '').toLowerCase() === 'highlight'; });
      const highlightsHeading = rows.find(function (r) {
        return (r.type || '').toLowerCase() === 'about_highlights_heading';
      });

      if (highlightsHeading && (highlightsHeading.title || highlightsHeading.text)) {
        setText('about-highlights-heading', highlightsHeading.title || highlightsHeading.text);
      }

      const highlightsGrid = document.getElementById('highlights-grid');
      if (highlightsGrid) {
        if (cards.length > 0) {
          highlightsGrid.innerHTML = cards
            .map(function (c, i) {
              const iconKey = String(c.icon || '').trim().toLowerCase();
              const iconSvg = ICONS[iconKey] || ICONS.activity;
              const delay = i * 70;
              return (
                '<div class="highlight-card reveal" style="--reveal-delay:' + delay + 'ms;">' +
                  '<span class="highlight-icon" aria-hidden="true">' + iconSvg + '</span>' +
                  '<p class="highlight-label">' + escapeHTML(c.label) + '</p>' +
                  '<h2 class="highlight-value">' + escapeHTML(c.title) + '</h2>' +
                  '<p class="highlight-detail">' + escapeHTML(c.text) + '</p>' +
                '</div>'
              );
            })
            .join('');
          observeNewReveals(highlightsGrid);
        } else {
          highlightsGrid.innerHTML = '';
        }
      }

      const aboutNarrative = document.getElementById('about-narrative');
      if (aboutNarrative) {
        let html = '';
        if (introHeading) {
          html += '<h3>' + escapeHTML(introHeading.title || introHeading.text) + '</h3>';
        }
        introParas.forEach(function (p) {
          if (p.text) {
            html += '<p>' + escapeHTML(p.text) + '</p>';
          }
        });
        aboutNarrative.innerHTML = html;
      }

      const qualList = document.getElementById('qual-list');
      if (qualList) {
        qualList.innerHTML = bullets
          .map(function (b) {
            return (
              '<li class="qual-item">' +
                '<span class="qual-check" aria-hidden="true">' + ICONS.check + '</span>' +
                '<span>' + escapeHTML(b.text || b.title) + '</span>' +
              '</li>'
            );
          })
          .join('');
      }
    }

    function renderExperience(rows) {
      if (!timelineEl || rows.length === 0) return;

      if (expFiltersEl) {
        const counts = {};
        const labels = {};
        rows.forEach(function (r) {
          const key = (r.category || 'other').trim().toLowerCase();
          counts[key] = (counts[key] || 0) + 1;
          if (!labels[key]) {
            labels[key] =
              r.filter_label ||
              (key === 'healthcare'
                ? 'Healthcare & Clinical'
                : key === 'operations'
                  ? 'Finance & Client Ops'
                  : titleCase(key));
          }
        });

        const categoryKeys = Object.keys(counts);
        let filterHtml =
          '<button type="button" class="filter-btn active" data-filter="all" aria-pressed="true">All Experience (' +
          rows.length +
          ')</button>';

        if (categoryKeys.length > 1) {
          categoryKeys.forEach(function (key) {
            filterHtml +=
              '<button type="button" class="filter-btn" data-filter="' +
              escapeHTML(key) +
              '" aria-pressed="false">' +
              escapeHTML(labels[key]) +
              ' (' +
              counts[key] +
              ')</button>';
          });
        }
        expFiltersEl.innerHTML = filterHtml;
      }

      const itemsHtml = rows
        .map(function (r, idx) {
          const cat = (r.category || 'other').trim().toLowerCase();
          const bullets = splitList(r.bullets);
          const tags = splitList(r.tags);
          const delay = Math.min(idx * 70, 280);
          const displayDates = formatDateRange(r.dates);

          return (
            '<article class="exp-item reveal" data-category="' + escapeHTML(cat) + '" style="--reveal-delay:' + delay + 'ms;">' +
              '<div class="exp-rail">' +
                '<span class="exp-rail-date">' + escapeHTML(displayDates) + '</span>' +
                '<span class="exp-rail-location">' + escapeHTML(r.location) + '</span>' +
              '</div>' +
              '<div class="exp-node-col"><span class="exp-marker" aria-hidden="true"></span></div>' +
              '<div class="exp-card">' +
                (r.category_label || r.category
                  ? '<span class="exp-category">' + escapeHTML(r.category_label || titleCase(r.category)) + '</span>'
                  : '') +
                '<div class="exp-top">' +
                  '<div>' +
                    '<h3 class="exp-role">' + escapeHTML(r.role) + '</h3>' +
                    '<p class="exp-org">' + escapeHTML(r.organization) + (r.location ? ' &middot; ' + escapeHTML(r.location) : '') + '</p>' +
                  '</div>' +
                  '<span class="exp-mobile-date">' + escapeHTML(displayDates) + '</span>' +
                '</div>' +
                (bullets.length > 0
                  ? '<ul class="exp-bullets">' +
                      bullets
                        .map(function (b, bIdx) {
                          const bDelay = Math.min(bIdx * 70, 350);
                          return '<li style="transition-delay:' + bDelay + 'ms;">' + escapeHTML(b) + '</li>';
                        })
                        .join('') +
                    '</ul>'
                  : '') +
                (tags.length > 0
                  ? '<ul class="exp-tags" aria-label="Key tools and competencies">' +
                      tags.map(function (t) { return '<li class="exp-tag">' + escapeHTML(t) + '</li>'; }).join('') +
                    '</ul>'
                  : '') +
              '</div>' +
            '</article>'
          );
        })
        .join('');

      timelineEl.innerHTML =
        '<div class="timeline-progress" id="timeline-progress" aria-hidden="true"></div>' + itemsHtml;
      observeNewReveals(timelineEl);
      requestScrollUpdate();
    }

    function renderEducation(rows) {
      const container = document.getElementById('education-content');
      if (!container || rows.length === 0) return;

      const featured = rows.filter(function (r) { return isTruthy(r.featured); });
      const standard = rows.filter(function (r) { return !isTruthy(r.featured); });

      let html = '';

      featured.forEach(function (r) {
        const details = splitList(r.details);
        const displayDates = formatDateRange(r.dates);
        html +=
          '<article class="edu-featured reveal">' +
            '<div class="edu-top">' +
              '<div>' +
                (r.badge ? '<span class="edu-badge">' + escapeHTML(r.badge) + '</span>' : '') +
                '<h3 class="edu-title">' + escapeHTML(r.title) + '</h3>' +
                '<p class="edu-school">' + escapeHTML(r.institution) + (r.location ? ' &middot; ' + escapeHTML(r.location) : '') + '</p>' +
              '</div>' +
              (displayDates ? '<span class="edu-date">' + escapeHTML(displayDates) + '</span>' : '') +
            '</div>' +
            (details.length > 0
              ? '<ul class="edu-list">' + details.map(function (d) { return '<li>' + escapeHTML(d) + '</li>'; }).join('') + '</ul>'
              : '') +
            (r.award
              ? '<div class="award-banner">' + ICONS.award + '<span>' + escapeHTML(r.award) + '</span></div>'
              : '') +
          '</article>';
      });

      if (standard.length > 0) {
        html +=
          '<div class="edu-grid">' +
          standard
            .map(function (r, idx) {
              const delay = Math.min(idx * 80, 240);
              const details = splitList(r.details);
              const inlineDetail = details.length === 1 ? details[0] : '';
              const listDetails = details.length > 1 ? details : [];
              const displayDates = formatDateRange(r.dates);

              return (
                '<article class="edu-card reveal" style="--reveal-delay:' + delay + 'ms;">' +
                  '<div class="edu-top">' +
                    '<div>' +
                      (r.badge ? '<span class="edu-badge">' + escapeHTML(r.badge) + '</span>' : '') +
                      '<h3 class="edu-title">' + escapeHTML(r.title) + '</h3>' +
                      '<p class="edu-school">' +
                        escapeHTML(r.institution) +
                        (r.location ? ' &middot; ' + escapeHTML(r.location) : '') +
                        (inlineDetail ? ' &middot; ' + escapeHTML(inlineDetail) : '') +
                      '</p>' +
                    '</div>' +
                    (displayDates ? '<span class="edu-date">' + escapeHTML(displayDates) + '</span>' : '') +
                  '</div>' +
                  (listDetails.length > 0
                    ? '<ul class="edu-list">' + listDetails.map(function (d) { return '<li>' + escapeHTML(d) + '</li>'; }).join('') + '</ul>'
                    : '') +
                  (r.award
                    ? '<div class="award-banner">' + ICONS.award + '<span>' + escapeHTML(r.award) + '</span></div>'
                    : '') +
                '</article>'
              );
            })
            .join('') +
          '</div>';
      }

      container.innerHTML = html;
      observeNewReveals(container);
    }

    function renderSkills(rows) {
      const skillsGrid = document.getElementById('skills-grid');
      if (!skillsGrid || rows.length === 0) return;

      skillsGrid.innerHTML = rows
        .map(function (r, idx) {
          const iconKey = String(r.icon || '').trim().toLowerCase();
          const iconSvg = ICONS[iconKey] || ICONS.activity;
          const pills = splitList(r.skills);
          const delay = Math.min(idx * 70, 280);
          return (
            '<div class="skill-group reveal" style="--reveal-delay:' + delay + 'ms;">' +
              '<div class="skill-group-header">' +
                '<span class="skill-icon" aria-hidden="true">' + iconSvg + '</span>' +
                '<h3 class="skill-group-title">' + escapeHTML(r.category) + '</h3>' +
              '</div>' +
              '<ul class="skill-pills">' +
                pills.map(function (p) { return '<li class="skill-pill">' + escapeHTML(p) + '</li>'; }).join('') +
              '</ul>' +
            '</div>'
          );
        })
        .join('');
      observeNewReveals(skillsGrid);
    }

    function renderContact(rows) {
      const map = rowsToMap(rows);

      if (map.heading) setText('contact-heading', map.heading);
      if (map.description) setText('contact-lead', map.description);

      const heroLocWrap = document.getElementById('hero-location-wrap');
      const heroLocEl = document.getElementById('hero-location');
      if (heroLocEl && map.location) {
        heroLocEl.textContent = map.location;
        if (heroLocWrap) heroLocWrap.hidden = false;
      } else if (heroLocWrap) {
        heroLocWrap.hidden = true;
      }

      if (map.photo_file) {
        setPortraitPhoto(map.photo_file);
      }

      if (map.background_file) {
        setHeroBackground(map.background_file);
      }

      const safeResume = sanitizeUrl(map.resume_pdf, true);
      if (safeResume) {
        document.querySelectorAll('[data-resume-link]').forEach(function (a) {
          a.setAttribute('href', safeResume);
          a.setAttribute('download', map.resume_pdf.trim());
          a.hidden = false;
        });
      }

      const safeEmail = sanitizeEmail(map.email);
      if (safeEmail) {
        document.querySelectorAll('[data-email-link]').forEach(function (a) {
          a.setAttribute('href', 'mailto:' + safeEmail);
          a.hidden = false;
        });
      }

      const cardsEl = document.getElementById('contact-cards');
      if (cardsEl) {
        let html = '';
        if (safeEmail) {
          html +=
            '<div class="contact-row">' +
              '<div class="contact-info">' +
                '<span class="contact-icon" aria-hidden="true">' + ICONS.mail + '</span>' +
                '<div><span class="contact-label">Email</span><a href="mailto:' + escapeHTML(safeEmail) + '" class="contact-value">' + escapeHTML(safeEmail) + '</a></div>' +
              '</div>' +
              '<button type="button" class="copy-btn" data-copy="' + escapeHTML(safeEmail) + '" data-label="Email address">Copy</button>' +
            '</div>';
        }
        if (map.phone) {
          const telDigits = map.phone.replace(/[^0-9+]/g, '');
          html +=
            '<div class="contact-row">' +
              '<div class="contact-info">' +
                '<span class="contact-icon" aria-hidden="true">' + ICONS.phone + '</span>' +
                '<div><span class="contact-label">Phone</span><a href="tel:' + escapeHTML(telDigits) + '" class="contact-value">' + escapeHTML(map.phone) + '</a></div>' +
              '</div>' +
              '<button type="button" class="copy-btn" data-copy="' + escapeHTML(map.phone) + '" data-label="Phone number">Copy</button>' +
            '</div>';
        }
        if (map.location) {
          html +=
            '<div class="contact-row">' +
              '<div class="contact-info">' +
                '<span class="contact-icon" aria-hidden="true">' + ICONS.pin + '</span>' +
                '<div><span class="contact-label">Location</span><span class="contact-value">' + escapeHTML(map.location) + '</span></div>' +
              '</div>' +
            '</div>';
        }
        const safeLinkedin = sanitizeUrl(map.linkedin, false);
        if (safeLinkedin) {
          const displayUrl = safeLinkedin.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
          html +=
            '<div class="contact-row">' +
              '<div class="contact-info">' +
                '<span class="contact-icon" aria-hidden="true">' + ICONS.linkedin + '</span>' +
                '<div><span class="contact-label">LinkedIn</span><a href="' + escapeHTML(safeLinkedin) + '" target="_blank" rel="noopener noreferrer" class="contact-value">' + escapeHTML(displayUrl) + '</a></div>' +
              '</div>' +
            '</div>';
        }
        cardsEl.innerHTML = html;
      }
    }

    function applyAllData(dataByFile, showMissingNotices) {
      if (dataByFile['profile.csv']) {
        renderProfile(dataByFile['profile.csv']);
      } else if (showMissingNotices) {
        renderMissingNotice('hero-summary', 'profile.csv');
      }

      if (dataByFile['summary.csv']) {
        renderSummary(dataByFile['summary.csv']);
      } else if (showMissingNotices) {
        renderMissingNotice('about-narrative', 'summary.csv');
      }

      if (dataByFile['experience.csv']) {
        renderExperience(dataByFile['experience.csv']);
      } else if (showMissingNotices) {
        renderMissingNotice('experience-timeline', 'experience.csv');
      }

      if (dataByFile['education.csv']) {
        renderEducation(dataByFile['education.csv']);
      } else if (showMissingNotices) {
        renderMissingNotice('education-content', 'education.csv');
      }

      if (dataByFile['skills.csv']) {
        renderSkills(dataByFile['skills.csv']);
      } else if (showMissingNotices) {
        renderMissingNotice('skills-grid', 'skills.csv');
      }

      if (dataByFile['contact.csv']) {
        renderContact(dataByFile['contact.csv']);
      } else if (showMissingNotices) {
        renderMissingNotice('contact-cards', 'contact.csv');
      }

      document.body.classList.remove('is-loading');
      revealVisibleElements();
      updateOnScroll();
    }

    /* ====================================================================
       11. FETCH CSVS OVER HTTP/HTTPS + LOCAL FILE:// FOLDER PICKER FALLBACK
       ==================================================================== */
    async function fetchCSV(filename) {
      const url = CONTENT_DIR + '/' + filename;
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) return null;
        const text = await response.text();
        const parsed = parseCSV(text);
        return parsed.length > 0 ? parsed : null;
      } catch (err) {
        return null;
      }
    }

    function readFileAsText(file) {
      if (file.text) return file.text();
      return new Promise(function (resolve, reject) {
        const reader = new FileReader();
        reader.onload = function () { resolve(String(reader.result || '')); };
        reader.onerror = function () { reject(reader.error); };
        reader.readAsText(file);
      });
    }

    async function handleSelectedFiles(fileList) {
      if (!fileList || fileList.length === 0) return;
      const dataByFile = {};
      let loadedCount = 0;

      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        const baseName = file.name.toLowerCase();
        if (CSV_FILES.indexOf(baseName) !== -1) {
          try {
            const text = await readFileAsText(file);
            const parsed = parseCSV(text);
            if (parsed.length > 0) {
              dataByFile[baseName] = parsed;
              loadedCount++;
            }
          } catch (readErr) {
            console.warn('Could not read local CSV:', file.name, readErr);
          }
        } else if (/\.(jpe?g|png|webp|gif|avif)$/i.test(baseName) && window.URL && window.URL.createObjectURL) {
          localBlobUrls[baseName] = window.URL.createObjectURL(file);
        }
      }

      if (loadedCount === 0) {
        showToast('No matching CSV files found in selection');
        return;
      }

      if (localPreviewBanner) localPreviewBanner.hidden = true;
      applyAllData(dataByFile, true);
      showToast('Loaded ' + loadedCount + ' CSV file' + (loadedCount === 1 ? '' : 's') + ' from your folder');
    }

    if (folderInput) {
      folderInput.addEventListener('change', function (e) {
        handleSelectedFiles(e.target.files);
      });
    }

    if (filesInput) {
      filesInput.addEventListener('change', function (e) {
        handleSelectedFiles(e.target.files);
      });
    }

    // Always attempt live fetch from ./content/*.csv
    Promise.all(
      CSV_FILES.map(function (filename) {
        return fetchCSV(filename).then(function (rows) {
          return { filename: filename, rows: rows };
        });
      })
    ).then(function (results) {
      const dataByFile = {};
      let loadedCount = 0;

      results.forEach(function (entry) {
        if (entry.rows) {
          dataByFile[entry.filename] = entry.rows;
          loadedCount++;
        }
      });

      if (loadedCount === 0 && window.location.protocol === 'file:') {
        // Browsers block fetch() for local file:// URLs; show friendly folder picker banner
        if (localPreviewBanner) localPreviewBanner.hidden = false;
        document.body.classList.remove('is-loading');
        return;
      }

      applyAllData(dataByFile, true);
    });
  } catch (err) {
    console.error('Portfolio initialization error:', err);
  }
})();
