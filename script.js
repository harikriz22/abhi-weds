/* ==========================================================================
   Clara & Julian — Interactive Wedding Experience
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 2. Toast Helper
  const toastEl = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  let toastTimeout;

  function showToast(message) {
    if (!toastEl || !toastMsg) return;
    toastMsg.textContent = message;
    toastEl.classList.remove('translate-y-20', 'opacity-0');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.add('translate-y-20', 'opacity-0');
    }, 3200);
  }

  // 3. Sticky Navbar & Mobile Drawer
  const navbar = document.getElementById('navbar');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  const handleScroll = () => {
    if (window.scrollY > 36) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
    });
  }

  // 4. Live Wedding Countdown (Feb 4, 2027 11:15 AM IST)
  const weddingDate = new Date('2027-02-04T11:15:00+05:30').getTime();
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, weddingDate - now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = String(days).padStart(3, '0');
    if (cdHours) cdHours.textContent = String(hours).padStart(2, '0');
    if (cdMins) cdMins.textContent = String(mins).padStart(2, '0');
    if (cdSecs) cdSecs.textContent = String(secs).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 5. Paint blooms behind each section the first time it scrolls into view
  if (window.IntersectionObserver) {
    const paint = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
        entry.target.classList.remove('unpainted');
        paint.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -25% 0px' });
    document.querySelectorAll('main > section:not(#hero), #ending').forEach((section) => {
      section.classList.add('unpainted');
      paint.observe(section);
    });
  }

  // Helper for pill tab groups (avoids hover:text-plum contrast bug on active dark pills)
  function setActivePill(group, activeBtn, inactiveBgClass) {
    group.forEach((btn) => {
      const isActive = btn === activeBtn;
      btn.classList.toggle('active', isActive);
      btn.classList.toggle('bg-plum', isActive);
      btn.classList.toggle('text-ivory', isActive);
      btn.classList.toggle('hover:text-ivory', isActive);
      btn.classList.toggle(inactiveBgClass, !isActive);
      btn.classList.toggle('text-umber', !isActive);
      btn.classList.toggle('hover:text-plum', !isActive);
    });
  }

  // 6. Interactive Wedding Cards Suite
  const cardTabs = document.querySelectorAll('.card-tab');
  const cardPanels = document.querySelectorAll('.wedding-card-panel');

  cardTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.card;
      setActivePill(cardTabs, tab, 'bg-blush');

      cardPanels.forEach((panel) => {
        if (panel.id === `card-panel-${target}`) {
          panel.classList.remove('hidden');
        } else {
          panel.classList.add('hidden');
        }
      });
    });
  });

  // Hidden cards load lazily, so fetch them all before printing
  const printBtn = document.getElementById('print-card');
  if (printBtn) {
    printBtn.addEventListener('click', async () => {
      const images = [...document.querySelectorAll('.wedding-card-panel img')];
      images.forEach((img) => { img.loading = 'eager'; });
      await Promise.allSettled(images.map((img) => img.decode()));
      window.print();
    });
  }

  // 7. Copy Venue Address & Download Calendar (.ics)
  const copyBtn = document.getElementById('copy-address');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const address = 'Puthiyakavu Temple, Ayiroor, Pathanamthitta, Kerala';
      try {
        await navigator.clipboard.writeText(address);
        showToast('Temple venue copied to clipboard');
      } catch {
        showToast(address);
      }
    });
  }

  const icsBtn = document.getElementById('download-ics');
  if (icsBtn) {
    icsBtn.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Abhijith & Megha Wedding//EN',
        'BEGIN:VEVENT',
        'UID:abhijith-megha-2027@puthiyakavu',
        'DTSTAMP:20261216T110000Z',
        'DTSTART:20270204T054500Z',
        'DTEND:20270204T083000Z',
        'SUMMARY:Abhijith & Megha Wedding Muhurtham',
        'LOCATION:Puthiyakavu Temple\\, Ayiroor\\, Kerala',
        'DESCRIPTION:Subha Muhurtham between 11:15 AM and 12:00 PM followed by traditional Kerala Sadhya. Contacts: +91 94007 30125 / +91 94954 38051.',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Abhijith-and-Megha-Wedding.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Wedding calendar invite downloaded');
    });
  }

  // 8. Cherished Memories Filter & Lightbox
  const filterBtns = document.querySelectorAll('.memory-filter');
  const memoryItems = document.querySelectorAll('.memory-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      setActivePill(filterBtns, btn, 'bg-ivory');

      memoryItems.forEach((item) => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('hidden', !match);
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxDate = document.getElementById('lightbox-date');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
    document.body.style.overflow = '';
  }

  memoryItems.forEach((item) => {
    item.addEventListener('click', () => {
      if (!lightbox) return;
      lightboxImg.src = item.dataset.img;
      lightboxImg.alt = item.dataset.title;
      lightboxDate.textContent = item.dataset.date;
      lightboxTitle.textContent = item.dataset.title;
      lightboxCaption.textContent = item.dataset.caption;
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex');
      document.body.style.overflow = 'hidden';
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // 9. Weekend Schedule Day Tabs
  const dayTabs = document.querySelectorAll('.day-tab');
  const dayPanels = document.querySelectorAll('.day-panel');

  dayTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.day;
      setActivePill(dayTabs, tab, 'bg-ivory');

      dayPanels.forEach((panel) => {
        panel.classList.toggle('hidden', panel.id !== `day-${target}`);
      });
    });
  });

  // 10. FAQ Accordion
  document.querySelectorAll('.faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const content = btn.nextElementSibling;
      const icon = btn.querySelector('svg');
      const isOpen = !content.classList.contains('hidden');

      content.classList.toggle('hidden', isOpen);
      if (icon) {
        icon.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(45deg)';
      }
    });
  });

  // 11. Warm Wishes Guestbook (localStorage)
  const defaultWishes = [
    {
      name: 'Meera',
      text: 'Sharing every bit of joy and happiness as you both begin this beautiful chapter together! Counting down to February 4th.',
    },
    {
      name: 'Ravi Vihar Family',
      text: 'May Lord Krishna bless Abhijith and Megha with lifelong harmony, warmth, and laughter.',
    },
    {
      name: 'Naduvilethu Family',
      text: 'Warmest welcome to everyone joining us at Puthiyakavu Temple. Cannot wait to celebrate together over Sadhya!',
    },
    {
      name: 'Hari',
      text: 'All the very best, Abhijith & Megha! Wishing you both a lifetime of love, laughter, and endless happiness together.',
      special: 'hari',
    },
  ];

  const wishesWall = document.getElementById('wishes-wall');
  const wishForm = document.getElementById('wish-form');
  const STORAGE_KEY_WISHES = 'abhijith_megha_wishes_v4';

  const PAINTS = ['rose', 'marigold', 'peacock', 'leaf'];

  function loadWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_WISHES));
      return Array.isArray(saved) && saved.length ? saved : defaultWishes;
    } catch {
      return defaultWishes;
    }
  }

  function renderWishes() {
    if (!wishesWall) return;
    const wishes = loadWishes();
    wishesWall.innerHTML = '';
    wishes.forEach((w, i) => { // counted from the oldest, so a card keeps its colour
      const card = document.createElement('article');
      if (w.special === 'hari') {
        card.className = 'wish-hari rounded-2xl p-6 border border-marigold/45 shadow-sm flex flex-col justify-between space-y-4';
      } else {
        card.className = `paint-card paint-${PAINTS[(wishes.length - i) % PAINTS.length]} bg-ivory rounded-2xl p-6 border border-plum/10 flex flex-col justify-between space-y-4`;
      }
      const quote = document.createElement('p');
      quote.className = 'font-serif italic text-lg text-plum leading-relaxed';
      quote.textContent = `“${w.text}”`;

      const footer = document.createElement('div');
      footer.className = 'pt-2 border-t border-plum/10 text-xs';
      const author = document.createElement('span');
      author.className = 'font-medium text-rose';
      author.textContent = w.name;

      footer.append(author);
      card.append(quote, footer);
      wishesWall.appendChild(card);
    });
  }
  renderWishes();

  if (wishForm) {
    wishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('wish-name');
      const textInput = document.getElementById('wish-text');
      const name = nameInput.value.trim();
      const text = textInput.value.trim();
      if (!name || !text) return;

      const wishes = loadWishes();
      wishes.unshift({ name, text });
      try {
        localStorage.setItem(STORAGE_KEY_WISHES, JSON.stringify(wishes));
      } catch {
        showToast('This browser is blocking storage, so your wish could not be saved');
        return;
      }
      renderWishes();
      wishesWall.classList.add('settled');
      wishesWall.firstElementChild.classList.add('fresh');
      wishesWall.firstElementChild.scrollIntoView({ block: 'center' });
      wishForm.reset();
      showToast('Your warm wish was pinned to the guestbook');
    });
  }

  // 12. RSVP Modal: replies are emailed to the family, with WhatsApp as the backup
  // Free key from web3forms.com, made with the email that should receive RSVPs. It is safe to publish.
  // While it is empty, replies go through WhatsApp only.
  const EMAIL_KEY = '7878a66f-9041-42ce-bd47-c8868e9c2bd5';
  const WHATSAPP = '916238374863';
  const rsvpModal = document.getElementById('rsvp-modal');
  const openRsvpBtns = [document.getElementById('open-rsvp-nav'), document.getElementById('open-rsvp-hero'), document.getElementById('open-rsvp-end')];
  const closeRsvpBtn = document.getElementById('close-rsvp');
  const rsvpDoneBtn = document.getElementById('rsvp-done');
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpFormWrap = document.getElementById('rsvp-form-wrap');
  const rsvpSuccess = document.getElementById('rsvp-success');
  const rsvpConfirmName = document.getElementById('rsvp-confirm-name');

  function openRsvp() {
    if (!rsvpModal) return;
    rsvpFormWrap.classList.remove('hidden');
    rsvpSuccess.classList.add('hidden');
    rsvpModal.classList.remove('hidden');
    rsvpModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeRsvp() {
    if (!rsvpModal) return;
    rsvpModal.classList.add('hidden');
    rsvpModal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  openRsvpBtns.forEach((btn) => {
    if (btn) btn.addEventListener('click', openRsvp);
  });
  if (closeRsvpBtn) closeRsvpBtn.addEventListener('click', closeRsvp);
  if (rsvpDoneBtn) rsvpDoneBtn.addEventListener('click', closeRsvp);
  if (rsvpModal) {
    rsvpModal.addEventListener('click', (e) => {
      if (e.target === rsvpModal) closeRsvp();
    });
  }

  async function emailRsvp(name, message) {
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: EMAIL_KEY, subject: `Wedding RSVP from ${name}`, name, message }),
        signal: AbortSignal.timeout(15000),
      });
      return res.ok && (await res.json()).success === true;
    } catch {
      return false;
    }
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const guestName = document.getElementById('rsvp-name').value.trim();
      if (!guestName) return;
      const coming = rsvpForm.querySelector('input[name="attendance"]:checked').value === 'yes';
      const guests = document.getElementById('rsvp-guests').selectedOptions[0].text;
      const diet = document.getElementById('rsvp-diet').value.trim();
      const note = document.getElementById('rsvp-song').value.trim();

      const lines = [
        'RSVP for Abhijith & Megha, 4 February 2027',
        `Name: ${guestName}`,
        coming ? 'We will be there for the Muhurtham' : 'We cannot be there, and send our blessings from afar',
        coming && guests,
        coming && diet && `Dietary notes: ${diet}`,
        note && `Note: ${note}`,
      ].filter(Boolean);
      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
      const result = document.getElementById('rsvp-result');
      const link = document.getElementById('rsvp-link');
      link.href = url;
      let emailed = false;
      if (EMAIL_KEY) {
        const sendBtn = rsvpForm.querySelector('button[type="submit"]');
        sendBtn.disabled = true;
        sendBtn.textContent = 'Sending...';
        emailed = await emailRsvp(guestName, lines.join('\n'));
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send RSVP';
        result.textContent = emailed
          ? 'Your reply has been sent to the family. We look forward to celebrating with you!'
          : 'We could not send your reply by email. Please tap below to send it on WhatsApp instead.';
      } else {
        window.open(url, '_blank', 'noopener');
      }
      link.classList.toggle('hidden', emailed);
      if (emailed) rsvpForm.reset();

      rsvpConfirmName.textContent = guestName;
      rsvpFormWrap.classList.add('hidden');
      rsvpSuccess.classList.remove('hidden');
    });
  }

  // 13. Background Wedding Audio Player (Audio Only)
  const audio = document.getElementById('wedding-audio');
  const musicToggle = document.getElementById('music-toggle');
  const musicPlayIcon = document.getElementById('music-play-icon');
  const musicPauseIcon = document.getElementById('music-pause-icon');
  const musicStatus = document.getElementById('music-status');
  const musicBars = document.getElementById('music-bars');
  let wantsMusic = false;

  function syncMusicUI(isPlaying) {
    if (!musicToggle) return;
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicToggle.setAttribute('aria-label', isPlaying ? 'Pause wedding music' : 'Play wedding music');
    if (musicPlayIcon) musicPlayIcon.classList.toggle('hidden', isPlaying);
    if (musicPauseIcon) musicPauseIcon.classList.toggle('hidden', !isPlaying);
    if (musicBars) {
      musicBars.classList.toggle('hidden', !isPlaying);
      musicBars.classList.toggle('flex', isPlaying);
    }
    if (musicStatus) musicStatus.textContent = isPlaying ? 'Playing gently' : 'Tap to play';
  }

  if (audio && musicToggle) {
    audio.addEventListener('play', () => syncMusicUI(true));
    audio.addEventListener('pause', () => syncMusicUI(false));

    musicToggle.addEventListener('click', () => {
      wantsMusic = audio.paused;
      if (wantsMusic) audio.play().catch(() => showToast('Tap again to play wedding music'));
      else audio.pause();
    });

    // Quiet while the guest is in another tab or app, such as WhatsApp
    document.addEventListener('visibilitychange', () => {
      if (!wantsMusic) return;
      if (document.hidden) audio.pause();
      else audio.play().catch(() => {});
    });
  }

  // 14. Opening Cover: the tap that opens the card also lets the browser play sound
  const cover = document.getElementById('cover');
  const behindCover = [...document.body.children].filter((el) => el !== cover && el.tagName !== 'SCRIPT');
  behindCover.forEach((el) => { el.inert = true; });

  // Show the card once fonts and first pictures are in, or after 6s on slow networks
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let painting = null;
  const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
  const firstPictures = [...document.querySelectorAll('#cover img, #hero img')].map((img) => img.decode());
  Promise.all([
    wait(calm ? 800 : 4900), // the four colours in styles.css
    Promise.race([Promise.allSettled([document.fonts.ready, ...firstPictures]), wait(6000)]),
  ]).then(() => {
    const portrait = document.getElementById('portrait');
    try {
      if (portrait.naturalWidth) {
        painting = window.createOpening(document.getElementById('painting'), portrait, portrait.parentElement, [...cover.querySelectorAll('.drop-name')]);
      }
    } catch (error) {
      console.error('Opening painting skipped:', error); // the invitation must still open
    }
    cover.classList.add('ready');
  });

  function enterSite() {
    if (cover.classList.contains('leaving')) return;
    cover.classList.add('leaving');
    behindCover.forEach((el) => { el.inert = false; });
    document.documentElement.classList.remove('covered');
    navbar.querySelector('a').focus({ preventScroll: true });
    setTimeout(() => cover.remove(), 600); // matches the fade in styles.css
  }
  document.getElementById('skip-opening').addEventListener('click', enterSite);

  document.getElementById('open-invitation').addEventListener('click', () => {
    wantsMusic = true;
    audio.play().catch(() => {
      wantsMusic = false;
      showToast('Tap the music button to play the song');
    });
    cover.classList.add('opening');
    if (painting && !calm) painting.play(enterSite);
    else enterSite();
  }, { once: true });

  // 15. Interactive Bride & Groom Flip Cards, Blessing Counters & Petal Shower
  function showerPetals(count = 22) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#B42D62', '#C48B38', '#E38E7D', '#D9A74A', '#8F1A4B'];
    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      petal.className = 'wedding-petal';
      const size = 9 + Math.random() * 10;
      petal.style.width = `${size}px`;
      petal.style.height = `${size * 1.25}px`;
      petal.style.left = `${Math.random() * 100}vw`;
      petal.style.backgroundColor = colors[i % colors.length];
      petal.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 160}px`);
      petal.style.setProperty('--drift-rot', `${(Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 240)}deg`);
      petal.style.setProperty('--drift-dur', `${2.6 + Math.random() * 1.8}s`);
      petal.style.animationDelay = `${Math.random() * 0.45}s`;
      document.body.appendChild(petal);
      petal.addEventListener('animationend', () => petal.remove(), { once: true });
    }
  }

  document.querySelectorAll('.flip-card-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const scene = btn.closest('.couple-flip-scene');
      if (scene) scene.classList.toggle('is-flipped');
    });
  });

  const BLESS_STORAGE_KEY = 'abhijith_megha_blessings_v1';
  const defaultBlessings = { groom: 24, bride: 28 };
  let blessingCounts = { ...defaultBlessings };
  try {
    const saved = JSON.parse(localStorage.getItem(BLESS_STORAGE_KEY));
    if (saved && typeof saved.groom === 'number' && typeof saved.bride === 'number') {
      blessingCounts = saved;
    }
  } catch { /* use defaults */ }

  function renderBlessings() {
    document.querySelectorAll('[data-bless-count="groom"]').forEach((el) => {
      el.textContent = String(blessingCounts.groom);
    });
    document.querySelectorAll('[data-bless-count="bride"]').forEach((el) => {
      el.textContent = String(blessingCounts.bride);
    });
  }
  renderBlessings();

  document.querySelectorAll('.bless-person-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const who = btn.dataset.bless;
      if (!who || !(who in blessingCounts)) return;
      blessingCounts[who] += 1;
      localStorage.setItem(BLESS_STORAGE_KEY, JSON.stringify(blessingCounts));
      renderBlessings();
      showerPetals(20);
      showToast(who === 'groom' ? 'Warm blessings sent to Abhijith!' : 'Warm blessings sent to Megha!');
    });
  });

  ['medallion-bless', 'medallion-bless-mobile'].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      blessingCounts.groom += 1;
      blessingCounts.bride += 1;
      localStorage.setItem(BLESS_STORAGE_KEY, JSON.stringify(blessingCounts));
      renderBlessings();
      showerPetals(32);
      showToast('Showering warm blessings on Abhijith & Megha!');
    });
  });

  // Mobile-friendly scroll reveal & watercolor spread on touch screens
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = document.querySelectorAll('.couple-flip-scene, .story-card, .memory-item, .faq-item');
  if (!calmMotion && 'IntersectionObserver' in window) {
    revealTargets.forEach((el) => el.classList.add('mobile-reveal'));
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  if ('IntersectionObserver' in window && window.matchMedia('(hover: none), (max-width: 1023px)').matches) {
    const coupleCards = document.querySelectorAll('.couple-card');
    const washObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.35 }
    );
    coupleCards.forEach((card) => washObserver.observe(card));
  }

  // Global Escape key closes modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeRsvp();
    }
  });
});
