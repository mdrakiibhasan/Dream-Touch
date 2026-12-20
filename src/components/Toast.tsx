import React from 'react';
import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, actionLabel, onAction }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 right-5 z-50 max-w-sm bg-footer text-linen px-4 py-3 rounded-lg shadow-[0_12px_30px_-8px_rgba(17,14,36,0.5)] border border-white/10 flex items-center gap-3 text-sm animate-modal-in"
    >
      <Check className="w-4 h-4 text-[#A9A2F2] shrink-0" />
      <span className="flex-1">{message}</span>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="text-xs font-semibold text-[#C8C2FA] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
