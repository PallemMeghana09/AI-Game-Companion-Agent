# Remix: AI Game Companion Agent

An intelligent, full-stack **AI Gaming Companion Agent** that delivers real-time gaming news, custom-tailored tactical builds, immersive boss walkthroughs, administrative worldbuilding controls, and a gamified experience ranking engine. Powered by React 19, Express, Tailwind CSS v4, and the **Google Gemini SDK** with Google Search Grounding.

---

## 🚀 Key Features

*   💬 **Intelligent Game Companion Chat**: Context-aware AI companion chat capable of delivering customized gaming tips, lore trivia, and real-time advice tailored to any selected game and your experience level.
*   🌐 **Live News with Search Grounding**: Rest API synchronization that pulls latest news, esports results, and patch notes for any game by leveraging real-time Google Search grounding.
*   🗡️ **Dynamic Build Optimization**: Create character builds detailing core weapons, stats, and gears based on custom playstyles and focuses (e.g. "Full DPS Dexterity/Arcane").
*   👹 **Tactical Boss Walkthroughs**: Seamless, interactive strategies and guides to execute hard or hardcore bosses like *Malenia, Blade of Miquella* or *Margit, the Fell Omen*.
*   🏆 **Gamified Achievements & Leaderboards**: Complete system quests and consulting actions to earn experience points (XP), rise through competitive ranks (from Player to Elite), and watch your standing update live.
*   👑 **Admin Dashboard & Metrics**: Comprehensive command center for administrators to add custom game franchises, insert boss walkthroughs, configure weapon builds, and review latency or API usage statistics.

---

## 🛠️ Technology Stack

*   **Frontend**: 
    *   [React 19](https://react.dev/) — Declarative UI with state synchronizations.
    *   [Tailwind CSS v4](https://tailwindcss.com/) — High-speed utility-first design utilizing modern native properties.
    *   [motion/react](https://github.com/motiondivision/motion) — Fluid animations and micro-interaction states.
    *   [Lucide React](https://lucide.dev/) — High-fidelity developer icons.
*   **Backend**:
    *   [Express](https://expressjs.com/) — Minimalist server routing and custom proxy endpoints.
    *   [Google GenAI SDK](https://github.com/google/generative-ai-js) — Integrates Google's Gemini models securely on the server side using the `@google/genai` library.
    *   [tsx/esbuild](https://github.com/esbuild/esbuild) — Extremely fast TypeScript execution in development and unified CommonJS bundling for production.
*   **Database**:
    *   Local JSON database store (`/data/db.json`) simulating robust multi-user transactional persistence with auto-seeding.

---

## 📂 Project Structure

```text
├── data/
│   └── db.json               # Local simulated database store (automatically seeded)
├── src/
│   ├── components/
│   │   └── LoginModal.tsx    # Responsive user authentication layout
│   ├── App.tsx               # Main application panel, tab manager, and client-side logic
│   ├── index.css             # Tailwind v4 configuration, font imports, and glassmorphism classes
│   ├── main.tsx              # Application layout root
│   └── types.ts              # Global TypeScript interfaces and achievements list
├── .env.example              # Template containing required environment credentials
├── index.html                # Main SPA web entry point
├── metadata.json             # Applet descriptor containing permissions and capability flags
├── package.json              # Main project dependencies and script declarations
├── server.ts                 # Full-stack developer Express API server & Gemini provider
├── tsconfig.json             # TypeScript rules definition
└── vite.config.ts            # Vite bundler, path aliases, HMR configuration
```

---

## ⚙️ Configuration & Environment

To run the application, configure your credentials by copying `.env.example` to `.env`:

```bash
# Copy template file
cp .env.example .env
```

Define the following parameters:

*   `GEMINI_API_KEY`: A valid Google AI Studio Gemini API Key required for handling server-side AI chats and search-grounding news retrievals.
*   `APP_URL`: Self-referential URL where this companion applet is served (defaults to the Cloud Run deployment environment).

---

## 🏃 Getting Started

### 1. Install Dependencies
Run npm installer to fetch server and client node modules:
```bash
npm install
```

### 2. Launch Development Server
Boot up the fast Express server alongside Vite asset-serving middleware on port `3000`:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser to view the application.

### 3. Build & Bundle for Production
Vite pre-compiles client assets into static assets, and esbuild bundles the backend codebase to standard Node CJS:
```bash
npm run build
```

### 4. Direct Service Start
Once built, launch the production server:
```bash
npm run start
```
