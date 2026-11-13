import React, { useState } from 'react';
import { BookOpen, Plus, Layers, Award } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import SearchFilterBar from '../../components/common/SearchFilterBar';

export default function CoursesPage() {
  const { courses, subjects, addCourse, addSubject } = useCampusData();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('courses');
  const [searchTerm, setSearchTerm] = useState('');
  const [isCourseModal, setIsCourseModal] = useState(false);
  const [isSubjectModal, setIsSubjectModal] = useState(false);

  const [courseForm, setCourseForm] = useState({
    code: '',
    name: '',
    departmentId: 'DEPT-CSE-AIML',
    durationYears: 4,
    totalSemesters: 8,
    totalCredits: 168,
    annualFee: 145000,
  });

  const [subjectForm, setSubjectForm] = useState({
    code: '',
    name: '',
    departmentId: 'DEPT-CSE-AIML',
    semester: 5,
    credits: 4,
    type: 'Theory + Lab',
    facultyName: 'Prof. Sourav Dasgupta',
  });

  const handleCourseSubmit = (e) => {
    e.preventDefault();
    addCourse(courseForm);
    showToast(`Added degree course ${courseForm.name}`, 'success');
    setIsCourseModal(false);
  };

  const handleSubjectSubmit = (e) => {
    e.preventDefault();
    addSubject(subjectForm);
    showToast(`Added subject ${subjectForm.name}`, 'success');
    setIsSubjectModal(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Courses & Subject Curriculum
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage degree programs, credit distributions, and semester syllabus subjects.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              if (activeTab === 'courses') setIsCourseModal(true);
              else setIsSubjectModal(true);
            }}
          >
            {activeTab === 'courses' ? 'Add Degree Course' : 'Add Syllabus Subject'}
          </Button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'courses'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
          }`}
        >
          Degree Programs ({courses.length})
        </button>
        <button
          onClick={() => setActiveTab('subjects')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'subjects'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
          }`}
        >
          Syllabus Subjects ({subjects.length})
        </button>
      </div>

      {activeTab === 'courses' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((crs) => (
            <div key={crs.id} className="erp-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="purple">{crs.code}</Badge>
                  <span className="text-xs font-bold text-emerald-600">₹{(crs.annualFee / 100000).toFixed(2)}L / yr</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{crs.name}</h3>
                <p className="text-xs text-slate-500 mt-1">Coordinator: {crs.coordinator}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <p className="font-extrabold text-indigo-600">{crs.durationYears} Yrs</p>
                  <p className="text-[10px] text-slate-400">Duration</p>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <p className="font-extrabold text-indigo-600">{crs.totalSemesters}</p>
                  <p className="text-[10px] text-slate-400">Semesters</p>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <p className="font-extrabold text-indigo-600">{crs.totalCredits}</p>
                  <p className="text-[10px] text-slate-400">Credits</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="erp-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Subject Code & Name</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Semester</th>
                <th className="py-3.5 px-4">Credits</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Assigned Faculty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {subjects.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{sub.name}</p>
                    <p className="text-[11px] font-mono text-indigo-600">{sub.code}</p>
                  </td>
                  <td className="py-3.5 px-4 font-semibold">{sub.departmentId}</td>
                  <td className="py-3.5 px-4 font-bold">Sem {sub.semester}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">{sub.credits} Credits</td>
                  <td className="py-3.5 px-4"><Badge>{sub.type}</Badge></td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{sub.facultyName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Course Modal */}
      <Modal isOpen={isCourseModal} onClose={() => setIsCourseModal(false)} title="Add Degree Course">
        <form onSubmit={handleCourseSubmit} className="space-y-4">
          <div>
            <label className="erp-label">Course Code</label>
            <input
              type="text"
              required
              value={courseForm.code}
              onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
              className="erp-input font-mono uppercase"
              placeholder="B.Tech-AIML"
            />
          </div>
          <div>
            <label className="erp-label">Course Full Name</label>
            <input
              type="text"
              required
              value={courseForm.name}
              onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
              className="erp-input"
              placeholder="B.Tech in Artificial Intelligence & Machine Learning"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Total Credits</label>
              <input
                type="number"
                value={courseForm.totalCredits}
                onChange={(e) => setCourseForm({ ...courseForm, totalCredits: Number(e.target.value) })}
                className="erp-input"
              />
            </div>
            <div>
              <label className="erp-label">Annual Fee (₹)</label>
              <input
                type="number"
                value={courseForm.annualFee}
                onChange={(e) => setCourseForm({ ...courseForm, annualFee: Number(e.target.value) })}
                className="erp-input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsCourseModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Add Course</Button>
          </div>
        </form>
      </Modal>

      {/* Subject Modal */}
      <Modal isOpen={isSubjectModal} onClose={() => setIsSubjectModal(false)} title="Add Syllabus Subject">
        <form onSubmit={handleSubjectSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Subject Code</label>
              <input
                type="text"
                required
                value={subjectForm.code}
                onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                className="erp-input font-mono uppercase"
                placeholder="PCC-CS501"
              />
            </div>
            <div>
              <label className="erp-label">Subject Name</label>
              <input
                type="text"
                required
                value={subjectForm.name}
                onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                className="erp-input"
                placeholder="Database Management Systems"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Semester</label>
              <select
                value={subjectForm.semester}
                onChange={(e) => setSubjectForm({ ...subjectForm, semester: Number(e.target.value) })}
                className="erp-input"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="erp-label">Credits</label>
              <input
                type="number"
                value={subjectForm.credits}
                onChange={(e) => setSubjectForm({ ...subjectForm, credits: Number(e.target.value) })}
                className="erp-input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsSubjectModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Add Subject</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}