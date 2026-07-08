# FairShare - Wealth & Tax Inequality Visualizer

## Live Demo

- **Frontend**: https://fairshare-frontend.vercel.app (replace with your URL)
- **Backend API**: https://fairshare-api-ten.vercel.app/api

## The Problem

People know inequality is bad but can't *feel* the scale of it.

Saying **"Elon Musk made $10B last year"** means nothing.

Showing it as **"that's every teacher in BC paid for 400 years"** hits differently.

## What FairShare Does

FairShare pulls real public data (billionaire wealth, government budgets, occupation salaries) and lets users build comparisons and visualizations that make inequality tangible.

### Core Features

| Feature | Status | Description |
|---------|--------|-------------|
| Wealth vs Salary Comparisons | Done | Compare a billionaire's wealth to years of an occupation's salary |
| Shareable Cards | Done | Each comparison gets a unique URL to share |
| D3.js Visualizations | Done | Visual bar charts showing the scale of wealth |
| Tax Revenue Calculator | Done | "What could we fund if we taxed X at 40%?" |
| Explore Data | Done | Browse billionaires and occupations |

### Planned Features

| Feature | Status | Description |
|---------|--------|-------------|
| AI Q&A Layer | Planned | Ask freeform questions like "What could BC fund with a 2% wealth tax?" using Claude API + RAG |
| Real-time Data Pipeline | Planned | Auto-fetch from Forbes RTB API, Statistics Canada, BC Data Catalogue |
| User Accounts | Scaffolded | Save and manage your comparisons |
| Embeddable Widgets | Planned | Embed comparison cards on other websites |
| ML Projections | Planned | "What happens to inequality under policy X?" regression models |

## Architecture

```
FairShare/
├── FairShare_frontend/     # React 18 + Vite 5 + Tailwind CSS 3
│   ├── src/
│   │   ├── components/     # ComparisonBuilder, VisualizationCard
│   │   ├── pages/          # HomePage, ComparePage, ExplorePage
│   │   └── services/       # API client
│
├── backend/                # Express.js REST API (Vercel Serverless)
│   ├── api/                # Serverless function entry point
│   └── src/                # Local development server
│       ├── routes/         # billionaires, occupations, budgets, comparisons, auth
│       └── utils/          # Comparison calculation engine
│
├── data-pipeline/          # Data ingestion (Node.js)
│   ├── seeds/              # Initial seed data (JSON)
│   └── src/sources/        # Forbes API, Stats Canada integrations
│
└── database/
    └── migrations/         # PostgreSQL schema
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite 5, Tailwind CSS 3, React Router 6, TanStack Query 5, D3.js 7 |
| Backend | Node.js, Express 4, Vercel Serverless Functions |
| Database | PostgreSQL (hosted on Neon) |
| Hosting | Vercel (Frontend + Backend), Neon (Database) |

## Database Schema

### Tables

- **billionaires** - Name, net worth, company, country, rank, year
- **occupations** - Job title, average salary, jurisdiction (BC), employment count
- **government_budgets** - Category, amount, fiscal year, jurisdiction
- **comparisons** - User-created comparisons with shareable slugs
- **users** - Authentication and saved comparisons

## API Endpoints

### Public Endpoints

```
GET  /api/health            # Health check
GET  /api/billionaires      # List billionaires (with search, pagination)
GET  /api/billionaires/:id  # Get single billionaire

GET  /api/occupations       # List occupations (filter by jurisdiction)
GET  /api/occupations/:id   # Get single occupation

GET  /api/budgets           # List budget items

POST /api/comparisons           # Create a new comparison
GET  /api/comparisons/:slug     # Get comparison by share slug
POST /api/comparisons/calculate # Calculate without saving
```

### Auth Endpoints

```
POST /api/auth/register     # Create account
POST /api/auth/login        # Login, get JWT
```

## Deployment

### Prerequisites
- GitHub account
- Vercel account
- Neon account (for PostgreSQL)

### 1. Database Setup (Neon)

1. Create a new project at [neon.tech](https://neon.tech)
2. Copy your connection string
3. Run migrations locally:
   ```bash
   # Set DATABASE_URL in .env
   npm run db:migrate
   npm run db:seed
   ```

### 2. Backend Deployment (Vercel)

1. Import repo to Vercel
2. Set **Root Directory**: `backend`
3. Set **Framework Preset**: Other
4. Add environment variables:
   ```
   DATABASE_URL=your-neon-connection-string
   JWT_SECRET=your-secret-key
   ```
5. Deploy

### 3. Frontend Deployment (Vercel)

1. Create another Vercel project from same repo
2. Set **Root Directory**: `FairShare_frontend`
3. Set **Framework Preset**: Vite
4. Add environment variable:
   ```
   VITE_API_URL=https://your-backend.vercel.app/api
   ```
5. Deploy

## Running Locally

```bash
# Clone the repo
git clone https://github.com/mderoca/fairshare.git
cd fairshare

# Install dependencies
cd FairShare_frontend && npm install
cd ../backend && npm install
cd ../data-pipeline && npm install

# Set up environment
cp .env.example .env
# Edit .env with your DATABASE_URL

# Run migrations and seed data
npm run db:migrate
npm run db:seed

# Start development servers (from root)
npm run dev

# Frontend: http://localhost:5173
# Backend:  http://localhost:3001
```

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
JWT_SECRET=your-secret-key
PORT=3001
```

### Frontend (Vercel or .env.local)
```env
VITE_API_URL=https://your-backend.vercel.app/api
```

## Comparison Types

### 1. Wealth vs Salaries
Compare a billionaire's net worth to an occupation's annual salary.

**Calculations:**
- Years of single salary equivalent
- Number of workers that could be paid for 1 year
- Years all workers in jurisdiction could be paid

**Example output:**
> "Elon Musk's wealth of $241B equals 3,347,222 years of a Teacher's salary. That could pay every Teacher in BC for 136 years."

### 2. Tax Revenue Allocation
Calculate hypothetical tax revenue and what it could fund.

**Calculations:**
- Tax revenue at specified rate
- Years of budget category funded

**Example output:**
> "Taxing Elon Musk at 40% would generate $130B CAD, enough to fund BC's Education budget for 15.3 years."

## Data Sources

| Source | Data Type | Update Frequency |
|--------|-----------|------------------|
| Forbes RTB API | Billionaire net worth | Real-time |
| Statistics Canada WDS | Occupation wages | Quarterly |
| BC Data Catalogue | Provincial budgets | Annual |
| World Bank API | Global inequality metrics | Annual |

## Future Roadmap

### Phase 1: Core Features (Complete)
- [x] Comparison builder UI
- [x] Wealth vs salary calculations
- [x] Shareable comparison links
- [x] D3.js visualizations
- [x] Explore data page
- [x] Vercel deployment (frontend + backend)
- [x] Neon PostgreSQL database

### Phase 2: Data Pipeline
- [ ] Forbes RTB API integration (auto-fetch)
- [ ] Statistics Canada WDS integration
- [ ] BC Budget PDF parsing
- [ ] Scheduled data updates

### Phase 3: AI Layer
- [ ] Claude API integration
- [ ] RAG system for data-grounded Q&A
- [ ] Natural language query interface
- [ ] "What if" policy simulations

### Phase 4: Social Features
- [ ] User accounts and saved comparisons
- [ ] Embeddable iframe widgets
- [ ] Social sharing with Open Graph cards
- [ ] Contributor role for data corrections

### Phase 5: ML Projections
- [ ] Historical wealth/inequality data
- [ ] Regression models for policy projections
- [ ] "What happens under policy X" predictions

## License

MIT
