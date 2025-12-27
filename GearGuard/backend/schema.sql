-- GearGuard Database Schema
-- STRICTLY following the Master Prompt requirements

CREATE DATABASE IF NOT EXISTS gearguard_db;
USE gearguard_db;

-- 1. Users table (for Technicians, Managers, Employees)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Technician', 'Manager', 'Employee') DEFAULT 'Technician',
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Maintenance Teams Module
CREATE TABLE IF NOT EXISTS maintenance_teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE, -- e.g., Mechanics, Electricians
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Linking Users to Teams (Many-to-Many or One-to-Many usually, but prompt implies simple team membership)
-- Assuming a technician belongs to ONE primary team for simplicity unless specified otherwise.
-- However, "Team Members" field implies a relationship. Let's add a team_id to users or a junction table.
-- Let's stick to simple: A user belongs to a team.
ALTER TABLE users ADD COLUMN team_id INT, ADD FOREIGN KEY (team_id) REFERENCES maintenance_teams(id) ON DELETE SET NULL;


-- 3. Equipment Module
CREATE TABLE IF NOT EXISTS equipment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    serial_number VARCHAR(100) UNIQUE NOT NULL,
    purchase_date DATE,
    warranty_info TEXT,
    location VARCHAR(100),
    department VARCHAR(100),
    assigned_employee_id INT, -- Ownership
    default_team_id INT,      -- Auto-fetch logic
    status ENUM('Active', 'Scrapped', 'Maintenance') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (assigned_employee_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (default_team_id) REFERENCES maintenance_teams(id) ON DELETE SET NULL
);

-- Indexes for performance
CREATE INDEX idx_equipment_status ON equipment(status);
CREATE INDEX idx_equipment_serial ON equipment(serial_number);

-- 4. Maintenance Requests Module
CREATE TABLE IF NOT EXISTS maintenance_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subject VARCHAR(200) NOT NULL,
    description TEXT,
    equipment_id INT NOT NULL,
    team_id INT, -- Auto-filled from equipment, but editable
    assigned_technician_id INT,
    
    request_type ENUM('Corrective', 'Preventive') NOT NULL,
    priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
    status ENUM('New', 'In Progress', 'Repaired', 'Scrap') DEFAULT 'New',
    
    scheduled_date DATETIME, -- For Preventive
    duration_hours DECIMAL(5, 2) DEFAULT 0.0, -- Actual hours spent
    
    created_by INT, -- User who created the request
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES maintenance_teams(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_technician_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for Kanban and filtering
CREATE INDEX idx_requests_status ON maintenance_requests(status);
CREATE INDEX idx_requests_priority ON maintenance_requests(priority);
CREATE INDEX idx_requests_scheduled_date ON maintenance_requests(scheduled_date);
