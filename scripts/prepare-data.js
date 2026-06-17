const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../scratch/data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 1. Users
const users = [
  {"id":"8eebabe0-86f0-427a-b787-15a516187895","email":"tchimezie475@gmail.com","encrypted_password":"$2a$10$VpiyKq5afgNPNhDnRm4Y6e7PX05/bNy52NPwvNdkjiziWfM2kTYNu","raw_user_meta_data":{"sub":"8eebabe0-86f0-427a-b787-15a516187895","email":"tchimezie475@gmail.com","full_name":"mezie","email_verified":true,"phone_verified":false},"created_at":"2026-04-08 14:53:45.464174+00","updated_at":"2026-04-14 06:54:21.612347+00"},
  {"id":"57eba074-c761-41b8-9e61-4f317688ee24","email":"chimeziechris475@outlook.com","encrypted_password":"$2a$10$erINuXhvnbXXOUS3TrBgxOUhwG/TLD6ZOX8JO4NXrR0c/RpSnl1G.","raw_user_meta_data":{"sub":"57eba074-c761-41b8-9e61-4f317688ee24","email":"chimeziechris475@outlook.com","full_name":"chris","email_verified":true,"phone_verified":false},"created_at":"2026-04-14 07:37:39.276313+00","updated_at":"2026-05-14 11:40:31.94025+00"},
  {"id":"d95546e3-30fa-4d94-900b-cf1850b20505","email":"idrisahmed@lincoln.edu.my","encrypted_password":"$2a$10$aCAsIX3X75pl94UB52.WHubmwCDQRqyASCaS8Bzje0kY4R6WmGmze","raw_user_meta_data":{"email_verified":true},"created_at":"2026-05-13 08:15:57.220692+00","updated_at":"2026-05-15 08:14:58.983707+00"}
];
fs.writeFileSync(path.join(dataDir, 'users.json'), JSON.stringify(users, null, 2));

// 2. Profiles
const profiles = [
  {"id":"8eebabe0-86f0-427a-b787-15a516187895","email":"tchimezie475@gmail.com","full_name":"","avatar_url":"","role":"admin","updated_at":"2026-04-08 14:53:45.463842+00"},
  {"id":"57eba074-c761-41b8-9e61-4f317688ee24","email":"chimeziechris475@outlook.com","full_name":"","avatar_url":"","role":"admin","updated_at":"2026-04-14 07:37:39.276001+00"},
  {"id":"d95546e3-30fa-4d94-900b-cf1850b20505","email":"idrisahmed@lincoln.edu.my","full_name":"Administrator","avatar_url":null,"role":"admin","updated_at":"2026-05-13 09:04:24.795512+00"}
];
fs.writeFileSync(path.join(dataDir, 'profiles.json'), JSON.stringify(profiles, null, 2));

// 3. Conference Settings
const settings = [
  {"id":"658c9585-4e77-4638-839d-a4f62db60e8a","key_name":"registration_active","value":{"active":true},"updated_at":"2026-04-07 17:56:58.730277+00"},
  {"id":"6d1473c6-0728-4825-90f7-34e9c76ff483","key_name":"site_name","value":{"name":"ICETMTSHS 2026"},"updated_at":"2026-04-07 17:56:58.730277+00"},
  {"id":"f5e4ea5b-967d-45ca-b26c-ba46cb5a703e","key_name":"theme_color","value":{"color":"#9b1d20"},"updated_at":"2026-04-07 17:56:58.730277+00"},
  {"id":"f355689e-d219-45e3-af61-6e9ae7b14e81","key_name":"maintenance_mode","value":{"enabled":false},"updated_at":"2026-04-14 04:01:27.423043+00"},
  {"id":"97c33350-eecd-4e48-b3c1-8d48a79e1398","key_name":"bank_details","value":{"bankName":"","swiftCode":"","accountName":"","accountNumber":""},"updated_at":"2026-05-14 18:51:15.048191+00"}
];
fs.writeFileSync(path.join(dataDir, 'conference_settings.json'), JSON.stringify(settings, null, 2));

// 4. Homepage Content
const content = [
  {"id":"79c5cf71-e571-4e55-9bc8-944025dcaab0","section_name":"hero","content":{"code":"ICSHSM 2026","date":"10th & 11th November 2026","title":"1st International Conference on Sustainable Healthcare and Health Systems Management","organizer":"Lincoln University College, Nigeria","video_url":"https://icetmtshs.lincoln.edu.my/wp-content/uploads/2023/11/Intro1.mp4","poster_url":"/hero.png"},"is_published":true,"updated_at":"2026-04-07 17:56:58.730277+00"},
  {"id":"8296b706-2327-4e7b-bfb6-be8d956c800d","section_name":"about","content":{"title":"About ICSHSM 2026","venue":"Virtual Platform | Abuja, Nigeria Focal Point","description":"The 1st International Conference on Sustainable Healthcare and Health Systems Management (ICSHSM 2026) aims to serve as a premier global platform bringing together academicians, healthcare professionals, policymakers, researchers, and industry experts to explore innovative and sustainable solutions in healthcare delivery and health systems management."},"is_published":true,"updated_at":"2026-04-07 17:56:58.730277+00"},
  {"id":"0a09857c-f086-45b0-b88e-7cedbfdfb8f8","section_name":"fees","content":{"rates":[{"type":"Delegates (Nigeria)","early":"₦45,000","normal":"₦45,000"},{"type":"Delegates (International)","early":"USD 100","normal":"USD 100"}],"description":"Registration fees for delegates participating in the 1st International Conference on Sustainable Healthcare and Health Systems Management."},"is_published":true,"updated_at":"2026-04-07 17:56:58.730277+00"}
];
fs.writeFileSync(path.join(dataDir, 'homepage_content.json'), JSON.stringify(content, null, 2));

// 5. Registrations
const registrations = [
  {"id":"0b05ba4c-01a8-4bef-a636-cce077a0ce41","full_name":"Emmanuel king Ugwu","email":"e93521365@gmail.com","institution":"Lincoln collage","submission_type":"Participant","paper_title":"","abstract_url":null,"payment_proof_url":"registrations/payment_1775769082149_(20+) Facebook - Google Chrome 12_08_2025 11_42_54.png","status":"Paid","metadata":{"alt_email":"e93521365@gmail.com","mobile_no":"+2349071906688","id_proof_url":"registrations/id_1775769088588_(20+) Facebook - Google Chrome 12_08_2025 11_42_54.png","attendance_mode":"Physically"},"created_at":"2026-04-09 12:11:33.64079+00"},
  {"id":"754860c1-107f-46d7-9365-e5dc346179a4","full_name":"Tochukwu Chimezie","email":"chimeziechris@gmail.com","institution":"Licoln","submission_type":"Participant","paper_title":"","abstract_url":"","payment_proof_url":"registrations/payment_1776173395093_Body.png","status":"Paid","metadata":{"alt_email":"tchimezie475@gmail.com","mobile_no":"09012034344","id_proof_url":"registrations/id_1776173397049_Body.png","attendance_mode":"Online"},"created_at":"2026-04-14 13:29:58.410666+00"},
  {"id":"04a5dff1-e29c-48fb-9170-c63620f2a054","full_name":"Tochukwu Chimezie","email":"tchimezie475@gmail.com","institution":"Licoln","submission_type":"Participant","paper_title":"freedom","abstract_url":"","payment_proof_url":"registrations/payment_1778634795317_WhatsApp Image 2026-05-09 at 20.07.16.jpeg","status":"Pending","metadata":{"alt_email":"tchimezie475@gmail.com","mobile_no":"+2349017007420","id_proof_url":"","attendance_mode":"Online"},"created_at":"2026-05-13 01:13:16.616691+00"}
];
fs.writeFileSync(path.join(dataDir, 'registrations.json'), JSON.stringify(registrations, null, 2));

// 6. Abstract Submissions
const abstracts = [
  {"id":"d2dfc8a8-ddc8-40b0-b899-dfe44273a3a1","full_name":"Tchris Chimezie","email":"chimezietchris@gmail.com","institution":"lincoln","paper_title":"hometown","abstract_url":"abstracts/1778660747227_Praize_Chimezie_CoverLetter.docx","mobile_no":"09017007420","status":"Paid","created_at":"2026-05-13 08:25:48.030652+00"}
];
fs.writeFileSync(path.join(dataDir, 'abstract_submissions.json'), JSON.stringify(abstracts, null, 2));

// 7. Newsletter Subscribers
const newsletter = [
  {"id":"50c08b24-10d9-4241-8b4e-8faa7891c345","email":"chimezietchris@gmail.com","status":"active","created_at":"2026-05-13 09:27:42.53831+00"},
  {"id":"11f9999e-7d00-4dab-bef1-35877533f880","email":"tchimezie475@gmail.com","status":"active","created_at":"2026-05-13 09:28:48.783792+00"},
  {"id":"14bb9c41-5945-4e61-b527-f190a6c64f5d","email":"chimeziechris475@outlook.com","status":"active","created_at":"2026-05-13 09:43:05.732411+00"},
  {"id":"c40f2c7d-db8f-4f09-b1da-9f8d80e03330","email":"test_manual@lincoln.edu.my","status":"active","created_at":"2026-05-13 09:46:28.939005+00"},
  {"id":"d3b6c94f-0de7-44a6-8cd9-68126e534a0f","email":"e93521365@gmail.com","status":"active","created_at":"2026-05-13 15:07:35.83844+00"}
];
fs.writeFileSync(path.join(dataDir, 'newsletter_subscribers.json'), JSON.stringify(newsletter, null, 2));

// 8. Key Members static data
const keyMembers = [
  {
    "id": "bibi-florina",
    "name": "Prof. Datuk Dr. Hajjah Bibi Florina Abdullah",
    "role": "Pro-Chancellor",
    "institution": "Lincoln University College, Nigeria",
    "imageUrl": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400",
    "bio": "Prof. Datuk Dr. Hjh. Bibi Florina Binti Abdullah, the Pro-Chancellor of Lincoln University College, Nigeria, has a distinguished career in global healthcare leadership. She has served as a Director of Nursing and Registrar with extensive experience in international nursing standards. She has been instrumental in professionalizing nursing education and transforming healthcare systems from diploma to degree levels, bringing a wealth of expertise to Lincoln University College, Nigeria.",
    "credentials": ""
  },
  {
    "id": "amiya-bhaumik",
    "name": "Prof. Dr. Amiya Bhaumik",
    "role": "President",
    "institution": "Lincoln University College, Nigeria",
    "imageUrl": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400",
    "bio": "Dr. Amiya Bhaumik, Founder & President of Lincoln University College, Nigeria, is a globally recognized educationalist. She has served as an Executive Vice President of international education consulting groups and as a Research Fellow at UNESCO in Paris. Having extensively traveled across Europe, Africa, and Asia, she brings a truly global perspective to higher education. Her academic leadership spans multiple countries, fostering excellence in research and innovation.",
    "credentials": ""
  },
  {
    "id": "mohd-yusoff",
    "name": "Dato (Amb) Dr. Mohd Yusoff Bin A. Bakar",
    "role": "Vice Chancellor & CEO",
    "institution": "Lincoln University College, Nigeria",
    "imageUrl": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400",
    "bio": "Dato (Amb) Dr. Mohd Yusoff Bin A. Bakar is the Vice Chancellor and Chief Executive Officer of Lincoln University College, Nigeria. A former Ambassador with over 20 years of diplomatic service, he brings unparalleled leadership and administrative expertise. He has volunteered as Chairman of international charity organizations focused on humanitarian relief and has been a driving force in educational management and student affairs excellence.",
    "credentials": ""
  },
  {
    "id": "hafizah",
    "name": "Prof. Datin Dr. Hafizah Che Hassan",
    "role": "Deputy Vice Chancellor (Academic)",
    "institution": "Lincoln University College, Nigeria",
    "imageUrl": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400",
    "bio": "Prof. Datin Dr. Hafizah is the Deputy Vice Chancellor (Academic) at Lincoln University College, Nigeria. With over 30 years as an educator, she specialized in Renal Nursing and holds advanced degrees in Nursing and Health Sciences from prestigious international institutions in Australia and Europe. She has extensive experience in both undergraduate and postgraduate healthcare education and is a recognized auditor for professional nursing standards and academic quality.",
    "credentials": ""
  },
  {
    "id": "zarina-awang",
    "name": "Prof. Dr. Zarina Awang",
    "role": "Dean, Faculty of Medicine",
    "institution": "Lincoln University College, Nigeria",
    "imageUrl": "https://images.unsplash.com/photo-1559839734-2b71f1536783?auto=format&fit=crop&q=80&w=400",
    "bio": "Prof. Dr. Zarina Awang leads the Faculty of Medicine at Lincoln University College, Nigeria. Holding an MD and specialized certifications in Healthcare Management from the UK, she is a renowned expert in Pharmacology and Therapeutics. She is an instructor trainer for Basic and Advanced Cardiac Life Support and has dedicated her career to advancing medical education in the fields of Anaesthesia, Emergency Medicine, and Clinical Pharmacology.",
    "credentials": ""
  },
  {
    "id": "zulkarnain",
    "name": "Prof. Dr. Zulkarnain A. Hatta",
    "role": "Dean, Faculty of Social Sciences, Arts and Humanities",
    "institution": "Lincoln University College, Nigeria",
    "imageUrl": "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400",
    "bio": "Prof. Dr. Zulkarnain A. Hatta is a Professor in Social Work with nearly four decades of academic experience. He holds a Doctor of Social Work from Howard University, USA, and has served as President of the Asian and Pacific Association for Social Work Education. His leadership roles in international associations have shaped global social work education and policy, making him a cornerstone of the academic community at Lincoln University College, Nigeria.",
    "credentials": ""
  },
  {
    "id": "jamaludin",
    "name": "Dato' Ir Jamaludin Bin Non",
    "role": "Board Member",
    "institution": "Lincoln University College, Nigeria",
    "imageUrl": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
    "bio": "Dato' Ir Jamaludin Bin Non is a senior Board Member at Lincoln University College, Nigeria. An engineering graduate from the University of Queensland, Australia, he has decades of experience in high-rise construction and site management. Having successfully managed construction projects worth hundreds of millions of dollars, he brings strategic industrial insight and a track record of tenacity and success to the institution's advisory board.",
    "credentials": ""
  },
  {
    "id": "faridah",
    "name": "Professor Dr. Faridah Mohd Said",
    "credentials": "RN, Midwife, PHN, MSPH, PhD",
    "role": "Faculty of Nursing",
    "institution": "Lincoln University College, Nigeria",
    "imageUrl": "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=400",
    "bio": "Professor Dr. Faridah Mohd Said is a key faculty member at the Faculty of Nursing, Lincoln University College, Nigeria. With a PhD and extensive clinical experience in public health nursing across Saudi Arabia and Africa, she is an expert in E-Health Promotion and Quality Improvement Programs. She was an Erasmus Mundus Scholarship recipient and continues to lead research initiative in community health and nursing education."
  },
  {
    "id": "mazlan",
    "name": "Datuk Dr. Hj. Mazlan Hj. Ahmad",
    "credentials": "CA, FCIS, CS, CGP, MBA, DBA",
    "role": "Professor of Practice / Corporate Leader",
    "institution": "International Centre for Excellence in Finance",
    "imageUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400",
    "bio": "Datuk Dr. Hj. Mazlan Hj. Ahmad is a distinguished corporate leader and governance expert. Founder of several international conglomerates, he serves as a Professor of Practice with deep expertise in banking, financial regulation, and blockchain technology. He is a pioneer in social finance reform and digital governance, holding advanced degrees from prestigious institutions in Poland and the Netherlands."
  },
  {
    "id": "smitha",
    "name": "Dr. Smitha Madhavan",
    "role": "Dean, School of Health & Applied Science · Director of International Placement and Education",
    "institution": "Lincoln University College, Nigeria",
    "imageUrl": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400",
    "bio": "Assoc. Professor Dr. Smitha Madhavan serves as Dean of the School of Health & Applied Science and Director of International Placement at Lincoln University College, Nigeria. Affiliated with 15 professional international associations and the recipient of numerous research awards, she has published over 30 scientific articles in globally indexed journals. Her career is dedicated to fostering international educational partnerships and clinical instruction excellence.",
    "credentials": ""
  }
];
fs.writeFileSync(path.join(dataDir, 'key_members.json'), JSON.stringify(keyMembers, null, 2));

// Function to clean large files
function cleanRawFile(stepNo, filenameOut) {
  const filepath = path.join('C:/Users/USER/.gemini/antigravity-ide/brain/08e64712-e604-4e5d-874d-c9995a28977e/.system_generated/steps/', `${stepNo}/output.txt`);
  if (!fs.existsSync(filepath)) {
    console.error(`Step file not found: ${filepath}`);
    return;
  }
  const raw = fs.readFileSync(filepath, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    let resultData;
    if (typeof parsed.result === 'string') {
      // Find the JSON array part starting with [ and ending with ] within the untrusted boundary tags
      const match = parsed.result.match(/<untrusted-data-[^>]+>\s*(\[[\s\S]*?\])\s*<\/untrusted-data-[^>]+>/);
      if (match) {
        resultData = JSON.parse(match[1].trim());
      } else {
        resultData = parsed.result;
      }
    } else {
      resultData = parsed.result;
    }
    fs.writeFileSync(path.join(dataDir, filenameOut), JSON.stringify(resultData, null, 2));
    console.log(`Successfully parsed and saved ${filenameOut}`);
  } catch (err) {
    console.error(`Error parsing ${filenameOut}:`, err.message);
  }
}

cleanRawFile('111', 'gallery_items.json');
cleanRawFile('115', 'security_events.json');
cleanRawFile('119', 'constitution_sections.json');

console.log("Data preparation complete!");
