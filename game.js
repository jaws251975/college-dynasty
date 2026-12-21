
"use strict";

// ========================================
// COLLEGE DYNASTY - MAIN GAME
// players.js is intentionally not modified.
// ========================================

const TEAMS = [
  {name:"Alabama",color:"#9e1b32",secondary:"#ffffff"},
  {name:"Arkansas",color:"#9d2235",secondary:"#ffffff"},
  {name:"Auburn",color:"#0c2340",secondary:"#dd550c"},
  {name:"Florida",color:"#0021a5",secondary:"#fa4616"},
  {name:"Georgia",color:"#ba0c2f",secondary:"#ffffff"},
  {name:"Kentucky",color:"#0033a0",secondary:"#ffffff"},
  {name:"LSU",color:"#461d7c",secondary:"#fdd023"},
  {name:"Mississippi State",color:"#660000",secondary:"#ffffff"},
  {name:"Missouri",color:"#000000",secondary:"#f1b82d"},
  {name:"Oklahoma",color:"#841617",secondary:"#ffffff"},
  {name:"Ole Miss",color:"#14213d",secondary:"#ce1126"},
  {name:"South Carolina",color:"#73000a",secondary:"#000000"},
  {name:"Tennessee",color:"#ff8200",secondary:"#ffffff"},
  {name:"Texas",color:"#bf5700",secondary:"#ffffff"},
  {name:"Texas A&M",color:"#500000",secondary:"#ffffff"},
  {name:"Vanderbilt",color:"#866d4b",secondary:"#000000"}
];

const RARITY_COLORS = {
  Base:"#b9b9b9",
  Rare:"#65a9ff",
  Elite:"#bd7cff",
  Legendary:"#f4cf64"
};

const RARITY_BONUS = {
  Base:0,Rare:3,Elite:6,Legendary:9
};

const PACKS = [
  {name:"Starter",cost:0,cards:5,odds:[75,20,4,1],starter:true,color:"#bfc2c7"},
  {name:"Bronze",cost:100,cards:5,odds:[65,25,8,2],color:"#bd8051"},
  {name:"Silver",cost:250,cards:5,odds:[50,32,14,4],color:"#c5cbd2"},
  {name:"Gold",cost:500,cards:5,odds:[35,35,22,8],color:"#e2bd5e"},
  {name:"SEC",cost:750,cards:4,odds:[25,35,28,12],color:"#d8bd79"},
  {name:"Elite",cost:1000,cards:4,odds:[15,30,35,20],color:"#bd7cff"},
  {name:"All-Star",cost:1500,cards:3,odds:[10,25,40,25],color:"#72baff"},
  {name:"Championship",cost:2000,cards:3,odds:[5,20,40,35],color:"#e2bd5e"},
  {name:"Diamond",cost:3000,cards:2,odds:[2,13,40,45],color:"#91e8ff"},
  {name:"Dynasty",cost:5000,cards:2,odds:[0,10,35,55],color:"#e7d18d"}
];

const BOWL_GAMES = [
  "Gasparilla Bowl",
  "Birmingham Bowl",
  "Liberty Bowl",
  "Music City Bowl",
  "Gator Bowl",
  "Texas Bowl",
  "Citrus Bowl",
  "Outback Bowl",
  "Peach Bowl",
  "Orange Bowl",
  "Sugar Bowl",
  "Cotton Bowl",
  "Fiesta Bowl",
  "Rose Bowl"
];

const NONCONFERENCE = [
  "Coastal State","Western Tech","Central University",
  "Northern Plains","Pacific College","Eastern State",
  "Mountain University","Lakeside Tech","Capital College",
  "Southern University","Desert State","Metro University"
];

let game = null;
let selectedTeam = null;
let currentPack = null;
let pendingCards = [];
let revealIndex = 0;

// ========================================
// SAVE SYSTEM
// ========================================

function newGame(college) {
  return {
    version:2,
    college,
    tokens:500,
    openedStarter:false,
    collection:[],
    roster:[],
    season:1,
    wins:0,
    losses:0,
    schedule:[],
    standings:{},
    trophies:[],
    history:[],
    seasonComplete:false,
    postseason:null
  };
}

function saveGame() {
  if (!game) return;
  localStorage.setItem("collegeDynastySave",JSON.stringify(game));
}

function loadGame() {
  try {
    const data = JSON.parse(localStorage.getItem("collegeDynastySave"));
    if (!data || !data.college) return null;

    data.collection ||= [];
    data.roster ||= [];
    data.trophies ||= [];
    data.history ||= [];
    data.schedule ||= [];
    data.standings ||= {};
    data.season ||= 1;
    data.tokens ??= 500;
    data.openedStarter ??= false;

    return data;
  } catch {
    return null;
  }
}

function updateHeader() {
  document.getElementById("tokens").textContent =
    game.tokens.toLocaleString();

  document.getElementById("teamHeading").textContent =
    game.college.toUpperCase();

  document.getElementById("teamSubtitle").textContent =
    `Season ${game.season} · Build your legacy`;

  document.getElementById("teamOvr").textContent = getTeamOverall();
  document.getElementById("record").textContent =
    `${game.wins}-${game.losses}`;

  document.querySelector(".team-hero").style.setProperty(
    "--team",getTeam(game.college).color
  );
}

function getTeam(name) {
  return TEAMS.find(t=>t.name===name) || TEAMS[0];
}

function getTeamOverall() {
  if (!game.roster.length) return 70;
  return Math.round(
    game.roster.reduce((sum,c)=>sum+c.overall,0)/game.roster.length
  );
}

// ========================================
// SETUP
// ========================================

function renderTeams() {
  const grid = document.getElementById("teamGrid");
  grid.innerHTML = "";

  TEAMS.forEach(team=>{
    const button = document.createElement("button");
    button.className = "team-option";
    button.style.setProperty("--team",team.color);
    button.innerHTML = `${team.name}<small>SEC PROGRAM</small>`;

    button.onclick = ()=>{
      selectedTeam = team.name;
      document.querySelectorAll(".team-option").forEach(el=>
        el.classList.remove("selected")
      );
      button.classList.add("selected");
      document.getElementById("startButton").disabled = false;
    };

    grid.appendChild(button);
  });
}

function startGame() {
  if (!selectedTeam) return;
  game = newGame(selectedTeam);
  generateSeason();
  saveGame();

  document.getElementById("setupScreen").classList.add("hidden");
  document.getElementById("gameScreen").classList.remove("hidden");

  updateHeader();
  showPage("home");
}

// ========================================
// NAVIGATION
// ========================================

function showPage(page) {
  if (!game) return;

  document.querySelectorAll(".page").forEach(el=>
    el.classList.add("hidden")
  );

  const target = document.getElementById(page+"Page");
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".nav-tab").forEach(button=>
    button.classList.toggle("active",button.dataset.page===page)
  );

  if (page==="home") renderHome();
  if (page==="packs") renderPacks();
  if (page==="collection") renderBinder();
  if (page==="roster") renderRoster();
  if (page==="rankings") renderRankings();
  if (page==="season") renderSeason();
  if (page==="trophies") renderTrophies();
}

function renderHome() {
  updateHeader();
}

// ========================================
// PLAYER DATABASE
// ========================================

function getPlayerPool() {
  if (typeof PLAYERS==="undefined" || !Array.isArray(PLAYERS)) {
    return [];
  }
  return PLAYERS.filter(p=>p && p.name && p.position && p.team);
}

function randomPlayer() {
  const pool = getPlayerPool();
  if (!pool.length) return null;
  return pool[Math.floor(Math.random()*pool.length)];
}

function randomRarity(odds) {
  const roll = Math.random()*100;
  if (roll < odds[0]) return "Base";
  if (roll < odds[0]+odds[1]) return "Rare";
  if (roll < odds[0]+odds[1]+odds[2]) return "Elite";
  return "Legendary";
}

function teamColors(player) {
  const found = TEAMS.find(t=>
    player.team.toLowerCase().includes(t.name.toLowerCase()) ||
    t.name.toLowerCase().includes(player.team.toLowerCase())
  );
  return found || TEAMS[0];
}

function makeCard(player,rarity) {
  const colors = teamColors(player);
  const bonus = RARITY_BONUS[rarity] || 0;
  const baseRating = Number(player.rating)||70;

  return {
    id:crypto.randomUUID(),
    name:player.name,
    position:player.position,
    team:player.team,
    overall:Math.min(99,baseRating+bonus),
    rarity,
    color:colors.color,
    secondary:colors.secondary,
    autograph:Math.random()<0.04
  };
}

// ========================================
// PACK STORE
// ========================================

function renderPacks() {
  const grid = document.getElementById("packGrid");
  grid.innerHTML = "";

  PACKS.forEach((pack,index)=>{
    const locked = pack.starter && game.openedStarter;

    const card = document.createElement("div");
    card.className = "pack-card";
    card.style.setProperty("--pack-color",pack.color);

    card.innerHTML = `
      <div class="pack-art">DYNASTY</div>
      <h3>${pack.name} PACK</h3>
      <p>${pack.cards} PLAYER CARDS</p>
      <p>Base ${pack.odds[0]}% · Rare ${pack.odds[1]}%</p>
      <p>Elite ${pack.odds[2]}% · Legendary ${pack.odds[3]}%</p>
      <button class="pack-buy" ${locked?"disabled":""}>
        ${locked?"ALREADY CLAIMED":
          pack.cost===0?"CLAIM FREE PACK":pack.cost.toLocaleString()+" TOKENS"}
      </button>
    `;

    card.querySelector("button").onclick=()=>openPack(index);
    grid.appendChild(card);
  });
}

function openPack(index) {
  const pack = PACKS[index];
  if (!pack) return;

  if (pack.starter && game.openedStarter) {
    alert("You can only claim one Starter Pack per save.");
    return;
  }

  if (game.tokens<pack.cost) {
    alert("Not enough tokens.");
    return;
  }

  if (!getPlayerPool().length) {
    alert("Could not find players in players.js.");
    return;
  }

  if (pack.starter) game.openedStarter=true;
  game.tokens-=pack.cost;

  currentPack=pack;
  pendingCards=[];

  for (let i=0;i<pack.cards;i++) {
    const player=randomPlayer();
    pendingCards.push(makeCard(player,randomRarity(pack.odds)));
  }

  revealIndex=0;
  saveGame();
  updateHeader();
  showPackIntro();
}

function showPackIntro() {
  const overlay=document.getElementById("openingOverlay");
  const content=document.getElementById("openingContent");

  overlay.classList.remove("hidden");
  content.innerHTML=`
    <p class="eyebrow">COLLEGE DYNASTY PRESENTS</p>
    <h2>${currentPack.name.toUpperCase()} PACK</h2>
    <div class="booster" id="booster">
      <span>DYNASTY</span>
    </div>
    <button class="reveal-button" onclick="revealPack()">RIP OPEN PACK</button>
  `;
}

function revealPack() {
  const booster=document.getElementById("booster");
  if (!booster || booster.classList.contains("ripping")) return;

  booster.classList.add("ripping");
  document.querySelector(".reveal-button").disabled=true;

  setTimeout(showNextCard,850);
}

function showNextCard() {
  if (revealIndex>=pendingCards.length) {
    finishPack();
    return;
  }

  const card=pendingCards[revealIndex];
  const special=card.rarity!=="Base" || card.autograph;

  document.getElementById("openingContent").innerHTML=`
    <p class="eyebrow">CARD ${revealIndex+1} OF ${pendingCards.length}</p>
    <h2>${card.autograph?"AUTOGRAPH INSERT!":card.rarity.toUpperCase()+" PLAYER!"}</h2>
    <div class="revealed-card">${createCardHTML(card)}</div>
    <button class="reveal-button" onclick="nextCard()">
      ${revealIndex===pendingCards.length-1?"FINISH PACK":"NEXT CARD"}
    </button>
  `;

  if (special) launchConfetti();
}

function nextCard() {
  const card=pendingCards[revealIndex];
  if (!card) return;

  game.collection.push(card);

  if (game.roster.length<11) game.roster.push(card);

  revealIndex++;
  saveGame();
  showNextCard();
}

function finishPack() {
  document.getElementById("openingContent").innerHTML=`
    <h1>PACK COMPLETE</h1>
    <p>${pendingCards.length} CARDS ADDED TO YOUR BINDER</p>
    <button class="reveal-button" onclick="closeOpening()">CONTINUE</button>
  `;
  launchConfetti();
}

function closeOpening() {
  document.getElementById("openingOverlay").classList.add("hidden");
  pendingCards=[];
  currentPack=null;
  saveGame();
  updateHeader();
  showPage("packs");
}

// ========================================
// CONFETTI
// ========================================

function launchConfetti() {
  const overlay=document.getElementById("openingOverlay");
  const colors=["#ffd45c","#fff","#a875e8","#42a5f5"];

  for (let i=0;i<65;i++) {
    const piece=document.createElement("div");
    piece.style.cssText=`
      position:absolute;left:${Math.random()*100}%;
      top:-15px;width:8px;height:12px;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      z-index:9999;pointer-events:none;
      animation:confettiFall ${1.5+Math.random()*2}s linear forwards;
    `;
    overlay.appendChild(piece);
    setTimeout(()=>piece.remove(),4000);
  }
}

// ========================================
// PLAYER CARD ART
// ========================================

function getPose(position) {
  const poses={
    QB:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L24 20 M50 35 L75 10 M50 60 L25 95 M50 60 L75 90"/><ellipse cx="83" cy="9" rx="7" ry="3" transform="rotate(-30 83 9)" fill="#9b612e"/>`,
    WR:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L20 8 M50 35 L78 8 M50 60 L22 94 M50 60 L78 92"/><ellipse cx="86" cy="5" rx="7" ry="3" fill="#9b612e"/>`,
    RB:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L45 60 M48 35 L20 50 M48 35 L75 22 M45 60 L15 83 M45 60 L78 95"/><ellipse cx="68" cy="24" rx="8" ry="4" fill="#9b612e"/>`,
    LB:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L15 45 M50 35 L85 45 M50 60 L20 90 M50 60 L80 90"/>`,
    DL:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L12 55 M50 35 L88 55 M50 60 L18 90 M50 60 L82 90"/>`,
    CB:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L15 10 M50 35 L85 10 M50 60 L18 90 M50 60 L82 90"/>`,
    DB:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L15 20 M50 35 L85 20 M50 60 L20 90 M50 60 L80 90"/>`,
    S:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L15 15 M50 35 L85 15 M50 60 L20 90 M50 60 L80 90"/>`,
    K:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L20 30 M50 35 L75 30 M50 60 L20 90 M50 60 L80 80"/>`,
    P:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L20 25 M50 35 L80 8 M50 60 L20 90 M50 60 L80 90"/>`,
    OL:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L10 40 M50 35 L90 40 M50 60 L20 90 M50 60 L80 90"/>`,
    TE:`<circle cx="50" cy="15" r="9"/><path d="M50 25 L50 60 M50 35 L20 10 M50 35 L80 10 M50 60 L20 90 M50 60 L80 90"/>`
  };
  return poses[position] || poses.WR;
}

function createCardHTML(card) {
  const rarityColor=RARITY_COLORS[card.rarity]||"#aaa";
  const pose=getPose(card.position);

  return `
    <div class="player-card rarity-${card.rarity}"
      style="--card-color:${card.color};
      --rarity-color:${rarityColor}">
      <div class="card-inner">
        <div class="card-rating">${card.overall}</div>
        <div class="card-position">${card.position}</div>
        <div class="card-player-art">
          <svg class="stickman-art" viewBox="0 0 100 110"
            role="img" aria-label="${card.position} player">
            <g stroke="${card.secondary}" stroke-width="9"
              stroke-linecap="round" stroke-linejoin="round"
              fill="none">${pose}</g>
            <path d="M36 27 L64 27 L64 52 L36 52 Z"
              fill="${card.color}" stroke="${card.secondary}" stroke-width="2"/>
            <path d="M37 52 L63 52 L60 63 L40 63 Z"
              fill="${card.secondary}"/>
            <path d="M39 29 L61 29" stroke="white" stroke-width="2"/>
          </svg>
        </div>
        <div class="card-player-name">${escapeHTML(card.name)}</div>
        <div class="card-college">${escapeHTML(card.team).toUpperCase()}</div>
        <div class="card-rarity">${card.rarity.toUpperCase()}</div>
        ${card.autograph?`
          <div class="autograph-box">
            <span class="autograph-scribble">〰〰〰〰</span>
            <span class="autograph-label">FACSIMILE AUTOGRAPH</span>
          </div>`:""}
      </div>
    </div>
  `;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",
    '"':"&quot;","'":"&#39;"
  })[c]);
}

// ========================================
// BINDER AND SELLING
// ========================================

function getSaleValue(card) {
  const values={Base:10,Rare:40,Elite:90,Legendary:200};
  const ratingBonus=Math.max(0,Math.floor((card.overall-70)*1.5));
  return Math.round(((values[card.rarity]||10)+ratingBonus)*
    (card.autograph?1.5:1));
}

function renderBinder() {
  const grid=document.getElementById("binderGrid");
  const filter=document.getElementById("binderFilter").value;
  const cards=game.collection.filter(c=>filter==="all"||c.rarity===filter);

  document.getElementById("collectionCount").textContent=
    `${game.collection.length} CARDS`;

  grid.innerHTML="";

  if (!cards.length) {
    grid.innerHTML='<div class="empty-state">NO CARDS FOUND. OPEN A PACK!</div>';
    return;
  }

  cards.forEach(card=>{
    const inRoster=game.roster.some(c=>c.id===card.id);
    const wrapper=document.createElement("div");
    wrapper.className="binder-card";

    wrapper.innerHTML=`
      ${createCardHTML(card)}
      <div class="binder-card-info">
        <p>${card.rarity} ${card.autograph?"AUTOGRAPH":"CARD"}</p>
        <strong>${getSaleValue(card)} TOKENS</strong>
        <button class="binder-action" ${inRoster?"disabled":""}>
          ${inRoster?"IN ROSTER":"ADD TO ROSTER"}
        </button>
        <button class="sell-button" ${inRoster?"disabled":""}>
          SELL FOR ${getSaleValue(card)}
        </button>
      </div>
    `;

    wrapper.querySelector(".binder-action").onclick=()=>addToRoster(card.id);
    wrapper.querySelector(".sell-button").onclick=()=>sellCard(card.id);
    grid.appendChild(wrapper);
  });
}

function addToRoster(id) {
  const card=game.collection.find(c=>c.id===id);
  if (!card || game.roster.some(c=>c.id===id)) return;

  if (game.roster.length>=11) {
    alert("Your roster is full. Remove a player first.");
    return;
  }

  game.roster.push(card);
  saveGame();
  renderBinder();
  renderRoster();
}

function sellCard(id) {
  const index=game.collection.findIndex(c=>c.id===id);
  if (index<0) return;

  if (game.roster.some(c=>c.id===id)) {
    alert("Remove this player from your roster before selling.");
    return;
  }

  const card=game.collection[index];
  const value=getSaleValue(card);

  if (!confirm(`Sell ${card.name} for ${value} tokens?`)) return;

  game.collection.splice(index,1);
  game.tokens+=value;

  saveGame();
  updateHeader();
  renderBinder();
}

function renderRoster() {
  const container=document.getElementById("rosterContent");
  container.innerHTML=`
    <div class="panel">
      <h2>${game.college.toUpperCase()} ROSTER</h2>
      <p>${game.roster.length}/11 PLAYERS</p>
      <h3>TEAM OVERALL: ${getTeamOverall()}</h3>
    </div>
    <div class="roster-grid"></div>
  `;

  const grid=container.querySelector(".roster-grid");

  if (!game.roster.length) {
    grid.innerHTML='<div class="empty-state">YOUR ROSTER IS EMPTY.</div>';
    return;
  }

  game.roster.forEach(card=>{
    const wrapper=document.createElement("div");
    wrapper.className="roster-player";
    wrapper.innerHTML=`
      ${createCardHTML(card)}
      <div class="roster-player-info">
        <strong>${escapeHTML(card.name)}</strong>
        <p>${card.position} · ${card.overall} OVR</p>
        <button class="remove-roster-button">REMOVE</button>
      </div>
    `;

    wrapper.querySelector("button").onclick=()=>{
      game.roster=game.roster.filter(c=>c.id!==card.id);
      saveGame();
      renderRoster();
      renderBinder();
    };

    grid.appendChild(wrapper);
  });
}

// ========================================
// SEASON SCHEDULE GENERATION
// ========================================

function shuffle(array) {
  const copy=[...array];
  for (let i=copy.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

function generateSeason() {
  game.wins=0;
  game.losses=0;
  game.seasonComplete=false;
  game.postseason=null;

  game.standings={};

  TEAMS.forEach(team=>{
    game.standings[team.name]={wins:0,losses:0,pointsFor:0,pointsAgainst:0};
  });

  const opponents=shuffle(TEAMS.filter(t=>t.name!==game.college));
  const conference=opponents.slice(0,8);
  const nonconference=shuffle(NONCONFERENCE).slice(0,4);

  const allGames=[
    ...conference.map(t=>({opponent:t.name,conference:true})),
    ...nonconference.map(t=>({opponent:t,conference:false}))
  ];

  game.schedule=shuffle(allGames).map((g,index)=>({
    week:index+1,
    opponent:g.opponent,
    conference:g.conference,
    home:Math.random()<0.5,
    played:false,
    result:null
  }));

  saveGame();
}

// ========================================
// SIMULATING A GAME
// ========================================

function simulateScore(overall) {
  const rating=Math.max(50,Math.min(99,overall));
  const base=14+(rating-50)*0.55;
  return Math.max(0,Math.round(base+(Math.random()*24-12)));
}

function simulateWeek() {
  if (game.seasonComplete) {
    alert("The regular season is finished.");
    return;
  }

  const match=game.schedule.find(g=>!g.played);
  if (!match) {
    finishRegularSeason();
    return;
  }

  const userOverall=getTeamOverall();
  const opponentRating=68+Math.floor(Math.random()*24);

  const userScore=simulateScore(userOverall);
  const opponentScore=simulateScore(opponentRating);

  const won=userScore>opponentScore;
  if (userScore===opponentScore) {
    // Football games cannot end tied in this simplified season simulator.
    if (Math.random()<0.5) userScore++;
  }

  const finalWon=userScore>opponentScore;

  match.played=true;
  match.result={
    userScore,
    opponentScore,
    won:finalWon
  };

  if (finalWon) game.wins++;
  else game.losses++;

  if (game.standings[game.college]) {
    const standing=game.standings[game.college];
    if (finalWon) standing.wins++;
    else standing.losses++;
    standing.pointsFor+=userScore;
    standing.pointsAgainst+=opponentScore;
  }

  saveGame();
  updateHeader();
  renderSeason();

  alert(
    `${game.college} ${userScore} - ${opponentScore} ${match.opponent}\n`+
    (finalWon?"YOU WON!":"YOU LOST.")
  );

  if (game.schedule.every(g=>g.played)) finishRegularSeason();
}

// ========================================
// RANKINGS
// ========================================

function getRankedTeams() {
  return TEAMS.map(team=>{
    const record=game.standings[team.name]||{wins:0,losses:0};
    return {
      ...team,
      wins:record.wins,
      losses:record.losses,
      overall:team.name===game.college?getTeamOverall():70
    };
  }).sort((a,b)=>
    b.wins-a.wins ||
    b.overall-a.overall ||
    a.losses-b.losses
  );
}

function renderRankings() {
  const container=document.getElementById("rankingsContent");
  const ranked=getRankedTeams();

  container.innerHTML=ranked.map((team,index)=>`
    <div class="ranking-row">
      <span>#${index+1}</span>
      <strong>${team.name}</strong>
      <span>${team.wins}-${team.losses}</span>
    </div>
  `).join("");

  const rank=ranked.findIndex(t=>t.name===game.college)+1;
  document.getElementById("rank").textContent=rank;
}

// ========================================
// CONFERENCE CHAMPIONSHIP
// ========================================

function finishRegularSeason() {
  if (game.seasonComplete) return;

  game.seasonComplete=true;

  const conferenceWins=game.schedule.filter(g=>
    g.conference && g.result && g.result.won
  ).length;

  const conferenceLosses=game.schedule.filter(g=>
    g.conference && g.result && !g.result.won
  ).length;

  game.conferenceRecord={wins:conferenceWins,losses:conferenceLosses};

  saveGame();
  renderSeason();
}

// ========================================
// POSTSEASON
// ========================================

function startPostseason() {
  if (!game.seasonComplete) {
    alert("Finish your regular season first.");
    return;
  }

  if (game.postseason) {
    alert("Your postseason has already started.");
    return;
  }

  const ranked=getRankedTeams();
  const top12=ranked.slice(0,12);
  const eligible=ranked.filter(t=>t.wins>=6);

  const champCandidates=ranked.filter(t=>
    t.name!==game.college
  );

  const userInCFP=top12.some(t=>t.name===game.college);

  game.postseason={
    cfp:top12.map((t,index)=>({
      team:t.name,
      seed:index+1,
      eliminated:false,
      wins:0
    })),
    userInCFP,
    bowls:eligible
      .filter(t=>!top12.some(c=>c.name===t.name))
      .map((t,index)=>({
        team:t.name,
        bowl:BOWL_GAMES[index%BOWL_GAMES.length],
        played:false,
        won:null
      })),
    userBowl:null,
    round:0,
    champion:null
  };

  const userBowl=game.postseason.bowls.find(b=>b.team===game.college);
  if (userBowl) game.postseason.userBowl=userBowl;

  saveGame();
  renderSeason();
}

// ========================================
// CFP ROUND SIMULATION
// ========================================

function playCFPRound() {
  const post=game.postseason;
  if (!post || !post.userInCFP) {
    alert("Your team did not qualify for the CFP.");
    return;
  }

  if (post.champion) return;

  const active=post.cfp.filter(t=>!t.eliminated);

  if (active.length<=1) {
    post.champion=active[0]?.team||null;
    if (post.champion===game.college) {
      awardTrophy("National Championship","CFP National Champion");
    }
    saveGame();
    renderSeason();
    return;
  }

  const user=active.find(t=>t.team===game.college);
  if (!user) {
    alert("Your team has been eliminated.");
    return;
  }

  const opponent=active.find(t=>t.team!==game.college);
  if (!opponent) return;

  const userScore=simulateScore(getTeamOverall());
  const opponentScore=simulateScore(75+Math.floor(Math.random()*20));
  const won=userScore>=opponentScore;

  user.wins++;
  if (!won) user.eliminated=true;

  post.round++;

  if (won) {
    const roundNames=["First Round Win","Quarterfinal Win","Semifinal Win"];
    awardTrophy(roundNames[Math.min(post.round-1,2)],
      `${game.college} defeated ${opponent.team} ${userScore}-${opponentScore}`);
  }

  if (active.length<=2 && won) {
    post.champion=game.college;
    awardTrophy("National Championship","CFP National Champion");
  }

  saveGame();
  renderSeason();

  alert(`${game.college} ${userScore} - ${opponentScore} ${opponent.team}\n`+
    (won?"CFP WIN!":"ELIMINATED."));
}

// ========================================
// BOWL GAME
// ========================================

function playBowlGame() {
  const bowl=game.postseason?.userBowl;
  if (!bowl || bowl.played) return;

  const userScore=simulateScore(getTeamOverall());
  const opponentScore=simulateScore(72+Math.floor(Math.random()*20));
  const won=userScore>=opponentScore;

  bowl.played=true;
  bowl.won=won;

  awardTrophy(
    won?"Bowl Game Victory":"Bowl Appearance",
    `${bowl.bowl}: ${userScore}-${opponentScore}`
  );

  saveGame();
  renderSeason();

  alert(`${bowl.bowl}\n${game.college} ${userScore} - ${opponentScore}\n`+
    (won?"BOWL CHAMPIONS!":"FINAL SCORE"));
}

// ========================================
// TROPHY ROOM
// ========================================

function awardTrophy(name,details="") {
  const exists=game.trophies.some(t=>
    t.season===game.season && t.name===name && t.details===details
  );

  if (exists) return;

  game.trophies.push({
    id:crypto.randomUUID(),
    name,
    details,
    season:game.season,
    date:new Date().toISOString()
  });

  saveGame();
}

function renderTrophies() {
  const container=document.getElementById("trophyContent");

  if (!game.trophies.length) {
    container.innerHTML=`
      <div class="empty-state">
        <h2>YOUR TROPHY CASE IS EMPTY</h2>
        <p>Win championships, playoff games, and bowls to build your legacy.</p>
      </div>
    `;
    return;
  }

  container.innerHTML=`
    <div class="panel">
      <h2>${game.trophies.length} CAREER ACHIEVEMENTS</h2>
      <p>Every trophy is saved across seasons.</p>
    </div>
    <div class="trophy-case">
      ${[...game.trophies].reverse().map(t=>`
        <div class="trophy">
          <div class="trophy-icon">🏆</div>
          <h3>${escapeHTML(t.name)}</h3>
          <p>SEASON ${t.season}</p>
          <p>${escapeHTML(t.details)}</p>
        </div>
      `).join("")}
    </div>
  `;
}

// ========================================
// SEASON SCREEN
// ========================================

function renderSeason() {
  const container=document.getElementById("seasonContent");
  const next=game.schedule.find(g=>!g.played);

  const scheduleHTML=game.schedule.map(g=>`
    <div class="schedule-row">
      <span>W${g.week}</span>
      <span>${g.home?"vs":"@"} ${escapeHTML(g.opponent)}</span>
      <strong>${g.played?
        `${g.result.userScore}-${g.result.opponentScore}`:
        "UPCOMING"}</strong>
    </div>
  `).join("");

  let postseasonHTML="";

  if (game.seasonComplete && !game.postseason) {
    postseasonHTML=`
      <div class="panel">
        <h2>REGULAR SEASON COMPLETE</h2>
        <p>Your record: ${game.wins}-${game.losses}</p>
        <button class="season-button" onclick="startPostseason()">
          SELECT POSTSEASON
        </button>
      </div>
    `;
  }

  if (game.postseason) {
    const post=game.postseason;
    const bowl=post.userBowl;

    postseasonHTML=`
      <div class="panel">
        <h2>COLLEGE FOOTBALL PLAYOFF</h2>
        <p>${post.userInCFP?"YOU QUALIFIED FOR THE CFP":"Your team did not qualify for the CFP."}</p>
        ${post.userInCFP?`
          <button class="season-button" onclick="playCFPRound()"
            ${post.champion?"disabled":""}>
            PLAY NEXT CFP GAME
          </button>`:""}
        ${post.champion?`<h3>CHAMPION: ${post.champion}</h3>`:""}
      </div>
      <div class="panel">
        <h2>BOWL SEASON</h2>
        ${bowl?`
          <p>${escapeHTML(bowl.bowl)}</p>
          <p>${bowl.played?(bowl.won?"BOWL WIN":"BOWL LOSS"):"BOWL INVITATION"}</p>
          <button class="season-button" onclick="playBowlGame()"
            ${bowl.played?"disabled":""}>PLAY BOWL GAME</button>
        `:"<p>Your team did not receive a bowl invitation.</p>"}
      </div>
    `;
  }

  container.innerHTML=`
    <div class="panel">
      <p class="eyebrow">SEASON ${game.season}</p>
      <h2>${game.college.toUpperCase()}</h2>
      <div class="stats-row">
        <div class="stat-box"><span>WINS</span><strong>${game.wins}</strong></div>
        <div class="stat-box"><span>LOSSES</span><strong>${game.losses}</strong></div>
        <div class="stat-box"><span>TEAM OVR</span><strong>${getTeamOverall()}</strong></div>
      </div>
      ${next?`
        <h3>NEXT GAME · WEEK ${next.week}</h3>
        <p>${next.home?"HOME VS":"AWAY AT"} ${escapeHTML(next.opponent)}</p>
        <button class="season-button" onclick="simulateWeek()">SIMULATE NEXT GAME</button>
      `:`
        <p>Regular season complete.</p>
      `}
    </div>
    <div class="panel">
      <h2>REGULAR SEASON SCHEDULE</h2>
      ${scheduleHTML}
    </div>
    ${postseasonHTML}
  `;
}

// ========================================
// NEW SEASON
// ========================================

function beginNextSeason() {
  if (!game.seasonComplete) {
    alert("Finish your current season first.");
    return;
  }

  game.season++;
  game.wins=0;
  game.losses=0;
  game.postseason=null;
  game.seasonComplete=false;
  generateSeason();

  saveGame();
  updateHeader();
  renderSeason();
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener("DOMContentLoaded",()=>{
  try {
    renderTeams();

    document.getElementById("startButton").onclick=startGame;
    document.getElementById("binderFilter").onchange=renderBinder;

    document.querySelectorAll(".nav-tab").forEach(button=>{
      button.onclick=()=>showPage(button.dataset.page);
    });

    game=loadGame();

    if (game) {
      document.getElementById("setupScreen").classList.add("hidden");
      document.getElementById("gameScreen").classList.remove("hidden");

      if (!game.schedule.length) generateSeason();

      updateHeader();
      showPage("home");
    }
  } catch(error) {
    console.error("College Dynasty error:",error);
    document.body.insertAdjacentHTML("beforeend",`
      <div style="position:fixed;bottom:10px;left:10px;right:10px;
        padding:15px;background:#700;color:white;z-index:9999">
        GAME ERROR: ${escapeHTML(error.message)}
      </div>
    `);
  }
});

// ========================================
// PLAYABLE FOOTBALL GAME
// ========================================

let liveMatch = null;
let fieldAnimation = null;

const fieldState = {
  qb:{x:170,y:250},
  receivers:[
    {x:390,y:100},
    {x:430,y:250},
    {x:390,y:400}
  ],
  defenders:[
    {x:510,y:150},
    {x:560,y:270},
    {x:510,y:370}
  ],
  ballSnapped:false,
  yards:0,
  down:1,
  toGo:10,
  lineOfScrimmage:170,
  userScore:0,
  opponentScore:0,
  plays:0,
  finished:false
};

function simulateWeek() {
  if (game.seasonComplete) return;

  const match=game.schedule.find(g=>!g.played);
  if (!match) {
    finishRegularSeason();
    return;
  }

  startPlayableGame(match);
}

function startPlayableGame(match) {
  liveMatch=match;

  Object.assign(fieldState,{
    qb:{x:170,y:250},
    ballSnapped:false,
    yards:0,
    down:1,
    toGo:10,
    lineOfScrimmage:170,
    userScore:0,
    opponentScore:0,
    plays:0,
    finished:false
  });

  fieldState.receivers=[
    {x:390,y:100},
    {x:430,y:250},
    {x:390,y:400}
  ];

  fieldState.defenders=[
    {x:510,y:150},
    {x:560,y:270},
    {x:510,y:370}
  ];

  document.getElementById("matchTitle").textContent=
    game.college+" VS "+match.opponent;

  document.getElementById("matchMessage").textContent=
    "Press SNAP to start the play. Move with WASD or the arrow buttons.";

  showPage("match");
  drawFootballField();
  updateMatchHUD();
}

function drawFootballField() {
  const canvas=document.getElementById("footballField");
  if (!canvas) return;

  const ctx=canvas.getContext("2d");
  const w=canvas.width;
  const h=canvas.height;

  ctx.clearRect(0,0,w,h);
  ctx.fillStyle="#176b36";
  ctx.fillRect(0,0,w,h);

  // Yard lines
  for (let x=0;x<=w;x+=90) {
    ctx.strokeStyle="rgba(255,255,255,.65)";
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x,h);
    ctx.stroke();

    ctx.fillStyle="white";
    ctx.font="17px Arial";
    ctx.fillText(String(Math.round(x/9)),x+5,25);
  }

  // Sidelines
  ctx.strokeStyle="white";
  ctx.lineWidth=5;
  ctx.strokeRect(5,5,w-10,h-10);

  // End zones
  ctx.fillStyle="rgba(20,20,20,.45)";
  ctx.fillRect(5,5,65,h-10);
  ctx.fillRect(w-70,5,65,h-10);

  ctx.fillStyle="white";
  ctx.font="bold 15px Arial";
  ctx.save();
  ctx.translate(38,250);
  ctx.rotate(-Math.PI/2);
  ctx.fillText("YOUR END ZONE",-60,0);
  ctx.restore();

  ctx.save();
  ctx.translate(w-38,250);
  ctx.rotate(Math.PI/2);
  ctx.fillText("END ZONE",-40,0);
  ctx.restore();

  // Line of scrimmage
  ctx.strokeStyle="#4bbcff";
  ctx.setLineDash([9,7]);
  ctx.beginPath();
  ctx.moveTo(fieldState.lineOfScrimmage,35);
  ctx.lineTo(fieldState.lineOfScrimmage,h-35);
  ctx.stroke();
  ctx.setLineDash([]);

  // First down marker
  ctx.strokeStyle="#f4d35e";
  ctx.lineWidth=3;
  ctx.beginPath();
  ctx.moveTo(Math.min(850,fieldState.lineOfScrimmage+
    fieldState.toGo*9),35);
  ctx.lineTo(Math.min(850,fieldState.lineOfScrimmage+
    fieldState.toGo*9),h-35);
  ctx.stroke();

  // Receivers
  fieldState.receivers.forEach((p,i)=>{
    drawFootballPlayer(ctx,p.x,p.y,"#f4d35e","WR"+(i+1));
  });

  // Defenders
  fieldState.defenders.forEach((p,i)=>{
    drawFootballPlayer(ctx,p.x,p.y,"#e84a4a","D"+(i+1));
  });

  // Quarterback
  drawFootballPlayer(ctx,fieldState.qb.x,fieldState.qb.y,
    "#f5f5f5","QB");

  if (fieldState.ballSnapped) {
    ctx.fillStyle="#9b612e";
    ctx.beginPath();
    ctx.ellipse(fieldState.qb.x+14,fieldState.qb.y-14,10,5,-.4,0,Math.PI*2);
    ctx.fill();
  }
}

function drawFootballPlayer(ctx,x,y,color,label) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.arc(x,y,13,0,Math.PI*2);
  ctx.fill();

  ctx.strokeStyle="#111";
  ctx.lineWidth=3;
  ctx.stroke();

  ctx.fillStyle="white";
  ctx.font="bold 12px Arial";
  ctx.textAlign="center";
  ctx.fillText(label,x,y-21);
}

function updateMatchHUD() {
  document.getElementById("matchScore").textContent=
    fieldState.userScore+" - "+fieldState.opponentScore;

  document.getElementById("matchSituation").textContent=
    fieldState.down+" & "+fieldState.toGo+" · YOUR BALL";
}

function moveQB(dx,dy) {
  if (!liveMatch || fieldState.finished) return;

  if (!fieldState.ballSnapped) {
    document.getElementById("matchMessage").textContent=
      "Snap the ball before moving!";
    return;
  }

  fieldState.qb.x=Math.max(80,Math.min(850,fieldState.qb.x+dx*18));
  fieldState.qb.y=Math.max(55,Math.min(445,fieldState.qb.y+dy*18));

  // Defenders slowly close in
  fieldState.defenders.forEach(d=>{
    const angle=Math.atan2(fieldState.qb.y-d.y,fieldState.qb.x-d.x);
    d.x+=Math.cos(angle)*3;
    d.y+=Math.sin(angle)*3;
  });

  drawFootballField();
}

function snapBall() {
  if (!liveMatch || fieldState.finished) return;

  if (fieldState.ballSnapped) {
    document.getElementById("matchMessage").textContent=
      "The ball is already snapped!";
    return;
  }

  fieldState.ballSnapped=true;
  document.getElementById("matchMessage").textContent=
    "Ball snapped! Move forward, run, or throw.";
  drawFootballField();
}

function getClosestDefender(x,y) {
  return Math.min(...fieldState.defenders.map(d=>
    Math.hypot(d.x-x,d.y-y)
  ));
}

function completePlay(yards,description) {
  if (!liveMatch || fieldState.finished) return;

  fieldState.plays++;
  fieldState.yards+=yards;
  fieldState.lineOfScrimmage+=yards;

  if (fieldState.lineOfScrimmage>=830) {
    fieldState.userScore+=7;
    document.getElementById("matchMessage").textContent=
      "TOUCHDOWN! You scored 7 points!";
    resetDrive();
    updateMatchHUD();
    drawFootballField();
    return;
  }

  if (fieldState.yards>=fieldState.toGo) {
    fieldState.down=1;
    fieldState.toGo=10;
    fieldState.yards=0;
    document.getElementById("matchMessage").textContent=
      "FIRST DOWN! "+description;
  } else {
    fieldState.down++;
    fieldState.toGo=Math.max(1,fieldState.toGo-yards);
    document.getElementById("matchMessage").textContent=
      description+" Gained "+yards+" yards.";
  }

  if (fieldState.down>4) {
    fieldState.opponentScore+=Math.random()<0.35?7:3;
    document.getElementById("matchMessage").textContent=
      "TURNOVER ON DOWNS! The opponent scores.";
    resetDrive();
  }

  updateMatchHUD();
  drawFootballField();

  if (fieldState.plays>=12) {
    document.getElementById("matchMessage").textContent+=
      " Your drive is over. Finish the game when ready.";
  }
}

function resetDrive() {
  fieldState.down=1;
  fieldState.toGo=10;
  fieldState.yards=0;
  fieldState.lineOfScrimmage=170;
  fieldState.qb={x:170,y:250};
  fieldState.ballSnapped=false;
  fieldState.defenders=[
    {x:510,y:150},{x:560,y:270},{x:510,y:370}
  ];
}

function runPlay() {
  if (!fieldState.ballSnapped || fieldState.finished) {
    document.getElementById("matchMessage").textContent=
      "Snap the ball first!";
    return;
  }

  const distance=getClosestDefender(fieldState.qb.x,fieldState.qb.y);
  const yards=Math.max(-3,Math.round(
    2+Math.random()*7+(distance>100?3:0)
  ));

  completePlay(yards,"RUN PLAY!");
  fieldState.ballSnapped=false;
}

function throwPass() {
  if (!fieldState.ballSnapped || fieldState.finished) {
    document.getElementById("matchMessage").textContent=
      "Snap the ball first!";
    return;
  }

  const receiver=fieldState.receivers.reduce((best,p)=>
    Math.hypot(p.x-fieldState.qb.x,p.y-fieldState.qb.y)<
    Math.hypot(best.x-fieldState.qb.x,best.y-fieldState.qb.y)
      ?p:best
  );

  const defenderDistance=getClosestDefender(receiver.x,receiver.y);
  const completionChance=Math.min(.9,Math.max(.2,
    .55+defenderDistance/300
  ));

  if (Math.random()<completionChance) {
    const yards=Math.max(2,Math.round(
      Math.hypot(receiver.x-fieldState.qb.x,
      receiver.y-fieldState.qb.y)/20
    ));
    completePlay(yards,"PASS COMPLETE!");
  } else {
    completePlay(0,"INCOMPLETE PASS!");
  }

  fieldState.ballSnapped=false;
}

function finishPlayableGame() {
  if (!liveMatch || fieldState.finished) return;

  fieldState.finished=true;

  const userScore=fieldState.userScore+
    Math.floor(Math.random()*14);
  const opponentScore=fieldState.opponentScore+
    Math.floor(Math.random()*21);

  const finalUserScore=userScore===opponentScore?
    userScore+3:userScore;

  const won=finalUserScore>opponentScore;

  liveMatch.played=true;
  liveMatch.result={
    userScore:finalUserScore,
    opponentScore,
    won
  };

  if (won) game.wins++;
  else game.losses++;

  const standing=game.standings[game.college];
  if (standing) {
    if (won) standing.wins++;
    else standing.losses++;
    standing.pointsFor+=finalUserScore;
    standing.pointsAgainst+=opponentScore;
  }

  saveGame();
  updateHeader();

  document.getElementById("matchMessage").textContent=
    "FINAL: "+game.college+" "+finalUserScore+
    " - "+opponentScore+" "+liveMatch.opponent+
    (won?" · YOU WON!":" · LOSS");

  liveMatch=null;

  if (game.schedule.every(g=>g.played)) {
    finishRegularSeason();
  }

  document.getElementById("finishMatchButton").textContent="BACK TO DYNASTY";
  document.getElementById("finishMatchButton").onclick=()=>{
    document.getElementById("finishMatchButton").textContent="END GAME";
    document.getElementById("finishMatchButton").onclick=finishPlayableGame;
    showPage("season");
  };
  renderSeason();
}

// Keyboard controls
document.addEventListener("keydown",event=>{
  if (!liveMatch || fieldState.finished) return;

  const key=event.key.toLowerCase();
  if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key)) {
    event.preventDefault();
  }

  if (key==="w" || key==="arrowup") moveQB(0,-1);
  if (key==="s" || key==="arrowdown") moveQB(0,1);
  if (key==="a" || key==="arrowleft") moveQB(-1,0);
  if (key==="d" || key==="arrowright") moveQB(1,0);
  if (key===" ") snapBall();
});

// ========================================
// REAL 12-TEAM PLAYOFF BRACKET
// ========================================

function startPostseason() {
  if (!game.seasonComplete) {
    alert("Finish your regular season first.");
    return;
  }

  if (game.postseason) return;

  const ranked=getRankedTeams();
  const seeds=ranked.slice(0,12).map((team,index)=>({
    team:team.name,
    seed:index+1
  }));

  const eligible=ranked.filter(t=>t.wins>=6);

  game.postseason={
    cfp:seeds,
    userInCFP:seeds.some(t=>t.team===game.college),
    champion:null,
    rounds:[
      [
        {a:seeds[4],b:seeds[11],winner:null,score:null},
        {a:seeds[5],b:seeds[10],winner:null,score:null},
        {a:seeds[6],b:seeds[9],winner:null,score:null},
        {a:seeds[7],b:seeds[8],winner:null,score:null}
      ],
      [],
      [],
      []
    ],
    currentRound:0,
    bowls:eligible.filter(t=>
      !seeds.some(s=>s.team===t.name)
    ).map((t,i)=>({
      team:t.name,
      bowl:BOWL_GAMES[i%BOWL_GAMES.length],
      played:false,
      won:null
    }))
  };

  const userBowl=game.postseason.bowls.find(b=>
    b.team===game.college
  );
  game.postseason.userBowl=userBowl||null;

  saveGame();
  renderSeason();
}

function makeBracketGame(a,b) {
  return {a,b,winner:null,score:null};
}

function playCFPRound() {
  const post=game.postseason;
  if (!post || post.champion) return;

  const round=post.currentRound;

  if (round===0) {
    post.rounds[0].forEach(match=>{
      if (match.winner) return;
      const scoreA=simulateScore(match.a.seed===1?90:75);
      const scoreB=simulateScore(match.b.seed===1?90:75);
      match.score=[scoreA,scoreB];
      match.winner=scoreA>=scoreB?match.a:match.b;
    });

    const winners=post.rounds[0].map(m=>m.winner);
    const seeds=post.cfp;

    post.rounds[1]=[
      makeBracketGame(seeds[0],winners[3]),
      makeBracketGame(seeds[3],winners[0]),
      makeBracketGame(seeds[2],winners[1]),
      makeBracketGame(seeds[1],winners[2])
    ];
  } else if (round===1) {
    post.rounds[1].forEach(match=>{
      const scoreA=simulateScore(80+Math.random()*15);
      const scoreB=simulateScore(80+Math.random()*15);
      match.score=[scoreA,scoreB];
      match.winner=scoreA>=scoreB?match.a:match.b;
    });

    const winners=post.rounds[1].map(m=>m.winner);
    post.rounds[2]=[
      makeBracketGame(winners[0],winners[1]),
      makeBracketGame(winners[2],winners[3])
    ];
  } else if (round===2) {
    post.rounds[2].forEach(match=>{
      const scoreA=simulateScore(85);
      const scoreB=simulateScore(85);
      match.score=[scoreA,scoreB];
      match.winner=scoreA>=scoreB?match.a:match.b;
    });

    post.rounds[3]=[
      makeBracketGame(post.rounds[2][0].winner,
        post.rounds[2][1].winner)
    ];
  } else if (round===3) {
    const final=post.rounds[3][0];
    const scoreA=simulateScore(90);
    const scoreB=simulateScore(90);
    final.score=[scoreA,scoreB];
    final.winner=scoreA>=scoreB?final.a:final.b;
    post.champion=final.winner.team;

    awardTrophy("National Championship",
      post.champion+" won the national championship.");

    if (post.champion===game.college) {
      awardTrophy("CFP National Champion",
        "Season "+game.season);
    }
  }

  post.currentRound++;
  saveGame();
  renderSeason();
}

function renderBracket(post) {
  const names=[
    "FIRST ROUND",
    "QUARTERFINALS",
    "SEMIFINALS",
    "NATIONAL CHAMPIONSHIP"
  ];

  return `
    <div class="bracket-wrap">
      <h2>12-TEAM PLAYOFF BRACKET</h2>
      <p class="bracket-note">
        Seeds 1–4 receive first-round byes.
      </p>
      <div class="bracket-grid">
        ${post.rounds.map((round,index)=>`
          <div class="bracket-round">
            <h3>${names[index]}</h3>
            ${round.length?round.map(match=>`
              <div class="bracket-match">
                <div class="${match.winner?.team===match.a.team?"bracket-winner":""}">
                  <b>${match.a.seed||""}</b>
                  ${escapeHTML(match.a.team)}
                  ${match.score?`<strong>${match.score[0]}</strong>`:""}
                </div>
                <div class="${match.winner?.team===match.b.team?"bracket-winner":""}">
                  <b>${match.b.seed||""}</b>
                  ${escapeHTML(match.b.team)}
                  ${match.score?`<strong>${match.score[1]}</strong>`:""}
                </div>
              </div>
            `).join(""):"<p>Matchups pending</p>"}
          </div>
        `).join("")}
      </div>
      ${post.champion?`
        <div class="national-champion">
          NATIONAL CHAMPION: ${escapeHTML(post.champion)}
        </div>
      `:""}
      <button class="season-button"
        onclick="playCFPRound()"
        ${post.champion?"disabled":""}>
        ${post.currentRound===0?"PLAY FIRST ROUND":
          post.currentRound===1?"PLAY QUARTERFINALS":
          post.currentRound===2?"PLAY SEMIFINALS":
          post.currentRound===3?"PLAY NATIONAL CHAMPIONSHIP":
          "PLAYOFF COMPLETE"}
      </button>
    </div>
  `;
}

// Replace season display so the bracket is visible
function renderSeason() {
  const container=document.getElementById("seasonContent");
  const next=game.schedule.find(g=>!g.played);

  const scheduleHTML=game.schedule.map(g=>`
    <div class="schedule-row">
      <span>W${g.week}</span>
      <span>${g.home?"vs":"@"} ${escapeHTML(g.opponent)}</span>
      <strong>${g.played?
        `${g.result.userScore}-${g.result.opponentScore}`:
        "UPCOMING"}</strong>
    </div>
  `).join("");

  let postseasonHTML="";

  if (game.seasonComplete && !game.postseason) {
    postseasonHTML=`
      <div class="panel">
        <h2>REGULAR SEASON COMPLETE</h2>
        <p>Your record: ${game.wins}-${game.losses}</p>
        <button class="season-button" onclick="startPostseason()">
          CREATE PLAYOFF BRACKET
        </button>
      </div>
    `;
  }

  if (game.postseason) {
    const post=game.postseason;
    const bowl=post.userBowl;

    postseasonHTML=`
      <div class="panel">
        <h2>COLLEGE FOOTBALL PLAYOFF</h2>
        <p>${post.userInCFP?
          "YOUR TEAM QUALIFIED!":
          "Your team did not qualify for the CFP."}</p>
        ${renderBracket(post)}
      </div>
      <div class="panel">
        <h2>BOWL SEASON</h2>
        ${bowl?`
          <p>${escapeHTML(bowl.bowl)}</p>
          <p>${bowl.played?
            (bowl.won?"BOWL WIN":"BOWL LOSS"):
            "BOWL INVITATION"}</p>
          <button class="season-button" onclick="playBowlGame()"
            ${bowl.played?"disabled":""}>PLAY BOWL GAME</button>
        `:"<p>Your team did not receive a bowl invitation.</p>"}
      </div>
    `;
  }

  container.innerHTML=`
    <div class="panel">
      <p class="eyebrow">SEASON ${game.season}</p>
      <h2>${game.college.toUpperCase()}</h2>
      <div class="stats-row">
        <div class="stat-box"><span>WINS</span><strong>${game.wins}</strong></div>
        <div class="stat-box"><span>LOSSES</span><strong>${game.losses}</strong></div>
        <div class="stat-box"><span>TEAM OVR</span><strong>${getTeamOverall()}</strong></div>
      </div>
      ${next?`
        <h3>NEXT GAME · WEEK ${next.week}</h3>
        <p>${next.home?"HOME VS":"AWAY AT"} ${escapeHTML(next.opponent)}</p>
        <button class="season-button" onclick="simulateWeek()">
          PLAY NEXT GAME
        </button>
      `:"<p>Regular season complete.</p>"}
    </div>
    <div class="panel">
      <h2>REGULAR SEASON SCHEDULE</h2>
      ${scheduleHTML}
    </div>
    ${postseasonHTML}
  `;
}