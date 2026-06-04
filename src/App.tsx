import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Gamepad2, Trophy, Sparkles, ShieldCheck, Crown, LogOut, Plus, Search, Send, 
  Volume2, VolumeX, Bookmark, BookOpen, Cpu, Layers, Activity, Check, Trash2, 
  Flame, Target, Globe, ArrowRight, Play, Info, AlertTriangle, RefreshCw
} from "lucide-react";
import LoginModal from "./components/LoginModal";
import { 
  User, Game, Build, BossGuide, SavedGuide, NewsItem, 
  LeaderboardItem, CompanionMetrics, SYSTEM_ACHIEVEMENTS, ChatSession, Message 
} from "./types";

export default function App() {
  // Authentication & Profile States
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "chat" | "builds" | "walkthroughs" | "archive" | "leaderboard" | "admin">("dashboard");
  const [notification, setNotification] = useState<{ message: string; type: "success" | "info" | "achievement" } | null>(null);

  // App Database States
  const [games, setGames] = useState<Game[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [metrics, setMetrics] = useState<CompanionMetrics | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [savedGuides, setSavedGuides] = useState<SavedGuide[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);

  // Selected Active Game / Custom Context
  const [selectedGameId, setSelectedGameId] = useState<string>("elden_ring");
  const [playerSkill, setPlayerSkill] = useState<"Beginner" | "Intermediate" | "Pro">("Intermediate");

  // Chat/Companion States
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [listening, setListening] = useState(false);

  // AI Build Generation Parameters
  const [buildFocus, setBuildFocus] = useState("Full DPS Dexterity/Arcane");
  const [playstyle, setPlaystyle] = useState("Aggressive boss melting");
  const [generatedBuild, setGeneratedBuild] = useState<string>("");
  const [generatingBuild, setGeneratingBuild] = useState(false);

  // Walkthrough / Boss Guide State
  const [activeDetailBoss, setActiveDetailBoss] = useState<BossGuide | null>(null);

  // Admin Custom Addition States
  const [newGameTitle, setNewGameTitle] = useState("");
  const [newGameGenre, setNewGameGenre] = useState("RPG");
  const [newGameCover, setNewGameCover] = useState("");
  const [newGameDesc, setNewGameDesc] = useState("");
  const [adminAddSuccess, setAdminAddSuccess] = useState("");

  const [newBuildName, setNewBuildName] = useState("");
  const [newBuildWeapon, setNewBuildWeapon] = useState("");
  const [newBuildDesc, setNewBuildDesc] = useState("");
  const [newBuildGear, setNewBuildGear] = useState("");
  const [newBuildStats, setNewBuildStats] = useState("");

  const [newBossName, setNewBossName ] = useState("");
  const [newBossDiff, setNewBossDiff] = useState<"Easy" | "Medium" | "Hard" | "Hardcore">("Hard");
  const [newBossStrategy, setNewBossStrategy] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load General App Data
  useEffect(() => {
    fetchGames();
    fetchLeaderboard();
    fetchMetrics();
    if (user) {
      fetchSavedGuides();
      fetchChats();
    }
  }, [user]);

  // Handle auto scroll on chats
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, currentChatId, chatLoading]);

  // Clear system alert flags
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message: string, type: "success" | "info" | "achievement" = "info") => {
    setNotification({ message, type });
  };

  /**
   * DATA FETCHING ACTIONS
   */
  const fetchGames = async () => {
    try {
      const res = await fetch("/api/games");
      const data = await res.json();
      if (data.success) {
        setGames(data.games);
      }
    } catch (err) {
      console.error("Error fetching games:", err);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      if (data.success) {
        setLeaderboard(data.leaderboard);
      }
    } catch (err) {
      console.error("Error fetching leaderboard:", err);
    }
  };

  const fetchMetrics = async () => {
    try {
      const res = await fetch("/api/admin/metrics");
      const data = await res.json();
      if (data.success) {
        setMetrics(data.metrics);
      }
    } catch (err) {
      console.error("Error fetching metrics:", err);
    }
  };

  const fetchSavedGuides = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/guides`);
      const data = await res.json();
      if (data.success) {
        const userGuides = data.savedGuides.filter((g: SavedGuide) => g.userId === user.id);
        setSavedGuides(userGuides);
      }
    } catch (err) {
      console.error("Error fetching saved guides:", err);
    }
  };

  const fetchChats = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/chats?userId=${user.id}`);
      const data = await res.json();
      if (data.success) {
        setChats(data.chats);
        if (data.chats.length > 0 && !currentChatId) {
          setCurrentChatId(data.chats[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching chats:", err);
    }
  };

  const syncGroundingNews = async (gameTitle?: string) => {
    setNewsLoading(true);
    try {
      const response = await fetch("/api/companion/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameTitle })
      });
      const data = await response.json();
      if (data.success) {
        // Build items based on grounding outcome
        const mockNewsItem: NewsItem = {
          id: "grounding_" + Date.now(),
          title: gameTitle ? `Live ${gameTitle} Updates Resolved` : "Global Esports Patch Analysis",
          game: gameTitle || "All Active Channels",
          summary: data.content,
          source: data.sources?.[0]?.title || "Aegis Search Grounding Hub",
          date: new Date().toISOString().split("T")[0]
        };
        setNews([mockNewsItem, ...news]);
        showNotification("Grounding telemetry synchronized flawlessly.", "success");
        unlockAchievement("news_analyst", 150);
      }
    } catch (err) {
      showNotification("News engine synchronization failed.", "info");
    } finally {
      setNewsLoading(false);
    }
  };

  /**
   * ACHIEVEMENT SYSTEM ENGINE
   */
  const unlockAchievement = async (achievementId: string, xpReward: number) => {
    if (!user) return;
    if (user.completedAchievements.includes(achievementId)) return;

    try {
      const res = await fetch("/api/auth/achievements/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          achievementId,
          xpReward
        })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        const ach = SYSTEM_ACHIEVEMENTS.find(a => a.id === achievementId);
        showNotification(
          `ACHIEVEMENT ENCRYPTED: +${xpReward} XP! Opened Badge: ${ach?.title || achievementId}`, 
          "achievement"
        );
        fetchLeaderboard();
      }
    } catch (err) {
      console.error("Error unlocking achievement:", err);
    }
  };

  /**
   * REALT-TIME COMPANION CHAT ACTIONS
   */
  const handleStartNewChat = async () => {
    if (!user) return;
    const currentGame = games.find(g => g.id === selectedGameId);
    const title = `Insight with ${currentGame ? currentGame.title : "Active Companion"}`;
    
    try {
      const response = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          gameId: selectedGameId,
          title,
          messages: []
        })
      });
      const data = await response.json();
      if (data.success) {
        setChats([data.chat, ...chats]);
        setCurrentChatId(data.chat.id);
        showNotification("New interactive stream established.", "success");
      }
    } catch (err) {
      console.error("Error initiating chat:", err);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || !user || chatLoading) return;

    // Check configuration warnings for Gemini Key usage
    const textQuery = chatInput;
    setChatInput("");

    let chatId = currentChatId;
    if (!chatId) {
      // Build one first if none exists
      await handleStartNewChat();
      // Look up generated ID
      const updatedChats = await (await fetch(`/api/chats?userId=${user.id}`)).json();
      if (updatedChats.success && updatedChats.chats.length > 0) {
        chatId = updatedChats.chats[0].id;
        setCurrentChatId(chatId);
      } else {
        showNotification("Initialize the matrix stream first.", "info");
        return;
      }
    }

    setChatLoading(true);

    // Save prompt to database
    try {
      await fetch(`/api/chats/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "user", content: textQuery })
      });
      
      // Update client session state instantly
      setChats(prev => prev.map(c => {
        if (c.id === chatId) {
          return {
            ...c,
            messages: [...c.messages, { role: "user", content: textQuery, timestamp: new Date().toISOString() }]
          };
        }
        return c;
      }));

    } catch (err) {
      console.error(err);
    }

    // Call server API which calls Gemini securely
    const activeGameObj = games.find(g => g.id === selectedGameId);
    const currentChatSession = chats.find(c => c.id === chatId);

    try {
      const response = await fetch("/api/companion/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textQuery,
          gameId: selectedGameId,
          gameTitle: activeGameObj?.title,
          genre: activeGameObj?.genre,
          difficultyRule: playerSkill,
          conversationHistory: currentChatSession ? currentChatSession.messages : []
        })
      });

      const data = await response.json();
      if (data.success && chatId) {
        // Save model's response to backend
        await fetch(`/api/chats/${chatId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: "model", content: data.text })
        });

        // Update local state and trigger speak synthesis if unmuted
        setChats(prev => prev.map(c => {
          if (c.id === chatId) {
            return {
              ...c,
              messages: [...c.messages, { role: "model", content: data.text, timestamp: new Date().toISOString() }]
            };
          }
          return c;
        }));

        if (!isMuted) {
          speakText(data.text);
        }

        // Unlock strategy analyst award
        unlockAchievement("strategy_enthusiast", 250);

      } else {
        // Handle configuration warnings gracefully
        const errorMsg = data.message || "Esports network link timed out. Configure key values in Settings.";
        setChats(prev => prev.map(c => {
          if (c.id === chatId) {
            return {
              ...c,
              messages: [...c.messages, { role: "model", content: `⚙️ [SYSTEM CONGESTION] ${errorMsg}\n\nPlease verify that your GEMINI_API_KEY is correctly set in your environment file, or try again in a moment.`, timestamp: new Date().toISOString() }]
            };
          }
          return c;
        }));
      }
    } catch (err) {
      showNotification("Interactive uplink errored.", "info");
    } finally {
      setChatLoading(false);
      fetchMetrics();
    }
  };

  /**
   * VOICE SYNTHESIS AND VOICE COMMANDS INPUT
   */
  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      // Remove markdowns from text
      const cleanText = text.replace(/[*_#`\-]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText.substring(0, 240));
      utterance.rate = 1.05;
      utterance.pitch = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleStartListening = () => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const recognition = new ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setListening(true);
        showNotification("Tactical transmitter active. Speak strategy query...", "success");
      };

      recognition.onerror = () => {
        setListening(false);
        showNotification("Speech feed interrupted.", "info");
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognition.onresult = (event: any) => {
        const SpeechResult = event.results[0][0].transcript;
        setChatInput(SpeechResult);
        showNotification(`Captured command: "${SpeechResult}"`, "success");
      };

      recognition.start();
    } else {
      showNotification("Web Voice input not supported on client iframe. Please use text input.", "info");
    }
  };

  /**
   * AI BUILD GENERATOR ACTION
   */
  const handleGenerateBuild = async () => {
    if (!user) return;
    const currentGame = games.find(g => g.id === selectedGameId);
    if (!currentGame) return;

    setGeneratingBuild(true);
    setGeneratedBuild("");

    try {
      const response = await fetch("/api/companion/generate-build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameTitle: currentGame.title,
          buildFocus,
          playstyle
        })
      });

      const data = await response.json();
      if (data.success) {
        setGeneratedBuild(data.buildText);
        showNotification("Elite tactical loadout compiled.", "success");
        unlockAchievement("strategy_enthusiast", 250);
      } else {
        showNotification("Build compiling failed. Check credentials.", "info");
      }
    } catch (err) {
      showNotification("Mainframe database error.", "info");
    } finally {
      setGeneratingBuild(false);
    }
  };

  const handleSaveGeneratedBuildAsGuide = async () => {
    if (!user || !generatedBuild) return;
    const currentGame = games.find(g => g.id === selectedGameId);

    try {
      const res = await fetch("/api/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          gameId: selectedGameId,
          title: `Optimized AI Build: ${buildFocus}`,
          content: generatedBuild,
          type: "ai"
        })
      });
      const data = await res.json();
      if (data.success) {
        showNotification("Guide encoded and cataloged into Saved Tactics.", "success");
        fetchSavedGuides();
      }
    } catch (err) {
      showNotification("Could not record tactic.", "info");
    }
  };

  /**
   * ADMIN DATABASE REGISTER ACTIONS
   */
  const handleAdminAddGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGameTitle || !newGameGenre || !newGameCover || !newGameDesc) {
      setAdminAddSuccess("Please fill in all game properties.");
      return;
    }

    try {
      const response = await fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newGameTitle,
          genre: newGameGenre,
          coverImage: newGameCover,
          description: newGameDesc
        })
      });
      const data = await response.json();
      if (data.success) {
        setAdminAddSuccess(`Expansion successfully registered: ${data.game.title}`);
        fetchGames();
        unlockAchievement("admin_power", 500);
        // Clear forms
        setNewGameTitle("");
        setNewGameCover("");
        setNewGameDesc("");
      } else {
        setAdminAddSuccess("Database denied entry: " + data.message);
      }
    } catch (err) {
      setAdminAddSuccess("Uplink failed.");
    }
  };

  const handleAdminAddBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBuildName || !newBuildWeapon || !newBuildDesc) {
      showNotification("Please provide adequate configuration specs.", "info");
      return;
    }

    try {
      const response = await fetch(`/api/games/${selectedGameId}/builds`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newBuildName,
          weapon: newBuildWeapon,
          description: newBuildDesc,
          gear: newBuildGear ? newBuildGear.split(",").map(i => i.trim()) : [],
          stats: newBuildStats ? JSON.parse(newBuildStats) : {}
        })
      });
      const data = await response.json();
      if (data.success) {
        showNotification("Build scheme injected successfully.", "success");
        fetchGames();
        setNewBuildName("");
        setNewBuildWeapon("");
        setNewBuildDesc("");
        setNewBuildGear("");
        setNewBuildStats("");
      }
    } catch (err) {
      showNotification("Error submitting build: Verify parameters", "info");
    }
  };

  const handleAdminAddBoss = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBossName || !newBossStrategy) {
      showNotification("Provide all necessary strategies.", "info");
      return;
    }

    try {
      const response = await fetch(`/api/games/${selectedGameId}/bosses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bossName: newBossName,
          difficulty: newBossDiff,
          strategy: newBossStrategy.split("\n").map(s => s.trim()).filter(s => s.length > 0)
        })
      });
      const data = await response.json();
      if (data.success) {
        showNotification("Boss threat cataloged into battle systems.", "success");
        fetchGames();
        setNewBossName("");
        setNewBossStrategy("");
      }
    } catch (err) {
      showNotification("Error mapping boss danger parameters.", "info");
    }
  };

  /**
   * GUIDE MANAGEMENT
   */
  const handleSaveWalkthrough = async (boss: BossGuide) => {
    if (!user) return;
    const currentGame = games.find(g => g.id === selectedGameId);
    
    try {
      const res = await fetch("/api/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          gameId: selectedGameId,
          title: `Boss Strategy: ${boss.bossName}`,
          content: `Difficulty: ${boss.difficulty}\n\nTactical Protocol:\n${boss.strategy.map((s, i) => `${i+1}. ${s}`).join("\n")}`,
          type: "user"
        })
      });
      const data = await res.json();
      if (data.success) {
        showNotification(`Tactics for ${boss.bossName} archived.`, "success");
        fetchSavedGuides();
        unlockAchievement("boss_slayer", 300);
      }
    } catch (err) {
      showNotification("Error copying boss instructions.", "info");
    }
  };

  const handleDeleteGuide = async (id: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/guides/${id}?userId=${user.id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        showNotification("Tactic archive updated, item destroyed.", "success");
        fetchSavedGuides();
      }
    } catch (err) {
      showNotification("Deletion blocked by firewalls.", "info");
    }
  };

  // Logout routine
  const handleLogout = () => {
    setUser(null);
    setCurrentChatId(null);
    setChats([]);
    setSavedGuides([]);
    showNotification("Telemetry secure. Session ended.", "info");
  };

  // Helper active game summary
  const activeGame = games.find(g => g.id === selectedGameId) || games[0];

  return (
    <div className="min-h-screen relative flex flex-col overflow-x-hidden font-sans bg-[#05050a] text-slate-100">
      
      {/* Dynamic Frosted Bg Mesh */}
      <div className="bg-mesh" />

      {/* Floating System Notification Card */}
      {notification && (
        <div 
          className={`fixed top-4 right-4 z-50 flex items-center gap-3 py-3 px-5 rounded-xl border backdrop-blur-lg shadow-2xl transition-all duration-300 max-w-sm ${
            notification.type === "success" 
              ? "bg-[#06b6d4]/10 border-[#06b6d4]/40 text-cyan-200" 
              : notification.type === "achievement"
              ? "bg-[#e11d48]/10 border-[#e11d48]/40 text-rose-200"
              : "bg-white/5 border-white/10 text-white"
          }`}
        >
          <div className="relative">
            {notification.type === "achievement" ? (
              <Trophy className="w-5 h-5 text-rose-400 animate-bounce" />
            ) : (
              <Sparkles className="w-5 h-5 text-cyan-400" />
            )}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {notification.type === "achievement" ? "SYSTEM ACCOMPLISHMENT" : "TACTICAL NOTE"}
            </p>
            <p className="text-sm font-medium">{notification.message}</p>
          </div>
        </div>
      )}

      {!user ? (
        <LoginModal onLoginSuccess={(u) => {
          setUser(u);
          showNotification(`Synchronized codename ${u.username}. Node access active.`, "success");
        }} />
      ) : (
        <div id="companion_workspace_layout" className="flex-1 flex flex-col md:flex-row max-w-[1600px] w-full mx-auto p-4 gap-4 box-border">
          
          {/* NAVIGATION SIDEBAR */}
          <aside className="w-full md:w-[280px] shrink-0 glass p-5 flex flex-col gap-6 select-none relative overflow-hidden">
            
            {/* Title / Brand Header */}
            <div className="flex items-center gap-3 pb-4 border-b border-white/5">
              <div className="w-10 h-10 bg-gradient-to-tr from-[#00f2ff] to-[#ff00e5] rounded-xl flex items-center justify-center shadow-lg relative">
                <Gamepad2 className="w-5 h-5 text-white" />
                <div className="absolute inset-0 bg-white/20 rounded-xl blur-sm -z-10" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold tracking-wider font-display uppercase">AEGIS <span className="accent-cyan">CORES</span></span>
                <span className="text-[10px] text-slate-400 font-mono">v3.5 Companion</span>
              </div>
            </div>

            {/* Custom Interactive Player Badge */}
            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center gap-3 relative overflow-hidden group">
              <img 
                src={user.avatar} 
                alt="Player avatar" 
                className="w-11 h-11 rounded-full object-cover border border-[#00f2ff]/30 shadow-md transform group-hover:scale-105 transition-transform"
                onClick={() => {
                  const urls = [
                    "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=150",
                    "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&q=80&w=150",
                    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150"
                  ];
                  const nextUrl = urls[(urls.indexOf(user.avatar) + 1) % urls.length];
                  fetch("/api/auth/profile/update", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: user.id, avatar: nextUrl })
                  })
                  .then(r => r.json())
                  .then(data => {
                    if (data.success) {
                      setUser(data.user);
                      showNotification("Telemetry avatar updated.", "success");
                    }
                  });
                }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <h4 className="text-sm font-bold truncate text-white">{user.username}</h4>
                  {user.role === "admin" && <Crown className="w-3.5 h-3.5 text-amber-400 min-w-4" />}
                </div>
                <p className="text-[11px] text-cyan-400 font-mono uppercase tracking-wider">{user.rank}</p>
                <div className="flex items-center gap-1 mt-1">
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#00f2ff] to-[#ff00e5]" 
                      style={{ width: `${Math.min(100, (user.xp / 5000) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono font-bold">{user.xp}XP</span>
                </div>
              </div>
            </div>

            {/* Main Tabs Navigation */}
            <nav className="flex flex-col gap-1.5 flex-1 select-none">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#00f2ff] px-2 mb-1">Navigation Modules</span>
              
              <button 
                id="tab_dashboard"
                onClick={() => setActiveTab("dashboard")}
                className={`py-2 px-3 text-sm rounded-xl flex items-center gap-3 transition-colors ${
                  activeTab === "dashboard" 
                    ? "bg-white/10 text-white font-medium border-l-2 border-[#00f2ff]" 
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Dashboard Home</span>
              </button>

              <button 
                id="tab_chat"
                onClick={() => setActiveTab("chat")}
                className={`py-2 px-3 text-sm rounded-xl flex items-center gap-3 transition-colors ${
                  activeTab === "chat" 
                    ? "bg-white/10 text-white font-medium border-l-2 border-[#00f2ff]" 
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <Cpu className="w-4 h-4" />
                <span>AI Tactics chat</span>
              </button>

              <button 
                id="tab_builds"
                onClick={() => setActiveTab("builds")}
                className={`py-2 px-3 text-sm rounded-xl flex items-center gap-3 transition-colors ${
                  activeTab === "builds" 
                    ? "bg-white/10 text-white font-medium border-l-2 border-[#00f2ff]" 
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Loadout Compiler</span>
              </button>

              <button 
                id="tab_walkthroughs"
                onClick={() => setActiveTab("walkthroughs")}
                className={`py-2 px-3 text-sm rounded-xl flex items-center gap-3 transition-colors ${
                  activeTab === "walkthroughs" 
                    ? "bg-white/10 text-white font-medium border-l-2 border-[#00f2ff]" 
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Boss walk-throughs</span>
              </button>

              <button 
                id="tab_archive"
                onClick={() => setActiveTab("archive")}
                className={`py-2 px-3 text-sm rounded-xl flex items-center gap-3 transition-colors ${
                  activeTab === "archive" 
                    ? "bg-white/10 text-white font-medium border-l-2 border-[#00f2ff]" 
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>Saved Tactics</span>
              </button>

              <button 
                id="tab_leaderboard"
                onClick={() => setActiveTab("leaderboard")}
                className={`py-2 px-3 text-sm rounded-xl flex items-center gap-3 transition-colors ${
                  activeTab === "leaderboard" 
                    ? "bg-white/10 text-white font-medium border-l-2 border-[#00f2ff]" 
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <Trophy className="w-4 h-4" />
                <span>Leaderboards</span>
              </button>

              {user.role === "admin" && (
                <>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#ff00e5] px-2 mt-4 mb-1">Overlord Controls</span>
                  <button 
                    id="tab_admin"
                    onClick={() => setActiveTab("admin")}
                    className={`py-2 px-3 text-sm rounded-xl flex items-center gap-3 transition-colors ${
                      activeTab === "admin" 
                        ? "bg-white/10 text-white font-medium border-l-2 border-[#ff00e5]" 
                        : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    <Crown className="w-4 h-4 text-[#ff00e5]" />
                    <span>Expansion Chamber</span>
                  </button>
                </>
              )}
            </nav>

            <div className="mt-auto pt-4 border-t border-white/5 flex flex-col gap-3">
              <div className="flex items-center justify-between px-2 text-xs text-slate-500">
                <span>Active Channel:</span>
                <span className="accent-cyan font-bold">{playerSkill}</span>
              </div>
              <button 
                id="logout_btn"
                onClick={handleLogout}
                className="w-full py-2 bg-red-950/20 hover:bg-red-950/40 border border-red-500/15 hover:border-red-500/35 text-red-300 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>DE-SYNCHRONIZE</span>
              </button>
            </div>
          </aside>

          {/* MAIN COLUMN */}
          <main className="flex-1 flex flex-col gap-4 min-w-0">
            
            {/* AMBIENT TOP CONTROL BAR */}
            <header className="glass p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase font-mono text-[#00f2ff]/60">ACTIVE PROTOCOL ZONE</span>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <Gamepad2 className="w-5 h-5 text-cyan-400" />
                  <span className="text-base font-bold font-display uppercase tracking-wide">
                    {activeGame ? activeGame.title : "SELECT GAME CHANNEL"}
                  </span>
                </div>
              </div>

              {/* Game selection selector and Skill toggle */}
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div>
                  <select 
                    id="active_game_select"
                    value={selectedGameId} 
                    onChange={(e) => {
                      setSelectedGameId(e.target.value);
                      showNotification(`Primary game environment set to ${e.target.value}.`, "info");
                    }}
                    className="bg-[#0b0f19] text-xs text-slate-200 border border-white/10 rounded-lg py-1.5 px-3 focus:outline-none focus:border-cyan-500"
                  >
                    {games.map(g => (
                      <option key={g.id} value={g.id}>{g.title}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1 bg-white/[0.03] border border-white/5 rounded-lg p-1.5 text-xs">
                  <span className="text-[10px] text-slate-500 uppercase font-bold mr-1.5">Skill Level</span>
                  <button 
                    id="skill_level_beginner"
                    onClick={() => setPlayerSkill("Beginner")}
                    className={`px-2 py-0.5 rounded ${playerSkill === "Beginner" ? "bg-cyan-500/20 text-[#00f2ff] font-bold" : "text-slate-400"}`}
                  >
                    Recruit
                  </button>
                  <button 
                    id="skill_level_intermediate"
                    onClick={() => setPlayerSkill("Intermediate")}
                    className={`px-2 py-0.5 rounded ${playerSkill === "Intermediate" ? "bg-cyan-500/20 text-[#00f2ff] font-bold" : "text-slate-400"}`}
                  >
                    Elite
                  </button>
                  <button 
                    id="skill_level_pro"
                    onClick={() => setPlayerSkill("Pro")}
                    className={`px-2 py-0.5 rounded ${playerSkill === "Pro" ? "bg-rose-500/20 text-rose-300 font-bold" : "text-slate-400"}`}
                  >
                    Pro
                  </button>
                </div>
              </div>
            </header>

            {/* TAB VIEWPORTS */}
            <AnimatePresence mode="wait">

            {/* 1. DASHBOARD PORTAL */}
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                id="viewport_dashboard"
                className="flex-1 flex flex-col lg:flex-row gap-4"
              >
                
                {/* Visual game card, Tips & live grounding news */}
                <div className="flex-1 flex flex-col gap-4">
                  {/* Selected Game Cover Banner */}
                  <div className="glass overflow-hidden relative min-h-[160px] md:min-h-[200px] flex items-end p-6 border-b border-white/10 group">
                    <div className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url(${activeGame?.coverImage || ''})` }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10" />
                    <div className="relative z-20 w-full">
                      <span className="bg-[#00f2ff]/20 text-[#00f2ff] text-[10px] uppercase font-bold px-2 py-0.5 rounded-md tracking-wider mb-2 inline-block">
                        Active Database Track
                      </span>
                      <h2 className="text-2xl md:text-3xl font-display font-medium uppercase tracking-wide stroke-black">
                        {activeGame?.title}
                      </h2>
                      <p className="text-xs text-slate-300 mt-2 max-w-xl">
                        {activeGame?.description}
                      </p>
                    </div>
                  </div>

                  {/* Grounded Live Updates Chamber */}
                  <div className="glass p-5 flex flex-col flex-1 min-h-[300px]">
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                      <div className="flex items-center gap-2">
                        <Globe className="w-5 h-5 text-[#00f2ff]" />
                        <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-200">
                          Live Grounding Channel (Latest Updates & news)
                        </h3>
                      </div>
                      <button 
                        id="news_sync_btn"
                        onClick={() => syncGroundingNews(activeGame?.title)}
                        disabled={newsLoading}
                        className="py-1 px-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-[11px] font-mono font-bold rounded-lg uppercase flex items-center gap-1 text-white transition-colors"
                      >
                        <RefreshCw className={`w-3 h-3 ${newsLoading ? 'animate-spin' : ''}`} />
                        <span>{newsLoading ? "Grounding..." : "Ground Live Notes"}</span>
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto max-h-[360px] space-y-3 pr-2 select-text">
                      {newsLoading ? (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-3">
                          <RefreshCw className="w-8 h-8 animate-spin text-[#00f2ff]" />
                          <p className="text-xs font-mono">Analyzing target game releases using real-time search engine...</p>
                        </div>
                      ) : news.length > 0 ? (
                        news.map((item, index) => (
                          <div key={item.id} className="bg-white/[0.02] border border-white/5 rounded-xl p-4 transition-all hover:bg-white/[0.04]">
                            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2">
                              <span className="font-semibold text-[#00f2ff]">{item.game}</span>
                              <span className="font-mono">{item.date}</span>
                            </div>
                            <h4 className="text-sm font-bold text-white mb-2">{item.title}</h4>
                            <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed mb-3">
                              {item.summary}
                            </p>
                            <div className="flex items-center gap-2 text-[10px]">
                              <span className="text-slate-500">Source:</span>
                              <span className="font-semibold text-[#ff00e5]">{item.source}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 gap-2">
                          <Info className="w-6 h-6 text-slate-600" />
                          <p className="text-xs">No grounded news analysis cached for current session.</p>
                          <p className="text-[10px] text-slate-600 max-w-sm">Use the "Ground Live Notes" button to perform a live Google Search fetch on {activeGame?.title || 'this game\'s'} expansion notes.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right side diagnostics and stats panels */}
                <div className="w-full lg:w-[320px] shrink-0 flex flex-col gap-4">
                  {/* System latency telemetry metrics */}
                  <div className="glass neon-border p-5 flex flex-col gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#00f2ff]">CORE LATENCY METRICS</span>
                    <div className="grid grid-cols-2 gap-3 mt-1">
                      <div className="bg-white/[0.01] border border-white/5 p-3 rounded-lg flex flex-col">
                        <span className="text-[10px] text-slate-400">Total Queries</span>
                        <span className="text-lg font-bold font-mono text-white tracking-tight">{metrics?.totalInteractions || 142}</span>
                      </div>
                      <div className="bg-white/[0.01] border border-white/5 p-3 rounded-lg flex flex-col">
                        <span className="text-[10px] text-slate-400">Response Speed</span>
                        <span className="text-lg font-bold font-mono text-[#00f2ff] tracking-tight">{metrics?.avgLatencyMs || 380}ms</span>
                      </div>
                    </div>

                    <div className="border-t border-white/5 pt-3 mt-1">
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="text-slate-400">Gemini-3.5-Flash stream</span>
                        <span className="text-emerald-400 text-[10px] uppercase font-bold flex items-center gap-1 font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-indicator" /> Online
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-snug">
                        AI analyzes your queries relative to local game context, skill parameters, and strategy builds.
                      </p>
                    </div>
                  </div>

                  {/* Dynamic Achievement badges tracker */}
                  <div className="glass p-5 flex flex-col gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">COGNITIVE COMPLETIONS</span>
                    
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
                      {SYSTEM_ACHIEVEMENTS.map(ach => {
                        const completed = user.completedAchievements.includes(ach.id);
                        return (
                          <div 
                            key={ach.id} 
                            className={`p-2.5 rounded-lg border text-xs flex gap-3 items-center ${
                              completed 
                                ? 'bg-[#00f2ff]/5 border-[#00f2ff]/30 text-white' 
                                : 'bg-white/[0.01] border-white/5 text-slate-400 opacity-60'
                            }`}
                          >
                            <div className="shrink-0 p-1 bg-white/[0.03] border border-white/10 rounded-lg">
                              <Trophy className={`w-4 h-4 ${completed ? 'text-amber-400' : 'text-slate-500'}`} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between font-bold">
                                <span className={completed ? "text-slate-200" : "text-slate-500"}>{ach.title}</span>
                                <span className="font-mono text-[9px] text-[#ff00e5]">+{ach.xpValue} XP</span>
                              </div>
                              <span className="text-[10px] text-slate-400 block truncate">{ach.description}</span>
                            </div>
                            {completed && <Check className="w-4 h-4 text-cyan-400 ml-auto shrink-0" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Daily Gaming Tips */}
                  <div className="glass p-5 flex-1 min-h-[200px]">
                    <div className="flex items-center gap-2 mb-3">
                      <Flame className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">PROTACTICS MATRIX</span>
                    </div>
                    
                    <ul className="space-y-3 text-xs text-slate-300">
                      {(activeGame?.tips || []).map((tip, index) => (
                        <li key={index} className="flex gap-2.5 items-start">
                          <span className="accent-cyan text-base leading-none">•</span>
                          <span className="leading-relaxed">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

              </motion.div>
            )}

            {/* 2. CHAT STREAM (AI STRATEGY CHAT) */}
            {activeTab === "chat" && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                id="viewport_chat"
                className="flex-1 flex flex-col glass overflow-hidden min-h-[450px]"
              >
                
                {/* Chat Session Details Bar */}
                <div className="p-4 bg-white/[0.02] border-b border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 pulse-indicator" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wide">
                        {games.find(g => g.id === selectedGameId)?.title || "Unknown Arena"} Tactics Interface
                      </h3>
                      <p className="text-[10px] text-slate-400">
                        Tailored for <span className="text-cyan-400 font-bold">{playerSkill}</span> skill setting
                      </p>
                    </div>
                  </div>

                  {/* Action row */}
                  <div className="flex items-center gap-2">
                    <button 
                      id="volume_toggle_btn"
                      onClick={() => {
                        setIsMuted(!isMuted);
                        showNotification(!isMuted ? "Synth voice output muted." : "Synth voice output enabled.", "info");
                      }}
                      className="p-1.5 bg-white/[0.04] border border-white/5 rounded-lg text-slate-300 hover:text-white"
                      title={isMuted ? "Enable Voice output" : "Mute Voice output"}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
                    </button>
                    <button 
                      id="reset_stream_btn"
                      onClick={handleStartNewChat}
                      className="py-1 px-2.5 bg-[#00f2ff]/10 hover:bg-[#00f2ff]/20 border border-[#00f2ff]/30 text-[#00f2ff] text-[10px] font-mono font-bold rounded-lg uppercase tracking-wider"
                    >
                      Reset Stream
                    </button>
                  </div>
                </div>

                {/* Message Log */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[480px]">
                  {chats.find(c => c.id === currentChatId)?.messages.map((msg, i) => (
                    <div 
                      key={i} 
                      className={`flex flex-col max-w-[85%] ${
                        msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                      }`}
                    >
                      <div 
                        className={`py-3 px-4 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap select-text ${
                          msg.role === "user"
                            ? "bg-[#00f2ff]/15 border border-[#00f2ff]/30 text-white rounded-tr-none"
                            : "bg-white/[0.04] border border-white/5 text-slate-100 rounded-tl-none"
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[9px] text-slate-500 font-mono mt-1 px-1">
                        {msg.role === "user" ? "Player Protocol" : "Aegis response"}
                      </span>
                    </div>
                  ))}

                  {chatLoading && (
                    <div className="mr-auto flex items-center gap-2 max-w-[85%] bg-white/[0.02] border border-white/5 py-3 px-4 rounded-2xl text-xs rounded-tl-none">
                      <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
                      <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                      <span className="text-slate-400 font-mono ml-2 text-[10px]">Companion resolving mechanics...</span>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* Dynamic Prompt Selector Helpers */}
                <div className="p-3 bg-black/40 border-t border-white/5 flex gap-2 overflow-x-auto whitespace-nowrap">
                  <button 
                    id="preset_prompt_1"
                    onClick={() => setChatInput(`Recommend the best character stat setup and gear in ${activeGame?.title} for a beginner.`)}
                    className="py-1 px-2.5 bg-white/[0.03] border border-white/5 rounded-lg text-[10px] text-slate-400 hover:text-white"
                  >
                    💡 Pro Stat Loadout
                  </button>
                  <button 
                    id="preset_prompt_2"
                    onClick={() => setChatInput(`Explain how to successfully defeat ${activeGame?.bossGuides?.[0]?.bossName || 'the first major boss'} of this game.`)}
                    className="py-1 px-2.5 bg-white/[0.03] border border-white/5 rounded-lg text-[10px] text-slate-400 hover:text-white"
                  >
                    ⚔️ Boss fight help
                  </button>
                  <button 
                    id="preset_prompt_3"
                    onClick={() => setChatInput(`Explain the core game mechanics of ${activeGame?.title} for beginners.`)}
                    className="py-1 px-2.5 bg-white/[0.03] border border-white/5 rounded-lg text-[10px] text-slate-400 hover:text-white"
                  >
                    🧠 Mechanic breakdown
                  </button>
                </div>

                {/* Input form */}
                <form onSubmit={handleSendMessage} className="p-3 bg-[#0b101d]/60 border-t border-white/10 flex items-center gap-2">
                  <button 
                    id="voice_command_btn"
                    type="button"
                    onClick={handleStartListening}
                    className={`p-2.5 rounded-lg ${listening ? 'bg-rose-600 animate-pulse text-white' : 'bg-white/[0.03] border border-white/5 text-slate-400 hover:text-white'}`}
                    title="Speak tactic request (Speech-to-text)"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>

                  <input 
                    id="interactive_chat_input"
                    type="text" 
                    placeholder="Ask core strategy, gear, counters, leveling maps, or pro combos..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 bg-slate-950/80 border border-slate-800 focus:border-cyan-500/50 rounded-xl py-2 px-4 text-xs text-white placeholder:text-slate-500 focus:outline-none"
                  />

                  <button 
                    id="send_chat_btn"
                    type="submit" 
                    className="bg-[#00f2ff] hover:bg-cyan-500 text-black py-2 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <span>TRANSMIT</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

              </motion.div>
            )}

            {/* 3. TACTICS & BUILD GENERATOR */}
            {activeTab === "builds" && (
              <motion.div
                key="builds"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                id="viewport_builds"
                className="flex-1 flex flex-col gap-4"
              >
                
                {/* Build Parameters Selector Form */}
                <div className="glass p-5 flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1 space-y-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">FOCUS CLASSIFICATION</label>
                    <input 
                      id="build_focus_input"
                      type="text" 
                      placeholder="e.g. Swarm Flame dexterity/faith"
                      value={buildFocus}
                      onChange={(e) => setBuildFocus(e.target.value)}
                      className="w-full bg-[#0b0f19] border border-white/10 rounded-xl py-2 px-4 text-xs text-white"
                    />
                  </div>

                  <div className="flex-1 space-y-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">PLAYSTYLE FOCUS</label>
                    <input 
                      id="playstyle_input"
                      type="text" 
                      placeholder="e.g. Glass cannon ranged wizard scaling"
                      value={playstyle}
                      onChange={(e) => setPlaystyle(e.target.value)}
                      className="w-full bg-[#0b0f19] border border-white/10 rounded-xl py-2 px-4 text-xs text-white"
                    />
                  </div>

                  <button 
                    id="request_build_compiling_btn"
                    onClick={handleGenerateBuild}
                    disabled={generatingBuild}
                    className="w-full md:w-auto bg-[#00f2ff] hover:bg-cyan-500 disabled:bg-slate-800 text-black font-display font-semibold py-2 px-6 rounded-xl text-xs uppercase tracking-wider h-[38px] flex items-center justify-center gap-2"
                  >
                    {generatingBuild ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Compiling Specs...</span>
                      </>
                    ) : (
                      <>
                        <Cpu className="w-4 h-4" />
                        <span>Compile loadout</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Build Outcome Viewport */}
                <div className="glass p-6 flex-1 min-h-[300px] flex flex-col">
                  <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      <h3 className="font-display font-medium text-sm text-slate-100 uppercase tracking-wider">Tactical Intel Output</h3>
                    </div>
                    {generatedBuild && (
                      <button 
                        id="save_ai_build_btn"
                        onClick={handleSaveGeneratedBuildAsGuide}
                        className="py-1 px-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg text-[10px] uppercase font-bold flex items-center gap-1.5"
                      >
                        <Bookmark className="w-3 h-3 text-[#00f2ff]" />
                        <span>Save to Archives</span>
                      </button>
                    )}
                  </div>

                  <div className="flex-1 bg-black/40 border border-white/5 rounded-2xl p-5 overflow-y-auto max-h-[380px] text-xs leading-relaxed select-text font-sans">
                    {generatingBuild ? (
                      <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-3">
                        <RefreshCw className="w-10 h-10 animate-spin text-cyan-400" />
                        <span className="font-mono">Extracting weapons stats, gear set parameters, and attack loops from Gemini server...</span>
                      </div>
                    ) : generatedBuild ? (
                      <div className="whitespace-pre-line text-slate-200">
                        {generatedBuild}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 space-y-2">
                        <Info className="w-8 h-8 text-slate-600" />
                        <p className="font-semibold text-slate-400">Tactical build stream is silent.</p>
                        <p className="text-[10px] text-slate-600 max-w-sm">Define build parameters above and press "COMPILE LOADOUT" to formulate custom gear synergies instantly powered by AI.</p>
                      </div>
                    )}
                  </div>
                </div>

              </motion.div>
            )}

            {/* 4. BOSS WALKTHROUGHS & GUIDE DATABASE */}
            {activeTab === "walkthroughs" && (
              <motion.div
                key="walkthroughs"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                id="viewport_walkthroughs"
                className="flex-1 flex flex-col gap-4"
              >
                
                {/* Local Preconfigured database items list */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Builds catalog list */}
                  <div className="glass p-5 flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3 block">Weapon builds cataloged ({activeGame?.builds?.length || 0})</span>
                    
                    <div className="space-y-3 overflow-y-auto max-h-[400px] pr-2">
                      {activeGame?.builds?.map((build) => (
                        <div key={build.id} className="bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                          <h4 className="font-bold text-sm text-cyan-400 mb-1">{build.name}</h4>
                          <p className="text-[10px] font-mono text-slate-500 mb-2">Primary Core: {build.weapon}</p>
                          <p className="text-xs text-slate-300 leading-relaxed mb-3">{build.description}</p>
                          
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {build.gear.map((g, gi) => (
                              <span key={gi} className="bg-white/[0.04] border border-white/5 px-2 py-0.5 rounded text-[9px] text-slate-400">
                                {g}
                              </span>
                            ))}
                          </div>

                          {build.stats && (
                            <div className="bg-black/40 p-2 rounded-lg text-[10px] font-mono grid grid-cols-3 gap-2 border border-white/5">
                              {Object.entries(build.stats).map(([k, v]) => (
                                <div key={k} className="text-center">
                                  <span className="text-slate-500 block uppercase font-bold text-[8px]">{k}</span>
                                  <span className="text-white">{v}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Boss instructions tactical profiles list */}
                  <div className="glass p-5 flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3 block">Threat Database: Boss Tactics ({activeGame?.bossGuides?.length || 0})</span>
                    
                    <div className="space-y-3 overflow-y-auto max-h-[400px] pr-2">
                      {activeGame?.bossGuides?.map((boss) => (
                        <div key={boss.id} className="bg-white/[0.02] border border-white/5 p-4 rounded-xl hover:border-cyan-500/20 transition-all">
                          <div className="flex justify-between items-center mb-1">
                            <h4 className="font-bold text-sm text-white">{boss.bossName}</h4>
                            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-md ${
                              boss.difficulty === 'Hardcore' ? 'bg-red-950/40 text-red-400 border border-red-500/20' : 'bg-amber-950/40 text-amber-400'
                            }`}>{boss.difficulty}</span>
                          </div>

                          <ul className="text-xs text-slate-300 space-y-2 mb-3 mt-2 pl-4 list-decimal">
                            {boss.strategy.map((st, sIndex) => (
                              <li key={sIndex} className="leading-relaxed">{st}</li>
                            ))}
                          </ul>

                          <button 
                            id={`save_boss_tactic_${boss.id}`}
                            onClick={() => handleSaveWalkthrough(boss)}
                            className="w-full bg-cyan-950/40 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-500/10 hover:border-cyan-500/30 font-bold py-1.5 rounded-lg text-[10px] uppercase flex items-center justify-center gap-1.5 tracking-wider"
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                            <span>Save tactics sheet</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* 5. SAVED ARCHIVES AND GUIDES */}
            {activeTab === "archive" && (
              <motion.div
                key="archive"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                id="viewport_archive"
                className="flex-1 flex flex-col glass p-5 min-h-[350px]"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Saved Tactics Library ({savedGuides.length})</span>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto max-h-[500px] pr-2 select-text">
                  {savedGuides.length > 0 ? (
                    savedGuides.map((guide) => (
                      <div key={guide.id} className="bg-white/[0.02] border border-white/5 p-4 rounded-xl flex flex-col">
                        <div className="flex items-center justify-between text-[10px] text-slate-500 mb-2">
                          <span className="uppercase font-semibold tracking-wider text-[#00f2ff]">
                            {guide.type === "ai" ? "🤖 AI loadout schema" : "🛡️ Battle sheet"}
                          </span>
                          <span className="font-mono">{guide.date}</span>
                        </div>
                        <h4 className="font-bold text-sm text-white mb-2">{guide.title}</h4>
                        <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap flex-1 min-h-[100px] mb-4">
                          {guide.content}
                        </p>

                        <button 
                          id={`delete_guide_${guide.id}`}
                          onClick={() => handleDeleteGuide(guide.id)}
                          className="w-full mt-auto bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 hover:border-red-500/40 text-red-300 text-[10px] font-bold py-1 px-3 rounded-lg uppercase flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>DECODE AND RE-PURPOSE</span>
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center text-slate-600 space-y-2">
                      <Bookmark className="w-10 h-10 text-slate-700" />
                      <p className="font-semibold text-slate-500">Archives are vacant.</p>
                      <p className="text-[10px] text-slate-600 max-w-xs">Ask the Companion questions in chat or use the Build Compile systems then choose to "Save to archives" to build your offline strategies database here.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 6. LEADERBOARDS & RANK BADGES */}
            {activeTab === "leaderboard" && (
              <motion.div
                key="leaderboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                id="viewport_leaderboard"
                className="flex-1 flex flex-col lg:flex-row gap-4"
              >
                
                {/* Global users board list */}
                <div className="flex-1 glass p-5 flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3 block">TACTICAL COMPANION LEADERS</span>
                  
                  <div className="flex-1 space-y-2 overflow-y-auto max-h-[450px] pr-2">
                    {leaderboard.map((item, index) => (
                      <div 
                        key={item.id} 
                        className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                          item.id === user.id 
                            ? 'bg-[#00f2ff]/5 border-[#00f2ff]/30 text-white shadow-md' 
                            : 'bg-white/[0.01] border-white/5 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-slate-500 w-5">#{index + 1}</span>
                          <img src={item.avatar} alt="Avatar badge" className="w-9 h-9 rounded-full object-cover border border-white/10" />
                          <div>
                            <h4 className="text-xs font-bold flex items-center gap-1">
                              {item.username}
                              {item.username === user.username && <span className="text-[9px] bg-cyan-500/20 text-cyan-300 px-1 py-0.5 rounded font-mono font-bold tracking-tight uppercase">YOU</span>}
                            </h4>
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wide">{item.rank}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-bold font-mono text-[#00f2ff]">{item.xp} XP</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Left side level explanations */}
                <div className="w-full lg:w-[320px] shrink-0 glass p-5 flex flex-col gap-4 text-xs text-slate-300">
                  <h3 className="font-display font-bold uppercase tracking-widest text-slate-300 border-b border-white/5 pb-2">Companion rank ranks table</h3>
                  
                  <div className="space-y-3 font-mono">
                    <div className="pb-2 border-b border-slate-900">
                      <span className="text-[#00f2ff] font-bold block">ELITE MASTER Ranks</span>
                      <span className="text-[10px] text-slate-500 block">Requires 5000+ XP cumulative.</span>
                    </div>
                    <div className="pb-2 border-b border-slate-900">
                      <span className="text-violet-400 font-bold block">ELITE Ranks</span>
                      <span className="text-[10px] text-slate-500 block">Requires 2500+ XP cumulative.</span>
                    </div>
                    <div className="pb-2 border-b border-slate-900">
                      <span className="text-amber-400 font-bold block">VETERAN Ranks</span>
                      <span className="text-[10px] text-slate-500 block">Requires 1000+ XP cumulative.</span>
                    </div>
                    <div className="pb-2 border-b border-slate-900">
                      <span className="text-indigo-400 font-bold block">ADEPT Ranks</span>
                      <span className="text-[10px] text-slate-500 block">Requires 500+ XP cumulative.</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block">NOVICE Ranks</span>
                      <span className="text-[10px] text-slate-500 block">Base startup tier.</span>
                    </div>
                  </div>

                  <div className="mt-auto bg-white/[0.02] border border-white/5 p-3 rounded-lg flex items-center gap-2">
                    <Info className="w-4 h-4 text-[#ff00e5]" />
                    <p className="text-[10px] text-slate-400 leading-normal">Solve strategy problems, explore hard boss guides, and sync live grounding news cards to accumulate XP and elevate core level metrics.</p>
                  </div>
                </div>

              </motion.div>
            )}

            {/* 7. ADMIN EXPANSION CHAMBER PANEL */}
            {activeTab === "admin" && user.role === "admin" && (
              <motion.div
                key="admin"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                id="viewport_admin"
                className="flex-1 flex flex-col gap-4 overflow-y-auto max-h-[500px]"
              >
                
                {/* Success report bar */}
                {adminAddSuccess && (
                  <div className="bg-[#00f2ff]/10 border border-[#00f2ff]/30 text-white text-xs py-2.5 px-4 rounded-xl text-center">
                    {adminAddSuccess}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Module A: Register dynamic expansion Game */}
                  <form onSubmit={handleAdminAddGame} className="glass p-5 flex flex-col gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#ff00e5] block border-b border-white/5 pb-1">module a: register new arena</span>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold">GAME TITLE</label>
                        <input 
                          id="admin_game_title_input"
                          type="text" 
                          placeholder="e.g. Sekiro: Shadows Die Twice"
                          value={newGameTitle}
                          onChange={(e) => setNewGameTitle(e.target.value)}
                          className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold">GENRE TYPE</label>
                        <select 
                          id="admin_game_genre_select"
                          value={newGameGenre}
                          onChange={(e) => setNewGameGenre(e.target.value)}
                          className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white"
                        >
                          <option value="RPG">RPG (Action/Dark)</option>
                          <option value="FPS">FPS (Tactical)</option>
                          <option value="MOBA">MOBA Strategy</option>
                          <option value="Battle Royale">Battle Royale</option>
                          <option value="Racing">Racing Pro</option>
                          <option value="Sports">Sports Analytics</option>
                          <option value="Open World">Open World Sandbox</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 font-bold">BANNER COVER IMAGE LINK</label>
                      <input 
                        id="admin_game_cover_input"
                        type="text" 
                        placeholder="https://images.unsplash.com/photo-..."
                        value={newGameCover}
                        onChange={(e) => setNewGameCover(e.target.value)}
                        className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 font-bold">OVERVIEW EXPLANATION</label>
                      <textarea 
                        id="admin_game_desc_input"
                        rows={3}
                        placeholder="Define general lore rules, difficulty scope, and meta mechanics detail for players."
                        value={newGameDesc}
                        onChange={(e) => setNewGameDesc(e.target.value)}
                        className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <button 
                      id="admin_add_game_btn"
                      type="submit"
                      className="w-full py-2 bg-gradient-to-r from-[#00f2ff] to-[#ff00e5] hover:opacity-90 text-black font-bold text-xs uppercase rounded-xl tracking-wider mt-2 transition-all"
                    >
                      REGISTER EXPANSION ARENA (+500 Admin XP)
                    </button>
                  </form>

                  {/* Module B: Register weapon builds for selected action game */}
                  <form onSubmit={handleAdminAddBuild} className="glass p-5 flex flex-col gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#00f2ff] block border-b border-white/5 pb-1">
                      module b: inject loadout config for {activeGame?.title}
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold">LOADOUT NAME</label>
                        <input 
                          id="admin_build_name_input"
                          type="text"
                          placeholder="e.g. Swarm Katana Dex bleed"
                          value={newBuildName}
                          onChange={(e) => setNewBuildName(e.target.value)}
                          className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold">PRIMARY CORE WEAPON</label>
                        <input 
                          id="admin_build_weapon_input"
                          type="text"
                          placeholder="e.g. Rivers of Blood +10"
                          value={newBuildWeapon}
                          onChange={(e) => setNewBuildWeapon(e.target.value)}
                          className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 font-bold">EQUIPMENT SET COMBO (comma separated)</label>
                      <input 
                        id="admin_build_gear_input"
                        type="text"
                        placeholder="White Mask, Shard of Alexander, Erdtree Talisman"
                        value={newBuildGear}
                        onChange={(e) => setNewBuildGear(e.target.value)}
                        className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 font-bold">LOADOUT STRATEGY STEPS</label>
                      <textarea 
                        id="admin_build_desc_input"
                        rows={2}
                        placeholder="Explain rotation style detailed steps..."
                        value={newBuildDesc}
                        onChange={(e) => setNewBuildDesc(e.target.value)}
                        className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <button 
                      id="admin_add_build_btn"
                      type="submit"
                      className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs uppercase rounded-xl tracking-wider transition-all"
                    >
                      INJECT LOADOUT TACTICS SCHEMA
                    </button>
                  </form>

                  {/* Module C: Inject Threat instructions */}
                  <form onSubmit={handleAdminAddBoss} className="glass p-5 flex flex-col gap-3 lg:col-span-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#00f2ff] block border-b border-white/5 pb-1">
                      module c: inject boss threats & strategies ({activeGame?.title})
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold">BOSS THREAT CODENAME</label>
                        <input 
                          id="admin_boss_name_input"
                          type="text"
                          placeholder="e.g. Radahn, Consort of Miquella"
                          value={newBossName}
                          onChange={(e) => setNewBossName(e.target.value)}
                          className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold">THREAT LEVEL RATING</label>
                        <select 
                          id="admin_boss_diff_select"
                          value={newBossDiff}
                          onChange={(e) => setNewBossDiff(e.target.value as any)}
                          className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white"
                        >
                          <option value="Easy">Standard Easy</option>
                          <option value="Medium">Medium Threat</option>
                          <option value="Hard">Legendary Hard</option>
                          <option value="Hardcore">Demonic Hardcore</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 font-bold">BATTLE PROTOCOLS (One walkthrough action sequence line per row)</label>
                      <textarea 
                        id="admin_boss_strategy_input"
                        rows={3}
                        placeholder="e.g. Dodge right during first ground shockwave.\nLeverage rot pots during the mid-fight transform delay."
                        value={newBossStrategy}
                        onChange={(e) => setNewBossStrategy(e.target.value)}
                        className="w-full bg-[#0b0f19] border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <button 
                      id="admin_add_boss_btn"
                      type="submit"
                      className="w-full py-2 bg-gradient-to-r from-violet-600 to-cyan-500 hover:opacity-90 text-white font-bold text-xs uppercase rounded-xl tracking-wider transition-all"
                    >
                      Archiving Threat Protocol Matrix
                    </button>
                  </form>
                </div>
              </motion.div>
            )}
            </AnimatePresence>

          </main>
        </div>
      )}

      {/* Decorative Outer Margin Accent Credit bar */}
      <footer className="py-4 border-t border-white/5 bg-black/60 relative z-10 text-center select-none mt-auto">
        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
          Aegis Tactics Companion • Secured under Server Session Port 3000 • Powered by Gemini Flash 
        </p>
      </footer>
    </div>
  );
}
