/**
 * ==========================================================================
 * MAIN.JS — الوظائف المشتركة لجميع الصفحات
 * ==========================================================================
 * يتولى: ترويسة التمرير، قائمة الجوال، تفعيل الروابط الحالية،
 * حركات الظهور عند التمرير، زر العودة للأعلى، الإشعارات السريعة،
 * ومزامنة روابط التواصل والواتساب من ملف data.js.
 */

(function () {
  'use strict';

  // إضافة كلاس js-ready لتمكين حركات الظهور بأمان
  document.documentElement.classList.add('js-ready');

  const data = window.SITE_DATA;

  /**
   * 1. أدوات مساعدة عامة (متاحة لباقي الملفات عبر window.AppUI)
   */
  const AppUI = {
    getWhatsAppUrl(customMessage) {
      const num = data?.profile?.whatsappNumber || '966504187428';
      const msg = customMessage || data?.profile?.whatsappDefaultMsg || 'مرحباً';
      return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    },

    showToast(message) {
      let toast = document.getElementById('app-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'app-toast';
        toast.className = 'toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
      }
      toast.textContent = message;
      toast.classList.add('is-visible');
      clearTimeout(toast._timer);
      toast._timer = setTimeout(() => {
        toast.classList.remove('is-visible');
      }, 2800);
    },

    escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    arrowSvg() {
      return `<svg class="icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`;
    },

    getSocialIcon(label) {
      const key = String(label || '').toLowerCase();
      if (key.includes('instagram')) {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"></circle></svg>`;
      }
      if (key.includes('behance')) {
        return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.6 11.1c.9-.5 1.4-1.3 1.4-2.4 0-2-1.5-2.9-3.9-2.9H2v12.4h5.3c2.5 0 4.3-1.2 4.3-3.6 0-1.7-.8-2.9-2-3.5zM4.6 8h2.2c1 0 1.7.4 1.7 1.3s-.6 1.3-1.7 1.3H4.6V8zm2.4 7.9H4.6v-3.1h2.5c1.1 0 1.9.5 1.9 1.6 0 1-.7 1.5-2 1.5zM15.1 7.2h4.7V8.7h-4.7V7.2zm2.5 2.4c-2.8 0-4.6 2-4.6 4.7 0 2.9 1.8 4.6 4.7 4.6 2.1 0 3.7-1 4.3-2.9h-2.3c-.3.7-1 1-1.9 1-1.3 0-2.1-.7-2.2-2h6.5c.1-3.1-1.5-5.4-4.5-5.4zm-2.1 3.7c.2-1.1 1-1.8 2.1-1.8s1.9.7 2 1.8h-4.1z"/></svg>`;
      }
      if (key.includes('linkedin')) {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>`;
      }
      if (key.includes('github')) {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>`;
      }
      if (key.includes('twitter') || key.includes('x /') || key === 'x') {
        return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`;
      }
      if (key.includes('dribbble')) {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32"></path></svg>`;
      }
      if (key.includes('whatsapp')) {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`;
      }
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`;
    }
  };

  window.AppUI = AppUI;

  /**
   * 2. مزامنة روابط التواصل والواتساب والبريد تلقائياً من data.js
   */
  function hydrateProfileLinks() {
    if (!data?.profile) return;

    const waLinks = document.querySelectorAll('[data-whatsapp-link]');
    waLinks.forEach((link) => {
      const customMsg = link.getAttribute('data-whatsapp-msg');
      link.setAttribute('href', AppUI.getWhatsAppUrl(customMsg));
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });

    document.querySelectorAll('[data-profile-email]').forEach((el) => {
      el.textContent = data.profile.email;
      if (el.tagName === 'A') {
        el.setAttribute('href', `mailto:${data.profile.email}`);
      }
    });

    document.querySelectorAll('[data-profile-phone]').forEach((el) => {
      el.textContent = data.profile.phoneDisplay;
    });

    document.querySelectorAll('[data-current-year]').forEach((el) => {
      el.textContent = new Date().getFullYear();
    });

    // تعبئة أيقونات التواصل الاجتماعي في التذييل لجميع الصفحات تلقائياً
    const footerSocials = document.querySelectorAll('[data-footer-socials]');
    if (footerSocials.length && data.profile.socials?.length) {
      const html = data.profile.socials
        .map(
          (item) => `
          <a
            href="${AppUI.escapeHtml(item.url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-social-link"
            aria-label="${AppUI.escapeHtml(item.label)}"
            title="${AppUI.escapeHtml(item.label)}"
          >
            ${AppUI.getSocialIcon(item.label)}
          </a>`
        )
        .join('');

      footerSocials.forEach((container) => {
        container.innerHTML = html;
      });
    }
  }

  /**
   * 3. سلوك الترويسة عند التمرير
   */
  function initHeaderScroll() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /**
   * 4. تمييز رابط الصفحة النشطة تلقائياً
   */
  function highlightActiveNav() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.site-nav__link, .mobile-drawer__link').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;
      const isProjectSub = currentPath === 'project.html' && href === 'portfolio.html';
      const isMatch = href === currentPath || (currentPath === '' && href === 'index.html') || isProjectSub;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /**
   * 5. قائمة الجوال المنبثقة (Mobile Drawer)
   */
  function initMobileDrawer() {
    const toggle = document.querySelector('.menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    const closeBtns = drawer.querySelectorAll('[data-drawer-close]');
    const links = drawer.querySelectorAll('a');

    const openDrawer = () => {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
    };

    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
    };

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('is-open');
      isOpen ? closeDrawer() : openDrawer();
    });

    closeBtns.forEach((btn) => btn.addEventListener('click', closeDrawer));
    links.forEach((link) => link.addEventListener('click', closeDrawer));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
        toggle.focus();
      }
    });
  }

  /**
   * 6. حركات الظهور عند التمرير (IntersectionObserver)
   */
  function initScrollReveal() {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08
      }
    );

    elements.forEach((el) => observer.observe(el));
  }

  // تصدير دالة إعادة المراقبة للعناصر المولدة ديناميكياً
  window.AppUI.refreshReveals = initScrollReveal;

  /**
   * 7. تأثير حركة لطيف للتكوين البصري في القسم الافتتاحي (سطح المكتب فقط)
   */
  function initHeroParallax() {
    const visual = document.querySelector('[data-hero-parallax]');
    if (!visual) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const frame = visual.querySelector('.hero__frame');
    const floatCard = visual.querySelector('.hero__float-card');
    if (!frame) return;

    visual.addEventListener('mousemove', (e) => {
      const rect = visual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      frame.style.transform = `translate3d(${x * -8}px, ${y * -8}px, 0)`;
      if (floatCard) {
        floatCard.style.transform = `translate3d(${x * 12}px, ${y * 10}px, 0)`;
      }
    });

    visual.addEventListener('mouseleave', () => {
      frame.style.transform = '';
      if (floatCard) floatCard.style.transform = '';
    });
  }

  /**
   * 8. التمرير السلس لروابط الهاش الداخلية وزر العودة للأعلى
   */
  function initSmoothActions() {
    document.querySelectorAll('[data-scroll-top]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const email = data?.profile?.email || '';
        try {
          await navigator.clipboard.writeText(email);
          AppUI.showToast('تم نسخ البريد الإلكتروني بنجاح');
        } catch {
          AppUI.showToast(`البريد الإلكتروني: ${email}`);
        }
      });
    });
  }

  /**
   * 9. تعبئة صفحة "من أنا" ديناميكياً من data.js (المهارات، الخطوات، الأدوات)
   */
  function hydrateAboutPage() {
    const webSkills = document.getElementById('skills-web');
    const printSkills = document.getElementById('skills-print');
    const processList = document.getElementById('process-list');
    const toolsGrid = document.getElementById('tools-grid');

    if (webSkills && data?.skills?.web) {
      webSkills.innerHTML = data.skills.web
        .map(
          (skill) => `
          <div class="skill-bar">
            <div class="skill-bar__header">
              <span>${AppUI.escapeHtml(skill.name)}</span>
              <span class="mono-index">${skill.level}%</span>
            </div>
            <div class="skill-bar__track" role="progressbar" aria-valuenow="${skill.level}" aria-valuemin="0" aria-valuemax="100">
              <div class="skill-bar__fill" style="transform: scaleX(${skill.level / 100});"></div>
            </div>
          </div>`
        )
        .join('');
    }

    if (printSkills && data?.skills?.print) {
      printSkills.innerHTML = data.skills.print
        .map(
          (skill) => `
          <div class="skill-bar">
            <div class="skill-bar__header">
              <span>${AppUI.escapeHtml(skill.name)}</span>
              <span class="mono-index">${skill.level}%</span>
            </div>
            <div class="skill-bar__track" role="progressbar" aria-valuenow="${skill.level}" aria-valuemin="0" aria-valuemax="100">
              <div class="skill-bar__fill" style="transform: scaleX(${skill.level / 100});"></div>
            </div>
          </div>`
        )
        .join('');
    }

    if (processList && data?.process) {
      processList.innerHTML = data.process
        .map(
          (step, idx) => `
          <article class="process-step" data-reveal data-reveal-delay="${Math.min(idx + 1, 5)}">
            <span class="process-step__num">${AppUI.escapeHtml(step.num)}</span>
            <h3 class="process-step__title">${AppUI.escapeHtml(step.title)}</h3>
            <p class="process-step__desc">${AppUI.escapeHtml(step.desc)}</p>
          </article>`
        )
        .join('');
    }

    if (toolsGrid && data?.tools) {
      toolsGrid.innerHTML = data.tools
        .map(
          (tool, idx) => `
          <div class="tool-card" data-reveal data-reveal-delay="${(idx % 4) + 1}">
            <span class="tool-card__abbr">${AppUI.escapeHtml(tool.abbr)}</span>
            <h3 class="tool-card__name">${AppUI.escapeHtml(tool.name)}</h3>
            <p class="tool-card__role">${AppUI.escapeHtml(tool.role)}</p>
          </div>`
        )
        .join('');
    }
  }

  // التشغيل عند جاهزية DOM
  document.addEventListener('DOMContentLoaded', () => {
    hydrateProfileLinks();
    initHeaderScroll();
    highlightActiveNav();
    initMobileDrawer();
    initHeroParallax();
    initSmoothActions();
    hydrateAboutPage();
    initScrollReveal();
  });
})();
