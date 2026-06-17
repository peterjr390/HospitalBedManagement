-- Hospital Bed Management System - Complete Database Schema
-- This script creates all tables and populates with sample data including 20 beds

-- ════════════════════════════════════════════════════════════════
-- DROP EXISTING TABLES (Start Fresh)
-- ════════════════════════════════════════════════════════════════
DROP TABLE IF EXISTS audit_logs CASCADE;

DROP TABLE IF EXISTS bed_status_logs CASCADE;

DROP TABLE IF EXISTS admissions CASCADE;

DROP TABLE IF EXISTS beds CASCADE;

DROP TABLE IF EXISTS staff_registry CASCADE;

DROP TABLE IF EXISTS users CASCADE;

DROP TABLE IF EXISTS wards CASCADE;

-- ════════════════════════════════════════════════════════════════
-- USERS TABLE
-- ════════════════════════════════════════════════════════════════
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (
        role IN (
            'Doctor',
            'Nurse',
            'Patient',
            'Cleaning',
            'Hospital Administrator'
        )
    ),
    official_id VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT email_format CHECK (
        email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'
    )
);

-- ════════════════════════════════════════════════════════════════
-- WARDS TABLE
-- ════════════════════════════════════════════════════════════════
CREATE TABLE wards (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (
        type IN (
            'General',
            'ICU',
            'Isolation',
            'Pediatric',
            'Maternity',
            'Surgery'
        )
    ),
    capacity INT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ════════════════════════════════════════════════════════════════
-- BEDS TABLE
-- ════════════════════════════════════════════════════════════════
CREATE TABLE beds (
    id SERIAL PRIMARY KEY,
    bed_number VARCHAR(50) UNIQUE NOT NULL,
    ward_id INT NOT NULL REFERENCES wards (id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'Available' CHECK (
        status IN (
            'Available',
            'Occupied',
            'Needs Cleaning',
            'Maintenance'
        )
    ),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ════════════════════════════════════════════════════════════════
-- STAFF REGISTRY TABLE (For Doctors, Nurses, Cleaners)
-- ════════════════════════════════════════════════════════════════
CREATE TABLE staff_registry (
    id SERIAL PRIMARY KEY,
    official_id VARCHAR(100) UNIQUE NOT NULL,
    role_type VARCHAR(50) NOT NULL CHECK (
        role_type IN ('Doctor', 'Nurse', 'Cleaning')
    ),
    department VARCHAR(100),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ════════════════════════════════════════════════════════════════
-- ADMISSIONS TABLE
-- ════════════════════════════════════════════════════════════════
CREATE TABLE admissions (
    id SERIAL PRIMARY KEY,
    patient_id INT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    doctor_id INT REFERENCES users (id) ON DELETE SET NULL,
    bed_id INT REFERENCES beds (id) ON DELETE SET NULL,
    required_ward_type VARCHAR(50) NOT NULL CHECK (
        required_ward_type IN (
            'General',
            'ICU',
            'Isolation',
            'Pediatric',
            'Maternity',
            'Surgery'
        )
    ),
    status VARCHAR(50) NOT NULL DEFAULT 'Pending' CHECK (
        status IN (
            'Pending',
            'Pending Doctor Approval',
            'Assigned',
            'Discharged',
            'Rejected'
        )
    ),
    notes TEXT,
    request_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approval_time TIMESTAMP,
    assigned_time TIMESTAMP,
    discharge_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ════════════════════════════════════════════════════════════════
-- BED STATUS LOGS TABLE
-- ════════════════════════════════════════════════════════════════
CREATE TABLE bed_status_logs (
    id SERIAL PRIMARY KEY,
    bed_id INT NOT NULL REFERENCES beds (id) ON DELETE CASCADE,
    status_from VARCHAR(50),
    status_to VARCHAR(50) NOT NULL,
    changed_by INT REFERENCES users (id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ════════════════════════════════════════════════════════════════
-- AUDIT LOGS TABLE
-- ════════════════════════════════════════════════════════════════
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users (id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id INT,
    details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ════════════════════════════════════════════════════════════════
-- CREATE INDEXES
-- ════════════════════════════════════════════════════════════════
CREATE INDEX idx_users_email ON users (email);

CREATE INDEX idx_users_role ON users (role);

CREATE INDEX idx_users_official_id ON users (official_id);

CREATE INDEX idx_beds_ward_id ON beds (ward_id);

CREATE INDEX idx_beds_status ON beds (status);

CREATE INDEX idx_admissions_patient_id ON admissions (patient_id);

CREATE INDEX idx_admissions_doctor_id ON admissions (doctor_id);

CREATE INDEX idx_admissions_bed_id ON admissions (bed_id);

CREATE INDEX idx_admissions_status ON admissions (status);

CREATE INDEX idx_bed_status_logs_bed_id ON bed_status_logs (bed_id);

CREATE INDEX idx_audit_logs_user_id ON audit_logs (user_id);

CREATE INDEX idx_staff_registry_official_id ON staff_registry (official_id);

-- ════════════════════════════════════════════════════════════════
-- SAMPLE DATA: WARDS (4 wards for 20 beds)
-- ════════════════════════════════════════════════════════════════
INSERT INTO wards (name, type, capacity, description) VALUES
    ('General Ward A', 'General', 8, 'Standard patient care - 8 beds'),
    ('ICU Unit', 'ICU', 6, 'Intensive care unit - 6 beds'),
    ('Isolation Ward', 'Isolation', 4, 'Isolation for infectious diseases - 4 beds'),
    ('Pediatric Ward', 'Pediatric', 2, 'Children and infant care - 2 beds');

-- ════════════════════════════════════════════════════════════════
-- SAMPLE DATA: BEDS (20 beds total)
-- ════════════════════════════════════════════════════════════════
-- General Ward A (8 beds)
INSERT INTO
    beds (bed_number, ward_id, status)
VALUES ('GA-001', 1, 'Available'),
    ('GA-002', 1, 'Available'),
    ('GA-003', 1, 'Available'),
    ('GA-004', 1, 'Available'),
    ('GA-005', 1, 'Available'),
    ('GA-006', 1, 'Available'),
    ('GA-007', 1, 'Available'),
    ('GA-008', 1, 'Available');

-- ICU Unit (6 beds)
INSERT INTO
    beds (bed_number, ward_id, status)
VALUES ('ICU-001', 2, 'Available'),
    ('ICU-002', 2, 'Available'),
    ('ICU-003', 2, 'Available'),
    ('ICU-004', 2, 'Available'),
    ('ICU-005', 2, 'Available'),
    ('ICU-006', 2, 'Available');

-- Isolation Ward (4 beds)
INSERT INTO
    beds (bed_number, ward_id, status)
VALUES ('ISO-001', 3, 'Available'),
    ('ISO-002', 3, 'Available'),
    ('ISO-003', 3, 'Available'),
    ('ISO-004', 3, 'Available');

-- Pediatric Ward (2 beds)
INSERT INTO
    beds (bed_number, ward_id, status)
VALUES ('PED-001', 4, 'Available'),
    ('PED-002', 4, 'Available');

-- ════════════════════════════════════════════════════════════════
-- SAMPLE DATA: STAFF REGISTRY
-- ════════════════════════════════════════════════════════════════
-- Doctors (3 staff IDs)
INSERT INTO
    staff_registry (
        official_id,
        role_type,
        department,
        name
    )
VALUES (
        'DOC-001',
        'Doctor',
        'General Medicine',
        'Dr. Ahmed Hassan'
    ),
    (
        'DOC-002',
        'Doctor',
        'ICU',
        'Dr. Fatima Khan'
    ),
    (
        'DOC-003',
        'Doctor',
        'Pediatrics',
        'Dr. Mohamed Ali'
    );

-- Nurses (4 staff IDs)
INSERT INTO
    staff_registry (
        official_id,
        role_type,
        department,
        name
    )
VALUES (
        'NUR-001',
        'Nurse',
        'General',
        'Nurse Sarah Johnson'
    ),
    (
        'NUR-002',
        'Nurse',
        'ICU',
        'Nurse Emma Davis'
    ),
    (
        'NUR-003',
        'Nurse',
        'Isolation',
        'Nurse Lisa Brown'
    ),
    (
        'NUR-004',
        'Nurse',
        'Pediatric',
        'Nurse Amy Wilson'
    );

-- Cleaners (3 staff IDs)
INSERT INTO
    staff_registry (
        official_id,
        role_type,
        department,
        name
    )
VALUES (
        'CLEAN-001',
        'Cleaning',
        'Housekeeping',
        'John Cleaner'
    ),
    (
        'CLEAN-002',
        'Cleaning',
        'Housekeeping',
        'Maria Cleaner'
    ),
    (
        'CLEAN-003',
        'Cleaning',
        'Housekeeping',
        'David Cleaner'
    );

-- ════════════════════════════════════════════════════════════════
-- SAMPLE DATA: USERS (Admin + Test Users)
-- Password hashes generated for: doctor123
-- ════════════════════════════════════════════════════════════════

-- ADMIN
INSERT INTO
    users (
        full_name,
        email,
        password_hash,
        role,
        official_id
    )
VALUES (
        'Hospital Admin',
        'admin@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Hospital Administrator',
        'ADMIN-001'
    );

-- DOCTORS (Using staff IDs from staff_registry)
INSERT INTO
    users (
        full_name,
        email,
        password_hash,
        role,
        official_id
    )
VALUES (
        'Dr. Ahmed Hassan',
        'doctor1@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Doctor',
        'DOC-001'
    ),
    (
        'Dr. Fatima Khan',
        'doctor2@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Doctor',
        'DOC-002'
    ),
    (
        'Dr. Mohamed Ali',
        'doctor3@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Doctor',
        'DOC-003'
    );

-- NURSES (Using staff IDs from staff_registry)
INSERT INTO
    users (
        full_name,
        email,
        password_hash,
        role,
        official_id
    )
VALUES (
        'Nurse Sarah Johnson',
        'nurse1@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Nurse',
        'NUR-001'
    ),
    (
        'Nurse Emma Davis',
        'nurse2@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Nurse',
        'NUR-002'
    ),
    (
        'Nurse Lisa Brown',
        'nurse3@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Nurse',
        'NUR-003'
    ),
    (
        'Nurse Amy Wilson',
        'nurse4@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Nurse',
        'NUR-004'
    );

-- CLEANERS (Using staff IDs from staff_registry)
INSERT INTO
    users (
        full_name,
        email,
        password_hash,
        role,
        official_id
    )
VALUES (
        'John Cleaner',
        'cleaner1@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Cleaning',
        'CLEAN-001'
    ),
    (
        'Maria Cleaner',
        'cleaner2@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Cleaning',
        'CLEAN-002'
    ),
    (
        'David Cleaner',
        'cleaner3@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Cleaning',
        'CLEAN-003'
    );

-- PATIENTS (No staff ID verification needed)
INSERT INTO
    users (
        full_name,
        email,
        password_hash,
        role,
        official_id
    )
VALUES (
        'John Patient',
        'patient1@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Patient',
        'PAT-001'
    ),
    (
        'Sarah Patient',
        'patient2@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Patient',
        'PAT-002'
    ),
    (
        'Michael Patient',
        'patient3@hospital.com',
        '$2b$10$hrEwCYsihoHjNusIbrTlwuMJJ.jfsbnXvXjqnLV.RrnjMFoIbLJFe',
        'Patient',
        'PAT-003'
    );

-- ════════════════════════════════════════════════════════════════
-- DATABASE SETUP COMPLETE
-- ════════════════════════════════════════════════════════════════