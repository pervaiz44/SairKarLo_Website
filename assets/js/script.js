const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
const searchForm = document.querySelector("#trip-search");
const travelDate = document.querySelector("#travel-date");
const year = document.querySelector("#year");

const WHATSAPP_NUMBER = "923404762507";

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 8);
});

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  });
});

document.querySelectorAll(".favorite").forEach((button) => {
  button.addEventListener("click", () => {
    const isActive = button.classList.toggle("active");
    button.setAttribute("aria-pressed", String(isActive));
  });
});

if (travelDate) {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];
  travelDate.min = localDate;
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const destination = document.querySelector("#destination").value;
  const date = travelDate.value;
  const travelers = document.querySelector("#travelers").value;

  const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const message = [
    "Assalamualaikum SairKarLo,",
    `Mujhe ${destination} trip ki details chahiye.`,
    `Date: ${formattedDate}`,
    `Travelers: ${travelers}`,
    "Please hotels, car aur estimated budget bata dein.",
  ].join("\n");

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

year.textContent = new Date().getFullYear();

// Premium scroll-reveal animation for sections and cards.
document.documentElement.classList.add("js");

const revealItems = document.querySelectorAll(
  ".section-head, .destination-card, .hotel-card, .feature-card, .blog-card, .trust-row, .footer-grid > div"
);

revealItems.forEach((item, index) => {
  item.classList.add("reveal");
  item.style.setProperty("--reveal-delay", `${(index % 4) * 90}ms`);
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -45px 0px" }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
