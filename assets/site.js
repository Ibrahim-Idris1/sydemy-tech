(() => {
  const menuButton = document.querySelector(".nav-toggle");
  const navigation = document.querySelector(".nav-links");

  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      navigation.dataset.open = "false";
    };

    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      navigation.dataset.open = String(!isOpen);
    });

    navigation.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuButton.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    document.documentElement.classList.add("js");
  }

  if (!document.querySelector('link[rel="manifest"]')) {
    const manifest = document.createElement("link");
    manifest.rel = "manifest";
    manifest.href = "site.webmanifest";
    document.head.append(manifest);
  }

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const socialChannels = [
    { name: "Facebook", icon: "assets/social-facebook.svg" },
    { name: "Instagram", icon: "assets/social-instagram.svg" },
    { name: "TikTok", icon: "assets/social-tiktok.svg" },
    { name: "LinkedIn", icon: "assets/social-linkedin.svg" },
    { name: "X", icon: "assets/social-x.svg" }
  ];

  document.querySelectorAll(".footer").forEach((footer) => {
    if (footer.querySelector(".footer-connect")) return;

    const connect = document.createElement("div");
    connect.className = "wrap footer-connect";

    const contact = document.createElement("div");
    contact.className = "footer-contact";
    const contactLabel = document.createElement("span");
    contactLabel.className = "footer-connect-label";
    contactLabel.textContent = "CONTACT";
    const contactIcon = document.createElement("img");
    contactIcon.className = "footer-contact-icon";
    contactIcon.src = "assets/contact-envelope.svg";
    contactIcon.alt = "";
    contactIcon.setAttribute("aria-hidden", "true");
    const email = document.createElement("a");
    email.href = "mailto:contact@sydemytech.com";
    email.textContent = "contact@sydemytech.com";
    contact.append(contactLabel, contactIcon, email);

    const social = document.createElement("div");
    social.className = "footer-social";
    const socialLabel = document.createElement("span");
    socialLabel.className = "footer-connect-label";
    socialLabel.textContent = "FOLLOW US";
    const placeholders = document.createElement("div");
    placeholders.className = "social-placeholders";
    placeholders.setAttribute("aria-label", "Social media channels, coming soon");
    socialChannels.forEach(({ name, icon: iconPath }) => {
      const socialIcon = document.createElement("span");
      socialIcon.className = "social-placeholder";
      socialIcon.setAttribute("role", "img");
      socialIcon.setAttribute("aria-label", `${name} (coming soon)`);
      const image = document.createElement("img");
      image.src = iconPath;
      image.alt = "";
      image.setAttribute("aria-hidden", "true");
      socialIcon.append(image);
      placeholders.append(socialIcon);
    });
    social.append(socialLabel, placeholders);
    connect.append(contact, social);

    const footerBottom = footer.querySelector(".footer-bottom");
    if (footerBottom) footerBottom.before(connect);
    else footer.append(connect);
  });

  const checkoutPreview = document.querySelector("[data-checkout-preview]");
  if (checkoutPreview) {
    const checkoutPlans = new Map([
      ["pay-once", {
        name: "Pay once",
        due: "$500 USD",
        schedule: "One payment",
        total: "$500 USD"
      }],
      ["split-two", {
        name: "Split in two",
        due: "$275 USD",
        schedule: "2 payments of $275 USD",
        total: "$550 USD"
      }],
      ["monthly", {
        name: "Monthly",
        due: "$150 USD",
        schedule: "4 monthly payments of $150 USD",
        total: "$600 USD"
      }]
    ]);
    const selectedPlan = checkoutPlans.get(new URLSearchParams(location.search).get("plan"));
    const planError = document.querySelector("[data-plan-error]");

    if (!selectedPlan) {
      checkoutPreview.style.display = "none";
      if (planError) {
        planError.hidden = false;
        planError.textContent = "We couldn’t identify that payment plan. Return to the application and choose a plan to view its checkout preview.";
      }
    } else {
      const planName = checkoutPreview.querySelector("[data-plan-name]");
      const planDue = checkoutPreview.querySelector("[data-plan-due]");
      const planSchedule = checkoutPreview.querySelector("[data-plan-schedule]");
      const planTotal = checkoutPreview.querySelector("[data-plan-total]");
      if (planName && planDue && planSchedule && planTotal) {
        planName.textContent = selectedPlan.name;
        planDue.textContent = selectedPlan.due;
        planSchedule.textContent = selectedPlan.schedule;
        planTotal.textContent = selectedPlan.total;
      } else {
        throw new Error("Checkout preview is missing payment summary elements.");
      }
    }
  }

  document.querySelectorAll("form[data-formspree]").forEach((form) => {
    const requestedPlan = new URLSearchParams(location.search).get("plan");
    const planSelect = form.querySelector('select[name="payment_plan"]');
    if (planSelect instanceof HTMLSelectElement && requestedPlan) {
      const matchingOption = Array.from(planSelect.options).find((option) => option.value === requestedPlan);
      if (matchingOption) planSelect.value = requestedPlan;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const submitButton = form.querySelector('button[type="submit"]');
      const status = form.querySelector(".form-status");
      if (!submitButton || !status) return;

      const isApplication = form.dataset.formType === "application";
      const selectedPaymentPlan = planSelect instanceof HTMLSelectElement ? planSelect.value : "";
      if (isApplication && !selectedPaymentPlan) {
        status.textContent = "Choose a payment plan before submitting your application.";
        status.classList.add("visible");
        status.focus();
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
      status.classList.remove("visible");
      status.textContent = "";

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });

        if (!response.ok) throw new Error("Form submission failed");

        if (isApplication) {
          window.location.assign(`payment-preview.html?plan=${encodeURIComponent(selectedPaymentPlan)}`);
          return;
        }

        form.reset();
        status.textContent = "Thanks — your message was sent successfully. Our team will respond by email.";
        status.classList.add("visible");
        status.focus();
      } catch (error) {
        console.error("Form submission could not be completed.", error);
        status.textContent = isApplication
          ? "Your application could not be sent. Please try again or email contact@sydemytech.com."
          : "Your message could not be sent. Please try again or email contact@sydemytech.com.";
        status.classList.add("visible");
        status.focus();
      } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = form.dataset.formType === "application"
          ? 'Submit application <span aria-hidden="true">→</span>'
          : 'Send inquiry <span aria-hidden="true">→</span>';
      }
    });
  });

  const mobileApply = document.querySelector(".mobile-apply");
  if (mobileApply && "IntersectionObserver" in window) {
    const observedSections = document.querySelectorAll(".hero-actions, .footer");
    const visibleSections = new Set();
    const updateMobileApply = () => {
      const visible = visibleSections.size === 0;
      mobileApply.classList.toggle("is-hidden", !visible);
      mobileApply.setAttribute("aria-hidden", String(!visible));
      mobileApply.tabIndex = visible ? 0 : -1;
    };
    const applyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleSections.add(entry.target);
        else visibleSections.delete(entry.target);
      });
      updateMobileApply();
    }, { threshold: 0.01 });

    observedSections.forEach((section) => applyObserver.observe(section));
  }

  const config = window.SYDEMY_CONFIG || {};
  const measurementId = config.gaMeasurementId || "";
  const siteUrl = typeof config.siteUrl === "string" ? config.siteUrl.replace(/\/+$/, "") : "";

  if (siteUrl) {
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    const canonicalPath = location.pathname.replace(/\/index\.html$/i, "/");
    canonical.href = `${siteUrl}${canonicalPath}`;
    document.head.append(canonical);
    const socialUrl = document.createElement("meta");
    socialUrl.setAttribute("property", "og:url");
    socialUrl.content = canonical.href;
    document.head.append(socialUrl);
  }

  const consentKey = "sydemy-tech-analytics-consent";
  const validMeasurementId = /^G-[A-Z0-9]+$/.test(measurementId);
  const analyticsAllowed = () => {
    try {
      return localStorage.getItem(consentKey) === "accepted";
    } catch {
      return false;
    }
  };

  const loadAnalytics = () => {
    if (!validMeasurementId || !analyticsAllowed()) return;
    if (window.gtag) {
      window.gtag("consent", "update", { analytics_storage: "granted" });
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.addEventListener("error", () => console.error("Google Analytics could not be loaded."));
    document.head.append(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", { analytics_storage: "denied" });
    window.gtag("js", new Date());
    window.gtag("consent", "update", { analytics_storage: "granted" });
    window.gtag("config", measurementId, { send_page_view: true });

    document.addEventListener("click", (event) => {
      const link = event.target instanceof Element ? event.target.closest("[data-analytics-event]") : null;
      if (link && window.gtag) {
        window.gtag("event", link.getAttribute("data-analytics-event"), { page_path: location.pathname });
      }
    });
  };

  const showConsentBanner = () => {
    let banner = document.querySelector(".consent-banner");
    if (banner) {
      banner.hidden = false;
      return;
    }

    banner = document.createElement("aside");
    banner.className = "consent-banner";
    banner.setAttribute("aria-label", "Analytics preference");
    banner.innerHTML = '<strong>Optional analytics</strong><p>We use Google Analytics only if you choose to allow it. Analytics will not receive your name, email, phone number, or inquiry content.</p><div class="consent-actions"><button class="button button-small" type="button" data-consent="accept">Allow analytics</button><button class="button button-small button-outline" type="button" data-consent="decline">Essential only</button></div><p class="consent-error" role="status" hidden></p>';
    document.body.append(banner);
    banner.addEventListener("click", (event) => {
      const action = event.target instanceof Element ? event.target.closest("[data-consent]") : null;
      if (!action) return;

      const allowed = action.getAttribute("data-consent") === "accept";
      try {
        localStorage.setItem(consentKey, allowed ? "accepted" : "declined");
      } catch (error) {
        console.error("Could not save the analytics preference.", error);
        const status = banner.querySelector(".consent-error");
        status.textContent = "Your preference could not be saved, so analytics will stay disabled. Check your browser storage settings and try again.";
        status.hidden = false;
        if (window.gtag) window.gtag("consent", "update", { analytics_storage: "denied" });
        return;
      }

      banner.remove();
      if (allowed) {
        loadAnalytics();
      } else if (window.gtag) {
        window.gtag("consent", "update", { analytics_storage: "denied" });
      }
    });
  };

  if (measurementId && !validMeasurementId) {
    console.error("Google Analytics is disabled because the measurement ID is invalid.");
  }

  if (validMeasurementId) {
    document.querySelectorAll(".footer-bottom").forEach((footer) => {
      const preferences = document.createElement("button");
      preferences.className = "footer-preferences";
      preferences.type = "button";
      preferences.textContent = "Privacy preferences";
      preferences.setAttribute("data-open-consent", "");
      footer.append(preferences);
    });

    document.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("[data-open-consent]")) showConsentBanner();
    });

    let consent = null;
    try {
      consent = localStorage.getItem(consentKey);
    } catch {
      consent = "unavailable";
    }

    if (consent === "accepted") {
      loadAnalytics();
    } else if (consent === null) {
      showConsentBanner();
    }
  }
})();


