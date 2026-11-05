import React, { useState, useRef } from 'react';
import { useApp } from '../store/AppContext';
import { motion, AnimatePresence } from 'motion/react';

interface RxModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface DetectedMedicineItem {
  id: string;
  name: string;
  salt: string;
  dosage: string;
  durationDays: number;
  price: number;
  genericAlternative?: {
    name: string;
    price: number;
    savings: number;
  };
  useGeneric: boolean;
}

export const PrescriptionUploadModal: React.FC<RxModalProps> = ({ isOpen: propIsOpen, onClose: propOnClose }) => {
  const { 
    isRxModalOpen: contextIsOpen, 
    closeRxModal, 
    uploadPrescription, 
    addToCart, 
    products, 
    navigateTo, 
    showToast,
    prescriptions: savedPrescriptions
  } = useApp();

  // Support both context-driven and prop-driven opening
  const isOpen = propIsOpen !== undefined ? propIsOpen : contextIsOpen;
  const handleClose = propOnClose || closeRxModal;

  // Tabs: 'upload' | 'camera' | 'whatsapp' | 'vault' | 'consult'
  const [activeTab, setActiveTab] = useState<'upload' | 'camera' | 'whatsapp' | 'vault' | 'consult'>('upload');
  
  // State
  const [selectedFileName, setSelectedFileName] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [patientName, setPatientName] = useState('Rajesh V. Sharma');
  const [patientAge, setPatientAge] = useState<number>(42);
  const [doctorName, setDoctorName] = useState('Dr. Sanjeev Kapoor, MD (Cardiology)');
  const [doctorRegNo, setDoctorRegNo] = useState('MCI-38291-MH');
  const [hospitalName, setHospitalName] = useState('Lilavati Hospital & Research Centre');
  
  // Steps: 'input' | 'scanning' | 'verified'
  const [workflowStep, setWorkflowStep] = useState<'input' | 'scanning' | 'verified'>('input');
  const [scanProgressStage, setScanProgressStage] = useState<string>('');
  
  // Preferences
  const [dispenseMode, setDispenseMode] = useState<'all' | 'call_first'>('all');
  const [showValidRxGuide, setShowValidRxGuide] = useState(false);
  
  // Simulated Camera stream states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraCaptured, setCameraCaptured] = useState(false);

  // Extracted medicines with generic savings
  const [detectedItems, setDetectedItems] = useState<DetectedMedicineItem[]>([
    {
      id: 'm1',
      name: 'Augmentin 625 Duo Tablet',
      salt: 'Amoxicillin (500mg) + Clavulanic Acid (125mg)',
      dosage: '1 Tab twice daily after food',
      durationDays: 15,
      price: 178.80,
      genericAlternative: {
        name: 'Sensiclav 625 (Macleods)',
        price: 105.00,
        savings: 73.80
      },
      useGeneric: false
    },
    {
      id: 'm2',
      name: 'Pan 40 Tablet',
      salt: 'Pantoprazole Gastro-resistant (40mg)',
      dosage: '1 Tab daily morning empty stomach',
      durationDays: 30,
      price: 124.00,
      genericAlternative: {
        name: 'Pantocid 40 (Sun Pharma Generic)',
        price: 88.00,
        savings: 36.00
      },
      useGeneric: false
    },
    {
      id: 'm3',
      name: 'Dolo 650mg Tablet',
      salt: 'Paracetamol IP (650mg)',
      dosage: 'SOS on fever or severe pain',
      durationDays: 15,
      price: 33.60,
      useGeneric: false
    }
  ]);

  if (!isOpen) return null;

  // Reset modal state
  const resetState = () => {
    setSelectedFileName('');
    setPreviewUrl(null);
    setWorkflowStep('input');
    setCameraCaptured(false);
    setIsCameraActive(false);
  };

  const handleModalClose = () => {
    resetState();
    handleClose();
  };

  // Trigger simulated scanning workflow with multi-phase feedback
  const startSimulation = (name: string, url: string, customDoc?: string, customHosp?: string) => {
    setSelectedFileName(name);
    setPreviewUrl(url);
    if (customDoc) setDoctorName(customDoc);
    if (customHosp) setHospitalName(customHosp);

    setWorkflowStep('scanning');
    setScanProgressStage('Encrypting document with 256-bit cryptographic vault...');

    setTimeout(() => {
      setScanProgressStage('AI OCR engine reading salts, dosage units & doctor signature...');
    }, 800);

    setTimeout(() => {
      setScanProgressStage('Registered Pharmacist Dr. Rajesh Iyer (PH-98214-MH) cross-referencing CDSCO database...');
    }, 1600);

    setTimeout(() => {
      setScanProgressStage('Checking drug-drug interactions & contraindications... All Clear!');
    }, 2400);

    setTimeout(() => {
      setWorkflowStep('verified');
    }, 3000);
  };

  // File change handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const preview = URL.createObjectURL(file);
      startSimulation(file.name, preview);
    }
  };

  // Demo prescription presets
  const handleDemoSelect = (preset: 'cardio' | 'respiratory' | 'physician') => {
    if (preset === 'cardio') {
      startSimulation(
        'Dr_Kapoor_Cardiology_Fortis_Rx.pdf',
        'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
        'Dr. Sanjeev Kapoor, MD, DM (Cardiology)',
        'Fortis Escorts Heart Institute'
      );
      setDetectedItems([
        {
          id: 'm-cardio-1',
          name: 'Telma 40 Tablet',
          salt: 'Telmisartan (40mg)',
          dosage: '1 Tab daily at 8:00 AM',
          durationDays: 30,
          price: 198.00,
          genericAlternative: {
            name: 'Telpres 40 (Abbott)',
            price: 122.00,
            savings: 76.00
          },
          useGeneric: false
        },
        {
          id: 'm-cardio-2',
          name: 'Rosuvas 10 Tablet',
          salt: 'Rosuvastatin (10mg)',
          dosage: '1 Tab at bedtime',
          durationDays: 30,
          price: 245.00,
          genericAlternative: {
            name: 'Rosave 10 (Sun Pharma Generic)',
            price: 160.00,
            savings: 85.00
          },
          useGeneric: false
        },
        {
          id: 'm-cardio-3',
          name: 'Ecosprin 75 Tablet',
          salt: 'Aspirin Gastro-resistant (75mg)',
          dosage: '1 Tab post lunch',
          durationDays: 30,
          price: 5.80,
          useGeneric: false
        }
      ]);
    } else if (preset === 'respiratory') {
      startSimulation(
        'Lilavati_Pulmonology_Rx_Oct26.jpg',
        'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
        'Dr. K. N. Mehta, MD (Chest & Allergy)',
        'Lilavati Hospital & Research Centre'
      );
      setDetectedItems([
        {
          id: 'm-resp-1',
          name: 'Augmentin 625 Duo Tablet',
          salt: 'Amoxicillin (500mg) + Clavulanic Acid (125mg)',
          dosage: '1 Tab twice daily after food',
          durationDays: 15,
          price: 178.80,
          genericAlternative: {
            name: 'Sensiclav 625 (Macleods)',
            price: 105.00,
            savings: 73.80
          },
          useGeneric: false
        },
        {
          id: 'm-resp-2',
          name: 'Pan 40 Tablet',
          salt: 'Pantoprazole Gastro-resistant (40mg)',
          dosage: '1 Tab daily morning before breakfast',
          durationDays: 15,
          price: 124.00,
          genericAlternative: {
            name: 'Pantocid 40',
            price: 88.00,
            savings: 36.00
          },
          useGeneric: false
        },
        {
          id: 'm-resp-3',
          name: 'Dolo 650mg Tablet',
          salt: 'Paracetamol IP (650mg)',
          dosage: '1 Tab as needed for bodyache/fever',
          durationDays: 10,
          price: 33.60,
          useGeneric: false
        }
      ]);
    } else {
      startSimulation(
        'Apollo_General_Consultation_Rx.pdf',
        'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
        'Dr. Ananya Mukherjee, MBBS, MD',
        'Apollo Clinic Telemedicine Hub'
      );
    }
  };

  // Toggle Generic equivalent
  const toggleGeneric = (id: string) => {
    setDetectedItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, useGeneric: !item.useGeneric } : item
      )
    );
  };

  // Change duration
  const updateDuration = (id: string, days: number) => {
    setDetectedItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, durationDays: days } : item
      )
    );
  };

  // Calculate totals and savings
  const totalPrescriptionPrice = detectedItems.reduce((acc, item) => {
    const unitPrice = item.useGeneric && item.genericAlternative ? item.genericAlternative.price : item.price;
    const factor = item.durationDays === 30 ? 2 : 1;
    return acc + (unitPrice * factor);
  }, 0);

  const totalGenericSavings = detectedItems.reduce((acc, item) => {
    if (item.useGeneric && item.genericAlternative) {
      const factor = item.durationDays === 30 ? 2 : 1;
      return acc + (item.genericAlternative.savings * factor);
    }
    return acc;
  }, 0);

  // Confirm and build cart automatically
  const handleConfirmOrder = () => {
    // 1. Upload prescription to user vault
    const newRx = uploadPrescription({
      fileName: selectedFileName || 'Doctor_Prescription.pdf',
      fileUrl: previewUrl || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
      doctorName,
      patientName,
      medicines: detectedItems.map(i => i.useGeneric && i.genericAlternative ? i.genericAlternative.name : i.name)
    });

    // 2. Add detected medicines from catalog to user's cart automatically
    detectedItems.forEach(item => {
      // Find matching product in catalog
      const match = products.find(p => 
        p.name.toLowerCase().includes(item.name.toLowerCase().split(' ')[0]) ||
        p.saltComposition.toLowerCase().includes(item.salt.toLowerCase().split(' ')[0])
      );
      if (match) {
        const qty = item.durationDays === 30 ? 2 : 1;
        addToCart(match, qty);
      }
    });

    showToast(`Prescription #${newRx.id} verified! ${detectedItems.length} medicines added to your basket with 20% Rx discount applied.`, 'success');
    handleModalClose();
    navigateTo('cart-checkout', { step: 1, rxId: newRx.id });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-3xl bg-surface-container-lowest rounded-3xl shadow-2xl overflow-hidden border border-outline-variant/30 my-auto flex flex-col max-h-[92vh]"
        >
          {/* HEADER: Trust, CDSCO Compliance & Estimated Review Speed */}
          <div className="p-4 sm:p-5 pb-3 bg-gradient-to-r from-emerald-900 via-teal-900 to-cyan-950 text-white relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-primary-fixed border border-white/20 shadow-inner">
                  <span className="material-symbols-outlined text-[26px]">receipt_long</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-extrabold tracking-tight font-headline">
                      Upload Doctor's Prescription
                    </h2>
                    <span className="hidden sm:inline-block bg-primary-fixed text-on-primary-fixed text-[10px] uppercase font-black px-2 py-0.5 rounded-full shadow-sm">
                      ⚡ 5-Min Pharmacist Review
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-white/80 mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px] text-emerald-400">verified</span>
                      <span>CDSCO Licensed Telepharmacy</span>
                    </span>
                    <span>•</span>
                    <span>256-Bit Encrypted Vault</span>
                    <span>•</span>
                    <span className="text-cyan-300 font-bold">2-Hour Delivery</span>
                  </div>
                </div>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={handleModalClose}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/15"
                aria-label="Close Prescription Modal"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Visual Progress Steps */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/15 text-[11px] font-bold">
              <div className={`flex items-center gap-1.5 ${workflowStep === 'input' ? 'text-primary-fixed font-black' : 'text-white/80'}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${workflowStep === 'input' ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-white/20 text-white'}`}>
                  1
                </span>
                <span>Select / Upload Rx</span>
              </div>
              <div className="w-8 h-px bg-white/20" />
              <div className={`flex items-center gap-1.5 ${workflowStep === 'scanning' ? 'text-primary-fixed font-black' : 'text-white/80'}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${workflowStep === 'scanning' ? 'bg-primary-fixed text-on-primary-fixed animate-pulse' : 'bg-white/20 text-white'}`}>
                  2
                </span>
                <span>Pharmacist Audit</span>
              </div>
              <div className="w-8 h-px bg-white/20" />
              <div className={`flex items-center gap-1.5 ${workflowStep === 'verified' ? 'text-primary-fixed font-black' : 'text-white/60'}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${workflowStep === 'verified' ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-white/20 text-white'}`}>
                  3
                </span>
                <span>Review &amp; Auto-Cart</span>
              </div>
            </div>
          </div>

          {/* MAIN MODAL BODY */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            
            {/* STAGE 1: MULTI-CHANNEL INPUT CHANNELS */}
            {workflowStep === 'input' && (
              <div className="space-y-4">
                
                {/* 5 Innovative Channel Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/30 text-[12px] font-bold">
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload')}
                    className={`py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === 'upload'
                        ? 'bg-surface-container-lowest text-primary shadow-sm font-extrabold'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">cloud_upload</span>
                    <span>Upload File</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('camera')}
                    className={`py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === 'camera'
                        ? 'bg-surface-container-lowest text-primary shadow-sm font-extrabold'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">photo_camera</span>
                    <span>Camera Snap</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('whatsapp')}
                    className={`py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === 'whatsapp'
                        ? 'bg-surface-container-lowest text-emerald-600 shadow-sm font-extrabold'
                        : 'text-on-surface-variant hover:text-emerald-700'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px] text-emerald-600">chat</span>
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('vault')}
                    className={`py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === 'vault'
                        ? 'bg-surface-container-lowest text-primary shadow-sm font-extrabold'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">folder_shared</span>
                    <span>Saved Vault</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('consult')}
                    className={`py-2 px-2.5 rounded-xl transition-all col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 ${
                      activeTab === 'consult'
                        ? 'bg-surface-container-lowest text-cyan-700 shadow-sm font-extrabold'
                        : 'text-on-surface-variant hover:text-cyan-800'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px] text-cyan-600">video_call</span>
                    <span>No Rx? Free Call</span>
                  </button>
                </div>

                {/* TAB 1: FILE DROP & UPLOAD */}
                {activeTab === 'upload' && (
                  <div className="space-y-4">
                    <label className="border-2 border-dashed border-primary/40 hover:border-primary bg-primary-fixed/5 hover:bg-primary-fixed/15 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all group relative overflow-hidden">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-surface-container-lowest text-primary flex items-center justify-center mb-3 shadow-md group-hover:scale-110 transition-transform border border-primary/20">
                        <span className="material-symbols-outlined text-[36px] sm:text-[42px]">cloud_upload</span>
                      </div>
                      <h4 className="text-base sm:text-lg font-bold text-on-surface">
                        Drag &amp; Drop Prescription or Browse Files
                      </h4>
                      <p className="text-xs sm:text-sm text-on-surface-variant mt-1 max-w-md">
                        Supports PDF, JPG, PNG, HEIC up to 25MB • Smartphone photos &amp; hospital discharge summaries accepted
                      </p>

                      <div className="mt-4 inline-flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm shadow-md transition-all group-hover:shadow-lg">
                        <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
                        <span>Select from Device Gallery</span>
                      </div>
                    </label>

                    {/* Quick Demo Prescriptions Shelf */}
                    <div className="bg-surface-container-low rounded-2xl p-3.5 border border-outline-variant/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] uppercase font-black tracking-wider text-outline flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-primary">science</span>
                          Or Test With Verified Clinical Prescriptions (Instant 1-Click):
                        </span>
                        <span className="text-[10px] text-primary font-bold">Safe Clinical Test Data</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => handleDemoSelect('cardio')}
                          className="p-2.5 rounded-xl bg-surface-container-lowest hover:bg-primary-fixed/20 border border-outline-variant/30 transition-all text-left flex items-start gap-2.5 group shadow-sm hover:border-primary"
                        >
                          <span className="material-symbols-outlined text-primary text-[22px] group-hover:scale-110 transition-transform">favorite</span>
                          <div className="min-w-0">
                            <p className="text-[12px] font-bold text-on-surface truncate">Cardiology - Fortis</p>
                            <p className="text-[10px] text-on-surface-variant truncate">Telma 40 • Rosuvas 10</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDemoSelect('respiratory')}
                          className="p-2.5 rounded-xl bg-surface-container-lowest hover:bg-primary-fixed/20 border border-outline-variant/30 transition-all text-left flex items-start gap-2.5 group shadow-sm hover:border-primary"
                        >
                          <span className="material-symbols-outlined text-teal-600 text-[22px] group-hover:scale-110 transition-transform">air</span>
                          <div className="min-w-0">
                            <p className="text-[12px] font-bold text-on-surface truncate">Pulmonology - Lilavati</p>
                            <p className="text-[10px] text-on-surface-variant truncate">Augmentin • Pan 40 • Dolo</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDemoSelect('physician')}
                          className="p-2.5 rounded-xl bg-surface-container-lowest hover:bg-primary-fixed/20 border border-outline-variant/30 transition-all text-left flex items-start gap-2.5 group shadow-sm hover:border-primary"
                        >
                          <span className="material-symbols-outlined text-cyan-600 text-[22px] group-hover:scale-110 transition-transform">stethoscope</span>
                          <div className="min-w-0">
                            <p className="text-[12px] font-bold text-on-surface truncate">General Physician - Apollo</p>
                            <p className="text-[10px] text-on-surface-variant truncate">Antibiotics &amp; Antacids</p>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: LIVE CAMERA SNAPSHOT (INNOVATION) */}
                {activeTab === 'camera' && (
                  <div className="space-y-4">
                    <div className="bg-slate-950 text-white rounded-3xl p-5 relative overflow-hidden flex flex-col items-center justify-center min-h-[300px] border border-white/10">
                      
                      {/* Document alignment reticle / frame */}
                      <div className="relative w-full max-w-sm aspect-[4/3] rounded-2xl border-2 border-dashed border-emerald-400/70 p-3 flex flex-col items-center justify-between overflow-hidden bg-slate-900/80">
                        {/* Corner markers */}
                        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
                        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
                        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
                        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-emerald-400" />
                        
                        {cameraCaptured ? (
                          <div className="w-full h-full flex flex-col items-center justify-center">
                            <img
                              src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80"
                              alt="Captured Rx"
                              className="w-full h-full object-cover rounded-xl"
                            />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <span className="bg-emerald-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg">
                                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                                Snapshot Ready for Processing
                              </span>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-bold bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-500/30">
                              <span className="material-symbols-outlined text-[14px]">crop_free</span>
                              <span>Align prescription paper inside this frame</span>
                            </div>

                            <div className="flex flex-col items-center text-center p-4">
                              <span className="material-symbols-outlined text-[48px] text-white/50 mb-2">document_scanner</span>
                              <p className="text-xs text-white/80 font-medium">
                                Keep steady under well-lit conditions. Ensure Doctor Reg No. &amp; Date are clearly legible.
                              </p>
                            </div>

                            <div className="text-[10px] text-white/60">
                              Auto-focus enabled • Flash supported
                            </div>
                          </>
                        )}
                      </div>

                      {/* Shutter controls */}
                      <div className="flex items-center gap-3 mt-4">
                        {cameraCaptured ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setCameraCaptured(false)}
                              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors"
                            >
                              Retake Photo
                            </button>
                            <button
                              type="button"
                              onClick={() => startSimulation(
                                'Camera_Capture_Prescription.jpg',
                                'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
                                'Dr. Sanjeev Kapoor, MD',
                                'Lilavati Hospital'
                              )}
                              className="px-6 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-lg flex items-center gap-1.5 transition-all"
                            >
                              <span>Use This Photo</span>
                              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setCameraCaptured(true);
                              showToast('Prescription image captured successfully!', 'success');
                            }}
                            className="w-14 h-14 rounded-full bg-white text-slate-900 flex items-center justify-center hover:scale-105 active:scale-95 shadow-xl transition-all border-4 border-emerald-400"
                            aria-label="Snap Shutter"
                          >
                            <span className="material-symbols-outlined text-[28px]">photo_camera</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: ORDER VIA WHATSAPP (POPULAR INDIAN CONVENIENCE) */}
                {activeTab === 'whatsapp' && (
                  <div className="bg-gradient-to-br from-emerald-50 via-surface-container-lowest to-emerald-100/40 p-5 sm:p-6 rounded-3xl border border-emerald-200 shadow-sm space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                        <span className="material-symbols-outlined text-[32px]">chat</span>
                      </div>
                      <div>
                        <h4 className="text-base font-extrabold text-slate-900">
                          Order Directly via WhatsApp in 30 Seconds
                        </h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          Don't want to type or upload here? Simply photograph your prescription with your phone and WhatsApp it directly to our registered tele-pharmacist desk!
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <div className="bg-white p-3 rounded-2xl border border-emerald-100 shadow-xs">
                        <span className="text-[10px] uppercase font-bold text-emerald-700 block">Step 1</span>
                        <p className="text-xs font-bold text-slate-800 mt-0.5">Click WhatsApp Button</p>
                        <p className="text-[11px] text-slate-500">Opens chat with verified badge</p>
                      </div>
                      <div className="bg-white p-3 rounded-2xl border border-emerald-100 shadow-xs">
                        <span className="text-[10px] uppercase font-bold text-emerald-700 block">Step 2</span>
                        <p className="text-xs font-bold text-slate-800 mt-0.5">Send Prescription Photo</p>
                        <p className="text-[11px] text-slate-500">Pharmacist confirms medicines</p>
                      </div>
                      <div className="bg-white p-3 rounded-2xl border border-emerald-100 shadow-xs">
                        <span className="text-[10px] uppercase font-bold text-emerald-700 block">Step 3</span>
                        <p className="text-xs font-bold text-slate-800 mt-0.5">Pay via UPI &amp; Relax</p>
                        <p className="text-[11px] text-slate-500">Delivery in 2 hours to your door</p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-emerald-200">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Dedicated Pharmacist Helpline: <strong>+91 98200 12345</strong></span>
                      </div>

                      <a
                        href="https://api.whatsapp.com/send?phone=919820012345&text=Hello%20HealthyGhar%20Pharmacist,%20I%20would%20like%20to%20order%20medicines%20from%20my%20prescription."
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          showToast('Connecting you to Senior Pharmacist on WhatsApp...', 'info');
                          handleModalClose();
                        }}
                        className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-md transition-all flex items-center justify-center gap-2"
                      >
                        <span className="material-symbols-outlined text-[18px]">chat</span>
                        <span>Open WhatsApp Order Desk</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* TAB 4: SAVED PRESCRIPTIONS FROM USER VAULT */}
                {activeTab === 'vault' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-on-surface">
                        Saved Digital Prescriptions in Your ABHA / MediCare Vault:
                      </p>
                      <span className="text-[11px] text-primary font-bold">
                        {savedPrescriptions.length} Records on File
                      </span>
                    </div>

                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {savedPrescriptions.map(rx => (
                        <div
                          key={rx.id}
                          className="p-3 bg-surface-container-low hover:bg-surface-container rounded-2xl border border-outline-variant/30 flex items-center justify-between transition-all"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                              <span className="material-symbols-outlined text-[20px]">description</span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-on-surface truncate">{rx.fileName}</p>
                              <p className="text-[11px] text-on-surface-variant truncate">
                                {rx.doctorName} • {rx.uploadedAt} • {rx.status}
                              </p>
                              <div className="flex items-center gap-1 mt-0.5">
                                {rx.medicinesDetected.slice(0, 2).map((m, idx) => (
                                  <span key={idx} className="text-[10px] bg-surface-container-lowest px-1.5 py-0.5 rounded text-primary font-bold">
                                    {m}
                                  </span>
                                ))}
                                {rx.medicinesDetected.length > 2 && (
                                  <span className="text-[10px] text-on-surface-variant">
                                    +{rx.medicinesDetected.length - 2} more
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => startSimulation(rx.fileName, rx.fileUrl, rx.doctorName, 'Fortis Hospital')}
                            className="shrink-0 bg-primary hover:bg-primary-container text-on-primary text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs transition-colors flex items-center gap-1"
                          >
                            <span>Re-Order</span>
                            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 5: DON'T HAVE A PRESCRIPTION? FREE DOCTOR CALL */}
                {activeTab === 'consult' && (
                  <div className="bg-gradient-to-br from-cyan-50 via-surface-container-lowest to-cyan-100/50 p-5 sm:p-6 rounded-3xl border border-cyan-200 shadow-sm space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-cyan-700 text-white flex items-center justify-center shrink-0 shadow-md">
                        <span className="material-symbols-outlined text-[32px]">video_call</span>
                      </div>
                      <div>
                        <span className="bg-cyan-100 text-cyan-800 text-[10px] uppercase font-black px-2 py-0.5 rounded-full">
                          Zero Waiting Period
                        </span>
                        <h4 className="text-base font-extrabold text-slate-900 mt-1">
                          Don't Have a Prescription? Consult MBBS Doctor Now
                        </h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          Get an official, CDSCO-compliant digital e-Prescription in just 5 minutes. Our licensed physicians assess your symptoms over HD video and issue valid prescriptions directly to your cart.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
                      <div className="p-2.5 bg-white rounded-xl border border-cyan-100">
                        <span className="material-symbols-outlined text-cyan-600 text-[20px]">timer</span>
                        <p className="text-[11px] font-bold text-slate-800 mt-1">Within 5 Mins</p>
                        <p className="text-[10px] text-slate-500">Instant Connect</p>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-cyan-100">
                        <span className="material-symbols-outlined text-cyan-600 text-[20px]">verified_user</span>
                        <p className="text-[11px] font-bold text-slate-800 mt-1">NMC Registered</p>
                        <p className="text-[10px] text-slate-500">Certified Doctors</p>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-cyan-100">
                        <span className="material-symbols-outlined text-cyan-600 text-[20px]">description</span>
                        <p className="text-[11px] font-bold text-slate-800 mt-1">Digital e-Rx</p>
                        <p className="text-[10px] text-slate-500">100% Legal &amp; Valid</p>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-cyan-100">
                        <span className="material-symbols-outlined text-cyan-600 text-[20px]">currency_rupee</span>
                        <p className="text-[11px] font-bold text-emerald-600 mt-1">Free with Order</p>
                        <p className="text-[10px] text-slate-500">100% Fee Rebate</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end pt-2 border-t border-cyan-200">
                      <button
                        type="button"
                        onClick={() => {
                          handleModalClose();
                          navigateTo('consultation');
                        }}
                        className="bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-md transition-all flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-[18px]">video_call</span>
                        <span>Start Free Doctor Consultation</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* INTERACTIVE GUIDE: WHAT IS A VALID PRESCRIPTION? */}
                <div className="bg-surface-container-low rounded-2xl p-3.5 border border-outline-variant/30">
                  <button
                    type="button"
                    onClick={() => setShowValidRxGuide(!showValidRxGuide)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-on-surface">
                      <span className="material-symbols-outlined text-primary text-[18px]">help_outline</span>
                      <span>Guide: What makes a prescription valid under CDSCO regulations?</span>
                    </div>
                    <span className="material-symbols-outlined text-on-surface-variant text-[18px] transition-transform">
                      {showValidRxGuide ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>

                  {showValidRxGuide && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="pt-3 mt-2 border-t border-outline-variant/20 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]"
                    >
                      <div className="flex items-start gap-2 p-2 bg-surface-container-lowest rounded-xl">
                        <span className="material-symbols-outlined text-emerald-600 text-[16px] shrink-0">check_circle</span>
                        <div>
                          <strong className="text-on-surface block">1. Doctor Details &amp; Reg No.</strong>
                          <span className="text-on-surface-variant">Must clearly show Doctor's Name, Degree, and MCI/State Registration Number.</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 p-2 bg-surface-container-lowest rounded-xl">
                        <span className="material-symbols-outlined text-emerald-600 text-[16px] shrink-0">check_circle</span>
                        <div>
                          <strong className="text-on-surface block">2. Patient Details &amp; Date</strong>
                          <span className="text-on-surface-variant">Patient Full Name, Age and Consultation date within the last 6 months.</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 p-2 bg-surface-container-lowest rounded-xl">
                        <span className="material-symbols-outlined text-emerald-600 text-[16px] shrink-0">check_circle</span>
                        <div>
                          <strong className="text-on-surface block">3. Medicine Name &amp; Dosage</strong>
                          <span className="text-on-surface-variant">Specific drug salt names, strength (e.g. 500mg), and frequency of intake.</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 p-2 bg-surface-container-lowest rounded-xl">
                        <span className="material-symbols-outlined text-emerald-600 text-[16px] shrink-0">check_circle</span>
                        <div>
                          <strong className="text-on-surface block">4. Doctor Signature &amp; Seal</strong>
                          <span className="text-on-surface-variant">Physical ink signature or verified cryptographic digital signature.</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {/* STAGE 2: LIVE SCANNING & PHARMACIST AUDIT ANIMATION */}
            {workflowStep === 'scanning' && (
              <div className="py-8 sm:py-12 flex flex-col items-center justify-center text-center space-y-5">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28">
                  {/* Glowing Pulse Rings */}
                  <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping opacity-75" />
                  <div className="relative w-full h-full rounded-full bg-gradient-to-tr from-primary to-primary-container text-on-primary flex items-center justify-center shadow-xl">
                    <span className="material-symbols-outlined text-[44px] animate-spin">sync</span>
                  </div>
                </div>

                <div className="space-y-1.5 max-w-md">
                  <h3 className="text-lg sm:text-xl font-bold text-on-surface font-headline">
                    Analyzing Your Prescription...
                  </h3>
                  <p className="text-xs sm:text-sm text-primary font-bold animate-pulse">
                    {scanProgressStage}
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    Prescription ID: <strong>RX-{Date.now().toString().slice(-6)}</strong> • CDSCO Registered Verification
                  </p>
                </div>

                {/* Progress bar */}
                <div className="w-full max-w-sm h-2 bg-surface-container-low rounded-full overflow-hidden border border-outline-variant/30">
                  <div className="h-full bg-primary rounded-full animate-pulse transition-all duration-500 w-3/4" />
                </div>
              </div>
            )}

            {/* STAGE 3: DIGITALLY VERIFIED - CART BUILDER WITH GENERIC SAVINGS */}
            {workflowStep === 'verified' && (
              <div className="space-y-4">
                
                {/* Verification Status Banner */}
                <div className="p-4 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <span className="material-symbols-outlined text-[24px]">verified</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-on-surface">
                          Prescription Digitally Validated
                        </h4>
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                          Approved
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        Reviewed by: <strong>Dr. Rajesh Iyer (B.Pharm, Reg #PH-98214-MH)</strong> • Eligible for 2-Hour Express Delivery
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWorkflowStep('input')}
                    className="text-primary hover:text-primary-container text-xs font-bold self-start sm:self-auto flex items-center gap-1 underline underline-offset-4"
                  >
                    <span className="material-symbols-outlined text-[14px]">edit</span>
                    <span>Change Document</span>
                  </button>
                </div>

                {/* Extracted Clinical Metadata Accordion */}
                <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-outline block">Patient Name</span>
                    <input
                      type="text"
                      value={patientName}
                      onChange={e => setPatientName(e.target.value)}
                      className="w-full bg-surface-container-lowest font-bold text-on-surface px-2.5 py-1.5 rounded-xl border border-outline-variant/30 text-xs mt-1 outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-outline block">Attending Doctor</span>
                    <input
                      type="text"
                      value={doctorName}
                      onChange={e => setDoctorName(e.target.value)}
                      className="w-full bg-surface-container-lowest font-bold text-on-surface px-2.5 py-1.5 rounded-xl border border-outline-variant/30 text-xs mt-1 outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-outline block">Doctor Reg / Hospital</span>
                    <p className="font-bold text-on-surface mt-2 truncate">
                      {doctorRegNo} • {hospitalName.split(' ')[0]}
                    </p>
                  </div>
                </div>

                {/* DETECTED MEDICINES INTERACTIVE LIST WITH GENERIC SAVINGS SWITCHER */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-on-surface uppercase tracking-wide flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-primary text-[18px]">medication</span>
                      <span>Detected Prescription Medicines ({detectedItems.length})</span>
                    </span>

                    {totalGenericSavings > 0 && (
                      <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">savings</span>
                        <span>Generic Substitutes save ₹{totalGenericSavings.toFixed(0)}</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {detectedItems.map(item => (
                      <div
                        key={item.id}
                        className="bg-surface-container-lowest p-3.5 rounded-2xl border border-outline-variant/30 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-md">
                              Rx Validated
                            </span>
                            <h5 className="text-sm font-bold text-on-surface truncate">
                              {item.useGeneric && item.genericAlternative ? item.genericAlternative.name : item.name}
                            </h5>
                          </div>
                          
                          <p className="text-[11px] text-on-surface-variant mt-0.5 truncate">
                            Salt: <strong className="text-on-surface">{item.salt}</strong>
                          </p>

                          <div className="flex items-center gap-2 text-[11px] text-primary font-medium mt-1">
                            <span className="material-symbols-outlined text-[13px]">schedule</span>
                            <span>{item.dosage}</span>
                          </div>

                          {/* Generic Savings Recommendation Pill */}
                          {item.genericAlternative && (
                            <div className="mt-2 inline-flex items-center gap-2 bg-secondary-fixed/30 border border-secondary/20 px-2.5 py-1 rounded-xl text-[11px]">
                              <span className="text-on-surface-variant">Switch to Jan-Aushadhi Generic:</span>
                              <strong className="text-primary font-bold">{item.genericAlternative.name}</strong>
                              <span className="text-emerald-700 font-bold">Save ₹{item.genericAlternative.savings}</span>
                              <button
                                type="button"
                                onClick={() => toggleGeneric(item.id)}
                                className={`ml-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase transition-colors ${
                                  item.useGeneric
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-primary text-on-primary hover:bg-primary-container'
                                }`}
                              >
                                {item.useGeneric ? 'Generic Active ✓' : 'Switch & Save'}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Quantity / Duration selector */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-outline-variant/20">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-on-surface-variant font-medium">Duration:</span>
                            <select
                              value={item.durationDays}
                              onChange={e => updateDuration(item.id, Number(e.target.value))}
                              className="bg-surface-container-low text-on-surface text-xs font-bold px-2 py-1 rounded-lg border border-outline-variant/40 outline-none"
                            >
                              <option value={15}>15 Days Course</option>
                              <option value={30}>30 Days Course</option>
                              <option value={60}>60 Days Course</option>
                            </select>
                          </div>

                          <div className="mt-1 text-right">
                            <span className="text-sm font-extrabold text-primary font-headline">
                              ₹{(
                                (item.useGeneric && item.genericAlternative ? item.genericAlternative.price : item.price) *
                                (item.durationDays === 30 ? 2 : 1)
                              ).toFixed(2)}
                            </span>
                            <span className="text-[10px] text-outline block">Incl. 20% Rx Discount</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dispensing Mode Preference */}
                <div className="bg-surface-container-low p-3.5 rounded-2xl border border-outline-variant/30 space-y-2">
                  <span className="text-[11px] uppercase font-bold text-outline block">
                    Dispensing &amp; Fulfillment Instructions:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <label className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${
                      dispenseMode === 'all'
                        ? 'bg-surface-container-lowest border-primary shadow-xs font-bold text-on-surface'
                        : 'bg-surface-container-lowest/50 border-outline-variant/30 text-on-surface-variant'
                    }`}>
                      <input
                        type="radio"
                        name="dispenseMode"
                        checked={dispenseMode === 'all'}
                        onChange={() => setDispenseMode('all')}
                        className="mt-0.5 text-primary"
                      />
                      <div>
                        <span className="block text-on-surface">Dispense All Prescribed Medicines</span>
                        <span className="text-[10px] text-on-surface-variant font-normal">Pack complete prescribed quantities for immediate dispatch</span>
                      </div>
                    </label>

                    <label className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${
                      dispenseMode === 'call_first'
                        ? 'bg-surface-container-lowest border-primary shadow-xs font-bold text-on-surface'
                        : 'bg-surface-container-lowest/50 border-outline-variant/30 text-on-surface-variant'
                    }`}>
                      <input
                        type="radio"
                        name="dispenseMode"
                        checked={dispenseMode === 'call_first'}
                        onChange={() => setDispenseMode('call_first')}
                        className="mt-0.5 text-primary"
                      />
                      <div>
                        <span className="block text-on-surface">Call Me Before Dispensing</span>
                        <span className="text-[10px] text-on-surface-variant font-normal">Pharmacist will call your phone to verify doses &amp; brands</span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* FOOTER ACTION CONTROLS */}
          <div className="p-4 sm:p-5 bg-surface-container-low border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            {workflowStep === 'verified' ? (
              <>
                <div className="flex items-center gap-3 self-start sm:self-auto">
                  <div className="leading-tight">
                    <span className="text-[11px] text-on-surface-variant">Estimated Total:</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl sm:text-2xl font-black text-primary font-headline">
                        ₹{totalPrescriptionPrice.toFixed(2)}
                      </span>
                      {totalGenericSavings > 0 && (
                        <span className="text-xs text-emerald-600 font-bold">
                          Saved ₹{totalGenericSavings.toFixed(0)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setWorkflowStep('input')}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-full border border-outline-variant/40 hover:bg-surface-container text-xs font-bold text-on-surface transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmOrder}
                    className="flex-1 sm:flex-none bg-primary hover:bg-primary-container text-on-primary font-extrabold text-xs sm:text-sm px-6 py-3 rounded-full shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-105 active:scale-95"
                  >
                    <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                    <span>Confirm &amp; Proceed to Cart</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="w-full flex items-center justify-between text-xs text-on-surface-variant">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[18px]">shield</span>
                  <span>100% Confidential &amp; Encrypted Health Records</span>
                </div>
                <button
                  type="button"
                  onClick={handleModalClose}
                  className="px-4 py-2 rounded-full hover:bg-surface-container text-on-surface font-bold transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
