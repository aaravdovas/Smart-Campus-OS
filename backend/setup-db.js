import { getDatabase } from './src/config/db.js';

async function setupDatabase() {
  console.log('\n🔄 Setting up SQLite database...');
  const db = await getDatabase();

  // Drop existing tables if re-running setup
  await db.exec(`
    DROP TABLE IF EXISTS notices;
    DROP TABLE IF EXISTS book_issues;
    DROP TABLE IF EXISTS library_books;
    DROP TABLE IF EXISTS payments;
    DROP TABLE IF EXISTS fee_records;
    DROP TABLE IF EXISTS results;
    DROP TABLE IF EXISTS examinations;
    DROP TABLE IF EXISTS attendance;
    DROP TABLE IF EXISTS enrollments;
    DROP TABLE IF EXISTS students;
    DROP TABLE IF EXISTS subjects;
    DROP TABLE IF EXISTS faculty;
    DROP TABLE IF EXISTS courses;
    DROP TABLE IF EXISTS departments;
    DROP TABLE IF EXISTS users;
    DROP TABLE IF EXISTS roles;
    DROP VIEW IF EXISTS vw_department_kpi_summary;
  `);

  // 1. Roles Table
  await db.exec(`
    CREATE TABLE roles (
      role_id INTEGER PRIMARY KEY AUTOINCREMENT,
      role_name TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. Users Table
  await db.exec(`
    CREATE TABLE users (
      user_id INTEGER PRIMARY KEY AUTOINCREMENT,
      role_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      phone TEXT DEFAULT NULL,
      avatar_initials TEXT DEFAULT 'SC',
      is_active BOOLEAN DEFAULT 1,
      last_login DATETIME DEFAULT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (role_id) REFERENCES roles(role_id)
    );
  `);

  // 3. Departments Table
  await db.exec(`
    CREATE TABLE departments (
      department_id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL UNIQUE,
      hod_name TEXT NOT NULL,
      hod_email TEXT DEFAULT NULL,
      building TEXT NOT NULL,
      established_year INTEGER NOT NULL,
      budget_allocated DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
      status TEXT DEFAULT 'Active',
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 4. Courses Table
  await db.exec(`
    CREATE TABLE courses (
      course_id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      department_id TEXT NOT NULL,
      duration_years INTEGER NOT NULL,
      total_semesters INTEGER NOT NULL,
      total_credits INTEGER NOT NULL,
      annual_fee DECIMAL(10, 2) NOT NULL,
      intake_capacity INTEGER NOT NULL DEFAULT 60,
      coordinator TEXT DEFAULT NULL,
      status TEXT DEFAULT 'Active',
      FOREIGN KEY (department_id) REFERENCES departments(department_id)
    );
  `);

  // 5. Faculty Table
  await db.exec(`
    CREATE TABLE faculty (
      faculty_id TEXT PRIMARY KEY,
      user_id INTEGER DEFAULT NULL UNIQUE,
      employee_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      department_id TEXT NOT NULL,
      designation TEXT NOT NULL,
      qualification TEXT NOT NULL,
      specialization TEXT DEFAULT NULL,
      experience_years INTEGER DEFAULT 0,
      joining_date TEXT DEFAULT NULL,
      salary_band TEXT DEFAULT 'Academic Level 10',
      status TEXT DEFAULT 'Active',
      FOREIGN KEY (user_id) REFERENCES users(user_id),
      FOREIGN KEY (department_id) REFERENCES departments(department_id)
    );
  `);

  // 6. Subjects Table
  await db.exec(`
    CREATE TABLE subjects (
      subject_id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      course_id TEXT NOT NULL,
      department_id TEXT NOT NULL,
      semester INTEGER NOT NULL,
      credits INTEGER NOT NULL,
      subject_type TEXT DEFAULT 'Theory + Lab',
      faculty_id TEXT DEFAULT NULL,
      faculty_name TEXT DEFAULT NULL,
      weekly_hours INTEGER DEFAULT 4,
      status TEXT DEFAULT 'Active',
      FOREIGN KEY (course_id) REFERENCES courses(course_id),
      FOREIGN KEY (department_id) REFERENCES departments(department_id),
      FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id)
    );
  `);

  // 7. Students Table
  await db.exec(`
    CREATE TABLE students (
      student_id TEXT PRIMARY KEY,
      user_id INTEGER DEFAULT NULL UNIQUE,
      roll_no TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      gender TEXT NOT NULL,
      dob TEXT DEFAULT NULL,
      department_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      semester INTEGER NOT NULL,
      section TEXT DEFAULT 'A',
      batch TEXT NOT NULL,
      cgpa REAL DEFAULT 0.00,
      attendance_pct REAL DEFAULT 100.00,
      fee_status TEXT DEFAULT 'Pending',
      status TEXT DEFAULT 'Active',
      guardian_name TEXT DEFAULT NULL,
      guardian_phone TEXT DEFAULT NULL,
      address TEXT DEFAULT NULL,
      enrollment_date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(user_id),
      FOREIGN KEY (department_id) REFERENCES departments(department_id),
      FOREIGN KEY (course_id) REFERENCES courses(course_id)
    );
  `);

  // 8. Examinations Table
  await db.exec(`
    CREATE TABLE examinations (
      exam_id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      course_id TEXT NOT NULL,
      department_id TEXT NOT NULL,
      semester INTEGER NOT NULL,
      exam_type TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      max_marks INTEGER NOT NULL DEFAULT 100,
      passing_marks INTEGER NOT NULL DEFAULT 40,
      venue TEXT NOT NULL,
      status TEXT DEFAULT 'Scheduled',
      FOREIGN KEY (course_id) REFERENCES courses(course_id),
      FOREIGN KEY (department_id) REFERENCES departments(department_id)
    );
  `);

  // 9. Results Table
  await db.exec(`
    CREATE TABLE results (
      result_id TEXT PRIMARY KEY,
      exam_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      internal_marks REAL NOT NULL DEFAULT 0.00,
      external_marks REAL NOT NULL DEFAULT 0.00,
      total_marks REAL NOT NULL DEFAULT 0.00,
      max_marks INTEGER NOT NULL DEFAULT 100,
      grade TEXT NOT NULL,
      sgpa REAL NOT NULL,
      cgpa REAL NOT NULL,
      result_status TEXT NOT NULL DEFAULT 'Pass',
      FOREIGN KEY (exam_id) REFERENCES examinations(exam_id),
      FOREIGN KEY (student_id) REFERENCES students(student_id),
      FOREIGN KEY (subject_id) REFERENCES subjects(subject_id)
    );
  `);

  // 10. Fee Records Table
  await db.exec(`
    CREATE TABLE fee_records (
      fee_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      department_id TEXT NOT NULL,
      semester INTEGER NOT NULL,
      fee_category TEXT NOT NULL,
      total_amount REAL NOT NULL,
      paid_amount REAL NOT NULL DEFAULT 0.00,
      due_date TEXT NOT NULL,
      payment_date TEXT DEFAULT '—',
      payment_mode TEXT DEFAULT 'Pending',
      transaction_ref TEXT DEFAULT '—',
      status TEXT NOT NULL DEFAULT 'Pending',
      FOREIGN KEY (student_id) REFERENCES students(student_id),
      FOREIGN KEY (department_id) REFERENCES departments(department_id)
    );
  `);

  // 11. Library Books Table
  await db.exec(`
    CREATE TABLE library_books (
      book_id TEXT PRIMARY KEY,
      isbn TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      category TEXT NOT NULL,
      department_id TEXT DEFAULT NULL,
      rack_location TEXT NOT NULL,
      total_copies INTEGER NOT NULL DEFAULT 1,
      available_copies INTEGER NOT NULL DEFAULT 1,
      status TEXT DEFAULT 'Available',
      FOREIGN KEY (department_id) REFERENCES departments(department_id)
    );
  `);

  // 12. Notices Table
  await db.exec(`
    CREATE TABLE notices (
      notice_id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT DEFAULT 'Medium',
      target_audience TEXT NOT NULL,
      published_by TEXT NOT NULL,
      publish_date TEXT NOT NULL,
      expiry_date TEXT DEFAULT NULL,
      is_pinned BOOLEAN DEFAULT 0,
      content TEXT NOT NULL
    );
  `);

  // 13. Attendance Table
  await db.exec(`
    CREATE TABLE attendance (
      attendance_id TEXT PRIMARY KEY,
      session_date TEXT NOT NULL,
      department_id TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Present',
      remarks TEXT DEFAULT NULL,
      FOREIGN KEY (department_id) REFERENCES departments(department_id),
      FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
      FOREIGN KEY (student_id) REFERENCES students(student_id)
    );
  `);

  // 14. Analytical View
  await db.exec(`
    CREATE VIEW vw_department_kpi_summary AS
    SELECT
        d.department_id,
        d.code AS department_code,
        d.name AS department_name,
        d.hod_name,
        COUNT(DISTINCT s.student_id) AS enrolled_students,
        COUNT(DISTINCT f.faculty_id) AS active_faculty,
        ROUND(AVG(s.cgpa), 2) AS avg_department_cgpa,
        ROUND(AVG(s.attendance_pct), 2) AS avg_department_attendance
    FROM departments d
    LEFT JOIN students s ON d.department_id = s.department_id
    LEFT JOIN faculty f ON d.department_id = f.department_id
    GROUP BY d.department_id, d.code, d.name, d.hod_name;
  `);

  // --- INSERT SEED DATA ---
  await db.run(`INSERT INTO roles (role_id, role_name, description) VALUES (1, 'Super Admin', 'Full institutional ERP & database administration access');`);
  await db.run(`INSERT INTO roles (role_id, role_name, description) VALUES (2, 'College Admin', 'Department, course, and financial administration access');`);
  await db.run(`INSERT INTO roles (role_id, role_name, description) VALUES (3, 'Faculty', 'Attendance marking, syllabus management, and grade publishing');`);
  await db.run(`INSERT INTO roles (role_id, role_name, description) VALUES (4, 'Student', 'Academic transcript, attendance, library, and fee portal access');`);

  await db.run(`INSERT INTO users (user_id, role_id, full_name, email, password_hash, phone, avatar_initials) VALUES (1, 1, 'Soham Ghosh', 'admin@smartcampus.edu.in', '$2b$10$EpRnTzVlqHNP0.fUbXUwSOyuiXe/QLSUG6xNekdHgTGmrpHEfIoxm', '+91 98301 45210', 'SG');`);
  await db.run(`INSERT INTO users (user_id, role_id, full_name, email, password_hash, phone, avatar_initials) VALUES (2, 3, 'Prof. Sourav Dasgupta', 'faculty@smartcampus.edu.in', '$2b$10$EpRnTzVlqHNP0.fUbXUwSOyuiXe/QLSUG6xNekdHgTGmrpHEfIoxm', '+91 98305 44120', 'SD');`);
  await db.run(`INSERT INTO users (user_id, role_id, full_name, email, password_hash, phone, avatar_initials) VALUES (3, 4, 'Soham Ghosh', 'soham.ghosh.aiml23@smartcampus.edu.in', '$2b$10$EpRnTzVlqHNP0.fUbXUwSOyuiXe/QLSUG6xNekdHgTGmrpHEfIoxm', '+91 98301 45210', 'SG');`);

  await db.run(`INSERT INTO departments (department_id, code, name, hod_name, hod_email, building, established_year, budget_allocated, status, description) VALUES ('DEPT-CSE-AIML', 'CSE-AIML', 'Computer Science & Engineering (AI & ML)', 'Dr. Anirban Chatterjee', 'hod.aiml@smartcampus.edu.in', 'Turing Academic Block A, Floor 3', 2019, 8500000.00, 'Active', 'Focuses on Deep Learning, Computer Vision, and AI Systems.');`);
  await db.run(`INSERT INTO departments (department_id, code, name, hod_name, hod_email, building, established_year, budget_allocated, status, description) VALUES ('DEPT-CSE-CORE', 'CSE', 'Computer Science & Engineering', 'Dr. Subhajit Sen', 'hod.cse@smartcampus.edu.in', 'Turing Academic Block A, Floor 1', 2010, 11200000.00, 'Active', 'Core software engineering, distributed databases, and cloud architecture.');`);
  await db.run(`INSERT INTO departments (department_id, code, name, hod_name, hod_email, building, established_year, budget_allocated, status, description) VALUES ('DEPT-ECE', 'ECE', 'Electronics & Communication Engineering', 'Dr. Nandini Mukherjee', 'hod.ece@smartcampus.edu.in', 'Faraday Block B, Floor 2', 2012, 7800000.00, 'Active', 'VLSI design, embedded IoT architectures, and robotics.');`);

  await db.run(`INSERT INTO courses (course_id, code, name, department_id, duration_years, total_semesters, total_credits, annual_fee, intake_capacity, coordinator, status) VALUES ('CRS-BTECH-AIML', 'B.Tech-AIML', 'B.Tech in CSE (Artificial Intelligence & Machine Learning)', 'DEPT-CSE-AIML', 4, 8, 168, 145000.00, 120, 'Dr. Anirban Chatterjee', 'Active');`);
  await db.run(`INSERT INTO courses (course_id, code, name, department_id, duration_years, total_semesters, total_credits, annual_fee, intake_capacity, coordinator, status) VALUES ('CRS-BTECH-CSE', 'B.Tech-CSE', 'B.Tech in Computer Science & Engineering', 'DEPT-CSE-CORE', 4, 8, 164, 140000.00, 180, 'Dr. Subhajit Sen', 'Active');`);

  await db.run(`INSERT INTO faculty (faculty_id, user_id, employee_id, name, email, phone, department_id, designation, qualification, specialization, experience_years, joining_date, salary_band, status) VALUES ('FAC-1001', NULL, 'EMP-BWU-101', 'Dr. Anirban Chatterjee', 'anirban.chatterjee@smartcampus.edu.in', '+91 98301 99001', 'DEPT-CSE-AIML', 'Professor & HOD', 'Ph.D. in AI (IIT Kharagpur)', 'Deep Learning', 14, '2019-06-15', 'Academic Level 14', 'Active');`);
  await db.run(`INSERT INTO faculty (faculty_id, user_id, employee_id, name, email, phone, department_id, designation, qualification, specialization, experience_years, joining_date, salary_band, status) VALUES ('FAC-1002', 2, 'EMP-BWU-108', 'Prof. Sourav Dasgupta', 'sourav.dasgupta@smartcampus.edu.in', '+91 98305 44120', 'DEPT-CSE-AIML', 'Associate Professor', 'M.Tech in CSE (Jadavpur University)', 'Relational DBMS & SQL', 9, '2020-01-10', 'Academic Level 12', 'Active');`);

  await db.run(`INSERT INTO subjects (subject_id, code, name, course_id, department_id, semester, credits, subject_type, faculty_id, faculty_name, weekly_hours, status) VALUES ('SUB-CS501', 'PCC-CS501', 'Database Management Systems', 'CRS-BTECH-AIML', 'DEPT-CSE-AIML', 5, 4, 'Theory + Lab', 'FAC-1002', 'Prof. Sourav Dasgupta', 5, 'Active');`);
  await db.run(`INSERT INTO subjects (subject_id, code, name, course_id, department_id, semester, credits, subject_type, faculty_id, faculty_name, weekly_hours, status) VALUES ('SUB-CS502', 'PCC-AIML502', 'Deep Learning & Neural Networks', 'CRS-BTECH-AIML', 'DEPT-CSE-AIML', 5, 4, 'Theory + Lab', 'FAC-1001', 'Dr. Anirban Chatterjee', 5, 'Active');`);

  await db.run(`INSERT INTO students (student_id, user_id, roll_no, name, email, phone, gender, dob, department_id, course_id, semester, section, batch, cgpa, attendance_pct, fee_status, status, guardian_name, enrollment_date) VALUES ('STU-2023-022', 3, 'BWU/BTA/23/022', 'Soham Ghosh', 'soham.ghosh.aiml23@smartcampus.edu.in', '+91 98301 45210', 'Male', '2005-04-14', 'DEPT-CSE-AIML', 'CRS-BTECH-AIML', 5, 'A', '2023-2027', 8.90, 92.40, 'Paid', 'Active', 'Subrata Ghosh', '2023-08-01');`);
  await db.run(`INSERT INTO students (student_id, user_id, roll_no, name, email, phone, gender, dob, department_id, course_id, semester, section, batch, cgpa, attendance_pct, fee_status, status, guardian_name, enrollment_date) VALUES ('STU-2023-032', NULL, 'BWU/BTA/23/032', 'Laboni Ghosh', 'laboni.ghosh.aiml23@smartcampus.edu.in', '+91 98304 77812', 'Female', '2005-07-21', 'DEPT-CSE-AIML', 'CRS-BTECH-AIML', 5, 'A', '2023-2027', 8.85, 91.00, 'Paid', 'Active', 'Pradip Ghosh', '2023-08-01');`);
  await db.run(`INSERT INTO students (student_id, user_id, roll_no, name, email, phone, gender, dob, department_id, course_id, semester, section, batch, cgpa, attendance_pct, fee_status, status, guardian_name, enrollment_date) VALUES ('STU-2023-021', NULL, 'BWU/BTA/23/021', 'Nirnoy Garai', 'nirnoy.garai.aiml23@smartcampus.edu.in', '+91 98742 63910', 'Male', '2005-02-09', 'DEPT-CSE-AIML', 'CRS-BTECH-AIML', 5, 'A', '2023-2027', 8.72, 88.50, 'Paid', 'Active', 'Asim Garai', '2023-08-01');`);

  await db.run(`INSERT INTO examinations (exam_id, code, title, course_id, department_id, semester, exam_type, start_date, end_date, max_marks, passing_marks, venue, status) VALUES ('EXM-2026-MID5', 'ODD-MID-2026', 'Odd Semester Mid-Term Assessment', 'CRS-BTECH-AIML', 'DEPT-CSE-AIML', 5, 'Mid-Term Theory', '2026-11-12', '2026-11-18', 100, 40, 'Turing Examination Hall 301', 'Scheduled');`);

  await db.run(`INSERT INTO results (result_id, exam_id, student_id, subject_id, internal_marks, external_marks, total_marks, max_marks, grade, sgpa, cgpa, result_status) VALUES ('RES-101', 'EXM-2026-MID5', 'STU-2023-022', 'SUB-CS501', 29.00, 65.00, 94.00, 100, 'O', 8.95, 8.90, 'Pass');`);

  await db.run(`INSERT INTO fee_records (fee_id, student_id, department_id, semester, fee_category, total_amount, paid_amount, due_date, payment_date, payment_mode, transaction_ref, status) VALUES ('FEE-INV-2026-901', 'STU-2023-022', 'DEPT-CSE-AIML', 5, 'Semester 5 Tuition + AI Lab Fee', 72500.00, 72500.00, '2026-08-30', '2026-08-14', 'UPI / NetBanking', 'TXN-BWU-8891204', 'Paid');`);
  await db.run(`INSERT INTO fee_records (fee_id, student_id, department_id, semester, fee_category, total_amount, paid_amount, due_date, payment_date, payment_mode, transaction_ref, status) VALUES ('FEE-INV-2026-902', 'STU-2023-032', 'DEPT-CSE-AIML', 5, 'Semester 5 Tuition + AI Lab Fee', 72500.00, 72500.00, '2026-08-30', '2026-08-16', 'Debit Card', 'TXN-BWU-8891512', 'Paid');`);

  await db.run(`INSERT INTO library_books (book_id, isbn, title, author, category, department_id, rack_location, total_copies, available_copies, status) VALUES ('LIB-BK-101', '978-0078022159', 'Database System Concepts (7th Edition)', 'Abraham Silberschatz', 'Database Systems', 'DEPT-CSE-AIML', 'Rack A-12, Shelf 2', 18, 11, 'Available');`);

  await db.run(`INSERT INTO notices (notice_id, title, category, priority, target_audience, published_by, publish_date, expiry_date, is_pinned, content) VALUES ('NTC-2026-01', 'Semester 5 DBMS Project Live Demonstration Schedule', 'Examination', 'High', 'CSE (AI & ML) - Semester 5', 'Prof. Sourav Dasgupta', '2026-10-29', '2026-11-26', 1, 'All Semester 5 B.Tech students must present their working Smart DBMS Project architecture.');`);

  await db.run(`INSERT INTO attendance (attendance_id, session_date, department_id, subject_id, student_id, status, remarks) VALUES ('ATT-001', '2026-10-30', 'DEPT-CSE-AIML', 'SUB-CS501', 'STU-2023-022', 'Present', 'On time');`);

  console.log('\n🎉 SUCCESS! SQLite database created and seeded successfully inside database.sqlite!');
}

setupDatabase().catch(err => {
  console.error('❌ Setup Error:', err);
});