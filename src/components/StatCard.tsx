import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  colorClass?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon: Icon,
  colorClass = 'text-red-600 dark:text-red-400'
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-900 hover:border-slate-200 dark:hover:border-slate-800 transition-all duration-250 flex items-center space-x-4 shadow-xs">
      <div className={`p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 ${colorClass}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {value}
        </p>
      </div>
    </div>
  );
};
