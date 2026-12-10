# Andrion - Personal AI Talking Assistant

A multi-platform personal AI assistant with real-time voice calling (Agora RTC) and comprehensive social media integration, powered by local LLMs (Ollama/LM Studio).

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    ANDRION CENTRAL SERVER                       │
│  (Desktop App - Electron/Tauri)                                 │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌───────────┐ │
│  │   Ollama    │ │   Agora     │ │  Social     │ │  WebSocket│ │
│  │  (Local LLM)│ │  Signaling  │ │  Orchestrator│ │  Server   │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └───────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  Mobile App     │ │  Web App        │ │  Desktop Client │
│  (React Native) │ │  (React/Vue)    │ │  (Electron)     │
│  Thin Client    │ │  Thin Client    │ │  Thin Client    │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

## Project Structure

```
andrion/
├── server/                 # Central server (Node.js + TypeScript)
│   ├── src/
│   │   ├── core/           # Core server, config, logging
│   │   ├── llm/            # Ollama/LM Studio integration
│   │   ├── voice/          # Agora RTC signaling & media
│   │   ├── social/         # Social media platform integrations
│   │   ├── memory/         # Conversation memory & context
│   │   ├── skills/         # Assistant skills/plugins
│   │   ├── api/            # REST + WebSocket API
│   │   └── index.ts        # Entry point
│   └── package.json
│
├── shared/                 # Shared types, protocols, utilities
│   ├── types/              # TypeScript types
│   ├── protocols/          # WebSocket message protocols
│   └── constants/          # Shared constants
│
├── desktop/                # Desktop server app (Tauri + React)
│   ├── src/
│   │   ├── main/           # Tauri main process
│   │   ├── renderer/       # React UI for server management
│   │   └── tray/           # System tray integration
│   └── Cargo.toml / package.json
│
├── mobile/                 # Mobile client (React Native + Expo)
│   ├── app/                # Expo Router pages
│   ├── components/         # Shared components
│   ├── hooks/              # Custom hooks
│   ├── services/           # API, WebSocket, Agora services
│   └── package.json
│
├── web/                    # Web client (React + Vite)
│   ├── src/
│   │   ├── pages/          # Route pages
│   │   ├── components/     # Components
│   │   ├── hooks/          # Hooks
│   │   └── services/       # Services
│   └── package.json
│
├── desktop-client/         # Desktop thin client (Electron + React)
│   └── (similar structure to desktop/)
│
└── docs/                   # Documentation
```

## Key Features

### 🎤 Real-Time Voice (Agora RTC)
- Interruptible, natural conversation
- Wake word detection ("Hey Andrion")
- Incoming/outgoing call handling
- Call screening & voicemail
- Multi-device call handoff

### 🤖 Local LLM (Ollama/LM Studio)
- Privacy-first: all inference local
- Model hot-swapping (Llama 3, Mistral, Phi, etc.)
- Streaming responses
- Context management across sessions
- Tool/function calling support

### 📱 Social Media Integration (All Platforms)
| Platform | Auth | Features |
|----------|------|----------|
| Twitter/X | OAuth 2.0 | Timeline, DMs, posting, mentions, spaces |
| Instagram | Graph API | Feed, DMs, stories, reels, insights |
| LinkedIn | OAuth 2.0 | Feed, messages, posts, notifications |
| Facebook | Graph API | Pages, groups, messenger, events |
| Discord | Bot/User | Servers, DMs, voice, slash commands |
| Telegram | Bot API | Chats, channels, groups, inline queries |
| WhatsApp | Cloud API | Business messages, templates, media |
| Reddit | OAuth 2.0 | Subreddits, posts, comments, messages |
| YouTube | OAuth 2.0 | Comments, analytics, uploads, live chat |
| TikTok | Login Kit | Videos, comments, messages, analytics |

**Unified Features:**
- Single inbox across all platforms
- AI-drafted replies with approval
- Cross-platform content scheduling
- Social listening & mention alerts
- Analytics dashboard
- Automated workflows

### 🧠 Assistant Capabilities
- Persistent memory across sessions
- Skill/plugin system (calendar, email, smart home, etc.)
- Proactive notifications
- Multi-user support with profiles
- Offline-first with sync

## Getting Started

### Prerequisites
- Node.js 20+
- Rust (for Tauri desktop)
- Ollama or LM Studio installed
- Agora Developer Account
- Social media developer accounts

### Quick Start

```bash
# 1. Install dependencies
cd server && npm install
cd ../shared && npm install
cd ../desktop && npm install
cd ../mobile && npm install
cd ../web && npm install

# 2. Configure environment
cp server/.env.example server/.env
# Edit .env with your API keys

# 3. Start Ollama
ollama serve
ollama pull llama3.1:8b  # or your preferred model

# 4. Start central server (desktop app)
cd desktop && npm run tauri dev

# 5. Start clients
cd ../mobile && npx expo start
cd ../web && npm run dev
```

## Configuration

### Server (.env)
```env
# LLM
OLLAMA_HOST=http://localhost:11434
DEFAULT_MODEL=llama3.1:8b

# Agora
AGORA_APP_ID=your_app_id
AGORA_APP_CERTIFICATE=your_cert

# Social Media (per platform)
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=
INSTAGRAM_APP_ID=
# ... etc

# Database
DATABASE_URL=sqlite:./data/andrion.db

# Security
JWT_SECRET=your_secret
ENCRYPTION_KEY=your_32_char_key
```

## Development

### Running Tests
```bash
npm test           # All packages
npm run test:unit  # Unit tests
npm run test:e2e   # E2E tests
```

### Building
```bash
# Desktop server
cd desktop && npm run tauri build

# Mobile
cd mobile && eas build --platform all

# Web
cd web && npm run build
```

## License
MIT