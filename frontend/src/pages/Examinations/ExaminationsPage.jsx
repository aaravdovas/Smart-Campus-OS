import React, { useState } from 'react';
import { FileSpreadsheet, Plus, Calendar, MapPin, Award, Trash2 } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';

export default function ExaminationsPage() {
  const { examinations, courses, addExamination, deleteExamination } = useCampusData();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [targetExam, setTargetExam] = useState(null);

  const [formData, setFormData] = useState({
    code: 'ODD-MID-2026',
    title: 'Odd Semester Mid-Term Theory Assessment',
    courseId: 'CRS-BTECH-AIML',
    departmentId: 'DEPT-CSE-AIML',
    semester: 5,
    examType: 'Mid-Term Theory',
    startDate: '2026-11-12',
    endDate: '2026-11-18',
    maxMarks: 100,
    passingMarks: 40,
    venue: 'Turing Examination Hall 301',
    status: 'Scheduled',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addExamination(formData);
    showToast(`Scheduled examination ${formData.title}`, 'success');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Examination & Schedule Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Configure mid-term assessments, practical vivas, exam halls, and grading criteria.
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
          Schedule Examination
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {examinations.map((exm) => (
          <div key={exm.id} className="erp-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <Badge variant="purple">{exm.code}</Badge>
                <Badge dot>{exm.status}</Badge>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{exm.title}</h3>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" /> {exm.startDate} to {exm.endDate}
              </p>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500" /> {exm.venue}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Passing: {exm.passingMarks}/{exm.maxMarks}</span>
              <button
                onClick={() => { setTargetExam(exm); setIsDeleteOpen(true); }}
                className="p-1 rounded text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Schedule Examination">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="erp-label">Examination Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="erp-input"
              placeholder="Odd Semester End-Term Examination"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Exam Code</label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="erp-input font-mono uppercase"
              />
            </div>
            <div>
              <label className="erp-label">Exam Type</label>
              <select
                value={formData.examType}
                onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                className="erp-input"
              >
                <option value="Mid-Term Theory">Mid-Term Theory</option>
                <option value="End-Term Final">End-Term Final</option>
                <option value="Practical & Viva">Practical & Viva</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="erp-input"
              />
            </div>
            <div>
              <label className="erp-label">End Date</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="erp-input"
              />
            </div>
          </div>
          <div>
            <label className="erp-label">Examination Venue</label>
            <input
              type="text"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              className="erp-input"
              placeholder="Turing Hall 301"
            />
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Schedule Exam</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteExamination(targetExam.id);
          showToast('Removed examination schedule', 'success');
        }}
        title="Cancel Examination"
        message="Are you sure you want to cancel this examination schedule?"
      />
    </div>
  );
}