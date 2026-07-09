import React from 'react';

interface BloodGroupBadgeProps {
  group: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BloodGroupBadge: React.FC<BloodGroupBadgeProps> = ({ group, size = 'md' }) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 rounded-lg',
    md: 'text-sm px-3.5 py-1.5 rounded-xl',
    lg: 'text-base px-4.5 py-2 rounded-xl',
  };

  return (
    <span className={`inline-flex items-center justify-center font-bold text-red-700 bg-red-50 dark:bg-red-950/30 dark:text-red-400 border border-red-100 dark:border-red-900/30 tracking-tight ${sizeClasses[size]}`}>
      <span className="mr-1 text-red-500">🩸</span>
      {group}
    </span>
  );
};

