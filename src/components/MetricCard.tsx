/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface MetricCardProps {
  id: string;
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  badge?: {
    text: string;
    variant: 'success' | 'warning' | 'error' | 'info';
  };
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  title,
  value,
  description,
  icon: Icon,
  badge,
}) => {
  const getBadgeClass = (variant: 'success' | 'warning' | 'error' | 'info') => {
    switch (variant) {
      case 'success':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'warning':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'error':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'info':
      default:
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    }
  };

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-slate-200 transition-all duration-200"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 tracking-tight">{title}</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">{value}</h3>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl text-slate-600 border border-slate-100">
          <Icon className="w-5 h-5" />
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-4 border-t border-slate-50 pt-3">
        <p className="text-xs text-slate-400 font-normal line-clamp-1">{description}</p>
        {badge && (
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getBadgeClass(badge.variant)}`}>
            {badge.text}
          </span>
        )}
      </div>
    </motion.div>
  );
};
