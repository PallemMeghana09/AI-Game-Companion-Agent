import React, { useState } from "react";
import { User } from "../types";
import { KeyRound, Mail, UserPlus, Gamepad2, Sparkles, ShieldCheck } from "lucide-react";

interface LoginModalProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginModal({ onLoginSuccess }: LoginModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password || (isRegister && !email)) {
      setError("Please fill in all standard requirements.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister ? { username, password, email } : { username, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.success) {
        onLoginSuccess(data.user);
      } else {
        setError(data.message || "Authentication failed. Please verify credentials.");
      }
    } catch (err: any) {
      setError("Server connection offline. Verify backing network ports.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (role: "player" | "admin") => {
    if (role === "admin") {
      setUsername("AdminCompanion");
      setPassword("adminpassword");
    } else {
      setUsername("ProGamer99");
      setPassword("password123");
    }
    setIsRegister(false);
  };

  const handleGuestLogin = () => {
    // Generate an instant guest profile
    const guestUser: User = {
      id: "guest_" + Math.random().toString(36).substr(2, 9),
      username: "Guest_Player_" + Math.floor(Math.random() * 1000),
      email: "guest@companion.io",
      role: "player",
      rank: "Novice",
      xp: 150,
      avatar: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=150",
      savedGuides: [],
      completedAchievements: ["first_quest"],
    };
    onLoginSuccess(guestUser);
  };

  return (
    <div id="login_modal_container" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-[#0b0f19] border border-cyan-500/20 rounded-2xl p-6 shadow-[0_0_50px_rgba(6,182,212,0.15)] relative overflow-hidden">
        {/* Decorative Grid Panel */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
        
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
        
        <div className="text-center mb-6 relative z-10">
          <div className="inline-flex p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl mb-3 text-cyan-400">
            <Gamepad2 className="w-8 h-8 pulse-indicator" />
          </div>
          <h2 className="text-2xl font-display font-bold text-white tracking-wider">
            {isRegister ? "CREATE USER CORE" : "TACTICAL LOGIN"}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isRegister
              ? "Establish your custom player companion record"
              : "Synchronize client dashboard parameters"}
          </p>
        </div>

        {error && (
          <div className="bg-red-950/40 border border-red-500/40 text-red-300 text-xs py-2 px-3 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1 tracking-wider">
              CODENAME / USERNAME
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Gamepad2 className="w-4 h-4" />
              </span>
              <input
                id="login_username_input"
                type="text"
                placeholder="PRO_PLAYER"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyan-500/60 text-white rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500/40 placeholder:text-slate-600 font-mono"
              />
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1 tracking-wider">
                COMMUNICATION SECURE EMAIL
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="login_email_input"
                  type="email"
                  placeholder="player@net.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyan-500/60 text-white rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500/40 placeholder:text-slate-600 font-mono"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1 tracking-wider">
              ACCESS CRYPT-KEY / PASSWORD
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <KeyRound className="w-4 h-4" />
              </span>
              <input
                id="login_password_input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyan-500/60 text-white rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500/40 placeholder:text-slate-600 font-mono"
              />
            </div>
          </div>

          <button
            id="login_submit_btn"
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-600 hover:bg-cyan-500 transition-all text-white font-display font-medium rounded-lg py-2 text-sm uppercase tracking-wider relative group"
          >
            {loading ? "COMMUNICATING CONSOLE..." : isRegister ? "RECRUIT COMPANION" : "ESTABLISH CONNECT"}
          </button>
        </form>

        {/* Quick Testing Profiles Block */}
        <div className="mt-6 border-t border-slate-900 pt-4 relative z-10">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>QUICK PROFILE CHANNELS</span>
            <Sparkles className="w-3 h-3 text-cyan-400" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              id="login_quick_player_btn"
              type="button"
              onClick={() => handleQuickLogin("player")}
              className="text-left text-xs bg-slate-950 text-slate-300 border border-slate-800/80 hover:border-violet-500/40 p-2 rounded-lg transition-all"
            >
              <div className="font-medium text-violet-400 flex items-center gap-1">
                <span>Player Sync</span>
              </div>
              <span className="text-[10px] text-slate-500">ProGamer99 / password123</span>
            </button>
            <button
              id="login_quick_admin_btn"
              type="button"
              onClick={() => handleQuickLogin("admin")}
              className="text-left text-xs bg-slate-950 text-slate-300 border border-slate-800/80 hover:border-amber-500/40 p-2 rounded-lg transition-all"
            >
              <div className="font-medium text-amber-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Admin Sync</span>
              </div>
              <span className="text-[10px] text-slate-500">AdminCompanion / adminpassword</span>
            </button>
          </div>
        </div>

        {/* Toggle option and Guest login */}
        <div className="mt-4 flex flex-col items-center justify-center space-y-2 text-xs relative z-10 border-t border-slate-900/50 pt-3">
          <button
            id="login_switch_role_btn"
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-cyan-400 hover:text-cyan-300 transition-colors uppercase tracking-[0.05em]"
          >
            {isRegister ? "← ALREADY ON RECORD? BACK TO LOGIN" : "NEW RECRUIT? REGISTER SECURITY CORE →"}
          </button>
          
          <span className="text-slate-600">OR</span>

          <button
            id="login_guest_btn"
            type="button"
            onClick={handleGuestLogin}
            className="text-slate-400 hover:text-white transition-colors border border-dashed border-slate-800 hover:border-slate-600 px-4 py-1.5 rounded-md"
          >
            LAUNCH GUEST TRIAL SESSION
          </button>
        </div>
      </div>
    </div>
  );
}
