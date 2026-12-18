import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDatabase } from '../config/db.js';
import {
  verifyToken,
  requireRoles
} from '../middlewares/auth.middleware.js';

const router = express.Router();

// ==========================================
// HEALTH CHECK
// ==========================================

router.get('/health', async (req, res) => {
  try {
    const db = await getDatabase();
    const row = await db.get(
      'SELECT sqlite_version() AS version'
    );

    res.json({
      success: true,
      status: 'ONLINE',
      database: 'SQLite (database.sqlite)',
      sqliteVersion: row?.version || '3.x',
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'DB_DISCONNECTED',
      message: error.message,
    });
  }
});

// ==========================================
// SECURE AUTHENTICATION — LOGIN
// ==========================================

router.post('/auth/login', async (req, res) => {
  try {
    const identifier =
      typeof req.body?.identifier === 'string'
        ? req.body.identifier.trim()
        : typeof req.body?.email === 'string'
          ? req.body.email.trim()
          : '';

    const password = req.body?.password;
    const selectedRole = req.body?.selectedRole;

    if (
      !identifier ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Institutional ID/Email and password are required.',
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error(
        'Authentication configuration error: JWT_SECRET is missing.'
      );

      return res.status(500).json({
        success: false,
        message:
          'Authentication service is not configured.',
      });
    }

    const db = await getDatabase();

    // Fetch verified academic profile.
    // Approved registration fields are used
    // when academic enrollment is not linked.

    const user = await db.get(
      `
      SELECT
        u.user_id,
        u.full_name,
        u.email,
        u.password_hash,
        u.phone,
        u.avatar_initials,
        u.is_active,

        r.role_name,

        s.student_id,
        s.roll_no,
        s.semester AS student_semester,
        s.phone AS student_phone,

        f.faculty_id,
        f.employee_id,
        f.designation AS faculty_designation,
        f.phone AS faculty_phone,

        sd.name AS student_department,
        fd.name AS faculty_department,

        rr.institutional_id AS registered_id,
        rr.department AS registered_department,
        rr.semester AS registered_semester,
        rr.designation AS registered_designation

      FROM users u

      JOIN roles r
        ON u.role_id = r.role_id

      LEFT JOIN students s
        ON s.user_id = u.user_id

      LEFT JOIN faculty f
        ON f.user_id = u.user_id

      LEFT JOIN departments sd
        ON sd.department_id = s.department_id

      LEFT JOIN departments fd
        ON fd.department_id = f.department_id

      LEFT JOIN registration_requests rr
        ON LOWER(rr.email) = LOWER(u.email)
        AND rr.status = 'approved'
        AND rr.requested_role = r.role_name

      WHERE
        LOWER(u.email) = LOWER(?)
        OR LOWER(s.roll_no) = LOWER(?)
        OR LOWER(f.employee_id) = LOWER(?)

      LIMIT 1
      `,
      [identifier, identifier, identifier]
    );

    const passwordValid = user
      ? await bcrypt.compare(
          password,
          user.password_hash
        )
      : false;

    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        message:
          'Invalid institutional credentials.',
      });
    }

    if (Number(user.is_active) !== 1) {
      return res.status(403).json({
        success: false,
        message:
          'Your account is not active. Contact the Registrar Office.',
      });
    }

    // Verify selected login portal
    const allowedRoles = {
      student: ['Student'],
      faculty: ['Faculty'],
      admin: ['Super Admin', 'College Admin'],
    };

    if (
      selectedRole &&
      !allowedRoles[selectedRole]?.includes(
        user.role_name
      )
    ) {
      return res.status(401).json({
        success: false,
        message:
          'Invalid institutional credentials.',
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        userId: user.user_id,
        role: user.role_name,
      },
      process.env.JWT_SECRET,
      {
        algorithm: 'HS256',
        expiresIn: '8h',
      }
    );

    await db.run(
      `
      UPDATE users
      SET last_login = CURRENT_TIMESTAMP
      WHERE user_id = ?
      `,
      [user.user_id]
    );

    // Generate avatar initials
    const initialsFromName = String(
      user.full_name || ''
    )
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';

    const academicRecordLinked = Boolean(
      user.student_id || user.faculty_id
    );

    return res.json({
      success: true,
      message: 'Login successful.',
      token,

      user: {
        id: user.user_id,
        name: user.full_name,
        fullName: user.full_name,
        email: user.email,
        role: user.role_name,

        phone:
          user.phone ||
          user.student_phone ||
          user.faculty_phone ||
          null,

        avatarInitials:
          user.avatar_initials &&
          user.avatar_initials !== 'SC'
            ? user.avatar_initials
            : initialsFromName,

        institutionalId:
          user.roll_no ||
          user.employee_id ||
          user.registered_id ||
          null,

        department:
          user.student_department ||
          user.faculty_department ||
          user.registered_department ||
          null,

        designation:
          user.faculty_designation ||
          user.registered_designation ||
          (
            user.role_name === 'Student'
              ? 'Student'
              : null
          ),

        semester:
          user.student_semester ??
          user.registered_semester ??
          null,

        academicRecordLinked,

        academicEnrollmentStatus:
          academicRecordLinked
            ? 'linked'
            : 'pending',
      },
    });

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message:
        'An authentication error occurred.',
    });
  }
});

// ==========================================
// STUDENT PORTAL — MY COURSES
// GET /api/student/me/courses
// ==========================================

router.get(
  '/student/me/courses',
  verifyToken,
  requireRoles(['Student']),
  async (req, res) => {
    try {
      const db = await getDatabase();

      // Find student using authenticated user ID.
      // No student ID is accepted from the browser.

      const student = await db.get(
        `
        SELECT
          s.student_id,
          s.roll_no,
          s.semester,
          s.section,
          s.department_id,
          s.course_id,

          c.code AS program_code,
          c.name AS program_name,

          d.name AS department_name

        FROM students s

        JOIN courses c
          ON c.course_id = s.course_id

        JOIN departments d
          ON d.department_id = s.department_id

        WHERE s.user_id = ?

        LIMIT 1
        `,
        [req.user.userId]
      );

      // No academic enrollment linked yet
      if (!student) {
        return res.json({
          success: true,
          academicRecordLinked: false,
          program: null,
          subjects: [],

          message:
            'Your account is approved. Academic enrollment has not been linked yet.',
        });
      }

      // Load only subjects belonging to
      // this student's course and semester.

      const subjects = await db.all(
        `
        SELECT
          sub.subject_id AS id,
          sub.code,
          sub.name,
          sub.semester,
          sub.credits,
          sub.subject_type AS type,
          sub.weekly_hours AS weeklyHours,

          COALESCE(
            f.name,
            sub.faculty_name
          ) AS facultyName

        FROM subjects sub

        LEFT JOIN faculty f
          ON f.faculty_id = sub.faculty_id

        WHERE sub.course_id = ?
          AND sub.department_id = ?
          AND sub.semester = ?
          AND sub.status = 'Active'

        ORDER BY sub.code
        `,
        [
          student.course_id,
          student.department_id,
          student.semester,
        ]
      );

      return res.json({
        success: true,
        academicRecordLinked: true,

        program: {
          code: student.program_code,
          name: student.program_name,
          department: student.department_name,
          semester: student.semester,
          section: student.section,
          rollNumber: student.roll_no,
        },

        subjects,
      });

    } catch (error) {
      console.error(
        'Student My Courses Error:',
        error
      );

      return res.status(500).json({
        success: false,
        message:
          'Could not load your academic courses.',
      });
    }
  }
);

// ==========================================
// FACULTY PORTAL — MY ASSIGNED COURSES
// GET /api/faculty/me/courses
// ==========================================

router.get(
  '/faculty/me/courses',
  verifyToken,
  requireRoles(['Faculty']),
  async (req, res) => {
    try {
      const db = await getDatabase();

      // Identify faculty from authenticated JWT.
      // Never trust a faculty ID supplied by the browser.

      const faculty = await db.get(
        `
        SELECT
          f.faculty_id AS facultyId,
          f.name,
          f.department_id AS departmentId,
          d.name AS departmentName
        FROM faculty f
        LEFT JOIN departments d
          ON d.department_id = f.department_id
        WHERE f.user_id = ?
        LIMIT 1
        `,
        [req.user.userId]
      );

      // The logged-in faculty account might
      // not yet have a linked academic record.

      if (!faculty) {
        return res.json({
          success: true,
          academicRecordLinked: false,
          faculty: null,
          totalSubjects: 0,
          subjects: [],
          message:
            'Faculty academic record is not linked yet.'
        });
      }

      // Load only this faculty member's subjects.

      const subjects = await db.all(
        `
        SELECT
          s.subject_id AS id,
          s.code,
          s.name,
          s.course_id AS courseId,
          c.code AS courseCode,
          c.name AS courseName,
          s.department_id AS departmentId,
          d.name AS departmentName,
          s.semester,
          s.credits,
          s.subject_type AS type,
          s.weekly_hours AS weeklyHours,
          s.status
        FROM subjects s

        JOIN courses c
          ON c.course_id = s.course_id

        LEFT JOIN departments d
          ON d.department_id = s.department_id

        WHERE s.faculty_id = ?
          AND s.status = 'Active'

        ORDER BY s.semester, s.code
        `,
        [faculty.facultyId]
      );

      return res.json({
        success: true,
        academicRecordLinked: true,
        faculty,
        totalSubjects: subjects.length,
        subjects
      });

    } catch (error) {
      console.error(
        'Faculty My Courses Error:',
        error
      );

      return res.status(500).json({
        success: false,
        message:
          'Could not load assigned courses.'
      });
    }
  }
);

// ==========================================
// PROTECTED ADMIN API ROUTES
// ==========================================

// Every route below requires valid JWT
// and verified Admin role.

router.use(
  verifyToken,
  requireRoles([
    'Super Admin',
    'College Admin'
  ])
);

// ==========================================
// DASHBOARD KPI SUMMARY
// ==========================================

router.get('/dashboard/summary', async (req, res) => {
  try {
    const db = await getDatabase();

    const studentCount = await db.get(
      'SELECT COUNT(*) AS total FROM students'
    );

    const facultyCount = await db.get(
      'SELECT COUNT(*) AS total FROM faculty'
    );

    const deptCount = await db.get(
      'SELECT COUNT(*) AS total FROM departments'
    );

    const feeSummary = await db.get(
      `
      SELECT
        COALESCE(SUM(total_amount), 0) AS totalBilled,
        COALESCE(SUM(paid_amount), 0) AS totalPaid
      FROM fee_records
      `
    );

    const deptKpis = await db.all(
      'SELECT * FROM vw_department_kpi_summary'
    );

    res.json({
      success: true,

      data: {
        totalStudents: studentCount.total,
        totalFaculty: facultyCount.total,
        totalDepartments: deptCount.total,
        totalBilledFees: Number(
          feeSummary.totalBilled
        ),
        totalCollectedFees: Number(
          feeSummary.totalPaid
        ),
        departmentKpis: deptKpis,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// STUDENTS — GET ALL STUDENTS
// ==========================================

router.get('/students', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        student_id AS id,
        roll_no AS rollNo,
        name,
        email,
        phone,
        gender,
        dob,
        department_id AS departmentId,
        course_id AS courseId,
        semester,
        section,
        batch,
        cgpa,
        attendance_pct AS attendancePct,
        fee_status AS feeStatus,
        status,
        guardian_name AS guardianName,
        enrollment_date AS enrollmentDate

      FROM students
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// STUDENTS — ADD NEW STUDENT
// ==========================================

router.post('/students', async (req, res) => {
  try {
    const s = req.body;

    const studentId =
      s.id ||
      `STU-${Date.now().toString().slice(-6)}`;

    const enrollmentDate =
      s.enrollmentDate ||
      new Date().toISOString().split('T')[0];

    const db = await getDatabase();

    await db.run(
      `
      INSERT INTO students (
        student_id,
        roll_no,
        name,
        email,
        phone,
        gender,
        department_id,
        course_id,
        semester,
        section,
        batch,
        cgpa,
        attendance_pct,
        fee_status,
        status,
        guardian_name,
        enrollment_date
      )

      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        studentId,
        s.rollNo,
        s.name,
        s.email,
        s.phone,
        s.gender || 'Male',
        s.departmentId || 'DEPT-CSE-AIML',
        s.courseId || 'CRS-BTECH-AIML',
        Number(s.semester || 5),
        s.section || 'A',
        s.batch || '2023-2027',
        Number(s.cgpa || 8.5),
        Number(s.attendancePct || 90.0),
        s.feeStatus || 'Paid',
        s.status || 'Active',
        s.guardianName || '',
        enrollmentDate,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Student enrolled in SQLite',
      id: studentId,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// STUDENTS — DELETE STUDENT
// ==========================================

router.delete('/students/:id', async (req, res) => {
  try {
    const db = await getDatabase();

    await db.run(
      'DELETE FROM students WHERE student_id = ?',
      [req.params.id]
    );

    res.json({
      success: true,
      message: 'Student deleted from SQLite',
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// FACULTY
// ==========================================

router.get('/faculty', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        faculty_id AS id,
        employee_id AS employeeId,
        name,
        email,
        phone,
        department_id AS departmentId,
        designation,
        qualification,
        specialization,
        experience_years AS experienceYears,
        salary_band AS salaryBand,
        status

      FROM faculty
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// DEPARTMENTS
// ==========================================

router.get('/departments', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        department_id AS id,
        code,
        name,
        hod_name AS hodName,
        hod_email AS hodEmail,
        building,
        established_year AS establishedYear,
        budget_allocated AS budgetAllocated,
        status,
        description

      FROM departments
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// COURSES
// ==========================================

router.get('/courses', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        course_id AS id,
        code,
        name,
        department_id AS departmentId,
        duration_years AS durationYears,
        total_semesters AS totalSemesters,
        total_credits AS totalCredits,
        annual_fee AS annualFee,
        intake_capacity AS intakeCapacity,
        coordinator,
        status

      FROM courses
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// SUBJECTS
// ==========================================

router.get('/subjects', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        subject_id AS id,
        code,
        name,
        course_id AS courseId,
        department_id AS departmentId,
        semester,
        credits,
        subject_type AS type,
        faculty_name AS facultyName,
        weekly_hours AS weeklyHours,
        status

      FROM subjects
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// ATTENDANCE
// ==========================================

router.get('/attendance', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        a.attendance_id AS id,
        a.session_date AS date,
        a.department_id AS departmentId,
        a.subject_id AS subjectId,
        sub.code AS subjectCode,
        sub.name AS subjectName,
        a.student_id AS studentId,
        s.roll_no AS rollNo,
        s.name AS studentName,
        a.status,
        a.remarks

      FROM attendance a

      JOIN students s
        ON a.student_id = s.student_id

      JOIN subjects sub
        ON a.subject_id = sub.subject_id
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// EXAMINATIONS
// ==========================================

router.get('/examinations', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        exam_id AS id,
        code,
        title,
        course_id AS courseId,
        department_id AS departmentId,
        semester,
        exam_type AS examType,
        start_date AS startDate,
        end_date AS endDate,
        max_marks AS maxMarks,
        passing_marks AS passingMarks,
        venue,
        status

      FROM examinations
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// RESULTS
// ==========================================

router.get('/results', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        r.result_id AS id,
        r.exam_id AS examId,
        e.title AS examTitle,
        r.student_id AS studentId,
        s.roll_no AS rollNo,
        s.name AS studentName,
        s.department_id AS departmentId,
        s.semester,
        sub.code AS subjectCode,
        sub.name AS subjectName,
        r.internal_marks AS internalMarks,
        r.external_marks AS externalMarks,
        r.total_marks AS totalMarks,
        r.max_marks AS maxMarks,
        r.grade,
        r.sgpa,
        r.cgpa,
        r.result_status AS status

      FROM results r

      JOIN students s
        ON r.student_id = s.student_id

      JOIN subjects sub
        ON r.subject_id = sub.subject_id

      JOIN examinations e
        ON r.exam_id = e.exam_id
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// FEES
// ==========================================

router.get('/fees', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        f.fee_id AS id,
        f.student_id AS studentId,
        s.roll_no AS rollNo,
        s.name AS studentName,
        f.department_id AS departmentId,
        f.semester,
        f.fee_category AS feeCategory,
        f.total_amount AS totalAmount,
        f.paid_amount AS paidAmount,
        f.due_date AS dueDate,
        f.payment_date AS paymentDate,
        f.payment_mode AS paymentMode,
        f.transaction_ref AS transactionRef,
        f.status

      FROM fee_records f

      JOIN students s
        ON f.student_id = s.student_id
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// LIBRARY BOOKS
// ==========================================

router.get('/books', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        book_id AS id,
        isbn,
        title,
        author,
        category,
        department_id AS departmentId,
        rack_location AS rackLocation,
        total_copies AS totalCopies,
        available_copies AS availableCopies,
        status

      FROM library_books
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// NOTICES
// ==========================================

router.get('/notices', async (req, res) => {
  try {
    const db = await getDatabase();

    const rows = await db.all(
      `
      SELECT
        notice_id AS id,
        title,
        category,
        priority,
        target_audience AS targetAudience,
        published_by AS publishedBy,
        publish_date AS publishDate,
        expiry_date AS expiryDate,
        is_pinned AS isPinned,
        content

      FROM notices
      `
    );

    res.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// EXPORT ROUTER
// ==========================================

export default router;