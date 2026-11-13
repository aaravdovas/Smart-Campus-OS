import React from 'react';
import { BarChart3, Download, TrendingUp, Users, WalletCards, Award } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useCampusData } from '../../context/CampusDataContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

export default function ReportsPage() {
  const { chartData, students, faculty, departments } = useCampusData();
  const { showToast } = useToast();

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Roll No,Name,Department,Semester,CGPA,Fee Status',
        ...students.map((s) => `${s.rollNo},${s.name},${s.departmentId},${s.semester},${s.cgpa},${s.feeStatus}`),
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SmartCampusOS_StudentReport_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Downloaded Student Master Report (CSV)', 'success');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Institutional Reports & Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Aggregate student metrics, department distribution, and downloadable CSV records.
          </p>
        </div>
        <Button variant="primary" icon={Download} onClick={handleExportCSV}>
          Export CSV Report
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 5-Year Enrollment Growth */}
        <div className="lg:col-span-7 erp-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Historical Intake Growth (2022–2026)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Annual enrolled student and onboarded faculty metrics
              </p>
            </div>
            <Badge variant="purple" dot>Growth</Badge>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.enrollmentGrowth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} tickLine={false} />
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
                <Bar dataKey="students" name="Students" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="faculty" name="Faculty" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Scholar Distribution */}
        <div className="lg:col-span-5 erp-card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Department Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enrollment breakdown by engineering branch
              </p>
            </div>
            <Badge variant="info" dot>Spread</Badge>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.departmentDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {chartData.departmentDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#374151',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Institutional KPI Summary Table */}
      <div className="erp-card p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Institutional Performance Index
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500">Student-Faculty Ratio</p>
            <p className="text-2xl font-extrabold text-indigo-600 mt-1">15 : 1</p>
            <p className="text-[10px] text-emerald-600 mt-0.5">NAAC Optimal</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500">Exam Pass Percentage</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">94.8%</p>
            <p className="text-[10px] text-emerald-600 mt-0.5">+1.8% from Sem 4</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500">Tuition Realization</p>
            <p className="text-2xl font-extrabold text-cyan-500 mt-1">89.4%</p>
            <p className="text-[10px] text-slate-400 mt-0.5">On Schedule</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500">Average CGPA</p>
            <p className="text-2xl font-extrabold text-violet-600 mt-1">8.72</p>
            <p className="text-[10px] text-violet-600 mt-0.5">Institutional Avg</p>
          </div>
        </div>
      </div>
    </div>
  );
}