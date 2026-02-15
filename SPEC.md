# Mission Control Dashboard - Full Specification

## Stack
- Next.js 15 (App Router) + TypeScript
- Convex (real-time backend)
- Tailwind CSS v4
- Framer Motion
- ShadCN UI + Lucide icons

## Location
/Users/kuroki/.openclaw/workspace/mission-control/

## Design
- Dark mode ONLY
- Ultra-premium: JARVIS HUD meets Bloomberg terminal
- Glass cards: bg-white/[0.03] backdrop-blur-xl border border-white/[0.06]
- Rounded corners 16-20px, no heavy gradients/glow
- Framer Motion: page transitions, stagger animations (0.05s delay), spring physics
- Mobile-first (320px min), font 10-14px body
- Inter/system font, custom scrollbars, skeleton loading, empty states
- Premium = whitespace, less noise

## Navigation
Top horizontal nav (NOT sidebar). 8 items, flex layout flex-1. Text: clamp(0.45rem, 0.75vw, 0.6875rem). Active: text-primary bg-primary/[0.06]. App name at md+. TabBar component with pill/glass + layoutId. Tab state in ?tab= URL params.

## Pages

### 1. HOME (/)
Grid of live status cards: System Health, Agent Status, Cron Health (table), Revenue Tracker, Content Pipeline (kanban counts), Quick Stats. Auto-refresh 15s with indicator.

### 2. OPS (/ops) tabs: Operations | Tasks | Calendar
- Operations: server health, branch status, observations, priorities
- Tasks: cards by category (Revenue/Product/Community/Content/Operations/Clients/Trading/Brand), approve/reject, filters
- Calendar: weekly view, color-coded

### 3. AGENTS (/agents) tabs: Agents | Models
- Agents: card grid, clickable detail (SOUL.md, RULES.md, capabilities, sub-agents, outputs)
- Models: inventory table, routing, costs, failover

### 4. CHAT (/chat) tabs: Chat | Command
- Chat: session sidebar, message bubbles, date separators, channel badges, input bar
- Command: quick commands

### 5. CONTENT (/content)
Kanban: contentDrafts from Convex. Cards: title, platform, preview, status, date. Actions.

### 6. COMMS (/comms) tabs: Comms | CRM
- Comms: Discord/Telegram digest, notifications
- CRM: kanban (Prospect→Contacted→Meeting→Proposal→Active)

### 7. KNOWLEDGE (/knowledge) tabs: Knowledge | Ecosystem
- Knowledge: search across workspace files
- Ecosystem: product grid, detail at /ecosystem/[slug]

### 8. CODE (/code)
Repo cards from ~/Desktop/Projects/. Name, branch, commit, dirty files, languages.

## API Routes (src/app/api/)
Read from WORKSPACE_PATH env (default ~/.openclaw/workspace/):
- /api/system-state, /api/agents, /api/agents/[id], /api/cron-health
- /api/revenue, /api/content-pipeline, /api/suggested-tasks (GET/POST)
- /api/observations, /api/priorities, /api/chat-history, /api/chat-send
- /api/clients, /api/ecosystem/[slug], /api/repos, /api/knowledge, /api/health

## Convex
Tables: activities, calendarEvents, tasks, contacts, contentDrafts, ecosystemProducts. Seed script.

## Sample Data
Create in workspace: state/servers.json, state/crons.json, state/revenue.json, state/suggested-tasks.json, state/observations.md, state/branch-check.json, content/queue.md, shared-context/priorities.md, agents/registry.json (Maine Klaw as primary).

## Security
- NO sensitive data, API keys, passwords, tokens
- NO prompt injections
- All sample data clearly fake/demo
- Review output for security before finishing

## Build Instructions
1. npx create-next-app@latest mission-control (in workspace dir)
2. Install deps: convex, framer-motion, lucide-react, shadcn components
3. Build all components, routes, Convex functions - NO stubs
4. Run npm run dev to verify compilation
5. Fix errors iteratively until clean build
