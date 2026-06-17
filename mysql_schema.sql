-- MySQL 8.0+ Schema for ICSHSM 2026 Conference Management System

-- 1. Users Table (Replaces Supabase Auth users)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    encrypted_password VARCHAR(255) NOT NULL,
    raw_user_meta_data JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Profiles Table (Linked to users)
CREATE TABLE IF NOT EXISTS profiles (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NULL,
    full_name VARCHAR(255) NULL,
    avatar_url VARCHAR(2048) NULL,
    role VARCHAR(50) DEFAULT 'admin', -- 'superadmin', 'admin', 'pending'
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Conference Settings
CREATE TABLE IF NOT EXISTS conference_settings (
    id VARCHAR(36) PRIMARY KEY,
    key_name VARCHAR(255) UNIQUE NOT NULL,
    value JSON NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Homepage Content
CREATE TABLE IF NOT EXISTS homepage_content (
    id VARCHAR(36) PRIMARY KEY,
    section_name VARCHAR(255) UNIQUE NOT NULL,
    content JSON NOT NULL,
    is_published BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Gallery Items
CREATE TABLE IF NOT EXISTS gallery_items (
    id VARCHAR(36) PRIMARY KEY,
    image_url VARCHAR(2048) NOT NULL,
    caption VARCHAR(500) NULL,
    year_tag VARCHAR(10) DEFAULT '2026',
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Registrations
CREATE TABLE IF NOT EXISTS registrations (
    id VARCHAR(36) PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    institution VARCHAR(255) NULL,
    submission_type VARCHAR(50) NULL, -- 'Presenter', 'Participant'
    paper_title VARCHAR(500) NULL,
    abstract_url VARCHAR(2048) NULL,
    payment_proof_url VARCHAR(2048) NULL,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'Paid', 'Rejected'
    metadata JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Abstract Submissions
CREATE TABLE IF NOT EXISTS abstract_submissions (
    id VARCHAR(36) PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    institution VARCHAR(255) NULL,
    paper_title VARCHAR(500) NULL,
    abstract_url VARCHAR(2048) NULL,
    mobile_no VARCHAR(50) NULL,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'Paid', 'Rejected'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Newsletter Subscribers
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'unsubscribed'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Security Events (Rate limiting & irregular logs)
CREATE TABLE IF NOT EXISTS security_events (
    id VARCHAR(36) PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    ip_hash VARCHAR(64) NOT NULL,
    severity VARCHAR(50) DEFAULT 'Low', -- 'Low', 'Medium', 'High'
    details JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Constitution Sections
CREATE TABLE IF NOT EXISTS constitution_sections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chapter_id SMALLINT NOT NULL,
    section_number VARCHAR(50) NOT NULL,
    section_title VARCHAR(255) NULL,
    content TEXT NOT NULL,
    key_takeaway TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Key Members Table
CREATE TABLE IF NOT EXISTS key_members (
    id VARCHAR(36) PRIMARY KEY,
    member_id VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    credentials VARCHAR(255) NULL,
    role VARCHAR(255) NOT NULL,
    institution VARCHAR(255) NULL,
    image_url VARCHAR(2048) NULL,
    bio TEXT NULL,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
