import { systemRepository } from '../repositories/systemRepository';
import { SystemStatusModel } from '../types/system.types';

export const systemService = {
  async getSystemStatus(): Promise<SystemStatusModel> {
    const dto = await systemRepository.fetchStatus();
    return new SystemStatusModel(dto);
  },
};
