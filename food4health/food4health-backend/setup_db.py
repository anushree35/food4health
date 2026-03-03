"""
Database setup script for Food4Health Management System
Run this script to initialize the database with tables.
"""
from app import app, db
from models import Inventory

def setup_database():
    """Create all database tables"""
    with app.app_context():
        print("Creating database tables...")
        db.create_all()
        print("✓ Database tables created successfully!")
        
        # Check if we have any items
        count = Inventory.query.count()
        print(f"✓ Current inventory items: {count}")

if __name__ == '__main__':
    setup_database()
