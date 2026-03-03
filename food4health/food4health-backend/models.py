"""
Database Models for Food4Health Management System

This module defines the SQLAlchemy ORM models that map to PostgreSQL tables.
Each model represents a core entity in the food pantry system:

- Inventory: Food items available for distribution
- PatientVisit: Records of patient visits and items received
- Donor: Organizations and individuals who donate food
- Donation: Individual donation events with items donated

The models use SQLAlchemy's declarative base pattern and include
serialization methods for JSON API responses.
"""

from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

# SQLAlchemy instance - initialized in app.py to avoid circular imports
db = SQLAlchemy()


class Inventory(db.Model):
    """
    Represents a food item in the pantry inventory.
    
    This is the central model of the system - inventory items are
    referenced by patient visits (deductions) and donations (additions).
    
    Attributes:
        item_id: Primary key
        item_name: Display name of the item (e.g., "Fresh Apples")
        category: Food category for grouping (e.g., "Produce", "Grains")
        quantity: Current stock level
        unit: Unit of measurement (e.g., "lbs", "cans", "loaves")
        expiration_date: When the item expires (for FIFO distribution)
        source: Where the item came from (donor name or supplier)
        date_received: When the item was added to inventory
        created_at: Record creation timestamp
    """
    __tablename__ = 'inventory'
    
    item_id = db.Column(db.Integer, primary_key=True)
    item_name = db.Column(db.String(100), nullable=False, index=True)
    category = db.Column(db.String(50), index=True)
    quantity = db.Column(db.Numeric(10, 2), default=0)
    unit = db.Column(db.String(20), default='units')
    expiration_date = db.Column(db.Date, index=True)
    source = db.Column(db.String(100))
    date_received = db.Column(db.Date)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """
        Serialize the inventory item to a dictionary.
        
        Handles None values and type conversions for JSON compatibility.
        Numeric types are converted to float, dates to ISO strings.
        """
        return {
            'item_id': self.item_id,
            'item_name': self.item_name,
            'category': self.category,
            'quantity': float(self.quantity) if self.quantity is not None else 0,
            'unit': self.unit or 'units',
            'expiration_date': self.expiration_date.isoformat() if self.expiration_date else None,
            'source': self.source,
            'date_received': self.date_received.isoformat() if self.date_received else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<Inventory {self.item_name}: {self.quantity} {self.unit}>'


class PatientVisit(db.Model):
    """
    Records a patient's visit to the food pantry.
    
    Each visit captures which items were distributed to the patient.
    The items_received field uses JSONB to store a flexible list of
    items without requiring a separate junction table.
    
    This design choice trades some normalization for simplicity -
    appropriate for a system where visit records are primarily
    for historical tracking rather than complex queries.
    
    Attributes:
        visit_id: Primary key
        patient_id: Identifier for the patient (not linked to PHI)
        visit_date: When the visit occurred
        items_received: JSON array of {item_id, item_name, quantity}
        notes: Optional notes about the visit
    """
    __tablename__ = 'patient_visits'
    
    visit_id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50), index=True)
    visit_date = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    items_received = db.Column(db.JSON)  # JSONB in PostgreSQL
    notes = db.Column(db.Text)
    
    def to_dict(self):
        """Serialize the visit record to a dictionary."""
        return {
            'visit_id': self.visit_id,
            'patient_id': self.patient_id,
            'visit_date': self.visit_date.isoformat() if self.visit_date else None,
            'items_received': self.items_received or [],
            'notes': self.notes
        }
    
    def __repr__(self):
        return f'<PatientVisit {self.patient_id} on {self.visit_date}>'


class Donor(db.Model):
    """
    Represents a donor (individual or organization).
    
    Donors are tracked separately from donations to:
    1. Maintain contact information for thank-you communications
    2. Track total contributions over time
    3. Enable donor recognition and reporting
    
    Attributes:
        donor_id: Primary key
        donor_name: Name of the donor or organization
        contact_email: Email for communications
        contact_phone: Phone number
        organization: Organization name (if different from donor_name)
        created_at: When the donor was registered
        donations: Relationship to donation records
    """
    __tablename__ = 'donors'
    
    donor_id = db.Column(db.Integer, primary_key=True)
    donor_name = db.Column(db.String(100), nullable=False, index=True)
    contact_email = db.Column(db.String(100))
    contact_phone = db.Column(db.String(20))
    organization = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship: one donor can have many donations
    # backref creates a 'donor' attribute on Donation objects
    donations = db.relationship('Donation', backref='donor', lazy='dynamic')
    
    def to_dict(self):
        """Serialize the donor to a dictionary."""
        return {
            'donor_id': self.donor_id,
            'donor_name': self.donor_name,
            'contact_email': self.contact_email,
            'contact_phone': self.contact_phone,
            'organization': self.organization,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<Donor {self.donor_name}>'


class Donation(db.Model):
    """
    Records a donation event.
    
    Each donation is linked to a donor and contains a list of
    items donated. When a donation is logged, the system
    automatically updates inventory quantities.
    
    Attributes:
        donation_id: Primary key
        donor_id: Foreign key to donors table
        donation_date: When the donation was received
        items_donated: JSON array of donated items
        total_value: Estimated monetary value (for tax receipts)
        notes: Optional notes about the donation
        created_at: Record creation timestamp
    """
    __tablename__ = 'donations'
    
    donation_id = db.Column(db.Integer, primary_key=True)
    donor_id = db.Column(
        db.Integer, 
        db.ForeignKey('donors.donor_id'), 
        nullable=False,
        index=True
    )
    donation_date = db.Column(db.Date, default=datetime.utcnow, index=True)
    items_donated = db.Column(db.JSON)  # JSONB in PostgreSQL
    total_value = db.Column(db.Numeric(10, 2))
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """
        Serialize the donation to a dictionary.
        
        Includes the donor name for display purposes without
        requiring a separate API call.
        """
        return {
            'donation_id': self.donation_id,
            'donor_id': self.donor_id,
            'donor_name': self.donor.donor_name if self.donor else None,
            'donation_date': self.donation_date.isoformat() if self.donation_date else None,
            'items_donated': self.items_donated or [],
            'total_value': float(self.total_value) if self.total_value else 0,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<Donation {self.donation_id} from donor {self.donor_id}>'
