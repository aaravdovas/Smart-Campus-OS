import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_DEPARTMENTS,
  INITIAL_COURSES,
  INITIAL_SUBJECTS,
  INITIAL_STUDENTS,
  INITIAL_FACULTY,
  INITIAL_ATTENDANCE,
  INITIAL_EXAMINATIONS,
  INITIAL_RESULTS,
  INITIAL_FEES,
  INITIAL_BOOKS,
  INITIAL_NOTICES,
  DASHBOARD_CHART_DATA,
  RECENT_ACTIVITIES,
} from '../data/initialData';

const CampusDataContext = createContext(null);

const STORAGE_KEYS = {
  DEPARTMENTS: 'scos_departments_v1',
  COURSES: 'scos_courses_v1',
  SUBJECTS: 'scos_subjects_v1',
  STUDENTS: 'scos_students_v1',
  FACULTY: 'scos_faculty_v1',
  ATTENDANCE: 'scos_attendance_v1',
  EXAMS: 'scos_exams_v1',
  RESULTS: 'scos_results_v1',
  FEES: 'scos_fees_v1',
  BOOKS: 'scos_books_v1',
  NOTICES: 'scos_notices_v1',
  ACTIVITIES: 'scos_activities_v1',
  SETTINGS: 'scos_settings_v1',
};

const DEFAULT_SETTINGS = {
  institutionName: 'Smart Campus OS — Institute of Engineering & Management',
  academicYear: '2026-2027 (Odd Semester)',
  minimumAttendancePct: 75,
  passingMarksPct: 40,
  enableEmailAlerts: true,
  enableSmsAlerts: false,
  enableFeeReminders: true,
  autoArchiveExpiredNotices: true,
  compactTables: false,
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return fallback;
  }
}

export function CampusDataProvider({ children }) {
  const [departments, setDepartments] = useState(() =>
    loadFromStorage(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS)
  );
  const [courses, setCourses] = useState(() =>
    loadFromStorage(STORAGE_KEYS.COURSES, INITIAL_COURSES)
  );
  const [subjects, setSubjects] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SUBJECTS, INITIAL_SUBJECTS)
  );
  const [students, setStudents] = useState(() =>
    loadFromStorage(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS)
  );
  const [faculty, setFaculty] = useState(() =>
    loadFromStorage(STORAGE_KEYS.FACULTY, INITIAL_FACULTY)
  );
  const [attendance, setAttendance] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE)
  );
  const [examinations, setExaminations] = useState(() =>
    loadFromStorage(STORAGE_KEYS.EXAMS, INITIAL_EXAMINATIONS)
  );
  const [results, setResults] = useState(() =>
    loadFromStorage(STORAGE_KEYS.RESULTS, INITIAL_RESULTS)
  );
  const [fees, setFees] = useState(() =>
    loadFromStorage(STORAGE_KEYS.FEES, INITIAL_FEES)
  );
  const [books, setBooks] = useState(() =>
    loadFromStorage(STORAGE_KEYS.BOOKS, INITIAL_BOOKS)
  );
  const [notices, setNotices] = useState(() =>
    loadFromStorage(STORAGE_KEYS.NOTICES, INITIAL_NOTICES)
  );
  const [activities, setActivities] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVITIES, RECENT_ACTIVITIES)
  );
  const [settings, setSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FACULTY, JSON.stringify(faculty));
  }, [faculty]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(examinations));
  }, [examinations]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(results));
  }, [results]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(fees));
  }, [fees]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTICES, JSON.stringify(notices));
  }, [notices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  const logActivity = (action, detail, type = 'system') => {
    const newEntry = {
      id: `ACT-${Date.now()}`,
      action,
      detail,
      timestamp: 'Just now',
      type,
    };
    setActivities((prev) => [newEntry, ...prev.slice(0, 14)]);
  };

  // ---------------- STUDENT CRUD ----------------
  const addStudent = (studentData) => {
    const newStudent = {
      ...studentData,
      id: `STU-${Date.now().toString().slice(-6)}`,
      enrollmentDate: studentData.enrollmentDate || new Date().toISOString().split('T')[0],
    };
    setStudents((prev) => [newStudent, ...prev]);
    logActivity('New Student Enrolled', `${newStudent.name} (${newStudent.rollNo}) added`, 'student');
    return newStudent;
  };

  const updateStudent = (id, updatedFields) => {
    setStudents((prev) =>
      prev.map((stu) => (stu.id === id ? { ...stu, ...updatedFields } : stu))
    );
    logActivity('Student Record Updated', `Updated profile for ID ${id}`, 'student');
  };

  const deleteStudent = (id) => {
    const target = students.find((s) => s.id === id);
    setStudents((prev) => prev.filter((stu) => stu.id !== id));
    if (target) {
      logActivity('Student Record Removed', `${target.name} (${target.rollNo}) deleted`, 'student');
    }
  };

  // ---------------- FACULTY CRUD ----------------
  const addFaculty = (facultyData) => {
    const newMember = {
      ...facultyData,
      id: `FAC-${Date.now().toString().slice(-5)}`,
    };
    setFaculty((prev) => [newMember, ...prev]);
    logActivity('Faculty Onboarded', `${newMember.name} joined ${newMember.departmentId}`, 'faculty');
    return newMember;
  };

  const updateFaculty = (id, updatedFields) => {
    setFaculty((prev) =>
      prev.map((fac) => (fac.id === id ? { ...fac, ...updatedFields } : fac))
    );
    logActivity('Faculty Profile Updated', `Updated record for ${updatedFields.name || id}`, 'faculty');
  };

  const deleteFaculty = (id) => {
    const target = faculty.find((f) => f.id === id);
    setFaculty((prev) => prev.filter((fac) => fac.id !== id));
    if (target) {
      logActivity('Faculty Record Removed', `${target.name} removed from directory`, 'faculty');
    }
  };

  // ---------------- DEPARTMENT CRUD ----------------
  const addDepartment = (deptData) => {
    const newDept = {
      ...deptData,
      id: `DEPT-${deptData.code.toUpperCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-3)}`,
    };
    setDepartments((prev) => [newDept, ...prev]);
    logActivity('Department Created', `${newDept.name} (${newDept.code}) established`, 'department');
    return newDept;
  };

  const updateDepartment = (id, updatedFields) => {
    setDepartments((prev) =>
      prev.map((dept) => (dept.id === id ? { ...dept, ...updatedFields } : dept))
    );
    logActivity('Department Updated', `${updatedFields.name || id} modified`, 'department');
  };

  const deleteDepartment = (id) => {
    setDepartments((prev) => prev.filter((dept) => dept.id !== id));
    logActivity('Department Deleted', `Department ${id} removed`, 'department');
  };

  // ---------------- COURSE & SUBJECT CRUD ----------------
  const addCourse = (courseData) => {
    const newCourse = {
      ...courseData,
      id: `CRS-${Date.now().toString().slice(-5)}`,
    };
    setCourses((prev) => [newCourse, ...prev]);
    logActivity('Course Added', `${newCourse.code}: ${newCourse.name}`, 'course');
    return newCourse;
  };

  const updateCourse = (id, updatedFields) => {
    setCourses((prev) =>
      prev.map((crs) => (crs.id === id ? { ...crs, ...updatedFields } : crs))
    );
    logActivity('Course Updated', `Updated program ${updatedFields.code || id}`, 'course');
  };

  const deleteCourse = (id) => {
    setCourses((prev) => prev.filter((crs) => crs.id !== id));
    logActivity('Course Deleted', `Removed course ${id}`, 'course');
  };

  const addSubject = (subjectData) => {
    const newSub = {
      ...subjectData,
      id: `SUB-${Date.now().toString().slice(-5)}`,
    };
    setSubjects((prev) => [newSub, ...prev]);
    logActivity('Subject Added', `${newSub.code} - ${newSub.name}`, 'course');
    return newSub;
  };

  const updateSubject = (id, updatedFields) => {
    setSubjects((prev) =>
      prev.map((sub) => (sub.id === id ? { ...sub, ...updatedFields } : sub))
    );
    logActivity('Subject Updated', `${updatedFields.code || id} curriculum updated`, 'course');
  };

  const deleteSubject = (id) => {
    setSubjects((prev) => prev.filter((sub) => sub.id !== id));
  };

  // ---------------- ATTENDANCE OPERATIONS ----------------
  const markAttendanceStatus = (attendanceId, newStatus, remarks = '') => {
    setAttendance((prev) =>
      prev.map((item) =>
        item.id === attendanceId
          ? { ...item, status: newStatus, remarks: remarks || item.remarks }
          : item
      )
    );
  };

  const addAttendanceRecord = (record) => {
    const newRec = {
      ...record,
      id: `ATT-${Date.now().toString().slice(-6)}`,
    };
    setAttendance((prev) => [newRec, ...prev]);
    logActivity('Attendance Logged', `${record.studentName} marked ${record.status}`, 'attendance');
  };

  const markBatchAttendance = (statusValue) => {
    setAttendance((prev) => prev.map((rec) => ({ ...rec, status: statusValue })));
    logActivity('Batch Attendance Updated', `All current roster records marked ${statusValue}`, 'attendance');
  };

  // ---------------- EXAMINATIONS & RESULTS ----------------
  const addExamination = (examData) => {
    const newExam = {
      ...examData,
      id: `EXM-${Date.now().toString().slice(-5)}`,
    };
    setExaminations((prev) => [newExam, ...prev]);
    logActivity('Examination Scheduled', `${newExam.title} (${newExam.startDate})`, 'exam');
  };

  const updateExamination = (id, updatedFields) => {
    setExaminations((prev) =>
      prev.map((exm) => (exm.id === id ? { ...exm, ...updatedFields } : exm))
    );
  };

  const deleteExamination = (id) => {
    setExaminations((prev) => prev.filter((exm) => exm.id !== id));
  };

  const addResult = (resultData) => {
    const total = Number(resultData.internalMarks) + Number(resultData.externalMarks);
    const grade =
      total >= 90
        ? 'O'
        : total >= 80
        ? 'E'
        : total >= 70
        ? 'A'
        : total >= 60
        ? 'B'
        : total >= 50
        ? 'C'
        : total >= 40
        ? 'D'
        : 'F';
    const status = total >= 40 ? 'Pass' : 'Fail';
    const newRes = {
      ...resultData,
      id: `RES-${Date.now().toString().slice(-5)}`,
      totalMarks: total,
      maxMarks: 100,
      grade,
      status,
    };
    setResults((prev) => [newRes, ...prev]);
    logActivity('Result Published', `${newRes.studentName} scored ${total}/100 (${grade})`, 'exam');
  };

  const updateResult = (id, updatedFields) => {
    setResults((prev) =>
      prev.map((res) => {
        if (res.id !== id) return res;
        const merged = { ...res, ...updatedFields };
        const total = Number(merged.internalMarks) + Number(merged.externalMarks);
        const grade =
          total >= 90
            ? 'O'
            : total >= 80
            ? 'E'
            : total >= 70
            ? 'A'
            : total >= 60
            ? 'B'
            : total >= 50
            ? 'C'
            : total >= 40
            ? 'D'
            : 'F';
        return {
          ...merged,
          totalMarks: total,
          grade,
          status: total >= 40 ? 'Pass' : 'Fail',
        };
      })
    );
  };

  const deleteResult = (id) => {
    setResults((prev) => prev.filter((r) => r.id !== id));
  };

  // ---------------- FEES & PAYMENTS ----------------
  const recordFeePayment = (feeId, paymentAmount, paymentMode = 'UPI / NetBanking') => {
    setFees((prev) =>
      prev.map((fee) => {
        if (fee.id !== feeId) return fee;
        const updatedPaid = Math.min(fee.totalAmount, Number(fee.paidAmount) + Number(paymentAmount));
        const newStatus =
          updatedPaid >= fee.totalAmount ? 'Paid' : updatedPaid > 0 ? 'Partial' : 'Pending';
        return {
          ...fee,
          paidAmount: updatedPaid,
          paymentDate: new Date().toISOString().split('T')[0],
          paymentMode,
          transactionRef: `TXN-BWU-${Math.floor(1000000 + Math.random() * 9000000)}`,
          status: newStatus,
        };
      })
    );
    logActivity('Fee Payment Recorded', `Invoice ${feeId} payment of ₹${paymentAmount} processed`, 'finance');
  };

  const addFeeRecord = (feeData) => {
    const newFee = {
      ...feeData,
      id: `FEE-INV-${Date.now().toString().slice(-5)}`,
    };
    setFees((prev) => [newFee, ...prev]);
    logActivity('Fee Invoice Generated', `Generated ₹${newFee.totalAmount} invoice for ${newFee.studentName}`, 'finance');
  };

  // ---------------- LIBRARY MANAGEMENT ----------------
  const addBook = (bookData) => {
    const newBook = {
      ...bookData,
      id: `LIB-BK-${Date.now().toString().slice(-4)}`,
      status: Number(bookData.availableCopies) > 0 ? 'Available' : 'All Issued',
    };
    setBooks((prev) => [newBook, ...prev]);
    logActivity('Library Catalogue Updated', `Added "${newBook.title}" (${newBook.totalCopies} copies)`, 'library');
  };

  const issueBook = (bookId, borrowerLabel, dueDate) => {
    setBooks((prev) =>
      prev.map((bk) => {
        if (bk.id !== bookId || bk.availableCopies <= 0) return bk;
        const nextAvail = bk.availableCopies - 1;
        return {
          ...bk,
          availableCopies: nextAvail,
          issuedTo: borrowerLabel,
          dueDate,
          status: nextAvail > 0 ? 'Available' : 'All Issued',
        };
      })
    );
    logActivity('Library Book Issued', `Book ${bookId} issued to ${borrowerLabel}`, 'library');
  };

  const returnBook = (bookId) => {
    setBooks((prev) =>
      prev.map((bk) => {
        if (bk.id !== bookId) return bk;
        const nextAvail = Math.min(bk.totalCopies, bk.availableCopies + 1);
        return {
          ...bk,
          availableCopies: nextAvail,
          issuedTo: nextAvail === bk.totalCopies ? '—' : bk.issuedTo,
          dueDate: nextAvail === bk.totalCopies ? '—' : bk.dueDate,
          status: 'Available',
        };
      })
    );
    logActivity('Library Book Returned', `Book ${bookId} checked back into rack`, 'library');
  };

  // ---------------- NOTICES & ANNOUNCEMENTS ----------------
  const addNotice = (noticeData) => {
    const newNotice = {
      ...noticeData,
      id: `NTC-${Date.now().toString().slice(-5)}`,
      publishDate: noticeData.publishDate || new Date().toISOString().split('T')[0],
    };
    setNotices((prev) => [newNotice, ...prev]);
    logActivity('Campus Notice Published', newNotice.title, 'notice');
  };

  const toggleNoticePin = (noticeId) => {
    setNotices((prev) =>
      prev.map((n) => (n.id === noticeId ? { ...n, isPinned: !n.isPinned } : n))
    );
  };

  const deleteNotice = (noticeId) => {
    setNotices((prev) => prev.filter((n) => n.id !== noticeId));
  };

  // ---------------- SETTINGS & RESET ----------------
  const updateSystemSettings = (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    logActivity('System Configuration Saved', 'Updated institutional preferences', 'system');
  };

  const resetAllDemoData = () => {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    setDepartments(INITIAL_DEPARTMENTS);
    setCourses(INITIAL_COURSES);
    setSubjects(INITIAL_SUBJECTS);
    setStudents(INITIAL_STUDENTS);
    setFaculty(INITIAL_FACULTY);
    setAttendance(INITIAL_ATTENDANCE);
    setExaminations(INITIAL_EXAMINATIONS);
    setResults(INITIAL_RESULTS);
    setFees(INITIAL_FEES);
    setBooks(INITIAL_BOOKS);
    setNotices(INITIAL_NOTICES);
    setActivities(RECENT_ACTIVITIES);
    setSettings(DEFAULT_SETTINGS);
  };

  return (
    <CampusDataContext.Provider
      value={{
        departments,
        courses,
        subjects,
        students,
        faculty,
        attendance,
        examinations,
        results,
        fees,
        books,
        notices,
        activities,
        settings,
        chartData: DASHBOARD_CHART_DATA,
        addStudent,
        updateStudent,
        deleteStudent,
        addFaculty,
        updateFaculty,
        deleteFaculty,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        addCourse,
        updateCourse,
        deleteCourse,
        addSubject,
        updateSubject,
        deleteSubject,
        markAttendanceStatus,
        addAttendanceRecord,
        markBatchAttendance,
        addExamination,
        updateExamination,
        deleteExamination,
        addResult,
        updateResult,
        deleteResult,
        recordFeePayment,
        addFeeRecord,
        addBook,
        issueBook,
        returnBook,
        addNotice,
        toggleNoticePin,
        deleteNotice,
        updateSystemSettings,
        resetAllDemoData,
      }}
    >
      {children}
    </CampusDataContext.Provider>
  );
}

export function useCampusData() {
  const context = useContext(CampusDataContext);
  if (!context) {
    throw new Error('useCampusData must be used within a CampusDataProvider');
  }
  return context;
}