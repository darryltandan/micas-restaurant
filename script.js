document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('nav');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) setTimeout(() => heroBg.classList.add('loaded'), 100);

  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileClose = document.getElementById('mobileClose');
  const mobLinks = document.querySelectorAll('.mob-link');

  const openMenu = () => {
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  };

  hamburger && hamburger.addEventListener('click', openMenu);
  mobileClose && mobileClose.addEventListener('click', closeMenu);
  mobLinks.forEach(link => link.addEventListener('click', closeMenu));

  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.menu-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const panel = document.getElementById('tab-' + btn.dataset.tab);
      if (panel) panel.classList.add('active');
    });
  });

  const revealEls = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('revealed'), index * 100);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('revealed'));
  }

  const counters = document.querySelectorAll('.astat-num');

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target);
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    let count = 0;

    const tick = setInterval(() => {
      count++;
      current = Math.min(current + increment, target);
      el.textContent = Math.floor(current);

      if (count >= steps) {
        el.textContent = target;
        clearInterval(tick);
      }
    }, 1500 / steps);
  };

  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => counterObserver.observe(counter));
  }

  const resDate = document.getElementById('resDate');
  if (resDate) {
    resDate.setAttribute('min', new Date().toISOString().split('T')[0]);
  }

  const resForm = document.getElementById('resForm');
  const resSuccess = document.getElementById('resSuccess');
  const bookingSummary = document.getElementById('bookingSummary');
  const smsLink = document.getElementById('smsLink');
  const copyBooking = document.getElementById('copyBooking');
  const previewBooking = document.getElementById('previewBooking');
  const newBooking = document.getElementById('newBooking');
  let latestBookingMessage = '';

  const getBookingData = () => ({
    name: document.getElementById('customerName')?.value.trim() || '',
    email: document.getElementById('customerEmail')?.value.trim() || '',
    phone: document.getElementById('customerPhone')?.value.trim() || '',
    date: document.getElementById('resDate')?.value || '',
    time: document.getElementById('resTime')?.value || '',
    guests: document.getElementById('guestCount')?.value || '',
    type: document.getElementById('bookingType')?.value || '',
    area: document.getElementById('seatArea')?.value || 'No preference',
    request: document.getElementById('specialRequest')?.value.trim() || 'None'
  });

  const buildBookingMessage = (data) => {
    return `Hello Mica's BBQ Grill & Seafood! I would like to request a reservation.

Name: ${data.name}
Email: ${data.email}
Contact: ${data.phone}
Date: ${data.date}
Time: ${data.time}
Guests: ${data.guests}
Booking Type: ${data.type}
Preferred Area: ${data.area}
Special Request: ${data.request}

Please confirm if available. Thank you.`;
  };

  const updateBookingSummary = () => {
    if (!bookingSummary) return;
    const data = getBookingData();
    if (!data.name && !data.date && !data.time) {
      bookingSummary.innerHTML = '<h4>Reservation Summary</h4><p>Please complete the form to preview your booking request.</p>';
      return;
    }
    bookingSummary.innerHTML = `
      <h4>Reservation Summary</h4>
      <ul>
        <li><strong>Name:</strong> ${data.name || '—'}</li>
        <li><strong>Email:</strong> ${data.email || '—'}</li>
        <li><strong>Contact:</strong> ${data.phone || '—'}</li>
        <li><strong>Schedule:</strong> ${data.date || '—'} at ${data.time || '—'}</li>
        <li><strong>Guests:</strong> ${data.guests || '—'}</li>
        <li><strong>Type:</strong> ${data.type || '—'}</li>
        <li><strong>Area:</strong> ${data.area}</li>
      </ul>`;
  };

  if (resForm) {
    resForm.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('input', updateBookingSummary);
      field.addEventListener('change', updateBookingSummary);
    });

    resForm.addEventListener('submit', (event) => {
      if (!resForm.checkValidity()) {
        event.preventDefault();
        resForm.reportValidity();
        return;
      }

      const data = getBookingData();
      latestBookingMessage = buildBookingMessage(data);
      localStorage.setItem('micasLatestBooking', latestBookingMessage);

      if (smsLink) {
        smsLink.href = `sms:09190959908?body=${encodeURIComponent(latestBookingMessage)}`;
      }

      const action = resForm.getAttribute('action') || '';
      const emailIsNotConfigured = action.includes('YOUR_MANAGER_EMAIL');

      if (emailIsNotConfigured) {
        event.preventDefault();
        alert('Please replace YOUR_MANAGER_EMAIL@gmail.com in index.html with the manager email first. For now, you can use SMS backup or copy the booking details.');
        resForm.style.display = 'none';
        resSuccess.classList.add('show');
        return;
      }

      // When the manager email is configured, the form will send through FormSubmit.
      // The first submission may ask the manager email to verify/activate FormSubmit.
    });
  }

  if (previewBooking) {
    previewBooking.addEventListener('click', () => {
      const data = getBookingData();
      latestBookingMessage = buildBookingMessage(data);
      localStorage.setItem('micasLatestBooking', latestBookingMessage);
      if (smsLink) {
        smsLink.href = `sms:09190959908?body=${encodeURIComponent(latestBookingMessage)}`;
      }
      resForm.style.display = 'none';
      resSuccess.classList.add('show');
    });
  }

  if (copyBooking) {
    copyBooking.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(latestBookingMessage);
        copyBooking.textContent = 'Copied Successfully!';
        setTimeout(() => copyBooking.textContent = 'Copy Booking Details', 2000);
      } catch (error) {
        alert(latestBookingMessage);
      }
    });
  }

  if (newBooking) {
    newBooking.addEventListener('click', () => {
      resForm.reset();
      updateBookingSummary();
      resSuccess.classList.remove('show');
      resForm.style.display = 'flex';
    });
  }

  const galleryImages = document.querySelectorAll('.gal-item img, .menu-full-img');

  galleryImages.forEach(img => {
    img.addEventListener('click', () => {
      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 999;
        background: rgba(0,0,0,0.94);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: zoom-out;
        padding: 1rem;
      `;

      const bigImg = document.createElement('img');
      bigImg.src = img.src;
      bigImg.style.cssText = `
        max-width: 94vw;
        max-height: 94vh;
        object-fit: contain;
        border-radius: 10px;
      `;

      overlay.appendChild(bigImg);
      overlay.addEventListener('click', () => overlay.remove());
      document.body.appendChild(overlay);
    });
  });
});
