/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LayoutGrid, Database, Layers, CheckCircle2, ChevronRight, Compass } from 'lucide-react';

export const DashboardBlueprint: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'wireframe' | 'modeling' | 'bi_suggestions'>('wireframe');

  return (
    <div id="dashboard-blueprint-container" className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-sm">
      <div className="p-6 bg-slate-50 border-b border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600" />
            Dashboard BI Architecture Blueprint
          </h3>
          <p className="text-xs text-slate-500">Design specs and deployment guidelines for PowerBI, Tableau, or Qlik</p>
        </div>
        <div className="flex bg-slate-200/60 p-1 rounded-xl border border-slate-300/30 gap-1 self-start">
          <button
            id="btn-subtab-wireframe"
            onClick={() => setActiveSubTab('wireframe')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeSubTab === 'wireframe'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Visual Layout
          </button>
          <button
            id="btn-subtab-modeling"
            onClick={() => setActiveSubTab('modeling')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeSubTab === 'modeling'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Data Modeling
          </button>
          <button
            id="btn-subtab-bi-suggestions"
            onClick={() => setActiveSubTab('bi_suggestions')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeSubTab === 'bi_suggestions'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            BI Suggestions
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* TAB 1: Visual Wireframe Layout */}
        {activeSubTab === 'wireframe' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-indigo-500" />
                  Recommended Visual Grid Hierarchy
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  For high-impact HR reports, follow a standard F-shaped reading pattern. Avoid visual clutter by separating controls, summary cards, and primary correlation dimensions.
                </p>

                <div className="border border-dashed border-slate-300 rounded-xl p-4 bg-slate-50 space-y-3 font-mono text-[11px] text-slate-600 shadow-inner">
                  <div className="border border-slate-200 bg-white p-2 rounded text-center font-bold text-indigo-600">
                    [SECTION 1] HEADER & CONTROL PLANE: Date Pickers, Department Slicers, Attrition Filters
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="border border-slate-200 bg-white p-2 rounded text-center">KPI: Headcount</div>
                    <div className="border border-slate-200 bg-white p-2 rounded text-center">KPI: Attrition %</div>
                    <div className="border border-slate-200 bg-white p-2 rounded text-center">KPI: Avg Salary</div>
                    <div className="border border-slate-200 bg-white p-2 rounded text-center">KPI: Avg Perf</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="border border-slate-200 bg-white p-2 rounded text-center col-span-2 h-16 flex items-center justify-center font-bold">
                      [MAIN] Department Attrition vs Experience (Bar/Line Combo Chart)
                    </div>
                    <div className="border border-slate-200 bg-white p-2 rounded text-center h-16 flex items-center justify-center">
                      [DONUT] Attrition Status Ratio
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="border border-slate-200 bg-white p-2 rounded text-center h-14 flex items-center justify-center">
                      [SCATTER] Attendance vs Perf Score
                    </div>
                    <div className="border border-slate-200 bg-white p-2 rounded text-center h-14 flex items-center justify-center">
                      [BAR] Salary Bucket Counts
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 space-y-4">
                <h5 className="text-xs font-bold text-slate-900 uppercase">Interactive Elements</h5>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-xs text-slate-800 block">Slicers (Sync filters)</strong>
                      <span className="text-[11px] text-slate-500 block leading-tight">Apply department or tenure filters globally across all tabs.</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-xs text-slate-800 block">Drillthroughs</strong>
                      <span className="text-[11px] text-slate-500 block leading-tight">Right-click a department bar to open details of individual employees.</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-xs text-slate-800 block">Tooltip Pages</strong>
                      <span className="text-[11px] text-slate-500 block leading-tight">Hover over an attrition group to see custom secondary indicators (e.g. training hours).</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Star Schema Data Modeling */}
        {activeSubTab === 'modeling' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-500" />
                  HR Star Schema Architecture
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  For optimum BI query performance and clean DAX calculations, restructure flat CSV files into a relational **Star Schema** consisting of a single central Fact Table and key Dimension Tables.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Dimension Table */}
                  <div className="border border-slate-150 rounded-xl p-4 bg-slate-50 shadow-sm">
                    <div className="text-[10px] font-bold text-emerald-600 uppercase mb-2">Dim_Departments</div>
                    <ul className="space-y-1 font-mono text-[10px] text-slate-500">
                      <li className="text-slate-800 font-semibold">🔑 dept_key (PK)</li>
                      <li>department_name</li>
                      <li>department_lead</li>
                      <li>cost_center_code</li>
                    </ul>
                  </div>

                  {/* Fact Table */}
                  <div className="border-2 border-indigo-200 rounded-xl p-4 bg-indigo-50/50 shadow-sm">
                    <div className="text-[10px] font-bold text-indigo-600 uppercase mb-2">Fact_Employees</div>
                    <ul className="space-y-1 font-mono text-[10px] text-slate-500">
                      <li className="text-slate-800 font-semibold">🔑 employee_key (PK)</li>
                      <li className="text-indigo-600">🔗 dept_key (FK)</li>
                      <li className="text-indigo-600">🔗 date_key (FK)</li>
                      <li>salary</li>
                      <li>experience_years</li>
                      <li>performance_rating</li>
                      <li>attendance_percentage</li>
                      <li>training_hours</li>
                      <li>attrition_status_code</li>
                    </ul>
                  </div>

                  {/* Dimension Table */}
                  <div className="border border-slate-150 rounded-xl p-4 bg-slate-50 shadow-sm">
                    <div className="text-[10px] font-bold text-emerald-600 uppercase mb-2">Dim_Calendar</div>
                    <ul className="space-y-1 font-mono text-[10px] text-slate-500">
                      <li className="text-slate-800 font-semibold">🔑 date_key (PK)</li>
                      <li>hire_date</li>
                      <li>fiscal_year</li>
                      <li>fiscal_quarter</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 space-y-4">
                <h5 className="text-xs font-bold text-slate-900 uppercase">Modeling Principles</h5>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-600"><strong>1-to-Many Relationships</strong>: Ensure filters propagate downwards from Dimensions to Fact tables.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-600"><strong>Data Types</strong>: Set salary to currency, experience to whole numbers, and attendance to percentages.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-600"><strong>Calculated Measures</strong>: Use DAX or LOD calculations instead of hardcoded percentage columns.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Tool-Specific Suggestions */}
        {activeSubTab === 'bi_suggestions' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-slate-150 rounded-xl p-5 hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <span className="p-2 bg-amber-50 text-amber-600 rounded-lg font-bold text-sm border border-amber-200">PowerBI</span>
                  <h4 className="text-sm font-bold text-slate-800">PowerBI Deployment Guide</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  PowerBI thrives on DAX. Instead of average columns, write explicit measures to support dynamic slicers:
                </p>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 font-mono text-[10px] text-slate-700 mt-3">
                  {`Attrition Rate % = 
DIVIDE(
    CALCULATE(COUNT(Fact_Employees[employee_key]), Fact_Employees[attrition_status] = "Yes"),
    COUNT(Fact_Employees[employee_key]),
    0
) * 100`}
                </div>
                <ul className="mt-3 text-[11px] text-slate-500 space-y-1 list-disc list-inside">
                  <li>Use the **Decomposition Tree** visual to root-cause attrition pathways.</li>
                  <li>Leverage the **Key Influencers** visual to see what factors drive "Rating = 1" or "Attrition = Yes" mathematically.</li>
                </ul>
              </div>

              <div className="border border-slate-150 rounded-xl p-5 hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <span className="p-2 bg-blue-50 text-blue-600 rounded-lg font-bold text-sm border border-blue-200">Tableau</span>
                  <h4 className="text-sm font-bold text-slate-800">Tableau Layout Strategy</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tableau excels in high-resolution visual rendering. Use Level of Detail (LOD) expressions to calculate department averages independent of dashboard filters:
                </p>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 font-mono text-[10px] text-slate-700 mt-3">
                  {`{ FIXED [Department] : AVG([Salary]) }`}
                </div>
                <ul className="mt-3 text-[11px] text-slate-500 space-y-1 list-disc list-inside">
                  <li>Create a **Dual-Axis Combination Chart** to overlay Headcount (bars) with Attrition Rate (line) per department.</li>
                  <li>Avoid standard circular legends; instead, style headers with color keywords matching the category colors (e.g. "employees who <span className="text-rose-600 font-semibold">attrited</span>").</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
