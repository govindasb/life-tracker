import { voiceRepository } from '../repositories/voiceRepository';
import type {
  VoiceCommitPayloadDto,
  VoiceCommitResponseDto,
  VoiceParseResponseDto,
  VoiceStatusResponseDto,
} from '../types/voice.types';
import { validateCommitPayload, validateTranscript } from '../validators/voiceValidator';

function normalizeTime(time: string): string {
  return time.length === 5 ? `${time}:00` : time;
}

export const voiceService = {
  async loadStatus(): Promise<VoiceStatusResponseDto> {
    return voiceRepository.getStatus();
  },

  async parse(transcript: string, referenceDate: string): Promise<VoiceParseResponseDto> {
    const err = validateTranscript(transcript);
    if (err) {
      throw new Error(err);
    }
    return voiceRepository.parseTranscript(transcript.trim(), referenceDate);
  },

  async commit(payload: VoiceCommitPayloadDto): Promise<VoiceCommitResponseDto> {
    const err = validateCommitPayload(payload);
    if (err) {
      throw new Error(err);
    }

    const normalized: VoiceCommitPayloadDto = {
      habits: payload.habits,
      foodLogs: payload.foodLogs.map((f) => ({
        ...f,
        consumedTime: normalizeTime(f.consumedTime),
        foodName: f.foodName.trim(),
        notes: f.notes?.trim() || null,
      })),
      expenses: payload.expenses.map((e) => ({
        ...e,
        category: e.category.trim(),
        merchant: e.merchant.trim(),
        notes: e.notes?.trim() || null,
      })),
      diaryEntries: payload.diaryEntries.map((d) => ({
        ...d,
        entryTime: normalizeTime(d.entryTime),
        content: d.content?.trim() || null,
      })),
    };

    return voiceRepository.commitDraft(normalized);
  },
};
