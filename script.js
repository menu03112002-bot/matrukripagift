(() => {
  'use strict';

  const WHATSAPP_NUMBER = '917014514790';

  const buildWhatsAppUrl = (message) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  const formatINR = (amount) =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`;

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  };

  // Current year in footer
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Sticky header shadow
  const header = document.getElementById('site-header');
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 18);
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // Mobile menu drawer toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation menu');
      mobileDrawer.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeDrawer();
      } else {
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Close navigation menu');
        mobileDrawer.hidden = false;
      }
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  // Scroll spy for active nav link
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.main-nav .nav-link');
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Scroll reveal animations (fail-safe so sections are never stuck hidden)
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 40px 0px' }
    );
    revealItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight + 60) {
        item.classList.add('visible');
      } else {
        revealObserver.observe(item);
      }
    });
  } else {
    revealItems.forEach((item) => item.classList.add('visible'));
  }

  // =========================================================================
  // 1. Gift Hamper 4-Column Customizer (Starting price ₹999)
  // =========================================================================
  const hamperForm = document.getElementById('hamper-form');
  const hamperPriceInput = document.getElementById('hamper-custom-price');
  const hamperPriceError = document.getElementById('hamper-price-error');
  const hamperOccasion = document.getElementById('hamper-occasion');
  const hamperDesc = document.getElementById('hamper-description');
  const hamperSumPrice = document.getElementById('hamper-sum-price');
  const hamperSumOccasion = document.getElementById('hamper-sum-occasion');
  const hamperSumDesc = document.getElementById('hamper-sum-desc');
  const hamperPricePills = document.querySelectorAll('#hamper-col-price .choice-pill');
  const recipientChips = document.querySelectorAll('#hamper-col-occasion .tag-chip');
  const hamperCopyBtn = document.getElementById('hamper-copy-btn');

  let selectedRecipient = 'Her';

  const getHamperPrice = () => {
    const raw = parseInt(hamperPriceInput?.value || '999', 10);
    return Number.isNaN(raw) ? 999 : raw;
  };

  const buildHamperMessage = () => {
    const price = Math.max(999, getHamperPrice());
    const occasion = hamperOccasion?.value || 'Birthday';
    const desc = (hamperDesc?.value || '').trim();
    const lines = [
      'Hello Matrukripa Archies Gift Shop! 🎁',
      'I would like to order a *Custom Gift Hamper*:',
      `• Budget: ${formatINR(price)}`,
      `• Occasion: ${occasion} (For ${selectedRecipient})`,
    ];
    if (desc) {
      lines.push(`• Description: ${desc}`);
    }
    lines.push('', 'Please share design options & availability.');
    return lines.join('\n');
  };

  const updateHamperSummary = () => {
    const price = getHamperPrice();
    const valid = price >= 999;
    if (hamperPriceError) hamperPriceError.hidden = valid;
    if (hamperSumPrice) {
      hamperSumPrice.textContent = valid ? formatINR(price) : 'Min ₹999';
    }
    if (hamperSumOccasion) {
      hamperSumOccasion.textContent = `${hamperOccasion?.value || 'Birthday'} (For ${selectedRecipient})`;
    }
    if (hamperSumDesc) {
      const desc = (hamperDesc?.value || '').trim();
      hamperSumDesc.textContent = desc
        ? desc
        : 'Custom box curated to your preferences.';
    }
  };

  hamperPricePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      hamperPricePills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      if (hamperPriceInput) hamperPriceInput.value = pill.dataset.price || '999';
      updateHamperSummary();
    });
  });

  hamperPriceInput?.addEventListener('input', () => {
    const current = hamperPriceInput.value;
    hamperPricePills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.price === current);
    });
    updateHamperSummary();
  });

  recipientChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      recipientChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      selectedRecipient = chip.dataset.recipient || 'Her';
      updateHamperSummary();
    });
  });

  hamperOccasion?.addEventListener('change', updateHamperSummary);
  hamperDesc?.addEventListener('input', updateHamperSummary);

  // Quick-add description tags for hampers
  document.querySelectorAll('.js-hamper-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!hamperDesc) return;
      const snippet = btn.dataset.add || '';
      const current = hamperDesc.value.trim();
      if (!current.toLowerCase().includes(snippet.toLowerCase())) {
        hamperDesc.value = current ? `${current}, ${snippet}` : snippet;
        updateHamperSummary();
      }
      hamperDesc.focus();
    });
  });

  // Pre-fill hamper form when clicking a gallery card button
  document.querySelectorAll('.js-select-hamper').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (hamperOccasion && btn.dataset.occasion) {
        hamperOccasion.value = btn.dataset.occasion;
      }
      if (hamperDesc && btn.dataset.desc) {
        hamperDesc.value = btn.dataset.desc;
      }
      updateHamperSummary();
      document.getElementById('hamper-builder')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('Hamper style loaded in the builder!');
    });
  });

  hamperForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (getHamperPrice() < 999) {
      if (hamperPriceError) hamperPriceError.hidden = false;
      hamperPriceInput?.focus();
      showToast('Please choose a price of ₹999 or higher.');
      return;
    }
    window.open(buildWhatsAppUrl(buildHamperMessage()), '_blank', 'noopener');
  });

  hamperCopyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildHamperMessage());
      showToast('Hamper order message copied!');
    } catch {
      showToast('Ready to send via WhatsApp button above.');
    }
  });

  updateHamperSummary();

  // =========================================================================
  // 2. Customised Bouquets Builder (Non-fresh flowers, starting price ₹499)
  // =========================================================================
  const bouquetForm = document.getElementById('bouquet-form');
  const bouquetStyle = document.getElementById('bouquet-style');
  const bouquetPriceInput = document.getElementById('bouquet-custom-price');
  const bouquetPriceError = document.getElementById('bouquet-price-error');
  const bouquetDesc = document.getElementById('bouquet-description');
  const bouquetSumPrice = document.getElementById('bouquet-sum-price');
  const bouquetSumStyle = document.getElementById('bouquet-sum-style');
  const bouquetSumDesc = document.getElementById('bouquet-sum-desc');
  const bouquetPricePills = document.querySelectorAll('#bouquet-form .choice-pill');

  const getBouquetPrice = () => {
    const raw = parseInt(bouquetPriceInput?.value || '499', 10);
    return Number.isNaN(raw) ? 499 : raw;
  };

  const buildBouquetMessage = () => {
    const price = Math.max(499, getBouquetPrice());
    const style = bouquetStyle?.value || 'Grand Assorted Chocolate Bouquet';
    const desc = (bouquetDesc?.value || '').trim();
    const lines = [
      'Hello Matrukripa Archies Gift Shop! 🎀',
      'I would like to order a *Customised Everlasting Bouquet* (non-fresh flowers):',
      `• Style: ${style}`,
      `• Budget: ${formatINR(price)}`,
    ];
    if (desc) {
      lines.push(`• Description: ${desc}`);
    }
    lines.push('', 'Please share options and ready time.');
    return lines.join('\n');
  };

  const updateBouquetSummary = () => {
    const price = getBouquetPrice();
    const valid = price >= 499;
    if (bouquetPriceError) bouquetPriceError.hidden = valid;
    if (bouquetSumPrice) {
      bouquetSumPrice.textContent = valid ? formatINR(price) : 'Min ₹499';
    }
    if (bouquetSumStyle) {
      bouquetSumStyle.textContent = bouquetStyle?.value || 'Customised Bouquet';
    }
    if (bouquetSumDesc) {
      const desc = (bouquetDesc?.value || '').trim();
      bouquetSumDesc.textContent = desc
        ? desc
        : 'Non-fresh-flower everlasting bouquet custom made to order.';
    }
  };

  bouquetPricePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      bouquetPricePills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      if (bouquetPriceInput) bouquetPriceInput.value = pill.dataset.bprice || '499';
      updateBouquetSummary();
    });
  });

  bouquetPriceInput?.addEventListener('input', () => {
    const current = bouquetPriceInput.value;
    bouquetPricePills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.bprice === current);
    });
    updateBouquetSummary();
  });

  bouquetStyle?.addEventListener('change', updateBouquetSummary);
  bouquetDesc?.addEventListener('input', updateBouquetSummary);

  document.querySelectorAll('.js-bouquet-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!bouquetDesc) return;
      const snippet = btn.dataset.add || '';
      const current = bouquetDesc.value.trim();
      if (!current.toLowerCase().includes(snippet.toLowerCase())) {
        bouquetDesc.value = current ? `${current}, ${snippet}` : snippet;
        updateBouquetSummary();
      }
      bouquetDesc.focus();
    });
  });

  document.querySelectorAll('.js-select-bouquet').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (bouquetStyle && btn.dataset.style) {
        bouquetStyle.value = btn.dataset.style;
      }
      updateBouquetSummary();
      document.getElementById('bouquet-builder')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('Bouquet style selected!');
    });
  });

  bouquetForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (getBouquetPrice() < 499) {
      if (bouquetPriceError) bouquetPriceError.hidden = false;
      bouquetPriceInput?.focus();
      showToast('Please choose a price of ₹499 or higher.');
      return;
    }
    window.open(buildWhatsAppUrl(buildBouquetMessage()), '_blank', 'noopener');
  });

  updateBouquetSummary();

  // =========================================================================
  // 3. Custom Cups Quick WhatsApp Order
  // =========================================================================
  const cupCustomNote = document.getElementById('cup-custom-note');
  const cupOrderBtn = document.getElementById('cup-order-btn');
  cupOrderBtn?.addEventListener('click', () => {
    const note = (cupCustomNote?.value || '').trim();
    const lines = [
      'Hello Matrukripa Archies Gift Shop! ☕',
      'I would like to order a *Customised Photo Mug / Cup*.',
    ];
    if (note) {
      lines.push(`• Name / Text to print: ${note}`);
    }
    lines.push('I will share my photos right here on WhatsApp.');
    window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener');
  });

  // =========================================================================
  // 4. Image Lightbox Modal
  // =========================================================================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxWa = document.getElementById('lightbox-wa');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.product-card[data-lightbox-src]').forEach((card) => {
    const imgWrap = card.querySelector('.product-img-wrap');
    if (!imgWrap) return;
    const open = () => {
      if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxCaption || !lightboxWa) return;
      const src = card.dataset.lightboxSrc || '';
      const title = card.dataset.lightboxTitle || '';
      const caption = card.dataset.lightboxCaption || '';
      lightboxImg.src = src;
      lightboxImg.alt = title;
      lightboxTitle.textContent = title;
      lightboxCaption.textContent = caption;
      lightboxWa.href = buildWhatsAppUrl(
        `Hello Matrukripa Archies Gift Shop! I saw "${title}" on your website and would like to order something similar.`
      );
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      lightboxClose?.focus();
    };
    imgWrap.addEventListener('click', open);
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
