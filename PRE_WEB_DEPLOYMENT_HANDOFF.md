# GameLearn Pre-Web Deployment Handoff

Date: 2026-04-11
Project: GameLearn (Kids educational game platform)
Repository root: KIds_Game

## 1) What This App Does

GameLearn is a gamified learning platform for elementary classes (Class 1 to Class 5) that combines:
- Authentication (Guest, Sign Up, Sign In)
- Grade-aware access to games
- Quiz, puzzle, and AI learning games
- XP, level, streak, badges, and progress tracking
- Real-time dashboard updates and leaderboard support

Primary learner journey:
1. Enter as guest or authenticated user
2. Choose class/standard
3. Play curriculum-aligned games
4. Earn XP and progress
5. Track performance in dashboard/profile views

## 2) Application Modes

### Guest Mode
- No Firebase account required
- Local persistence for user/profile/progress
- Can select class and play games
- Server-grade gate bypass for guest game launch was fixed on client side

### Authenticated Mode (Sign Up / Sign In)
- Uses Firebase email/password authentication when configured
- User profile and progress integrate with backend APIs and Firebase flows
- Grade and unlock checks are enforced for protected game/session APIs

## 3) Frontend Applications / Major Screens

Client app is in apps/client and includes:
- Auth pages
  - LoginForm
  - SignupForm
  - GuestLogin
  - SelectStandardPage
- Main dashboard
  - MainDashboard
  - GameGrid
  - Leaderboard
  - QuickStats
  - ProgressChart
- Profile
  - ProfilePage
  - AvatarSelector
  - BadgeDisplay
- Chatbot
  - Chatbot UI and provider
- Shared UI
  - Toaster notifications

## 4) Games Included (17 Total)

### Quiz Games
1. Multiple Choice Quiz
2. True/False Quiz
3. Fill in the Blanks
4. Match the Following

### Puzzle Games
5. Crossword Puzzle
6. Sudoku Puzzle
7. Word Search
8. Jigsaw Puzzle

### AI Learning Games
9. Pattern Detective
10. Fruit Classifier
11. Weather Predictor
12. Word Predictor
13. Emotion Detective
14. Neural Network Navigator
15. Animal Habitat Matcher
16. Chemical Reaction Predictor
17. Language Detective

## 5) Class Access and Personalization

- Current class range supported: Class 1 to Class 5
- Game catalog includes per-game minStandard and maxStandard
- Access mode system:
  - normal
  - challenge
  - locked
- Grade utilities normalize data for compatibility with older records

## 6) Question/Trial Session Rules (Important)

Final behavior now implemented:
- Session size target is 10 for game content that uses question/task/challenge lists
- Session entries are unique at runtime (no exact duplicates)
- Where base pools are smaller than 10, diversified variants are generated to keep 10 unique session entries

Utility used:
- apps/client/src/utils/gameLimits.ts
  - MAX_QUESTIONS_PER_GAME
  - buildUniqueSession

## 7) Backend Services and APIs

Server app is in apps/server and provides:
- Express + TypeScript API
- Progress update and retrieval endpoints
- Leaderboard endpoint
- Game start endpoint with grade validation
- Grade unlock endpoint
- Socket integrations for real-time updates
- Chatbot service integration with Groq fallback behavior

Key API groups in current flow:
- /api/progress/*
- /api/leaderboard/*
- /api/games/start
- /api/grades/unlock-next
- /api/users/profile

## 8) Firebase and Environment Behavior

### Client
- Firebase init is guarded
- App can run in limited mode if REACT_APP_FIREBASE variables are missing
- Missing-variable message is explicit

Expected client env keys:
- REACT_APP_FIREBASE_API_KEY
- REACT_APP_FIREBASE_AUTH_DOMAIN
- REACT_APP_FIREBASE_PROJECT_ID
- REACT_APP_FIREBASE_STORAGE_BUCKET
- REACT_APP_FIREBASE_MESSAGING_SENDER_ID
- REACT_APP_FIREBASE_APP_ID

### Server
- Firebase Admin initializes via service account env if present
- Development fallback path prevents hard crash when service-account env is absent
- Groq client now uses safe fallback if GROQ_API_KEY is not configured

Expected server env keys (for full backend behavior):
- FIREBASE_PROJECT_ID
- FIREBASE_CLIENT_EMAIL
- FIREBASE_PRIVATE_KEY
- FIREBASE_DATABASE_URL
- GROQ_API_KEY (optional for chatbot fallback mode)
- PORT
- CLIENT_URL

## 9) Stability and Functional Fixes Completed

- Guest access denial issue fixed (guest game launch no longer blocked by backend profile lookup)
- PatternDetective non-functional hang fixed (infinite option-generation loop removed)
- Hook dependency and unused-variable issues cleaned up in core frontend files
- Backend startup resilience improved (Firebase/Groq missing-key fallbacks)
- Session generation standardized for 10 unique items

## 10) Testing and Verification Snapshot

Validated recently:
- Client production build passes
- ProgressTracking test passes
- Per-game smoke matrix (all 17 games, grade coverage) passes

Smoke strategy used:
- Render-based game smoke tests across class grades
- Targeted runs for previously problematic components

## 11) Deployment-Readiness Checklist (Pre-Web)

Before final web deployment, confirm:
- Fill production client Firebase env values
- Fill production server Firebase service account values
- Set production REACT_APP_API_URL and proxy strategy
- Ensure server PORT and client proxy/origin are aligned
- Run full client build and test suite
- Run backend build and health checks
- Add monitoring/logging strategy for API errors and auth failures
- Security pass:
  - CORS origin restrictions
  - Rate limits
  - Environment secret handling

## 12) Recommended Final Commands

Client:
- npm install
- npm test -- --watch=false
- npm run build

Server:
- npm install
- npm run build
- npm run dev (or npm start for built output)

## 13) Current Outcome

The app is functionally stable for local development and pre-deployment validation, including:
- Guest flow
- Auth flow
- Dashboard/profile flows
- 17 game modules
- 10 unique session items in question/task/challenge-based flows

This document is the final pre-web handoff summary requested before moving to full web deployment.