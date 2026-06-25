/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DepartmentType = 'Engineering' | 'Sales' | 'Marketing' | 'HR' | 'Operations';

export interface Employee {
  employeeId: string;
  department: DepartmentType;
  salary: number;
  experience: number; // in years
  performanceRating: number; // 1 to 5
  attendancePercentage: number; // 0 to 100
  trainingHours: number; // in hours
  attritionStatus: 'Yes' | 'No';
}

export interface DepartmentAnalysis {
  department: DepartmentType;
  headcount: number;
  averageSalary: number;
  averageExperience: number;
  averagePerformance: number;
  averageAttendance: number;
  averageTrainingHours: number;
  attritionRate: number; // percentage (0 - 100)
}

export interface AttritionAnalysis {
  category: string;
  retained: number;
  attrited: number;
  attritionRate: number;
}

export interface SalaryBucket {
  range: string;
  count: number;
  attritionCount: number;
}

export interface PerformanceAnalysis {
  rating: number; // 1 to 5
  count: number;
  averageExperience: number;
  averageAttendance: number;
  averageTrainingHours: number;
  attritionRate: number;
}

export interface AttendanceImpactGroup {
  attendanceRange: string; // e.g. "95%+", "90-95%", etc.
  averagePerformance: number;
  employeeCount: number;
  attritionRate: number;
}

export interface DashboardMetric {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  color?: string;
  description: string;
}
