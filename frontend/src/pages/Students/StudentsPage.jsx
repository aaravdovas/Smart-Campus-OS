import React, { useState } from 'react';
import { GraduationCap, Plus, Search, Filter, Trash2, Edit3, Eye, Phone, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

export default function StudentsPage() {
  const { students, departments, courses, addStudent, updateStudent, deleteStudent } = useCampusData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedFeeStatus, setSelectedFeeStatus] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);

  const [formData, setFormData] = useState({
    rollNo: 'BWU/BTA/23/',
    name: '',
    email: '',
    phone: '',
    gender: 'Male',
    departmentId: 'DEPT-CSE-AIML',
    courseId: 'CRS-BTECH-AIML',
    semester: 5,
    section: 'A',
    batch: '2023-2027',
    cgpa: 8.5,
    feeStatus: 'Paid',
    guardianName: '',
  });

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || s.departmentId === selectedDept;
    const matchesFee = selectedFeeStatus === 'ALL' || s.feeStatus === selectedFeeStatus;
    return matchesSearch && matchesDept && matchesFee;
  });

  const totalPages = Math.ceil(filteredStudents.length / pageSize) || 1;
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingStudent) {
      updateStudent(editingStudent.id, formData);
      showToast(`Updated student profile for ${formData.name}`, 'success');
      setEditingStudent(null);
    } else {
      addStudent(formData);
      showToast(`Enrolled student ${formData.name} successfully`, 'success');
    }
    setIsAddModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      rollNo: 'BWU/BTA/23/',
      name: '',
      email: '',
      phone: '',
      gender: 'Male',
      departmentId: 'DEPT-CSE-AIML',
      courseId: 'CRS-BTECH-AIML',
      semester: 5,
      section: 'A',
      batch: '2023-2027',
      cgpa: 8.5,
      feeStatus: 'Paid',
      guardianName: '',
    });
    setEditingStudent(null);
  };

  const openEditModal = (stu) => {
    setEditingStudent(stu);
    setFormData({ ...stu });
    setIsAddModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Student Lifecycle Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage student enrollments, academic roll numbers, semesters, and fee statuses.
          </p>
        </div>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => {
            resetForm();
            setIsAddModalOpen(true);
          }}
        >
          Enroll New Student
        </Button>
      </div>

      {/* Search and Filters */}
      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={(v) => { setSearchTerm(v); setCurrentPage(1); }}
        placeholder="Search by student name, roll number, or email..."
        totalCount={filteredStudents.length}
      >
        <select
          value={selectedDept}
          onChange={(e) => { setSelectedDept(e.target.value); setCurrentPage(1); }}
          className="erp-input py-2 text-xs w-auto cursor-pointer"
        >
          <option value="ALL">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.code}</option>
          ))}
        </select>

        <select
          value={selectedFeeStatus}
          onChange={(e) => { setSelectedFeeStatus(e.target.value); setCurrentPage(1); }}
          className="erp-input py-2 text-xs w-auto cursor-pointer"
        >
          <option value="ALL">All Fee Status</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Pending">Pending</option>
        </select>
      </SearchFilterBar>

      {/* Students Table */}
      {paginatedStudents.length === 0 ? (
        <EmptyState
          title="No students found"
          description="No student records match your current search or filter criteria."
          actionLabel="Clear Filters"
          onAction={() => { setSearchTerm(''); setSelectedDept('ALL'); setSelectedFeeStatus('ALL'); }}
        />
      ) : (
        <div className="erp-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Student & Roll No</th>
                  <th className="py-3.5 px-4">Department & Course</th>
                  <th className="py-3.5 px-4">Sem / Section</th>
                  <th className="py-3.5 px-4">CGPA</th>
                  <th className="py-3.5 px-4">Attendance</th>
                  <th className="py-3.5 px-4">Fee Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {paginatedStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-xs shrink-0 border border-indigo-200 dark:border-indigo-800">
                          {stu.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{stu.name}</p>
                          <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono font-semibold">{stu.rollNo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{stu.departmentId}</p>
                      <p className="text-[11px] text-slate-400">{stu.batch}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold">Sem {stu.semester}</span> (Sec {stu.section})
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {stu.cgpa}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`font-bold ${stu.attendancePct >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {stu.attendancePct}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge dot>{stu.feeStatus}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(stu)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-colors"
                          title="Edit Student"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => { setStudentToDelete(stu); setIsDeleteModalOpen(true); }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors"
                          title="Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredStudents.length}
            pageSize={pageSize}
          />
        </div>
      )}

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingStudent ? 'Edit Student Profile' : 'Register New Student'}
        subtitle="Fill in student bio, roll number, and department assignment"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Full Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="erp-input"
                placeholder="e.g. Soham Ghosh"
              />
            </div>
            <div>
              <label className="erp-label">University Roll Number</label>
              <input
                type="text"
                required
                value={formData.rollNo}
                onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                className="erp-input font-mono"
                placeholder="BWU/BTA/23/022"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Campus Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="erp-input"
                placeholder="soham.ghosh@smartcampus.edu.in"
              />
            </div>
            <div>
              <label className="erp-label">Phone Number</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="erp-input"
                placeholder="+91 98301 45210"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="erp-label">Department</label>
              <select
                value={formData.departmentId}
                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                className="erp-input"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="erp-label">Semester</label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                className="erp-input"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="erp-label">Fee Status</label>
              <select
                value={formData.feeStatus}
                onChange={(e) => setFormData({ ...formData, feeStatus: e.target.value })}
                className="erp-input"
              >
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">
              {editingStudent ? 'Save Changes' : 'Confirm Enrollment'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => {
          deleteStudent(studentToDelete.id);
          showToast(`Removed student ${studentToDelete.name}`, 'success');
        }}
        title="Confirm Student Deletion"
        message={`Are you sure you want to remove ${studentToDelete?.name} (${studentToDelete?.rollNo})? This will delete all associated local records.`}
      />
    </div>
  );
}