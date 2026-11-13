import React, { useState } from 'react';
import { Library, Plus, BookOpen, Check, ArrowDownLeft, RotateCcw } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import EmptyState from '../../components/common/EmptyState';

export default function LibraryPage() {
  const { books, students, addBook, issueBook, returnBook } = useCampusData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isIssueOpen, setIsIssueOpen] = useState(false);
  const [targetBook, setTargetBook] = useState(null);

  const [bookForm, setBookForm] = useState({
    isbn: '',
    title: '',
    author: '',
    category: 'Computer Science',
    rackLocation: 'Rack A-01, Shelf 1',
    totalCopies: 10,
    availableCopies: 10,
    issuedTo: '—',
    dueDate: '—',
  });

  const [issueForm, setIssueForm] = useState({
    borrowerLabel: 'BWU/BTA/23/022 (Soham Ghosh)',
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  const filteredBooks = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.isbn.includes(searchTerm);
    const matchesCat = selectedCategory === 'ALL' || b.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const categories = Array.from(new Set(books.map((b) => b.category)));

  const handleAddSubmit = (e) => {
    e.preventDefault();
    addBook(bookForm);
    showToast(`Added "${bookForm.title}" to library catalog`, 'success');
    setIsAddOpen(false);
  };

  const handleIssueSubmit = (e) => {
    e.preventDefault();
    if (!targetBook) return;
    issueBook(targetBook.id, issueForm.borrowerLabel, issueForm.dueDate);
    showToast(`Issued "${targetBook.title}" to ${issueForm.borrowerLabel}`, 'success');
    setIsIssueOpen(false);
  };

  const handleReturn = (book) => {
    returnBook(book.id);
    showToast(`Checked in copy of "${book.title}"`, 'success');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Central Digital & Reference Library
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Browse textbook inventory, shelf locations, and issue/return tracking.
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setIsAddOpen(true)}>
          Add New Book
        </Button>
      </div>

      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        placeholder="Search books by title, author, or ISBN..."
        totalCount={filteredBooks.length}
      >
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="erp-input py-2 text-xs w-auto cursor-pointer"
        >
          <option value="ALL">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </SearchFilterBar>

      {filteredBooks.length === 0 ? (
        <EmptyState title="No books found" description="Try a different search term or category filter." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBooks.map((bk) => (
            <div key={bk.id} className="erp-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="purple">{bk.category}</Badge>
                  <Badge dot>{bk.status}</Badge>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">{bk.title}</h3>
                <p className="text-xs text-slate-500 mt-1">By {bk.author}</p>
                <p className="text-[11px] font-mono text-slate-400 mt-2">ISBN: {bk.isbn}</p>

                <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 text-xs space-y-1">
                  <p className="text-slate-500"><span className="font-semibold text-slate-700 dark:text-slate-300">Shelf:</span> {bk.rackLocation}</p>
                  <p className="text-slate-500">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Available:</span>{' '}
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{bk.availableCopies}</span> of {bk.totalCopies} copies
                  </p>
                  {bk.issuedTo && bk.issuedTo !== '—' && (
                    <p className="text-slate-500 truncate">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Last Issued:</span> {bk.issuedTo}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                {bk.availableCopies > 0 && (
                  <Button
                    size="sm"
                    variant="outline"
                    icon={ArrowDownLeft}
                    onClick={() => { setTargetBook(bk); setIsIssueOpen(true); }}
                  >
                    Issue Book
                  </Button>
                )}
                {bk.availableCopies < bk.totalCopies && (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={RotateCcw}
                    onClick={() => handleReturn(bk)}
                  >
                    Check In Copy
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Book Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Catalog New Textbook">
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="erp-label">Book Title</label>
            <input
              type="text"
              required
              value={bookForm.title}
              onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
              className="erp-input"
              placeholder="Database System Concepts"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Author(s)</label>
              <input
                type="text"
                required
                value={bookForm.author}
                onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                className="erp-input"
                placeholder="Silberschatz, Korth, Sudarshan"
              />
            </div>
            <div>
              <label className="erp-label">ISBN Number</label>
              <input
                type="text"
                required
                value={bookForm.isbn}
                onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                className="erp-input font-mono"
                placeholder="978-0078022159"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Category</label>
              <input
                type="text"
                required
                value={bookForm.category}
                onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                className="erp-input"
                placeholder="Database Systems"
              />
            </div>
            <div>
              <label className="erp-label">Rack & Shelf Location</label>
              <input
                type="text"
                required
                value={bookForm.rackLocation}
                onChange={(e) => setBookForm({ ...bookForm, rackLocation: e.target.value })}
                className="erp-input"
                placeholder="Rack A-12, Shelf 2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Total Stock Copies</label>
              <input
                type="number"
                min="1"
                required
                value={bookForm.totalCopies}
                onChange={(e) => setBookForm({ ...bookForm, totalCopies: Number(e.target.value), availableCopies: Number(e.target.value) })}
                className="erp-input font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Add to Library</Button>
          </div>
        </form>
      </Modal>

      {/* Issue Book Modal */}
      <Modal isOpen={isIssueOpen} onClose={() => setIsIssueOpen(false)} title="Issue Textbook to Scholar">
        <form onSubmit={handleIssueSubmit} className="space-y-4">
          <p className="text-xs text-slate-500">
            Issuing a copy of <span className="font-bold text-slate-900 dark:text-white">{targetBook?.title}</span>
          </p>
          <div>
            <label className="erp-label">Select Borrower</label>
            <select
              value={issueForm.borrowerLabel}
              onChange={(e) => setIssueForm({ ...issueForm, borrowerLabel: e.target.value })}
              className="erp-input"
            >
              {students.map((s) => (
                <option key={s.id} value={`${s.rollNo} (${s.name})`}>
                  {s.name} — {s.rollNo}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="erp-label">Due Return Date</label>
            <input
              type="date"
              required
              value={issueForm.dueDate}
              onChange={(e) => setIssueForm({ ...issueForm, dueDate: e.target.value })}
              className="erp-input"
            />
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsIssueOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Confirm Issue</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}