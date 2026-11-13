import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Shield, Save, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '+91 98301 45210',
    location: user?.location || 'Kolkata, West Bengal, India',
    designation: user?.designation || '',
    department: user?.department || '',
    bio: user?.bio || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile(formData);
    showToast('Profile information saved successfully', 'success');
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          User Account Profile
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal details, designations, and contact preferences.
        </p>
      </div>

      {/* Identity Card */}
      <div className="erp-card p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-500 text-white font-extrabold flex items-center justify-center text-2xl shadow-lg shadow-indigo-500/20 shrink-0">
          {user?.avatarInitials || 'SG'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user?.name}</h2>
            <Badge variant="purple">{user?.role}</Badge>
          </div>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">{user?.designation}</p>
          <p className="text-xs text-slate-500 mt-1">{user?.department}</p>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSubmit} className="erp-card p-6 sm:p-8 space-y-5">
        <h3 className="text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
          Personal & Contact Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="erp-label">Full Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="erp-input"
            />
          </div>
          <div>
            <label className="erp-label">Campus Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="erp-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="erp-label">Contact Phone</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="erp-input"
            />
          </div>
          <div>
            <label className="erp-label">Location / City</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="erp-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="erp-label">Academic Designation</label>
            <input
              type="text"
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              className="erp-input"
            />
          </div>
          <div>
            <label className="erp-label">Allocated Department</label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="erp-input"
            />
          </div>
        </div>

        <div>
          <label className="erp-label">Professional Bio</label>
          <textarea
            rows={3}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="erp-input"
          />
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button type="submit" variant="primary" icon={Save}>
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
}