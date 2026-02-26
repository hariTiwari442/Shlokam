let currentIndex = 0;
let favorites = [];

// DOM Elements
const shlokDevanagariEl = document.getElementById("shlokDevanagari");
const shlokEnglishEl = document.getElementById("shlokEnglish");
const shlokSourceEl = document.getElementById("shlokSource");
const favoriteBtn = document.getElementById("favoriteBtn");
const nextBtn = document.getElementById("nextBtn");
const newBtn = document.getElementById("newBtn");
const favoritesList = document.getElementById("favoritesList");
let favoritesSection; // Will be set after DOM load

// Helper to derive a stable id for a shlok object
function getShlokId(shlok) {
  if (shlok == null) return null;
  if (shlok.id !== undefined && shlok.id !== null) return shlok.id;
  if (shlok.slug) return shlok.slug;
  if (shlok.chapter !== undefined && shlok.verse !== undefined)
    return `${shlok.chapter}-${shlok.verse}`;
  return null;
}

// Initialize the extension
function init() {
  favoritesSection = document.querySelector(".favorites-section");
  loadFavorites();
  displayShlok(currentIndex);
  setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
  nextBtn.addEventListener("click", nextShlok);
  newBtn.addEventListener("click", randomShlok);
  favoriteBtn.addEventListener("click", toggleFavorite);
}

// Display a shlok by index
function displayShlok(index) {
  if (index < 0 || index >= SHLOKS.length) {
    index = 0;
  }

  currentIndex = index;
  const shlok = SHLOKS[index];

  const devanagari =
    (shlok.text && shlok.text.devanagari) || shlok.devanagari || "";
  const english =
    (shlok.insight &&
      (shlok.insight.core_message || shlok.insight.coreMessage)) ||
    (shlok.text && (shlok.text.hindi_meaning || shlok.text.hindiMeaning)) ||
    shlok.meaning ||
    "";
  let source = "";
  if (shlok.chapter !== undefined && shlok.verse !== undefined)
    source = `Chapter ${shlok.chapter}, Verse ${shlok.verse}<br> ~ Bhagavad Gita`;
  else if (shlok.source) source = `${shlok.source}<br>~ Bhagavad Gita`;
  else if (shlok.slug) source = `${shlok.slug}<br>~ Bhagavad Gita`;

  shlokDevanagariEl.innerHTML = devanagari
    .replace(/\|\|[^|]+\|\|/g, "||")
    .replace(/\n/g, "<br>")
    .trim();
  shlokEnglishEl.textContent = english;
  shlokSourceEl.innerHTML = source;

  updateFavoriteButton();
}

// Get next shlok
function nextShlok() {
  currentIndex = (currentIndex + 1) % SHLOKS.length;
  displayShlok(currentIndex);
}

// Get random shlok
function randomShlok() {
  currentIndex = Math.floor(Math.random() * SHLOKS.length);
  displayShlok(currentIndex);
}

// Check if current shlok is in favorites
function isFavorite(shlokOrId) {
  const id = typeof shlokOrId === "object" ? getShlokId(shlokOrId) : shlokOrId;
  if (id == null) return false;
  return favorites.some((fav) => getShlokId(fav) == id);
}

// Toggle favorite status
function toggleFavorite() {
  const shlok = SHLOKS[currentIndex];

  const id = getShlokId(shlok);
  if (isFavorite(id)) {
    favorites = favorites.filter((fav) => getShlokId(fav) != id);
  } else {
    favorites.push(shlok);
  }

  saveFavorites();
  updateFavoriteButton();
  renderFavorites();
}

// Update favorite button state
function updateFavoriteButton() {
  const shlok = SHLOKS[currentIndex];
  if (isFavorite(shlok)) {
    favoriteBtn.classList.add("active");
    favoriteBtn.innerHTML = '<span class="heart-icon">♥</span>';
    favoriteBtn.title = "Remove from favorites";
  } else {
    favoriteBtn.classList.remove("active");
    favoriteBtn.innerHTML = '<span class="heart-icon">♡</span>';
    favoriteBtn.title = "Add to favorites";
  }
}

// Save favorites to storage
function saveFavorites() {
  chrome.storage.local.set({ shlokamFavorites: favorites });
}

// Load favorites from storage
function loadFavorites() {
  chrome.storage.local.get(["shlokamFavorites"], (result) => {
    if (result.shlokamFavorites) {
      favorites = result.shlokamFavorites;
    } else {
      favorites = [];
    }
    renderFavorites();
    updateFavoriteButton();
  });
}

// Render favorites list
function renderFavorites() {
  if (!favoritesSection) {
    favoritesSection = document.querySelector(".favorites-section");
  }

  if (favorites.length === 0) {
    favoritesSection.classList.remove("active");
    favoritesList.innerHTML = "";
    return;
  }

  favoritesSection.classList.add("active");
  favoritesList.innerHTML = favorites
    .map(
      (fav) => `
    <div class="favorite-item" data-id="${getShlokId(fav)}">
      <div class="favorite-item-text" title="${(fav.text && fav.text.devanagari) || fav.devanagari || ""}">${(fav.insight && (fav.insight.core_message || fav.insight.coreMessage)) || ""}</div>
      <button class="favorite-item-remove">✕</button>
    </div>
  `,
    )
    .join("");

  document.querySelectorAll(".favorite-item-remove").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const shlokId = btn.closest(".favorite-item").dataset.id;
      removeFavorite(shlokId);
    });
  });
}

// Remove a favorite
function removeFavorite(shlokId) {
  favorites = favorites.filter((fav) => getShlokId(fav) != shlokId);
  saveFavorites();
  renderFavorites();
  updateFavoriteButton();
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", init);
