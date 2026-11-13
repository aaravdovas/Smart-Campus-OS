import React, { useState } from 'react';
import { CalendarCheck, Plus, CheckCircle2, XCircle, Clock, Filter } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import EmptyState from '../../components/common/EmptyState';

export default function AttendancePage() {
  const { attendance, subjects, students, markAttendanceStatus, addAttendanceRecord, markBatchAttendance } = useCampusData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    subjectId: 'SUB-CS501',
    subjectCode: 'PCC-CS501',
    subjectName: 'Database Management Systems',
    studentId: 'STU-2023-022',
    rollNo: 'BWU/BTA/23/022',
    studentName: 'Soham Ghosh',
    status: 'Present',
    remarks: 'Regular lecture attendance',
  });

  const filteredAttendance = attendance.filter((att) => {
    const matches =
      att.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      att.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      att.subjectName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSub = selectedSubject === 'ALL' || att.subjectId === selectedSubject;
    return matches && matchesSub;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addAttendanceRecord(formData);
    showToast(`Logged attendance for ${formData.studentName}`, 'success');
    setIsModalOpen(false);
  };

  const handleStatusToggle = (id, currentStatus) => {
    const nextStatus = currentStatus === 'Present' ? 'Absent' : currentStatus === 'Absent' ? 'Late' : 'Present';
    markAttendanceStatus(id, nextStatus);
    showToast(`Updated status to ${nextStatus}`, 'info');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Smart Attendance Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Session-wise roster management, percentage tracking, and threshold warning alerts (&lt;75%).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => { markBatchAttendance('Present'); showToast('Marked all roster records Present', 'success'); }}
          >
            Mark All Present
          </Button>
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => setIsModalOpen(true)}
          >
            Log Attendance
          </Button>
        </div>
      </div>

      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        placeholder="Search by student name, roll number, or subject..."
        totalCount={filteredAttendance.length}
      >
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="erp-input py-2 text-xs w-auto cursor-pointer"
        >
          <option value="ALL">All Subjects</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>{sub.code} - {sub.name}</option>
          ))}
        </select>
      </SearchFilterBar>

      {filteredAttendance.length === 0 ? (
        <EmptyState title="No attendance logs found" description="No records match your filter criteria." />
      ) : (
        <div className="erp-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Date & Session</th>
                <th className="py-3.5 px-4">Student & Roll No</th>
                <th className="py-3.5 px-4">Subject</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Remarks</th>
                <th className="py-3.5 px-4 text-right">Toggle Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filteredAttendance.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {item.date}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{item.studentName}</p>
                    <p className="text-[11px] font-mono text-indigo-600">{item.rollNo}</p>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                    {item.subjectName}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge dot>{item.status}</Badge>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 truncate max-w-xs">
                    {item.remarks || '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusToggle(item.id, item.status)}
                    >
                      Cycle Status
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Attendance Record">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="erp-label">Select Student</label>
            <select
              value={formData.studentId}
              onChange={(e) => {
                const s = students.find((st) => st.id === e.target.value);
                if (s) {
                  setFormData({ ...formData, studentId: s.id, rollNo: s.rollNo, studentName: s.name });
                }
              }}
              className="erp-input"
            >
              {students.map((stu) => (
                <option key={stu.id} value={stu.id}>{stu.name} ({stu.rollNo})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="erp-label">Select Subject</label>
            <select
              value={formData.subjectId}
              onChange={(e) => {
                const sub = subjects.find((sb) => sb.id === e.target.value);
                if (sub) {
                  setFormData({ ...formData, subjectId: sub.id, subjectCode: sub.code, subjectName: sub.name });
                }
              }}
              className="erp-input"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>{sub.name} ({sub.code})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="erp-input"
              />
            </div>
            <div>
              <label className="erp-label">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="erp-input"
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
                <option value="Excused">Excused</option>
              </select>
            </div>
          </div>

          <div>
            <label className="erp-label">Remarks</label>
            <input
              type="text"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              className="erp-input"
              placeholder="e.g. Lab completed on time"
            />
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Attendance</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
