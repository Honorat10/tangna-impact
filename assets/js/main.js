document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 2. Header transitions from transparent hero overlay to crisp sticky white bar
  const header = document.getElementById('site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 56);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 3. Mobile navigation drawer
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuOpenIcon = document.getElementById('menu-icon-open');
  const menuCloseIcon = document.getElementById('menu-icon-close');

  const setMenuOpen = (open) => {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('hidden', !open);
    if (menuOpenIcon && menuCloseIcon) {
      menuOpenIcon.classList.toggle('hidden', open);
      menuCloseIcon.classList.toggle('hidden', !open);
    }
  };

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  // 4. Complete Service Poles Catalogue Data (Zero em-dashes)
  const SERVICES_DATA = {
    creation: {
      tag: 'Lancement & Statuts',
      title: "Création d'entreprise & Accompagnement administratif",
      formValue: "Création d'entreprise",
      image: 'assets/img/service-creation.jpg',
      summary:
        'Structurez votre lancement au Grand-Duché de Luxembourg avec un accompagnement rigoureux sur vos choix juridiques, vos formalités et vos autorisations.',
      sections: [
        {
          heading: 'Constitution et démarches administratives',
          items: [
            'Analyse de votre projet et aide au choix de la forme juridique appropriée (Sàrl, Sàrl-S, SA, ASBL, indépendant)',
            "Préparation des formalités de constitution et d'immatriculation au Luxembourg",
            "Montage et suivi des dossiers de demande d'autorisation d'établissement",
            'Démarches courantes et correspondances auprès des administrations luxembourgeoises',
          ],
        },
      ],
      note: 'Éligible à une étude de tarification préférentielle S.I.S. pour les porteurs de projets répondant aux critères socio-économiques.',
    },
    compta: {
      tag: 'Normes Lux GAAP',
      title: 'Comptabilité, Consolidation & Commissariat aux comptes',
      formValue: 'Comptabilité & Consolidation',
      image: 'assets/img/hero-entrepreneur.jpg',
      summary:
        "Une information comptable structurée, fiable et exploitable, conforme aux obligations luxembourgeoises et directement utile au pilotage de votre activité.",
      sections: [
        {
          heading: 'Prestations comptables et consolidation',
          items: [
            'Structuration et mise en place du système comptable',
            'Tenue de la comptabilité générale et de la comptabilité analytique',
            'Préparation des comptes annuels selon les normes Lux GAAP',
            'Dépôt et publication des comptes annuels, y compris les dépôts eCDF',
            'Préparation des comptes consolidés et du reporting consolidé (Lux GAAP)',
            'Accompagnement aux évolutions réglementaires en matière comptable',
          ],
        },
      ],
      note: "Commissariat aux comptes : réalisation des missions de surveillance et de contrôle prévues par la législation luxembourgeoise lorsque ce régime est applicable à l'entité.",
    },
    fiscalite: {
      tag: 'Entreprises & Particuliers',
      title: 'Fiscalité & TVA au Luxembourg',
      formValue: 'Fiscalité & TVA',
      image: 'assets/img/service-fiscalite.jpg',
      summary:
        'Préparation, calcul, vérification et suivi de vos obligations fiscales directes et indirectes au Luxembourg, en toute confidentialité.',
      sections: [
        {
          heading: 'Fiscalité des entreprises',
          items: [
            'Préparation des déclarations IRC, ICC et IF, formulaires fiscaux et annexes',
            'Détermination des déductions et abattements fiscaux applicables',
            "Vérification des bulletins d'imposition et échanges avec les administrations",
            'Déclarations de retenue à la source (dividendes, tantièmes)',
          ],
        },
        {
          heading: 'TVA, particuliers et formations',
          items: [
            'Immatriculation à la TVA, déclarations périodiques et déclaration annuelle',
            'Déclarations fiscales des personnes physiques (résidents, non-résidents, revenus locatifs)',
            'Formations pratiques sur mesure dans les domaines comptables et fiscaux',
          ],
        },
      ],
    },
    reporting: {
      tag: 'Pilotage & Trésorerie',
      title: 'Reporting, Pilotage & Outils de gestion',
      formValue: 'Reporting & Pilotage',
      image: 'assets/img/finance-digital.jpg',
      summary:
        'Transformez vos données comptables en indicateurs lisibles grâce à des outils de gestion conçus sur mesure pour votre gouvernance.',
      sections: [
        {
          heading: 'Outils de pilotage financier',
          items: [
            'Élaboration de business plans chiffrés et structurés',
            'Construction et suivi régulier de budgets de trésorerie',
            'Tableaux de bord et reportings financiers personnalisés',
            'Création de workflows, matrices de contrôle et indicateurs sur mesure',
          ],
        },
      ],
    },
    digital: {
      tag: 'Sécurité & Conformité',
      title: 'Digitalisation & Protection des données (RGPD)',
      formValue: 'Digitalisation & RGPD',
      image: 'assets/img/service-digital.jpg',
      summary:
        'Modernisez vos processus comptables et administratifs tout en garantissant la sécurité documentaire et la conformité RGPD de vos traitements.',
      sections: [
        {
          heading: 'Digitalisation et conformité RGPD comptable',
          items: [
            "Rédaction de cahiers des charges et choix d'outils numériques adaptés",
            'Cartographie des traitements et tenue du registre RGPD comptable et financier',
            "Définition des règles d'archivage et des durées légales de conservation",
            'Organisation des droits d’accès et sécurisation des échanges documentaires',
            "Encadrement RGPD des sous-traitants et procédures d'exercice des droits",
            'Sensibilisation pratique des équipes et démarche Privacy by Design',
          ],
        },
      ],
    },
  };

  const POLE_KEYS = ['creation', 'compta', 'fiscalite', 'reporting', 'digital'];

  // 5. Interactive Solar Arc Sun Marker along Quadratic Bezier M 40 132 Q 560 -22 1080 132
  const sunGroup = document.getElementById('arc-sun');
  const arcCards = Array.from(document.querySelectorAll('.arc-card[data-service-key]'));
  const tPositions = {
    creation: 0.10,
    compta: 0.30,
    fiscalite: 0.50,
    reporting: 0.70,
    digital: 0.90,
  };

  const getBezierPoint = (t) => {
    const u = 1 - t;
    const x = u * u * 40 + 2 * u * t * 560 + t * t * 1080;
    const y = u * u * 132 + 2 * u * t * -22 + t * t * 132;
    return { x, y };
  };

  const sunState = { t: 0.50 };
  const applySunPosition = (t) => {
    if (!sunGroup) return;
    const pt = getBezierPoint(t);
    sunGroup.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
  };
  applySunPosition(sunState.t);

  const highlightArcCard = (key, animate = true) => {
    arcCards.forEach((card) => {
      card.classList.toggle('is-active', card.getAttribute('data-service-key') === key);
    });
    const targetT = tPositions[key];
    if (typeof targetT !== 'number' || !sunGroup) return;

    if (!animate || prefersReducedMotion || !window.gsap) {
      sunState.t = targetT;
      applySunPosition(targetT);
    } else {
      window.gsap.to(sunState, {
        t: targetT,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: () => applySunPosition(sunState.t),
      });
    }
  };

  arcCards.forEach((card) => {
    const key = card.getAttribute('data-service-key');
    card.addEventListener('mouseenter', () => highlightArcCard(key, true));
    card.addEventListener('focus', () => highlightArcCard(key, true));
  });

  // 6. Accessible Service Detail Modal
  const modalBackdrop = document.getElementById('service-modal');
  const modalPanel = document.getElementById('service-modal-panel');
  const modalTag = document.getElementById('modal-tag');
  const modalTitle = document.getElementById('modal-title');
  const modalSummary = document.getElementById('modal-summary');
  const modalScrollBody = document.getElementById('modal-scroll-body');
  const modalBody = document.getElementById('modal-sections');
  const modalNote = document.getElementById('modal-note');
  const modalSelectBtn = document.getElementById('modal-select-btn');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalPrevBtn = document.getElementById('modal-prev-btn');
  const modalNextBtn = document.getElementById('modal-next-btn');

  let currentModalKey = null;
  let lastFocusedTrigger = null;

  const renderModalContent = (key) => {
    const data = SERVICES_DATA[key];
    if (!data) return;
    currentModalKey = key;
    highlightArcCard(key, true);

    modalTag.textContent = data.tag;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    if (modalScrollBody) {
      modalScrollBody.scrollTop = 0;
    }

    modalBody.innerHTML = '';
    data.sections.forEach((sec) => {
      const wrap = document.createElement('div');
      wrap.className = 'space-y-2.5';

      if (data.sections.length > 1) {
        const h4 = document.createElement('h4');
        h4.className = 'font-semibold text-navy text-sm';
        h4.textContent = sec.heading;
        wrap.appendChild(h4);
      }

      const ul = document.createElement('ul');
      ul.className = 'grid sm:grid-cols-2 gap-x-5 gap-y-2.5 text-sm text-ink';
      sec.items.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'flex items-start gap-2';
        li.innerHTML = `<svg class="w-4 h-4 text-navy shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span></span>`;
        li.querySelector('span').textContent = item;
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      modalBody.appendChild(wrap);
    });

    if (data.note) {
      modalNote.textContent = data.note;
      modalNote.classList.remove('hidden');
    } else {
      modalNote.classList.add('hidden');
    }
  };

  const openServiceModal = (key, triggerEl) => {
    if (!modalBackdrop || !SERVICES_DATA[key]) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderModalContent(key);
    modalBackdrop.hidden = false;
    document.body.classList.add('modal-open');

    if (!prefersReducedMotion && window.gsap && modalPanel) {
      window.gsap.fromTo(
        modalPanel,
        { opacity: 0, y: 16, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }
    if (modalCloseBtn) modalCloseBtn.focus();
  };

  const closeServiceModal = (restoreFocus = true) => {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    document.body.classList.remove('modal-open');
    if (restoreFocus && lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  };

  arcCards.forEach((card) => {
    card.addEventListener('click', () => {
      openServiceModal(card.getAttribute('data-service-key'), card);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', () => closeServiceModal(true));
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeServiceModal(true);
      }
    });
  }

  if (modalPrevBtn) {
    modalPrevBtn.addEventListener('click', () => {
      const idx = POLE_KEYS.indexOf(currentModalKey);
      const prevKey = POLE_KEYS[(idx - 1 + POLE_KEYS.length) % POLE_KEYS.length];
      renderModalContent(prevKey);
    });
  }

  if (modalNextBtn) {
    modalNextBtn.addEventListener('click', () => {
      const idx = POLE_KEYS.indexOf(currentModalKey);
      const nextKey = POLE_KEYS[(idx + 1) % POLE_KEYS.length];
      renderModalContent(nextKey);
    });
  }

  if (modalSelectBtn) {
    modalSelectBtn.addEventListener('click', () => {
      const data = SERVICES_DATA[currentModalKey];
      if (data) {
        const checkbox = document.querySelector(`input[name="needs[]"][value="${data.formValue}"]`);
        if (checkbox) checkbox.checked = true;
      }
      closeServiceModal(false);
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeServiceModal(true);
    } else if (e.key === 'ArrowLeft' && modalPrevBtn) {
      modalPrevBtn.click();
    } else if (e.key === 'ArrowRight' && modalNextBtn) {
      modalNextBtn.click();
    }
  });

  // Pre-select service need from other contextual links (e.g. Voix Invisibles)
  document.querySelectorAll('[data-preselect-need]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-preselect-need');
      const checkbox = document.querySelector(`input[name="needs[]"][value="${value}"]`);
      if (checkbox) {
        checkbox.checked = true;
      }
    });
  });

  // Footer expertise shortcuts open the matching service modal after scrolling
  document.querySelectorAll('[data-footer-pole]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const key = link.getAttribute('data-footer-pole');
      if (!SERVICES_DATA[key]) return;
      e.preventDefault();
      const servicesSection = document.getElementById('services');
      if (servicesSection) {
        servicesSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
      openServiceModal(key, link);
    });
  });

  // Footer quick email input transfers email straight into the contact form
  const footerEmailForm = document.getElementById('footer-email-form');
  const footerEmailInput = document.getElementById('footer-quick-email');
  if (footerEmailForm && footerEmailInput) {
    footerEmailForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = footerEmailInput.value.trim();
      const contactEmail = document.getElementById('email');
      const contactName = document.getElementById('fullName');
      const contactSection = document.getElementById('contact');

      if (contactEmail && value) {
        contactEmail.value = value;
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
      setTimeout(() => {
        if (value && contactName) {
          contactName.focus({ preventScroll: true });
        } else if (contactEmail) {
          contactEmail.focus({ preventScroll: true });
        }
      }, 350);
    });
  }

  // 7. Reliable IntersectionObserver Scroll Reveal
  const revealElements = Array.from(document.querySelectorAll('[data-scroll-reveal]'));
  if (revealElements.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const siblings = entry.target.parentElement
                ? Array.from(entry.target.parentElement.querySelectorAll('[data-scroll-reveal]'))
                : [];
              const idx = Math.max(0, siblings.indexOf(entry.target));
              entry.target.style.transitionDelay = `${idx * 140}ms`;
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
      );
      revealElements.forEach((el) => revealObserver.observe(el));
    }
  }

  // 8. Crisp GSAP + ScrollTrigger editorial animations
  if (!prefersReducedMotion && window.gsap && window.ScrollTrigger) {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    gsap.from('[data-gsap="hero-item"]', {
      y: 16,
      opacity: 0,
      duration: 0.55,
      stagger: 0.07,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    });

    gsap.utils.toArray('[data-gsap="reveal"]').forEach((el) => {
      gsap.from(el, {
        y: 18,
        opacity: 0,
        duration: 0.48,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 93%',
          once: true,
        },
      });
    });

    gsap.utils.toArray('[data-gsap="stagger-group"]').forEach((group) => {
      const items = group.querySelectorAll('[data-gsap="stagger-item"]');
      if (!items.length) return;
      gsap.from(items, {
        y: 18,
        opacity: 0,
        duration: 0.48,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 92%',
          once: true,
        },
      });
    });

    gsap.utils.toArray('[data-gsap="photo-scale"]').forEach((img) => {
      gsap.from(img, {
        scale: 1.04,
        duration: 0.8,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: img,
          start: 'top 92%',
          once: true,
        },
      });
    });
  }

  // 9. Contact & Pre-qualification Form handling (PHP SMTP + Anti-spam + Turnstile)
  const form = document.getElementById('impact-contact-form');
  const formError = document.getElementById('form-error');
  const formFeedback = document.getElementById('form-feedback');
  const feedbackSummary = document.getElementById('feedback-summary');
  const resetBtn = document.getElementById('feedback-reset-btn');
  const submitBtn = document.getElementById('form-submit-btn');
  const submitLabel = document.getElementById('form-submit-label');
  const formTsInput = document.getElementById('form_ts');
  const turnstileWidget = document.getElementById('turnstile-widget');

  const stampFormTime = () => {
    if (formTsInput) {
      formTsInput.value = String(Math.floor(Date.now() / 1000));
    }
  };
  stampFormTime();

  const showError = (msg) => {
    if (!formError) return;
    formError.textContent = msg;
    formError.classList.remove('hidden');
  };

  if (form && formFeedback && feedbackSummary) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const fullNameEl = form.querySelector('#fullName');
      const emailEl = form.querySelector('#email');
      const structureEl = form.querySelector('#structure');

      const fullName = fullNameEl.value.trim();
      const email = emailEl.value.trim();
      const structure = structureEl.value;
      const preferential = form.querySelector('#preferential').checked;
      const selectedNeeds = Array.from(form.querySelectorAll('input[name="needs[]"]:checked')).map(
        (el) => el.value
      );

      [fullNameEl, emailEl, structureEl].forEach((el) => {
        el.classList.remove('!border-red-500');
      });

      const missing = [];
      if (!fullName) {
        missing.push('votre nom');
        fullNameEl.classList.add('!border-red-500');
      }
      if (!email || !email.includes('@')) {
        missing.push('une adresse email valide');
        emailEl.classList.add('!border-red-500');
      }
      if (!structure) {
        missing.push('votre type de structure');
        structureEl.classList.add('!border-red-500');
      }

      if (missing.length > 0) {
        showError(`Merci de renseigner ${missing.join(', ')}.`);
        const firstInvalid = !fullName ? fullNameEl : (!email || !email.includes('@')) ? emailEl : structureEl;
        firstInvalid.focus();
        return;
      }

      // Check Turnstile token if a real site key is configured
      const siteKey = turnstileWidget ? (turnstileWidget.getAttribute('data-sitekey') || '') : '';
      const turnstileActive = siteKey && !siteKey.startsWith('REMPLACER_');
      const turnstileResponse = form.querySelector('input[name="cf-turnstile-response"]');
      if (turnstileActive && (!turnstileResponse || !turnstileResponse.value.trim())) {
        showError('Merci de valider la vérification anti-robot Cloudflare avant d’envoyer votre demande.');
        return;
      }

      if (formError) {
        formError.classList.add('hidden');
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
      }
      if (submitLabel) {
        submitLabel.textContent = 'Envoi en cours...';
      }

      try {
        const formData = new FormData(form);
        const response = await fetch(form.getAttribute('action') || 'contact.php', {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });

        let payload = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!response.ok || !payload || !payload.ok) {
          const errMsg =
            (payload && payload.error) ||
            "Impossible d'envoyer votre demande pour le moment. Vous pouvez écrire directement à contact@tg-impact.lu.";
          showError(errMsg);
          if (window.turnstile && typeof window.turnstile.reset === 'function') {
            window.turnstile.reset();
          }
          return;
        }

        const needsText = selectedNeeds.length > 0 ? selectedNeeds.join(', ') : 'À préciser ensemble';
        feedbackSummary.textContent =
          payload.summary ||
          `${fullName} | ${structure} | ${needsText}${
            preferential ? ' | Demande tarification préférentielle S.I.S.' : ''
          }`;

        form.classList.add('hidden');
        formFeedback.classList.remove('hidden');
        formFeedback.focus();
      } catch {
        showError(
          "Connexion au serveur impossible. Merci de réessayer ou d'écrire directement à contact@tg-impact.lu."
        );
        if (window.turnstile && typeof window.turnstile.reset === 'function') {
          window.turnstile.reset();
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-busy');
        }
        if (submitLabel) {
          submitLabel.textContent = 'Envoyer ma demande';
        }
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        stampFormTime();
        if (window.turnstile && typeof window.turnstile.reset === 'function') {
          window.turnstile.reset();
        }
        formFeedback.classList.add('hidden');
        form.classList.remove('hidden');
        form.querySelector('#fullName').focus();
      });
    }
  }
});
