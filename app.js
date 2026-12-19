// Application principale de Wax Garage.
const STORAGE_KEY = "wax-garage-save-v1";
const BOOSTER_COOLDOWN = 5 * 1000;
const MAX_BOOSTER_STOCK = 10;
const SUPABASE_CONFIGURED =
  window.SUPABASE_URL && window.SUPABASE_ANON_KEY &&
  !window.SUPABASE_URL.includes("VOTRE_") &&
  !window.SUPABASE_ANON_KEY.includes("VOTRE_");

let supabaseClient = null;
let cloudUser = null;
let cloudSaveReady = false;
let cloudSaveTimer = null;
let profileIdentity = null;

if (SUPABASE_CONFIGURED && window.supabase?.createClient) {
  supabaseClient = window.supabase.createClient(
    window.SUPABASE_URL,
    window.SUPABASE_ANON_KEY,
    { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
  );
}

const RARITY_COLORS = {
  "Commune": "#9ca3af",
  "Rare": "#3b82f6",
  "Épique": "#a855f7",
  "Légendaire": "#eab308",
  "Mythique": "#ef4444"
};

const BOOSTERS = [
  { id: "all", name: "TOUTES LES VOITURES", country: "Toutes", category: "Pack universel", accent: "#e63946", gradient:"linear-gradient(135deg,#e63946,#6e1f26,#0b0b0e)", description: "Toutes les voitures de la collection." },
  { id: "france", name: "VOITURES FRANÇAISES", country: "France", category: "France 🇫🇷", accent: "#4e7cff", gradient:"linear-gradient(135deg,#2563eb,#f2f2f4,#ef4444)", description: "Renault, Peugeot, Citroën, Bugatti et plus." },
  { id: "usa", name: "VOITURES AMÉRICAINES", country: "USA", category: "États-Unis 🇺🇸", accent: "#ef4444", gradient:"linear-gradient(135deg,#ef4444,#5b5f68,#1d4ed8)", description: "Ford, Chevrolet, Dodge, Tesla et muscle cars." },
  { id: "japan", name: "VOITURES JAPONAISES", country: "Japon", category: "Japon 🇯🇵", accent: "#ef4444", gradient:"linear-gradient(135deg,#ef4444,#f472b6,#ffffff)", description: "Toyota, Nissan, Honda, Mazda, Subaru et Suzuki." },
  { id: "germany", name: "VOITURES ALLEMANDES", country: "Allemagne", category: "Allemagne 🇩🇪", accent: "#eab308", gradient:"linear-gradient(135deg,#0b0b0e,#d7d7dc,#ef4444)", description: "Volkswagen, BMW, Audi, Mercedes, Porsche et Opel." },
  { id: "italy-other", name: "ITALIE & AUTRES", country: "Italie & autres", category: "Italie & autres 🇮🇹", accent: "#eab308", gradient:"linear-gradient(135deg,#22c55e,#f8fafc,#ef4444,#eab308)", description: "Ferrari, Lamborghini, Fiat, Pagani, McLaren et plus." }
];

const defaultState = {
  collection: {},
  holoCollection: {},
  boosterCredits: 1,
  nextBoosterAt: 0,
  boostersOpened: 0,
  missionsClaimed: [],
  activeFilter: "TOUT",
  selectedBooster: 0,
  pity: 0
};

let state = loadState();
let activeTab = "drops";
let openAmount = 1;
let revealMode = false;

// Recalcule les boosters accumulés, y compris après une fermeture de l'application.
function syncBoosterCredits(now = Date.now()) {
  state.boosterCredits = Math.min(MAX_BOOSTER_STOCK, Math.max(0, Number(state.boosterCredits) || 0));

  if (state.boosterCredits >= MAX_BOOSTER_STOCK) {
    if (state.nextBoosterAt !== 0) state.nextBoosterAt = 0;
    saveState();
    return false;
  }

  if (state.nextBoosterAt === 0) {
    state.nextBoosterAt = now + BOOSTER_COOLDOWN;
    saveState();
    return false;
  }
  if (now < state.nextBoosterAt) return false;

  const elapsedIntervals = Math.floor((now - state.nextBoosterAt) / BOOSTER_COOLDOWN) + 1;
  const room = MAX_BOOSTER_STOCK - state.boosterCredits;
  const gained = Math.min(room, elapsedIntervals);
  state.boosterCredits += gained;

  if (state.boosterCredits >= MAX_BOOSTER_STOCK) {
    state.nextBoosterAt = 0;
  } else {
    const elapsedRemainder = (now - state.nextBoosterAt) % BOOSTER_COOLDOWN;
    state.nextBoosterAt = now + BOOSTER_COOLDOWN - elapsedRemainder;
  }
  saveState();
  return true;
}

syncBoosterCredits();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return structuredClone(defaultState);
    const loaded = { ...structuredClone(defaultState), ...saved, collection: saved.collection || {}, holoCollection: saved.holoCollection || {}, missionsClaimed: saved.missionsClaimed || [] };
    loaded.boosterCredits = Math.min(MAX_BOOSTER_STOCK, Math.max(0, Number(loaded.boosterCredits) || 0));
    return loaded;
  } catch (error) {
    console.warn("Sauvegarde illisible, état par défaut restauré.", error);
    return structuredClone(defaultState);
  }
}

async function signInWithDiscord() {
  if (!supabaseClient) return;
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "discord",
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) showSaveIndicator(error.message);
}

async function signOutDiscord() {
  if (!supabaseClient) return;
  await saveCloudState();
  await supabaseClient.auth.signOut();
  cloudUser = null;
  cloudSaveReady = false;
  profileIdentity = null;
  renderLogin();
}

async function loadCloudSave(user) {
  cloudUser = user;
  profileIdentity = {
    username: user.user_metadata?.full_name || user.user_metadata?.name || user.email || "Pilote Discord",
    avatarUrl: user.user_metadata?.avatar_url || ""
  };

  const { data, error } = await supabaseClient
    .from("player_saves")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) console.error("Lecture de la sauvegarde cloud impossible.", error);

  if (data) {
    state.collection = data.collection || {};
    state.holoCollection = data.collection?.__holo || state.holoCollection || {};
    if (data.collection?.__holo) {
      state.collection = { ...data.collection };
      delete state.collection.__holo;
    }
    state.boosterCredits = Math.min(MAX_BOOSTER_STOCK, Number(data.drops_count) || 0);
    state.nextBoosterAt = Number(data.last_drop_timestamp) || 0;
    state.pity = Number(data.pity_counter) || 0;
    const missions = data.missions_state || {};
    state.missionsClaimed = missions.claimed || [];
    state.boostersOpened = Number(missions.boostersOpened) || 0;
  } else {
    await saveCloudState();
  }

  syncBoosterCredits();
  cloudSaveReady = true;
  saveState();
  render();
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (error) { console.error("Impossible d'enregistrer la progression.", error); }

  if (!cloudSaveReady || !cloudUser || !supabaseClient) return;
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(saveCloudState, 350);
  showSaveIndicator("Sauvegarde...");
}

async function saveCloudState() {
  if (!cloudUser || !supabaseClient) return;
  const payload = {
    user_id: cloudUser.id,
    username: profileIdentity.username,
    avatar_url: profileIdentity.avatarUrl,
    collection: { ...state.collection, __holo: state.holoCollection },
    drops_count: Math.min(MAX_BOOSTER_STOCK, state.boosterCredits),
    last_drop_timestamp: state.nextBoosterAt || 0,
    missions_state: {
      claimed: state.missionsClaimed,
      boostersOpened: state.boostersOpened,
      pityCounter: state.pity
    },
    pity_counter: state.pity,
    updated_at: new Date().toISOString()
  };
  const { error } = await supabaseClient.from("player_saves").upsert(payload, { onConflict: "user_id" });
  showSaveIndicator(error ? "Erreur de sauvegarde" : "Sauvegarde cloud");
}

function showSaveIndicator(message) {
  let indicator = document.getElementById("cloud-save-indicator");
  if (!indicator) {
    indicator = document.createElement("div");
    indicator.id = "cloud-save-indicator";
    indicator.className = "cloud-save-indicator";
    document.body.appendChild(indicator);
  }
  indicator.textContent = message;
  indicator.classList.add("visible");
  clearTimeout(indicator.hideTimer);
  indicator.hideTimer = setTimeout(() => indicator.classList.remove("visible"), 1600);
}

function formatCountdown(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function isBoosterAvailable() {
  syncBoosterCredits();
  return state.boosterCredits > 0;
}

function getUniqueCount() {
  return Object.keys(state.collection).filter((id) => id !== "__holo").length;
}

function getCollectedCountByRarity(rarity) {
  return CARS.filter((car) => car.rarity === rarity && state.collection[car.id] > 0).length;
}

function getMissionDefinitions() {
  const rareCount = CARS.filter((car) => ["Rare","Épique","Légendaire","Mythique"].includes(car.rarity)).filter((car) => state.collection[car.id] > 0).length;
  const epicCount = CARS.filter((car) => ["Épique","Légendaire","Mythique"].includes(car.rarity)).filter((car) => state.collection[car.id] > 0).length;
  const topCount = CARS.filter((car) => ["Légendaire","Mythique"].includes(car.rarity)).filter((car) => state.collection[car.id] > 0).length;
  const communes = CARS.filter((car) => car.rarity === "Commune");
  return [
    { id:"first_booster", title:"PREMIER DROP", description:"Ouvre ton premier booster", current:Math.min(state.boostersOpened,1), target:1, reward:1 },
    { id:"ten_cars", title:"DÉBUT DE GARAGE", description:"Possède 10 voitures différentes", current:Math.min(getUniqueCount(),10), target:10, reward:1 },
    { id:"thirty_cars", title:"GARAGE PRINCIPAL", description:"Possède 30 voitures différentes", current:Math.min(getUniqueCount(),30), target:30, reward:2 },
    { id:"rare", title:"LOOK RARE", description:"Obtiens une voiture Rare ou mieux", current:Math.min(rareCount,1), target:1, reward:1 },
    { id:"epic", title:"ÉNERGIE ÉPIQUE", description:"Obtiens une voiture Épique ou mieux", current:Math.min(epicCount,1), target:1, reward:1 },
    { id:"top", title:"AU-DESSUS DU RESTE", description:"Obtiens une voiture Légendaire ou Mythique", current:Math.min(topCount,1), target:1, reward:1 },
    { id:"common_complete", title:"COMMUNES 100%", description:"Complète toutes les cartes Communes", current:getCollectedCountByRarity("Commune"), target:communes.length, reward:2 }
  ];
}

function claimMission(id) {
  const mission = getMissionDefinitions().find((item) => item.id === id);
  if (!mission || mission.current < mission.target || state.missionsClaimed.includes(id)) return;
  state.missionsClaimed.push(id);
  state.boosterCredits = Math.min(MAX_BOOSTER_STOCK, state.boosterCredits + mission.reward);
  if (state.boosterCredits >= MAX_BOOSTER_STOCK) state.nextBoosterAt = 0;
  saveState();
  render();
}

function carRegion(car) {
  if (car.origin === "Japon") return "JDM";
  if (car.origin === "États-Unis") return "US";
  return "EU";
}

function poolForBooster(boosterId) {
  let pool = [...CARS];
  const booster = BOOSTERS.find((item) => item.id === boosterId);
  if (booster && booster.country !== "Toutes") {
    pool = pool.filter((car) => car.country === booster.country);
  }
  if (boosterId === "all" && state.activeFilter !== "TOUT") pool = pool.filter((car) => carRegion(car) === state.activeFilter);
  return pool.length ? pool : CARS;
}

function weightedRandomCar(boosterId) {
  const pool = poolForBooster(boosterId);
  let rarity;
  const roll = Math.random() * 100;

  if (roll < 2) rarity = "Mythique";
  else if (roll < 8) rarity = "Légendaire";
  else if (roll < 22) rarity = "Épique";
  else if (roll < 50) rarity = "Rare";
  else rarity = "Commune";

  let candidates = pool.filter((car) => car.rarity === rarity);
  if (!candidates.length) candidates = pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function openBoosters() {
  if (revealMode) return;
  const selected = BOOSTERS[state.selectedBooster];
  const canOpen = isBoosterAvailable() && (openAmount === 1 || state.boosterCredits >= 5);
  if (!canOpen) return;

  revealMode = true;
  if (openAmount === 1) {
    if (state.boosterCredits > 0) state.boosterCredits--;
  } else {
    state.boosterCredits -= 5;
  }
  state.boosterCredits = Math.min(MAX_BOOSTER_STOCK, Math.max(0, state.boosterCredits));

  if (state.boosterCredits < MAX_BOOSTER_STOCK && state.nextBoosterAt === 0) {
    state.nextBoosterAt = Date.now() + BOOSTER_COOLDOWN;
  }

  const pack = [];
  const pityTarget = 10;
  for (let i = 0; i < openAmount; i++) {
    state.pity++;
    for (let j = 0; j < 3; j++) {
      let car = weightedRandomCar(selected.id);
      if (j === 2 && state.pity >= pityTarget) {
        const epics = poolForBooster(selected.id).filter((item) => ["Épique","Légendaire","Mythique"].includes(item.rarity));
        if (epics.length) car = epics[Math.floor(Math.random() * epics.length)];
        state.pity = 0;
      }
      const holo = Math.random() < 0.02;
      pack.push({ ...car, holo });
    }
  }

  pack.forEach((car) => {
    state.collection[car.id] = (state.collection[car.id] || 0) + 1;
    if (car.holo) state.holoCollection[car.id] = (state.holoCollection[car.id] || 0) + 1;
  });
  state.boostersOpened += openAmount;
  saveState();
  renderReveal(pack);
  revealMode = false;
}

function imageMarkup(car) {
  return `<div class="card-image">
    <img src="${car.image}" alt="${car.brand} ${car.model}" loading="lazy"
      onerror="this.classList.add('image-error');this.nextElementSibling.hidden=false">
    <div class="card-image-fallback" hidden>${car.brand.slice(0,1)}</div>
  </div>`;
}

function cardMarkup(car, collectionMode = false, locked = false) {
  const count = state.collection[car.id] || 0;
  const holoCount = state.holoCollection?.[car.id] || 0;
  const holo = Boolean(car.holo || holoCount > 0);
  const regionCode = car.country === "France" ? "FR" : car.country === "USA" ? "US" : car.country === "Japon" ? "JP" : car.country === "Allemagne" ? "DE" : "EU/IT";
  return `<button class="card-flip ${locked ? "locked-card" : ""} ${holo ? "holo-card" : ""}" type="button" data-card-id="${car.id}"
    style="--rarity:${RARITY_COLORS[car.rarity]}" aria-label="Voir ${car.brand} ${car.model}">
    <span class="card-inner">
      <span class="card-face card-front">
        ${imageMarkup(car)}
        <span class="card-front-info">
          <span class="rarity-badge">${car.rarity}</span>
          <span class="region-badge">${regionCode}</span>
          ${holo ? '<span class="holo-badge">HOLO</span>' : ""}
          <h3>${car.brand}</h3>
          <p>${car.model} · ×${count}</p>
        </span>
      </span>
      <span class="card-face card-back">
        <h3>${car.brand} ${car.model}</h3>
        <span class="back-stats">
          <div><span>Marque</span><strong>${car.brand}</strong></div>
          <div><span>Année</span><strong>${car.year}</strong></div>
          <div><span>Puissance</span><strong>${car.power} ch</strong></div>
          <div><span>0-100</span><strong>${car.acceleration}s</strong></div>
          <div><span>Vmax</span><strong>${car.topSpeed} km/h</strong></div>
          <div><span>Moteur</span><strong>${car.engine}</strong></div>
          <div><span>Rareté</span><strong>${car.rarity}</strong></div>
          <div><span>Possédée</span><strong>${count} fois</strong></div>
        </span>
        ${collectionMode ? "" : `<button class="detail-button" type="button" data-detail-id="${car.id}" aria-label="Voir le détail">!</button>`}
      </span>
    </span>
  </button>`;
}

function headerMarkup() {
  syncBoosterCredits();
  const timer = state.boosterCredits >= MAX_BOOSTER_STOCK
    ? "MAX"
    : `+1 dans ${formatCountdown(state.nextBoosterAt - Date.now())}`;
  const missionCount = getMissionDefinitions().filter((mission) =>
    mission.current >= mission.target && !state.missionsClaimed.includes(mission.id)).length;
  const identity = profileIdentity;
  return `<header class="app-header">
    <button class="wordmark" type="button" data-go-drops aria-label="Retour aux drops"><span>W</span><strong>WAX<br>GARAGE</strong></button>
    <div class="header-actions">
      <div class="booster-timer ${state.boosterCredits > 0 ? "ready" : ""}">
        <span>DROP · x${state.boosterCredits} / 10</span><strong>${timer}</strong>
      </div>
      ${identity ? `<div class="discord-user" title="${identity.username}">
        ${identity.avatarUrl ? `<img src="${identity.avatarUrl}" alt="${identity.username}">` : `<span>DIS</span>`}
      </div>` : ""}
      <button class="mission-button" type="button" data-go-missions aria-label="Missions">✓${missionCount ? `<b>${missionCount}</b>` : ""}</button>
    </div>
  </header>`;
}

function renderDrops() {
  const selected = BOOSTERS[state.selectedBooster];
  const unlocked = CARS.filter((car) => state.collection[car.id] > 0).length;
  const percent = Math.round((unlocked / CARS.length) * 100);
  const available = isBoosterAvailable();
  const pityRemain = 10 - (state.pity % 10);

  return `${headerMarkup()}
    <div class="drops-layout" style="--booster-accent:${selected.accent};--booster-gradient:${selected.gradient}">
      <section class="drop-stage">
        <div class="carousel-heading">
          <button type="button" class="carousel-arrow" data-carousel="-1" aria-label="Précédent">‹</button>
          <div><span>DÉPARTEMENT DROP</span><h1>${selected.name}</h1></div>
          <button type="button" class="carousel-arrow" data-carousel="1" aria-label="Suivant">›</button>
        </div>

        <div class="booster-carousel" aria-label="Sélection du booster">
          ${BOOSTERS.map((booster, index) => {
            const offset = index - state.selectedBooster;
            return `<button type="button" class="booster-side ${offset === 0 ? "active" : ""}"
              data-booster-index="${index}" style="--booster-accent:${booster.accent};--offset:${offset}"
              aria-label="${booster.name}">
              <span class="booster-art"><b>${booster.name.slice(0,2)}</b><small>${booster.category}</small></span>
            </button>`;
          }).join("")}
        </div>

        <div class="quick-filters">
          ${["TOUT","EU","JDM","US"].map((filter) => `<button type="button" class="${state.activeFilter === filter ? "active" : ""}" data-region="${filter}">${filter}</button>`).join("")}
        </div>

        <div class="pity-box">
          <div><span>ÇA CHAUFFE</span><strong>ÉPIQUE GARANTI DANS ${pityRemain}</strong></div>
          <div class="pity-track"><span style="width:${(state.pity % 10) * 10}%"></span></div>
        </div>

        <div class="open-controls">
          <div class="multiplier">
            <button type="button" class="${openAmount === 1 ? "active" : ""}" data-open-amount="1">×1</button>
            <button type="button" class="${openAmount === 5 ? "active" : ""}" data-open-amount="5" ${state.boosterCredits >= 5 ? "" : "disabled"}>×5</button>
          </div>
          <button class="open-button" type="button" id="open-booster" ${available && (openAmount === 1 || state.boosterCredits >= 5) ? "" : "disabled"}>
            <span>OUVRIR</span><small>${openAmount === 1 ? "3 cartes" : "15 cartes"}</small>
          </button>
        </div>
      </section>

      <aside class="drop-info">
        ${boosterInfoMarkup(selected, unlocked, percent)}
        <button class="mobile-info-button" type="button" id="mobile-info">INFOS & TAUX</button>
      </aside>
    </div>`;
}

function boosterInfoMarkup(selected, unlocked, percent) {
  const pool = poolForBooster(selected.id);
  const rarities = ["Commune","Rare","Épique","Légendaire","Mythique"];
  const rates = ["50","28","14","6","2"];
  return `<div class="info-panel">
    <span class="eyebrow">${selected.category}</span>
    <h2>${selected.name}</h2>
    <p>${selected.description}</p>
    <div class="collection-meter">
      <div><span>PROGRESSION</span><strong>${unlocked} / ${CARS.length} — ${percent}%</strong></div>
      <div class="meter-track"><span style="width:${percent}%"></span></div>
    </div>
    <h3>RARETÉS & TAUX</h3>
    <div class="rarity-table">
      ${rarities.map((rarity, i) => {
        const count = pool.filter((car) => car.rarity === rarity).length;
        return `<div><span class="rarity-dot" style="background:${RARITY_COLORS[rarity]}"></span><strong>${rarity}</strong><b>${rates[i]}%</b><small>${count} cartes</small></div>`;
      }).join("")}
    </div>
    <h3>PLUS RARES DU DROP</h3>
    <div class="rare-preview">
      ${pool.filter((car) => ["Légendaire","Mythique"].includes(car.rarity)).slice(0,3).map((car) => `
        <div><img src="${car.image}" alt="" onerror="this.hidden=true"><span>${car.brand}<br><small>${car.model}</small></span></div>`).join("") || `<p>Aucune carte rare ciblée.</p>`}
    </div>
  </div>`;
}

function renderCollection() {
  const filter = state.activeFilter === "TOUT" ? "Toutes" : state.activeFilter;
  const filters = ["Toutes","Commune","Rare","Épique","Légendaire","Mythique","EU","JDM","US"];
  let cars = CARS;
  if (["Commune","Rare","Épique","Légendaire","Mythique"].includes(filter)) cars = CARS.filter((car) => car.rarity === filter);
  if (["EU","JDM","US"].includes(filter)) cars = CARS.filter((car) => carRegion(car) === filter);
  return `${headerMarkup()}
    <section class="page-section">
      <div class="page-heading"><span>GARAGE PERSONNEL</span><h1>CLASSEUR</h1></div>
      <div class="collection-filters">
        ${filters.map((item) => `<button type="button" class="${filter === item ? "active" : ""}" data-collection-filter="${item}">${item}</button>`).join("")}
      </div>
      <div class="collection-grid">${cars.map((car) => cardMarkup(car, true, !state.collection[car.id])).join("")}</div>
    </section>`;
}

function missionMarkup() {
  return getMissionDefinitions().map((mission) => {
    const complete = mission.current >= mission.target;
    const claimed = state.missionsClaimed.includes(mission.id);
    const percent = Math.min(100, (mission.current / mission.target) * 100);
    return `<article class="mission-card ${claimed ? "claimed" : ""}">
      <div class="mission-card-header"><div><h3>${mission.title}</h3><p>${mission.description}</p></div><strong>+${mission.reward} DROP</strong></div>
      <div class="mission-progress"><span style="width:${percent}%"></span></div>
      <button type="button" data-claim="${mission.id}" ${complete && !claimed ? "" : "disabled"}>
        ${claimed ? "RÉCLAMÉ" : complete ? "RÉCLAMER" : `${mission.current} / ${mission.target}`}
      </button>
    </article>`;
  }).join("");
}

function renderMissions() {
  return `${headerMarkup()}
    <section class="page-section">
      <div class="page-heading"><span>OBJECTIFS</span><h1>MISSIONS</h1></div>
      <div class="missions-list">${missionMarkup()}</div>
    </section>`;
}

function renderProfile() {
  const totalCards = Object.entries(state.collection).filter(([id]) => id !== "__holo").reduce((sum, [, count]) => sum + Number(count || 0), 0);
  const identity = profileIdentity;
  return `${headerMarkup()}
    <section class="page-section profile-page">
      <div class="profile-card">
        <div class="profile-avatar">${identity?.avatarUrl ? `<img src="${identity.avatarUrl}" alt="${identity.username}">` : "W"}</div>
        <span>COLLECTEUR DISCORD</span><h1>${identity?.username || "PILOTE 01"}</h1>
        <p>${getUniqueCount()} modèles uniques · ${totalCards} cartes</p>
      </div>
      <div class="profile-stats">
        ${["Commune","Rare","Épique","Légendaire","Mythique"].map((rarity) => `<div><strong>${getCollectedCountByRarity(rarity)}</strong><span>${rarity}</span></div>`).join("")}
      </div>
      <button class="reset-button" type="button" id="reset-progress">RÉINITIALISER LA PROGRESSION</button>
      <button class="reset-button discord-logout" type="button" id="discord-logout">SE DÉCONNECTER</button>
    </section>`;
}

function renderReveal(pack) {
  revealMode = true;
  document.getElementById("app").innerHTML = `${headerMarkup()}
    <section class="reveal-section">
      <div class="page-heading"><span>PACK DÉVERROUILLÉ</span><h1>NOUVEAUTÉS</h1></div>
      <div class="reveal-grid">${pack.map((car) => cardMarkup(car)).join("")}</div>
      <button class="return-button" type="button" id="back-to-drops">REVENIR AUX DROPS</button>
    </section>`;
  bindEvents();
  revealMode = false;
}

function render() {
  const app = document.getElementById("app");
  document.querySelector(".bottom-nav")?.classList.remove("auth-hidden");
  if (activeTab === "drops") app.innerHTML = renderDrops();
  if (activeTab === "collection") app.innerHTML = renderCollection();
  if (activeTab === "missions") app.innerHTML = renderMissions();
  if (activeTab === "profile") app.innerHTML = renderProfile();
  updateNav();
  bindEvents();
  window.scrollTo({ top:0, behavior:"instant" });
}

function updateNav() {
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.tab === activeTab));
}

function openDetail(carId) {
  const car = CARS.find((item) => item.id === carId);
  if (!car) return;
  document.getElementById("modal-root").innerHTML = `<article class="detail-modal" style="--rarity:${RARITY_COLORS[car.rarity]}">
    <button class="modal-close" type="button" id="close-modal">←</button>
    <div class="detail-hero"><img src="${car.image}" alt="${car.brand} ${car.model}" onerror="this.style.display='none'"></div>
    <div class="detail-content">
      <span class="rarity-badge">${car.rarity}</span>
      <h1>${car.brand} ${car.model}</h1>
      <p class="detail-origin">${car.year} · ${car.origin} · ×${state.collection[car.id] || 0}</p>
      <div class="detail-grid">
        <div><span>PUISSANCE</span><strong>${car.power} ch</strong></div>
        <div><span>0–100</span><strong>${car.acceleration} s</strong></div>
        <div><span>VITESSE MAX.</span><strong>${car.topSpeed} km/h</strong></div>
        <div><span>MOTEUR</span><strong>${car.engine}</strong></div>
        <div><span>TRANSMISSION</span><strong>${car.drivetrain}</strong></div>
        <div><span>BOÎTE</span><strong>${car.gearbox}</strong></div>
      </div>
      <h2>HISTOIRE & ANECDOTES</h2>
      <p class="history-text"><strong>En bref :</strong> ${car.shortHistory || car.history}</p>
      <p class="history-text"><strong>À retenir :</strong> ${car.fullHistory || car.history}</p>
    </div>
  </article>`;
  document.getElementById("close-modal").onclick = closeModal;
}

function closeModal() { document.getElementById("modal-root").innerHTML = ""; }

function renderLogin() {
  document.querySelector(".bottom-nav")?.classList.add("auth-hidden");
  const configured = SUPABASE_CONFIGURED && supabaseClient;
  document.getElementById("app").innerHTML = `
    <section class="login-screen">
      <div class="login-glow"></div>
      <div class="login-logo"><span>W</span></div>
      <span class="login-eyebrow">COLLECTION AUTOMOBILE</span>
      <h1>WAX GARAGE</h1>
      <p>Connecte ton compte pour synchroniser ton garage, tes drops et tes missions sur tous tes appareils.</p>
      ${configured
        ? `<button class="discord-login-button" type="button" id="discord-login">Se connecter avec Discord</button>`
        : `<button class="discord-login-button" type="button" disabled>Configuration Supabase requise</button>
           <small class="login-config">Ajoute SUPABASE_URL et SUPABASE_ANON_KEY dans supabase-config.js.</small>`}
    </section>`;
  document.getElementById("discord-login")?.addEventListener("click", signInWithDiscord);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

function openCardZoom(carId) {
  const car = CARS.find((item) => item.id === carId);
  if (!car) return;
  const index = CARS.findIndex((item) => item.id === carId);
  const count = state.collection[car.id] || 0;
  const holoCount = state.holoCollection?.[car.id] || 0;
  const regionCode = car.country === "France" ? "FR" : car.country === "USA" ? "US" : car.country === "Japon" ? "JP" : car.country === "Allemagne" ? "DE" : "EU/IT";
  const modalRoot = document.getElementById("modal-root");
  modalRoot.innerHTML = `<article class="card-zoom-modal" style="--rarity:${RARITY_COLORS[car.rarity]}">
    <button class="zoom-close" type="button" id="close-card-zoom" aria-label="Fermer">×</button>
    <div class="zoom-stage">
      <button class="card-flip zoom-card ${holoCount > 0 ? "holo-card" : ""}" type="button" data-zoom-card="${car.id}" style="--rarity:${RARITY_COLORS[car.rarity]}" aria-label="${car.brand} ${car.model}">
        <span class="card-inner">
          <span class="card-face card-front">
            ${imageMarkup(car)}
            <span class="card-front-info">
              <span class="rarity-badge">${car.rarity}</span>
              <span class="region-badge">${regionCode}</span>
              ${holoCount > 0 ? '<span class="holo-badge">HOLO</span>' : ""}
              <h3>${car.brand}</h3>
              <p>${car.model} · ×${count}</p>
            </span>
          </span>
          <span class="card-face card-back">
            <h3>${car.brand} ${car.model}</h3>
            <span class="back-stats">
              <div><span>Marque</span><strong>${car.brand}</strong></div>
              <div><span>Année</span><strong>${car.year}</strong></div>
              <div><span>Puissance</span><strong>${car.power} ch</strong></div>
              <div><span>0-100</span><strong>${car.acceleration}s</strong></div>
              <div><span>Vmax</span><strong>${car.topSpeed} km/h</strong></div>
              <div><span>Moteur</span><strong>${car.engine}</strong></div>
              <div><span>Rareté</span><strong>${car.rarity}</strong></div>
              <div><span>Possédée</span><strong>${count} fois</strong></div>
            </span>
          </span>
        </span>
      </button>
    </div>
    <div class="zoom-actions">
      <span>${index + 1} / ${CARS.length}</span>
      <button type="button" id="zoom-flip">RETOURNER</button>
      <button type="button" class="zoom-detail" id="zoom-detail" aria-label="Informations détaillées">!</button>
    </div>
  </article>`;

  const close = () => closeModal();
  document.getElementById("close-card-zoom").onclick = close;
  modalRoot.querySelector(".card-zoom-modal").onclick = (event) => {
    if (event.target === event.currentTarget) close();
  };
  document.getElementById("zoom-flip").onclick = () => {
    document.querySelector("[data-zoom-card]")?.classList.toggle("flipped");
  };
  document.querySelector("[data-zoom-card]")?.addEventListener("click", (event) => {
    event.currentTarget.classList.toggle("flipped");
  });
  document.getElementById("zoom-detail").onclick = () => openDetail(car.id);

  if (window.matchMedia("(hover: hover)").matches) {
    const zoomCard = document.querySelector("[data-zoom-card]");
    zoomCard?.addEventListener("pointermove", (event) => {
      const rect = zoomCard.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      zoomCard.style.setProperty("--mx", `${x * 100}%`);
      zoomCard.style.setProperty("--my", `${y * 100}%`);
      zoomCard.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
      zoomCard.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
    });
    zoomCard?.addEventListener("pointerleave", () => {
      zoomCard.style.setProperty("--mx", "50%");
      zoomCard.style.setProperty("--my", "50%");
      zoomCard.style.setProperty("--rx", "0deg");
      zoomCard.style.setProperty("--ry", "0deg");
    });
  }
}

function bindEvents() {
  document.querySelectorAll(".nav-item").forEach((item) => item.onclick = () => { activeTab = item.dataset.tab; closeModal(); render(); });
  document.querySelectorAll("[data-go-drops]").forEach((item) => item.onclick = () => { activeTab = "drops"; render(); });
  document.querySelectorAll("[data-go-missions]").forEach((item) => item.onclick = () => { activeTab = "missions"; render(); });

  document.querySelectorAll("[data-carousel]").forEach((button) => button.onclick = () => {
    state.selectedBooster = (state.selectedBooster + Number(button.dataset.carousel) + BOOSTERS.length) % BOOSTERS.length;
    saveState(); render();
  });
  document.querySelectorAll("[data-booster-index]").forEach((button) => button.onclick = () => {
    state.selectedBooster = Number(button.dataset.boosterIndex); saveState(); render();
  });
  document.querySelectorAll("[data-region]").forEach((button) => button.onclick = () => {
    state.activeFilter = button.dataset.region; saveState(); render();
  });
  document.querySelectorAll("[data-open-amount]").forEach((button) => button.onclick = () => {
    if (button.disabled) return;
    openAmount = Number(button.dataset.openAmount); render();
  });
  const openButton = document.getElementById("open-booster");
  if (openButton) openButton.onclick = openBoosters;

  document.querySelectorAll("[data-collection-filter]").forEach((button) => button.onclick = () => {
    state.activeFilter = button.dataset.collectionFilter; saveState(); render();
  });
  document.querySelectorAll("[data-card-id]").forEach((card) => card.onclick = (event) => {
    if (event.target.closest("[data-detail-id]") || card.classList.contains("locked-card")) return;
    openCardZoom(card.dataset.cardId);
  });
  document.querySelectorAll("[data-detail-id]").forEach((button) => button.onclick = (event) => {
    event.stopPropagation(); openDetail(button.dataset.detailId);
  });
  document.querySelectorAll("[data-claim]").forEach((button) => button.onclick = () => claimMission(button.dataset.claim));

  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".card-flip").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        if (card.classList.contains("locked-card")) return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        card.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
        card.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "50%");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });

    document.querySelectorAll(".booster-side").forEach((booster) => {
      booster.addEventListener("pointermove", (event) => {
        const rect = booster.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        booster.style.setProperty("--bry", `${(x - 0.5) * 8}deg`);
        booster.style.setProperty("--brx", `${(0.5 - y) * 7}deg`);
      });
      booster.addEventListener("pointerleave", () => {
        booster.style.setProperty("--bry", "0deg");
        booster.style.setProperty("--brx", "0deg");
      });
    });
  }

  const back = document.getElementById("back-to-drops");
  if (back) back.onclick = () => { activeTab = "drops"; render(); };

  const mobileInfo = document.getElementById("mobile-info");
  if (mobileInfo) mobileInfo.onclick = () => {
    const selected = BOOSTERS[state.selectedBooster];
    document.getElementById("modal-root").innerHTML = `<article class="info-modal">${boosterInfoMarkup(selected, getUniqueCount(), Math.round((getUniqueCount()/CARS.length)*100))}<button class="modal-close info-close" type="button" id="close-info">×</button></article>`;
    document.getElementById("close-info").onclick = closeModal;
  };

  const reset = document.getElementById("reset-progress");
  if (reset) reset.onclick = () => {
    if (!window.confirm("Réinitialiser toute ta collection et tes missions ?")) return;
    state = structuredClone(defaultState); openAmount = 1; saveState(); closeModal(); render();
  };

  const logout = document.getElementById("discord-logout");
  if (logout) logout.onclick = signOutDiscord;
}

setInterval(() => {
  const added = syncBoosterCredits();
  if (added) {
    const timerBox = document.querySelector(".booster-timer");
    if (timerBox) {
      timerBox.classList.remove("booster-flash");
      void timerBox.offsetWidth;
      timerBox.classList.add("booster-flash");
      const stock = timerBox.querySelector("span");
      if (stock) stock.textContent = `DROP · x${state.boosterCredits} / 10`;
    }
  }
  if (activeTab !== "drops") return;
  const timer = document.querySelector(".booster-timer strong");
  const openButton = document.getElementById("open-booster");
  if (timer) {
    const stockLabel = document.querySelector(".booster-timer span");
    if (stockLabel) stockLabel.textContent = `DROP · x${state.boosterCredits} / 10`;
    timer.textContent = state.boosterCredits >= MAX_BOOSTER_STOCK
      ? "MAX"
      : `+1 dans ${formatCountdown(state.nextBoosterAt - Date.now())}`;
    timer.parentElement.classList.toggle("ready", state.boosterCredits > 0);
  }
  if (openButton) openButton.disabled = !(isBoosterAvailable() && (openAmount === 1 || state.boosterCredits >= 5));
}, 1000);

window.addEventListener("cars-images-ready", () => {
  if (activeTab === "drops" || activeTab === "collection" || revealMode) render();
});

async function bootstrapAuthentication() {
  if (!supabaseClient && SUPABASE_CONFIGURED) {
    try {
      const module = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
      supabaseClient = module.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      window.supabase = module;
    } catch (error) {
      console.error("Chargement Supabase impossible.", error);
    }
  }

  if (!supabaseClient) {
    renderLogin();
    return;
  }

  const { data } = await supabaseClient.auth.getSession();
  if (data?.session?.user) {
    await loadCloudSave(data.session.user);
  } else {
    renderLogin();
  }

  supabaseClient.auth.onAuthStateChange(async (event, session) => {
    if ((event === "SIGNED_IN" || event === "TOKEN_REFRESHED") && session?.user) {
      await loadCloudSave(session.user);
    }
    if (event === "SIGNED_OUT") {
      cloudUser = null;
      cloudSaveReady = false;
      profileIdentity = null;
      renderLogin();
    }
  });
}

bootstrapAuthentication();
