import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XOctagon } from 'lucide-react';
import { useSimulation } from '../../engine/useSimulation';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useSimulation();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.tone === 'success'
              ? CheckCircle2
              : toast.tone === 'warn'
                ? AlertTriangle
                : toast.tone === 'error'
                  ? XOctagon
                  : Info;

          const accent =
            toast.tone === 'success'
              ? 'border-emerald-400/35 text-emerald-300'
              : toast.tone === 'warn'
                ? 'border-amber-400/35 text-amber-300'
                : toast.tone === 'error'
                  ? 'border-[#FF1744]/50 text-rose-300'
                  : 'border-[#42A5FF]/40 text-[#42A5FF]';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto glass-panel rounded-2xl border p-3.5 flex items-start gap-2.5 ${accent}`}
            >
              <Icon className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-100">{toast.title}</p>
                {toast.detail && (
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">{toast.detail}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-slate-100 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
