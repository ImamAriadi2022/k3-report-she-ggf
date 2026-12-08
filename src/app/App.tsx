import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useAppStore } from '@/stores/useAppStore';
import { AppRouter } from './router';

export function App() {
  const refreshSession = useAppStore((s) => s.refreshSession);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;
