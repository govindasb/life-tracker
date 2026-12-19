import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className = '', onClick }: CardProps) {
  const interactiveClasses = onClick
    ? 'cursor-pointer transition-all hover:border-emerald-500/50 hover:bg-slate-900/90'
    : '';

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-sm backdrop-blur ${interactiveClasses} ${className}`}
    >
      {children}
    </div>
  );
}
