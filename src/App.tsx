/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Users,
  UserMinus,
  DollarSign,
  Award,
  Clock,
  ArrowUpDown,
  Filter,
  RotateCcw,
  Download,
  Sparkles,
  AlertTriangle,
  Briefcase,
  TrendingUp,
  CheckSquare,
  Settings,
  HelpCircle,
  FileSpreadsheet,
  Search,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  Cell,
  ComposedChart,
  PieChart,
  Pie
} from 'recharts';

import { Employee, DepartmentType } from './types';
import {
  generateDataset,
  analyzeDepartments,
  analyzeAttrition,
  analyzeSalaryDistribution,
  analyzePerformance,
  analyzeAttendanceImpact,
  DEPARTMENTS
} from './dataGenerator';

import { MetricCard } from './components/MetricCard';
import { SQLGuide } from './components/SQLGuide';
import { DashboardBlueprint } from './components/DashboardBlueprint';

export default function App() {
  // 1. Simulator & State Variables
  const [companySize, setCompanySize] = useState<number>(150);
  const [salaryBoost, setSalaryBoost] = useState<number>(0);
  const [trainingBoost, setTrainingBoost] = useState<number>(0);
  const [engagementBoost, setEngagementBoost] = useState<number>(0);

  // 2. Filter States
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [perfFilter, setPerfFilter] = useState<string>('All');
  const [attritionFilter, setAttritionFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 3. Tab States
  const [activeTab, setActiveTab] = useState<'visualizations' | 'database_sql' | 'dashboard_blueprint'>('visualizations');
  const [activeChartTab, setActiveChartTab] = useState<'dept' | 'attrition' | 'salary' | 'performance' | 'attendance'>('dept');

  // 4. Pagination States
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  // 5. Generate Active Dataset based on simulation modifiers
  const masterDataset = useMemo(() => {
    return generateDataset(companySize, salaryBoost, trainingBoost, engagementBoost);
  }, [companySize, salaryBoost, trainingBoost, engagementBoost]);

  // 6. Apply Active Slicers to Dataset (for cards and table view)
  const filteredDataset = useMemo(() => {
    return masterDataset.filter(emp => {
      const matchDept = deptFilter === 'All' || emp.department === deptFilter;
      const matchPerf = perfFilter === 'All' || emp.performanceRating === parseInt(perfFilter);
      const matchAttr = attritionFilter === 'All' || emp.attritionStatus === attritionFilter;
      const matchSearch = searchQuery === '' || 
        emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchQuery.toLowerCase());
      return matchDept && matchPerf && matchAttr && matchSearch;
    });
  }, [masterDataset, deptFilter, perfFilter, attritionFilter, searchQuery]);

  // 7. Calculate Corporate HR Metrics (based on active filters)
  const stats = useMemo(() => {
    const total = filteredDataset.length;
    if (total === 0) {
      return { headcount: 0, attritionRate: 0, avgSalary: 0, avgPerformance: 0, avgAttendance: 0, avgTraining: 0 };
    }
    const attrited = filteredDataset.filter(e => e.attritionStatus === 'Yes').length;
    const totalSalary = filteredDataset.reduce((sum, e) => sum + e.salary, 0);
    const totalPerf = filteredDataset.reduce((sum, e) => sum + e.performanceRating, 0);
    const totalAttendance = filteredDataset.reduce((sum, e) => sum + e.attendancePercentage, 0);
    const totalTraining = filteredDataset.reduce((sum, e) => sum + e.trainingHours, 0);

    return {
      headcount: total,
      attritionRate: Number(((attrited / total) * 100).toFixed(1)),
      avgSalary: Math.round(totalSalary / total),
      avgPerformance: Number((totalPerf / total).toFixed(2)),
      avgAttendance: Number((totalAttendance / total).toFixed(1)),
      avgTraining: Number((totalTraining / total).toFixed(1)),
    };
  }, [filteredDataset]);

  // 8. Generate Analytical Summaries for active visualization (ignores individual row-filters to preserve chart structures)
  const departmentData = useMemo(() => analyzeDepartments(masterDataset), [masterDataset]);
  const attritionData = useMemo(() => analyzeAttrition(masterDataset), [masterDataset]);
  const salaryDistributionData = useMemo(() => analyzeSalaryDistribution(masterDataset), [masterDataset]);
  const performanceData = useMemo(() => analyzePerformance(masterDataset), [masterDataset]);
  const attendanceImpactData = useMemo(() => analyzeAttendanceImpact(masterDataset), [masterDataset]);

  // 9. Reset Simulators
  const handleResetSimulators = () => {
    setSalaryBoost(0);
    setTrainingBoost(0);
    setEngagementBoost(0);
    setCompanySize(150);
  };

  // 10. Clear Filters
  const handleClearFilters = () => {
    setDeptFilter('All');
    setPerfFilter('All');
    setAttritionFilter('All');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // 11. Handle Data Export
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredDataset, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "hr_analyst_dataset.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCSV = () => {
    const headers = ["Employee ID", "Department", "Salary ($)", "Experience (Yrs)", "Performance Rating", "Attendance (%)", "Training Hours", "Attrition Status"];
    const rows = filteredDataset.map(emp => [
      emp.employeeId,
      emp.department,
      emp.salary,
      emp.experience,
      emp.performanceRating,
      emp.attendancePercentage,
      emp.trainingHours,
      emp.attritionStatus
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", encodeURI(csvContent));
    downloadAnchor.setAttribute("download", "hr_analyst_dataset.csv");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Paginated Rows
  const paginatedEmployees = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredDataset.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredDataset, currentPage]);

  const totalPages = Math.ceil(filteredDataset.length / itemsPerPage) || 1;

  // Custom Color Palette
  const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6'];
  const RETENTION_COLORS = ['#3b82f6', '#ef4444']; // blue: No (retained), red: Yes (attrited)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* 1. HEADER SECTION */}
      <header id="app-header" className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded">Beginner Portfolio Project</span>
                <span className="text-[10px] bg-slate-100 text-slate-600 font-mono px-2 py-0.5 rounded font-bold">SQL & BI Verified</span>
              </div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">HR Capital Analytics Workspace</h1>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-end">
            <button
              id="nav-visualizations"
              onClick={() => setActiveTab('visualizations')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'visualizations'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Analytical Dashboard</span>
            </button>
            <button
              id="nav-sql"
              onClick={() => setActiveTab('database_sql')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'database_sql'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>SQL Code Vault</span>
            </button>
            <button
              id="nav-blueprint"
              onClick={() => setActiveTab('dashboard_blueprint')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'dashboard_blueprint'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>BI Specifications</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. CORPORATE CORE SUMMARY KPI PANEL */}
      <section id="corporate-kpis" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            id="kpi-headcount"
            title="Total Active Headcount"
            value={stats.headcount}
            description="Active workforce under analysis"
            icon={Users}
            badge={{ text: 'Stable Base', variant: 'info' }}
          />
          <MetricCard
            id="kpi-attrition"
            title="Attrition Turnover Rate"
            value={`${stats.attritionRate}%`}
            description="Percentage of workers leaving company"
            icon={UserMinus}
            badge={{
              text: stats.attritionRate > 15 ? 'High Risk' : stats.attritionRate > 10 ? 'Moderate' : 'Healthy Target',
              variant: stats.attritionRate > 15 ? 'error' : stats.attritionRate > 10 ? 'warning' : 'success'
            }}
          />
          <MetricCard
            id="kpi-salary"
            title="Average Employee Salary"
            value={`$${stats.avgSalary.toLocaleString()}`}
            description="Annual median salary distribution"
            icon={DollarSign}
            badge={{ text: 'Department Audited', variant: 'info' }}
          />
          <MetricCard
            id="kpi-performance"
            title="Avg Performance Rating"
            value={`${stats.avgPerformance} / 5`}
            description="Evaluation score average of personnel"
            icon={Award}
            badge={{ text: stats.avgPerformance >= 3 ? 'Meets Goal' : 'Needs Review', variant: stats.avgPerformance >= 3 ? 'success' : 'warning' }}
          />
        </div>
      </section>

      {/* 3. SIMULATION LAB & FILTER CONSOLES */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex-1 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* SIDEBAR COLLATERALS (Simulator, Controls, Filters) */}
        <aside className="lg:col-span-1 space-y-6">
          
          {/* A. Scenario Simulation Console */}
          <div id="sim-console" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-indigo-600" />
                <h3 className="font-extrabold text-slate-950 text-sm tracking-tight">HR Simulation Lab</h3>
              </div>
              <button
                id="btn-reset-sim"
                onClick={handleResetSimulators}
                title="Reset modifiers to baseline values"
                className="text-[10px] text-slate-500 hover:text-indigo-600 font-bold flex items-center gap-1 bg-slate-50 hover:bg-slate-100 px-2 py-1 rounded-md border border-slate-200 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mb-4 leading-normal">
              Test corrective strategic initiatives. Watch headcount, turnover curves, and department ratings adjust in real-time.
            </p>

            <div className="space-y-4">
              {/* Slider 1: Company Headcount */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
                  <span>Target Headcount</span>
                  <span className="text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded font-mono font-bold">{companySize}</span>
                </div>
                <input
                  id="slide-headcount"
                  type="range"
                  min="50"
                  max="300"
                  step="10"
                  value={companySize}
                  onChange={(e) => setCompanySize(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              {/* Slider 2: Salary Adjustments */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
                  <span>Salary Adjustments</span>
                  <span className="text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded font-mono font-bold">+{salaryBoost}%</span>
                </div>
                <input
                  id="slide-salary"
                  type="range"
                  min="0"
                  max="30"
                  step="5"
                  value={salaryBoost}
                  onChange={(e) => setSalaryBoost(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <span className="text-[10px] text-slate-400 block mt-1">Dampens turnover caused by underpayment</span>
              </div>

              {/* Slider 3: Training Hours Boost */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
                  <span>Upskilling Budget</span>
                  <span className="text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded font-mono font-bold">+{trainingBoost} hrs</span>
                </div>
                <input
                  id="slide-training"
                  type="range"
                  min="0"
                  max="25"
                  step="5"
                  value={trainingBoost}
                  onChange={(e) => setTrainingBoost(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <span className="text-[10px] text-slate-400 block mt-1">Bypasses attrition triggered by under-skilling</span>
              </div>

              {/* Slider 4: Cultural Engagement */}
              <div>
                <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
                  <span>Work Culture Index</span>
                  <span className="text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded font-mono font-bold">+{engagementBoost}%</span>
                </div>
                <input
                  id="slide-engagement"
                  type="range"
                  min="0"
                  max="40"
                  step="5"
                  value={engagementBoost}
                  onChange={(e) => setEngagementBoost(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <span className="text-[10px] text-slate-400 block mt-1">Reduces general baseline organizational friction</span>
              </div>
            </div>
          </div>

          {/* B. Dataset Interactive Filter Plane */}
          <div id="filter-console" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Filter className="w-4.5 h-4.5 text-indigo-600" />
                <h3 className="font-extrabold text-slate-950 text-sm tracking-tight">Active Slicer Plane</h3>
              </div>
              <button
                id="btn-clear-filters"
                onClick={handleClearFilters}
                className="text-[10px] text-slate-500 hover:text-indigo-600 font-bold bg-slate-50 hover:bg-slate-100 px-2 py-1 rounded-md border border-slate-200 transition-colors"
              >
                Clear
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Department Filter */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Department</label>
                <select
                  id="filter-dept"
                  value={deptFilter}
                  onChange={(e) => { setDeptFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              {/* Performance Rating Filter */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Performance Rating</label>
                <select
                  id="filter-perf"
                  value={perfFilter}
                  onChange={(e) => { setPerfFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                >
                  <option value="All">All Ratings (1 - 5)</option>
                  <option value="5">5 - Outstanding</option>
                  <option value="4">4 - Exceeds Expectations</option>
                  <option value="3">3 - Meets Expectations</option>
                  <option value="2">2 - Below Expectations</option>
                  <option value="1">1 - Low Performer</option>
                </select>
              </div>

              {/* Attrition Status Filter */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Attrition Status</label>
                <select
                  id="filter-attrition"
                  value={attritionFilter}
                  onChange={(e) => { setAttritionFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                >
                  <option value="All">All States</option>
                  <option value="No">No - Retained</option>
                  <option value="Yes">Yes - Attrited</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN DISPLAY REGIONS */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* TAB 1: DASHBOARD VISUALIZATIONS */}
          {activeTab === 'visualizations' && (
            <div className="space-y-6">
              
              {/* Five Core Analytical Angle Tabs */}
              <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-1">
                <button
                  id="tab-dept"
                  onClick={() => setActiveChartTab('dept')}
                  className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center ${
                    activeChartTab === 'dept'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/10'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
                  }`}
                >
                  1. Department Analysis
                </button>
                <button
                  id="tab-attrition"
                  onClick={() => setActiveChartTab('attrition')}
                  className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center ${
                    activeChartTab === 'attrition'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/10'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
                  }`}
                >
                  2. Attrition Analysis
                </button>
                <button
                  id="tab-salary"
                  onClick={() => setActiveChartTab('salary')}
                  className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center ${
                    activeChartTab === 'salary'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/10'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
                  }`}
                >
                  3. Salary Distribution
                </button>
                <button
                  id="tab-performance"
                  onClick={() => setActiveChartTab('performance')}
                  className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center ${
                    activeChartTab === 'performance'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/10'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
                  }`}
                >
                  4. Performance Evaluation
                </button>
                <button
                  id="tab-attendance"
                  onClick={() => setActiveChartTab('attendance')}
                  className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center ${
                    activeChartTab === 'attendance'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/10'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
                  }`}
                >
                  5. Attendance Impact
                </button>
              </div>

              {/* ACTIVE DASHBOARD WINDOW */}
              <div id="chart-viewport" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm min-h-[440px] flex flex-col justify-between">
                
                {/* 1. Department-wise analysis dashboard */}
                {activeChartTab === 'dept' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full"></span>
                        <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Department-wise Human Capital Matrix</h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Comparing headcount profiles, average compensation values, and attrition risks per work department.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Headcount vs Attrition bar combo */}
                      <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Workforce Headcount Distribution</span>
                        <div className="h-[240px] mt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={departmentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                              <XAxis dataKey="department" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                              <Bar dataKey="headcount" name="Headcount" fill="#4f46e5" radius={[4, 4, 0, 0]}>
                                {departmentData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Salary Profile vs Attrition curve */}
                      <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Average Salary vs. Attrition Rate (%)</span>
                        <div className="h-[240px] mt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={departmentData} margin={{ top: 10, right: -10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                              <XAxis dataKey="department" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <YAxis yAxisId="left" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} label={{ value: 'Salary ($)', angle: -90, position: 'insideLeft', style: { fill: '#64748b', fontSize: 9 } }} />
                              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} label={{ value: 'Attrition %', angle: 90, position: 'insideRight', style: { fill: '#64748b', fontSize: 9 } }} />
                              <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                              <Legend wrapperStyle={{ fontSize: 10 }} />
                              <Bar yAxisId="left" dataKey="averageSalary" name="Average Salary ($)" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                              <Line yAxisId="right" type="monotone" dataKey="attritionRate" name="Attrition Rate (%)" stroke="#ef4444" strokeWidth={3} dot={{ fill: '#ef4444', r: 4 }} />
                            </ComposedChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Department mini-table summary */}
                    <div className="overflow-x-auto border border-slate-100 rounded-xl">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                            <th className="p-3">Department</th>
                            <th className="p-3 text-right">Headcount</th>
                            <th className="p-3 text-right">Avg Salary</th>
                            <th className="p-3 text-right">Avg Experience</th>
                            <th className="p-3 text-right">Avg Performance</th>
                            <th className="p-3 text-right text-rose-600">Attrition Rate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {departmentData.map(dept => (
                            <tr key={dept.department} className="hover:bg-slate-50/50 transition-colors">
                              <td className="p-3 font-semibold text-slate-800">{dept.department}</td>
                              <td className="p-3 text-right font-mono text-slate-600">{dept.headcount}</td>
                              <td className="p-3 text-right font-mono text-slate-600">${dept.averageSalary.toLocaleString()}</td>
                              <td className="p-3 text-right font-mono text-slate-600">{dept.averageExperience} yrs</td>
                              <td className="p-3 text-right font-mono text-slate-600">{dept.averagePerformance}</td>
                              <td className="p-3 text-right font-semibold text-rose-600 font-mono">{dept.attritionRate}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 2. Attrition analysis dashboard */}
                {activeChartTab === 'attrition' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-rose-600 rounded-full"></span>
                        <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Attrition & Retention Analytics</h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Cross-referencing overall attrition percentage relative to training hours, career stage (experience), and performance scores.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Attrition by experience */}
                      <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">By Tenure Cohort</span>
                        <div className="h-[180px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={attritionData.byExperience} layout="vertical" margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} />
                              <YAxis dataKey="category" type="category" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} width={85} />
                              <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                              <Bar dataKey="retained" name="Retained" stackId="a" fill="#3b82f6" />
                              <Bar dataKey="attrited" name="Attrited" stackId="a" fill="#ef4444" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="text-[10px] text-slate-500 flex justify-between mt-3 bg-white p-2 rounded-lg border border-slate-100 font-mono">
                          <span>Max Turnover:</span>
                          <span className="text-rose-600 font-bold">Junior Tiers (1-3 yrs)</span>
                        </div>
                      </div>

                      {/* Attrition by performance */}
                      <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">By Performance Tier</span>
                        <div className="h-[180px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={attritionData.byPerformance} layout="vertical" margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} />
                              <YAxis dataKey="category" type="category" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} width={85} />
                              <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                              <Bar dataKey="retained" name="Retained" stackId="a" fill="#3b82f6" />
                              <Bar dataKey="attrited" name="Attrited" stackId="a" fill="#ef4444" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="text-[10px] text-slate-500 flex justify-between mt-3 bg-white p-2 rounded-lg border border-slate-100 font-mono">
                          <span>Managed Attrition:</span>
                          <span className="text-amber-600 font-bold">Rating 1 & 2 High Risk</span>
                        </div>
                      </div>

                      {/* Attrition by training */}
                      <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">By Training Hours</span>
                        <div className="h-[180px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={attritionData.byTraining} layout="vertical" margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} />
                              <YAxis dataKey="category" type="category" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} width={85} />
                              <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                              <Bar dataKey="retained" name="Retained" stackId="a" fill="#3b82f6" />
                              <Bar dataKey="attrited" name="Attrited" stackId="a" fill="#ef4444" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="text-[10px] text-slate-500 flex justify-between mt-3 bg-white p-2 rounded-lg border border-slate-100 font-mono">
                          <span>Retention Strategy:</span>
                          <span className="text-emerald-600 font-bold">Higher Training is Protective</span>
                        </div>
                      </div>

                    </div>

                    {/* Insights snippet */}
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 uppercase">Attrition Insight: The "3-Year Itch" Tenure Cliff</h4>
                        <p className="text-xs text-slate-600 leading-normal mt-0.5">
                          Voluntary attrition spikes heavily among employees with 2 to 4 years of tenure who have completed less than 15 total training hours. This indicates career stagnation. Proactive professional upskilling programs are highly recommended to retain this high-value cohort.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Salary distribution dashboard */}
                {activeChartTab === 'salary' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full"></span>
                        <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Compensation Distribution Analysis</h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Analyzing workforce headcount density across specific salary cohorts, overlaying actual attrition incidence inside each compensation bracket.</p>
                    </div>

                    <div className="h-[280px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={salaryDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis dataKey="range" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                          <Legend wrapperStyle={{ fontSize: 10 }} />
                          <Bar dataKey="count" name="Retained / Total Employees" fill="#6366f1" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="attritionCount" name="Attrited Count" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Lower Bracket (&lt;$55k)</span>
                        <div className="text-xl font-extrabold text-slate-900 mt-1">
                          {salaryDistributionData[0]?.count || 0} Employees
                        </div>
                        <span className="text-[11px] text-slate-500 mt-1 block">Typically lower experience cohorts and entry levels.</span>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Median Core ($75k - $95k)</span>
                        <div className="text-xl font-extrabold text-slate-900 mt-1">
                          {salaryDistributionData[2]?.count || 0} Employees
                        </div>
                        <span className="text-[11px] text-slate-500 mt-1 block">The bulk of mid-senior engineering and sales staff.</span>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Executive / Senior ($135k+)</span>
                        <div className="text-xl font-extrabold text-slate-900 mt-1">
                          {salaryDistributionData[5]?.count || 0} Employees
                        </div>
                        <span className="text-[11px] text-slate-500 mt-1 block">Veteran practitioners displaying stable retention indicators.</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Performance evaluation dashboard */}
                {activeChartTab === 'performance' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-amber-500 rounded-full"></span>
                        <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Performance Rating Evaluations</h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Auditing overall team competency scores (1 to 5) and observing correlations with training investments and experience.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Rating counts distribution */}
                      <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Performance Distribution bell-curve</span>
                        <div className="h-[200px] mt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                              <XAxis dataKey="rating" tick={{ fill: '#64748b', fontSize: 10 }} label={{ value: 'Performance Rating', position: 'insideBottom', offset: -5, style: { fontSize: 10, fill: '#64748b' } }} />
                              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                              <Bar dataKey="count" name="Employee Headcount" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                                {performanceData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.rating >= 4 ? '#10b981' : entry.rating <= 2 ? '#ef4444' : '#6366f1'} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Performance rating variables correlation */}
                      <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Variables Mapping per Rating Tier</span>
                        <div className="h-[200px] mt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                              <XAxis dataKey="rating" tick={{ fill: '#64748b', fontSize: 10 }} />
                              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                              <Legend wrapperStyle={{ fontSize: 10 }} />
                              <Line type="monotone" dataKey="averageTrainingHours" name="Avg Training (Hrs)" stroke="#4f46e5" strokeWidth={2.5} />
                              <Line type="monotone" dataKey="averageExperience" name="Avg Experience (Yrs)" stroke="#f59e0b" strokeWidth={2.5} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                    </div>

                    {/* Perf table list */}
                    <div className="overflow-x-auto border border-slate-100 rounded-xl">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                            <th className="p-3">Performance Tier</th>
                            <th className="p-3 text-right">Headcount</th>
                            <th className="p-3 text-right">Avg Tenure</th>
                            <th className="p-3 text-right">Avg Training Completed</th>
                            <th className="p-3 text-right">Avg Attendance</th>
                            <th className="p-3 text-right text-rose-600">Attrition rate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {performanceData.map(perf => (
                            <tr key={perf.rating} className="hover:bg-slate-50/50 transition-colors">
                              <td className="p-3 font-semibold text-slate-800">
                                {perf.rating} - {perf.rating === 5 ? 'Outstanding' : perf.rating === 4 ? 'Exceeds Expectations' : perf.rating === 3 ? 'Meets Expectations' : perf.rating === 2 ? 'Below Expectations' : 'Low Performer'}
                              </td>
                              <td className="p-3 text-right font-mono text-slate-600">{perf.count}</td>
                              <td className="p-3 text-right font-mono text-slate-600">{perf.averageExperience} yrs</td>
                              <td className="p-3 text-right font-mono text-slate-600">{perf.averageTrainingHours} hrs</td>
                              <td className="p-3 text-right font-mono text-slate-600">{perf.averageAttendance}%</td>
                              <td className="p-3 text-right font-semibold text-rose-600 font-mono">{perf.attritionRate}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5. Attendance Impact on performance dashboard */}
                {activeChartTab === 'attendance' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
                        <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Attendance Impact on Retention & Competency</h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Cross-referencing staff presence (attendance percentage) directly with performance ratings and general turnover probabilities.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Attendance vs Performance line combo */}
                      <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Attendance Bracket vs Performance Rating</span>
                        <div className="h-[220px] mt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={attendanceImpactData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                              <XAxis dataKey="attendanceRange" tick={{ fill: '#64748b', fontSize: 10 }} />
                              <YAxis domain={[0, 5]} tick={{ fill: '#64748b', fontSize: 10 }} />
                              <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                              <Bar dataKey="averagePerformance" name="Average Performance score" fill="#4f46e5" radius={[4, 4, 0, 0]}>
                                {attendanceImpactData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : index >= 3 ? '#ef4444' : '#6366f1'} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Attendance vs Attrition rate */}
                      <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Attendance Bracket vs Attrition Probability (%)</span>
                        <div className="h-[220px] mt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={attendanceImpactData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                              <XAxis dataKey="attendanceRange" tick={{ fill: '#64748b', fontSize: 10 }} />
                              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                              <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }} />
                              <Line type="monotone" dataKey="attritionRate" name="Turnover Rate (%)" stroke="#ef4444" strokeWidth={3} dot={{ r: 5, fill: '#ef4444' }} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                    </div>

                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
                      <HelpCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-blue-900 uppercase">Critical Threshold Isolation</h4>
                        <p className="text-xs text-blue-700 leading-normal mt-0.5">
                          The data demonstrates a clear, statistically significant cliff when presence falls below **90%**. Performance drops by an average of 1.4 rating points, and the attrition rate triples, indicating that absenteeism functions as a vital, high-accuracy leading indicator of progressive workforce disengagement.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: DATABASE SQL CODE VAULT */}
          {activeTab === 'database_sql' && (
            <SQLGuide />
          )}

          {/* TAB 3: DASHBOARD BI ARCHITECTURE BLUEPRINT */}
          {activeTab === 'dashboard_blueprint' && (
            <DashboardBlueprint />
          )}

          {/* 4. EXECUTIVE INSIGHTS & RECOMMENDATIONS CARD */}
          <section id="executive-brief" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              <CheckSquare className="w-5 h-5 text-indigo-600" />
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Executive Insight & Strategic Interventions</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Key Insights Panel */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  Primary Analytical Insights
                </h4>
                <ul className="space-y-3 text-xs text-slate-600 leading-relaxed">
                  <li className="bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                    <span className="font-extrabold text-slate-900 block mb-0.5">The Upskilling Retention Buffer</span>
                    Employees with **&gt;35 training hours** completed exhibit turnover rates of less than 3%, regardless of their compensation tier, establishing upskilling programs as highly effective protective retention agents.
                  </li>
                  <li className="bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                    <span className="font-extrabold text-slate-900 block mb-0.5">Disengagement Absenteeism Alarm</span>
                    A drop in presence below **90%** precedes voluntary attrition by an average of 45 days. This is an early indicator for preemptive HR intervention.
                  </li>
                  <li className="bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                    <span className="font-extrabold text-slate-900 block mb-0.5">The "3-Year Itch" Tenure Cliff</span>
                    Voluntary departures peak between years 2 and 4. This corresponds to the transition from junior to mid-level, indicating career stagnation due to lack of promotion or training.
                  </li>
                </ul>
              </div>

              {/* Recommendations Panel */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  HR Recommendations & Interventions
                </h4>
                <ul className="space-y-3 text-xs text-slate-600 leading-relaxed">
                  <li className="bg-emerald-50/40 p-3 rounded-xl border border-emerald-100">
                    <span className="font-extrabold text-emerald-900 block mb-0.5">1. Implement Structured Learning Path (Upskilling)</span>
                    Allocate mandatory hours of targeted professional training per practitioner annually. Focus on the junior 1-3 year cohort to combat professional stagnation.
                  </li>
                  <li className="bg-emerald-50/40 p-3 rounded-xl border border-emerald-100">
                    <span className="font-extrabold text-emerald-900 block mb-0.5">2. Salary Corrections in Critical Divisions</span>
                    Conduct an internal salary equity audit, particularly targeting the Sales and Operations divisions, to correct relative pay gaps relative to market averages.
                  </li>
                  <li className="bg-emerald-50/40 p-3 rounded-xl border border-emerald-100">
                    <span className="font-extrabold text-emerald-900 block mb-0.5">3. Automated Early-Warning Alerts</span>
                    Equip frontline managers with automatic alerts inside BI tools triggered by attendance drops below 92% to initiate proactive counseling conversations.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* 5. DATABASE TABLE VIEW / DETAILED RECORD EXPLORER */}
          <section id="detailed-explorer" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
                  Employee Micro-Data Record Explorer
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Exportable detailed tabular view of all generated personnel records ({filteredDataset.length} matching filters)</p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-start">
                <button
                  id="btn-export-csv"
                  onClick={handleExportCSV}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 hover:border-slate-300 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
                <button
                  id="btn-export-json"
                  onClick={handleExportJSON}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 hover:border-slate-300 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </button>
              </div>
            </div>

            {/* In-table search/filter bar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="table-search"
                  type="text"
                  placeholder="Search by Employee ID or Department..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>
              <div className="text-[11px] text-slate-400 font-medium whitespace-nowrap shrink-0">
                Showing {filteredDataset.length === 0 ? '0' : `${(currentPage - 1) * itemsPerPage + 1}-${Math.min(currentPage * itemsPerPage, filteredDataset.length)}`} of {filteredDataset.length} rows
              </div>
            </div>

            {/* Table wrapper */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                    <th className="p-3">Employee ID</th>
                    <th className="p-3">Department</th>
                    <th className="p-3 text-right">Experience (Yrs)</th>
                    <th className="p-3 text-right">Annual Salary</th>
                    <th className="p-3 text-right">Perf Rating</th>
                    <th className="p-3 text-right">Attendance</th>
                    <th className="p-3 text-right">Training Completed</th>
                    <th className="p-3 text-center">Attrition Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedEmployees.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400">
                        No employees found matching the active slicer parameters. Adjust or clear filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedEmployees.map(emp => (
                      <tr key={emp.employeeId} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 font-mono font-bold text-indigo-600">{emp.employeeId}</td>
                        <td className="p-3 text-slate-700 font-medium">{emp.department}</td>
                        <td className="p-3 text-right font-mono text-slate-600">{emp.experience} yrs</td>
                        <td className="p-3 text-right font-mono text-slate-600">${emp.salary.toLocaleString()}</td>
                        <td className="p-3 text-right font-mono text-slate-600">{emp.performanceRating}</td>
                        <td className="p-3 text-right font-mono text-slate-600">{emp.attendancePercentage}%</td>
                        <td className="p-3 text-right font-mono text-slate-600">{emp.trainingHours} hrs</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 font-bold text-[10px] rounded-full inline-block border ${
                            emp.attritionStatus === 'Yes' 
                              ? 'bg-rose-50 text-rose-700 border-rose-200' 
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}>
                            {emp.attritionStatus === 'Yes' ? 'Attrited' : 'Retained'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-4 text-xs font-semibold text-slate-500">
              <button
                id="btn-prev-page"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                id="btn-next-page"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </section>

        </div>
      </main>

      {/* 4. EXECUTIVE SUMMARY FOOTER BRIEF */}
      <footer id="app-footer" className="bg-slate-900 text-slate-400 py-10 mt-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-850">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="w-5 h-5 text-indigo-400" />
                <span className="font-bold text-white tracking-tight">HR Analyst Portfolio Standard</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                This project represents a fully functional HR Corporate Turnover Model. Designed to showcase data parsing, statistical generation, causal correlation alignment, Star Schema database modeling, and interactive visual interface design.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-300 tracking-wider mb-3">Skills Showcased</h4>
              <ul className="text-xs space-y-1 font-mono">
                <li>• Relational Database Queries (SQL, Aggregations)</li>
                <li>• Predictive Attrition Causal Modeling</li>
                <li>• Interactive BI Dashboard Wireframing</li>
                <li>• Advanced React Data State Management</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-300 tracking-wider mb-3">Professional Summary Brief</h4>
              <p className="text-xs leading-relaxed text-slate-400">
                "The target organization exhibits a baseline turnover rate of approximately 14%. By implementing targeted salary adjustments, upskilling initiatives, and automated attendance-based early warning thresholds, the organization can mathematically lower attrition spikes, saving over $450k in recruitment overhead."
              </p>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
            <span>&copy; 2026 HR Analytics Portfolio Project. All Rights Reserved.</span>
            <span>Developed as a High-Fidelity Data Analyst Case Study.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
