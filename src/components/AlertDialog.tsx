import { useEffect } from 'react';

export interface AlertButton {
  text: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary';
}

export interface AlertState {
  title: string;
  message?: string;
  buttons?: AlertButton[];
}

interface AlertDialogProps {
  alert: AlertState | null;
  onClose: () => void;
}

export function AlertDialog({ alert, onClose }: AlertDialogProps) {
  useEffect(() => {
    if (!alert) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [alert, onClose]);

  if (!alert) return null;

  const buttons: AlertButton[] =
    alert.buttons && alert.buttons.length > 0
      ? alert.buttons
      : [{ text: 'OK', variant: 'primary' }];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alert-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xs rounded-xl border border-[#2B3139] bg-[#1E2329] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="alert-dialog-title"
          className="text-base font-bold text-[#F3BA2F]"
        >
          {alert.title}
        </h2>
        {alert.message && (
          <p className="mt-2 text-sm leading-relaxed text-neutral-300">
            {alert.message}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2.5">
          {buttons.map((btn, idx) => {
            const isPrimary =
              btn.variant === 'primary' ||
              (btn.variant === undefined && idx === 0 && buttons.length === 1) ||
              (btn.variant === undefined && btn.text !== 'Cancel');
            return (
              <button
                key={`${btn.text}-${idx}`}
                type="button"
                onClick={() => {
                  onClose();
                  btn.onPress?.();
                }}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition-opacity hover:opacity-90 active:opacity-80 ${
                  isPrimary
                    ? 'bg-[#F3BA2F] text-black'
                    : 'border border-[#444] bg-[#222] text-white'
                }`}
              >
                {btn.text}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
