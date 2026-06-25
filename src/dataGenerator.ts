/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Employee, DepartmentType, DepartmentAnalysis, AttritionAnalysis, SalaryBucket, PerformanceAnalysis, AttendanceImpactGroup } from './types';

// Constants for department baseline profiles
export const DEPARTMENTS: DepartmentType[] = ['Engineering', 'Sales', 'Marketing', 'HR', 'Operations'];

interface DepartmentBaseline {
  baseSalary: number;
  expMultiplier: number;
  baseAttritionChance: number; // 0 to 1
  avgTrainingHours: number;
}

const DEPARTMENT_PROFILES: Record<DepartmentType, DepartmentBaseline> = {
  Engineering: {
    baseSalary: 75000,
    expMultiplier: 4800,
    baseAttritionChance: 0.08,
    avgTrainingHours: 42,
  },
  Sales: {
    baseSalary: 45000,
    expMultiplier: 3800,
    baseAttritionChance: 0.22,
    avgTrainingHours: 22,
  },
  Marketing: {
    baseSalary: 52000,
    expMultiplier: 3200,
    baseAttritionChance: 0.14,
    avgTrainingHours: 26,
  },
  HR: {
    baseSalary: 48000,
    expMultiplier: 2500,
    baseAttritionChance: 0.07,
    avgTrainingHours: 36,
  },
  Operations: {
    baseSalary: 40000,
    expMultiplier: 2200,
    baseAttritionChance: 0.16,
    avgTrainingHours: 18,
  },
};

/**
 * Generates a single employee record with built-in realistic correlations and simulation overrides
 */
export function generateEmployee(
  idNum: number,
  department: DepartmentType,
  salaryBoost: number = 0, // percentage boost (0 - 50)
  trainingBoost: number = 0, // raw hours boost (0 - 30)
  engagementBoost: number = 0 // cultural engagement boost reduces base attrition (0 - 50)
): Employee {
  const profile = DEPARTMENT_PROFILES[department];
  const empId = `EMP-${String(idNum).padStart(3, '0')}`;

  // 1. Generate Experience (skewed towards 1-10 years, some veterans up to 15)
  const expRand = Math.random();
  let experience = 1;
  if (expRand < 0.3) {
    experience = Math.floor(Math.random() * 3) + 1; // 1-3 years
  } else if (expRand < 0.7) {
    experience = Math.floor(Math.random() * 4) + 4; // 4-7 years
  } else if (expRand < 0.9) {
    experience = Math.floor(Math.random() * 4) + 8; // 8-11 years
  } else {
    experience = Math.floor(Math.random() * 4) + 12; // 12-15 years
  }

  // 2. Calculate Salary based on department baselines, experience, and variance
  const baseSalary = profile.baseSalary;
  const experienceValue = experience * profile.expMultiplier;
  const salaryNoise = (Math.random() - 0.5) * 12000; // random fluctuation +/- $6000
  let salary = Math.round(baseSalary + experienceValue + salaryNoise);
  
  // Apply salary boost from simulation controls
  if (salaryBoost > 0) {
    salary = Math.round(salary * (1 + salaryBoost / 100));
  }

  // Ensure minimum wages per department profile
  salary = Math.max(salary, baseSalary - 4000);

  // 3. Generate Attendance Percentage (avg 94%, with some outliers)
  let attendancePercentage = 95;
  const attRand = Math.random();
  if (attRand < 0.08) {
    attendancePercentage = Math.round(72 + Math.random() * 15); // Disengaged: 72% to 87%
  } else if (attRand < 0.25) {
    attendancePercentage = Math.round(88 + Math.random() * 6);  // Average/Needs attention: 88% to 94%
  } else {
    attendancePercentage = Math.round(95 + Math.random() * 5);  // High: 95% to 100%
  }

  // 4. Generate Performance Rating based on Attendance and experience (coupling effect)
  // Base chance distribution
  let perfRoll = Math.random() * 100;
  
  // Apply performance penalties for poor attendance
  if (attendancePercentage < 85) {
    perfRoll -= 35; // heavily penalized
  } else if (attendancePercentage < 92) {
    perfRoll -= 15; // slightly penalized
  } else if (attendancePercentage >= 97) {
    perfRoll += 10; // attendance bonus
  }

  // Experience boost
  perfRoll += (experience * 0.8);

  let performanceRating = 3;
  if (perfRoll < 12) {
    performanceRating = 1; // Low Performer
  } else if (perfRoll < 32) {
    performanceRating = 2; // Below Expectations
  } else if (perfRoll < 75) {
    performanceRating = 3; // Fully Meets Expectations
  } else if (perfRoll < 93) {
    performanceRating = 4; // Exceeds Expectations
  } else {
    performanceRating = 5; // Outstanding Performer
  }

  // 5. Generate Training Hours (department baseline + variance + simulation boost)
  const baseTraining = profile.avgTrainingHours;
  const trainingNoise = Math.round((Math.random() - 0.5) * 16); // +/- 8 hours
  let trainingHours = Math.max(4, Math.round(baseTraining + trainingNoise + trainingBoost));

  // 6. Attrition Modeling: Calculate Attrition Risk Score (0-100)
  let attritionRisk = profile.baseAttritionChance * 100;

  // Attrition Factor: Low Training Hours (under 15 hours is high risk)
  if (trainingHours < 15) {
    attritionRisk += 25;
  } else if (trainingHours > 35) {
    attritionRisk -= 10;
  }

  // Attrition Factor: Low Attendance (sign of disengagement)
  if (attendancePercentage < 88) {
    attritionRisk += 20;
  }

  // Attrition Factor: Low Performance Rating (underperformers are managed out, but also extreme high performers might leave for other offers)
  if (performanceRating === 1) {
    attritionRisk += 35; // high risk (managed out)
  } else if (performanceRating === 2) {
    attritionRisk += 15;
  } else if (performanceRating === 5) {
    attritionRisk += 10; // high performers headhunted
  } else {
    attritionRisk -= 5;  // solid stable performers
  }

  // Attrition Factor: Relative Salary Gap (underpaid compared to the average of their department baseline)
  const expectedAvgSalary = baseSalary + (experience * profile.expMultiplier);
  const salaryRatio = salary / expectedAvgSalary;
  if (salaryRatio < 0.9) {
    attritionRisk += 20; // Underpaid risk
  } else if (salaryRatio > 1.1) {
    attritionRisk -= 15; // Well-paid retention effect
  }

  // Attrition Factor: Tenured risk ("The 3-year itch" - peak turnover is usually years 2-4)
  if (experience >= 2 && experience <= 4) {
    attritionRisk += 15;
  } else if (experience >= 8) {
    attritionRisk -= 12; // highly loyal / veteran
  }

  // Apply cultural engagement boost (reduces risk score by up to 25 points)
  if (engagementBoost > 0) {
    attritionRisk -= (engagementBoost * 0.5);
  }

  // Determine attrition status based on calculated risk score
  let attritionStatus: 'Yes' | 'No' = 'No';
  const finalRoll = Math.random() * 100;

  if (attritionRisk > 75) {
    attritionStatus = finalRoll < 80 ? 'Yes' : 'No';
  } else if (attritionRisk > 50) {
    attritionStatus = finalRoll < 45 ? 'Yes' : 'No';
  } else if (attritionRisk > 30) {
    attritionStatus = finalRoll < 15 ? 'Yes' : 'No';
  } else {
    attritionStatus = finalRoll < 3 ? 'Yes' : 'No'; // baseline residual turn
  }

  return {
    employeeId: empId,
    department,
    salary,
    experience,
    performanceRating,
    attendancePercentage,
    trainingHours,
    attritionStatus,
  };
}

/**
 * Generates an active dataset of employees
 */
export function generateDataset(
  size: number = 150,
  salaryBoost: number = 0,
  trainingBoost: number = 0,
  engagementBoost: number = 0
): Employee[] {
  const dataset: Employee[] = [];
  
  // Allocate headcount across departments proportionally:
  // Engineering: 30%, Sales: 25%, Operations: 20%, Marketing: 15%, HR: 10%
  const departmentAllocation: Record<DepartmentType, number> = {
    Engineering: Math.round(size * 0.30),
    Sales: Math.round(size * 0.25),
    Operations: Math.round(size * 0.20),
    Marketing: Math.round(size * 0.15),
    HR: Math.round(size * 0.10),
  };

  let currentId = 1;
  for (const dept of DEPARTMENTS) {
    const count = departmentAllocation[dept];
    for (let i = 0; i < count; i++) {
      dataset.push(generateEmployee(currentId, dept, salaryBoost, trainingBoost, engagementBoost));
      currentId++;
    }
  }

  // Fill in any rounding discrepancies to match target size
  while (dataset.length < size) {
    const randomDept = DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];
    dataset.push(generateEmployee(currentId, randomDept, salaryBoost, trainingBoost, engagementBoost));
    currentId++;
  }

  // Crop excess
  if (dataset.length > size) {
    return dataset.slice(0, size);
  }

  return dataset;
}

/**
 * Analyzes employee dataset and returns analysis aggregates matching user requested performing operations
 */

// 1. Department-wise Analysis
export function analyzeDepartments(data: Employee[]): DepartmentAnalysis[] {
  return DEPARTMENTS.map(dept => {
    const deptEmployees = data.filter(e => e.department === dept);
    const headcount = deptEmployees.length;

    if (headcount === 0) {
      return {
        department: dept,
        headcount: 0,
        averageSalary: 0,
        averageExperience: 0,
        averagePerformance: 0,
        averageAttendance: 0,
        averageTrainingHours: 0,
        attritionRate: 0,
      };
    }

    const totalSalary = deptEmployees.reduce((sum, e) => sum + e.salary, 0);
    const totalExperience = deptEmployees.reduce((sum, e) => sum + e.experience, 0);
    const totalPerformance = deptEmployees.reduce((sum, e) => sum + e.performanceRating, 0);
    const totalAttendance = deptEmployees.reduce((sum, e) => sum + e.attendancePercentage, 0);
    const totalTrainingHours = deptEmployees.reduce((sum, e) => sum + e.trainingHours, 0);
    const totalAttrited = deptEmployees.filter(e => e.attritionStatus === 'Yes').length;

    return {
      department: dept,
      headcount,
      averageSalary: Math.round(totalSalary / headcount),
      averageExperience: Number((totalExperience / headcount).toFixed(1)),
      averagePerformance: Number((totalPerformance / headcount).toFixed(2)),
      averageAttendance: Number((totalAttendance / headcount).toFixed(1)),
      averageTrainingHours: Number((totalTrainingHours / headcount).toFixed(1)),
      attritionRate: Number(((totalAttrited / headcount) * 100).toFixed(1)),
    };
  });
}

// 2. Attrition Analysis (by key factors: experience, training hours, performance, salary bucket)
export function analyzeAttrition(data: Employee[]): {
  byExperience: AttritionAnalysis[];
  byTraining: AttritionAnalysis[];
  byPerformance: AttritionAnalysis[];
} {
  // Experience Groups: "1-3 Years", "4-7 Years", "8-11 Years", "12+ Years"
  const expGroups = [
    { label: 'Junior (1-3 yrs)', filter: (e: Employee) => e.experience <= 3 },
    { label: 'Mid-Level (4-7 yrs)', filter: (e: Employee) => e.experience >= 4 && e.experience <= 7 },
    { label: 'Senior (8-11 yrs)', filter: (e: Employee) => e.experience >= 8 && e.experience <= 11 },
    { label: 'Principal (12+ yrs)', filter: (e: Employee) => e.experience >= 12 },
  ];

  const byExperience = expGroups.map(grp => {
    const cohort = data.filter(grp.filter);
    const retained = cohort.filter(e => e.attritionStatus === 'No').length;
    const attrited = cohort.filter(e => e.attritionStatus === 'Yes').length;
    const total = cohort.length;
    return {
      category: grp.label,
      retained,
      attrited,
      attritionRate: total > 0 ? Number(((attrited / total) * 100).toFixed(1)) : 0,
    };
  });

  // Training Hours Groups: "<15 hours", "15-30 hours", "30-45 hours", "45+ hours"
  const trainGroups = [
    { label: 'Low (<15 hrs)', filter: (e: Employee) => e.trainingHours < 15 },
    { label: 'Moderate (15-30 hrs)', filter: (e: Employee) => e.trainingHours >= 15 && e.trainingHours <= 30 },
    { label: 'High (31-45 hrs)', filter: (e: Employee) => e.trainingHours > 30 && e.trainingHours <= 45 },
    { label: 'Specialist (45+ hrs)', filter: (e: Employee) => e.trainingHours > 45 },
  ];

  const byTraining = trainGroups.map(grp => {
    const cohort = data.filter(grp.filter);
    const retained = cohort.filter(e => e.attritionStatus === 'No').length;
    const attrited = cohort.filter(e => e.attritionStatus === 'Yes').length;
    const total = cohort.length;
    return {
      category: grp.label,
      retained,
      attrited,
      attritionRate: total > 0 ? Number(((attrited / total) * 100).toFixed(1)) : 0,
    };
  });

  // Performance groups
  const byPerformance = [1, 2, 3, 4, 5].map(rating => {
    const cohort = data.filter(e => e.performanceRating === rating);
    const retained = cohort.filter(e => e.attritionStatus === 'No').length;
    const attrited = cohort.filter(e => e.attritionStatus === 'Yes').length;
    const total = cohort.length;
    
    let label = `${rating} - `;
    if (rating === 1) label += 'Low Performer';
    else if (rating === 2) label += 'Below Expect.';
    else if (rating === 3) label += 'Meets Expect.';
    else if (rating === 4) label += 'Exceeds Expect.';
    else if (rating === 5) label += 'Outstanding';

    return {
      category: label,
      retained,
      attrited,
      attritionRate: total > 0 ? Number(((attrited / total) * 100).toFixed(1)) : 0,
    };
  });

  return { byExperience, byTraining, byPerformance };
}

// 3. Salary Distribution Buckets
export function analyzeSalaryDistribution(data: Employee[]): SalaryBucket[] {
  // Let's create salary buckets from $35k to $155k+ in increments of $20k
  const bucketSpecs = [
    { label: '$35k - $55k', min: 35000, max: 55000 },
    { label: '$55k - $75k', min: 55001, max: 75000 },
    { label: '$75k - $95k', min: 75001, max: 95000 },
    { label: '$95k - $115k', min: 95001, max: 115000 },
    { label: '$115k - $135k', min: 115001, max: 135000 },
    { label: '$135k+', min: 135001, max: 999999 },
  ];

  return bucketSpecs.map(spec => {
    const cohort = data.filter(e => e.salary >= spec.min && e.salary <= spec.max);
    const attritionCount = cohort.filter(e => e.attritionStatus === 'Yes').length;
    return {
      range: spec.label,
      count: cohort.length,
      attritionCount,
    };
  });
}

// 4. Performance Evaluation Details
export function analyzePerformance(data: Employee[]): PerformanceAnalysis[] {
  return [1, 2, 3, 4, 5].map(rating => {
    const cohort = data.filter(e => e.performanceRating === rating);
    const count = cohort.length;

    if (count === 0) {
      return {
        rating,
        count: 0,
        averageExperience: 0,
        averageAttendance: 0,
        averageTrainingHours: 0,
        attritionRate: 0,
      };
    }

    const totalExperience = cohort.reduce((sum, e) => sum + e.experience, 0);
    const totalAttendance = cohort.reduce((sum, e) => sum + e.attendancePercentage, 0);
    const totalTrainingHours = cohort.reduce((sum, e) => sum + e.trainingHours, 0);
    const totalAttrited = cohort.filter(e => e.attritionStatus === 'Yes').length;

    return {
      rating,
      count,
      averageExperience: Number((totalExperience / count).toFixed(1)),
      averageAttendance: Number((totalAttendance / count).toFixed(1)),
      averageTrainingHours: Number((totalTrainingHours / count).toFixed(1)),
      attritionRate: Number(((totalAttrited / count) * 100).toFixed(1)),
    };
  });
}

// 5. Attendance Impact on Performance Analysis
export function analyzeAttendanceImpact(data: Employee[]): AttendanceImpactGroup[] {
  const attendanceGroups = [
    { label: 'Excellent (97%+)', filter: (e: Employee) => e.attendancePercentage >= 97 },
    { label: 'Very Good (94-96%)', filter: (e: Employee) => e.attendancePercentage >= 94 && e.attendancePercentage <= 96 },
    { label: 'Standard (90-93%)', filter: (e: Employee) => e.attendancePercentage >= 90 && e.attendancePercentage <= 93 },
    { label: 'Below Avg (85-89%)', filter: (e: Employee) => e.attendancePercentage >= 85 && e.attendancePercentage <= 89 },
    { label: 'Critical (<85%)', filter: (e: Employee) => e.attendancePercentage < 85 },
  ];

  return attendanceGroups.map(grp => {
    const cohort = data.filter(grp.filter);
    const count = cohort.length;

    if (count === 0) {
      return {
        attendanceRange: grp.label,
        averagePerformance: 0,
        employeeCount: 0,
        attritionRate: 0,
      };
    }

    const totalPerf = cohort.reduce((sum, e) => sum + e.performanceRating, 0);
    const attrited = cohort.filter(e => e.attritionStatus === 'Yes').length;

    return {
      attendanceRange: grp.label,
      averagePerformance: Number((totalPerf / count).toFixed(2)),
      employeeCount: count,
      attritionRate: Number(((attrited / count) * 100).toFixed(1)),
    };
  });
}
