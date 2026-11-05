import React from 'react';
import { useApp } from '../store/AppContext';
import { motion, AnimatePresence } from 'motion/react';

export const ToastNotification: React.FC = () => {
  const { toast } = useApp();

  return (
    <AnimatePresence>
      {toast.visible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-6 right-6 z-[100] max-w-md flex items-center gap-space-sm bg-primary text-on-primary px-space-md py-3.5 rounded-xl shadow-2xl border border-primary-fixed/30 backdrop-blur-md"
        >
          <div className="w-9 h-9 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">
              {toast.type === 'error' ? 'error' : toast.type === 'info' ? 'info' : 'check_circle'}
            </span>
          </div>
          <div className="min-w-0 pr-2">
            <p className="font-label-md text-surface-container-lowest text-[14px] leading-tight font-bold">
              {toast.message}
            </p>
            <p className="font-body-sm text-primary-fixed text-[11px] mt-0.5">
              100% Genuine Certified • Express Cold-Chain Logistics
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
