import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import type { HealthConcern } from '../types';
import { PrescriptionUploadModal } from '../components/PrescriptionUploadModal';

const HEALTH_CONCERNS_DATA: HealthConcern[] = [];

export const HealthConcernsPage: React.FC = () => {
  const { navigateTo, showToast } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);

  const filterChips = [
    { id: 'all', label: 'All Concerns (24)' },
    { id: 'chronic', label: 'Chronic Care (Rx)' },
    { id: 'acute', label: 'Acute & Common Ailments' },
    { id: 'wellness', label: 'Lifestyle & Wellness' },
    { id: 'women', label: "Women's Health" },
    { id: 'men', label: "Men's Health" },
    { id: 'senior', label: 'Senior Citizen Care' },
    { id: 'mental', label: 'Mental Well-being' }
  ];

  const filteredConcerns = HEALTH_CONCERNS_DATA.filter(concern => {
    const matchesCat = selectedCategory === 'all' || concern.category === selectedCategory;
    const matchesSearch =
      concern.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      concern.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      concern.topMedicines.some(m => m.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Context Trail */}
      <div className="w-full bg-surface-container-lowest shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between text-body-sm">
          <nav className="flex items-center gap-2 text-on-surface-variant font-medium text-[13px]">
            <button onClick={() => navigateTo('home')} className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">home</span>
              Home
            </button>
            <span className="text-outline-variant">/</span>
            <span className="text-primary font-bold">Health Concerns &amp; Chronic Care Hub</span>
          </nav>
          <div className="hidden md:flex items-center gap-4 text-[12px]">
            <div className="flex items-center gap-1.5 text-primary font-bold bg-surface-container px-2.5 py-1 rounded-full">
              <span className="material-symbols-outlined text-[16px]">verified_user</span>
              <span>100% Genuine Certified Formulations</span>
            </div>
            <div className="flex items-center gap-1 text-on-surface-variant font-medium">
              <span className="material-symbols-outlined text-[16px] text-tertiary">bolt</span>
              <span>Express 2-hr delivery in selected metros</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section with Search & Typography */}
      <section className="w-full bg-gradient-to-b from-surface-container-low via-surface to-background px-4 sm:px-6 pt-10 pb-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-[12px] font-bold">
                <span className="material-symbols-outlined text-[16px]">stethoscope</span>
                <span>Evidence-Based Medicine Directory</span>
                <span className="bg-primary text-on-primary text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                  Updated 2026
                </span>
              </div>

              <h1 className="font-headline-xl text-headline-xl text-on-surface font-extrabold tracking-tight">
                Find Treatments &amp; Healthcare by <span className="text-primary-container">Medical Condition</span>
              </h1>

              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl leading-relaxed text-[15px]">
                Browse clinically vetted medicines, doctor-guided wellness regimens, and diagnostic monitoring devices organized by targeted health concerns, acute symptoms, and chronic care lifestyles.
              </p>

              {/* Search Widget */}
              <div className="pt-2">
                <div className="relative max-w-3xl shadow-md rounded-2xl bg-surface-container-lowest p-1.5 flex items-center gap-2 border border-outline-variant/30">
                  <div className="flex items-center pl-3 text-primary">
                    <span className="material-symbols-outlined text-[24px]">search_insights</span>
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search by condition or symptom (e.g. Hypertension, Diabetes, Hair Fall, Acidity)..."
                    className="w-full bg-transparent border-0 outline-none text-on-surface placeholder:text-outline font-body-md py-2.5 px-2 text-[14px]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (searchQuery) navigateTo('all-medicines', { query: searchQuery });
                    }}
                    className="bg-primary text-on-primary hover:bg-primary-container px-6 py-2.5 rounded-xl font-label-md text-label-md font-bold flex items-center gap-1.5 transition-all shadow-sm shrink-0"
                  >
                    <span>Explore Care</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>

                <div className="flex items-center gap-3 mt-3 text-body-sm text-on-surface-variant px-1 text-[12px]">
                  <span className="font-bold text-on-surface">Trending:</span>
                  <div className="flex flex-wrap gap-2 font-label-sm">
                    {['Type 2 Diabetes', 'Cardiac Wellness', 'Hair Fall', 'GERD & Acidity'].map((trend, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSearchQuery(trend)}
                        className="text-primary hover:underline font-semibold"
                      >
                        {trend}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats Bento Tile */}
            <div className="lg:col-span-4 bg-surface-container-lowest rounded-2xl p-6 shadow-md space-y-4 border border-outline-variant/30">
              <div className="flex items-center justify-between pb-3 bg-surface-container-low rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined">clinical_notes</span>
                  </div>
                  <div>
                    <p className="font-label-sm text-on-surface-variant text-[11px] font-bold">Validated Catalog</p>
                    <p className="font-title-md font-bold text-on-surface text-[17px]">18,500+ Items</p>
                  </div>
                </div>
                <span className="text-primary text-[11px] font-bold bg-primary-fixed/40 px-2.5 py-1 rounded-full">ISO-9001</span>
              </div>

              <div className="space-y-2.5 font-body-sm text-[12px] text-on-surface-variant">
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">check_circle</span>
                  <span>All schedule H, H1 &amp; X drugs verified by licensed clinical pharmacists</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">thermostat</span>
                  <span>Continuous cold-chain temperature guarantee for biologicals &amp; insulin</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">local_pharmacy</span>
                  <span>Free doorstep pharmacist consultation on drug interaction checks</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsRxModalOpen(true)}
                  className="w-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors font-bold text-[13px]"
                >
                  <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                  <span>Upload Rx to Match Condition</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Filter Chips */}
          <div className="mt-8 pt-6 border-t border-outline-variant/20">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {filterChips.map(chip => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setSelectedCategory(chip.id)}
                  className={`px-4 py-2 rounded-full font-label-md text-[13px] shadow-sm whitespace-nowrap transition-all font-bold ${
                    selectedCategory === chip.id
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Emergency / Doctor Consultation Banner Callout */}
      <section className="w-full px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto bg-gradient-to-r from-primary via-primary-container to-inverse-surface rounded-2xl p-6 md:p-8 text-on-primary shadow-xl relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2">
                <span className="bg-error text-on-error font-badge-xs text-badge-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider font-bold animate-pulse">
                  Express Triage
                </span>
                <span className="text-primary-fixed font-label-sm text-[12px] flex items-center gap-1 font-bold">
                  <span className="material-symbols-outlined text-[16px]">schedule</span> Average connect time: 3 mins
                </span>
              </div>
              <h2 className="font-headline-md text-headline-md font-bold tracking-tight text-white">
                Unsure about your symptoms or dosage? Speak with an accredited specialist now.
              </h2>
              <p className="font-body-md text-body-md text-surface-container-highest max-w-2xl text-[14px]">
                Get prompt guidance from registered MD General Physicians, Diabetologists, and Cardiologists before starting any targeted therapy.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 font-label-sm text-[12px] text-surface-container-lowest">
                <div className="flex items-center gap-1.5 font-semibold">
                  <span className="material-symbols-outlined text-primary-fixed text-[18px]">verified</span>
                  <span>NMC Certified Doctors</span>
                </div>
                <div className="flex items-center gap-1.5 font-semibold">
                  <span className="material-symbols-outlined text-primary-fixed text-[18px]">lock</span>
                  <span>100% Confidential &amp; Encrypted</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 justify-end">
              <button
                type="button"
                onClick={() => navigateTo('consultation')}
                className="bg-surface-container-lowest hover:bg-surface-container text-primary font-label-md text-label-md px-5 py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 transition-all font-bold"
              >
                <span className="material-symbols-outlined text-[20px] text-primary">videocam</span>
                <div className="text-left">
                  <p className="text-[10px] text-on-surface-variant uppercase font-bold leading-none">Teleconsult</p>
                  <p className="font-bold text-on-surface text-[14px]">Consult Doctor (₹149)</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setIsRxModalOpen(true)}
                className="bg-primary-fixed hover:bg-primary-fixed-dim text-on-primary-fixed font-label-md text-label-md px-5 py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 transition-all font-bold"
              >
                <span className="material-symbols-outlined text-[20px]">upload_file</span>
                <div className="text-left">
                  <p className="text-[10px] text-on-primary-fixed-variant uppercase font-bold leading-none">Have an Rx?</p>
                  <p className="font-bold text-[14px]">Upload Prescription</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Priority Chronic Conditions Bento */}
      <section className="w-full px-4 sm:px-6 py-8 bg-surface">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-primary font-label-sm text-[12px] uppercase tracking-wider font-bold mb-1">
                <span className="material-symbols-outlined text-[16px]">vital_signs</span>
                Specialized Care Programs
              </div>
              <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface">
                Priority Chronic Care Management
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant text-[14px]">
                Comprehensive regimens, continuous glucose monitoring, cold-chain biologics, and ongoing refill subscriptions.
              </p>
            </div>
            <span className="bg-primary-fixed/50 text-primary px-3 py-1.5 rounded-xl font-label-sm text-[12px] flex items-center gap-1.5 font-bold self-start md:self-auto">
              <span className="material-symbols-outlined text-[16px]">sync</span> Auto-Refill Discount: 15% OFF
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Diabetes Care */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-md hover:shadow-xl transition-all flex flex-col justify-between border border-outline-variant/30">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[28px]">bloodtype</span>
                  </div>
                  <span className="bg-tertiary-fixed text-on-tertiary-fixed font-badge-xs text-badge-xs px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
                    Most Managed
                  </span>
                </div>
                <h3 className="font-title-md text-title-md font-bold text-on-surface">
                  Diabetes Care &amp; Glycemic Control
                </h3>
                <p className="font-body-sm text-on-surface-variant mt-1 mb-4 text-[12px]">
                  Metabolic stabilization, continuous CGMs, insulin pen needles, and specialized neuropathy foot care.
                </p>
                <div className="space-y-2 pt-2 bg-surface-container-low rounded-xl p-3 mb-4">
                  <div className="flex justify-between text-[11px] font-bold text-on-surface-variant">
                    <span>Patient Adherence Rate</span>
                    <span className="text-primary font-bold">94.8%</span>
                  </div>
                  <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: '95%' }}></div>
                  </div>
                </div>
                <div className="text-[12px] text-on-surface-variant mb-4">
                  <span className="font-bold text-on-surface">Top Formulations: </span>
                  Metformin, Glimepiride, Accu-Chek Active Strips, Sitagliptin.
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Diabetes Essentials' })}
                className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md py-2.5 rounded-xl flex items-center justify-center gap-1.5 font-bold shadow-sm text-[13px]"
              >
                <span>Explore Diabetes Care</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>

            {/* Card 2: Cardiac & Hypertension */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-md hover:shadow-xl transition-all flex flex-col justify-between border border-outline-variant/30">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-error">
                    <span className="material-symbols-outlined text-[28px]">cardiology</span>
                  </div>
                  <span className="bg-error-container text-on-error-container font-badge-xs text-badge-xs px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
                    Critical Care
                  </span>
                </div>
                <h3 className="font-title-md text-title-md font-bold text-on-surface">
                  Cardiac &amp; Hypertension
                </h3>
                <p className="font-body-sm text-on-surface-variant mt-1 mb-4 text-[12px]">
                  Vasodilators, digital oscillometric monitors, arterial elasticity support, and low-sodium dietary solutions.
                </p>
                <div className="space-y-2 pt-2 bg-surface-container-low rounded-xl p-3 mb-4">
                  <div className="flex justify-between text-[11px] font-bold text-on-surface-variant">
                    <span>Refill Reliability</span>
                    <span className="text-primary font-bold">98.2%</span>
                  </div>
                  <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: '98%' }}></div>
                  </div>
                </div>
                <div className="text-[12px] text-on-surface-variant mb-4">
                  <span className="font-bold text-on-surface">Top Formulations: </span>
                  Telmisartan 40mg, Amlodipine, Rosuvastatin 10mg, Omron Monitor.
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Cardiovascular & BP' })}
                className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md py-2.5 rounded-xl flex items-center justify-center gap-1.5 font-bold shadow-sm text-[13px]"
              >
                <span>Explore Heart Care</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>

            {/* Card 3: Respiratory & Asthma */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-md hover:shadow-xl transition-all flex flex-col justify-between border border-outline-variant/30">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[28px]">air</span>
                  </div>
                  <span className="bg-secondary-container text-on-secondary-container font-badge-xs text-badge-xs px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
                    Cold Chain
                  </span>
                </div>
                <h3 className="font-title-md text-title-md font-bold text-on-surface">
                  Respiratory &amp; Asthma Relief
                </h3>
                <p className="font-body-sm text-on-surface-variant mt-1 mb-4 text-[12px]">
                  Bronchodilators, metered dose inhalers (MDI), ultrasonic nebulizers, and nocturnal air purification filters.
                </p>
                <div className="space-y-2 pt-2 bg-surface-container-low rounded-xl p-3 mb-4">
                  <div className="flex justify-between text-[11px] font-bold text-on-surface-variant">
                    <span>Temp Controlled Pack</span>
                    <span className="text-primary font-bold">100% Guaranteed</span>
                  </div>
                  <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: '100%' }}></div>
                  </div>
                </div>
                <div className="text-[12px] text-on-surface-variant mb-4">
                  <span className="font-bold text-on-surface">Top Formulations: </span>
                  Budecort 200 Inhaler, Asthalin Respules, Montelukast.
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Respiratory & Asthma' })}
                className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md py-2.5 rounded-xl flex items-center justify-center gap-1.5 font-bold shadow-sm text-[13px]"
              >
                <span>Explore Respiratory Care</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>

            {/* Card 4: Thyroid Care */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-md hover:shadow-xl transition-all flex flex-col justify-between border border-outline-variant/30">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[28px]">vital_signs</span>
                  </div>
                  <span className="bg-surface-container-highest text-on-surface-variant font-badge-xs text-badge-xs px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
                    Endocrine
                  </span>
                </div>
                <h3 className="font-title-md text-title-md font-bold text-on-surface">
                  Thyroid &amp; Hormonal Balance
                </h3>
                <p className="font-body-sm text-on-surface-variant mt-1 mb-4 text-[12px]">
                  Levothyroxine titration supplies, Hashimoto support, T3/T4 metabolic boosters, and selenium cellular defense.
                </p>
                <div className="space-y-2 pt-2 bg-surface-container-low rounded-xl p-3 mb-4">
                  <div className="flex justify-between text-[11px] font-bold text-on-surface-variant">
                    <span>Dose Auto-Calibration</span>
                    <span className="text-primary font-bold">Active</span>
                  </div>
                  <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: '90%' }}></div>
                  </div>
                </div>
                <div className="text-[12px] text-on-surface-variant mb-4">
                  <span className="font-bold text-on-surface">Top Formulations: </span>
                  Thyronorm 50/100mcg, Eltroxin, Selenium 200mcg.
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Diabetes & Endocrinology' })}
                className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md py-2.5 rounded-xl flex items-center justify-center gap-1.5 font-bold shadow-sm text-[13px]"
              >
                <span>Explore Thyroid Care</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Symptom Mosaic Grid */}
      <section className="w-full px-4 sm:px-6 py-8 bg-surface-container-low">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-primary font-label-sm text-[12px] uppercase tracking-wider font-bold">
                Immediate Symptom Relief
              </span>
              <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
                Shop by Daily Symptoms &amp; Acute Concerns
              </h2>
            </div>
            <span className="font-body-sm text-on-surface-variant text-[12px] hidden sm:block">
              {filteredConcerns.length} targeted pathways available
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredConcerns.map((concern) => (
              <div
                key={concern.id}
                onClick={() => navigateTo('all-medicines', { query: concern.name })}
                className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between border border-outline-variant/30 cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                      <span className="material-symbols-outlined text-[22px]">{concern.icon}</span>
                    </div>
                    <span className="text-[11px] text-outline font-bold">{concern.itemCount}+ Products</span>
                  </div>
                  <h4 className="font-title-md text-title-md font-bold text-on-surface group-hover:text-primary transition-colors text-[16px]">
                    {concern.name}
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5 leading-relaxed text-[12px]">
                    {concern.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between text-primary font-label-sm text-[12px] font-bold">
                  <span>Browse medicines</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preventive Diagnostics Packages */}
      <section className="w-full px-4 sm:px-6 py-8 bg-surface">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-primary font-label-sm text-[12px] uppercase tracking-wider font-bold">
                Certified Home Phlebotomy
              </span>
              <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
                Preventive Diagnostics &amp; Condition Screening
              </h2>
            </div>
            <span className="bg-primary-fixed/40 text-primary px-3 py-1 rounded-full text-[12px] font-bold">
              Home Sample Pickup in 60 Mins
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Comprehensive Full Body Health Checkup', params: '84 Parameters', price: 899, mrp: 2499, tag: 'Best Value', desc: 'Liver, Kidney, Lipid Profile, Thyroid, Complete Hemogram, Vitamin D & B12.' },
              { title: 'Advanced Cardiac Risk Profile', params: '18 Parameters', price: 1299, mrp: 3200, tag: 'Heart Risk', desc: 'High-Sensitivity CRP (hs-CRP), Apolipoprotein A1 & B, Homocysteine.' },
              { title: 'Diabetes Reversal Screening Panel', params: '6 Parameters', price: 599, mrp: 1400, tag: 'Diabetic Care', desc: 'HbA1c Glycated Hemoglobin, Fasting Blood Glucose, Urine Microalbumin.' },
              { title: 'Thyroid Complete Profile (T3, T4, TSH)', params: '3 Parameters', price: 299, mrp: 750, tag: 'Metabolism', desc: 'Ultrasensitive TSH, Free Thyroxine (T4), Total Triiodothyronine (T3).' }
            ].map((test, idx) => (
              <div
                key={idx}
                className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between border border-outline-variant/30"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                      {test.tag}
                    </span>
                    <span className="text-primary font-bold text-[12px]">{test.params}</span>
                  </div>
                  <h4 className="font-title-md text-title-md font-bold text-on-surface text-[16px]">
                    {test.title}
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 mb-4 text-[12px]">
                    {test.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-outline-variant/30 flex items-center justify-between">
                  <div>
                    <span className="text-body-sm text-outline line-through text-[12px]">₹{test.mrp}</span>
                    <p className="font-headline-sm text-headline-sm font-extrabold text-primary leading-none text-[20px]">
                      ₹{test.price}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast(`Booked ${test.title} home phlebotomy slot!`)}
                    className="bg-primary hover:bg-primary-container text-on-primary font-label-md px-4 py-2 rounded-xl shadow-sm transition-colors font-bold text-[13px]"
                  >
                    Book Test
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PrescriptionUploadModal isOpen={isRxModalOpen} onClose={() => setIsRxModalOpen(false)} />
    </div>
  );
};
