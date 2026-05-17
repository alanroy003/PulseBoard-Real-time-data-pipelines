# PluseBoard - A Real-time Data Pipelines

<div align="center">

# ⚡ PulseBoard

**Real-time crypto intelligence — prices · news sentiment · whale tracking · community**

[![Django](https://img.shields.io/badge/Django-5.0-092E20?style=flat-square&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Celery](https://img.shields.io/badge/Celery-5.3-37814A?style=flat-square&logo=celery&logoColor=white)](https://docs.celeryq.dev/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=flat-square&logo=redis&logoColor=white)](https://redis.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

[**Live Demo**](https://pulseboard.vercel.app) · [**API Docs**](https://your-backend.up.railway.app/api/) · [**Report Bug**](https://github.com/alanroy003/PulseBoard-Real-time-data-pipelines/issues)

</div>

---

## 📌 What Is PulseBoard?

PulseBoard is a full-stack crypto intelligence dashboard that automatically ingests live data from three public APIs on a scheduled basis, stores it in a relational database, and presents it through an interactive React frontend — with zero manual intervention after deployment.

It tracks **Bitcoin, Ethereum, BNB, and Solana** in real time, aggregates crypto news with AI-scored sentiment, detects large on-chain DEX trades (whale activity), and hosts a community Q&A forum with a reputation system.

> **Portfolio context:** Built to demonstrate production-grade patterns — automated data pipelines, NLP sentiment analysis, JWT authentication with Google OAuth, threaded discussions, and signal-based side effects.

---

## ✨ Features

### 📈 Price Intelligence

- BTC, ETH, BNB, SOL prices fetched every **15 minutes** via CoinGecko (free, no key)
- Interactive line charts with interval switching (1H / 6H / 1D / 7D / 30D)
- 24h high, low, average, % change, market cap — all pre-computed
- Daily summaries aggregated nightly into a separate table for fast 30-day trend queries

### 📰 News Sentiment

- Crypto headlines from **50+ outlets** via CryptoCompare, fetched every **30 minutes**
- Keyword-based NLP sentiment scoring (`bullish` / `bearish` / `neutral`)
- Filter by sentiment tab or coin ticker (BTC, ETH, SOL, BNB)
- Sentiment breakdown chart on the Analytics page

### 🐋 Whale Tracker

- Large DEX trades ($50k+) detected using **CoinMarketCap DEX API**, fetched every **10 minutes**
- Tracks top pairs: WETH/USDC, WBTC/USDC, WETH/USDT, SOL/USDC
- Filter by symbol, minimum USD value, trade type (buy / sell), or DEX name
- Auto-refreshes every 30 seconds — whale feed stays live without a page reload

### 💬 Community Forum

- Threaded Q&A posts with self-referential replies (reply to a reply)
- Upvote / downvote on posts and replies
- Post author can mark one reply as **accepted answer** (Stack Overflow style)
- **Reputation system:** +10 per upvote received, +15 for accepted answer, -2 per downvote
- Reputation scores updated automatically via Django signal handlers — no view logic needed
- Tag-based discovery with sidebar filtering and sort by newest / top voted

### 🔐 Authentication

- JWT authentication (access + refresh tokens) with **automatic silent refresh**
- **Google OAuth** — frontend-only redirect flow, backend port never exposed to user
- Auto-login after registration — no second login step
- `UserProfile` and default watchlist preferences auto-created via Django signal on every new user
- Zustand + localStorage auth store persists across page refreshes
- Protected routes redirect to login and return to the original page after auth

### 📊 Analytics Dashboard

- Sentiment breakdown bar charts across all fetched articles
- 24h whale volume totals and per-symbol breakdown
- 30-day Bitcoin average price trend (from pre-aggregated `DailySummary` table)

### ⚙️ Pipeline Status

- Audit log of every automated fetch run: source, status, record count, duration, error
- Three tracked sources: `coingecko` · `cryptocompare-news` · `cmc-dex`

---

## 🗂️ Architecture

```
┌─────────────────────────────────────────────────────┐
│               External APIs (free tier)              │
│  CoinGecko · CryptoCompare · CoinMarketCap DEX      │
└────────────┬──────────────┬──────────────┬──────────┘
             │ every 15m    │ every 30m    │ every 10m
             ▼              ▼              ▼
┌─────────────────────────────────────────────────────┐
│              Celery Beat + Workers                   │
│  fetch_crypto · fetch_news · fetch_whale_txns       │
│              Broker: Redis                           │
└────────────────────────┬────────────────────────────┘
                         │ Django ORM writes
                         ▼
┌─────────────────────────────────────────────────────┐
│                   PostgreSQL                         │
│  CryptoPrice · NewsArticle · WhaleTransaction        │
│  DailySummary · Post · Reply · Vote · UserReputation │
└────────────────────────┬────────────────────────────┘
                         │ DRF ViewSets + JWT
                         ▼
┌─────────────────────────────────────────────────────┐
│              Django REST Framework                   │
│  /api/crypto/ · /api/news/ · /api/whales/            │
│  /api/analytics/ · /api/forum/ · /api/auth/         │
└────────────────────────┬────────────────────────────┘
                         │ Axios + Zustand
                         ▼
┌─────────────────────────────────────────────────────┐
│           React 18 + Vite (Vercel)                  │
│  Dashboard · News · Whales · Forum · Analytics      │
└─────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer             | Technology                              |
| ----------------- | --------------------------------------- |
| Backend framework | Django 5.0                              |
| REST API          | Django REST Framework                   |
| Task queue        | Celery 5.3                              |
| Message broker    | Redis                                   |
| Task scheduler    | Celery Beat (DB scheduler)              |
| Auth              | SimpleJWT + Google OAuth2               |
| Nested routing    | drf-nested-routers                      |
| Database (prod)   | PostgreSQL                              |
| Database (dev)    | SQLite                                  |
| Frontend          | React 18 + Vite                         |
| Styling           | Tailwind CSS                            |
| Charts            | Chart.js + react-chartjs-2              |
| Animations        | Framer Motion                           |
| Global state      | Zustand                                 |
| HTTP client       | Axios (with silent refresh interceptor) |
| Backend deploy    | Railway                                 |
| Frontend deploy   | Vercel                                  |

---

## 📁 Project Structure

```
PulseBoard-Real-time-data-pipelines/
├── PulseBoard-backend/
│   ├── PulseBoard/              # Django config package
│   │   ├── settings/
│   │   │   ├── base.py          # Shared settings, Celery, DRF
│   │   │   ├── development.py   # SQLite, CORS all, DEBUG=True
│   │   │   └── production.py    # PostgreSQL, whitenoise, CORS whitelist
│   │   ├── celery.py            # Celery app instance
│   │   └── urls.py              # Root URL router
│   └── apps/
│       ├── accounts/            # Auth, UserProfile (signal), preferences
│       ├── market_data/         # CoinMetadata, CryptoPrice, prices API
│       ├── news/                # NewsSource, NewsArticle, sentiment API
│       ├── whales/              # WhaleTransaction, DEX trades API
│       ├── analytics/           # DailySummary, aggregation services
│       ├── forum/               # Post, Reply, Vote, UserReputation, signals
│       └── pipeline/            # Celery tasks, FetchLog, fetchers/
│           └── fetchers/
│               ├── crypto.py    # CoinGecko
│               ├── news.py      # CryptoCompare + keyword sentiment
│               └── whales.py    # CMC DEX top pairs + trade filter
│
└── PulseBoard-frontend/
    └── src/
        ├── pages/               # Dashboard, CryptoDetail, NewsFeed,
        │                        # WhaleTracker, Analytics, Forum,
        │                        # PostDetail, Pipeline, Login, Register
        ├── components/
        │   ├── layout/          # Navbar, AuthLayout, ProtectedRoute
        │   ├── charts/          # LineChart wrapper
        │   ├── cards/           # StatCard, NewsCard, WhaleCard, PostCard
        │   └── ui/              # FormInput, GoogleButton, SentimentBadge,
        │                        # IntervalToggle, Spinner, LoadingScreen
        ├── hooks/               # useCryptoPrices, useNews, useWhales,
        │                        # useAutoRefresh, useAppBoot
        ├── services/            # api.js (Axios + refresh), all service files
        ├── store/               # authStore (Zustand + localStorage)
        └── utils/               # formatters.js, chartHelpers.js
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- Redis (running locally on port 6379)
- Git

### 1 — Clone the repo

```bash
git clone https://github.com/alanroy003/PulseBoard-Real-time-data-pipelines.git
cd PulseBoard-Real-time-data-pipelines
```

### 2 — Backend setup

```bash
cd PulseBoard-backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3 — Create `.env`

```bash
cp .env.example .env
```

Fill in your values:

```env
SECRET_KEY=your-django-secret-key
DJANGO_SETTINGS_MODULE=PulseBoard.settings.development
REDIS_URL=redis://localhost:6379/0

COINGECKO_BASE_URL=https://api.coingecko.com/api/v3

CRYPTOCOMPARE_API_KEY=your-key
CRYPTOCOMPARE_BASE_URL=https://min-api.cryptocompare.com

CMC_API_KEY=your-key
CMC_BASE_URL=https://pro-api.coinmarketcap.com
CMC_WHALE_MIN_USD=50000

GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:5173/auth/google/callback
```

> **Free API keys:**
>
> - CoinGecko: no key required
> - CryptoCompare: [Sign up free](https://min-api.cryptocompare.com) — 100k calls/month
> - CoinMarketCap: [Sign up free](https://pro.coinmarketcap.com) — 10k credits/month
> - Google OAuth: [Google Cloud Console](https://console.cloud.google.com) — free

### 4 — Run migrations + seed

```bash
python manage.py migrate
python manage.py createsuperuser

# Seed initial data
python manage.py shell -c "
from apps.pipeline.tasks import fetch_crypto_prices, fetch_news, fetch_whale_transactions
fetch_crypto_prices()
fetch_news()
fetch_whale_transactions()
"
```

### 5 — Frontend setup

```bash
cd ../PulseBoard-frontend
npm install
cp .env.example .env      # set VITE_API_URL=http://localhost:8000/api
```

### 6 — Run everything

Open **3 terminals:**

```bash
# Terminal 1 — Django
cd PulseBoard-backend && source venv/bin/activate
python manage.py runserver

# Terminal 2 — Celery (worker + beat scheduler in dev)
cd PulseBoard-backend && source venv/bin/activate
celery -A PulseBoard worker -B --loglevel=info

# Terminal 3 — React
cd PulseBoard-frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) 🎉

---

## 🌐 API Endpoints

| Method | Endpoint                                     | Description                                       |
| ------ | -------------------------------------------- | ------------------------------------------------- |
| `POST` | `/api/auth/register/`                        | Register — returns JWT immediately                |
| `POST` | `/api/auth/login/`                           | Login with username + password                    |
| `POST` | `/api/auth/google/`                          | Google OAuth code exchange                        |
| `POST` | `/api/auth/refresh/`                         | Silently refresh access token                     |
| `POST` | `/api/auth/logout/`                          | Blacklist refresh token                           |
| `GET`  | `/api/auth/me/`                              | Current user profile + reputation                 |
| `GET`  | `/api/crypto/prices/`                        | Price history `?coin=bitcoin&start=&end=`         |
| `GET`  | `/api/news/articles/`                        | News feed `?sentiment=bullish&coin=BTC`           |
| `GET`  | `/api/whales/transactions/`                  | DEX trades `?symbol=WETH&min_usd=100000&type=buy` |
| `GET`  | `/api/analytics/sentiment/`                  | Bullish/bearish/neutral counts                    |
| `GET`  | `/api/analytics/whale-stats/`                | 24h total volume + trade count                    |
| `GET`  | `/api/analytics/summary/`                    | Daily high/low/avg `?identifier=bitcoin&days=30`  |
| `GET`  | `/api/forum/posts/`                          | Posts `?tag=bitcoin&sort=-vote_count`             |
| `POST` | `/api/forum/posts/{id}/vote/`                | Upvote or downvote a post                         |
| `POST` | `/api/forum/posts/{id}/replies/{id}/accept/` | Mark reply as accepted answer                     |
| `GET`  | `/api/pipeline/logs/`                        | Fetch audit log (last 50 runs)                    |

All list endpoints are paginated: `{ count, next, previous, results }`.

---

## 🚢 Deployment

### Backend → Railway

1. Create a new Railway project from this GitHub repo
2. Set root directory to `PulseBoard-backend`
3. Add **PostgreSQL** and **Redis** plugins
4. Add environment variables (same as `.env`, with production values)
5. Set `DJANGO_SETTINGS_MODULE=PulseBoard.settings.production`
6. Add two additional Railway services for Celery:
   - Worker: `celery -A PulseBoard worker --loglevel=info`
   - Beat: `celery -A PulseBoard beat --loglevel=info`
7. Run migrations via Railway shell: `python manage.py migrate`

### Frontend → Vercel

1. Import this repo on [Vercel](https://vercel.com)
2. Set root directory to `PulseBoard-frontend`
3. Add env var: `VITE_API_URL=https://your-backend.up.railway.app/api`
4. Deploy — Vercel handles the Vite build automatically

### Production env variables checklist

```
DJANGO_SETTINGS_MODULE  = PulseBoard.settings.production
SECRET_KEY              = <generate with secrets.token_urlsafe(50)>
DATABASE_URL            = <from Railway PostgreSQL plugin>
REDIS_URL               = <from Railway Redis plugin>
CORS_ALLOWED_ORIGINS    = https://your-app.vercel.app
COINGECKO_BASE_URL      = https://api.coingecko.com/api/v3
CRYPTOCOMPARE_API_KEY   = <your key>
CRYPTOCOMPARE_BASE_URL  = https://min-api.cryptocompare.com
CMC_API_KEY             = <your key>
CMC_BASE_URL            = https://pro-api.coinmarketcap.com
CMC_WHALE_MIN_USD       = 50000
GOOGLE_CLIENT_ID        = <your key>
GOOGLE_CLIENT_SECRET    = <your key>
GOOGLE_REDIRECT_URI     = https://your-app.vercel.app/auth/google/callback
```

---

## 📊 Database Design Highlights

| Table              | Rows after 90 days | Purpose                                                  |
| ------------------ | ------------------ | -------------------------------------------------------- |
| `CryptoPrice`      | ~35,000            | Raw price ticks, indexed on `(coin, -fetched_at)`        |
| `NewsArticle`      | ~4,000             | Deduplicated by URL — no duplicates even if task retries |
| `WhaleTransaction` | ~25,000            | Deduplicated by `tx_hash`                                |
| `DailySummary`     | ~360               | Pre-aggregated — powers 30-day charts in one query       |
| `FetchLog`         | ~13,000            | Audit trail for every pipeline run                       |

**Total estimated size: ~25 MB** — comfortably within Railway's free PostgreSQL tier.

**Key optimisation:** 30-day trend charts query `DailySummary` (30 rows) instead of `CryptoPrice` (2,880 rows) — a 96× reduction in scanned rows with no extra infrastructure.

---

## 🗒️ Automated Pipeline Schedule

| Task                       | Source        | Interval       | Monthly API cost        |
| -------------------------- | ------------- | -------------- | ----------------------- |
| `fetch_crypto_prices`      | CoinGecko     | Every 15 min   | Free (no key)           |
| `fetch_news`               | CryptoCompare | Every 30 min   | ~5,760 / 100,000 calls  |
| `fetch_whale_transactions` | CMC DEX       | Every 10 min   | ~6,480 / 10,000 credits |
| `generate_daily_summaries` | Internal      | Daily at 00:05 | —                       |

---

## 🤝 Contributing

Contributions are welcome. Please open an issue first to discuss what you'd like to change.

```bash
# Fork the repo, then:
git checkout -b feat/your-feature-name
git commit -m "feat: describe your change"
git push origin feat/your-feature-name
# Open a pull request
```

---

## 📄 License

MIT © [Alan Roy](https://github.com/alanroy003)

---

<div align="center">

Built with ⚡ by [Alan Roy](https://github.com/alanroy003) — Kerala, India

_If this project helped you, consider giving it a ⭐_

</div>
