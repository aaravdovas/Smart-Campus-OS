import React, { useState } from 'react';
import { WalletCards, Plus, CreditCard, DollarSign, ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import EmptyState from '../../components/common/EmptyState';

export default function FeesPage() {
  const { fees, students, recordFeePayment, addFeeRecord } = useCampusData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI / NetBanking');

  const [invoiceForm, setInvoiceForm] = useState({
    studentId: 'STU-2023-022',
    rollNo: 'BWU/BTA/23/022',
    studentName: 'Soham Ghosh',
    departmentId: 'DEPT-CSE-AIML',
    semester: 5,
    feeCategory: 'Semester 5 Tuition + Lab Fee',
    totalAmount: 72500,
    paidAmount: 0,
    dueDate: '2026-11-30',
    status: 'Pending',
  });

  const filteredFees = fees.filter((f) => {
    const matchesSearch =
      f.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'ALL' || f.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const totalBilled = fees.reduce((acc, f) => acc + Number(f.totalAmount || 0), 0);
  const totalCollected = fees.reduce((acc, f) => acc + Number(f.paidAmount || 0), 0);
  const totalOutstanding = Math.max(0, totalBilled - totalCollected);

  const handleOpenPayment = (fee) => {
    setActiveInvoice(fee);
    const balance = Math.max(0, Number(fee.totalAmount) - Number(fee.paidAmount));
    setPaymentAmount(balance.toString());
    setIsPayModalOpen(true);
  };

  const handleProcessPayment = (e) => {
    e.preventDefault();
    if (!activeInvoice || Number(paymentAmount) <= 0) {
      showToast('Please enter a valid payment amount', 'error');
      return;
    }
    recordFeePayment(activeInvoice.id, Number(paymentAmount), paymentMode);
    showToast(`Payment of ₹${Number(paymentAmount).toLocaleString()} processed for ${activeInvoice.studentName}`, 'success');
    setIsPayModalOpen(false);
  };

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    addFeeRecord({
      ...invoiceForm,
      paidAmount: 0,
      paymentDate: '—',
      paymentMode: 'Pending',
      transactionRef: '—',
      status: 'Pending',
    });
    showToast(`Invoice generated for ${invoiceForm.studentName}`, 'success');
    setIsNewInvoiceOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Fees & Payment Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track student fee balances, generate semester invoices, and record payments.
          </p>
        </div>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => setIsNewInvoiceOpen(true)}
        >
          Generate Invoice
        </Button>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="erp-card p-5 border-l-4 border-l-indigo-600">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Invoiced</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            ₹{totalBilled.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Across all registered semesters</p>
        </div>
        <div className="erp-card p-5 border-l-4 border-l-emerald-500">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Realized</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            ₹{totalCollected.toLocaleString()}
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
            {totalBilled > 0 ? ((totalCollected / totalBilled) * 100).toFixed(1) : 0}% Realization Rate
          </p>
        </div>
        <div className="erp-card p-5 border-l-4 border-l-amber-500">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Outstanding Dues</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">
            ₹{totalOutstanding.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Pending student clearance</p>
        </div>
      </div>

      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        placeholder="Search by student name, roll number, or invoice ID..."
        totalCount={filteredFees.length}
      >
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="erp-input py-2 text-xs w-auto cursor-pointer"
        >
          <option value="ALL">All Payment Status</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Pending">Pending</option>
        </select>
      </SearchFilterBar>

      {filteredFees.length === 0 ? (
        <EmptyState title="No fee records found" description="No invoices match your filter criteria." />
      ) : (
        <div className="erp-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Invoice ID & Category</th>
                  <th className="py-3.5 px-4">Student & Roll No</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Paid</th>
                  <th className="py-3.5 px-4">Balance Due</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filteredFees.map((fee) => {
                  const balance = Math.max(0, Number(fee.totalAmount) - Number(fee.paidAmount));
                  return (
                    <tr key={fee.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900 dark:text-white">{fee.feeCategory}</p>
                        <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">{fee.id}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{fee.studentName}</p>
                        <p className="text-[11px] font-mono text-slate-400">{fee.rollNo}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold">
                        ₹{Number(fee.totalAmount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-emerald-600 font-bold">
                        ₹{Number(fee.paidAmount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-amber-600 font-bold">
                        ₹{balance.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">
                        {fee.dueDate}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge dot>{fee.status}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {fee.status !== 'Paid' ? (
                          <Button
                            size="sm"
                            variant="primary"
                            icon={CreditCard}
                            onClick={() => handleOpenPayment(fee)}
                          >
                            Pay Dues
                          </Button>
                        ) : (
                          <span className="text-[11px] font-bold text-emerald-600 font-mono">
                            Cleared ({fee.paymentMode})
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Simulated Fee Payment Gateway"
        subtitle={`Invoice: ${activeInvoice?.id} • Student: ${activeInvoice?.studentName}`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleProcessPayment} className="space-y-4">
          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/60 text-xs space-y-1">
            <p className="text-indigo-900 dark:text-indigo-200">
              <span className="font-semibold">Fee Category:</span> {activeInvoice?.feeCategory}
            </p>
            <p className="text-indigo-900 dark:text-indigo-200">
              <span className="font-semibold">Total Invoiced:</span> ₹{Number(activeInvoice?.totalAmount || 0).toLocaleString()}
            </p>
            <p className="text-indigo-900 dark:text-indigo-200 font-bold">
              Outstanding Balance: ₹{Math.max(0, Number(activeInvoice?.totalAmount || 0) - Number(activeInvoice?.paidAmount || 0)).toLocaleString()}
            </p>
          </div>

          <div>
            <label className="erp-label">Payment Amount (₹)</label>
            <input
              type="number"
              required
              min="1"
              max={Math.max(0, Number(activeInvoice?.totalAmount || 0) - Number(activeInvoice?.paidAmount || 0))}
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              className="erp-input font-mono text-base"
            />
          </div>

          <div>
            <label className="erp-label">Payment Mode</label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="erp-input"
            >
              <option value="UPI / NetBanking">UPI / NetBanking</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Credit Card">Credit Card</option>
              <option value="NEFT Transfer">NEFT Transfer</option>
              <option value="Cash at Counter">Cash at Counter</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsPayModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" icon={CheckCircle2}>Confirm Payment</Button>
          </div>
        </form>
      </Modal>

      {/* Generate Invoice Modal */}
      <Modal
        isOpen={isNewInvoiceOpen}
        onClose={() => setIsNewInvoiceOpen(false)}
        title="Generate Student Fee Invoice"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <div>
            <label className="erp-label">Select Student</label>
            <select
              value={invoiceForm.studentId}
              onChange={(e) => {
                const s = students.find((st) => st.id === e.target.value);
                if (s) {
                  setInvoiceForm({ ...invoiceForm, studentId: s.id, rollNo: s.rollNo, studentName: s.name, departmentId: s.departmentId, semester: s.semester });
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
            <label className="erp-label">Fee Category / Description</label>
            <input
              type="text"
              required
              value={invoiceForm.feeCategory}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, feeCategory: e.target.value })}
              className="erp-input"
              placeholder="e.g. Semester 5 Tuition + AI Compute Lab Fee"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Invoice Amount (₹)</label>
              <input
                type="number"
                required
                value={invoiceForm.totalAmount}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, totalAmount: Number(e.target.value) })}
                className="erp-input font-mono"
              />
            </div>
            <div>
              <label className="erp-label">Due Date</label>
              <input
                type="date"
                required
                value={invoiceForm.dueDate}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
                className="erp-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" onClick={() => setIsNewInvoiceOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Generate & Issue Invoice</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}