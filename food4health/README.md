# Food4Health Management System

A full-stack inventory management system built for Hartford Hospital's prescription-based food pantry, serving patients with food insecurity.

## Overview

Food4Health streamlines food pantry operations by providing:
- **Real-time inventory tracking** with expiration date monitoring
- **Patient visit recording** with automatic inventory deduction
- **Analytics dashboard** for data-driven decision making
- **Donor management** to track contributions and impact
- **Predictive analytics** to forecast inventory needs

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React 18, Vite | Component-based UI |
| Styling | Tailwind CSS | Utility-first CSS |
| Charts | Chart.js | Data visualization |
| Backend | Flask, Python | REST API |
| ORM | SQLAlchemy | Database abstraction |
| Database | PostgreSQL | Data persistence |
| Analytics | pandas | Predictive modeling |

## Project Structure

```
food4health/
├── food4health-frontend/          # React application
│   ├── src/
│   │   ├── components/            # UI components
│   │   │   └── ui/                # Reusable UI elements
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── services/              # API service layer
│   │   └── utils/                 # Helper functions & constants
│   └── ...
├── food4health-backend/           # Flask API
│   ├── app.py                     # Main application & routes
│   ├── models.py                  # Database models
│   ├── config.py                  # Configuration management
│   └── schema.sql                 # Database schema
└── docs/                          # Documentation
    ├── ARCHITECTURE.md            # System architecture
    └── DESIGN_DECISIONS.md        # Technical decisions
```

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 18+
- PostgreSQL 12+

### Setup

1. **Clone and set up the database**
   ```bash
   git clone <repository-url>
   cd food4health
   createdb food4health
   psql -d food4health -f food4health-backend/schema.sql
   ```

2. **Start the backend**
   ```bash
   cd food4health-backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   cp .env.example .env
   # Edit .env with your database credentials
   python app.py
   ```

3. **Start the frontend** (new terminal)
   ```bash
   cd food4health-frontend
   npm install
   npm run dev
   ```

4. **Open the application**
   ```
   http://localhost:5173
   ```

## Features

### Inventory Management
- Add, edit, and delete inventory items
- Track quantities, categories, and expiration dates
- Visual indicators for low stock and expiring items
- Source tracking for donations

### Patient Check-In
- Search and select items with autocomplete
- Real-time quantity validation
- Automatic inventory deduction
- Visit history tracking

### Analytics Dashboard
- Summary cards with key metrics
- Bar chart: Top distributed items
- Line chart: Patient visits over time
- Pie chart: Inventory by category
- Recent activity feed

### Donor Management
- Donor registration and contact management
- Donation logging with multiple items
- Automatic inventory updates from donations
- Donor contribution history

### Predictive Analytics
- 60-day historical analysis
- Stockout predictions with confidence scores
- Recommended reorder quantities
- Urgency-based prioritization

## API Documentation

### Inventory Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/inventory` | List all items |
| POST | `/api/inventory` | Create item |
| PUT | `/api/inventory/:id` | Update item |
| DELETE | `/api/inventory/:id` | Delete item |

### Patient Visit Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/visits` | List visits |
| POST | `/api/visits` | Record visit |
| GET | `/api/visits/:id` | Get visit details |

### Donor Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/donors` | List donors |
| POST | `/api/donors` | Register donor |
| GET | `/api/donors/:id` | Get donor with history |

### Donation Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/donations` | List donations |
| POST | `/api/donations` | Log donation |

### Analytics Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/summary` | Dashboard stats |
| GET | `/api/analytics/top-items` | Most distributed items |
| GET | `/api/analytics/patients-timeline` | Visit trends |
| GET | `/api/analytics/inventory-by-category` | Category breakdown |
| GET | `/api/analytics/predictions` | Stockout forecasts |

## Architecture

The system follows a three-tier architecture:

1. **Presentation Layer**: React SPA with component-based UI
2. **Application Layer**: Flask REST API with business logic
3. **Data Layer**: PostgreSQL with SQLAlchemy ORM

Key design decisions:
- JSONB for flexible item lists in transactions
- Transactional inventory updates (all-or-nothing)
- Centralized API service layer in frontend
- Custom hooks for data fetching patterns

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed documentation.

## Development

### Running Tests
```bash
# Backend
cd food4health-backend
pytest

# Frontend
cd food4health-frontend
npm test
```

### Code Style
- Python: PEP 8
- JavaScript: ESLint with React rules
- CSS: Tailwind utility classes

## Deployment

### Backend (Render/Heroku)
1. Set environment variables
2. Configure PostgreSQL addon
3. Deploy from GitHub

### Frontend (Vercel/Netlify)
1. Set `VITE_API_URL` to production API
2. Connect repository
3. Deploy

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This project was developed for Hartford Hospital's Food4Health program.

---

Built with care for patients facing food insecurity.
