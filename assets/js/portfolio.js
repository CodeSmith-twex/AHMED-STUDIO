/**
 * ==========================================================================
 * PORTFOLIO.JS — عرض المشاريع، الفلترة، النافذة المنبثقة، ومعرض الصور
 * ==========================================================================
 * يعمل في الصفحة الرئيسية (المشاريع المميزة) وفي صفحة معرض الأعمال (الكل + فلترة).
 */

(function () {
  'use strict';

  const data = window.SITE_DATA;
  const UI = window.AppUI;
  if (!data?.projects || !UI) return;

  const projects = data.projects;
  let currentCategory = 'all';
  let activeLightboxImages = [];
  let activeLightboxIndex = 0;

  /**
   * توليد كود HTML لبطاقة مشروع واحدة
   */
  function createProjectCard(project, options = {}) {
    const { isLead = false, delay = 0 } = options;
    const esc = UI.escapeHtml;
    const delayAttr = delay ? `data-reveal-delay="${delay}"` : '';

    return `
      <article class="project-card ${isLead ? 'project-card--lead' : ''}" data-category="${esc(project.category)}" data-reveal ${delayAttr}>
        <div class="project-card__media" role="button" tabindex="0" data-open-project="${esc(project.id)}" aria-label="عرض تفاصيل مشروع ${esc(project.title)}">
          <img src="${esc(project.cover)}" alt="${esc(project.title)}" loading="lazy" width="800" height="600">
          <div class="project-card__overlay">
            <span class="project-card__quick-label">
              معاينة سريعة
              ${UI.arrowSvg()}
            </span>
            <span class="mono-index" style="color: #F5F4F0;">${esc(project.year)}</span>
          </div>
        </div>
        <div class="project-card__body">
          <div class="project-card__meta">
            <span class="project-card__category">${esc(project.categoryLabel)}</span>
            <span class="mono-index">${esc(project.year)}</span>
          </div>
          <h3 class="project-card__title">
            <a href="project.html?id=${encodeURIComponent(project.id)}">${esc(project.title)}</a>
          </h3>
          <p class="project-card__excerpt">${esc(project.summary)}</p>
          <div class="project-card__footer">
            <button type="button" class="project-card__action" data-open-project="${esc(project.id)}">
              عرض التفاصيل
              ${UI.arrowSvg()}
            </button>
            <a href="project.html?id=${encodeURIComponent(project.id)}" class="mono-index" style="color: var(--color-text-muted); font-size: 0.72rem;" title="فتح في صفحة مستقلة">
              صفحة كاملة ↗
            </a>
          </div>
        </div>
      </article>
    `;
  }

  /**
   * 1. المشاريع المميزة في الصفحة الرئيسية
   */
  function renderFeaturedProjects() {
    const container = document.getElementById('featured-projects-grid');
    if (!container) return;

    const featured = projects.filter((p) => p.featured).slice(0, 4);
    container.innerHTML = featured
      .map((project, index) => createProjectCard(project, { isLead: index === 0, delay: (index % 3) + 1 }))
      .join('');

    bindProjectOpeners(container);
    UI.refreshReveals?.();
  }

  /**
   * 2. أزرار الفلترة في صفحة معرض الأعمال
   */
  function renderFilterButtons() {
    const container = document.getElementById('filter-buttons');
    if (!container || !data.categories) return;

    container.innerHTML = data.categories
      .map((cat) => {
        const count = cat.id === 'all' ? projects.length : projects.filter((p) => p.category === cat.id).length;
        const isActive = cat.id === currentCategory;
        return `
          <button
            type="button"
            class="filter-btn ${isActive ? 'is-active' : ''}"
            data-filter="${UI.escapeHtml(cat.id)}"
            aria-pressed="${isActive}"
          >
            <span>${UI.escapeHtml(cat.label)}</span>
            <span class="filter-btn__count">${count}</span>
          </button>
        `;
      })
      .join('');

    container.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        if (filter === currentCategory) return;
        currentCategory = filter;

        container.querySelectorAll('.filter-btn').forEach((b) => {
          const active = b.getAttribute('data-filter') === currentCategory;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        renderPortfolioGrid(true);
      });
    });
  }

  /**
   * 3. شبكة معرض الأعمال مع حركة انتقال سلسة عند الفلترة
   */
  function renderPortfolioGrid(animate = false) {
    const grid = document.getElementById('portfolio-grid');
    const status = document.getElementById('filter-status');
    const empty = document.getElementById('portfolio-empty');
    if (!grid) return;

    const filtered = currentCategory === 'all' ? projects : projects.filter((p) => p.category === currentCategory);

    const draw = () => {
      if (!filtered.length) {
        grid.innerHTML = '';
        empty?.classList.add('is-visible');
      } else {
        empty?.classList.remove('is-visible');
        grid.innerHTML = filtered
          .map((project, index) => createProjectCard(project, { delay: (index % 3) + 1 }))
          .join('');
        bindProjectOpeners(grid);
        // جعل البطاقات مرئية فوراً بعد الفلترة دون انتظار تمرير
        grid.querySelectorAll('[data-reveal]').forEach((el) => {
          requestAnimationFrame(() => el.classList.add('is-visible'));
        });
      }

      if (status) {
        status.textContent = `عرض ${filtered.length} من أصل ${projects.length} مشاريع`;
      }
    };

    if (animate) {
      grid.querySelectorAll('.project-card').forEach((card) => card.classList.add('is-filtering-out'));
      setTimeout(draw, 190);
    } else {
      draw();
    }
  }

  /**
   * 4. ربط أحداث فتح نافذة تفاصيل المشروع
   */
  function bindProjectOpeners(scope = document) {
    scope.querySelectorAll('[data-open-project]').forEach((el) => {
      const handler = () => {
        const id = el.getAttribute('data-open-project');
        const project = projects.find((p) => p.id === id);
        if (project) openProjectModal(project);
      };

      el.addEventListener('click', handler);
      if (el.getAttribute('role') === 'button') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handler();
          }
        });
      }
    });
  }

  /**
   * 5. إنشاء وإدارة النافذة المنبثقة (Project Quick-View Modal)
   */
  function ensureModal() {
    let modal = document.getElementById('project-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'project-modal';
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="modal__backdrop" data-modal-close></div>
      <div class="modal__dialog" role="document">
        <div class="modal__topbar">
          <span class="mono-index" id="modal-category-meta" style="color: var(--color-blue);"></span>
          <button type="button" class="modal__close" data-modal-close aria-label="إغلاق النافذة">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="modal__content" id="modal-content"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelectorAll('[data-modal-close]').forEach((el) => {
      el.addEventListener('click', closeProjectModal);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const lightbox = document.getElementById('app-lightbox');
        if (lightbox?.classList.contains('is-open')) {
          closeLightbox();
          return;
        }
        if (modal.classList.contains('is-open')) {
          closeProjectModal();
        }
      }
    });

    return modal;
  }

  function openProjectModal(project) {
    const modal = ensureModal();
    const content = document.getElementById('modal-content');
    const metaTop = document.getElementById('modal-category-meta');
    const esc = UI.escapeHtml;
    const gallery = project.gallery?.length ? project.gallery : [{ src: project.cover, caption: project.title }];

    metaTop.textContent = `${project.categoryLabel}  /  ${project.year}`;

    content.innerHTML = `
      <div class="modal__gallery-main" id="modal-main-image-wrap" role="button" tabindex="0" aria-label="تكبير الصورة">
        <img src="${esc(gallery[0].src)}" alt="${esc(gallery[0].caption)}" id="modal-main-image">
        <span class="modal__zoom-hint">انقر لتكبير الصورة</span>
      </div>

      ${
        gallery.length > 1
          ? `<div class="modal__thumbs" role="tablist" aria-label="معرض صور المشروع">
              ${gallery
                .map(
                  (img, i) => `
                  <button type="button" class="modal__thumb ${i === 0 ? 'is-active' : ''}" data-thumb-index="${i}" aria-label="صورة ${i + 1}">
                    <img src="${esc(img.src)}" alt="${esc(img.caption)}">
                  </button>`
                )
                .join('')}
            </div>`
          : ''
      }

      <div class="modal__grid">
        <div>
          <h2 class="modal__title">${esc(project.title)}</h2>
          <p class="modal__desc">${esc(project.description)}</p>

          <h3 class="modal__section-label">أهداف التصميم والتنفيذ</h3>
          <ul class="modal__objectives">
            ${(project.objectives || []).map((obj) => `<li>${esc(obj)}</li>`).join('')}
          </ul>

          <div class="modal__actions">
            <a href="project.html?id=${encodeURIComponent(project.id)}" class="btn btn--primary">
              فتح صفحة المشروع الكاملة
              ${UI.arrowSvg()}
            </a>
            <a href="${UI.getWhatsAppUrl(`مرحباً، أعجبني مشروع "${project.title}" وأود مناقشة مشروع مشابه.`)}" target="_blank" rel="noopener noreferrer" class="btn btn--outline">
              اطلب مشروعاً مشابهاً
            </a>
          </div>
        </div>

        <aside class="modal__meta-box">
          <div class="modal__meta-row">
            <span class="modal__meta-key">العميل</span>
            <span class="modal__meta-val">${esc(project.client)}</span>
          </div>
          <div class="modal__meta-row">
            <span class="modal__meta-key">الدور</span>
            <span class="modal__meta-val">${esc(project.role)}</span>
          </div>
          <div class="modal__meta-row">
            <span class="modal__meta-key">السنة والمدة</span>
            <span class="modal__meta-val">${esc(project.year)} · ${esc(project.duration)}</span>
          </div>
          <div class="modal__meta-row">
            <span class="modal__meta-key">المخرجات</span>
            <div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-top:0.3rem;">
              ${(project.deliverables || []).map((d) => `<span class="tag">${esc(d)}</span>`).join('')}
            </div>
          </div>
        </aside>
      </div>
    `;

    // تبديل الصور المصغرة داخل النافذة
    let currentIndex = 0;
    const mainImg = document.getElementById('modal-main-image');
    const mainWrap = document.getElementById('modal-main-image-wrap');

    content.querySelectorAll('[data-thumb-index]').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        currentIndex = Number(thumb.getAttribute('data-thumb-index'));
        mainImg.style.opacity = '0.25';
        setTimeout(() => {
          mainImg.src = gallery[currentIndex].src;
          mainImg.alt = gallery[currentIndex].caption;
          mainImg.style.opacity = '1';
        }, 140);
        content.querySelectorAll('[data-thumb-index]').forEach((t, i) => t.classList.toggle('is-active', i === currentIndex));
      });
    });

    const openZoom = () => openLightbox(gallery, currentIndex);
    mainWrap?.addEventListener('click', openZoom);
    mainWrap?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openZoom();
      }
    });

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  /**
   * 6. عارض الصور بملء الشاشة (Lightbox) — متاح أيضاً لصفحة project.html
   */
  function ensureLightbox() {
    let lb = document.getElementById('app-lightbox');
    if (lb) return lb;

    lb = document.createElement('div');
    lb.id = 'app-lightbox';
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-hidden', 'true');
    lb.innerHTML = `
      <button type="button" class="lightbox__btn lightbox__close" data-lb-close aria-label="إغلاق التكبير">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
      <button type="button" class="lightbox__btn lightbox__prev" data-lb-prev aria-label="الصورة السابقة">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
      <img class="lightbox__img" id="lightbox-img" src="" alt="">
      <p class="lightbox__caption" id="lightbox-caption"></p>
      <button type="button" class="lightbox__btn lightbox__next" data-lb-next aria-label="الصورة التالية">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
      </button>
    `;
    document.body.appendChild(lb);

    lb.querySelector('[data-lb-close]').addEventListener('click', closeLightbox);
    lb.querySelector('[data-lb-prev]').addEventListener('click', () => stepLightbox(-1));
    lb.querySelector('[data-lb-next]').addEventListener('click', () => stepLightbox(1));
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') stepLightbox(-1);
      if (e.key === 'ArrowLeft') stepLightbox(1);
    });

    return lb;
  }

  function openLightbox(images, startIndex = 0) {
    if (!images?.length) return;
    activeLightboxImages = images;
    activeLightboxIndex = startIndex;
    const lb = ensureLightbox();
    updateLightboxView();

    const showNav = images.length > 1;
    lb.querySelector('[data-lb-prev]').style.display = showNav ? 'grid' : 'none';
    lb.querySelector('[data-lb-next]').style.display = showNav ? 'grid' : 'none';

    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function stepLightbox(dir) {
    if (!activeLightboxImages.length) return;
    activeLightboxIndex = (activeLightboxIndex + dir + activeLightboxImages.length) % activeLightboxImages.length;
    updateLightboxView();
  }

  function updateLightboxView() {
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    const item = activeLightboxImages[activeLightboxIndex];
    if (!img || !item) return;
    img.src = item.src;
    img.alt = item.caption || '';
    cap.textContent = `${item.caption || ''} (${activeLightboxIndex + 1} / ${activeLightboxImages.length})`;
  }

  function closeLightbox() {
    const lb = document.getElementById('app-lightbox');
    if (!lb) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    const modal = document.getElementById('project-modal');
    if (!modal?.classList.contains('is-open')) {
      document.body.classList.remove('no-scroll');
    }
  }

  // إتاحة Lightbox لصفحة تفاصيل المشروع
  window.AppLightbox = { open: openLightbox, close: closeLightbox };

  document.addEventListener('DOMContentLoaded', () => {
    renderFeaturedProjects();
    // قراءة فلتر مبدئي من رابط URL إن وجد (مثال: portfolio.html?cat=web)
    const urlCat = new URLSearchParams(window.location.search).get('cat');
    if (urlCat && data.categories?.some((c) => c.id === urlCat)) {
      currentCategory = urlCat;
    }
    renderFilterButtons();
    renderPortfolioGrid(false);
  });
})();
