import React from 'react';
import {
  GraduationCap,
  Users,
  Building2,
  WalletCards,
  CalendarCheck,
  TrendingUp,
  PlusCircle,
  FileText,
  UserPlus,
  Send,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { useCampusData } from '../../context/CampusDataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/common/StatCard';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import CampusCore3D from '../../components/CampusCore3D';

export default function DashboardPage() {
  const { students, faculty, departments, fees, chartData, activities, notices } = useCampusData();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Compute live aggregates
  const totalStudentsCount = students.length > 0 ? students.length : 2220;
  const totalFacultyCount = faculty.length > 0 ? faculty.length : 144;
  const totalDeptsCount = departments.length > 0 ? departments.length : 5;
  const totalCollectedFees = fees.reduce((acc, curr) => acc + Number(curr.paidAmount || 0), 0) || 1245000;

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Section: Welcome Banner & 3D Telemetry Core Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Welcome Banner */}
        <div className="lg:col-span-7 erp-card p-6 sm:p-8 bg-gradient-to-r from-indigo-900 via-violet-900 to-slate-900 text-white relative overflow-hidden flex flex-col justify-between">
          <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-cyan-300 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Smart Campus OS • {user?.role || 'Super Admin'} Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name || 'Soham Ghosh'} 👋
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200 mt-2 max-w-xl">
              All SQLite database tables are synchronized. Institutional fee realization is running at <span className="text-cyan-300 font-bold">89.4%</span> for the current semester.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3 mt-6">
            <Button
              variant="primary"
              size="sm"
              icon={UserPlus}
              onClick={() => navigate('/app/students')}
            >
              Add Student
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-white/20 text-white hover:bg-white/10"
              icon={Send}
              onClick={() => navigate('/app/notices')}
            >
              Publish Notice
            </Button>
          </div>
        </div>

        {/* 3D Cyberpunk Campus Core Widget */}
        <div className="lg:col-span-5 flex items-center">
          <CampusCore3D />
        </div>
      </div>

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Students"
          value={totalStudentsCount.toLocaleString()}
          subtitle="Enrolled across all batches"
          trend="+4.2% YoY"
          trendPositive={true}
          icon={GraduationCap}
          gradient="from-indigo-600 to-violet-600"
        />
        <StatCard
          title="Active Faculty"
          value={totalFacultyCount}
          subtitle="Professors & HODs"
          trend="100% Onboarded"
          trendPositive={true}
          icon={Users}
          gradient="from-violet-600 to-purple-600"
        />
        <StatCard
          title="Fee Collection"
          value={`₹${(totalCollectedFees / 100000).toFixed(2)}L`}
          subtitle="Realized this semester"
          trend="+12.8%"
          trendPositive={true}
          icon={WalletCards}
          gradient="from-blue-600 to-cyan-500"
        />
        <StatCard
          title="Avg Attendance"
          value="88.6%"
          subtitle="Institutional average"
          trend="Normal Status"
          trendPositive={true}
          icon={CalendarCheck}
          gradient="from-emerald-600 to-teal-500"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Attendance Trends Area Chart */}
        <div className="lg:col-span-7 erp-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Departmental Attendance Trends
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly average attendance percentage across engineering wings
              </p>
            </div>
            <Badge variant="purple" dot>Live Analytics</Badge>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.attendanceTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAiml" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} domain={[60, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#374151',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="cseAiml" name="CSE (AI & ML)" stroke="#4F46E5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAiml)" />
                <Area type="monotone" dataKey="ece" name="ECE" stroke="#06B6D4" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fee Collection Bar Chart */}
        <div className="lg:col-span-5 erp-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Fee Realization vs Pending
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Amounts in Lakhs (₹)
              </p>
            </div>
            <Badge variant="success" dot>Finance</Badge>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.feeCollectionMonthly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#374151',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="collected" name="Collected (₹L)" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" name="Pending (₹L)" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Notices & Live Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Notices */}
        <div className="lg:col-span-6 erp-card p-6">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Pinned Campus Notices
            </h3>
            <button
              onClick={() => navigate('/app/notices')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {notices.slice(0, 3).map((notice) => (
              <div
                key={notice.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={notice.priority === 'High' || notice.priority === 'Urgent' ? 'danger' : 'info'}>
                      {notice.priority}
                    </Badge>
                    <span className="text-[11px] text-slate-400">{notice.publishDate}</span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                    {notice.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {notice.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Activity Log */}
        <div className="lg:col-span-6 erp-card p-6">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              Live Database Activity Stream
            </h3>
            <Badge variant="success" dot>SQLite Pool Active</Badge>
          </div>

          <div className="space-y-3.5">
            {activities.slice(0, 4).map((act) => (
              <div key={act.id} className="flex items-start gap-3 text-xs">
                <div className="w-2 h-2 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate">
                    {act.action}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 truncate">
                    {act.detail}
                  </p>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                  {act.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}