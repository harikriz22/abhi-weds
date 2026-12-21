/* ==========================================================================
   Clara & Julian — Interactive Wedding Experience
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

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

  // 5. GSAP Animations (respecting reduced motion)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.gsap && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance
    gsap.from('.hero-stagger > *', {
      y: 26,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    gsap.from('.hero-image-wrap', {
      y: 36,
      opacity: 0,
      duration: 1.1,
      delay: 0.2,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    // Section Headings
    gsap.utils.toArray('.reveal-up').forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
        y: 28,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    });

    // Story Cards Stagger
    gsap.from('.story-card', {
      scrollTrigger: {
        trigger: '#story',
        start: 'top 75%',
        once: true,
      },
      y: 28,
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    });

    // Memory Polaroids Stagger
    gsap.from('.memory-item', {
      scrollTrigger: {
        trigger: '#memories-grid',
        start: 'top 80%',
        once: true,
      },
      y: 30,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    });
  }

  // Helper for pill tab groups (avoids hover:text-espresso contrast bug on active dark pills)
  function setActivePill(group, activeBtn, inactiveBgClass) {
    group.forEach((btn) => {
      const isActive = btn === activeBtn;
      btn.classList.toggle('active', isActive);
      btn.classList.toggle('bg-espresso', isActive);
      btn.classList.toggle('text-ivory', isActive);
      btn.classList.toggle('hover:text-ivory', isActive);
      btn.classList.toggle(inactiveBgClass, !isActive);
      btn.classList.toggle('text-umber', !isActive);
      btn.classList.toggle('hover:text-espresso', !isActive);
    });
  }

  // 6. Interactive Wedding Cards Suite
  const cardTabs = document.querySelectorAll('.card-tab');
  const cardPanels = document.querySelectorAll('.wedding-card-panel');

  cardTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.card;
      setActivePill(cardTabs, tab, 'bg-linen');

      cardPanels.forEach((panel) => {
        if (panel.id === `card-panel-${target}`) {
          panel.classList.remove('hidden');
          if (window.gsap && !prefersReducedMotion) {
            gsap.fromTo(panel, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
          }
        } else {
          panel.classList.add('hidden');
        }
      });
    });
  });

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
        'LOCATION:Puthiyakavu Temple, Ayiroor, Kerala',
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
      date: 'With Love',
    },
    {
      name: 'Ravivihar Family, Noranad',
      text: 'May Lord Krishna bless Abhijith and Megha with lifelong harmony, warmth, and laughter.',
      date: 'Groom’s Family',
    },
    {
      name: 'Naduvilethu Family, Ayiroor',
      text: 'Warmest welcome to everyone joining us at Puthiyakavu Temple. Cannot wait to celebrate together over Sadhya!',
      date: 'Bride’s Family',
    },
    {
      name: 'Arjun & Karthik',
      text: 'Wishing our favorite couple a lifetime of happiness, road trips, and endless filter coffee.',
      date: 'College Friends',
    },
  ];

  const wishesWall = document.getElementById('wishes-wall');
  const wishForm = document.getElementById('wish-form');
  const STORAGE_KEY_WISHES = 'abhijith_megha_wishes_v1';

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
    wishes.forEach((w) => {
      const card = document.createElement('article');
      card.className = 'bg-linen/70 rounded-2xl p-6 border border-espresso/10 flex flex-col justify-between space-y-4';
      const quote = document.createElement('p');
      quote.className = 'font-serif italic text-lg text-espresso leading-relaxed';
      quote.textContent = `“${w.text}”`;

      const footer = document.createElement('div');
      footer.className = 'pt-2 border-t border-espresso/10 flex items-center justify-between text-xs';
      const author = document.createElement('span');
      author.className = 'font-medium text-terracotta';
      author.textContent = w.name;
      const tag = document.createElement('span');
      tag.className = 'text-umber';
      tag.textContent = w.date || 'Guestbook Note';

      footer.append(author, tag);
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
      wishes.unshift({ name, text, date: 'Just Now' });
      localStorage.setItem(STORAGE_KEY_WISHES, JSON.stringify(wishes));
      renderWishes();
      wishForm.reset();
      showToast('Your warm wish was pinned to the guestbook');
    });
  }

  // 12. RSVP Modal
  const rsvpModal = document.getElementById('rsvp-modal');
  const openRsvpBtns = [document.getElementById('open-rsvp-nav'), document.getElementById('open-rsvp-hero')];
  const closeRsvpBtn = document.getElementById('close-rsvp');
  const rsvpDoneBtn = document.getElementById('rsvp-done');
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpFormWrap = document.getElementById('rsvp-form-wrap');
  const rsvpSuccess = document.getElementById('rsvp-success');
  const rsvpConfirmName = document.getElementById('rsvp-confirm-name');

  function openRsvp() {
    if (!rsvpModal) return;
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
  if (rsvpDoneBtn) {
    rsvpDoneBtn.addEventListener('click', () => {
      closeRsvp();
      setTimeout(() => {
        rsvpFormWrap.classList.remove('hidden');
        rsvpSuccess.classList.add('hidden');
      }, 300);
    });
  }
  if (rsvpModal) {
    rsvpModal.addEventListener('click', (e) => {
      if (e.target === rsvpModal) closeRsvp();
    });
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const guestName = document.getElementById('rsvp-name').value.trim() || 'Friend';
      const attendance = rsvpForm.querySelector('input[name="attendance"]:checked')?.value || 'yes';
      const guests = document.getElementById('rsvp-guests').value;
      const diet = document.getElementById('rsvp-diet').value.trim();
      const song = document.getElementById('rsvp-song').value.trim();

      localStorage.setItem(
        'abhijith_megha_rsvp_v1',
        JSON.stringify({ guestName, attendance, guests, diet, song, submittedAt: new Date().toISOString() })
      );

      rsvpConfirmName.textContent = guestName;
      rsvpFormWrap.classList.add('hidden');
      rsvpSuccess.classList.remove('hidden');
      showToast('RSVP received with gratitude!');
    });
  }

  // 13. Background Wedding Audio Player (Audio Only)
  const audio = document.getElementById('wedding-audio');
  const musicToggle = document.getElementById('music-toggle');
  const musicPlayIcon = document.getElementById('music-play-icon');
  const musicPauseIcon = document.getElementById('music-pause-icon');
  const musicStatus = document.getElementById('music-status');
  const musicBars = document.getElementById('music-bars');
  let userPausedMusic = false;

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
    audio.volume = 0.55;

    musicToggle.addEventListener('click', async () => {
      if (audio.paused) {
        userPausedMusic = false;
        try {
          await audio.play();
          syncMusicUI(true);
        } catch {
          showToast('Tap again to play wedding music');
        }
      } else {
        userPausedMusic = true;
        audio.pause();
        syncMusicUI(false);
      }
    });

    // Gentle auto-start on first user interaction anywhere on the page
    const startOnFirstInteraction = async (e) => {
      if (e && e.target && e.target.closest && e.target.closest('#music-toggle')) return;
      if (userPausedMusic || !audio.paused) return;
      try {
        await audio.play();
        syncMusicUI(true);
      } catch {
        // Browser blocked autoplay; user can click the music pill directly
      }
      window.removeEventListener('pointerdown', startOnFirstInteraction);
      window.removeEventListener('keydown', startOnFirstInteraction);
    };

    window.addEventListener('pointerdown', startOnFirstInteraction, { once: true });
    window.addEventListener('keydown', startOnFirstInteraction, { once: true });
  }

  // Global Escape key closes modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeRsvp();
    }
  });
});
