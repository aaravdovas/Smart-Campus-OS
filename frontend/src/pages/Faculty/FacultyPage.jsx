import React, { useState } from 'react';
import { Users, Plus, Edit3, Trash2, Mail, Phone, Award } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import EmptyState from '../../components/common/EmptyState';

export default function FacultyPage() {
  const { faculty, departments, addFaculty, updateFaculty, deleteFaculty } = useCampusData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [targetFaculty, setTargetFaculty] = useState(null);
  const [editingFaculty, setEditingFaculty] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    departmentId: 'DEPT-CSE-AIML',
    designation: 'Assistant Professor',
    qualification: 'M.Tech',
    specialization: 'Artificial Intelligence',
    experienceYears: 5,
    salaryBand: 'Academic Level 10',
  });

  const filteredFaculty = faculty.filter((f) => {
    const matches =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.designation.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || f.departmentId === selectedDept;
    return matches && matchesDept;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingFaculty) {
      updateFaculty(editingFaculty.id, formData);
      showToast(`Updated profile for ${formData.name}`, 'success');
      setEditingFaculty(null);
    } else {
      addFaculty(formData);
      showToast(`Onboarded faculty member ${formData.name}`, 'success');
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      departmentId: 'DEPT-CSE-AIML',
      designation: 'Assistant Professor',
      qualification: 'M.Tech',
      specialization: 'Artificial Intelligence',
      experienceYears: 5,
      salaryBand: 'Academic Level 10',
    });
    setEditingFaculty(null);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Faculty & Professor Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage professorial assignments, designations, qualifications, and department allocations.
          </p>
        </div>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => { resetForm(); setIsModalOpen(true); }}
        >
          Onboard Faculty Member
        </Button>
      </div>

      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        placeholder="Search faculty by name, email, or designation..."
        totalCount={filteredFaculty.length}
      >
        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="erp-input py-2 text-xs w-auto cursor-pointer"
        >
          <option value="ALL">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.code}</option>
          ))}
        </select>
      </SearchFilterBar>

      {filteredFaculty.length === 0 ? (
        <EmptyState title="No faculty members found" description="Try adjusting your search criteria." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFaculty.map((fac) => (
            <div key={fac.id} className="erp-card p-6 flex flex-col justify-between group hover:border-indigo-500/50 transition-all">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-bold flex items-center justify-center text-sm shadow-md shrink-0">
                    {fac.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { setEditingFaculty(fac); setFormData({ ...fac }); setIsModalOpen(true); }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setTargetFaculty(fac); setIsDeleteOpen(true); }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">{fac.name}</h3>
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">{fac.designation}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-1">🎓 {fac.qualification}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">🔬 {fac.specialization}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>{fac.departmentId}</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{fac.experienceYears} yrs exp</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingFaculty ? 'Edit Faculty Record' : 'Onboard Faculty Member'}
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
                placeholder="Dr. Subhajit Sen"
              />
            </div>
            <div>
              <label className="erp-label">Designation</label>
              <input
                type="text"
                required
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className="erp-input"
                placeholder="Professor & HOD"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="erp-input"
                placeholder="professor@smartcampus.edu.in"
              />
            </div>
            <div>
              <label className="erp-label">Phone</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="erp-input"
                placeholder="+91 98301 00000"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <label className="erp-label">Experience (Years)</label>
              <input
                type="number"
                value={formData.experienceYears}
                onChange={(e) => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                className="erp-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editingFaculty ? 'Save Changes' : 'Confirm Onboarding'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteFaculty(targetFaculty.id);
          showToast(`Removed faculty ${targetFaculty.name}`, 'success');
        }}
        title="Remove Faculty Member"
        message={`Are you sure you want to remove ${targetFaculty?.name}?`}
      />
    </div>
  );
}