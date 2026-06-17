import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config({ path: '.env' });

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: parseInt(process.env.MYSQL_PORT || '3306', 10),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'icshsm2026',
});

async function main() {
  const conn = await pool.getConnection();

  // Delete old dummy data
  const [delResult] = await conn.execute('DELETE FROM key_members');
  console.log('Deleted ' + delResult.affectedRows + ' old entries.');

  const speakers = [
    {
      name: 'Professor Gimbason Mairafi Daniel',
      credentials: 'PhD in Public Health (Community Health & Epidemiology), MPH, BSc in Community Nutrition',
      role: 'Professor of Community Health & Public Health Specialist',
      institution: 'Nasarawa State University, Keffi',
      image_url: '/uploads/members/speaker_1.jpeg',
      bio: 'Professor Gimbason Mairafi Daniel is a distinguished Nigerian Community Health Practitioner, Public Health Specialist, and Human Nutrition expert with decades of experience in health education, research, academic leadership, and community health development. He holds a Ph.D. in Public Health (Community Health and Epidemiology) from Abia State University, Nigeria, in addition to a Master of Public Health from the University of Ilorin and a B.Sc. in Community Nutrition from the University for Development Studies, Ghana. Throughout his career, he has served in several academic and administrative leadership positions, including Dean of Student Affairs, Academic Dean, Examination Officer, Programme Coordinator, Governing Board Chairman, Acting Provost, and Head of Department of Community Health at Nasarawa State University, Keffi.',
      display_order: 1
    },
    {
      name: 'Prof. Dr. Mohammad Tariqur Rahman',
      credentials: 'MSc, PhD in Biochemistry',
      role: 'Professor & Deputy Executive Director (Research and Innovation)',
      institution: 'University of Malaya',
      image_url: '/uploads/members/speaker_2.jpeg',
      bio: 'Prof. Dr. Mohammad Tariqur Rahman is a Professor and Deputy Executive Director (Research and Innovation) at the International Institute of Public Policy and Management (INPUMA), University of Malaya. Earlier, he served as a Professor of Oral and Maxillofacial Science and Associate Dean of Continuing Education at the Faculty of Dentistry at UM. He holds a M.Sc. and Ph.D. in Biochemistry from Katholieke Universiteit Leuven. He has published extensively in oral microbiology, immunology, metallo-biochemistry, stem cell biology, and scientometrics. He is the author of Healthy Living in Islam: A Postmodern Perspective and lead editor of Immunology of Dentistry.',
      display_order: 2
    },
    {
      name: 'Prof. Dr. Tanima Bhattacharya',
      credentials: 'PhD in Food Processing & Nutrition Science',
      role: 'Professor',
      institution: 'Saveetha Institute of Medical & Technical Sciences',
      image_url: '/uploads/members/speaker_3.jpeg',
      bio: 'Dr. Tanima Bhattacharya currently holds the position of Professor at Saveetha Institute of Medical & Technical Sciences. Previously she was Associate Professor in the Faculty of Applied Science at Lincoln University College in Malaysia and Director of Lincoln Central Research Facilities. She holds a doctoral degree in Food Processing & Nutrition Science from the Indian Institute of Engineering Science & Technology Shibpur. She has authored over four books on nanomaterials and green materials with internationally recognized publishers.',
      display_order: 3
    },
    {
      name: 'Professor Muhammad Tukur Adamu',
      credentials: 'BSc, MSc, PhD',
      role: 'Deputy Dean, Faculty of Science & Director of Academic Planning',
      institution: 'Gombe State University / Lincoln University Malaysia',
      image_url: '/uploads/members/speaker_4.jpeg',
      bio: 'Professor Muhammad Tukur Adamu attended Bayero University Kano, Modibbo Adama University Yola and Universiti Putra Malaysia where he obtained BSc, MSc and PhD respectively. He specializes in Public Health Microbiology, Environmental and Occupational Health, Health Promotion and Epidemiology. He is currently the Deputy Dean, Faculty of Science, Gombe State University and Director of Academic Planning at Lincoln University Malaysia, Kumo.',
      display_order: 4
    },
    {
      name: 'Dr. Majed Alharbi, MPH, PMI-Certified',
      credentials: 'MPH, PMI-Certified',
      role: 'Population Health Management Director',
      institution: 'Qassim Health Cluster',
      image_url: '/uploads/members/speaker_5.jpeg',
      bio: 'Dr. Majed Alharbi is a distinguished healthcare transformation leader, population health strategist, and project management expert with more than 18 years of experience in healthcare delivery, digital health innovation, and health system reform in Saudi Arabia. He leads large-scale initiatives improving the health outcomes of over 1.5 million residents through data-driven population health programs and serves as Population Health Management Director at the Qassim Health Cluster.',
      display_order: 5
    },
    {
      name: 'Dr. Suryanti Chan, MD, MPH, MMed, PhD, FIHFAA',
      credentials: 'MD, MPH, MMed, PhD, FIHFAA',
      role: 'Physician, Public Health Researcher & Lecturer',
      institution: 'Universitas Dian Nuswantoro',
      image_url: '/uploads/members/speaker_6.jpeg',
      bio: 'Dr. Suryanti Chan is a physician, public health researcher, medical educator, and healthcare quality advocate with over 15 years of experience in clinical practice, medical education, and health systems research. She holds a Doctor of Medicine from Trisakti Medical School, MPH and MMed from the University of Indonesia, and PhD in Health Science from Lincoln University College. Her research focuses on tuberculosis control, healthcare quality, patient safety, health behavior, and public health policy.',
      display_order: 6
    }
  ];

  for (const s of speakers) {
    const id = crypto.randomUUID();
    await conn.execute(
      'INSERT INTO key_members (id, member_id, name, credentials, role, institution, image_url, bio, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, id, s.name, s.credentials, s.role, s.institution, s.image_url, s.bio, s.display_order]
    );
    console.log('INSERTED: ' + s.name);
  }

  conn.release();

  // Verify
  const [rows] = await pool.execute('SELECT name, role, institution, display_order FROM key_members ORDER BY display_order ASC');
  console.log('\n=== KEY MEMBERS (' + rows.length + ' total) ===');
  rows.forEach(r => console.log(r.display_order + '. ' + r.name + ' — ' + r.role + ' @ ' + r.institution));

  await pool.end();
}

main().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
