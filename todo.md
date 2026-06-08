# Text to Impress - Project TODO

## Core Infrastructure
- [x] Database schema: users, profiles, rooms, answers, question_packs
- [ ] Supabase Realtime subscriptions setup
- [x] Auth context and session management
- [x] Design tokens and Tailwind config (dark cinematic, gold #c6a36a)
- [x] Reusable UI components (buttons, cards, modals, etc.)
- [x] Error boundary and loading states

## Landing Page
- [x] Landing page design with dark cinematic aesthetic
- [x] "Create a Room" CTA button
- [x] "Join a Room" CTA button
- [x] App introduction and value proposition
- [x] Framer Motion entrance animations

## Room System
- [x] Room creation flow (generate 6-char code, creator setup)
- [x] Room joining flow (enter code, partner setup)
- [x] Room lobby screen (waiting for partner, session state)
- [ ] Real-time presence detection (online/offline status tracking)
- [ ] Room state persistence via Supabase Realtime

## Question Flow Engine
- [x] Question screen component
- [x] Chapter completion detection (7 questions per chapter)
- [x] Answer submission mutation and DB storage
- [x] Chapter reveal screen (side-by-side answer display)
- [x] Chapter gating logic (answers hidden until both complete)
- [x] Navigation between chapters
- [x] Pack-specific gradient styling

## Question Packs (9 total)
- [x] Original pack (21 questions)
- [x] Deep Waters pack (21 questions)
- [x] Personality Map pack (21 questions)
- [x] Slow Burn pack (21 questions)
- [x] After Dark pack (21 questions)
- [x] Shadow Work pack (21 questions)
- [x] Future Tense pack (21 questions)
- [x] Uncharted pack (21 questions)
- [x] Desires Map pack (21 questions)

## Profile System
- [x] User profile table with display_name, level, vip_status, traits, imported_profiles
- [x] Profile creation/update flow
- [x] Profile display page
- [x] Completed rooms tracking
- [x] Traits JSON storage and retrieval

## Leveling System
- [ ] Level 1 (free) - basic packs access
- [ ] Level 2 - deeper packs, session history, save data
- [ ] Level 3 VIP - full access, trait analysis, compatibility
- [ ] Level gating in question pack selection
- [ ] Level gating enforced at database level

## VIP Upgrade System
- [x] VIP upgrade page design
- [x] R99/month subscription option
- [x] R699/year subscription option (40% discount callout)
- [x] Level 2 one-time unlock option
- [ ] Payment integration (Stripe or similar)
- [x] Subscription status tracking in profile

## Profile Import System
- [x] Profile import modal/form
- [x] Bio text paste input
- [x] Structured JSON input support
- [x] Trait inference logic
- [x] Import validation and error handling
- [x] Imported profiles JSON storage

## Real-time Synchronization
- [ ] Supabase Realtime subscriptions for room updates
- [x] Live answer sync between users (polling 2s interval)
- [x] Chapter completion sync (polling 2s interval)
- [x] Presence detection (user online/offline status with heartbeat)
- [ ] Automatic session cleanup on disconnect

## Animations & Polish
- [x] Framer Motion entrance animations
- [x] Pack-specific gradient transitions
- [x] Button and interaction micro-animations
- [x] Loading state animations
- [x] Reveal animations for chapter answers
- [ ] Mobile-first responsive design
- [x] Dark theme consistency

## Testing & QA
- [ ] Unit tests for core logic (leveling, gating, traits)
- [ ] Integration tests for room flow
- [ ] Real-time sync testing
- [ ] Mobile responsiveness testing
- [ ] Cross-browser compatibility

## Deployment & Final
- [ ] Production build verification
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Performance optimization
- [ ] Final UI polish and review

## Design Updates (User Request)
- [x] Redesign landing page with more exciting layout
- [x] Improve user-friendly navigation and CTAs
- [x] Change question categories: "Intimate" → "Phase One", "Progressive" → "Phase Two", "Private" → "Phase Three"
- [x] Update all references to phases throughout the app
- [x] Add visual hierarchy and better spacing
- [ ] Enhance mobile responsiveness


## UI/UX Modernization (User Request)
- [x] Redesign with contemporary, tech-forward aesthetic
- [x] Improve visual hierarchy and spacing
- [x] Add modern color accents and gradients
- [x] Update typography for better readability
- [x] Enhance button and card designs
- [x] Improve form inputs and interactions
- [x] Add micro-interactions and polish
- [x] Ensure mobile-first responsive design
- [ ] Test on mobile devices and tablets
- [ ] Optimize touch targets for mobile

## Bookmark Feature
- [ ] Add bookmark button to question screen
- [ ] Store bookmarked questions in database
- [x] Display bookmarked questions on profile
- [x] Create bookmarks management page
- [x] Add bookmark count to profile
- [x] Implement bookmark toggle with visual feedback

## Post-Session Summary Page
- [x] Create summary page component
- [x] Display session statistics (questions answered, time taken)
- [x] Show emotional journey visualization
- [x] Display key insights and themes
- [x] Show compatibility score (if VIP)
- [x] Provide option to save/export summary
- [x] Add navigation to next steps
- [ ] Create shareable summary (privacy-controlled)


## AI Trait Extraction (User Request)
- [x] Implement LLM-based trait extraction from dating bios
- [x] Create structured trait analysis schema
- [x] Add trait confidence scoring
- [x] Integrate with profile import form
- [x] Test with sample dating profiles
- [x] Add trait visualization on profile page
