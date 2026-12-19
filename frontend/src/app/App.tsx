import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';
import { systemService } from './services/systemService';
import type { SystemStatusModel, TabKey } from './types/system.types';
import { HabitsPage } from '../features/habits/pages/HabitsPage';
import { FoodPage } from '../features/food/pages/FoodPage';
import { ExpensesPage } from '../features/expenses/pages/ExpensesPage';
import { DiaryPage } from '../features/diary/pages/DiaryPage';
import { VoicePage } from '../features/voice/pages/VoicePage';

function resolveInitialTab(): TabKey {
  const param = new URLSearchParams(window.location.search).get('tab');
  if (
    param === 'home' ||
    param === 'habits' ||
    param === 'food' ||
    param === 'expenses' ||
    param === 'diary' ||
    param === 'voice'
  ) {
    return param;
  }
  return 'home';
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>(() => resolveInitialTab());
  const [systemStatus, setSystemStatus] = useState<SystemStatusModel | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setStatusError(null);
    try {
      const status = await systemService.getSystemStatus();
      setSystemStatus(status);
    } catch (error) {
      setSystemStatus(null);
      setStatusError(error instanceof Error ? error.message : 'Unable to reach backend API');
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      systemStatus={systemStatus}
      statusError={statusError}
    >
      {activeTab === 'home' && (
        <HomePage
          systemStatus={systemStatus}
          statusError={statusError}
          onRefreshStatus={() => void loadStatus()}
          onSelectTab={setActiveTab}
        />
      )}
      {activeTab === 'habits' && <HabitsPage />}
      {activeTab === 'food' && <FoodPage />}
      {activeTab === 'expenses' && <ExpensesPage />}
      {activeTab === 'diary' && <DiaryPage />}
      {activeTab === 'voice' && <VoicePage />}
    </AppShell>
  );
}
