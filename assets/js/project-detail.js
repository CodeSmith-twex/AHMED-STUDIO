/**
 * ==========================================================================
 * PROJECT-DETAIL.JS — عرض صفحة تفاصيل المشروع المستقلة (project.html?id=...)
 * ==========================================================================
 */

(function () {
  'use strict';

  const container = document.getElementById('project-detail-root');
  const data = window.SITE_DATA;
  const UI = window.AppUI;
  if (!container || !data?.projects || !UI) return;

  const esc = UI.escapeHtml;
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('id');

  let index = data.projects.findIndex((p) => p.id === projectId);
  if (index === -1) index = 0;

  const project = data.projects[index];
  const prevProject = data.projects[(index - 1 + data.projects.length) % data.projects.length];
  const nextProject = data.projects[(index + 1) % data.projects.length];
  const gallery = project.gallery?.length ? project.gallery : [{ src: project.cover, caption: project.title }];

  // تحديث عنوان التبويب والوصف لتحسين تجربة التصفح
  document.title = `${project.title} | ${data.profile.name}`;

  container.innerHTML = `
    <section class="project-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="مسار التنقل">
          <a href="index.html">الرئيسية</a>
          <span aria-hidden="true">/</span>
          <a href="portfolio.html">الأعمال</a>
          <span aria-hidden="true">/</span>
          <span>${esc(project.categoryLabel)}</span>
        </nav>

        <h1 class="project-hero__title" data-reveal>${esc(project.title)}</h1>
        <p class="project-hero__subtitle" data-reveal data-reveal-delay="1">${esc(project.summary)}</p>

        <div class="project-meta-grid" data-reveal data-reveal-delay="2">
          <div>
            <span class="project-meta-item__label">العميل</span>
            <span class="project-meta-item__value">${esc(project.client)}</span>
          </div>
          <div>
            <span class="project-meta-item__label">التصنيف</span>
            <span class="project-meta-item__value">${esc(project.categoryLabel)}</span>
          </div>
          <div>
            <span class="project-meta-item__label">الدور</span>
            <span class="project-meta-item__value">${esc(project.role)}</span>
          </div>
          <div>
            <span class="project-meta-item__label">السنة والمدة</span>
            <span class="project-meta-item__value">${esc(project.year)} · ${esc(project.duration)}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section--compact" style="padding-top: 0;">
      <div class="container">
        <figure class="project-cover-frame" data-open-lb="0" role="button" tabindex="0" aria-label="تكبير صورة المشروع الرئيسية" data-reveal>
          <img src="${esc(project.cover)}" alt="${esc(project.title)}">
        </figure>
      </div>
    </section>

    <section class="container">
      <div class="project-body-grid">
        <div data-reveal>
          <h2>نبذة عن المشروع</h2>
          <p style="font-size: var(--text-md); margin-bottom: 2rem;">${esc(project.description)}</p>

          <h2 style="margin-top: 2rem;">أهداف التصميم والتنفيذ</h2>
          <ul class="modal__objectives">
            ${(project.objectives || []).map((obj) => `<li style="font-size: var(--text-base);">${esc(obj)}</li>`).join('')}
          </ul>
        </div>

        <aside class="modal__meta-box" data-reveal data-reveal-delay="1">
          <div class="modal__meta-row">
            <span class="modal__meta-key">المخرجات الأساسية</span>
            <div style="display:flex; flex-wrap:wrap; gap:0.45rem; margin-top:0.45rem;">
              ${(project.deliverables || []).map((d) => `<span class="tag">${esc(d)}</span>`).join('')}
            </div>
          </div>
          <div class="modal__meta-row">
            <span class="modal__meta-key">هل تبحث عن نتيجة مشابهة؟</span>
            <p style="font-size: var(--text-sm); margin-top: 0.35rem;">يسعدني مناقشة تفاصيل مشروعك وتقديم تصور بصري ورقمي يناسب علامتك.</p>
          </div>
          <div style="display:flex; flex-direction:column; gap:0.65rem; margin-top:0.5rem;">
            <a href="${UI.getWhatsAppUrl(`مرحباً، شاهدت مشروع "${project.title}" وأرغب في الاستفسار عن مشروع مشابه.`)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">
              تواصل عبر واتساب
            </a>
            <a href="contact.html" class="btn btn--outline">
              اطلب عرض سعر
              ${UI.arrowSvg()}
            </a>
          </div>
        </aside>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-header__meta">
              <span class="mono-index">01</span>
              <span class="section-header__line"></span>
              <span class="section-header__eyebrow">معرض المشروع</span>
            </div>
            <h2 class="section-header__title">صور وتفاصيل مختارة</h2>
          </div>
          <span class="mono-index" style="color: var(--color-text-muted);">${gallery.length} IMAGES</span>
        </div>

        <div class="project-gallery-grid">
          ${gallery
            .map(
              (item, idx) => `
              <figure data-reveal data-reveal-delay="${(idx % 2) + 1}">
                <div class="project-gallery-item" data-open-lb="${idx}" role="button" tabindex="0" aria-label="تكبير صورة ${esc(item.caption)}">
                  <img src="${esc(item.src)}" alt="${esc(item.caption)}" loading="lazy">
                </div>
                <figcaption style="font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: 0.65rem;">
                  ${esc(item.caption)}
                </figcaption>
              </figure>`
            )
            .join('')}
        </div>

        <nav class="project-nav-footer" aria-label="التنقل بين المشاريع">
          <a href="project.html?id=${encodeURIComponent(prevProject.id)}" class="project-nav-card">
            <span class="project-nav-card__dir">→ المشروع السابق</span>
            <span class="project-nav-card__title">${esc(prevProject.title)}</span>
          </a>
          <a href="project.html?id=${encodeURIComponent(nextProject.id)}" class="project-nav-card project-nav-card--next">
            <span class="project-nav-card__dir">المشروع التالي ←</span>
            <span class="project-nav-card__title">${esc(nextProject.title)}</span>
          </a>
        </nav>
      </div>
    </section>
  `;

  // ربط التكبير Lightbox
  container.querySelectorAll('[data-open-lb]').forEach((el) => {
    const trigger = () => {
      const idx = Number(el.getAttribute('data-open-lb'));
      window.AppLightbox?.open(gallery, idx);
    };
    el.addEventListener('click', trigger);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger();
      }
    });
  });

  UI.refreshReveals?.();
})();
