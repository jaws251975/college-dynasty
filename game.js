
/* =========================================
   COLLEGE DYNASTY: ULTIMATE TEAM
   Main Game Engine
========================================= */

const TEAMS = [
  { name: "Alabama", color: "#9E1B32", secondary: "#FFFFFF" },
  { name: "Auburn", color: "#0C2340", secondary: "#E87722" },
  { name: "Arkansas", color: "#9D2235", secondary: "#FFFFFF" },
  { name: "Florida", color: "#0021A5", secondary: "#FA4616" },
  { name: "Georgia", color: "#BA0C2F", secondary: "#FFFFFF" },
  { name: "Kentucky", color: "#0033A0", secondary: "#FFFFFF" },
  { name: "LSU", color: "#461D7C", secondary: "#FDD023" },
  { name: "Mississippi State", color: "#660000", secondary: "#FFFFFF" },
  { name: "Missouri", color: "#000000", secondary: "#F1B82D" },
  { name: "Oklahoma", color: "#841617", secondary: "#FFFFFF" },
  { name: "Ole Miss", color: "#CE1126", secondary: "#FFFFFF" },
  { name: "South Carolina", color: "#73000A", secondary: "#FFFFFF" },
  { name: "Tennessee", color: "#FF8200", secondary: "#FFFFFF" },
  { name: "Texas", color: "#BF5700", secondary: "#FFFFFF" },
  { name: "Texas A&M", color: "#500000", secondary: "#FFFFFF" },
  { name: "Vanderbilt", color: "#000000", secondary: "#BDAA7D" }
];

const PACKS = [
  { name: "Starter Pack", cost: 0, cards: 5, odds: [75, 20, 4, 1], starter: true },
  { name: "Bronze Pack", cost: 100, cards: 5, odds: [65, 25, 8, 2] },
  { name: "Silver Pack", cost: 250, cards: 5, odds: [50, 32, 14, 4] },
  { name: "Gold Pack", cost: 500, cards: 5, odds: [35, 35, 22, 8] },
  { name: "SEC Pack", cost: 750, cards: 4, odds: [25, 35, 28, 12] },
  { name: "Elite Pack", cost: 1000, cards: 4, odds: [15, 30, 35, 20] },
  { name: "All-Star Pack", cost: 1500, cards: 3, odds: [10, 25, 40, 25] },
  { name: "Championship Pack", cost: 2000, cards: 3, odds: [5, 20, 40, 35] },
  { name: "Diamond Pack", cost: 3000, cards: 2, odds: [2, 13, 40, 45] },
  { name: "Dynasty Pack", cost: 5000, cards: 2, odds: [0, 10, 35, 55] }
];

const RARITIES = ["Base", "Rare", "Elite", "Legendary"];

const RARITY_COLORS = {
  Base: "#aeb4bd",
  Rare: "#42a5f5",
  Elite: "#b36bff",
  Legendary: "#ffd45c"
};

const RARITY_BONUS = {
  Base: 0,
  Rare: 3,
  Elite: 6,
  Legendary: 9
};

let game = null;
let pendingCards = [];
let revealIndex = 0;
let currentPack = null;
let selectedTeam = null;

const PLAYER_DATABASE =
  typeof PLAYERS !== "undefined" ? PLAYERS : [];


// =========================================
// SAVE SYSTEM
// =========================================

function saveGame() {
  if (!game) return;

  localStorage.setItem(
    "collegeDynastySave",
    JSON.stringify(game)
  );
}

function loadGame() {
  try {
    const saved = localStorage.getItem("collegeDynastySave");

    if (!saved) return null;

    const data = JSON.parse(saved);

    if (!data || !data.college) return null;

    if (!Array.isArray(data.collection)) data.collection = [];
    if (!Array.isArray(data.roster)) data.roster = [];

    if (typeof data.tokens !== "number") data.tokens = 1250;

    if (typeof data.openedStarter !== "boolean") {
      data.openedStarter = false;
    }

    if (typeof data.wins !== "number") data.wins = 0;
    if (typeof data.losses !== "number") data.losses = 0;
    if (typeof data.season !== "number") data.season = 1;

    return data;
  } catch (error) {
    console.error("Could not load save:", error);
    return null;
  }
}


// =========================================
// PLAYER AND TEAM HELPERS
// =========================================

function getTeam(name) {
  return TEAMS.find(team => team.name === name) || {
    name: name || "SEC",
    color: "#555555",
    secondary: "#FFFFFF"
  };
}

function getPlayerPool() {
  return PLAYER_DATABASE.filter(player =>
    TEAMS.some(team => team.name === player.team)
  );
}

function randomPlayer() {
  const pool = getPlayerPool();

  if (!pool.length) {
    alert("No players were found. Check that players.js loads before game.js.");
    return null;
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

function makeCard(player, rarity) {
  const team = getTeam(player.team);

  const autograph = Math.random() < 0.025;

  const overall = Math.min(
    99,
    Number(player.rating || 75) + RARITY_BONUS[rarity]
  );

  return {
    id: "card_" + Date.now() + "_" + Math.random().toString(36).slice(2, 9),
    name: player.name,
    position: player.position,
    team: player.team,
    overall,
    rarity,
    autograph,
    color: team.color,
    secondary: team.secondary
  };
}

function rollRarity(odds) {
  const roll = Math.random() * 100;
  let total = 0;

  for (let i = 0; i < odds.length; i++) {
    total += odds[i];

    if (roll < total) {
      return RARITIES[i];
    }
  }

  return "Base";
}


// =========================================
// START GAME
// =========================================

function renderTeams() {
  const grid = document.getElementById("teamGrid");
  if (!grid) return;

  grid.innerHTML = "";

  TEAMS.forEach(team => {
    const button = document.createElement("button");

    button.className = "team-choice";
    button.style.setProperty("--team", team.color);

    button.innerHTML = `
      <span class="team-color"></span>
      <strong>${team.name}</strong>
      <span class="team-select-label">SELECT TEAM</span>
    `;

    button.onclick = () => {
      selectedTeam = team.name;

      document.querySelectorAll(".team-choice").forEach(item => {
        item.classList.remove("selected");
      });

      button.classList.add("selected");

      const startButton = document.getElementById("startButton");
      if (startButton) startButton.disabled = false;
    };

    grid.appendChild(button);
  });
}

function startGame() {
  if (!selectedTeam) {
    alert("Choose your college first!");
    return;
  }

  game = {
    college: selectedTeam,
    tokens: 1250,
    wins: 0,
    losses: 0,
    season: 1,
    collection: [],
    roster: [],
    openedStarter: false
  };

  saveGame();

  const setup = document.getElementById("setupScreen");
  const screen = document.getElementById("gameScreen");

setScreenVisible(setup, false);
setScreenVisible(screen, true);

  updateHeader();
  showHome();
  showPage("home");
}


function continueGame() {
  game = loadGame();

  if (!game) {
    showSetup();
    return;
  }

  setScreenVisible(
    document.getElementById("setupScreen"),
    false
  );

  setScreenVisible(
    document.getElementById("gameScreen"),
    true
  );

  updateHeader();
  showHome();
  showPage("home");
}



function setScreenVisible(element, visible) {
  if (!element) return;

  element.classList.toggle("hidden", !visible);
  element.style.display = visible ? "block" : "none";
}

function showSetup() {
  setScreenVisible(
    document.getElementById("setupScreen"),
    true
  );

  setScreenVisible(
    document.getElementById("gameScreen"),
    false
  );
}



// =========================================
// HEADER AND HOME
// =========================================

function updateHeader() {
  if (!game) return;

  const tokens = document.getElementById("tokens");
  if (tokens) tokens.textContent = game.tokens.toLocaleString();

  const team = getTeam(game.college);

  document.documentElement.style.setProperty(
    "--team",
    team.color
  );
}


function showHome() {
  if (!game) return;

  const home = document.getElementById("homePage");
  if (!home) return;

  home.innerHTML = `
    <div class="team-hero" style="--team:${getTeam(game.college).color}">
      <div class="hero-content">
        <p class="eyebrow">COLLEGE DYNASTY · ULTIMATE TEAM</p>
        <h1>${game.college}</h1>
        <p>BUILD YOUR ROSTER. BUILD YOUR LEGACY.</p>

        <div class="hero-stats">
          <div><strong>${getTeamOverall()}</strong><span>TEAM OVR</span></div>
          <div><strong>${game.wins}-${game.losses}</strong><span>RECORD</span></div>
          <div><strong>${game.collection.length}</strong><span>CARDS</span></div>
        </div>
      </div>
    </div>

    <div class="home-grid">
      <div class="feature-card" onclick="showPage('packs')">
        <span class="feature-label">COLLECT</span>
        <h2>PACK STORE</h2>
        <p>Discover your next superstar.</p>
      </div>

      <div class="feature-card" onclick="showPage('collection')">
        <span class="feature-label">YOUR CARDS</span>
        <h2>MY BINDER</h2>
        <p>View, manage, and sell cards.</p>
      </div>

      <div class="feature-card" onclick="showPage('roster')">
        <span class="feature-label">YOUR TEAM</span>
        <h2>MY ROSTER</h2>
        <p>Build your ultimate lineup.</p>
      </div>

      <div class="feature-card" onclick="launchFootballGame()">
        <span class="feature-label">ON THE FIELD</span>
        <h2>PLAY FOOTBALL</h2>
        <p>Take your team onto the field.</p>
      </div>
    </div>
  `;
}


// =========================================
// ANIMATED FOOTBALL GAME
// =========================================

function launchFootballGame() {
  let modal = document.getElementById("footballGame");

  if (!modal) {
    modal = document.createElement("div");
    modal.id = "footballGame";
    document.body.appendChild(modal);
  }

  const team = getTeam(game.college);

  modal.innerHTML = `
    <div class="football-game-panel">
      <div class="football-game-header">
        <div>
          <p>COLLEGE DYNASTY</p>
          <h2>${game.college} OFFENSE</h2>
        </div>
        <button onclick="closeFootballGame()">CLOSE</button>
      </div>

      <div class="football-scoreboard">
        <span>${game.college}</span>
        <strong id="gameScore">0 - 0</strong>
        <span>OPPONENT</span>
      </div>

      <div class="football-field" id="footballField">
        <div class="field-yard yard-20">20</div>
        <div class="field-yard yard-40">40</div>
        <div class="field-yard yard-60">60</div>
        <div class="field-yard yard-80">80</div>

        <div class="endzone">END ZONE</div>
        <div class="field-lines"></div>

        <div class="football-player qb" id="qb">
          <span class="stick-head"></span>
          <span class="stick-body"></span>
          <span class="stick-arm left"></span>
          <span class="stick-arm right"></span>
          <span class="stick-leg left"></span>
          <span class="stick-leg right"></span>
          <span class="player-label">QB</span>
        </div>

        <div class="football-player receiver" id="receiver">
          <span class="stick-head"></span>
          <span class="stick-body"></span>
          <span class="stick-arm left"></span>
          <span class="stick-arm right"></span>
          <span class="stick-leg left"></span>
          <span class="stick-leg right"></span>
          <span class="player-label">WR</span>
        </div>

        <div class="football-player runner" id="runner">
          <span class="stick-head"></span>
          <span class="stick-body"></span>
          <span class="stick-arm left"></span>
          <span class="stick-arm right"></span>
          <span class="stick-leg left"></span>
          <span class="stick-leg right"></span>
          <span class="player-label">RB</span>
        </div>

        <div class="football-player defender defender-one">
          <span class="stick-head"></span>
          <span class="stick-body"></span>
          <span class="stick-arm left"></span>
          <span class="stick-arm right"></span>
          <span class="stick-leg left"></span>
          <span class="stick-leg right"></span>
          <span class="player-label">DEF</span>
        </div>

        <div class="football-player defender defender-two">
          <span class="stick-head"></span>
          <span class="stick-body"></span>
          <span class="stick-arm left"></span>
          <span class="stick-arm right"></span>
          <span class="stick-leg left"></span>
          <span class="stick-leg right"></span>
          <span class="player-label">DEF</span>
        </div>

        <div class="football-ball" id="footballBall">●</div>
      </div>

      <div class="play-controls">
        <h3 id="playMessage">CHOOSE YOUR PLAY</h3>
        <button onclick="runFootballPlay('pass')">PASS PLAY</button>
        <button onclick="runFootballPlay('run')">RUN PLAY</button>
      </div>
    </div>
  `;

  modal.style.display = "flex";
}

function closeFootballGame() {
  const modal = document.getElementById("footballGame");
  if (modal) modal.style.display = "none";
}

let playRunning = false;

function runFootballPlay(type) {
  if (playRunning) return;

  playRunning = true;

  const qb = document.getElementById("qb");
  const receiver = document.getElementById("receiver");
  const runner = document.getElementById("runner");
  const ball = document.getElementById("footballBall");
  const message = document.getElementById("playMessage");

  if (!qb || !receiver || !runner || !ball) {
    playRunning = false;
    return;
  }

  const team = getTeam(game.college);

  message.textContent = type === "pass"
    ? "QUARTERBACK DROPS BACK!"
    : "HANDOFF! RUNNING BACK TAKES OFF!";

  document.querySelectorAll(".football-player:not(.defender)").forEach(p => {
    p.style.setProperty("--uniform", team.color);
    p.style.setProperty("--uniform-secondary", team.secondary);
  });

  ball.style.display = "block";

  if (type === "pass") {
    qb.classList.add("throwing");
    receiver.classList.add("running-route");

    setTimeout(() => {
      ball.classList.add("pass-ball");
      message.textContent = "THE QUARTERBACK THROWS!";
    }, 400);

    setTimeout(() => {
      receiver.classList.add("catching");
      message.textContent = "CAUGHT! RECEIVER MOVES DOWNFIELD!";
    }, 1200);

    setTimeout(() => {
      message.textContent = "PLAY COMPLETE!";
      ball.classList.remove("pass-ball");
      qb.classList.remove("throwing");
      receiver.classList.remove("running-route", "catching");
      finishFootballPlay();
    }, 2300);

  } else {
    runner.classList.add("running-route");
    qb.classList.add("handing-off");

    setTimeout(() => {
      ball.classList.add("run-ball");
      message.textContent = "RUNNING BACK BREAKS THROUGH!";
    }, 500);

    setTimeout(() => {
      message.textContent = "RUN COMPLETE!";
      ball.classList.remove("run-ball");
      runner.classList.remove("running-route");
      qb.classList.remove("handing-off");
      finishFootballPlay();
    }, 2000);
  }
}

function finishFootballPlay() {
  playRunning = false;
}

function getTeamOverall() {
  if (!game || !game.roster.length) return 0;

  const total = game.roster.reduce(
    (sum, card) => sum + card.overall,
    0
  );

  return Math.round(total / game.roster.length);
}


// =========================================
// PAGE NAVIGATION
// =========================================

function showPage(page) {
  if (!game) return;

  const pages = [
    "home",
    "packs",
    "collection",
    "roster",
    "rankings",
    "season"
  ];

pages.forEach(name => {
  const element = document.getElementById(name + "Page");

  if (element) {
    const active = name === page;

    element.classList.toggle("hidden", !active);
    element.style.display = active ? "block" : "none";
  }
});

  document.querySelectorAll(".nav-tab").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  if (page === "home") showHome();
  if (page === "packs") renderPacks();
  if (page === "collection") renderBinder();
  if (page === "roster") renderRoster();
  if (page === "rankings") renderRankings();
  if (page === "season") renderSeason();
}


// =========================================
// PACK STORE
// =========================================

function renderPacks() {
  const grid = document.getElementById("packGrid");
  if (!grid) return;

  grid.innerHTML = "";

  PACKS.forEach((pack, index) => {
    const locked = pack.starter && game.openedStarter;

    const oddsText = `
      Base ${pack.odds[0]}% /
      Rare ${pack.odds[1]}% /
      Elite ${pack.odds[2]}% /
      Legendary ${pack.odds[3]}%
    `;

    const card = document.createElement("div");
    card.className = "pack-card";

    card.innerHTML = `
      <div class="pack-art pack-${index}">
        <div class="pack-logo">CD</div>
        <div class="pack-name">${pack.name}</div>
      </div>

      <h3>${pack.name}</h3>
      <p>${pack.cards} PLAYER CARDS</p>
      <p class="pack-odds">${oddsText}</p>

      <button
        class="pack-buy"
        ${locked ? "disabled" : ""}
        onclick="openPack(${index})"
      >
        ${locked ? "ALREADY OPENED" :
          pack.cost === 0 ? "CLAIM FREE PACK" :
          pack.cost.toLocaleString() + " TOKENS"}
      </button>
    `;

    grid.appendChild(card);
  });
}

function openPack(index) {
  if (!game) return;

  const pack = PACKS[index];
  if (!pack) return;

  if (pack.starter && game.openedStarter) {
    alert("You can only claim one free Starter Pack per save!");
    return;
  }

  if (game.tokens < pack.cost) {
    alert("You need more tokens for this pack!");
    return;
  }

  const pool = getPlayerPool();

  if (!pool.length) {
    alert("Your player database is empty. Check players.js.");
    return;
  }

  if (pack.starter) {
    game.openedStarter = true;
  }

  game.tokens -= pack.cost;

  pendingCards = [];

  for (let i = 0; i < pack.cards; i++) {
    const player = randomPlayer();

    if (!player) continue;

    const rarity = rollRarity(pack.odds);
    pendingCards.push(makeCard(player, rarity));
  }

  currentPack = pack;
  revealIndex = 0;

  saveGame();
  updateHeader();

  showPackIntro();
}


// =========================================
// PACK OPENING ANIMATION
// =========================================

function showPackIntro() {
  const overlay = document.getElementById("openingOverlay");
  const content = document.getElementById("openingContent");

  if (!overlay || !content) return;
overlay.classList.remove("hidden");
  overlay.style.display = "flex";

  content.innerHTML = `
    <div class="opening-title">
      <p>COLLEGE DYNASTY PRESENTS</p>
      <h2>${currentPack.name}</h2>
      <p>YOUR NEXT SUPERSTAR IS INSIDE</p>
    </div>

    <div class="booster-wrapper" id="boosterWrapper">
      <div class="booster">
        <div class="booster-top"></div>
        <div class="booster-body">
          <div class="booster-brand">COLLEGE</div>
          <div class="booster-main">DYNASTY</div>
          <div class="booster-sub">ULTIMATE TEAM</div>
          <div class="booster-seal">OFFICIAL PLAYER PACK</div>
        </div>
        <div class="booster-bottom"></div>
      </div>
    </div>

    <button class="reveal-button" onclick="revealPack()">
      RIP OPEN PACK
    </button>
  `;
}

function revealPack() {
  const wrapper = document.getElementById("boosterWrapper");
  const button = document.querySelector(".reveal-button");

  if (!wrapper || wrapper.classList.contains("ripping")) return;

  wrapper.classList.add("ripping");

  if (button) button.disabled = true;

  setTimeout(() => {
    showNextCard();
  }, 1200);
}

function showNextCard() {
  const content = document.getElementById("openingContent");
  if (!content) return;

  if (revealIndex >= pendingCards.length) {
    finishPack();
    return;
  }

  const card = pendingCards[revealIndex];
  const isSpecial = card.rarity !== "Base" || card.autograph;

  content.innerHTML = `
    <div class="reveal-heading">
      <p>CARD ${revealIndex + 1} OF ${pendingCards.length}</p>
      <h2>${card.autograph ? "AUTOGRAPH INSERT!" : card.rarity + " PLAYER!"}</h2>
    </div>

    <div class="revealed-card ${isSpecial ? "special-reveal" : ""}">
      ${createCardHTML(card)}
    </div>

    <button class="reveal-button" onclick="nextCard()">
      ${revealIndex === pendingCards.length - 1 ? "FINISH PACK" : "NEXT CARD"}
    </button>
  `;

  if (isSpecial) launchConfetti();
}

function nextCard() {
  const card = pendingCards[revealIndex];

  if (!card) return;

  game.collection.push(card);

  // Automatically add cards to the roster until 11 slots are filled.
  if (game.roster.length < 11) {
    game.roster.push(card);
  }

  revealIndex++;

  saveGame();
  updateHeader();

  showNextCard();
}

function finishPack() {
  const content = document.getElementById("openingContent");
  if (!content) return;

  content.innerHTML = `
    <div class="pack-complete">
      <div class="complete-symbol">CD</div>
      <h2>PACK COMPLETE</h2>
      <p>${pendingCards.length} NEW CARDS ADDED TO YOUR BINDER</p>
      <button class="reveal-button" onclick="closeOpening()">
        CONTINUE
      </button>
    </div>
  `;

  launchConfetti();
}

function closeOpening() {
  const overlay = document.getElementById("openingOverlay");

 if (overlay) {
  overlay.style.display = "none";
  overlay.classList.add("hidden");
}

  pendingCards = [];
  currentPack = null;

  saveGame();
  updateHeader();
  renderPacks();
  renderBinder();
  renderRoster();
  showHome();
}


// =========================================
// CONFETTI
// =========================================

function launchConfetti() {
  const overlay = document.getElementById("openingOverlay");
  if (!overlay) return;

  const colors = ["#ffd45c", "#ffffff", "#a875e8", "#42a5f5"];

  for (let i = 0; i < 55; i++) {
    const piece = document.createElement("div");

    piece.className = "confetti-piece";
    piece.style.position = "absolute";
    piece.style.left = Math.random() * 100 + "%";
    piece.style.top = "-15px";
    piece.style.width = "8px";
    piece.style.height = "12px";
    piece.style.background = colors[
      Math.floor(Math.random() * colors.length)
    ];
    piece.style.zIndex = "9999";
    piece.style.pointerEvents = "none";
    piece.style.animation = `confettiFall ${1.5 + Math.random() * 2}s linear forwards`;

    overlay.appendChild(piece);

    setTimeout(() => piece.remove(), 4000);
  }
}


// =========================================
// STICKMAN PLAYER ART
// =========================================

function getPlayerPose(position) {
  const poses = {
    QB: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 36 L25 20 M50 36 L75 12 M50 62 L30 91 M50 62 L72 88"/>
      <path d="M69 8 L82 13 L76 22 L65 17 Z" fill="#8b572a"/>
    `,
    WR: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 35 L25 10 M50 35 L75 9 M50 62 L25 91 M50 62 L75 91"/>
      <path d="M72 3 L84 7 L78 17 L67 12 Z" fill="#8b572a"/>
    `,
    RB: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L48 60 M48 35 L24 49 M48 35 L75 23 M48 60 L20 82 M48 60 L78 85"/>
      <path d="M68 18 L82 21 L75 32 L64 27 Z" fill="#8b572a"/>
    `,
    LB: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 36 L22 25 M50 36 L78 25 M50 62 L27 90 M50 62 L73 90"/>
    `,
    DL: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 61 M50 36 L22 48 M50 36 L80 46 M50 61 L25 88 M50 61 L78 83"/>
    `,
    CB: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 36 L23 18 M50 36 L78 20 M50 62 L24 91 M50 62 L77 90"/>
    `,
    DB: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 36 L25 22 M50 36 L76 22 M50 62 L26 90 M50 62 L74 90"/>
    `,
    S: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 36 L22 20 M50 36 L78 20 M50 62 L25 91 M50 62 L75 91"/>
    `,
    K: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 36 L25 30 M50 36 L75 30 M50 62 L28 91 M50 62 L73 91"/>
    `,
    P: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 36 L24 30 M50 36 L77 14 M50 62 L28 91 M50 62 L73 91"/>
    `,
    OL: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 36 L19 40 M50 36 L81 40 M50 62 L25 91 M50 62 L75 91"/>
    `,
    TE: `
      <circle cx="50" cy="17" r="9"/>
      <path d="M50 26 L50 62 M50 36 L23 15 M50 36 L78 18 M50 62 L25 91 M50 62 L75 91"/>
    `
  };

  return poses[position] || poses.WR;
}

function createPlayerArt(card) {
  const pose = getPlayerPose(card.position);

  return `
    <svg class="stickman-art" viewBox="0 0 100 105" role="img" aria-label="${card.position} football player">
      <g fill="none" stroke="${card.color}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
        ${pose}
      </g>
      <path d="M37 29 L63 29 L63 49 L37 49 Z" fill="${card.color}" stroke="${card.secondary}" stroke-width="2"/>
      <path d="M35 49 L65 49 L61 60 L39 60 Z" fill="${card.secondary}" opacity=".9"/>
      <path d="M38 28 L62 28" stroke="${card.secondary}" stroke-width="2"/>
    </svg>
  `;
}


// =========================================
// CARD DESIGN
// =========================================

function createCardHTML(card) {
  const glow = RARITY_COLORS[card.rarity] || RARITY_COLORS.Base;

  return `
    <div class="player-card rarity-${card.rarity.toLowerCase()} ${card.autograph ? "autograph-card" : ""}"
      style="
        --card-color:${card.color};
        --team-secondary:${card.secondary || "#ffffff"};
        --rarity-color:${glow};
        --rarity-glow:${glow}88;
      ">

      <div class="card-shine"></div>
      <div class="card-holo"></div>

      <div class="card-inner">
        <div class="card-rating">${card.overall}</div>
        <div class="card-position">${card.position}</div>

        <div class="card-player-art">
          ${createPlayerArt(card)}
        </div>

        <div class="card-player-name">${card.name}</div>
        <div class="card-college">${card.team.toUpperCase()}</div>

        <div class="card-rarity">
          ${card.rarity.toUpperCase()}
        </div>

        ${card.autograph ? `
          <div class="autograph-box">
            <span class="autograph-scribble">〰〰〰〰</span>
            <span class="autograph-label">FACSIMILE AUTOGRAPH</span>
          </div>
        ` : ""}
      </div>
    </div>
  `;
}


// =========================================
// BINDER
// =========================================

function renderBinder() {
  const grid = document.getElementById("binderGrid");
  if (!grid) return;

  const count = document.getElementById("collectionCount");
  if (count) count.textContent = game.collection.length;

  const filter = document.getElementById("binderFilter");
  const filterValue = filter ? filter.value : "All";

  let cards = [...game.collection];

  if (filterValue !== "All") {
    cards = cards.filter(card => card.rarity === filterValue);
  }

  grid.innerHTML = "";

  if (!cards.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h2>NO CARDS FOUND</h2>
        <p>Open packs to build your collection.</p>
      </div>
    `;
    return;
  }

  cards.forEach(card => {
    const isInRoster = game.roster.some(item => item.id === card.id);
    const saleValue = getSaleValue(card);

    const wrapper = document.createElement("div");
    wrapper.className = "binder-card";

    wrapper.innerHTML = `
      ${createCardHTML(card)}

      <div class="binder-card-info">
        <p>${card.rarity} ${card.autograph ? "AUTOGRAPH" : "CARD"}</p>
        <strong>${saleValue} TOKENS</strong>

        <button
          class="binder-action"
          onclick="addToRoster('${card.id}')"
          ${isInRoster ? "disabled" : ""}
        >
          ${isInRoster ? "IN ROSTER" : "ADD TO ROSTER"}
        </button>

        <button
          class="sell-button"
          onclick="sellCard('${card.id}')"
          ${isInRoster ? "disabled" : ""}
        >
          ${isInRoster ? "REMOVE FROM ROSTER TO SELL" : "SELL FOR " + saleValue}
        </button>
      </div>
    `;

    grid.appendChild(wrapper);
  });
}

function getSaleValue(card) {
  const baseValues = {
    Base: 10,
    Rare: 40,
    Elite: 90,
    Legendary: 200
  };

  const base = baseValues[card.rarity] || 10;

  // Overall rating increases the sale price.
  const ratingBonus = Math.max(
    0,
    Math.floor((card.overall - 70) * 1.5)
  );

  const autographBonus = card.autograph ? 1.5 : 1;

  return Math.round((base + ratingBonus) * autographBonus);
}

function sellCard(id) {
  const index = game.collection.findIndex(card => card.id === id);

  if (index === -1) return;

  const card = game.collection[index];

  const isInRoster = game.roster.some(item => item.id === id);

  if (isInRoster) {
    alert("Remove this card from your roster before selling it.");
    return;
  }

  const value = getSaleValue(card);

  const confirmed = confirm(
    `SELL ${card.name}?\n\n` +
    `${card.rarity} ${card.position}\n` +
    `Overall: ${card.overall}\n\n` +
    `You will receive ${value} tokens.`
  );

  if (!confirmed) return;

  game.collection.splice(index, 1);
  game.tokens += value;

  saveGame();
  updateHeader();
  renderBinder();
  showHome();
}

function addToRoster(id) {
  const card = game.collection.find(item => item.id === id);

  if (!card) return;

  if (game.roster.some(item => item.id === id)) {
    alert("This card is already in your roster.");
    return;
  }

  if (game.roster.length >= 11) {
    alert("Your roster is full! Remove a player first.");
    return;
  }

  game.roster.push(card);

  saveGame();
  renderBinder();
  renderRoster();
  showHome();
}


// =========================================
// ROSTER
// =========================================

function renderRoster() {
  const container = document.getElementById("rosterContent");
  if (!container) return;

  container.innerHTML = `
    <div class="roster-header">
      <h2>${game.college} ROSTER</h2>
      <p>${game.roster.length}/11 PLAYER SLOTS</p>
      <h3>TEAM OVERALL: ${getTeamOverall()}</h3>
    </div>

    <div class="roster-grid" id="rosterGrid"></div>
  `;

  const grid = document.getElementById("rosterGrid");

  if (!game.roster.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h2>YOUR ROSTER IS EMPTY</h2>
        <p>Open packs or add cards from your binder.</p>
      </div>
    `;
    return;
  }

  game.roster.forEach(card => {
    const wrapper = document.createElement("div");
    wrapper.className = "roster-player";

    wrapper.innerHTML = `
      ${createCardHTML(card)}
      <div class="roster-player-info">
        <strong>${card.name}</strong>
        <p>${card.position} • ${card.overall} OVR</p>
        <button class="remove-roster-button"
          onclick="removeFromRoster('${card.id}')">
          REMOVE
        </button>
      </div>
    `;

    grid.appendChild(wrapper);
  });
}

function removeFromRoster(id) {
  game.roster = game.roster.filter(card => card.id !== id);

  saveGame();
  renderRoster();
  renderBinder();
  showHome();
}


// =========================================
// RANKINGS
// =========================================

function renderRankings() {
  const page = document.getElementById("rankingsPage");
  if (!page) return;

  const teams = TEAMS.map(team => ({
    ...team,
    overall: team.name === game.college ? getTeamOverall() : 0
  }));

  page.innerHTML = `
    <h2>SEC DYNASTY RANKINGS</h2>
    <p>Build your roster to improve your team's overall rating.</p>

    <div class="ranking-list">
      ${teams.map((team, index) => `
        <div class="ranking-row">
          <span>${index + 1}</span>
          <strong>${team.name}</strong>
          <span>${team.name === game.college ? team.overall : "—"}</span>
        </div>
      `).join("")}
    </div>
  `;
}


// =========================================
// DYNASTY / SEASON
// =========================================

function renderSeason() {
  const page = document.getElementById("seasonPage");
  if (!page) return;

  page.innerHTML = `
    <div class="season-panel">
      <p class="eyebrow">COLLEGE DYNASTY</p>
      <h2>SEASON ${game.season}</h2>

      <div class="season-record">
        <div>
          <strong>${game.wins}</strong>
          <span>WINS</span>
        </div>
        <div>
          <strong>${game.losses}</strong>
          <span>LOSSES</span>
        </div>
      </div>

      <p>Team: ${game.college}</p>
      <p>Team Overall: ${getTeamOverall()}</p>

      <p class="coming-soon">
        SEASON MATCHES AND PLAYOFFS ARE COMING IN A FUTURE UPDATE.
      </p>
    </div>
  `;
}


// =========================================
// INITIALIZATION
// =========================================


document.addEventListener("DOMContentLoaded", () => {
  try {
    renderTeams();

    const startButton = document.getElementById("startButton");

    if (startButton) {
      startButton.disabled = true;
      startButton.addEventListener("click", startGame);
    }

    const filter = document.getElementById("binderFilter");

    if (filter) {
      filter.addEventListener("change", renderBinder);
    }

    document.querySelectorAll(".nav-tab").forEach(button => {
      button.addEventListener("click", () => {
        showPage(button.dataset.page);
      });
    });

    const savedGame = loadGame();

    if (savedGame) {
      game = savedGame;

      setScreenVisible(
        document.getElementById("setupScreen"),
        false
      );

      setScreenVisible(
        document.getElementById("gameScreen"),
        true
      );

      updateHeader();
      showPage("home");
    } else {
      showSetup();
    }

  } catch (error) {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div style="position:fixed;bottom:10px;left:10px;right:10px;background:#500;color:white;padding:15px;z-index:99999;">
        GAME ERROR: ${error.message}
      </div>`
    );

    console.error("College Dynasty error:", error);
  }
});

