# InterviewIQ — AI-Powered Technical Interview & Assessment Platform

InterviewIQ is a full-stack SaaS platform that simulates end-to-end technical interviews inside a **single unified 5-stage session**. Candidates upload their resume, select a target role and preferred programming language, and complete:

1. **Resume Analysis** — PDF parsing and AI extraction of core skills, technologies, projects, and experience summary.
2. **Resume-Based Verbal AI Interview** — 5 adaptive questions tailored to the candidate's resume with voice synthesis, speech-to-text capture, timers, and per-answer AI rubric evaluation.
3. **Live DSA Coding Challenge** — 3 algorithmic problems (Easy, Easy-Medium, Medium across distinct topics) inside a split-screen Monaco IDE with sandboxed multi-language execution (JavaScript, Python, Java, C++) and visible + hidden test case judging.
4. **Role-Based Technical Knowledge Quiz** — 10 role-specific multiple-choice questions with draft persistence and topic-wise accuracy scoring.
5. **Consolidated Performance Report** — One weighted AI-evaluated report combining all three stages (**30% Verbal + 40% DSA + 30% Technical Quiz**), interactive competency radar & bar charts, prioritized improvement roadmap, and downloadable PDF export.

---

## Key Features

- **Unified 50-Credit Session Lifecycle**: Atomic 50-credit deduction with idempotency protection against double charges, automatic credit refund if resume analysis fails, and zero-credit session resume across page refreshes.
- **Sandboxed Multi-Language Code Execution**: Powered by OnlineCompiler.io (`nodejs-24`, `python-3.14`, `openjdk-25`, `g++-15`) with safe Java/C++ harness wrapping, automatic endpoint fallback (`run-tests` → `run-code-sync` → guest sandbox), and hidden test case protection.
- **MongoDB + JWT Authentication**: Email/password registration and login using `scrypt` password hashing, HTTP-only JWT cookies, and rate limiting—plus an automatic in-memory preview fallback when `MONGODB_URL` is not configured.
- **Application-Wide Theme System**: Light Mode, Dark Mode, and System Default with zero-flash startup, live OS preference tracking, Monaco Editor theme syncing (`vs-dark` / `light`), dynamic Recharts palettes, and per-user theme persistence in MongoDB.
- **Consolidated History & PDF Reports**: Paginated, filterable, and searchable interview history with one-click resume for in-progress sessions and client-side `jsPDF` report exports.

---

## Tools & Technologies Used

### Frontend (`client/`)
| Technology | Purpose |
| --- | --- |
| **React 19** + **Vite 8** | Single-page application framework and fast build toolchain |
| **Tailwind CSS v4** (`@tailwindcss/vite`) | Utility-first styling with CSS variable design tokens and `@custom-variant dark` |
| **Redux Toolkit** (`@reduxjs/toolkit`, `react-redux`) | Global authenticated user & credit state management |
| **React Router v7** (`react-router-dom`) | Client-side routing and legacy route redirects |
| **Monaco Editor** (`@monaco-editor/react`) | In-browser code editor with syntax highlighting and live dark/light theme sync |
| **Recharts** & **react-circular-progressbar** | Competency radar charts, weighted stage bar charts, trend area charts, and score rings |
| **Motion** (`motion/react`) | Subtle UI transitions respecting `prefers-reduced-motion` |
| **jsPDF** & **jsPDF-AutoTable** | Printable PDF performance report generation |
| **Axios** & **React Icons** | HTTP client with cookie credentials and consistent iconography |

### Backend (`server/`)
| Technology | Purpose |
| --- | --- |
| **Node.js (ESM)** + **Express 5** | REST API server and production static asset hosting |
| **MongoDB** + **Mongoose 9** | Document database and schema modeling (with in-memory fallback adapter) |
| **JSON Web Tokens** (`jsonwebtoken`) + **Cookie Parser** | HTTP-only cookie authentication & route protection |
| **Multer** + **pdfjs-dist** | Secure PDF resume upload validation (5 MB limit) and server-side text extraction |
| **OpenRouter API** (`openrouter.service.js`) | LLM integration for resume parsing, question generation, answer evaluation, and final report synthesis |
| **OnlineCompiler.io API** (`codeExecution.service.js`) | Remote isolated sandboxed execution for JS, Python, Java, and C++ |
| **CORS** & **dotenv** | Cross-origin credential support and environment configuration |

---

## Folder Structure

```text
interviewiq-ai/
├── .env.example                     # Environment variable template
├── .gitignore                       # Git ignore rules
├── package.json                     # Root npm workspaces & build/dev/start scripts
├── README.md                        # Project documentation
│
├── client/                          # React + Vite frontend workspace
│   ├── index.html                   # App shell with zero-flash theme boot script
│   ├── package.json                 # Frontend dependencies & scripts
│   ├── vite.config.js               # Vite + Tailwind v4 configuration
│   └── src/
│       ├── main.jsx                 # React root, Redux Provider, ThemeProvider, BrowserRouter
│       ├── App.jsx                  # Route definitions & initial user session fetch
│       ├── index.css                # Global theme tokens (Light & Dark), typography & SaaS surface styles
│       ├── context/
│       │   └── ThemeContext.jsx     # Light / Dark / System theme state, OS listener & API sync
│       ├── redux/
│       │   ├── store.js             # Redux store setup
│       │   └── userSlice.js         # Authenticated user & credit state slice
│       ├── components/
│       │   ├── AppLayout.jsx        # Responsive sidebar, mobile drawer, header & footer shell
│       │   ├── Navbar.jsx           # Sticky header with ThemeToggle, credits popover & account menu
│       │   ├── ThemeToggle.jsx      # Sun / Moon / Monitor accessible theme dropdown
│       │   ├── Footer.jsx           # Minimal footer bar
│       │   ├── AuthModel.jsx        # Modal wrapper for sign-in / registration
│       │   ├── timer.jsx            # Theme-aware circular countdown timer
│       │   ├── Step3Report.jsx      # Legacy verbal interview report view
│       │   └── unified/             # Unified 5-stage interview pipeline components
│       │       ├── UnifiedProgressStepper.jsx
│       │       ├── Stage0Configure.jsx
│       │       ├── Stage1ResumeSummary.jsx
│       │       ├── Stage2VerbalInterview.jsx
│       │       ├── Stage3DsaChallenge.jsx
│       │       ├── Stage4TechnicalQuiz.jsx
│       │       └── Stage5FinalReport.jsx
│       └── pages/
│           ├── Home.jsx             # Overview dashboard with KPIs, pipeline cards & resume banner
│           ├── Auth.jsx             # MongoDB email/password sign-in & sign-up page
│           ├── UnifiedInterviewPage.jsx  # Orchestrator for stages 0–5 & refresh-safe restore
│           ├── InterviewHistory.jsx # Paginated, filterable & searchable unified session records
│           ├── Pricing.jsx          # Credit packs & comparison matrix
│           └── InterviewReport.jsx  # Legacy single-interview report route
│
└── server/                          # Express + MongoDB backend workspace
    ├── index.js                     # Express app bootstrap, CORS, route mounting & SPA serving
    ├── package.json                 # Backend dependencies
    ├── config/
    │   ├── connectDb.js             # MongoDB connection handler
    │   └── token.js                 # JWT signing & verification helpers
    ├── middlewares/
    │   ├── isAuth.js                # Cookie JWT verification middleware
    │   └── multer.js                # PDF-only upload middleware (max 5 MB)
    ├── data/
    │   ├── dsaQuestions.js          # Curated 12-problem DSA bank with multi-language harnesses & tests
    │   └── quizQuestions.js         # Role-specific technical MCQ banks
    ├── models/
    │   ├── user.model.js
    │   ├── unifiedInterviewSession.model.js
    │   ├── creditTransaction.model.js
    │   ├── codingAssessment.model.js
    │   ├── codingSubmission.model.js
    │   ├── codingQuestion.model.js
    │   ├── technicalQuiz.model.js
    │   ├── interview.model.js
    │   ├── assessmentResult.model.js
    │   └── aiInsights.model.js
    ├── services/
    │   ├── dataStore.service.js     # Unified MongoDB + in-memory fallback persistence adapter
    │   ├── credit.service.js        # Atomic credit deduction & idempotent auto-refund service
    │   ├── codeExecution.service.js # OnlineCompiler.io integration & Java/C++ harness wrapper
    │   ├── openrouter.service.js    # OpenRouter LLM API wrapper & safe JSON parser
    │   ├── unifiedAi.service.js     # Resume analysis, verbal grading & consolidated report synthesis
    │   └── aiAssessment.service.js  # DSA code review & technical quiz evaluation
    ├── controllers/
    │   ├── auth.controller.js
    │   ├── user.contoller.js
    │   ├── unifiedInterview.controller.js
    │   ├── interview.controller.js
    │   ├── dsa.controller.js
    │   ├── quiz.controller.js
    │   └── assessment.controller.js
    └── routes/
        ├── auth.route.js
        ├── user.routes.js
        ├── unifiedInterview.route.js
        ├── interview.route.js
        ├── dsa.route.js
        ├── quiz.route.js
        └── assessment.route.js
```

---

## API Routes Reference

All protected routes require a valid HTTP-only `token` JWT cookie set by `/api/auth/register` or `/api/auth/login`.

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Create a new user account with `name`, `email`, `password` (starts with 100 credits) |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticate with `email` and `password` and issue HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/logout` | Public | Clear authentication cookie (GET alias) |
| `GET` | `/api/auth/me` | Required | Return the currently authenticated user profile |

### 2. User Profile & Preferences (`/api/user`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/user/current-user` | Required | Fetch current user record including credits, `targetRole`, and `themePreference` |
| `PATCH` | `/api/user/target-role` | Required | Update user's preferred target job role (`1–80` chars) |
| `PATCH` | `/api/user/theme` | Required | Persist UI theme preference (`"light"`, `"dark"`, or `"system"`) |

### 3. Unified Interview Workflow (`/api/unified-interview`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/unified-interview/dashboard` | Required | Aggregated dashboard KPIs, active in-progress session, latest report & recent sessions |
| `GET` | `/api/unified-interview/history` | Required | Paginated, status-filtered (`all`, `completed`, `in_progress`, `failed`) & searchable session list |
| `POST` | `/api/unified-interview/start` | Required | Multipart PDF resume upload; atomically deducts 50 credits, analyzes resume & initializes all 3 stages |
| `GET` | `/api/unified-interview/:id` | Required | Hydrate a full unified session (refresh-safe, 0 credits) |
| `POST` | `/api/unified-interview/:id/begin-verbal` | Required | Transition from Stage 1 (Resume Summary) to Stage 2 (Verbal Interview) |
| `POST` | `/api/unified-interview/:id/abandon` | Required | Mark an in-progress unified interview session as abandoned |
| `POST` | `/api/unified-interview/:id/verbal/submit-answer` | Required | Submit and AI-evaluate a verbal interview answer (`questionIndex`, `answer`, `timeTaken`) |
| `POST` | `/api/unified-interview/:id/verbal/advance` | Required | Persist current verbal question index |
| `POST` | `/api/unified-interview/:id/verbal/complete` | Required | Finalize verbal stage scores and transition to Stage 3 (DSA Coding Challenge) |
| `POST` | `/api/unified-interview/:id/dsa/save-draft` | Required | Auto-save code draft (`questionIndex`, `language`, `sourceCode`) |
| `POST` | `/api/unified-interview/:id/dsa/run` | Required | Execute code against the 2 visible sample test cases via OnlineCompiler.io |
| `POST` | `/api/unified-interview/:id/dsa/submit` | Required | Execute code against all 4 test cases (2 visible + 2 hidden) and update DSA score |
| `POST` | `/api/unified-interview/:id/dsa/complete` | Required | Finalize DSA assessment, generate AI code review & transition to Stage 4 (Technical Quiz) |
| `POST` | `/api/unified-interview/:id/quiz/save-draft` | Required | Save selected MCQ answers draft (`selectedAnswers`) |
| `POST` | `/api/unified-interview/:id/quiz/submit` | Required | Grade technical quiz, compute weighted overall score & synthesize consolidated AI report |
| `POST` | `/api/unified-interview/:id/report/retry` | Required | Retry final AI report synthesis at 0 extra credits if generation failed |

### 4. Legacy / Standalone Module Endpoints
Retained for backward compatibility with older reports and direct module access:
- **Interviews (`/api/interview`)**: `POST /resume`, `POST /generate-questions`, `POST /submit-answer`, `POST /finish`, `GET /get-interview`, `GET /report/:id`
- **DSA (`/api/dsa`)**: `POST /start`, `GET /my-assessments`, `GET /:id`, `PATCH /:id/save-code`, `POST /:id/run`, `POST /:id/submit`, `POST /:id/complete`
- **Quiz (`/api/quiz`)**: `GET /roles`, `POST /start`, `GET /my-quizzes`, `GET /:id`, `PATCH /:id/save-answers`, `POST /:id/submit`
- **Centralized Assessments (`/api/assessment`)**: `GET /summary`, `POST /generate-report`, `GET /reports`, `GET /reports/:id`

---

## Environment Variables

Copy `.env.example` to `.env` in the project root and populate the values:

```env
# Server configuration
PORT=3000
NODE_ENV=development
JWT_SECRET=your_long_random_jwt_secret
MONGODB_URL=mongodb+srv://<user>:<password>@<cluster>/<database>
OPENROUTER_API_KEY=your_openrouter_api_key

# Sandboxed Code Execution (OnlineCompiler.io)
ONLINECOMPILER_API_URL=https://api.onlinecompiler.io
ONLINECOMPILER_API_KEY=your_onlinecompiler_api_key
```

> **Local preview defaults:**
> - If `MONGODB_URL` is omitted, the server automatically falls back to an isolated in-memory store so you can test the full workflow immediately.
> - If `ONLINECOMPILER_API_KEY` is omitted, DSA execution automatically uses OnlineCompiler.io's public guest sandbox endpoint.
> - If `OPENROUTER_API_KEY` is omitted, structured deterministic fallbacks keep resume analysis, verbal grading, and report generation functional.

---

## How to Run Locally

### Prerequisites
- **Node.js** `v20+` (tested on `v22`)
- **npm** `v10+` (or **Bun**)
- Optional: MongoDB connection URI, OpenRouter API key, and OnlineCompiler.io API key

### 1. Install Dependencies
From the project root (installs root, `client`, and `server` workspaces):
```bash
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
# Edit .env and add your JWT_SECRET, MONGODB_URL, OPENROUTER_API_KEY, and ONLINECOMPILER_API_KEY
```

### 3. Build & Run (Single-Port Full-Stack Server)
Builds the React frontend into `client/dist` and starts the Express API + static frontend server on port `3000`:
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

### 4. Production Build & Start
```bash
npm run build
npm start
```

### 5. Lint Frontend Code
```bash
npm run lint
```

---

## Pushing to GitHub

If you have exported/cloned this workspace locally and want to push it to a GitHub repository:

```bash
git init
git add .
git commit -m "Initial commit: InterviewIQ unified AI interview platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```
