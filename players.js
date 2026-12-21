
const PLAYERS = [
  // ALABAMA
  { name: "Yhonzae Pierre", position: "LB", team: "Alabama", rating: 91 },
  { name: "Ryan Coleman-Williams", position: "WR", team: "Alabama", rating: 90 },
  { name: "Zabien Brown", position: "CB", team: "Alabama", rating: 89 },
  { name: "Bray Hubbard", position: "S", team: "Alabama", rating: 89 },
  { name: "Keon Sabb", position: "S", team: "Alabama", rating: 88 },
  { name: "Austin Mack", position: "QB", team: "Alabama", rating: 87 },

  // AUBURN
  { name: "Byrum Brown", position: "QB", team: "Auburn", rating: 91 },
  { name: "Elijah Melendez", position: "LB", team: "Auburn", rating: 89 },
  { name: "Champ Anthony", position: "DB", team: "Auburn", rating: 88 },
  { name: "Alvin Henderson", position: "RB", team: "Auburn", rating: 88 },
  { name: "Alex McPherson", position: "K", team: "Auburn", rating: 85 },

  // FLORIDA
  { name: "Jadan Baugh", position: "RB", team: "Florida", rating: 96 },
  { name: "Jayden Woods", position: "DL", team: "Florida", rating: 93 },
  { name: "Patrick Durkin", position: "K", team: "Florida", rating: 87 },

  // GEORGIA
  { name: "Gunner Stockton", position: "QB", team: "Georgia", rating: 99 },
  { name: "Chris Cole", position: "LB", team: "Georgia", rating: 95 },
  { name: "KJ Bolden", position: "DB", team: "Georgia", rating: 95 },
  { name: "Ellis Robinson IV", position: "CB", team: "Georgia", rating: 94 },
  { name: "Earnest Greene III", position: "OL", team: "Georgia", rating: 93 },
  { name: "Drew Bobo", position: "C", team: "Georgia", rating: 91 },
  { name: "Nate Frazier", position: "RB", team: "Georgia", rating: 91 },

  // KENTUCKY
  { name: "Lance Heard", position: "OL", team: "Kentucky", rating: 93 },
  { name: "Tegra Tshabola", position: "OL", team: "Kentucky", rating: 91 },
  { name: "Willie Rodriguez", position: "TE", team: "Kentucky", rating: 90 },
  { name: "Coleton Price", position: "C", team: "Kentucky", rating: 88 },
  { name: "Ty Bryant", position: "DB", team: "Kentucky", rating: 88 },

  // LSU
  { name: "Princewill Umanmielen", position: "DL", team: "LSU", rating: 95 },
  { name: "Trey'Dez Green", position: "TE", team: "LSU", rating: 93 },
  { name: "Dilin Jones", position: "RB", team: "LSU", rating: 91 },
  { name: "Jordan Seaton", position: "OL", team: "LSU", rating: 91 },
  { name: "Jackson Harris", position: "WR", team: "LSU", rating: 90 },
  { name: "Ty Benefield", position: "DB", team: "LSU", rating: 90 },
  { name: "DJ Pickett", position: "DB", team: "LSU", rating: 90 },

  // MISSISSIPPI STATE
  { name: "Anthony Evans III", position: "WR", team: "Mississippi State", rating: 91 },
  { name: "Kelley Jones", position: "DB", team: "Mississippi State", rating: 90 },

  // MISSOURI
  { name: "Cayden Lee", position: "WR", team: "Missouri", rating: 95 },
  { name: "Cayden Green", position: "OL", team: "Missouri", rating: 94 },
  { name: "Nicholas Rodriguez", position: "LB", team: "Missouri", rating: 92 },
  { name: "Jamal Roberts", position: "RB", team: "Missouri", rating: 91 },
  { name: "Austin Simmons", position: "QB", team: "Missouri", rating: 90 },
  { name: "Dominick Giudice", position: "C", team: "Missouri", rating: 89 },

  // OKLAHOMA
  { name: "Rocky Beers", position: "TE", team: "Oklahoma", rating: 95 },
  { name: "Isaiah Sategna III", position: "WR", team: "Oklahoma", rating: 94 },
  { name: "David Stone", position: "DL", team: "Oklahoma", rating: 92 },
  { name: "Owen Heinecke", position: "LB", team: "Oklahoma", rating: 90 },
  { name: "Ben Anderson", position: "LS", team: "Oklahoma", rating: 87 },

  // OLE MISS
  { name: "Trinidad Chambliss", position: "QB", team: "Ole Miss", rating: 96 },
  { name: "Kewan Lacy", position: "RB", team: "Ole Miss", rating: 94 },
  { name: "Will Echoles", position: "DL", team: "Ole Miss", rating: 92 },
  { name: "Kam Franklin", position: "DL", team: "Ole Miss", rating: 90 },
  { name: "Deuce Alexander", position: "WR", team: "Ole Miss", rating: 89 },

  // SOUTH CAROLINA
  { name: "Dylan Stewart", position: "DL", team: "South Carolina", rating: 95 },
  { name: "Vicari Swain", position: "WR", team: "South Carolina", rating: 91 },
  { name: "Fred Johnson", position: "LB", team: "South Carolina", rating: 88 },

  // TENNESSEE
  { name: "DeSean Bishop", position: "RB", team: "Tennessee", rating: 97 },
  { name: "Xavier Gilliam", position: "DL", team: "Tennessee", rating: 94 },
  { name: "Arion Carter", position: "LB", team: "Tennessee", rating: 94 },
  { name: "Cooper Ranvier", position: "K", team: "Tennessee", rating: 91 },
  { name: "Ty Redmond", position: "DB", team: "Tennessee", rating: 91 },
  { name: "David Sanders Jr.", position: "OL", team: "Tennessee", rating: 91 },
  { name: "Bennett Brady", position: "LS", team: "Tennessee", rating: 87 },

  // TEXAS
  { name: "Colin Simmons", position: "DL", team: "Texas", rating: 98 },
  { name: "Rasheem Biles", position: "LB", team: "Texas", rating: 95 },
  { name: "Jelani McDonald", position: "DB", team: "Texas", rating: 94 },
  { name: "Trevor Goosby", position: "OL", team: "Texas", rating: 93 },
  { name: "Raleek Brown", position: "RB", team: "Texas", rating: 91 },
  { name: "Gianni Spetic", position: "K", team: "Texas", rating: 88 },

  // TEXAS A&M
  { name: "Tyler White", position: "P", team: "Texas A&M", rating: 91 },
  { name: "Mario Craver", position: "WR", team: "Texas A&M", rating: 94 },
  { name: "Mark Nabou Jr.", position: "C", team: "Texas A&M", rating: 89 },
  { name: "David Olano", position: "K", team: "Texas A&M", rating: 87 },

  // VANDERBILT
  { name: "Junior Sherrill", position: "WR", team: "Vanderbilt", rating: 94 },
  { name: "Tyler Ebel", position: "P", team: "Vanderbilt", rating: 88 }
];
