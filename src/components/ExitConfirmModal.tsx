import { useEffect } from 'react';
import { LogOut, X } from 'lucide-react';

interface ExitConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ExitConfirmModal({ open, onCancel, onConfirm }: ExitConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCancel();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-fade-in"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="exit-confirm-title"
      aria-describedby="exit-confirm-description"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1C1C1C] border border-[#C8CFC5] dark:border-[#2C2C2C] shadow-2xl overflow-hidden">
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#E8F5E9] dark:bg-[#1E2E20] border border-[#4CAF50]/25 flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5 text-[#2E7D32] dark:text-[#66BB6A]" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={onCancel}
              aria-label="Fechar aviso"
              className="min-w-[40px] min-h-[40px] -mt-1 -mr-1 flex items-center justify-center rounded-xl text-[#5C5C58] dark:text-[#A8A8A4] hover:text-[#1E1E1E] dark:hover:text-[#FAFAFA] hover:bg-[#F2F4F0] dark:hover:bg-[#262626] transition-colors focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <h2
            id="exit-confirm-title"
            className="mt-4 font-serif text-xl sm:text-2xl font-semibold text-[#1E1E1E] dark:text-[#FAFAFA]"
          >
            Deseja fechar o aplicativo?
          </h2>

          <p
            id="exit-confirm-description"
            className="mt-2 text-sm text-[#454A43] dark:text-[#A8A8A4] leading-relaxed"
          >
            Você já está na tela inicial do Uma palavra de Fé. Deseja realmente sair agora?
          </p>

          <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium bg-[#F3F5F1] dark:bg-[#262626] border border-[#C8CFC5] dark:border-[#343434] text-[#1E1E1E] dark:text-[#FAFAFA] hover:bg-[#E7ECE5] dark:hover:bg-[#303030] transition-colors focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Fechar aplicativo</span>
            </button>

            <button
              type="button"
              onClick={onCancel}
              autoFocus
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2E7D32] dark:bg-[#4CAF50] text-white dark:text-[#0E1F10] hover:bg-[#256628] dark:hover:bg-[#5EC062] transition-colors focus-visible:outline-2 focus-visible:outline-[#4CAF50]"
            >
              Continuar no app
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
