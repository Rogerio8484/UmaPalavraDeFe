import { useCallback, useState } from 'react';
import { Splash } from './pages/Splash';
import { Home } from './pages/Home';

function shouldSkipSplash(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => !shouldSkipSplash());

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return <Splash onComplete={handleSplashComplete} durationMs={3000} />;
  }

  return <Home />;
}
