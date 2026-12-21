
const teams = [
  { name: "Alabama", color: "#9E1B32", secondary: "#FFFFFF" },
  { name: "Auburn", color: "#0C2340", secondary: "#E87722" },
  { name: "Arkansas", color: "#9D2235", secondary: "#FFFFFF" },
  { name: "Florida", color: "#0021A5", secondary: "#FA4616" },
  { name: "Georgia", color: "#BA0C2F", secondary: "#000000" },
  { name: "Kentucky", color: "#0033A0", secondary: "#FFFFFF" },
  { name: "LSU", color: "#461D7C", secondary: "#FDD023" },
  { name: "Mississippi State", color: "#660000", secondary: "#FFFFFF" },
  { name: "Missouri", color: "#000000", secondary: "#F1B82D" },
  { name: "Oklahoma", color: "#841617", secondary: "#FFFFFF" },
  { name: "Ole Miss", color: "#CE1126", secondary: "#14213D" },
  { name: "South Carolina", color: "#73000A", secondary: "#000000" },
  { name: "Tennessee", color: "#FF8200", secondary: "#FFFFFF" },
  { name: "Texas", color: "#BF5700", secondary: "#FFFFFF" },
  { name: "Texas A&M", color: "#500000", secondary: "#FFFFFF" },
  { name: "Vanderbilt", color: "#000000", secondary: "#BDAA7D" }
];

let selectedTeam = null;

let game = JSON.parse(
  localStorage.getItem("collegeDynastySave")
) || null;

const teamGrid = document.getElementById("teamGrid");
const startButton = document.getElementById("startButton");

function saveGame() {
  localStorage.setItem(
    "collegeDynastySave",
    JSON.stringify(game)
  );
}

function renderTeams() {
  teamGrid.innerHTML = "";

  teams.forEach(team => {
    const button = document.createElement("button");
    button.className = "team-option";
    button.style.borderLeft = `5px solid ${team.color}`;

    button.innerHTML = `
      ${team.name}
      <small>SEC FOOTBALL</small>
    `;

    button.addEventListener("click", () => {
      selectedTeam = team;

      document.querySelectorAll(".team-option")
        .forEach(option => option.classList.remove("selected"));

      button.classList.add("selected");
      startButton.disabled = false;
    });

    teamGrid.appendChild(button);
  });
}

function startGame() {
  if (!selectedTeam) return;

  game = {
    college: selectedTeam.name,
    tokens: 1000,
    wins: 0,
    losses: 0,
    roster: [],
    collection: [],
    season: 1
  };

  saveGame();
  showHome();
}

function showHome() {
  document.getElementById("setupScreen").classList.add("hidden");
  document.getElementById("homeScreen").classList.remove("hidden");

  const team = teams.find(t => t.name === game.college);

  document.getElementById("teamHeading").textContent =
    game.college.toUpperCase() + " DYNASTY";

  document.getElementById("teamSubtitle").textContent =
    "Your road to the national championship.";

  document.getElementById("teamHeading").style.color =
    team.color;

  document.getElementById("tokens").textContent = game.tokens;

  document.getElementById("record").textContent =
    `${game.wins}-${game.losses}`;

  document.getElementById("teamOvr").textContent = "70";

  document.getElementById("rank").textContent = "—";
}

function showPage(page) {
  const content = document.getElementById("pageContent");

  content.classList.remove("hidden");

  const pages = {
    play: `
      <h2>GAME DAY</h2>
      <p>Your first game is coming soon.</p>
      <p>Football gameplay is our next major development milestone.</p>
    `,

    packs: `
      <h2>PACK STORE</h2>
      <p>Your token balance: ${game.tokens}</p>
      <p>Pack opening coming in Build 2.</p>
    `,

    roster: `
      <h2>MY ROSTER</h2>
      <p>College: ${game.college}</p>
      <p>Players collected: ${game.collection.length}</p>
    `,

    collection: `
      <h2>PLAYER COLLECTION</h2>
      <p>You currently own ${game.collection.length} cards.</p>
    `,

    rankings: `
      <h2>NATIONAL RANKINGS</h2>
      <p>Your national ranking will appear here.</p>
    `,

    season: `
      <h2>DYNASTY SEASON ${game.season}</h2>
      <p>Record: ${game.wins}-${game.losses}</p>
      <p>Playoffs coming soon.</p>
    `
  };

  content.innerHTML = pages[page] || "<h2>Coming soon</h2>";

  content.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

startButton.addEventListener("click", startGame);

document.querySelectorAll(".menu-card").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

renderTeams();

if (game) {
  showHome();
} else {
  document.getElementById("setupScreen").classList.remove("hidden");
}
