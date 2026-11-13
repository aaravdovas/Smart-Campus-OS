import React, { useState } from 'react';
import { BellRing, Plus, Pin, Trash2, Calendar, Tag, User } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import EmptyState from '../../components/common/EmptyState';

export default function NoticesPage() {
  const { notices, addNotice, toggleNoticePin, deleteNotice } = useCampusData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Examination',
    priority: 'High',
    targetAudience: 'All Engineering Students',
    publishedBy: 'Academic Cell',
    publishDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    isPinned: false,
    content: '',
  });

  const filteredNotices = notices.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = selectedPriority === 'ALL' || n.priority === selectedPriority;
    return matchesSearch && matchesPriority;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addNotice(formData);
    showToast(`Published notice "${formData.title}"`, 'success');
    setIsModalOpen(false);
    setFormData({
      title: '',
      category: 'Examination',
      priority: 'High',
      targetAudience: 'All Engineering Students',
      publishedBy: 'Academic Cell',
      publishDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      isPinned: false,
      content: '',
    });
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Campus Announcements & Bulletin Board
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Publish examination dates, department circulars, and institutional notifications.
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>
          Create Announcement
        </Button>
      </div>

      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        placeholder="Search notices by title or content keywords..."
        totalCount={filteredNotices.length}
      >
        <select
          value={selectedPriority}
          onChange={(e) => setSelectedPriority(e.target.value)}
          className="erp-input py-2 text-xs w-auto cursor-pointer"
        >
          <option value="ALL">All Priorities</option>
          <option value="Urgent">Urgent</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </SearchFilterBar>

      {filteredNotices.length === 0 ? (
        <EmptyState title="No notices found" description="No campus announcements match your criteria." />
      ) : (
        <div className="space-y-4">
          {filteredNotices.map((n) => (
            <div
              key={n.id}
              className={`erp-card p-6 border-l-4 transition-all ${
                n.isPinned
                  ? 'border-l-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/20'
                  : 'border-l-slate-300 dark:border-l-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={n.priority === 'Urgent' || n.priority === 'High' ? 'danger' : 'info'}>
                    {n.priority} Priority
                  </Badge>
                  <Badge variant="purple">{n.category}</Badge>
                  <span className="text-xs font-semibold text-slate-500">Target: {n.targetAudience}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      toggleNoticePin(n.id);
                      showToast(n.isPinned ? 'Notice unpinned' : 'Notice pinned to top', 'info');
                    }}
                    className={`p-1.5 rounded-lg transition-colors ${
                      n.isPinned
                        ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-950'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                    title={n.isPinned ? 'Unpin' : 'Pin notice'}
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      deleteNotice(n.id);
                      showToast('Deleted announcement', 'success');
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                    title="Delete notice"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{n.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {n.content}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> Published by {n.publishedBy}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Date: {n.publishDate}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Notice Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Publish Campus Announcement">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="erp-label">Notice Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="erp-input"
              placeholder="e.g. Schedule for DBMS Semester 5 Lab Demonstration"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="erp-input"
              >
                <option value="Examination">Examination</option>
                <option value="Academic Event">Academic Event</option>
                <option value="Finance & Accounts">Finance & Accounts</option>
                <option value="Library">Library</option>
                <option value="General Admin">General Admin</option>
              </select>
            </div>
            <div>
              <label className="erp-label">Priority Level</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="erp-input"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="erp-label">Target Audience</label>
            <input
              type="text"
              required
              value={formData.targetAudience}
              onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
              className="erp-input"
              placeholder="e.g. B.Tech CSE (AI & ML) Semester 5"
            />
          </div>

          <div>
            <label className="erp-label">Announcement Content</label>
            <textarea
              rows={4}
              required
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="erp-input"
              placeholder="Full details of the announcement..."
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="pinNotice"
              checked={formData.isPinned}
              onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <label htmlFor="pinNotice" className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              Pin to top of campus notice board
            </label>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Publish Announcement</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}