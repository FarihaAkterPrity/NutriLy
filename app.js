/**
 * TasteCanvas - Michelin-Grade Culinary Companion Orchestrator
 * (Advanced Expansion Version)
 */

// --- STATE MANAGEMENT ---
const state = {
  theme: 'light',
  featuredRecipe: null,
  currentRecipe: null,
  servingCount: 4,
  baseServings: 4,
  categories: [],
  activeCategory: 'all',
  
  // Custom user data persisted in LocalStorage
  userProfile: {
    displayName: "Gastronomer Guest",
    rank: "Michelin Apprentice",
    customRecipes: [],
    planner: {}, // Format: { "Monday": { "Breakfast": recipeObj, "Lunch": recipeObj, ... } }
    reviews: {},  // Format: { "idMeal": [ { name, rating, text, date }, ... ] }
    savedList: []
  },
  
  activeTab: 'feed',

  // PWA flags
  deferredPrompt: null,

  // Zen Cooking Mode State
  zenMode: {
    active: false,
    steps: [],
    currentStepIndex: 0,
    recognition: null,
    listening: false,
    timerInterval: null,
    timerDuration: 0,
    timerRemaining: 0,
    timerRunning: false,
    speechSynth: window.speechSynthesis,
    speechUtterance: null,
    voiceHelpVisible: false
  }
};

// --- DOM ELEMENTS ---
const DOM = {
  html: document.documentElement,
  brandLogo: document.getElementById('brandLogo'),
  searchInput: document.getElementById('searchInput'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  profileToggleBtn: document.getElementById('profileToggleBtn'),
  categoriesList: document.getElementById('categoriesList'),
  featuredCardContainer: document.getElementById('featuredCardContainer'),
  recipesGrid: document.getElementById('recipesGrid'),
  gridTitle: document.getElementById('gridTitle'),
  pwaBanner: document.getElementById('pwaBanner'),
  pwaInstallBtn: document.getElementById('pwaInstallBtn'),
  pwaDismissBtn: document.getElementById('pwaDismissBtn'),

  // Tabs
  navTabs: document.querySelectorAll('.nav-tab'),
  tabContents: document.querySelectorAll('.tab-content'),

  // Recipe Detail Modal
  recipeDetailModal: document.getElementById('recipeDetailModal'),
  modalCloseBtn: document.getElementById('modalCloseBtn'),
  modalDetailsContainer: document.getElementById('modalDetailsContainer'),

  // Custom Recipe Submission Modal
  recipeSubmissionModal: document.getElementById('recipeSubmissionModal'),
  openRecipeFormBtn: document.getElementById('openRecipeFormBtn'),
  formCloseBtn: document.getElementById('formCloseBtn'),
  recipeSubmissionForm: document.getElementById('recipeSubmissionForm'),
  addIngRowBtn: document.getElementById('addIngRowBtn'),
  formIngredientsList: document.getElementById('formIngredientsList'),
  addStepRowBtn: document.getElementById('addStepRowBtn'),
  formStepsList: document.getElementById('formStepsList'),
  formImage: document.getElementById('formImage'),
  formImagePreview: document.getElementById('formImagePreview'),
  imagePreviewContainer: document.getElementById('imagePreviewContainer'),
  customRecipesGrid: document.getElementById('customRecipesGrid'),

  // User Profile Modal
  userProfileModal: document.getElementById('userProfileModal'),
  profileCloseBtn: document.getElementById('profileCloseBtn'),
  profileDisplayName: document.getElementById('profileDisplayName'),
  syncStatusDot: document.getElementById('syncStatusDot'),
  syncStatusText: document.getElementById('syncStatusText'),
  syncTimeText: document.getElementById('syncTimeText'),
  statSavedCount: document.getElementById('statSavedCount'),
  statCustomCount: document.getElementById('statCustomCount'),
  statReviewsCount: document.getElementById('statReviewsCount'),
  btnExportSync: document.getElementById('btnExportSync'),
  btnImportTrigger: document.getElementById('btnImportTrigger'),
  importFileInput: document.getElementById('importFileInput'),
  btnSimulateCloudSync: document.getElementById('btnSimulateCloudSync'),

  // Schedule Selector Modal
  addToCalendarModal: document.getElementById('addToCalendarModal'),
  calendarSelectorCloseBtn: document.getElementById('calendarSelectorCloseBtn'),
  selectDay: document.getElementById('selectDay'),
  selectMealSlot: document.getElementById('selectMealSlot'),
  confirmAddScheduleBtn: document.getElementById('confirmAddScheduleBtn'),

  // Planner Tab
  clearPlannerBtn: document.getElementById('clearPlannerBtn'),
  planTotalCalories: document.getElementById('planTotalCalories'),
  planTotalCarbs: document.getElementById('planTotalCarbs'),
  planTotalProtein: document.getElementById('planTotalProtein'),
  planTotalFats: document.getElementById('planTotalFats'),
  weeklyCalendarGrid: document.querySelector('.weekly-calendar-grid'),

  // Shopping Tab
  shoppingChecklist: document.getElementById('shoppingChecklist'),
  downloadShoppingBtn: document.getElementById('downloadShoppingBtn'),
  shareShoppingBtn: document.getElementById('shareShoppingBtn'),

  // Zen Cooking Mode Overlay
  zenCookingOverlay: document.getElementById('zenCookingOverlay'),
  zenExitBtn: document.getElementById('zenExitBtn'),
  zenProgressBar: document.getElementById('zenProgressBar'),
  zenStepCount: document.getElementById('zenStepCount'),
  zenStepInstruction: document.getElementById('zenStepInstruction'),
  zenStepSubtext: document.getElementById('zenStepSubtext'),
  zenTimerWidget: document.getElementById('zenTimerWidget'),
  zenTimerCircle: document.getElementById('zenTimerCircle'),
  zenTimerNumeric: document.getElementById('zenTimerNumeric'),
  zenTimerPlayPauseBtn: document.getElementById('zenTimerPlayPauseBtn'),
  zenTimerPlayPauseIcon: document.getElementById('zenTimerPlayPauseIcon'),
  zenTimerResetBtn: document.getElementById('zenTimerResetBtn'),
  voiceVisualizer: document.getElementById('voiceVisualizer'),
  voiceToggleBtn: document.getElementById('voiceToggleBtn'),
  voiceStatusText: document.getElementById('voiceStatusText'),
  zenHelpBtn: document.getElementById('zenHelpBtn'),
  zenHelpTooltip: document.getElementById('zenHelpTooltip')
};

// --- CORE SYSTEM INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadUserProfile();
  initEventListeners();
  loadCategories();
  loadFeaturedRecipe();
  loadInitialRecipeGrid();
  initSpeechRecognition();
  registerServiceWorker();
  renderWeeklyCalendar();
});

// --- PWA SERVICE WORKER REGISTRATION ---
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log('Service Worker registered successfully:', reg.scope))
        .catch(err => console.error('Service Worker registration failed:', err));
    });
  }

  // Capture PWA Install trigger banner
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
    DOM.pwaBanner.classList.add('visible');
  });

  DOM.pwaInstallBtn.addEventListener('click', () => {
    const promptEvent = state.deferredPrompt;
    if (!promptEvent) return;
    promptEvent.prompt();
    promptEvent.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the PWA install prompt');
      } else {
        console.log('User dismissed the PWA install prompt');
      }
      state.deferredPrompt = null;
      DOM.pwaBanner.classList.remove('visible');
    });
  });

  DOM.pwaDismissBtn.addEventListener('click', () => {
    DOM.pwaBanner.classList.remove('visible');
  });
}

// --- THEME TOGGLE ---
function initTheme() {
  const savedTheme = localStorage.getItem('tastecanvas-theme') || 'light';
  state.theme = savedTheme;
  DOM.html.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  DOM.html.setAttribute('data-theme', state.theme);
  localStorage.setItem('tastecanvas-theme', state.theme);
}

// --- PORTION SCALER ALGORITHM ---
function normalizeVulgarFractions(text) {
  const vulgarFractions = {
    '½': ' 1/2', '⅓': ' 1/3', '⅔': ' 2/3', '¼': ' 1/4', '¾': ' 3/4',
    '⅕': ' 1/5', '⅖': ' 2/5', '⅗': ' 3/5', '⅘': ' 4/5', '⅙': ' 1/6',
    '⅚': ' 5/6', '⅛': ' 1/8', '⅜': ' 3/8', '⅝': ' 5/8', '⅞': ' 7/8'
  };
  let result = text;
  for (let char in vulgarFractions) {
    result = result.replace(new RegExp(char, 'g'), vulgarFractions[char]);
  }
  return result.replace(/\s+/g, ' ').trim();
}

function parseNumberVal(str) {
  str = str.trim();
  const mixedMatch = str.match(/^(\d+)\s+[-]?\s*(\d+)\/(\d+)$/);
  if (mixedMatch) {
    return parseInt(mixedMatch[1]) + (parseInt(mixedMatch[2]) / parseInt(mixedMatch[3]));
  }
  const fracMatch = str.match(/^(\d+)\/(\d+)$/);
  if (fracMatch) {
    return parseInt(fracMatch[1]) / parseInt(fracMatch[2]);
  }
  const floatVal = parseFloat(str);
  return isNaN(floatVal) ? null : floatVal;
}

function formatScaledValue(val) {
  if (val <= 0) return '';
  if (val % 1 === 0) return val.toString();
  
  const decimal = val % 1;
  const integer = Math.floor(val);
  const tolerance = 0.03;

  const commonFractions = [
    { dec: 0.25, str: '1/4' },
    { dec: 0.333, str: '1/3' },
    { dec: 0.5, str: '1/2' },
    { dec: 0.667, str: '2/3' },
    { dec: 0.75, str: '3/4' }
  ];

  for (let f of commonFractions) {
    if (Math.abs(decimal - f.dec) < tolerance) {
      return integer > 0 ? `${integer} ${f.str}` : f.str;
    }
  }
  return parseFloat(val.toFixed(2)).toString();
}

function scaleMeasure(measure, factor) {
  if (!measure) return '';
  let normalized = normalizeVulgarFractions(measure);

  const rangeRegex = /^(\d+(?:\.\d+)?|\d+\s+\d+\/\d+|\d+\/\d+)\s*(?:-|to)\s*(\d+(?:\.\d+)?|\d+\s+\d+\/\d+|\d+\/\d+)(.*)$/i;
  let match = normalized.match(rangeRegex);
  if (match) {
    const val1 = parseNumberVal(match[1]);
    const val2 = parseNumberVal(match[2]);
    const suffix = match[3] || '';
    if (val1 !== null && val2 !== null) {
      return `${formatScaledValue(val1 * factor)}-${formatScaledValue(val2 * factor)}${suffix}`;
    }
  }

  const mixedRegex = /^(\d+)\s+(\d+)\/(\d+)(.*)$/;
  match = normalized.match(mixedRegex);
  if (match) {
    const whole = parseInt(match[1]);
    const num = parseInt(match[2]);
    const den = parseInt(match[3]);
    const suffix = match[4] || '';
    const val = whole + (num / den);
    return `${formatScaledValue(val * factor)}${suffix}`;
  }

  const fractionRegex = /^(\d+)\/(\d+)(.*)$/;
  match = normalized.match(fractionRegex);
  if (match) {
    const num = parseInt(match[1]);
    const den = parseInt(match[2]);
    const suffix = match[3] || '';
    const val = num / den;
    return `${formatScaledValue(val * factor)}${suffix}`;
  }

  const numRegex = /^(\d+(?:\.\d+)?)(.*)$/;
  match = normalized.match(numRegex);
  if (match) {
    const val = parseFloat(match[1]);
    const suffix = match[2] || '';
    return `${formatScaledValue(val * factor)}${suffix}`;
  }

  const embeddedRegex = /(\d+(?:\.\d+)?)/g;
  if (embeddedRegex.test(normalized)) {
    return normalized.replace(embeddedRegex, (num) => {
      const val = parseFloat(num);
      return formatScaledValue(val * factor);
    });
  }

  return measure;
}

// --- CLIENT-SIDE NUTRITION ESTIMATOR ---
function estimateNutrition(recipe) {
  const category = recipe.strCategory || 'Miscellaneous';
  
  let baseCalories = 400;
  let baseProtein = 15;
  let baseCarbs = 40;
  let baseFat = 15;

  switch (category.toLowerCase()) {
    case 'beef':
    case 'lamb':
    case 'mutton':
      baseCalories = 680; baseProtein = 42; baseCarbs = 10; baseFat = 38;
      break;
    case 'chicken':
    case 'pork':
    case 'duck':
      baseCalories = 540; baseProtein = 38; baseCarbs = 12; baseFat = 24;
      break;
    case 'seafood':
      baseCalories = 420; baseProtein = 34; baseCarbs = 14; baseFat = 14;
      break;
    case 'pasta':
      baseCalories = 620; baseProtein = 18; baseCarbs = 88; baseFat = 15;
      break;
    case 'vegetarian':
    case 'side':
      baseCalories = 320; baseProtein = 9; baseCarbs = 38; baseFat = 11;
      break;
    case 'vegan':
      baseCalories = 290; baseProtein = 11; baseCarbs = 42; baseFat = 7;
      break;
    case 'dessert':
      baseCalories = 520; baseProtein = 6; baseCarbs = 76; baseFat = 23;
      break;
    case 'breakfast':
      baseCalories = 450; baseProtein = 18; baseCarbs = 38; baseFat = 20;
      break;
  }

  let calorieMod = 0;
  let proteinMod = 0;
  let carbMod = 0;
  let fatMod = 0;

  for (let i = 1; i <= 20; i++) {
    const ing = recipe[`strIngredient${i}`];
    if (ing && ing.trim()) {
      const ingredient = ing.toLowerCase();
      if (ingredient.match(/(butter|oil|lard|margarine|heavy cream|ghee|cheese|mascarpone|bacon|avocado|cashew|walnut|peanut)/)) {
        fatMod += 5;
        calorieMod += 45;
      }
      if (ingredient.match(/(sugar|honey|syrup|maple|rice|flour|pasta|noodle|potato|starch|bread|baguette|couscous|polenta)/)) {
        carbMod += 8;
        calorieMod += 32;
      }
      if (ingredient.match(/(chicken|beef|pork|lamb|mutton|duck|turkey|salmon|tuna|shrimp|fish|egg|tofu|tempeh|beans|lentil)/)) {
        proteinMod += 4;
        calorieMod += 20;
      }
    }
  }

  const protein = Math.min(Math.max(baseProtein + proteinMod, 4), 75);
  const carbs = Math.min(Math.max(baseCarbs + carbMod, 3), 130);
  const fat = Math.min(Math.max(baseFat + fatMod, 1), 60);
  const calories = Math.min(Math.max(baseCalories + calorieMod, 120), 1100);

  return { calories, protein, carbs, fat };
}

function updateNutritionChart(nutrition) {
  const targets = { carbs: 250, protein: 50, fat: 70 };
  const carbPct = Math.min((nutrition.carbs / targets.carbs) * 100, 99);
  const protPct = Math.min((nutrition.protein / targets.protein) * 100, 99);
  const fatPct = Math.min((nutrition.fat / targets.fat) * 100, 99);

  const carbCirc = 282.7;
  const protCirc = 207.3;
  const fatCirc = 131.9;

  const carbOffset = carbCirc - (carbPct * carbCirc / 100);
  const protOffset = protCirc - (protPct * protCirc / 100);
  const fatOffset = fatCirc - (fatPct * fatCirc / 100);

  const ringCarbs = document.getElementById('ringCarbs');
  const ringProtein = document.getElementById('ringProtein');
  const ringFat = document.getElementById('ringFat');

  if (ringCarbs && ringProtein && ringFat) {
    setTimeout(() => {
      ringCarbs.style.strokeDashoffset = carbOffset;
      ringProtein.style.strokeDashoffset = protOffset;
      ringFat.style.strokeDashoffset = fatOffset;
    }, 50);
  }

  document.getElementById('valCalories').innerText = Math.round(nutrition.calories);
  document.getElementById('valCarbs').innerText = `${Math.round(nutrition.carbs)}g`;
  document.getElementById('valProtein').innerText = `${Math.round(nutrition.protein)}g`;
  document.getElementById('valFat').innerText = `${Math.round(nutrition.fat)}g`;
}

// --- LOCAL DATA PERSISTENCE & USER PROFILE SYNC ---
function loadUserProfile() {
  const data = localStorage.getItem('tastecanvas-user-profile');
  if (data) {
    try {
      const parsed = JSON.parse(data);
      state.userProfile = { ...state.userProfile, ...parsed };
    } catch(e) {
      console.error("Failed to parse user profile. Resetting.", e);
    }
  }
  updateProfileStatsUI();
}

function saveUserProfile() {
  localStorage.setItem('tastecanvas-user-profile', JSON.stringify(state.userProfile));
  updateProfileStatsUI();
  updatePlannerNutritionSummary();
  compileShoppingList();
}

function updateProfileStatsUI() {
  DOM.profileDisplayName.innerText = state.userProfile.displayName;
  
  // Calculate planner meal count
  let count = 0;
  for (let day in state.userProfile.planner) {
    for (let slot in state.userProfile.planner[day]) {
      if (state.userProfile.planner[day][slot]) count++;
    }
  }
  
  DOM.statSavedCount.innerText = count;
  DOM.statCustomCount.innerText = state.userProfile.customRecipes.length;
  
  // Count total reviews written by user
  let reviewCount = 0;
  for (let id in state.userProfile.reviews) {
    reviewCount += state.userProfile.reviews[id].length;
  }
  DOM.statReviewsCount.innerText = reviewCount;
}

// SIMULATE CLOUD SYNC
function triggerCloudSyncSimulation() {
  const syncBtn = DOM.btnSimulateCloudSync;
  const syncSpinner = syncBtn.querySelector('.sync-spinner-icon');
  
  syncSpinner.classList.add('spinning');
  DOM.syncStatusDot.className = 'sync-indicator-dot'; // clear synced color pulse
  DOM.syncStatusText.innerText = "Syncing with cloud vault...";
  
  setTimeout(() => {
    syncSpinner.classList.remove('spinning');
    DOM.syncStatusDot.className = 'sync-indicator-dot synced';
    DOM.syncStatusText.innerText = "Cloud Sync Active";
    
    const now = new Date();
    DOM.syncTimeText.innerText = `Last backed up: ${now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    
    // Play synth success chime
    playTimerChime();
    saveUserProfile();
  }, 1500);
}

// Backup Export
function exportSyncBackup() {
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(state.userProfile, null, 2))}`;
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', 'tastecanvas_backup.json');
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// Backup Import
function importSyncBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (parsed.displayName || parsed.planner || parsed.customRecipes) {
        state.userProfile = parsed;
        saveUserProfile();
        alert("TasteCanvas profile configuration restored successfully!");
        window.location.reload();
      } else {
        alert("Invalid backup file structure.");
      }
    } catch(err) {
      alert("Failed to parse backup JSON file.");
    }
  };
  reader.readAsText(file);
}

// --- API COMMUNICATIONS & DATABASE MERGER ---
async function fetchFromMealDB(endpoint) {
  try {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/${endpoint}`);
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error("TheMealDB API Fetch Error:", error);
    return null;
  }
}

async function loadCategories() {
  const data = await fetchFromMealDB('categories.php');
  if (data && data.categories) {
    state.categories = data.categories;
  }
  renderCategories();
}

async function loadFeaturedRecipe() {
  const data = await fetchFromMealDB('random.php');
  if (data && data.meals && data.meals[0]) {
    state.featuredRecipe = data.meals[0];
    renderFeaturedCard(state.featuredRecipe);
  } else {
    // If offline, grab a random local Bangladeshi recipe!
    const localRandom = window.bangladeshiRecipes[Math.floor(Math.random() * window.bangladeshiRecipes.length)];
    state.featuredRecipe = localRandom;
    renderFeaturedCard(localRandom);
  }
}

async function loadInitialRecipeGrid() {
  renderLoadingGrid();
  // Fetch default search query to populate gallery
  const data = await fetchFromMealDB('search.php?s=chicken');
  let meals = data && data.meals ? data.meals : [];
  
  // Merge a few local Bangladeshi recipes into the featured gallery feed
  const localItems = window.bangladeshiRecipes.slice(0, 4);
  meals = [...localItems, ...meals];

  renderRecipeGrid(meals);
}

// Search queries merged from both API and local Bangladeshi database + User Submissions!
async function searchRecipes(query) {
  renderLoadingGrid();
  DOM.gridTitle.innerText = `Search results for: "${query}"`;
  
  // 1. Fetch from API
  const data = await fetchFromMealDB(`search.php?s=${encodeURIComponent(query)}`);
  let apiMeals = data && data.meals ? data.meals : [];

  // 2. Search Local Bangladeshi database
  const localMeals = window.bangladeshiRecipes.filter(recipe => 
    recipe.strMeal.toLowerCase().includes(query.toLowerCase()) || 
    (recipe.strCategory && recipe.strCategory.toLowerCase().includes(query.toLowerCase()))
  );

  // 3. Search User Custom Submitted Recipes
  const customMeals = state.userProfile.customRecipes.filter(recipe => 
    recipe.strMeal.toLowerCase().includes(query.toLowerCase()) ||
    (recipe.strCategory && recipe.strCategory.toLowerCase().includes(query.toLowerCase()))
  );

  // Merge results
  const merged = [...customMeals, ...localMeals, ...apiMeals];

  if (merged.length > 0) {
    renderRecipeGrid(merged);
  } else {
    DOM.recipesGrid.innerHTML = `
      <div class="error-wrapper">
        <h3 class="error-title">No Culinary Creations Found</h3>
        <p>We couldn't find matches for "${query}". Try searching "Biryani", "Roast", or "Kala Bhuna".</p>
      </div>
    `;
  }
}

// Filter meals category merges
async function filterByCategory(category) {
  renderLoadingGrid();
  DOM.gridTitle.innerText = `${category} Specialties`;
  
  if (category.toLowerCase() === 'all') {
    loadInitialRecipeGrid();
    return;
  }
  
  if (category.toLowerCase() === 'bangladeshi') {
    // Return all 50+ local Bangladeshi recipes!
    renderRecipeGrid(window.bangladeshiRecipes);
    return;
  }

  // Sieve API database
  const data = await fetchFromMealDB(`filter.php?c=${encodeURIComponent(category)}`);
  let apiMeals = data && data.meals ? data.meals : [];

  // Sieve Local database
  const localMeals = window.bangladeshiRecipes.filter(recipe => 
    recipe.strCategory.toLowerCase() === category.toLowerCase()
  );

  // Sieve Custom Submissions
  const customMeals = state.userProfile.customRecipes.filter(recipe => 
    recipe.strCategory.toLowerCase() === category.toLowerCase()
  );

  const merged = [...customMeals, ...localMeals, ...apiMeals];

  if (merged.length > 0) {
    renderRecipeGrid(merged);
  } else {
    renderGridError();
  }
}

async function openRecipeDetails(mealId) {
  DOM.modalDetailsContainer.innerHTML = `
    <div class="loading-wrapper" style="padding: var(--spacing-xl) 0;">
      <div class="spinner"></div>
      <p class="loading-text">Deconstructing recipe elements...</p>
    </div>
  `;
  DOM.recipeDetailModal.classList.add('active');

  // Check user custom recipes first
  let recipe = state.userProfile.customRecipes.find(r => r.idMeal === mealId);
  
  // If not, check local Bangladeshi database
  if (!recipe) {
    recipe = window.bangladeshiRecipes.find(r => r.idMeal === mealId);
  }

  // If not, query API
  if (!recipe) {
    const data = await fetchFromMealDB(`lookup.php?i=${mealId}`);
    if (data && data.meals && data.meals[0]) {
      recipe = data.meals[0];
    }
  }

  if (recipe) {
    state.currentRecipe = recipe;
    state.servingCount = 4;
    state.baseServings = 4;
    renderRecipeDetail(recipe);
  } else {
    DOM.modalDetailsContainer.innerHTML = `
      <div class="error-wrapper">
        <h3 class="error-title">Details Unavailable</h3>
        <p>This recipe could not be retrieved offline.</p>
      </div>
    `;
  }
}

// --- DOM RENDERING FUNCTIONS ---

function renderCategories() {
  const html = [
    '<button class="category-tag active" data-category="all">All Specialties</button>',
    '<button class="category-tag" data-category="Bangladeshi" style="border-color:var(--accent-gold); color:var(--accent-gold);">Bangladeshi (50+)</button>'
  ];
  state.categories.forEach(cat => {
    html.push(`<button class="category-tag" data-category="${cat.strCategory}">${cat.strCategory}</button>`);
  });
  DOM.categoriesList.innerHTML = html.join('');

  const tags = DOM.categoriesList.querySelectorAll('.category-tag');
  tags.forEach(tag => {
    tag.addEventListener('click', (e) => {
      tags.forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
      const cat = e.target.getAttribute('data-category');
      state.activeCategory = cat;
      filterByCategory(cat);
    });
  });
}

function renderFeaturedCard(recipe) {
  const nutrition = estimateNutrition(recipe);
  DOM.featuredCardContainer.innerHTML = `
    <div class="featured-hero" data-id="${recipe.idMeal}">
      <div class="hero-image-wrapper">
        <span class="hero-overlay-badge">Recipe of the Day</span>
        <img class="hero-image" src="${recipe.strMealThumb}" alt="${recipe.strMeal}">
      </div>
      <div class="hero-content">
        <span class="hero-category">${recipe.strCategory || 'Gourmet'} — ${recipe.strArea || 'International'}</span>
        <h3 class="hero-title">${recipe.strMeal}</h3>
        <p class="hero-desc">${recipe.strInstructions ? recipe.strInstructions.replace(/\r\n/g, ' ') : 'An exquisite chef recommendation.'}</p>
        <div class="hero-meta">
          <span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            Ready in 45 mins
          </span>
          <span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
            ${nutrition.calories} Kcal
          </span>
        </div>
        <button class="btn-premium btn-open-recipe" data-id="${recipe.idMeal}">
          View Recipe Details
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </button>
      </div>
    </div>
  `;
  DOM.featuredCardContainer.querySelector('.btn-open-recipe').addEventListener('click', () => {
    openRecipeDetails(recipe.idMeal);
  });
}

function renderRecipeGrid(meals) {
  DOM.recipesGrid.innerHTML = '';
  meals.forEach((meal, idx) => {
    const doubleWidthClass = (idx % 5 === 0) ? 'double-width' : '';
    const nutrition = estimateNutrition(meal);

    const card = document.createElement('div');
    card.className = `recipe-card ${doubleWidthClass}`;
    card.setAttribute('data-id', meal.idMeal);
    card.innerHTML = `
      <div class="card-img-wrapper">
        <span class="card-badge">${meal.strCategory || 'Specialty'}</span>
        <img class="card-img" src="${meal.strMealThumb}" alt="${meal.strMeal}" loading="lazy">
      </div>
      <div class="card-content">
        <span class="card-category">${meal.strArea || 'Gourmet'} Specialty</span>
        <h4 class="card-title">${meal.strMeal}</h4>
        <p class="card-desc">${meal.strInstructions ? meal.strInstructions.replace(/\r\n/g, ' ') : 'Experience classic texture pairings under Michelin standards.'}</p>
        <div class="card-footer">
          <div class="card-meta-item">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            35 mins
          </div>
          <div class="card-meta-item">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
            ${nutrition.calories} Kcal
          </div>
          <button class="btn-card-action">
            Craft
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>
      </div>
    `;

    card.addEventListener('click', () => openRecipeDetails(meal.idMeal));
    DOM.recipesGrid.appendChild(card);
  });
}

function renderRecipeDetail(recipe) {
  const nutrition = estimateNutrition(recipe);
  
  // Parse ingredients
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingName = recipe[`strIngredient${i}`];
    const ingMeas = recipe[`strMeasure${i}`];
    if (ingName && ingName.trim()) {
      ingredients.push({
        name: ingName.trim(),
        measure: ingMeas ? ingMeas.trim() : ''
      });
    }
  }

  const steps = parseInstructionsIntoSteps(recipe.strInstructions);

  // Render detail structure
  DOM.modalDetailsContainer.innerHTML = `
    <div class="modal-header-hero">
      <img class="modal-hero-img" src="${recipe.strMealThumb}" alt="${recipe.strMeal}">
      <div class="modal-hero-gradient"></div>
      <div class="modal-hero-info">
        <span class="modal-hero-category">${recipe.strCategory} — ${recipe.strArea || 'International'}</span>
        <h3 class="modal-hero-title">${recipe.strMeal}</h3>
      </div>
    </div>

    <div class="modal-body">
      <!-- Left side: cooking instructions -->
      <div class="recipe-instructions-section">
        <h4 class="section-subtitle">Method of Preparation</h4>
        <div class="instructions-list">
          ${steps.map((step, idx) => `
            <div class="instruction-step">
              <span class="step-num">${idx + 1}</span>
              <p class="step-text">${step}</p>
            </div>
          `).join('')}
        </div>

        <!-- ==================== RATINGS & REVIEWS SECTION ==================== -->
        <div class="reviews-section">
          <h4 class="section-subtitle" style="font-size: 1.35rem; margin-bottom: var(--spacing-sm);">Reviews & Ratings</h4>
          
          <div class="rating-overview-row">
            <div class="average-rating-container">
              <span class="avg-stars-val" id="avgStarsVal">0.0</span>
              <div>
                <span class="avg-stars-stars" id="avgStarsDisplay">☆☆☆☆☆</span>
                <span class="review-count-lbl" id="reviewCountLbl">(0 reviews)</span>
              </div>
            </div>
            
            <!-- Social Sharing button triggers -->
            <div class="social-share-row">
              <span class="social-share-title">Share:</span>
              <button class="btn-social-share" id="shareCopyLink" title="Copy Card Markdown Link">🔗</button>
              <button class="btn-social-share" id="shareWhatsApp" title="Share via WhatsApp">💬</button>
              <button class="btn-social-share" id="shareTwitter" title="Share on Twitter">🐦</button>
            </div>
          </div>

          <!-- Submit Review Form -->
          <div class="submit-review-box">
            <h5 style="margin-bottom:8px; font-weight:600; font-size:0.95rem">Leave a Review</h5>
            <div class="form-group" style="flex-direction:row; align-items:center; gap:8px;">
              <span class="form-label" style="margin-bottom:0">Your Rating:</span>
              <div class="star-rating-selector" id="starRatingSelector">
                <button type="button" class="rating-star-btn" data-val="1">★</button>
                <button type="button" class="rating-star-btn" data-val="2">★</button>
                <button type="button" class="rating-star-btn" data-val="3">★</button>
                <button type="button" class="rating-star-btn" data-val="4">★</button>
                <button type="button" class="rating-star-btn" data-val="5">★</button>
              </div>
            </div>
            <div class="form-group">
              <textarea id="reviewText" class="form-input" placeholder="Share your experience drafting this masterpiece..." rows="2" required></textarea>
            </div>
            <button class="btn-premium" id="btnSubmitReview" style="font-size: 0.8rem; padding: 0.4rem 1rem;">Post Review</button>
          </div>

          <!-- Reviews List -->
          <div class="reviews-list-container" id="reviewsListContainer">
            <!-- Dynamic comments -->
          </div>
        </div>
      </div>

      <!-- Right side: ingredients, scaler, planner and chart -->
      <div class="recipe-meta-section">
        <div class="meta-info-strip">
          <div class="meta-strip-item">
            <span class="meta-strip-label">Prep Time</span>
            <span class="meta-strip-val">30m</span>
          </div>
          <div class="meta-strip-item">
            <span class="meta-strip-label">Cook Time</span>
            <span class="meta-strip-val">20m</span>
          </div>
          <div class="meta-strip-item">
            <span class="meta-strip-label">Serves</span>
            <span class="meta-strip-val">4</span>
          </div>
        </div>

        <!-- Add to Planner Button -->
        <button class="btn-premium btn-full" id="btnScheduleThisMeal" style="background:var(--accent-light); border-color:var(--accent-gold); color:var(--accent-gold-hover);">
          📅 Schedule on Meal Calendar
        </button>

        <!-- Portion scaler -->
        <div class="portion-scaler-ui">
          <div class="portion-label-row">
            <span class="meta-strip-label" style="font-weight: 700; color: var(--text-primary)">SCALE PORTIONS</span>
          </div>
          <div class="scaler-controls">
            <button class="btn-scale" id="btnScaleDown" aria-label="Decrease servings">-</button>
            <span class="servings-count" id="servingsDisplay">4</span>
            <button class="btn-scale" id="btnScaleUp" aria-label="Increase servings">+</button>
            <span class="meta-strip-label" style="text-transform:none; margin-left: 4px;">servings</span>
          </div>
        </div>

        <!-- Ingredients List -->
        <div>
          <h4 class="section-subtitle" style="font-size: 1.25rem;">Ingredients Checklist</h4>
          <ul class="ingredients-checklist" id="ingredientsChecklist">
            ${ingredients.map(ing => `
              <li class="ingredient-item">
                <input type="checkbox" class="ingredient-checkbox" aria-label="Mark ingredient">
                <div>
                  <span class="ing-measure" data-base="${ing.measure}">${ing.measure}</span>
                  <span class="ing-name">${ing.name}</span>
                </div>
              </li>
            `).join('')}
          </ul>
        </div>

        <!-- Nutrition rings -->
        <div class="nutrition-container">
          <h4 class="section-subtitle" style="font-size: 1.25rem;">Estimated Nutrition Profile</h4>
          <div class="nutrition-visualizer">
            <svg class="svg-donut-chart" viewBox="0 0 100 100">
              <circle class="donut-bg-ring" cx="50" cy="50" r="45"></circle>
              <circle class="donut-bg-ring" cx="50" cy="50" r="33" style="stroke-width:12px;"></circle>
              <circle class="donut-bg-ring" cx="50" cy="50" r="21" style="stroke-width:10px;"></circle>
              
              <circle class="donut-fill-ring" id="ringCarbs" cx="50" cy="50" r="45" style="stroke: #E28F83;"></circle>
              <circle class="donut-fill-ring" id="ringProtein" cx="50" cy="50" r="33" style="stroke: #79A3B1; stroke-width:12px; stroke-dasharray: 207.3; stroke-dashoffset: 207.3;"></circle>
              <circle class="donut-fill-ring" id="ringFat" cx="50" cy="50" r="21" style="stroke: #D4B26F; stroke-width:10px; stroke-dasharray: 131.9; stroke-dashoffset: 131.9;"></circle>
            </svg>
            
            <div class="nutrients-legend">
              <div class="legend-item" style="border-bottom: 1px solid var(--glass-border); padding-bottom: 4px; margin-bottom: 4px;">
                <span class="legend-label" style="font-weight:700; color:var(--text-primary);">Calories</span>
                <span class="legend-val" id="valCalories" style="font-size: 1.1rem; color: var(--accent-gold);">0</span>
              </div>
              <div class="legend-item">
                <span class="legend-label"><span class="legend-dot dot-carbs"></span>Carbs</span>
                <span class="legend-val" id="valCarbs">0g</span>
              </div>
              <div class="legend-item">
                <span class="legend-label"><span class="legend-dot dot-protein"></span>Protein</span>
                <span class="legend-val" id="valProtein">0g</span>
              </div>
              <div class="legend-item">
                <span class="legend-label"><span class="legend-dot dot-fat"></span>Fat</span>
                <span class="legend-val" id="valFat">0g</span>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-actions-strip">
          <button class="btn-premium btn-full" id="btnStartZenMode">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            Start Zen Cooking Mode
          </button>
        </div>
      </div>
    </div>
  `;

  // Bind scaler controllers
  const btnScaleDown = DOM.modalDetailsContainer.querySelector('#btnScaleDown');
  const btnScaleUp = DOM.modalDetailsContainer.querySelector('#btnScaleUp');
  const servingsDisplay = DOM.modalDetailsContainer.querySelector('#servingsDisplay');
  const ingredientItems = DOM.modalDetailsContainer.querySelectorAll('.ingredient-item');

  const updatePortionValues = () => {
    servingsDisplay.innerText = state.servingCount;
    const factor = state.servingCount / state.baseServings;
    ingredientItems.forEach(item => {
      const measureSpan = item.querySelector('.ing-measure');
      const baseMeasure = measureSpan.getAttribute('data-base');
      measureSpan.innerText = scaleMeasure(baseMeasure, factor);
    });
  };

  btnScaleDown.addEventListener('click', () => {
    if (state.servingCount > 1) {
      state.servingCount--;
      updatePortionValues();
    }
  });

  btnScaleUp.addEventListener('click', () => {
    if (state.servingCount < 24) {
      state.servingCount++;
      updatePortionValues();
    }
  });

  // Bind ingredient checklist items
  ingredientItems.forEach(item => {
    const cb = item.querySelector('.ingredient-checkbox');
    cb.addEventListener('change', () => {
      if (cb.checked) item.classList.add('checked');
      else item.classList.remove('checked');
    });
    item.addEventListener('click', (e) => {
      if (e.target !== cb) {
        cb.checked = !cb.checked;
        cb.dispatchEvent(new Event('change'));
      }
    });
  });

  updateNutritionChart(nutrition);

  // Bind schedule selector
  DOM.modalDetailsContainer.querySelector('#btnScheduleThisMeal').addEventListener('click', () => {
    DOM.addToCalendarModal.classList.add('active');
  });

  // Bind Zen Cooking Mode activator
  DOM.modalDetailsContainer.querySelector('#btnStartZenMode').addEventListener('click', () => {
    DOM.recipeDetailModal.classList.remove('active');
    startZenCooking(steps);
  });

  // Render ratings review system
  initRatingsReviewsUI(recipe.idMeal);

  // Bind social share actions
  initSocialSharingEvents(recipe);
}

// Helper to deconstruct instructions into clean sentence steps
function parseInstructionsIntoSteps(instructions) {
  if (!instructions) return ["Enjoy your meal!"];
  let clean = instructions.replace(/\r\n/g, '\n').trim();
  let steps = [];
  if (clean.match(/^\s*(?:[1-9]\d*|step\s+[1-9]\d*)\s*[\.\:\-]/im)) {
    const items = clean.split(/^\s*(?:[1-9]\d*|step\s+[1-9]\d*)\s*[\.\:\-]/im);
    steps = items.map(i => i.trim()).filter(i => i.length > 5);
  } else {
    const paragraphs = clean.split('\n\n');
    paragraphs.forEach(para => {
      const trimmedPara = para.trim();
      if (trimmedPara.length > 5) {
        if (trimmedPara.length > 180) {
          const sentences = trimmedPara.split(/(?<=[.!?])\s+/);
          sentences.forEach(s => {
            if (s.trim().length > 10) steps.push(s.trim());
          });
        } else {
          steps.push(trimmedPara);
        }
      }
    });
  }
  steps = steps.map(s => s.replace(/^[^a-zA-Z]+/g, '').trim()).filter(s => s.length > 5);
  return steps.length === 0 ? [instructions] : steps;
}

// --- RATINGS & REVIEWS LOGIC ---
let selectedReviewRating = 5;

function initRatingsReviewsUI(mealId) {
  const starsList = DOM.modalDetailsContainer.querySelectorAll('#starRatingSelector .rating-star-btn');
  const reviewText = DOM.modalDetailsContainer.querySelector('#reviewText');
  const btnSubmit = DOM.modalDetailsContainer.querySelector('#btnSubmitReview');
  const listContainer = DOM.modalDetailsContainer.querySelector('#reviewsListContainer');

  // Handle star selection click
  selectedReviewRating = 5; // Reset default
  updateStarSelector(starsList, 5);

  starsList.forEach(star => {
    star.addEventListener('click', (e) => {
      const val = parseInt(e.target.getAttribute('data-val'));
      selectedReviewRating = val;
      updateStarSelector(starsList, val);
    });
  });

  // Submit review button handler
  btnSubmit.addEventListener('click', () => {
    const text = reviewText.value.trim();
    if (!text) {
      alert("Please write a review comment first.");
      return;
    }

    const review = {
      name: state.userProfile.displayName,
      rating: selectedReviewRating,
      text: text,
      date: new Date().toLocaleDateString()
    };

    if (!state.userProfile.reviews[mealId]) {
      state.userProfile.reviews[mealId] = [];
    }
    state.userProfile.reviews[mealId].unshift(review); // Add to start
    saveUserProfile();
    
    // Reset form
    reviewText.value = '';
    selectedReviewRating = 5;
    updateStarSelector(starsList, 5);

    // Refresh reviews
    renderReviews(mealId, listContainer);
  });

  renderReviews(mealId, listContainer);
}

function updateStarSelector(starsList, val) {
  starsList.forEach(star => {
    const starVal = parseInt(star.getAttribute('data-val'));
    if (starVal <= val) {
      star.classList.add('selected');
    } else {
      star.classList.remove('selected');
    }
  });
}

function renderReviews(mealId, listContainer) {
  const reviews = state.userProfile.reviews[mealId] || [];
  
  // Calculate average rating
  let sum = 0;
  reviews.forEach(r => sum += r.rating);
  const avg = reviews.length > 0 ? (sum / reviews.length).toFixed(1) : "0.0";

  DOM.modalDetailsContainer.querySelector('#avgStarsVal').innerText = avg;
  
  // Calculate star characters
  const starsFull = Math.round(parseFloat(avg));
  const starString = "★".repeat(starsFull) + "☆".repeat(5 - starsFull);
  DOM.modalDetailsContainer.querySelector('#avgStarsDisplay').innerText = starString;
  DOM.modalDetailsContainer.querySelector('#reviewCountLbl').innerText = `(${reviews.length} reviews)`;

  // Render list
  if (reviews.length === 0) {
    listContainer.innerHTML = `<p style="font-style:italic; font-size:0.9rem; color:var(--text-muted)">Be the first to review this Michelin masterpiece!</p>`;
  } else {
    listContainer.innerHTML = reviews.map(r => `
      <div class="review-card-item">
        <div class="review-card-header">
          <span class="review-author">${r.name}</span>
          <span class="review-date">${r.date}</span>
        </div>
        <div class="review-rating-stars">${"★".repeat(r.rating) + "☆".repeat(5 - r.rating)}</div>
        <p class="review-text-body">${r.text}</p>
      </div>
    `).join('');
  }
}

// --- SOCIAL SHARING EVENTS ---
function initSocialSharingEvents(recipe) {
  const copyBtn = DOM.modalDetailsContainer.querySelector('#shareCopyLink');
  const waBtn = DOM.modalDetailsContainer.querySelector('#shareWhatsApp');
  const twBtn = DOM.modalDetailsContainer.querySelector('#shareTwitter');

  const shareText = `Check out this Michelin-grade recipe for "${recipe.strMeal}" on TasteCanvas!`;
  const shareUrl = window.location.href;

  copyBtn.addEventListener('click', () => {
    const mdLink = `[TasteCanvas — ${recipe.strMeal}](${shareUrl})`;
    navigator.clipboard.writeText(mdLink)
      .then(() => alert("Markdown Recipe Link copied to clipboard!"))
      .catch(err => console.error("Failed to copy link:", err));
  });

  waBtn.addEventListener('click', () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank');
  });

  twBtn.addEventListener('click', () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  });
}

// --- WEEKLY MEAL PLANNING CALENDAR ---
const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MEAL_SLOTS = ["Breakfast", "Lunch", "Dinner"];

function renderWeeklyCalendar() {
  DOM.weeklyCalendarGrid.innerHTML = '';

  DAYS_OF_WEEK.forEach(day => {
    const col = document.createElement('div');
    col.className = 'calendar-day-column';
    col.innerHTML = `<h4 class="calendar-day-name">${day}</h4>`;

    MEAL_SLOTS.forEach(slot => {
      const slotBox = document.createElement('div');
      slotBox.className = 'meal-slot-box';
      slotBox.setAttribute('data-day', day);
      slotBox.setAttribute('data-slot', slot);

      const scheduledRecipe = state.userProfile.planner[day]?.[slot];

      if (scheduledRecipe) {
        slotBox.classList.add('filled');
        const nutrition = estimateNutrition(scheduledRecipe);
        slotBox.innerHTML = `
          <span class="meal-slot-label">${slot}</span>
          <div class="slot-recipe-card">
            <span class="slot-recipe-title">${scheduledRecipe.strMeal}</span>
            <div class="slot-recipe-meta">
              <span>${nutrition.calories} Cal</span>
              <span>4 portions</span>
            </div>
          </div>
          <button class="btn-slot-remove" aria-label="Remove meal">×</button>
        `;

        // Bind clicks to open detail or remove
        slotBox.querySelector('.slot-recipe-card').addEventListener('click', (e) => {
          e.stopPropagation();
          openRecipeDetails(scheduledRecipe.idMeal);
        });

        slotBox.querySelector('.btn-slot-remove').addEventListener('click', (e) => {
          e.stopPropagation();
          removeMealFromCalendar(day, slot);
        });
      } else {
        slotBox.innerHTML = `
          <span class="meal-slot-label">${slot}</span>
          <button class="btn-add-meal-slot">
            + Schedule
          </button>
        `;

        // Bind schedule button
        slotBox.querySelector('.btn-add-meal-slot').addEventListener('click', () => {
          // Change tab to feed so they can choose a recipe
          switchTab('feed');
          alert(`Browse our curated specialties, select a recipe, and click "Schedule on Meal Calendar" inside its details!`);
        });
      }

      col.appendChild(slotBox);
    });

    DOM.weeklyCalendarGrid.appendChild(col);
  });

  updatePlannerNutritionSummary();
}

function addMealToCalendar(recipe, day, slot) {
  // Store copy with planned servings size
  const recipeCopy = { ...recipe, plannedServings: 4 };
  
  if (!state.userProfile.planner[day]) {
    state.userProfile.planner[day] = {};
  }
  
  state.userProfile.planner[day][slot] = recipeCopy;
  saveUserProfile();
  renderWeeklyCalendar();
}

function removeMealFromCalendar(day, slot) {
  if (state.userProfile.planner[day]) {
    delete state.userProfile.planner[day][slot];
    if (Object.keys(state.userProfile.planner[day]).length === 0) {
      delete state.userProfile.planner[day];
    }
  }
  saveUserProfile();
  renderWeeklyCalendar();
}

function clearPlanner() {
  if (confirm("Are you sure you want to clear the entire weekly planner schedule?")) {
    state.userProfile.planner = {};
    saveUserProfile();
    renderWeeklyCalendar();
  }
}

function updatePlannerNutritionSummary() {
  let calories = 0, carbs = 0, protein = 0, fat = 0;

  for (let day in state.userProfile.planner) {
    for (let slot in state.userProfile.planner[day]) {
      const recipe = state.userProfile.planner[day][slot];
      if (recipe) {
        const nut = estimateNutrition(recipe);
        calories += nut.calories;
        carbs += nut.carbs;
        protein += nut.protein;
        fat += nut.fat;
      }
    }
  }

  DOM.planTotalCalories.innerText = `${Math.round(calories)} Kcal`;
  DOM.planTotalCarbs.innerText = `${Math.round(carbs)}g`;
  DOM.planTotalProtein.innerText = `${Math.round(protein)}g`;
  DOM.planTotalFats.innerText = `${Math.round(fat)}g`;
}

// --- PORTIONS-AWARE SHOPPING LIST COMPILER ---
function compileShoppingList() {
  const planner = state.userProfile.planner;
  const aggregated = {}; // key: normalizedName_unit => { name, qty, unit }
  const unmergeable = [];

  function normalizeIngName(name) {
    let n = name.toLowerCase().trim();
    if (n.endsWith('s') && !n.endsWith('ss')) {
      n = n.slice(0, -1);
    }
    return n;
  }

  function parseMeasure(measureStr) {
    if (!measureStr) return { val: 0, unit: '' };
    let norm = normalizeVulgarFractions(measureStr);
    
    // Match decimal, mixed number, or fraction at start
    const numRegex = /^(\d+(?:\.\d+)?|\d+\s+\d+\/\d+|\d+\/\d+)\s*(.*)$/i;
    const match = norm.match(numRegex);
    if (match) {
      const val = parseNumberVal(match[1]);
      let unit = match[2] ? match[2].trim().toLowerCase() : '';
      if (unit.endsWith('s') && !unit.endsWith('ss')) unit = unit.slice(0, -1);
      return { val: val || 0, unit };
    }
    return { val: 0, unit: measureStr.trim() };
  }

  // Iterate planner
  for (let day in planner) {
    for (let slot in planner[day]) {
      const recipe = planner[day][slot];
      if (!recipe) continue;
      
      const servings = recipe.plannedServings || 4;
      const factor = servings / 4;

      for (let i = 1; i <= 20; i++) {
        const ing = recipe[`strIngredient${i}`];
        const meas = recipe[`strMeasure${i}`];
        if (ing && ing.trim()) {
          const name = ing.trim();
          const normName = normalizeIngName(name);
          const { val, unit } = parseMeasure(meas);

          if (val > 0) {
            const key = `${normName}_${unit}`;
            const scaledVal = val * factor;
            if (aggregated[key]) {
              aggregated[key].qty += scaledVal;
            } else {
              aggregated[key] = {
                name: name,
                qty: scaledVal,
                unit: unit
              };
            }
          } else {
            unmergeable.push({ name, measure: scaleMeasure(meas, factor) });
          }
        }
      }
    }
  }

  // Render compilation
  const listItems = [];
  
  for (let key in aggregated) {
    const item = aggregated[key];
    const formattedQty = formatScaledValue(item.qty);
    const displayUnit = item.qty > 1 && item.unit ? `${item.unit}s` : item.unit;
    listItems.push({
      name: item.name,
      measure: `${formattedQty} ${displayUnit}`.trim()
    });
  }

  unmergeable.forEach(item => {
    listItems.push({ name: item.name, measure: item.measure });
  });

  if (listItems.length === 0) {
    DOM.shoppingChecklist.innerHTML = `<li class="empty-list-msg">Your meal plan is empty. Schedule recipes in the planner to compile ingredients.</li>`;
    return;
  }

  DOM.shoppingChecklist.innerHTML = listItems.map((item, idx) => `
    <li class="shopping-item" data-idx="${idx}">
      <input type="checkbox" class="shopping-checkbox" id="shop-cb-${idx}">
      <div>
        <span class="shop-measure">${item.measure}</span>
        <span class="shop-name">${item.name}</span>
      </div>
    </li>
  `).join('');

  // Bind checklist checkoff behaviors
  const shopRows = DOM.shoppingChecklist.querySelectorAll('.shopping-item');
  shopRows.forEach(row => {
    const cb = row.querySelector('.shopping-checkbox');
    cb.addEventListener('change', () => {
      if (cb.checked) row.classList.add('checked');
      else row.classList.remove('checked');
    });
    row.addEventListener('click', (e) => {
      if (e.target !== cb) {
        cb.checked = !cb.checked;
        cb.dispatchEvent(new Event('change'));
      }
    });
  });
}

function downloadShoppingList() {
  const items = DOM.shoppingChecklist.querySelectorAll('.shopping-item');
  if (items.length === 0 || items[0].classList.contains('empty-list-msg')) {
    alert("Nothing in your shopping list to download.");
    return;
  }

  const lines = ["TASTECANVAS — SHOPPING LIST", "Compiled Weekly Ingredients", "===========================", ""];
  items.forEach(item => {
    const measure = item.querySelector('.shop-measure').innerText;
    const name = item.querySelector('.shop-name').innerText;
    const isChecked = item.querySelector('.shopping-checkbox').checked ? "[x]" : "[ ]";
    lines.push(`${isChecked} ${measure} ${name}`);
  });

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const downloadUrl = URL.createObjectURL(blob);
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', downloadUrl);
  downloadAnchor.setAttribute('download', 'tastecanvas_shopping_list.txt');
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function shareShoppingList() {
  const items = DOM.shoppingChecklist.querySelectorAll('.shopping-item');
  if (items.length === 0 || items[0].classList.contains('empty-list-msg')) {
    alert("Nothing to share.");
    return;
  }
  
  const text = Array.from(items).map(item => {
    const m = item.querySelector('.shop-measure').innerText;
    const n = item.querySelector('.shop-name').innerText;
    return `• ${m} ${n}`;
  }).join("\n");

  const message = `TasteCanvas Shopping List:\n\n${text}`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
}

// --- CUSTOM RECIPE SUBMISSIONS FORM ---
function handleRecipeSubmission(e) {
  e.preventDefault();

  const title = document.getElementById('formTitle').value.trim();
  const category = document.getElementById('formCategory').value;
  const prepTime = document.getElementById('formPrepTime').value;
  
  // Extract ingredients rows
  const ingRows = DOM.formIngredientsList.querySelectorAll('.form-list-row');
  const ingredients = [];
  ingRows.forEach(row => {
    const qty = row.querySelector('.form-ing-measure').value.trim();
    const name = row.querySelector('.form-ing-name').value.trim();
    if (name) ingredients.push({ name, qty });
  });

  // Extract step rows
  const stepRows = DOM.formStepsList.querySelectorAll('.form-list-row-vertical');
  const instructions = stepRows.map(row => row.querySelector('.form-step-text').value.trim()).filter(t => t.length > 2);

  // Parse image Base64 or use standard gourmet placeholder
  const imagePreviewSrc = DOM.formImagePreview.src;
  const imageThumb = imagePreviewSrc.startsWith('data:') ? imagePreviewSrc : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80";

  // Build recipe object matching API schema
  const customRecipe = {
    idMeal: `user-recipe-${Date.now()}`,
    strMeal: title,
    strCategory: category,
    strArea: "Homemade",
    strInstructions: instructions.map((step, idx) => `${idx+1}. ${step}`).join("\n\n"),
    strMealThumb: imageThumb
  };

  // Map to ingredient variables strIngredient1...strIngredient20
  ingredients.forEach((item, idx) => {
    if (idx < 20) {
      customRecipe[`strIngredient${idx+1}`] = item.name;
      customRecipe[`strMeasure${idx+1}`] = item.qty;
    }
  });

  // Add to submissions list
  state.userProfile.customRecipes.push(customRecipe);
  saveUserProfile();

  alert(`"${title}" published successfully to My Curations!`);
  DOM.recipeSubmissionForm.reset();
  DOM.imagePreviewContainer.style.display = 'none';
  DOM.recipeSubmissionModal.classList.remove('active');
  
  // Reset row dynamic inputs
  DOM.formIngredientsList.innerHTML = `
    <div class="form-list-row">
      <input type="text" placeholder="Quantity e.g. 1/2 cup" class="form-input form-ing-measure" required>
      <input type="text" placeholder="Ingredient name e.g. Flour" class="form-input form-ing-name" required>
      <button type="button" class="btn-row-remove">×</button>
    </div>
  `;
  DOM.formStepsList.innerHTML = `
    <div class="form-list-row-vertical">
      <span class="vertical-row-num">1</span>
      <textarea placeholder="Preheat oven..." class="form-input form-step-text" rows="2" required></textarea>
      <button type="button" class="btn-row-remove-vertical">×</button>
    </div>
  `;

  renderCustomRecipesGrid();
}

function renderCustomRecipesGrid() {
  const customList = state.userProfile.customRecipes;
  if (customList.length === 0) {
    DOM.customRecipesGrid.innerHTML = `<div class="empty-list-msg" style="grid-column:1/-1; padding: var(--spacing-xl) 0;">No custom recipes submitted yet. Click "Submit New Recipe" to draft your first culinary piece.</div>`;
    return;
  }

  DOM.customRecipesGrid.innerHTML = '';
  customList.forEach(recipe => {
    const card = document.createElement('div');
    card.className = `recipe-card`;
    card.setAttribute('data-id', recipe.idMeal);
    card.innerHTML = `
      <div class="card-img-wrapper">
        <span class="card-badge">${recipe.strCategory}</span>
        <img class="card-img" src="${recipe.strMealThumb}" alt="${recipe.strMeal}">
      </div>
      <div class="card-content">
        <span class="card-category">Homemade Curation</span>
        <h4 class="card-title">${recipe.strMeal}</h4>
        <p class="card-desc">Created by you. Perfect custom portion controls and custom method preparation.</p>
        <div class="card-footer">
          <div class="card-meta-item">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            Custom
          </div>
          <button class="btn-card-action">
            Craft
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>
      </div>
    `;
    card.addEventListener('click', () => openRecipeDetails(recipe.idMeal));
    DOM.customRecipesGrid.appendChild(card);
  });
}

// File image reader to base64
function handleImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    DOM.formImagePreview.src = event.target.result;
    DOM.imagePreviewContainer.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

// Add/Remove dynamic ingredient rows
function addIngredientRow() {
  const row = document.createElement('div');
  row.className = 'form-list-row';
  row.innerHTML = `
    <input type="text" placeholder="Quantity e.g. 1/2 cup" class="form-input form-ing-measure" required>
    <input type="text" placeholder="Ingredient name e.g. Flour" class="form-input form-ing-name" required>
    <button type="button" class="btn-row-remove" aria-label="Remove ingredient">×</button>
  `;
  row.querySelector('.btn-row-remove').addEventListener('click', () => row.remove());
  DOM.formIngredientsList.appendChild(row);
}

// Add/Remove dynamic instruction steps
function addInstructionStepRow() {
  const count = DOM.formStepsList.querySelectorAll('.form-list-row-vertical').length + 1;
  const row = document.createElement('div');
  row.className = 'form-list-row-vertical';
  row.innerHTML = `
    <span class="vertical-row-num">${count}</span>
    <textarea placeholder="Instruction detail..." class="form-input form-step-text" rows="2" required></textarea>
    <button type="button" class="btn-row-remove-vertical" aria-label="Remove step">×</button>
  `;
  row.querySelector('.btn-row-remove-vertical').addEventListener('click', () => {
    row.remove();
    // Recalculate indicators numbers
    const stepRows = DOM.formStepsList.querySelectorAll('.form-list-row-vertical');
    stepRows.forEach((r, i) => {
      r.querySelector('.vertical-row-num').innerText = i + 1;
    });
  });
  DOM.formStepsList.appendChild(row);
}

// --- TAB SWITCHER ENGINE ---
function switchTab(tabId) {
  state.activeTab = tabId;

  // Toggle active tab buttons
  DOM.navTabs.forEach(tab => {
    if (tab.getAttribute('data-tab') === tabId) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  // Toggle active content divs
  DOM.tabContents.forEach(content => {
    if (content.id === `tabContent-${tabId}`) {
      content.classList.add('active');
    } else {
      content.classList.remove('active');
    }
  });

  // Load contextual views
  if (tabId === 'planner') {
    renderWeeklyCalendar();
  } else if (tabId === 'shopping') {
    compileShoppingList();
  } else if (tabId === 'submissions') {
    renderCustomRecipesGrid();
  }
}

// --- ZEN COOKING MODE CONTROLLER ENGINE ---
function startZenCooking(steps) {
  state.zenMode.active = true;
  state.zenMode.steps = steps;
  state.zenMode.currentStepIndex = 0;
  
  DOM.zenCookingOverlay.classList.add('active');
  renderZenStep();
  speakZenStep();
}

function exitZenCooking() {
  state.zenMode.active = false;
  if (state.zenMode.speechSynth) {
    state.zenMode.speechSynth.cancel();
  }
  toggleSpeechRecognition(false);
  clearZenTimer();
  DOM.zenCookingOverlay.classList.remove('active');
}

function renderZenStep() {
  const steps = state.zenMode.steps;
  const idx = state.zenMode.currentStepIndex;
  const stepText = steps[idx];

  const progressPct = ((idx + 1) / steps.length) * 100;
  DOM.zenProgressBar.style.width = `${progressPct}%`;

  DOM.zenStepCount.innerText = `Step ${idx + 1} of ${steps.length}`;
  DOM.zenStepInstruction.innerText = stepText;

  clearZenTimer();

  const timerDuration = parseTimerFromInstruction(stepText);
  if (timerDuration > 0) {
    state.zenMode.timerDuration = timerDuration;
    state.zenMode.timerRemaining = timerDuration;
    state.zenMode.timerRunning = false;
    
    updateZenTimerPlayPauseButton(false);
    updateZenTimerDisplay();
    DOM.zenTimerWidget.classList.add('visible');
  } else {
    DOM.zenTimerWidget.classList.remove('visible');
  }
}

function parseTimerFromInstruction(text) {
  const normalized = text.toLowerCase();
  const timeRegex = /(\d+)\s*(?:-|to)?\s*(\d+)?\s*(minute|min|hour|hr|second|sec)s?/i;
  const match = normalized.match(timeRegex);
  
  if (match) {
    const minutes = match[2] ? parseInt(match[2]) : parseInt(match[1]);
    const unit = match[3].toLowerCase();

    if (unit.startsWith('hour') || unit.startsWith('hr')) {
      return minutes * 3600;
    } else if (unit.startsWith('second') || unit.startsWith('sec')) {
      return minutes;
    } else {
      return minutes * 60;
    }
  }
  return 0;
}

function updateZenTimerDisplay() {
  const rem = state.zenMode.timerRemaining;
  const mins = Math.floor(rem / 60);
  const secs = rem % 60;
  DOM.zenTimerNumeric.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  const progress = rem / state.zenMode.timerDuration;
  const offset = 377 - (progress * 377);
  DOM.zenTimerCircle.style.strokeDashoffset = offset;
}

function startZenTimer() {
  if (state.zenMode.timerRunning) return;
  state.zenMode.timerRunning = true;
  updateZenTimerPlayPauseButton(true);

  state.zenMode.timerInterval = setInterval(() => {
    if (state.zenMode.timerRemaining > 0) {
      state.zenMode.timerRemaining--;
      updateZenTimerDisplay();
    } else {
      playTimerChime();
      clearZenTimer();
      speakText("Step timer completed!");
    }
  }, 1000);
}

function pauseZenTimer() {
  if (!state.zenMode.timerRunning) return;
  state.zenMode.timerRunning = false;
  updateZenTimerPlayPauseButton(false);
  clearInterval(state.zenMode.timerInterval);
}

function clearZenTimer() {
  if (state.zenMode.timerInterval) {
    clearInterval(state.zenMode.timerInterval);
  }
  state.zenMode.timerRunning = false;
  state.zenMode.timerInterval = null;
}

function resetZenTimer() {
  clearZenTimer();
  state.zenMode.timerRemaining = state.zenMode.timerDuration;
  updateZenTimerPlayPauseButton(false);
  updateZenTimerDisplay();
}

function updateZenTimerPlayPauseButton(isPlaying) {
  if (isPlaying) {
    DOM.zenTimerPlayPauseIcon.innerHTML = `<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"></path>`;
    DOM.zenTimerPlayPauseBtn.setAttribute('aria-label', 'Pause timer');
  } else {
    DOM.zenTimerPlayPauseIcon.innerHTML = `<path d="M8 5v14l11-7z"></path>`;
    DOM.zenTimerPlayPauseBtn.setAttribute('aria-label', 'Start timer');
  }
}

function playTimerChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.25);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.6);
    osc2.stop(ctx.currentTime + 0.6);
  } catch (error) {
    console.error("Audio Context Error:", error);
  }
}

function speakText(text) {
  if (!state.zenMode.speechSynth) return;
  state.zenMode.speechSynth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = state.zenMode.speechSynth.getVoices();
  const naturalVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Premium')));
  if (naturalVoice) {
    utterance.voice = naturalVoice;
  }
  utterance.rate = 1.0;
  utterance.pitch = 1.05;
  
  state.zenMode.speechUtterance = utterance;
  state.zenMode.speechSynth.speak(utterance);
}

function speakZenStep() {
  const stepText = state.zenMode.steps[state.zenMode.currentStepIndex];
  speakText(stepText);
}

// --- WEB SPEECH RECOGNITION (VOICE COMMANDS) ---
function initSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    DOM.voiceToggleBtn.style.opacity = '0.5';
    DOM.voiceStatusText.innerText = "Speech input unsupported";
    return;
  }

  const rec = new SpeechRecognition();
  rec.continuous = true;
  rec.interimResults = false;
  rec.lang = 'en-US';

  rec.onstart = () => {
    state.zenMode.listening = true;
    DOM.voiceVisualizer.classList.add('listening');
    DOM.voiceStatusText.innerText = "Listening...";
  };

  rec.onresult = (event) => {
    const lastResultIdx = event.results.length - 1;
    const command = event.results[lastResultIdx][0].transcript.toLowerCase().trim();
    processVoiceCommand(command);
  };

  rec.onerror = (event) => {
    console.error("Speech Recognition Error:", event.error);
    if (event.error === 'not-allowed') {
      DOM.voiceStatusText.innerText = "Mic permission denied";
      toggleSpeechRecognition(false);
    }
  };

  rec.onend = () => {
    if (state.zenMode.active && state.zenMode.listening) {
      try {
        rec.start();
      } catch (err) {
        console.error("Failed restarting recognition loop:", err);
      }
    } else {
      DOM.voiceVisualizer.classList.remove('listening');
      DOM.voiceStatusText.innerText = "Voice Commands: OFF";
    }
  };

  state.zenMode.recognition = rec;
}

function toggleSpeechRecognition(forceState) {
  const rec = state.zenMode.recognition;
  if (!rec) return;

  const targetState = forceState !== undefined ? forceState : !state.zenMode.listening;

  if (targetState) {
    state.zenMode.listening = true;
    try {
      rec.start();
    } catch (e) {
      console.warn("Speech recognition already started:", e);
    }
  } else {
    state.zenMode.listening = false;
    try {
      rec.stop();
    } catch (e) {
      console.warn("Speech recognition stop failed:", e);
    }
    DOM.voiceVisualizer.classList.remove('listening');
    DOM.voiceStatusText.innerText = "Voice Commands: OFF";
  }
}

function processVoiceCommand(command) {
  console.log(`Voice Command: "${command}"`);
  flashVoiceCommandFeedback();

  if (command.includes('next') || command.includes('forward') || command.includes('skip')) {
    navigateZenStep(1);
  } else if (command.includes('back') || command.includes('previous') || command.includes('behind')) {
    navigateZenStep(-1);
  } else if (command.includes('repeat') || command.includes('say again') || command.includes('read')) {
    speakZenStep();
  } else if (command.includes('pause') || command.includes('stop') || command.includes('hold')) {
    pauseZenTimer();
    speakText("Timer paused.");
  } else if (command.includes('start') || command.includes('play') || command.includes('resume')) {
    startZenTimer();
    speakText("Timer started.");
  } else if (command.includes('exit') || command.includes('close') || command.includes('quit')) {
    exitZenCooking();
  }
}

function flashVoiceCommandFeedback() {
  const border = DOM.voiceVisualizer.querySelector('.voice-core-btn');
  if (border) {
    const origBg = border.style.background;
    border.style.background = '#79A3B1';
    setTimeout(() => {
      border.style.background = origBg;
    }, 400);
  }
}

function navigateZenStep(direction) {
  const newIndex = state.zenMode.currentStepIndex + direction;
  if (newIndex >= 0 && newIndex < state.zenMode.steps.length) {
    state.zenMode.currentStepIndex = newIndex;
    renderZenStep();
    speakZenStep();
  } else if (newIndex === state.zenMode.steps.length) {
    speakText("Congratulations! You have completed the cooking method.");
  }
}

// --- EVENT BINDINGS ---
function initEventListeners() {
  DOM.themeToggleBtn.addEventListener('click', toggleTheme);
  
  DOM.brandLogo.addEventListener('click', (e) => {
    e.preventDefault();
    DOM.searchInput.value = '';
    DOM.gridTitle.innerText = "Curated Culinary Gallery";
    loadInitialRecipeGrid();
    switchTab('feed');
  });

  // Tab navigation bindings
  DOM.navTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      const tabId = e.target.getAttribute('data-tab');
      switchTab(tabId);
    });
  });

  // Search input typing
  let searchTimeout = null;
  DOM.searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.trim();
    
    // Auto-switch to feed if user begins typing a search
    if (state.activeTab !== 'feed') {
      switchTab('feed');
    }

    if (query.length > 2) {
      searchTimeout = setTimeout(() => {
        searchRecipes(query);
      }, 500);
    } else if (query.length === 0) {
      loadInitialRecipeGrid();
    }
  });

  // Detail Modal Close
  DOM.modalCloseBtn.addEventListener('click', () => DOM.recipeDetailModal.classList.remove('active'));
  DOM.recipeDetailModal.addEventListener('click', (e) => {
    if (e.target === DOM.recipeDetailModal) DOM.recipeDetailModal.classList.remove('active');
  });

  // Profile modal toggle
  DOM.profileToggleBtn.addEventListener('click', () => {
    DOM.userProfileModal.classList.add('active');
  });
  DOM.profileCloseBtn.addEventListener('click', () => {
    DOM.userProfileModal.classList.remove('active');
  });
  DOM.userProfileModal.addEventListener('click', (e) => {
    if (e.target === DOM.userProfileModal) DOM.userProfileModal.classList.remove('active');
  });

  // Sync profile options
  DOM.btnSimulateCloudSync.addEventListener('click', triggerCloudSyncSimulation);
  DOM.btnExportSync.addEventListener('click', exportSyncBackup);
  DOM.btnImportTrigger.addEventListener('click', () => DOM.importFileInput.click());
  DOM.importFileInput.addEventListener('change', importSyncBackup);

  // Custom Recipe Submission Modal Toggles
  DOM.openRecipeFormBtn.addEventListener('click', () => DOM.recipeSubmissionModal.classList.add('active'));
  DOM.formCloseBtn.addEventListener('click', () => DOM.recipeSubmissionModal.classList.remove('active'));
  DOM.recipeSubmissionModal.addEventListener('click', (e) => {
    if (e.target === DOM.recipeSubmissionModal) DOM.recipeSubmissionModal.classList.remove('active');
  });

  // Form rows adders
  DOM.addIngRowBtn.addEventListener('click', addIngredientRow);
  DOM.addStepRowBtn.addEventListener('click', addInstructionStepRow);
  DOM.formImage.addEventListener('change', handleImageUpload);
  DOM.recipeSubmissionForm.addEventListener('submit', handleRecipeSubmission);

  // Clear Calendar Planner
  DOM.clearPlannerBtn.addEventListener('click', clearPlanner);

  // Shopping Download and Share
  DOM.downloadShoppingBtn.addEventListener('click', downloadShoppingList);
  DOM.shareShoppingBtn.addEventListener('click', shareShoppingList);

  // Schedule Selector Modal confirmations
  DOM.calendarSelectorCloseBtn.addEventListener('click', () => DOM.addToCalendarModal.classList.remove('active'));
  DOM.confirmAddScheduleBtn.addEventListener('click', () => {
    const day = DOM.selectDay.value;
    const slot = DOM.selectMealSlot.value;
    if (state.currentRecipe) {
      addMealToCalendar(state.currentRecipe, day, slot);
      DOM.addToCalendarModal.classList.remove('active');
      DOM.recipeDetailModal.classList.remove('active');
      switchTab('planner');
      alert(`"${state.currentRecipe.strMeal}" scheduled for ${day} ${slot}!`);
    }
  });

  // Zen Mode Close
  DOM.zenExitBtn.addEventListener('click', exitZenCooking);
  
  // Zen Mode Timer Controls
  DOM.zenTimerPlayPauseBtn.addEventListener('click', () => {
    if (state.zenMode.timerRunning) pauseZenTimer();
    else startZenTimer();
  });
  DOM.zenTimerResetBtn.addEventListener('click', resetZenTimer);

  // Voice recognition button
  DOM.voiceToggleBtn.addEventListener('click', () => toggleSpeechRecognition());

  // Voice help button
  DOM.zenHelpBtn.addEventListener('click', () => {
    state.zenMode.voiceHelpVisible = !state.zenMode.voiceHelpVisible;
    if (state.zenMode.voiceHelpVisible) DOM.zenHelpTooltip.classList.add('visible');
    else DOM.zenHelpTooltip.classList.remove('visible');
  });

  // Key bindings in Zen Mode
  document.addEventListener('keydown', (e) => {
    if (state.zenMode.active) {
      if (e.code === 'Space') {
        e.preventDefault();
        if (DOM.zenTimerWidget.classList.contains('visible')) {
          if (state.zenMode.timerRunning) pauseZenTimer();
          else startZenTimer();
        }
      } else if (e.code === 'ArrowRight') {
        navigateZenStep(1);
      } else if (e.code === 'ArrowLeft') {
        navigateZenStep(-1);
      }
    }
  });
}
