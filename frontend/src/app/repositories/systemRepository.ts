import { httpClient } from '../../shared/api/httpClient';
import type { SystemStatusDto } from '../types/system.types';

export const systemRepository = {
  fetchStatus(): Promise<SystemStatusDto> {
    return httpClient.get<SystemStatusDto>('/api/system/status');
  },
};
