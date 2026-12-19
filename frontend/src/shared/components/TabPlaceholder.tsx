import { Card } from './Card';
import { StatusBadge } from './StatusBadge';

interface TabPlaceholderProps {
  title: string;
  phase: string;
  description: string;
  plannedSteps: string[];
}

export function TabPlaceholder({ title, phase, description, plannedSteps }: TabPlaceholderProps) {
  return (
    <Card className="max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-white">{title}</h2>
        <StatusBadge label={phase} tone="warning" />
      </div>
      <p className="mt-2 text-sm text-slate-300">{description}</p>
      <div className="mt-5 border-t border-slate-800 pt-4">
        <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Build Sequence (Per-Tab Workflow)
        </h3>
        <ol className="mt-3 space-y-2 text-sm text-slate-300">
          {plannedSteps.map((step, index) => (
            <li key={step} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-emerald-400">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
