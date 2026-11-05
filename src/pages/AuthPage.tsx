import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';

export const AuthPage: React.FC = () => {
  const { navigateTo, switchUserRole, showToast } = useApp();

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [method, setMethod] = useState<'phone' | 'abha'>('phone');
  const [phone, setPhone] = useState('98450 12890');
  const [otp, setOtp] = useState(['4', '8', '2', '9', '', '']);
  const [timer, setTimer] = useState(28);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(t => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) val = val.slice(-1);
    const nextOtp = [...otp];
    nextOtp[index] = val;
    setOtp(nextOtp);

    // Auto-advance
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      showToast('Authenticated successfully via ABDM Health Gateway!', 'success');
      navigateTo('home');
    }, 1000);
  };

  const handleDemoLogin = (role: 'customer' | 'admin') => {
    switchUserRole(role);
  };

  return (
    <div className="min-h-[calc(100vh-148px)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-surface-container-low">
      <div className="w-full max-w-6xl bg-surface-container-lowest rounded-2xl shadow-xl overflow-hidden flex flex-col lg:flex-row border border-outline-variant/30">
        {/* LEFT PANE: Clinical Assurance & Trust */}
        <div className="w-full lg:w-5/12 bg-primary p-8 sm:p-10 text-on-primary flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-6 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm font-bold">
                <span className="material-symbols-outlined text-2xl">local_pharmacy</span>
              </div>
              <div>
                <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-primary block leading-none">
                  Healthy Ghar
                </span>
                <span className="text-[11px] text-primary-fixed-dim uppercase tracking-wider block mt-1 font-bold">
                  Online Pharmacy &amp; Care
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container text-[11px] font-bold">
                <span className="material-symbols-outlined text-sm">verified_user</span>
                Govt. Verified Healthcare Gateway
              </span>
              <h1 className="font-headline-md text-headline-md font-bold text-on-primary leading-tight text-[24px]">
                India's Premier Digital Healthcare &amp; Cold-Chain Dispensary
              </h1>
              <p className="font-body-md text-primary-fixed-dim leading-relaxed text-[13px]">
                Serving 4.8 million verified families across 19,000+ pincodes with temperature-monitored pharmaceutical logistics.
              </p>
            </div>

            {/* Regulatory chips */}
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="px-3 py-1 rounded-lg bg-surface-container-lowest/15 backdrop-blur-sm">
                🔒 256-Bit DISHA &amp; HIPAA
              </span>
              <span className="px-3 py-1 rounded-lg bg-surface-container-lowest/15 backdrop-blur-sm">
                🏥 CDSCO Regulated
              </span>
              <span className="px-3 py-1 rounded-lg bg-surface-container-lowest/15 backdrop-blur-sm">
                🪪 ABHA M1/M2/M3 Ready
              </span>
            </div>

            {/* Perks list */}
            <div className="space-y-3 pt-2 text-[13px]">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-primary-fixed text-[20px] shrink-0 mt-0.5">video_camera_front</span>
                <div>
                  <p className="font-bold">1-Click Teleconsultations</p>
                  <p className="text-[11px] text-primary-fixed-dim">Instant connect with AIIMS &amp; Apollo certified specialists</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-primary-fixed text-[20px] shrink-0 mt-0.5">thermostat</span>
                <div>
                  <p className="font-bold">Real-Time Cold-Chain Tracking (2°C - 8°C)</p>
                  <p className="text-[11px] text-primary-fixed-dim">Insulin and biologicals delivered with live sensor telemetry</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-primary-fixed text-[20px] shrink-0 mt-0.5">receipt_long</span>
                <div>
                  <p className="font-bold">Encrypted Rx Vault &amp; 20% Auto-Savings</p>
                  <p className="text-[11px] text-primary-fixed-dim">Centralized chronic prescription management with refills</p>
                </div>
              </div>
            </div>
          </div>

          {/* Physician Quote */}
          <div className="mt-8 pt-4 bg-primary-container/40 rounded-xl p-4 backdrop-blur-sm border border-white/10 text-xs">
            <div className="flex items-center gap-3">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCcbv4guYn_sOI2rtNttVPcTZNn6Sq8_Bix84WN3pp7Wi-_SIS2L8URs3ip9TblfphQ1sZ0vqzfDSQLWVJRsdtTRcLH7Wa-pbsZATvHEEgKD3yfKOE8wTtqgkcRGpJSjhEKvwcFddQJPTNml8TUF7fje0Lzj2htChe9txQvIk5BO2NzRLqe8O1pAkIbs9_RTgGlAny3AyzsFu4iIAksTnOY0hpzlG9yz3M-MVJDqA"
                alt="Dr. Ananya Mukherjee"
                className="w-10 h-10 rounded-full object-cover shrink-0"
              />
              <div>
                <p className="font-bold text-[13px]">Dr. Ananya Mukherjee, MD</p>
                <p className="text-primary-fixed-dim text-[11px]">Director of Telepharmacy &amp; Clinical Safety</p>
              </div>
            </div>
            <p className="italic text-[11px] mt-2 opacity-90">
              “Every prescription uploaded is verified by a licensed pharmacist before cold-chain dispatch. Patient privacy is mathematically guaranteed.”
            </p>
          </div>
        </div>

        {/* RIGHT PANE: Interactive Authentication Module */}
        <div className="w-full lg:w-7/12 p-8 sm:p-10 bg-surface-container-lowest flex flex-col justify-between">
          <div className="max-w-md mx-auto w-full space-y-5">
            {/* Mode Switcher */}
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
              <div className="p-1 rounded-xl bg-surface-container-low flex items-center gap-1 w-full max-w-xs">
                <button
                  type="button"
                  onClick={() => setAuthMode('signin')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    authMode === 'signin' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    authMode === 'signup' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant'
                  }`}
                >
                  Register
                </button>
              </div>
              <span className="text-[11px] font-bold text-primary bg-primary-fixed/30 px-2.5 py-1 rounded-full">
                ABDM Verified
              </span>
            </div>

            {/* Heading */}
            <div>
              <h2 className="font-headline-sm font-bold text-on-surface text-[20px]">
                {authMode === 'signin' ? 'Welcome back to Healthy Ghar' : 'Create Patient Account'}
              </h2>
              <p className="text-[12px] text-on-surface-variant mt-0.5">
                Enter your Indian mobile number to access orders, teleconsults, and digital prescriptions.
              </p>
            </div>

            {/* Quick Demo Shortcuts Banner */}
            <div className="bg-secondary-fixed/50 p-3 rounded-xl space-y-2 border border-outline-variant/30">
              <span className="text-[11px] font-bold uppercase text-primary block">
                ⚡ Instant Demo Login Shortcuts:
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('customer')}
                  className="flex-1 py-1.5 bg-surface-container-lowest hover:bg-surface text-on-surface rounded-lg text-[11px] font-bold shadow-sm transition-colors border border-outline-variant/20"
                >
                  👤 Login as Patient (Rajesh)
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('admin')}
                  className="flex-1 py-1.5 bg-primary text-on-primary hover:bg-primary-container rounded-lg text-[11px] font-bold shadow-sm transition-colors"
                >
                  💊 Login as Pharmacist Admin
                </button>
              </div>
            </div>

            {/* Method Tabs */}
            <div className="flex gap-4 border-b border-outline-variant/20 pb-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMethod('phone')}
                className={`pb-1 ${method === 'phone' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant'}`}
              >
                Mobile (OTP)
              </button>
              <button
                type="button"
                onClick={() => setMethod('abha')}
                className={`pb-1 ${method === 'abha' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant'}`}
              >
                ABHA ID / Email
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleVerify} className="space-y-4">
              {method === 'phone' ? (
                <div>
                  <label className="text-[12px] font-bold block mb-1">Mobile Phone Number</label>
                  <div className="flex gap-2">
                    <span className="px-3 py-2 bg-surface-container-low rounded-xl text-xs font-bold flex items-center">
                      🇮🇳 +91
                    </span>
                    <input
                      type="text"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="flex-1 bg-surface-container-low p-2 rounded-xl text-sm font-mono font-bold outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-[12px] font-bold block mb-1">ABHA Health ID or Email</label>
                  <input
                    type="text"
                    defaultValue="rajesh.sharma@abdm"
                    className="w-full bg-surface-container-low p-2 rounded-xl text-sm outline-none font-bold"
                  />
                </div>
              )}

              {/* 6 Digit OTP Boxes */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold">Enter 6-Digit Code</span>
                  <span className="text-[11px] text-on-surface-variant">
                    {timer > 0 ? (
                      `Resend in 00:${String(timer).padStart(2, '0')}`
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setTimer(28);
                          showToast('Fresh OTP dispatched to mobile');
                        }}
                        className="text-primary font-bold hover:underline"
                      >
                        Resend Code
                      </button>
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-2">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-input-${idx}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(idx, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(idx, e)}
                      className="h-12 text-center text-lg font-bold bg-surface-container-low rounded-xl outline-none focus:ring-2 focus:ring-primary shadow-sm"
                    />
                  ))}
                </div>

                <div className="flex justify-between items-center pt-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => showToast('Dispatched verification token via verified WhatsApp bot')}
                    className="text-primary font-bold hover:underline flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[14px]">chat</span>
                    <span>Get OTP on WhatsApp</span>
                  </button>
                  <span className="text-on-surface-variant">256-Bit Encrypted</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-3 bg-primary hover:bg-primary-container text-on-primary font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>{isVerifying ? 'Verifying with ABDM Gateway...' : 'Verify OTP & Continue'}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </form>

            <div className="pt-2 text-center text-[11px] text-on-surface-variant leading-relaxed">
              By proceeding, you agree to statutory CDSCO telepharmacy protocols and ABHA health data exchange guidelines.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
