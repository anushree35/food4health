# Quick Start Guide

Follow these steps to get the Food4Health Management System running on your machine.

## Prerequisites Check

Make sure you have installed:
- ✅ **PostgreSQL** (database)
- ✅ **Python 3.8+** (backend)
- ✅ **Node.js 18+** (frontend)
- ✅ **npm** (comes with Node.js)

## Step-by-Step Setup

### Step 1: Set Up PostgreSQL Database

```bash
# Connect to PostgreSQL (you may need to enter your password)
psql -U postgres

# Create the database
CREATE DATABASE food4health;

# Exit PostgreSQL
\q
```

### Step 2: Initialize Database Schema

```bash
# Navigate to project root
cd /Users/anushreesabade/Downloads/food4health

# Run the schema file to create tables and sample data
psql -U postgres -d food4health -f food4health-backend/schema.sql
```

### Step 3: Set Up Backend (Terminal 1)

```bash
# Navigate to backend folder
cd food4health-backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env file - update DATABASE_URL with your PostgreSQL credentials
# For example: DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/food4health
# You can use: nano .env  or  open .env  (on Mac)

# Start the Flask backend server
python app.py
```

**✅ Backend should now be running at `http://localhost:5000`**

### Step 4: Set Up Frontend (Terminal 2)

Open a **NEW terminal window** and run:

```bash
# Navigate to frontend folder
cd /Users/anushreesabade/Downloads/food4health/food4health-frontend

# Install Node.js dependencies
npm install

# Start the development server
npm run dev
```

**✅ Frontend should now be running at `http://localhost:5173`**

### Step 5: Open in Browser

Open your browser and go to:
```
http://localhost:5173
```

You should see the Food4Health Management System!

## Troubleshooting

### Database Connection Issues

If you get database connection errors:

1. **Check PostgreSQL is running:**
   ```bash
   pg_isready
   ```

2. **Verify database exists:**
   ```bash
   psql -U postgres -l | grep food4health
   ```

3. **Check your .env file** in `food4health-backend/.env`:
   ```
   DATABASE_URL=postgresql://username:password@localhost:5432/food4health
   ```
   Replace `username` and `password` with your PostgreSQL credentials.

### Port Already in Use

If port 5000 or 5173 is already in use:

**Backend (port 5000):**
- Find and stop the process: `lsof -ti:5000 | xargs kill`
- Or change port in `app.py` (last line)

**Frontend (port 5173):**
- Vite will automatically use the next available port
- Or change in `vite.config.js`

### Python/Node Not Found

- **Python:** Make sure Python 3.8+ is installed: `python3 --version`
- **Node:** Make sure Node.js 18+ is installed: `node --version`
- If not installed, download from:
  - Python: https://www.python.org/downloads/
  - Node.js: https://nodejs.org/

### Module Not Found Errors

**Backend:**
```bash
cd food4health-backend
source venv/bin/activate
pip install -r requirements.txt
```

**Frontend:**
```bash
cd food4health-frontend
npm install
```

## What You Should See

Once everything is running:

1. **Inventory Tab** - View and manage food inventory
2. **Patient Check-In Tab** - Record patient visits
3. **Analytics Tab** - View charts and statistics
4. **Donors Tab** - Manage donors and donations
5. **Predictions Tab** - See predictive analytics

## Sample Data

The database schema includes sample inventory items:
- Fresh Apples (50 lbs)
- Whole Wheat Bread (30 loaves)
- Canned Beans (100 cans)
- Fresh Spinach (20 lbs)
- Brown Rice (200 lbs)

You can start using these immediately or add your own!

## Need Help?

Check the main `README.md` file for detailed documentation and API endpoints.
