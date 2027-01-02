
/* ---- Professional small details: toast, button loading, friendly errors ---- */
function showToast(message, type = "success") {
  let toast = document.querySelector(".site-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "site-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `site-toast show ${type}`;
  window.clearTimeout(toast._timer);
  toast._timer = window.setTimeout(() => toast.classList.remove("show"), 3600);
}
function setButtonLoading(button, loading, label) {
  if (!button) return;
  if (loading) {
    if (!button.dataset.originalHtml) button.dataset.originalHtml = button.innerHTML;
    button.disabled = true;
    button.classList.add("is-loading");
    button.setAttribute("aria-busy", "true");
    button.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span>${label || "Please wait..."}`;
  } else {
    button.disabled = false;
    button.classList.remove("is-loading");
    button.removeAttribute("aria-busy");
    if (button.dataset.originalHtml) button.innerHTML = button.dataset.originalHtml;
  }
}
function friendlyError(error, fallback = "Something went wrong. Please try again.") {
  const text = String(error?.message || error || "");
  if (/failed to fetch|network|load failed/i.test(text)) return "Could not connect. Please check your internet and try again.";
  if (/401|unauthori[sz]ed|invalid credentials/i.test(text)) return "Email or password is incorrect. Please check and try again.";
  if (/409|already exists|already registered/i.test(text)) return "An account with this email already exists. Please login instead.";
  if (/429|too many/i.test(text)) return "Too many tries. Please wait a little and try again.";
  if (/^\d{3}\b|error \d+/i.test(text) || text.length > 180) return fallback;
  return text || fallback;
}
function trafficLightMarkup(state = "unknown") {
  return `<svg class="traffic-light" data-road-state="${state}" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="1.5" width="10" height="21" rx="3"/><circle class="tl-red" cx="12" cy="6" r="2"/><circle class="tl-amber" cx="12" cy="12" r="2"/><circle class="tl-green" cx="12" cy="18" r="2"/></svg>`;
}
function roadAlertLabel(state) {
  return { open: "OPEN", closed: "CLOSED", seasonal: "CHECK" }[state] || "CHECK";
}
function paintRoadAlert(el, state) {
  if (!el) return;
  const normalized = ["open", "closed", "seasonal"].includes(state) ? state : "unknown";
  el.dataset.roadState = normalized;
  el.textContent = roadAlertLabel(normalized);
  el.setAttribute("aria-label", `Road status: ${roadAlertLabel(normalized)}`);
}
const NAME_RE = /^[A-Za-z][A-Za-z .'-]*$/;
function validPersonName(value) {
  const name = String(value || "").trim();
  return NAME_RE.test(name) && name.replace(/[^A-Za-z]/g, "").length >= 3;
}
function normalizePkPhone(value) {
  let digits = String(value || "").replace(/[\s-]/g, "");
  if (digits.startsWith("+92")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("92") && digits.length === 12) digits = "0" + digits.slice(2);
  return digits;
}
function validPkPhone(value) {
  return /^03\d{9}$/.test(normalizePkPhone(value));
}
function setFieldError(input, errorId, message) {
  const error = document.getElementById(errorId);
  if (error) error.textContent = message || "";
  if (input) {
    input.classList.toggle("input-invalid", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }
  return !message;
}
function guardNamePhoneInputs(nameInput, phoneInput) {
  nameInput?.addEventListener("input", () => {
    nameInput.value = nameInput.value.replace(/[^A-Za-z .'-]/g, "");
  });
  phoneInput?.addEventListener("input", () => {
    phoneInput.value = phoneInput.value.replace(/[^0-9+\s-]/g, "").slice(0, 15);
  });
}

/* ---- Spelling-tolerant search (hunzaa, skrdu, kaghn still match) ---- */
function fuzzyNorm(value){return String(value||"").toLowerCase().replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();}
function fuzzySqueeze(word){return word.replace(/(.)\1+/g,"$1");}
function editDistance(a,b){
  if(Math.abs(a.length-b.length)>2)return 99;
  const dp=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]);
  for(let j=0;j<=b.length;j++)dp[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
    dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return dp[a.length][b.length];
}
function fuzzyWordMatch(queryWord,hayWord){
  if(!queryWord)return true;
  if(hayWord.includes(queryWord)||(hayWord.length>=3&&queryWord.includes(hayWord)))return true;
  if(fuzzySqueeze(queryWord)===fuzzySqueeze(hayWord))return true;
  const limit=queryWord.length>=7?2:queryWord.length>=4?1:0;
  return limit>0&&editDistance(queryWord,hayWord)<=limit;
}
function fuzzyMatches(query,haystack){
  const q=fuzzyNorm(query); if(!q)return true;
  const hay=fuzzyNorm(haystack); if(hay.includes(q))return true;
  const hayWords=hay.split(" ").filter(Boolean);
  return q.split(" ").filter(Boolean).every(qw=>hayWords.some(hw=>fuzzyWordMatch(qw,hw)));
}
function fuzzyScore(query,haystack){
  const q=fuzzyNorm(query),hay=fuzzyNorm(haystack);
  if(!q)return 0; if(hay.startsWith(q))return 0; if(hay.includes(q))return 1;
  return fuzzyMatches(q,hay)?2:99;
}
function validEmailAddress(value){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value||"").trim());}

function formatUpdatedDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
function markApiLoading(element) {
  if (!element) return;
  element.classList.add("api-loading");
  element.setAttribute("aria-busy", "true");
  window.setTimeout(() => { element.classList.remove("api-loading"); element.removeAttribute("aria-busy"); }, 1600);
}

function ratingLabel(rating, reviewsCount) {
  const count = Number(reviewsCount) || 0;
  if (count > 0 && rating) return `${rating} (${count.toLocaleString("en-PK")} reviews)`;
  return "";
}
function starMarkup(rating) {
  const filled = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return "★".repeat(filled) + (filled < 5 ? `<span class="star-empty">${"☆".repeat(5 - filled)}</span>` : "");
}
function normalizeStars(scope = document) {
  scope.querySelectorAll(".stars").forEach((el) => {
    if (el.id === "feedback-stars" || el.querySelector("button")) return;
    const card = el.closest("[data-hotel-card], .stay-card, .hotel-card, article, .destination-card");
    let rating = Number(card?.dataset?.rating || 0);
    if (!rating) {
      const badge = card?.querySelector(".rating-badge, .hotel-rating-row strong");
      rating = Number((badge?.textContent || "").match(/\d\.\d/)?.[0] || 0);
    }
    if (!rating) rating = Number((el.textContent || "").match(/\d\.\d/)?.[0] || 0);
    if (!rating) return;
    el.setAttribute("aria-label", `Rated ${rating} out of 5`);
    const rest = el.innerHTML.replace(/^[★☆\s]+/, "").replace(/<span class="star-empty">[☆\s]*<\/span>/, "");
    el.innerHTML = starMarkup(rating) + (rest.trim() ? " " + rest.trim() : "");
  });
}
normalizeStars();

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
const year = document.querySelector("#year");

const WHATSAPP_NUMBER = "923404762507";

window.addEventListener("scroll", () => {
  header?.classList.toggle("scrolled", window.scrollY > 8);
});

/* Premium navbar: accessible right slide-in menu on tablet/mobile. */
(function initPremiumNavbar() {
  if (!header || !menuToggle || !mainNav) return;
  const mobileQuery = window.matchMedia("(max-width: 900px)");
  const currentPage = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();

  mainNav.querySelectorAll(".nav-link.active, .dropdown-menu a").forEach((link) => {
    const hrefPage = (link.getAttribute("href") || "").split(/[?#]/)[0].split("/").pop().toLowerCase();
    if (hrefPage === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else if (link.classList.contains("nav-link") && link.classList.contains("active")) {
      link.setAttribute("aria-current", "page");
    }
  });

  const overlay = document.createElement("div");
  overlay.className = "nav-overlay";
  overlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(overlay);

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "nav-close";
  closeButton.setAttribute("aria-label", "Close menu");
  closeButton.innerHTML = "&times;";
  mainNav.insertBefore(closeButton, mainNav.firstChild);

  const planningDropdown = mainNav.querySelector(".nav-dropdown");
  const planningLink = planningDropdown?.querySelector(".nav-link");
  const planningMenu = planningDropdown?.querySelector(".dropdown-menu");
  let planningToggle = null;
  if (planningDropdown && planningLink && planningMenu) {
    planningLink.setAttribute("aria-haspopup", "true");
    if (!planningMenu.id) planningMenu.id = "planning-submenu";
    planningToggle = document.createElement("button");
    planningToggle.type = "button";
    planningToggle.className = "planning-toggle" + (planningLink.classList.contains("active") ? " active" : "");
    planningToggle.setAttribute("aria-expanded", "false");
    planningToggle.setAttribute("aria-controls", planningMenu.id);
    planningToggle.innerHTML = 'Planning <span class="chevron" aria-hidden="true">\u2304</span>';
    planningDropdown.insertBefore(planningToggle, planningMenu);
    if (planningLink.classList.contains("active")) {
      planningDropdown.classList.add("expanded");
      planningToggle.setAttribute("aria-expanded", "true");
    }
    planningToggle.addEventListener("click", () => {
      const expanded = planningDropdown.classList.toggle("expanded");
      planningToggle.setAttribute("aria-expanded", String(expanded));
    });
  }

  // Keep exactly one Book Now button in the header at every width.
  // (A cloned drawer button became visible beside it in desktop-site mode
  // because a later generic .btn display rule overrode .mobile-book-now.)

  function syncNavAccessibility() {
    const isMobile = mobileQuery.matches;
    const isOpen = mainNav.classList.contains("open");
    if (isMobile && !isOpen) {
      mainNav.setAttribute("aria-hidden", "true");
      if ("inert" in mainNav) mainNav.inert = true;
    } else {
      mainNav.removeAttribute("aria-hidden");
      if ("inert" in mainNav) mainNav.inert = false;
    }
  }

  function setMenu(open, returnFocus = false) {
    mainNav.classList.toggle("open", open);
    overlay.classList.toggle("show", open);
    document.body.classList.toggle("nav-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    syncNavAccessibility();
    if (open) {
      window.setTimeout(() => closeButton.focus(), 60);
    } else if (returnFocus) {
      menuToggle.focus();
    }
  }

  menuToggle.addEventListener("click", () => {
    setMenu(!mainNav.classList.contains("open"));
  });
  closeButton.addEventListener("click", () => setMenu(false, true));
  overlay.addEventListener("click", () => setMenu(false, true));

  mainNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (!mainNav.classList.contains("open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setMenu(false, true);
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(mainNav.querySelectorAll('a[href], button:not([disabled])'))
      .filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const onBreakpointChange = () => {
    if (!mobileQuery.matches) setMenu(false);
    syncNavAccessibility();
  };
  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", onBreakpointChange);
  } else if (typeof mobileQuery.addListener === "function") {
    mobileQuery.addListener(onBreakpointChange);
  }
  syncNavAccessibility();
})();

const SAVED_KEY = "sairkarloSaved";
function getSavedItems() { try { return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"); } catch { return []; } }
function setSavedItems(items) { localStorage.setItem(SAVED_KEY, JSON.stringify(items)); updateSavedCount(); }
function updateSavedCount() {
  const n = getSavedItems().length;
  document.querySelectorAll(".saved-count").forEach((el) => { el.textContent = n; el.hidden = !n; });
}
function savedItemFromButton(button) {
  const card = button.closest("article, .destination-choice, .hotel-detail, .stay-card") || button.parentElement;
  const name = (card.querySelector("h3, h1, h2")?.textContent || button.getAttribute("aria-label")?.replace(/^Save /, "") || "").trim();
  if (!name) return null;
  let type = "Hotel", url = `hotel-detail.html?hotel=${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  if (card.classList.contains("article-card")) { type = "Article"; url = `blog.html?article=${card.dataset.articleSlug || ""}`; }
  else if (card.classList.contains("car-card")) { type = "Car"; url = "rent-a-car.html"; }
  else if (card.classList.contains("destination-card") || card.classList.contains("destination-choice")) {
    type = "Destination";
    const key = card.dataset.homeDestination || card.dataset.destinationCard || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    url = `destinations.html#${key}`;
  }
  const img = card.querySelector("img")?.src || "";
  const detail = (card.querySelector(".location, .car-type, p")?.textContent || "").trim().slice(0, 90);
  return { id: `${type}:${name}`, type, name, url, img, detail };
}
function bindFavoriteButtons() {
  document.querySelectorAll(".favorite:not([data-bound])").forEach((button) => {
    button.dataset.bound = "true";
    const item = savedItemFromButton(button);
    if (item && getSavedItems().some((s) => s.id === item.id)) {
      button.classList.add("active"); button.setAttribute("aria-pressed", "true");
    }
    button.addEventListener("click", () => {
      const it = savedItemFromButton(button); if (!it) return;
      let items = getSavedItems();
      const exists = items.some((s) => s.id === it.id);
      items = exists ? items.filter((s) => s.id !== it.id) : [it, ...items];
      setSavedItems(items);
      const isActive = !exists;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  });
}

bindFavoriteButtons();


if (year) year.textContent = new Date().getFullYear();

document.documentElement.classList.add("js");

const revealItems = document.querySelectorAll(
  ".section-head, .destination-card, .hotel-card, .feature-card, .blog-card, .trust-row, .destination-choice, .detail-block, .sidebar-card, .hotel-listing-card, .hotel-filters, .car-card, .pickup-grid button, .popular-routes, .footer-grid > div"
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
  // Safety net: content must never stay hidden if the observer misses it
  // (fast scroll, restored position, browser quirk). Reveal everything
  // still hidden after a short wait.
  window.setTimeout(() => {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }, 2600);
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const destinationData = {
  hunza: {
    name: "Hunza Valley",
    shortName: "Hunza",
    region: "Gilgit-Baltistan, Pakistan",
    rating: "4.9",
    altitude: "Altitude: 2,438 m",
    days: "Best for 3–5 Days",
    travellers: "Family & Honeymoon",
    image: "assets/images/hunza.webp",
    lat: 36.3167,
    lon: 74.65,
    roadTitle: "Karakoram Highway", roadStatus: "open", roadUpdatedAt: null,
    roadText: "Confirm the latest KKH update before departure. Mountain weather can change road conditions quickly.",
    about: "Hunza Valley is a breathtaking mountain valley in Gilgit-Baltistan, surrounded by Rakaposhi, Ultar Sar and the Passu Cones. Famous for Attabad Lake, ancient forts, apricot orchards and warm local hospitality, it is a perfect blend of natural beauty, culture and adventure along the legendary Karakoram Highway.",
    tags: ["Apricot Orchards", "Scenic Views", "Karakoram Peaks", "Warm Hospitality"],
    bestTime: "Best: April to October for clear views, blossom season, autumn colours and easier road travel.",
    costs: [["Transport (Shared)", "PKR 3,500"], ["Hotel (Mid-Range)", "PKR 8,000"], ["Food & Drinks", "PKR 2,500"], ["Tours & Entry Fees", "PKR 1,500"], ["Miscellaneous", "PKR 1,000"]],
    total: "PKR 16,500 / day",
    places: [
      ["Attabad Lake", "Glacial Lake • Gojal", "assets/images/hunza.webp"],
      ["Baltit Fort", "Historic Fort • Karimabad", "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80"],
      ["Passu Cones", "Iconic Peaks • Passu", "https://explorepakistantours.pk/wp-content/uploads/2025/04/Passu-Cones-Photo.jpg"],
      ["Eagle's Nest", "Viewpoint • Duikar", "https://intothewildunknown.com/wp-content/uploads/2026/04/IMG_8429-1024x768.jpg"]
    ],
    guide: [
      ["When to Go", "April to October is the most comfortable season. Spring brings blossom, while October offers golden autumn colours."],
      ["What to Carry", "Warm jacket, comfortable walking shoes, sunglasses, sunscreen, power bank and basic medicines."],
      ["Local Respect", "Dress modestly in villages, ask before photographing people and keep lakes and viewpoints clean."],
      ["Travel Tip", "Start early for Attabad Lake and Passu so you can return before dark and enjoy the best light."]
    ],
    hotels: [
      ["Hunza Serena Inn", "Karimabad, Hunza", "4.8", "PKR 18,500", "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80"],
      ["Eagle's Nest Hotel", "Duikar, Hunza", "4.9", "PKR 12,500", "https://intothewildunknown.com/wp-content/uploads/2026/04/IMG_8429-1024x768.jpg"],
      ["Ribath Hunza", "Aliabad, Hunza", "4.6", "PKR 9,800", "https://primelinedrive.com/wp-content/uploads/2026/07/Karimabad-Hunza-pakistan.webp"]
    ]
  },
  skardu: {
    name: "Skardu",
    shortName: "Skardu",
    region: "Gilgit-Baltistan, Pakistan",
    rating: "4.8",
    altitude: "Altitude: 2,228 m",
    days: "Best for 4–6 Days",
    travellers: "Adventure & Nature",
    image: "https://www.soultrips.co/media/1553/shangrila-lower-kachura-lake.jpg",
    lat: 35.2971,
    lon: 75.6333,
    roadTitle: "Skardu Road", roadStatus: "open", roadUpdatedAt: null,
    roadText: "Confirm the latest Skardu Road and flight status before departure, especially after rain or snowfall.",
    about: "Skardu is the gateway to some of the world's highest mountains, known for Shangrila Lake, Deosai Plains, the cold desert and dramatic Karakoram landscapes. It is ideal for travellers who want lakes, wide valleys, local culture and unforgettable mountain views in one journey.",
    tags: ["Shangrila Lake", "Deosai Plains", "Cold Desert", "Karakoram Views"],
    bestTime: "Best: May to October for lakes, Deosai access and clearer mountain views. Winter is very cold.",
    costs: [["Transport (Shared)", "PKR 4,500"], ["Hotel (Mid-Range)", "PKR 8,500"], ["Food & Drinks", "PKR 2,800"], ["Tours & Entry Fees", "PKR 2,000"], ["Miscellaneous", "PKR 1,200"]],
    total: "PKR 19,000 / day",
    places: [
      ["Shangrila Lake", "Lower Kachura • Skardu", "https://www.soultrips.co/media/1553/shangrila-lower-kachura-lake.jpg"],
      ["Deosai Plains", "High Plateau • Wildflowers", "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80"],
      ["Upper Kachura Lake", "Clear Lake • Kachura", "https://www.soultrips.co/media/1553/shangrila-lower-kachura-lake.jpg"],
      ["Skardu Valley", "River & Mountains • Skardu", "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80"]
    ],
    guide: [
      ["When to Go", "May to October is best. Deosai is usually accessible in summer, while winter brings severe cold."],
      ["What to Carry", "Warm layers, windproof jacket, trekking shoes, sunscreen, sunglasses and altitude medicine if advised."],
      ["Local Respect", "Protect lakes and Deosai wildlife, avoid littering and respect local customs in villages."],
      ["Travel Tip", "Keep one flexible day in your plan because mountain roads and flights can be affected by weather."]
    ],
    hotels: [
      ["Shigar Heritage Resort", "Shigar, Skardu", "4.7", "PKR 16,999", "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80"],
      ["Baltistan Mountain Chalet", "College Road, Skardu", "4.9", "PKR 11,500", "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80"],
      ["Hotel Mashabrum", "College Road, Skardu", "4.6", "PKR 9,500", "https://www.soultrips.co/media/1553/shangrila-lower-kachura-lake.jpg"]
    ]
  },
  naran: {
    name: "Naran Kaghan",
    shortName: "Naran Kaghan",
    region: "Khyber Pakhtunkhwa, Pakistan",
    rating: "4.7",
    altitude: "Altitude: 2,409 m",
    days: "Best for 2–4 Days",
    travellers: "Family & Weekend Trips",
    image: "https://marveloustourism.com/wp-content/uploads/2024/05/Lake-Saiful-Malok-Naran-by-Marvelous-Tourism-International-1.jpg",
    lat: 34.9,
    lon: 73.65,
    roadTitle: "Naran–Babusar Road", roadStatus: "seasonal", roadUpdatedAt: null,
    roadText: "Confirm the latest Naran and Babusar Top road update before departure. Snow can close high sections in winter.",
    about: "Naran Kaghan is a green mountain valley famous for Saiful Muluk Lake, Lulusar Lake, Babusar Top and the Kunhar River. It is one of Pakistan's most loved family destinations, offering cool weather, pine forests, waterfalls and scenic roads through the Kaghan Valley.",
    tags: ["Saiful Muluk Lake", "Babusar Top", "Kunhar River", "Pine Forests"],
    bestTime: "Best: May to September for open roads and lake access. Babusar Top can remain snow-covered in winter.",
    costs: [["Transport (Shared)", "PKR 2,800"], ["Hotel (Mid-Range)", "PKR 6,500"], ["Food & Drinks", "PKR 2,200"], ["Tours & Entry Fees", "PKR 1,200"], ["Miscellaneous", "PKR 800"]],
    total: "PKR 13,500 / day",
    places: [
      ["Saiful Muluk Lake", "Alpine Lake • Naran", "https://marveloustourism.com/wp-content/uploads/2024/05/Lake-Saiful-Malok-Naran-by-Marvelous-Tourism-International-1.jpg"],
      ["Babusar Top", "Mountain Pass • 4,173 m", "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80"],
      ["Lulusar Lake", "Mountain Lake • Kaghan", "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80"],
      ["Kunhar River", "River Views • Naran", "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80"]
    ],
    guide: [
      ["When to Go", "May to September is the main season. July and August are busy, so book hotels in advance."],
      ["What to Carry", "Light warm jacket, rain cover, walking shoes, sunscreen and cash for small local payments."],
      ["Local Respect", "Keep Saiful Muluk clean, avoid damaging plants and respect local drivers and residents."],
      ["Travel Tip", "Visit Saiful Muluk early in the morning for calmer views and better photographs."]
    ],
    hotels: [
      ["Pine Park Lodges", "Naran, Kaghan Valley", "4.6", "PKR 11,500", "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80"],
      ["Grey Walls Mountain Huts", "Saiful Muluk Road, Naran", "4.6", "PKR 10,500", "https://marveloustourism.com/wp-content/uploads/2024/05/Lake-Saiful-Malok-Naran-by-Marvelous-Tourism-International-1.jpg"],
      ["Faran Hotel", "Jheel Road, Naran", "4.3", "PKR 8,500", "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80"]
    ]
  }
};

const weatherDescriptions = {
  0: ["☀", "Clear Sky"], 1: ["🌤", "Mainly Clear"], 2: ["⛅", "Partly Cloudy"], 3: ["☁", "Overcast"],
  45: ["🌫", "Fog"], 48: ["🌫", "Fog"], 51: ["🌦", "Light Drizzle"], 53: ["🌦", "Drizzle"], 55: ["🌦", "Drizzle"],
  61: ["🌧", "Light Rain"], 63: ["🌧", "Rain"], 65: ["🌧", "Heavy Rain"], 71: ["❄", "Light Snow"], 73: ["❄", "Snow"], 75: ["❄", "Heavy Snow"],
  80: ["🌦", "Rain Showers"], 81: ["🌧", "Rain Showers"], 82: ["🌧", "Heavy Showers"], 95: ["⛈", "Thunderstorm"]
};

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

async function loadDestinationWeather(destination) {
  if (!destination.lat || !destination.lon) {
    setText("weather-symbol", "🌤"); setText("weather-temp", "—");
    setText("weather-condition", "Weather update coming soon. Confirm on WhatsApp before travel.");
    setText("weather-feels", "—"); setText("weather-wind", "—"); setText("weather-humidity", "—");
    return;
  }
  setText("weather-temp", "Loading...");
  setText("weather-condition", "Loading weather...");
  setText("weather-feels", "Loading...");
  setText("weather-wind", "Loading...");
  setText("weather-humidity", "Loading...");
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${destination.lat}&longitude=${destination.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Asia%2FKarachi`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Weather unavailable");
    const data = await response.json();
    const current = data.current;
    const description = weatherDescriptions[current.weather_code] || ["🌤", "Current Weather"];
    setText("weather-symbol", description[0]);
    setText("weather-temp", `${Math.round(current.temperature_2m)}°C`);
    setText("weather-condition", description[1]);
    setText("weather-feels", `${Math.round(current.apparent_temperature)}°C`);
    setText("weather-wind", `${Math.round(current.wind_speed_10m)} km/h`);
    setText("weather-humidity", `${Math.round(current.relative_humidity_2m)}%`);
  } catch (error) {
    setText("weather-symbol", "🌤");
    setText("weather-temp", "Unavailable");
    setText("weather-condition", "Weather unavailable right now. Please check again later.");
    setText("weather-feels", "—");
    setText("weather-wind", "—");
    setText("weather-humidity", "—");
  }
}

let currentDestinationKey = null;

function renderDestination(key) {
  const destination = destinationData[key];
  if (!destination || !document.getElementById("destination-detail")) return;
  currentDestinationKey = key;
  document.querySelectorAll("[data-switch-destination]").forEach((chip) => {
    const isCurrent = chip.dataset.switchDestination === key;
    chip.classList.toggle("active", isCurrent);
    chip.setAttribute("aria-pressed", isCurrent ? "true" : "false");
  });

  document.querySelectorAll("[data-destination-card]").forEach((card) => {
    card.classList.toggle("selected", card.dataset.destinationCard === key);
  });

  const detailImage = document.getElementById("detail-image");
  detailImage.src = destination.image;
  detailImage.alt = `${destination.name} destination`;
  setText("detail-breadcrumb", destination.name);
  setText("detail-name", destination.name);
  setText("detail-rating", ratingLabel(destination.rating, destination.reviewsCount) || "Traveller favourite");
  setText("detail-region", destination.region);
  setText("detail-altitude", destination.altitude);
  setText("detail-days", destination.days);
  setText("detail-travellers", destination.travellers);
  setText("road-title", destination.roadTitle);
  setText("road-text", destination.roadText);
  const traffic = document.getElementById("road-traffic");
  if (traffic) traffic.innerHTML = trafficLightMarkup(destination.roadStatus || "unknown");
  paintRoadAlert(document.getElementById("road-alert"), destination.roadStatus || "unknown");
  const updatedLabel = formatUpdatedDate(destination.roadUpdatedAt);
  setText("road-updated", updatedLabel ? `Updated: ${updatedLabel} • Confirm on WhatsApp` : "Updated: confirm on WhatsApp before travel");
  setText("about-title", `About ${destination.shortName}`);
  setText("detail-about", destination.about);
  setText("places-title", `Top Places in ${destination.shortName}`);
  setText("guide-title", `${destination.shortName} Travel Guidelines`);
  setText("best-time-note", destination.bestTime);
  setText("cost-total", destination.total);
  const planBudgetLink = document.getElementById("detail-plan-budget");
  if (planBudgetLink) planBudgetLink.href = `budget-planner.html?destination=${encodeURIComponent(key)}`;
  setText("stay-title", `Where to Stay in ${destination.shortName}`);
  setText("cta-title", `Ready to explore ${destination.shortName}?`);

  const encodedName = encodeURIComponent(destination.shortName);
  document.getElementById("road-whatsapp").href = `https://wa.me/923404762507?text=Hello%2C%20please%20share%20the%20latest%20${encodedName}%20road%20status.`;
  document.getElementById("detail-cta").href = `https://wa.me/923404762507?text=Hello%2C%20I%20want%20to%20plan%20a%20${encodedName}%20trip.`;
  document.getElementById("custom-quote").href = `https://wa.me/923404762507?text=Hello%2C%20please%20share%20a%20custom%20${encodedName}%20trip%20quote.`;
  document.getElementById("cta-whatsapp").href = `https://wa.me/923404762507?text=Hello%2C%20I%20want%20to%20plan%20a%20${encodedName}%20trip.`;

  document.getElementById("detail-tags").innerHTML = destination.tags.map((tag) => `<span>${tag}</span>`).join("");
  document.getElementById("cost-list").innerHTML = destination.costs.map(([label, value]) => `<div class="cost-row"><span>${label}</span><strong>${value}</strong></div>`).join("");
  document.getElementById("place-grid").innerHTML = destination.places.map(([name, meta, image]) => `
    <article class="place-card">
      <img src="${image}" alt="${name}" loading="lazy">
      <button class="favorite" type="button" aria-label="Save ${name}"><svg class="icon" aria-hidden="true"><use href="#icon-heart"></use></svg></button>
      <div><h3>${name}</h3><p>${meta}</p></div>
    </article>`).join("");
  document.getElementById("guide-grid").innerHTML = destination.guide.map(([title, text]) => `
    <article class="guide-card"><h3>${title}</h3><p>${text}</p></article>`).join("");
  document.getElementById("stay-grid").innerHTML = destination.hotels.length ? destination.hotels.map(([name, area, rating, price, image]) => `
    <article class="stay-card">
      <div class="stay-media">
        <img src="${image}" alt="${name}" loading="lazy">
        <span class="rating-badge">Featured stay</span>
        <button class="favorite" type="button" aria-label="Save ${name}"><svg class="icon" aria-hidden="true"><use href="#icon-heart"></use></svg></button>
      </div>
      <div class="stay-body">
        <h3>${name}</h3>
        <p class="location"><svg class="icon icon-sm" aria-hidden="true"><use href="#icon-map-pin"></use></svg> ${area}</p>
        <p class="reviews-note">Guest reviews coming soon</p>
        <ul class="amenities"><li>Free WiFi</li><li>Breakfast</li><li>Mountain View</li></ul>
        <div class="stay-footer">
          <strong>${price} <small>/ night</small></strong><a class="btn btn-outline hotel-detail-link" href="hotel-detail.html?hotel=${encodeURIComponent(name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))}">View Details</a>
          <a class="whatsapp-button" href="https://wa.me/923404762507?text=${encodeURIComponent(`Hello, I want to book ${name} in ${destination.shortName}.`)}" target="_blank" rel="noopener"><svg class="icon icon-sm" aria-hidden="true"><use href="#icon-whatsapp"></use></svg> Book</a>
        </div>
      </div>
    </article>`).join("") : `<p class="planner-empty">Stays for ${destination.shortName} are being added. Ask on WhatsApp for current options and rates.</p>`;

  if (typeof window.__sairkarloRenderEmergency === "function") window.__sairkarloRenderEmergency(key);
  bindFavoriteButtons();
  loadDestinationWeather(destination);
}

function highlightPanel(panel) {
  const target = panel === "guide" ? document.getElementById("tour-guide") : document.getElementById("road-panel");
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  target.classList.add("highlight-panel");
  window.setTimeout(() => target.classList.remove("highlight-panel"), 1800);
}

if (document.getElementById("destination-detail")) {
  const pickerSection = document.getElementById("destination-picker");
  const detailSection = document.getElementById("destination-detail");

  function setActiveFilterChip(filter) {
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.filter === filter);
    });
  }

  function showDestinationDetail(key, panel, updateHash = true) {
    if (!destinationData[key]) return;
    renderDestination(key);
    if (pickerSection) pickerSection.hidden = true;
    detailSection.hidden = false;
    setActiveFilterChip(key);
    if (updateHash && window.location.hash !== `#${key}`) {
      history.pushState(null, "", `#${key}`);
    }
    if (panel) {
      highlightPanel(panel);
    } else {
      detailSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function showAllDestinations(scroll = true) {
    detailSection.hidden = true;
    if (pickerSection) pickerSection.hidden = false;
    document.querySelectorAll("[data-destination-card]").forEach((card) => {
      card.classList.remove("hidden-card", "selected");
    });
    setActiveFilterChip("all");
    if (window.location.hash) {
      history.pushState(null, "", window.location.pathname + window.location.search);
    }
    if (scroll && pickerSection) {
      pickerSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const initialHash = window.location.hash.replace("#", "");
  if (destinationData[initialHash]) {
    showDestinationDetail(initialHash, null, false);
    window.requestAnimationFrame(() => {
      detailSection.scrollIntoView({ behavior: "auto", block: "start" });
    });
  } else {
    showAllDestinations(false);
  }

  document.addEventListener("click", (event) => {
    const chip = event.target.closest(".filter-chip");
    if (chip) {
      if (chip.dataset.filter === "all") showAllDestinations();
      else showDestinationDetail(chip.dataset.filter);
      return;
    }
    const button = event.target.closest("[data-destination]");
    if (button) { showDestinationDetail(button.dataset.destination, button.dataset.panel || null); return; }
    const switchChip = event.target.closest("[data-switch-destination]");
    if (switchChip) showDestinationDetail(switchChip.dataset.switchDestination);
  });

  const backButton = document.getElementById("destination-back");
  if (backButton) {
    backButton.addEventListener("click", () => showAllDestinations());
  }

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace("#", "");
    if (destinationData[hash]) {
      showDestinationDetail(hash, null, false);
    }
  });

  window.addEventListener("popstate", () => {
    const hash = window.location.hash.replace("#", "");
    if (destinationData[hash]) {
      showDestinationDetail(hash, null, false);
    } else if (!hash) {
      showAllDestinations(false);
    }
  });
}

const hotelGrid = document.getElementById("hotel-grid");

if (hotelGrid) {
  const hotelCards = Array.from(document.querySelectorAll("[data-hotel-card]"));
  const priceRange = document.getElementById("price-range");
  const priceOutput = document.getElementById("price-output");
  const hotelSearch = document.getElementById("hotel-search");
  const searchParam = new URLSearchParams(location.search).get("search");
  if (searchParam && hotelSearch) { hotelSearch.value = searchParam; }
  const hotelSort = document.getElementById("hotel-sort");
  const hotelCount = document.getElementById("hotel-count");
  const noHotels = document.getElementById("no-hotels");

  function applyHotelFilters() {
    const destinations = Array.from(document.querySelectorAll(".destination-filter:checked")).map((input) => input.value);
    const amenities = Array.from(document.querySelectorAll(".amenity-filter:checked")).map((input) => input.value);
    const minimumRating = Number(document.querySelector('input[name="rating-filter"]:checked')?.value || 0);
    const maximumPrice = Number(priceRange.value);
    const searchText = hotelSearch.value.trim().toLowerCase();
    let visibleCount = 0;

    hotelCards.forEach((card) => {
      const matchesDestination = destinations.length === 0 || destinations.includes(card.dataset.destination);
      const matchesPrice = Number(card.dataset.price) <= maximumPrice;
      const matchesRating = Number(card.dataset.rating) >= minimumRating;
      const matchesSearch = fuzzyMatches(searchText, `${card.dataset.name} ${card.dataset.destination || ""} ${card.querySelector(".location")?.textContent || ""}`);
      const matchesAmenities = amenities.every((amenity) => card.dataset.amenities.includes(amenity));
      const isVisible = matchesDestination && matchesPrice && matchesRating && matchesSearch && matchesAmenities;
      card.classList.toggle("hidden-hotel", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    hotelCount.textContent = visibleCount;
    noHotels.hidden = visibleCount !== 0;
    priceOutput.textContent = `Up to PKR ${maximumPrice.toLocaleString("en-PK")} / night`;
  }

  function sortHotels() {
    const sortedCards = [...hotelCards].sort((a, b) => {
      if (hotelSort.value === "price-low") return Number(a.dataset.price) - Number(b.dataset.price);
      if (hotelSort.value === "price-high") return Number(b.dataset.price) - Number(a.dataset.price);
      if (hotelSort.value === "rating") return Number(b.dataset.rating) - Number(a.dataset.rating);
      return hotelCards.indexOf(a) - hotelCards.indexOf(b);
    });
    sortedCards.forEach((card) => hotelGrid.appendChild(card));
  }

  function clearHotelFilters() {
    document.querySelectorAll(".destination-filter").forEach((input) => { input.checked = false; });
    document.querySelectorAll(".amenity-filter").forEach((input) => { input.checked = false; });
    document.querySelectorAll('input[name="rating-filter"]').forEach((input) => { input.checked = false; });
    priceRange.value = priceRange.max;
    hotelSearch.value = "";
    hotelSort.value = "recommended";
    sortHotels();
    applyHotelFilters();
  }

  document.addEventListener("change", (event) => {
    if (event.target.matches(".destination-filter, .amenity-filter, input[name='rating-filter']")) applyHotelFilters();
  });
  priceRange.addEventListener("input", applyHotelFilters);
  hotelSearch.addEventListener("input", applyHotelFilters);
  hotelSort.addEventListener("change", () => { sortHotels(); applyHotelFilters(); });
  document.getElementById("apply-filters").addEventListener("click", () => {
    applyHotelFilters();
    hotelGrid.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("clear-filters").addEventListener("click", clearHotelFilters);
  document.getElementById("reset-hotels").addEventListener("click", clearHotelFilters);

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-view]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      hotelGrid.classList.toggle("list-view", button.dataset.view === "list");
    });
  });

  const mobileFilterToggle = document.getElementById("mobile-filter-toggle");
  const hotelFilters = document.getElementById("hotel-filters");
  const activeFilterCount = document.getElementById("active-filter-count");

  function updateActiveFilterCount() {
    const count =
      document.querySelectorAll(".destination-filter:checked, .amenity-filter:checked").length +
      (document.querySelector('input[name="rating-filter"]:checked:not([value="0"])') ? 1 : 0) +
      (Number(priceRange.value) < Number(priceRange.max) ? 1 : 0);
    activeFilterCount.textContent = count;
    activeFilterCount.hidden = count === 0;
  }

  document.addEventListener("change", (event) => {
    if (event.target.matches(".destination-filter, .amenity-filter, input[name='rating-filter']")) updateActiveFilterCount();
  });
  priceRange.addEventListener("input", updateActiveFilterCount);
  document.getElementById("clear-filters").addEventListener("click", updateActiveFilterCount);
  document.getElementById("reset-hotels").addEventListener("click", updateActiveFilterCount);

  mobileFilterToggle?.addEventListener("click", () => {
    const isOpen = hotelFilters.classList.toggle("open");
    mobileFilterToggle.setAttribute("aria-expanded", String(isOpen));
  });

  document.getElementById("apply-filters").addEventListener("click", () => {
    if (window.innerWidth <= 980) {
      hotelFilters.classList.remove("open");
      mobileFilterToggle.setAttribute("aria-expanded", "false");
    }
  });


  /* ---- Hotels: hero search, compare, inquiry details (simple) ---- */
  const INQUIRY_KEY = "sairkarloHotelInquiry";
  const heroForm = document.getElementById("hotel-hero-search");
  function getInquiry() { try { return JSON.parse(localStorage.getItem(INQUIRY_KEY) || "{}"); } catch { return {}; } }
  function inquiryLines() {
    const q = getInquiry(); const lines = [];
    if (q.checkin) lines.push(`Check-in: ${q.checkin}`);
    if (q.checkout) lines.push(`Check-out: ${q.checkout}`);
    if (q.guests) lines.push(`Guests: ${q.guests}`);
    if (q.rooms) lines.push(`Rooms: ${q.rooms}`);
    return lines;
  }
  function updateHotelBookingLinks() {
    hotelCards.forEach((card) => {
      const link = card.querySelector(".whatsapp-button"); if (!link) return;
      const name = card.querySelector("h3")?.textContent.trim() || "this hotel";
      const loc = card.querySelector(".location")?.textContent.trim() || "";
      const lines = [`Hello SairKarLo, I want to enquire about ${name}${loc ? " (" + loc + ")" : ""}.`, ...inquiryLines(),
        "Please confirm availability and final rate. I understand this is an inquiry, not a confirmed booking until the hotel confirms."];
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    });
  }
  if (heroForm) {
    const q = getInquiry();
    const dest = document.getElementById("hero-destination");
    const ci = document.getElementById("hero-checkin");
    const co = document.getElementById("hero-checkout");
    const guests = document.getElementById("hero-guests");
    const rooms = document.getElementById("hero-rooms");
    const today = new Date(); const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split("T")[0];
    ci.min = iso(today); co.min = iso(today);
    if (q.destination) dest.value = q.destination;
    if (q.checkin) ci.value = q.checkin;
    if (q.checkout) co.value = q.checkout;
    if (q.guests) guests.value = q.guests;
    if (q.rooms) rooms.value = q.rooms;
    ci.addEventListener("change", () => { if (ci.value) co.min = ci.value; });
    heroForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (ci.value && co.value && co.value <= ci.value) { showToast("Check-out date must be after check-in date.", "error"); co.focus(); return; }
      const data = { destination: dest.value, checkin: ci.value, checkout: co.value, guests: guests.value, rooms: rooms.value };
      localStorage.setItem(INQUIRY_KEY, JSON.stringify(data));
      document.querySelectorAll(".destination-filter").forEach((input) => { input.checked = !!dest.value && input.value === dest.value; });
      applyHotelFilters(); updateActiveFilterCount(); updateHotelBookingLinks();
      document.querySelector(".hotels-layout")?.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast(dest.value ? "Showing stays for your destination. Dates added to booking inquiry." : "Dates and guests added to your booking inquiry.");
    });
    document.getElementById("hero-reset")?.addEventListener("click", () => {
      localStorage.removeItem(INQUIRY_KEY);
      dest.value = ""; ci.value = ""; co.value = ""; guests.value = 2; rooms.value = 1;
      document.querySelectorAll(".destination-filter").forEach((input) => { input.checked = false; });
      applyHotelFilters(); updateActiveFilterCount(); updateHotelBookingLinks();
      showToast("Search cleared.");
    });
  }
  updateHotelBookingLinks();

  /* Compare: max 3, bar/modal hidden until used */
  const compareSet = new Set();
  const compareBar = document.createElement("div");
  compareBar.className = "compare-bar"; compareBar.hidden = true;
  compareBar.innerHTML = `<span class="compare-bar-text"></span><button type="button" class="btn btn-yellow compare-open">Compare Now</button><button type="button" class="compare-clear">Clear</button>`;
  document.body.appendChild(compareBar);
  const compareModal = document.createElement("div");
  compareModal.className = "compare-modal"; compareModal.hidden = true;
  compareModal.innerHTML = `<div class="compare-card" role="dialog" aria-modal="true" aria-label="Compare hotels"><button type="button" class="compare-close" aria-label="Close comparison">×</button><h3>Compare Hotels</h3><div class="compare-table-wrap"></div><p class="compare-note">Rates are per night. Guest reviews will show here when real reviews are available.</p></div>`;
  document.body.appendChild(compareModal);

  function hotelData(card) {
    return {
      name: card.querySelector("h3")?.textContent.trim() || "",
      location: card.querySelector(".location")?.textContent.trim() || "",
      price: Number(card.dataset.price) || 0,
      amenities: Array.from(card.querySelectorAll(".amenities li")).map((li) => li.textContent.trim()).join(", "),
      rating: card.querySelector(".hotel-rating-row")?.textContent.trim() || "Guest reviews coming soon",
      img: card.querySelector("img")?.src || "",
    };
  }
  function refreshCompareBar() {
    const names = Array.from(compareSet).map((c) => hotelData(c).name);
    compareBar.hidden = compareSet.size === 0;
    compareBar.querySelector(".compare-bar-text").textContent = compareSet.size ? `${compareSet.size} selected: ${names.join(", ")}` : "";
    compareBar.querySelector(".compare-open").disabled = compareSet.size < 2;
    hotelCards.forEach((card) => {
      const btn = card.querySelector(".compare-toggle"); if (!btn) return;
      const on = compareSet.has(card);
      btn.classList.toggle("active", on); btn.setAttribute("aria-pressed", String(on));
      btn.textContent = on ? "✓ Comparing" : "+ Compare";
    });
  }
  hotelCards.forEach((card) => {
    const footer = card.querySelector(".hotel-listing-footer"); if (!footer) return;
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "compare-toggle"; btn.setAttribute("aria-pressed", "false");
    btn.textContent = "+ Compare";
    btn.addEventListener("click", () => {
      if (compareSet.has(card)) compareSet.delete(card);
      else if (compareSet.size >= 3) { showToast("You can compare up to 3 hotels. Remove one first.", "error"); return; }
      else compareSet.add(card);
      refreshCompareBar();
    });
    footer.appendChild(btn);
  });
  compareBar.querySelector(".compare-clear").addEventListener("click", () => { compareSet.clear(); refreshCompareBar(); });
  compareBar.querySelector(".compare-open").addEventListener("click", () => {
    const hotels = Array.from(compareSet).map(hotelData);
    const row = (label, fn) => `<tr><th>${label}</th>${hotels.map((h) => `<td>${fn(h)}</td>`).join("")}</tr>`;
    compareModal.querySelector(".compare-table-wrap").innerHTML =
      `<table class="compare-table"><tr><th></th>${hotels.map((h) => `<td><img src="${h.img}" alt="${h.name}" loading="lazy"><strong>${h.name}</strong></td>`).join("")}</tr>` +
      row("Price / night", (h) => `PKR ${h.price.toLocaleString("en-PK")}`) +
      row("Location", (h) => h.location) +
      row("Facilities", (h) => h.amenities) +
      row("Reviews", (h) => h.rating) +
      `</table>`;
    compareModal.hidden = false; document.body.style.overflow = "hidden";
  });
  function closeCompare() { compareModal.hidden = true; document.body.style.overflow = ""; }
  compareModal.querySelector(".compare-close").addEventListener("click", closeCompare);
  compareModal.addEventListener("click", (e) => { if (e.target === compareModal) closeCompare(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !compareModal.hidden) closeCompare(); });

  updateActiveFilterCount();
  applyHotelFilters();
}

const carGrid = document.getElementById("car-grid");

if (carGrid) {
  const carCards = Array.from(document.querySelectorAll("[data-car-card]"));
  const pickupCity = document.getElementById("pickup-city");
  const rentDestination = document.getElementById("rent-destination");
  const rentDays = document.getElementById("rent-days");
  const passengers = document.getElementById("passengers");
  const tripType = document.getElementById("trip-type");
  const carSort = document.getElementById("car-sort");
  const carSearch = document.getElementById("car-search");
  const rentNote = document.getElementById("rent-search-note");
  const noCars = document.getElementById("no-cars");
  let activeCategory = "all";
  const compareCars = new Set();
  function carRouteText(card) {
    const typed = (card.dataset.route || "").trim();
    if (typed) return typed;
    const legacy = (card.dataset.routes || "").split("|").filter(Boolean);
    return card.dataset.routeType === "specific" && legacy.length ? legacy.join(", ") : "";
  }
  function carRouteIsAll(card) {
    const text = carRouteText(card).toLowerCase();
    return !text || text.includes("all routes") || text.includes("har jagah") || text === "everywhere";
  }
  function carRouteLabel(card) {
    return carRouteIsAll(card) ? "All Routes \u2014 goes everywhere" : carRouteText(card);
  }
  function carRouteMatches(card, pickup, destination) {
    if (carRouteIsAll(card)) return true;
    const norm = (v) => String(v || "").toLowerCase().replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();
    const from = norm(pickup), to = norm(destination);
    if (!from && !to) return true;
    return carRouteText(card).split(/[,;|\n]+/).some((seg) => {
      const text = norm(seg);
      const fi = from ? text.indexOf(from) : -1;
      const ti = to ? text.indexOf(to) : -1;
      if (from && to) return fi >= 0 && ti > fi;
      if (from) return fi === 0;
      return ti >= 0;
    });
  }
  function ensureRouteBadge(card) {
    let badge = card.querySelector("[data-car-routes]");
    if (!badge) {
      badge = document.createElement("p");
      badge.className = "car-routes";
      badge.setAttribute("data-car-routes", "");
      const type = card.querySelector(".car-type");
      if (type) type.after(badge); else card.querySelector(".car-body")?.prepend(badge);
    }
    badge.textContent = carRouteLabel(card);
    badge.classList.toggle("all-routes", carRouteIsAll(card));
  }
  carCards.forEach(ensureRouteBadge);

  function tripDays() {
    return Math.max(1, Number(rentDays?.value || 1));
  }
  function carDailyPrice(card) {
    const fromData = Number(card.dataset.price || 0);
    if (fromData) return fromData;
    const match = (card.querySelector(".car-price")?.textContent || "").replace(/,/g, "").match(/(\d+)/);
    return match ? Number(match[1]) : 0;
  }
  function updateCarTotals() {
    const days = tripDays();
    carCards.forEach((card) => {
      const totalEl = card.querySelector("[data-car-total]");
      if (!totalEl) return;
      if (days > 1) {
        totalEl.hidden = false;
        totalEl.textContent = `Estimated total for ${days} days: PKR ${(carDailyPrice(card) * days).toLocaleString("en-PK")} (driver included)`;
      } else {
        totalEl.hidden = true;
        totalEl.textContent = "";
      }
    });
  }
  function updateCarBookingLinks() {
    const city = pickupCity.value || "your city";
    const days = Math.max(tripDays(), 1);
    carCards.forEach((card) => {
      const link = card.querySelector(".car-book");
      if (!link) return;
      const lines = [
        `Hello SairKarLo, I want to book ${card.dataset.carName} with driver from ${city}.`,
      ];
      if (rentDestination.value) lines.push(`Destination: ${rentDestination.value}`);
      if (pickupCity.value && rentDestination.value) lines.push(`Route: ${pickupCity.value} \u2192 ${rentDestination.value}`);
      lines.push(`Total Days: ${days} day${days > 1 ? "s" : ""}`);
      lines.push(`Passengers: ${passengers.value}`);
      lines.push(`Trip Type: ${tripType.value}`);
      if (days > 1) lines.push(`Estimated total: PKR ${(carDailyPrice(card) * days).toLocaleString("en-PK")} (driver included)`);
      lines.push("Please confirm availability, final rate, and whether fuel, tolls, parking and driver food/stay are included.");
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    });
    updateCarTotals();
  }

  function filterCars() {
    const passengerCount = Number(passengers.value || 2);
    let visibleCount = 0;
    carCards.forEach((card) => {
      const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
      const matchesPassengers = Number(card.dataset.seats) >= passengerCount;
      const matchesRoute = carRouteMatches(card, pickupCity.value, rentDestination.value);
      const matchesSearch = fuzzyMatches(carSearch?.value || "", `${card.dataset.carName || ""} ${card.dataset.category || ""} ${card.querySelector(".car-type")?.textContent || ""}`);
      const isVisible = matchesCategory && matchesPassengers && matchesRoute && matchesSearch;
      card.classList.toggle("hidden-car", !isVisible);
      if (isVisible) visibleCount += 1;
    });
    noCars.hidden = visibleCount !== 0;
    return visibleCount;
  }
  function sortCars() {
    const mode = carSort ? carSort.value : "recommended";
    const sorted = [...carCards].sort((a, b) => {
      if (mode === "price-low") return carDailyPrice(a) - carDailyPrice(b);
      if (mode === "price-high") return carDailyPrice(b) - carDailyPrice(a);
      if (mode === "seats") return Number(b.dataset.seats) - Number(a.dataset.seats);
      return carCards.indexOf(a) - carCards.indexOf(b);
    });
    sorted.forEach((card) => carGrid.appendChild(card));
  }

  document.querySelectorAll("[data-car-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-car-filter]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      activeCategory = button.dataset.carFilter;
      filterCars();
    });
  });

  document.querySelectorAll("[data-pickup-city]").forEach((button) => {
    button.addEventListener("click", () => {
      pickupCity.value = button.dataset.pickupCity;
      document.querySelectorAll("[data-pickup-city]").forEach((item) => {
        item.classList.toggle("active", item.dataset.pickupCity === button.dataset.pickupCity);
      });
      rentNote.textContent = `Pickup city selected: ${button.dataset.pickupCity}. Cars are available from Islamabad, Rawalpindi, Gilgit and Mansehra.`;
      updateCarBookingLinks();
      document.getElementById("rent-search").scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  pickupCity.addEventListener("change", () => {
    document.querySelectorAll("[data-pickup-city]").forEach((item) => {
      item.classList.toggle("active", item.dataset.pickupCity === pickupCity.value);
    });
    updateCarBookingLinks();
    filterCars();
  });
  [rentDestination, rentDays, passengers, tripType].forEach((el) => {
    el.addEventListener("change", () => { updateCarBookingLinks(); filterCars(); });
  });
  if (carSort) carSort.addEventListener("change", sortCars);
  carSearch?.addEventListener("input", filterCars);

  document.getElementById("rent-search").addEventListener("submit", (event) => {
    event.preventDefault();
    const days = tripDays();
    updateCarBookingLinks();
    const visible = filterCars();
    const route = [pickupCity.value, rentDestination.value].filter(Boolean).join(" to ");
    rentNote.textContent = `${visible} car${visible === 1 ? "" : "s"} found${route ? ` for ${route}` : ""}, ${days} day${days > 1 ? "s" : ""}, ${passengers.value} passengers. Estimated totals are on each card — press Book on the car you like.`;
    document.querySelector(".rent-cars-section").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* Compare cars (max 3) — bar/modal appear only when selected */
  const compareBar = document.createElement("div");
  compareBar.className = "compare-bar";
  compareBar.hidden = true;
  compareBar.innerHTML = `<span class="compare-bar-text"></span><button class="btn btn-yellow compare-open" type="button">Compare Now</button><button class="compare-clear" type="button">Clear</button>`;
  document.body.appendChild(compareBar);
  const compareModal = document.createElement("div");
  compareModal.className = "compare-modal";
  compareModal.hidden = true;
  compareModal.innerHTML = `<div class="compare-card" role="dialog" aria-modal="true" aria-label="Compare cars"><button class="compare-close" type="button" aria-label="Close compare">×</button><h2>Compare Cars</h2><div class="compare-table-wrap"></div><p class="compare-note">Driver included in daily rate. Please confirm fuel, tolls, parking and driver food/stay on WhatsApp before booking.</p></div>`;
  document.body.appendChild(compareModal);

  function refreshCompareBar() {
    const names = [...compareCars].map((card) => card.dataset.carName);
    compareBar.hidden = names.length === 0;
    compareBar.querySelector(".compare-bar-text").textContent = names.length ? `Compare: ${names.join(", ")}` : "";
  }
  carCards.forEach((card) => {
    const btn = card.querySelector("[data-car-compare]");
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (compareCars.has(card)) {
        compareCars.delete(card);
        btn.textContent = "+ Compare";
        btn.setAttribute("aria-pressed", "false");
        btn.classList.remove("active");
      } else {
        if (compareCars.size >= 3) { showToast("You can compare up to 3 cars.", "error"); return; }
        compareCars.add(card);
        btn.textContent = "✓ In Compare";
        btn.setAttribute("aria-pressed", "true");
        btn.classList.add("active");
      }
      refreshCompareBar();
    });
  });
  compareBar.querySelector(".compare-clear").addEventListener("click", () => {
    compareCars.clear();
    carCards.forEach((card) => {
      const btn = card.querySelector("[data-car-compare]");
      if (btn) { btn.textContent = "+ Compare"; btn.setAttribute("aria-pressed", "false"); btn.classList.remove("active"); }
    });
    refreshCompareBar();
  });
  compareBar.querySelector(".compare-open").addEventListener("click", () => {
    const selected = [...compareCars];
    if (selected.length < 2) { showToast("Select at least 2 cars to compare.", "error"); return; }
    const days = Math.max(tripDays(), 1);
    const spec = (card, i) => card.querySelectorAll(".car-specs li strong")[i]?.textContent || "—";
    const row = (label, fn) => `<tr><th>${label}</th>${selected.map((c) => `<td>${fn(c)}</td>`).join("")}</tr>`;
    compareModal.querySelector(".compare-table-wrap").innerHTML =
      `<table class="compare-table"><tr><th></th>${selected.map((c) => `<th><img src="${c.querySelector("img")?.src || ""}" alt="${c.dataset.carName}">${c.dataset.carName}</th>`).join("")}</tr>` +
      row("Price / day", (c) => `PKR ${carDailyPrice(c).toLocaleString("en-PK")}`) +
      (days > 1 ? row(`Estimated total (${days} days)`, (c) => `PKR ${(carDailyPrice(c) * days).toLocaleString("en-PK")}`) : "") +
      row("Seats", (c) => spec(c, 0)) +
      row("Bags", (c) => spec(c, 1)) +
      row("AC", (c) => spec(c, 2)) +
      row("Transmission", (c) => spec(c, 3)) +
      row("Best for", (c) => c.querySelector(".car-ideal")?.textContent.replace(/^Ideal for:\s*/, "") || "—") +
      `</table>`;
    compareModal.hidden = false;
    document.body.style.overflow = "hidden";
  });
  function closeCarCompare() { compareModal.hidden = true; document.body.style.overflow = ""; }
  compareModal.querySelector(".compare-close").addEventListener("click", closeCarCompare);
  compareModal.addEventListener("click", (e) => { if (e.target === compareModal) closeCarCompare(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !compareModal.hidden) closeCarCompare(); });

  document.addEventListener("sairkarlo:cars-synced", () => { carCards.forEach(ensureRouteBadge); updateCarBookingLinks(); filterCars(); });
  updateCarBookingLinks();
  filterCars();
}


// Homepage sample itinerary tabs
(() => {
  const tabs = [...document.querySelectorAll("[data-itinerary-tab]")];
  const panels = [...document.querySelectorAll("[data-itinerary-panel]")];
  if (!tabs.length || !panels.length) return;
  const activate = (tab, focus = false) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      item.classList.toggle("active", selected);
    });
    panels.forEach((panel) => { panel.hidden = panel.dataset.itineraryPanel !== tab.dataset.itineraryTab; });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(tab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      activate(tabs[next], true);
    });
  });
  activate(tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0]);
})();

const budgetForm = document.getElementById("budget-form");

if (budgetForm) {
  const budgetData = {
    hunza: {
      name: "Hunza Valley",
      // Hotel/car rates derive from actual listings on load (see below);
      // these are only pre-API fallbacks mirroring listing rates.
      hotel: { budget: 9800, standard: 12500, luxury: 18500 },
      hotelSource: { budget: "cheapest Hunza listing", standard: "median Hunza listing", luxury: "priciest Hunza listing" },
      transport: { private: 12000, coaster: 28000, bus: 12000 },
      transportSource: { private: "matching car listing", coaster: "matching coaster listing", bus: "estimated bus fare" },
      roundTripKm: 1200,
      food: { simple: 1500, standard: 2500, premium: 4000 },
      activitiesPerPersonDay: 1500,
    },
    skardu: {
      name: "Skardu",
      hotel: { budget: 9500, standard: 11500, luxury: 16999 },
      hotelSource: { budget: "cheapest Skardu listing", standard: "median Skardu listing", luxury: "priciest Skardu listing" },
      transport: { private: 12000, coaster: 28000, bus: 15000 },
      transportSource: { private: "matching car listing", coaster: "matching coaster listing", bus: "estimated bus fare" },
      roundTripKm: 1300,
      food: { simple: 1700, standard: 2800, premium: 4500 },
      activitiesPerPersonDay: 1800,
    },
    naran: {
      name: "Naran Kaghan",
      hotel: { budget: 8500, standard: 10500, luxury: 11500 },
      hotelSource: { budget: "cheapest Naran listing", standard: "median Naran listing", luxury: "priciest Naran listing" },
      transport: { private: 10000, coaster: 20000, bus: 8000 },
      transportSource: { private: "matching car listing", coaster: "matching coaster listing", bus: "estimated bus fare" },
      roundTripKm: 540,
      food: { simple: 1300, standard: 2200, premium: 3500 },
      activitiesPerPersonDay: 1200,
    },
  };

  window.__sairkarloBudgetData = budgetData;
  let selectedDestination = "";
  let selectedHotelTier = "";
  let selectedTransport = "";
  let selectedFoodStyle = "";
  // Food rates: Admin > Budget Rates overrides these fallbacks on load.
  const foodRates = { simple: 1500, standard: 2500, premium: 4000 };
  const foodStyleNames = { simple: "Simple (Dhaba)", standard: "Standard (Restaurant)", premium: "Premium" };
  // Per-destination food rates (Admin > Budget Rates); global foodRates are
  // only the default for a destination without its own rates yet.
  function currentFoodRates() {
    const entry = budgetData[selectedDestination];
    return entry && entry.food ? entry.food : foodRates;
  }
  let fallbackRates = null;
  let latestEstimate = null;
  let wizardStep = 1;
  let selectedGroupType = "";
  let selectedTripStyle = "";
  const selectedInterests = new Set();
  let itinerarySignature = "";
  let resultsRevealed = false;

  const daysInput = document.getElementById("budget-days");
  const travelersInput = document.getElementById("budget-travelers");
  const message = document.getElementById("budget-message");
  const money = (value) => `PKR ${Math.round(value).toLocaleString("en-PK")}`;


  const plannerValue = (id) => document.getElementById(id)?.value?.trim() || "";
  const categoryIncluded = (key) => document.querySelector(`[data-category-toggle="${key}"]`)?.checked !== false;
  const roadWords = { open: "Road Open", closed: "Road Closed", seasonal: "Seasonal — Check Before Travel", unknown: "Road Status" };
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function plannerState(days, travelers) {
    return {
      startingCity: plannerValue("starting-city"),
      departureDate: plannerValue("departure-date"),
      returnDate: plannerValue("return-date"),
      flexibleDates: document.getElementById("flexible-dates")?.checked || false,
      adults: Math.max(1, Number(document.getElementById("adults-count")?.value || travelers)),
      children: Math.max(0, Number(document.getElementById("children-count")?.value || 0)),
      roomsInput: Number(document.getElementById("rooms-count")?.value || 0),
      groupType: selectedGroupType,
      specialRequirements: plannerValue("special-requirements"),
      tripStyle: selectedTripStyle,
      interests: [...selectedInterests],
      totalBudget: Number(document.getElementById("total-budget-input")?.value || 0),
      perPersonBudget: Number(document.getElementById("per-person-budget-input")?.value || 0),
      days, travelers,
    };
  }
  function renderTripSummary(state) {
    const list = document.getElementById("trip-summary-list");
    if (!list) return;
    const data = budgetData[selectedDestination];
    if (!data) {
      list.innerHTML = "<li>Select a destination to start your plan.</li>";
    } else {
      const rows = [
        state.startingCity ? `From ${state.startingCity} to ${data.name}` : data.name,
        `${state.days} days • ${state.travelers} travelers${state.groupType ? ` • ${state.groupType}` : ""}`,
        state.departureDate ? `${state.departureDate}${state.returnDate ? ` → ${state.returnDate}` : ""}${state.flexibleDates ? " (flexible)" : ""}` : (state.flexibleDates ? "Flexible dates" : ""),
        selectedHotelTier ? `Hotel: ${selectedHotelTier}` : "",
        selectedFoodStyle ? `Food: ${foodStyleNames[selectedFoodStyle]} — ${money(currentFoodRates()[selectedFoodStyle])} / person / day` : "",
        selectedTransport ? `Transport: ${selectedTransport === "owncar" ? "Own Car" : selectedTransport}` : "",
        state.interests.length ? `Interests: ${state.interests.join(", ")}` : "",
      ].filter(Boolean);
      list.innerHTML = rows.map((row) => `<li>${escapeHtml(row)}</li>`).join("");
    }
    const dest = destinationData[selectedDestination];
    const icon = document.getElementById("planner-road-icon");
    if (icon) icon.innerHTML = trafficLightMarkup(dest?.roadStatus || "unknown");
    setText("planner-road-title", dest ? `${dest.roadTitle}: ${roadWords[dest.roadStatus] || "Road Status"}` : "Road status");
    const updated = dest ? formatUpdatedDate(dest.roadUpdatedAt) : "";
    setText("planner-road-updated", dest
      ? (updated ? `Road updated: ${updated} • Confirm on WhatsApp before travel` : "Confirm on WhatsApp before travel — mountain weather can change roads quickly.")
      : "Select a destination to see its road status with your budget.");
  }
  function scenarioEstimate(tier, transport, days, travelers, rooms, foodStyle = "standard") {
    const data = budgetData[selectedDestination];
    if (!data) return null;
    const nights = Math.max(1, days - 1);
    const hotelCost = categoryIncluded("hotel") ? data.hotel[tier] * nights * rooms : 0;
    const transportCost = categoryIncluded("transport") ? (transport === "bus" ? data.transport.bus * travelers : data.transport[transport] * days) : 0; // car listing pricePerDay x days
    const foodCost = categoryIncluded("food") ? currentFoodRates()[foodStyle] * travelers * days : 0;
    const activitiesCost = categoryIncluded("activities") ? data.activitiesPerPersonDay * travelers * days : 0;
    const total = hotelCost + transportCost + foodCost + activitiesCost;
    return { tier, transport, foodStyle, hotelCost, transportCost, foodCost, activitiesCost, total, perPerson: total / travelers };
  }
  function renderScenarios(days, travelers, rooms) {
    const grid = document.getElementById("scenario-grid");
    if (!grid) return;
    const data = budgetData[selectedDestination];
    if (!data) {
      grid.innerHTML = '<p class="planner-empty">Select a destination first — Budget, Standard and Premium plans will appear here.</p>';
      return;
    }
    const scenarios = [
      { key: "budget", title: "Budget", tier: "budget", transport: "bus", foodStyle: "simple", includes: "Budget hotel, bus travel, simple food and main sightseeing. Best for saving money." },
      { key: "standard", title: "Standard", tier: "standard", transport: "coaster", foodStyle: "standard", includes: "Comfortable hotel, coaster / van, regular food and popular activities. Best balance." },
      { key: "premium", title: "Premium", tier: "luxury", transport: "private", foodStyle: "premium", includes: "Luxury stay, private car with driver, relaxed food and activities. Best comfort." },
    ];
    grid.innerHTML = scenarios.map((sc) => {
      const e = scenarioEstimate(sc.tier, sc.transport, days, travelers, rooms, sc.foodStyle);
      const active = selectedHotelTier === sc.tier && selectedTransport === sc.transport;
      return `<article class="scenario-card${active ? " active" : ""}">
        <span class="scenario-tag">${sc.title}${sc.key === "standard" ? " • Recommended" : ""}</span>
        <strong class="scenario-total">${money(e.total)}</strong>
        <small>${money(e.perPerson)} per person • ${days} days • ${travelers} travelers</small>
        <ul>
          <li><span>Hotel (${sc.tier})</span><strong>${money(e.hotelCost)}</strong></li>
          <li><span>Transport (${sc.transport === "bus" ? "Bus" : sc.transport === "coaster" ? "Coaster / Van" : "Private Car"})</span><strong>${money(e.transportCost)}</strong></li>
          <li><span>Food (${sc.foodStyle})</span><strong>${money(e.foodCost)}</strong></li>
          <li><span>Activities</span><strong>${money(e.activitiesCost)}</strong></li>
        </ul>
        <p>${sc.includes}</p>
        <p class="scenario-estimated">Estimated rates — confirm final price on WhatsApp.</p>
        <button type="button" data-apply-scenario="${sc.key}" data-scenario-tier="${sc.tier}" data-scenario-transport="${sc.transport}" data-scenario-food="${sc.foodStyle}">${active ? "Selected Plan" : `Select ${sc.title} Plan`}</button>
      </article>`;
    }).join("");
    grid.querySelectorAll("[data-apply-scenario]").forEach((button) => {
      button.addEventListener("click", () => {
        selectedHotelTier = button.dataset.scenarioTier;
        selectedTransport = button.dataset.scenarioTransport;
        selectedFoodStyle = button.dataset.scenarioFood || selectedFoodStyle;
        document.querySelectorAll("[data-food-style]").forEach((item) => item.classList.toggle("active", item.dataset.foodStyle === selectedFoodStyle));
        selectedTripStyle = button.dataset.applyScenario === "premium" ? "premium" : button.dataset.applyScenario;
        document.querySelectorAll("[data-hotel-tier]").forEach((item) => item.classList.toggle("active", item.dataset.hotelTier === selectedHotelTier));
        document.querySelectorAll("[data-transport]").forEach((item) => item.classList.toggle("active", item.dataset.transport === selectedTransport));
        document.querySelectorAll("[data-trip-style]").forEach((item) => item.classList.toggle("active", item.dataset.tripStyle === selectedTripStyle));
        const panel = document.getElementById("own-car-panel");
        if (panel) panel.hidden = selectedTransport !== "owncar";
        calculateBudget();
        document.querySelector(".budget-result-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }
  function itineraryPlan(days) {
    const dest = destinationData[selectedDestination];
    const data = budgetData[selectedDestination];
    if (!dest || !data) return [];
    const places = dest.places.map((place) => place[0]);
    const plan = [];
    for (let day = 1; day <= days; day += 1) {
      const a = places[(day - 1) % places.length];
      const b = places[day % places.length];
      const c = places[(day + 1) % places.length];
      let title, slots;
      if (day === 1) {
        title = `Arrive in ${dest.shortName}`;
        slots = [`Travel to ${dest.shortName} and check in to your hotel`, `Easy walk and rest near your stay`, `Dinner and early sleep — mountain roads need a fresh start`];
      } else if (day === days && days > 1) {
        title = `Return journey`;
        slots = [`Breakfast and check the road status before leaving`, `Last views and souvenir stop in ${dest.shortName}`, `Drive back — avoid mountain roads after dark`];
      } else {
        title = `Explore ${a}`;
        slots = [`Visit ${a} in the morning light`, `Continue to ${b} and enjoy local food`, `Sunset views near ${c}, then dinner`];
      }
      plan.push({ day, title, slots });
    }
    return plan;
  }
  function renderItinerary(days, force = false) {
    const list = document.getElementById("itinerary-list");
    if (!list) return;
    const signature = `${selectedDestination}:${days}`;
    if (!selectedDestination) {
      itinerarySignature = "";
      list.innerHTML = '<p class="planner-empty">Select a destination and days — your day-by-day itinerary will appear here.</p>';
      return;
    }
    if (!force && signature === itinerarySignature && list.querySelector(".itinerary-day")) {
      updateItineraryCosts(days);
      return;
    }
    itinerarySignature = signature;
    const labels = ["Morning", "Afternoon", "Evening"];
    list.innerHTML = itineraryPlan(days).map((item) => `
      <article class="itinerary-day" data-itinerary-day="${item.day}">
        <div class="itinerary-day-head"><span class="itinerary-day-num">Day ${item.day}</span><h3>${escapeHtml(item.title)}</h3><strong data-day-cost></strong></div>
        <div class="itinerary-slots">
          ${item.slots.map((slot, i) => `<div class="itinerary-slot"><span>${labels[i]}</span><input type="text" value="${escapeHtml(slot)}" aria-label="Day ${item.day} ${labels[i]} activity"><button type="button" data-delete-activity aria-label="Delete this activity">×</button></div>`).join("")}
        </div>
        <button type="button" class="itinerary-add" data-add-activity>+ Add activity</button>
      </article>`).join("");
    bindItineraryButtons();
    updateItineraryCosts(days);
  }
  function updateItineraryCosts(days) {
    const daily = latestEstimate ? latestEstimate.total / Math.max(1, days) : 0;
    document.querySelectorAll("[data-day-cost]").forEach((el) => {
      el.textContent = daily ? `Est. ${money(daily)} / day` : "Est. cost after options";
    });
  }
  function bindItineraryButtons() {
    document.querySelectorAll("[data-delete-activity]").forEach((button) => {
      button.onclick = () => button.closest(".itinerary-slot")?.remove();
    });
    document.querySelectorAll("[data-add-activity]").forEach((button) => {
      button.onclick = () => {
        const slots = button.closest(".itinerary-day")?.querySelector(".itinerary-slots");
        if (!slots) return;
        const row = document.createElement("div");
        row.className = "itinerary-slot";
        row.innerHTML = '<span>Extra</span><input type="text" placeholder="Write your activity" aria-label="Extra activity"><button type="button" data-delete-activity aria-label="Delete this activity">×</button>';
        slots.appendChild(row);
        bindItineraryButtons();
        row.querySelector("input")?.focus();
      };
    });
  }
  function itineraryText() {
    return [...document.querySelectorAll(".itinerary-day")].map((dayEl) => {
      const title = dayEl.querySelector("h3")?.textContent || "";
      const acts = [...dayEl.querySelectorAll(".itinerary-slot")].map((slot) =>
        `${slot.querySelector("span")?.textContent}: ${slot.querySelector("input")?.value || ""}`).filter((line) => line.split(": ")[1]);
      return `${title}\n${acts.join("\n")}`;
    }).join("\n\n");
  }
  function renderBudgetFit(state) {
    const el = document.getElementById("budget-fit");
    if (!el) return;
    if (!latestEstimate) {
      el.textContent = (state.totalBudget || state.perPersonBudget)
        ? "Select destination, hotel tier and transport to see how your plan fits your budget."
        : "Add a total or per-person budget to see how your plan fits.";
      return;
    }
    const parts = [];
    if (state.totalBudget) {
      const diff = state.totalBudget - latestEstimate.total;
      parts.push(diff >= 0
        ? `Within your total budget — ${money(diff)} remaining (${Math.round(latestEstimate.total / state.totalBudget * 100)}% used).`
        : `Over your total budget by ${money(-diff)} (${Math.round(latestEstimate.total / state.totalBudget * 100)}% used). Try the Budget plan below.`);
    }
    if (state.perPersonBudget) {
      const diff = state.perPersonBudget - latestEstimate.perPerson;
      parts.push(diff >= 0 ? `Per person is ${money(diff)} under your limit.` : `Per person is ${money(-diff)} over your limit.`);
    }
    el.textContent = parts.length ? parts.join(" ") : "Add a total or per-person budget to see how your plan fits.";
  }
  function showWizardStep(step) {
    wizardStep = Math.min(5, Math.max(1, step));
    document.querySelectorAll("[data-wizard-step]").forEach((panel) => {
      const isCurrent = Number(panel.dataset.wizardStep) === wizardStep;
      panel.hidden = !isCurrent;
      panel.classList.toggle("active", isCurrent);
    });
    document.querySelectorAll("[data-wizard-go]").forEach((button) => {
      const n = Number(button.dataset.wizardGo);
      button.classList.toggle("active", n === wizardStep);
      button.classList.toggle("done", n < wizardStep);
      button.setAttribute("aria-current", n === wizardStep ? "step" : "false");
    });
    const fill = document.getElementById("wizard-bar-fill");
    if (fill) fill.style.width = `${wizardStep * 20}%`;
    const back = document.getElementById("wizard-back");
    const next = document.getElementById("wizard-next");
    const calc = document.getElementById("wizard-calculate");
    if (back) back.disabled = wizardStep === 1;
    if (next) next.hidden = wizardStep === 5;
    if (calc) calc.hidden = wizardStep !== 5;
  }
  function wizardStepValid(step) {
    if (step === 1 && !selectedDestination) return "Please select a destination first — Hunza, Skardu or Naran Kaghan.";
    if (step === 3 && !selectedHotelTier) return "Please choose a trip style or hotel tier to continue.";
    if (step === 3 && !selectedFoodStyle) return "Please choose a food style — Simple, Standard or Premium.";
    if (step === 5 && !selectedTransport) return "Please select transport to finish your plan.";
    return "";
  }

  function updateRateLabels() {
    const data = budgetData[selectedDestination];
    document.querySelectorAll("[data-rate-label]").forEach((label) => {
      const tier = label.dataset.rateLabel;
      label.textContent = data ? `${money(data.hotel[tier])} / night • ${data.hotelSource?.[tier] || "hotel listing"}` : "Select destination first";
    });
    document.querySelectorAll("[data-transport-label]").forEach((label) => {
      const kind = label.dataset.transportLabel;
      const rate = data?.transport[kind];
      label.textContent = !data ? "Select destination first" : rate ? (kind === "bus" ? `${money(rate)} / person • estimated bus fare` : `${money(rate)} / day • ${data.transportSource?.[kind] || "car listing"}`) : "Not available";
    });
    document.querySelectorAll("[data-food-label]").forEach((label) => {
      label.textContent = `${money(currentFoodRates()[label.dataset.foodLabel])} / person / day`;
    });
    updateOwnCarNote();
  }

  function setBreakdown(key, cost, total) {
    const percent = total ? Math.round((cost / total) * 100) : 0;
    document.getElementById(`${key}-cost`).textContent = money(cost);
    document.getElementById(`${key}-percent`).textContent = `${percent}%`;
    document.getElementById(`${key}-bar`).style.width = `${percent}%`;
    document.getElementById(`${key}-bar-cost`).textContent = money(cost);
  }


  const pieColors = { hotel: "#047857", transport: "#f5b301", food: "#0f2a43", activities: "#14b8a6" };
  const pieLabels = { hotel: "Hotel", transport: "Transport", food: "Food", activities: "Activities" };
  function renderPie(costs, total) {
    const svg = document.getElementById("expense-pie");
    const legend = document.getElementById("pie-legend");
    const empty = document.getElementById("pie-empty");
    if (!svg || !legend) return;
    const keys = ["hotel", "transport", "food", "activities"];
    if (!total) {
      svg.innerHTML = '<circle cx="100" cy="100" r="86" fill="#e2e8f0"></circle><circle cx="100" cy="100" r="48" fill="#ffffff"></circle><text x="100" y="97" text-anchor="middle" font-size="13" font-weight="700" fill="#64748b">No data</text><text x="100" y="114" text-anchor="middle" font-size="11" fill="#64748b">yet</text>';
      legend.innerHTML = keys.map((k) => `<li><i class="dot ${k}"></i><span>${pieLabels[k]}</span><strong>—</strong></li>`).join("");
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    let angle = -90;
    const cx = 100, cy = 100, r = 88, inner = 50;
    const point = (a, rad) => [cx + rad * Math.cos(a * Math.PI / 180), cy + rad * Math.sin(a * Math.PI / 180)];
    let paths = "";
    keys.forEach((k) => {
      const share = costs[k] / total;
      if (share <= 0) return;
      const sweep = share * 360;
      const a0 = angle, a1 = angle + sweep;
      const large = sweep > 180 ? 1 : 0;
      const [x0, y0] = point(a0, r), [x1, y1] = point(a1, r), [x2, y2] = point(a1, inner), [x3, y3] = point(a0, inner);
      paths += share >= 0.999
        ? `<circle cx="100" cy="100" r="88" fill="${pieColors[k]}"></circle>`
        : `<path d="M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)} A ${inner} ${inner} 0 ${large} 0 ${x3.toFixed(2)} ${y3.toFixed(2)} Z" fill="${pieColors[k]}"><title>${pieLabels[k]}: ${money(costs[k])} (${Math.round(share * 100)}%)</title></path>`;
      angle = a1;
    });
    svg.innerHTML = paths + `<circle cx="100" cy="100" r="47" fill="#ffffff"></circle><text x="100" y="94" text-anchor="middle" font-size="11" font-weight="600" fill="#64748b">TOTAL</text><text x="100" y="113" text-anchor="middle" font-size="15" font-weight="800" fill="#065f46">${money(total).replace("PKR ", "Rs ")}</text>`;
    legend.innerHTML = keys.map((k) => `<li><i class="dot ${k}"></i><span>${pieLabels[k]}</span><strong>${money(costs[k])} · ${Math.round(costs[k] / total * 100)}%</strong></li>`).join("");
  }
  function updateGroup(e) {
    if (!e) {
      ["group-total","group-per-person"].forEach((id)=>setText(id,"Select options"));
      ["group-rooms","group-hotel-split","group-transport-split","group-per-day"].forEach((id)=>setText(id,"—"));
      setText("group-note","Select your trip options — group and per-person costs will appear here.");
      renderPie({},0);
      return;
    }
    setText("group-total", money(e.total));
    setText("group-per-person", money(e.perPerson));
    setText("group-rooms", `${e.rooms} room${e.rooms>1?"s":""} (${e.nights} nights)`);
    setText("group-hotel-split", money(e.hotelCost/e.travelers));
    setText("group-transport-split", money(e.transportCost/e.travelers));
    setText("group-per-day", money(e.perPerson/e.days));
    setText("group-note", `${e.travelers} traveler${e.travelers>1?"s":""} sharing ${e.rooms} room${e.rooms>1?"s":""} — hotel and transport split equally, food and activities are per person.`);
    renderPie({hotel:e.hotelCost,transport:e.transportCost,food:e.foodCost,activities:e.activitiesCost}, e.total);
  }

  function ownCarFuel() {
    const data = budgetData[selectedDestination];
    const fuelType = document.getElementById("fuel-type")?.value || "";
    const fuelPrice = Number(document.getElementById("fuel-price")?.value || 0);
    const average = Number(document.getElementById("car-average")?.value || 0);
    if (!data || !fuelType || fuelPrice <= 0 || average <= 0) return null;
    const litres = data.roundTripKm / average;
    return { fuelType, fuelPrice, average, litres, cost: litres * fuelPrice, km: data.roundTripKm };
  }

  function updateOwnCarNote() {
    const note = document.getElementById("own-car-note");
    if (!note) return;
    const fuel = ownCarFuel();
    const data = budgetData[selectedDestination];
    note.textContent = fuel
      ? `${fuel.km} km round trip / ${fuel.average} km per litre = ${fuel.litres.toFixed(1)} litres ${fuel.fuelType} x ${money(fuel.fuelPrice)} = ${money(fuel.cost)}`
      : data
        ? `Round trip distance estimate: ${data.roundTripKm} km. Select fuel type and write fuel price and car average.`
        : "Select destination, fuel type, and write fuel price and car average. Fuel cost will calculate automatically.";
  }


  function updateBudgetGuidance() {
    const mark = (id, done) => document.getElementById(id)?.classList.toggle("done", Boolean(done));
    mark("guide-destination", selectedDestination);
    mark("guide-style", selectedHotelTier);
    mark("guide-transport", selectedTransport);
  }
  function revealBudgetResults(scroll = true) {
    resultsRevealed = true;
    const guidance = document.getElementById("budget-guidance");
    const results = document.getElementById("budget-results");
    if (guidance) guidance.hidden = true;
    [results, document.getElementById("planner-results-extra"), document.getElementById("budget-tips"), document.getElementById("splitter-section")].forEach((el) => {
      if (!el) return;
      el.hidden = false;
      el.classList.remove("results-reveal");
      void el.offsetWidth;
      el.classList.add("results-reveal");
    });
    const stickyBtn = document.getElementById("sticky-calculate");
    if (stickyBtn) stickyBtn.hidden = true;
    setText("sticky-label", "Total Estimated Cost");
    if (scroll) document.querySelector(".budget-result-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function missingBudgetStep() {
    if (!selectedDestination) return { step: 1, text: "Please select a destination first — Hunza, Skardu or Naran Kaghan." };
    if (!selectedHotelTier) return { step: 3, text: "Please choose a trip style or hotel tier, then press Calculate." };
    if (!selectedFoodStyle) return { step: 3, text: "Please choose a food style — Simple, Standard or Premium — then press Calculate." };
    if (!selectedTransport) return { step: 5, text: "Please select transport, then press Calculate." };
    if (selectedTransport === "owncar" && !ownCarFuel()) return { step: 5, text: "Please select fuel type and write fuel price and car average for Own Car." };
    return null;
  }

  function calculateBudget(showMessage = false) {
    updateBudgetGuidance();
    const budgetHotelLink = document.getElementById("budget-book-hotel");
    const budgetCarLink = document.getElementById("budget-book-car");
    if (budgetHotelLink) budgetHotelLink.href = selectedDestination ? `hotels.html?destination=${selectedDestination}` : "hotels.html";
    if (budgetCarLink) budgetCarLink.href = selectedDestination ? `rent-a-car.html?destination=${selectedDestination}` : "rent-a-car.html";
    const days = Math.max(1, Number(daysInput.value || 1));
    const travelers = Math.max(1, Number(travelersInput.value || 1));
    const data = budgetData[selectedDestination];

    if (!data || !selectedHotelTier || !selectedTransport || !selectedFoodStyle) {
      latestEstimate = null;
      document.getElementById("breakdown-subtitle").textContent = "Select destination, hotel tier and transport";
      document.getElementById("destination-pill").textContent = data ? data.name : "Select destination";
      ["hotel", "transport", "food", "activities"].forEach((key) => {
        setBreakdown(key, 0, 0);
        document.getElementById(`${key}-cost`).textContent = "—";
        document.getElementById(`${key}-bar-cost`).textContent = "—";
      });
      document.getElementById("total-cost").textContent = "Select options";
      document.getElementById("per-person-cost").textContent = "Select options";
      setText("sticky-total-cost", resultsRevealed ? "Select options" : "Complete the steps");
      setText("sticky-per-person-cost", "—");
      document.getElementById("per-person-detail").textContent = "Select options";
      updateGroup(null);
      const partialState = plannerState(days, travelers);
      renderTripSummary(partialState);
      renderScenarios(days, travelers, partialState.roomsInput > 0 ? partialState.roomsInput : Math.ceil(travelers / 2));
      renderItinerary(days);
      renderBudgetFit(partialState);
      if (showMessage) message.textContent = "Please select a destination, hotel tier and transport first.";
      return;
    }

    const nights = Math.max(1, days - 1);
    const state = plannerState(days, travelers);
    const rooms = state.roomsInput > 0 ? Math.min(25, state.roomsInput) : Math.ceil(travelers / 2);
    const hotelRate = data.hotel[selectedHotelTier];
    const fuel = selectedTransport === "owncar" ? ownCarFuel() : null;
    if (selectedTransport === "owncar" && !fuel) {
      latestEstimate = null;
      updateGroup(null);
      renderTripSummary(state);
      renderScenarios(days, travelers, rooms);
      renderItinerary(days);
      renderBudgetFit(state);
      updateOwnCarNote();
      setText("sticky-total-cost", resultsRevealed ? "Select fuel details" : "Add fuel details");
      setText("sticky-per-person-cost", "—");
      if (showMessage) message.textContent = "Please select fuel type and write fuel price and car average for Own Car.";
      return;
    }
    const transportRate = data.transport[selectedTransport];
    const hotelCost = categoryIncluded("hotel") ? hotelRate * nights * rooms : 0;
    const transportCost = categoryIncluded("transport") ? (selectedTransport === "owncar" ? fuel.cost : selectedTransport === "bus" ? transportRate * travelers : transportRate * days) : 0; // car listing pricePerDay x days
    const foodRate = currentFoodRates()[selectedFoodStyle];
    const foodCost = categoryIncluded("food") ? foodRate * travelers * days : 0;
    const activitiesCost = categoryIncluded("activities") ? data.activitiesPerPersonDay * travelers * days : 0;
    const total = hotelCost + transportCost + foodCost + activitiesCost;
    const perPerson = total / travelers;

    latestEstimate = {
      destination: data.name,
      days,
      nights,
      travelers,
      rooms,
      hotelTier: selectedHotelTier,
      transport: selectedTransport,
      transportLabel: selectedTransport === "owncar" ? `Own Car (${fuel.fuelType})` : selectedTransport === "private" ? "Private Car" : selectedTransport === "coaster" ? "Coaster / Van" : "Bus",
      hotelRate,
      hotelSource: data.hotelSource?.[selectedHotelTier] || "hotel listing",
      transportRatePerDay: selectedTransport === "owncar" || selectedTransport === "bus" ? null : transportRate,
      transportSource: selectedTransport === "owncar" ? "own car fuel" : data.transportSource?.[selectedTransport] || "car listing",
      foodStyle: selectedFoodStyle,
      foodRatePerPersonDay: foodRate,
      hotelCost,
      transportCost,
      foodCost,
      activitiesCost,
      total,
      perPerson,
      startingCity: state.startingCity,
      departureDate: state.departureDate,
      returnDate: state.returnDate,
      flexibleDates: state.flexibleDates,
      adults: state.adults,
      children: state.children,
      groupType: state.groupType,
      tripStyle: state.tripStyle,
      interests: state.interests,
      specialRequirements: state.specialRequirements,
    };

    document.getElementById("destination-pill").textContent = data.name;
    document.getElementById("breakdown-subtitle").textContent = `For ${days} days • ${travelers} travelers • ${data.name}`;
    document.getElementById("hotel-detail").textContent = `${nights} nights × ${money(hotelRate)} • ${rooms} room${rooms > 1 ? "s" : ""} • ${selectedHotelTier} (${data.hotelSource?.[selectedHotelTier] || "hotel listing"})`;
    document.getElementById("transport-detail").textContent = selectedTransport === "owncar" ? `Own Car • ${fuel.fuelType} • ${fuel.litres.toFixed(1)} litres • ${fuel.km} km round trip` : selectedTransport === "bus" ? `Bus • ${money(transportRate)} per person • estimated fare` : `${selectedTransport === "private" ? "Private Car" : "Coaster / Van"} • ${money(transportRate)} / day × ${days} days • ${data.transportSource?.[selectedTransport] || "car listing"}`;
    const foodDetail = document.getElementById("food-detail");
    if (foodDetail) foodDetail.textContent = `${foodStyleNames[selectedFoodStyle]} • ${money(foodRate)} × ${travelers} travelers × ${days} days`;
    setBreakdown("hotel", hotelCost, total);
    setBreakdown("transport", transportCost, total);
    setBreakdown("food", foodCost, total);
    setBreakdown("activities", activitiesCost, total);
    document.getElementById("total-cost").textContent = money(total);
    document.getElementById("per-person-cost").textContent = money(perPerson);
    setText("sticky-total-cost", money(total));
    setText("sticky-per-person-cost", money(perPerson));
    document.getElementById("per-person-detail").textContent = `${travelers} travelers • ${days} days`;
    updateGroup(latestEstimate);
    renderTripSummary(state);
    renderScenarios(days, travelers, rooms);
    renderItinerary(days);
    renderBudgetFit(state);
    message.textContent = resultsRevealed ? "Your budget is ready — it updates automatically if you change any option. Please confirm exact hotel and car availability on WhatsApp." : "All set — press Calculate Budget to see your trip budget, comparison and itinerary.";
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-budget-destination]");
    if (!button || !budgetForm.contains(button)) return;
    selectedDestination = button.dataset.budgetDestination;
    document.querySelectorAll("[data-budget-destination]").forEach((item) => item.classList.toggle("active", item === button));
    updateRateLabels();
    calculateBudget();
  });

  document.querySelectorAll("[data-hotel-tier]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedHotelTier = button.dataset.hotelTier;
      document.querySelectorAll("[data-hotel-tier]").forEach((item) => item.classList.toggle("active", item === button));
      calculateBudget();
    });
  });

  document.querySelectorAll("[data-food-style]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedFoodStyle = button.dataset.foodStyle;
      document.querySelectorAll("[data-food-style]").forEach((item) => item.classList.toggle("active", item === button));
      calculateBudget();
    });
  });

  document.querySelectorAll("[data-transport]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.disabled) return;
      selectedTransport = button.dataset.transport;
      document.querySelectorAll("[data-transport]").forEach((item) => item.classList.toggle("active", item === button));
      const panel = document.getElementById("own-car-panel");
      if (panel) panel.hidden = selectedTransport !== "owncar";
      updateOwnCarNote();
      calculateBudget();
    });
  });

  document.querySelectorAll("[data-stepper]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = button.dataset.stepper === "days" ? daysInput : travelersInput;
      const next = Number(input.value || 1) + Number(button.dataset.change);
      input.value = Math.min(Number(input.max), Math.max(Number(input.min), next));
      calculateBudget();
    });
  });

  [daysInput, travelersInput].forEach((input) => input.addEventListener("input", () => calculateBudget()));
  ["fuel-type", "fuel-price", "car-average"].forEach((id) => {
    const field = document.getElementById(id);
    if (field) field.addEventListener("input", () => { updateOwnCarNote(); calculateBudget(); });
    if (field) field.addEventListener("change", () => { updateOwnCarNote(); calculateBudget(); });
  });

  document.querySelectorAll("[data-wizard-go]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = Number(button.dataset.wizardGo);
      if (target > wizardStep) {
        for (let step = wizardStep; step < target; step += 1) {
          const problem = wizardStepValid(step);
          if (problem) { message.textContent = problem; showWizardStep(step); return; }
        }
      }
      showWizardStep(target);
    });
  });
  document.getElementById("wizard-next")?.addEventListener("click", () => {
    const problem = wizardStepValid(wizardStep);
    if (problem) { message.textContent = problem; return; }
    showWizardStep(wizardStep + 1);
  });
  document.getElementById("wizard-back")?.addEventListener("click", () => showWizardStep(wizardStep - 1));
  document.querySelectorAll("[data-group-type]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedGroupType = selectedGroupType === button.dataset.groupType ? "" : button.dataset.groupType;
      document.querySelectorAll("[data-group-type]").forEach((item) => item.classList.toggle("active", item.dataset.groupType === selectedGroupType));
      if (selectedGroupType === "Solo") {
        travelersInput.value = 1;
        const adults = document.getElementById("adults-count"); if (adults) adults.value = 1;
        const children = document.getElementById("children-count"); if (children) children.value = 0;
      }
      calculateBudget();
    });
  });
  document.querySelectorAll("[data-trip-style]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedTripStyle = button.dataset.tripStyle;
      document.querySelectorAll("[data-trip-style]").forEach((item) => item.classList.toggle("active", item === button));
      selectedHotelTier = selectedTripStyle === "premium" || selectedTripStyle === "luxury" ? "luxury" : selectedTripStyle;
      document.querySelectorAll("[data-hotel-tier]").forEach((item) => item.classList.toggle("active", item.dataset.hotelTier === selectedHotelTier));
      calculateBudget();
    });
  });
  document.querySelectorAll("[data-interest]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.interest;
      if (selectedInterests.has(value)) selectedInterests.delete(value); else selectedInterests.add(value);
      button.classList.toggle("active", selectedInterests.has(value));
      calculateBudget();
    });
  });
  ["starting-city", "departure-date", "return-date", "flexible-dates", "special-requirements",
   "total-budget-input", "per-person-budget-input", "rooms-count"].forEach((id) => {
    const field = document.getElementById(id);
    if (!field) return;
    field.addEventListener("input", () => {
      if (id === "departure-date" || id === "return-date") {
        const dep = plannerValue("departure-date");
        const ret = plannerValue("return-date");
        if (dep && ret) {
          const diff = Math.round((new Date(ret) - new Date(dep)) / 86400000) + 1;
          if (diff >= 1 && diff <= 30) daysInput.value = diff;
          else message.textContent = "Please check your dates — return should be after departure (maximum 30 days).";
        }
      }
      calculateBudget();
    });
    field.addEventListener("change", () => calculateBudget());
  });
  ["adults-count", "children-count"].forEach((id) => {
    const field = document.getElementById(id);
    field?.addEventListener("input", () => {
      const adults = Math.max(1, Number(document.getElementById("adults-count")?.value || 1));
      const children = Math.max(0, Number(document.getElementById("children-count")?.value || 0));
      travelersInput.value = Math.min(50, adults + children);
      calculateBudget();
    });
  });
  travelersInput.addEventListener("input", () => {
    const children = Math.max(0, Number(document.getElementById("children-count")?.value || 0));
    const adults = document.getElementById("adults-count");
    if (adults) adults.value = Math.max(1, Number(travelersInput.value || 1) - children);
  });
  document.querySelectorAll("[data-category-toggle]").forEach((toggle) => {
    toggle.addEventListener("change", () => calculateBudget());
  });
  document.getElementById("itinerary-regenerate")?.addEventListener("click", () => {
    renderItinerary(Math.max(1, Number(daysInput.value || 1)), true);
  });
  document.addEventListener("sairkarlo:road-status", () => {
    renderTripSummary(plannerState(Math.max(1, Number(daysInput.value || 1)), Math.max(1, Number(travelersInput.value || 1))));
  });
  showWizardStep(1);

  // Prefill from homepage sample itineraries: ?destination=hunza&days=5
  (() => {
    const params = new URLSearchParams(location.search);
    const destination = params.get("destination");
    const days = Number(params.get("days"));
    if (destination && budgetData[destination]) {
      selectedDestination = destination;
      document.querySelectorAll("[data-budget-destination]").forEach((item) => item.classList.toggle("active", item.dataset.budgetDestination === destination));
    }
    if (Number.isFinite(days) && days >= 1 && days <= 30) daysInput.value = Math.round(days);
    if (selectedDestination || (Number.isFinite(days) && days >= 1)) {
      updateRateLabels();
      calculateBudget();
    }
  })();

  // Rates source (no duplication):
  // - Food + activities: Admin > Budget Rates (per destination/default).
  // - Hotel: actual Hotels listings (Budget=cheapest, Standard=median,
  //   Luxury=priciest for that destination).
  // - Car: actual Cars listings matching route/destination (+ starting
  //   city when chosen), median pricePerDay x trip days.
  // Changing a hotel/car listing rate therefore changes this planner.
  const DEST_ALIASES = { hunza: ["hunza", "gilgit"], skardu: ["skardu"], naran: ["naran", "kaghan"], "swat-valley": ["swat"] };
  const BUS_FALLBACK = { hunza: 12000, skardu: 15000, naran: 8000, "swat-valley": 6000 };
  let listingHotels = [];
  let listingCars = [];
  const medianListing = (list, key) => {
    const sorted = [...list].sort((a, b) => Number(a[key]) - Number(b[key]));
    return sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : null;
  };
  function carMatches(car, slug, startingCity) {
    const text = String(car.route || (Array.isArray(car.routes) ? car.routes.join(", ") : "")).toLowerCase();
    const all = !text.trim() || /all routes|har jagah/.test(text);
    const aliases = DEST_ALIASES[slug] || [slug.replace(/-/g, " ")];
    if (!all && !aliases.some((a) => text.includes(a))) return false;
    if (startingCity && !all) {
      const city = startingCity.toLowerCase();
      const pickups = (car.pickupCities || []).map((c) => String(c).toLowerCase());
      if (pickups.length && !pickups.includes(city) && !text.includes(city)) return false;
    }
    return true;
  }
  function applyListingRates() {
    const startingCity = plannerValue("starting-city");
    Object.entries(budgetData).forEach(([slug, entry]) => {
      const hotels = listingHotels.filter((h) => String(h.destination || "").toLowerCase() === slug && Number(h.pricePerNight) > 0);
      if (hotels.length) {
        const sorted = [...hotels].sort((a, b) => a.pricePerNight - b.pricePerNight);
        const picks = { budget: sorted[0], standard: medianListing(hotels, "pricePerNight"), luxury: sorted[sorted.length - 1] };
        entry.hotel = { budget: Number(picks.budget.pricePerNight), standard: Number(picks.standard.pricePerNight), luxury: Number(picks.luxury.pricePerNight) };
        entry.hotelSource = { budget: picks.budget.name, standard: picks.standard.name, luxury: picks.luxury.name };
      }
      let cars = listingCars.filter((c) => Number(c.pricePerDay) > 0 && carMatches(c, slug, startingCity));
      if (!cars.length && startingCity) cars = listingCars.filter((c) => Number(c.pricePerDay) > 0 && carMatches(c, slug, ""));
      if (cars.length) {
        const isCoaster = (c) => /coaster/i.test(c.name || "") || Number(c.seats) >= 18;
        const privatePool = cars.filter((c) => !isCoaster(c) && String(c.category || "").toLowerCase() !== "hiace");
        const coasterPool = cars.filter(isCoaster).length ? cars.filter(isCoaster)
          : cars.filter((c) => String(c.category || "").toLowerCase() === "hiace" || Number(c.seats) >= 10);
        const priv = medianListing(privatePool, "pricePerDay");
        const coast = medianListing(coasterPool, "pricePerDay");
        entry.transport = {
          private: priv ? Number(priv.pricePerDay) : entry.transport.private,
          coaster: coast ? Number(coast.pricePerDay) : entry.transport.coaster,
          bus: BUS_FALLBACK[slug] || entry.transport.bus || 10000,
        };
        entry.transportSource = {
          private: priv ? priv.name : "estimated (no matching car listing)",
          coaster: coast ? coast.name : "estimated (no matching coaster listing)",
          bus: "estimated bus fare",
        };
      }
    });
    updateRateLabels();
    calculateBudget();
  }
  window.__sairkarloApplyListingRates = applyListingRates;
  document.getElementById("starting-city")?.addEventListener("change", applyListingRates);

  window.setTimeout(async () => {
    try {
      if (typeof fetchFromApi !== "function") return;
      const [rates, hotels, cars] = await Promise.all([
        fetchFromApi("/content/budget-rates").catch(() => null),
        fetchFromApi("/hotels").catch(() => null),
        fetchFromApi("/cars").catch(() => null),
      ]);
      if (Array.isArray(hotels)) listingHotels = hotels;
      if (Array.isArray(cars)) listingCars = cars;
      if (rates) {
        const pick = (v, fallback) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : fallback);
        foodRates.simple = pick(rates.foodSimple, foodRates.simple);
        foodRates.standard = pick(rates.foodStandard, foodRates.standard);
        foodRates.premium = pick(rates.foodPremium, foodRates.premium);
        fallbackRates = { food: { ...foodRates }, activitiesPerPersonDay: pick(rates.activitiesPerPersonDay, 1500) };
        window.__sairkarloFallbackRates = fallbackRates;
        const perDestination = rates.destinations || {};
        window.__sairkarloDestinationBudgetRates = perDestination;
        Object.entries(budgetData).forEach(([slug, entry]) => {
          const own = perDestination[slug];
          if (own) {
            entry.food = { simple: pick(own.foodSimple, foodRates.simple), standard: pick(own.foodStandard, foodRates.standard), premium: pick(own.foodPremium, foodRates.premium) };
            entry.activitiesPerPersonDay = pick(own.activitiesPerPersonDay, entry.activitiesPerPersonDay);
          } else if (!["hunza", "skardu", "naran"].includes(slug)) {
            entry.food = { ...foodRates };
            entry.activitiesPerPersonDay = fallbackRates.activitiesPerPersonDay;
          }
        });
      }
      applyListingRates();
    } catch {}
  }, 0);

  budgetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const missing = missingBudgetStep();
    if (missing) {
      message.textContent = missing.text;
      showWizardStep(missing.step);
      document.querySelector(".budget-form-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    calculateBudget(true);
    revealBudgetResults(true);
  });
  document.getElementById("sticky-calculate")?.addEventListener("click", () => {
    const missing = missingBudgetStep();
    if (missing) {
      message.textContent = missing.text;
      showWizardStep(missing.step);
      document.querySelector(".budget-form-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    calculateBudget(true);
    revealBudgetResults(true);
  });
  document.getElementById("open-splitter")?.addEventListener("click", () => {
    const section = document.getElementById("splitter-section");
    if (section) { section.hidden = false; section.classList.add("results-reveal"); section.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });

  document.getElementById("save-estimate").addEventListener("click", () => {
    if (!latestEstimate) {
      message.textContent = "Please calculate your budget before saving.";
      return;
    }
    localStorage.setItem("sairkarlo-budget-estimate", JSON.stringify(latestEstimate));
    message.textContent = "Your estimate has been saved in this browser.";
  });

  document.getElementById("share-estimate").addEventListener("click", () => {
    if (!latestEstimate) {
      message.textContent = "Please calculate your budget before sharing.";
      return;
    }
    const e = latestEstimate;
    const text = [
      "Hello SairKarLo,",
      `My ${e.destination} trip budget estimate:`,
      `Days: ${e.days}, Travelers: ${e.travelers}`,
      `Hotel: ${money(e.hotelCost)}`,
      `Transport: ${money(e.transportCost)}`,
      `Food (${e.foodStyle || "standard"}): ${money(e.foodCost)}`,
      `Activities: ${money(e.activitiesCost)}`,
      `Total: ${money(e.total)}`,
      `Per Person: ${money(e.perPerson)}`,
      "Please share exact availability and the final quote.",
    ].join("\n");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  });


  document.getElementById("download-summary")?.addEventListener("click", () => {
    if (!latestEstimate) { message.textContent = "Please calculate your budget before downloading the summary."; return; }
    const e = latestEstimate;
    const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const pct = (v) => Math.round(v / e.total * 100) + "%";
    const rows = [["Hotel (" + e.hotelTier + ", " + e.nights + " nights, " + e.rooms + " room(s))", e.hotelCost], ["Transport (" + e.transportLabel + ", round trip)", e.transportCost], ["Food (" + (e.foodStyle || "standard") + ", " + money(e.foodRatePerPersonDay || currentFoodRates().standard) + " / person / day)", e.foodCost], ["Activities", e.activitiesCost]]
      .map(([label, v]) => `<tr><td>${label}</td><td style="text-align:right">${money(v)}</td><td style="text-align:right">${pct(v)}</td></tr>`).join("");
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>SairKarLo Trip Budget Summary — ${e.destination}</title></head>
<body style="font-family:Arial,sans-serif;color:#10231d;max-width:760px;margin:32px auto;padding:0 20px">
<p style="font-size:34px;font-weight:900;margin:0"><span style="color:#065f46">Sair</span><span style="color:#f5b301">KarLo</span></p>
<p style="color:#64748b;margin:4px 0 24px">Discover More. Travel Smarter.</p>
<h1 style="color:#065f46">Trip Budget Summary — ${e.destination}</h1>
<p>Generated: ${date} &nbsp;|&nbsp; ${e.startingCity ? `From ${escapeHtml(e.startingCity)} &nbsp;|&nbsp; ` : ""}${e.days} days (${e.nights} nights) &nbsp;|&nbsp; ${e.travelers} traveler(s)${e.groupType ? ` (${escapeHtml(e.groupType)})` : ""} &nbsp;|&nbsp; Hotel: ${e.hotelTier} (${money(e.hotelRate)}/night) &nbsp;|&nbsp; Transport: ${e.transportLabel}${e.departureDate ? ` &nbsp;|&nbsp; ${e.departureDate}${e.returnDate ? ` to ${e.returnDate}` : ""}` : ""}</p>
<table style="width:100%;border-collapse:collapse;margin:20px 0" border="1" cellpadding="10">
<tr style="background:#ecfdf5"><th align="left">Expense</th><th align="right">Cost</th><th align="right">Share</th></tr>${rows}
<tr style="background:#065f46;color:#fff;font-weight:bold"><td>Group Total</td><td style="text-align:right">${money(e.total)}</td><td style="text-align:right">100%</td></tr>
<tr style="font-weight:bold"><td>Per Person (${e.travelers} travelers)</td><td style="text-align:right">${money(e.perPerson)}</td><td></td></tr>
<tr><td>Per Person / Day</td><td style="text-align:right">${money(e.perPerson / e.days)}</td><td></td></tr>
</table>
${itineraryText() ? `<h2 style="color:#065f46">Daily Itinerary</h2><pre style="white-space:pre-wrap;font-family:Arial,sans-serif">${escapeHtml(itineraryText())}</pre>` : ""}
<p style="color:#64748b">Estimate only — sample average rates. Final costs may vary by season, availability and route. Confirm exact hotel and car availability on WhatsApp: 0340 4762507 · askpervaiz@gmail.com</p>
<p><a href="https://pervaiz44.github.io/SairKarLo_Website/">pervaiz44.github.io/SairKarLo_Website</a></p>
</body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SairKarLo-${e.destination.replace(/\s+/g, "-")}-Budget-Summary.html`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    message.textContent = "Your trip summary has been downloaded. Open it in any browser to print or save as PDF.";
  });


  /* ---- Phase 2: Group Expense Splitter ---- */
  const splitterKey = "sairkarlo-splitter";
  let splitter = { members: [], expenses: [] };
  try { const savedSplitter = JSON.parse(localStorage.getItem(splitterKey) || "null"); if (savedSplitter && Array.isArray(savedSplitter.members)) splitter = savedSplitter; } catch {}
  let editingExpenseId = "";
  const splitterMsg = (t) => setText("splitter-message", t);
  const persistSplitter = () => { try { localStorage.setItem(splitterKey, JSON.stringify(splitter)); } catch {} };
  function splitterBalances() {
    const bal = {}; splitter.members.forEach((m) => { bal[m] = 0; });
    splitter.expenses.forEach((e) => {
      if (!(e.paidBy in bal)) bal[e.paidBy] = 0;
      bal[e.paidBy] += e.amount;
      const among = e.splitAmong && e.splitAmong.length ? e.splitAmong : splitter.members;
      if (e.custom && Object.keys(e.custom).length) {
        Object.entries(e.custom).forEach(([m, v]) => { if (!(m in bal)) bal[m] = 0; bal[m] -= Number(v) || 0; });
      } else if (among.length) {
        const share = e.amount / among.length;
        among.forEach((m) => { if (!(m in bal)) bal[m] = 0; bal[m] -= share; });
      }
    });
    return bal;
  }
  function settleSuggestions(bal) {
    const debtors = Object.entries(bal).filter(([, v]) => v < -0.5).map(([m, v]) => [m, -v]).sort((a, b) => b[1] - a[1]);
    const creditors = Object.entries(bal).filter(([, v]) => v > 0.5).map(([m, v]) => [m, v]).sort((a, b) => b[1] - a[1]);
    const rows = []; let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i][1], creditors[j][1]);
      if (pay > 0.5) rows.push({ from: debtors[i][0], to: creditors[j][0], amount: pay });
      debtors[i][1] -= pay; creditors[j][1] -= pay;
      if (debtors[i][1] <= 0.5) i += 1;
      if (creditors[j][1] <= 0.5) j += 1;
    }
    return rows;
  }
  function renderSplitter() {
    const membersEl = document.getElementById("splitter-members");
    if (!membersEl) return;
    membersEl.innerHTML = splitter.members.length
      ? splitter.members.map((m) => `<span class="splitter-chip">${escapeHtml(m)}<button type="button" data-remove-member="${escapeHtml(m)}" aria-label="Remove ${escapeHtml(m)}">×</button></span>`).join("")
      : '<p class="planner-empty">No members yet. Add at least 2 members to split expenses.</p>';
    membersEl.querySelectorAll("[data-remove-member]").forEach((b) => b.addEventListener("click", () => {
      const name = b.dataset.removeMember;
      splitter.members = splitter.members.filter((m) => m !== name);
      persistSplitter(); renderSplitter();
      splitterMsg(`${name} removed. Past expenses keep their record.`);
    }));
    const paidBy = document.getElementById("splitter-paid-by");
    const keepPaid = paidBy.value;
    paidBy.innerHTML = '<option value="">Select member</option>' + splitter.members.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("");
    if (splitter.members.includes(keepPaid)) paidBy.value = keepPaid;
    const amongEl = document.getElementById("splitter-among");
    const checkedBefore = [...amongEl.querySelectorAll("input:checked")].map((i) => i.value);
    amongEl.innerHTML = splitter.members.length
      ? splitter.members.map((m) => `<label><input type="checkbox" value="${escapeHtml(m)}" ${checkedBefore.includes(m) ? "checked" : ""}> ${escapeHtml(m)}</label>`).join("")
      : '<p class="planner-empty">Add members first.</p>';
    amongEl.querySelectorAll("input").forEach((i) => i.addEventListener("change", renderCustomInputs));
    renderCustomInputs();
    const expEl = document.getElementById("splitter-expenses");
    expEl.innerHTML = splitter.expenses.length
      ? splitter.expenses.map((e) => `<div class="splitter-expense"><div><strong>${escapeHtml(e.title)}</strong><small>Paid by ${escapeHtml(e.paidBy)} • ${e.custom ? "Custom split" : `Split among ${(e.splitAmong && e.splitAmong.length ? e.splitAmong : splitter.members).join(", ")}`}</small></div><strong>${money(e.amount)}</strong><span class="splitter-expense-actions"><button type="button" data-edit-expense="${e.id}">Edit</button><button type="button" data-delete-expense="${e.id}">Delete</button></span></div>`).join("")
      : '<p class="planner-empty">No expenses yet.</p>';
    expEl.querySelectorAll("[data-delete-expense]").forEach((b) => b.addEventListener("click", () => {
      splitter.expenses = splitter.expenses.filter((e) => e.id !== b.dataset.deleteExpense);
      persistSplitter(); renderSplitter(); splitterMsg("Expense deleted.");
    }));
    expEl.querySelectorAll("[data-edit-expense]").forEach((b) => b.addEventListener("click", () => {
      const e = splitter.expenses.find((x) => x.id === b.dataset.editExpense);
      if (!e) return;
      editingExpenseId = e.id;
      document.getElementById("splitter-title").value = e.title;
      document.getElementById("splitter-amount").value = e.amount;
      document.getElementById("splitter-paid-by").value = e.paidBy;
      document.getElementById("splitter-mode").value = e.custom ? "custom" : "equal";
      document.querySelectorAll("#splitter-among input").forEach((i) => { i.checked = (e.splitAmong || []).includes(i.value); });
      renderCustomInputs();
      if (e.custom) document.querySelectorAll("[data-custom-amount]").forEach((i) => { i.value = e.custom[i.dataset.customAmount] || ""; });
      document.getElementById("splitter-add-expense").textContent = "Save Expense";
      document.getElementById("splitter-cancel-edit").hidden = false;
      splitterMsg("Editing expense — change values and press Save Expense.");
    }));
    const totalShared = splitter.expenses.reduce((s, e) => s + e.amount, 0);
    setText("splitter-total", `Total shared expenses: ${money(totalShared)}${splitter.members.length ? ` • ${money(totalShared / splitter.members.length)} per member (equal share)` : ""}`);
    const bal = splitterBalances();
    const balEl = document.getElementById("splitter-balances");
    balEl.innerHTML = splitter.members.length && splitter.expenses.length
      ? splitter.members.map((m) => { const v = bal[m] || 0; const cls = v > 0.5 ? "pos" : v < -0.5 ? "neg" : ""; const label = v > 0.5 ? `will receive ${money(v)}` : v < -0.5 ? `owes ${money(-v)}` : "settled"; return `<div class="splitter-balance"><div><strong>${escapeHtml(m)}</strong><small>${label}</small></div><span class="${cls}">${v >= 0 ? "+" : "−"}${money(Math.abs(v)).replace("PKR ", "PKR ")}</span></div>`; }).join("")
      : '<p class="planner-empty">Add members and an expense to see balances.</p>';
    const settle = settleSuggestions(bal);
    document.getElementById("splitter-settle").innerHTML = settle.length
      ? settle.map((r) => `<div class="splitter-settle-row"><span>${escapeHtml(r.from)} → ${escapeHtml(r.to)}</span><strong>${money(r.amount)}</strong></div>`).join("")
      : '<p class="planner-empty">Nothing to settle — everyone is even.</p>';
  }
  function renderCustomInputs() {
    const box = document.getElementById("splitter-custom");
    const mode = document.getElementById("splitter-mode")?.value;
    if (!box) return;
    if (mode !== "custom") { box.hidden = true; box.innerHTML = ""; return; }
    const checked = [...document.querySelectorAll("#splitter-among input:checked")].map((i) => i.value);
    const among = checked.length ? checked : splitter.members;
    const prev = {};
    box.querySelectorAll("[data-custom-amount]").forEach((i) => { prev[i.dataset.customAmount] = i.value; });
    box.hidden = false;
    box.innerHTML = among.map((m) => `<label>${escapeHtml(m)} <input type="number" min="0" step="1" data-custom-amount="${escapeHtml(m)}" value="${escapeHtml(prev[m] || "")}" placeholder="PKR"></label>`).join("");
  }
  document.getElementById("splitter-mode")?.addEventListener("change", renderCustomInputs);
  document.getElementById("splitter-add-member")?.addEventListener("click", () => {
    const input = document.getElementById("splitter-member-name");
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name) || name.replace(/[^A-Za-z]/g, "").length < 2) { splitterMsg("Please enter a real name using alphabets only (no numbers)."); return; }
    if (splitter.members.some((m) => m.toLowerCase() === name.toLowerCase())) { splitterMsg("This member is already added."); return; }
    splitter.members.push(name); input.value = "";
    persistSplitter(); renderSplitter(); splitterMsg(`${name} added to the group.`);
  });
  document.getElementById("splitter-member-name")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); document.getElementById("splitter-add-member").click(); } });
  document.getElementById("splitter-cancel-edit")?.addEventListener("click", () => {
    editingExpenseId = "";
    ["splitter-title", "splitter-amount"].forEach((id) => { document.getElementById(id).value = ""; });
    document.getElementById("splitter-add-expense").textContent = "Add Expense";
    document.getElementById("splitter-cancel-edit").hidden = true;
    splitterMsg("");
  });
  document.getElementById("splitter-add-expense")?.addEventListener("click", () => {
    const title = document.getElementById("splitter-title").value.trim();
    const amount = Number(document.getElementById("splitter-amount").value || 0);
    const paidBy = document.getElementById("splitter-paid-by").value;
    const mode = document.getElementById("splitter-mode").value;
    if (splitter.members.length < 2) { splitterMsg("Please add at least 2 group members first."); return; }
    if (!title) { splitterMsg("Please write the expense title, e.g. Hotel or Petrol."); return; }
    if (!amount || amount <= 0) { splitterMsg("Please write a valid amount in PKR."); return; }
    if (!paidBy) { splitterMsg("Please select who paid this expense."); return; }
    const checked = [...document.querySelectorAll("#splitter-among input:checked")].map((i) => i.value);
    const splitAmong = checked.length ? checked : [...splitter.members];
    let custom = null;
    if (mode === "custom") {
      custom = {};
      document.querySelectorAll("[data-custom-amount]").forEach((i) => { const v = Number(i.value || 0); if (v > 0) custom[i.dataset.customAmount] = v; });
      const sum = Object.values(custom).reduce((s, v) => s + v, 0);
      if (Math.abs(sum - amount) > 1) { splitterMsg(`Custom amounts total ${money(sum)} — they must equal the expense amount ${money(amount)}.`); return; }
    }
    if (editingExpenseId) {
      const e = splitter.expenses.find((x) => x.id === editingExpenseId);
      if (e) Object.assign(e, { title, amount, paidBy, splitAmong, custom });
      editingExpenseId = "";
      document.getElementById("splitter-add-expense").textContent = "Add Expense";
      document.getElementById("splitter-cancel-edit").hidden = true;
      splitterMsg("Expense updated.");
    } else {
      splitter.expenses.push({ id: `exp-${Date.now().toString(36)}`, title, amount, paidBy, splitAmong, custom });
      splitterMsg("Expense added. Balances updated below.");
    }
    document.getElementById("splitter-title").value = "";
    document.getElementById("splitter-amount").value = "";
    persistSplitter(); renderSplitter();
  });
  function splitterSummaryText() {
    const bal = splitterBalances(); const settle = settleSuggestions(bal);
    const totalShared = splitter.expenses.reduce((s, e) => s + e.amount, 0);
    return [
      "SairKarLo — Group Expense Splitter Summary",
      latestEstimate ? `Trip: ${latestEstimate.destination}, ${latestEstimate.days} days` : "",
      `Members: ${splitter.members.join(", ")}`,
      "", "Expenses:",
      ...splitter.expenses.map((e) => `- ${e.title}: ${money(e.amount)} (paid by ${e.paidBy})`),
      `Total shared: ${money(totalShared)}`,
      "", "Balances:",
      ...splitter.members.map((m) => `- ${m}: ${(bal[m] || 0) > 0.5 ? `will receive ${money(bal[m])}` : (bal[m] || 0) < -0.5 ? `owes ${money(-bal[m])}` : "settled"}`),
      "", "Settle up:",
      ...(settle.length ? settle.map((r) => `- ${r.from} pays ${r.to}: ${money(r.amount)}`) : ["- Everyone is even."]),
    ].filter((l) => l !== "").join("\n");
  }
  document.getElementById("splitter-share")?.addEventListener("click", () => {
    if (!splitter.expenses.length) { splitterMsg("Add an expense first, then share the summary."); return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(splitterSummaryText())}`, "_blank", "noopener,noreferrer");
  });
  document.getElementById("splitter-download")?.addEventListener("click", () => {
    if (!splitter.expenses.length) { splitterMsg("Add an expense first, then download the summary."); return; }
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>SairKarLo Group Expense Summary</title></head><body style="font-family:Arial,sans-serif;color:#10231d;max-width:720px;margin:32px auto;padding:0 20px"><p style="font-size:32px;font-weight:900;margin:0"><span style="color:#065f46">Sair</span><span style="color:#f5b301">KarLo</span></p><p style="color:#64748b">Discover More. Travel Smarter.</p><pre style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:16px;line-height:1.6">${escapeHtml(splitterSummaryText())}</pre></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a"); a.href = url; a.download = "SairKarLo-Group-Expense-Summary.html";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    splitterMsg("Splitter summary downloaded.");
  });
  renderSplitter();

  /* ---- Phase 2: Save / Load My Trips ---- */
  let editingTripId = "";
  function itineraryData() {
    return [...document.querySelectorAll(".itinerary-day")].map((dayEl, idx) => ({
      day: idx + 1,
      title: dayEl.querySelector("h3")?.textContent || "",
      slots: [...dayEl.querySelectorAll(".itinerary-slot")].map((slot) => ({
        label: slot.querySelector("span")?.textContent || "",
        text: slot.querySelector("input")?.value || "",
      })).filter((s) => s.text),
    }));
  }
  function tripPayload() {
    const e = latestEstimate; if (!e) return null;
    const state = plannerState(e.days, e.travelers);
    return {
      title: `${e.destination} Trip`,
      destination: selectedDestination, destinationName: e.destination,
      startingCity: state.startingCity, departureDate: state.departureDate, returnDate: state.returnDate,
      flexibleDates: state.flexibleDates, days: e.days, travelers: e.travelers,
      adults: state.adults, children: state.children, rooms: e.rooms,
      groupType: state.groupType, tripStyle: state.tripStyle || selectedTripStyle,
      hotelTier: e.hotelTier, transport: e.transport, interests: state.interests,
      specialRequirements: state.specialRequirements,
      totalBudgetInput: state.totalBudget, perPersonBudgetInput: state.perPersonBudget,
      breakdown: { hotel: Math.round(e.hotelCost), transport: Math.round(e.transportCost), food: Math.round(e.foodCost), activities: Math.round(e.activitiesCost) },
      total: Math.round(e.total), perPerson: Math.round(e.perPerson),
      itinerary: itineraryData(), splitter: JSON.parse(JSON.stringify(splitter)), status: "planned",
    };
  }
  document.getElementById("save-trip")?.addEventListener("click", async () => {
    const payload = tripPayload();
    if (!payload) { message.textContent = "Please select destination, hotel tier and transport first, then save your trip."; return; }
    const token = localStorage.getItem("sairkarloUserToken") || "";
    if (!token) {
      localStorage.setItem("sairkarlo-trip-draft", JSON.stringify(payload));
      message.innerHTML = 'Trip draft saved in this browser. <a href="auth.html?tab=login">Login / Sign Up</a> to save it permanently in My Trips, then press Save Trip again.';
      return;
    }
    const btn = document.getElementById("save-trip");
    if (typeof setButtonLoading === "function") setButtonLoading(btn, true, "Saving trip...");
    try {
      const apiUrl = typeof SAIRKARLO_API_URL !== "undefined" ? SAIRKARLO_API_URL : "";
      const r = await fetch(`${apiUrl}/trips${editingTripId ? `/${editingTripId}` : ""}`, {
        method: editingTripId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.message || "Could not save trip");
      editingTripId = j.data?._id || editingTripId;
      localStorage.removeItem("sairkarlo-trip-draft");
      message.innerHTML = 'Trip saved in <a href="dashboard.html#trips">My Trips</a>. You can open, edit, duplicate or complete it from your dashboard.';
      if (typeof showToast === "function") showToast("Trip saved in My Trips.");
    } catch (err) {
      localStorage.setItem("sairkarlo-trip-draft", JSON.stringify(payload));
      message.textContent = "Could not save online right now — draft saved in this browser. Please check internet and press Save Trip again.";
    } finally { if (typeof setButtonLoading === "function") setButtonLoading(btn, false); }
  });
  function applyTrip(trip) {
    if (!trip || !budgetData[trip.destination]) return;
    selectedDestination = trip.destination;
    document.querySelectorAll("[data-budget-destination]").forEach((i) => i.classList.toggle("active", i.dataset.budgetDestination === selectedDestination));
    selectedHotelTier = trip.hotelTier || "";
    document.querySelectorAll("[data-hotel-tier]").forEach((i) => i.classList.toggle("active", i.dataset.hotelTier === selectedHotelTier));
    selectedTransport = trip.transport || "";
    document.querySelectorAll("[data-transport]").forEach((i) => i.classList.toggle("active", i.dataset.transport === selectedTransport));
    const panel = document.getElementById("own-car-panel"); if (panel) panel.hidden = selectedTransport !== "owncar";
    selectedGroupType = trip.groupType || "";
    document.querySelectorAll("[data-group-type]").forEach((i) => i.classList.toggle("active", i.dataset.groupType === selectedGroupType));
    selectedTripStyle = trip.tripStyle || "";
    document.querySelectorAll("[data-trip-style]").forEach((i) => i.classList.toggle("active", i.dataset.tripStyle === selectedTripStyle));
    selectedInterests.clear(); (trip.interests || []).forEach((v) => selectedInterests.add(v));
    document.querySelectorAll("[data-interest]").forEach((i) => i.classList.toggle("active", selectedInterests.has(i.dataset.interest)));
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined && v !== null && v !== "") el.value = v; };
    setVal("starting-city", trip.startingCity); setVal("departure-date", trip.departureDate); setVal("return-date", trip.returnDate);
    const flex = document.getElementById("flexible-dates"); if (flex) flex.checked = Boolean(trip.flexibleDates);
    daysInput.value = trip.days || 3; travelersInput.value = trip.travelers || 2;
    setVal("adults-count", trip.adults); setVal("children-count", trip.children); setVal("rooms-count", trip.rooms);
    setVal("special-requirements", trip.specialRequirements);
    setVal("total-budget-input", trip.totalBudgetInput || ""); setVal("per-person-budget-input", trip.perPersonBudgetInput || "");
    if (trip.splitter && Array.isArray(trip.splitter.members)) { splitter = trip.splitter; persistSplitter(); renderSplitter(); }
    updateRateLabels(); calculateBudget(); if (latestEstimate) revealBudgetResults(false);
    if (Array.isArray(trip.itinerary) && trip.itinerary.length) {
      renderItinerary(Math.max(1, Number(daysInput.value || 1)), true);
      const dayEls = document.querySelectorAll(".itinerary-day");
      trip.itinerary.forEach((day, idx) => {
        const dayEl = dayEls[idx]; if (!dayEl) return;
        const titleEl = dayEl.querySelector("h3"); if (titleEl && day.title) titleEl.textContent = day.title;
        const slotsEl = dayEl.querySelector(".itinerary-slots");
        if (slotsEl && Array.isArray(day.slots) && day.slots.length) {
          slotsEl.innerHTML = day.slots.map((s) => `<div class="itinerary-slot"><span>${escapeHtml(s.label || "Extra")}</span><input type="text" value="${escapeHtml(s.text || "")}" aria-label="Activity"><button type="button" data-delete-activity aria-label="Delete this activity">×</button></div>`).join("");
        }
      });
      bindItineraryButtons(); updateItineraryCosts(Math.max(1, Number(daysInput.value || 1)));
    }
    message.textContent = `Loaded your saved trip: ${trip.title || trip.destinationName || "My Trip"}. Edit anything and press Save Trip to update it.`;
  }
  setTimeout(async function loadTripFromUrl() {
    const params = new URLSearchParams(location.search);
    const tripId = params.get("trip");
    if (tripId === "local") {
      try { const draft = JSON.parse(localStorage.getItem("sairkarlo-trip-draft") || "null"); if (draft) applyTrip(draft); } catch {}
      return;
    }
    if (!tripId) return;
    const token = localStorage.getItem("sairkarloUserToken") || "";
    if (!token) { message.innerHTML = 'Please <a href="auth.html">Login / Sign Up</a> to open your saved trip.'; return; }
    try {
      const apiUrl = typeof SAIRKARLO_API_URL !== "undefined" ? SAIRKARLO_API_URL : "";
      const r = await fetch(`${apiUrl}/trips/${encodeURIComponent(tripId)}`, { headers: { Authorization: `Bearer ${token}` } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.message || "Trip not found");
      editingTripId = tripId;
      applyTrip(j.data);
    } catch (err) { message.textContent = "Could not load that saved trip. Please open it again from My Trips in your dashboard."; }
  }, 0);


  document.getElementById("print-estimate").addEventListener("click", () => window.print());
  updateRateLabels();
  calculateBudget();
}

const blogGrid = document.getElementById("blog-grid");

if (blogGrid) {
  let articles = [
    {
      id: "hunza-itinerary", category: "hunza", categoryName: "Hunza", date: "29 December 2026", readTime: "6 min read",
      title: "The Complete 5-Day Hunza Valley Itinerary",
      excerpt: "Plan Karimabad, Baltit Fort, Attabad Lake, Passu Cones and Eagle's Nest without rushing your trip.",
      image: "assets/images/hunza.webp",
      content: [
        ["Day 1: Arrive in Karimabad", "Settle into your hotel, walk through Karimabad Bazaar and enjoy sunset views of Rakaposhi. Keep the first day light because the road journey is long."],
        ["Day 2: Baltit Fort and Altit Fort", "Visit Baltit Fort in the morning and Altit Fort later in the day. Both places explain Hunza history better than any rushed sightseeing stop."],
        ["Day 3: Attabad Lake and Passu", "Drive to Attabad Lake for boating, continue to Hussaini Suspension Bridge and finish with the Passu Cones viewpoint."],
        ["Day 4: Eagle's Nest and Duikar", "Start early for sunrise at Eagle's Nest, then explore Duikar village and local cafes at a relaxed pace."],
        ["Day 5: Return Journey", "Check the road status before leaving, keep water and snacks in the car, and avoid driving mountain roads after dark."],
      ],
    },
    {
      id: "skardu-budget", category: "budget", categoryName: "Budget Tips", date: "28 December 2026", readTime: "5 min read",
      title: "How to Plan a Budget Trip to Skardu",
      excerpt: "Save money on hotels, transport and food while still visiting Shangrila, Deosai and Shigar comfortably.",
      image: "https://www.soultrips.co/media/1553/shangrila-lower-kachura-lake.jpg",
      content: [
        ["Travel in a Group", "A private car and hotel room become much cheaper per person when four or more travellers share the cost."],
        ["Stay Near Skardu City", "Hotels near College Road usually give better value and easier access to restaurants, transport and markets."],
        ["Combine Nearby Places", "Visit Shangrila and Upper Kachura on the same day. Keep Deosai for a full day because the road and weather need time."],
        ["Confirm Rates Before Travel", "Ask for the final hotel and car rate on WhatsApp before departure so there are no surprises after arrival."],
      ],
    },
    {
      id: "naran-road", category: "road", categoryName: "Road Updates", date: "27 December 2026", readTime: "4 min read",
      title: "Naran Kaghan Road Guide for First-Time Travellers",
      excerpt: "What to check before driving to Naran, Saiful Muluk and Babusar Top, especially in changing weather.",
      image: "https://marveloustourism.com/wp-content/uploads/2024/05/Lake-Saiful-Malok-Naran-by-Marvelous-Tourism-International-1.jpg",
      content: [
        ["Check Before You Leave", "Mountain weather can change quickly. Confirm the latest road status and weather before starting from Mansehra or Islamabad."],
        ["Drive in Daylight", "Plan your journey so the difficult mountain sections are completed before sunset."],
        ["Saiful Muluk Jeep Track", "Use a local jeep for Saiful Muluk instead of forcing a normal car on the rough track."],
        ["Carry Essentials", "Keep warm clothes, water, snacks, a power bank and basic medicine in the car, even for a short trip."],
      ],
    },
    {
      id: "skardu-places", category: "skardu", categoryName: "Skardu", date: "26 December 2026", readTime: "6 min read",
      title: "Top Places to Visit in Skardu",
      excerpt: "Shangrila Resort, Upper Kachura Lake, Shigar Fort, Deosai Plains and the best viewpoints around Skardu.",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
      content: [
        ["Shangrila and Kachura", "Start with Shangrila Resort and Upper Kachura Lake for an easy first day with beautiful lake views."],
        ["Shigar Fort", "Shigar Fort gives you history, architecture and a peaceful garden in one stop."],
        ["Deosai Plains", "Deosai needs a full day, warm clothes and a suitable vehicle. The landscape is completely different from the rest of Skardu."],
        ["Skardu City Viewpoints", "Finish your trip with sunset viewpoints and local food in Skardu city."],
      ],
    },
    {
      id: "hunza-hotels", category: "hunza", categoryName: "Hunza", date: "25 December 2026", readTime: "4 min read",
      title: "Where to Stay in Hunza: Karimabad or Aliabad?",
      excerpt: "Choose the right area for views, food, transport and budget before booking your Hunza hotel.",
      image: "https://primelinedrive.com/wp-content/uploads/2026/07/Karimabad-Hunza-pakistan.webp",
      content: [
        ["Karimabad for Views", "Karimabad is best for mountain views, cafes, Baltit Fort and a classic Hunza experience."],
        ["Aliabad for Value", "Aliabad usually offers better prices and easier road access for travellers who plan daily excursions."],
        ["Book the View Carefully", "Ask for real room photos and confirm whether breakfast, heating and parking are included in the rate."],
      ],
    },
    {
      id: "naran-family", category: "naran", categoryName: "Naran Kaghan", date: "24 December 2026", readTime: "5 min read",
      title: "Naran Kaghan Family Trip Guide",
      excerpt: "A relaxed family plan for Naran Bazaar, Saiful Muluk, Lulusar Lake and Babusar Top.",
      image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
      content: [
        ["Stay in Naran", "Naran is the easiest base for families because hotels, food and jeeps are available in one place."],
        ["Saiful Muluk", "Visit Saiful Muluk early in the morning for clearer views and fewer crowds."],
        ["Lulusar and Babusar", "Keep a separate day for Lulusar Lake and Babusar Top, and check the road status before leaving."],
        ["Family Comfort", "Choose a hotel with family rooms, parking and hot water, especially when travelling with children or elders."],
      ],
    },
    {
      id: "kkh-road", category: "road", categoryName: "Road Updates", date: "23 December 2026", readTime: "5 min read",
      title: "Karakoram Highway Travel Tips",
      excerpt: "Fuel, food, rest stops and safety advice for the long road journey towards Gilgit and Hunza.",
      image: "https://pohcdn.com/sites/default/files/styles/paragraph__text_with_image___twi_image/public/2021-11/Karakoram-Highway.jpeg",
      content: [
        ["Start Early", "The Karakoram Highway is beautiful but long. Early starts give you daylight, safer driving and time for rest stops."],
        ["Fuel and Cash", "Keep the fuel tank topped up and carry cash because card machines and mobile signals may not work everywhere."],
        ["Experienced Driver", "For first-time northern travellers, a local driver who knows the route is safer and less tiring."],
      ],
    },
    {
      id: "packing-list", category: "budget", categoryName: "Budget Tips", date: "22 December 2026", readTime: "4 min read",
      title: "Northern Pakistan Packing Checklist",
      excerpt: "The essential clothes, documents, medicine and travel items to pack for Hunza, Skardu and Naran.",
      image: "https://wanderingsmileys.com/wp-content/uploads/2026/11/smiley-club-travel-budgets.jpg",
      content: [
        ["Clothes", "Pack layers, a warm jacket, comfortable walking shoes, gloves and a rain cover, even in summer."],
        ["Documents and Money", "Carry your CNIC, hotel booking details, cash and a copy of important documents."],
        ["Health and Power", "Keep basic medicine, sunscreen, sunglasses, a power bank and charging cables in your hand bag."],
      ],
    },
    {
      id: "rent-car-guide", category: "budget", categoryName: "Budget Tips", date: "21 December 2026", readTime: "5 min read",
      title: "Corolla, Prado or Hiace: Which Car Should You Rent?",
      excerpt: "Choose the right vehicle for your group size, destination, road condition and total trip budget.",
      image: "https://www.yuga.ru/media/c5/d1/toyota(1)__2z7isdu.webp",
      content: [
        ["Corolla for Small Families", "A Corolla is economical for city travel, airport transfers and smooth highway routes with up to four passengers."],
        ["Prado or Fortuner for Mountains", "For Hunza, Skardu and rough mountain sections, an SUV gives better comfort, clearance and confidence."],
        ["Hiace for Groups", "Groups of eight or more travellers usually save money and stay together comfortably in a Hiace."],
        ["Confirm the Final Rate", "Ask whether fuel, driver food, tolls and parking are included before confirming the booking."],
      ],
    },
  ];

  let activeFilter = "all";
  let activeSort = "latest";
  const searchInput = document.getElementById("blog-search");
  const sortSelect = document.getElementById("blog-sort");
  const noArticles = document.getElementById("no-articles");
  const reader = document.getElementById("article-reader");
  let currentArticle = null;
  const defaultMeta = {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content || "",
  };

  function esc(value) {
    return String(value || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function slugify(value) {
    return String(value || "article").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "article";
  }
  function articleUrl(article) {
    return `${window.location.origin}${window.location.pathname}?article=${encodeURIComponent(article.id)}`;
  }
  function articleDateValue(article) {
    const parsed = Date.parse(article.createdAt || article.date || "");
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  function lastUpdatedLabel(article) {
    const raw = article.updatedAt || article.date;
    const parsed = Date.parse(raw || "");
    if (Number.isNaN(parsed)) return raw || "";
    return new Date(parsed).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }

  function renderArticles() {
    const sorted = [...articles].sort((a, b) =>
      activeSort === "oldest" ? articleDateValue(a) - articleDateValue(b) : articleDateValue(b) - articleDateValue(a));
    blogGrid.innerHTML = sorted.map((article) => `
    <article class="article-card" data-article-card data-article-slug="${esc(article.id)}" data-category="${esc(article.category)}" data-search="${esc(`${article.title} ${article.excerpt} ${article.categoryName}`.toLowerCase())}">
      <div class="article-media">
        <img src="${esc(article.image || "assets/images/blog-fallback.svg")}" alt="${esc(article.title)}" loading="lazy" onerror="this.onerror=null;this.src='assets/images/blog-fallback.svg'">
        <span class="article-category">${esc(article.categoryName)}</span>
        <button class="favorite" type="button" aria-label="Save ${esc(article.title)}"><svg class="icon" aria-hidden="true"><use href="#icon-heart"></use></svg></button>
      </div>
      <div class="article-body">
        <p class="article-meta"><span>${article.category === "road" ? `Last updated: ${esc(lastUpdatedLabel(article))}` : esc(article.date)}</span><span>${esc(article.readTime)}</span></p>
        <h3>${esc(article.title)}</h3>
        <p>${esc(article.excerpt)}</p>
        <div class="article-footer">
          <span class="article-author"><i>S</i> SairKarLo Team</span>
          <a class="article-read-link" href="blog.html?article=${encodeURIComponent(article.id)}" data-read-article="${esc(article.id)}">Read More →</a>
        </div>
      </div>
    </article>
  `).join("");
    const countEl = document.getElementById("blog-count");
    if (countEl) countEl.textContent = articles.length;
    blogGrid.querySelectorAll("[data-read-article]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        openArticle(link.dataset.readArticle, true);
      });
    });
    if (typeof bindFavoriteButtons === "function") bindFavoriteButtons();
    filterArticles();
  }

  function filterArticles() {
    const searchText = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;
    document.querySelectorAll("[data-article-card]").forEach((card) => {
      const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
      const matchesSearch = fuzzyMatches(searchText, card.dataset.search);
      const isVisible = matchesCategory && matchesSearch;
      card.classList.toggle("hidden-article", !isVisible);
      if (isVisible) visibleCount += 1;
    });
    noArticles.hidden = visibleCount !== 0;
  }

  function setMeta(title, description, url) {
    document.title = title;
    const set = (selector, value) => { const el = document.querySelector(selector); if (el) el.setAttribute("content", value); };
    set('meta[name="description"]', description);
    set('meta[property="og:title"]', title);
    set('meta[property="og:description"]', description);
    set('meta[property="og:url"]', url);
    set('meta[name="twitter:title"]', title);
    set('meta[name="twitter:description"]', description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", url);
  }

  function renderRelated(article) {
    const box = document.getElementById("related-articles");
    if (!box) return;
    const related = articles
      .filter((item) => item.id !== article.id)
      .sort((a, b) => (b.category === article.category) - (a.category === article.category))
      .slice(0, 3);
    box.innerHTML = related.length
      ? `<h3>Related Articles</h3><div class="related-grid">${related.map((item) => `
          <a class="related-article-card" href="blog.html?article=${encodeURIComponent(item.id)}" data-related-article="${esc(item.id)}">
            <img src="${esc(item.image || "assets/images/blog-fallback.svg")}" alt="${esc(item.title)}" loading="lazy" onerror="this.onerror=null;this.src='assets/images/blog-fallback.svg'">
            <span>${esc(item.categoryName)}</span><strong>${esc(item.title)}</strong>
          </a>`).join("")}</div>`
      : "";
    box.querySelectorAll("[data-related-article]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        openArticle(link.dataset.relatedArticle, true);
      });
    });
  }

  function refreshSaveButton() {
    const btn = document.getElementById("save-article");
    if (!btn || !currentArticle) return;
    const saved = typeof getSavedItems === "function" && getSavedItems().some((s) => s.id === `Article:${currentArticle.title}`);
    btn.textContent = saved ? "✓ Saved in Dashboard" : "Save Article";
    btn.setAttribute("aria-pressed", String(Boolean(saved)));
  }

  function openArticle(id, pushUrl = false) {
    const article = articles.find((item) => item.id === id);
    if (!article) return false;
    currentArticle = article;
    document.getElementById("reader-image").src = article.image || "assets/images/blog-fallback.svg";
    const readerDest = ["hunza", "skardu", "naran"].includes(article.category) ? article.category : "";
    const readerHotel = document.getElementById("reader-book-hotel");
    const readerCar = document.getElementById("reader-book-car");
    if (readerHotel) readerHotel.href = readerDest ? `hotels.html?destination=${readerDest}` : "hotels.html";
    if (readerCar) readerCar.href = readerDest ? `rent-a-car.html?destination=${readerDest}` : "rent-a-car.html";
    document.getElementById("reader-image").alt = article.title;
    const dateLabel = article.category === "road"
      ? `<span>Last updated: ${esc(lastUpdatedLabel(article))}</span>`
      : `<span>${esc(article.date)}</span>`;
    document.getElementById("reader-meta").innerHTML = `<span>${esc(article.categoryName)}</span>${dateLabel}<span>${esc(article.readTime)}</span><span>By SairKarLo Team</span>`;
    document.getElementById("reader-title").textContent = article.title;
    document.getElementById("reader-content").innerHTML =
      `<p>${esc(article.excerpt)}</p>` +
      article.content.map(([heading, text]) => `${heading ? `<h3>${esc(heading)}</h3>` : ""}<p>${esc(text)}</p>`).join("");
    renderRelated(article);
    refreshSaveButton();
    reader.hidden = false;
    setMeta(`${article.title} — SairKarLo Blog`, article.excerpt, articleUrl(article));
    if (pushUrl) history.pushState({ article: article.id }, "", `blog.html?article=${encodeURIComponent(article.id)}`);
    reader.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }

  function closeArticle(pushUrl = false) {
    reader.hidden = true;
    currentArticle = null;
    setMeta(defaultMeta.title, defaultMeta.description, `${window.location.origin}${window.location.pathname}`);
    if (pushUrl) history.pushState({}, "", "blog.html");
  }

  document.querySelectorAll("[data-blog-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-blog-filter]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      activeFilter = button.dataset.blogFilter;
      filterArticles();
    });
  });

  searchInput.addEventListener("input", filterArticles);
  if (sortSelect) sortSelect.addEventListener("change", () => { activeSort = sortSelect.value; renderArticles(); });
  document.getElementById("clear-blog-search")?.addEventListener("click", () => {
    searchInput.value = ""; activeFilter = "all";
    document.querySelectorAll("[data-blog-filter]").forEach((b) => b.classList.toggle("active", b.dataset.blogFilter === "all"));
    filterArticles();
  });
  document.querySelectorAll("[data-read-article]").forEach((button) => {
    if (button.closest("#blog-grid")) return;
    button.addEventListener("click", () => openArticle(button.dataset.readArticle, true));
  });
  document.getElementById("close-reader").addEventListener("click", () => {
    closeArticle(true);
    document.getElementById("latest-articles").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("save-article")?.addEventListener("click", () => {
    if (!currentArticle || typeof getSavedItems !== "function") return;
    const id = `Article:${currentArticle.title}`;
    let items = getSavedItems();
    const exists = items.some((s) => s.id === id);
    items = exists ? items.filter((s) => s.id !== id)
      : [{ id, type: "Article", name: currentArticle.title, url: `blog.html?article=${currentArticle.id}`, img: currentArticle.image, detail: currentArticle.excerpt.slice(0, 90) }, ...items];
    setSavedItems(items);
    refreshSaveButton();
    showToast(exists ? "Article removed from My Saved." : "Article saved. See it in Dashboard > My Saved.");
  });
  document.getElementById("share-article").addEventListener("click", async () => {
    if (!currentArticle) return;
    const url = articleUrl(currentArticle);
    const shareData = { title: currentArticle.title, text: currentArticle.excerpt, url };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showToast("Article link copied. You can paste it anywhere to share.");
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(`${currentArticle.title} - ${url}`)}`, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      if (error?.name !== "AbortError") showToast("Could not share right now. Please copy the link from the address bar.", "error");
    }
  });

  window.addEventListener("popstate", () => {
    const slug = new URLSearchParams(window.location.search).get("article");
    if (slug) openArticle(slug, false);
    else closeArticle(false);
  });

  /* Admin Panel articles merge (called by syncBlogFromApi below) */
  window.SairKarLoBlog = {
    mergeApiArticles(posts) {
      if (!Array.isArray(posts) || !posts.length) return;
      const categoryNames = { hunza: "Hunza", skardu: "Skardu", naran: "Naran Kaghan", road: "Road Updates", budget: "Budget Tips" };
      const fallbackImage = "assets/images/blog-fallback.svg";
      const toContent = (post) => {
        const raw = String(post.content || "").trim();
        if (!raw) return [[ "", post.excerpt || "" ]];
        return raw.split(/\n\s*\n/).map((para) => {
          const match = para.match(/^([^:\n]{3,70}):\s+([\s\S]+)$/);
          return match ? [match[1].trim(), match[2].trim()] : ["", para.trim()];
        });
      };
      let changed = false;
      const newArticles = [];
      posts.filter((p) => p && p.title && p.isPublished !== false).forEach((post) => {
        const slug = slugify(post.slug || post.title);
        const category = String(post.category || "budget").toLowerCase();
        const words = String(post.content || post.excerpt || "").split(/\s+/).filter(Boolean).length;
        const mapped = {
          id: slug,
          category,
          categoryName: post.categoryName || categoryNames[category] || "Travel Guide",
          date: post.createdAt ? new Date(post.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "SairKarLo Guide",
          createdAt: post.createdAt || "",
          updatedAt: post.updatedAt || post.createdAt || "",
          readTime: `${Math.max(1, Math.round(words / 180))} min read`,
          title: post.title,
          excerpt: post.excerpt || String(post.content || "").slice(0, 140),
          image: (post.imageUrl && !/pakistantourntravel\.com/i.test(post.imageUrl)) ? post.imageUrl : fallbackImage,
          content: toContent(post),
        };
        const existing = articles.find((a) => a.id === slug || a.title.toLowerCase() === post.title.toLowerCase());
        if (existing) {
          const editedInAdmin = post.updatedAt && post.createdAt &&
            (new Date(post.updatedAt) - new Date(post.createdAt)) > 60000;
          existing.title = mapped.title;
          existing.category = mapped.category;
          existing.categoryName = mapped.categoryName;
          existing.excerpt = mapped.excerpt;
          if (post.imageUrl && !/pakistantourntravel\.com/i.test(post.imageUrl)) existing.image = mapped.image;
          existing.updatedAt = mapped.updatedAt;
          if (editedInAdmin) existing.content = mapped.content;
          changed = true;
        } else {
          newArticles.push(mapped);
        }
      });
      if (newArticles.length) {
        articles = [...newArticles, ...articles];
        changed = true;
      }
      if (changed) {
        renderArticles();
        const slug = new URLSearchParams(window.location.search).get("article");
        if (slug && (!currentArticle || currentArticle.id === slug)) openArticle(slug, false);
        else if (currentArticle) renderRelated(currentArticle);
      }
    },
  };

  blogGrid.removeAttribute("aria-busy");
  renderArticles();
  const initialSlug = new URLSearchParams(window.location.search).get("article");
  if (initialSlug) openArticle(initialSlug, false);
}

const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const contactName = document.getElementById("contact-name");
  const contactPhone = document.getElementById("contact-phone");
  const contactMessage = document.getElementById("contact-message");
  guardNamePhoneInputs(contactName, contactPhone);
  function validateContact() {
    const checks = [
      setFieldError(contactName, "contact-name-error", validPersonName(contactName.value) ? "" : "Please enter your real name using alphabets only (minimum 3 letters, no numbers)."),
      setFieldError(contactPhone, "contact-phone-error", validPkPhone(contactPhone.value) ? "" : "Please enter a valid Pakistani mobile number, e.g. 0340 4762507."),
      setFieldError(contactMessage, "contact-message-error", contactMessage.value.trim().length >= 10 ? "" : "Please write a message of at least 10 characters."),
    ];
    return checks.every(Boolean);
  }
  [contactName, contactPhone, contactMessage].forEach((el) => el.addEventListener("blur", validateContact));
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateContact()) {
      showToast("Please fix the highlighted fields.", "error");
      contactForm.querySelector(".input-invalid")?.focus();
      return;
    }
    const name = contactName.value.trim();
    const phone = normalizePkPhone(contactPhone.value);
    const subject = document.getElementById("contact-subject").value;
    const message = contactMessage.value.trim();
    const whatsappMessage = [
      "Hello SairKarLo,",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Subject: ${subject}`,
      `Message: ${message}`,
    ].join("\n");
    const submitBtn = contactForm.querySelector('[type="submit"]');
    setButtonLoading(submitBtn, true, "Opening WhatsApp...");
    window.open(`https://wa.me/923404762507?text=${encodeURIComponent(whatsappMessage)}`, "_blank", "noopener,noreferrer");
    showToast("Opening WhatsApp with your message ready to send.");
    window.setTimeout(() => setButtonLoading(submitBtn, false), 900);
  });
}

const SAIRKARLO_API_URL =
  window.SAIRKARLO_API_URL ||
  (["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? "http://localhost:5000/api"
    : "https://sairkarlo-api.vercel.app/api");

async function fetchFromApi(path) {
  if (!SAIRKARLO_API_URL) return null;
  try {
    const response = await fetch(`${SAIRKARLO_API_URL}${path}`);
    if (!response.ok) return null;
    const result = await response.json();
    return result.success ? result.data : null;
  } catch (error) {
    return null;
  }
}

function formatPKR(amount) {
  return `PKR ${Number(amount).toLocaleString("en-PK")}`;
}

async function syncHotelsFromApi() {
  const grid = document.getElementById("hotel-grid");
  const featured = Array.from(document.querySelectorAll(".hotel-card"));
  if (!grid && !featured.length) return;
  if (grid) markApiLoading(grid);
  const hotels = await fetchFromApi("/hotels");
  if (!hotels || hotels.length === 0) return;
  const cards = [...(grid ? Array.from(grid.querySelectorAll("[data-hotel-card]")) : []), ...featured];
  hotels.forEach((hotel) => {
    const card = cards.find((item) => item.querySelector("h3")?.textContent.trim().toLowerCase() === hotel.name.toLowerCase());
    if (!card) return;
    card.dataset.destination = hotel.destination;
    card.dataset.price = hotel.pricePerNight;
    card.dataset.rating = hotel.rating;
    card.dataset.amenities = (hotel.amenities || []).join(" ").toLowerCase();
    const price = card.querySelector(".hotel-price");
    if (price) price.innerHTML = `${formatPKR(hotel.pricePerNight)} <span>/ night</span>`;
    const checked = card.querySelector("[data-rate-checked-hotel]");
    const checkedLabel = formatUpdatedDate(hotel.rateLastChecked || hotel.updatedAt);
    if (checked) {
      checked.textContent = checkedLabel ? `Rate last checked: ${checkedLabel}` : "";
      checked.hidden = !checkedLabel;
    } else if (checkedLabel) {
      const checkedEl = document.createElement("p");
      checkedEl.className = "rate-checked";
      checkedEl.setAttribute("data-rate-checked-hotel", "");
      checkedEl.textContent = `Rate last checked: ${checkedLabel}`;
      (card.querySelector(".hotel-listing-footer, .hotel-footer") || card).appendChild(checkedEl);
    }
    const suitable = Array.isArray(hotel.suitableFor) ? hotel.suitableFor.join(", ") : String(hotel.suitableFor || "").trim();
    const familyText = hotel.familyFriendly === true || /^(yes|true)$/i.test(String(hotel.familyFriendly || ""))
      ? (suitable ? `Family friendly • Suitable for ${suitable}` : "Family friendly")
      : suitable ? `Suitable for ${suitable}` : "";
    let familyBadge = card.querySelector(".family-badge");
    if (familyText && !familyBadge) {
      familyBadge = document.createElement("p");
      familyBadge.className = "family-badge";
      const anchor = card.querySelector(".amenities");
      if (anchor) anchor.before(familyBadge);
      else (card.querySelector(".hotel-listing-body, .hotel-body") || card).appendChild(familyBadge);
    }
    if (familyBadge) { familyBadge.textContent = familyText; familyBadge.hidden = !familyText; }
    const row = card.querySelector(".hotel-rating-row");
    const label = ratingLabel(hotel.rating, hotel.reviewsCount);
    if (row) row.innerHTML = label
      ? `<span class="stars" aria-label="Rated ${hotel.rating} out of 5">${starMarkup(hotel.rating)}</span><span>Guest rating ${label}</span>`
      : `<span class="reviews-note">Guest reviews coming soon</span>`;
    const badge = card.querySelector(".rating-badge");
    if (badge) badge.textContent = label ? `★ ${label}` : "Featured stay";
    const note = card.querySelector(".reviews-note");
    if (note && label) note.textContent = `Guest rating ${label}`;
    const hotelImg = card.querySelector("img");
    if (hotelImg && hotel.imageUrl && !/pakistantourntravel\.com/i.test(hotel.imageUrl)) hotelImg.src = hotel.imageUrl;
    const amenities = card.querySelector(".amenities");
    if (amenities && hotel.amenities?.length) amenities.innerHTML = hotel.amenities.map((item) => `<li>${item}</li>`).join("");
  });
  document.documentElement.dataset.apiHotels = "connected";
}

async function syncCarsFromApi() {
  const grid = document.getElementById("car-grid");
  if (!grid) return;
  markApiLoading(grid);
  const cars = await fetchFromApi("/cars");
  if (!cars || cars.length === 0) return;

  const cards = Array.from(grid.querySelectorAll("[data-car-card]"));
  cars.forEach((car) => {
    const card = cards.find(
      (item) => (item.dataset.carName || "").toLowerCase() === car.name.toLowerCase()
    );
    if (!card) return;
    card.dataset.category = car.category;
    card.dataset.route = typeof car.route === "string" ? car.route : "";
    card.dataset.routeType = car.routeType === "specific" ? "specific" : "all";
    card.dataset.routes = Array.isArray(car.routes) ? car.routes.join("|") : "";
    card.dataset.seats = car.seats;
    card.dataset.price = car.pricePerDay;
    const price = card.querySelector(".car-price");
    if (price) {
      price.innerHTML = `${formatPKR(car.pricePerDay)} <span>/ day</span><small>Driver included</small>`;
    }
    const checkedCar = card.querySelector("[data-rate-checked-car]");
    const checkedCarLabel = formatUpdatedDate(car.rateLastChecked || car.updatedAt);
    if (checkedCar && checkedCarLabel) checkedCar.textContent = `Rate last checked: ${checkedCarLabel}`;
    const inclusionText = (value) => {
      if (value === true || /^(yes|true|included)$/i.test(String(value || "").trim())) return "Included";
      if (value === false || /^(no|false|not included)$/i.test(String(value || "").trim())) return "Not included";
      const text = String(value ?? "").trim();
      return text || "Confirm on WhatsApp";
    };
    let inclusions = card.querySelector(".car-inclusions");
    if (!inclusions) {
      inclusions = document.createElement("p");
      inclusions.className = "car-inclusions";
      (card.querySelector(".car-footer") || card).appendChild(inclusions);
    }
    inclusions.textContent = `Fuel: ${inclusionText(car.fuelIncluded)} • Driver food/stay: ${inclusionText(car.driverFoodStay)}`;
    const carImg = card.querySelector("img");
    if (carImg && car.imageUrl && !/pakistantourntravel\.com/i.test(car.imageUrl)) carImg.src = car.imageUrl;
    const specs = card.querySelectorAll(".car-specs li strong");
    if (specs[0]) specs[0].textContent = `${car.seats} Seats`;
    if (specs[1] && car.bags) specs[1].textContent = `${car.bags} Bags`;
    if (specs[2]) specs[2].textContent = car.ac ? "AC" : "Non-AC";
    if (specs[3] && car.transmission) specs[3].textContent = car.transmission;
  });
  document.documentElement.dataset.apiCars = "connected";
  document.dispatchEvent(new CustomEvent("sairkarlo:cars-synced"));
}

async function syncRoadStatusFromApi() {
  if (typeof destinationData === "undefined") return;
  document.querySelectorAll("[data-road-badge]").forEach((badge) => {
    const local = destinationData[badge.dataset.roadBadge];
    if (!local) return;
    const icon = badge.querySelector(".traffic-light");
    if (icon) icon.dataset.roadState = local.roadStatus || "unknown";
    const text = badge.querySelector("[data-road-text]");
    if (text) text.textContent = { open: "Road Open", closed: "Road Closed", seasonal: "Seasonal — Check Before Travel" }[local.roadStatus] || "Road Status";
    paintRoadAlert(badge.querySelector("[data-road-alert]"), local.roadStatus || "unknown");
  });
  const statuses = await fetchFromApi("/road-status");
  if (!statuses || statuses.length === 0) return;

  statuses.forEach((item) => {
    if (destinationData[item.slug]) {
      destinationData[item.slug].roadStatus = item.roadStatus;
      if (item.updatedAt) destinationData[item.slug].roadUpdatedAt = item.updatedAt;
      if (item.imageUrl) destinationData[item.slug].image = item.imageUrl;
      if (item.roadNote) destinationData[item.slug].roadText = item.roadNote;
      if (item.rating) destinationData[item.slug].rating = item.rating;
      destinationData[item.slug].reviewsCount = item.reviewsCount || 0;
    }
  });
  const statusWords = { open: "Road Open", closed: "Road Closed", seasonal: "Seasonal — Check Before Travel", unknown: "Road Status" };
  document.querySelectorAll("[data-road-badge]").forEach((badge) => {
    const item = statuses.find((entry) => entry.slug === badge.dataset.roadBadge);
    const icon = badge.querySelector(".traffic-light");
    if (item && icon) icon.dataset.roadState = item.roadStatus || "unknown";
    const text = badge.querySelector("[data-road-text]");
    if (item && text) text.textContent = statusWords[item.roadStatus] || "Road Status";
    if (item) paintRoadAlert(badge.querySelector("[data-road-alert]"), item.roadStatus || "unknown");
    badge.setAttribute("aria-label", `${item?.name || ""} ${text?.textContent || "Road Status"}`);
  });
  statuses.forEach((item) => {
    const label = formatUpdatedDate(item.updatedAt);
    document.querySelectorAll(`[data-road-updated="${item.slug}"]`).forEach((el) => {
      el.textContent = label ? `Road updated: ${label} • Confirm on WhatsApp` : "Road updates — confirm on WhatsApp before travel";
    });
    document.querySelectorAll(`[data-rate-checked="${item.slug}"]`).forEach((el) => {
      if (label) el.textContent = `Rates last checked: ${label}`;
    });
  });
  if (typeof renderDestination === "function" && currentDestinationKey) {
    renderDestination(currentDestinationKey);
  }
  document.documentElement.dataset.apiRoadStatus = "connected";
  document.dispatchEvent(new CustomEvent("sairkarlo:road-status"));
}


function safeContentImageUrl(value) {
  const url = String(value || "").trim();
  if (!url || /[\s"'\\]/.test(url)) return "";
  if (/pakistantourntravel\.com/i.test(url)) return ""; // broken external host: keep own local image
  if (/^(https?:\/\/|data:image\/(jpeg|png|webp);base64,)/.test(url)) return url;
  return "";
}

function applyHeroTitle(element, title) {
  const clean = String(title || "").trim();
  if (!clean) return;
  const splitAt = clean.indexOf(". ");
  if (splitAt > 0 && splitAt < clean.length - 2) {
    element.textContent = "";
    element.append(document.createTextNode(clean.slice(0, splitAt + 1)));
    element.append(document.createElement("br"));
    const span = document.createElement("span");
    span.className = "hero-underline";
    span.textContent = clean.slice(splitAt + 2);
    element.append(span);
  } else {
    element.textContent = clean;
  }
}

// Home page text and pictures from Admin Panel > Home Content. The built-in
// copy/pictures are already on the page, so if the API is slow or down the
// visitor still sees the complete home page; API values replace them after.
async function syncHomeContentFromApi() {
  if (!document.querySelector("[data-home], [data-home-img], [data-trust], #emergency-grid")) return;
  const content = await fetchFromApi("/content/home");
  if (!content) return;
  document.querySelectorAll("[data-home]").forEach((element) => {
    const value = content[element.dataset.home];
    if (typeof value !== "string" || !value.trim()) return;
    if (element.dataset.home === "heroTitle") applyHeroTitle(element, value);
    else element.textContent = value.trim();
  });
  document.querySelectorAll("[data-trust]").forEach((element) => { const value = content[element.dataset.trust]; if (typeof value === "string" && value.trim()) element.textContent = value.trim(); });
  document.querySelectorAll("[data-home-img]").forEach((img) => {
    const url = safeContentImageUrl(content[img.dataset.homeImg]);
    if (url) img.src = url;
  });
  if (content.emergencyNumbers != null && String(content.emergencyNumbers).trim() !== "") {
    window.__sairkarloEmergencyNumbers = content.emergencyNumbers;
    if (typeof window.__sairkarloRenderEmergency === "function") window.__sairkarloRenderEmergency();
  }
  const heroImage = safeContentImageUrl(content.heroImageUrl);
  if (heroImage) {
    document.documentElement.style.setProperty("--sairkarlo-hero-image", `url("${heroImage}")`);
  }
  document.documentElement.dataset.apiHomeContent = "connected";
}

function setLocationText(element, text) {
  if (!element || !text) return;
  const icon = element.querySelector("svg");
  element.textContent = "";
  if (icon) element.append(icon, document.createTextNode(" " + text));
  else element.textContent = text;
}

// Destinations from Admin Panel > Destinations: photo, description, best
// time, attractions and road data. Hardcoded destination
// content stays as fallback until API values arrive.
function genericDestination(item, slug) {
  const name = item.name || slug;
  const image = safeContentImageUrl(item.imageUrl) || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80";
  return {
    name, shortName: name, region: item.region || "Pakistan", rating: item.rating || "",
    reviewsCount: item.reviewsCount || 0, altitude: item.altitude ? `Altitude: ${item.altitude}` : "Altitude: —",
    days: item.bestDays ? `Best for ${item.bestDays}` : "Best for 3–5 Days", travellers: "Family & Nature",
    image, lat: item.latitude || null, lon: item.longitude || null,
    roadTitle: `${name} Road`, roadStatus: item.roadStatus || "unknown", roadUpdatedAt: item.updatedAt || null,
    roadText: item.roadNote || "Confirm the latest road update on WhatsApp before departure.",
    about: item.description || item.shortDescription || `${name} is a beautiful destination in Pakistan. Confirm hotels, cars and road status on WhatsApp before travel.`,
    tags: Array.isArray(item.tags) && item.tags.length ? item.tags : ["Scenic Views", "Nature", "Local Culture"],
    bestTime: item.bestTime ? (/^best/i.test(item.bestTime) ? item.bestTime : `Best: ${item.bestTime}`) : "Best: confirm season on WhatsApp before travel.",
    costs: [["Transport (Shared)", "Confirm"], ["Hotel (Mid-Range)", "Confirm"], ["Food & Drinks", "Confirm"], ["Tours & Entry Fees", "Confirm"]],
    total: "Use Budget Planner",
    places: (Array.isArray(item.attractions) && item.attractions.length ? item.attractions : [name]).map((place) => [place, item.region || name, image]),
    guide: [["When to Go", item.bestTime || "Confirm the best season on WhatsApp before travel."],
      ["What to Carry", "Warm jacket, comfortable walking shoes, sunglasses, sunscreen, power bank and basic medicines."],
      ["Local Respect", "Dress modestly in villages, ask before photographing people and keep viewpoints clean."],
      ["Travel Tip", "Confirm road status, hotel and car availability on WhatsApp before setting out."]],
    hotels: [],
  };
}

function ensureDestinationUi(item, slug) {
  const name = item.name || slug;
  const image = safeContentImageUrl(item.imageUrl);
  // Home card (clone an existing destination card)
  const homeGrid = document.querySelector(".destination-grid");
  if (homeGrid && !document.querySelector(`[data-home-destination="${slug}"]`)) {
    const template = homeGrid.querySelector("[data-home-destination]");
    if (template) {
      const card = template.cloneNode(true);
      card.id = slug; card.dataset.homeDestination = slug;
      const badge = card.querySelector("[data-road-badge]"); if (badge) badge.dataset.roadBadge = slug;
      card.querySelectorAll("[data-road-updated]").forEach((el) => el.dataset.roadUpdated = slug);
      card.querySelectorAll("[data-rate-checked]").forEach((el) => el.dataset.rateChecked = slug);
      const img = card.querySelector(".card-media img"); if (img && image) img.src = image;
      if (img) img.alt = `${name} destination`;
      const title = card.querySelector("h3"); if (title) title.textContent = name;
      const fav = card.querySelector(".favorite"); if (fav) fav.setAttribute("aria-label", `Save ${name}`);
      const plan = card.querySelector(".plan-budget-btn"); if (plan) plan.href = `budget-planner.html?destination=${encodeURIComponent(slug)}`;
      homeGrid.appendChild(card);
    }
  }
  // Destinations picker card + filter chip + switcher chip
  const pickerGrid = document.querySelector(".destination-picker-grid");
  if (pickerGrid && !document.querySelector(`[data-destination-card="${slug}"]`)) {
    const template = pickerGrid.querySelector("[data-destination-card]");
    if (template) {
      const card = template.cloneNode(true);
      card.id = slug; card.dataset.destinationCard = slug;
      card.querySelectorAll("[data-destination]").forEach((b) => b.dataset.destination = slug);
      const img = card.querySelector(".destination-choice-media img"); if (img && image) img.src = image;
      if (img) img.alt = `${name} destination`;
      const title = card.querySelector("h3"); if (title) title.textContent = name;
      const explore = card.querySelector(".explore-destination");
      if (explore) explore.innerHTML = `Explore ${name} <svg class="icon icon-sm" aria-hidden="true"><use href="#icon-arrow-right"></use></svg>`;
      const fav = card.querySelector(".favorite"); if (fav) fav.setAttribute("aria-label", `Save ${name}`);
      const plan = card.querySelector(".plan-budget-link"); if (plan) plan.href = `budget-planner.html?destination=${encodeURIComponent(slug)}`;
      pickerGrid.appendChild(card);
    }
  }
  const filterBar = document.querySelector(".destination-filter");
  if (filterBar && !filterBar.querySelector(`[data-filter="${slug}"]`)) {
    const chip = document.createElement("button");
    chip.className = "filter-chip"; chip.type = "button"; chip.dataset.filter = slug; chip.textContent = name;
    filterBar.appendChild(chip);
  }
  const switcher = document.querySelector(".destination-switcher");
  if (switcher && !switcher.querySelector(`[data-switch-destination="${slug}"]`)) {
    const chip = document.createElement("button");
    chip.type = "button"; chip.dataset.switchDestination = slug; chip.textContent = name;
    switcher.appendChild(chip);
  }
  // Hotels: hero select + filter checkbox (never pre-checked)
  const heroSelect = document.getElementById("hero-destination");
  if (heroSelect && !heroSelect.querySelector(`option[value="${slug}"]`)) {
    const option = document.createElement("option"); option.value = slug; option.textContent = name;
    heroSelect.appendChild(option);
  }
  const firstFilter = document.querySelector(".destination-filter");
  if (firstFilter && !document.querySelector(`.destination-filter[value="${slug}"]`)) {
    const label = firstFilter.closest("label");
    if (label) {
      const clone = label.cloneNode(true);
      const input = clone.querySelector(".destination-filter");
      input.value = slug; input.checked = false;
      const span = clone.querySelector("span");
      if (span) { span.childNodes.forEach((n) => { if (n.nodeType === 3) n.textContent = ` ${name}`; }); }
      const small = clone.querySelector("small"); if (small) small.textContent = "0";
      label.parentElement.appendChild(clone);
    }
  }
  // Car Rental destination select
  const rentSelect = document.getElementById("rent-destination");
  const rentSlugify = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (rentSelect && ![...rentSelect.options].some((o) => {
    const os = rentSlugify(o.textContent);
    return os === slug || os.startsWith(slug + "-") || slug.startsWith(os + "-");
  })) {
    const option = document.createElement("option"); option.textContent = name;
    rentSelect.appendChild(option);
  }
  // Budget Planner destination button + generic estimated rates
  const budgetButton = document.querySelector("[data-budget-destination]");
  if (budgetButton && !document.querySelector(`[data-budget-destination="${slug}"]`)) {
    const clone = budgetButton.cloneNode(true);
    clone.dataset.budgetDestination = slug; clone.classList.remove("active");
    const img = clone.querySelector("img"); if (img && image) img.src = image;
    if (img) img.alt = name;
    const strong = clone.querySelector("strong"); if (strong) strong.textContent = name;
    const small = clone.querySelector("small"); if (small) small.textContent = item.region || "Pakistan";
    budgetButton.parentElement.appendChild(clone);
  }
  if (window.__sairkarloBudgetData && !window.__sairkarloBudgetData[slug]) {
    // New destination: food/activities from Budget Rates (own or default);
    // hotel/car start as hidden fallbacks and are replaced by actual
    // listing rates as soon as listings load (applyListingRates).
    const fb = window.__sairkarloFallbackRates;
    const own = (window.__sairkarloDestinationBudgetRates || {})[slug];
    const pickRate = (v, fallback) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : fallback);
    window.__sairkarloBudgetData[slug] = {
      name,
      hotel: { budget: 3500, standard: 6000, luxury: 10000 },
      hotelSource: { budget: "estimated (no hotel listing yet)", standard: "estimated (no hotel listing yet)", luxury: "estimated (no hotel listing yet)" },
      transport: { private: 9000, coaster: 20000, bus: 10000 },
      transportSource: { private: "estimated (no car listing yet)", coaster: "estimated (no coaster listing yet)", bus: "estimated bus fare" },
      roundTripKm: slug.includes("swat") ? 700 : 900,
      food: own ? { simple: pickRate(own.foodSimple, 1500), standard: pickRate(own.foodStandard, 2500), premium: pickRate(own.foodPremium, 4000) }
        : fb && fb.food ? { ...fb.food } : { simple: 1500, standard: 2500, premium: 4000 },
      activitiesPerPersonDay: own ? pickRate(own.activitiesPerPersonDay, 1500) : fb ? fb.activitiesPerPersonDay : 1500,
    };
    if (typeof window.__sairkarloApplyListingRates === "function") window.__sairkarloApplyListingRates();
  }
  // Packing Planner destination button (registered by packing module)
  if (typeof window.__sairkarloRegisterPackingDestination === "function") {
    window.__sairkarloRegisterPackingDestination(item, slug);
  }
}

async function syncDestinationsFromApi() {
  const items = await fetchFromApi("/destinations");
  if (!items || !items.length) return;
  items.forEach((item) => {
    const slug = String(item.slug || "").toLowerCase();
    if (!slug) return;
    if (!destinationData[slug]) destinationData[slug] = genericDestination(item, slug);
    const local = destinationData[slug];
    ensureDestinationUi(item, slug);
    if (item.name) { local.name = item.name; local.shortName = local.shortName || item.name; }
    if (item.region) local.region = /pakistan/i.test(item.region) ? item.region : `${item.region}, Pakistan`;
    const image = safeContentImageUrl(item.imageUrl);
    if (image) local.image = image;
    if (item.description) local.about = item.description;
    else if (item.shortDescription && !local.about) local.about = item.shortDescription;
    if (item.bestTime) local.bestTime = /^best/i.test(item.bestTime) ? item.bestTime : `Best: ${item.bestTime}`;
    if (item.bestDays) local.days = `Best for ${String(item.bestDays).replace(/days/i, "Days")}`;
    if (item.altitude) local.altitude = /^altitude/i.test(item.altitude) ? item.altitude : `Altitude: ${item.altitude}`;
    if (Array.isArray(item.tags) && item.tags.length) local.tags = item.tags;
    if (Array.isArray(item.attractions) && item.attractions.length) {
      local.places = item.attractions.map((name, index) => {
        const previous = local.places[index] || [];
        return [name, previous[1] || local.region.replace(", Pakistan", ""), previous[2] || local.image];
      });
    }
    if (item.roadStatus) local.roadStatus = item.roadStatus;
    if (item.emergencyNumbers != null && String(item.emergencyNumbers).trim() !== "") local.emergencyNumbers = item.emergencyNumbers;
    if (item.roadNote) local.roadText = item.roadNote;
    if (item.updatedAt) local.roadUpdatedAt = item.updatedAt;
    if (item.rating) local.rating = item.rating;
    local.reviewsCount = item.reviewsCount || 0;

    const homeCard = document.querySelector(`[data-home-destination="${slug}"]`);
    if (homeCard) {
      const img = homeCard.querySelector(".card-media img");
      if (img && image) img.src = image;
      const title = homeCard.querySelector("h3");
      if (title && item.name) title.textContent = item.name;
      if (item.region) setLocationText(homeCard.querySelector(".location"), item.region);
      const plan = homeCard.querySelector(".plan-budget-btn");
      if (plan) plan.href = `budget-planner.html?destination=${encodeURIComponent(slug)}`;
      const badge = homeCard.querySelector("[data-road-badge]");
      if (badge) {
        const icon = badge.querySelector(".traffic-light");
        if (icon) icon.dataset.roadState = item.roadStatus || "unknown";
        const text = badge.querySelector("[data-road-text]");
        if (text) text.textContent = { open: "Road Open", closed: "Road Closed", seasonal: "Seasonal — Check Before Travel" }[item.roadStatus] || "Road Status";
        paintRoadAlert(badge.querySelector("[data-road-alert]"), item.roadStatus || "unknown");
      }
    }

    const choiceCard = document.querySelector(`[data-destination-card="${slug}"]`);
    if (choiceCard) {
      const img = choiceCard.querySelector(".destination-choice-media img");
      if (img && image) img.src = image;
      const title = choiceCard.querySelector("h3");
      if (title && item.name) title.textContent = item.name;
      if (item.region) setLocationText(choiceCard.querySelector(".location"), item.region);
      const desc = choiceCard.querySelector(".destination-choice-body > p:not(.location)");
      if (desc && item.shortDescription) desc.textContent = item.shortDescription;
      const meta = choiceCard.querySelector(".choice-meta");
      if (meta && item.bestDays) {
        const span = meta.querySelector("span");
        if (span) span.textContent = `Best for ${String(item.bestDays).toLowerCase()}`;
      }
      const plan = choiceCard.querySelector(".plan-budget-link");
      if (plan) plan.href = `budget-planner.html?destination=${encodeURIComponent(slug)}`;
      const roadBtn = choiceCard.querySelector(".road-button .traffic-light");
      if (roadBtn) roadBtn.dataset.roadState = item.roadStatus || "unknown";
    }
  });
  // Deep link to a newly added destination: destinations.html#swat
  const hash = window.location.hash.replace("#", "");
  if (hash && destinationData[hash] && document.getElementById("destination-detail") && currentDestinationKey !== hash) {
    const chip = document.querySelector(`[data-switch-destination="${hash}"]`);
    if (chip) chip.click();
  }
  if (typeof renderDestination === "function" && currentDestinationKey) {
    renderDestination(currentDestinationKey);
  }
  if (typeof window.__sairkarloRenderEmergency === "function") window.__sairkarloRenderEmergency();
  if (typeof bindFavoriteButtons === "function") bindFavoriteButtons();
  // ?destination=<slug> deep links for Admin-added destinations (e.g.
  // swat-valley): options/buttons only exist after this API sync.
  const destParam = new URLSearchParams(window.location.search).get("destination");
  if (destParam) {
    const slug = destParam.toLowerCase();
    const budgetBtn = document.querySelector(`[data-budget-destination="${CSS.escape(slug)}"]`);
    if (budgetBtn && !document.querySelector("[data-budget-destination].active")) budgetBtn.click();
    const hotelFilter = document.querySelector(`.destination-filter[value="${CSS.escape(slug)}"]`);
    if (hotelFilter && !hotelFilter.checked) {
      hotelFilter.checked = true;
      hotelFilter.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const heroSelect = document.getElementById("hero-destination");
    if (heroSelect && [...heroSelect.options].some((o) => o.value === slug)) heroSelect.value = slug;
    const rentSelect = document.getElementById("rent-destination");
    if (rentSelect) {
      const slugify = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const match = [...rentSelect.options].find((o) =>
        o.value.toLowerCase() === slug || slugify(o.textContent) === slug ||
        slugify(o.textContent).startsWith(slug + "-") || slug.startsWith(slugify(o.textContent) + "-"));
      if (match && rentSelect.value !== match.value) {
        rentSelect.value = match.value;
        rentSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  }
  document.documentElement.dataset.apiDestinations = "connected";
}

syncHotelsFromApi();
syncCarsFromApi();
syncRoadStatusFromApi();
syncBlogFromApi();
syncHomeContentFromApi();
syncDestinationsFromApi();

async function syncBlogFromApi() {
  const grid = document.getElementById("blog-grid");
  if (!grid) return;
  markApiLoading(grid);
  const posts = await fetchFromApi("/blog");
  if (!posts || !posts.length) return;
  if (window.SairKarLoBlog?.mergeApiArticles) window.SairKarLoBlog.mergeApiArticles(posts);
  document.documentElement.dataset.apiBlog = "connected";
}


(function initOnlineBooking() {
  const apiUrl = typeof SAIRKARLO_API_URL !== "undefined" ? SAIRKARLO_API_URL : "";
  const modal = document.createElement("div");
  modal.className = "booking-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="booking-modal-card" role="dialog" aria-modal="true" aria-label="Online booking request">
      <button class="booking-modal-close" type="button" aria-label="Close">×</button>
      <h3>Request Booking</h3>
      <p id="booking-item-name"></p>
      <p class="booking-inquiry-note">This is a booking inquiry. It is not a confirmed booking until the hotel confirms availability.</p>
      <form id="booking-form" novalidate>
        <label>Your Name <input name="customerName" required placeholder="Full name" autocomplete="name"><small class="field-error" id="booking-name-error" aria-live="polite"></small></label>
        <label>Phone / WhatsApp <input name="phone" required placeholder="03xx xxxxxxx" autocomplete="tel" inputmode="tel"><small class="field-error" id="booking-phone-error" aria-live="polite"></small></label>
        <label>Email <input name="email" type="email" placeholder="you@example.com" autocomplete="email"><small class="field-error" id="booking-email-error" aria-live="polite"></small></label>
        <label>Travel Date <input name="travelDate" type="date"></label>
        <label>Guests <input name="guests" type="number" min="1" value="2"></label>
        <label>Message <textarea name="message" rows="3" placeholder="Any special request?"></textarea></label>
        <button class="btn btn-yellow booking-submit" type="submit">Send Booking Request</button>
        <div id="booking-result" class="booking-result" aria-live="polite"></div>
      </form>
    </div>`;
  document.body.appendChild(modal);

  let currentItem = "";
  const result = modal.querySelector("#booking-result");

  function openBookingModal(link) {
    const card = link.closest("article, .hotel-card, .car-card, .destination-card, .hotel-detail");
    currentItem = card?.querySelector("h3, h1")?.textContent.trim() || "SairKarLo Booking";
    modal.querySelector("#booking-item-name").textContent = currentItem;
    result.textContent = "";
    result.classList.remove("booking-result-success");
    try {
      const savedUser = JSON.parse(localStorage.getItem("sairkarloUser") || "null");
      if (savedUser) {
        const form = modal.querySelector("#booking-form");
        if (savedUser.name) form.elements.customerName.value = savedUser.name;
        if (savedUser.phone) form.elements.phone.value = savedUser.phone;
        if (savedUser.email && form.elements.email) form.elements.email.value = savedUser.email;
      }
    } catch (error) {}
    try {
      const q = JSON.parse(localStorage.getItem("sairkarloHotelInquiry") || "{}");
      const form = modal.querySelector("#booking-form");
      if (q.checkin) form.elements.travelDate.value = q.checkin;
      if (q.guests) form.elements.guests.value = q.guests;
      const extra = [q.checkout ? `Check-out: ${q.checkout}` : "", q.rooms ? `Rooms: ${q.rooms}` : ""].filter(Boolean).join("\n");
      if (extra && !form.elements.message.value.includes(extra)) form.elements.message.value = extra;
    } catch (error) {}
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeBookMenus(except) {
    document.querySelectorAll(".book-menu-wrap.open").forEach((wrap) => {
      if (wrap === except) return;
      wrap.classList.remove("open");
      wrap.querySelector(".book-menu-button")?.setAttribute("aria-expanded", "false");
      const menu = wrap.querySelector(".book-menu");
      if (menu) menu.hidden = true;
    });
  }

  function enhanceBookLink(link) {
    if (link.dataset.bookEnhanced) return;
    link.dataset.bookEnhanced = "true";
    link.hidden = true;
    link.setAttribute("aria-hidden", "true");
    link.tabIndex = -1;
    const wrap = document.createElement("span");
    wrap.className = "book-menu-wrap";
    wrap.innerHTML = `
      <button type="button" class="book-menu-button" aria-haspopup="menu" aria-expanded="false">Book <span class="book-menu-chevron" aria-hidden="true">⌄</span></button>
      <span class="book-menu" role="menu" hidden>
        <button type="button" class="book-menu-option" role="menuitem">Online</button>
        <a class="book-menu-option book-menu-whatsapp" role="menuitem" target="_blank" rel="noopener">WhatsApp</a>
      </span>`;
    link.insertAdjacentElement("afterend", wrap);
    const toggle = wrap.querySelector(".book-menu-button");
    const menu = wrap.querySelector(".book-menu");
    const whatsapp = wrap.querySelector(".book-menu-whatsapp");
    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = menu.hidden;
      closeBookMenus(wrap);
      whatsapp.href = link.href;
      menu.hidden = !willOpen;
      wrap.classList.toggle("open", willOpen);
      toggle.setAttribute("aria-expanded", String(willOpen));
    });
    wrap.querySelector(".book-menu-option").addEventListener("click", () => {
      closeBookMenus();
      openBookingModal(link);
    });
    whatsapp.addEventListener("click", () => { whatsapp.href = link.href; closeBookMenus(); });
  }

  function enhanceBookLinks(scope) {
    (scope || document).querySelectorAll('a[href*="wa.me"]').forEach((link) => {
      if (/^\s*book\b/i.test(link.textContent) && !link.closest(".nav-actions, .site-header, .site-footer, .book-menu")) {
        enhanceBookLink(link);
      }
    });
  }
  enhanceBookLinks(document);
  new MutationObserver(() => enhanceBookLinks(document)).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", (event) => { if (!event.target.closest(".book-menu-wrap")) closeBookMenus(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeBookMenus(); });

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  modal.querySelector(".booking-modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });

  guardNamePhoneInputs(modal.querySelector('[name="customerName"]'), modal.querySelector('[name="phone"]'));
  modal.querySelector("#booking-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    const nameOk = setFieldError(form.elements.customerName, "booking-name-error", validPersonName(form.elements.customerName.value) ? "" : "Please enter your real name using alphabets only (minimum 3 letters, no numbers).");
    const phoneOk = setFieldError(form.elements.phone, "booking-phone-error", validPkPhone(form.elements.phone.value) ? "" : "Please enter a valid Pakistani mobile number, e.g. 0340 4762507.");
    const emailValue = form.elements.email.value.trim();
    const emailOk = setFieldError(form.elements.email, "booking-email-error", !emailValue || validEmailAddress(emailValue) ? "" : "Please enter a valid email address.");
    const guestsValue = Number(form.elements.guests.value);
    const guestsOk = Number.isInteger(guestsValue) && guestsValue >= 1 && guestsValue <= 50;
    if (!guestsOk) showToast("Guests must be between 1 and 50.", "error");
    if (!nameOk || !phoneOk || !emailOk || !guestsOk) {
      result.textContent = "Please fix the highlighted fields.";
      form.querySelector(".input-invalid")?.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(event.target).entries());
    data.customerName = data.customerName.trim();
    data.phone = normalizePkPhone(data.phone);
    data.email = emailValue.toLowerCase();
    data.itemName = currentItem;
    data.bookingType = /hotel|inn|resort|lodge|huts|chalet/i.test(currentItem) ? "hotel" : "car";
    if (!apiUrl) {
      result.textContent = "Online booking will start soon. Please book on WhatsApp for now.";
      return;
    }
    const submitBtn = event.target.querySelector('[type="submit"]');
    setButtonLoading(submitBtn, true, "Sending booking...");
    try {
      const response = await fetch(`${apiUrl}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(localStorage.getItem("sairkarloUserToken") ? { Authorization: `Bearer ${localStorage.getItem("sairkarloUserToken")}` } : {}) },
        body: JSON.stringify(data),
      });
      const saved = await response.json();
      if (!response.ok) throw new Error(saved.message || "Booking failed");
      const bookingCode = saved.data.bookingCode;
      const isLoggedIn = Boolean(localStorage.getItem("sairkarloUserToken"));
      const whatsappText = `Assalam-o-Alaikum, I just sent a booking request for ${currentItem}. My booking code is ${bookingCode}. Please confirm availability.`;
      result.classList.add("booking-result-success");
      result.replaceChildren();

      const received = document.createElement("p");
      const receivedStrong = document.createElement("strong");
      receivedStrong.textContent = "Booking request received.";
      const codeStrong = document.createElement("strong");
      codeStrong.textContent = bookingCode;
      received.append(receivedStrong, " Your booking code is ", codeStrong, ".");

      const confirmNote = document.createElement("p");
      confirmNote.textContent = "We will contact you on WhatsApp within 24 hours to confirm your booking.";

      const trackNote = document.createElement("p");
      trackNote.textContent = isLoggedIn
        ? "You can see your booking status anytime in your Dashboard > My Bookings."
        : "Login / Sign Up to track future bookings in your dashboard.";

      const actions = document.createElement("div");
      actions.className = "booking-success-actions";
      const trackLink = document.createElement("a");
      trackLink.className = "btn btn-green booking-track-btn";
      trackLink.href = isLoggedIn ? "dashboard.html#bookings" : "auth.html";
      trackLink.textContent = isLoggedIn ? "View My Bookings" : "Login / Sign Up";
      const whatsappLink = document.createElement("a");
      whatsappLink.className = "btn booking-whatsapp-btn";
      whatsappLink.href = `https://wa.me/923404762507?text=${encodeURIComponent(whatsappText)}`;
      whatsappLink.target = "_blank";
      whatsappLink.rel = "noopener";
      whatsappLink.textContent = "Chat on WhatsApp";
      actions.append(trackLink, whatsappLink);

      result.append(received, confirmNote, trackNote, actions);
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
      showToast("Booking request sent successfully.");
      event.target.reset();
    } catch (error) {
      result.classList.remove("booking-result-success");
      result.textContent = friendlyError(error, "Could not send booking right now. Please book on WhatsApp.");
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
})();


(function initUserAuth() {
  const apiUrl = typeof SAIRKARLO_API_URL !== "undefined" ? SAIRKARLO_API_URL : "";
  const getUser = () => { try { return JSON.parse(localStorage.getItem("sairkarloUser") || "null"); } catch { return null; } };
  const getToken = () => localStorage.getItem("sairkarloUserToken") || "";

  function renderNavAuth() {
    const nav = document.getElementById("main-nav");
    if (!nav) return;
    let wrap = nav.querySelector("[data-nav-auth]");
    if (!wrap) {
      wrap = document.createElement("span");
      wrap.className = "nav-auth";
      wrap.setAttribute("data-nav-auth", "");
      nav.appendChild(wrap);
    }
    const user = getUser();
    if (user && getToken()) {
      const firstName = String(user.name || "Account").trim().split(" ")[0];
      wrap.innerHTML = `<a href="dashboard.html" class="nav-user-name">Hi, ${firstName}</a><button type="button" id="nav-logout">Logout</button>`;
    } else {
      wrap.innerHTML = `<a href="auth.html">Login / Sign Up</a>`;
    }
    wrap.querySelector("#nav-logout")?.addEventListener("click", () => {
      localStorage.removeItem("sairkarloUserToken");
      localStorage.removeItem("sairkarloUser");
      window.location.href = "index.html";
    });
  }
  renderNavAuth();

  async function submitAuth(formId, messageId, path, buildData) {
    const form = document.getElementById(formId);
    if (!form) return;
    const message = document.getElementById(messageId);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = buildData();
      message.className = "auth-message";
      if (data.name !== undefined) {
        const nameOk = validPersonName(data.name);
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || "");
        const phoneOk = !data.phone || validPkPhone(data.phone);
        setFieldError(document.getElementById("signup-name"), "signup-name-error", nameOk ? "" : "Please enter your real name using alphabets only (minimum 3 letters, no numbers).");
        setFieldError(document.getElementById("signup-email"), "signup-email-error", emailOk ? "" : "Please enter a valid email address.");
        setFieldError(document.getElementById("signup-phone"), "signup-phone-error", phoneOk ? "" : "Please enter a valid Pakistani mobile number, e.g. 0340 4762507.");
        if (!nameOk || !emailOk || !phoneOk) {
          message.textContent = "Please fix the highlighted fields.";
          form.querySelector(".input-invalid")?.focus();
          return;
        }
        if (data.phone) data.phone = normalizePkPhone(data.phone);
      }
      if (Object.values(data).some((value) => value === "" && value !== data.phone)) {
        message.textContent = "Please fill all required fields.";
        return;
      }
      if (data.name !== undefined && data.password && (data.password.length < 8 || !/[A-Z]/.test(data.password) || !/[a-z]/.test(data.password) || !/[0-9]/.test(data.password) || !/[^A-Za-z0-9]/.test(data.password))) {
        message.textContent = "Password must be at least 8 characters with uppercase, lowercase, a number and a special character (like @ # $ %).";
        return;
      }
      if (false) {
        message.textContent = "Password must be at least 6 characters.";
        return;
      }
      message.textContent = "Please wait...";
      const submitBtn = form.querySelector('[type="submit"]');
      setButtonLoading(submitBtn, true, path.includes("signup") ? "Creating account..." : "Logging in...");
      try {
        const response = await fetch(`${apiUrl}${path}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Something went wrong. Please try again.");
        localStorage.setItem("sairkarloUserToken", result.token);
        localStorage.setItem("sairkarloUser", JSON.stringify(result.data));
        message.className = "auth-message success";
        message.textContent = "Success! Redirecting to your dashboard...";
        showToast(path.includes("signup") ? "Account created successfully." : "Welcome back!");
        window.location.href = "dashboard.html";
      } catch (error) {
        message.textContent = friendlyError(error);
        setButtonLoading(submitBtn, false);
      }
    });
  }

  guardNamePhoneInputs(document.getElementById("signup-name"), document.getElementById("signup-phone"));
  submitAuth("login-form", "login-message", "/auth/login", () => ({
    email: document.getElementById("login-email").value.trim(),
    password: document.getElementById("login-password").value,
  }));
  submitAuth("signup-form", "signup-message", "/auth/signup", () => ({
    name: document.getElementById("signup-name").value.trim(),
    email: document.getElementById("signup-email").value.trim(),
    phone: document.getElementById("signup-phone").value.trim(),
    password: document.getElementById("signup-password").value,
  }));

  async function loadMyBookings() {
    const grid = document.getElementById("my-bookings-grid");
    if (!grid) return;
    const message = document.getElementById("my-bookings-message");
    if (!getToken()) {
      message.innerHTML = 'Please <a href="auth.html">Login / Sign Up</a> to see your bookings.';
      return;
    }
    try {
      const response = await fetch(`${apiUrl}/auth/my-bookings`, { headers: { Authorization: `Bearer ${getToken()}` } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not load bookings");
      if (!result.data.length) {
        message.textContent = "You have no bookings yet. Explore hotels and cars to make your first booking.";
        return;
      }
      message.textContent = "";
      grid.innerHTML = result.data.map((booking) => `
        <article class="my-booking-card">
          <span class="booking-status">${booking.status || "pending"}</span>
          <h3>${booking.itemName || "SairKarLo Booking"}</h3>
          <p><strong>Booking Code:</strong> ${booking.bookingCode || "-"}</p>
          <p><strong>Type:</strong> ${booking.bookingType || "inquiry"}</p>
          ${booking.travelDate ? `<p><strong>Travel Date:</strong> ${booking.travelDate}</p>` : ""}
          <p><strong>Guests:</strong> ${booking.guests || 1}</p>
          ${booking.message ? `<p>${booking.message}</p>` : ""}
        </article>`).join("");
    } catch (error) {
      message.textContent = friendlyError(error, "Could not load your bookings right now. Please refresh the page.");
    }
  }
  loadMyBookings();
})();

(function initFeedbackAndReset() {
  const apiUrl = typeof SAIRKARLO_API_URL !== "undefined" ? SAIRKARLO_API_URL : "";
  const escapeHtml = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

  const quickLinks = document.querySelector('footer nav[aria-label="Quick links"]');
  if (quickLinks && !quickLinks.querySelector('a[href="feedback.html"]')) {
    const link = document.createElement("a");
    link.href = "feedback.html";
    link.textContent = "Feedback";
    quickLinks.appendChild(link);
  }

  const feedbackForm = document.getElementById("feedback-form");
  if (feedbackForm) {
    guardNamePhoneInputs(document.getElementById("feedback-name"), null);
    let selectedRating = 0;
    const stars = [...document.querySelectorAll("#feedback-stars .star-btn")];
    const paintStars = () => stars.forEach((star) => star.classList.toggle("active", Number(star.dataset.rating) <= selectedRating));
    stars.forEach((star) => {
      star.addEventListener("click", () => { selectedRating = Number(star.dataset.rating); paintStars(); });
      star.addEventListener("mouseenter", () => stars.forEach((s) => s.classList.toggle("hover", Number(s.dataset.rating) <= Number(star.dataset.rating))));
      star.addEventListener("mouseleave", () => stars.forEach((s) => s.classList.remove("hover")));
    });

    try {
      const user = JSON.parse(localStorage.getItem("sairkarloUser") || "null");
      if (user) {
        if (user.name) document.getElementById("feedback-name").value = user.name;
        if (user.email) document.getElementById("feedback-email").value = user.email;
      }
    } catch { /* ignore */ }

    feedbackForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = document.getElementById("feedback-message");
      const name = document.getElementById("feedback-name").value.trim();
      const email = document.getElementById("feedback-email").value.trim();
      const text = document.getElementById("feedback-message-text").value.trim();
      message.className = "auth-message";
      const nameOk = setFieldError(document.getElementById("feedback-name"), "feedback-name-error", validPersonName(name) ? "" : "Please enter your real name using alphabets only (minimum 3 letters, no numbers).");
      const emailOk = setFieldError(document.getElementById("feedback-email"), "feedback-email-error", !email || validEmailAddress(email) ? "" : "Please enter a valid email address.");
      const textOk = setFieldError(document.getElementById("feedback-message-text"), "feedback-text-error", text.length >= 5 ? "" : "Please write at least 5 characters of feedback.");
      if (!nameOk || !emailOk || !textOk) {
        message.textContent = "Please fix the highlighted fields.";
        feedbackForm.querySelector(".input-invalid")?.focus();
        return;
      }
      if (!selectedRating) { message.textContent = "Please select a star rating."; return; }
      
      message.textContent = "Sending...";
      const submitBtn = feedbackForm.querySelector('[type="submit"]');
      setButtonLoading(submitBtn, true, "Sending feedback...");
      try {
        const response = await fetch(`${apiUrl}/feedback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, rating: selectedRating, message: text }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not send feedback. Please try again.");
        message.className = "auth-message success";
        message.textContent = result.message || "Thank you! Your feedback will appear after approval.";
        feedbackForm.reset();
        selectedRating = 0;
        paintStars();
        showToast("Thank you! Your feedback was sent for approval.");
      } catch (error) {
        message.textContent = friendlyError(error);
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });

    (async function loadFeedback() {
      const grid = document.getElementById("feedback-grid");
      const listMessage = document.getElementById("feedback-list-message");
      try {
        const response = await fetch(`${apiUrl}/feedback`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load feedback");
        grid.removeAttribute("aria-busy");
        if (!result.data.length) {
          listMessage.textContent = "";
          grid.innerHTML = `<div class="empty-state feedback-empty"><span class="empty-icon" aria-hidden="true"><svg class="icon icon-lg"><use href="#icon-heart"></use></svg></span><h3>No feedback yet</h3><p>Be the first traveller to share your experience above.</p></div>`;
          return;
        }
        listMessage.textContent = "";
        grid.innerHTML = result.data.map((item) => `
          <article class="feedback-item">
            <div class="feedback-stars" aria-label="${item.rating} out of 5 stars">${"★".repeat(item.rating)}<span>${"★".repeat(5 - item.rating)}</span></div>
            <p>${escapeHtml(item.message)}</p>
            <strong>${escapeHtml(item.name)}</strong>
            ${item.createdAt ? `<small>${new Date(item.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</small>` : ""}
          </article>`).join("");
      } catch {
        grid.removeAttribute("aria-busy");
        listMessage.textContent = "Feedback could not be loaded right now. Please refresh the page.";
      }
    })();
  }

  const forgotForm = document.getElementById("forgot-form");
  document.getElementById("reset-code")?.addEventListener("input",(e)=>{e.target.value=e.target.value.replace(/\D/g,"").slice(0,6);});
  const resetForm = document.getElementById("reset-form");
  if (forgotForm && resetForm) {
    let resetEmail = "";
    forgotForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = document.getElementById("forgot-message");
      resetEmail = document.getElementById("forgot-email").value.trim().toLowerCase();
      message.className = "auth-message";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
        message.textContent = "Please enter a valid email address."; return;
      }
      message.textContent = "Sending code...";
      const submitBtn = forgotForm.querySelector('[type="submit"]');
      setButtonLoading(submitBtn, true, "Sending code...");
      try {
        const response = await fetch(`${apiUrl}/auth/forgot-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: resetEmail }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Something went wrong. Please try again.");
        message.className = "auth-message success";
        message.textContent = result.message;
        forgotForm.hidden = true;
        resetForm.hidden = false;
        document.getElementById("reset-code").focus();
        showToast("Reset code request sent.");
      } catch (error) {
        message.textContent = friendlyError(error);
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });

    document.getElementById("reset-again")?.addEventListener("click", (event) => {
      event.preventDefault();
      resetForm.hidden = true;
      forgotForm.hidden = false;
    });

    resetForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = document.getElementById("reset-message");
      const code = document.getElementById("reset-code").value.trim();
      const newPassword = document.getElementById("reset-password").value;
      message.className = "auth-message";
      if (!/^\d{6}$/.test(code)) { message.textContent = "Please enter the 6-digit reset code."; return; }
      if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) {
        message.textContent = "Password must be at least 8 characters with uppercase, lowercase, a number and a special character (like @ # $ %)."; return;
      }
      message.textContent = "Updating password...";
      const submitBtn = resetForm.querySelector('[type="submit"]');
      setButtonLoading(submitBtn, true, "Updating password...");
      try {
        const response = await fetch(`${apiUrl}/auth/reset-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: resetEmail, code, newPassword }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not reset password. Please try again.");
        message.className = "auth-message success";
        message.textContent = "Password updated! Redirecting to login...";
        showToast("Password updated successfully.");
        setTimeout(() => { window.location.href = "login.html"; }, 1200);
      } catch (error) {
        message.textContent = friendlyError(error);
        setButtonLoading(submitBtn, false);
      }
    });
  }
})();

/* Packing Planner — SmartPack */
(function () {
  var form = document.getElementById("packing-form");
  if (!form) return;
  var apiUrl = typeof SAIRKARLO_API_URL !== "undefined" ? SAIRKARLO_API_URL : "";
  var state = { destination: "", season: "", days: 3, travelers: 2, activities: [] };
  var names = { hunza: "Hunza", skardu: "Skardu", naran: "Naran Kaghan" };
  var coords = { hunza: [36.3167, 74.65], skardu: [35.2971, 75.6333], naran: [34.908, 73.65] };
  var tips = {
    hunza: "Hunza sits at high altitude — nights stay cold even in summer. Carry a warm jacket, and check Karakoram Highway road status before leaving.",
    skardu: "Skardu is high and dry — sunscreen, lip balm and a water bottle are essential. Flights can delay in bad weather, so keep one buffer day.",
    naran: "Naran Kaghan weather changes fast and Saiful Muluk needs a jeep ride. Carry a rain layer and comfortable walking shoes."
  };
  var activityItems = {
    hiking: [["Hiking", [["Trekking poles", "1 pair"], ["Daypack with rain cover", "1"], ["Energy bars / dry fruit", ""], ["Blister plasters", ""], ["Headlamp", "1"]]]],
    boating: [["Boating", [["Dry bag for phone & wallet", "1"], ["Quick-dry clothes", "1 set"], ["Sandals with grip", "1 pair"], ["Small towel", "1"]]]],
    photography: [["Photography", [["Camera batteries (charged)", "2"], ["Extra memory cards", "2"], ["Lens cleaning cloth", "1"], ["Tripod", "1"], ["Camera rain cover", "1"]]]],
    snow: [["Snow Activities", [["Waterproof snow gloves", "1 pair"], ["Snow boots", "1 pair"], ["Thermal socks (extra)", "2 pairs"], ["Hand warmers", "2"], ["Sunglasses (snow glare)", "1"]]]],
    camping: [["Camping", [["Tent / camping gear", ""], ["Sleeping bag", "1"], ["Camping mat", "1"], ["Headlamp / camping light", "1"], ["Insect repellent", "1"], ["Reusable plates & mug", ""]]]],
    sightseeing: [["Sightseeing", [["Comfortable day shoes", "1 pair"], ["Small shoulder bag", "1"], ["Entry ticket cash", ""], ["Notebook / travel journal", "1"]]]],
    relaxed: [["Relaxed Trip", [["Book / e-reader", "1"], ["Travel pillow", "1"], ["Comfortable lounge clothes", "1 set"], ["Snacks for the road", ""]]]]
  };
  var checklistEl = document.getElementById("packing-checklist");
  var resultsEl = document.getElementById("packing-results");
  var guideEl = document.getElementById("packing-guide");
  var generated = false;
  var lists = [];           /* per-traveler item arrays */
  var activeTab = 0;        /* traveler index, or "combined" */
  var editingId = "";
  var savedId = "";
  var uidSeq = 1;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>\"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function travelerName(i) {
    var inputs = document.querySelectorAll("[data-packing-name]");
    var v = inputs[i] ? inputs[i].value.trim() : "";
    return v || ("Traveler " + (i + 1));
  }
  function renderNameInputs() {
    var wrap = document.getElementById("packing-names");
    var existing = {};
    wrap.querySelectorAll("[data-packing-name]").forEach(function (inp, i) { existing[i] = inp.value; });
    var count = Math.min(state.travelers, 10);
    var html = "";
    for (var i = 0; i < count; i++) {
      html += '<label>Traveler ' + (i + 1) + '<input type="text" maxlength="60" data-packing-name="' + i +
        '" placeholder="Name (optional)" value="' + esc(existing[i] || "") + '"></label>';
    }
    if (state.travelers > 10) html += '<p class="packing-names-note">Names for first 10 travelers; the rest appear as Traveler 11, 12…</p>';
    wrap.innerHTML = html;
    wrap.querySelectorAll("[data-packing-name]").forEach(function (inp) {
      inp.addEventListener("input", function () { if (generated) renderTabs(); });
    });
  }

  function buildTemplate() {
    var d = state.days, winter = state.season === "winter", high = state.destination !== "naran";
    var cats = [
      ["Essentials", [
        ["CNIC / ID card", "1"], ["Cash (small notes for remote areas)", ""], ["ATM / debit card", ""],
        ["Mobile phone + charger", ""], ["Power bank", "1"], ["Hotel booking details", ""],
        ["Backpack / day bag", "1"], ["Water bottle", "1"], ["Torch / flashlight", "1"]
      ]],
      ["Clothing", winter ? [
        ["Thermal inner set", String(Math.max(1, Math.ceil(d / 2)))], ["Warm shirts / sweaters", String(d)],
        ["Heavy winter jacket", "1"], ["Warm trousers", String(Math.max(1, Math.ceil(d / 2)))],
        ["Wool cap", "1"], ["Gloves", "1 pair"], ["Warm socks", String(d) + " pairs"],
        ["Snow / trekking shoes", "1 pair"], ["Scarf / muffler", "1"]
      ] : [
        ["T-shirts / shirts", String(d)], ["Light jacket / hoodie", "1"],
        ["Trousers / jeans", String(Math.max(1, Math.ceil(d / 2)))], ["Comfortable walking shoes", "1 pair"],
        ["Sandals / slippers", "1 pair"], ["Cap / hat", "1"], ["Socks", String(d) + " pairs"],
        ["Rain jacket / umbrella", "1"]
      ]],
      ["Health & Safety", [
        ["Personal medicines", ""], ["Painkiller + stomach medicine", ""], ["Sunscreen (SPF 50)", "1"],
        ["Lip balm", "1"], ["Hand sanitizer", "1"], ["Bandages / first aid", ""]
      ].concat(high ? [["Altitude sickness medicine (ask your doctor)", ""], ["ORS / electrolytes", ""]] : [])],
      ["Gadgets", [
        ["Camera / phone camera", ""], ["Charging cables", ""], ["Earphones", "1"],
        ["Memory card / storage space", ""], ["Selfie stick / tripod", "1"]
      ]],
      ["Toiletries", [
        ["Toothbrush + toothpaste", "1"], ["Soap / face wash", ""], ["Shampoo (small bottle)", "1"],
        ["Towel", "1"], ["Tissue pack + wet wipes", String(Math.max(1, Math.ceil(d / 2)))],
        ["Moisturizer (dry mountain air)", "1"]
      ]]
    ];
    state.activities.forEach(function (a) {
      (activityItems[a] || []).forEach(function (cat) { cats.push(cat); });
    });
    return cats;
  }

  function generateLists(preserve) {
    var template = buildTemplate();
    var old = preserve ? lists : [];
    lists = [];
    for (var t = 0; t < state.travelers; t++) {
      var prev = old[t] || [];
      var prevByName = {};
      prev.forEach(function (it) { prevByName[it.category + "|" + it.name.toLowerCase()] = it; });
      var items = [];
      template.forEach(function (cat) {
        cat[1].forEach(function (pair) {
          var key = cat[0] + "|" + pair[0].toLowerCase();
          var before = prevByName[key];
          items.push({
            id: "pk-" + (uidSeq++), name: pair[0], qty: pair[1], category: cat[0],
            packed: before ? Boolean(before.packed) : false, custom: false
          });
          delete prevByName[key];
        });
      });
      /* keep custom items the traveler added */
      prev.forEach(function (it) { if (it.custom) items.push(it); });
      lists.push(items);
    }
    if (typeof activeTab === "number" && activeTab >= state.travelers) activeTab = 0;
  }

  function allItems() { return lists.reduce(function (a, l) { return a.concat(l); }, []); }
  function updateProgress() {
    var items = allItems();
    var done = items.filter(function (i) { return i.packed; }).length;
    var pct = items.length ? Math.round(done / items.length * 100) : 0;
    document.getElementById("packing-progress-bar").style.width = pct + "%";
    document.getElementById("packing-progress-text").textContent =
      done + " of " + items.length + " packed" + (pct === 100 && items.length ? " — checklist complete. Have a great trip!" : "");
    document.getElementById("packing-percent-badge").textContent = pct + "%";
    document.getElementById("sticky-packing-progress").textContent = done + " of " + items.length + " packed";
    document.getElementById("sticky-packing-percent").textContent = pct + "%";
  }

  function renderTabs() {
    var tabs = document.getElementById("packing-tabs");
    var html = "";
    for (var i = 0; i < state.travelers; i++) {
      var items = lists[i] || [];
      var done = items.filter(function (x) { return x.packed; }).length;
      html += '<button type="button" role="tab" data-packing-tab="' + i + '" class="' +
        (activeTab === i ? "active" : "") + '" aria-selected="' + (activeTab === i) + '">' +
        esc(travelerName(i)) + ' <small>' + done + "/" + items.length + "</small></button>";
    }
    html += '<button type="button" role="tab" data-packing-tab="combined" class="' +
      (activeTab === "combined" ? "active" : "") + '" aria-selected="' + (activeTab === "combined") +
      '">Combined Group</button>';
    tabs.innerHTML = html;
    tabs.querySelectorAll("[data-packing-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeTab = btn.dataset.packingTab === "combined" ? "combined" : Number(btn.dataset.packingTab);
        editingId = "";
        renderTabs(); renderList();
        document.getElementById("packing-add-note").textContent = activeTab === "combined"
          ? "New items will be added to every traveler." : "New items will be added to " + travelerName(activeTab) + ".";
      });
    });
  }

  function categoriesOf(items) {
    var seen = [], map = {};
    items.forEach(function (it) { if (!map[it.category]) { map[it.category] = true; seen.push(it.category); } });
    return seen;
  }
  function refreshCategoryFilter() {
    var sel = document.getElementById("packing-category-filter");
    var current = sel.value;
    var cats = categoriesOf(allItems());
    sel.innerHTML = '<option value="">All categories</option>' + cats.map(function (c) {
      return '<option value="' + esc(c) + '">' + esc(c) + "</option>";
    }).join("");
    if (cats.indexOf(current) > -1) sel.value = current;
    document.getElementById("packing-category-list").innerHTML =
      cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join("");
  }

  function itemRow(it, combinedInfo) {
    var search = document.getElementById("packing-search").value.trim().toLowerCase();
    var catFilter = document.getElementById("packing-category-filter").value;
    var unpackedOnly = document.getElementById("packing-unpacked-only").checked;
    if (search && it.name.toLowerCase().indexOf(search) === -1) return "";
    if (catFilter && it.category !== catFilter) return "";
    if (unpackedOnly && it.packed) return "";
    if (editingId === it.id && !combinedInfo) {
      return '<div class="packing-item packing-editing" data-item-id="' + it.id + '">' +
        '<input type="text" class="packing-edit-name" value="' + esc(it.name) + '" maxlength="160" aria-label="Item name">' +
        '<input type="text" class="packing-edit-qty" value="' + esc(it.qty) + '" maxlength="40" aria-label="Quantity" placeholder="Qty">' +
        '<input type="text" class="packing-edit-cat" value="' + esc(it.category) + '" maxlength="80" aria-label="Category">' +
        '<button type="button" class="packing-mini-btn save" data-edit-save="' + it.id + '">Save</button>' +
        '<button type="button" class="packing-mini-btn" data-edit-cancel="1">Cancel</button></div>';
    }
    var qty = it.qty ? '<span class="packing-qty">× ' + esc(it.qty) + "</span>" : "";
    var meta = combinedInfo ? '<span class="packing-qty">' + combinedInfo + "</span>" : "";
    var actions = combinedInfo ? "" :
      '<span class="packing-item-actions">' +
      '<button type="button" class="packing-mini-btn" data-edit-item="' + it.id + '">Edit</button>' +
      '<button type="button" class="packing-mini-btn danger" data-delete-item="' + it.id + '">Delete</button></span>';
    return '<div class="packing-item' + (it.packed ? " done" : "") + '">' +
      '<label class="packing-item-main"><input type="checkbox" data-packing-check="' + it.id + '"' +
      (it.packed ? " checked" : "") + '><span class="packing-label">' + esc(it.name) + "</span>" + qty + meta +
      "</label>" + actions + "</div>";
  }

  function renderList() {
    var html = "";
    if (activeTab === "combined") {
      var agg = {}, order = [];
      lists.forEach(function (list) {
        list.forEach(function (it) {
          var key = it.category + "|" + it.name.toLowerCase();
          if (!agg[key]) { agg[key] = { id: "combined|" + key, name: it.name, qty: it.qty, category: it.category, total: 0, packedCount: 0 }; order.push(key); }
          agg[key].total++; if (it.packed) agg[key].packedCount++;
        });
      });
      var combined = order.map(function (k) {
        var a = agg[k];
        return { id: a.id, name: a.name, qty: a.qty, category: a.category, packed: a.packedCount === a.total, info: a.packedCount + "/" + a.total + " packed" };
      });
      categoriesOf(combined).forEach(function (cat) {
        var rows = combined.filter(function (i) { return i.category === cat; })
          .map(function (i) { return itemRow(i, i.info); }).join("");
        if (rows) html += '<div class="packing-category"><h3>' + esc(cat) + "</h3>" + rows + "</div>";
      });
      html = '<p class="packing-combined-note">Combined group list — ticking an item marks it packed for every traveler. Switch to a traveler tab to edit items.</p>' + html;
    } else {
      var items = lists[activeTab] || [];
      categoriesOf(items).forEach(function (cat) {
        var rows = items.filter(function (i) { return i.category === cat; })
          .map(function (i) { return itemRow(i, ""); }).join("");
        if (rows) html += '<div class="packing-category"><h3>' + esc(cat) + "</h3>" + rows + "</div>";
      });
    }
    checklistEl.innerHTML = html || '<p class="packing-empty">No items match your search/filter. Clear the search or add your own item below.</p>';
    bindListEvents();
    updateProgress();
  }

  function findItem(id) {
    for (var t = 0; t < lists.length; t++) {
      var found = lists[t].find(function (i) { return i.id === id; });
      if (found) return found;
    }
    return null;
  }
  function bindListEvents() {
    checklistEl.querySelectorAll("[data-packing-check]").forEach(function (box) {
      box.addEventListener("change", function () {
        var id = box.dataset.packingCheck;
        if (id.indexOf("combined|") === 0) {
          var key = id.slice("combined|".length);
          lists.forEach(function (list) {
            list.forEach(function (it) {
              if (it.category + "|" + it.name.toLowerCase() === key) it.packed = box.checked;
            });
          });
        } else {
          var it = findItem(id);
          if (it) it.packed = box.checked;
        }
        persistDraft();
        renderTabs(); renderList();
      });
    });
    checklistEl.querySelectorAll("[data-edit-item]").forEach(function (btn) {
      btn.addEventListener("click", function () { editingId = btn.dataset.editItem; renderList(); });
    });
    checklistEl.querySelectorAll("[data-edit-cancel]").forEach(function (btn) {
      btn.addEventListener("click", function () { editingId = ""; renderList(); });
    });
    checklistEl.querySelectorAll("[data-edit-save]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var row = btn.closest(".packing-editing");
        var it = findItem(btn.dataset.editSave);
        if (!it || !row) return;
        var name = row.querySelector(".packing-edit-name").value.trim();
        if (!name) { row.querySelector(".packing-edit-name").focus(); return; }
        it.name = name.slice(0, 160);
        it.qty = row.querySelector(".packing-edit-qty").value.trim().slice(0, 40);
        it.category = row.querySelector(".packing-edit-cat").value.trim().slice(0, 80) || "Essentials";
        editingId = "";
        persistDraft(); refreshCategoryFilter(); renderList();
      });
    });
    checklistEl.querySelectorAll("[data-delete-item]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var it = findItem(btn.dataset.deleteItem);
        if (!it) return;
        if (!window.confirm('Delete "' + it.name + '" from this list?')) return;
        lists[activeTab] = lists[activeTab].filter(function (i) { return i.id !== it.id; });
        persistDraft(); refreshCategoryFilter(); renderTabs(); renderList();
      });
    });
  }

  function payload() {
    return {
      title: document.getElementById("packing-trip-name").value.trim() ||
        (names[state.destination] + " Packing List"),
      tripName: document.getElementById("packing-trip-name").value.trim(),
      destination: state.destination, season: state.season, days: state.days,
      travelers: state.travelers, activities: state.activities.slice(),
      travelerNames: lists.map(function (_, i) { return travelerName(i); }),
      lists: lists
    };
  }
  function persistDraft() {
    if (!generated) return;
    try { localStorage.setItem("sairkarlo-packing-draft", JSON.stringify(payload())); } catch (e) {}
  }

  function loadWeather() {
    var box = document.getElementById("packing-weather");
    var c = coords[state.destination];
    var seasonal = state.season === "winter"
      ? "Seasonal guidance (estimate): cold days and freezing nights — warm layers, wool cap and gloves are in your list."
      : "Seasonal guidance (estimate): mild days, cold nights at altitude — a light jacket and sun protection are in your list.";
    box.hidden = false;
    box.innerHTML = "<strong>Weather note</strong><span>Checking current weather for " + esc(names[state.destination]) + "…</span>";
    if (!c || !window.fetch) { box.innerHTML = "<strong>Weather note</strong><span>" + esc(seasonal) + "</span>"; return; }
    fetch("https://api.open-meteo.com/v1/forecast?latitude=" + c[0] + "&longitude=" + c[1] +
      "&current=temperature_2m,precipitation,weather_code&timezone=Asia%2FKarachi")
      .then(function (r) { if (!r.ok) throw new Error("weather"); return r.json(); })
      .then(function (j) {
        var cur = j.current || {};
        var temp = Math.round(cur.temperature_2m);
        var rain = Number(cur.precipitation || 0) > 0;
        var advice = temp <= 5 ? "Very cold — heavy jacket, thermals and gloves are essential."
          : temp <= 15 ? "Cold — warm layers and a jacket are essential."
          : "Mild — light layers with a jacket for the evening.";
        if (rain) advice += " Rain right now — keep a rain jacket/umbrella and dry bag handy.";
        var when = cur.time ? new Date(cur.time).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" }) : "";
        box.innerHTML = "<strong>" + esc(names[state.destination]) + " now: " + temp + "°C" + (rain ? ", rain" : "") +
          "</strong><span>" + esc(advice) + "</span><small>Source: Open-Meteo" + (when ? " • Updated " + esc(when) : "") + "</small>";
      })
      .catch(function () {
        box.innerHTML = "<strong>Weather note</strong><span>" + esc(seasonal) + "</span><small>Live weather unavailable right now.</small>";
      });
  }

  function reveal(scroll) {
    generated = true;
    guideEl.hidden = true;
    resultsEl.hidden = false;
    document.getElementById("packing-sticky-total").hidden = false;
    document.getElementById("packing-subtitle").textContent =
      names[state.destination] + " • " + (state.season === "winter" ? "Winter" : "Summer") +
      " • " + state.days + " days • " + state.travelers + " travelers" +
      (state.activities.length ? " • " + state.activities.join(", ") : "");
    document.getElementById("packing-pill").textContent = names[state.destination];
    document.getElementById("packing-tip-title").textContent = names[state.destination] + " Tip";
    document.getElementById("packing-tip-text").textContent = tips[state.destination];
    document.getElementById("packing-message").textContent = "Checklist ready. Tick each item as you pack it.";
    refreshCategoryFilter(); renderTabs(); renderList(); loadWeather(); persistDraft();
    if (scroll) resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function regenerateIfNeeded() {
    if (!generated) return;
    generateLists(true);
    reveal(false);
  }

  document.querySelectorAll("[data-packing-destination]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-packing-destination]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active"); state.destination = btn.dataset.packingDestination;
      document.getElementById("packing-pill").textContent = names[state.destination];
      regenerateIfNeeded();
    });
  });
  document.querySelectorAll("[data-packing-season]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-packing-season]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active"); state.season = btn.dataset.packingSeason;
      regenerateIfNeeded();
    });
  });
  document.querySelectorAll("[data-packing-activity]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var a = btn.dataset.packingActivity;
      var on = state.activities.indexOf(a) === -1;
      if (on) state.activities.push(a);
      else state.activities = state.activities.filter(function (x) { return x !== a; });
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      regenerateIfNeeded();
    });
  });
  document.querySelectorAll("[data-packing-stepper]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var input = document.getElementById(btn.dataset.packingStepper === "days" ? "packing-days" : "packing-travelers");
      var val = Math.min(Number(input.max), Math.max(Number(input.min), Number(input.value || 1) + Number(btn.dataset.change)));
      input.value = val; state[btn.dataset.packingStepper] = val;
      if (btn.dataset.packingStepper === "travelers") renderNameInputs();
      regenerateIfNeeded();
    });
  });
  ["packing-days", "packing-travelers"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", function (e) {
      var key = id === "packing-days" ? "days" : "travelers";
      state[key] = Math.min(key === "days" ? 30 : 50, Math.max(1, Number(e.target.value || 1)));
      e.target.value = state[key];
      if (key === "travelers") renderNameInputs();
      regenerateIfNeeded();
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!state.destination || !state.season) {
      document.getElementById("packing-message").textContent = "Please select a destination and season first.";
      guideEl.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    generateLists(generated);
    reveal(true);
  });

  ["packing-search", "packing-category-filter", "packing-unpacked-only"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", renderList);
    document.getElementById(id).addEventListener("change", renderList);
  });

  document.getElementById("packing-add-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("packing-add-name").value.trim();
    if (!name) return;
    var item = function () {
      return {
        id: "pk-" + (uidSeq++), name: name.slice(0, 160),
        qty: document.getElementById("packing-add-qty").value.trim().slice(0, 40),
        category: document.getElementById("packing-add-category").value.trim().slice(0, 80) || "My Items",
        packed: false, custom: true
      };
    };
    if (activeTab === "combined") lists.forEach(function (l) { l.push(item()); });
    else lists[activeTab].push(item());
    e.target.reset();
    persistDraft(); refreshCategoryFilter(); renderTabs(); renderList();
    if (typeof showToast === "function") showToast("Item added to your checklist.");
  });

  document.getElementById("print-checklist").addEventListener("click", function () { window.print(); });
  document.getElementById("reset-checklist").addEventListener("click", function () {
    allItems().forEach(function (i) { i.packed = false; });
    persistDraft(); renderTabs(); renderList();
  });
  document.getElementById("share-checklist").addEventListener("click", function () {
    var lines = ["SairKarLo SmartPack Checklist",
      names[state.destination] + " • " + state.season + " • " + state.days + " days • " + state.travelers + " travelers"];
    lists.forEach(function (list, i) {
      lines.push("", travelerName(i) + ":");
      list.forEach(function (it) {
        lines.push((it.packed ? "☑ " : "☐ ") + it.name + (it.qty ? " × " + it.qty : ""));
      });
    });
    window.open("https://wa.me/?text=" + encodeURIComponent(lines.join("\n")), "_blank");
  });

  /* Save / saved lists */
  function token() { return localStorage.getItem("sairkarloUserToken") || ""; }
  function renderSavedInto(el, saved, isAccount) {
    if (!el) return;
    if (!saved.length) { el.innerHTML = ""; return; }
    el.innerHTML = "<h3>" + (isAccount ? "Saved Packing Lists" : "Saved on This Device") + "</h3>" +
      saved.map(function (s, i) {
        var total = (s.lists || []).reduce(function (a, l) { return a + l.length; }, 0);
        var done = (s.lists || []).reduce(function (a, l) { return a + l.filter(function (x) { return x.packed; }).length; }, 0);
        return '<div class="packing-saved-row"><div><strong>' + esc(s.title || "Packing List") + "</strong><small>" +
          esc(names[s.destination] || s.destination || "") + " • " + esc(s.season || "") + " • " + esc(s.days) +
          " days • " + esc(s.travelers) + " travelers • " + done + "/" + total + " packed</small></div>" +
          '<button type="button" data-load-packing="' + i + '">Open</button>' +
          '<button type="button" class="danger" data-delete-packing="' + i + '">Delete</button></div>';
      }).join("");
    el.querySelectorAll("[data-load-packing]").forEach(function (btn) {
      btn.addEventListener("click", function () { loadSaved(saved[Number(btn.dataset.loadPacking)]); });
    });
    el.querySelectorAll("[data-delete-packing]").forEach(function (btn) {
      btn.addEventListener("click", function () { deleteSaved(saved[Number(btn.dataset.deletePacking)], isAccount); });
    });
  }
  var savedCache = [];
  function refreshSaved() {
    var guideBox = document.getElementById("packing-saved-guide");
    var box = document.getElementById("packing-saved");
    if (token() && apiUrl) {
      fetch(apiUrl + "/packing-lists", { headers: { Authorization: "Bearer " + token() } })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          savedCache = j.data || [];
          renderSavedInto(guideBox, savedCache, true);
          renderSavedInto(box, savedCache, true);
        })
        .catch(function () { renderSavedInto(guideBox, [], true); renderSavedInto(box, [], true); });
    } else {
      var draft = null;
      try { draft = JSON.parse(localStorage.getItem("sairkarlo-packing-draft") || "null"); } catch (e) {}
      savedCache = draft && draft.destination ? [draft] : [];
      renderSavedInto(guideBox, savedCache, false);
      renderSavedInto(box, savedCache, false);
    }
  }
  function loadSaved(s) {
    if (!s) return;
    state.destination = s.destination; state.season = s.season;
    state.days = s.days || 3; state.travelers = s.travelers || (s.lists || []).length || 1;
    state.activities = Array.isArray(s.activities) ? s.activities : [];
    savedId = s._id || "";
    document.querySelectorAll("[data-packing-destination]").forEach(function (b) {
      b.classList.toggle("active", b.dataset.packingDestination === state.destination);
    });
    document.querySelectorAll("[data-packing-season]").forEach(function (b) {
      b.classList.toggle("active", b.dataset.packingSeason === state.season);
    });
    document.querySelectorAll("[data-packing-activity]").forEach(function (b) {
      var on = state.activities.indexOf(b.dataset.packingActivity) > -1;
      b.classList.toggle("active", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.getElementById("packing-days").value = state.days;
    document.getElementById("packing-travelers").value = state.travelers;
    document.getElementById("packing-trip-name").value = s.tripName || s.title || "";
    renderNameInputs();
    (s.travelerNames || []).forEach(function (n, i) {
      var inp = document.querySelector('[data-packing-name="' + i + '"]');
      if (inp && n && !/^Traveler \d+$/.test(n)) inp.value = n;
    });
    lists = (s.lists || []).map(function (list) {
      return (list || []).map(function (it) {
        return { id: it.id || ("pk-" + (uidSeq++)), name: it.name, qty: it.qty || "", category: it.category || "Essentials", packed: Boolean(it.packed), custom: Boolean(it.custom) };
      });
    });
    while (lists.length < state.travelers) lists.push([]);
    activeTab = 0;
    reveal(true);
    if (typeof showToast === "function") showToast("Packing list opened.");
  }
  function deleteSaved(s, isAccount) {
    if (!window.confirm('Delete "' + (s.title || "this packing list") + '"?')) return;
    if (isAccount && s._id && apiUrl) {
      fetch(apiUrl + "/packing-lists/" + encodeURIComponent(s._id), {
        method: "DELETE", headers: { Authorization: "Bearer " + token() }
      }).then(function () {
        if (savedId === s._id) savedId = "";
        refreshSaved();
        if (typeof showToast === "function") showToast("Packing list deleted.");
      }).catch(function () {
        if (typeof showToast === "function") showToast("Could not delete the list. Please try again.", "error");
      });
    } else {
      try { localStorage.removeItem("sairkarlo-packing-draft"); } catch (e) {}
      refreshSaved();
    }
  }
  document.getElementById("save-checklist").addEventListener("click", function () {
    var note = document.getElementById("packing-save-note");
    persistDraft();
    if (!token() || !apiUrl) {
      note.innerHTML = 'Saved on this device. <a href="auth.html">Login / Sign Up</a> to save packing lists to your account and see them in your dashboard.';
      refreshSaved();
      if (typeof showToast === "function") showToast("Saved on this device. Login / Sign Up to save to your account.");
      return;
    }
    var btn = this;
    if (typeof setButtonLoading === "function") setButtonLoading(btn, true, "Saving...");
    var url = apiUrl + "/packing-lists" + (savedId ? "/" + encodeURIComponent(savedId) : "");
    fetch(url, {
      method: savedId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify(payload())
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || "Save failed"); return j; }); })
      .then(function (j) {
        savedId = (j.data && j.data._id) || savedId;
        note.textContent = "Saved to your account. Find it anytime in Dashboard → Packing Lists.";
        refreshSaved();
        if (typeof showToast === "function") showToast("Packing list saved to your account.");
      })
      .catch(function (e) {
        note.textContent = "Could not save to your account right now. Your list is saved on this device.";
        if (typeof showToast === "function") showToast("Could not save. Please try again.", "error");
      })
      .finally(function () { if (typeof setButtonLoading === "function") setButtonLoading(btn, false); });
  });

  /* Admin-added destinations (e.g. Swat Valley) appear here automatically:
     called by syncDestinationsFromApi once the API list arrives. */
  window.__sairkarloRegisterPackingDestination = function (item, slug) {
    if (!slug || names[slug]) return;
    var name = item.name || slug;
    names[slug] = name;
    if (item.latitude && item.longitude) coords[slug] = [Number(item.latitude), Number(item.longitude)];
    tips[slug] = name + " weather can change quickly in the mountains. Carry warm layers, comfortable walking shoes and check road status before leaving.";
    var first = document.querySelector("[data-packing-destination]");
    if (first && !document.querySelector('[data-packing-destination="' + slug + '"]')) {
      var clone = first.cloneNode(true);
      clone.dataset.packingDestination = slug;
      clone.classList.remove("active");
      var img = clone.querySelector("img");
      if (img) {
        if (item.imageUrl && /^(https?:|data:image\/|assets\/)/.test(item.imageUrl)) img.src = item.imageUrl;
        img.alt = name;
      }
      var strong = clone.querySelector("strong"); if (strong) strong.textContent = name;
      var small = clone.querySelector("small"); if (small) small.textContent = item.region || "Pakistan";
      clone.addEventListener("click", function () {
        document.querySelectorAll("[data-packing-destination]").forEach(function (b) { b.classList.remove("active"); });
        clone.classList.add("active"); state.destination = slug;
        document.getElementById("packing-pill").textContent = names[state.destination];
        regenerateIfNeeded();
      });
      first.parentElement.appendChild(clone);
    }
    /* Prefill ?destination=<slug> now that this destination exists */
    var q = new URLSearchParams(window.location.search);
    if ((q.get("destination") || "").toLowerCase() === slug && !state.destination) {
      state.destination = slug;
      var season = q.get("season");
      if (season === "winter" || season === "summer") state.season = season;
      var d = Number(q.get("days")), t = Number(q.get("travelers"));
      if (d >= 1 && d <= 30) state.days = d;
      if (t >= 1 && t <= 50) state.travelers = t;
      document.querySelectorAll("[data-packing-destination]").forEach(function (b) {
        b.classList.toggle("active", b.dataset.packingDestination === slug);
      });
      document.querySelectorAll("[data-packing-season]").forEach(function (b) {
        b.classList.toggle("active", b.dataset.packingSeason === state.season);
      });
      document.getElementById("packing-days").value = state.days;
      document.getElementById("packing-travelers").value = state.travelers;
      renderNameInputs();
      if (state.season) { generateLists(false); reveal(false); }
    }
  };

  renderNameInputs();
  refreshSaved();
  /* Prefill from AI Assistant: packing-planner.html?destination=&season=&days=&travelers= */
  (function () {
    var q = new URLSearchParams(window.location.search);
    var dest = q.get("destination"), season = q.get("season");
    if (!names[dest]) return;
    state.destination = dest;
    if (season === "winter" || season === "summer") state.season = season;
    var d = Number(q.get("days")), t = Number(q.get("travelers"));
    if (d >= 1 && d <= 30) state.days = d;
    if (t >= 1 && t <= 50) state.travelers = t;
    document.querySelectorAll("[data-packing-destination]").forEach(function (b) {
      b.classList.toggle("active", b.dataset.packingDestination === dest);
    });
    document.querySelectorAll("[data-packing-season]").forEach(function (b) {
      b.classList.toggle("active", b.dataset.packingSeason === state.season);
    });
    document.getElementById("packing-days").value = state.days;
    document.getElementById("packing-travelers").value = state.travelers;
    renderNameInputs();
    if (state.season) { generateLists(false); reveal(false); }
  })();

  /* Open a saved list from the dashboard: packing-planner.html?packing=<id> */
  var openId = new URLSearchParams(window.location.search).get("packing");
  if (openId && token() && apiUrl) {
    fetch(apiUrl + "/packing-lists/" + encodeURIComponent(openId), {
      headers: { Authorization: "Bearer " + token() }
    }).then(function (r) { return r.json(); })
      .then(function (j) { if (j.data) loadSaved(j.data); })
      .catch(function () {});
  }
})();


(async () => {
  const section = document.getElementById("testimonials");
  const grid = document.getElementById("home-feedback-grid");
  if (!section || !grid) return;
  try {
    const apiUrl = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
      ? "http://localhost:5000/api" : "https://sairkarlo-api.vercel.app/api";
    const response = await fetch(`${apiUrl}/feedback`);
    if (!response.ok) return;
    const result = await response.json();
    const items = (result.data || []).slice(0, 3);
    if (!items.length) return;
    const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    grid.innerHTML = items.map((item) => `
      <article class="feedback-item">
        <div class="feedback-stars" aria-label="${item.rating} out of 5 stars">${"★".repeat(item.rating)}<span>${"★".repeat(5 - item.rating)}</span></div>
        <p>${esc(item.message)}</p>
        <strong>${esc(item.name)}</strong>
      </article>`).join("");
    section.hidden = false;
  } catch (e) { /* keep hidden */ }
})();

function hotelSlug(name){return String(name||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
const FALLBACK_HOTELS = [{"name": "Hunza Serena Inn", "destination": "hunza", "location": "Karimabad, Hunza", "pricePerNight": 18500, "rating": 4.8, "amenities": ["Free WiFi", "Breakfast", "Mountain View", "Parking"], "imageUrl": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80"}, {"name": "Eagle's Nest Hotel", "destination": "hunza", "location": "Duikar, Hunza", "pricePerNight": 12500, "rating": 4.9, "amenities": ["Free WiFi", "Breakfast", "Mountain View", "Family Rooms"], "imageUrl": "https://intothewildunknown.com/wp-content/uploads/2026/04/IMG_8429-1024x768.jpg"}, {"name": "Ribath Hunza", "destination": "hunza", "location": "Aliabad, Hunza", "pricePerNight": 9800, "rating": 4.6, "amenities": ["Free WiFi", "Breakfast", "Mountain View", "Parking"], "imageUrl": "https://primelinedrive.com/wp-content/uploads/2026/07/Karimabad-Hunza-pakistan.webp"}, {"name": "Shigar Heritage Resort", "destination": "skardu", "location": "Shigar, Skardu", "pricePerNight": 16999, "rating": 4.7, "amenities": ["Free WiFi", "Breakfast", "Mountain View", "Restaurant"], "imageUrl": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80"}, {"name": "Baltistan Mountain Chalet", "destination": "skardu", "location": "College Road, Skardu", "pricePerNight": 11500, "rating": 4.9, "amenities": ["Free WiFi", "Breakfast", "Family Rooms", "Parking"], "imageUrl": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80"}, {"name": "Hotel Mashabrum", "destination": "skardu", "location": "College Road, Skardu", "pricePerNight": 9500, "rating": 4.6, "amenities": ["Free WiFi", "Restaurant", "Mountain View", "Parking"], "imageUrl": "https://www.soultrips.co/media/1553/shangrila-lower-kachura-lake.jpg"}, {"name": "Pine Park Lodges", "destination": "naran", "location": "Naran, Kaghan Valley", "pricePerNight": 11500, "rating": 4.6, "amenities": ["Free WiFi", "Breakfast", "River View", "Family Rooms"], "imageUrl": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80"}, {"name": "Grey Walls Mountain Huts", "destination": "naran", "location": "Saiful Muluk Road, Naran", "pricePerNight": 10500, "rating": 4.6, "amenities": ["Free WiFi", "Breakfast", "Mountain View", "Parking"], "imageUrl": "https://marveloustourism.com/wp-content/uploads/2024/05/Lake-Saiful-Malok-Naran-by-Marvelous-Tourism-International-1.jpg"}, {"name": "Faran Hotel", "destination": "naran", "location": "Jheel Road, Naran", "pricePerNight": 8500, "rating": 4.3, "amenities": ["Free WiFi", "Restaurant", "Family Rooms", "Parking"], "imageUrl": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80"}];
(function initHotelDetailLinks(){
  document.querySelectorAll(".hotel-listing-card, .hotel-card").forEach((card)=>{
    const name=card.querySelector("h3")?.textContent.trim(); if(!name||card.querySelector(".hotel-detail-link"))return;
    const a=document.createElement("a");a.className="btn btn-outline hotel-detail-link";a.textContent="View Details";
    a.href=`hotel-detail.html?hotel=${encodeURIComponent(hotelSlug(name))}`;
    const wa=card.querySelector(".whatsapp-button"); if(wa) wa.insertAdjacentElement("beforebegin",a);
  });
})();
(async function initHotelDetail(){
  const wrap=document.getElementById("hotel-detail"); if(!wrap||!wrap.classList.contains("hotel-detail"))return;
  const wanted=new URLSearchParams(location.search).get("hotel")||"";
  let hotels=FALLBACK_HOTELS;
  const api=await fetchFromApi("/hotels");
  if(api&&api.length){const byName=new Map(FALLBACK_HOTELS.map(h=>[h.name.toLowerCase(),h]));
    hotels=api.map(h=>({...byName.get(String(h.name).toLowerCase()),...h,imageUrl:h.imageUrl||byName.get(String(h.name).toLowerCase())?.imageUrl||""}));}
  const hotel=hotels.find(h=>hotelSlug(h.name)===wanted||String(h._id||h.id||"")===wanted)||hotels[0];
  const destName={hunza:"Hunza",skardu:"Skardu",naran:"Naran Kaghan"}[hotel.destination]||hotel.destination;
  document.title=`${hotel.name} — SairKarLo`;
  const img=document.getElementById("detail-image"); img.src=hotel.imageUrl||""; img.alt=`${hotel.name} in ${destName}`;
  document.getElementById("detail-destination").textContent=destName;
  document.getElementById("detail-name").textContent=hotel.name;
  document.getElementById("detail-location").textContent=hotel.location||destName;
  document.getElementById("detail-stars").innerHTML=ratingLabel(hotel.rating,hotel.reviewsCount)?starMarkup(hotel.rating):"";
  document.getElementById("detail-rating").textContent=ratingLabel(hotel.rating,hotel.reviewsCount)?`Guest rating ${ratingLabel(hotel.rating,hotel.reviewsCount)}`:"Guest reviews coming soon";
  document.getElementById("detail-description").textContent=hotel.description||`${hotel.name} is a comfortable stay in ${hotel.location||destName}, ideal for travellers exploring ${destName}. Enjoy ${(hotel.amenities||[]).join(", ").toLowerCase()} with warm local hospitality, booked easily through SairKarLo on WhatsApp.`;
  document.getElementById("detail-amenities").innerHTML=(hotel.amenities||[]).map(a=>`<li>${a}</li>`).join("");
  document.getElementById("detail-price").innerHTML=`${formatPKR(hotel.pricePerNight)} <span>/ night</span>`;
  {let q={};try{q=JSON.parse(localStorage.getItem("sairkarloHotelInquiry")||"{}")}catch(e){}
  const lines=[`Assalam-o-Alaikum SairKarLo, I want to book ${hotel.name} in ${destName}.`];
  if(q.checkin)lines.push(`Check-in: ${q.checkin}`); if(q.checkout)lines.push(`Check-out: ${q.checkout}`);
  if(q.guests)lines.push(`Guests: ${q.guests}`); if(q.rooms)lines.push(`Rooms: ${q.rooms}`);
  lines.push("Please confirm availability and final rate.");
  document.getElementById("detail-whatsapp").href=`https://wa.me/923404762507?text=${encodeURIComponent(lines.join("\n"))}`;}
  // Gallery: hotel photo first, then same-destination stay photos
  const gallery=[hotel.imageUrl,...hotels.filter(h=>h.destination===hotel.destination&&h.name!==hotel.name).map(h=>h.imageUrl),
    ...hotels.filter(h=>h.destination!==hotel.destination).map(h=>h.imageUrl)].filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,4);
  const thumbs=document.getElementById("gallery-thumbs");
  if(thumbs){thumbs.innerHTML=gallery.map((src,i)=>`<button type="button" class="gallery-thumb${i===0?" active":""}" data-gallery-src="${src}" aria-label="Show photo ${i+1} of ${hotel.name}"><img src="${src}" alt="${hotel.name} photo ${i+1}" loading="lazy" decoding="async"></button>`).join("");
    thumbs.querySelectorAll(".gallery-thumb").forEach(btn=>btn.addEventListener("click",()=>{
      img.src=btn.dataset.gallerySrc;
      thumbs.querySelectorAll(".gallery-thumb").forEach(b=>b.classList.toggle("active",b===btn));
    }));}
  // Room types (sample, derived from nightly rate)
  const roomsEl=document.getElementById("room-types");
  if(roomsEl){const base=Number(hotel.pricePerNight)||0;
    const rooms=[["Standard Room","2 guests · Queen bed · Mountain-facing window",base],
      ["Deluxe Room","2–3 guests · King bed · Balcony · Breakfast included",Math.round(base*1.35/100)*100],
      ["Family Suite","4–5 guests · Two rooms · Lounge · Breakfast included",Math.round(base*1.9/100)*100]];
    roomsEl.innerHTML=rooms.map(([n,d,p])=>`<article class="room-card"><h3>${n}</h3><p>${d}</p><p class="hotel-price">${formatPKR(p)} <span>/ night</span></p><a class="btn btn-outline" href="https://wa.me/923404762507?text=${encodeURIComponent(`Assalam-o-Alaikum SairKarLo, I want to book the ${n} at ${hotel.name} in ${destName}. Please confirm availability and final rate.`)}" target="_blank" rel="noopener">Book on WhatsApp</a></article>`).join("");}
  // Map (no API key)
  const mapQ=encodeURIComponent(`${hotel.name}, ${hotel.location||destName}, Pakistan`);
  const mapFrame=document.getElementById("detail-map");
  if(mapFrame)mapFrame.src=`https://www.google.com/maps?q=${mapQ}&output=embed`;
  const mapLink=document.getElementById("detail-map-link");
  if(mapLink)mapLink.href=`https://www.google.com/maps/search/?api=1&query=${mapQ}`;
  document.getElementById("related-hotels").innerHTML=hotels.filter(h=>h.destination===hotel.destination&&h.name!==hotel.name).map(h=>`
    <article class="related-card"><img src="${h.imageUrl||""}" alt="${h.name}" loading="lazy" decoding="async"><div>
    <h3>${h.name}</h3><p class="location">${h.location||destName}</p><p class="reviews-note">${ratingLabel(h.rating,h.reviewsCount)?`Guest rating ${ratingLabel(h.rating,h.reviewsCount)}`:"Guest reviews coming soon"}</p>
    <p class="hotel-price">${formatPKR(h.pricePerNight)} <span>/ night</span></p>
    <a class="btn btn-outline" href="hotel-detail.html?hotel=${encodeURIComponent(hotelSlug(h.name))}">View Details</a></div></article>`).join("");
  document.documentElement.dataset.hotelDetail="ready";
})();

// Hotel search suggestions
(function initHotelSearchSuggestions(){
  const input=document.getElementById("hotel-search"); if(!input)return;
  const wrap=input.closest(".hotel-search")||input.parentElement; wrap.classList.add("search-suggest-wrap");
  const list=document.createElement("ul"); list.className="search-suggestions"; list.id="search-suggestions"; list.setAttribute("role","listbox"); list.hidden=true; wrap.appendChild(list);
  input.setAttribute("role","combobox"); input.setAttribute("aria-expanded","false"); input.setAttribute("aria-controls","search-suggestions"); input.setAttribute("autocomplete","off");
  const items=[];
  document.querySelectorAll("[data-hotel-card]").forEach(card=>{
    const name=card.querySelector("h3")?.textContent.trim(); const loc=card.querySelector(".location")?.textContent.trim();
    if(name)items.push({label:name,sub:loc||"",value:name});
  });
  [["Hunza","Destination"],["Skardu","Destination"],["Naran Kaghan","Destination"]].forEach(([label,sub])=>items.push({label,sub,value:label}));
  let active=-1,current=[];
  function close(){list.hidden=true;input.setAttribute("aria-expanded","false");active=-1;}
  function choose(item){input.value=item.value;close();input.dispatchEvent(new Event("input",{bubbles:true}));input.focus();}
  function render(){
    const q=input.value.trim().toLowerCase();
    current=q?allItems().filter(i=>fuzzyMatches(q,i.label+" "+i.sub)).sort((a,b)=>fuzzyScore(q,a.label+" "+a.sub)-fuzzyScore(q,b.label+" "+b.sub)).slice(0,7):[];
    if(!current.length){close();return;}
    list.innerHTML=current.map((i,idx)=>`<li role="option" id="suggest-${idx}" aria-selected="${idx===active}" class="${idx===active?"active":""}"><strong>${i.label}</strong><small>${i.sub}</small></li>`).join("");
    list.hidden=false;input.setAttribute("aria-expanded","true");
    list.querySelectorAll("li").forEach((li,idx)=>li.addEventListener("mousedown",e=>{e.preventDefault();choose(current[idx]);}));
  }
  input.addEventListener("input",()=>{active=-1;render();});
  input.addEventListener("keydown",e=>{
    if(list.hidden)return;
    if(e.key==="ArrowDown"){e.preventDefault();active=Math.min(active+1,current.length-1);render();}
    else if(e.key==="ArrowUp"){e.preventDefault();active=Math.max(active-1,0);render();}
    else if(e.key==="Enter"&&active>=0){e.preventDefault();choose(current[active]);}
    else if(e.key==="Escape"){close();}
  });
  document.addEventListener("click",e=>{if(!wrap.contains(e.target))close();});
})();

// Mobile hotel filter bottom sheet
(function initMobileFilterSheet(){
  const filters=document.getElementById("hotel-filters"); const toggle=document.getElementById("mobile-filter-toggle");
  if(!filters||!toggle)return;
  const backdrop=document.createElement("div"); backdrop.className="filter-backdrop"; backdrop.hidden=true; document.body.appendChild(backdrop);
  const footer=document.createElement("div"); footer.className="filter-sheet-footer";
  footer.innerHTML='<button type="button" class="btn btn-outline" id="sheet-clear">Clear all</button><button type="button" class="btn btn-yellow" id="sheet-show">Show results</button>';
  filters.appendChild(footer);
  const showBtn=footer.querySelector("#sheet-show");
  function syncCount(){const n=document.getElementById("hotel-count")?.textContent||"0";showBtn.textContent=`Show ${n} results`;}
  syncCount();
  const countEl=document.getElementById("hotel-count");
  if(countEl)new MutationObserver(syncCount).observe(countEl,{childList:true});
  function close(){filters.classList.remove("open");toggle.setAttribute("aria-expanded","false");backdrop.hidden=true;document.body.classList.remove("sheet-open");}
  new MutationObserver(()=>{const open=filters.classList.contains("open")&&window.innerWidth<=980;backdrop.hidden=!open;document.body.classList.toggle("sheet-open",open);syncCount();}).observe(filters,{attributes:true,attributeFilter:["class"]});
  backdrop.addEventListener("click",close);
  showBtn.addEventListener("click",close);
  footer.querySelector("#sheet-clear").addEventListener("click",()=>{document.getElementById("clear-filters")?.click();syncCount();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
})();


/* AI Trip Assistant page */
(function(){
  var box=document.getElementById("ai-messages");
  if(!box) return;
  var form=document.getElementById("ai-form"), input=document.getElementById("ai-input");
  var history=[];
  var BOT_AVATAR='<span class="ai-row-avatar" aria-hidden="true"><svg class="icon" aria-hidden="true"><use href="#icon-bot"></use></svg></span>';
  function cleanReply(text){
    return String(text||"").split("\n").filter(function(line){
      return !/sample\/?testing|sample rates|testing rates/i.test(line);
    }).join("\n").replace(/\n{3,}/g,"\n\n").trim();
  }
  function money(v){return "PKR "+Math.round(Number(v)||0).toLocaleString("en-PK");}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function renderCard(c){
    if(c.type==="hotel"||c.type==="car"){
      var a=el("a","ai-result"); a.href=c.url;
      a.appendChild(el("strong",null,c.name));
      a.appendChild(el("small",null,c.detail+" · View →"));
      return a;
    }
    var card=el("div","ai-struct ai-struct-"+c.type);
    card.appendChild(el("strong","ai-struct-title",c.title||""));
    if(c.type==="budget"){
      var rows=[["Hotel ("+c.hotelTier+", "+c.nights+" nights, "+c.rooms+" room(s))",c.breakdown.hotel],
        ["Transport ("+c.transport+", round trip)",c.breakdown.transport],
        ["Food ("+c.days+" days)",c.breakdown.food],["Activities",c.breakdown.activities]];
      rows.forEach(function(r){var row=el("div","ai-struct-row");row.appendChild(el("span",null,r[0]));row.appendChild(el("b",null,money(r[1])));card.appendChild(row);});
      var tot=el("div","ai-struct-row ai-struct-total");tot.appendChild(el("span",null,"Estimated Total"));
      tot.appendChild(el("b",null,money(c.total)));card.appendChild(tot);
      card.appendChild(el("small","ai-struct-note",money(c.perPerson)+" per person · "+c.travelers+" traveler(s) · "+(c.note||"Estimated.")));
      var link=el("a","ai-struct-btn","Open Budget Planner →");link.href="budget-planner.html";card.appendChild(link);
    }else if(c.type==="itinerary"){
      (c.days||[]).forEach(function(d){
        var day=el("div","ai-struct-day");day.appendChild(el("b",null,"Day "+d.day));
        var ul=el("ul");(d.slots||[]).forEach(function(slot){ul.appendChild(el("li",null,slot));});
        day.appendChild(ul);card.appendChild(day);
      });
    }else if(c.type==="packing"){
      var ul2=el("ul","ai-struct-list");
      (c.items||[]).forEach(function(it){ul2.appendChild(el("li",null,"☐ "+it));});
      card.appendChild(ul2);
      var pl=el("a","ai-struct-btn","Open Packing Planner →");pl.href=c.url;card.appendChild(pl);
    }else if(c.type==="weather"){
      if(c.temp!=null)card.appendChild(el("div","ai-struct-temp",c.temp+"°C"+(c.rain?", rain":"")));
      card.appendChild(el("p","ai-struct-note",c.advice||""));
      card.appendChild(el("small","ai-struct-note","Source: "+(c.source||"")+(c.updated?" • Updated "+String(c.updated).replace("T"," "):"")));
    }
    return card;
  }
  function planText(plan,reply){
    var lines=["SairKarLo AI Trip Plan",plan.title,plan.days+" days • "+plan.travelers+" travelers"+(plan.startingCity?" • From "+plan.startingCity:""),"",
      "Estimated Budget (Budget Planner rates):",
      "Hotel: "+money(plan.breakdown.hotel),"Transport: "+money(plan.breakdown.transport),
      "Food: "+money(plan.breakdown.food),"Activities: "+money(plan.breakdown.activities),
      "Total: "+money(plan.total)+" ("+money(plan.perPerson)+" per person)",""];
    (plan.itinerary||[]).forEach(function(d){lines.push(d.title);
      d.slots.forEach(function(s){lines.push("- "+(s.label?s.label+": ":"")+s.text);});lines.push("");});
    lines.push("Plan with SairKarLo: https://pervaiz44.github.io/SairKarLo_Website/");
    return lines.join("\n");
  }
  function addActions(d,plan,reply){
    if(!plan)return;
    var bar=el("div","ai-actions");
    var copy=el("button","ai-action-btn","Copy Plan");copy.type="button";
    copy.addEventListener("click",function(){
      var text=planText(plan,reply);
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(function(){copy.textContent="Copied ✓";setTimeout(function(){copy.textContent="Copy Plan";},2000);})
        .catch(function(){window.prompt("Copy your plan:",text);});
      }else window.prompt("Copy your plan:",text);
    });
    var save=el("button","ai-action-btn ai-action-save","Save to My Trips");save.type="button";
    save.addEventListener("click",function(){
      var token=localStorage.getItem("sairkarloUserToken")||"";
      if(!token){
        try{localStorage.setItem("sairkarlo-ai-plan",JSON.stringify(plan));}catch(e){}
        save.textContent="Saved on this device — Login / Sign Up to keep it";
        setTimeout(function(){window.location.href="auth.html?tab=login";},900);return;
      }
      save.disabled=true;save.textContent="Saving…";
      fetch(SAIRKARLO_API_URL+"/trips",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify(plan)})
        .then(function(r){return r.json();})
        .then(function(j){if(!j.success)throw new Error(j.message||"save");
          save.textContent="Saved ✓ View in Dashboard";
          save.addEventListener("click",function(){window.location.href="dashboard.html#trips";});})
        .catch(function(){save.disabled=false;save.textContent="Could not save — Try again";});
    });
    bar.appendChild(copy);bar.appendChild(save);d.appendChild(bar);
  }
  function add(text,who,cards,plan){
    var row=el("div","ai-row "+who);
    if(who.indexOf("bot")===0)row.innerHTML=BOT_AVATAR;
    var d=el("div","ai-msg "+who);
    if(who.indexOf("typing")>-1){d.innerHTML="<span></span><span></span><span></span>";d.setAttribute("aria-label","Sair AI is typing");}
    else d.appendChild(el("div","ai-msg-text",text));
    (cards||[]).forEach(function(c){d.appendChild(renderCard(c));});
    if(who.indexOf("bot")===0&&who.indexOf("typing")===-1){
      var cardText=(cards||[]).map(function(c){return [c.type,c.name,c.detail,c.title].join(" ");}).join(" ");
      var mentionsPrice=/PKR|Rs\.?\s?\d|\brate\b|\bprice\b|per night|per day/i.test(String(text||"")+" "+cardText)||(cards||[]).some(function(c){return c.type==="budget"||c.type==="hotel"||c.type==="car";});
      if(mentionsPrice&&String(text||"").indexOf("Rate WhatsApp par confirm karein")===-1){
        d.appendChild(el("p","ai-rate-note","Rate WhatsApp par confirm karein — final rate aur availability WhatsApp par confirm hogi."));
      }
      var waBar=el("div","ai-actions ai-whatsapp-actions");
      var wa=el("a","ai-action-btn ai-whatsapp-btn","Confirm on WhatsApp");
      var snippet=String(text||"").replace(/\s+/g," ").trim().slice(0,140);
      wa.href="https://wa.me/923404762507?text="+encodeURIComponent("Assalam-o-Alaikum SairKarLo, Sair AI ne yeh bataya: \""+snippet+"\" — please confirm details, rate aur availability.");
      wa.target="_blank";wa.rel="noopener";
      waBar.appendChild(wa);d.appendChild(waBar);
    }
    addActions(d,plan,text);
    row.appendChild(d);box.appendChild(row);box.scrollTop=box.scrollHeight;return row;
  }
  add("Assalam-o-Alaikum! I am Sair AI, your SairKarLo trip assistant. Tell me your destination, days and group — for example: \"Plan Hunza for 5 days with 4 friends\" — and I will build your itinerary and estimated budget. I remember our conversation, so you can refine the plan step by step.","bot");
  function ask(q,isRetry){
    q=(q||"").trim();if(!q)return;
    if(!isRetry){add(q,"user");history.push({role:"user",text:q});}
    var typing=add("","bot typing");
    var btn=form.querySelector(".ai-send");btn.disabled=true;btn.classList.add("is-loading");
    fetch(SAIRKARLO_API_URL+"/ai/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,history:history.slice(-11,-1)})})
      .then(function(r){return r.json().then(function(j){if(!r.ok||j.success===false)throw new Error(j.message||"failed");return j;});})
      .then(function(j){
        typing.remove();
        var reply=cleanReply(j.reply||"Sorry, I could not answer. Please try again.");
        add(reply,"bot",j.cards,j.plan);history.push({role:"assistant",text:reply});
        if(history.length>24)history=history.slice(-24);
      })
      .catch(function(err){
        typing.remove();
        var row=add("I could not connect right now. "+(err&&err.message&&err.message!=="failed"?err.message:"Please check your internet and try again, or WhatsApp us on 0340 4762507."),"bot");
        var d=row.querySelector(".ai-msg");
        var retry=el("button","ai-action-btn ai-retry","↻ Retry");retry.type="button";
        retry.addEventListener("click",function(){row.remove();ask(q,true);});
        var bar=el("div","ai-actions");bar.appendChild(retry);d.appendChild(bar);
        box.scrollTop=box.scrollHeight;
      })
      .finally(function(){btn.disabled=false;btn.classList.remove("is-loading");input.focus();});
  }
  form.addEventListener("submit",function(e){e.preventDefault();var q=input.value;input.value="";ask(q);});
  document.querySelectorAll("[data-ai-q]").forEach(function(b){b.addEventListener("click",function(){ask(b.getAttribute("data-ai-q"));});});
})();


/* ---- Auth tabs (login / sign up one page) ---- */
(function initAuthTabs(){
  const tabs=document.querySelectorAll("[data-auth-tab]"); if(!tabs.length)return;
  function show(tab,push){
    tabs.forEach(t=>{const on=t.dataset.authTab===tab;t.classList.toggle("active",on);t.setAttribute("aria-selected",String(on));});
    document.querySelectorAll(".auth-panel").forEach(p=>{p.hidden=p.id!=="panel-"+tab;});
    document.title=(tab==="signup"?"Sign Up":"Login")+" — SairKarLo";
    if(push)history.replaceState(null,"","auth.html?tab="+tab);
  }
  const start=new URLSearchParams(location.search).get("tab")==="signup"||location.hash==="#signup"?"signup":"login";
  show(start,false);
  tabs.forEach(t=>t.addEventListener("click",()=>show(t.dataset.authTab,true)));
  document.querySelectorAll("[data-auth-switch]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();show(a.dataset.authSwitch,true);window.scrollTo({top:0,behavior:"smooth"});}));
})();

/* ---- Dark mode + saved link in navbar ---- */
(function initThemeAndSaved(){
  const stored=localStorage.getItem("sairkarloTheme");
  function apply(theme){
    document.documentElement.dataset.theme=theme;
    document.querySelectorAll(".theme-toggle").forEach(b=>{
      b.setAttribute("aria-label",theme==="dark"?"Switch to light mode":"Switch to dark mode");
      b.setAttribute("aria-pressed",String(theme==="dark"));
    });
  }
  apply(stored==="dark"?"dark":"light");
  const actions=document.querySelector(".nav-actions");
  if(actions&&!actions.querySelector(".theme-toggle")){
    const btn=document.createElement("button");
    btn.type="button"; btn.className="theme-toggle";
    btn.innerHTML='<svg class="icon icon-moon" aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><svg class="icon icon-sun" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
    btn.addEventListener("click",()=>{
      const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
      localStorage.setItem("sairkarloTheme",next); apply(next);
    });
    actions.insertBefore(btn,actions.firstChild);
    apply(document.documentElement.dataset.theme);
  }
  if(typeof updateSavedCount==="function")updateSavedCount();
})();

/* ---- My Saved page ---- */
(function initSavedPage(){
  const grid=document.getElementById("saved-grid"); if(!grid)return;
  const empty=document.getElementById("saved-empty");
  function esc(s){return String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
  function render(){
    const items=getSavedItems();
    empty.hidden=items.length>0; grid.hidden=!items.length;
    grid.innerHTML=items.map(it=>`<article class="saved-card">
      ${it.img?`<img src="${esc(it.img)}" alt="${esc(it.name)}" loading="lazy" decoding="async">`:""}
      <div><span class="saved-type">${esc(it.type)}</span><h3>${esc(it.name)}</h3><p>${esc(it.detail)}</p>
      <p class="saved-actions"><a class="btn btn-outline" href="${esc(it.url)}">View</a>
      <button class="btn btn-outline saved-remove" type="button" data-remove="${esc(it.id)}">Remove</button></p></div></article>`).join("");
    grid.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{
      setSavedItems(getSavedItems().filter(s=>s.id!==b.dataset.remove)); render();
    }));
  }
  render();
})();

/* ---- Home global search ---- */
(function initGlobalSearch(){
  const form=document.getElementById("global-search"); if(!form)return;
  const input=document.getElementById("global-search-input");
  const list=document.getElementById("global-suggestions");
  const destName={hunza:"Hunza",skardu:"Skardu",naran:"Naran Kaghan"};
  const items=[];
  const destinationItems=()=>Object.entries(typeof destinationData!=="undefined"?destinationData:{}).map(([slug,d])=>({label:d.shortName||d.name,sub:`Destination · ${d.region||"Pakistan"}`,url:`destinations.html#${slug}`}));
  const allItems=()=>{const seen=new Set();return [...destinationItems(),...items].filter(i=>{const k=i.label+"|"+i.url;if(seen.has(k))return false;seen.add(k);return true;});};
  (typeof FALLBACK_HOTELS!=="undefined"?FALLBACK_HOTELS:[]).forEach(h=>items.push({
    label:h.name,sub:`Hotel · ${h.location||destName[h.destination]||""}`,
    url:`hotel-detail.html?hotel=${hotelSlug(h.name)}`}));
  [["Toyota Corolla","Car Rental · Sedan","rent-a-car.html"],
   ["Suzuki Bolan","Car Rental · Van","rent-a-car.html"],
   ["Toyota Land Cruiser Prado","Car Rental · SUV / 4x4","rent-a-car.html"],
   ["Toyota Hiace Van","Car Rental · Hiace","rent-a-car.html"],
   ["Toyota Fortuner","Car Rental · SUV / 4x4","rent-a-car.html"],
   ["Toyota Coaster","Car Rental · Coaster","rent-a-car.html"],
   ["Budget Planner","Planning","budget-planner.html"],
   ["Packing Planner","Planning","packing-planner.html"],
   ["AI Assistant","Ask Sair AI","ai-assistant.html"],
   ["Hotels","All stays","hotels.html"],
   ["Car Rental","Cars with driver","rent-a-car.html"],
   ["Blog","Travel guides","blog.html"]
  ].forEach(([label,sub,url])=>items.push({label,sub,url}));
  input.setAttribute("role","combobox"); input.setAttribute("aria-expanded","false");
  input.setAttribute("aria-controls","global-suggestions");
  let active=-1,current=[];
  function close(){list.hidden=true;input.setAttribute("aria-expanded","false");active=-1;}
  function render(){
    const q=input.value.trim().toLowerCase();
    current=q?allItems().filter(i=>fuzzyMatches(q,i.label+" "+i.sub)).sort((a,b)=>fuzzyScore(q,a.label+" "+a.sub)-fuzzyScore(q,b.label+" "+b.sub)).slice(0,8):[];
    if(!current.length){close();return;}
    list.innerHTML=current.map((i,idx)=>`<li role="option" id="gsuggest-${idx}" aria-selected="${idx===active}" class="${idx===active?"active":""}"><strong>${i.label}</strong><small>${i.sub}</small></li>`).join("");
    list.hidden=false;input.setAttribute("aria-expanded","true");
    list.querySelectorAll("li").forEach((li,idx)=>li.addEventListener("mousedown",e=>{e.preventDefault();window.location.href=current[idx].url;}));
  }
  input.addEventListener("input",()=>{active=-1;render();});
  input.addEventListener("keydown",e=>{
    if(e.key==="ArrowDown"&&!list.hidden){e.preventDefault();active=Math.min(active+1,current.length-1);render();}
    else if(e.key==="ArrowUp"&&!list.hidden){e.preventDefault();active=Math.max(active-1,0);render();}
    else if(e.key==="Escape"){close();}
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(active>=0&&current[active]){window.location.href=current[active].url;return;}
    const q=input.value.trim().toLowerCase(); if(!q)return;
    const hit=allItems().filter(i=>fuzzyMatches(q,i.label+" "+i.sub)).sort((a,b)=>fuzzyScore(q,a.label+" "+a.sub)-fuzzyScore(q,b.label+" "+b.sub))[0];
    window.location.href=hit?hit.url:`hotels.html`;
  });
  document.addEventListener("click",e=>{if(!form.contains(e.target))close();});
})();

/* ---- User Dashboard ---- */
(function initDashboard(){
  const root=document.querySelector(".dash-page"); if(!root)return;
  const apiUrl=typeof SAIRKARLO_API_URL!=="undefined"?SAIRKARLO_API_URL:"";
  const token=localStorage.getItem("sairkarloUserToken")||"";
  if(!token){window.location.href="auth.html?tab=login";return;}
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let user={}; try{user=JSON.parse(localStorage.getItem("sairkarloUser")||"{}")}catch{}
  const initials=n=>String(n||"S").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"S";
  function paintUser(){
    document.getElementById("dash-avatar").textContent=initials(user.name);
    document.getElementById("dash-avatar-large").textContent=initials(user.name);
    document.getElementById("dash-side-name").textContent=user.name||"Traveller";
    document.getElementById("dash-side-email").textContent=user.email||"";
    document.getElementById("dash-greeting").textContent="Assalam-o-Alaikum, "+(String(user.name||"Traveller").split(" ")[0]);
    document.getElementById("dash-name").value=user.name||"";
    document.getElementById("dash-email").value=user.email||"";
    document.getElementById("dash-phone").value=user.phone||"";
  }
  paintUser();
  const tabs=[...document.querySelectorAll("[data-dash-tab]")];
  function show(tab){
    tabs.forEach(b=>b.classList.toggle("active",b.dataset.dashTab===tab));
    document.querySelectorAll("[data-dash-panel]").forEach(p=>p.classList.toggle("active",p.dataset.dashPanel===tab));
    if(history.replaceState)history.replaceState(null,"",tab==="overview"?"dashboard.html":"dashboard.html#"+tab);
    window.scrollTo({top:0,behavior:"smooth"});
  }
  tabs.forEach(b=>b.addEventListener("click",()=>show(b.dataset.dashTab)));
  const start=(location.hash||"").replace("#","");
  if(["bookings","saved","profile","trips","packing"].includes(start))show(start);
  document.getElementById("dash-logout").addEventListener("click",()=>{
    localStorage.removeItem("sairkarloUserToken");localStorage.removeItem("sairkarloUser");
    window.location.href="index.html";
  });
  function countUp(el,val){
    if(!el)return; const end=Number(val)||0;
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){el.textContent=end;return;}
    let cur=0; const step=Math.max(1,Math.ceil(end/24));
    const t=setInterval(()=>{cur+=step;if(cur>=end){cur=end;clearInterval(t)}el.textContent=cur},28);
  }
  const statusClass=s=>({pending:"st-pending",confirmed:"st-confirmed",cancelled:"st-cancelled",completed:"st-completed"}[String(s||"pending").toLowerCase()]||"st-pending");
  function bookingCard(b){
    const code=b.bookingCode||"-";
    const waText=`Assalam-o-Alaikum SairKarLo, meri booking ke baare mein poochna hai. Booking code: ${code}${b.itemName?` (${b.itemName})`:""} — Status: ${b.status||"pending"}. Please update dein.`;
    return `<article class="dash-card dash-booking-${statusClass(b.status)}"><div class="dash-card-top"><span class="dash-type">${esc(b.bookingType||"booking")}</span><span class="dash-status ${statusClass(b.status)}">${esc(b.status||"pending")}</span></div><h3>${esc(b.itemName||"SairKarLo Booking")}</h3><p><strong>Code:</strong> ${esc(code)}</p>${b.destination?`<p><strong>Destination:</strong> ${esc(b.destination)}</p>`:""}${b.travelDate?`<p><strong>Travel Date:</strong> ${esc(String(b.travelDate).slice(0,10))}</p>`:""}<p><strong>Guests:</strong> ${esc(b.guests||1)}</p>${b.message?`<p>${esc(b.message)}</p>`:""}<p class="dash-booking-actions"><a class="btn btn-green dash-whatsapp-btn" href="https://wa.me/923404762507?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">Ask on WhatsApp (${esc(code)})</a></p></article>`;
  }
  const emptyBookings=`<div class="dash-empty empty-state"><span class="empty-icon" aria-hidden="true"><svg class="icon icon-lg"><use href="#icon-calendar"></use></svg></span><h3>No bookings yet</h3><p>Explore hotels and cars to make your first booking.</p><a class="btn btn-green" href="hotels.html">Explore Hotels</a></div>`;
  async function loadBookings(){
    try{
      const r=await fetch(`${apiUrl}/auth/my-bookings`,{headers:{Authorization:`Bearer ${token}`}});
      const j=await r.json(); if(!r.ok)throw new Error(j.message||"Could not load bookings");
      const list=j.data||[];
      countUp(document.getElementById("stat-bookings"),list.length);
      countUp(document.getElementById("stat-pending"),list.filter(b=>["pending","confirmed"].includes(String(b.status).toLowerCase())&&String(b.travelDate||"9999")>=new Date().toISOString().slice(0,10)).length||list.filter(b=>String(b.status).toLowerCase()==="pending").length);
      countUp(document.getElementById("stat-confirmed"),list.filter(b=>String(b.status).toLowerCase()==="confirmed").length);
      document.getElementById("dash-bookings-msg").textContent=list.length?list.length+" booking(s) found.":"";
      document.getElementById("dash-bookings").removeAttribute("aria-busy");
      document.getElementById("dash-recent").removeAttribute("aria-busy");
      document.getElementById("dash-bookings").innerHTML=list.length?list.map(bookingCard).join(""):emptyBookings;
      document.getElementById("dash-recent").innerHTML=list.length?list.slice(0,3).map(bookingCard).join(""):emptyBookings;
    }catch(e){
      document.getElementById("dash-bookings-msg").textContent=friendlyError(e,"Could not load bookings right now. Please refresh the page.");
      document.getElementById("dash-bookings").removeAttribute("aria-busy");
      document.getElementById("dash-recent").removeAttribute("aria-busy");
      document.getElementById("dash-bookings").innerHTML=emptyBookings;
      document.getElementById("dash-recent").innerHTML=emptyBookings;
    }
  }
  function renderSaved(){
    const items=typeof getSavedItems==="function"?getSavedItems():[];
    countUp(document.getElementById("stat-saved"),items.length);
    const grid=document.getElementById("dash-saved"),empty=document.getElementById("dash-saved-empty");
    empty.hidden=items.length>0; grid.hidden=!items.length;
    grid.innerHTML=items.map(it=>`<article class="dash-card">${it.img?`<img class="dash-card-img" src="${esc(it.img)}" alt="${esc(it.name)}" loading="lazy" decoding="async">`:""}<span class="dash-type">${esc(it.type)}</span><h3>${esc(it.name)}</h3><p>${esc(it.detail)}</p><p class="saved-actions"><a class="btn btn-green" href="${esc(it.url)}">View / Book</a><button class="btn btn-outline" type="button" data-dash-remove="${esc(it.id)}">Remove</button></p></article>`).join("");
    grid.querySelectorAll("[data-dash-remove]").forEach(b=>b.addEventListener("click",()=>{
      if(typeof setSavedItems==="function")setSavedItems(getSavedItems().filter(s=>s.id!==b.dataset.dashRemove));
      renderSaved();
    }));
  }
  async function loadMe(){
    try{const r=await fetch(`${apiUrl}/auth/me`,{headers:{Authorization:`Bearer ${token}`}});const j=await r.json();
      if(r.ok&&j.data){user=j.data;localStorage.setItem("sairkarloUser",JSON.stringify(user));paintUser();}
    }catch{}
  }
  guardNamePhoneInputs(document.getElementById("dash-name"), document.getElementById("dash-phone"));
  document.getElementById("dash-profile-form").addEventListener("submit",async e=>{
    e.preventDefault();const msg=document.getElementById("dash-profile-msg");
    const nameEl=document.getElementById("dash-name"), phoneEl=document.getElementById("dash-phone");
    const nameOk=setFieldError(nameEl,"dash-name-error",validPersonName(nameEl.value)?"":"Please enter your real name using alphabets only (minimum 3 letters, no numbers).");
    const phoneOk=setFieldError(phoneEl,"dash-phone-error",!phoneEl.value.trim()||validPkPhone(phoneEl.value)?"":"Please enter a valid Pakistani mobile number, e.g. 0340 4762507.");
    if(!nameOk||!phoneOk){msg.className="auth-message";msg.textContent="Please fix the highlighted fields.";e.target.querySelector(".input-invalid")?.focus();return;}msg.className="auth-message";msg.textContent="Saving...";const btn=e.target.querySelector('[type="submit"]');setButtonLoading(btn,true,"Saving profile...");
    try{const r=await fetch(`${apiUrl}/auth/profile`,{method:"PUT",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},
      body:JSON.stringify({name:document.getElementById("dash-name").value.trim(),phone:document.getElementById("dash-phone").value.trim()})});
      const j=await r.json();if(!r.ok)throw new Error(j.message||"Could not save profile");
      user=j.data;localStorage.setItem("sairkarloUser",JSON.stringify(user));paintUser();
      msg.className="auth-message success";msg.textContent="Profile saved successfully.";showToast("Profile saved successfully.");
    }catch(err){msg.textContent=friendlyError(err,"Could not save your profile. Please try again.")}finally{setButtonLoading(btn,false)}
  });
  document.getElementById("dash-password-form").addEventListener("submit",async e=>{
    e.preventDefault();const msg=document.getElementById("dash-password-msg");msg.className="auth-message";msg.textContent="Please wait...";const btn=e.target.querySelector('[type="submit"]');setButtonLoading(btn,true,"Changing password...");
    try{const r=await fetch(`${apiUrl}/auth/change-password`,{method:"PUT",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},
      body:JSON.stringify({currentPassword:document.getElementById("dash-current-password").value,newPassword:document.getElementById("dash-new-password").value})});
      const j=await r.json();if(!r.ok)throw new Error(j.message||"Could not change password");
      e.target.reset();msg.className="auth-message success";msg.textContent="Password changed successfully.";showToast("Password changed successfully.");
    }catch(err){msg.textContent=friendlyError(err,"Could not change your password. Please try again.")}finally{setButtonLoading(btn,false)}
  });
  const tripImages={hunza:"assets/images/hunza.webp",skardu:"https://www.soultrips.co/media/1553/shangrila-lower-kachura-lake.jpg",naran:"https://marveloustourism.com/wp-content/uploads/2024/05/Lake-Saiful-Malok-Naran-by-Marvelous-Tourism-International-1.jpg"};
  const tripMoney=v=>"PKR "+Math.round(Number(v)||0).toLocaleString("en-PK");
  const emptyTrips=`<div class="dash-empty empty-state"><span class="empty-icon" aria-hidden="true"><svg class="icon icon-lg"><use href="#icon-map-pin"></use></svg></span><h3>No saved trips yet</h3><p>Plan a trip in the Smart Trip Planner and press Save Trip — it will appear here.</p><a class="btn btn-green" href="budget-planner.html">Plan My Trip</a></div>`;
  function tripCard(t){
    const status=String(t.status||"planned").toLowerCase();
    const date=t.departureDate?esc(String(t.departureDate).slice(0,10))+(t.returnDate?" → "+esc(String(t.returnDate).slice(0,10)):""):(t.flexibleDates?"Flexible dates":"Dates not set");
    return `<article class="dash-card"><img class="dash-card-img" src="${tripImages[t.destination]||tripImages.hunza}" alt="${esc(t.destinationName||t.destination||"Trip")}" loading="lazy" decoding="async"><div class="dash-card-top"><span class="dash-type">${esc(t.destinationName||t.destination||"Trip")}</span><span class="dash-status ${status==="completed"?"st-completed":status==="draft"?"st-pending":"st-confirmed"}">${esc(status)}</span></div><h3>${esc(t.title||"My Trip")}</h3><p><strong>Dates:</strong> ${date}</p><p><strong>${esc(t.days||"-")} days</strong> • ${esc(t.travelers||"-")} travelers${t.hotelTier?" • Hotel: "+esc(t.hotelTier):""}${t.transport?" • "+esc(t.transport):""}</p><p><strong>Budget:</strong> ${tripMoney(t.total)} <small>(${tripMoney(t.perPerson)} per person)</small></p><div class="trip-card-actions"><a class="btn btn-green" href="budget-planner.html?trip=${encodeURIComponent(t._id)}">Open / Edit</a><button type="button" data-trip-duplicate="${esc(t._id)}">Duplicate</button>${status!=="completed"?`<button type="button" data-trip-complete="${esc(t._id)}">Mark Completed</button>`:""}<button type="button" data-trip-delete="${esc(t._id)}">Delete</button></div></article>`;
  }
  async function tripAction(path,method,body){
    const r=await fetch(`${apiUrl}${path}`,{method,headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:body?JSON.stringify(body):undefined});
    const j=await r.json().catch(()=>({})); if(!r.ok)throw new Error(j.message||"Something went wrong"); return j;
  }
  async function loadTrips(){
    const grid=document.getElementById("dash-trips"); if(!grid)return;
    try{
      const r=await fetch(`${apiUrl}/trips`,{headers:{Authorization:`Bearer ${token}`}});
      const j=await r.json(); if(!r.ok)throw new Error(j.message||"Could not load trips");
      const list=j.data||[];
      document.getElementById("dash-trips-msg").textContent=list.length?list.length+" saved trip(s). Open any trip to edit it in the planner.":"";
      grid.removeAttribute("aria-busy");
      grid.innerHTML=list.length?list.map(tripCard).join(""):emptyTrips;
      grid.querySelectorAll("[data-trip-delete]").forEach(b=>b.addEventListener("click",async()=>{
        if(!confirm("Delete this saved trip?"))return;
        try{await tripAction(`/trips/${encodeURIComponent(b.dataset.tripDelete)}`,"DELETE");showToast("Trip deleted.");loadTrips();}
        catch(e){showToast(friendlyError(e,"Could not delete trip."),"error");}
      }));
      grid.querySelectorAll("[data-trip-duplicate]").forEach(b=>b.addEventListener("click",async()=>{
        try{await tripAction(`/trips/${encodeURIComponent(b.dataset.tripDuplicate)}/duplicate`,"POST",{});showToast("Trip duplicated.");loadTrips();}
        catch(e){showToast(friendlyError(e,"Could not duplicate trip."),"error");}
      }));
      grid.querySelectorAll("[data-trip-complete]").forEach(b=>b.addEventListener("click",async()=>{
        try{
          const got=await tripAction(`/trips/${encodeURIComponent(b.dataset.tripComplete)}`,"GET");
          await tripAction(`/trips/${encodeURIComponent(b.dataset.tripComplete)}`,"PUT",{...got.data,status:"completed"});
          showToast("Trip marked completed.");loadTrips();
        }catch(e){showToast(friendlyError(e,"Could not update trip."),"error");}
      }));
    }catch(e){
      document.getElementById("dash-trips-msg").textContent=friendlyError(e,"Could not load your trips right now. Please refresh the page.");
      grid.removeAttribute("aria-busy"); grid.innerHTML=emptyTrips;
    }
  }

  const emptyPacking=`<div class="dash-empty empty-state"><span class="empty-icon" aria-hidden="true"><svg class="icon icon-lg"><use href="#icon-compass"></use></svg></span><h3>No packing lists yet</h3><p>Create a SmartPack checklist and press Save List — it will appear here.</p><a class="btn btn-green" href="packing-planner.html">Create Packing List</a></div>`;
  function packingCard(p){
    const lists=p.lists||[]; const total=lists.reduce((a,l)=>a+l.length,0);
    const done=lists.reduce((a,l)=>a+l.filter(x=>x.packed).length,0);
    const pct=total?Math.round(done/total*100):0;
    return `<article class="dash-card"><img class="dash-card-img" src="${tripImages[p.destination]||tripImages.hunza}" alt="${esc(p.destinationName||p.destination||"Packing")}" loading="lazy" decoding="async"><div class="dash-card-top"><span class="dash-type">${esc(p.destinationName||p.destination||"Trip")}</span><span class="dash-status ${pct===100?"st-completed":"st-pending"}">${pct}% packed</span></div><h3>${esc(p.title||"Packing List")}</h3><p><strong>${esc(p.season||"")}</strong> • ${esc(p.days||"-")} days • ${esc(p.travelers||"-")} travelers</p><p>${done} of ${total} items packed${p.tripName?` • Trip: ${esc(p.tripName)}`:""}</p><div class="trip-card-actions"><a class="btn btn-green" href="packing-planner.html?packing=${encodeURIComponent(p._id)}">Open / Edit</a><button type="button" data-packing-delete="${esc(p._id)}">Delete</button></div></article>`;
  }
  async function loadPacking(){
    const grid=document.getElementById("dash-packing"); if(!grid)return;
    try{
      const r=await fetch(`${apiUrl}/packing-lists`,{headers:{Authorization:`Bearer ${token}`}});
      const j=await r.json(); if(!r.ok)throw new Error(j.message||"Could not load packing lists");
      const list=j.data||[];
      document.getElementById("dash-packing-msg").textContent=list.length?list.length+" saved packing list(s). Open any list to continue packing.":"";
      grid.removeAttribute("aria-busy");
      grid.innerHTML=list.length?list.map(packingCard).join(""):emptyPacking;
      grid.querySelectorAll("[data-packing-delete]").forEach(b=>b.addEventListener("click",async()=>{
        if(!confirm("Delete this packing list?"))return;
        try{await tripAction(`/packing-lists/${encodeURIComponent(b.dataset.packingDelete)}`,"DELETE");showToast("Packing list deleted.");loadPacking();}
        catch(e){showToast(friendlyError(e,"Could not delete packing list."),"error");}
      }));
    }catch(e){
      document.getElementById("dash-packing-msg").textContent=friendlyError(e,"Could not load your packing lists right now. Please refresh the page.");
      grid.removeAttribute("aria-busy"); grid.innerHTML=emptyPacking;
    }
  }
  loadMe();loadBookings();renderSaved();loadTrips();loadPacking();
})();

// Anonymous website activity tracking (no personal data, respects Do Not Track)
(function(){
  try{
    if(navigator.doNotTrack==="1"||window.doNotTrack==="1") return;
    var sid=sessionStorage.getItem("sairkarloSession");
    if(!sid){sid=Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem("sairkarloSession",sid);}
    var w=window.innerWidth||1024;
    var device=w<768?"mobile":w<1024?"tablet":"desktop";
    var payload=JSON.stringify({page:window.location.pathname,referrer:document.referrer||"",device:device,sessionId:sid});
    if(navigator.sendBeacon){navigator.sendBeacon(SAIRKARLO_API_URL+"/analytics/track",new Blob([payload],{type:"application/json"}));}
    else{fetch(SAIRKARLO_API_URL+"/analytics/track",{method:"POST",headers:{"Content-Type":"application/json"},body:payload,keepalive:true}).catch(function(){});}
  }catch(e){}
})();

// Subtle scroll reveal. Content is visible by default; only JS adds the
// hidden starting state, and reduced-motion users get no animation.
function initScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const items = document.querySelectorAll(".destination-card,.hotel-card,.car-card,.feature-card,.blog-card,.info-card,.itinerary-card,.faq-item,.section-head");
  if (!items.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach((item) => { item.classList.add("reveal"); observer.observe(item); });
  window.setTimeout(() => items.forEach((item) => item.classList.add("is-visible")), 2600);
}
document.addEventListener("DOMContentLoaded", initScrollReveal);


/* WhatsApp: no empty chats — every bare wa.me link gets a ready message
   with page context; card Book links keep their richer hotel/car text. */
(function initWhatsAppPrefill(){
  const page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  const pageLabel={"index.html":"the home page","destinations.html":"Destinations","hotels.html":"Hotels","hotel-detail.html":"a hotel","rent-a-car.html":"Car Rental","budget-planner.html":"the Budget Planner","packing-planner.html":"the Packing Planner","blog.html":"the Blog","ai-assistant.html":"the AI Assistant","contact.html":"the Contact page","feedback.html":"the Feedback page","404.html":"a page that was not found"}[page]||"the SairKarLo website";
  function enrich(link){
    try{
      const url=new URL(link.href);
      if(!/wa\.me$/.test(url.hostname)||url.searchParams.get("text"))return;
      const card=link.closest("article,.hotel-card,.car-card,.destination-card,.info-card,.itinerary-card");
      const title=card?.querySelector("h3,h2")?.textContent.trim();
      const label=(link.textContent||"").trim();
      let text;
      if(title&&/book|ask|chat|whatsapp/i.test(label))text=`Assalam-o-Alaikum SairKarLo, I am asking about ${title}. Please share details and availability.`;
      else text=`Assalam-o-Alaikum SairKarLo, I need help with trip planning. I am on ${pageLabel}.`;
      url.searchParams.set("text",text);
      link.href=url.toString();
    }catch(e){}
  }
  document.querySelectorAll('a[href*="wa.me"]').forEach(enrich);
  new MutationObserver(()=>document.querySelectorAll('a[href*="wa.me"]').forEach(enrich))
    .observe(document.body,{childList:true,subtree:true});
})();


/* ============================================================
   Audit fixes 2027-01-02 (v14): emergency numbers, home road
   strip, image fallbacks, destination deep-links, mobile
   show-more. Everything here is optional-field safe: if the
   API is down or a field is missing, the built-in defaults
   already on the page stay visible.
   ============================================================ */
(function initAuditFixes() {
  const BLOG_FALLBACK = "assets/images/blog-fallback.svg";
  const HUNZA_IMAGE = "assets/images/hunza.webp";
  const DEFAULT_EMERGENCY = [
    { label: "Rescue", number: "1122" },
    { label: "Police", number: "15" },
  ];

  /* ---- Emergency numbers: accept string / array / object shapes ---- */
  function normalizeEmergency(value) {
    const out = [];
    const push = (label, number) => {
      const num = String(number ?? "").trim();
      if (!num || !/\d/.test(num)) return;
      const cleanLabel = String(label || "Emergency").replace(/[:\-–]+$/, "").trim() || "Emergency";
      if (!out.some((item) => item.label.toLowerCase() === cleanLabel.toLowerCase() && item.number === num)) {
        out.push({ label: cleanLabel, number: num });
      }
    };
    const parsePart = (part) => {
      const text = String(part || "").trim();
      if (!text) return;
      const match = text.match(/^(.+?)[\s:\-–]*(\+?[\d][\d\s\-]{1,14}\d|\d{2,5})$/);
      if (match && /[a-z]/i.test(match[1])) push(match[1], match[2].replace(/\s+/g, " ").trim());
      else if (/^\+?[\d\s\-]+$/.test(text)) push("Emergency", text);
      else push(text, "");
    };
    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item && typeof item === "object") {
          push(item.label || item.name || item.service || item.title, item.number || item.phone || item.value);
        } else parsePart(item);
      });
    } else if (value && typeof value === "object") {
      Object.entries(value).forEach(([key, val]) => {
        if (val && typeof val === "object") push(key, val.number || val.phone || val.value);
        else push(key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase()), val);
      });
    } else if (typeof value === "string" && value.trim()) {
      value.split(/\n|;|\|/).forEach((chunk) => {
        // "Rescue 1122, Police 15" -> two parts; a lone comma inside one
        // entry without a following label+number stays together.
        const parts = chunk.split(/,(?=\s*[A-Za-z][^,]*\d)/);
        parts.forEach(parsePart);
      });
    }
    return out.slice(0, 8);
  }

  function renderEmergency(key) {
    const grid = document.getElementById("emergency-grid");
    if (!grid) return;
    const destKey = key || (typeof currentDestinationKey !== "undefined" && currentDestinationKey) ||
      window.location.hash.replace("#", "") || "hunza";
    const destination = (typeof destinationData !== "undefined" && destinationData[destKey]) || null;
    let numbers = normalizeEmergency(destination?.emergencyNumbers);
    if (!numbers.length) numbers = normalizeEmergency(window.__sairkarloEmergencyNumbers);
    if (!numbers.length) numbers = DEFAULT_EMERGENCY;
    grid.textContent = "";
    numbers.forEach(({ label, number }) => {
      const card = document.createElement("a");
      card.className = "emergency-card";
      card.href = `tel:${number.replace(/[^\d+]/g, "")}`;
      const span = document.createElement("span");
      span.textContent = label;
      const strong = document.createElement("strong");
      strong.textContent = number;
      card.append(span, strong);
      grid.appendChild(card);
    });
    const shortName = destination?.shortName || destination?.name || "Hunza";
    const title = document.getElementById("emergency-title");
    if (title) title.textContent = `Emergency Numbers — ${shortName}`;
    const hotelsLink = document.getElementById("detail-hotels-link");
    const carsLink = document.getElementById("detail-cars-link");
    if (hotelsLink) { hotelsLink.href = `hotels.html?destination=${encodeURIComponent(destKey)}`; hotelsLink.textContent = `Book a Hotel in ${shortName}`; }
    if (carsLink) { carsLink.href = `rent-a-car.html?destination=${encodeURIComponent(destKey)}`; carsLink.textContent = `Rent a Car for ${shortName}`; }
  }
  window.__sairkarloRenderEmergency = renderEmergency;
  renderEmergency();

  /* ---- Home road-status strip from destinations API ---- */
  async function syncRoadStrip() {
    const wrap = document.getElementById("road-strip-items");
    if (!wrap || typeof fetchFromApi !== "function") return;
    const [destinations, statuses] = await Promise.all([
      fetchFromApi("/destinations").catch(() => null),
      fetchFromApi("/road-status").catch(() => null),
    ]);
    const bySlug = new Map();
    (Array.isArray(destinations) ? destinations : []).forEach((item) => {
      const slug = String(item.slug || "").toLowerCase();
      if (slug) bySlug.set(slug, { ...item, slug });
    });
    (Array.isArray(statuses) ? statuses : []).forEach((item) => {
      const slug = String(item.slug || "").toLowerCase();
      if (!slug) return;
      bySlug.set(slug, { ...(bySlug.get(slug) || {}), ...item, slug });
    });
    if (!bySlug.size) return; // keep static defaults; existing sync paints them
    const order = ["hunza", "skardu", "naran"];
    const items = [...bySlug.values()].sort((a, b) => {
      const ai = order.indexOf(a.slug), bi = order.indexOf(b.slug);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
    const words = { open: "Road Open", closed: "Road Closed", seasonal: "Seasonal — Check Before Travel", unknown: "Road Status" };
    wrap.textContent = "";
    items.forEach((item) => {
      const state = ["open", "closed", "seasonal"].includes(item.roadStatus) ? item.roadStatus : "unknown";
      const name = String(item.name || item.slug).replace(/\s+Valley$/i, "");
      const link = document.createElement("a");
      link.className = "road-strip-item";
      link.href = `destinations.html#${encodeURIComponent(item.slug)}`;
      link.dataset.roadStrip = item.slug;
      const strong = document.createElement("strong");
      strong.textContent = name;
      const badge = document.createElement("span");
      badge.className = "road-badge";
      badge.dataset.roadBadge = item.slug;
      badge.innerHTML = typeof trafficLightMarkup === "function" ? trafficLightMarkup(state) : "";
      const text = document.createElement("span");
      text.dataset.roadText = "";
      text.textContent = words[state];
      const alert = document.createElement("span");
      alert.className = "road-alert";
      alert.dataset.roadAlert = "";
      alert.dataset.roadState = state;
      alert.textContent = typeof roadAlertLabel === "function" ? roadAlertLabel(state) : "CHECK";
      badge.append(text, alert);
      const small = document.createElement("small");
      small.dataset.roadUpdated = item.slug;
      const updated = typeof formatUpdatedDate === "function"
        ? formatUpdatedDate(item.roadUpdatedAt || item.updatedAt) : "";
      small.textContent = updated ? `Road updated: ${updated} • Confirm on WhatsApp` : "Confirm on WhatsApp before travel";
      link.append(strong, badge, small);
      wrap.appendChild(link);
    });
  }
  syncRoadStrip();

  /* ---- Image fallbacks: blog default + broken external host ---- */
  function fixBrokenImage(img) {
    if (!img || img.dataset.fallbackApplied) return;
    const src = img.getAttribute("src") || "";
    const inBlog = img.id === "reader-image" ||
      img.closest(".article-card, .featured-article, .article-reader, .blog-card, .related-article-card");
    if (/pakistantourntravel\.com/i.test(src)) {
      img.dataset.fallbackApplied = "1";
      img.src = inBlog ? BLOG_FALLBACK : HUNZA_IMAGE;
    } else if (inBlog && (!src || (img.complete && img.naturalWidth === 0))) {
      img.dataset.fallbackApplied = "1";
      img.src = BLOG_FALLBACK;
    }
  }
  document.addEventListener("error", (event) => {
    if (event.target && event.target.tagName === "IMG") fixBrokenImage(event.target);
  }, true);
  document.querySelectorAll("img").forEach(fixBrokenImage);

  /* ---- ?destination= deep links for Hotels / Car Rental ---- */
  const destParam = new URLSearchParams(window.location.search).get("destination");
  if (destParam) {
    const slug = destParam.toLowerCase();
    const hotelFilter = document.querySelector(`.destination-filter[value="${CSS.escape(slug)}"]`);
    if (hotelFilter && !hotelFilter.checked) {
      hotelFilter.checked = true;
      hotelFilter.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const heroSelect = document.getElementById("hero-destination");
    if (heroSelect && [...heroSelect.options].some((o) => o.value === slug)) heroSelect.value = slug;
    const rentSelect = document.getElementById("rent-destination");
    if (rentSelect) {
      const slugify = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const match = [...rentSelect.options].find((o) =>
        o.value.toLowerCase() === slug || slugify(o.textContent) === slug ||
        slugify(o.textContent).startsWith(slug + "-") || slug.startsWith(slugify(o.textContent) + "-"));
      if (match && rentSelect.value !== match.value) {
        rentSelect.value = match.value;
        rentSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  }

  /* ---- Mobile show-more for long card lists ---- */
  const SHOW_MORE = [
    { grid: "#blog-grid", item: "[data-article-card]", limit: 4, label: "articles" },
    { grid: "#car-grid", item: "[data-car-card]", limit: 3, label: "cars" },
    { grid: ".feature-grid", item: ".feature-card", limit: 2, label: "features" },
    { grid: ".hotel-grid", item: ".hotel-card", limit: 2, label: "hotels" },
    { grid: ".section.blog .blog-grid", item: ".blog-card", limit: 2, label: "articles" },
  ];
  const filterHidden = (el) => el.classList.contains("hidden-article") ||
    el.classList.contains("hidden-car") || el.classList.contains("hidden-hotel") || el.hidden;
  SHOW_MORE.forEach((config) => {
    const grid = document.querySelector(config.grid);
    if (!grid || grid.dataset.showMoreReady) return;
    grid.dataset.showMoreReady = "1";
    let expanded = false;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "show-more-btn";
    button.setAttribute("aria-expanded", "false");
    grid.after(button);
    const apply = () => {
      const items = [...grid.querySelectorAll(`:scope > ${config.item}`)];
      const visible = items.filter((el) => !filterHidden(el));
      let hiddenCount = 0;
      items.forEach((el) => {
        const shouldHide = !expanded && !filterHidden(el) && visible.indexOf(el) >= config.limit;
        if (el.classList.contains("show-more-hidden") !== shouldHide) {
          el.classList.toggle("show-more-hidden", shouldHide);
        }
        if (shouldHide) hiddenCount += 1;
      });
      const showButton = expanded || hiddenCount > 0;
      button.hidden = !showButton;
      button.textContent = expanded ? "Show Less" : `Show More ${config.label} (${hiddenCount} more)`;
      button.setAttribute("aria-expanded", String(expanded));
    };
    button.addEventListener("click", () => { expanded = !expanded; apply(); });
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(() => { queued = false; apply(); });
    }).observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    apply();
  });
})();
