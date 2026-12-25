<div align="center">

# CodeVision

**See the Code. Understand It.**

An interactive programming education platform that parses source code, traces execution step by step, animates live memory & data structures in 2D/3D, explains every line in **English**, **বাংলা (Bengali)**, and **हिंदी (Hindi)**, and narrates lessons locally in the browser using **Mithi Tiny (Charvi)**.

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Backend-Express_5-101828?logo=express&logoColor=white)](https://expressjs.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)

</div>

---

## Introduction

**CodeVision** transforms static code into an interactive, teacher-style visual walkthrough. Instead of jumping straight into raw output, CodeVision introduces the topic first, walks through each execution step with synchronized code highlighting, live stack/heap memory animations, and natural multilingual narration—and lets learners export **1080p narrated tutorial videos** (`WebM`) directly from the browser.

Core learning features are **free and accessible in Guest Mode** without requiring sign-in, while optional **Firebase Authentication** lets users save projects to their account profile.

---

## Key Features

- **Teacher-Style Pre-Learning Introduction**: Explains *What We Are Learning*, *The Problem*, *Step-by-Step Plan*, *Main Goal*, and *Required Concepts* before execution begins.
- **Real Execution Tracing & Specialized Visualizers**:
  - **Variables & Stack Memory**: Live before/after values, arithmetic calculation breakdown (`CalculationPanel`), and active variable focus.
  - **Arrays & Sorting**: Indexed memory cells, active index pointers, comparisons, swaps, and sorted/unsorted regions.
  - **Linked Lists & Pointers**: Structured nodes (`data` + `next`), animated pointer redirections, dereferencing, and heap node states.
  - **Recursion & Loops**: Call stack frames, recursion depth, base case return flow, and nested loop hierarchy.
- **Multi-View Studio Player**:
  - **Video Stage**: Synchronized code spotlight, specialized visualizers, calculation panel, and live console output.
  - **3D View**: Interactive Three.js / React Three Fiber memory cubes, array rows, heap nodes, and pointer arrows.
  - **2D View & Code Flow View**: Clean stack/heap memory cards and step-by-step execution graph.
- **Synchronized Playback & 1080p Export**:
  - Master timeline (`SynchronizedVideoEngine`, `TimelineController`, `AudioTimeline`) supporting Play, Pause, Seek, Step Replay, and variable playback speeds.
  - Deterministic **1920 × 1080 @ 30 FPS** video export with embedded narration audio.
- **Guest Mode & Optional Auth**: Full editor, tracing, AI explanations, and local TTS available immediately as a guest, plus optional Google & Email/Password sign-in via Firebase.
- **Built-in Legal & Navigation**: Dedicated `/privacy-policy`, `/terms`, `Explore`, `Tutorials`, `Algorithms`, `Tools`, and `About` pages.

---

## Supported Programming Languages

CodeVision includes automatic language detection (`src/engine/languageDetector.js`) and Monaco Editor syntax support for:

| Language | Auto-Detection | Trace & Visualization Support |
| :--- | :---: | :---: |
| **C** | Yes | Variables, arrays, loops, conditions, functions, pointers, linked lists, recursion |
| **C++** | Yes | Variables, arrays, loops, conditions, functions, standard I/O |
| **Python** | Yes | Variables, lists, loops, conditions, functions, recursion |
| **Java** | Yes | Variables, arrays, loops, conditions, methods |
| **JavaScript** | Yes | Variables, arrays, loops, conditions, functions |

---

## AI Explanation & Multilingual Narration

- **Server-Side AI Teacher (`Gemini API`)**:
  - Requests are routed securely through `/api/analyze-trace` (`server/core.js` locally, `api/analyze-trace.js` on Vercel).
  - Generates beginner-friendly, step-by-step explanations tailored to the actual execution trace in:
    - **English**
    - **বাংলা (Bengali)** — natural conversational Bengali teacher phrasing
    - **हिंदी (Hindi)** — natural conversational Indian Hindi
  - Includes deterministic built-in explanations as a fallback when the AI backend is unavailable.

---

## Local Mithi Tiny TTS & Charvi Voice

CodeVision synthesizes voice narration **locally on the user's device** inside a browser Web Worker—requiring **no paid TTS API keys, cloud quotas, or per-character billing**:

- **Model**: [`Oomni/mithi-tiny`](https://huggingface.co/Oomni) running via **ONNX Runtime Web (`ort`)**, **Pyodide**, and **eSpeak NG** (`public/mithi/` & `src/engine/localMithiTts.js`).
- **Default Voice**: **Charvi** (natural Bengali female teacher voice), with multilingual support for **Bengali**, **Hindi**, and **English**.
- **Caching**: Model weights (~10 MB) and runtime assets are downloaded on first use and cached locally in the browser **Cache API** (`mithi-tiny-1`) for instant playback on repeat visits.

---

## Technologies Used

- **Frontend**: React 18, Vite 7, Tailwind CSS 3, Framer Motion, GSAP, Lucide React
- **Code Editor**: Monaco Editor (`@monaco-editor/react`)
- **3D Visualization**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **Local Voice Synthesis**: `Oomni/mithi-tiny`, ONNX Runtime Web, Pyodide, eSpeak NG
- **Backend & APIs**: Node.js, Express 5, Google Gemini API (`/api/analyze-trace`)
- **Auth & Hosting**: Firebase Authentication & Analytics, Vercel Serverless Functions

---

## Project Architecture & Directory Structure

```text
codevision/
├── api/                         # Vercel serverless API entry points
│   ├── analyze-trace.js         # POST /api/analyze-trace (Gemini AI explanations)
│   ├── health.js                # GET  /api/health
│   ├── tts.js                   # POST /api/tts
│   └── voices.js                # GET  /api/voices
├── public/
│   └── mithi/                   # Local Mithi Tiny Web Worker, ONNX & eSpeak assets
├── scripts/
│   └── dev.js                   # Starts Express backend (3001) + Vite frontend (5173)
├── server/
│   ├── core.js                  # Shared request handlers & Gemini integration
│   └── index.js                 # Local Express server & static SPA fallback
├── src/
│   ├── components/
│   │   ├── visualizers/         # CalculationPanel & SpecializedVisualizers
│   │   ├── AuthModal.jsx        # Split-screen Firebase Sign In / Sign Up / Reset
│   │   ├── CodeEditorPanel.jsx  # Monaco Editor, presets & language detection
│   │   ├── ExplanationPanel.jsx # Multilingual AI steps & voice controls
│   │   ├── Footer.jsx           # Site footer with quick/legal links
│   │   ├── HeroSection.jsx      # Hero banner with 3D laptop illustration
│   │   ├── LearningIntroOverlay.jsx
│   │   ├── LegalPages.jsx       # /privacy-policy and /terms pages
│   │   ├── Navbar.jsx           # Sticky navigation, search & theme toggle
│   │   ├── Scene3D.jsx          # React Three Fiber 3D memory visualization
│   │   ├── VideoTutorialStage.jsx
│   │   ├── Views2DAndFlow.jsx   # 2D Memory View & Code Flow View
│   │   ├── VisualizationPlayer.jsx
│   │   └── WelcomeOverlay.jsx   # Post-login animated welcome screen
│   └── engine/
│       ├── videoEngine/         # AudioTimeline, TimelineController, SynchronizedVideoEngine
│       ├── aiService.js         # Frontend AI client
│       ├── executionTracer.js   # Step-by-step execution tracer
│       ├── firebase.js          # Firebase client initialization
│       ├── introGenerator.js    # Pre-learning introduction builder
│       ├── languageDetector.js  # Automatic code language detector
│       ├── localMithiTts.js     # Client-side Mithi Tiny TTS bridge
│       ├── memoryVisualizer.js  # Stack & heap scene model builder
│       ├── parserEngine.js      # Code parser
│       └── videoExporter.js     # Deterministic 1080p WebM video exporter
├── .env.example                 # Environment variable template
├── vercel.json                  # Vercel API & SPA rewrite configuration
└── vite.config.js               # Vite config & /api proxy to port 3001
```

---

## Installation & Local Development Setup

### 1. Prerequisites
- **Node.js** `>= 18`
- **npm** `>= 9`

### 2. Clone the Repository
```bash
git clone https://github.com/oii-siba/CodeVision.git
cd CodeVision
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure Environment Variables
Copy `.env.example` to `.env` and add your server-side API key(s):
```bash
cp .env.example .env
```
```env
GEMINI_API_KEY=your_gemini_api_key_here
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
PORT=3001

VITE_FIREBASE_API_KEY=your_firebase_web_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```
> **Note:** Never commit `.env` or expose `GEMINI_API_KEY` in frontend code. Local voice narration works automatically via Mithi Tiny without an ElevenLabs key.

### 5. Run Development Server
Starts both the Express API server (`http://localhost:3001`) and the Vite frontend (`http://localhost:5173`):
```bash
npm run dev
```

### 6. Build for Production
```bash
npm run build
```

---

## Screenshots

> Add your latest screenshots to a `docs/screenshots/` folder and link them here:
>
> - `Hero & 3-Column Studio Workspace`
> - `3D Memory & Array Visualization`
> - `Bengali Narration & Teacher Explanation`
> - `Split-Screen Authentication & Welcome Screen`

---

## Deployment

CodeVision is configured for **Vercel** via `vercel.json`:
- `/api/*` routes map to serverless functions in `api/*.js` (importing handlers from `server/core.js`).
- All other routes rewrite to `/index.html` for client-side navigation (`/privacy-policy`, `/terms`, etc.).

Set `GEMINI_API_KEY` in your Vercel project's **Environment Variables** before deploying.

---

## License

No `LICENSE` file is currently included in this repository (`package.json` is marked `"private": true`). If you plan to make this repository open-source, adding an **MIT License** is recommended.

---

<div align="center">

**Made by [Siba](https://github.com/oii-siba)**

</div>
