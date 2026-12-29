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
    button.textContent = isActive ? "♥" : "♡";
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
