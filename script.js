/* ═══════════════════════════════════════════
   GASTYWEBS — Optimized JavaScript
   Performance-first: passive listeners, 
   requestAnimationFrame, debounce
   ═══════════════════════════════════════════ */

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

function init() {
  // Initialize Lucide icons (may be deferred)
  initLucide();
  initNavigation();
  initScrollAnimations();
  initCounters();
  initSmoothScroll();
  initContactForm();
  initParallax();
}

// ── Lucide Icons (handles deferred loading) ──
function initLucide() {
  if (window.lucide) {
    lucide.createIcons();
  } else {
    // Lucide script is deferred, wait for it
    const check = setInterval(() => {
      if (window.lucide) {
        lucide.createIcons();
        clearInterval(check);
      }
    }, 50);
    // Stop checking after 5s
    setTimeout(() => clearInterval(check), 5000);
  }
}

// ── Navigation ──
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.section, .hero-section');

  // Debounced scroll handler for performance
  let scrollTicking = false;
  const onScroll = () => {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;

        // Navbar background
        navbar.classList.toggle('scrolled', scrollY > 50);

        // Active nav link detection
        let currentSection = '';
        sections.forEach(section => {
          const top = section.offsetTop - 120;
          if (scrollY >= top) {
            currentSection = section.getAttribute('id');
          }
        });

        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('data-section') === currentSection);
        });

        // Scroll indicator fade
        const indicator = document.getElementById('scroll-indicator');
        if (indicator) indicator.style.opacity = scrollY > 200 ? '0' : '1';

        scrollTicking = false;
      });
      scrollTicking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Initial check

  // Mobile menu toggle
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      navToggle.classList.toggle('active', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    mobileMenu.querySelectorAll('[data-close-menu]').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        navToggle.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        navToggle.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }
}

// ── Scroll Animations (Intersection Observer — very efficient) ──
function initScrollAnimations() {
  const elements = document.querySelectorAll('[data-animate]');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0);
        if (delay > 0) {
          setTimeout(() => entry.target.classList.add('visible'), delay);
        } else {
          entry.target.classList.add('visible');
        }
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

// ── Counter Animation ──
function initCounters() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

function animateCount(el) {
  const target = parseInt(el.dataset.count);
  const duration = 1200;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// ── Smooth Scroll ──
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ── Contact Form → WhatsApp ──
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('form-name').value.trim();
    const email = document.getElementById('form-email').value.trim();
    const project = document.getElementById('form-project').value;
    const message = document.getElementById('form-message').value.trim();

    if (!name || !email || !message) return;

    const projectNames = { web: 'Página Web', pwa: 'Aplicación PWA', sistema: 'Sistema a Medida', otro: 'Otro' };
    const whatsappMsg = encodeURIComponent(
      `Hola Gastón! 👋\n\n` +
      `*Nombre:* ${name}\n` +
      `*Email:* ${email}\n` +
      `*Tipo de proyecto:* ${projectNames[project] || 'No especificado'}\n` +
      `*Mensaje:* ${message}`
    );

    const btn = document.getElementById('form-submit');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<span>✓ Redirigiendo a WhatsApp...</span>';
    btn.style.background = '#22c55e';
    btn.disabled = true;

    setTimeout(() => {
      window.open(`https://wa.me/5491164246726?text=${whatsappMsg}`, '_blank');
      btn.innerHTML = originalHTML;
      btn.style.background = '';
      btn.disabled = false;
      form.reset();
    }, 600);
  });
}

// ── Parallax (desktop only, uses rAF) ──
function initParallax() {
  if (window.innerWidth <= 768 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const orbs = document.querySelectorAll('.hero-gradient-orb');
  if (!orbs.length) return;

  let mouseX = 0, mouseY = 0;
  let currentX = 0, currentY = 0;
  let rafId;

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function updateParallax() {
    // Lerp for smooth movement
    currentX += (mouseX - currentX) * 0.05;
    currentY += (mouseY - currentY) * 0.05;

    orbs.forEach((orb, i) => {
      const speed = (i + 1) * 8;
      orb.style.transform = `translate(${currentX * speed}px, ${currentY * speed}px)`;
    });

    rafId = requestAnimationFrame(updateParallax);
  }

  // Only run parallax when hero is in view
  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        rafId = requestAnimationFrame(updateParallax);
      } else {
        cancelAnimationFrame(rafId);
      }
    });
  }, { threshold: 0 });

  const hero = document.querySelector('.hero-section');
  if (hero) heroObserver.observe(hero);
}

// ── Gallery Logic ──
let currentGalleryItems = [];
let currentSlideIndex = 0;

function openGallery(btn) {
  const card = btn.closest('.project-card');
  currentGalleryItems = JSON.parse(card.getAttribute('data-gallery') || '[]');
  currentSlideIndex = 0;

  if (currentGalleryItems.length === 0) return;

  const modal = document.getElementById('gallery-modal');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  updateGallery();

  // Listen for keyboard
  document.addEventListener('keydown', handleGalleryKey);
}

function closeGallery() {
  const modal = document.getElementById('gallery-modal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
  document.getElementById('gallery-content').innerHTML = '';
  document.removeEventListener('keydown', handleGalleryKey);
}

function galleryNav(dir) {
  currentSlideIndex += dir;
  if (currentSlideIndex >= currentGalleryItems.length) currentSlideIndex = 0;
  if (currentSlideIndex < 0) currentSlideIndex = currentGalleryItems.length - 1;
  updateGallery();
}

function updateGallery() {
  const content = document.getElementById('gallery-content');
  const counter = document.getElementById('gallery-counter');

  content.innerHTML = '';

  currentGalleryItems.forEach((item, index) => {
    const slide = document.createElement('div');
    slide.className = `gallery-slide ${index === currentSlideIndex ? 'active' : ''}`;

    if (item.type === 'image') {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = `Slide ${index + 1}`;
      slide.appendChild(img);
    } else if (item.type === 'video') {
      const video = document.createElement('video');
      video.src = item.src;
      video.controls = true;
      video.autoplay = true;
      video.muted = false;
      slide.appendChild(video);
    }

    content.appendChild(slide);
  });

  counter.textContent = `${currentSlideIndex + 1} / ${currentGalleryItems.length}`;

  // Refresh icons if needed
  if (window.lucide) lucide.createIcons();
}

function handleGalleryKey(e) {
  if (e.key === 'ArrowRight') galleryNav(1);
  if (e.key === 'ArrowLeft') galleryNav(-1);
  if (e.key === 'Escape') closeGallery();
}

// Export to global scope for onclick attributes
window.openGallery = openGallery;
window.closeGallery = closeGallery;
window.galleryNav = galleryNav;
