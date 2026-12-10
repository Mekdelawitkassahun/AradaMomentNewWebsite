document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const drawerClose = document.getElementById("drawer-close");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  // 1. Header frosted scroll state + smart hide-on-down / show-on-up
  const navLinks = Array.from(document.querySelectorAll(".main-nav a"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  let lastScrollY = window.scrollY;

  function handleScroll() {
    const currentY = window.scrollY;

    if (currentY > 60) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }

    if (currentY > 220 && currentY > lastScrollY + 6) {
      header.classList.add("is-hidden");
    } else if (currentY < lastScrollY - 4 || currentY <= 120) {
      header.classList.remove("is-hidden");
    }
    lastScrollY = currentY;

    const scrollPos = currentY + 150;
    let activeId = "";
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos && sec.offsetTop + sec.offsetHeight > scrollPos) {
        activeId = `#${sec.id}`;
        break;
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === activeId);
    });
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile drawer controls
  function openDrawer() {
    mobileDrawer.classList.add("is-open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  if (menuToggle && mobileDrawer && drawerClose) {
    menuToggle.addEventListener("click", openDrawer);
    drawerClose.addEventListener("click", closeDrawer);
    mobileDrawer.addEventListener("click", (event) => {
      if (event.target === mobileDrawer) closeDrawer();
    });
    mobileLinks.forEach((link) => link.addEventListener("click", closeDrawer));
  }

  // 3. Hero slideshow
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const progressBars = Array.from(document.querySelectorAll(".progress-bar"));
  const counterEl = document.getElementById("hero-counter-current");
  const prevBtn = document.getElementById("hero-prev");
  const nextBtn = document.getElementById("hero-next");
  const heroSection = document.getElementById("home");

  let activeSlide = 0;
  let slideTimer = null;

  function goToSlide(index) {
    if (!slides.length) return;
    activeSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === activeSlide);
    });
    progressBars.forEach((bar, i) => {
      bar.classList.toggle("is-active", i === activeSlide);
    });
    if (counterEl) {
      counterEl.textContent = String(activeSlide + 1).padStart(2, "0");
    }
  }

  function startAutoAdvance() {
    stopAutoAdvance();
    slideTimer = window.setInterval(() => goToSlide(activeSlide + 1), 3000);
  }

  function stopAutoAdvance() {
    if (slideTimer) {
      window.clearInterval(slideTimer);
      slideTimer = null;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      goToSlide(activeSlide - 1);
      startAutoAdvance();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      goToSlide(activeSlide + 1);
      startAutoAdvance();
    });
  }

  progressBars.forEach((bar) => {
    bar.addEventListener("click", () => {
      const target = Number(bar.dataset.goto);
      if (!Number.isNaN(target)) {
        goToSlide(target);
        startAutoAdvance();
      }
    });
  });

  if (heroSection) {
    heroSection.addEventListener("mouseenter", stopAutoAdvance);
    heroSection.addEventListener("mouseleave", startAutoAdvance);
    startAutoAdvance();
  }

  // 4. Scroll reveal animations
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  // 5. Services discipline filter tabs
  const serviceTabs = document.querySelectorAll("[data-service-tab]");
  const servicePanels = document.querySelectorAll("[data-service-panel]");

  serviceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selected = tab.dataset.serviceTab;

      serviceTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      servicePanels.forEach((panel) => {
        const show = selected === "all" || panel.dataset.servicePanel === selected;
        panel.classList.toggle("is-hidden", !show);
        if (show) panel.classList.add("is-visible");
      });
    });
  });

  // 6. Portfolio category filtering
  const portfolioTabs = document.querySelectorAll("[data-filter]");
  const portfolioGrid = document.getElementById("portfolio-grid");
  const lookbookItems = document.querySelectorAll(".lookbook-item");

  portfolioTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;

      portfolioTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      if (portfolioGrid) {
        portfolioGrid.classList.toggle("is-filtered", filter !== "all");
      }

      lookbookItems.forEach((item) => {
        const matches = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-hidden", !matches);
        if (matches) item.classList.add("is-visible");
      });
    });
  });

  // 7. Portfolio showcase modal
  const modalBackdrop = document.getElementById("portfolio-modal");
  const modalClose = document.getElementById("modal-close");
  const modalImage = document.getElementById("modal-image");
  const modalBadge = document.getElementById("modal-badge");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalDescription = document.getElementById("modal-description");
  const modalDeliverables = document.getElementById("modal-deliverables-text");
  const modalInquireBtn = document.getElementById("modal-inquire-btn");

  const categoryToServiceMap = {
    "Corporate Events & Exhibitions": "Event Management: Corporate",
    "Private Celebrations": "Event Management: Private",
    "Photography & Videography": "Media Production",
    "Commercial & Promotional Production": "Media Production",
    "Digital Content & Brand Campaigns": "Social Media & Digital Brand Management",
  };

  let lastModalTrigger = null;

  function openModal(trigger) {
    lastModalTrigger = trigger;
    const category = trigger.dataset.category || "";
    modalImage.src = trigger.dataset.image || "";
    modalImage.alt = trigger.dataset.title || "Arada Moment showcase";
    modalBadge.textContent = trigger.dataset.badge || "Creative Showcase";
    modalCategory.textContent = category;
    modalTitle.textContent = trigger.dataset.title || "";
    modalDescription.textContent = trigger.dataset.description || "";
    modalDeliverables.textContent = trigger.dataset.deliverables || "";
    modalInquireBtn.dataset.service = categoryToServiceMap[category] || "Event Management: Corporate";

    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastModalTrigger) {
      lastModalTrigger.focus();
      lastModalTrigger = null;
    }
  }

  document.querySelectorAll(".portfolio-modal-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => openModal(trigger));
  });

  if (modalClose && modalBackdrop) {
    modalClose.addEventListener("click", closeModal);
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (modalBackdrop && modalBackdrop.classList.contains("is-open")) closeModal();
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) closeDrawer();
    }
  });

  // 8. Inquiry pathway pre-selection
  const serviceSelect = document.getElementById("service-required");
  const projectBrief = document.getElementById("project-brief");

  function applyInquiryPreset(serviceValue) {
    if (!serviceSelect || !serviceValue) return;
    const optionExists = Array.from(serviceSelect.options).some((opt) => opt.value === serviceValue);
    if (optionExists) {
      serviceSelect.value = serviceValue;
      serviceSelect.classList.add("is-highlighted");
      window.setTimeout(() => serviceSelect.classList.remove("is-highlighted"), 1600);
    }
  }

  document.querySelectorAll(".inquiry-preset").forEach((cta) => {
    cta.addEventListener("click", () => applyInquiryPreset(cta.dataset.service));
  });

  if (modalInquireBtn) {
    modalInquireBtn.addEventListener("click", () => {
      const showcaseTitle = modalTitle ? modalTitle.textContent : "";
      applyInquiryPreset(modalInquireBtn.dataset.service);
      if (projectBrief && showcaseTitle && !projectBrief.value.trim()) {
        projectBrief.value = `${showcaseTitle}: `;
      }
      closeModal();
    });
  }

  // 9. Inquiry form validation & confirmation state
  const inquiryForm = document.getElementById("inquiry-form");
  const formError = document.getElementById("form-error");
  const confirmationBox = document.getElementById("inquiry-confirmation");
  const confirmationSummary = document.getElementById("confirmation-summary");
  const resetFormBtn = document.getElementById("reset-form-btn");

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      formError.hidden = true;
      formError.textContent = "";

      const clientName = document.getElementById("client-name").value.trim();
      const clientEmail = document.getElementById("client-email").value.trim();
      const clientPhone = document.getElementById("client-phone").value.trim();
      const preferredContact = document.getElementById("preferred-contact").value;
      const serviceRequired = serviceSelect.value;
      const brief = projectBrief.value.trim();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail);

      if (!clientName || !clientEmail || !clientPhone || !brief) {
        formError.textContent = "Please complete all required fields marked with * before submitting.";
        formError.hidden = false;
        return;
      }

      if (!emailValid) {
        formError.textContent = "Please enter a valid email address so our team can reach you.";
        formError.hidden = false;
        return;
      }

      const budgetRange = document.getElementById("budget-range").value.trim();
      const eventDateLocation = document.getElementById("event-date-location").value.trim();

      const bodyLines = [
        `Name: ${clientName}`,
        `Preferred Contact: ${preferredContact}`,
        `Email: ${clientEmail}`,
        `Phone / WhatsApp: ${clientPhone}`,
        `Service Required: ${serviceRequired}`,
        budgetRange ? `Estimated Budget: ${budgetRange}` : "",
        eventDateLocation ? `Event Date & Location: ${eventDateLocation}` : "",
        "",
        "Project Brief:",
        brief,
      ].filter(Boolean);

      const mailtoUrl =
        "mailto:aradamoment@gmail.com" +
        "?subject=" + encodeURIComponent(`New Website Inquiry: ${serviceRequired}`) +
        "&body=" + encodeURIComponent(bodyLines.join("\n"));

      window.location.href = mailtoUrl;

      confirmationSummary.textContent = `Thank you, ${clientName}. Your email app should now open with your inquiry addressed to aradamoment@gmail.com, just press send to deliver it. You can also reach us on WhatsApp at +971 56 533 5877.`;
      inquiryForm.hidden = true;
      confirmationBox.hidden = false;
    });
  }

  if (resetFormBtn && inquiryForm && confirmationBox) {
    resetFormBtn.addEventListener("click", () => {
      inquiryForm.reset();
      inquiryForm.hidden = false;
      confirmationBox.hidden = true;
    });
  }
});
