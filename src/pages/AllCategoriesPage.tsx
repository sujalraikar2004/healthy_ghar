import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { PrescriptionUploadModal } from '../components/PrescriptionUploadModal';

export const AllCategoriesPage: React.FC = () => {
  const { navigateTo, showToast } = useApp();
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');

  const letterMolecules: Record<string, string[]> = {
    A: ['Amoxicillin (54 brands)', 'Atorvastatin (62 brands)', 'Azithromycin (48 brands)', 'Amlodipine (71 brands)', 'Aceclofenac (39 brands)'],
    B: ['Budesonide (28 brands)', 'Biotin (34 brands)', 'Betamethasone (19 brands)', 'Bacillus Clausii (15 brands)'],
    C: ['Clavulanic Acid (54 brands)', 'Cefixime (42 brands)', 'Calcium Carbonate (68 brands)', 'Cetirizine (82 brands)'],
    D: ['Diclofenac (91 brands)', 'Doxycycline (33 brands)', 'Dapagliflozin (24 brands)', 'Dydrogesterone (12 brands)'],
    E: ['Erythromycin (14 brands)', 'Escitalopram (38 brands)', 'Esomeprazole (45 brands)', 'Etoricoxib (29 brands)'],
    M: ['Metformin (112 brands)', 'Montelukast (58 brands)', 'Methylcobalamin (74 brands)', 'Minoxidil (26 brands)'],
    P: ['Paracetamol (148 brands)', 'Pantoprazole (88 brands)', 'Pregabalin (31 brands)', 'Propranolol (22 brands)'],
    T: ['Telmisartan (78 brands)', 'Thyroxine (41 brands)', 'Torsemide (18 brands)', 'Teneligliptin (35 brands)'],
    V: ['Vildagliptin (42 brands)', 'Vitamin D3 (95 brands)', 'Vitamin C (62 brands)', 'Voglibose (28 brands)']
  };

  const departments = [
    { id: 'dept-rx', name: 'Prescription Medicines (Rx)', icon: 'prescriptions', count: '14.2k items', description: 'Regulated pharmaceutical tablets, capsules, injectables, and syrups.' },
    { id: 'dept-otc', name: 'OTC & First Aid', icon: 'medication', count: '6,450 items', description: 'Immediate daily analgesics, antiseptics, antacids, and fever relievers.' },
    { id: 'dept-vitamins', name: 'Vitamins & Supplements', icon: 'vital_signs', count: '5,120 items', description: 'Multivitamins, Calcium D3, Omega-3 fish oils, and active minerals.' },
    { id: 'dept-ayurveda', name: 'Ayurveda & Herbal', icon: 'eco', count: '3,890 items', description: 'Chyawanprash, Pure Shilajit, Ashwagandha, and organic herbal juices.' },
    { id: 'dept-dermatology', name: 'Personal Care & Derma', icon: 'spa', count: '4,310 items', description: 'Dermatologist verified sunscreens, gentle cleansers, and body care.' },
    { id: 'dept-diabetes', name: 'Diabetes Management', icon: 'bloodtype', count: '1,840 items', description: 'CGM sensors, glucometers, test strips, and glycemic control.' },
    { id: 'dept-homeopathy', name: 'Homeopathy & Natural', icon: 'water_drop', count: '2,150 items', description: 'SBL, Schwabe, and Wheezal classical dilutions and drops.' },
    { id: 'dept-devices', name: 'Medical Devices & Monitors', icon: 'medical_services', count: '980 items', description: 'Digital BP monitors, pulse oximeters, nebulizers, and thermometers.' }
  ];

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Ambient Glow */}
      <div className="relative w-full overflow-hidden bg-surface-container-low py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-space-xs text-body-sm text-on-surface-variant text-[13px]">
            <button onClick={() => navigateTo('home')} className="hover:text-primary transition-colors flex items-center gap-1 font-semibold">
              <span className="material-symbols-outlined text-[16px]">home</span>
              <span>Home</span>
            </button>
            <span className="text-outline">/</span>
            <span className="font-label-sm text-on-surface font-bold">Browse All Healthcare &amp; Pharmacy Departments</span>
          </nav>

          {/* Category Hero Section */}
          <div className="bg-surface-container-lowest rounded-2xl p-6 lg:p-8 shadow-sm border border-outline-variant/30">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
              <div className="max-w-3xl space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-label-sm uppercase tracking-wide font-bold">
                  <span className="material-symbols-outlined text-[14px]">category</span>
                  <span>12 Departments • 120+ Sub-Categories</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-bold">
                  Explore All Categories &amp; Departments
                </h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed text-[15px]">
                  Over 45,000+ authentic medicines, nutritional supplements, therapeutic personal care, and specialized medical devices certified by licensed pharmacists.
                </p>
              </div>

              {/* Quick Stat Capsule */}
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 lg:w-64 shrink-0">
                <div className="p-3 bg-surface-container-low rounded-xl text-left border border-outline-variant/30">
                  <span className="text-[11px] text-on-surface-variant uppercase font-label-sm block font-bold">Authenticity</span>
                  <span className="font-title-md text-title-md font-bold text-primary flex items-center gap-1">
                    <span className="material-symbols-outlined text-[18px]">verified</span> 100% Genuine
                  </span>
                </div>
                <div className="p-3 bg-surface-container-low rounded-xl text-left border border-outline-variant/30">
                  <span className="text-[11px] text-on-surface-variant uppercase font-label-sm block font-bold">Express Logistics</span>
                  <span className="font-title-md text-title-md font-bold text-tertiary flex items-center gap-1">
                    <span className="material-symbols-outlined text-[18px]">bolt</span> Under 2 Hours
                  </span>
                </div>
              </div>
            </div>

            {/* Category Search Bar & Pills */}
            <div className="mt-6 pt-6 border-t border-outline-variant/20">
              <div className="relative w-full">
                <span className="material-symbols-outlined absolute left-3.5 top-3.5 text-primary text-[22px]">
                  manage_search
                </span>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search among 120+ sub-categories, conditions, or brands (e.g., Blood Pressure, Metformin, Whey)..."
                  className="w-full h-12 pl-12 pr-28 rounded-xl bg-surface-container-low text-body-md text-on-surface placeholder:text-outline outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-sm transition-all text-[14px]"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-2.5 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface-variant text-[12px] font-bold hover:text-primary hover:bg-surface-container-high transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Quick Filters Pills */}
              <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1 text-label-sm scrollbar-none">
                <span className="text-on-surface-variant shrink-0 text-[12px] font-bold uppercase tracking-wider">
                  Quick Filter:
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('all-medicines', { filter: 'rx' })}
                  className="px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label-sm shadow-sm flex items-center gap-1 shrink-0 font-bold"
                >
                  <span className="material-symbols-outlined text-[14px]">prescriptions</span>
                  Prescription Drugs
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('all-medicines', { category: 'Vitamins & Supplements' })}
                  className="px-3.5 py-1.5 rounded-full bg-surface-container text-on-surface hover:bg-primary-fixed hover:text-on-primary-fixed transition-colors shrink-0 font-bold"
                >
                  Vitamins &amp; Minerals
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('all-medicines', { category: 'Ayurveda' })}
                  className="px-3.5 py-1.5 rounded-full bg-surface-container text-on-surface hover:bg-primary-fixed hover:text-on-primary-fixed transition-colors shrink-0 font-bold"
                >
                  Herbal &amp; Ayurvedic
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('all-medicines', { category: 'Personal Care' })}
                  className="px-3.5 py-1.5 rounded-full bg-surface-container text-on-surface hover:bg-primary-fixed hover:text-on-primary-fixed transition-colors shrink-0 font-bold"
                >
                  Skin Care
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Tier Discovery Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* Tier 1: Sticky Category Department Navigation (Left Sidebar) */}
          <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-36 space-y-space-md">
            <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30">
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-outline-variant/20">
                <span className="font-title-md text-title-md font-bold text-on-surface">All Departments</span>
                <span className="bg-surface-container-high text-primary px-2 py-0.5 rounded text-[11px] font-label-sm font-bold">
                  {departments.length} Total
                </span>
              </div>

              <nav className="space-y-1">
                {departments.map((dept, idx) => (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => navigateTo('all-medicines', { category: dept.name })}
                    className={`w-full group flex items-center justify-between p-2.5 rounded-xl transition-all text-left ${
                      idx === 0
                        ? 'bg-primary text-on-primary shadow-sm font-bold'
                        : 'hover:bg-surface-container text-on-surface font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-[20px]">{dept.icon}</span>
                      <span className="font-label-md text-label-md truncate">{dept.name}</span>
                    </div>
                    <span className="text-[11px] font-label-sm opacity-80 shrink-0 font-mono">
                      {dept.count}
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Pharmacist Quick Assistance Callout */}
            <div className="bg-gradient-to-br from-primary to-primary-container text-on-primary rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[22px] text-on-primary-container">support_agent</span>
                <span className="font-label-md text-label-md font-bold text-on-primary uppercase tracking-wide">
                  Pharmacist Desk
                </span>
              </div>
              <h4 className="font-title-md text-title-md font-bold leading-snug">
                Need help finding a specific medicine?
              </h4>
              <p className="font-body-sm text-body-sm text-on-primary-container text-[12px]">
                Share your prescription or call directly. Our CDSCO-registered clinical pharmacists assist in seconds.
              </p>
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setIsRxModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-surface-container-lowest text-primary rounded-xl font-label-md hover:bg-surface-container-low transition-colors shadow-sm font-bold"
                >
                  <span className="material-symbols-outlined text-[18px]">upload_file</span>
                  <span>Upload Rx Prescription</span>
                </button>
                <button
                  type="button"
                  onClick={() => showToast('Toll Free: 1800-208-8888 is active 24x7')}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-primary-container text-on-primary rounded-xl font-label-sm hover:bg-primary transition-colors text-[12px] font-bold"
                >
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  <span>Toll Free: 1800-208-8888</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Tier 2: Main Department Deep Dive Hub (Right Section) */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-space-xl">
            {/* Department 1: Prescription & Therapeutic Formulations */}
            <section className="space-y-space-md">
              <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md border border-outline-variant/30">
                <div className="space-y-2 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-error-container text-on-error-container px-2.5 py-0.5 rounded-full text-[11px] font-label-sm font-bold inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">receipt_long</span> Rx Required
                    </span>
                    <span className="bg-secondary-container text-on-secondary-container px-2.5 py-0.5 rounded-full text-[11px] font-label-sm font-bold">
                      14,200+ Verified Molecules
                    </span>
                    <span className="bg-surface-container-high text-primary px-2.5 py-0.5 rounded-full text-[11px] font-label-sm inline-flex items-center gap-1 font-bold">
                      <span className="material-symbols-outlined text-[13px]">ac_unit</span> Cold-Chain Compliant
                    </span>
                  </div>
                  <h2 className="font-headline-md text-headline-md text-on-surface font-bold tracking-tight">
                    Prescription &amp; Therapeutic Formulations
                  </h2>
                  <p className="font-body-md text-body-md text-on-surface-variant text-[13px]">
                    Regulated pharmaceutical tablets, capsules, injectables, and syrups procured directly from certified pharmaceutical manufacturers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRxModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md hover:bg-primary-container transition-colors inline-flex items-center gap-1.5 shadow-sm font-bold shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]">upload_file</span>
                  <span>Upload Rx Prescription</span>
                </button>
              </div>

              {/* Sub-Category Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-space-md">
                {[
                  { title: 'Cardiovascular & Blood Pressure', icon: 'cardiology', count: '1,420 items', desc: 'ACE inhibitors, Statins, Beta-blockers, Calcium channel blockers.', tags: ['Amlodipine', 'Telmisartan', 'Atorvastatin'] },
                  { title: 'Diabetes & Endocrinology', icon: 'bloodtype', count: '890 items', desc: 'Human Insulin, Metformin, Gliptins, SGLT2 inhibitors.', tags: ['Metformin SR', 'Thyronorm', 'Lantus'] },
                  { title: 'Respiratory & Asthma Care', icon: 'air', count: '640 items', desc: 'Inhalers, Nebulizer solutions, Anti-asthmatics, Corticosteroids.', tags: ['Budecort', 'Asthalin', 'Montelukast'] },
                  { title: 'Gastrointestinal & Hepatology', icon: 'medication', count: '1,120 items', desc: 'Antacids, PPIs, Probiotics, Liver protective tonics.', tags: ['Pan 40', 'Darolac', 'Rabeprazole'] },
                  { title: 'Anti-Infectives & Antibiotics', icon: 'coronavirus', count: '1,350 items', desc: 'Cephalosporins, Macrolides, Antifungals, Antivirals.', tags: ['Augmentin', 'Azithromycin', 'Fluconazole'] },
                  { title: 'Pain & Anti-Inflammatory', icon: 'healing', count: '920 items', desc: 'NSAIDs, Muscle relaxants, Topical analgesics.', tags: ['Dolo 650', 'Combiflam', 'Volini'] }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => navigateTo('all-medicines', { category: item.title })}
                    className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between border border-outline-variant/30 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
                          <span className="material-symbols-outlined text-[26px]">{item.icon}</span>
                        </div>
                        <span className="bg-surface-container text-on-surface-variant text-[11px] font-label-sm px-2 py-0.5 rounded-full font-bold">
                          {item.count}
                        </span>
                      </div>
                      <h3 className="font-title-md text-title-md font-bold text-on-surface group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5 line-clamp-2 text-[12px]">
                        {item.desc}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {item.tags.map(t => (
                          <span key={t} className="text-[11px] bg-surface-container-low text-on-surface-variant px-2 py-0.5 rounded font-medium">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 pt-3 flex items-center justify-between text-body-sm border-t border-outline-variant/20">
                      <span className="font-label-sm text-primary flex items-center gap-1 font-bold group-hover:underline">
                        Browse All Drugs <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Direct Manufacturer Brand Partners */}
            <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/30">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 gap-2 border-b border-outline-variant/20 mb-4">
                <div>
                  <span className="text-[11px] font-label-sm text-primary uppercase tracking-wider font-bold">
                    Authorized Direct Distribution
                  </span>
                  <h3 className="font-title-md text-title-md font-bold text-on-surface">
                    Trusted Pharmaceutical Manufacturing Brands
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('all-medicines')}
                  className="font-label-sm text-primary hover:underline flex items-center gap-1 font-bold text-[12px]"
                >
                  View All Partners <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {[
                  { name: 'Sun Pharma', count: '3,240 items' },
                  { name: 'Cipla', count: '2,890 items' },
                  { name: 'Dr. Reddy\'s', count: '2,110 items' },
                  { name: 'Abbott', count: '1,940 items' },
                  { name: 'Torrent', count: '1,480 items' },
                  { name: 'Mankind', count: '2,760 items' },
                  { name: 'Lupin', count: '1,820 items' },
                  { name: 'Zydus', count: '1,630 items' },
                ].map((brand, idx) => (
                  <div
                    key={idx}
                    onClick={() => navigateTo('all-medicines', { query: brand.name })}
                    className="p-3 bg-surface-container-low rounded-xl flex flex-col items-center justify-center text-center hover:bg-surface-container-high transition-colors cursor-pointer group border border-outline-variant/30"
                  >
                    <span className="font-title-md font-bold text-on-surface group-hover:text-primary text-[14px]">
                      {brand.name}
                    </span>
                    <span className="text-[10px] text-on-surface-variant mt-0.5">{brand.count}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* A-Z Drug Molecule & Salt Directory Bar */}
            <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-4 border border-outline-variant/30">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-outline-variant/20 pb-3">
                <div>
                  <span className="text-[11px] font-label-sm text-primary uppercase font-bold tracking-wider">
                    Clinical Pharmacology Search
                  </span>
                  <h3 className="font-title-md text-title-md font-bold text-on-surface">
                    Alphabetical Drug Molecule &amp; Salt Directory
                  </h3>
                </div>
                <span className="text-body-sm text-on-surface-variant text-[12px]">
                  Search by active chemical salt rather than commercial brand names
                </span>
              </div>

              {/* Letters Alphabet Strip */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {letters.map(letter => (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => setSelectedLetter(letter)}
                    className={`w-8 h-8 rounded-lg font-label-md flex items-center justify-center font-bold text-[13px] transition-all ${
                      selectedLetter === letter
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container text-on-surface hover:bg-primary-fixed hover:text-on-primary-fixed'
                    }`}
                  >
                    {letter}
                  </button>
                ))}
              </div>

              {/* Sample Molecules Tag List for selected letter */}
              <div className="p-4 bg-surface-container-low rounded-xl flex flex-wrap items-center gap-2 text-body-sm">
                <span className="font-label-sm text-on-surface font-bold text-[12px]">
                  Common '{selectedLetter}' Molecules:
                </span>
                {(letterMolecules[selectedLetter] || [
                  `${selectedLetter}-Acetate complex`,
                  `${selectedLetter}-Hydrochloride 500mg`,
                  `${selectedLetter}-Sodium tablet`,
                  `${selectedLetter}-Phosphate oral syrup`
                ]).map((mol, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => navigateTo('all-medicines', { query: mol.split(' ')[0] })}
                    className="px-3 py-1 bg-surface-container-lowest text-primary rounded-lg hover:bg-primary hover:text-on-primary transition-colors text-[12px] font-semibold border border-outline-variant/30 shadow-sm"
                  >
                    {mol}
                  </button>
                ))}
              </div>
            </section>
          </main>
        </div>
      </div>

      <PrescriptionUploadModal isOpen={isRxModalOpen} onClose={() => setIsRxModalOpen(false)} />
    </div>
  );
};
