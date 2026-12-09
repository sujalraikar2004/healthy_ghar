import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { api } from '../lib/api';

export const AuthPage: React.FC = () => {
  const { showToast, loginWithOtp, verifyRegistrationPhone, requestLoginOtp, register } = useApp();

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [verificationStep, setVerificationStep] = useState<'form' | 'email' | 'phone'>('form');
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'signup' && verificationStep === 'email') {
      setIsVerifying(true);
      try {
        await api.verifyEmail(email, otp);
        setOtp('');
        setVerificationStep('phone');
        showToast('Email verified. Now verify your mobile number.', 'success');
      } catch (error) { showToast(error instanceof Error ? error.message : 'Email verification failed', 'error'); }
      setIsVerifying(false);
      return;
    }
    if (authMode === 'signup' && verificationStep === 'phone') {
      setIsVerifying(true);
      try {
        const activated = await verifyRegistrationPhone(phone, otp);
        if (activated) setOtp('');
      } catch (error) { showToast(error instanceof Error ? error.message : 'Phone verification failed', 'error'); }
      setIsVerifying(false);
      return;
    }
    if (authMode === 'signin' && verificationStep === 'form') {
      if (!identifier.trim()) { showToast('Enter your mobile number or email address', 'error'); return; }
      setIsVerifying(true);
      const ok = await requestLoginOtp(identifier);
      if (ok) { setVerificationStep('phone'); setOtp(''); }
      setIsVerifying(false);
      return;
    }
    if (authMode === 'signin' && verificationStep === 'phone') {
      setIsVerifying(true);
      await loginWithOtp(identifier, otp);
      setIsVerifying(false);
      return;
    }
    setIsVerifying(true);
    if (authMode === 'signup') {
      if (!termsAccepted) {
        showToast('Please accept the terms and privacy policy', 'error');
        setIsVerifying(false);
        return;
      }
      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedPhone = phone.trim();
      if (trimmedName.length < 2) {
        showToast('Enter your full name', 'error');
        setIsVerifying(false);
        return;
      }
      if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
        showToast('Enter a valid email address', 'error');
        setIsVerifying(false);
        return;
      }
      if (!/^(?:\+91\s?|91\s?|0)?[6-9]\d{9}$/.test(trimmedPhone.replace(/[\s().-]/g, ''))) {
        showToast('Enter a valid 10-digit Indian mobile number', 'error');
        setIsVerifying(false);
        return;
      }
      const ok = await register({ fullName: trimmedName, email: trimmedEmail, phone: trimmedPhone, termsAccepted });
      setIsVerifying(false);
      if (ok) { setVerificationStep('email'); setOtp(''); }
      return;
    }
    setIsVerifying(false);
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
                Use your email or Indian mobile number to access orders, teleconsults, and digital prescriptions.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleVerify} className="space-y-4">
                {authMode === 'signup' && verificationStep === 'form' && (
                <>
                  <div>
                    <label className="text-[12px] font-bold block mb-1">Full name</label>
                    <input name="fullName" autoComplete="name" type="text" value={fullName} onChange={e => setFullName(e.target.value)} required className="w-full bg-surface-container-low p-2 rounded-xl text-sm outline-none font-bold" />
                  </div>
                  <div>
                    <label className="text-[12px] font-bold block mb-1">Email address</label>
                    <input name="email" autoComplete="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-surface-container-low p-2 rounded-xl text-sm outline-none font-bold" />
                  </div>
                </>
              )}
              {authMode === 'signup' && verificationStep !== 'form' ? (
                <div>
                  <label className="text-[12px] font-bold block mb-1">{verificationStep === 'email' ? 'Email verification code' : 'Mobile verification code'}</label>
                  <input type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} required className="w-full bg-surface-container-low p-2 rounded-xl text-sm outline-none font-mono font-bold tracking-[0.4em]" />
                  <p className="text-[11px] text-on-surface-variant mt-2">Enter the 6-digit code sent to {verificationStep === 'email' ? email : phone}.</p>
                </div>
              ) : authMode === 'signin' && verificationStep === 'phone' ? (
                <div>
                  <label className="text-[12px] font-bold block mb-1">Login verification code</label>
                  <input type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} required className="w-full bg-surface-container-low p-2 rounded-xl text-sm outline-none font-mono font-bold tracking-[0.4em]" />
                  <p className="text-[11px] text-on-surface-variant mt-2">Enter the 6-digit code sent to {identifier}.</p>
                </div>
              ) : authMode === 'signup' ? (
                <div>
                  <label className="text-[12px] font-bold block mb-1">Mobile Phone Number</label>
                  <div className="flex gap-2">
                    <span className="px-3 py-2 bg-surface-container-low rounded-xl text-xs font-bold flex items-center">
                      🇮🇳 +91
                    </span>
                    <input
                      type="tel"
                      inputMode="tel"
                      placeholder="9876543210"
                      name="phone"
                      autoComplete="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      required
                      className="flex-1 bg-surface-container-low p-2 rounded-xl text-sm font-mono font-bold outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-[12px] font-bold block mb-1">Email or mobile number</label>
                  <input
                    type="text"
                    name="identifier"
                    autoComplete="username"
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value)}
                    placeholder="name@example.com or 9876543210"
                    required
                    className="w-full bg-surface-container-low p-2 rounded-xl text-sm outline-none font-bold"
                  />
                </div>
              )}

              {authMode === 'signin' && verificationStep === 'form' && <p className="text-[11px] text-on-surface-variant">We will send a one-time verification code to your selected contact.</p>}

              <p className="text-[11px] text-on-surface-variant">Your credentials are sent securely to the Healthy Ghar API. Email or phone verification may be required by your account.</p>

              {authMode === 'signup' && verificationStep === 'form' && (
                <label className="flex items-start gap-2 text-[11px] text-on-surface-variant cursor-pointer">
                  <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} className="mt-0.5 accent-primary" />
                  <span>I agree to the Healthy Ghar terms, privacy policy, and healthcare communication consent.</span>
                </label>
              )}

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-3 bg-primary hover:bg-primary-container text-on-primary font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>{isVerifying ? 'Please wait...' : verificationStep !== 'form' ? 'Verify code' : authMode === 'signup' ? 'Send verification codes' : 'Send login code'}</span>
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
