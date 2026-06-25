/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Copy, Check, Database, Terminal, FileCode } from 'lucide-react';

interface SQLQuery {
  id: string;
  title: string;
  description: string;
  sql: string;
  explanation: string;
}

export const SQLGuide: React.FC = () => {
  const [activeQuery, setActiveQuery] = useState<string>('dept_analysis');
  const [copied, setCopied] = useState<boolean>(false);

  const sqlQueries: SQLQuery[] = [
    {
      id: 'dept_analysis',
      title: '1. Department-wise Performance',
      description: 'Calculates headcount, average salaries, tenure, performance, and attrition rate partitioned by department.',
      sql: `-- ANSI SQL / PostgreSQL Compatible query
SELECT 
    department,
    COUNT(employee_id) AS headcount,
    ROUND(AVG(salary), 2) AS average_salary,
    ROUND(AVG(experience), 1) AS average_experience_years,
    ROUND(AVG(performance_rating), 2) AS average_performance,
    ROUND(AVG(attendance_percentage), 1) AS average_attendance_pct,
    ROUND(AVG(training_hours), 1) AS average_training_hours,
    ROUND(
        (COUNT(CASE WHEN attrition_status = 'Yes' THEN 1 END) * 100.0) / COUNT(employee_id), 
        1
    ) AS attrition_rate_pct
FROM 
    employees
GROUP BY 
    department
ORDER BY 
    headcount DESC;`,
      explanation: 'Uses conditional aggregation (COUNT with CASE WHEN) to calculate the attrition rate as a percentage directly in-query. Groups the results dynamically by department.'
    },
    {
      id: 'attrition_factors',
      title: '2. Attrition Indicators',
      description: 'Analyzes attrition rates across training hours and experience cohorts to isolate high-risk groups.',
      sql: `-- Attrition cohort analysis based on Training Hours
SELECT 
    CASE 
        WHEN training_hours < 15 THEN 'Low (<15 hrs)'
        WHEN training_hours BETWEEN 15 AND 30 THEN 'Moderate (15-30 hrs)'
        WHEN training_hours BETWEEN 31 AND 45 THEN 'High (31-45 hrs)'
        ELSE 'Specialist (45+ hrs)'
    END AS training_cohort,
    COUNT(*) AS total_employees,
    SUM(CASE WHEN attrition_status = 'Yes' THEN 1 ELSE 0 END) AS attrition_count,
    ROUND(
        (SUM(CASE WHEN attrition_status = 'Yes' THEN 1 ELSE 0 END) * 100.0) / COUNT(*), 
        1
    ) AS attrition_rate_pct
FROM 
    employees
GROUP BY 
    1 -- Groups by the evaluated CASE expression
ORDER BY 
    attrition_rate_pct DESC;`,
      explanation: 'Uses a CASE WHEN cohort builder to categorize employees into custom buckets based on numerical training hours, then aggregates counts and attrition ratios for comparison.'
    },
    {
      id: 'salary_dist',
      title: '3. Salary Distribution Buckets',
      description: 'Groups salaries into intervals to examine pay equity and attrition density across compensation tiers.',
      sql: `-- Segmenting salary distribution with density aggregation
SELECT 
    CASE 
        WHEN salary <= 55000 THEN '$35k - $55k'
        WHEN salary BETWEEN 55001 AND 75000 THEN '$55k - $75k'
        WHEN salary BETWEEN 75001 AND 95000 THEN '$75k - $95k'
        WHEN salary BETWEEN 95001 AND 115000 THEN '$95k - $115k'
        WHEN salary BETWEEN 115001 AND 135000 THEN '$115k - $135k'
        ELSE '$135k+'
    END AS salary_bucket,
    COUNT(*) AS total_headcount,
    ROUND(AVG(experience), 1) AS avg_experience,
    SUM(CASE WHEN attrition_status = 'Yes' THEN 1 ELSE 0 END) AS attrition_headcount,
    ROUND(
        (SUM(CASE WHEN attrition_status = 'Yes' THEN 1 ELSE 0 END) * 100.0) / COUNT(*), 
        1
    ) AS bucket_attrition_rate_pct
FROM 
    employees
GROUP BY 
    1
ORDER BY 
    MIN(salary) ASC;`,
      explanation: 'Constructs custom bins representing standard HR pay bands. Analyzing the average experience inside each bucket allows checking for compaction (low-experience staff earning close to high-experience staff).'
    },
    {
      id: 'perf_eval',
      title: '4. Performance Matrix',
      description: 'Evaluates other parameters (tenure, training, attendance) associated with each performance tier.',
      sql: `-- Correlation profile per performance rating
SELECT 
    performance_rating,
    COUNT(*) AS employee_count,
    ROUND(AVG(experience), 1) AS avg_experience_years,
    ROUND(AVG(attendance_percentage), 1) AS avg_attendance_pct,
    ROUND(AVG(training_hours), 1) AS avg_training_hours,
    ROUND(
        (COUNT(CASE WHEN attrition_status = 'Yes' THEN 1 END) * 100.0) / COUNT(*), 
        1
    ) AS attrition_rate_pct
FROM 
    employees
GROUP BY 
    performance_rating
ORDER BY 
    performance_rating DESC;`,
      explanation: 'Correlates performance ratings against tenure and training. Helps HR understand if training programs actually yield higher performance outcomes or if tenure drives higher ratings.'
    },
    {
      id: 'attendance_impact',
      title: '5. Attendance Impact',
      description: 'Checks for correlation between attendance tiers, performance ratings, and likelihood to attrite.',
      sql: `-- Attendance impact on performance and retention
SELECT 
    CASE 
        WHEN attendance_percentage >= 97 THEN 'Excellent (97%+)'
        WHEN attendance_percentage BETWEEN 94 AND 96 THEN 'Very Good (94-96%)'
        WHEN attendance_percentage BETWEEN 90 AND 93 THEN 'Standard (90-93%)'
        WHEN attendance_percentage BETWEEN 85 AND 89 THEN 'Below Avg (85-89%)'
        ELSE 'Critical (<85%)'
    END AS attendance_bracket,
    COUNT(*) AS employee_count,
    ROUND(AVG(performance_rating), 2) AS average_performance,
    ROUND(
        (COUNT(CASE WHEN attrition_status = 'Yes' THEN 1 END) * 100.0) / COUNT(*), 
        1
    ) AS attrition_rate_pct
FROM 
    employees
GROUP BY 
    1
ORDER BY 
    MIN(attendance_percentage) DESC;`,
      explanation: 'Isolates attendance brackets. Shows whether lower attendance scores are leading indicators of low performance or voluntary turnover, enabling preventative HR outreach.'
    }
  ];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const current = sqlQueries.find(q => q.id === activeQuery) || sqlQueries[0];

  return (
    <div id="sql-guide-container" className="bg-slate-900 text-slate-100 rounded-2xl overflow-hidden border border-slate-850 shadow-xl">
      <div className="p-6 bg-slate-950 border-b border-slate-850 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-950 text-indigo-400 rounded-xl border border-indigo-900">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Database Query Reference</h3>
            <p className="text-xs text-slate-400">Production-ready SQL codes matching each of the 5 visual analyses</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-lg border border-slate-800">
          <Terminal className="w-4 h-4 text-slate-400 ml-2" />
          <span className="text-[11px] text-slate-300 font-mono pr-2">SQL Dialect: PostgreSQL / BigQuery</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row min-h-[500px]">
        {/* SQL Selector Sidebar */}
        <div className="w-full lg:w-1/3 border-b lg:border-b-0 lg:border-r border-slate-850 p-4 bg-slate-950/50 space-y-1">
          <p className="text-[10px] uppercase font-semibold text-slate-500 px-3 mb-2 tracking-wider">Select Query Template</p>
          {sqlQueries.map(q => (
            <button
              id={`btn-sql-${q.id}`}
              key={q.id}
              onClick={() => {
                setActiveQuery(q.id);
                setCopied(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-150 flex items-center justify-between group ${
                activeQuery === q.id
                  ? 'bg-indigo-600 text-white font-medium shadow-lg shadow-indigo-900/20'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileCode className={`w-4 h-4 ${activeQuery === q.id ? 'text-white' : 'text-slate-500 group-hover:text-indigo-400'}`} />
                <span className="text-xs tracking-tight line-clamp-1">{q.title}</span>
              </div>
            </button>
          ))}
        </div>

        {/* SQL Code View Area */}
        <div className="flex-1 p-6 flex flex-col justify-between bg-slate-900">
          <div>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h4 className="text-sm font-semibold text-indigo-400">{current.title}</h4>
                <p className="text-xs text-slate-300 mt-1">{current.description}</p>
              </div>
              <button
                id="btn-copy-sql"
                onClick={() => handleCopy(current.sql)}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white rounded-lg border border-slate-700 transition-colors duration-150 text-xs font-medium shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Query</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs overflow-x-auto text-slate-300 leading-relaxed shadow-inner max-h-[340px]">
              <pre className="whitespace-pre">{current.sql}</pre>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-800/80 pt-4">
            <h5 className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">How to read this query:</h5>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {current.explanation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
