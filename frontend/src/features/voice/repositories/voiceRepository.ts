import { httpClient } from '../../../shared/api/httpClient';
import type {
  VoiceCommitPayloadDto,
  VoiceCommitResponseDto,
  VoiceParseResponseDto,
  VoiceStatusResponseDto,
} from '../types/voice.types';

export const voiceRepository = {
  getStatus(): Promise<VoiceStatusResponseDto> {
    return httpClient.get<VoiceStatusResponseDto>('/api/voice/status');
  },

  parseTranscript(transcript: string, referenceDate: string): Promise<VoiceParseResponseDto> {
    return httpClient.post<VoiceParseResponseDto>('/api/voice/parse', {
      transcript,
      referenceDate,
    });
  },

  commitDraft(payload: VoiceCommitPayloadDto): Promise<VoiceCommitResponseDto> {
    return httpClient.post<VoiceCommitResponseDto>('/api/voice/commit', payload);
  },
};
