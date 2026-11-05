import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { motion, AnimatePresence } from 'motion/react';

export const PrescriptionFloatingButton: React.FC = () => {
  const { openRxModal, activePage } = useApp();
  const [isHovered, setIsHovered] = useState(false);

  // Hide in live consultation video call
  if (activePage === 'consultation') return null;

  return (
    <aside aria-label="Quick prescription upload" className="hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end">
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="mb-2 bg-slate-900/95 backdrop-blur-md text-white px-3.5 py-2 rounded-2xl shadow-2xl border border-white/20 text-xs flex items-center gap-2.5 max-w-xs pointer-events-none"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <div className="leading-tight">
              <p className="font-extrabold text-primary-fixed text-[11px]">Instant Rx Ordering</p>
              <p className="text-[10px] text-white/80">Photo / PDF / WhatsApp • 2-Hr Doorstep Delivery</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={openRxModal}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="group relative flex items-center gap-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white pl-3.5 pr-4 py-2.5 sm:py-3 rounded-full shadow-2xl hover:shadow-emerald-500/30 border border-white/30 transition-all cursor-pointer"
        aria-label="Upload Doctor Prescription"
      >
        {/* Glow effect */}
        <span className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 opacity-40 group-hover:opacity-100 blur-sm transition-opacity" />

        <div className="relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/20 backdrop-blur-md text-white shrink-0 shadow-inner">
          <span className="material-symbols-outlined text-[18px] sm:text-[20px] group-hover:rotate-12 transition-transform">
            receipt_long
          </span>
        </div>

        <div className="relative text-left leading-none pr-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs sm:text-sm font-extrabold tracking-tight">Upload Rx</span>
            <span className="bg-emerald-400 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider">
              Fast
            </span>
          </div>
          <span className="hidden sm:inline-block text-[10px] text-emerald-100/90 font-medium mt-0.5">
            Reviewed in 5 mins
          </span>
        </div>
      </motion.button>
    </aside>
  );
};
