# Contributing to Food4Health

Thank you for your interest in contributing to the Food4Health Management System!

## Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/yourusername/food4health.git
   cd food4health
   ```

2. **Set up the backend**
   ```bash
   cd food4health-backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Set up the frontend**
   ```bash
   cd food4health-frontend
   npm install
   ```

4. **Set up the database**
   ```bash
   createdb food4health
   psql -d food4health -f food4health-backend/schema.sql
   ```

5. **Run the development servers**
   ```bash
   # Terminal 1 - Backend
   cd food4health-backend && python app.py
   
   # Terminal 2 - Frontend
   cd food4health-frontend && npm run dev
   ```

## Code Style

### Python (Backend)
- Follow PEP 8 guidelines
- Use docstrings for functions and classes
- Keep functions focused and small
- Use type hints where helpful

### JavaScript/React (Frontend)
- Use functional components with hooks
- Follow the existing file structure
- Use meaningful variable and function names
- Add JSDoc comments for complex functions

## Commit Messages

Use clear, descriptive commit messages:

```
feat: add low stock email notifications
fix: correct inventory deduction calculation
docs: update API endpoint documentation
refactor: extract date formatting to utility function
```

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes with clear commits
3. Update documentation if needed
4. Test your changes thoroughly
5. Submit a PR with a clear description

## Questions?

Feel free to open an issue for questions or discussions.
