import React from 'react';
import { CheckCircle2, Heart, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-[fadeIn_0.2s_ease-out]">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#0B1A33] px-4 py-3 text-white shadow-xl">
        {toast.type === 'wishlist' ? (
          <Heart className="h-4 w-4 shrink-0 fill-rose-400 text-rose-400" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        )}
        <p className="text-xs font-medium leading-snug text-slate-100">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
