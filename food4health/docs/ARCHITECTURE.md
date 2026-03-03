# Food4Health System Architecture

## Overview

Food4Health is a full-stack web application designed to manage Hartford Hospital's prescription-based food pantry. The system helps clinic staff track inventory, record patient visits, manage donor relationships, and predict inventory needs.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    React Frontend                        │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │    │
│  │  │Inventory │ │ Patient  │ │Analytics │ │  Donor   │   │    │
│  │  │  Module  │ │ Check-In │ │Dashboard │ │  Portal  │   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │    │
│  │                      │                                   │    │
│  │              ┌───────┴───────┐                          │    │
│  │              │  API Service  │                          │    │
│  │              │    Layer      │                          │    │
│  │              └───────────────┘                          │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SERVER LAYER                              │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Flask Backend                         │    │
│  │  ┌──────────────────────────────────────────────────┐   │    │
│  │  │              REST API Endpoints                   │   │    │
│  │  │  /inventory  /visits  /donors  /donations        │   │    │
│  │  │              /analytics/*                         │   │    │
│  │  └──────────────────────────────────────────────────┘   │    │
│  │                      │                                   │    │
│  │              ┌───────┴───────┐                          │    │
│  │              │  SQLAlchemy   │                          │    │
│  │              │     ORM       │                          │    │
│  │              └───────────────┘                          │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ SQL
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    PostgreSQL                            │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │    │
│  │  │inventory │ │ patient_ │ │  donors  │ │donations │   │    │
│  │  │          │ │  visits  │ │          │ │          │   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend
- **React 18**: Component-based UI library
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Chart.js**: Data visualization library
- **Axios**: HTTP client (available, using fetch for simplicity)

### Backend
- **Flask**: Lightweight Python web framework
- **SQLAlchemy**: ORM for database operations
- **Flask-CORS**: Cross-origin resource sharing
- **pandas**: Data analysis for predictions
- **psycopg2**: PostgreSQL adapter

### Database
- **PostgreSQL**: Relational database
- **JSONB**: For flexible item lists in visits/donations

## Design Decisions

### 1. RESTful API Design

The API follows REST conventions:
- Resources are nouns (`/inventory`, `/visits`, `/donors`)
- HTTP methods indicate actions (GET, POST, PUT, DELETE)
- Status codes convey results (200, 201, 400, 404, 500)

This makes the API intuitive and predictable.

### 2. JSONB for Item Lists

Patient visits and donations store item lists as JSONB:

```json
{
  "items_received": [
    {"item_id": 1, "item_name": "Apples", "quantity": 5}
  ]
}
```

**Why JSONB over a junction table?**
- Simpler queries for common operations
- Preserves item names at time of transaction
- Reduces JOIN complexity
- Acceptable trade-off since we rarely query individual items within visits

### 3. Transactional Inventory Updates

When a patient visit is recorded:
1. Validate all items have sufficient quantity
2. If any item is insufficient, reject the entire request
3. Only if all items pass, deduct quantities

This prevents partial updates that could leave data inconsistent.

### 4. Centralized API Service Layer

Frontend API calls go through `services/api.js`:
- Single source of truth for API configuration
- Consistent error handling
- Easy to mock for testing
- Simple to update if endpoints change

### 5. Custom React Hooks

Data fetching logic is encapsulated in hooks (`hooks/useApi.js`):
- Separates data logic from UI components
- Provides loading/error states automatically
- Enables easy refetching
- Improves code reusability

### 6. Predictive Analytics Approach

The prediction algorithm:
1. Analyzes 60 days of distribution data
2. Calculates average weekly usage per item
3. Projects days until stockout
4. Recommends 2-week supply as reorder quantity

**Confidence scoring**: Based on data points available. More historical data = higher confidence.

## Database Schema

### Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────────┐
│   donors    │       │   donations     │
├─────────────┤       ├─────────────────┤
│ donor_id PK │◄──────│ donor_id FK     │
│ donor_name  │       │ donation_id PK  │
│ email       │       │ items_donated   │
│ phone       │       │ total_value     │
│ organization│       │ donation_date   │
└─────────────┘       └─────────────────┘
                              │
                              │ Updates
                              ▼
┌─────────────────┐   ┌─────────────────┐
│ patient_visits  │   │   inventory     │
├─────────────────┤   ├─────────────────┤
│ visit_id PK     │   │ item_id PK      │
│ patient_id      │──►│ item_name       │
│ items_received  │   │ category        │
│ visit_date      │   │ quantity        │
│ notes           │   │ unit            │
└─────────────────┘   │ expiration_date │
        │             │ source          │
        │ Deducts     └─────────────────┘
        └─────────────────────┘
```

### Table Definitions

See `schema.sql` for complete definitions with indexes and constraints.

## API Endpoints

### Inventory
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/inventory | List all items |
| POST | /api/inventory | Create item |
| PUT | /api/inventory/:id | Update item |
| DELETE | /api/inventory/:id | Delete item |

### Patient Visits
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/visits | List visits (filterable) |
| POST | /api/visits | Record visit + deduct inventory |
| GET | /api/visits/:id | Get single visit |

### Donors & Donations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/donors | List donors |
| POST | /api/donors | Register donor |
| GET | /api/donors/:id | Get donor with history |
| GET | /api/donations | List donations |
| POST | /api/donations | Log donation + update inventory |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/analytics/summary | Dashboard stats |
| GET | /api/analytics/top-items | Most distributed items |
| GET | /api/analytics/patients-timeline | Visits over time |
| GET | /api/analytics/inventory-by-category | Category breakdown |
| GET | /api/analytics/recent-activity | Activity feed |
| GET | /api/analytics/predictions | Stockout predictions |

## Security Considerations

### Current Implementation
- CORS restricted to specific origins
- Input validation on all endpoints
- SQL injection prevention via ORM
- Error messages don't expose internals

### Production Recommendations
- Add authentication (JWT or session-based)
- Implement rate limiting
- Use HTTPS only
- Add request logging
- Implement role-based access control
- Encrypt sensitive data at rest

## Performance Considerations

### Database
- Indexes on frequently queried columns (category, dates, foreign keys)
- JSONB for flexible data with indexing capability
- Connection pooling via SQLAlchemy

### Frontend
- Skeleton loading for better perceived performance
- Parallel API calls where possible
- Debounced search inputs
- Memoized expensive calculations

### API
- Pagination support for list endpoints
- Efficient queries (avoid N+1)
- Response caching headers (future)

## Testing Strategy

### Backend
- Unit tests for utility functions
- Integration tests for API endpoints
- Database transaction tests

### Frontend
- Component unit tests with React Testing Library
- API service mocking
- End-to-end tests with Cypress (future)

## Deployment

### Development
```bash
# Backend
cd food4health-backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py

# Frontend
cd food4health-frontend
npm install
npm run dev
```

### Production
- Backend: Deploy to Render, Heroku, or AWS
- Frontend: Deploy to Vercel, Netlify, or S3+CloudFront
- Database: Managed PostgreSQL (Render, AWS RDS, etc.)

## Future Enhancements

1. **User Authentication**: Role-based access for staff vs. admin
2. **Barcode Scanning**: Mobile-friendly inventory updates
3. **Email Notifications**: Low stock alerts, donation receipts
4. **Reporting**: PDF/CSV export for compliance
5. **Multi-location**: Support for multiple pantry sites
6. **Mobile App**: React Native companion app
