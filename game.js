
const teams = [
  {name:"Alabama",color:"#9E1B32",secondary:"#FFFFFF"},
  {name:"Auburn",color:"#0C2340",secondary:"#E87722"},
  {name:"Arkansas",color:"#9D2235",secondary:"#FFFFFF"},
  {name:"Florida",color:"#0021A5",secondary:"#FA4616"},
  {name:"Georgia",color:"#BA0C2F",secondary:"#000000"},
  {name:"Kentucky",color:"#0033A0",secondary:"#FFFFFF"},
  {name:"LSU",color:"#461D7C",secondary:"#FDD023"},
  {name:"Mississippi State",color:"#660000",secondary:"#FFFFFF"},
  {name:"Missouri",color:"#000000",secondary:"#F1B82D"},
  {name:"Oklahoma",color:"#841617",secondary:"#FFFFFF"},
  {name:"Ole Miss",color:"#CE1126",secondary:"#14213D"},
  {name:"South Carolina",color:"#73000A",secondary:"#000000"},
  {name:"Tennessee",color:"#FF8200",secondary:"#FFFFFF"},
  {name:"Texas",color:"#BF5700",secondary:"#FFFFFF"},
  {name:"Texas A&M",color:"#500000",secondary:"#FFFFFF"},
  {name:"Vanderbilt",color:"#000000",secondary:"#BDAA7D"}
];

const firstNames = [
  "Kaleb","Marcus","Darius","Jalen","Tyler",
  "Cameron","Jordan","Malik","Ethan","Dylan",
  "Trey","Brandon","Isaiah","Xavier","Mason",
  "Devin","Andre","Jayden","Carter","Elijah",
  "Micah","Logan","Tristan","Noah","Rashad",
  "Colton","Kendrick","Avery","Dante","Malachi"
];

const lastNames = [
  "Witherspoon","Bennett","Crawford","Mitchell","Hayes",
  "Jackson","Reed","Foster","Turner","Brooks",
  "Washington","Parker","Coleman","Richardson","Ward",
  "Griffin","Morgan","Edwards","Harris","Price",
  "Campbell","Robinson","Wright","Jenkins","Morris",
  "Sullivan","Thompson","Carter","Davis","Anderson"
];

const positions = [
  "QB","RB","RB","WR","WR","WR","TE",
  "OL","OL","OL","DL","LB","CB","S","CB"
];

const rarityColors = {
  Base:"#a5a5a5",
  Rare:"#83c6ee",
  Elite:"#e5bc59",
  Legendary:"#e9a7ff"
};

const rarityBonus = {
  Base:0,
  Rare:3,
  Elite:6,
  Legendary:9
};

const packs = [
  {name:"Starter Pack",cost:0,count:5,odds:[75,20,4,1],color:"#aaa",description:"Your first five players."},
  {name:"Bronze Pack",cost:100,count:5,odds:[65,25,8,2],color:"#ad8055",description:"A basic collection builder."},
  {name:"Silver Pack",cost:250,count:5,odds:[50,32,14,4],color:"#bfc8d1",description:"A chance at something special."},
  {name:"Gold Pack",cost:500,count:5,odds:[35,35,22,8],color:"#e2bd61",description:"More elite talent."},
  {name:"SEC Pack",cost:750,count:4,odds:[25,35,28,12],color:"#e2bd61",description:"Conference collection."},
  {name:"Elite Pack",cost:1000,count:4,odds:[15,30,35,20],color:"#d6a5f1",description:"A serious upgrade."},
  {name:"All-Star Pack",cost:1500,count:3,odds:[10,25,40,25],color:"#85c8ed",description:"High-end talent."},
  {name:"Championship Pack",cost:2000,count:3,odds:[5,20,40,35],color:"#f0c96c",description:"Championship-level pulls."},
  {name:"Diamond Pack",cost:3000,count:2,odds:[2,13,40,45],color:"#91d9ee",description:"Loaded with elite chances."},
  {name:"Dynasty Pack",cost:5000,count:2,odds:[0,10,35,55],color:"#e8ca77",description:"The ultimate pack."}
];

let selectedTeam = null;
let game = JSON.parse(localStorage.getItem("collegeDynastySave")) || null;
let pendingCards = [];
let revealIndex = 0;
let currentPack = null;

const $ = id => document.getElementById(id);

function saveGame() {
  localStorage.setItem("collegeDynastySave",JSON.stringify(game));
}

function makePlayers() {
  const players = [];

  teams.forEach((team,teamIndex) => {
    for (let i=0;i<15;i++) {
      const first = firstNames[(teamIndex*7+i*3)%firstNames.length];
      const last = lastNames[(teamIndex*11+i*5)%lastNames.length];

      const position = positions[i];

      let rating = 74 + ((teamIndex*3+i*7)%16);

      if (position==="QB" && i===0) rating+=5;
      if (i===0) rating+=2;

      players.push({
        id:team.name.toLowerCase().replaceAll(" ","-")+"-"+i,
        name:first+" "+last,
        team:team.name,
        color:team.color,
        secondary:team.secondary,
        position,
        baseRating:Math.min(91,rating)
      });
    }
  });

  return players;
}

const players = makePlayers();

function makeCard(player,rarity) {
  const overall = Math.min(99,player.baseRating+rarityBonus[rarity]);

  return {
    cardId:player.id+"-"+rarity,
    playerId:player.id,
    name:player.name,
    team:player.team,
    color:player.color,
    secondary:player.secondary,
    position:player.position,
    overall,
    rarity
  };
}

function getPlayer(playerId) {
  return players.find(p=>p.id===playerId);
}

function rollRarity(odds) {
  const roll=Math.random()*100;
  let total=0;

  const tiers=["Base","Rare","Elite","Legendary"];

  for(let i=0;i<4;i++) {
    total+=odds[i];
    if(roll<total) return tiers[i];
  }

  return "Base";
}

function renderTeams() {
  $("teamGrid").innerHTML="";

  teams.forEach(team=>{
    const button=document.createElement("button");
    button.className="team-option";
    button.style.setProperty("--team",team.color);
    button.innerHTML=`
      ${team.name}
      <small>SEC PROGRAM</small>
    `;

    button.onclick=()=>{
      selectedTeam=team;

      document.querySelectorAll(".team-option")
        .forEach(b=>b.classList.remove("selected"));

      button.classList.add("selected");
      $("startButton").disabled=false;
    };

    $("teamGrid").appendChild(button);
  });
}

function startGame() {
  if(!selectedTeam) return;

  game={
    college:selectedTeam.name,
    tokens:1250,
    wins:0,
    losses:0,
    season:1,
    collection:[],
    roster:[],
    openedStarter:false
  };

  const starter=players
    .filter(p=>p.team===game.college)
    .slice(0,5)
    .map(p=>makeCard(p,"Base"));

  game.collection=starter;
  game.roster=starter.slice(0,3).map(c=>c.cardId);

  game.openedStarter=true;

  saveGame();
  showHome();
}

function showHome() {
  $("setupScreen").classList.add("hidden");
  $("gameScreen").classList.remove("hidden");
  updateHeader();

  const team=teams.find(t=>t.name===game.college);

  $("teamHeading").textContent=team.name.toUpperCase()+" DYNASTY";
  $("teamHero").style.setProperty("--team",team.color);
  $("teamHero").style.borderColor=team.color;

  document.querySelector(".stadium-background").style.background=`
    radial-gradient(ellipse at 50% 0%, ${team.color}66, transparent 65%),
    linear-gradient(#171717,#080808 70%)
  `;

  $("record").textContent=game.wins+"-"+game.losses;
  $("teamOvr").textContent=getTeamOverall();
}

function updateHeader() {
  $("tokens").textContent=game.tokens.toLocaleString();
}

function getTeamOverall() {
  if(!game.roster.length) return 70;

  const cards=game.roster
    .map(id=>game.collection.find(c=>c.cardId===id))
    .filter(Boolean);

  if(!cards.length) return 70;

  return Math.round(cards.reduce((sum,c)=>sum+c.overall,0)/cards.length);
}

function showPage(page) {
  const pages=["home","packs","collection","roster","rankings","season"];

  pages.forEach(name=>{
    $(name+"Page").classList.toggle("hidden",name!==page);
  });

  document.querySelectorAll(".nav-tab").forEach(tab=>{
    tab.classList.toggle("active",tab.dataset.page===page);
  });

  if(page==="packs") renderPacks();
  if(page==="collection") renderBinder();
  if(page==="roster") renderRoster();

  window.scrollTo({top:0,behavior:"smooth"});
}

function renderPacks() {
  $("packGrid").innerHTML="";

  packs.forEach((pack,index)=>{
    const card=document.createElement("div");
    card.className="pack-card";
    card.style.setProperty("--pack-color",pack.color);

    const chances=pack.odds;

    card.innerHTML=`
      <div>
        <div class="pack-art"></div>
        <h3>${pack.name}</h3>
        <p>${pack.description}</p>
        <p>${pack.count} cards per pack</p>
        <p>Base ${chances[0]}% · Rare ${chances[1]}%</p>
        <p>Elite ${chances[2]}% · Legendary ${chances[3]}%</p>
      </div>
      <button class="pack-buy">
        ${pack.cost===0?"OPEN FREE":"OPEN · "+pack.cost.toLocaleString()+" TOKENS"}
      </button>
    `;

    card.querySelector("button").onclick=()=>openPack(index);
    $("packGrid").appendChild(card);
  });
}

function openPack(index) {
  const pack=packs[index];

  if(pack.cost>game.tokens) {
    alert("You need more tokens for this pack.");
    return;
  }

  game.tokens-=pack.cost;
  saveGame();
  updateHeader();

  currentPack=pack;
  pendingCards=[];

  const playerPool=players.filter(p=>p.team===game.college);

  for(let i=0;i<pack.count;i++) {
    const player=playerPool[
      Math.floor(Math.random()*playerPool.length)
    ];

    const rarity=rollRarity(pack.odds);
    pendingCards.push(makeCard(player,rarity));
  }

  revealIndex=0;

  $("openingOverlay").classList.remove("hidden");
  $("openingOverlay").classList.toggle(
    "legendary-screen",
    index>=7
  );

  showPackIntro();
}

function showPackIntro() {
  const content=$("openingContent");

  content.innerHTML=`
    <div class="opening-title">${currentPack.name.toUpperCase()}</div>
    <h2>YOUR NEXT BIG PULL?</h2>
    <div class="booster" id="booster" style="
      --pack-color:${currentPack.color};
      --pack-glow:${currentPack.color}88
    ">
      <span>COLLEGE</span>
      <span>DYNASTY</span>
      <small>ULTIMATE TEAM</small>
    </div>
    <p>Tap the pack to open it.</p>
    <div class="reveal-actions">
      <button onclick="revealPack()">OPEN PACK</button>
    </div>
  `;
}

function revealPack() {
  const booster=$("booster");

  if(booster) {
    booster.classList.add("opening");
  }

  setTimeout(()=>{
    showNextCard();
  },650);
}

function createCardHTML(card) {
  const glow=rarityColors[card.rarity];

  return `
    <div class="player-card rarity-${card.rarity}"
      style="
        --card-color:${card.color};
        --rarity-color:${glow};
        --rarity-glow:${glow}88
      "
    >
      <div class="card-shine"></div>
      <div class="card-inner">
        <div class="card-rating">${card.overall}</div>
        <div class="card-position">${card.position}</div>
        <div class="card-player-art">
          <div class="player-silhouette"></div>
        </div>
        <div class="card-player-name">${card.name}</div>
        <div class="card-college">${card.team.toUpperCase()}</div>
        <div class="card-rarity">${card.rarity.toUpperCase()}</div>
      </div>
    </div>
  `;
}

function showNextCard() {
  if(revealIndex>=pendingCards.length) {
    finishPack();
    return;
  }

  const card=pendingCards[revealIndex];
  const content=$("openingContent");

  const duplicate=game.collection.some(
    c=>c.cardId===card.cardId
  );

  const best=game.collection.length===0 ||
    card.overall>Math.max(
      ...game.collection.map(c=>c.overall)
    );

  content.innerHTML=`
    <div class="opening-title">
      ${card.rarity.toUpperCase()} PLAYER
    </div>

    <h2>${card.rarity==="Legendary"?"INCREDIBLE PULL!":
      card.rarity==="Elite"?"ELITE PLAYER!":"PLAYER REVEALED"}
    </h2>

    <div class="reveal-card">
      ${createCardHTML(card)}
    </div>

    <h2>${card.name}</h2>
    <p>${card.team} · ${card.position} · ${card.overall} OVR</p>

    <p style="color:${rarityColors[card.rarity]}">
      ${card.rarity.toUpperCase()}
    </p>

    ${duplicate?'<p>YOU ALREADY OWN THIS VERSION</p>':""}
    ${best?'<p>NEW COLLECTION BEST!</p>':""}

    <div class="reveal-actions">
      <button class="primary-action" onclick="nextCard()">
        ${revealIndex===pendingCards.length-1?"FINISH PACK":"NEXT CARD"}
      </button>
    </div>

    <p style="color:#888;font-size:10px">
      CARD ${revealIndex+1} OF ${pendingCards.length}
    </p>
  `;

  if(card.rarity==="Legendary") {
    $("openingOverlay").classList.add("legendary-screen");
  } else {
    $("openingOverlay").classList.remove("legendary-screen");
  }
}

function nextCard() {
  const card=pendingCards[revealIndex];

  game.collection.push(card);

  // Automatically add a better pull if it improves
  // the current roster size and has a higher overall.
  if(game.roster.length<11) {
    game.roster.push(card.cardId);
  } else {
    const rosterCards=game.roster.map(id=>
      game.collection.find(c=>c.cardId===id)
    ).filter(Boolean);

    const weakest=rosterCards.reduce((a,b)=>
      a.overall<b.overall?a:b
    );

    if(card.overall>weakest.overall) {
      game.roster=game.roster.filter(
        id=>id!==weakest.cardId
      );
      game.roster.push(card.cardId);
    }
  }

  saveGame();

  revealIndex++;
  showNextCard();
}

function finishPack() {
  $("openingContent").innerHTML=`
    <div class="opening-title">PACK COMPLETE</div>
    <h1>COLLECTION UPDATED</h1>
    <p>You revealed ${pendingCards.length} players.</p>
    <div class="reveal-actions">
      <button class="primary-action" onclick="closeOpening()">
        CONTINUE
      </button>
    </div>
  `;

  saveGame();
  updateHeader();
}

function closeOpening() {
  $("openingOverlay").classList.add("hidden");
  $("openingOverlay").classList.remove("legendary-screen");

  game.collection=game.collection.filter(Boolean);
  saveGame();
  updateHeader();
}

function renderBinder() {
  const filter=$("binderFilter").value;
  const cards=game.collection.filter(
    c=>filter==="all"||c.rarity===filter
  );

  $("collectionCount").textContent=game.collection.length;
  $("binderGrid").innerHTML="";

  if(!cards.length) {
    $("binderGrid").innerHTML=
      '<div class="empty-state">No cards in this section yet.</div>';
    return;
  }

  cards.forEach(card=>{
    const holder=document.createElement("div");
    holder.innerHTML=createCardHTML(card);
    holder.firstElementChild.onclick=()=>{
      alert(
        card.name+"\n"+
        card.team+"\n"+
        card.position+"\n"+
        card.overall+" OVR\n"+
        card.rarity
      );
    };

    $("binderGrid").appendChild(holder);
  });
}

function renderRoster() {
  $("rosterContent").innerHTML=`
    <div class="binder-toolbar">
      <div>
        <strong>${getTeamOverall()}</strong>
        <span> TEAM OVERALL</span>
      </div>
      <div>${game.roster.length} PLAYERS</div>
    </div>
    <div class="binder-grid" id="rosterGrid"></div>
    <p style="color:#888;font-size:11px">
      Select a card in your binder to manage your collection.
      Roster editing will be expanded in the next update.
    </p>
  `;

  game.roster.forEach(id=>{
    const card=game.collection.find(c=>c.cardId===id);
    if(!card) return;

    const holder=document.createElement("div");
    holder.innerHTML=createCardHTML(card);
    $("rosterGrid").appendChild(holder);
  });
}

document.querySelectorAll(".nav-tab").forEach(tab=>{
  tab.addEventListener("click",()=>{
    showPage(tab.dataset.page);
  });
});

$("startButton").addEventListener("click",startGame);
$("binderFilter").addEventListener("change",renderBinder);

renderTeams();

if(game && game.college) {
  showHome();
} else {
  $("setupScreen").classList.remove("hidden");
}
