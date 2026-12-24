/**
 * ==========================================================================
 * CONTACT.JS — التحقق من نموذج التواصل، بناء رسالة واتساب، وروابط التواصل
 * ==========================================================================
 */

(function () {
  'use strict';

  const data = window.SITE_DATA;
  const UI = window.AppUI;

  /**
   * 1. عرض روابط الشبكات الاجتماعية في صفحة التواصل
   */
  function renderSocialLinks() {
    const container = document.getElementById('social-links-list');
    if (!container || !data?.profile?.socials) return;

    container.innerHTML = data.profile.socials
      .map(
        (item) => `
        <a href="${UI.escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="social-link" aria-label="${UI.escapeHtml(item.label)}" title="${UI.escapeHtml(item.handle || item.label)}">
          ${UI.getSocialIcon(item.label)}
          <span>${UI.escapeHtml(item.label)}</span>
        </a>`
      )
      .join('');
  }

  /**
   * 2. التحقق التفاعلي من نموذج التواصل
   */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    if (!form) return;

    const fields = {
      name: {
        el: form.querySelector('#contact-name'),
        validate: (v) => v.trim().length >= 2,
        message: 'يرجى إدخال الاسم الكامل (حرفين على الأقل).'
      },
      email: {
        el: form.querySelector('#contact-email'),
        validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
        message: 'يرجى إدخال بريد إلكتروني صحيح.'
      },
      service: {
        el: form.querySelector('#contact-service'),
        validate: (v) => v.trim() !== '',
        message: 'يرجى اختيار نوع الخدمة المطلوبة.'
      },
      message: {
        el: form.querySelector('#contact-message'),
        validate: (v) => v.trim().length >= 12,
        message: 'يرجى كتابة تفاصيل المشروع (12 حرفاً على الأقل).'
      }
    };

    const setError = (key, hasError) => {
      const { el, message } = fields[key];
      const group = el.closest('.form-group');
      const errorEl = group?.querySelector('.form-error');
      group?.classList.toggle('has-error', hasError);
      el.classList.toggle('is-invalid', hasError);
      el.setAttribute('aria-invalid', hasError ? 'true' : 'false');
      if (errorEl) errorEl.textContent = hasError ? message : '';
    };

    // التحقق الفوري أثناء الكتابة بعد أول خطأ
    Object.keys(fields).forEach((key) => {
      const { el, validate } = fields[key];
      el.addEventListener('blur', () => {
        if (el.value.trim() !== '') {
          setError(key, !validate(el.value));
        }
      });
      el.addEventListener('input', () => {
        if (el.classList.contains('is-invalid') && validate(el.value)) {
          setError(key, false);
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let firstInvalid = null;
      let isValid = true;

      Object.keys(fields).forEach((key) => {
        const { el, validate } = fields[key];
        const valid = validate(el.value);
        setError(key, !valid);
        if (!valid) {
          isValid = false;
          if (!firstInvalid) firstInvalid = el;
        }
      });

      if (!isValid) {
        firstInvalid?.focus();
        UI.showToast('يرجى مراجعة الحقول المظللة باللون الأحمر.');
        return;
      }

      const nameVal = fields.name.el.value.trim();
      const emailVal = fields.email.el.value.trim();
      const serviceVal = fields.service.el.options[fields.service.el.selectedIndex].text;
      const msgVal = fields.message.el.value.trim();

      const waSummary = [
        `مرحباً، أنا ${nameVal}`,
        `البريد: ${emailVal}`,
        `نوع الخدمة: ${serviceVal}`,
        `تفاصيل المشروع: ${msgVal}`
      ].join('\n');

      const waUrl = UI.getWhatsAppUrl(waSummary);

      // إرسال مباشر وفوري عبر واتساب بدون خطوة تأكيد إضافية
      const popup = window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!popup) {
        window.location.href = waUrl;
      }

      // إظهار إشعار مختصر وتفريغ النموذج
      feedback?.classList.add('is-visible');
      form.reset();
      UI.showToast('تم تحويل رسالتك مباشرة إلى واتساب.');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderSocialLinks();
    initContactForm();
  });
})();
