# Text to Impress - Project Summary

## Overview

**Text to Impress** is a full-stack progressive emotional disclosure web application powered by **Our Shared Layers**, a deeper system designed to help two people move from surface conversation → emotional depth → vulnerability → identity insight.

The application features a dark cinematic UI with gold accents (#c6a36a), real-time shared sessions, 21-question packs across 3 chapters, user profiles with leveling, and VIP monetization.

---

## Core Features

### 1. **Room System**
- 6-character unique room codes for each session
- Exactly 2 users per room: creator + partner
- Fully shared session state between participants
- Real-time presence detection with 2-second polling
- Session persistence via database

### 2. **Question Flow Engine**
- **9 preloaded question packs** with 21 questions each (189 total):
  - Original
  - Deep Waters
  - Personality Map
  - Slow Burn
  - After Dark
  - Shadow Work
  - Future Tense
  - Uncharted
  - Desires Map
- **3 chapters per pack** with 7 questions each
- **Chapter gating**: Answers hidden until both users complete all 7 questions
- **Side-by-side reveal**: Expandable question cards showing both users' answers
- **Pack-specific gradients**: Each pack has unique visual identity

### 3. **User Profile System**
- Persistent user profiles with:
  - Display name
  - Level (1–3)
  - VIP status
  - Traits (JSON)
  - Imported profiles (JSON)
  - Completed rooms tracking
- Profile import system for bio/JSON parsing
- Trait extraction and inference
- Compatibility analysis between partners

### 4. **Leveling System**
- **Level 1 (Free)**: Basic packs only, limited sessions
- **Level 2**: Deeper emotional packs, save profile data, session history
- **Level 3 (VIP)**: Full system access, insight engine, trait analysis, compatibility comparison, profile import

### 5. **VIP Monetization**
- **R99/month** subscription
- **R699/year** subscription (40% discount explicitly called out)
- **One-time Level 2 unlock** option
- Subscription status tracking in profile

### 6. **Profile Import System**
- Manual bio text paste from dating/social apps
- Structured JSON input support
- Trait inference using keyword matching
- Compatibility scoring between profiles
- All data stays private

---

## Technology Stack

### Frontend
- **React 19** with Vite
- **Tailwind CSS 4** with custom dark theme
- **Framer Motion** for animations
- **React Router** (wouter) for navigation
- **shadcn/ui** components
- **Sonner** for toast notifications

### Backend
- **Express 4** server
- **tRPC 11** for type-safe API procedures
- **MySQL/TiDB** database
- **Drizzle ORM** for schema management
- **Manus OAuth** for authentication

### Database Schema
- `users` - Auth and core user data
- `profiles` - User profiles with traits and imported data
- `rooms` - Room sessions with creator/partner
- `questions` - Question data linked to packs
- `question_packs` - Pack metadata and gradients
- `answers` - User answers per question
- `session_state` - Room state (completed/revealed chapters)
- `vip_subscriptions` - Subscription tracking
- `room_history` - Completion history

---

## Design System

### Color Palette
- **Primary Background**: `#0f0f0f` (dark-bg)
- **Secondary Surface**: `#1a1a1a` (dark-surface)
- **Tertiary Surface**: `#252525` (dark-surface-2)
- **Text Primary**: `#f5f5f5` (dark-text)
- **Text Secondary**: `#a0a0a0` (dark-text-secondary)
- **Accent Gold**: `#c6a36a` (gold)
- **Accent Light**: `#d4b896` (gold-light)
- **Accent Dark**: `#9d7d52` (gold-dark)

### Typography
- **Display**: Custom font for headings
- **Body**: Sans-serif for content

### Animations
- Entrance animations with Framer Motion
- Micro-interactions on buttons (scale 0.97 on active)
- Smooth transitions between phases
- Staggered reveal animations for chapter answers
- Expandable question cards with smooth height transitions

---

## Project Structure

```
text-to-impress/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx                 # Landing page
│   │   │   ├── CreateRoom.tsx           # Room creation
│   │   │   ├── JoinRoom.tsx             # Room joining
│   │   │   ├── RoomSession.tsx          # Main room orchestrator
│   │   │   ├── RoomLobby.tsx            # Waiting for partner
│   │   │   ├── QuestionScreen.tsx       # Question flow UI
│   │   │   ├── ChapterReveal.tsx        # Answer reveal UI
│   │   │   ├── Profile.tsx              # User profile page
│   │   │   ├── ProfileImport.tsx        # Profile import page
│   │   │   ├── VIPUpgrade.tsx           # VIP upgrade page
│   │   │   └── NotFound.tsx
│   │   ├── components/
│   │   │   ├── ui/                      # shadcn/ui components
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   └── ...
│   │   ├── contexts/
│   │   │   └── ThemeContext.tsx
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   └── trpc.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   └── const.ts
│   └── index.html
├── server/
│   ├── _core/
│   │   ├── context.ts
│   │   ├── trpc.ts
│   │   ├── oauth.ts
│   │   ├── llm.ts
│   │   ├── imageGeneration.ts
│   │   └── ...
│   ├── db.ts                            # Database helpers
│   ├── routers.ts                       # tRPC procedures
│   ├── storage.ts
│   ├── profile-import.ts                # Trait extraction
│   ├── question-packs-data.ts           # Question pack data
│   └── auth.logout.test.ts
├── drizzle/
│   ├── schema.ts                        # Database schema
│   └── migrations/
├── shared/
│   ├── const.ts
│   ├── types.ts
│   └── ...
├── tailwind.config.js
├── vite.config.ts
├── tsconfig.json
├── package.json
└── todo.md                              # Feature tracking
```

---

## Key Procedures (tRPC)

### Profile
- `profile.getOrCreate` - Create/get user profile
- `profile.get` - Fetch current profile
- `profile.update` - Update profile data

### Rooms
- `rooms.create` - Create new room with pack
- `rooms.getByCode` - Fetch room by code
- `rooms.join` - Join existing room
- `rooms.updateProgress` - Track progress

### Question Packs
- `packs.getAll` - List all packs
- `packs.getById` - Get pack details
- `packs.getQuestions` - Get questions for chapter

### Answers
- `answers.submit` - Submit answer to question
- `answers.getByRoom` - Get all answers by user
- `answers.getByQuestion` - Get both users' answers

### Session
- `session.getState` - Get room session state
- `session.markChapterComplete` - Mark chapter done
- `session.revealChapter` - Reveal chapter answers

### VIP
- `vip.getSubscription` - Get subscription status
- `vip.createSubscription` - Create subscription

### History
- `history.recordCompletion` - Record room completion

---

## Real-Time Features

### Polling-Based Sync (Current)
- 2-second refetch interval for session state
- 2-second refetch interval for user answers
- Automatic detection of partner completion
- Phase switching based on session state

### Future: Supabase Realtime
- WebSocket-based subscriptions
- Instant updates without polling
- Presence detection
- Automatic cleanup on disconnect

---

## Authentication

- **Manus OAuth** integration
- Session cookie-based auth
- Protected procedures require `ctx.user`
- Public procedures available to all
- Logout clears session cookie

---

## Remaining Implementation Items

- [ ] Database seeding of question packs
- [ ] Strict chapter gating (verify exactly 7 answers)
- [ ] Presence detection with heartbeat
- [ ] Session cleanup on disconnect
- [ ] Payment integration for VIP
- [ ] Trait inference endpoint
- [ ] Compatibility analysis endpoint
- [ ] Supabase Realtime upgrade
- [ ] Mobile responsiveness polish
- [ ] Performance optimization

---

## Deployment

- **Frontend**: Vite build to static assets
- **Backend**: Express server on Node.js
- **Database**: MySQL/TiDB connection
- **Environment Variables**: Pre-configured via Manus
- **Build Command**: `pnpm build`
- **Start Command**: `pnpm start`

---

## Notes

- All custom colors are defined in `tailwind.config.js`
- Dark theme is applied globally via ThemeProvider
- Gold accent (#c6a36a) used consistently throughout
- Mobile-first responsive design with Tailwind breakpoints
- Framer Motion animations respect `prefers-reduced-motion`
- No external API integrations required for core features
- Profile import uses local keyword-based trait extraction
- Session state stored in database for persistence

---

## Testing

- TypeScript compilation: `pnpm check`
- Vitest unit tests: `pnpm test`
- Dev server: `pnpm dev`
- Production build: `pnpm build && pnpm start`

---

Generated: June 8, 2026
Version: e1f0898e
