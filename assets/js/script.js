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

function bindFavoriteButtons() {
  document.querySelectorAll(".favorite:not([data-bound])").forEach((button) => {
    button.dataset.bound = "true";
    button.addEventListener("click", () => {
      const isActive = button.classList.toggle("active");
      button.setAttribute("aria-pressed", String(isActive));
    });
  });
}

bindFavoriteButtons();

if (travelDate) {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];
  travelDate.min = localDate;
}

if (searchForm) searchForm.addEventListener("submit", (event) => {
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
    "Hello SairKarLo,",
    `I need details for a ${destination} trip.`,
    `Date: ${formattedDate}`,
    `Travelers: ${travelers}`,
    "Please share hotels, car options and the estimated budget.",
  ].join("\n");

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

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
    image: "https://pakistantourntravel.com/wp-content/uploads/2018/05/Attabad-Lake.webp",
    lat: 36.3167,
    lon: 74.65,
    roadTitle: "Karakoram Highway",
    roadText: "Confirm the latest KKH update before departure. Mountain weather can change road conditions quickly.",
    about: "Hunza Valley is a breathtaking mountain valley in Gilgit-Baltistan, surrounded by Rakaposhi, Ultar Sar and the Passu Cones. Famous for Attabad Lake, ancient forts, apricot orchards and warm local hospitality, it is a perfect blend of natural beauty, culture and adventure along the legendary Karakoram Highway.",
    tags: ["Apricot Orchards", "Scenic Views", "Karakoram Peaks", "Warm Hospitality"],
    bestTime: "Best: April to October for clear views, blossom season, autumn colours and easier road travel.",
    costs: [["Transport (Shared)", "PKR 3,500"], ["Hotel (Mid-Range)", "PKR 8,000"], ["Food & Drinks", "PKR 2,500"], ["Tours & Entry Fees", "PKR 1,500"], ["Miscellaneous", "PKR 1,000"]],
    total: "PKR 16,500 / day",
    places: [
      ["Attabad Lake", "Glacial Lake • Gojal", "https://pakistantourntravel.com/wp-content/uploads/2018/05/Attabad-Lake.webp"],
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
    roadTitle: "Skardu Road",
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
    roadTitle: "Naran–Babusar Road",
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

function renderDestination(key) {
  const destination = destinationData[key];
  if (!destination || !document.getElementById("destination-detail")) return;

  document.querySelectorAll("[data-destination-card]").forEach((card) => {
    card.classList.toggle("selected", card.dataset.destinationCard === key);
  });

  const detailImage = document.getElementById("detail-image");
  detailImage.src = destination.image;
  detailImage.alt = `${destination.name} destination`;
  setText("detail-breadcrumb", destination.name);
  setText("detail-name", destination.name);
  setText("detail-rating", destination.rating);
  setText("detail-region", destination.region);
  setText("detail-altitude", destination.altitude);
  setText("detail-days", destination.days);
  setText("detail-travellers", destination.travellers);
  setText("road-title", destination.roadTitle);
  setText("road-text", destination.roadText);
  setText("about-title", `About ${destination.shortName}`);
  setText("detail-about", destination.about);
  setText("places-title", `Top Places in ${destination.shortName}`);
  setText("guide-title", `${destination.shortName} Travel Guidelines`);
  setText("best-time-note", destination.bestTime);
  setText("cost-total", destination.total);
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
  document.getElementById("stay-grid").innerHTML = destination.hotels.map(([name, area, rating, price, image]) => `
    <article class="stay-card">
      <div class="stay-media">
        <img src="${image}" alt="${name}" loading="lazy">
        <span class="rating-badge"><svg class="icon icon-sm icon-fill" aria-hidden="true"><use href="#icon-star"></use></svg> ${rating}</span>
        <button class="favorite" type="button" aria-label="Save ${name}"><svg class="icon" aria-hidden="true"><use href="#icon-heart"></use></svg></button>
      </div>
      <div class="stay-body">
        <h3>${name}</h3>
        <p class="location"><svg class="icon icon-sm" aria-hidden="true"><use href="#icon-map-pin"></use></svg> ${area}</p>
        <p class="stars">${starMarkup(rating)} <span>${rating >= 4.7 ? "Excellent" : rating >= 4.4 ? "Very Good" : "Good"}</span></p>
        <ul class="amenities"><li>Free WiFi</li><li>Breakfast</li><li>Mountain View</li></ul>
        <div class="stay-footer">
          <strong>${price} <small>/ night</small></strong><a class="btn btn-outline hotel-detail-link" href="hotel-detail.html?hotel=${encodeURIComponent(name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))}">View Details</a>
          <a class="whatsapp-button" href="https://wa.me/923404762507?text=${encodeURIComponent(`Hello, I want to book ${name} in ${destination.shortName}.`)}" target="_blank" rel="noopener"><svg class="icon icon-sm" aria-hidden="true"><use href="#icon-whatsapp"></use></svg> Book</a>
        </div>
      </div>
    </article>`).join("");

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
  const hashDestination = window.location.hash.replace("#", "");
  renderDestination(destinationData[hashDestination] ? hashDestination : "hunza");

  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip").forEach((item) => item.classList.remove("active"));
      chip.classList.add("active");
      const filter = chip.dataset.filter;
      document.querySelectorAll("[data-destination-card]").forEach((card) => {
        card.classList.toggle("hidden-card", filter !== "all" && card.dataset.destinationCard !== filter);
      });
      if (filter !== "all") renderDestination(filter);
    });
  });

  document.querySelectorAll("[data-destination]").forEach((button) => {
    button.addEventListener("click", () => {
      renderDestination(button.dataset.destination);
      if (button.dataset.panel) {
        highlightPanel(button.dataset.panel);
      } else {
        document.getElementById("destination-detail").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

const hotelGrid = document.getElementById("hotel-grid");

if (hotelGrid) {
  const hotelCards = Array.from(document.querySelectorAll("[data-hotel-card]"));
  const priceRange = document.getElementById("price-range");
  const priceOutput = document.getElementById("price-output");
  const hotelSearch = document.getElementById("hotel-search");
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
      const matchesSearch = !searchText || card.dataset.name.includes(searchText);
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

  document.querySelectorAll(".destination-filter, .amenity-filter, input[name='rating-filter']").forEach((input) => {
    input.addEventListener("change", applyHotelFilters);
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

  document.querySelectorAll(".destination-filter, .amenity-filter, input[name='rating-filter']").forEach((input) => {
    input.addEventListener("change", updateActiveFilterCount);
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

  updateActiveFilterCount();
  applyHotelFilters();
}

const carGrid = document.getElementById("car-grid");

if (carGrid) {
  const carCards = Array.from(document.querySelectorAll("[data-car-card]"));
  const pickupCity = document.getElementById("pickup-city");
  const pickupDate = document.getElementById("pickup-date");
  const passengers = document.getElementById("passengers");
  const tripType = document.getElementById("trip-type");
  const rentNote = document.getElementById("rent-search-note");
  const noCars = document.getElementById("no-cars");
  let activeCategory = "all";

  if (pickupDate) {
    const today = new Date();
    pickupDate.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split("T")[0];
  }

  function updateCarBookingLinks() {
    const city = pickupCity.value || "your city";
    carCards.forEach((card) => {
      const link = card.querySelector(".car-book");
      const message = `Hello SairKarLo, I want to book ${card.dataset.carName} with driver from ${city}. Please share availability and final rate.`;
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    });
  }

  function filterCars() {
    const passengerCount = Number(passengers.value || 2);
    let visibleCount = 0;
    carCards.forEach((card) => {
      const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
      const matchesPassengers = Number(card.dataset.seats) >= passengerCount;
      const isVisible = matchesCategory && matchesPassengers;
      card.classList.toggle("hidden-car", !isVisible);
      if (isVisible) visibleCount += 1;
    });
    noCars.hidden = visibleCount !== 0;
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
  });
  passengers.addEventListener("change", filterCars);

  document.getElementById("rent-search").addEventListener("submit", (event) => {
    event.preventDefault();
    filterCars();
    const formattedDate = pickupDate.value
      ? new Date(`${pickupDate.value}T00:00:00`).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" })
      : "Flexible date";
    const message = [
      "Hello SairKarLo,",
      `I need a rent a car with driver from ${pickupCity.value}.`,
      `Pickup Date: ${formattedDate}`,
      `Passengers: ${passengers.value}`,
      `Trip Type: ${tripType.value}`,
      "Please share available cars and final rates.",
    ].join("\n");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });

  updateCarBookingLinks();
  filterCars();
}

const budgetForm = document.getElementById("budget-form");

if (budgetForm) {
  const budgetData = {
    hunza: {
      name: "Hunza Valley",
      hotel: { budget: 4500, standard: 8500, luxury: 18500 },
      transport: { private: 65000, coaster: 45000, bus: 12000 },
      roundTripKm: 1200,
      foodPerPersonDay: 2500,
      activitiesPerPersonDay: 1500,
    },
    skardu: {
      name: "Skardu",
      hotel: { budget: 5000, standard: 9500, luxury: 16999 },
      transport: { private: 75000, coaster: 55000, bus: 15000 },
      roundTripKm: 1300,
      foodPerPersonDay: 2800,
      activitiesPerPersonDay: 1800,
    },
    naran: {
      name: "Naran Kaghan",
      hotel: { budget: 4000, standard: 7500, luxury: 11500 },
      transport: { private: 45000, coaster: 32000, bus: 8000 },
      roundTripKm: 540,
      foodPerPersonDay: 2200,
      activitiesPerPersonDay: 1200,
    },
  };

  let selectedDestination = "";
  let selectedHotelTier = "";
  let selectedTransport = "";
  let latestEstimate = null;

  const daysInput = document.getElementById("budget-days");
  const travelersInput = document.getElementById("budget-travelers");
  const message = document.getElementById("budget-message");
  const money = (value) => `PKR ${Math.round(value).toLocaleString("en-PK")}`;

  function updateRateLabels() {
    const data = budgetData[selectedDestination];
    document.querySelectorAll("[data-rate-label]").forEach((label) => {
      label.textContent = data ? `${money(data.hotel[label.dataset.rateLabel])} / night` : "Select destination first";
    });
    document.querySelectorAll("[data-transport-label]").forEach((label) => {
      const rate = data?.transport[label.dataset.transportLabel];
      label.textContent = !data ? "Select destination first" : rate ? money(rate) : "Not available";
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

  function calculateBudget(showMessage = false) {
    const days = Math.max(1, Number(daysInput.value || 1));
    const travelers = Math.max(1, Number(travelersInput.value || 1));
    const data = budgetData[selectedDestination];

    if (!data || !selectedHotelTier || !selectedTransport) {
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
      setText("sticky-total-cost", "Select options");
      setText("sticky-per-person-cost", "—");
      document.getElementById("per-person-detail").textContent = "Select options";
      if (showMessage) message.textContent = "Please select a destination, hotel tier and transport first.";
      return;
    }

    const nights = Math.max(1, days - 1);
    const rooms = Math.ceil(travelers / 2);
    const hotelRate = data.hotel[selectedHotelTier];
    const fuel = selectedTransport === "owncar" ? ownCarFuel() : null;
    if (selectedTransport === "owncar" && !fuel) {
      latestEstimate = null;
      updateOwnCarNote();
      setText("sticky-total-cost", "Select fuel details");
      setText("sticky-per-person-cost", "—");
      if (showMessage) message.textContent = "Please select fuel type and write fuel price and car average for Own Car.";
      return;
    }
    const transportRate = data.transport[selectedTransport];
    const hotelCost = hotelRate * nights * rooms;
    const transportCost = selectedTransport === "owncar" ? fuel.cost : selectedTransport === "bus" ? transportRate * travelers : transportRate;
    const foodCost = data.foodPerPersonDay * travelers * days;
    const activitiesCost = data.activitiesPerPersonDay * travelers * days;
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
      hotelCost,
      transportCost,
      foodCost,
      activitiesCost,
      total,
      perPerson,
    };

    document.getElementById("destination-pill").textContent = data.name;
    document.getElementById("breakdown-subtitle").textContent = `For ${days} days • ${travelers} travelers • ${data.name}`;
    document.getElementById("hotel-detail").textContent = `${nights} nights × ${money(hotelRate)} • ${rooms} room${rooms > 1 ? "s" : ""} • ${selectedHotelTier}`;
    document.getElementById("transport-detail").textContent = selectedTransport === "owncar" ? `Own Car • ${fuel.fuelType} • ${fuel.litres.toFixed(1)} litres • ${fuel.km} km round trip` : `${selectedTransport === "private" ? "Private Car" : selectedTransport === "coaster" ? "Coaster / Van" : "Bus per person"} • Round trip`;
    setBreakdown("hotel", hotelCost, total);
    setBreakdown("transport", transportCost, total);
    setBreakdown("food", foodCost, total);
    setBreakdown("activities", activitiesCost, total);
    document.getElementById("total-cost").textContent = money(total);
    document.getElementById("per-person-cost").textContent = money(perPerson);
    setText("sticky-total-cost", money(total));
    setText("sticky-per-person-cost", money(perPerson));
    document.getElementById("per-person-detail").textContent = `${travelers} travelers • ${days} days`;
    message.textContent = "Your budget has been calculated. Please confirm exact hotel and car availability on WhatsApp.";
  }

  document.querySelectorAll("[data-budget-destination]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedDestination = button.dataset.budgetDestination;
      document.querySelectorAll("[data-budget-destination]").forEach((item) => item.classList.toggle("active", item === button));
      updateRateLabels();
      calculateBudget();
    });
  });

  document.querySelectorAll("[data-hotel-tier]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedHotelTier = button.dataset.hotelTier;
      document.querySelectorAll("[data-hotel-tier]").forEach((item) => item.classList.toggle("active", item === button));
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
  budgetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    calculateBudget(true);
    document.querySelector(".budget-result-card").scrollIntoView({ behavior: "smooth", block: "start" });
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
      `Food: ${money(e.foodCost)}`,
      `Activities: ${money(e.activitiesCost)}`,
      `Total: ${money(e.total)}`,
      `Per Person: ${money(e.perPerson)}`,
      "Please share exact availability and the final quote.",
    ].join("\n");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  });

  document.getElementById("print-estimate").addEventListener("click", () => window.print());
  updateRateLabels();
  calculateBudget();
}

const blogGrid = document.getElementById("blog-grid");

if (blogGrid) {
  const articles = [
    {
      id: "hunza-itinerary", category: "hunza", categoryName: "Hunza", date: "29 December 2026", readTime: "6 min read",
      title: "The Complete 5-Day Hunza Valley Itinerary",
      excerpt: "Plan Karimabad, Baltit Fort, Attabad Lake, Passu Cones and Eagle's Nest without rushing your trip.",
      image: "https://pakistantourntravel.com/wp-content/uploads/2018/05/Attabad-Lake.webp",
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
  const searchInput = document.getElementById("blog-search");
  const noArticles = document.getElementById("no-articles");
  const reader = document.getElementById("article-reader");
  let currentArticle = null;

  blogGrid.innerHTML = articles.map((article) => `
    <article class="article-card" data-article-card data-category="${article.category}" data-search="${`${article.title} ${article.excerpt} ${article.categoryName}`.toLowerCase()}">
      <div class="article-media">
        <img src="${article.image}" alt="${article.title}" loading="lazy">
        <span class="article-category">${article.categoryName}</span>
      </div>
      <div class="article-body">
        <p class="article-meta"><span>${article.date}</span><span>${article.readTime}</span></p>
        <h3>${article.title}</h3>
        <p>${article.excerpt}</p>
        <div class="article-footer">
          <span class="article-author"><i>S</i> SairKarLo Team</span>
          <button class="article-read-link" type="button" data-read-article="${article.id}">Read More →</button>
        </div>
      </div>
    </article>
  `).join("");

  function filterArticles() {
    const searchText = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;
    document.querySelectorAll("[data-article-card]").forEach((card) => {
      const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
      const matchesSearch = !searchText || card.dataset.search.includes(searchText);
      const isVisible = matchesCategory && matchesSearch;
      card.classList.toggle("hidden-article", !isVisible);
      if (isVisible) visibleCount += 1;
    });
    noArticles.hidden = visibleCount !== 0;
  }

  function openArticle(id) {
    const article = articles.find((item) => item.id === id);
    if (!article) return;
    currentArticle = article;
    document.getElementById("reader-image").src = article.image;
    document.getElementById("reader-image").alt = article.title;
    document.getElementById("reader-meta").innerHTML = `<span>${article.categoryName}</span><span>${article.date}</span><span>${article.readTime}</span><span>By SairKarLo Team</span>`;
    document.getElementById("reader-title").textContent = article.title;
    document.getElementById("reader-content").innerHTML =
      `<p>${article.excerpt}</p>` +
      article.content.map(([heading, text]) => `<h3>${heading}</h3><p>${text}</p>`).join("");
    reader.hidden = false;
    reader.scrollIntoView({ behavior: "smooth", block: "start" });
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
  document.querySelectorAll("[data-read-article]").forEach((button) => {
    button.addEventListener("click", () => openArticle(button.dataset.readArticle));
  });
  document.getElementById("close-reader").addEventListener("click", () => {
    reader.hidden = true;
    document.getElementById("latest-articles").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("share-article").addEventListener("click", async () => {
    if (!currentArticle) return;
    const shareData = { title: currentArticle.title, text: currentArticle.excerpt, url: window.location.href };
    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${currentArticle.title} - ${window.location.href}`)}`, "_blank", "noopener,noreferrer");
    }
  });

  filterArticles();
}

const contactForm = document.getElementById("contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const phone = document.getElementById("contact-phone").value.trim();
    const subject = document.getElementById("contact-subject").value;
    const message = document.getElementById("contact-message").value.trim();
    const whatsappMessage = [
      "Hello SairKarLo,",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Subject: ${subject}`,
      `Message: ${message}`,
    ].join("\n");
    window.open(`https://wa.me/923404762507?text=${encodeURIComponent(whatsappMessage)}`, "_blank", "noopener,noreferrer");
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
  if (!grid) return;
  const hotels = await fetchFromApi("/hotels");
  if (!hotels || hotels.length === 0) return;

  const cards = Array.from(grid.querySelectorAll("[data-hotel-card]"));
  hotels.forEach((hotel) => {
    const card = cards.find(
      (item) => item.querySelector("h3")?.textContent.trim().toLowerCase() === hotel.name.toLowerCase()
    );
    if (!card) return;
    card.dataset.destination = hotel.destination;
    card.dataset.price = hotel.pricePerNight;
    card.dataset.rating = hotel.rating;
    card.dataset.amenities = (hotel.amenities || []).join(" ").toLowerCase();
    const price = card.querySelector(".hotel-price");
    if (price) price.innerHTML = `${formatPKR(hotel.pricePerNight)} <span>/ night</span>`;
    const rating = card.querySelector(".hotel-rating-row strong");
    if (rating && hotel.rating) {
      rating.innerHTML = `<svg class="icon icon-sm icon-fill" aria-hidden="true"><use href="#icon-star"></use></svg> ${hotel.rating}`;
    }
    const stars = card.querySelector(".hotel-rating-row .stars");
    if (stars && hotel.rating) {
      stars.innerHTML = starMarkup(hotel.rating);
      stars.setAttribute("aria-label", `Rated ${hotel.rating} out of 5`);
    }
    const hotelImg = card.querySelector("img");
    if (hotelImg && hotel.imageUrl) hotelImg.src = hotel.imageUrl;
    const amenities = card.querySelector(".amenities");
    if (amenities && hotel.amenities?.length) {
      amenities.innerHTML = hotel.amenities.map((item) => `<li>${item}</li>`).join("");
    }
  });
  document.documentElement.dataset.apiHotels = "connected";
}

async function syncCarsFromApi() {
  const grid = document.getElementById("car-grid");
  if (!grid) return;
  const cars = await fetchFromApi("/cars");
  if (!cars || cars.length === 0) return;

  const cards = Array.from(grid.querySelectorAll("[data-car-card]"));
  cars.forEach((car) => {
    const card = cards.find(
      (item) => (item.dataset.carName || "").toLowerCase() === car.name.toLowerCase()
    );
    if (!card) return;
    card.dataset.category = car.category;
    card.dataset.seats = car.seats;
    const price = card.querySelector(".car-price");
    if (price) {
      price.innerHTML = `${formatPKR(car.pricePerDay)} <span>/ day</span><small>Driver included</small>`;
    }
    const carImg = card.querySelector("img");
    if (carImg && car.imageUrl) carImg.src = car.imageUrl;
    const specs = card.querySelectorAll(".car-specs li strong");
    if (specs[0]) specs[0].textContent = `${car.seats} Seats`;
    if (specs[1] && car.bags) specs[1].textContent = `${car.bags} Bags`;
    if (specs[2]) specs[2].textContent = car.ac ? "AC" : "Non-AC";
    if (specs[3] && car.transmission) specs[3].textContent = car.transmission;
  });
  document.documentElement.dataset.apiCars = "connected";
}

async function syncRoadStatusFromApi() {
  const roadTitle = document.getElementById("road-title");
  if (!roadTitle || typeof destinationData === "undefined") return;
  const statuses = await fetchFromApi("/road-status");
  if (!statuses || statuses.length === 0) return;

  statuses.forEach((item) => {
    if (destinationData[item.slug]) {
      destinationData[item.slug].roadStatus = item.roadStatus;
      if (item.imageUrl) destinationData[item.slug].image = item.imageUrl;
      if (item.roadNote) destinationData[item.slug].roadText = item.roadNote;
    }
  });
  const hashDestination = window.location.hash.replace("#", "");
  if (typeof renderDestination === "function") {
    renderDestination(destinationData[hashDestination] ? hashDestination : "hunza");
  }
  document.documentElement.dataset.apiRoadStatus = "connected";
}

syncHotelsFromApi();
syncCarsFromApi();
syncRoadStatusFromApi();
syncBlogImagesFromApi();

async function syncBlogImagesFromApi() {
  const cards = document.querySelectorAll("[data-article-card]");
  if (!cards.length) return;
  const posts = await fetchFromApi("/blog");
  if (!posts || !posts.length) return;
  cards.forEach((card) => {
    const title = card.querySelector("h3")?.textContent.trim().toLowerCase();
    const post = posts.find((p) => String(p.title || "").toLowerCase() === title);
    const img = card.querySelector("img");
    if (post && post.imageUrl && img) img.src = post.imageUrl;
  });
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
      <form id="booking-form">
        <label>Your Name <input name="customerName" required placeholder="Full name"></label>
        <label>Phone / WhatsApp <input name="phone" required placeholder="03xx xxxxxxx"></label>
        <label>Email <input name="email" type="email" placeholder="you@example.com"></label>
        <label>Travel Date <input name="travelDate" type="date"></label>
        <label>Guests <input name="guests" type="number" min="1" value="2"></label>
        <label>Message <textarea name="message" rows="3" placeholder="Any special request?"></textarea></label>
        <button class="btn btn-yellow booking-submit" type="submit">Send Booking Request</button>
        <p id="booking-result" class="booking-result"></p>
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
    try {
      const savedUser = JSON.parse(localStorage.getItem("sairkarloUser") || "null");
      if (savedUser) {
        const form = modal.querySelector("#booking-form");
        if (savedUser.name) form.elements.customerName.value = savedUser.name;
        if (savedUser.phone) form.elements.phone.value = savedUser.phone;
        if (savedUser.email && form.elements.email) form.elements.email.value = savedUser.email;
      }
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

  modal.querySelector("#booking-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    data.itemName = currentItem;
    data.bookingType = /hotel|inn|resort|lodge|huts|chalet/i.test(currentItem) ? "hotel" : "car";
    if (!apiUrl) {
      result.textContent = "Online booking will start soon. Please book on WhatsApp for now.";
      return;
    }
    try {
      const response = await fetch(`${apiUrl}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(localStorage.getItem("sairkarloUserToken") ? { Authorization: `Bearer ${localStorage.getItem("sairkarloUserToken")}` } : {}) },
        body: JSON.stringify(data),
      });
      const saved = await response.json();
      if (!response.ok) throw new Error(saved.message || "Booking failed");
      result.textContent = `Booking request received. Your booking code is ${saved.data.bookingCode}. We will confirm on WhatsApp.`;
      event.target.reset();
    } catch (error) {
      result.textContent = "Could not send booking right now. Please book on WhatsApp.";
    }
  });
})();


(function initUserAuth() {
  const apiUrl = typeof SAIRKARLO_API_URL !== "undefined" ? SAIRKARLO_API_URL : "";
  const getUser = () => { try { return JSON.parse(localStorage.getItem("sairkarloUser") || "null"); } catch { return null; } };
  const getToken = () => localStorage.getItem("sairkarloUserToken") || "";

  function renderNavAuth() {
    const nav = document.getElementById("main-nav");
    if (!nav || nav.querySelector(".nav-auth")) return;
    const wrap = document.createElement("span");
    wrap.className = "nav-auth";
    const user = getUser();
    if (user && getToken()) {
      const firstName = String(user.name || "Account").trim().split(" ")[0];
      wrap.innerHTML = `<a href="my-bookings.html" class="nav-user-name">Hi, ${firstName}</a><button type="button" id="nav-logout">Logout</button>`;
    } else {
      wrap.innerHTML = `<a href="login.html">Login</a><a href="signup.html">Sign Up</a>`;
    }
    nav.appendChild(wrap);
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
      if (Object.values(data).some((value) => value === "" && value !== data.phone)) {
        message.textContent = "Please fill all required fields.";
        return;
      }
      if (data.name !== undefined && (!/^[A-Za-z][A-Za-z .'-]*$/.test(data.name.trim()) || data.name.replace(/[^A-Za-z]/g, "").length < 2)) {
        message.textContent = "Please enter your real name using alphabets only (no numbers).";
        return;
      }
      if (data.phone && !/^[+0-9][0-9 \-]{6,14}$/.test(data.phone.trim())) {
        message.textContent = "Please enter a valid phone number.";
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
        message.textContent = "Success! Redirecting to your bookings...";
        window.location.href = "my-bookings.html";
      } catch (error) {
        message.textContent = error.message || "Could not connect. Please check your internet and try again.";
      }
    });
  }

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
      message.innerHTML = 'Please <a href="login.html">login</a> to see your bookings. New here? <a href="signup.html">Create an account</a>.';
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
      message.textContent = error.message || "Could not load your bookings right now.";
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
      if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name) || name.replace(/[^A-Za-z]/g, "").length < 2) {
        message.textContent = "Please enter your real name using alphabets only (no numbers)."; return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = "Please enter a valid email address."; return;
      }
      if (!selectedRating) { message.textContent = "Please select a star rating."; return; }
      if (text.length < 5) { message.textContent = "Please write at least 5 characters of feedback."; return; }
      message.textContent = "Sending...";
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
      } catch (error) {
        message.textContent = error.message || "Could not connect. Please check your internet and try again.";
      }
    });

    (async function loadFeedback() {
      const grid = document.getElementById("feedback-grid");
      const listMessage = document.getElementById("feedback-list-message");
      try {
        const response = await fetch(`${apiUrl}/feedback`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load feedback");
        if (!result.data.length) {
          listMessage.textContent = "No approved feedback yet. Be the first to share your experience above.";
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
        listMessage.textContent = "Feedback could not be loaded right now. Please refresh the page.";
      }
    })();
  }

  const forgotForm = document.getElementById("forgot-form");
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
      } catch (error) {
        message.textContent = error.message || "Could not connect. Please check your internet and try again.";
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
        setTimeout(() => { window.location.href = "login.html"; }, 1200);
      } catch (error) {
        message.textContent = error.message || "Could not connect. Please check your internet and try again.";
      }
    });
  }
})();

/* Packing Planner */
(function () {
  var form = document.getElementById("packing-form");
  if (!form) return;
  var state = { destination: "", season: "", days: 3, travelers: 2 };
  var names = { hunza: "Hunza", skardu: "Skardu", naran: "Naran Kaghan" };
  var tips = {
    hunza: "Hunza sits at high altitude — nights stay cold even in summer. Carry a warm jacket, and check Karakoram Highway road status before leaving.",
    skardu: "Skardu is high and dry — sunscreen, lip balm and a water bottle are essential. Flights can delay in bad weather, so keep one buffer day.",
    naran: "Naran Kaghan weather changes fast and Saiful Muluk needs a jeep ride. Carry a rain layer and comfortable walking shoes."
  };
  var checklistEl = document.getElementById("packing-checklist");
  var generated = false;

  function buildItems() {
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
    if (state.travelers > 1) cats[0][1].push(["Shared group items list (who carries what)", ""]);
    return cats;
  }

  function savedTicks() {
    try { return JSON.parse(localStorage.getItem("sairkarlo-packing-ticks") || "{}"); } catch (e) { return {}; }
  }
  function updateProgress() {
    var boxes = checklistEl.querySelectorAll("input[type=checkbox]");
    var done = 0; boxes.forEach(function (b) { if (b.checked) done++; });
    var pct = boxes.length ? Math.round(done / boxes.length * 100) : 0;
    document.getElementById("packing-progress-bar").style.width = pct + "%";
    document.getElementById("packing-progress-text").textContent = done + " of " + boxes.length + " packed";
    document.getElementById("packing-percent-badge").textContent = pct + "%";
    document.getElementById("sticky-packing-progress").textContent = generated ? done + " of " + boxes.length + " packed" : "Select options";
    document.getElementById("sticky-packing-percent").textContent = generated ? pct + "%" : "—";
  }
  function render() {
    if (!state.destination || !state.season) return;
    generated = true;
    var ticks = savedTicks();
    checklistEl.innerHTML = buildItems().map(function (cat, ci) {
      var items = cat[1].map(function (it, ii) {
        var id = state.destination + "-" + state.season + "-" + ci + "-" + ii;
        var checked = ticks[id] ? " checked" : "";
        var qty = it[1] ? '<span class="packing-qty">× ' + it[1] + "</span>" : "";
        return '<label class="packing-item' + (ticks[id] ? " done" : "") + '"><input type="checkbox" data-packing-id="' + id + '"' + checked + '><span class="packing-label">' + it[0] + "</span>" + qty + "</label>";
      }).join("");
      return '<div class="packing-category"><h3>' + cat[0] + "</h3>" + items + "</div>";
    }).join("");
    document.getElementById("packing-subtitle").textContent =
      names[state.destination] + " • " + (state.season === "winter" ? "Winter" : "Summer") + " • " + state.days + " days • " + state.travelers + " travelers";
    document.getElementById("packing-pill").textContent = names[state.destination];
    document.getElementById("packing-tip-title").textContent = names[state.destination] + " Tip";
    document.getElementById("packing-tip-text").textContent = tips[state.destination];
    document.getElementById("packing-message").textContent = "Checklist ready. Tick each item as you pack it.";
    checklistEl.querySelectorAll("input[type=checkbox]").forEach(function (box) {
      box.addEventListener("change", function () {
        var t = savedTicks(); t[box.dataset.packingId] = box.checked;
        try { localStorage.setItem("sairkarlo-packing-ticks", JSON.stringify(t)); } catch (e) {}
        box.closest(".packing-item").classList.toggle("done", box.checked);
        updateProgress();
      });
    });
    updateProgress();
  }
  document.querySelectorAll("[data-packing-destination]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-packing-destination]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active"); state.destination = btn.dataset.packingDestination; render();
    });
  });
  document.querySelectorAll("[data-packing-season]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-packing-season]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active"); state.season = btn.dataset.packingSeason; render();
    });
  });
  document.querySelectorAll("[data-packing-stepper]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var input = document.getElementById(btn.dataset.packingStepper === "days" ? "packing-days" : "packing-travelers");
      var val = Math.min(Number(input.max), Math.max(Number(input.min), Number(input.value || 1) + Number(btn.dataset.change)));
      input.value = val; state[btn.dataset.packingStepper] = val; render();
    });
  });
  ["packing-days", "packing-travelers"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", function (e) {
      state[id === "packing-days" ? "days" : "travelers"] = Math.max(1, Number(e.target.value || 1)); render();
    });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!state.destination || !state.season) {
      document.getElementById("packing-message").textContent = "Please select a destination and season first.";
      return;
    }
    render();
    checklistEl.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("print-checklist").addEventListener("click", function () { window.print(); });
  document.getElementById("reset-checklist").addEventListener("click", function () {
    try { localStorage.removeItem("sairkarlo-packing-ticks"); } catch (e) {}
    render();
  });
  document.getElementById("share-checklist").addEventListener("click", function () {
    var lines = ["SairKarLo Packing Checklist"];
    if (generated) {
      lines.push(names[state.destination] + " • " + state.season + " • " + state.days + " days");
      buildItems().forEach(function (cat) {
        lines.push("", cat[0] + ":");
        cat[1].forEach(function (it) { lines.push("☐ " + it[0] + (it[1] ? " × " + it[1] : "")); });
      });
    } else lines.push("Select destination and season to generate your checklist.");
    window.open("https://wa.me/?text=" + encodeURIComponent(lines.join("\n")), "_blank");
  });
  updateProgress();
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
  const wrap=document.getElementById("hotel-detail"); if(!wrap)return;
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
  document.getElementById("detail-stars").innerHTML=starMarkup(hotel.rating);
  document.getElementById("detail-rating").textContent=hotel.rating?`${hotel.rating} / 5`:"";
  document.getElementById("detail-description").textContent=hotel.description||`${hotel.name} is a comfortable stay in ${hotel.location||destName}, ideal for travellers exploring ${destName}. Enjoy ${(hotel.amenities||[]).join(", ").toLowerCase()} with warm local hospitality, booked easily through SairKarLo on WhatsApp.`;
  document.getElementById("detail-amenities").innerHTML=(hotel.amenities||[]).map(a=>`<li>${a}</li>`).join("");
  document.getElementById("detail-price").innerHTML=`${formatPKR(hotel.pricePerNight)} <span>/ night</span>`;
  document.getElementById("detail-whatsapp").href=`https://wa.me/923404762507?text=${encodeURIComponent(`Hello, I want to book ${hotel.name} in ${destName}.`)}`;
  document.getElementById("related-hotels").innerHTML=hotels.filter(h=>h.destination===hotel.destination&&h.name!==hotel.name).map(h=>`
    <article class="related-card"><img src="${h.imageUrl||""}" alt="${h.name}" loading="lazy" decoding="async"><div>
    <h3>${h.name}</h3><p class="location">${h.location||destName}</p><p class="stars">${starMarkup(h.rating)} ${h.rating||""}</p>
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
    current=q?items.filter(i=>(i.label+" "+i.sub).toLowerCase().includes(q)).slice(0,7):[];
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

// SairKarLo Assistant (rule-based FAQ, no external AI key)
(function initAssistant(){
  if(document.querySelector(".assistant-root"))return;
  const root=document.createElement("div"); root.className="assistant-root"+(document.querySelector(".budget-sticky-total")?" assistant-raised":"");
  root.innerHTML=`
    <button type="button" class="assistant-toggle" aria-expanded="false" aria-controls="assistant-panel">💬 Ask SairKarLo</button>
    <section class="assistant-panel" id="assistant-panel" role="dialog" aria-label="SairKarLo Assistant" hidden>
      <header><strong>SairKarLo Assistant</strong><button type="button" class="assistant-close" aria-label="Close assistant">×</button></header>
      <div class="assistant-messages" aria-live="polite"></div>
      <div class="assistant-chips"></div>
      <form class="assistant-form"><label class="sr-only" for="assistant-input">Ask a question</label>
      <input id="assistant-input" type="text" placeholder="Ask about Hunza, hotels, cars..." autocomplete="off">
      <button type="submit">Send</button></form>
      <a class="assistant-wa" href="https://wa.me/923404762507?text=Hello%20SairKarLo%2C%20I%20need%20help%20planning%20my%20trip." target="_blank" rel="noopener">Chat on WhatsApp instead</a>
    </section>`;
  document.body.appendChild(root);
  const toggle=root.querySelector(".assistant-toggle"),panel=root.querySelector(".assistant-panel"),
        msgs=root.querySelector(".assistant-messages"),chips=root.querySelector(".assistant-chips"),
        form=root.querySelector(".assistant-form"),input=root.querySelector("#assistant-input");
  let dataLoaded=false,hotels=(typeof FALLBACK_HOTELS!=="undefined"?FALLBACK_HOTELS:[]),cars=[
    {name:"Toyota Corolla",pricePerDay:7000,seats:4},{name:"Suzuki Bolan",pricePerDay:6000,seats:7},
    {name:"Toyota Land Cruiser Prado",pricePerDay:18000,seats:5},{name:"Toyota Hiace Van",pricePerDay:15000,seats:12},
    {name:"Toyota Fortuner",pricePerDay:20000,seats:6},{name:"Toyota Coaster",pricePerDay:28000,seats:22}],roads=null;
  async function loadData(){if(dataLoaded)return;dataLoaded=true;
    const [h,c,r]=await Promise.all([fetchFromApi("/hotels"),fetchFromApi("/cars"),fetchFromApi("/road-status")]);
    if(h&&h.length)hotels=h; if(c&&c.length)cars=c; if(r&&r.length)roads=r;}
  function add(text,who="bot"){const d=document.createElement("div");d.className=`assistant-msg ${who}`;d.textContent=text;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;}
  const destInfo={
    hunza:"Hunza Valley is famous for Karimabad, Baltit Fort, Attabad Lake, Passu Cones and Eagle's Nest. Best time is April to October. A 4-5 day trip is ideal.",
    skardu:"Skardu is famous for Shangrila, Upper Kachura Lake, Shigar Fort and Deosai Plains. Best time is May to September. A 4-6 day trip is ideal.",
    naran:"Naran Kaghan is famous for Saiful Muluk Lake, Lulusar Lake, Babusar Top and the Kunhar River. Best time is June to September, as winter roads close."};
  function answer(qRaw){
    const q=qRaw.toLowerCase();
    const dest=q.includes("hunza")?"hunza":q.includes("skardu")?"skardu":(q.includes("naran")||q.includes("kaghan"))?"naran":null;
    const destName={hunza:"Hunza",skardu:"Skardu",naran:"Naran Kaghan"};
    if(/^(hi|hello|assalam|salam)/.test(q))return "Hello! Ask me about Hunza, Skardu, Naran Kaghan, hotels, cars, budget, packing or road status.";
    if(q.includes("road")){ if(roads){const r=dest?roads.filter(x=>x.slug===dest):roads;
      return r.map(x=>`${x.name||destName[x.slug]||x.slug}: ${x.roadStatus}. ${x.roadNote||"Please confirm on WhatsApp before travel."}`).join(" ");}
      return "Road status changes with weather. Please check the Destinations page or confirm the latest update on WhatsApp 0340 4762507 before travel.";}
    if(q.includes("hotel")||q.includes("stay")||q.includes("room")){
      const list=hotels.filter(h=>!dest||h.destination===dest).sort((a,b)=>a.pricePerNight-b.pricePerNight).slice(0,3);
      return (dest?`Hotels in ${destName[dest]}: `:"Our hotels: ")+list.map(h=>`${h.name} (${formatPKR(h.pricePerNight)}/night, rated ${h.rating||"-"})`).join("; ")+". Rates are sample testing rates; confirm on WhatsApp. See the Hotels page for details.";}
    if(q.includes("car")||q.includes("rent")||q.includes("driver")){
      return "Cars with driver (sample rates): "+cars.slice(0,4).map(c=>`${c.name} ${formatPKR(c.pricePerDay)}/day (${c.seats} seats)`).join("; ")+". Pickup from Islamabad, Rawalpindi, Gilgit and Mansehra. See Rent a Car page.";}
    if(q.includes("budget")||q.includes("cost")||q.includes("price")||q.includes("expense"))
      return "Use our Budget Planner page: choose destination, days, travellers, hotel tier and transport (including your own car fuel) and it calculates the total and per-person cost instantly.";
    if(q.includes("pack")||q.includes("cloth")||q.includes("wear"))
      return "Use our Packing Planner page: choose destination, season and days, and it builds your checklist. Always carry CNIC, cash, power bank and warm layers for the mountains.";
    if(q.includes("book")||q.includes("reserve"))
      return "You can book on WhatsApp 0340 4762507, or use the Book button on any hotel or car and choose Online. We confirm availability and final rate on WhatsApp.";
    if(q.includes("contact")||q.includes("phone")||q.includes("number")||q.includes("whatsapp"))
      return "You can reach SairKarLo on WhatsApp at 0340 4762507 or email askpervaiz@gmail.com.";
    if(q.includes("best time")||q.includes("when")&&dest)return destInfo[dest];
    if(dest)return destInfo[dest]+" Ask me about hotels, cars or road status for "+destName[dest]+".";
    return "I can help with Hunza, Skardu and Naran Kaghan trips, hotels, cars, budget, packing and road status. For anything else, please chat on WhatsApp 0340 4762507.";
  }
  async function ask(text){add(text,"user");await loadData();add(answer(text));}
  ["Hunza hotels","Road status","Rent a car prices","Budget planner","Packing list"].forEach(label=>{
    const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",()=>ask(label));chips.appendChild(b);});
  let greeted=false;
  function setOpen(open){panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));
    if(open){if(!greeted){greeted=true;add("Hello! I am the SairKarLo Assistant. Ask me about destinations, hotels, cars, budget, packing or road status.");}input.focus();}}
  toggle.addEventListener("click",()=>setOpen(panel.hidden));
  root.querySelector(".assistant-close").addEventListener("click",()=>setOpen(false));
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)setOpen(false);});
  form.addEventListener("submit",e=>{e.preventDefault();const v=input.value.trim();if(!v)return;input.value="";ask(v);});
})();
