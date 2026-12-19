import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { fireDesktopBudgetAlerts } from '../../expenses/shared/expenseFormatters';
import { VoiceCommitResultBanner } from '../components/VoiceCommitResultBanner';
import { VoiceConfirmationCard } from '../components/VoiceConfirmationCard';
import { VoiceInputCard } from '../components/VoiceInputCard';
import { voiceService } from '../services/voiceService';
import { getLocalTodayIso } from '../shared/speechRecognition';
import type {
  VoiceCommitPayloadDto,
  VoiceCommitResponseDto,
  VoiceStatusResponseDto,
} from '../types/voice.types';

const EMPTY_DRAFT: VoiceCommitPayloadDto = {
  habits: [],
  foodLogs: [],
  expenses: [],
  diaryEntries: [],
};

export function VoicePage() {
  const [status, setStatus] = useState<VoiceStatusResponseDto | null>(null);
  const [transcript, setTranscript] = useState('');
  const [parsing, setParsing] = useState(false);
  const [committing, setCommitting] = useState(false);

  const [draft, setDraft] = useState<VoiceCommitPayloadDto | null>(null);
  const [draftSummary, setDraftSummary] = useState<string | null>(null);
  const [parseNotice, setParseNotice] = useState<string | null>(null);
  const [commitResult, setCommitResult] = useState<VoiceCommitResponseDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await voiceService.loadStatus();
        setStatus(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load Voice Router status.');
      }
    })();
  }, []);

  const handleParse = async () => {
    setError(null);
    setParseNotice(null);
    setCommitResult(null);
    setParsing(true);
    try {
      const response = await voiceService.parse(transcript, getLocalTodayIso());
      if (response.message) {
        setParseNotice(response.message);
      }
      setDraftSummary(response.summary);
      setDraft({
        habits: response.habits,
        foodLogs: response.foodLogs,
        expenses: response.expenses,
        diaryEntries: response.diaryEntries,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse transcript.');
    } finally {
      setParsing(false);
    }
  };

  const handleOpenManualDraft = () => {
    setError(null);
    setParseNotice(null);
    setCommitResult(null);
    setDraftSummary('Add or edit items across Habits, Food, Expenses, and Diary, then save atomically.');
    setDraft({
      habits: [],
      foodLogs: [],
      expenses: [],
      diaryEntries: [],
    });
  };

  const handleConfirmSave = async () => {
    if (!draft) return;
    setError(null);
    setCommitting(true);
    try {
      const result = await voiceService.commit(draft);
      if (result.triggeredAlerts.length > 0) {
        fireDesktopBudgetAlerts(result.triggeredAlerts);
      }
      setCommitResult(result);
      setDraft(null);
      setDraftSummary(null);
      setTranscript('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save confirmation card.');
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <VoiceInputCard
        transcript={transcript}
        aiConfigured={status?.aiConfigured ?? false}
        statusMessage={
          status?.message ?? 'Loading Voice Router configuration...'
        }
        parsing={parsing}
        onChangeTranscript={setTranscript}
        onParse={() => void handleParse()}
        onOpenManualDraft={handleOpenManualDraft}
      />

      {commitResult && (
        <VoiceCommitResultBanner
          result={commitResult}
          onDismiss={() => setCommitResult(null)}
        />
      )}

      {parseNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>{parseNotice}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {draft && (
        <VoiceConfirmationCard
          summary={draftSummary}
          draft={draft ?? EMPTY_DRAFT}
          habitOptions={status?.habits ?? []}
          budgetCategories={status?.budgetCategories ?? ['Groceries', 'Dining', 'Transport', 'Other']}
          committing={committing}
          onChangeDraft={setDraft}
          onDiscard={() => {
            setDraft(null);
            setDraftSummary(null);
          }}
          onConfirmSave={() => void handleConfirmSave()}
        />
      )}
    </div>
  );
}
