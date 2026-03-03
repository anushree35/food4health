-- Food4Health Management System - Database Schema
-- PostgreSQL database schema for inventory management

-- Drop tables if they exist (for development/testing)
DROP TABLE IF EXISTS inventory CASCADE;
DROP TABLE IF EXISTS patient_visits CASCADE;
DROP TABLE IF EXISTS donors CASCADE;
DROP TABLE IF EXISTS donations CASCADE;

-- Inventory table
CREATE TABLE inventory (
    item_id SERIAL PRIMARY KEY,
    item_name VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    quantity DECIMAL(10,2) DEFAULT 0,
    unit VARCHAR(20) DEFAULT 'units',
    expiration_date DATE,
    source VARCHAR(100),
    date_received DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Patient visits table (for future use)
CREATE TABLE patient_visits (
    visit_id SERIAL PRIMARY KEY,
    patient_id VARCHAR(50),
    visit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    items_received JSONB,
    notes TEXT
);

-- Donors table (for future use)
CREATE TABLE donors (
    donor_id SERIAL PRIMARY KEY,
    donor_name VARCHAR(100) NOT NULL,
    contact_email VARCHAR(100),
    contact_phone VARCHAR(20),
    organization VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Donations table (for future use)
CREATE TABLE donations (
    donation_id SERIAL PRIMARY KEY,
    donor_id INTEGER REFERENCES donors(donor_id),
    donation_date DATE DEFAULT CURRENT_DATE,
    items_donated JSONB,
    total_value DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_inventory_category ON inventory(category);
CREATE INDEX idx_inventory_expiration ON inventory(expiration_date);
CREATE INDEX idx_patient_visits_date ON patient_visits(visit_date);
CREATE INDEX idx_donations_date ON donations(donation_date);

-- Insert sample data for testing
INSERT INTO inventory (item_name, category, quantity, unit, expiration_date, source, date_received) VALUES
('Fresh Apples', 'Produce', 50.00, 'lbs', '2026-02-15', 'Local Farm', '2026-01-20'),
('Whole Wheat Bread', 'Grains', 30.00, 'loaves', '2026-02-05', 'Bakery Donation', '2026-01-25'),
('Canned Beans', 'Protein', 100.00, 'cans', '2027-12-31', 'Food Bank', '2026-01-15'),
('Fresh Spinach', 'Produce', 20.00, 'lbs', '2026-02-01', 'Local Farm', '2026-01-26'),
('Brown Rice', 'Grains', 200.00, 'lbs', '2027-06-30', 'Food Bank', '2026-01-10');
