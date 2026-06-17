const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const crypto = require('crypto');

// Load environment variables from .env
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const dataDir = path.join(__dirname, '../scratch/data');

async function migrate() {
  console.log("Starting database migration to MySQL...");

  const host = process.env.MYSQL_HOST || 'localhost';
  const port = parseInt(process.env.MYSQL_PORT || '3306', 10);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const database = process.env.MYSQL_DATABASE || 'icshsm2026';

  console.log(`Connecting to MySQL database: ${database} on ${host}:${port}...`);
  
  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database
  });

  try {
    // Disable foreign key checks temporarily to safely truncate and insert
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');

    // Helper to load JSON
    const loadJSON = (filename) => {
      const filepath = path.join(dataDir, filename);
      if (!fs.existsSync(filepath)) {
        console.warn(`Warning: Data file ${filename} not found.`);
        return [];
      }
      return JSON.parse(fs.readFileSync(filepath, 'utf8'));
    };

    // Helper to convert ISO dates to MySQL DATETIME/TIMESTAMP format
    const formatTimestamp = (isoString) => {
      if (!isoString) return null;
      try {
        const date = new Date(isoString);
        return date.toISOString().slice(0, 19).replace('T', ' ');
      } catch (e) {
        return isoString.split('.')[0].replace('T', ' '); // fallback
      }
    };

    // 1. Migrate Users (auth.users)
    const users = loadJSON('users.json');
    console.log(`Migrating ${users.length} users...`);
    await connection.query('TRUNCATE TABLE users');
    for (const u of users) {
      await connection.query(
        'INSERT INTO users (id, email, encrypted_password, raw_user_meta_data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [
          u.id,
          u.email,
          u.encrypted_password,
          JSON.stringify(u.raw_user_meta_data || {}),
          formatTimestamp(u.created_at),
          formatTimestamp(u.updated_at)
        ]
      );
    }

    // 2. Migrate Profiles
    const profiles = loadJSON('profiles.json');
    console.log(`Migrating ${profiles.length} profiles...`);
    await connection.query('TRUNCATE TABLE profiles');
    for (const p of profiles) {
      await connection.query(
        'INSERT INTO profiles (id, email, full_name, avatar_url, role, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [
          p.id,
          p.email,
          p.full_name || null,
          p.avatar_url || null,
          p.role || 'admin',
          formatTimestamp(p.updated_at)
        ]
      );
    }

    // 3. Migrate Conference Settings
    const settings = loadJSON('conference_settings.json');
    console.log(`Migrating ${settings.length} conference settings...`);
    await connection.query('TRUNCATE TABLE conference_settings');
    for (const s of settings) {
      await connection.query(
        'INSERT INTO conference_settings (id, key_name, value, updated_at) VALUES (?, ?, ?, ?)',
        [
          s.id,
          s.key_name,
          JSON.stringify(s.value || {}),
          formatTimestamp(s.updated_at)
        ]
      );
    }

    // 4. Migrate Homepage Content
    const content = loadJSON('homepage_content.json');
    console.log(`Migrating ${content.length} homepage content sections...`);
    await connection.query('TRUNCATE TABLE homepage_content');
    for (const c of content) {
      await connection.query(
        'INSERT INTO homepage_content (id, section_name, content, is_published, updated_at) VALUES (?, ?, ?, ?, ?)',
        [
          c.id,
          c.section_name,
          JSON.stringify(c.content || {}),
          c.is_published !== false,
          formatTimestamp(c.updated_at)
        ]
      );
    }

    // 5. Migrate Gallery Items
    const galleryItems = loadJSON('gallery_items.json');
    console.log(`Migrating ${galleryItems.length} gallery items...`);
    await connection.query('TRUNCATE TABLE gallery_items');
    for (const g of galleryItems) {
      await connection.query(
        'INSERT INTO gallery_items (id, image_url, caption, year_tag, display_order, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [
          g.id,
          g.image_url,
          g.caption || null,
          g.year_tag || '2026',
          g.display_order || 0,
          formatTimestamp(g.created_at)
        ]
      );
    }

    // 6. Migrate Registrations
    const registrations = loadJSON('registrations.json');
    console.log(`Migrating ${registrations.length} registrations...`);
    await connection.query('TRUNCATE TABLE registrations');
    for (const r of registrations) {
      await connection.query(
        'INSERT INTO registrations (id, full_name, email, institution, submission_type, paper_title, abstract_url, payment_proof_url, status, metadata, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          r.id,
          r.full_name,
          r.email,
          r.institution || null,
          r.submission_type || null,
          r.paper_title || null,
          r.abstract_url || null,
          r.payment_proof_url || null,
          r.status || 'Pending',
          JSON.stringify(r.metadata || {}),
          formatTimestamp(r.created_at)
        ]
      );
    }

    // 7. Migrate Abstract Submissions
    const abstracts = loadJSON('abstract_submissions.json');
    console.log(`Migrating ${abstracts.length} abstract submissions...`);
    await connection.query('TRUNCATE TABLE abstract_submissions');
    for (const a of abstracts) {
      await connection.query(
        'INSERT INTO abstract_submissions (id, full_name, email, institution, paper_title, abstract_url, mobile_no, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          a.id,
          a.full_name,
          a.email,
          a.institution || null,
          a.paper_title || null,
          a.abstract_url || null,
          a.mobile_no || null,
          a.status || 'Pending',
          formatTimestamp(a.created_at)
        ]
      );
    }

    // 8. Migrate Newsletter Subscribers
    const newsletter = loadJSON('newsletter_subscribers.json');
    console.log(`Migrating ${newsletter.length} newsletter subscribers...`);
    await connection.query('TRUNCATE TABLE newsletter_subscribers');
    for (const n of newsletter) {
      await connection.query(
        'INSERT INTO newsletter_subscribers (id, email, status, created_at) VALUES (?, ?, ?, ?)',
        [
          n.id,
          n.email,
          n.status || 'active',
          formatTimestamp(n.created_at)
        ]
      );
    }

    // 9. Migrate Security Events
    const securityEvents = loadJSON('security_events.json');
    console.log(`Migrating ${securityEvents.length} security events...`);
    await connection.query('TRUNCATE TABLE security_events');
    for (const s of securityEvents) {
      await connection.query(
        'INSERT INTO security_events (id, event_type, ip_hash, severity, details, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [
          s.id,
          s.event_type,
          s.ip_hash,
          s.severity || 'Low',
          JSON.stringify(s.details || {}),
          formatTimestamp(s.created_at)
        ]
      );
    }

    // 10. Migrate Constitution Sections
    const constitutionSections = loadJSON('constitution_sections.json');
    console.log(`Migrating ${constitutionSections.length} constitution sections...`);
    await connection.query('TRUNCATE TABLE constitution_sections');
    for (const c of constitutionSections) {
      await connection.query(
        'INSERT INTO constitution_sections (id, chapter_id, section_number, section_title, content, key_takeaway, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          c.id,
          c.chapter_id,
          c.section_number,
          c.section_title || null,
          c.content,
          c.key_takeaway || null,
          formatTimestamp(c.created_at)
        ]
      );
    }

    // 11. Migrate Key Members
    const keyMembers = loadJSON('key_members.json');
    console.log(`Migrating ${keyMembers.length} key members...`);
    await connection.query('TRUNCATE TABLE key_members');
    for (const m of keyMembers) {
      await connection.query(
        'INSERT INTO key_members (id, member_id, name, credentials, role, institution, image_url, bio, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          crypto.randomUUID(),
          m.id, // member_id corresponds to the static id e.g. 'bibi-florina'
          m.name,
          m.credentials || null,
          m.role,
          m.institution || null,
          m.imageUrl || null,
          m.bio || null,
          m.display_order || 0
        ]
      );
    }

    // Enable foreign key checks back
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log("Database migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await connection.end();
  }
}

migrate();
