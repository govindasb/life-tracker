import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { VoiceCommitResponseDto } from '../types/voice.types';

interface VoiceCommitResultBannerProps {
  result: VoiceCommitResponseDto;
  onDismiss: () => void;
}

export function VoiceCommitResultBanner({ result, onDismiss }: VoiceCommitResultBannerProps) {
  const parts: string[] = [];
  if (result.habitsSaved > 0) parts.push(`${result.habitsSaved} habit(s)`);
  if (result.foodLogsSaved > 0) parts.push(`${result.foodLogsSaved} food log(s)`);
  if (result.expensesSaved > 0) parts.push(`${result.expensesSaved} expense(s)`);
  if (result.diaryEntriesSaved > 0) parts.push(`${result.diaryEntriesSaved} diary entry(s)`);

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Saved atomically:{' '}
              {parts.length > 0 ? parts.join(' • ') : 'No new rows inserted'}
            </span>
          </div>
          {result.habitsSkipped.length > 0 && (
            <p className="text-emerald-200/80">
              Skipped already-locked habit(s): {result.habitsSkipped.join(', ')}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-1 text-emerald-300/80 transition hover:bg-emerald-500/20"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {result.triggeredAlerts.map((alert) => (
        <div
          key={alert.id}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs ${
            alert.thresholdType === 'EXCEEDED'
              ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
          }`}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            <strong>
              Budget {alert.thresholdType === 'EXCEEDED' ? 'Exceeded' : 'Warning'} ({alert.category}):
            </strong>{' '}
            ${alert.spentAmount.toFixed(2)} of ${alert.limitAmount.toFixed(2)} limit ({alert.billingMonth}).
          </span>
        </div>
      ))}
    </div>
  );
}
