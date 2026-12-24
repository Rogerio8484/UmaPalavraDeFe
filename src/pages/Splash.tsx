import { useEffect, useState } from 'react';
import { BrandBibleCrossMark, OliveBranchDivider } from '../components/SacredIllustrations';

interface SplashProps {
  onComplete: () => void;
  durationMs?: number;
}

export function Splash({ onComplete, durationMs = 3000 }: SplashProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setExiting(true);
    }, Math.max(0, durationMs - 380));

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, durationMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [durationMs, onComplete]);

  return (
    <main
      className={`min-h-screen w-full flex flex-col items-center justify-center px-6 bg-[#90C492] dark:bg-[#121212] text-[#142917] dark:text-[#FAFAFA] transition-opacity duration-300 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="max-w-md w-full flex flex-col items-center text-center animate-fade-in">
        <div className="w-20 h-20 rounded-3xl bg-white dark:bg-[#1E2E20] flex items-center justify-center mb-5 border border-[#6FA572]/45 dark:border-[#4CAF50]/25 shadow-md">
          <BrandBibleCrossMark className="w-12 h-12" />
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          Uma palavra de Fé
        </h1>

        <OliveBranchDivider className="mt-3 w-36 h-5" />

        <p className="mt-3 text-sm sm:text-base text-[#1F3B22] dark:text-[#A8A8A4] max-w-xs leading-relaxed">
          Bíblia, Evangelho, Orações, Santo Terço e Santo do Dia para iluminar sua caminhada.
        </p>

        <div
          className="mt-10 flex flex-col items-center gap-4"
          role="status"
          aria-live="polite"
        >
          <div className="relative w-10 h-10 flex items-center justify-center">
            <span className="absolute inset-0 rounded-full border-2 border-[#142917]/20 dark:border-[#2C2C2C]" />
            <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#1E5E24] dark:border-t-[#4CAF50] animate-spin" />
          </div>
          <span className="text-xs font-medium tracking-wide text-[#1F3B22] dark:text-[#A8A8A4]">
            Preparando a Palavra do dia…
          </span>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="mt-10 text-xs font-medium text-[#142917] dark:text-[#A8A8A4] hover:text-[#0B1C0D] dark:hover:text-[#4CAF50] underline underline-offset-4 transition-colors min-h-[44px] px-4 focus-visible:outline-2 focus-visible:outline-[#1E5E24] rounded-lg"
        >
          Entrar agora
        </button>
      </div>
    </main>
  );
}
