(function () {
  document.documentElement.classList.add('js');
  const config = window.STORE_CONFIG || {};
  const modal = document.getElementById('site-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalContent = document.getElementById('modal-content');
  const modalIcon = document.getElementById('modal-icon');
  const checkoutStatus = document.getElementById('checkout-status');
  const priceNode = document.getElementById('product-price');
  const yearNode = document.getElementById('year');
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const lightbox = document.getElementById('preview-lightbox');
  const lightboxImage = document.getElementById('lightbox-image');

  if (yearNode) yearNode.textContent = new Date().getFullYear();
  if (priceNode && config.priceDisplay) priceNode.textContent = config.priceDisplay;
  if (checkoutStatus && config.checkoutUrl) checkoutStatus.textContent = 'Płatność i dostawa zostaną obsłużone przez wybraną platformę sprzedażową.';
  document.querySelectorAll('[data-legal=terms]').forEach((a) => { if (config.termsUrl) { a.href = config.termsUrl; a.target = '_blank'; a.rel = 'noopener noreferrer'; } });
  document.querySelectorAll('[data-legal=privacy]').forEach((a) => { if (config.privacyUrl) { a.href = config.privacyUrl; a.target = '_blank'; a.rel = 'noopener noreferrer'; } });
  document.querySelectorAll('[data-legal=contact]').forEach((a) => { if (config.sellerEmail && !config.sellerEmail.startsWith('[')) a.href = 'mailto:' + config.sellerEmail; });


  // czysty adres: randkujnormalnie.pl zamiast /index.html#top
  try {
    let path = location.pathname, hash = location.hash;
    if (path.endsWith('/index.html')) path = path.slice(0, -'index.html'.length);
    if (hash === '#top') hash = '';
    if (path !== location.pathname || hash !== location.hash) history.replaceState(null, '', path + location.search + hash);
  } catch (e) {}

  function openModal(title, html, icon = '♡') {
    modalTitle.textContent = title;
    modalContent.innerHTML = html;
    modalIcon.textContent = icon;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const close = modal.querySelector('.modal-close');
    if (close) close.focus();
  }
  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function legalModal(kind) {
    const labels = {
      seller: ['Dane sprzedawcy', (config.sellerName && !config.sellerName.startsWith('[') ? config.sellerName + '. ' : '') + 'W tym miejscu należy umieścić pełne dane sprzedawcy: nazwę lub imię i nazwisko, adres prowadzenia działalności oraz dane wymagane przepisami. Wpisz je przed publikacją strony.'],
      terms: ['Regulamin sprzedaży', 'Dodaj adres do własnego, zatwierdzonego regulaminu sklepu. Określ m.in. sprzedawcę, cenę, sposób płatności, dostawę treści cyfrowej, procedurę reklamacji oraz zasady odstąpienia od umowy.'],
      privacy: ['Polityka prywatności', 'Dodaj adres do własnej polityki prywatności, opisującej administratora danych, cele i podstawy przetwarzania, odbiorców, okres przechowywania oraz prawa użytkowników.'],
      contact: ['Kontakt', config.sellerEmail && !config.sellerEmail.startsWith('[') ? `Adres kontaktowy: ${config.sellerEmail}` : 'Uzupełnij adres e-mail do kontaktu w pliku config.js przed publikacją strony.']
    };
    const [title, body] = labels[kind] || ['Informacja', 'Uzupełnij tę sekcję przed publikacją.'];
    const url = kind === 'terms' ? config.termsUrl : kind === 'privacy' ? config.privacyUrl : '';
    const contact = kind === 'contact' && config.sellerEmail && !config.sellerEmail.startsWith('[') ? `<a class="button button-primary modal-action" href="mailto:${encodeURIComponent(config.sellerEmail)}">Napisz e-mail</a>` : '';
    const link = url ? `<a class="button button-primary modal-action" href="${url}" target="_blank" rel="noopener">Otwórz dokument ↗</a>` : '';
    openModal(title, `<p>${body}</p>${contact}${link}`, 'i');
  }


  function consentModal() {
    const terms = config.termsUrl || 'regulamin.html';
    openModal('Zanim przejdziesz do płatności', `
      <p>E-book to plik PDF, który dostajesz od razu po opłaceniu zamówienia.</p>
      <label class="consent-box">
        <input type="checkbox" id="consent-check">
        <span>Wyrażam zgodę na dostarczenie e-booka (treści cyfrowej) przed upływem 14 dni na odstąpienie od umowy i przyjmuję do wiadomości, że po jego dostarczeniu <b>tracę prawo odstąpienia od umowy</b>. Akceptuję <a href="${terms}" target="_blank" rel="noopener">regulamin</a>.</span>
      </label>
      <a class="button button-primary button-full modal-action consent-go is-disabled" id="consent-go" href="${config.checkoutUrl}" target="_blank" rel="noopener noreferrer" aria-disabled="true">Przejdź do płatności ↗</a>
      <p class="consent-small">Płatność i dostarczenie pliku obsługuje platforma Naffy.</p>`, '✓');
    const check = document.getElementById('consent-check');
    const go = document.getElementById('consent-go');
    check.addEventListener('change', () => {
      go.classList.toggle('is-disabled', !check.checked);
      go.setAttribute('aria-disabled', check.checked ? 'false' : 'true');
    });
    go.addEventListener('click', (event) => {
      if (!check.checked) { event.preventDefault(); check.focus(); check.parentElement.classList.add('shake'); setTimeout(() => check.parentElement.classList.remove('shake'), 500); return; }
      setTimeout(closeModal, 300);
    });
    check.focus();
  }

  document.querySelectorAll('[data-buy]').forEach((button) => {
    if (config.checkoutUrl) {
      button.setAttribute('href', config.checkoutUrl);
      button.setAttribute('target', '_blank');
      button.setAttribute('rel', 'noopener noreferrer');
      button.addEventListener('click', (event) => {
        event.preventDefault();
        consentModal();
      });
    } else {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        openModal('Sprzedaż nie jest jeszcze podłączona', '<p>Strona jest gotowa do prezentacji produktu, ale nie uruchamia płatności i nie symuluje zakupu.</p><p>Aby aktywować przycisk, w pliku <b>config.js</b> uzupełnij <code>checkoutUrl</code> adresem koszyka Naffy, Easycart lub innej platformy. Ustaw tam również cenę i automatyczną dostawę pełnego PDF-a po opłaceniu zamówienia.</p><p>Pełny e-book nie znajduje się w publicznych plikach tej strony.</p>', '♡');
      });
    }
  });

  document.querySelectorAll('[data-legal]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const kind = link.getAttribute('data-legal');
      if ((kind === 'terms' && config.termsUrl) || (kind === 'privacy' && config.privacyUrl)) return;
      event.preventDefault(); legalModal(kind);
    });
  });

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
      menuToggle.setAttribute('aria-label', expanded ? 'Otwórz menu' : 'Zamknij menu');
    });
    mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
      mobileNav.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Otwórz menu');
    }));
  }

  modal.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { closeModal(); closeLightbox(); }
  });

  function openLightbox(src, alt) {
    lightboxImage.src = src;
    lightboxImage.alt = alt || 'Podgląd strony e-booka';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.lightbox-close').focus();
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-preview]').forEach((button) => {
    button.addEventListener('click', () => {
      const img = button.querySelector('img');
      openLightbox(button.getAttribute('data-preview'), img ? img.alt : 'Podgląd e-booka');
    });
  });
  if (lightbox) {
    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });
  }

  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  // Native FAQ accordions remain keyboard accessible without additional dependencies.
  document.querySelectorAll('.faq-list details').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) document.querySelectorAll('.faq-list details').forEach((other) => { if (other !== item) other.open = false; });
    });
  });
})();
