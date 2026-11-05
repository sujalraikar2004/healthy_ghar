import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { PrescriptionUploadModal } from '../components/PrescriptionUploadModal';

export const PatientProfilePage: React.FC = () => {
  const {
    user,
    prescriptions,
    addresses,
    orders,
    navigateTo,
    showToast,
    addToCart,
    products,
    updateUserProfile
  } = useApp();

  const [activeSection, setActiveSection] = useState<'vitals' | 'prescriptions' | 'family' | 'addresses' | 'refills'>('vitals');
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || 'B+');

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name, phone, email, bloodGroup });
    setIsEditingProfile(false);
  };

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Context Trail */}
      <div className="w-full bg-gradient-to-b from-surface-container-low to-surface py-3 px-4 sm:px-6 border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-body-sm text-[13px]">
          <nav aria-label="Breadcrumb" className="flex items-center gap-space-xs text-on-surface-variant font-medium">
            <button onClick={() => navigateTo('home')} className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">home</span>
              Home
            </button>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span>My Account</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-primary font-bold">Patient Profile &amp; Health Vault</span>
          </nav>
          <span className="text-primary font-bold hidden sm:inline text-xs">
            ABDM / ABHA Digital Health Locker Active
          </span>
        </div>
      </div>

      {/* Profile Header Hero Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-6 w-full">
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-6 lg:p-8 relative overflow-hidden border border-outline-variant/30">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-surface-container-high shadow-md ring-4 ring-primary/20">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-primary text-on-primary rounded-full p-1 shadow-sm flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline-md text-headline-md text-on-surface font-bold text-[24px]">
                    {user.name}
                  </h1>
                  <span className="bg-surface-container-high text-on-surface font-label-sm text-[12px] px-2.5 py-0.5 rounded-full font-bold">
                    Age {user.age || 42} • {user.gender || 'Male'} • Blood: {user.bloodGroup || 'B+'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-on-surface-variant text-[13px]">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-primary">call</span>
                    {user.phone}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-primary">mail</span>
                    {user.email}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-secondary-container text-primary font-mono text-[11px] px-2 py-0.5 rounded-full font-bold">
                    <span className="material-symbols-outlined text-[13px]">shield_person</span>
                    ABHA: {user.abhaId || '91-8201-4492-1084'}
                  </span>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-tertiary-fixed to-tertiary-fixed-dim text-on-tertiary-fixed px-3 py-1 rounded-full shadow-sm text-[11px] font-bold">
                    <span className="material-symbols-outlined text-[16px]">workspace_premium</span>
                    <span>{user.memberTier}</span>
                    <span>• {user.carePoints.toLocaleString()} CarePoints</span>
                  </div>
                  <span className="bg-surface-container-low text-on-surface-variant text-[11px] px-2.5 py-0.5 rounded-full font-semibold">
                    Primary Insured: Star Health Comprehensive Plan
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap lg:flex-col xl:flex-row items-center gap-2.5 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface px-4 py-2.5 rounded-xl font-bold text-[12px] shadow-sm transition-colors border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-[18px]">edit_note</span>
                <span>Edit Profile</span>
              </button>
              <button
                type="button"
                onClick={() => showToast('ABHA Digital Health Locker synchronized with ABDM gateway')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-secondary-fixed hover:bg-secondary-fixed-dim text-primary px-4 py-2.5 rounded-xl font-bold text-[12px] shadow-sm transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">sync</span>
                <span>Sync ABHA Vitals</span>
              </button>
              <button
                type="button"
                onClick={() => showToast('Digital Health Identity Card PDF generated!')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-xl font-bold text-[12px] shadow-sm transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">badge</span>
                <span>Health Card</span>
              </button>
            </div>
          </div>

          {/* Edit Profile inline modal */}
          {isEditingProfile && (
            <form onSubmit={handleProfileSave} className="mt-6 pt-6 border-t border-outline-variant/30 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold block mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-surface-container-low p-2 rounded-lg outline-none font-bold text-[13px]"
                  required
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Mobile Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full bg-surface-container-low p-2 rounded-lg outline-none font-bold text-[13px]"
                  required
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Email ID</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-surface-container-low p-2 rounded-lg outline-none text-[13px]"
                  required
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={e => setBloodGroup(e.target.value)}
                  className="w-full bg-surface-container-low p-2 rounded-lg outline-none font-bold text-[13px]"
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-primary text-on-primary rounded-lg text-xs font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* LEFT SIDEBAR (3 cols) */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-4">
            <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-2 space-y-1 border border-outline-variant/30">
              {[
                { id: 'vitals', label: 'Personal Info & Vitals', icon: 'monitor_heart' },
                { id: 'prescriptions', label: 'Stored Prescriptions', icon: 'receipt_long', badge: `${prescriptions.length} Active` },
                { id: 'family', label: 'Family & Dependents', icon: 'diversity_1', badge: '3' },
                { id: 'addresses', label: 'Delivery Addresses', icon: 'home_pin', badge: `${addresses.length} Saved` },
                { id: 'refills', label: 'Chronic Refills', icon: 'autorenew', badge: '2 Active' }
              ].map(sec => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id as any)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl font-label-md text-[13px] text-left transition-all ${
                    activeSection === sec.id
                      ? 'bg-primary text-on-primary font-bold shadow-sm'
                      : 'text-on-surface hover:bg-surface-container-low font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">{sec.icon}</span>
                    <span>{sec.label}</span>
                  </span>
                  {sec.badge && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      activeSection === sec.id ? 'bg-white/20 text-white' : 'bg-surface-container text-on-surface'
                    }`}>
                      {sec.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Assigned Clinical Pharmacist Desk */}
            <div className="bg-gradient-to-br from-surface-container to-surface-container-high rounded-2xl p-4 text-on-surface border border-outline-variant/30">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-primary tracking-wider">
                    Assigned Clinical Pharmacist
                  </p>
                  <h4 className="font-title-md font-bold mt-0.5 text-[15px]">Dr. Pooja Sen, PharmD</h4>
                  <p className="text-[11px] text-on-surface-variant">Council Reg: #73812-MH</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">support_agent</span>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-outline-variant/30 flex items-center justify-between">
                <span className="text-[11px] font-bold text-primary flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  On Duty Now
                </span>
                <button
                  type="button"
                  onClick={() => showToast('Direct query initiated with Dr. Pooja Sen')}
                  className="bg-primary text-on-primary px-3 py-1 rounded-lg text-[11px] font-bold hover:bg-primary-container"
                >
                  Direct Query
                </button>
              </div>
            </div>

            {/* Profile Completeness Card */}
            <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Profile Completeness</span>
                <span className="text-primary font-bold">88%</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full rounded-full w-[88%]" />
              </div>
              <p className="text-[11px] text-on-surface-variant leading-tight">
                Add vaccine booster history to reach 100% compliance for auto-allergy checks.
              </p>
            </div>
          </aside>

          {/* RIGHT WORKSPACE (9 cols) */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">
            {/* Vitals & Health Summary */}
            {activeSection === 'vitals' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface text-[18px]">
                      Health Vitals &amp; Clinical Summary
                    </h2>
                    <p className="text-[12px] text-on-surface-variant">
                      Syncs with connected monitors, Metropolis lab reports, and manual logging.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast('Vitals logged: BP 122/80, Sugar 104 mg/dL')}
                    className="inline-flex items-center gap-1 bg-surface-container-low hover:bg-surface-container text-primary px-3 py-1.5 rounded-xl font-bold text-[12px] transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_circle</span>
                    <span>Log New Reading</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {/* BP */}
                  <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-on-surface-variant font-bold">Blood Pressure</span>
                      <span className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[18px]">favorite</span>
                      </span>
                    </div>
                    <div className="my-2">
                      <div className="text-[24px] font-headline-md font-bold text-on-surface">122/80 <span className="text-[12px] text-on-surface-variant font-normal">mmHg</span></div>
                      <span className="bg-secondary-container text-primary text-[10px] font-bold px-2 py-0.5 rounded">
                        Optimal / Normal
                      </span>
                    </div>
                    <p className="text-[11px] text-on-surface-variant">Last tested: 2 days ago</p>
                  </div>

                  {/* Fasting Sugar */}
                  <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-on-surface-variant font-bold">Fasting Blood Sugar</span>
                      <span className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[18px]">water_drop</span>
                      </span>
                    </div>
                    <div className="my-2">
                      <div className="text-[24px] font-headline-md font-bold text-on-surface">104 <span className="text-[12px] text-on-surface-variant font-normal">mg/dL</span></div>
                      <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold px-2 py-0.5 rounded">
                        Pre-diabetic Band
                      </span>
                    </div>
                    <p className="text-[11px] text-on-surface-variant">Metropolis Lab • Oct 28</p>
                  </div>

                  {/* Drug Allergies */}
                  <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-error font-bold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">warning</span>
                        Drug Allergies
                      </span>
                      <span className="bg-error-container text-error text-[10px] font-bold px-2 py-0.5 rounded-full">
                        2 Flags
                      </span>
                    </div>
                    <div className="space-y-1 my-2">
                      <span className="block bg-error-container/60 text-error text-[11px] font-bold px-2 py-0.5 rounded">
                        Penicillins &amp; Amoxicillin
                      </span>
                      <span className="block bg-surface-container-low text-on-surface text-[11px] px-2 py-0.5 rounded font-medium">
                        Sulfa Medications
                      </span>
                    </div>
                    <p className="text-[10px] text-on-surface-variant">Auto-crosschecked in cart</p>
                  </div>

                  {/* Active Care Tracks */}
                  <div className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-on-surface-variant font-bold">Active Care Tracks</span>
                      <span className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[18px]">medical_services</span>
                      </span>
                    </div>
                    <div className="space-y-1 my-2 text-[11px]">
                      <div className="flex justify-between bg-surface-container-low p-1.5 rounded font-semibold">
                        <span>Hypertension</span>
                        <span className="text-primary font-bold">Stage 1</span>
                      </div>
                      <div className="flex justify-between bg-surface-container-low p-1.5 rounded font-semibold">
                        <span>Metabolism</span>
                        <span className="text-tertiary font-bold">Lifestyle</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-on-surface-variant">Next review: Dec 05</p>
                  </div>
                </div>

                {/* Managed Family Members */}
                <div className="space-y-3 pt-2">
                  <h3 className="font-title-md font-bold text-on-surface text-[16px]">
                    Managed Family Dependents
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { name: 'Rajesh Sharma', relation: 'Self', age: 42, blood: 'B+', badge: 'Active', desc: '3 Active Prescriptions' },
                      { name: 'Sunita Sharma', relation: 'Wife', age: 39, blood: 'O+', badge: 'Dependent', desc: 'Thyroid Panel Due Nov 18' },
                      { name: 'Devendra Sharma', relation: 'Father', age: 71, blood: 'Cardiac', badge: 'Priority Rx', desc: 'Cardiologist Review Dec 10' }
                    ].map((member, i) => (
                      <div
                        key={i}
                        className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-on-surface text-[14px]">{member.name}</span>
                            <span className="bg-secondary-fixed text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {member.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-on-surface-variant">{member.relation} • {member.age} Yrs • {member.blood}</p>
                          <p className="text-[12px] text-on-surface font-semibold mt-2">{member.desc}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => showToast(`Switched active profile to ${member.name}`)}
                          className="mt-3 text-primary font-bold text-[11px] hover:underline flex items-center justify-between pt-2 border-t border-outline-variant/20"
                        >
                          <span>Switch Profile</span>
                          <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Prescriptions Vault */}
            {(activeSection === 'prescriptions' || activeSection === 'vitals') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface text-[18px]">
                      Stored Digital Prescriptions Vault
                    </h3>
                    <p className="text-[12px] text-on-surface-variant">All uploads verified under CDSCO regulations</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsRxModalOpen(true)}
                    className="bg-primary text-on-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[16px]">upload_file</span>
                    <span>Upload New Rx</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {prescriptions.map((rx) => (
                    <div
                      key={rx.id}
                      className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="bg-secondary-container text-primary font-bold text-[10px] px-2 py-0.5 rounded-full">
                            {rx.status}
                          </span>
                          <span className="font-mono text-[10px] text-on-surface-variant">{rx.id}</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-on-surface text-[14px]">{rx.doctorName}</h4>
                          <p className="text-[11px] text-on-surface-variant">{rx.hospitalName}</p>
                        </div>
                        <div className="p-2 bg-surface-container-low rounded-lg text-[11px] space-y-1">
                          <p className="font-semibold text-on-surface truncate">
                            {rx.medicinesDetected.join(', ')}
                          </p>
                          <p className="text-primary font-bold">Valid till {rx.expiryDate}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant/20">
                        <button
                          type="button"
                          onClick={() => showToast(`Opening ${rx.fileName} digital preview`)}
                          className="py-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg text-[11px] font-bold"
                        >
                          View PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(products[0], 1);
                            showToast('Medicines from prescription added to basket!');
                          }}
                          className="py-1.5 bg-primary text-on-primary hover:bg-primary-container rounded-lg text-[11px] font-bold shadow-sm"
                        >
                          Reorder
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Delivery Addresses */}
            {(activeSection === 'addresses' || activeSection === 'vitals') && (
              <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/30 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <h3 className="font-title-md font-bold text-on-surface text-[16px] flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[20px]">pin_drop</span>
                    Saved Delivery Destinations
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((a) => (
                    <div key={a.id} className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/30 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-on-surface text-[13px]">{a.name} ({a.tag})</span>
                        {a.isDefault && (
                          <span className="bg-primary text-on-primary text-[9px] font-bold px-1.5 py-0.5 rounded">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-on-surface-variant">{a.phone}</p>
                      <p className="text-[12px] text-on-surface">{a.flatNo}, {a.street}, {a.city} - {a.pincode}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      <PrescriptionUploadModal isOpen={isRxModalOpen} onClose={() => setIsRxModalOpen(false)} />
    </div>
  );
};
