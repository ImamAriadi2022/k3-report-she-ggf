import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { initializeSeedData } from '@/mocks/seedData';
import { AppRouter } from './router';

export function App() {
  useEffect(() => {
    initializeSeedData();
  }, []);

  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;
