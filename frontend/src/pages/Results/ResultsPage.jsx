import React, { useState } from 'react';
import { Award, Plus, FileSpreadsheet, Search } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import EmptyState from '../../components/common/EmptyState';

export default function ResultsPage() {
  const { results, students, addResult } = useCampusData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    examTitle: 'Semester 5 Mid-Term Assessment',
    studentId: 'STU-2023-022',
    rollNo: 'BWU/BTA/23/022',
    studentName: 'Soham Ghosh',
    departmentId: 'DEPT-CSE-AIML',
    semester: 5,
    subjectCode: 'PCC-CS501',
    subjectName: 'Database Management Systems',
    internalMarks: 28,
    externalMarks: 62,
    sgpa: 8.9,
    cgpa: 8.9,
  });

  const filteredResults = results.filter((r) =>
    r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.subjectName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    addResult(formData);
    showToast(`Published grade sheet for ${formData.studentName}`, 'success');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Results & SGPA/CGPA Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Publish internal and external examination scores, letter grades, and academic transcripts.
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
          Publish Student Marks
        </Button>
      </div>

      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        placeholder="Search results by student name, roll number, or subject..."
        totalCount={filteredResults.length}
      />

      {filteredResults.length === 0 ? (
        <EmptyState title="No results found" description="No academic grade records match your search." />
      ) : (
        <div className="erp-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Student & Roll No</th>
                <th className="py-3.5 px-4">Subject</th>
                <th className="py-3.5 px-4">Internal (30)</th>
                <th className="py-3.5 px-4">External (70)</th>
                <th className="py-3.5 px-4">Total (100)</th>
                <th className="py-3.5 px-4">Letter Grade</th>
                <th className="py-3.5 px-4">SGPA</th>
                <th className="py-3.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filteredResults.map((res) => (
                <tr key={res.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{res.studentName}</p>
                    <p className="text-[11px] font-mono text-indigo-600">{res.rollNo}</p>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                    {res.subjectName}
                  </td>
                  <td className="py-3.5 px-4 font-mono">{res.internalMarks}</td>
                  <td className="py-3.5 px-4 font-mono">{res.externalMarks}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">{res.totalMarks}</td>
                  <td className="py-3.5 px-4">
                    <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center justify-center text-xs border border-indigo-200 dark:border-indigo-800">
                      {res.grade}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                    {res.sgpa}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Badge dot>{res.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Publish Student Result">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="erp-label">Select Student</label>
            <select
              value={formData.studentId}
              onChange={(e) => {
                const s = students.find((st) => st.id === e.target.value);
                if (s) {
                  setFormData({ ...formData, studentId: s.id, rollNo: s.rollNo, studentName: s.name, departmentId: s.departmentId, semester: s.semester });
                }
              }}
              className="erp-input"
            >
              {students.map((stu) => (
                <option key={stu.id} value={stu.id}>{stu.name} ({stu.rollNo})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Subject Code</label>
              <input
                type="text"
                required
                value={formData.subjectCode}
                onChange={(e) => setFormData({ ...formData, subjectCode: e.target.value })}
                className="erp-input font-mono uppercase"
                placeholder="PCC-CS501"
              />
            </div>
            <div>
              <label className="erp-label">Subject Name</label>
              <input
                type="text"
                required
                value={formData.subjectName}
                onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })}
                className="erp-input"
                placeholder="Database Management Systems"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Internal Marks (Out of 30)</label>
              <input
                type="number"
                max={30}
                min={0}
                required
                value={formData.internalMarks}
                onChange={(e) => setFormData({ ...formData, internalMarks: Number(e.target.value) })}
                className="erp-input"
              />
            </div>
            <div>
              <label className="erp-label">External Marks (Out of 70)</label>
              <input
                type="number"
                max={70}
                min={0}
                required
                value={formData.externalMarks}
                onChange={(e) => setFormData({ ...formData, externalMarks: Number(e.target.value) })}
                className="erp-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Calculated SGPA</label>
              <input
                type="number"
                step="0.01"
                value={formData.sgpa}
                onChange={(e) => setFormData({ ...formData, sgpa: Number(e.target.value) })}
                className="erp-input"
              />
            </div>
            <div>
              <label className="erp-label">Overall CGPA</label>
              <input
                type="number"
                step="0.01"
                value={formData.cgpa}
                onChange={(e) => setFormData({ ...formData, cgpa: Number(e.target.value) })}
                className="erp-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Publish Grade</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}