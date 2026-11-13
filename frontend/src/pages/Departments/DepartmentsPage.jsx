import React, { useState } from 'react';
import { Building2, Plus, Users, GraduationCap, DollarSign, Edit3, Trash2 } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';

export default function DepartmentsPage() {
  const { departments, addDepartment, updateDepartment, deleteDepartment } = useCampusData();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [targetDept, setTargetDept] = useState(null);
  const [editingDept, setEditingDept] = useState(null);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    hodName: '',
    hodEmail: '',
    building: '',
    establishedYear: 2020,
    budgetAllocated: 5000000,
    description: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingDept) {
      updateDepartment(editingDept.id, formData);
      showToast(`Updated department ${formData.name}`, 'success');
      setEditingDept(null);
    } else {
      addDepartment(formData);
      showToast(`Created department ${formData.name}`, 'success');
    }
    setIsModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      hodName: '',
      hodEmail: '',
      building: '',
      establishedYear: 2020,
      budgetAllocated: 5000000,
      description: '',
    });
    setEditingDept(null);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Academic Department Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Configure institutional departments, HOD assignments, and budget allocations.
          </p>
        </div>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => { resetForm(); setIsModalOpen(true); }}
        >
          Create Department
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {departments.map((dept) => (
          <div key={dept.id} className="erp-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center justify-center text-sm shadow-sm border border-indigo-100 dark:border-indigo-900">
                    {dept.code}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{dept.name}</h3>
                    <p className="text-xs text-slate-500">{dept.building}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => { setEditingDept(dept); setFormData({ ...dept }); setIsModalOpen(true); }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setTargetDept(dept); setIsDeleteOpen(true); }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                {dept.description}
              </p>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Head of Department:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{dept.hodName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Enrolled Students:</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{dept.totalStudents || 420} Scholars</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Allocated Budget:</span>
                  <span className="font-bold text-emerald-600">₹{(dept.budgetAllocated / 100000).toFixed(1)} Lakhs</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>Established {dept.establishedYear}</span>
              <Badge dot>{dept.status}</Badge>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDept ? 'Edit Department' : 'Establish New Department'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Department Code</label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="erp-input font-mono uppercase"
                placeholder="AI-DS"
              />
            </div>
            <div>
              <label className="erp-label">Department Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="erp-input"
                placeholder="Artificial Intelligence & Data Science"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Head of Department (HOD)</label>
              <input
                type="text"
                required
                value={formData.hodName}
                onChange={(e) => setFormData({ ...formData, hodName: e.target.value })}
                className="erp-input"
                placeholder="Dr. Anirban Chatterjee"
              />
            </div>
            <div>
              <label className="erp-label">Building / Location</label>
              <input
                type="text"
                required
                value={formData.building}
                onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                className="erp-input"
                placeholder="Turing Block A, Floor 3"
              />
            </div>
          </div>

          <div>
            <label className="erp-label">Department Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="erp-input"
              placeholder="Brief summary of research areas and academic focus..."
            />
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editingDept ? 'Save Changes' : 'Establish Department'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => {
          deleteDepartment(targetDept.id);
          showToast(`Deleted department ${targetDept.name}`, 'success');
        }}
        title="Confirm Department Deletion"
        message={`Are you sure you want to remove ${targetDept?.name}?`}
      />
    </div>
  );
}