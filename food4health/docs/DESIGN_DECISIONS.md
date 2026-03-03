# Design Decisions & Trade-offs

This document explains the reasoning behind key architectural and implementation decisions in the Food4Health system.

## 1. Technology Choices

### Why Flask over Django?

**Decision**: Use Flask for the backend API.

**Reasoning**:
- Flask is lightweight and gives more control over project structure
- For a REST API, Django's built-in admin and template system are unnecessary overhead
- Flask-SQLAlchemy provides the ORM functionality we need
- Easier to understand for a focused API project
- Faster startup time and smaller footprint

**Trade-off**: We lose Django's built-in admin panel, which could be useful for data management. However, our React frontend provides this functionality.

### Why PostgreSQL over SQLite?

**Decision**: Use PostgreSQL as the database.

**Reasoning**:
- JSONB support for flexible item lists in visits/donations
- Better concurrent access handling for multi-user scenarios
- Production-ready from day one (no migration needed)
- Full-text search capabilities for future features
- Industry standard for healthcare applications

**Trade-off**: More complex setup than SQLite, requires running a database server.

### Why Tailwind CSS over Bootstrap or custom CSS?

**Decision**: Use Tailwind CSS for styling.

**Reasoning**:
- Utility-first approach speeds up development
- No context switching between HTML and CSS files
- Highly customizable through config
- Smaller bundle size (purges unused styles)
- Modern, consistent design system

**Trade-off**: HTML can look verbose with many utility classes. Mitigated by extracting common patterns into components.

## 2. Data Modeling Decisions

### JSONB for Item Lists

**Decision**: Store `items_received` and `items_donated` as JSONB columns instead of junction tables.

**Example**:
```json
{
  "items_received": [
    {"item_id": 1, "item_name": "Fresh Apples", "quantity": 5},
    {"item_id": 2, "item_name": "Whole Wheat Bread", "quantity": 2}
  ]
}
```

**Reasoning**:
1. **Historical accuracy**: Preserves item names at transaction time (items might be renamed later)
2. **Query simplicity**: Most queries need the full item list, not individual items
3. **Performance**: Single read vs. JOIN across tables
4. **Flexibility**: Easy to add fields (like unit price) without schema changes

**Trade-off**: 
- Can't easily query "all visits that included apples" without scanning JSONB
- Slight data denormalization

**Mitigation**: For analytics queries, we iterate through visits in Python where the flexibility is beneficial.

### Patient ID as String

**Decision**: Store `patient_id` as VARCHAR(50) instead of linking to a patients table.

**Reasoning**:
- HIPAA considerations: We don't store patient PII
- The ID is an external reference (hospital's system)
- Simplifies the data model
- Allows flexibility in ID format

**Trade-off**: Can't enforce referential integrity or store patient preferences.

## 3. API Design Decisions

### Transactional Visit Recording

**Decision**: When recording a patient visit, validate ALL items before deducting ANY.

**Implementation**:
```python
# First pass: validate
for item in items_received:
    if inventory[item.id].quantity < item.quantity:
        return error("Insufficient inventory")

# Second pass: deduct (only if all valid)
for item in items_received:
    inventory[item.id].quantity -= item.quantity
```

**Reasoning**:
- Prevents partial updates that leave data inconsistent
- Clear error messages tell staff exactly what's insufficient
- Matches user expectation: "all or nothing"

**Trade-off**: Slightly more complex code, two passes through items.

### Donation Auto-Updates Inventory

**Decision**: When a donation is logged, automatically add items to inventory.

**Reasoning**:
- Reduces manual work (no need to log donation AND add inventory)
- Ensures inventory always reflects actual stock
- Links inventory items to their source

**Trade-off**: 
- Coupling between donation and inventory logic
- Need to handle item name matching carefully

**Mitigation**: Match by exact item name; create new item if no match.

## 4. Frontend Architecture Decisions

### Centralized API Service Layer

**Decision**: All API calls go through `services/api.js`.

**Reasoning**:
- Single place to configure base URL, headers, error handling
- Easy to add authentication tokens later
- Simple to mock for testing
- Consistent error handling across the app

**Example**:
```javascript
// Instead of fetch() everywhere:
const response = await fetch('http://localhost:5000/api/inventory');

// We use:
const items = await inventoryApi.getAll();
```

### Custom Hooks for Data Fetching

**Decision**: Encapsulate data fetching in custom hooks (`useInventory`, `useAnalytics`).

**Reasoning**:
- Separates data logic from UI components
- Provides consistent loading/error states
- Enables easy refetching
- Components stay focused on rendering

**Example**:
```javascript
function InventoryPage() {
  const { inventory, loading, error, refetch } = useInventory();
  
  if (loading) return <Skeleton />;
  if (error) return <Error message={error} />;
  
  return <InventoryGrid items={inventory} />;
}
```

### Skeleton Loading over Spinners

**Decision**: Use skeleton screens instead of loading spinners.

**Reasoning**:
- Better perceived performance
- Shows content structure before data loads
- Prevents layout shifts
- More modern UX pattern

**Trade-off**: More code to maintain skeleton components.

## 5. Analytics & Predictions

### 60-Day Analysis Window

**Decision**: Analyze the last 60 days of data for predictions.

**Reasoning**:
- Long enough to capture patterns
- Short enough to reflect recent trends
- Balances accuracy with relevance
- Configurable via constant

**Trade-off**: May miss seasonal patterns (e.g., holiday demand).

### Confidence Scoring

**Decision**: Include a confidence percentage with predictions.

**Implementation**:
```python
confidence = min(100, (data_points / 10) * 100)
```

**Reasoning**:
- Helps staff understand prediction reliability
- More data = higher confidence
- Transparent about limitations
- Encourages data collection

### 14-Day Prediction Horizon

**Decision**: Only show items predicted to run out within 2 weeks.

**Reasoning**:
- Actionable timeframe for reordering
- Reduces noise from far-future predictions
- Matches typical delivery lead times
- Focuses attention on urgent items

## 6. Error Handling Philosophy

### User-Friendly Error Messages

**Decision**: Return helpful error messages, not technical details.

**Example**:
```python
# Instead of:
return jsonify({'error': str(e)}), 500

# We return:
return jsonify({'error': 'Failed to save item. Please try again.'}), 500
```

**Reasoning**:
- Users can't act on technical errors
- Prevents information leakage
- Better UX
- Technical details go to logs

### Graceful Degradation

**Decision**: If predictions fail (e.g., pandas not installed), return empty results instead of crashing.

**Reasoning**:
- System remains functional
- Clear message about what's missing
- Doesn't block other features

## 7. Security Decisions

### No Authentication (Development)

**Decision**: Skip authentication for initial development.

**Reasoning**:
- Faster iteration during development
- Focus on core functionality first
- Authentication is well-understood; can add later

**Production Requirement**: Must add authentication before deployment. Recommended: JWT tokens with role-based access.

### Input Validation

**Decision**: Validate and sanitize all inputs on the backend.

**Implementation**:
```python
item_name = data.get('item_name', '').strip()
if not item_name:
    return jsonify({'error': 'Item name is required'}), 400
```

**Reasoning**:
- Never trust client input
- Prevents injection attacks
- Ensures data quality
- Provides clear feedback

## Summary

These decisions prioritize:
1. **Simplicity**: Avoid over-engineering
2. **User Experience**: Fast, clear, helpful
3. **Maintainability**: Clean code, clear patterns
4. **Practicality**: Solve real problems
5. **Extensibility**: Easy to add features later

Each trade-off was made consciously, with clear reasoning documented for future reference.
