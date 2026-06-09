'use strict';

/* ============================================================
   STICKY HEADER
   ============================================================ */
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
  header.classList.toggle('header--scrolled', window.scrollY > 10);
}, { passive: true });

/* ============================================================
   MOBILE MENU
   ============================================================ */
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('nav-menu');

function openMenu() {
  navMenu.classList.add('nav-open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  const firstLink = navMenu.querySelector('a');
  if (firstLink) firstLink.focus();
}

function closeMenu() {
  navMenu.classList.remove('nav-open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  navMenu.classList.contains('nav-open') ? closeMenu() : openMenu();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navMenu.classList.contains('nav-open')) closeMenu();
});

navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => closeMenu());
});

window.addEventListener('resize', () => {
  if (window.innerWidth >= 1024) closeMenu();
}, { passive: true });

document.addEventListener('click', (e) => {
  if (navMenu.classList.contains('nav-open')
      && !navMenu.contains(e.target)
      && !hamburger.contains(e.target)) {
    closeMenu();
  }
});

/* ============================================================
   SMOOTH SCROLL (with sticky header offset)
   ============================================================ */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const target = document.querySelector(link.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  const offset = header.offsetHeight + 12;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
  history.pushState(null, '', link.getAttribute('href'));
});

/* ============================================================
   ACTIVE NAV HIGHLIGHT
   ============================================================ */
const sections = document.querySelectorAll('main section[id]');
const navLinks  = document.querySelectorAll('.header__nav a[href^="#"]');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => {
      link.removeAttribute('aria-current');
      if (link.getAttribute('href') === `#${entry.target.id}`) {
        link.setAttribute('aria-current', 'page');
      }
    });
  });
}, { rootMargin: '-20% 0px -70% 0px' });

sections.forEach(s => navObserver.observe(s));

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let revealObserver = null;

if (reducedMotion) {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in-view'));
} else {
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}

/* ============================================================
   FAQ — dynamic load + accordion
   ============================================================ */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CHEVRON_SVG = `<svg class="faq-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>`;

function initFaqAccordion(list) {
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-question');
    if (!btn) return;
    const item   = btn.closest('.faq-item');
    const answer = item.querySelector('.faq-answer');
    const isOpen = btn.getAttribute('aria-expanded') === 'true';

    list.querySelectorAll('.faq-question').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      b.closest('.faq-item').querySelector('.faq-answer').classList.remove('open');
    });

    if (!isOpen) {
      btn.setAttribute('aria-expanded', 'true');
      answer.classList.add('open');
    }
  });

  list.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const btn = e.target.closest('.faq-question');
    if (!btn) return;
    e.preventDefault();
    const items  = [...list.querySelectorAll('.faq-item')];
    const idx    = items.indexOf(btn.closest('.faq-item'));
    const target = items[e.key === 'ArrowDown' ? idx + 1 : idx - 1];
    target?.querySelector('.faq-question')?.focus();
  });
}

async function loadFaq() {
  const list = document.getElementById('faq-list');
  if (!list) return;

  try {
    const res = await fetch('/api/faq');
    if (!res.ok) throw new Error();
    const { items } = await res.json();

    if (!items.length) {
      list.innerHTML = '<p style="text-align:center;color:var(--muted);padding:32px 0">Въпросите ще бъдат добавени скоро.</p>';
      return;
    }

    list.innerHTML = items.map(item => `
      <div class="faq-item reveal" role="listitem">
        <button class="faq-question" aria-expanded="false"
                aria-controls="faq-${item.id}" id="faq-btn-${item.id}">
          ${escHtml(item.question)}
          ${CHEVRON_SVG}
        </button>
        <div class="faq-answer" id="faq-${item.id}"
             role="region" aria-labelledby="faq-btn-${item.id}">
          <div class="faq-answer__inner">${escHtml(item.answer)}</div>
        </div>
      </div>
    `).join('');

    if (reducedMotion) {
      list.querySelectorAll('.reveal').forEach(el => el.classList.add('in-view'));
    } else if (revealObserver) {
      list.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
    }

    initFaqAccordion(list);

    // Keep FAQPage JSON-LD in sync with actual DB content
    const ldScript = document.getElementById('faqpage-ld');
    if (ldScript) {
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type':    'FAQPage',
        mainEntity: items.map(item => ({
          '@type': 'Question',
          name:    item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      });
    }
  } catch {
    list.innerHTML = '<p style="text-align:center;color:var(--muted);padding:32px 0">Не можаха да се заредят въпросите.</p>';
  }
}

/* ============================================================
   CONTACT FORM
   ============================================================ */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9\s\+\-\(\)]{7,20}$/;

function setFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (!input || !error) return;
  const group = input.closest('.form-group');
  if (message) {
    error.textContent = message;
    group?.classList.add('form-group--error');
  } else {
    error.textContent = '';
    group?.classList.remove('form-group--error');
  }
}

function clearFieldError(inputId, errorId) {
  setFieldError(inputId, errorId, '');
}

function validateContactForm() {
  let valid = true;

  const name    = document.getElementById('cf-name')?.value.trim()    || '';
  const phone   = document.getElementById('cf-phone')?.value.trim()   || '';
  const email   = document.getElementById('cf-email')?.value.trim()   || '';
  const message = document.getElementById('cf-message')?.value.trim() || '';
  const gdpr    = document.getElementById('cf-gdpr')?.checked;

  if (name.length < 2) {
    setFieldError('cf-name', 'cf-name-error', 'Моля, въведете Вашето Иmе (минимум 2 знака).');
    valid = false;
  } else clearFieldError('cf-name', 'cf-name-error');

  if (!PHONE_RE.test(phone)) {
    setFieldError('cf-phone', 'cf-phone-error', 'Моля, въведете валиден телефонен номер.');
    valid = false;
  } else clearFieldError('cf-phone', 'cf-phone-error');

  if (email && !EMAIL_RE.test(email)) {
    setFieldError('cf-email', 'cf-email-error', 'Моля, въведете валиден имейл адрес.');
    valid = false;
  } else clearFieldError('cf-email', 'cf-email-error');

  if (message.length < 5) {
    setFieldError('cf-message', 'cf-message-error', 'Моля, въведете съобщение (минимум 5 знака).');
    valid = false;
  } else clearFieldError('cf-message', 'cf-message-error');

  if (!gdpr) {
    setFieldError('cf-gdpr', 'cf-gdpr-error', 'Необходимо е съгласие за обработка на данните.');
    valid = false;
  } else clearFieldError('cf-gdpr', 'cf-gdpr-error');

  return valid;
}

['cf-name', 'cf-phone', 'cf-email', 'cf-message'].forEach(id => {
  document.getElementById(id)?.addEventListener('blur', validateContactForm);
});

const contactForm = document.getElementById('contact-form');
const cfSuccess   = document.getElementById('cf-success');
const cfErrorMsg  = document.getElementById('cf-error-msg');
const cfSubmitBtn = document.getElementById('cf-submit');

contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validateContactForm()) return;

  const payload = {
    name:    document.getElementById('cf-name').value.trim(),
    phone:   document.getElementById('cf-phone').value.trim(),
    email:   document.getElementById('cf-email').value.trim(),
    service: document.getElementById('cf-service').value,
    message: document.getElementById('cf-message').value.trim(),
    website: document.getElementById('cf-website')?.value || '',
  };

  cfSubmitBtn.disabled    = true;
  cfSubmitBtn.textContent = 'Изпращане…';
  cfErrorMsg.hidden       = true;

  try {
    const res  = await fetch('/api/appointments', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();

    if (res.ok && data.success) {
      contactForm.hidden = true;
      cfSuccess.hidden   = false;
    } else {
      cfErrorMsg.textContent = data.error || 'Грешка при изпращане. Моля, опитайте отново.';
      cfErrorMsg.hidden      = false;
      cfSubmitBtn.disabled    = false;
      cfSubmitBtn.textContent = 'Изпратете запитване';
    }
  } catch {
    cfErrorMsg.textContent  = 'Не може да се осъществи връзка. Моля, обадете се директно на 088 934 9423.';
    cfErrorMsg.hidden       = false;
    cfSubmitBtn.disabled    = false;
    cfSubmitBtn.textContent = 'Изпратете запитване';
  }
});

/* ============================================================
   NEWSLETTER FORM
   ============================================================ */
const nsForm    = document.getElementById('newsletter-form');
const nsSuccess = document.getElementById('ns-success');

nsForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('ns-email')?.value.trim() || '';

  if (!EMAIL_RE.test(email)) {
    setFieldError('ns-email', 'ns-email-error', 'Моля, въведете валиден имейл адрес.');
    return;
  }
  clearFieldError('ns-email', 'ns-email-error');

  const submitBtn = nsForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  try {
    const res  = await fetch('/api/newsletter', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email }),
    });
    const data = await res.json();

    if (res.ok) {
      nsSuccess.textContent = `✓ ${data.message}`;
      nsSuccess.hidden = false;
      nsForm.querySelector('.newsletter__fields').style.display = 'none';
    } else {
      setFieldError('ns-email', 'ns-email-error', data.error || 'Грешка. Опитайте отново.');
      submitBtn.disabled = false;
    }
  } catch {
    setFieldError('ns-email', 'ns-email-error', 'Грешка при свързване. Опитайте отново.');
    submitBtn.disabled = false;
  }
});

/* ============================================================
   DYNAMIC CONTENT (settings, features, services)
   ============================================================ */

function observeNewCards(container) {
  if (!container) return;
  if (reducedMotion) {
    container.querySelectorAll('.reveal').forEach(el => el.classList.add('in-view'));
  } else if (revealObserver) {
    container.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  }
}

async function loadFeatures() {
  const grid = document.getElementById('why-us-grid');
  if (!grid) return;
  try {
    const res = await fetch('/api/features');
    if (!res.ok) return;
    const { items } = await res.json();
    if (!items.length) return;
    grid.innerHTML = items.map(item => `
      <div class="why-card reveal">
        <div class="why-card__icon" aria-hidden="true">${escHtml(item.icon)}</div>
        <h3 class="why-card__title">${escHtml(item.title)}</h3>
        <p>${escHtml(item.body)}</p>
      </div>
    `).join('');
    observeNewCards(grid);
  } catch { /* keep static fallback */ }
}

async function loadReviews() {
  const grid = document.getElementById('reviews-grid');
  if (!grid) return;
  try {
    const res = await fetch('/api/reviews');
    if (!res.ok) return;
    const { items } = await res.json();
    if (!items.length) return;
    grid.innerHTML = items.map(item => {
      const stars = '★'.repeat(Math.min(5, Math.max(1, item.stars)));
      return `
        <article class="review-card reveal" itemscope itemtype="https://schema.org/Review">
          <div class="review-card__stars" aria-label="${escHtml(String(item.stars))} звезди" aria-hidden="true">${stars}</div>
          <blockquote class="review-card__text" itemprop="reviewBody">${escHtml(item.body)}</blockquote>
          <footer class="review-card__footer">
            <span class="review-card__author" itemprop="author" itemscope itemtype="https://schema.org/Person">
              <span itemprop="name">${escHtml(item.author)}</span>
            </span>
            ${item.date_iso
              ? `<time class="review-card__date" itemprop="datePublished" datetime="${escHtml(item.date_iso)}">${escHtml(item.date_label)}</time>`
              : `<span class="review-card__date">${escHtml(item.date_label)}</span>`
            }
          </footer>
        </article>`;
    }).join('');
    observeNewCards(grid);
  } catch { /* keep static fallback */ }
}

async function loadServices() {
  const grid = document.getElementById('services-grid');
  if (!grid) return;
  try {
    const res = await fetch('/api/services');
    if (!res.ok) return;
    const { items } = await res.json();
    if (!items.length) return;
    grid.innerHTML = items.map(item => `
      <article class="service-card reveal">
        <div class="service-card__icon" aria-hidden="true">${escHtml(item.icon)}</div>
        <h3 class="service-card__title">${escHtml(item.title)}</h3>
        <p>${escHtml(item.body)}</p>
      </article>
    `).join('');
    observeNewCards(grid);
  } catch { /* keep static fallback */ }
}

(async () => {
  try {
    const res = await fetch('/api/settings');
    if (!res.ok) return;
    const s = await res.json();

    // Social media
    const fb = document.getElementById('social-facebook');
    const ig = document.getElementById('social-instagram');
    if (fb && s.facebook_url)  { fb.href = s.facebook_url;  fb.style.display = ''; }
    if (ig && s.instagram_url) { ig.href = s.instagram_url; ig.style.display = ''; }

    // Cookie policy footer link — hide if no content
    const cookieLink = document.getElementById('footer-cookie-link');
    if (cookieLink && !s.cookie_policy) cookieLink.style.display = 'none';

    // Hero image
    if (s.hero_image_url) {
      const img = document.getElementById('hero-photo-img');
      const ph  = document.getElementById('hero-photo-placeholder');
      if (img) { img.src = s.hero_image_url; img.style.display = 'block'; }
      if (ph)  { ph.style.display = 'none'; }
    }

    // About image
    if (s.about_image_url) {
      const img = document.getElementById('about-photo-img');
      const ph  = document.getElementById('about-photo-placeholder');
      if (img) { img.src = s.about_image_url; img.style.display = 'block'; }
      if (ph)  { ph.style.display = 'none'; }
    }

    // About text
    const titleEl = document.getElementById('about-section-title');
    const bodyEl  = document.getElementById('about-section-body');
    if (titleEl && s.about_title) titleEl.textContent = s.about_title;
    if (bodyEl && s.about_body)   bodyEl.innerHTML = s.about_body;

    // Hero badge — years of experience
    if (s.experience_years) {
      const badgeNum = document.getElementById('hero-badge-num');
      if (badgeNum) badgeNum.textContent = s.experience_years;
    }

    // Reviews summary
    if (s.reviews_score) {
      const scoreEls = [
        document.getElementById('reviews-score'),
        document.getElementById('hero-trust-score'),
      ];
      scoreEls.forEach(el => { if (el) el.textContent = s.reviews_score; });
    }
    if (s.reviews_count) {
      const reviewsCountEl    = document.getElementById('reviews-count');
      const heroTrustCountEl  = document.getElementById('hero-trust-count');
      if (reviewsCountEl)   reviewsCountEl.textContent  = `от ${s.reviews_count} отзива в Google`;
      if (heroTrustCountEl) heroTrustCountEl.textContent = s.reviews_count;
    }
    if (s.reviews_score || s.reviews_count) {
      const footerEl = document.getElementById('footer-rating-text');
      if (footerEl) footerEl.textContent = `${s.reviews_score || '4.7'} Google рейтинг`;
    }

    // Contact info — phone (update href and text on all tel: links)
    if (s.contact_phone) {
      const digits = s.contact_phone.replace(/\D/g, '');
      const intlHref = `tel:+359${digits.replace(/^0/, '')}`;
      ['map-phone', 'contact-form-phone'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.href = intlHref; el.textContent = s.contact_phone; }
      });
    }

    // Contact address
    if (s.contact_address) {
      const el = document.getElementById('map-address');
      if (el) el.innerHTML = s.contact_address;
    }

    // Contact hours
    if (s.contact_hours) {
      const el = document.getElementById('map-hours');
      if (el) el.textContent = s.contact_hours;
      const el2 = document.getElementById('contact-form-hours');
      if (el2) el2.textContent = s.contact_hours;
    }
    if (s.contact_hours_note) {
      const el = document.getElementById('map-hours-note');
      if (el) el.textContent = s.contact_hours_note;
    }
  } catch { /* settings unavailable — fallback to static content */ }
})();

/* ============================================================
   INIT
   ============================================================ */
loadFaq();
loadFeatures();
loadServices();
loadReviews();
