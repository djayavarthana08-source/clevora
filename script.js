// Mobile navigation toggle
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Active nav link highlight via IntersectionObserver (zero scroll reflow)
const sectionIds = ["home", "about", "services", "projects", "technologies", "contact"];
const sections = sectionIds
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if (sections.length && navLinks) {
  const navItems = Array.from(navLinks.querySelectorAll("a"));
  const setActive = (id) => {
    navItems.forEach((link) => {
      const target = (link.getAttribute("href") || "").replace("#", "");
      link.classList.toggle("active", target === id);
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
}

// Dynamic footer year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Portfolio category filtering (#projects)
const filterButtons = document.querySelectorAll("[data-filter]");
const projectCards = document.querySelectorAll("[data-category]");

if (filterButtons.length && projectCards.length) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;

      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const visible = selected === "all" || categories.includes(selected);
        card.classList.toggle("hidden", !visible);
      });
    });
  });
}

// Contact enquiry form submission (#contact)
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formStatus.className = "form-status";
    formStatus.textContent = "Sending your enquiry...";

    const payload = Object.fromEntries(new FormData(contactForm).entries());

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to send enquiry.");
      }

      formStatus.className = "form-status success";
      formStatus.textContent = result.message;
      contactForm.reset();
    } catch (error) {
      formStatus.className = "form-status error";
      formStatus.textContent =
        error.message || "Could not connect to the server. Please call or email us directly.";
    }
  });
}
