import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  GraduationCap,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const ADMIN_ROLES = new Set(["super admin", "college admin"]);
const inputClass =
  "w-full rounded-xl border border-slate-700/80 bg-slate-950/75 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/15";
const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50";

function RoleBadge({ role }) {
  const faculty = String(role).toLowerCase() === "faculty";
  const Icon = faculty ? BookOpen : GraduationCap;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        faculty
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
      }`}
    >
      <Icon size={13} aria-hidden="true" /> {role}
    </span>
  );
}

function StatusBadge({ status }) {
  const styles = {
    pending: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    rejected: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  };
  const key = String(status || "").toLowerCase();
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
        styles[key] || "border-slate-600 text-slate-300"
      }`}
    >
      {key || "Unknown"}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, accent }) {
  const colors = {
    amber: "text-amber-300 bg-amber-500/10 border-amber-500/25",
    green: "text-emerald-300 bg-emerald-500/10 border-emerald-500/25",
    red: "text-rose-300 bg-rose-500/10 border-rose-500/25",
    cyan: "text-cyan-300 bg-cyan-500/10 border-cyan-500/25",
  };
  return (
    <div className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-4 shadow-lg shadow-black/10">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-slate-400">{label}</span>
        <span className={`rounded-xl border p-2 ${colors[accent]}`}>
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-700/80 bg-[#0d1729] p-5 shadow-2xl shadow-black/50 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function RequestDetails({ request }) {
  const fields = [
    ["Applicant Name", request.fullName],
    ["Role", request.role],
    ["Institutional Email", request.email],
    ["Institutional ID", request.institutionalId],
    ["Department", request.department],
    ["Semester", request.semester ? `Semester ${request.semester}` : null],
    ["Designation", request.designation],
    ["Registered At", request.createdAt],
    ["Reviewed At", request.reviewedAt],
  ].filter(([, value]) => value !== null && value !== undefined && value !== "");

  return (
    <dl className="divide-y divide-slate-800/80 rounded-xl border border-slate-800/80 bg-slate-950/50 px-4">
      {fields.map(([label, value]) => (
        <div key={label} className="grid grid-cols-5 gap-3 py-3 text-sm">
          <dt className="col-span-2 text-slate-400">{label}</dt>
          <dd className="col-span-3 break-words text-right font-medium text-slate-200">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function ApprovalsPage() {
  const { user } = useAuth();
  const isAdmin = ADMIN_ROLES.has(String(user?.role || "").toLowerCase());
  const token = user?.token;

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [details, setDetails] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const loadRequests = useCallback(async () => {
    if (!isAdmin || !token) return;

    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/registration-requests?status=all`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data.message ||
            (response.status === 401
              ? "Your session has expired. Please sign in again."
              : response.status === 403
                ? "You do not have permission to view registrations."
                : `Could not load requests (HTTP ${response.status}).`)
        );
      }
      if (!data.success || !Array.isArray(data.requests)) {
        throw new Error("Backend returned an unexpected registration response.");
      }
      setRequests(data.requests);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot connect to Smart Campus OS Backend. Check that port 5000 is running."
          : err.message || "Failed to load registration requests."
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin, token]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const stats = useMemo(
    () => ({
      pending: requests.filter((r) => r.status === "pending").length,
      approved: requests.filter((r) => r.status === "approved").length,
      rejected: requests.filter((r) => r.status === "rejected").length,
      all: requests.length,
    }),
    [requests]
  );

  const visibleRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (roleFilter !== "all" && r.role !== roleFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!query) return true;
      return [r.fullName, r.email, r.institutionalId, r.department]
        .some((value) => String(value || "").toLowerCase().includes(query));
    });
  }, [requests, search, roleFilter, statusFilter]);

  const submitDecision = async () => {
    if (!confirmation || processingId !== null || !token) return;
    const { request, action } = confirmation;
    if (request.status !== "pending") {
      setError("This request is no longer pending. Refresh the list.");
      setConfirmation(null);
      return;
    }

    setProcessingId(request.requestId);
    setNotice("");
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/registration-requests/${request.requestId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action }),
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || `Unable to review request (HTTP ${response.status}).`);
      }

      // Update the screen only after the backend confirms the transaction.
      setRequests((previous) =>
        previous.map((item) =>
          item.requestId === request.requestId
            ? { ...item, status: data.status, reviewedAt: new Date().toISOString() }
            : item
        )
      );
      setDetails(null);
      setConfirmation(null);
      setNotice(data.message || `Registration ${data.status}.`);
      await loadRequests();
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot connect to Smart Campus OS Backend. The request was not confirmed."
          : err.message || "Could not process this request."
      );
      setConfirmation(null);
    } finally {
      setProcessingId(null);
    }
  };

  if (!isAdmin || !token) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4 px-6 text-center text-slate-200">
        <ShieldCheck size={42} className="text-amber-400" />
        <h1 className="text-2xl font-bold text-white">Admin access required</h1>
        <p className="max-w-md text-sm text-slate-400">
          Only a signed-in Smart Campus OS administrator can review registration requests.
        </p>
        <Link to={user ? "/app/dashboard" : "/login"} className={`${buttonBase} bg-cyan-500 text-slate-950 hover:bg-cyan-400`}>
          {user ? "Back to Dashboard" : "Go to Sign In"}
        </Link>
      </div>
    );
  }

  return (
    <section className="min-h-full space-y-6 bg-slate-950/20 px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <ShieldCheck size={14} /> Admin &amp; Registrar Portal
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Registration Approvals</h1>
          <p className="mt-1 text-sm text-slate-400">
            Review Student and Faculty requests stored in the campus database.
          </p>
        </div>
        <button
          type="button"
          onClick={loadRequests}
          disabled={loading || processingId !== null}
          className={`${buttonBase} border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800`}
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Pending Requests" value={stats.pending} icon={Clock3} accent="amber" />
        <StatCard label="Approved" value={stats.approved} icon={CheckCircle2} accent="green" />
        <StatCard label="Rejected" value={stats.rejected} icon={XCircle} accent="red" />
        <StatCard label="Total Requests" value={stats.all} icon={Users} accent="cyan" />
      </div>

      {notice && (
        <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          <CheckCircle2 size={18} className="shrink-0" /> {notice}
          <button type="button" aria-label="Dismiss message" onClick={() => setNotice("")} className="ml-auto"><X size={16} /></button>
        </div>
      )}
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          <AlertCircle size={18} className="shrink-0" /> {error}
          <button type="button" aria-label="Dismiss error" onClick={() => setError("")} className="ml-auto"><X size={16} /></button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1729]/90 shadow-xl shadow-black/10">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-800 p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-500" />
            <input
              aria-label="Search registrations"
              className={`${inputClass} pl-10`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, ID or department"
            />
          </div>
          <select aria-label="Filter by role" className={`${inputClass} w-auto min-w-36`} value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="all">All Roles</option>
            <option value="Student">Student</option>
            <option value="Faculty">Faculty</option>
          </select>
          <select aria-label="Filter by status" className={`${inputClass} w-auto min-w-36`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading && requests.length === 0 ? (
          <div className="flex items-center justify-center gap-2 p-14 text-sm text-slate-400"><LoaderCircle size={20} className="animate-spin" /> Loading registrations...</div>
        ) : visibleRequests.length === 0 ? (
          <div className="p-14 text-center text-sm text-slate-400">
            {error ? "Unable to show registration requests." : "No requests match the current filters."}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-900/70 text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Applicant</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Institutional ID</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {visibleRequests.map((request) => (
                    <tr key={request.requestId} className="hover:bg-slate-800/25">
                      <td className="px-4 py-4"><p className="font-medium text-white">{request.fullName}</p><p className="max-w-52 truncate text-xs text-slate-400">{request.email}</p><p className="text-[11px] text-slate-500">Request #{request.requestId}</p></td>
                      <td className="px-4 py-4"><RoleBadge role={request.role} /></td>
                      <td className="px-4 py-4 font-mono text-xs text-slate-300">{request.institutionalId}</td>
                      <td className="max-w-48 px-4 py-4 text-xs text-slate-300">{request.department || "—"}</td>
                      <td className="px-4 py-4"><StatusBadge status={request.status} /></td>
                      <td className="px-4 py-4"><div className="flex justify-end gap-2"><button type="button" onClick={() => setDetails(request)} className={`${buttonBase} border border-slate-700 bg-slate-800/70 hover:bg-slate-700`}><Eye size={15} /> Details</button>{request.status === "pending" && <><button type="button" disabled={processingId !== null} onClick={() => setConfirmation({ request, action: "approve" })} className={`${buttonBase} bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30`}><Check size={15} /> Approve</button><button type="button" disabled={processingId !== null} onClick={() => setConfirmation({ request, action: "reject" })} className={`${buttonBase} bg-rose-600/15 text-rose-300 hover:bg-rose-600/25`}><X size={15} /> Reject</button></>}</div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-800/70 lg:hidden">
              {visibleRequests.map((request) => (
                <article key={request.requestId} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold text-white">{request.fullName}</h3><p className="break-all text-xs text-slate-400">{request.email}</p></div><StatusBadge status={request.status} /></div>
                  <div className="flex flex-wrap items-center gap-2"><RoleBadge role={request.role} /><span className="font-mono text-xs text-slate-400">{request.institutionalId}</span></div>
                  <p className="text-xs text-slate-400">{request.department || "No department"}</p>
                  <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setDetails(request)} className={`${buttonBase} border border-slate-700 bg-slate-800`}><Eye size={15} /> Details</button>{request.status === "pending" && <><button type="button" disabled={processingId !== null} onClick={() => setConfirmation({ request, action: "approve" })} className={`${buttonBase} bg-emerald-600/20 text-emerald-300`}><Check size={15} /> Approve</button><button type="button" disabled={processingId !== null} onClick={() => setConfirmation({ request, action: "reject" })} className={`${buttonBase} bg-rose-600/20 text-rose-300`}><X size={15} /> Reject</button></>}</div>
                </article>
              ))}
            </div>
          </>
        )}
        <div className="border-t border-slate-800 px-4 py-3 text-xs text-slate-500">
          Showing {visibleRequests.length} of {requests.length} registration requests
        </div>
      </div>

      {details && (
        <Modal title={`Registration Request #${details.requestId}`} onClose={() => setDetails(null)}>
          <div className="mb-4 flex gap-2"><RoleBadge role={details.role} /><StatusBadge status={details.status} /></div>
          <RequestDetails request={details} />
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setDetails(null)} className={`${buttonBase} border border-slate-700 bg-slate-800`}>Close</button>
            {details.status === "pending" && <><button type="button" onClick={() => setConfirmation({ request: details, action: "reject" })} className={`${buttonBase} bg-rose-600/20 text-rose-300`}>Reject</button><button type="button" onClick={() => setConfirmation({ request: details, action: "approve" })} className={`${buttonBase} bg-emerald-600 text-white`}>Approve</button></>}
          </div>
        </Modal>
      )}

      {confirmation && (
        <Modal title={confirmation.action === "approve" ? "Confirm Account Approval" : "Confirm Registration Rejection"} onClose={() => processingId === null && setConfirmation(null)}>
          <p className="text-sm leading-6 text-slate-300">
            {confirmation.action === "approve"
              ? `Approve ${confirmation.request.fullName}'s ${confirmation.request.role} account? They will be able to sign in with their registered email and password.`
              : `Reject ${confirmation.request.fullName}'s registration request? They will not be able to sign in.`}
          </p>
          <p className="mt-3 text-xs text-slate-400">This action will update the real SQLite database.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" disabled={processingId !== null} onClick={() => setConfirmation(null)} className={`${buttonBase} border border-slate-700 bg-slate-800`}>Cancel</button>
            <button type="button" disabled={processingId !== null} onClick={submitDecision} className={`${buttonBase} ${confirmation.action === "approve" ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-rose-600 text-white hover:bg-rose-500"}`}>
              {processingId !== null ? <LoaderCircle size={16} className="animate-spin" /> : confirmation.action === "approve" ? <BadgeCheck size={16} /> : <XCircle size={16} />}
              {processingId !== null ? "Processing..." : confirmation.action === "approve" ? "Confirm Approval" : "Confirm Rejection"}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
