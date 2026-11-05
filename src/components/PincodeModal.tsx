import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { motion, AnimatePresence } from 'motion/react';

interface PincodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_METROS = [
  { city: 'Mumbai', pincode: '400018', area: 'Worli Sea Face (Hyperlocal Hub #04)' },
  { city: 'Delhi NCR', pincode: '110001', area: 'Connaught Place Hub' },
  { city: 'Bengaluru', pincode: '560001', area: 'Indiranagar Central Dispensary' },
  { city: 'Pune', pincode: '411001', area: 'Shivajinagar Express Hub' },
  { city: 'Hyderabad', pincode: '500001', area: 'Banjara Hills Node' },
  { city: 'Kolkata', pincode: '700001', area: 'Park Street Dispatch' }
];

export const PincodeModal: React.FC<PincodeModalProps> = ({ isOpen, onClose }) => {
  const { activePincode, setActivePincode, showToast } = useApp();
  const [inputVal, setInputVal] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleApply = (pin: string, label: string) => {
    if (pin.length !== 6 || !/^\d+$/.test(pin)) {
      setError('Please enter a valid 6-digit Indian PIN code');
      return;
    }
    setActivePincode(`${label} ${pin}`);
    showToast(`Delivery location set to ${label} (${pin})`);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-lg bg-surface-container-lowest rounded-2xl shadow-2xl p-6 relative overflow-hidden"
        >
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[24px]">location_on</span>
              <h3 className="font-headline-sm text-[20px] font-bold text-on-surface">Choose Delivery Location</h3>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <p className="text-body-sm text-on-surface-variant mt-3">
            Select your delivery location to check 2-Hour Hyperlocal express dispatch and cold-chain medicine availability.
          </p>

          <div className="mt-4">
            <label className="text-[12px] font-label-sm font-bold text-on-surface block mb-1">
              Enter 6-Digit Pincode
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={inputVal}
                onChange={e => {
                  setInputVal(e.target.value);
                  setError('');
                }}
                placeholder="e.g. 400018"
                className="flex-1 bg-surface-container-low px-4 py-2.5 rounded-xl font-label-md text-on-surface outline-none focus:ring-2 focus:ring-primary font-mono text-[16px]"
              />
              <button
                type="button"
                onClick={() => handleApply(inputVal, 'Pincode')}
                className="bg-primary hover:bg-primary-container text-on-primary font-label-md px-5 py-2.5 rounded-xl shadow-sm transition-colors"
              >
                Check
              </button>
            </div>
            {error && <p className="text-error text-[12px] font-label-sm mt-1">{error}</p>}
          </div>

          <div className="mt-6">
            <span className="text-[12px] font-label-sm uppercase tracking-wider text-outline block mb-2 font-bold">
              Popular Metro Express Corridors
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {POPULAR_METROS.map((metro) => (
                <button
                  key={metro.pincode}
                  type="button"
                  onClick={() => handleApply(metro.pincode, metro.city)}
                  className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between ${
                    activePincode.includes(metro.pincode)
                      ? 'border-primary bg-primary-fixed/20 shadow-sm'
                      : 'border-outline-variant/40 bg-surface-container-low hover:bg-surface-container'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label-md font-bold text-on-surface text-[13px]">{metro.city}</span>
                    <span className="font-mono text-primary font-bold text-[12px]">{metro.pincode}</span>
                  </div>
                  <span className="text-[11px] text-on-surface-variant line-clamp-1 mt-0.5">{metro.area}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-outline-variant/30 flex items-center justify-between text-[11px] text-on-surface-variant font-label-sm">
            <span className="flex items-center gap-1 text-primary">
              <span className="material-symbols-outlined text-[15px]">electric_bolt</span>
              30+ Indian Metros covered with 2-Hr Delivery
            </span>
            <span>Current: <strong>{activePincode}</strong></span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
