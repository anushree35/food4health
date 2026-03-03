"""
Food4Health Management System - Flask Backend API

A RESTful API for managing Hartford Hospital's prescription-based food pantry.
This system helps track inventory, patient visits, donations, and provides
analytics to optimize food distribution to patients with food insecurity.

Author: Anushree Sabade
Created: January 2026
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
from config import config
import os

# Initialize Flask application
app = Flask(__name__)

# Load environment-specific configuration
# Using a config class pattern allows easy switching between dev/prod environments
env = os.getenv('FLASK_ENV', 'development')
app.config.from_object(config[env])

# Initialize SQLAlchemy for ORM-based database operations
# This provides a cleaner abstraction over raw SQL while maintaining performance
db = SQLAlchemy(app)

# Configure CORS to allow frontend requests
# In production, this should be restricted to specific domains
CORS(app, origins=app.config['CORS_ORIGINS'], supports_credentials=True)

# Import models after db initialization to avoid circular imports
# This is a common pattern in Flask applications with SQLAlchemy
import models
models.db = db
from models import Inventory, PatientVisit, Donor, Donation

# =============================================================================
# INVENTORY ENDPOINTS
# These endpoints manage the food pantry's inventory - the core of the system
# =============================================================================

@app.route('/api/inventory', methods=['GET'])
def get_inventory():
    """
    Retrieve all inventory items.
    
    Used by the frontend to display the inventory grid and populate
    the item selection dropdown in patient check-in.
    
    Returns:
        JSON array of inventory items sorted by item name
    """
    try:
        items = Inventory.query.order_by(Inventory.item_name).all()
        return jsonify([item.to_dict() for item in items]), 200
    except Exception as e:
        app.logger.error(f"Error fetching inventory: {str(e)}")
        return jsonify({'error': 'Failed to retrieve inventory'}), 500


@app.route('/api/inventory', methods=['POST'])
def add_inventory_item():
    """
    Add a new item to inventory.
    
    Validates required fields and handles date parsing. The item_name
    is required; all other fields have sensible defaults.
    
    Expected JSON:
        {
            "item_name": "Fresh Apples",      (required)
            "category": "Produce",             (optional)
            "quantity": 50,                    (optional, defaults to 0)
            "unit": "lbs",                     (optional, defaults to "units")
            "expiration_date": "2026-02-15",   (optional, ISO format)
            "source": "Local Farm",            (optional)
            "date_received": "2026-01-20"      (optional, ISO format)
        }
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or not data.get('item_name', '').strip():
            return jsonify({'error': 'Item name is required'}), 400
        
        # Parse dates safely - returns None if date string is empty or invalid
        expiration_date = _parse_date(data.get('expiration_date'))
        date_received = _parse_date(data.get('date_received'))
        
        new_item = Inventory(
            item_name=data['item_name'].strip(),
            category=data.get('category', '').strip() or None,
            quantity=float(data.get('quantity', 0)),
            unit=data.get('unit', 'units').strip(),
            expiration_date=expiration_date,
            source=data.get('source', '').strip() or None,
            date_received=date_received
        )
        
        db.session.add(new_item)
        db.session.commit()
        
        app.logger.info(f"Added inventory item: {new_item.item_name}")
        return jsonify(new_item.to_dict()), 201
        
    except ValueError as e:
        return jsonify({'error': f'Invalid data format: {str(e)}'}), 400
    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Error adding inventory item: {str(e)}")
        return jsonify({'error': 'Failed to add item'}), 500


@app.route('/api/inventory/<int:item_id>', methods=['PUT'])
def update_inventory_item(item_id):
    """
    Update an existing inventory item.
    
    Only updates fields that are provided in the request body.
    This allows partial updates without requiring all fields.
    """
    try:
        item = Inventory.query.get(item_id)
        if not item:
            return jsonify({'error': 'Item not found'}), 404
            
        data = request.get_json()
        
        # Update only provided fields
        if 'item_name' in data:
            item.item_name = data['item_name'].strip()
        if 'category' in data:
            item.category = data['category'].strip() or None
        if 'quantity' in data:
            item.quantity = float(data['quantity'])
        if 'unit' in data:
            item.unit = data['unit'].strip()
        if 'expiration_date' in data:
            item.expiration_date = _parse_date(data['expiration_date'])
        if 'source' in data:
            item.source = data['source'].strip() or None
        if 'date_received' in data:
            item.date_received = _parse_date(data['date_received'])
        
        db.session.commit()
        
        app.logger.info(f"Updated inventory item {item_id}: {item.item_name}")
        return jsonify(item.to_dict()), 200
        
    except ValueError as e:
        return jsonify({'error': f'Invalid data format: {str(e)}'}), 400
    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Error updating inventory item {item_id}: {str(e)}")
        return jsonify({'error': 'Failed to update item'}), 500


@app.route('/api/inventory/<int:item_id>', methods=['DELETE'])
def delete_inventory_item(item_id):
    """
    Remove an item from inventory.
    
    Note: In a production system, you might want to soft-delete instead
    to maintain historical records for analytics.
    """
    try:
        item = Inventory.query.get(item_id)
        if not item:
            return jsonify({'error': 'Item not found'}), 404
            
        item_name = item.item_name
        db.session.delete(item)
        db.session.commit()
        
        app.logger.info(f"Deleted inventory item {item_id}: {item_name}")
        return jsonify({'message': f'Successfully deleted {item_name}'}), 200
        
    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Error deleting inventory item {item_id}: {str(e)}")
        return jsonify({'error': 'Failed to delete item'}), 500


# =============================================================================
# PATIENT VISIT ENDPOINTS
# Track patient visits and automatically deduct distributed items from inventory
# =============================================================================

@app.route('/api/visits', methods=['GET'])
def get_visits():
    """
    Retrieve patient visits with optional filtering.
    
    Query Parameters:
        patient_id: Filter by specific patient
        limit: Maximum number of results
        offset: Skip first N results (for pagination)
    """
    try:
        query = PatientVisit.query
        
        # Apply filters if provided
        patient_id = request.args.get('patient_id')
        if patient_id:
            query = query.filter_by(patient_id=patient_id)
        
        # Order by most recent first
        query = query.order_by(PatientVisit.visit_date.desc())
        
        # Apply pagination
        limit = request.args.get('limit', type=int)
        offset = request.args.get('offset', type=int, default=0)
        if limit:
            query = query.limit(limit).offset(offset)
        
        visits = query.all()
        return jsonify([visit.to_dict() for visit in visits]), 200
        
    except Exception as e:
        app.logger.error(f"Error fetching visits: {str(e)}")
        return jsonify({'error': 'Failed to retrieve visits'}), 500


@app.route('/api/visits', methods=['POST'])
def create_visit():
    """
    Record a patient visit and deduct items from inventory.
    
    This is a transactional operation - if any part fails (e.g., insufficient
    inventory), the entire operation is rolled back to maintain data integrity.
    
    Expected JSON:
        {
            "patient_id": "PAT-12345",
            "items_received": [
                {"item_id": 1, "quantity": 5},
                {"item_id": 2, "quantity": 2}
            ],
            "notes": "First visit"  (optional)
        }
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or not data.get('patient_id', '').strip():
            return jsonify({'error': 'Patient ID is required'}), 400
        
        items_received = data.get('items_received', [])
        if not items_received or not isinstance(items_received, list):
            return jsonify({'error': 'At least one item must be selected'}), 400
        
        # First pass: validate all items have sufficient quantity
        # This prevents partial deductions if one item is insufficient
        items_to_process = []
        insufficient_items = []
        
        for item_data in items_received:
            item_id = item_data.get('item_id')
            requested_qty = float(item_data.get('quantity', 0))
            
            if not item_id or requested_qty <= 0:
                return jsonify({'error': 'Each item must have a valid ID and quantity > 0'}), 400
            
            inventory_item = Inventory.query.get(item_id)
            if not inventory_item:
                return jsonify({'error': f'Item with ID {item_id} not found'}), 404
            
            available_qty = float(inventory_item.quantity or 0)
            
            if available_qty < requested_qty:
                insufficient_items.append({
                    'item_name': inventory_item.item_name,
                    'requested': requested_qty,
                    'available': available_qty
                })
            else:
                items_to_process.append({
                    'inventory_item': inventory_item,
                    'quantity': requested_qty
                })
        
        # If any items have insufficient quantity, return error with details
        if insufficient_items:
            return jsonify({
                'error': 'Insufficient inventory for some items',
                'details': insufficient_items
            }), 400
        
        # Second pass: deduct quantities (we know all items have sufficient stock)
        deducted_items = []
        visit_items = []
        
        for item_info in items_to_process:
            inv_item = item_info['inventory_item']
            qty = item_info['quantity']
            
            # Deduct from inventory
            inv_item.quantity = float(inv_item.quantity) - qty
            
            deducted_items.append({
                'item_id': inv_item.item_id,
                'item_name': inv_item.item_name,
                'quantity_distributed': qty,
                'remaining_stock': float(inv_item.quantity)
            })
            
            visit_items.append({
                'item_id': inv_item.item_id,
                'item_name': inv_item.item_name,
                'quantity': qty
            })
        
        # Create the visit record
        visit = PatientVisit(
            patient_id=data['patient_id'].strip(),
            items_received=visit_items,
            notes=data.get('notes', '').strip() or None
        )
        
        db.session.add(visit)
        db.session.commit()
        
        app.logger.info(f"Recorded visit for patient {visit.patient_id}: {len(visit_items)} items")
        
        return jsonify({
            'visit': visit.to_dict(),
            'distributed_items': deducted_items,
            'message': 'Visit recorded successfully'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Error creating visit: {str(e)}")
        return jsonify({'error': 'Failed to record visit'}), 500


@app.route('/api/visits/<int:visit_id>', methods=['GET'])
def get_visit(visit_id):
    """Retrieve a specific visit by ID."""
    try:
        visit = PatientVisit.query.get(visit_id)
        if not visit:
            return jsonify({'error': 'Visit not found'}), 404
        return jsonify(visit.to_dict()), 200
    except Exception as e:
        app.logger.error(f"Error fetching visit {visit_id}: {str(e)}")
        return jsonify({'error': 'Failed to retrieve visit'}), 500


# =============================================================================
# DONOR MANAGEMENT ENDPOINTS
# Track donors and their contributions to the food pantry
# =============================================================================

@app.route('/api/donors', methods=['GET'])
def get_donors():
    """Retrieve all registered donors."""
    try:
        donors = Donor.query.order_by(Donor.donor_name).all()
        return jsonify([donor.to_dict() for donor in donors]), 200
    except Exception as e:
        app.logger.error(f"Error fetching donors: {str(e)}")
        return jsonify({'error': 'Failed to retrieve donors'}), 500


@app.route('/api/donors', methods=['POST'])
def create_donor():
    """
    Register a new donor.
    
    Expected JSON:
        {
            "donor_name": "Community Food Bank",  (required)
            "contact_email": "info@foodbank.org", (optional)
            "contact_phone": "(555) 123-4567",    (optional)
            "organization": "Food Bank Inc."      (optional)
        }
    """
    try:
        data = request.get_json()
        
        if not data or not data.get('donor_name', '').strip():
            return jsonify({'error': 'Donor name is required'}), 400
        
        donor = Donor(
            donor_name=data['donor_name'].strip(),
            contact_email=data.get('contact_email', '').strip() or None,
            contact_phone=data.get('contact_phone', '').strip() or None,
            organization=data.get('organization', '').strip() or None
        )
        
        db.session.add(donor)
        db.session.commit()
        
        app.logger.info(f"Registered new donor: {donor.donor_name}")
        return jsonify(donor.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Error creating donor: {str(e)}")
        return jsonify({'error': 'Failed to register donor'}), 500


@app.route('/api/donors/<int:donor_id>', methods=['GET'])
def get_donor(donor_id):
    """Retrieve a donor with their donation history."""
    try:
        donor = Donor.query.get(donor_id)
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
            
        result = donor.to_dict()
        result['donations'] = [d.to_dict() for d in donor.donations]
        result['total_donations'] = len(donor.donations)
        
        return jsonify(result), 200
    except Exception as e:
        app.logger.error(f"Error fetching donor {donor_id}: {str(e)}")
        return jsonify({'error': 'Failed to retrieve donor'}), 500


# =============================================================================
# DONATION ENDPOINTS
# Log donations and automatically add items to inventory
# =============================================================================

@app.route('/api/donations', methods=['GET'])
def get_donations():
    """Retrieve all donations, most recent first."""
    try:
        donations = Donation.query.order_by(Donation.donation_date.desc()).all()
        return jsonify([d.to_dict() for d in donations]), 200
    except Exception as e:
        app.logger.error(f"Error fetching donations: {str(e)}")
        return jsonify({'error': 'Failed to retrieve donations'}), 500


@app.route('/api/donations', methods=['POST'])
def create_donation():
    """
    Log a donation and add items to inventory.
    
    When a donation is logged, items are either added to existing inventory
    (if item name matches) or created as new inventory items.
    
    Expected JSON:
        {
            "donor_id": 1,
            "donation_date": "2026-01-27",
            "items_donated": [
                {
                    "item_name": "Fresh Tomatoes",
                    "category": "Produce",
                    "quantity": 30,
                    "unit": "lbs",
                    "expiration_date": "2026-02-10"
                }
            ],
            "total_value": 45.00,  (optional)
            "notes": "Weekly delivery"  (optional)
        }
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or not data.get('donor_id'):
            return jsonify({'error': 'Donor ID is required'}), 400
        
        items_donated = data.get('items_donated', [])
        if not items_donated or not isinstance(items_donated, list):
            return jsonify({'error': 'At least one item must be donated'}), 400
        
        # Verify donor exists
        donor = Donor.query.get(data['donor_id'])
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        # Process each donated item
        inventory_updates = []
        
        for item_data in items_donated:
            item_name = item_data.get('item_name', '').strip()
            if not item_name:
                continue
                
            quantity = float(item_data.get('quantity', 0))
            if quantity <= 0:
                continue
            
            # Check if item already exists in inventory
            existing_item = Inventory.query.filter_by(item_name=item_name).first()
            
            if existing_item:
                # Add to existing quantity
                old_qty = float(existing_item.quantity or 0)
                existing_item.quantity = old_qty + quantity
                
                inventory_updates.append({
                    'item_name': item_name,
                    'action': 'updated',
                    'quantity_added': quantity,
                    'new_total': float(existing_item.quantity)
                })
            else:
                # Create new inventory item
                new_item = Inventory(
                    item_name=item_name,
                    category=item_data.get('category', '').strip() or None,
                    quantity=quantity,
                    unit=item_data.get('unit', 'units').strip(),
                    expiration_date=_parse_date(item_data.get('expiration_date')),
                    source=donor.donor_name,
                    date_received=_parse_date(item_data.get('date_received')) or datetime.utcnow().date()
                )
                db.session.add(new_item)
                
                inventory_updates.append({
                    'item_name': item_name,
                    'action': 'created',
                    'quantity_added': quantity,
                    'new_total': quantity
                })
        
        # Create donation record
        donation = Donation(
            donor_id=data['donor_id'],
            donation_date=_parse_date(data.get('donation_date')) or datetime.utcnow().date(),
            items_donated=items_donated,
            total_value=float(data['total_value']) if data.get('total_value') else None,
            notes=data.get('notes', '').strip() or None
        )
        
        db.session.add(donation)
        db.session.commit()
        
        app.logger.info(f"Logged donation from {donor.donor_name}: {len(inventory_updates)} items")
        
        return jsonify({
            'donation': donation.to_dict(),
            'inventory_updates': inventory_updates,
            'message': 'Donation logged successfully'
        }), 201
        
    except ValueError as e:
        return jsonify({'error': f'Invalid data format: {str(e)}'}), 400
    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Error creating donation: {str(e)}")
        return jsonify({'error': 'Failed to log donation'}), 500


# =============================================================================
# ANALYTICS ENDPOINTS
# Provide data for dashboard visualizations and reporting
# =============================================================================

@app.route('/api/analytics/summary', methods=['GET'])
def get_analytics_summary():
    """
    Get summary statistics for the dashboard.
    
    Returns counts and aggregates for key metrics:
    - Total inventory items and quantity
    - Patients served this month
    - Low stock alerts (items below threshold)
    - Total donations received
    """
    try:
        # Inventory statistics
        inventory_items = Inventory.query.all()
        total_items = len(inventory_items)
        total_quantity = sum(float(item.quantity or 0) for item in inventory_items)
        
        # Patients served this month
        start_of_month = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        patients_this_month = PatientVisit.query.filter(
            PatientVisit.visit_date >= start_of_month
        ).count()
        
        # Low stock alerts (configurable threshold)
        LOW_STOCK_THRESHOLD = 10
        low_stock_items = [
            item.to_dict() for item in inventory_items 
            if (float(item.quantity or 0) < LOW_STOCK_THRESHOLD)
        ]
        
        # Donation statistics
        total_donations = Donation.query.count()
        donation_value = sum(
            float(d.total_value or 0) for d in Donation.query.all()
        )
        
        return jsonify({
            'total_inventory_items': total_items,
            'total_inventory_quantity': round(total_quantity, 2),
            'patients_served_this_month': patients_this_month,
            'low_stock_count': len(low_stock_items),
            'low_stock_items': low_stock_items,
            'total_donations': total_donations,
            'total_donation_value': round(donation_value, 2)
        }), 200
        
    except Exception as e:
        app.logger.error(f"Error generating analytics summary: {str(e)}")
        return jsonify({'error': 'Failed to generate summary'}), 500


@app.route('/api/analytics/top-items', methods=['GET'])
def get_top_distributed_items():
    """
    Get the most frequently distributed items.
    
    Analyzes patient visit data to identify which items are
    most commonly given out - useful for inventory planning.
    """
    try:
        from collections import Counter
        
        visits = PatientVisit.query.all()
        item_totals = Counter()
        
        for visit in visits:
            if visit.items_received:
                for item in visit.items_received:
                    name = item.get('item_name', 'Unknown')
                    qty = float(item.get('quantity', 0))
                    item_totals[name] += qty
        
        # Return top 10 items
        top_items = [
            {'item_name': name, 'total_distributed': round(qty, 2)}
            for name, qty in item_totals.most_common(10)
        ]
        
        return jsonify(top_items), 200
        
    except Exception as e:
        app.logger.error(f"Error getting top items: {str(e)}")
        return jsonify({'error': 'Failed to retrieve top items'}), 500


@app.route('/api/analytics/patients-timeline', methods=['GET'])
def get_patients_timeline():
    """
    Get patient visit counts over time.
    
    Query Parameters:
        days: Number of days to include (default: 30)
    
    Returns daily visit counts for charting.
    """
    try:
        days = request.args.get('days', 30, type=int)
        days = min(days, 365)  # Cap at 1 year
        
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        visits = PatientVisit.query.filter(
            PatientVisit.visit_date >= start_date,
            PatientVisit.visit_date <= end_date
        ).all()
        
        # Group by date
        daily_counts = {}
        for visit in visits:
            if visit.visit_date:
                date_str = visit.visit_date.date().isoformat()
                daily_counts[date_str] = daily_counts.get(date_str, 0) + 1
        
        # Convert to sorted list
        timeline = [
            {'date': date, 'count': count}
            for date, count in sorted(daily_counts.items())
        ]
        
        return jsonify(timeline), 200
        
    except Exception as e:
        app.logger.error(f"Error getting patient timeline: {str(e)}")
        return jsonify({'error': 'Failed to retrieve timeline'}), 500


@app.route('/api/analytics/inventory-by-category', methods=['GET'])
def get_inventory_by_category():
    """
    Get inventory quantities grouped by category.
    
    Useful for pie charts showing inventory distribution.
    """
    try:
        from collections import defaultdict
        
        items = Inventory.query.all()
        category_totals = defaultdict(float)
        
        for item in items:
            category = item.category or 'Uncategorized'
            category_totals[category] += float(item.quantity or 0)
        
        result = [
            {'category': cat, 'total_quantity': round(qty, 2)}
            for cat, qty in sorted(category_totals.items())
        ]
        
        return jsonify(result), 200
        
    except Exception as e:
        app.logger.error(f"Error getting inventory by category: {str(e)}")
        return jsonify({'error': 'Failed to retrieve category data'}), 500


@app.route('/api/analytics/recent-activity', methods=['GET'])
def get_recent_activity():
    """
    Get recent system activity for the activity feed.
    
    Combines recent visits and donations into a unified timeline.
    """
    try:
        activities = []
        
        # Recent patient visits
        recent_visits = PatientVisit.query.order_by(
            PatientVisit.visit_date.desc()
        ).limit(5).all()
        
        for visit in recent_visits:
            item_count = len(visit.items_received) if visit.items_received else 0
            activities.append({
                'type': 'visit',
                'timestamp': visit.visit_date.isoformat() if visit.visit_date else None,
                'description': f'Patient {visit.patient_id} received {item_count} item(s)',
                'details': visit.to_dict()
            })
        
        # Recent donations
        recent_donations = Donation.query.order_by(
            Donation.created_at.desc()
        ).limit(5).all()
        
        for donation in recent_donations:
            donor_name = donation.donor.donor_name if donation.donor else 'Unknown'
            activities.append({
                'type': 'donation',
                'timestamp': donation.created_at.isoformat() if donation.created_at else None,
                'description': f'Donation received from {donor_name}',
                'details': donation.to_dict()
            })
        
        # Sort by timestamp (most recent first) and return top 10
        activities.sort(key=lambda x: x['timestamp'] or '', reverse=True)
        
        return jsonify(activities[:10]), 200
        
    except Exception as e:
        app.logger.error(f"Error getting recent activity: {str(e)}")
        return jsonify({'error': 'Failed to retrieve activity'}), 500


# =============================================================================
# PREDICTIVE ANALYTICS ENDPOINT
# Uses historical data to forecast inventory needs
# =============================================================================

@app.route('/api/analytics/predictions', methods=['GET'])
def get_predictions():
    """
    Generate inventory predictions based on historical distribution patterns.
    
    Analyzes the last 60 days of patient visits to:
    1. Calculate average weekly usage per item
    2. Predict when items will run out
    3. Recommend reorder quantities
    
    This helps clinic staff proactively manage inventory before
    items run out, ensuring patients always have access to food.
    """
    try:
        import pandas as pd
        
        # Analyze last 60 days of distribution data
        ANALYSIS_PERIOD_DAYS = 60
        cutoff_date = datetime.utcnow() - timedelta(days=ANALYSIS_PERIOD_DAYS)
        
        visits = PatientVisit.query.filter(
            PatientVisit.visit_date >= cutoff_date
        ).all()
        
        if not visits:
            return jsonify({
                'predictions': [],
                'message': 'Insufficient data - need at least some patient visits to generate predictions',
                'analysis_date': datetime.utcnow().date().isoformat()
            }), 200
        
        # Build distribution dataset
        distribution_records = []
        for visit in visits:
            if visit.items_received:
                for item in visit.items_received:
                    distribution_records.append({
                        'item_id': item.get('item_id'),
                        'item_name': item.get('item_name'),
                        'quantity': float(item.get('quantity', 0)),
                        'date': visit.visit_date.date() if visit.visit_date else None
                    })
        
        if not distribution_records:
            return jsonify({
                'predictions': [],
                'message': 'No distribution data available for analysis',
                'analysis_date': datetime.utcnow().date().isoformat()
            }), 200
        
        df = pd.DataFrame(distribution_records)
        current_date = datetime.utcnow().date()
        predictions = []
        
        # Analyze each unique item
        for item_id in df['item_id'].dropna().unique():
            item_data = df[df['item_id'] == item_id]
            item_name = item_data['item_name'].iloc[0]
            
            # Get current inventory level
            inventory_item = Inventory.query.get(int(item_id))
            if not inventory_item:
                continue
            
            current_stock = float(inventory_item.quantity or 0)
            
            # Calculate usage statistics
            total_distributed = item_data['quantity'].sum()
            first_distribution = item_data['date'].min()
            
            if first_distribution:
                days_of_data = (current_date - first_distribution).days
                weeks_of_data = max(1, days_of_data / 7)
                avg_weekly_usage = total_distributed / weeks_of_data
                
                # Predict days until stockout
                if avg_weekly_usage > 0:
                    days_until_out = (current_stock / avg_weekly_usage) * 7
                    
                    # Only report items running out within 2 weeks
                    PREDICTION_HORIZON_DAYS = 14
                    if days_until_out <= PREDICTION_HORIZON_DAYS:
                        # Calculate confidence based on data points
                        data_points = len(item_data)
                        confidence = min(100, (data_points / 10) * 100)
                        
                        # Recommend 2 weeks of supply
                        recommended_reorder = avg_weekly_usage * 2
                        
                        predictions.append({
                            'item_id': int(item_id),
                            'item_name': item_name,
                            'current_quantity': round(current_stock, 2),
                            'unit': inventory_item.unit,
                            'avg_weekly_usage': round(avg_weekly_usage, 2),
                            'days_until_stockout': round(days_until_out, 1),
                            'predicted_stockout_date': (
                                current_date + timedelta(days=int(days_until_out))
                            ).isoformat(),
                            'recommended_reorder_quantity': round(recommended_reorder, 2),
                            'confidence_percent': round(confidence, 1),
                            'data_points': data_points
                        })
        
        # Sort by urgency (days until stockout)
        predictions.sort(key=lambda x: x['days_until_stockout'])
        
        return jsonify({
            'predictions': predictions,
            'analysis_date': current_date.isoformat(),
            'analysis_period_days': ANALYSIS_PERIOD_DAYS
        }), 200
        
    except ImportError:
        app.logger.warning("pandas not installed - predictions unavailable")
        return jsonify({
            'error': 'Predictive analytics requires pandas library',
            'predictions': []
        }), 500
    except Exception as e:
        app.logger.error(f"Error generating predictions: {str(e)}")
        return jsonify({'error': 'Failed to generate predictions'}), 500


# =============================================================================
# UTILITY FUNCTIONS
# =============================================================================

def _parse_date(date_string):
    """
    Safely parse a date string in ISO format (YYYY-MM-DD).
    
    Returns None if the string is empty, None, or invalid.
    This prevents crashes from malformed date inputs.
    """
    if not date_string:
        return None
    try:
        return datetime.strptime(date_string, '%Y-%m-%d').date()
    except (ValueError, TypeError):
        return None


# =============================================================================
# HEALTH CHECK & ERROR HANDLERS
# =============================================================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """
    Health check endpoint for monitoring and load balancers.
    
    Returns basic system status. In production, this could
    include database connectivity checks, memory usage, etc.
    """
    return jsonify({
        'status': 'healthy',
        'service': 'Food4Health API',
        'timestamp': datetime.utcnow().isoformat()
    }), 200


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors with a JSON response."""
    return jsonify({'error': 'Resource not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors - rollback any failed transactions."""
    db.session.rollback()
    return jsonify({'error': 'Internal server error'}), 500


# =============================================================================
# APPLICATION ENTRY POINT
# =============================================================================

if __name__ == '__main__':
    # Create database tables if they don't exist
    with app.app_context():
        db.create_all()
        app.logger.info("Database tables created/verified")
    
    # Run the development server
    # In production, use a WSGI server like Gunicorn instead
    app.run(
        debug=app.config['DEBUG'],
        host='0.0.0.0',
        port=5000
    )
