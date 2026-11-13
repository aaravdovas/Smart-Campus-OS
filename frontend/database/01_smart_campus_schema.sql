-- ============================================================================
-- SMART CAMPUS OS — MYSQL 8.4 LTS RELATIONAL DATABASE SCHEMA (3NF / BCNF)
-- Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ============================================================================

DROP DATABASE IF EXISTS smart_campus_os;
CREATE DATABASE smart_campus_os
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smart_campus_os;

-- ----------------------------------------------------------------------------
-- 1. ROLES TABLE (Role-Based Access Control)
-- ----------------------------------------------------------------------------
CREATE TABLE roles (
    role_id INT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. USERS TABLE (Authentication & Portal Accounts)
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(25) DEFAULT NULL,
    avatar_initials VARCHAR(5) DEFAULT 'SC',
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role
        FOREIGN KEY (role_id) REFERENCES roles(role_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. DEPARTMENTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE departments (
    department_id VARCHAR(30) PRIMARY KEY,
    code VARCHAR(25) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL UNIQUE,
    hod_name VARCHAR(120) NOT NULL,
    hod_email VARCHAR(150) DEFAULT NULL,
    building VARCHAR(150) NOT NULL,
    established_year YEAR NOT NULL,
    budget_allocated DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. COURSES TABLE (Degree Programs)
-- ----------------------------------------------------------------------------
CREATE TABLE courses (
    course_id VARCHAR(30) PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(160) NOT NULL,
    department_id VARCHAR(30) NOT NULL,
    duration_years TINYINT UNSIGNED NOT NULL,
    total_semesters TINYINT UNSIGNED NOT NULL,
    total_credits SMALLINT UNSIGNED NOT NULL,
    annual_fee DECIMAL(10, 2) NOT NULL,
    intake_capacity SMALLINT UNSIGNED NOT NULL DEFAULT 60,
    coordinator VARCHAR(120) DEFAULT NULL,
    status ENUM('Active', 'Archived') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_courses_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. FACULTY TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE faculty (
    faculty_id VARCHAR(30) PRIMARY KEY,
    user_id INT NULL UNIQUE,
    employee_id VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(25) NOT NULL,
    department_id VARCHAR(30) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    qualification VARCHAR(180) NOT NULL,
    specialization VARCHAR(180) DEFAULT NULL,
    experience_years TINYINT UNSIGNED DEFAULT 0,
    joining_date DATE DEFAULT NULL,
    salary_band VARCHAR(60) DEFAULT 'Academic Level 10',
    status ENUM('Active', 'On Leave', 'Resigned') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_faculty_user
        FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_faculty_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. SUBJECTS TABLE (Curriculum Syllabus)
-- ----------------------------------------------------------------------------
CREATE TABLE subjects (
    subject_id VARCHAR(30) PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    course_id VARCHAR(30) NOT NULL,
    department_id VARCHAR(30) NOT NULL,
    semester TINYINT UNSIGNED NOT NULL,
    credits TINYINT UNSIGNED NOT NULL,
    subject_type ENUM('Theory', 'Theory + Lab', 'Practical Lab') DEFAULT 'Theory + Lab',
    faculty_id VARCHAR(30) NULL,
    faculty_name VARCHAR(120) DEFAULT NULL,
    weekly_hours TINYINT UNSIGNED DEFAULT 4,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    CONSTRAINT fk_subjects_course
        FOREIGN KEY (course_id) REFERENCES courses(course_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_subjects_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_subjects_faculty
        FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. STUDENTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE students (
    student_id VARCHAR(30) PRIMARY KEY,
    user_id INT NULL UNIQUE,
    roll_no VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(25) NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    dob DATE DEFAULT NULL,
    department_id VARCHAR(30) NOT NULL,
    course_id VARCHAR(30) NOT NULL,
    semester TINYINT UNSIGNED NOT NULL,
    section VARCHAR(10) DEFAULT 'A',
    batch VARCHAR(20) NOT NULL,
    cgpa DECIMAL(4, 2) DEFAULT 0.00,
    attendance_pct DECIMAL(5, 2) DEFAULT 100.00,
    fee_status ENUM('Paid', 'Partial', 'Pending') DEFAULT 'Pending',
    status ENUM('Active', 'Suspended', 'Graduated', 'Dropped') DEFAULT 'Active',
    guardian_name VARCHAR(120) DEFAULT NULL,
    guardian_phone VARCHAR(25) DEFAULT NULL,
    address VARCHAR(255) DEFAULT NULL,
    enrollment_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_students_user
        FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_students_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_students_course
        FOREIGN KEY (course_id) REFERENCES courses(course_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. ENROLLMENTS TABLE (Many-to-Many Junction: Students <-> Subjects)
-- ----------------------------------------------------------------------------
CREATE TABLE enrollments (
    enrollment_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(30) NOT NULL,
    subject_id VARCHAR(30) NOT NULL,
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026-2027',
    semester TINYINT UNSIGNED NOT NULL,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_student_subject_year (student_id, subject_id, academic_year),
    CONSTRAINT fk_enrollments_student
        FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_enrollments_subject
        FOREIGN KEY (subject_id) REFERENCES subjects(subject_id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. ATTENDANCE TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE attendance (
    attendance_id VARCHAR(30) PRIMARY KEY,
    session_date DATE NOT NULL,
    department_id VARCHAR(30) NOT NULL,
    subject_id VARCHAR(30) NOT NULL,
    student_id VARCHAR(30) NOT NULL,
    status ENUM('Present', 'Absent', 'Late', 'Excused') NOT NULL DEFAULT 'Present',
    remarks VARCHAR(255) DEFAULT NULL,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_attendance_lookup (subject_id, session_date, student_id),
    CONSTRAINT fk_attendance_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_attendance_subject
        FOREIGN KEY (subject_id) REFERENCES subjects(subject_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_attendance_student
        FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 10. EXAMINATIONS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE examinations (
    exam_id VARCHAR(30) PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    course_id VARCHAR(30) NOT NULL,
    department_id VARCHAR(30) NOT NULL,
    semester TINYINT UNSIGNED NOT NULL,
    exam_type ENUM('Mid-Term Theory', 'End-Term Final', 'Practical & Viva') NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    max_marks SMALLINT UNSIGNED NOT NULL DEFAULT 100,
    passing_marks SMALLINT UNSIGNED NOT NULL DEFAULT 40,
    venue VARCHAR(150) NOT NULL,
    status ENUM('Scheduled', 'Ongoing', 'Completed') DEFAULT 'Scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_exams_course
        FOREIGN KEY (course_id) REFERENCES courses(course_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_exams_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 11. RESULTS TABLE (Marksheets & Grade Ledger)
-- ----------------------------------------------------------------------------
CREATE TABLE results (
    result_id VARCHAR(30) PRIMARY KEY,
    exam_id VARCHAR(30) NOT NULL,
    student_id VARCHAR(30) NOT NULL,
    subject_id VARCHAR(30) NOT NULL,
    internal_marks DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    external_marks DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    total_marks DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    max_marks SMALLINT UNSIGNED NOT NULL DEFAULT 100,
    grade ENUM('O', 'E', 'A', 'B', 'C', 'D', 'F') NOT NULL,
    sgpa DECIMAL(4, 2) NOT NULL,
    cgpa DECIMAL(4, 2) NOT NULL,
    result_status ENUM('Pass', 'Fail') NOT NULL DEFAULT 'Pass',
    published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_results_exam
        FOREIGN KEY (exam_id) REFERENCES examinations(exam_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_results_student
        FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_results_subject
        FOREIGN KEY (subject_id) REFERENCES subjects(subject_id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 12. FEE RECORDS TABLE (Student Invoices)
-- ----------------------------------------------------------------------------
CREATE TABLE fee_records (
    fee_id VARCHAR(30) PRIMARY KEY,
    student_id VARCHAR(30) NOT NULL,
    department_id VARCHAR(30) NOT NULL,
    semester TINYINT UNSIGNED NOT NULL,
    fee_category VARCHAR(150) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    paid_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    due_date DATE NOT NULL,
    payment_date DATE NULL DEFAULT NULL,
    payment_mode VARCHAR(50) DEFAULT 'Pending',
    transaction_ref VARCHAR(60) DEFAULT NULL,
    status ENUM('Paid', 'Partial', 'Pending') NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fees_student
        FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_fees_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 13. PAYMENTS TABLE (Individual Payment Transactions)
-- ----------------------------------------------------------------------------
CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    fee_id VARCHAR(30) NOT NULL,
    student_id VARCHAR(30) NOT NULL,
    amount_paid DECIMAL(10, 2) NOT NULL,
    payment_mode VARCHAR(50) NOT NULL,
    transaction_ref VARCHAR(60) NOT NULL UNIQUE,
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_fee
        FOREIGN KEY (fee_id) REFERENCES fee_records(fee_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_payments_student
        FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 14. LIBRARY BOOKS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE library_books (
    book_id VARCHAR(30) PRIMARY KEY,
    isbn VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(180) NOT NULL,
    category VARCHAR(80) NOT NULL,
    department_id VARCHAR(30) NULL,
    rack_location VARCHAR(80) NOT NULL,
    total_copies SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    available_copies SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    status ENUM('Available', 'All Issued') DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_books_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 15. BOOK ISSUES TABLE (Circulation Ledger)
-- ----------------------------------------------------------------------------
CREATE TABLE book_issues (
    issue_id INT AUTO_INCREMENT PRIMARY KEY,
    book_id VARCHAR(30) NOT NULL,
    student_id VARCHAR(30) NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE NULL DEFAULT NULL,
    issue_status ENUM('Issued', 'Returned', 'Overdue') DEFAULT 'Issued',
    CONSTRAINT fk_issues_book
        FOREIGN KEY (book_id) REFERENCES library_books(book_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_issues_student
        FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 16. NOTICES TABLE (Campus Bulletin Board)
-- ----------------------------------------------------------------------------
CREATE TABLE notices (
    notice_id VARCHAR(30) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(60) NOT NULL,
    priority ENUM('Low', 'Medium', 'High', 'Urgent') DEFAULT 'Medium',
    target_audience VARCHAR(150) NOT NULL,
    published_by VARCHAR(120) NOT NULL,
    publish_date DATE NOT NULL,
    expiry_date DATE DEFAULT NULL,
    is_pinned BOOLEAN DEFAULT FALSE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 17. ANALYTICAL SQL VIEW FOR DBMS DEFENSE (Department Summary View)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_department_kpi_summary AS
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