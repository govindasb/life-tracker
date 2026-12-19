import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import {
  DIARY_ENTRY_TYPES,
  getCurrentTimeHHmm,
  getEntryTypeMeta,
  MOOD_OPTIONS,
} from '../shared/diaryFormatters';
import type { DiaryEntryDto, DiaryEntryFormValues } from '../types/diary.types';
import { validateDiaryEntryForm } from '../validators/diaryValidator';

interface DiaryEntryEditorProps {
  selectedDate: string;
  editingEntry: DiaryEntryDto | null;
  onCancelEdit: () => void;
  onSubmit: (values: DiaryEntryFormValues, editingId: number | null) => Promise<void>;
}

function buildInitial(selectedDate: string, editing: DiaryEntryDto | null): DiaryEntryFormValues {
  if (editing) {
    return {
      logDate: editing.logDate,
      entryTime: editing.entryTime.slice(0, 5),
      entryType: editing.entryType,
      moodScore: editing.moodScore,
      content: editing.content ?? '',
    };
  }
  return {
    logDate: selectedDate,
    entryTime: getCurrentTimeHHmm(),
    entryType: 'NOTE',
    moodScore: null,
    content: '',
  };
}

export function DiaryEntryEditor({
  selectedDate,
  editingEntry,
  onCancelEdit,
  onSubmit,
}: DiaryEntryEditorProps) {
  const [values, setValues] = useState<DiaryEntryFormValues>(() =>
    buildInitial(selectedDate, editingEntry),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValues(buildInitial(selectedDate, editingEntry));
    setError(null);
  }, [selectedDate, editingEntry]);

  const typeMeta = getEntryTypeMeta(values.entryType);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateDiaryEntryForm(values);
    if (!validation.valid) {
      setError(Object.values(validation.errors)[0] ?? 'Invalid diary entry.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit(values, editingEntry?.id ?? null);
      if (!editingEntry) {
        setValues({
          logDate: selectedDate,
          entryTime: getCurrentTimeHHmm(),
          entryType: values.entryType,
          moodScore: null,
          content: '',
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save diary entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {DIARY_ENTRY_TYPES.map((type) => {
            const active = values.entryType === type.value;
            return (
              <button
                key={type.value}
                type="button"
                onClick={() => setValues((prev) => ({ ...prev, entryType: type.value }))}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? type.badgeClass
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                {type.label}
              </button>
            );
          })}
        </div>

        <input
          type="time"
          value={values.entryTime}
          onChange={(e) => setValues((prev) => ({ ...prev, entryTime: e.target.value }))}
          className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200 focus:border-sky-500 focus:outline-none [color-scheme:dark]"
          aria-label="Entry time"
        />
      </div>

      <textarea
        rows={2}
        placeholder={typeMeta.placeholder}
        value={values.content}
        onChange={(e) => setValues((prev) => ({ ...prev, content: e.target.value }))}
        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 text-[11px] text-slate-500">Mood:</span>
          {MOOD_OPTIONS.map((mood) => {
            const selected = values.moodScore === mood.score;
            return (
              <button
                key={mood.score}
                type="button"
                onClick={() =>
                  setValues((prev) => ({
                    ...prev,
                    moodScore: prev.moodScore === mood.score ? null : mood.score,
                  }))
                }
                title={mood.label}
                className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                  selected
                    ? mood.badgeClass
                    : 'border-slate-800 bg-slate-900 text-slate-500 hover:border-slate-700 hover:text-slate-300'
                }`}
              >
                {mood.score}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {editingEntry && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
            >
              <X className="h-3 w-3" />
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : editingEntry ? (
              <Save className="h-3.5 w-3.5" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {editingEntry ? 'Update' : 'Add Entry'}
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300">
          {error}
        </p>
      )}
    </form>
  );
}
