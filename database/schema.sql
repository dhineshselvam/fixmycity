-- Create database
CREATE DATABASE fixmycity;
USE fixmycity;

-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(150) UNIQUE NOT NULL,
    email VARCHAR(254) UNIQUE NOT NULL,
    password_hash VARCHAR(128) NOT NULL,
    first_name VARCHAR(30),
    last_name VARCHAR(30),
    user_type ENUM('citizen', 'government') DEFAULT 'citizen',
    phone_number VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Departments table
CREATE TABLE departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    contact_email VARCHAR(254),
    contact_phone VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Issue categories table
CREATE TABLE issue_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    priority_level ENUM('low', 'medium', 'high') DEFAULT 'medium',
    department_id INT,
    color_code VARCHAR(7) DEFAULT '#FFA500',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- Reports/Issues table
CREATE TABLE reports (
    id INT PRIMARY KEY AUTO_INCREMENT,
    citizen_id INT NOT NULL,
    category_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    address TEXT,
    photo_url VARCHAR(500),
    status ENUM('submitted', 'acknowledged', 'in_progress', 'resolved') DEFAULT 'submitted',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    assigned_department_id INT,
    assigned_to_user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (citizen_id) REFERENCES users(id),
    FOREIGN KEY (category_id) REFERENCES issue_categories(id),
    FOREIGN KEY (assigned_department_id) REFERENCES departments(id),
    FOREIGN KEY (assigned_to_user_id) REFERENCES users(id)
);

-- Status updates table
CREATE TABLE status_updates (
    id INT PRIMARY KEY AUTO_INCREMENT,
    report_id INT NOT NULL,
    updated_by_user_id INT NOT NULL,
    old_status ENUM('submitted', 'acknowledged', 'in_progress', 'resolved'),
    new_status ENUM('submitted', 'acknowledged', 'in_progress', 'resolved'),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (report_id) REFERENCES reports(id),
    FOREIGN KEY (updated_by_user_id) REFERENCES users(id)
);

-- Insert default departments
INSERT INTO departments (name, description, contact_email) VALUES
('Public Works', 'Road maintenance, streetlights, infrastructure', 'publicworks@city.gov'),
('Sanitation', 'Garbage collection, waste management', 'sanitation@city.gov'),
('Transportation', 'Traffic signals, road signs, public transport', 'transportation@city.gov'),
('Parks & Recreation', 'Parks, playgrounds, recreational facilities', 'parks@city.gov'),
('Electricity Board', 'Power supply, electrical infrastructure', 'electricity@city.gov'),
('Water & Drainage', 'Water supply, sewerage, drainage systems', 'water@city.gov'),
('Police Department', 'Public safety, law enforcement', 'police@city.gov'),
('Health Department', 'Public health, sanitation, medical facilities', 'health@city.gov'),
('Environmental Authority', 'Environmental protection, pollution control', 'environment@city.gov'),
('General Administration', 'Miscellaneous civic issues', 'admin@city.gov');

-- Insert comprehensive issue categories
INSERT INTO issue_categories (name, priority_level, department_id, color_code) VALUES
-- Road Damage (High Priority - Red)
('Potholes', 'high', 1, '#FF0000'),
('Road Cracks', 'medium', 1, '#FFA500'),
('Broken Road', 'high', 1, '#FF0000'),
('Road Construction Issues', 'medium', 1, '#FFA500'),
('Damaged Sidewalk', 'medium', 1, '#FFA500'),
('Road Flooding', 'high', 1, '#FF0000'),

-- Waste Management (Low to Medium Priority - Yellow/Orange)
('Garbage Overflow', 'medium', 2, '#FFA500'),
('Uncollected Waste', 'medium', 2, '#FFA500'),
('Illegal Dumping', 'medium', 2, '#FFA500'),
('Broken Garbage Bin', 'low', 2, '#FFFF00'),
('Littering', 'low', 2, '#FFFF00'),
('Waste Collection Delay', 'medium', 2, '#FFA500'),

-- Electricity Issues (Medium to High Priority)
('Power Outage', 'high', 5, '#FF0000'),
('Streetlight Not Working', 'medium', 5, '#FFA500'),
('Damaged Power Lines', 'high', 5, '#FF0000'),
('Transformer Issues', 'high', 5, '#FF0000'),
('Electrical Hazards', 'high', 5, '#FF0000'),
('Flickering Streetlights', 'low', 5, '#FFFF00'),

-- Drainage Problems (Medium to High Priority)
('Blocked Drain', 'medium', 6, '#FFA500'),
('Sewage Overflow', 'high', 6, '#FF0000'),
('Water Logging', 'high', 6, '#FF0000'),
('Manholes Issues', 'medium', 6, '#FFA500'),
('Drainage Construction Problems', 'medium', 6, '#FFA500'),
('Stagnant Water', 'medium', 6, '#FFA500'),

-- Road Safety (High Priority)
('Traffic Signal Malfunction', 'high', 3, '#FF0000'),
('Missing Road Signs', 'medium', 3, '#FFA500'),
('Dangerous Road Conditions', 'high', 3, '#FF0000'),
('Speed Breaker Issues', 'medium', 3, '#FFA500'),
('Pedestrian Safety Issues', 'medium', 3, '#FFA500'),
('Road Marking Issues', 'medium', 3, '#FFA500'),

-- Public Transport (Medium Priority)
('Bus Stop Issues', 'medium', 3, '#FFA500'),
('Public Transport Delays', 'medium', 3, '#FFA500'),
('Vehicle Breakdown', 'medium', 3, '#FFA500'),
('Transit Infrastructure Problems', 'medium', 3, '#FFA500'),
('Accessibility Issues', 'medium', 3, '#FFA500'),

-- Environmental Issues (Medium Priority)
('Air Pollution', 'medium', 9, '#FFA500'),
('Noise Pollution', 'medium', 9, '#FFA500'),
('Water Pollution', 'high', 9, '#FF0000'),
('Tree Cutting Issues', 'medium', 9, '#FFA500'),
('Environmental Violations', 'medium', 9, '#FFA500'),
('Pest Control Issues', 'low', 9, '#FFFF00'),

-- Public Safety (High Priority)
('Criminal Activity', 'high', 7, '#FF0000'),
('Public Disturbance', 'medium', 7, '#FFA500'),
('Unsafe Areas', 'high', 7, '#FF0000'),
('Security Concerns', 'medium', 7, '#FFA500'),
('Emergency Response Issues', 'high', 7, '#FF0000'),
('Traffic Violations', 'medium', 7, '#FFA500'),

-- Health / Sanitation (Medium to High Priority)
('Public Toilet Issues', 'medium', 8, '#FFA500'),
('Health Hazards', 'high', 8, '#FF0000'),
('Sanitation Problems', 'medium', 8, '#FFA500'),
('Medical Emergency Access', 'high', 8, '#FF0000'),
('Food Safety Issues', 'medium', 8, '#FFA500'),
('Public Health Violations', 'medium', 8, '#FFA500'),

-- Parks / Public Amenities (Low to Medium Priority)
('Park Maintenance', 'low', 4, '#FFFF00'),
('Playground Issues', 'medium', 4, '#FFA500'),
('Public Bench Problems', 'low', 4, '#FFFF00'),
('Garden/Landscaping Issues', 'low', 4, '#FFFF00'),
('Sports Facility Problems', 'medium', 4, '#FFA500'),
('Public Amenity Damage', 'medium', 4, '#FFA500'),

-- Water Supply Issues (High Priority)
('No Water Supply', 'high', 6, '#FF0000'),
('Low Water Pressure', 'medium', 6, '#FFA500'),
('Water Quality Issues', 'high', 6, '#FF0000'),
('Water Leakage', 'medium', 6, '#FFA500'),
('Broken Water Pipe', 'high', 6, '#FF0000'),

-- Other/Miscellaneous (Variable Priority)
('Building Violations', 'medium', 10, '#FFA500'),
('Noise Complaints', 'low', 10, '#FFFF00'),
('Public Property Damage', 'medium', 10, '#FFA500'),
('Civic Service Issues', 'medium', 10, '#FFA500'),
('Other Issues', 'low', 10, '#FFFF00');



-- Update all category color codes to match new priority scheme
UPDATE issue_categories SET color_code = '#FF0000' WHERE priority_level = 'high';
UPDATE issue_categories SET color_code = '#FFA500' WHERE priority_level = 'medium';
UPDATE issue_categories SET color_code = '#ffcc00' WHERE priority_level = 'low';

-- Add address field to reports table
ALTER TABLE reports 
ADD COLUMN full_address TEXT AFTER address,
ADD COLUMN city VARCHAR(100) AFTER full_address,
ADD COLUMN state VARCHAR(100) AFTER city,
ADD COLUMN postal_code VARCHAR(20) AFTER state,
ADD COLUMN country VARCHAR(100) AFTER postal_code;

-- Update existing reports to have proper address structure
UPDATE reports SET 
    full_address = address,
    city = 'Puducherry',
    state = 'Puducherry',
    country = 'India'
WHERE address IS NOT NULL AND address != '';


-- Add new fields to reports table
ALTER TABLE reports 
ADD COLUMN user_report_count INT DEFAULT 1,
ADD COLUMN is_merged BOOLEAN DEFAULT FALSE,
ADD COLUMN parent_report_id INT NULL,
ADD FOREIGN KEY (parent_report_id) REFERENCES reports(id);

-- Create table for report photos (support multiple photos)
CREATE TABLE report_photos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    report_id INT NOT NULL,
    photo VARCHAR(500) NOT NULL,
    uploaded_by_user_id INT NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by_user_id) REFERENCES users(id),
    INDEX idx_report_id (report_id)
);

-- Create table to track which users reported the same issue
CREATE TABLE report_contributors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    report_id INT NOT NULL,
    user_id INT NOT NULL,
    contributed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    comment TEXT,
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE KEY unique_user_report (report_id, user_id),
    INDEX idx_report_id (report_id),
    INDEX idx_user_id (user_id)
);