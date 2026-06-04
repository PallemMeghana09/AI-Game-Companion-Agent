import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI SDK
// API Key is managed client-side in the parent workspace and injected at runtime
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json());

// Database configuration path
const DB_FILE = path.join(process.cwd(), "data", "db.json");

// Ensure Data Directory Exists
if (!fs.existsSync(path.join(process.cwd(), "data"))) {
  fs.mkdirSync(path.join(process.cwd(), "data"));
}

// Initial seed data for the companion database
const initialData = {
  users: [
    {
      id: "u1",
      username: "ProGamer99",
      password: "password123",
      email: "progamer@example.com",
      role: "player",
      rank: "Elite",
      xp: 2450,
      avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&q=80&w=150",
      savedGuides: ["guide_boss_elden_ring_1"],
      completedAchievements: ["first_quest", "strategy_enthusiast"],
    },
    {
      id: "u2",
      username: "AdminCompanion",
      password: "adminpassword",
      email: "admin@companion.ai",
      role: "admin",
      rank: "Overlord",
      xp: 9999,
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
      savedGuides: [],
      completedAchievements: ["first_quest", "admin_power"],
    }
  ],
  games: [
    {
      id: "elden_ring",
      title: "Elden Ring",
      genre: "RPG",
      coverImage: "https://images.unsplash.com/photo-1651079985929-e58ee4f5fd85?auto=format&fit=crop&q=80&w=600",
      description: "An action RPG set in the Lands Between, featuring massive boss fights, intricate builds, and dark fantasy lore.",
      builds: [
        {
          id: "er_build_bleed",
          name: "Rivers of Blood Dexterity/Arcane",
          weapon: "Rivers of Blood +10",
          description: "High damage-over-time build leveraging the Hemorrhage (bleed) status effect. Ideal for defeating high-HP bosses.",
          gear: ["White Mask", "Land of Reeds Armor", "Lord of Blood's Exultation", "Rotten Winged Sword Insignia"],
          stats: { dex: "50", arc: "45", vig: "40" }
        },
        {
          id: "er_build_mage",
          name: "Carian Regal Sorcerer",
          weapon: "Carian Regal Scepter & Lusat's Staff",
          description: "Glass-cannon magical build utilizing Comet Azur for raw boss shredding and Night Comet for agile targets.",
          gear: ["Snow Witch Hat", "Carian Knight Armor", "Graven-Mass Talisman", "Radagon Icon"],
          stats: { int: "80", mnd: "40", vig: "35" }
        }
      ],
      bossGuides: [
        {
          id: "er_boss_malenia",
          bossName: "Malenia, Blade of Miquella",
          difficulty: "Hardcore",
          strategy: [
            "Dodge INTO her Waterfowl Dance blades or use a high-stability Greatshield with Barricade Shield skill.",
            "Use Freezing Pots to immediately interrupt her startup animation for Waterfowl Dance.",
            "Keep distance in Phase 2 during her Scarlet Aeonia (flower dive), then leverage ranged magic/projectiles during her recovery."
          ]
        },
        {
          id: "er_boss_margit",
          bossName: "Margit, the Fell Omen",
          difficulty: "Medium",
          strategy: [
            "Use Margit's Shackle (purchased from Patches) to pin him down up to twice during Phase 1.",
            "Summon Sorcerer Rogier near the fog gate to draw aggro while you attack from behind.",
            "Avoid his heavy-delayed cane strikes by rolling right as his foot touches the ground after winding up."
          ]
        }
      ],
      tips: [
        "Upgrading your weapons with Smithing Stones increases damage much more than leveling raw attributes early on.",
        "Use Golden Seeds and Sacred Tears to boost flask charge amounts and healing efficiency immediately.",
        "Do not hold on to large amounts of Runes. If you feel a boss arena ahead, spend them on levels or consumables first."
      ]
    },
    {
      id: "valorant",
      title: "Valorant",
      genre: "FPS",
      coverImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600",
      description: "A 5v5 character-based tactical shooter where precise gunplay meets unique agent abilities.",
      builds: [
        {
          id: "val_setup_jett",
          name: "Jett Entry-Fragger Loadout",
          weapon: "Vandal & Sheriff",
          description: "Focuses on high-mobility site entry and aggressive operations using Cloudburst smoke to block lines of sight.",
          gear: ["Updraft (Q)", "Tailwind Dash (E)", "Blade Storm (X)"],
          stats: { mobility: "Max", precision: "High", teamPlay: "Medium" }
        }
      ],
      bossGuides: [],
      tips: [
        "Keep your crosshair at head-height at all times, predicting where enemies are likely to peek.",
        "Communicate utility timings with your team. A well-placed flash or recon bolt wins rounds.",
        "Manage your economy. Always coordinate full buys, half buys, and eco rounds with team totals."
      ]
    },
    {
      id: "league_of_legends",
      title: "League of Legends",
      genre: "MOBA",
      coverImage: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=600",
      description: "A fast-paced team strategy arena where champions battle to destroy the enemy Nexus.",
      builds: [
        {
          id: "lol_build_yasuo",
          name: "Yasuo Mid Critical Carry",
          weapon: "Infinity Edge & Immortal Shieldbow",
          description: "High-risk, high-reward builder focusing on critical strikes, wind wall defense, and sweep dashes.",
          gear: ["Berserker's Greaves", "Death's Dance", "Blade of the Ruined King"],
          stats: { attack: "10/10", defense: "4/10", mobility: "9/10" }
        }
      ],
      bossGuides: [
        {
          id: "lol_boss_baron",
          bossName: "Baron Nashor",
          difficulty: "Hard",
          strategy: [
            "Do not challenge Baron when the enemy team is fully alive and close unless you have established safe vision.",
            "The tank should stand in front of Baron to absorb his acid spit while damage dealers attack from behind.",
            "Watch out for spikes sprouting from the floor which knock up champions in a medium radius."
          ]
        }
      ],
      tips: [
        "Prioritize last-hitting minions. Gold from creep score (CS) is the most reliable way to stay ahead.",
        "Check your minimap every 5 seconds to avoid being ambushed by the enemy jungler.",
        "Wards win games. Buy Control Wards on almost every recall."
      ]
    }
  ],
  savedGuides: [
    {
      id: "guide_boss_elden_ring_1",
      userId: "u1",
      gameId: "elden_ring",
      title: "Melting Malenia with Bleed Builds",
      content: "Ensure Dex/Arc are balanced, wear the White Mask, and pop Lord of Blood's Exultation. Trigger Swarm of Flies immediately, then spam Rivers of Blood weapon skill 'Corpse Piler' during Malenia's target recovery states.",
      type: "user",
      date: "2026-06-03"
    }
  ],
  chats: [
    {
      id: "chat_demo_1",
      userId: "u1",
      gameId: "elden_ring",
      title: "Waterfowl Dance Survival",
      messages: [
        { role: "user", content: "How do I dodge Malenia's waterfowl dance?", timestamp: "2026-06-03T12:00:00Z" },
        { role: "model", content: "To dodge Malenia's Waterfowl Dance:\n1. If you have distance: Run backwards for the first two physical blade cycles, then lock on, roll forward into the third flurry, and immediately roll backward to outrange the final shockwave.\n2. In close quarters: Throw a Freeze Pot immediately to break her posture, or block the first sequence with a robust shield.", timestamp: "2026-06-03T12:01:00Z" }
      ]
    }
  ],
  news: [
    {
      id: "news_1",
      title: "Elden Ring: Shadow of the Erdtree expansion breaks player count records",
      game: "Elden Ring",
      summary: "The colossal expansion drives millions back to the Lands Between as difficult new bosses challenge even experienced players.",
      source: "GamingBeat",
      date: "2026-06-01"
    },
    {
      id: "news_2",
      title: "Valorant Patch Notes: Duelist abilities tuned for better performance",
      game: "Valorant",
      summary: "Riot Games balances key duelists to align agent selection rates, impacting map control capabilities in professional leagues.",
      source: "EsportsNews",
      date: "2026-06-03"
    }
  ],
  metrics: {
    totalInteractions: 142,
    avgLatencyMs: 380,
    apiUsageCount: 48,
    activeSessions: 3,
  }
};

// Database read & write helper utilities
function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf8");
      return initialData;
    }
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database file, returning in-memory initialData", err);
    return initialData;
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing to database file:", err);
  }
}

// Ensure database is pre-seeded on startup
readDb();

/**
 * BACKEND API ROUTES
 */

// 1. AUTHENTICATION & PROFILES
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const db = readDb();
  const user = db.users.find(
    (u: any) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );

  if (user) {
    // Clone without password for security
    const { password, ...safeUser } = user;
    res.json({ success: true, user: safeUser });
  } else {
    res.status(401).json({ success: false, message: "Invalid username or password" });
  }
});

app.post("/api/auth/register", (req, res) => {
  const { username, password, email } = req.body;
  if (!username || !password || !email) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  const db = readDb();
  const exists = db.users.some(
    (u: any) => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
  );

  if (exists) {
    return res.status(400).json({ success: false, message: "Username or email already exists" });
  }

  const newUser = {
    id: "u_" + Date.now(),
    username,
    password,
    email,
    role: "player",
    rank: "Novice",
    xp: 100,
    avatar: `https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=150`,
    savedGuides: [],
    completedAchievements: ["first_quest"],
  };

  db.users.push(newUser);
  writeDb(db);

  const { password: pw, ...safeUser } = newUser;
  res.json({ success: true, user: safeUser });
});

app.get("/api/auth/profile/:id", (req, res) => {
  const db = readDb();
  const user = db.users.find((u: any) => u.id === req.params.id);
  if (user) {
    const { password, ...safeUser } = user;
    res.json({ success: true, user: safeUser });
  } else {
    res.status(404).json({ success: false, message: "User not found" });
  }
});

app.post("/api/auth/profile/update", (req, res) => {
  const { id, rank, xp, avatar } = req.body;
  const db = readDb();
  const index = db.users.findIndex((u: any) => u.id === id);

  if (index !== -1) {
    db.users[index] = {
      ...db.users[index],
      ...(rank && { rank }),
      ...(xp !== undefined && { xp }),
      ...(avatar && { avatar }),
    };
    writeDb(db);
    const { password, ...safeUser } = db.users[index];
    res.json({ success: true, user: safeUser });
  } else {
    res.status(404).json({ success: false, message: "User not found" });
  }
});

// 2. GAMES DATABASE MANAGEMENT
app.get("/api/games", (req, res) => {
  const db = readDb();
  res.json({ success: true, games: db.games });
});

app.post("/api/games", (req, res) => {
  const { title, genre, coverImage, description } = req.body;
  if (!title || !genre || !coverImage || !description) {
    return res.status(400).json({ success: false, message: "Invalid game parameters provided" });
  }

  const db = readDb();
  const gameId = title.toLowerCase().replace(/[^a-z0-9]+/g, "_");

  const newGame = {
    id: gameId,
    title,
    genre,
    coverImage,
    description,
    builds: [],
    bossGuides: [],
    tips: ["Learn basic rotation and item options to succeed."],
  };

  db.games.push(newGame);
  writeDb(db);
  res.json({ success: true, game: newGame });
});

app.post("/api/games/:id/builds", (req, res) => {
  const { id } = req.params;
  const { name, weapon, description, gear, stats } = req.body;

  const db = readDb();
  const game = db.games.find((g: any) => g.id === id);
  if (!game) return res.status(404).json({ success: false, message: "Game not found" });

  const newBuild = {
    id: "build_" + Date.now(),
    name,
    weapon,
    description,
    gear: Array.isArray(gear) ? gear : [gear],
    stats: stats || {},
  };

  game.builds.push(newBuild);
  writeDb(db);
  res.json({ success: true, game });
});

app.post("/api/games/:id/bosses", (req, res) => {
  const { id } = req.params;
  const { bossName, difficulty, strategy } = req.body;

  const db = readDb();
  const game = db.games.find((g: any) => g.id === id);
  if (!game) return res.status(404).json({ success: false, message: "Game not found" });

  const newBoss = {
    id: "boss_" + Date.now(),
    bossName,
    difficulty,
    strategy: Array.isArray(strategy) ? strategy : [strategy],
  };

  game.bossGuides.push(newBoss);
  writeDb(db);
  res.json({ success: true, game });
});

// 3. SAVED GUIDES MANAGEMENT
app.get("/api/guides", (req, res) => {
  const db = readDb();
  res.json({ success: true, savedGuides: db.savedGuides });
});

app.post("/api/guides", (req, res) => {
  const { userId, gameId, title, content, type } = req.body;
  const db = readDb();
  const newGuide = {
    id: "guide_" + Date.now(),
    userId,
    gameId,
    title,
    content,
    type: type || "user",
    date: new Date().toISOString().split("T")[0],
  };

  db.savedGuides.push(newGuide);
  
  // Backlink guide to user's saved list
  const user = db.users.find((u: any) => u.id === userId);
  if (user) {
    if (!user.savedGuides.includes(newGuide.id)) {
      user.savedGuides.push(newGuide.id);
    }
  }

  writeDb(db);
  res.json({ success: true, guide: newGuide });
});

app.delete("/api/guides/:id", (req, res) => {
  const { id } = req.params;
  const { userId } = req.query;

  const db = readDb();
  db.savedGuides = db.savedGuides.filter((g: any) => g.id !== id);

  if (userId) {
    const user = db.users.find((u: any) => u.id === userId);
    if (user) {
      user.savedGuides = user.savedGuides.filter((gid: string) => gid !== id);
    }
  }

  writeDb(db);
  res.json({ success: true });
});

// 4. CHAT HISTORY
app.get("/api/chats", (req, res) => {
  const { userId } = req.query;
  const db = readDb();
  const chats = userId ? db.chats.filter((c: any) => c.userId === userId) : db.chats;
  res.json({ success: true, chats });
});

app.post("/api/chats", (req, res) => {
  const { userId, gameId, title, messages } = req.body;
  const db = readDb();
  const newChat = {
    id: "chat_" + Date.now(),
    userId,
    gameId,
    title,
    messages: messages || [],
  };

  db.chats.push(newChat);
  writeDb(db);
  res.json({ success: true, chat: newChat });
});

app.post("/api/chats/:id/messages", (req, res) => {
  const { id } = req.params;
  const { role, content } = req.body;

  const db = readDb();
  const chat = db.chats.find((c: any) => c.id === id);
  if (!chat) return res.status(404).json({ success: false, message: "Chat not found" });

  chat.messages.push({
    role,
    content,
    timestamp: new Date().toISOString(),
  });

  writeDb(db);
  res.json({ success: true, chat });
});

// 5. ACHIEVEMENTS & LEADERBOARDS
app.post("/api/auth/achievements/unlock", (req, res) => {
  const { userId, achievementId, xpReward } = req.body;
  const db = readDb();
  const user = db.users.find((u: any) => u.id === userId);

  if (user) {
    if (!user.completedAchievements.includes(achievementId)) {
      user.completedAchievements.push(achievementId);
      user.xp = (user.xp || 0) + (xpReward || 50);

      // Level ranks progression formula
      if (user.xp >= 5000) user.rank = "Elite Master";
      else if (user.xp >= 2500) user.rank = "Elite";
      else if (user.xp >= 1000) user.rank = "Veteran";
      else if (user.xp >= 500) user.rank = "Adept";
      else user.rank = "Novice";

      writeDb(db);
      res.json({ success: true, user });
    } else {
      res.json({ success: true, user, message: "Achievement already unlocked" });
    }
  } else {
    res.status(404).json({ success: false, message: "User not found" });
  }
});

app.get("/api/leaderboard", (req, res) => {
  const db = readDb();
  const leaderboard = db.users
    .map((u: any) => ({
      id: u.id,
      username: u.username,
      avatar: u.avatar,
      rank: u.rank,
      xp: u.xp || 100,
    }))
    .sort((a: any, b: any) => b.xp - a.xp);

  res.json({ success: true, leaderboard });
});

// 6. ADMIN MONITORING METRICS
app.get("/api/admin/metrics", (req, res) => {
  const db = readDb();
  const totalUsers = db.users.length;
  const totalGames = db.games.length;
  const totalGuides = db.savedGuides.length;

  res.json({
    success: true,
    metrics: {
      ...db.metrics,
      totalUsers,
      totalGames,
      totalGuides,
    },
  });
});

/**
 * 7. SERVER-SIDE GEMINI COMPANION INTELLIGENCE
 */

// Offline Robust Intelligence Fallback Generators to handle 429 & Quota Limitations natively
function generateStrategyFallback(prompt: string, gameId?: string, gameTitle?: string, genre?: string, difficulty?: string): string {
  const normalizedPrompt = prompt.toLowerCase();
  const db = readDb();
  
  // Try to find the matching game in our database
  let game = db.games.find((g: any) => g.id === gameId || (gameTitle && g.title.toLowerCase() === gameTitle.toLowerCase()));
  
  if (!game) {
    if (normalizedPrompt.includes("elden") || normalizedPrompt.includes("ring") || normalizedPrompt.includes("malenia") || normalizedPrompt.includes("margit") || normalizedPrompt.includes("lands between")) {
      game = db.games.find((g: any) => g.id === "elden_ring");
    } else if (normalizedPrompt.includes("valorant") || normalizedPrompt.includes("jett") || normalizedPrompt.includes("sage") || normalizedPrompt.includes("vandal")) {
      game = db.games.find((g: any) => g.id === "valorant");
    } else if (normalizedPrompt.includes("league") || normalizedPrompt.includes("lol") || normalizedPrompt.includes("yasuo") || normalizedPrompt.includes("baron") || normalizedPrompt.includes("nexus")) {
      game = db.games.find((g: any) => g.id === "league_of_legends");
    }
  }

  let content = `### 🎮 AI Tactical Co-Pilot (Standby Strategy Mode)

*Your AI Gaming Companion is currently in **Standby Strategy Mode** due to server quota limitations, serving high-fidelity strategies from our curated databases.*

`;

  if (game) {
    content += `**Game Target: ${game.title}** (${game.genre || "Action/Strategy"})\n\n`;
    
    const bossQuery = game.bossGuides?.find((b: any) => normalizedPrompt.includes(b.bossName.toLowerCase()) || normalizedPrompt.includes("boss") || normalizedPrompt.includes("defeat") || normalizedPrompt.includes("kill") || normalizedPrompt.includes("fight"));
    const buildQuery = game.builds?.find((b: any) => normalizedPrompt.includes(b.name.toLowerCase()) || normalizedPrompt.includes("build") || normalizedPrompt.includes("class") || normalizedPrompt.includes("weapon") || normalizedPrompt.includes("gear") || normalizedPrompt.includes("stats"));
    
    if (bossQuery) {
      content += `#### ⚔️ Strategic Intel: ${bossQuery.bossName} (${bossQuery.difficulty} Difficulty)\n`;
      content += `Here are the professional mechanics and counters retrieved for this encounter:\n\n`;
      bossQuery.strategy.forEach((step: string, i: number) => {
        content += `${i + 1}. **${step}**\n`;
      });
      content += `\n> *💡 Pro-Tip: Wear high physical/absorption armor and utilize passive elemental consumables to outrange key attack phases.*`;
    } else if (buildQuery) {
      content += `#### 🛠️ Meta Build Config: ${buildQuery.name}\n`;
      content += `*Description:* ${buildQuery.description || "Top tier tactical build config."}\n\n`;
      content += `- **Core Armament/Weapon:** \`${buildQuery.weapon}\`\n`;
      content += `- **Assigned Gear/Talents/Mods:** ${buildQuery.gear ? buildQuery.gear.map((g: string) => `\`${g}\``).join(", ") : "Standard loadout"}\n`;
      
      if (buildQuery.stats && Object.keys(buildQuery.stats).length > 0) {
        content += `- **Optimal Stats Configuration:**\n`;
        Object.entries(buildQuery.stats).forEach(([stat, val]) => {
          content += `  - **${stat.toUpperCase()}:** \`${val}\`\n`;
        });
      }
    } else {
      content += `#### 💡 Tactical Standby Briefing\n`;
      content += `Here are critical tips and tactics retrieved for **${game.title}**:\n\n`;
      if (game.tips && game.tips.length > 0) {
        game.tips.forEach((tip: string, i: number) => {
          content += `- **Directive ${i + 1}**: ${tip}\n`;
        });
      }
      
      if (game.builds && game.builds.length > 0) {
        content += `\n**Available Team Templates & Builds:**\n`;
        game.builds.forEach((b: any) => {
          content += `- \`${b.name}\` (Utility Weapon: ${b.weapon})\n`;
        });
      }

      if (game.bossGuides && game.bossGuides.length > 0) {
        content += `\n**Onboard Boss Encounter Databanks:**\n`;
        game.bossGuides.forEach((b: any) => {
          content += `- **${b.bossName}** (Coded as \`${b.difficulty}\` challenge level)\n`;
        });
      }
    }
  } else {
    content += `#### 🛠️ Universal Tactical Guidelines\n`;
    content += `I have registered your strategy analysis request! Here is our high-tier universal gaming advice:\n\n`;
    content += `1. **Animation and Frame Awareness**: Always analyze animation startup and recovery frames. Play defensively during cooldown states, and punish high-recovery opponents.\n\n`;
    content += `2. **Economy & Level Up Scaling**: Spend accumulated currencies beforehand. Do not hoard resources if a challenging encounter or round is imminent.\n\n`;
    content += `3. **Spatial Control and Rotation**: Keep sightline lines clear and prioritize map territory control. Coordinate with team utility or AI companion alerts.\n\n`;
    content += `4. **Information Warfare**: Deploy surveillance wards, check maps, and scout opponent patterns before launching operations.\n\n`;
    content += `\n> *🎮 Select or register more specific games in the admin tab or search queries to access customized gameplay walkthrough matrices.*`;
  }
  
  return content;
}

function generateBuildFallback(gameTitle: string, buildFocus?: string, playstyle?: string): string {
  const focus = buildFocus || "Custom Performance Optimization";
  const style = playstyle || "Balanced & Agile";
  
  let name = `${gameTitle.trim()} ${focus} Masterclass`;
  let weapons = "Tactical S-Tier Armament Core";
  let gear = ["Prosthetic Speed Enhancers", "High-efficiency Core Module", "Focus Booster Ring"];
  let stats: Record<string, string> = { agility: "90", attack: "85", defense: "70" };

  if (gameTitle.toLowerCase().includes("elden")) {
    name = `Shadow ${focus || "Scarlet Bleed"} Mastery Build`;
    weapons = "Dual Bleed Scavenger Curved Swords +25 (Seppuku Ash of War)";
    gear = ["White Mask", "Raptor's Black Feathers", "Millicent's Prosthesis", "Lord of Blood's Exultation"];
    stats = { vigor: "55", endurance: "28", dexterity: "60", arcane: "50" };
  } else if (gameTitle.toLowerCase().includes("valo")) {
    name = `Apex ${focus || "Entry-Fragger Duelist"} Config`;
    weapons = "Vandal, Sheriff + Precision Tap firing setup";
    gear = ["High-sensitivity tracking mousepads", "Tailwind dash maneuvers", "Cloudburst corner shields"];
    stats = { entrySpeed: "S-Tier", siteControl: "High", tacticalDashes: "4 per match" };
  } else if (gameTitle.toLowerCase().includes("league") || gameTitle.toLowerCase().includes("lol")) {
    name = `Infinite ${focus || "Critical Tempest"} Carry Build`;
    weapons = "Infinity Edge, Bloodthirster, Mortal Reminder";
    gear = ["Blade of the Ruined King", "Stealth Wards", "Elixir of Wrath"];
    stats = { attackSpeed: "1.85 attacks/sec", criticalChance: "100%", lifeSteal: "22%" };
  }

  let text = `### 🎮 Hybrid Strategy Build Matrix
*Generated via Standby Tactical System due to server quota limitations.*

#### 1. Build Name
**${name}**

#### 2. Main Weapon/Equipment Core
- **Primary Weapon**: \`${weapons}\`
- **Secondary / Catalyst**: \`Chambered Tactical Defense System\`

#### 3. Gear / Mods / Set Pieces
${gear.map(g => `- \`${g}\` (Provides high synergy bonuses to playstyle: *${style}*)`).join("\n")}

#### 4. Ideal Stat Distribution
`;

  Object.entries(stats).forEach(([k, v]) => {
    text += `- **${k.toUpperCase()}**: \`${v}\`\n`;
  });

  text += `
#### 5. Tactical Strategy Guide
1. **Initiate with Confidence**: Use your core skill/gear set to engage targets when they enter your territory.
2. **Resource Management**: Balance stamina recovery with burst moves. Never drain your entire reserve of points in a single offensive round.
3. **Recovery Window**: Roll or dash backwards during enemy ultimate cooldown triggers, then punish immediately with dual damage strikes.
`;

  return text;
}

// A. Chat Integration Router with Context Injection
app.post("/api/companion/chat", async (req, res) => {
  const { prompt, gameId, gameTitle, genre, difficultyRule, conversationHistory } = req.body;
  const start = Date.now();

  try {
    const db = readDb();
    
    // Increment telemetry counters
    db.metrics.totalInteractions += 1;
    db.metrics.apiUsageCount += 1;

    let sysPrompt = `You are an elite, highly knowledgeable, and friendly AI Gaming Companion. 
Your tone is professional, strategic, modern, and immersive (using clean, gaming-inspired terms without overdecorating and strictly no telemetry jargon).
You understand absolute pro-level game strategies, frames-per-second settings, loadouts, boss mechanics, character progression trees, item setups, lore, and speedrun walkthroughs.
Keep your strategies structured, clearly laid-out with lists, bullet points, statistics, or steps where beneficial.`;

    if (gameTitle) {
      sysPrompt += `\nYou are currently advising on the game: "${gameTitle}" (Genre: ${genre || "Gaming"}). Prioritize advice tailored specifically to this game's mechanics, tactics, slang, and world rules.`;
    }

    if (difficultyRule && difficultyRule !== "Normal") {
      sysPrompt += `\nTailor your strategy to player skill level: "${difficultyRule}" level. (Beginner means explain mechanical basics clearly; Pro means advanced animation cancels, target framing, and statistical meta builds).`;
    }

    // Format chat history or current prompt sequence
    let contents = "";
    if (conversationHistory && Array.isArray(conversationHistory)) {
      conversationHistory.slice(-6).forEach((msgObj: any) => {
        contents += `${msgObj.role === "user" ? "Player" : "Companion"}: ${msgObj.content}\n`;
      });
    }
    contents += `Player: ${prompt}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: sysPrompt,
      },
    });

    const latency = Date.now() - start;
    db.metrics.avgLatencyMs = Math.round((db.metrics.avgLatencyMs * 4 + latency) / 5);
    writeDb(db);

    res.json({
      success: true,
      text: response.text || "I was unable to analyze that query. Please ask again.",
      latencyMs: latency,
    });
  } catch (err: any) {
    console.warn("Gemini companion chat hit rate-limit or error, active auto-fallback response:", err.message);
    const fallbackText = generateStrategyFallback(prompt, gameId, gameTitle, genre, difficultyRule);
    const latency = Date.now() - start;
    
    res.json({
      success: true,
      text: fallbackText,
      latencyMs: latency,
      isFallback: true
    });
  }
});

// B. REAL-TIME GAMING NEWS (Search Grounding Integration)
app.post("/api/companion/news", async (req, res) => {
  const { gameTitle } = req.body;
  const searchQuery = gameTitle 
    ? `Gaming news, patches, and updates for "${gameTitle}" 2026`
    : `Major gaming news, releases, esports patches and gaming industry updates June 2026`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: searchQuery,
      config: {
        systemInstruction: "Synthesize the latest actual gaming announcements, developer patch notes, or esports updates into 3-4 neat items. Each item must have a bold summary header, a informative summary, and a reference to the source. Do not invent news. Be objective and professional.",
        tools: [{ googleSearch: {} }],
      },
    });

    // Extract grounding URLs and titles securely to render as clickable links
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = chunks ? chunks.map((chunk: any) => ({
      title: chunk.web?.title || "Gaming Resource",
      url: chunk.web?.uri || "#"
    })).filter((s: any) => s.url !== "#") : [];

    res.json({
      success: true,
      content: response.text || "No news summaries could be fetched from the search engine. Please retry.",
      sources,
    });
  } catch (err: any) {
    console.warn("Search Grounding news error, serving local curated gaming news:", err.message);
    try {
      const db = readDb();
      const localNews = gameTitle
        ? db.news.filter((n: any) => n.game.toLowerCase().includes(gameTitle.toLowerCase()))
        : db.news;
      
      let synthContent = "### 📰 Curated Gaming Intel (Standby Archives)\n\n*Live search feeds are currently rate-limited. Serving top tactical updates from our onboard cache:*\n\n";
      localNews.forEach((item: any) => {
        synthContent += `#### 🔹 ${item.title}\n`;
        synthContent += `* **Game:** ${item.game} | **Source:** ${item.source} | **Date:** ${item.date}\n`;
        synthContent += `* ${item.summary}\n\n`;
      });

      res.json({
        success: true,
        content: synthContent,
        sources: [
          { title: "Onboard Strategy Cache", url: "#" }
        ],
        isFallback: true
      });
    } catch (fallbackErr: any) {
      res.json({
        success: true,
        content: "### 📰 Curated Gaming Intel (Standby Archives)\n\n*Our Live feeds are busy. Check your network adapter configurations or update your Gemini key in the settings panel to get real-time search trends.*",
        sources: [],
        isFallback: true
      });
    }
  }
});

// C. COMPANION STRATEGY & CHARACTER BUILD GENERATOR
app.post("/api/companion/generate-build", async (req, res) => {
  const { gameTitle, buildFocus, playstyle } = req.body;

  try {
    const prompt = `Generate a fully optimized, high-tier strategy build description for "${gameTitle}".
Focus Area: "${buildFocus || "META Optimization"}"
Playstyle: "${playstyle || "Agressive and High DPS"}"

Return the response exactly structured with standard text (using markdown) covering:
1. Build Name
2. Main Weapon/Equipment Core
3. Gear/Mods/Set pieces
4. Ideal Stat Distribution (if applicable)
5. Tactical Strategy Guide (how to utilize this loadout effectively relative to active playstyles).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite, highly detailed esports analyst who defines absolute build statistics and target weapon values.",
      }
    });

    res.json({
      success: true,
      buildText: response.text,
    });
  } catch (err: any) {
    console.warn("Generate build error, serving local structured strategy build:", err.message);
    const localBuildText = generateBuildFallback(gameTitle || "Generic Action RPG", buildFocus, playstyle);
    res.json({
      success: true,
      buildText: localBuildText,
      isFallback: true
    });
  }
});

/**
 * 8. VITE MIDDLEWARE SETUP FOR DEV VS PRODUCTION
 */
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Game Companion server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
