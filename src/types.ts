export interface Build {
  id: string;
  name: string;
  weapon: string;
  description: string;
  gear: string[];
  stats?: { [key: string]: string };
}

export interface BossGuide {
  id: string;
  bossName: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Hardcore";
  strategy: string[];
}

export interface Game {
  id: string;
  title: string;
  genre: "FPS" | "RPG" | "MOBA" | "Battle Royale" | "Racing" | "Sports" | "Open World" | string;
  coverImage: string;
  description: string;
  builds: Build[];
  bossGuides: BossGuide[];
  tips: string[];
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: "player" | "admin";
  rank: string;
  xp: number;
  avatar: string;
  savedGuides: string[];
  completedAchievements: string[];
}

export interface SavedGuide {
  id: string;
  userId: string;
  gameId: string;
  title: string;
  content: string;
  type: "user" | "ai";
  date: string;
}

export interface Message {
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  gameId: string;
  title: string;
  messages: Message[];
}

export interface NewsItem {
  id: string;
  title: string;
  game: string;
  summary: string;
  source: string;
  date: string;
}

export interface LeaderboardItem {
  id: string;
  username: string;
  avatar: string;
  rank: string;
  xp: number;
}

export interface CompanionMetrics {
  totalInteractions: number;
  avgLatencyMs: number;
  apiUsageCount: number;
  activeSessions: number;
  totalUsers?: number;
  totalGames?: number;
  totalGuides?: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  xpValue: number;
  icon: string;
}

export const SYSTEM_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: "first_quest",
    title: "Initiated Entry",
    description: "Welcome to the Gaming Companion matrix.",
    xpValue: 100,
    icon: "ShieldAlert"
  },
  {
    id: "strategy_enthusiast",
    title: "Grand Tactician",
    description: "Inquire about strategic build optimizations or direct guide saves.",
    xpValue: 250,
    icon: "Target"
  },
  {
    id: "news_analyst",
    title: "Meta News Insider",
    description: "Consult live search-grounded gaming news updates for current patches.",
    xpValue: 150,
    icon: "Globe"
  },
  {
    id: "boss_slayer",
    title: "Boss Executioner",
    description: "Consult walkthrough tips for fighting hard or core level bosses.",
    xpValue: 300,
    icon: "Flame"
  },
  {
    id: "admin_power",
    title: "World Architect",
    description: "Utilize administrator controls to register new expansions or games.",
    xpValue: 500,
    icon: "Crown"
  }
];
