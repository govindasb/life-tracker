import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { DiaryDayPanel } from '../components/DiaryDayPanel';
import { DiaryMonthCalendar } from '../components/DiaryMonthCalendar';
import { DiaryMonthHeader } from '../components/DiaryMonthHeader';
import { diaryService } from '../services/diaryService';
import { getCurrentMonthStr, getTodayIsoDate } from '../shared/diaryFormatters';
import type {
  DiaryDayDetailResponseDto,
  DiaryEntryFormValues,
  DiaryMonthResponseDto,
} from '../types/diary.types';

export function DiaryPage() {
  const [month, setMonth] = useState<string>(() => getCurrentMonthStr());
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIsoDate());

  const [monthData, setMonthData] = useState<DiaryMonthResponseDto | null>(null);
  const [dayDetail, setDayDetail] = useState<DiaryDayDetailResponseDto | null>(null);

  const [loadingMonth, setLoadingMonth] = useState<boolean>(true);
  const [loadingDay, setLoadingDay] = useState<boolean>(true);
  const [deletingEntryId, setDeletingEntryId] = useState<number | null>(null);
  const [disconnecting, setDisconnecting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [gcalNotice, setGcalNotice] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const gcal = params.get('gcal');
    if (gcal === 'connected') return 'Google Calendar connected (read-only).';
    if (gcal === 'error') return 'Google Calendar connection did not complete.';
    return null;
  });

  const fetchMonth = useCallback(async (targetMonth: string) => {
    setLoadingMonth(true);
    setError(null);
    try {
      const data = await diaryService.loadMonthOverview(targetMonth);
      setMonthData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load diary calendar.');
    } finally {
      setLoadingMonth(false);
    }
  }, []);

  const fetchDay = useCallback(async (targetDate: string) => {
    setLoadingDay(true);
    setError(null);
    try {
      const data = await diaryService.loadDayDetail(targetDate);
      setDayDetail(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load daily diary details.');
    } finally {
      setLoadingDay(false);
    }
  }, []);

  useEffect(() => {
    void fetchMonth(month);
  }, [month, fetchMonth]);

  useEffect(() => {
    void fetchDay(selectedDate);
  }, [selectedDate, fetchDay]);

  const handleChangeMonth = (nextMonth: string) => {
    setMonth(nextMonth);
    const today = getTodayIsoDate();
    setSelectedDate(today.startsWith(nextMonth) ? today : `${nextMonth}-01`);
  };

  const handleJumpToday = () => {
    const today = getTodayIsoDate();
    setMonth(today.slice(0, 7));
    setSelectedDate(today);
  };

  const handleSaveEntry = async (values: DiaryEntryFormValues, editingId: number | null) => {
    if (editingId !== null) {
      await diaryService.updateEntry(editingId, values);
    } else {
      await diaryService.createEntry(values);
    }
    await Promise.all([fetchDay(selectedDate), fetchMonth(month)]);
  };

  const handleDeleteEntry = async (id: number) => {
    setDeletingEntryId(id);
    setError(null);
    try {
      await diaryService.deleteEntry(id);
      await Promise.all([fetchDay(selectedDate), fetchMonth(month)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete diary entry.');
    } finally {
      setDeletingEntryId(null);
    }
  };

  const handleDisconnectGoogle = async () => {
    setDisconnecting(true);
    try {
      await diaryService.disconnectGoogleCalendar();
      await Promise.all([fetchMonth(month), fetchDay(selectedDate)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to disconnect Google Calendar.');
    } finally {
      setDisconnecting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DiaryMonthHeader
        month={month}
        googleStatus={monthData?.googleCalendarStatus ?? dayDetail?.googleCalendarStatus ?? null}
        disconnecting={disconnecting}
        onChangeMonth={handleChangeMonth}
        onJumpToday={handleJumpToday}
        onDisconnectGoogle={() => void handleDisconnectGoogle()}
      />

      {gcalNotice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-xs text-sky-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
            <span>{gcalNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setGcalNotice(null)}
            className="rounded-md p-1 text-sky-300/80 transition hover:bg-sky-500/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          {loadingMonth && !monthData ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 py-24 text-sm text-slate-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-400" />
              Loading monthly calendar...
            </div>
          ) : monthData ? (
            <DiaryMonthCalendar
              month={monthData.month}
              days={monthData.days}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          ) : null}
        </div>

        <div className="xl:col-span-5">
          <DiaryDayPanel
            selectedDate={selectedDate}
            detail={dayDetail}
            loading={loadingDay}
            deletingEntryId={deletingEntryId}
            onSaveEntry={handleSaveEntry}
            onDeleteEntry={(id) => void handleDeleteEntry(id)}
          />
        </div>
      </div>
    </div>
  );
}
