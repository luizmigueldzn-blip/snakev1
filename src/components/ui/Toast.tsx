import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toasts, onRemove }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-wrap">
      {toasts.map((t) => {
        const cls =
          t.type === 'error'   ? 'toast toast-error'   :
          t.type === 'info'    ? 'toast toast-info'     :
          'toast toast-success';
        const Icon =
          t.type === 'error'   ? AlertCircle :
          t.type === 'info'    ? Info         :
          CheckCircle2;

        return (
          <div key={t.id} className={cls}>
            <Icon className="w-4 h-4 shrink-0" />
            <span className="flex-1 text-[12px] leading-tight">{t.message}</span>
            <button
              onClick={() => onRemove(t.id)}
              className="p-0.5 rounded-lg opacity-60 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
