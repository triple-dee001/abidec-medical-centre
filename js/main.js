/* ============================================
   ABIDEC Medical Centre - Main JavaScript
   Clean, modern vanilla JS (ES6+)
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ------------------------------------------
     1. PRELOADER
     ------------------------------------------ */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.classList.add('fade-out');
      // Remove from DOM after transition completes
      preloader.addEventListener('transitionend', () => {
        preloader.style.display = 'none';
      });
    });

    // Fallback: force-hide after 4 seconds in case load event already fired
    setTimeout(() => {
      if (preloader && !preloader.classList.contains('fade-out')) {
        preloader.classList.add('fade-out');
        setTimeout(() => { preloader.style.display = 'none'; }, 600);
      }
    }, 4000);
  }


  /* ------------------------------------------
     2. NAVBAR - Scroll behavior & Mobile menu
     ------------------------------------------ */
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.nav-toggle, .hamburger');
  const navLinks = document.querySelector('.nav-menu, .nav-links');
  const navLinkItems = document.querySelectorAll('.nav-menu a, .nav-links a');

  // Add 'scrolled' class when page is scrolled past 100px
  const handleNavbarScroll = () => {
    if (!navbar) return;
    if (window.scrollY > 100) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleNavbarScroll);
  // Run once on load in case page is already scrolled
  handleNavbarScroll();

  // Mobile hamburger toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
      // Prevent body scroll when mobile menu is open
      document.body.classList.toggle('menu-open');
    });
  }

  // Close mobile menu when a nav link is clicked
  navLinkItems.forEach(link => {
    link.addEventListener('click', () => {
      if (hamburger && navLinks) {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.classList.remove('menu-open');
      }
    });
  });

  // Active nav link highlighting based on scroll position
  const sections = document.querySelectorAll('section[id]');

  const highlightActiveLink = () => {
    const scrollPos = window.scrollY + 150; // Offset for fixed nav

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');
      const correspondingLink = document.querySelector(`.nav-menu a[href="#${sectionId}"], .nav-links a[href="#${sectionId}"]`);

      if (correspondingLink) {
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
          // Remove active from all links first
          navLinkItems.forEach(link => link.classList.remove('active'));
          correspondingLink.classList.add('active');
        }
      }
    });
  };

  window.addEventListener('scroll', highlightActiveLink);
  highlightActiveLink();


  /* ------------------------------------------
     3. SMOOTH SCROLLING
     ------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      e.preventDefault();

      const navbarHeight = navbar ? navbar.offsetHeight : 0;
      const targetPosition = targetElement.offsetTop - navbarHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    });
  });


  /* ------------------------------------------
     4. SCROLL REVEAL ANIMATIONS
     ------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-up');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Stop observing once revealed (animate only once)
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // Stagger animations for service cards (and similar grid items)
  const staggerContainers = document.querySelectorAll('.services-grid, .doctors-grid, .features-grid');

  staggerContainers.forEach(container => {
    const cards = container.querySelectorAll('.service-card, .doctor-card, .feature-card');
    cards.forEach((card, index) => {
      // Add incremental animation delay based on card index
      card.style.transitionDelay = `${index * 0.15}s`;
    });
  });


  /* ------------------------------------------
     5. ODOMETER / ROLLING NUMBER ANIMATION
     ------------------------------------------ */
  const rollElement = (element) => {
    if (element.dataset.rolled === 'true') return;
    element.dataset.rolled = 'true';

    const targetStr = (element.getAttribute('data-target') || element.textContent || '0').trim();
    const suffix = element.getAttribute('data-suffix') || '';

    const container = document.createElement('span');
    container.className = 'odometer';

    const tracks = [];
    for (const ch of targetStr) {
      if (/\d/.test(ch)) {
        const digit = parseInt(ch, 10);
        const digitWrap = document.createElement('span');
        digitWrap.className = 'odometer-digit';

        const track = document.createElement('span');
        track.className = 'odometer-track';

        // Build 0..9 reel so every digit rolls smoothly upward
        for (let n = 0; n <= 9; n++) {
          const s = document.createElement('span');
          s.textContent = n;
          track.appendChild(s);
        }

        digitWrap.appendChild(track);
        container.appendChild(digitWrap);
        tracks.push({ track, digit });
      } else {
        const sep = document.createElement('span');
        sep.textContent = ch;
        container.appendChild(sep);
      }
    }

    if (suffix) {
      const suf = document.createElement('span');
      suf.textContent = suffix;
      container.appendChild(suf);
    }

    element.textContent = '';
    element.appendChild(container);

    // Trigger CSS transition on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        tracks.forEach(({ track, digit }, i) => {
          track.style.transitionDelay = `${i * 0.12}s`;
          track.style.transform = `translateY(calc(-${digit} * 1.2em))`;
        });
      });
    });
  };

  // Trigger rolling numbers only when the user scrolls to each counter section
  let hasUserScrolled = window.scrollY > 10;

  const observeCounterGroup = (group) => {
    const nums = group.querySelectorAll('.stat-number, .counter');
    if (nums.length === 0) return;

    const triggerGroup = () => {
      nums.forEach(el => rollElement(el));
    };

    const groupObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && hasUserScrolled) {
          triggerGroup();
          groupObserver.disconnect();
        }
      });
    }, { threshold: 0.3 });

    groupObserver.observe(group);

    // If user scrolls while group is already in view (e.g. hero-stats on desktop), trigger immediately
    const onFirstScrollCheck = () => {
      hasUserScrolled = true;
      const rect = group.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
        triggerGroup();
        groupObserver.disconnect();
        window.removeEventListener('scroll', onFirstScrollCheck);
      }
    };

    window.addEventListener('scroll', onFirstScrollCheck, { passive: true });
  };

  document.querySelectorAll('.hero-stats, .why-choose-counters').forEach(observeCounterGroup);


  /* ------------------------------------------
     6. HERO PARALLAX EFFECT
     ------------------------------------------ */
  const hero = document.querySelector('.hero');
  const heroBackground = document.querySelector('.hero-bg, .hero::before, .hero');
  const floatingIcons = document.querySelectorAll('.float-icon');

  const handleParallax = () => {
    if (!hero) return;

    const scrolled = window.scrollY;
    const heroHeight = hero.offsetHeight;

    // Only apply parallax while hero is visible
    if (scrolled > heroHeight) return;

    // Subtle background parallax - moves slower than scroll
    if (hero) {
      hero.style.backgroundPositionY = `${scrolled * 0.4}px`;
    }

    // Floating medical icons - gentle opposing movement
    floatingIcons.forEach((icon, index) => {
      const speed = 0.05 + (index * 0.02);
      const direction = index % 2 === 0 ? 1 : -1;
      const yOffset = scrolled * speed * direction;
      const xOffset = Math.sin(scrolled * 0.003 + index) * 10;
      icon.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
    });
  };

  window.addEventListener('scroll', handleParallax, { passive: true });


  /* ------------------------------------------
     7. BACK TO TOP BUTTON
     ------------------------------------------ */
  const backToTopBtn = document.querySelector('.back-to-top');

  const handleBackToTop = () => {
    if (!backToTopBtn) return;

    if (window.scrollY > 500) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  };

  window.addEventListener('scroll', handleBackToTop);

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }


  /* ------------------------------------------
     8. CONTACT FORM HANDLING
     ------------------------------------------ */
  const contactForm = document.querySelector('.contact-form, #contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Gather form fields
      const formData = new FormData(contactForm);
      const name = formData.get('name') || '';
      const email = formData.get('email') || '';
      const phone = formData.get('phone') || '';
      const message = formData.get('message') || '';

      // Clear previous error states
      contactForm.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('error');
      });
      contactForm.querySelectorAll('.error-message').forEach(err => {
        err.textContent = '';
      });

      // Basic client-side validation
      let isValid = true;
      const errors = [];

      if (name.trim().length < 2) {
        isValid = false;
        errors.push({ field: 'name', message: 'Please enter your full name.' });
      }

      // Email regex validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        isValid = false;
        errors.push({ field: 'email', message: 'Please enter a valid email address.' });
      }

      // Phone validation (optional field, but validate format if provided)
      if (phone.trim() && !/^[\d\s\-+()]{7,15}$/.test(phone.trim())) {
        isValid = false;
        errors.push({ field: 'phone', message: 'Please enter a valid phone number.' });
      }

      if (message.trim().length < 10) {
        isValid = false;
        errors.push({ field: 'message', message: 'Message must be at least 10 characters.' });
      }

      // Display errors
      if (!isValid) {
        errors.forEach(err => {
          const fieldGroup = contactForm.querySelector(`[name="${err.field}"]`)?.closest('.form-group');
          if (fieldGroup) {
            fieldGroup.classList.add('error');
            const errorSpan = fieldGroup.querySelector('.error-message');
            if (errorSpan) {
              errorSpan.textContent = err.message;
            }
          }
        });
        return;
      }

      // Submit via FormSubmit.co (replace FORM_EMAIL with your Hostinger email)
      const FORM_EMAIL = 'info@abidecmedical.com';
      const submitBtn = contactForm.querySelector('button[type="submit"], .submit-btn');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      const service = formData.get('service') || 'General Inquiry';

      fetch(`https://formsubmit.co/ajax/${encodeURIComponent(FORM_EMAIL)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          service,
          message: message.trim(),
          _subject: `New Appointment / Inquiry from ${name.trim()} - ABIDEC Medical Centre`,
          _template: 'table'
        })
      })
        .then(res => {
          if (!res.ok) throw new Error('The form service could not process the request.');
          return res.json();
        })
        .then(data => {
          if (data.success !== 'true' && data.success !== true) {
            throw new Error(data.message || 'The form service did not accept the request.');
          }
          return data;
        })
        .then(() => {
          contactForm.innerHTML = `
            <div class="form-success">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#28a745" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              <h3>Appointment Request Received</h3>
              <p>Thank you, ${name.trim()}. Our front desk at ABIDEC Medical Centre will contact you shortly.</p>
            </div>
          `;
        })
        .catch(error => {
          console.error('Contact form submission failed:', error);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHtml;
          }
          const fallbackNote = contactForm.querySelector('.error-message');
          if (fallbackNote) {
            fallbackNote.textContent = error.message || 'Unable to send online right now. Please call 0809 863 1560 or email us directly.';
          }
        });
    });

    // Real-time field validation on blur
    contactForm.querySelectorAll('input, textarea').forEach(field => {
      field.addEventListener('blur', () => {
        const group = field.closest('.form-group');
        if (!group) return;

        // Remove error state if field now has content
        if (field.value.trim().length > 0) {
          group.classList.remove('error');
          const errorSpan = group.querySelector('.error-message');
          if (errorSpan) errorSpan.textContent = '';
        }
      });
    });
  }


  /* ------------------------------------------
     9. TYPEWRITER EFFECT
     ------------------------------------------ */
  const typewriterElement = document.getElementById('typewriter');

  if (typewriterElement) {
    const fullText = typewriterElement.getAttribute('data-text') || 'Delivering compassionate, comprehensive healthcare to every patient who walks through our doors.';
    typewriterElement.textContent = '';
    typewriterElement.style.visibility = 'visible';

    let charIndex = 0;
    const typingSpeed = 50; // milliseconds per character

    const typeChar = () => {
      if (charIndex < fullText.length) {
        typewriterElement.textContent += fullText.charAt(charIndex);
        charIndex++;
        setTimeout(typeChar, typingSpeed);
      } else {
        // Add blinking cursor class when typing is complete
        typewriterElement.classList.add('typing-complete');
      }
    };

    // Start typing after a short delay (let preloader finish)
    setTimeout(typeChar, 1500);
  }


  /* ------------------------------------------
     10. CURRENT YEAR - Auto-update copyright
     ------------------------------------------ */
  /* ------------------------------------------
     10. CURRENT YEAR & SERVICE TABS
     ------------------------------------------ */
  const yearSpan = document.querySelector('.current-year, #current-year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Interactive Service Category Tabs
  const serviceTabs = document.querySelectorAll('.services-tab');
  const serviceGroups = document.querySelectorAll('.service-group');

  if (serviceTabs.length > 0 && serviceGroups.length > 0) {
    serviceTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetCategory = tab.getAttribute('data-tab');

        serviceTabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        serviceGroups.forEach(group => {
          const category = group.getAttribute('data-category');
          if (targetCategory === 'all' || category === targetCategory) {
            group.classList.remove('is-hidden');
            // Ensure cards inside become revealed immediately
            group.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
          } else {
            group.classList.add('is-hidden');
          }
        });
      });
    });
  }


  /* ------------------------------------------
     UTILITY: Throttle function for scroll events
     ------------------------------------------ */
  // Combine all scroll handlers into one throttled listener
  // for better performance
  let scrollTicking = false;

  const onScroll = () => {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        handleNavbarScroll();
        highlightActiveLink();
        handleBackToTop();
        handleParallax();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  };

  // Replace individual scroll listeners with the unified throttled one
  window.removeEventListener('scroll', handleNavbarScroll);
  window.removeEventListener('scroll', highlightActiveLink);
  window.removeEventListener('scroll', handleBackToTop);
  window.removeEventListener('scroll', handleParallax);
  window.addEventListener('scroll', onScroll, { passive: true });

});
