import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';

export const DoctorConsultationPage: React.FC = () => {
  const { navigateTo, addToCart, products, showToast, user } = useApp();

  const [activeTab, setActiveTab] = useState<'rx' | 'vitals' | 'chat'>('rx');
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(615); // 10:15
  const [chatMessages, setChatMessages] = useState<Array<{ sender: string, time: string, text: string }>>([
    { sender: 'Dr. Ananya Mukherjee', time: '10:10', text: 'Good morning Mr. Sharma! I am reviewing your throat inflammation and vitals now.' },
    { sender: 'You', time: '10:12', text: 'Thank you doctor. I have had mild fever for 2 days, around 100.4°F.' }
  ]);
  const [chatInput, setChatInput] = useState('');

  // Call timer simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { sender: 'You', time: formatTimer(timerSeconds), text: chatInput.trim() }
    ]);
    setChatInput('');
  };

  const handleOrderPrescribedMeds = () => {
    const prescribedNames = ['Azithromycin', 'Dolo 650', 'Levocetirizine', 'Betadine'];
    const matchedProducts = prescribedNames
      .map((name) => products.find((product) => product.name.toLowerCase().includes(name.toLowerCase())))
      .filter((product): product is typeof products[number] => Boolean(product));
    if (!matchedProducts.length) {
      showToast('No matching prescribed products are currently available.');
      return;
    }
    matchedProducts.forEach((product) => addToCart(product, 1));
    showToast(`${matchedProducts.length} prescribed medication${matchedProducts.length === 1 ? '' : 's'} added to cart.`);
    navigateTo('cart-checkout', { step: 1 });
  };

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Session Bar */}
      <section className="w-full bg-surface-container-lowest shadow-sm px-4 sm:px-6 py-2.5 border-b border-outline-variant/30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-[12px]">
          <div className="flex items-center flex-wrap gap-3">
            <div className="flex items-center gap-1.5 bg-error-container/40 text-error px-3 py-1 rounded-full shadow-sm font-bold">
              <span className="w-2 h-2 rounded-full bg-error animate-ping"></span>
              <span>LIVE CONSULT</span>
              <span className="font-mono text-[13px] ml-1">{formatTimer(timerSeconds)}</span>
            </div>

            <div className="hidden sm:flex items-center gap-1 bg-secondary-fixed text-primary px-3 py-1 rounded-full font-bold">
              <span className="material-symbols-outlined text-[15px]">verified</span>
              <span>HD 1080p • 24ms Low Latency (DISHA Compliant)</span>
            </div>

            <div className="flex items-center gap-1.5 bg-surface-container-low px-3 py-1 rounded-full font-bold text-on-surface">
              <span className="material-symbols-outlined text-primary text-[16px]">stethoscope</span>
              <span>Dr. Ananya Mukherjee, MD (NMC-68421)</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => showToast('Cellular audio fallback enabled')}
              className="bg-surface-container-low hover:bg-surface-container text-on-surface px-3 py-1 rounded-full font-bold text-[11px]"
            >
              Audio Fallback
            </button>
            <button
              type="button"
              onClick={() => showToast('Family link generated')}
              className="bg-surface-container-low hover:bg-surface-container text-on-surface px-3 py-1 rounded-full font-bold text-[11px]"
            >
              Invite Family
            </button>
          </div>
        </div>
      </section>

      {/* Main Video & Workspace Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Video Stage (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Live Video Canvas */}
            <div className="relative w-full aspect-[4/3] md:aspect-[16/10] bg-inverse-surface rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center border border-outline-variant/30">
              {camOn ? (
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCmAVVjEReMJFUmfzYDtFl9L-t4Ot8h7mdDWrPbMzGSKuMiRHYL8KkhX5GVIgtnaseCczNA9AyDO7IAOSIkwPuseat201yyruJ0s2eGL-P996FZe132b627mAanat4ktd94T8u-EK1-GDAfADt9UcT7Eljie5mekR9vLFYr_IGrL4wxc_wAc6yW5f769ygXT-4-8YGssPo7gh-TBm6E63gDUsqL5EnK7IBtVMoErw"
                  alt="Doctor Video Feed"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center text-inverse-on-surface p-6">
                  <span className="material-symbols-outlined text-[48px] text-primary-fixed mb-2">videocam_off</span>
                  <p className="font-bold">Camera is paused</p>
                </div>
              )}

              {/* Doctor Label Overlay */}
              <div className="absolute top-4 left-4 z-10 bg-inverse-surface/80 backdrop-blur-md px-3 py-1.5 rounded-full text-inverse-on-surface flex items-center gap-2 text-xs font-bold border border-white/10">
                <span className="w-2 h-2 rounded-full bg-primary-fixed animate-ping"></span>
                <span>Dr. Ananya Mukherjee, MD</span>
              </div>

              {/* Patient Self PiP */}
              <div className="absolute bottom-20 right-4 z-20 w-36 sm:w-44 aspect-[4/3] bg-inverse-surface rounded-xl overflow-hidden shadow-2xl ring-2 ring-primary border border-white/20">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBC4ZN8NIhwaybTkn-V-iue4knwNeZbhVuJ8UaVPO9E23Uy04-VfNNKSV2zFp65yC2NCfRlmxz2zog68HKAMso8A6kjCpl6XiYsA6e66KdetaQ3swnNNW9Bu8KcuNR9nWPF_TePUG4uh87fPWOtmr3UdphHBHW0Qn6tLmL6I3fq5MNY0N63WfGT4uzjcxYrg1h6FAf7a9-JWgQjKiKvBOLYjiLyVfFgevuiG5vWHQ"
                  alt="Patient Self View"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-1 left-2 text-[10px] text-white font-bold bg-black/50 px-1 rounded">
                  {user.name ? `You (${user.name.split(' ')[0]})` : 'You'}
                </div>
              </div>

              {/* Floating Action Controls */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 sm:gap-3 bg-inverse-surface/90 backdrop-blur-md px-4 py-2 rounded-full shadow-2xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setMicOn(!micOn)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    micOn ? 'bg-surface-container-high/30 text-white hover:bg-white/20' : 'bg-error text-white'
                  }`}
                  title={micOn ? 'Mute Mic' : 'Unmute Mic'}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {micOn ? 'mic' : 'mic_off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCamOn(!camOn)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    camOn ? 'bg-surface-container-high/30 text-white hover:bg-white/20' : 'bg-error text-white'
                  }`}
                  title={camOn ? 'Turn Video Off' : 'Turn Video On'}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {camOn ? 'videocam' : 'videocam_off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => showToast('Screen sharing diagnostic report...')}
                  className="w-10 h-10 rounded-full bg-surface-container-high/30 text-white hover:bg-white/20 flex items-center justify-center"
                  title="Share Screen"
                >
                  <span className="material-symbols-outlined text-[20px]">present_to_all</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsEndModalOpen(true)}
                  className="bg-error hover:bg-red-700 text-white px-4 py-2 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-md ml-1"
                >
                  <span className="material-symbols-outlined text-[18px]">call_end</span>
                  <span>End &amp; Issue Rx</span>
                </button>
              </div>
            </div>

            {/* Live Clinical AI Scribe Ribbon */}
            <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-primary font-bold text-[12px]">
                  <span className="material-symbols-outlined text-[18px] animate-pulse">auto_awesome</span>
                  <span>Live Telehealth AI Scribe</span>
                </div>
                <span className="text-[10px] text-on-surface-variant font-mono">Realtime Speech-to-EHR</span>
              </div>
              <div className="bg-surface-container-low p-2.5 rounded-xl text-[12px] space-y-1">
                <p className="text-on-surface">
                  <strong className="text-primary">10:14 DR:</strong> "Since you have historical allergy to amoxicillin penicillins, we are prescribing Azithromycin 500mg along with Dolo 650 for symptomatic relief."
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: Clinical Workspace (5 cols) */}
          <div className="lg:col-span-5 bg-surface-container-lowest rounded-2xl shadow-md border border-outline-variant/30 overflow-hidden flex flex-col min-h-[580px]">
            {/* Tab Header */}
            <div className="flex items-center bg-surface-container-low p-1.5 gap-1 border-b border-outline-variant/20">
              {[
                { id: 'rx', label: 'Live Rx & Plan', icon: 'receipt_long' },
                { id: 'vitals', label: 'Vitals & Allergies', icon: 'monitor_heart' },
                { id: 'chat', label: 'In-Call Chat', icon: 'chat' }
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as any)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === t.id
                      ? 'bg-surface-container-lowest text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* TAB 1: Live Rx */}
            {activeTab === 'rx' && (
              <div className="p-4 flex-1 flex flex-col justify-between space-y-4 overflow-y-auto">
                <div className="space-y-3">
                  <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/20 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-primary">NMC Digital Prescription</span>
                      <h4 className="font-bold text-on-surface text-[14px]">Rx #MCR-2026-88194</h4>
                      <p className="text-[11px] text-on-surface-variant">Attending: Dr. Ananya Mukherjee, MD</p>
                    </div>
                    <span className="text-[28px] font-serif font-black text-primary">℞</span>
                  </div>

                  <div className="p-3 bg-primary-fixed/20 rounded-xl text-[12px] space-y-0.5">
                    <span className="font-bold text-primary block">Primary Clinical Diagnosis:</span>
                    <p className="text-on-surface">Acute Pharyngitis &amp; Upper Respiratory Discomfort (ICD-10: J02.9)</p>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-outline uppercase block mb-2">
                      Prescribed Medications (3 Items):
                    </span>
                    <div className="space-y-2">
                      {[
                        { name: 'Azithromycin 500mg Tablet', dose: '1 Tab daily after lunch for 3 days', tag: 'Penicillin safe' },
                        { name: 'Dolo 650mg Paracetamol', dose: '1 Tab SOS for fever > 100°F (Max 3/day)', tag: 'Antipyretic' },
                        { name: 'Levocetirizine 5mg', dose: '1 Tab at bedtime for 5 days', tag: 'Antihistamine' }
                      ].map((med, i) => (
                        <div key={i} className="p-2.5 bg-surface-container-low rounded-xl border border-outline-variant/20 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-on-surface text-[13px]">{med.name}</p>
                            <p className="text-[11px] text-primary font-semibold">{med.dose}</p>
                          </div>
                          <span className="bg-secondary-fixed text-primary text-[10px] font-bold px-2 py-0.5 rounded">
                            {med.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 bg-surface-container-low rounded-xl text-[11px] text-on-surface-variant space-y-1">
                    <span className="font-bold text-on-surface block">Clinical Instructions:</span>
                    <p>Lukewarm saline gargle twice daily. Rest hydration ≥ 3L/day. Follow up if fever persists &gt; 72 hours.</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-outline-variant/20">
                  <button
                    type="button"
                    onClick={handleOrderPrescribedMeds}
                    className="w-full py-3 bg-primary hover:bg-primary-container text-on-primary rounded-xl font-bold text-[13px] shadow-md flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                    <span>Accept Rx &amp; Order for 2-Hr Delivery</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: Vitals & Allergies */}
            {activeTab === 'vitals' && (
              <div className="p-4 flex-1 space-y-4 overflow-y-auto">
                <div className="p-3 bg-error-container/40 rounded-xl space-y-1 border border-error/30">
                  <span className="text-[11px] font-bold text-error uppercase flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">warning</span>
                    Known Drug Allergies Flagged
                  </span>
                  <p className="text-on-error-container text-[12px] font-bold">
                    Penicillins &amp; Amoxicillin (Cutaneous Urticaria documented 2023)
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-surface-container-low rounded-xl">
                    <span className="text-on-surface-variant font-bold">Blood Pressure</span>
                    <p className="text-[16px] font-bold text-on-surface mt-1">122/80 mmHg</p>
                    <span className="text-[10px] text-primary font-bold">Normal Resting</span>
                  </div>
                  <div className="p-3 bg-surface-container-low rounded-xl">
                    <span className="text-on-surface-variant font-bold">SpO2 / Pulse</span>
                    <p className="text-[16px] font-bold text-on-surface mt-1">98% / 76 bpm</p>
                    <span className="text-[10px] text-primary font-bold">Optimal</span>
                  </div>
                  <div className="p-3 bg-surface-container-low rounded-xl">
                    <span className="text-on-surface-variant font-bold">Temperature</span>
                    <p className="text-[16px] font-bold text-on-surface mt-1">99.8°F</p>
                    <span className="text-[10px] text-tertiary font-bold">Low Grade</span>
                  </div>
                  <div className="p-3 bg-surface-container-low rounded-xl">
                    <span className="text-on-surface-variant font-bold">Fasting Glucose</span>
                    <p className="text-[16px] font-bold text-on-surface mt-1">104 mg/dL</p>
                    <span className="text-[10px] text-primary font-bold">Pre-prandial</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: In-call Chat */}
            {activeTab === 'chat' && (
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2 flex-1 overflow-y-auto max-h-80 pr-1 text-xs">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`p-2.5 rounded-xl max-w-[85%] ${
                        msg.sender === 'You'
                          ? 'bg-primary text-on-primary ml-auto rounded-tr-none'
                          : 'bg-surface-container-low text-on-surface rounded-tl-none'
                      }`}
                    >
                      <div className="flex justify-between items-baseline mb-0.5 opacity-80 text-[10px]">
                        <span className="font-bold">{msg.sender}</span>
                        <span>{msg.time}</span>
                      </div>
                      <p>{msg.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-outline-variant/20">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Type clinical question..."
                    className="flex-1 bg-surface-container-low px-3 py-2 rounded-xl text-xs outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-primary text-on-primary px-3 py-2 rounded-xl text-xs font-bold"
                  >
                    Send
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* End Consultation Modal */}
      {isEndModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-md w-full rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]">assignment_turned_in</span>
            </div>
            <div>
              <h3 className="font-headline-sm font-bold text-on-surface text-[18px]">
                End Consultation &amp; Proceed to Order?
              </h3>
              <p className="text-body-sm text-on-surface-variant text-[13px] mt-1">
                Dr. Mukherjee has generated your digital prescription (Rx #MCR-2026-88194). Concluding will dispatch medicines to your doorstep within 2 hours.
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEndModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold hover:bg-surface-container"
              >
                Stay in Call
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEndModalOpen(false);
                  handleOrderPrescribedMeds();
                }}
                className="px-5 py-2 bg-primary text-on-primary rounded-xl text-xs font-bold shadow-sm"
              >
                Complete &amp; Order Meds
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
