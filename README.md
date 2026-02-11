# Flow (Assetia Flow)

> AI-powered hierarchical diagram generation platform

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)

## 🎯 Overview

Flow is a SaaS application that combines conversational AI with visual diagram generation. Describe your system architecture in natural language and get professional diagrams with infinite drill-down capability.

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Python 3.11+
- Docker & Docker Compose
- pnpm

### Development Setup

```bash
# Clone and install
cd flow
pnpm install

# Start databases
cd docker
docker-compose up postgres redis -d

# Start backend (new terminal)
cd apps/api
pip install -e .
uvicorn app.main:app --reload

# Start frontend (new terminal)
cd apps/web
pnpm dev
```

Open http://localhost:3000

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AIza...
SECRET_KEY=your-secret-key
```

## 📁 Project Structure

```
flow/
├── apps/
│   ├── api/          # FastAPI backend
│   └── web/          # React frontend
├── libs/
│   └── shared/       # Shared types
├── docker/           # Docker configs
└── scripts/          # Deploy scripts
```

## 🛠️ Tech Stack

| Layer    | Technology                                       |
| -------- | ------------------------------------------------ |
| Frontend | React 18, Vite, TailwindCSS, React Flow, Zustand |
| Backend  | FastAPI, SQLAlchemy, LangChain                   |
| Database | PostgreSQL, Redis                                |
| AI       | OpenAI (GPT-4o-mini), Google Gemini              |
| Infra    | Docker, Traefik, Nginx                           |

## 🐳 Production Deployment

```bash
# On your VPS
git clone https://github.com/assetia/flow.git /opt/flow
cd /opt/flow

# Configure environment
cp .env.prod.example .env.prod
nano .env.prod  # Fill in values

# Deploy
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

### Required DNS

Point `flow.assetia.app` to your VPS IP.

## 📄 License

AGPL-3.0 - See [LICENSE](LICENSE) for details.
