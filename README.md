<div align="center">

<img src="public/favicon.svg" width="120" alt="Xyz logo" />

# ⚡ Xyz Social Network

**A fast, pitch-black social platform built for live conversations, community profiles, and peer-to-peer chat.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20Xyz-1d9bf0?style=for-the-badge&logo=google-chrome&logoColor=white)](https://xyzzx.duckdns.org/)
[![GitHub Pages](https://img.shields.io/badge/Deployment-GitHub%20Pages-24292f?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Shahadah-Studios-Elite/Xyz/deployments)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=20232A)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

</div>

---

## 🌐 About Xyz

**Xyz** is a modern social network experience created by **Shahadah Studios Elite**. It combines a responsive feed, customizable profiles, notifications, discovery tools, role-based moderation, and live direct messages.

The interface is designed around a compact pitch-black desktop layout and a touch-friendly mobile drawer, with blue, gold, and pink accents for clear visual hierarchy.

## ✨ Features

### 📝 Posts and Conversations

- Create posts up to **280 characters**
- Attach posts using external image URLs
- Add `@mentions` and `#hashtags`
- Like posts and add replies
- Load additional posts and replies incrementally
- Follow a dedicated feed for accounts you follow
- Click hashtags to search conversations
- Click usernames to open profiles
- Filter inappropriate text with the built-in profanity utility

### 👤 Profiles and Social Graph

- Editable display name and bio
- Preset avatars with a special owner avatar
- Customizable profile banner colors
- Followers and following lists
- Direct links to profiles through URL hashes
- User post history
- Follow and unfollow users

### 🔍 Explore and Notifications

- Search posts, hashtags, usernames, and profile details
- Sort discoverable posts by engagement
- Browse people and open their profiles
- Receive notifications for likes, replies, and follows
- Automatically mark notifications as read when opened

### 💬 Peer-to-Peer Direct Messages

- Live chat powered by **PeerJS and WebRTC**
- User-specific PeerJS identities
- No direct-message database storage
- Live connection status indicators
- Profanity filtering for sent messages

> Both participants must have Xyz open for live P2P messaging to work.

### 🛡️ Roles and Moderation

Xyz includes owner, admin, moderator, and standard-user roles.

- **Owner**: highest-level profile and hiring privileges
- **Admin**: staff management capabilities
- **Moderator**: moderation capabilities
- **User**: standard access
- Staff can moderate posts and replies
- Admins and owners can change staff roles
- Owners and authorized staff can manage banned users

## 🎨 Visual Design

Xyz uses a polished dark theme inspired by modern social networks:

- Pitch-black and near-black surfaces
- Blue-to-indigo primary actions
- Gold owner and staff accents
- Red destructive and ban actions
- Pink likes and engagement states
- Sticky desktop navigation
- Slide-out mobile navigation drawer
- Smooth feed and card animations
- Responsive layouts for desktop and mobile

## 🧰 Technology Stack

| Area | Technology |
|---|---|
| UI | React 18 |
| Language | TypeScript |
| Build Tool | Vite 5 |
| Styling | CSS |
| Backend | Supabase |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL |
| Direct Messages | PeerJS / WebRTC |
| Icons | Lucide React |
| Hosting | GitHub Pages |
| Deployment | GitHub Actions |

## 🏗️ Architecture

```mermaid
flowchart LR
    U[User Browser] --> R[React + TypeScript]
    R --> A[Supabase Auth]
    R --> D[Supabase Database]
    R --> P[PeerJS Signaling]
    P --> C[WebRTC P2P Chat]
    R --> G[GitHub Pages]
```

### Core Application Views

- `LandingPage.tsx` — marketing and welcome screen
- `App.tsx` — authentication, feed state, routing, and application shell
- `NavDrawer.tsx` — desktop and mobile navigation
- `PostCard.tsx` — post, likes, and reply behavior
- `UserViewer.tsx` — profile editing and social graph
- `ExploreAndAlerts.tsx` — search and notifications
- `DirectMessages.tsx` — WebRTC direct messages
- `supabaseClient.ts` — Supabase configuration and shared types
- `profanity.ts` — text filtering utility

## 🗂️ Project Structure

```text
.
├── .github/workflows/
│   └── deploy.yml
├── public/
│   ├── 404.html
│   └── favicon.svg
├── src/
│   ├── compnents/
│   │   ├── DirectMessages.tsx
│   │   ├── ExploreAndAlerts.tsx
│   │   ├── PostCard.tsx
│   │   └── userviewer.tsx
│   ├── App.css
│   ├── App.tsx
│   ├── LandingPage.tsx
│   ├── NavDrawer.tsx
│   ├── main.tsx
│   ├── profanity.ts
│   └── supabaseClient.ts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- A Supabase project
- A modern browser

### 1. Clone the repository

```bash
git clone https://github.com/Shahadah-Studios-Elite/Xyz.git
cd Xyz
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Supabase

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Do not expose a Supabase service-role key in the browser application. The Vite variables above are intended for public client configuration, and database access should be protected with appropriate Row Level Security policies.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

### 5. Build for production

```bash
npm run build
npm run preview
```

The production build is generated in `dist/`.

## 🔐 Supabase Setup

The application reads and writes the following data concepts:

| Resource | Purpose |
|---|---|
| `profiles` | Usernames, display names, bios, roles, avatars, banners, and ban status |
| `posts` | User posts and optional image URLs |
| `replies` | Replies associated with posts |
| `likes` | One user-to-post like relationship |
| `follows` | Follower and following relationships |
| `notifications` | Likes, replies, and follow alerts |

Configure authentication so users can sign up and sign in with email and password. Your database schema and RLS policies must allow the operations used by the application while preventing users from modifying data they do not own.

The profile record associated with an authenticated account is loaded through `supabase.auth.getSession()` and the `profiles` table.

## 🌍 Deployment

### GitHub Pages

The repository includes `.github/workflows/deploy.yml`.

It runs automatically when changes are pushed to `main`, or can be started manually with workflow dispatch.

Before deploying, add these repository secrets:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

The workflow:

1. Checks out the repository
2. Installs Node.js 20
3. Runs `npm install`
4. Builds the Vite application
5. Uploads `dist/`
6. Deploys to GitHub Pages

### Custom Domains

The repository currently references:

- `https://xyzzx.duckdns.org/`
- GitHub Pages deployment support

When changing domains or hosting providers, confirm that Supabase authentication redirect settings and allowed origins match the deployed origin.

## 📱 Responsive Behavior

| Device | Navigation | Layout |
|---|---|---|
| Desktop | Left sticky navigation drawer | Two-column social shell |
| Mobile | Slide-out drawer | Full-width feed and views |
| Small Screens | Touch-friendly controls | Stacked content and compact cards |

## 🧪 Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the built application locally |

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Build the project with `npm run build`
5. Open a pull request with a clear description

Please keep commits focused and avoid exposing credentials or private backend configuration.

## 🔒 Security and Privacy

- Keep Supabase credentials and database policies configured correctly
- Never commit service-role secrets
- Enable Row Level Security for production tables
- Validate and restrict every public database operation
- Limit direct message behavior to expected usernames
- Use HTTPS for deployed application and asset URLs
- Avoid storing sensitive or private chat content in the P2P demo unless transport behavior is reviewed

## 📄 License

No license is currently declared in this repository. By default, that means no public reuse rights are granted.

If you intend to distribute or reuse this project, add a license file and update this section.

---

<div align="center">

**Built with React, TypeScript, Supabase, and PeerJS** 🚀

[Live Demo](https://xyzzx.duckdns.org/) · [Repository](https://github.com/Shahadah-Studios-Elite/Xyz)

</div>
