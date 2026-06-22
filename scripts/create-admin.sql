-- ============================================
-- ICSHSM 2026 — Safe Admin Creation Script
-- Run this in Plesk's phpMyAdmin (SQL tab)
-- to create the initial admin user.
-- Change the password before using.
-- ============================================

-- Replace 'YourStrongPassword123!' with your actual password
SET @admin_id = UUID();
SET @admin_email = 'idrisahmed@lincoln.edu.my';
SET @admin_password = '$2a$10$CHANGE_ME_YOU_MUST_USE_A_REAL_BCRYPT_HASH';
SET @admin_name = 'Super Admin';

-- Check if admin already exists
SET @existing = (SELECT COUNT(*) FROM users WHERE email = @admin_email);

INSERT INTO users (id, email, encrypted_password, raw_user_meta_data)
SELECT @admin_id, @admin_email, @admin_password, JSON_OBJECT('full_name', @admin_name)
WHERE @existing = 0;

INSERT INTO profiles (id, email, full_name, role)
SELECT @admin_id, @admin_email, @admin_name, 'admin'
WHERE @existing = 0;

-- Show result
SELECT IF(@existing > 0, 'Admin already exists', CONCAT('Admin created with ID: ', @admin_id)) AS result;
