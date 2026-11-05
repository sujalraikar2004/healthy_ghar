import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../store/AppContext';
import { PrescriptionUploadModal } from '../components/PrescriptionUploadModal';
import { HoneycombTransition } from '../components/HoneycombTransition';

interface CenterpieceTelemetry {
  heroVisual: string;
  visualTag: string;
  visualBadge: string;
  visualBadgeIcon: string;
  statPrimary: {
    icon: string;
    label: string;
    value: string;
    tag: string;
  };
  statSecondary: {
    icon: string;
    label: string;
    value: string;
    tag: string;
  };
  liveMetric: {
    icon: string;
    label: string;
    status: string;
    badgeColor: string;
  };
  specTokens: string[];
}

interface HeroSlide {
  id: number;
  badge: string;
  badgeIcon: string;
  badgeBg: string;
  titleMain: string;
  titleSub: string;
  tagline: string;
  subtitle: string;
  discount: string;
  discountSub: string;
  primaryCtaText: string;
  primaryCtaIcon: string;
  primaryCtaAction: () => void;
  secondaryCtaText: string;
  secondaryCtaIcon: string;
  secondaryCtaAction: () => void;
  bgGradient: string;
  bgGlow: string;
  accentColor: string;
  glowColor: string;
  centerpiece: CenterpieceTelemetry;
  naturalAccents?: string[];
  couponCode?: string;
}

export const HomePage: React.FC = () => {
  const {
    products,
    addToCart,
    toggleWishlist,
    isWishlisted,
    navigateTo,
    showToast,
    applyCoupon
  } = useApp();

  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [bestsellerFilter, setBestsellerFilter] = useState<'all' | 'rx' | 'otc' | 'ayurveda'>('all');

  // Slideshow State & Honeycomb Transition
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);
  const [isHoneycombActive, setIsHoneycombActive] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState<'next' | 'prev'>('next');

  // Category Strip Scrolling State
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollCatLeft, setCanScrollCatLeft] = useState(false);
  const [canScrollCatRight, setCanScrollCatRight] = useState(true);

  // Parallax Mouse Coordinates
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  // Countdown timer for Flash Deals (04h : 32m : 18s)
  const [timeLeft, setTimeLeft] = useState(16338);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 16338));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m : ${String(seconds).padStart(2, '0')}s`;

  // 4 Panoramic Themed Slides with High-Tech Holographic Telemetry Centerpieces
  const slides: HeroSlide[] = [
    {
      id: 0,
      badge: '100% HERBAL & AYUSH PURITY',
      badgeIcon: 'eco',
      badgeBg: 'bg-emerald-600/90 text-white',
      titleMain: 'PURE',
      titleSub: 'AYURVEDA',
      tagline: 'Standardized Himalayan Herbs & Classical Formulations',
      subtitle: 'Zero Heavy Metals • Certified by Ministry of AYUSH • Pure Botanical Extracts',
      discount: 'UP TO 50% OFF',
      discountSub: 'Ayurvedic Wellness Fest',
      primaryCtaText: 'Shop Ayurveda',
      primaryCtaIcon: 'arrow_forward',
      primaryCtaAction: () => navigateTo('all-medicines', { category: 'Ayurveda' }),
      secondaryCtaText: 'Claim Code AYURBOGO',
      secondaryCtaIcon: 'redeem',
      secondaryCtaAction: () => copyCouponCode('AYURBOGO'),
      couponCode: 'AYURBOGO',
      bgGradient: 'linear-gradient(135deg, #022c22 0%, #064e3b 35%, #005c55 75%, #044b45 100%)',
      bgGlow: 'rgba(156, 242, 232, 0.28)',
      accentColor: '#005c55',
      glowColor: 'rgba(156, 242, 232, 0.45)',
      centerpiece: {
        heroVisual: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
        visualTag: 'Pure Himalayan Wildcraft',
        visualBadge: 'AYUSH Standard Mark',
        visualBadgeIcon: 'verified',
        statPrimary: {
          icon: 'science',
          label: 'Heavy Metals Purity',
          value: '0.00 ppm (Zero)',
          tag: '✓ 100% Non-Toxic'
        },
        statSecondary: {
          icon: 'spa',
          label: 'Active Bio-Potency',
          value: 'Standardized 95%',
          tag: '✓ Maximum Efficacy'
        },
        liveMetric: {
          icon: 'eco',
          label: 'Batch Purity Test',
          status: 'Passed (CDSCO NABL)',
          badgeColor: 'text-emerald-400'
        },
        specTokens: ['Classical Bhavana Method', 'Zero Artificial Binders', '100% Botanical Source']
      },
      naturalAccents: ['🌿 100% Pure Himalayan Herbs', '🔬 0% Heavy Metals Lab Tested', '📜 Ministry of AYUSH Certified']
    },
    {
      id: 1,
      badge: 'COLD-CHAIN MONITORED Rx',
      badgeIcon: 'ac_unit',
      badgeBg: 'bg-cyan-700/90 text-white',
      titleMain: 'CHRONIC CARE',
      titleSub: 'SPECIALTY Rx',
      tagline: 'Hypertension, Cardiac, Diabetes & Hormone Therapy',
      subtitle: 'IoT 2°C–8°C Temperature Verified • Dispensed & Audited by Senior Pharmacists',
      discount: 'FLAT 25% OFF',
      discountSub: 'CDSCO Verified Batches',
      primaryCtaText: 'Order Prescriptions',
      primaryCtaIcon: 'medication',
      primaryCtaAction: () => navigateTo('all-medicines'),
      secondaryCtaText: 'Upload Doctor Rx',
      secondaryCtaIcon: 'upload_file',
      secondaryCtaAction: () => setIsRxModalOpen(true),
      couponCode: 'CHRONIC25',
      bgGradient: 'linear-gradient(135deg, #022329 0%, #004d47 40%, #0891b2 80%, #042f2e 100%)',
      bgGlow: 'rgba(56, 189, 248, 0.28)',
      accentColor: '#0891b2',
      glowColor: 'rgba(56, 189, 248, 0.45)',
      centerpiece: {
        heroVisual: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
        visualTag: 'IoT Cold-Chain Monitored Safe',
        visualBadge: 'Licensed Rx Vault',
        visualBadgeIcon: 'lock',
        statPrimary: {
          icon: 'thermostat',
          label: 'Insulated Cold-Chain',
          value: '2°C to 8°C Monitored',
          tag: '✓ Active Thermal Sensor'
        },
        statSecondary: {
          icon: 'verified_user',
          label: 'Doctor Prescription',
          value: 'Pharmacist Double-Audited',
          tag: '✓ 2-Tier Quality Check'
        },
        liveMetric: {
          icon: 'qr_code_scanner',
          label: 'CDSCO Batch QR',
          status: '100% Traceable',
          badgeColor: 'text-cyan-400'
        },
        specTokens: ['Tamper-Evident Security Seal', 'Direct Factory Sourced', 'Live GPS Courier Track']
      },
      naturalAccents: ['❄️ 2°C - 8°C Cold-Chain Sealed', '🛡️ CDSCO Verified Batch Audit', '⚡ Express 2-Hour Delivery']
    },
    {
      id: 2,
      badge: 'ACTIVE NUTRITION & WELLNESS',
      badgeIcon: 'fitness_center',
      badgeBg: 'bg-cyan-900/90 text-white',
      titleMain: 'ACTIVE HEALTH',
      titleSub: '& NUTRITION',
      tagline: 'Pure Whey Isolate, Marine Collagen & Active Minerals',
      subtitle: 'Third-Party Lab Tested • 0% Added Sugar • Informed Sport Certified Authentic',
      discount: 'BUY 1 GET 1',
      discountSub: 'Flash Nutrition Sale',
      primaryCtaText: 'Shop Nutrition',
      primaryCtaIcon: 'shopping_bag',
      primaryCtaAction: () => navigateTo('all-medicines', { category: 'Vitamins & Supplements' }),
      secondaryCtaText: 'Nutrition Quiz',
      secondaryCtaIcon: 'quiz',
      secondaryCtaAction: () => navigateTo('health-concerns'),
      couponCode: 'WHEYBOGO',
      bgGradient: 'linear-gradient(135deg, #091a32 0%, #153358 35%, #0f766e 70%, #004d47 100%)',
      bgGlow: 'rgba(56, 189, 248, 0.28)',
      accentColor: '#0284c7',
      glowColor: 'rgba(14, 165, 233, 0.45)',
      centerpiece: {
        heroVisual: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=600&q=80',
        visualTag: 'Informed-Choice Certified Pure',
        visualBadge: 'Labdoor Ranked #1',
        visualBadgeIcon: 'military_tech',
        statPrimary: {
          icon: 'fitness_center',
          label: 'Protein Bioavailability',
          value: '25g Ultra-Pure Isolate',
          tag: '✓ 6.5g Natural BCAAs'
        },
        statSecondary: {
          icon: 'shield',
          label: 'Anti-Doping Tested',
          value: '0 Banned Substances',
          tag: '✓ WADA Compliant'
        },
        liveMetric: {
          icon: 'biotech',
          label: 'Lab Protein Assay',
          status: '100% True-to-Label',
          badgeColor: 'text-sky-400'
        },
        specTokens: ['Cold Microfiltered', 'Zero Added Sugars', 'Enzyme Bio-Absorption Matrix']
      },
      naturalAccents: ['💪 100% Authentic Brand Seal', '🔬 Zero Heavy Metals or Steroids', '🚚 Free Doorstep Delivery']
    },
    {
      id: 3,
      badge: 'CLINICAL DERMA & ACTIVE SKIN',
      badgeIcon: 'spa',
      badgeBg: 'bg-indigo-900/90 text-white',
      titleMain: 'CLINICAL DERMA',
      titleSub: '& SKIN SCIENCE',
      tagline: 'Photostable Sunscreens, Ceramides & Pure Niacinamide',
      subtitle: 'Formulated with Leading Dermatologists • Fragrance-Free • Non-Comedogenic',
      discount: 'UP TO 35% OFF',
      discountSub: 'Specialist Derma Range',
      primaryCtaText: 'Shop Derma',
      primaryCtaIcon: 'auto_awesome',
      primaryCtaAction: () => navigateTo('all-medicines', { category: 'Personal Care' }),
      secondaryCtaText: 'Skin Type Quiz',
      secondaryCtaIcon: 'science',
      secondaryCtaAction: () => navigateTo('health-concerns'),
      couponCode: 'DERMA35',
      bgGradient: 'linear-gradient(135deg, #1e1b4b 0%, #2e266d 35%, #0f766e 75%, #004540 100%)',
      bgGlow: 'rgba(99, 102, 241, 0.28)',
      accentColor: '#6366f1',
      glowColor: 'rgba(99, 102, 241, 0.45)',
      centerpiece: {
        heroVisual: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
        visualTag: 'Dermatologist Approved Clinical',
        visualBadge: 'Barrier Repair Matrix',
        visualBadgeIcon: 'auto_awesome',
        statPrimary: {
          icon: 'water_drop',
          label: 'Ceramide Barrier Hydration',
          value: '+240% Moisture Lock',
          tag: '✓ 72-Hour Epidermal Lock'
        },
        statSecondary: {
          icon: 'wb_sunny',
          label: 'Photostable Defense',
          value: 'SPF 50+ PA++++ Shield',
          tag: '✓ Zero White Cast'
        },
        liveMetric: {
          icon: 'health_and_safety',
          label: 'Clinical Trial Result',
          status: '99.8% Tolerance (0% Irritation)',
          badgeColor: 'text-indigo-400'
        },
        specTokens: ['Non-Comedogenic Active', 'Physiological pH 5.5', 'Barrier Strengthening Ceramides']
      },
      naturalAccents: ['✨ 100% Non-Comedogenic', '💧 Essential Ceramide Barrier', '🧪 Clinical Active Formulas']
    }
  ];

  // The 15 Horizontal Category Icons from the Healthmug layout
  const categoryTiles = [
    { id: 'ayurveda', label: 'Ayurveda', icon: 'eco', color: 'bg-emerald-50 text-emerald-800 border-emerald-200', target: 'Ayurveda' },
    { id: 'homeopathy', label: 'Homeopathy', icon: 'water_drop', color: 'bg-sky-50 text-sky-800 border-sky-200', target: 'Homeopathy' },
    { id: 'allopathy', label: 'Prescription Rx', icon: 'prescriptions', color: 'bg-teal-50 text-teal-800 border-teal-200', target: 'Allopathy' },
    { id: 'nutrition', label: 'Nutrition & Whey', icon: 'fitness_center', color: 'bg-amber-50 text-amber-900 border-amber-200', target: 'Vitamins & Supplements' },
    { id: 'vitamins', label: 'Multivitamins', icon: 'vital_signs', color: 'bg-orange-50 text-orange-800 border-orange-200', target: 'Vitamins & Supplements' },
    { id: 'sexual-wellness', label: 'Sexual Wellness', icon: 'favorite', color: 'bg-rose-50 text-rose-800 border-rose-200', target: 'Personal Care' },
    { id: 'skin-care', label: 'Skin Care', icon: 'spa', color: 'bg-pink-50 text-pink-800 border-pink-200', target: 'Personal Care' },
    { id: 'hair-care', label: 'Hair Care', icon: 'face', color: 'bg-violet-50 text-violet-800 border-violet-200', target: 'Personal Care' },
    { id: 'oral-care', label: 'Oral Care', icon: 'clean_hands', color: 'bg-cyan-50 text-cyan-800 border-cyan-200', target: 'Personal Care' },
    { id: 'baby-care', label: 'Baby Care', icon: 'child_care', color: 'bg-yellow-50 text-yellow-900 border-yellow-200', target: 'Personal Care' },
    { id: 'health-foods', label: 'Health Foods', icon: 'local_cafe', color: 'bg-stone-100 text-stone-800 border-stone-200', target: 'Ayurveda' },
    { id: 'herbal-teas', label: 'Herbal Teas', icon: 'emoji_food_beverage', color: 'bg-lime-50 text-lime-900 border-lime-200', target: 'Ayurveda' },
    { id: 'mens-grooming', label: "Men's Care", icon: 'content_cut', color: 'bg-slate-100 text-slate-800 border-slate-200', target: 'Personal Care' },
    { id: 'supports', label: 'Supports & Braces', icon: 'accessibility_new', color: 'bg-indigo-50 text-indigo-800 border-indigo-200', target: 'Medical Devices' },
    { id: 'devices', label: 'Health Devices', icon: 'medical_services', color: 'bg-teal-50 text-teal-900 border-teal-200', target: 'Medical Devices' }
  ];

  // Smooth Category Carousel Scroll
  const scrollCategoryStrip = (dir: 'left' | 'right') => {
    if (!categoryScrollRef.current) return;
    const scrollAmount = 320;
    categoryScrollRef.current.scrollBy({
      left: dir === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  const handleCategoryScrollCheck = () => {
    if (!categoryScrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = categoryScrollRef.current;
    setCanScrollCatLeft(scrollLeft > 10);
    setCanScrollCatRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  // Honeycomb Wave Slide Change Function
  const triggerSlideChange = (newIndex: number, dir: 'next' | 'prev' = 'next') => {
    if (isHoneycombActive || newIndex === currentSlideIndex) return;

    setIsHoneycombActive(true);
    setTransitionDirection(dir);
    setSlideProgress(0);

    // Midpoint of wave (~280ms) - switch the underlying slide content cleanly
    setTimeout(() => {
      setCurrentSlideIndex(newIndex);
    }, 280);

    // Complete wave (~620ms) - hide honeycomb overlay
    setTimeout(() => {
      setIsHoneycombActive(false);
    }, 620);
  };

  // Auto-play interval for hero carousel
  useEffect(() => {
    if (isHovered || isHoneycombActive) return;

    const intervalTime = 7000;
    const stepTime = 100;
    const increment = (stepTime / intervalTime) * 100;

    const timer = setInterval(() => {
      setSlideProgress(prev => {
        if (prev >= 100) {
          const nextIdx = (currentSlideIndex + 1) % slides.length;
          triggerSlideChange(nextIdx, 'next');
          return 0;
        }
        return prev + increment;
      });
    }, stepTime);

    return () => clearInterval(timer);
  }, [isHovered, isHoneycombActive, currentSlideIndex, slides.length]);

  const handlePrevSlide = () => {
    const prevIdx = currentSlideIndex === 0 ? slides.length - 1 : currentSlideIndex - 1;
    triggerSlideChange(prevIdx, 'prev');
  };

  const handleNextSlide = () => {
    const nextIdx = (currentSlideIndex + 1) % slides.length;
    triggerSlideChange(nextIdx, 'next');
  };

  const handleMouseMoveHero = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 16;
    setMouseOffset({ x, y });
  };

  const handleMouseLeaveHero = () => {
    setMouseOffset({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const copyCouponCode = (code: string) => {
    applyCoupon(code);
    navigator.clipboard?.writeText(code);
    showToast(`Coupon code '${code}' applied!`, 'success');
  };

  // Flash deal products
  const flashDeals = products.filter(p => p.isFlashDeal || p.discountPercent >= 35).slice(0, 4);

  // Filtered bestsellers
  const bestsellers = products.filter(p => {
    if (bestsellerFilter === 'rx') return p.isRxRequired;
    if (bestsellerFilter === 'otc') return !p.isRxRequired;
    if (bestsellerFilter === 'ayurveda') return p.category === 'Ayurveda';
    return p.isBestSeller || p.rating >= 4.7;
  }).slice(0, 12);

  const activeSlide = slides[currentSlideIndex];

  return (
    <div className="flex flex-col w-full min-h-screen overflow-x-hidden">
      {/* 1. TOP LIVE MARQUEE TICKER (Positioned with safe margin to prevent navbar overlap) */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-2">
        <div className="w-full bg-gradient-to-r from-primary to-primary-container text-surface-container-lowest py-2.5 px-4 rounded-2xl shadow-sm border border-primary-fixed/20 flex items-center justify-between text-[11px] sm:text-[12px] font-medium tracking-wide overflow-hidden">
          <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
            <span className="inline-flex items-center gap-1 bg-surface-container-lowest/20 px-2 py-0.5 rounded-full font-bold uppercase text-[10px]">
              <span className="material-symbols-outlined text-[13px] text-primary-fixed">bolt</span>
              Live Express Hub
            </span>
            <span className="hidden sm:inline">⚡ 2-Hour Cold-Chain Delivery Active in 30+ Metro Cities</span>
            <span className="text-surface-container-lowest/50 hidden md:inline">•</span>
            <span className="hidden md:inline">🛡️ 100% CDSCO Verified Batch Traceability</span>
            <span className="text-surface-container-lowest/50 hidden lg:inline">•</span>
            <span className="hidden lg:inline">👨‍⚕️ 1,200+ Verified Doctors Online Right Now</span>
          </div>
          <div className="flex items-center gap-2 shrink-0 pl-2">
            <span className="hidden sm:inline text-surface-container-lowest/90">First Order Code:</span>
            <button
              onClick={() => copyCouponCode('MEDFIRST')}
              className="bg-primary-fixed text-on-primary-fixed px-2.5 py-0.5 rounded font-mono font-bold text-[11px] hover:bg-surface-container-lowest transition-colors shadow-sm"
              title="Copy coupon"
            >
              MEDFIRST (₹150 OFF)
            </button>
          </div>
        </div>
      </div>

      {/* 2. SECTION 1: PANORAMIC HERO SHOWCASE BANNER WITH VANISHING HONEYCOMB TRANSITION */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-1 pb-3">
        <div
          className="w-full rounded-3xl relative overflow-hidden flex flex-col justify-between shadow-2xl text-surface-container-lowest min-h-[460px] sm:min-h-[490px] lg:min-h-[510px] select-none border border-white/20"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeaveHero}
          onMouseMove={handleMouseMoveHero}
        >
          {/* Luminous Animated Background Gradient matching MediCare Palette */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
              style={{ background: activeSlide.bgGradient }}
            />
          </AnimatePresence>

          {/* Ambient Hexagonal Molecular Watermark Lattice */}
          <div className="absolute inset-0 pointer-events-none opacity-10 overflow-hidden">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
              <defs>
                <pattern id="hexPattern" width="56" height="97" patternUnits="userSpaceOnUse" patternTransform="scale(1)">
                  <path
                    d="M28 0 L56 16.16 L56 48.5 L28 64.66 L0 48.5 L0 16.16 Z M28 48.5 L56 64.66 L56 97 L28 113.16 L0 97 L0 64.66 Z"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.2"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#hexPattern)" />
            </svg>
          </div>

          {/* Radial Ambient Glow Orbs */}
          <div
            className="absolute -right-24 -top-24 w-[420px] h-[420px] rounded-full blur-3xl pointer-events-none transition-all duration-700"
            style={{ background: activeSlide.bgGlow }}
          />
          <div
            className="absolute -left-20 -bottom-20 w-[380px] h-[380px] rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-60"
            style={{ background: activeSlide.bgGlow }}
          />

          {/* VANISHING HONEYCOMB TRANSITION OVERLAY */}
          <HoneycombTransition
            isTransitioning={isHoneycombActive}
            direction={transitionDirection}
            accentColor={activeSlide.accentColor}
            glowColor={activeSlide.glowColor}
          />

          {/* Top Bar: Badge & Minimal Slide Counter */}
          <div className="relative z-20 flex items-center justify-between p-4 sm:p-6 pb-2">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 ${activeSlide.badgeBg} px-3.5 py-1.5 rounded-full shadow-md text-[11px] sm:text-[12px] font-bold tracking-wider uppercase border border-white/20 backdrop-blur-md`}>
                <span className="material-symbols-outlined text-[15px]">{activeSlide.badgeIcon}</span>
                <span>{activeSlide.badge}</span>
              </span>
              <div className="hidden md:flex items-center gap-2 text-white/90 text-[11px] font-medium bg-black/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                <span>{activeSlide.tagline}</span>
              </div>
            </div>

            {/* Slide Navigation Tag - Hidden on mobile view */}
            <div className="hidden sm:flex items-center gap-2 bg-black/25 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-[11px] font-mono font-bold">
              <span className="text-white/80">EDITION</span>
              <span className="text-white bg-white/20 px-2 py-0.5 rounded-md">
                0{currentSlideIndex + 1} / 0{slides.length}
              </span>
            </div>
          </div>

          {/* Floating Left and Right Arrow Buttons */}
          <button
            type="button"
            onClick={handlePrevSlide}
            className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-25 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/30 hover:bg-white text-white hover:text-slate-900 backdrop-blur-md transition-all flex items-center justify-center shadow-xl border border-white/30 hover:scale-105 active:scale-95 group"
            aria-label="Previous Slide"
          >
            <span className="material-symbols-outlined text-[22px] sm:text-[26px] group-hover:-translate-x-0.5 transition-transform">chevron_left</span>
          </button>

          <button
            type="button"
            onClick={handleNextSlide}
            className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-25 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/30 hover:bg-white text-white hover:text-slate-900 backdrop-blur-md transition-all flex items-center justify-center shadow-xl border border-white/30 hover:scale-105 active:scale-95 group"
            aria-label="Next Slide"
          >
            <span className="material-symbols-outlined text-[22px] sm:text-[26px] group-hover:translate-x-0.5 transition-transform">chevron_right</span>
          </button>

          {/* MAIN PANORAMIC 3-STAGE CANVAS: Left Typography | Center Multi-Product Shelf | Right Discount & CTA */}
          <div className="relative z-20 px-5 sm:px-12 lg:px-14 py-2 flex-1 flex flex-col lg:flex-row items-center justify-between gap-5 lg:gap-7">
            
            {/* STAGE 1: Display Headline & Action Buttons */}
            <div className="w-full lg:w-[32%] text-center lg:text-left space-y-3 z-10 shrink-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35 }}
                >
                  {/* Clean Headline with Brand Font & Gradient Accent */}
                  <h1 className="font-extrabold tracking-tight leading-[1.05] text-white drop-shadow-md select-none font-headline">
                    <span className="block text-3xl sm:text-4xl lg:text-5xl uppercase tracking-wider">
                      {activeSlide.titleMain}
                    </span>
                    <span className="block text-3xl sm:text-4xl lg:text-5xl uppercase tracking-wider text-primary-fixed drop-shadow-sm mt-0.5">
                      {activeSlide.titleSub}
                    </span>
                  </h1>

                  <p className="text-white/90 text-xs sm:text-sm font-normal leading-relaxed max-w-sm mt-2.5 mx-auto lg:mx-0 drop-shadow-sm">
                    {activeSlide.subtitle}
                  </p>

                  {/* Primary & Secondary Buttons matching MediCare UI */}
                  <div className="pt-3.5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                    <button
                      type="button"
                      onClick={activeSlide.primaryCtaAction}
                      className="bg-surface-container-lowest hover:bg-primary-fixed text-primary hover:text-on-primary-fixed font-extrabold text-xs sm:text-sm px-6 py-3 rounded-full shadow-lg flex items-center gap-2 group transition-all transform hover:scale-105 active:scale-95 border border-white/60"
                    >
                      <span>{activeSlide.primaryCtaText}</span>
                      <span className="material-symbols-outlined text-[17px] group-hover:translate-x-1 transition-transform">
                        {activeSlide.primaryCtaIcon}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={activeSlide.secondaryCtaAction}
                      className="bg-black/20 hover:bg-black/35 text-white font-semibold text-xs sm:text-sm px-4 py-3 rounded-full shadow-md border border-white/25 backdrop-blur-md flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[16px]">{activeSlide.secondaryCtaIcon}</span>
                      <span>{activeSlide.secondaryCtaText}</span>
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* STAGE 2: HOLOGRAPHIC HEALTH-TECH TELEMETRY & CLINICAL SCIENCE POD */}
            <div className="w-full lg:flex-1 relative flex items-center justify-center py-2 sm:py-4">
              <motion.div
                style={{
                  x: mouseOffset.x * 1.5,
                  y: mouseOffset.y * 1.1
                }}
                className="relative w-full max-w-sm sm:max-w-md lg:max-w-lg flex items-center justify-center min-h-[250px] sm:min-h-[280px]"
              >
                {/* Orbital Tech Rings with Delicate Rotation */}
                <div className="absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full border border-white/20 border-dashed animate-[spin_40s_linear_infinite] pointer-events-none opacity-40" />
                <div className="absolute w-68 h-68 sm:w-84 sm:h-84 rounded-full border border-white/10 pointer-events-none" />

                {/* Central Luminous Bio-Pod Showcase with Depth & Parallax */}
                <div className="relative z-10 w-44 h-44 sm:w-56 sm:h-56 rounded-3xl overflow-hidden p-1.5 bg-gradient-to-tr from-white/35 via-white/15 to-transparent backdrop-blur-xl border border-white/40 shadow-2xl group transition-all duration-500 hover:scale-105">
                  <div className="w-full h-full rounded-[20px] overflow-hidden relative shadow-inner bg-black/40">
                    <img
                      src={activeSlide.centerpiece.heroVisual}
                      alt={activeSlide.centerpiece.visualTag}
                      loading="eager"
                      className="w-full h-full object-cover filter contrast-105 group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => {
                        // Resilient fallback to verified Himalayan botanical image
                        (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80';
                      }}
                    />
                    {/* Dark gradient fade for crisp readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />

                    {/* Top Quality Badge */}
                    <div className="absolute top-2.5 left-2.5 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/25 text-[10px] font-bold text-white flex items-center gap-1 shadow-md">
                      <span className="material-symbols-outlined text-[13px] text-primary-fixed">{activeSlide.centerpiece.visualBadgeIcon}</span>
                      <span>{activeSlide.centerpiece.visualBadge}</span>
                    </div>

                    {/* Bottom Tag */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 text-center">
                      <span className="inline-block bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-extrabold text-white tracking-wide border border-white/30 shadow-md">
                        {activeSlide.centerpiece.visualTag}
                      </span>
                    </div>
                  </div>
                </div>

                {/* FLOATING TELEMETRY CHIP 1: Top Right */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.1 }}
                  style={{
                    x: mouseOffset.x * -0.9,
                    y: mouseOffset.y * -0.7
                  }}
                  className="absolute -top-3 -right-1 sm:-top-5 sm:right-0 z-20 bg-surface-container-lowest/95 backdrop-blur-xl p-2.5 sm:p-3 rounded-2xl shadow-2xl border border-white/70 text-on-surface max-w-[170px] sm:max-w-[200px]"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[17px] sm:text-[19px]">{activeSlide.centerpiece.statPrimary.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-on-surface-variant block truncate font-medium">
                        {activeSlide.centerpiece.statPrimary.label}
                      </span>
                      <span className="text-[11px] sm:text-[13px] font-black text-primary block truncate">
                        {activeSlide.centerpiece.statPrimary.value}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded-md inline-block">
                    {activeSlide.centerpiece.statPrimary.tag}
                  </div>
                </motion.div>

                {/* FLOATING TELEMETRY CHIP 2: Bottom Left */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.2 }}
                  style={{
                    x: mouseOffset.x * -1.1,
                    y: mouseOffset.y * -0.9
                  }}
                  className="absolute -bottom-3 -left-1 sm:-bottom-4 sm:left-0 z-20 bg-surface-container-lowest/95 backdrop-blur-xl p-2.5 sm:p-3 rounded-2xl shadow-2xl border border-white/70 text-on-surface max-w-[170px] sm:max-w-[200px]"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-cyan-50 text-cyan-800 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[17px] sm:text-[19px]">{activeSlide.centerpiece.statSecondary.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-on-surface-variant block truncate font-medium">
                        {activeSlide.centerpiece.statSecondary.label}
                      </span>
                      <span className="text-[11px] sm:text-[13px] font-black text-on-surface block truncate">
                        {activeSlide.centerpiece.statSecondary.value}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 text-[9px] font-bold text-cyan-800 bg-cyan-50 px-1.5 py-0.5 rounded-md inline-block">
                    {activeSlide.centerpiece.statSecondary.tag}
                  </div>
                </motion.div>

                {/* LIVE TELEMETRY STATUS PILL: Bottom Center */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.25 }}
                  className="hidden sm:flex absolute -bottom-5 z-20 bg-black/40 backdrop-blur-xl px-3.5 py-1.5 rounded-full border border-white/20 items-center gap-2 text-white shadow-xl"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-medium text-white/90">
                    {activeSlide.centerpiece.liveMetric.label}:
                  </span>
                  <span className="text-[11px] font-bold text-primary-fixed">
                    {activeSlide.centerpiece.liveMetric.status}
                  </span>
                </motion.div>
              </motion.div>
            </div>

            {/* STAGE 3: Polished Glassmorphic Discount & Voucher Card */}
            <div className="w-full lg:w-[22%] flex flex-col items-center lg:items-end justify-center text-center lg:text-right shrink-0 z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.35 }}
                  className="bg-black/25 backdrop-blur-xl border border-white/25 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col items-center lg:items-end max-w-xs"
                >
                  <span className="text-[10px] uppercase tracking-widest text-white/80 font-bold mb-0.5">
                    {activeSlide.discountSub}
                  </span>
                  
                  {/* High Impact Discount Text */}
                  <div className="text-3xl sm:text-4xl font-black text-white tracking-tight drop-shadow-md">
                    {activeSlide.discount}
                  </div>

                  <div className="w-full h-px bg-white/20 my-2.5" />

                  {/* Trust Micro-Bullets */}
                  <div className="space-y-1.5 text-left w-full text-[11px] font-medium text-white/90">
                    {activeSlide.naturalAccents?.map((accent, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <span className="text-xs">{accent}</span>
                      </div>
                    ))}
                  </div>

                  {/* One-Click Coupon Code Voucher */}
                  {activeSlide.couponCode && (
                    <button
                      type="button"
                      onClick={() => copyCouponCode(activeSlide.couponCode!)}
                      className="mt-3 w-full bg-white/15 hover:bg-white/25 border border-dashed border-white/40 rounded-xl p-2 text-center transition-all cursor-pointer group"
                      title="Click to copy coupon code"
                    >
                      <span className="text-[9px] uppercase tracking-wider text-white/80 block font-semibold">
                        Click to Apply Code
                      </span>
                      <span className="font-mono font-black text-xs sm:text-sm text-primary-fixed tracking-wider flex items-center justify-center gap-1">
                        <span>{activeSlide.couponCode}</span>
                        <span className="material-symbols-outlined text-[13px] opacity-70 group-hover:opacity-100">content_copy</span>
                      </span>
                    </button>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* BOTTOM ATTRACTIVE SLIDE BAR: Minimalist & Clean Segmented Capsule Dock */}
          <div className="relative z-20 px-4 sm:px-6 py-2.5">
            <div className="flex items-center justify-center">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-black/30 backdrop-blur-md p-1.5 rounded-full border border-white/20 shadow-lg max-w-full overflow-x-auto scrollbar-none">
                {slides.map((s, idx) => {
                  const isActive = idx === currentSlideIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => triggerSlideChange(idx, idx > currentSlideIndex ? 'next' : 'prev')}
                      className={`relative px-3 sm:px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${
                        isActive
                          ? 'bg-surface-container-lowest text-primary shadow-sm font-bold'
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">{s.badgeIcon}</span>
                      <span className="text-[11px] sm:text-xs">
                        0{idx + 1} {s.titleMain}
                      </span>

                      {/* Active Progress Capsule Fill */}
                      {isActive && (
                        <div className="absolute -bottom-1 left-3 right-3 h-[2px] bg-primary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-container transition-all duration-100"
                            style={{ width: `${slideProgress}%` }}
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HEALTHMUG-STYLE HORIZONTAL CATEGORY ICON STRIP (DIRECTLY BELOW HERO) */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4">
        <div className="relative bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-sm border border-outline-variant/30">
          
          {/* Header Row */}
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[22px]">category</span>
              <h2 className="text-sm sm:text-base font-extrabold text-on-surface font-headline tracking-tight">
                Shop by Health Care Department &amp; Specialty
              </h2>
            </div>
            
            {/* Scroll Chevrons */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollCategoryStrip('left')}
                disabled={!canScrollCatLeft}
                className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center justify-center shadow-sm"
                aria-label="Scroll Categories Left"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={() => scrollCategoryStrip('right')}
                disabled={!canScrollCatRight}
                className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center justify-center shadow-sm"
                aria-label="Scroll Categories Right"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          </div>

          {/* Horizontal Icon Shelf */}
          <div
            ref={categoryScrollRef}
            onScroll={handleCategoryScrollCheck}
            className="flex items-center gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-none scroll-smooth px-1"
          >
            {categoryTiles.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigateTo('all-medicines', { category: cat.target })}
                className="flex flex-col items-center text-center group shrink-0 w-20 sm:w-24 focus:outline-none"
              >
                {/* Circular/Squircle Icon Container */}
                <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${cat.color} border shadow-sm flex items-center justify-center group-hover:scale-110 group-hover:shadow-md transition-all duration-200`}>
                  <span className="material-symbols-outlined text-[26px] sm:text-[30px] group-hover:rotate-6 transition-transform">
                    {cat.icon}
                  </span>
                </div>

                {/* Category Label */}
                <span className="text-[11px] sm:text-[12px] font-bold text-on-surface mt-2 group-hover:text-primary transition-colors leading-tight line-clamp-1">
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>


      {/* 3. SECTION 2: 6 QUICK ACTION TILES (Essential Shortcuts) */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-2">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            type="button"
            onClick={() => setIsRxModalOpen(true)}
            className="bg-gradient-to-b from-emerald-500/10 via-surface-container-lowest to-surface-container-lowest p-3.5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center text-center group border border-emerald-500/30 relative overflow-hidden"
          >
            <span className="absolute top-1.5 right-1.5 bg-emerald-600 text-white text-[8px] font-black px-1.5 py-0.2 rounded-full uppercase">
              Fast
            </span>
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-2 group-hover:scale-110 transition-transform shadow-sm">
              <span className="material-symbols-outlined text-[22px]">receipt_long</span>
            </div>
            <span className="text-[12px] sm:text-[13px] font-extrabold text-on-surface mb-0.5">Upload Rx</span>
            <span className="text-[10px] text-emerald-700 font-bold">Review in 5 mins</span>
          </button>

          <button
            type="button"
            onClick={() => {
              showToast('Loading past orders for 1-click reorder...');
              navigateTo('my-orders');
            }}
            className="bg-surface-container-lowest p-3.5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center text-center group border border-outline-variant/30"
          >
            <div className="w-11 h-11 rounded-xl bg-primary-fixed/30 text-primary flex items-center justify-center mb-2 group-hover:bg-primary group-hover:text-on-primary transition-colors">
              <span className="material-symbols-outlined text-[22px]">autorenew</span>
            </div>
            <span className="text-[12px] sm:text-[13px] font-bold text-on-surface mb-0.5">Quick Reorder</span>
            <span className="text-[10px] text-on-surface-variant">1-Click repeat</span>
          </button>

          <button
            type="button"
            onClick={() => {
              showToast('Fetching live courier status...');
              navigateTo('my-orders');
            }}
            className="bg-surface-container-lowest p-3.5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center text-center group border border-outline-variant/30"
          >
            <div className="w-11 h-11 rounded-xl bg-surface-container text-primary flex items-center justify-center mb-2 group-hover:bg-primary group-hover:text-on-primary transition-colors">
              <span className="material-symbols-outlined text-[22px]">local_shipping</span>
            </div>
            <span className="text-[12px] sm:text-[13px] font-bold text-on-surface mb-0.5">Track Order</span>
            <span className="text-[10px] text-on-surface-variant">Live GPS ETA</span>
          </button>

          <button
            type="button"
            onClick={() => {
              showToast('Opening NABL certified diagnostics packages');
              navigateTo('health-concerns');
            }}
            className="bg-surface-container-lowest p-3.5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center text-center group border border-outline-variant/30"
          >
            <div className="w-11 h-11 rounded-xl bg-tertiary-fixed/40 text-tertiary flex items-center justify-center mb-2 group-hover:bg-tertiary group-hover:text-on-tertiary transition-colors">
              <span className="material-symbols-outlined text-[22px]">biotech</span>
            </div>
            <span className="text-[12px] sm:text-[13px] font-bold text-on-surface mb-0.5">Book Lab Tests</span>
            <span className="text-[10px] text-tertiary font-bold">Up to 70% Off</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('all-medicines', { category: 'Ayurveda' })}
            className="bg-surface-container-lowest p-3.5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center text-center group border border-outline-variant/30"
          >
            <div className="w-11 h-11 rounded-xl bg-secondary-fixed text-primary flex items-center justify-center mb-2 group-hover:bg-primary group-hover:text-on-primary transition-colors">
              <span className="material-symbols-outlined text-[22px]">spa</span>
            </div>
            <span className="text-[12px] sm:text-[13px] font-bold text-on-surface mb-0.5">Ayurvedic Store</span>
            <span className="text-[10px] text-on-surface-variant">100% Pure Herbs</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('all-medicines', { filter: 'offers' })}
            className="bg-surface-container-lowest p-3.5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center text-center group border border-outline-variant/30"
          >
            <div className="w-11 h-11 rounded-xl bg-error-container text-error flex items-center justify-center mb-2 group-hover:bg-error group-hover:text-on-error transition-colors">
              <span className="material-symbols-outlined text-[22px]">percent</span>
            </div>
            <span className="text-[12px] sm:text-[13px] font-bold text-on-surface mb-0.5">Super Deals</span>
            <span className="text-[10px] text-error font-bold">Coupons &amp; Offers</span>
          </button>
        </div>
      </section>

      {/* INNOVATIVE DEDICATED PRESCRIPTION ORDERING SHOWCASE */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-3">
        <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-cyan-950 text-white rounded-3xl p-5 sm:p-8 shadow-xl relative overflow-hidden border border-emerald-500/30">
          
          {/* Subtle background circuit watermark */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-center">
            <span className="material-symbols-outlined text-[300px]">receipt_long</span>
          </div>

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            
            {/* Left Content: Value Proposition & 3 Steps */}
            <div className="flex-1 space-y-3.5">
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-[15px]">verified</span>
                <span>CDSCO Regulated Telepharmacy • 100% Genuine Medicines</span>
              </div>

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight font-headline text-white leading-tight">
                Order Medicines Quickly With Doctor's Prescription
              </h2>

              <p className="text-xs sm:text-sm text-white/85 max-w-2xl leading-relaxed">
                Skip searching long chemical salt names! Upload your doctor's written prescription, snap a photo, or send it on WhatsApp. Our registered clinical pharmacists verify doses, recommend cost-saving generic bio-equivalents, and deliver within 2 hours.
              </p>

              {/* 3 Step Indicator */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/15 flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-400 text-slate-950 flex items-center justify-center shrink-0 font-black text-xs">
                    1
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Snap &amp; Upload Rx</p>
                    <p className="text-[11px] text-white/70">Phone camera, PDF, or WhatsApp</p>
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/15 flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-400 text-slate-950 flex items-center justify-center shrink-0 font-black text-xs">
                    2
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Pharmacist Audit</p>
                    <p className="text-[11px] text-white/70">Dose verified &amp; savings applied</p>
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/15 flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-cyan-400 text-slate-950 flex items-center justify-center shrink-0 font-black text-xs">
                    3
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">2-Hour Delivery</p>
                    <p className="text-[11px] text-white/70">Doorstep cold-chain delivery</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRxModalOpen(true)}
                  className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs sm:text-sm px-6 py-3 rounded-full shadow-lg transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                  <span>Upload Doctor's Prescription</span>
                </button>

                <a
                  href="https://api.whatsapp.com/send?phone=919820012345&text=Hello%20HealthyGhar%20Pharmacist,%20I%20would%20like%20to%20order%20medicines%20from%20my%20prescription."
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => showToast('Opening WhatsApp Prescription Ordering Desk...', 'info')}
                  className="bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm px-4 py-3 rounded-full border border-white/20 backdrop-blur-md transition-all flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px] text-emerald-400">chat</span>
                  <span>Order via WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => navigateTo('consultation')}
                  className="text-white/80 hover:text-white text-xs font-semibold px-3 py-2 flex items-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px] text-cyan-300">video_call</span>
                  <span>Don't have an Rx? Free Doctor Call →</span>
                </button>
              </div>
            </div>

            {/* Right Interactive Drop-Zone Tile */}
            <div
              onClick={() => setIsRxModalOpen(true)}
              className="w-full lg:w-72 bg-white/10 hover:bg-white/15 backdrop-blur-xl rounded-3xl p-5 border-2 border-dashed border-emerald-400/50 hover:border-emerald-400 flex flex-col items-center text-center cursor-pointer transition-all group shrink-0 shadow-xl"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/20 text-emerald-300 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-inner">
                <span className="material-symbols-outlined text-[36px]">cloud_upload</span>
              </div>
              <h4 className="text-sm font-extrabold text-white">
                Drag &amp; Drop Prescription Here
              </h4>
              <p className="text-[11px] text-white/70 mt-1">
                Supports PDF, JPG, PNG or Camera snap
              </p>
              <span className="mt-3 bg-white text-slate-900 font-extrabold text-xs px-4 py-2 rounded-full shadow-md group-hover:bg-emerald-300 transition-colors flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                <span>Select &amp; Scan Now</span>
              </span>
              <div className="mt-3 flex items-center gap-1 text-[10px] text-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Dr. Rajesh Iyer &amp; 4 pharmacists online</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECTION 3: FLASH DEALS OF THE DAY (WITH EDGE-TO-EDGE FILL IMAGES & FULL RED LIKED HEART) */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4">
        <div className="bg-gradient-to-r from-error-container/60 via-surface-container-low to-primary-fixed/20 rounded-3xl p-4 sm:p-6 border border-error/20 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-outline-variant/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-error text-on-error flex items-center justify-center shrink-0 shadow-md">
                <span className="material-symbols-outlined text-[24px]">bolt</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-on-surface font-headline">Flash Deals of the Day</h2>
                  <span className="bg-error text-on-error text-[10px] px-2 py-0.5 rounded font-bold uppercase animate-pulse">
                    Limited Stock
                  </span>
                </div>
                <p className="text-[11px] text-on-surface-variant">
                  Exclusive flash prices refreshed every 6 hours
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1.5 bg-surface-container-lowest px-3.5 py-1.5 rounded-xl border border-error/30 shadow-sm">
                <span className="text-[11px] text-on-surface-variant font-bold">Ends in:</span>
                <span className="font-mono font-bold text-error text-[13px] tracking-wider">{formattedTime}</span>
              </div>
            </div>
          </div>

          {/* Flash Deals Responsive Grid: 2 cols on mobile, 4 on desktop */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {flashDeals.map((item) => {
              const liked = isWishlisted(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 hover:shadow-xl transition-all flex flex-col justify-between group overflow-hidden"
                >
                  <div>
                    {/* Product Image Stage: Edge-to-Edge Fill Container */}
                    <div
                      onClick={() => navigateTo('product-detail', { slug: item.slug })}
                      className="relative w-full aspect-square bg-gradient-to-b from-surface-container-low to-surface-container-lowest/80 overflow-hidden flex items-center justify-center p-2 cursor-pointer"
                    >
                      <span className="absolute top-2 left-2 bg-error text-on-error text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm z-10">
                        {item.discountPercent}% OFF
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(item);
                        }}
                        className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center transition-all z-10 active:scale-90 ${
                          liked ? 'text-red-500 shadow-sm' : 'text-on-surface-variant hover:text-red-500'
                        }`}
                        title={liked ? "Liked! In Wishlist" : "Add to Wishlist"}
                      >
                        <span
                          className={`material-symbols-outlined text-[16px] transition-colors ${
                            liked ? 'text-red-500' : ''
                          }`}
                          style={{ fontVariationSettings: liked ? "'FILL' 1" : "'FILL' 0" }}
                        >
                          {liked ? 'favorite' : 'favorite_border'}
                        </span>
                      </button>
                      <img
                        alt={item.name}
                        src={item.primaryImage}
                        className="w-full h-full object-contain p-1 mix-blend-multiply group-hover:scale-110 transition-transform duration-300 drop-shadow-sm"
                      />
                    </div>

                    <div className="p-3">
                      <span className="text-[10px] text-primary font-bold uppercase tracking-wider block truncate">
                        {item.subcategory}
                      </span>
                      <h3
                        onClick={() => navigateTo('product-detail', { slug: item.slug })}
                        className="text-[12px] sm:text-[14px] font-bold text-on-surface line-clamp-1 hover:text-primary cursor-pointer mt-0.5"
                        title={item.name}
                      >
                        {item.name}
                      </h3>

                      <div className="flex items-baseline gap-1.5 mt-1.5">
                        <span className="text-sm sm:text-base font-bold text-on-surface">
                          ₹{item.price.toFixed(0)}
                        </span>
                        <span className="text-[11px] text-outline line-through">
                          ₹{item.mrp.toFixed(0)}
                        </span>
                      </div>

                      <div className="mt-2">
                        <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-error h-full rounded-full"
                            style={{ width: `${item.flashClaimedPercent || 78}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-error font-semibold mt-1">
                          {item.flashClaimedPercent || 78}% Claimed • Fast selling
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 pt-0">
                    <button
                      type="button"
                      onClick={() => addToCart(item, 1)}
                      className="w-full bg-primary hover:bg-primary-container text-on-primary text-[12px] py-2 rounded-xl transition-colors flex items-center justify-center gap-1 font-bold shadow-sm active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[15px]">add_shopping_cart</span>
                      <span>Claim Deal</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. SECTION 4: POPULAR MEDICINE & HEALTHCARE CATEGORIES */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-on-surface font-headline">
              Popular Medicine &amp; Healthcare Categories
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Certified pharmaceuticals, chronic care &amp; wellness essentials
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('all-categories')}
            className="text-primary text-xs sm:text-sm font-bold flex items-center gap-1 hover:underline shrink-0"
          >
            <span>View All</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {[
            { name: 'Allopathy', icon: 'medication', count: '18,400+ Products', tag: '25% OFF', category: 'Allopathy' },
            { name: 'Ayurvedic Care', icon: 'eco', count: '4,120+ Products', tag: 'Up to 30%', category: 'Ayurveda' },
            { name: 'Homeopathy', icon: 'water_drop', count: '2,600+ Products', tag: 'Flat 20%', category: 'Homeopathy' },
            { name: 'Vitamins & Nutrition', icon: 'pill', count: '5,890+ Products', tag: 'Up to 40%', category: 'Vitamins & Supplements' },
            { name: 'Diabetes Essentials', icon: 'bloodtype', count: '1,850+ Products', tag: 'Best Deal', category: 'Diabetes Essentials' },
            { name: 'Cardiac Care', icon: 'favorite', count: '940+ Products', tag: 'Special', category: 'Cardiovascular & BP' },
            { name: 'Personal & Skin Care', icon: 'face', count: '7,200+ Products', tag: '35% OFF', category: 'Personal Care' },
            { name: 'Baby & Infant Care', icon: 'child_friendly', count: '3,410+ Products', tag: 'Care', category: 'Baby Care' },
            { name: 'Healthcare Devices', icon: 'monitor_heart', count: '1,180+ Products', tag: 'Up to 50%', category: 'Healthcare Devices' },
            { name: 'Fitness & Nutrition', icon: 'fitness_center', count: '2,150+ Products', tag: 'Protein', category: 'Fitness & Nutrition' },
          ].map((cat, idx) => (
            <div
              key={idx}
              onClick={() => navigateTo('all-medicines', { category: cat.category })}
              className="bg-surface-container-lowest p-3.5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all text-center relative overflow-hidden group cursor-pointer border border-outline-variant/30"
            >
              <span className="absolute top-2 right-2 bg-error text-on-error text-[9px] px-1.5 py-0.5 rounded font-bold">
                {cat.tag}
              </span>
              <div className="w-12 h-12 mx-auto rounded-2xl bg-surface-container-low flex items-center justify-center text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-on-primary transition-all mb-2.5">
                <span className="material-symbols-outlined text-[26px]">{cat.icon}</span>
              </div>
              <h3 className="text-[12px] sm:text-[13px] font-bold text-on-surface mb-0.5 truncate">{cat.name}</h3>
              <p className="text-[10px] text-on-surface-variant truncate">{cat.count}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. SECTION 5: BESTSELLING MEDICINES SHELF (GRID-OCCUPYING IMAGES & SOLID RED LIKE HEART) */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-6" id="bestsellers">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-[11px] mb-1 font-bold">
              <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
              <span>Verified High Demand</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-on-surface font-headline">
              Bestselling Medicines &amp; Daily Essentials
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Procured directly from certified pharmaceutical plants with batch traceability
            </p>
          </div>

          {/* Quick Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setBestsellerFilter('all')}
              className={`px-3 py-1.5 rounded-full text-[11px] sm:text-[12px] shadow-sm whitespace-nowrap transition-all font-bold ${
                bestsellerFilter === 'all'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
              }`}
            >
              All Top Sellers
            </button>
            <button
              onClick={() => setBestsellerFilter('rx')}
              className={`px-3 py-1.5 rounded-full text-[11px] sm:text-[12px] shadow-sm whitespace-nowrap transition-all font-bold ${
                bestsellerFilter === 'rx'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
              }`}
            >
              Prescription (Rx)
            </button>
            <button
              onClick={() => setBestsellerFilter('otc')}
              className={`px-3 py-1.5 rounded-full text-[11px] sm:text-[12px] shadow-sm whitespace-nowrap transition-all font-bold ${
                bestsellerFilter === 'otc'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
              }`}
            >
              OTC Essentials
            </button>
            <button
              onClick={() => setBestsellerFilter('ayurveda')}
              className={`px-3 py-1.5 rounded-full text-[11px] sm:text-[12px] shadow-sm whitespace-nowrap transition-all font-bold ${
                bestsellerFilter === 'ayurveda'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
              }`}
            >
              Ayurvedic
            </button>
          </div>
        </div>

        {/* Product Cards Grid: 2 columns on mobile, 3 on tablet, 6 on desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
          {bestsellers.map((product) => {
            const wish = isWishlisted(product.id);
            return (
              <div
                key={product.id}
                className="bg-surface-container-lowest rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between group relative border border-outline-variant/30 overflow-hidden"
              >
                <div>
                  {/* Image Stage: Completely fills the container */}
                  <div
                    onClick={() => navigateTo('product-detail', { slug: product.slug })}
                    className="relative w-full aspect-square bg-gradient-to-b from-surface-container-low to-surface-container-lowest/90 overflow-hidden flex items-center justify-center p-2 cursor-pointer"
                  >
                    <span className="absolute top-2 left-2 bg-error text-on-error text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm z-10">
                      {product.discountPercent}% OFF
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product);
                      }}
                      className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center transition-all z-10 active:scale-90 ${
                        wish ? 'text-red-500 shadow-sm' : 'text-on-surface-variant hover:text-red-500'
                      }`}
                      title={wish ? "Liked! In Wishlist" : "Add to Wishlist"}
                    >
                      <span
                        className={`material-symbols-outlined text-[16px] transition-colors ${
                          wish ? 'text-red-500' : ''
                        }`}
                        style={{ fontVariationSettings: wish ? "'FILL' 1" : "'FILL' 0" }}
                      >
                        {wish ? 'favorite' : 'favorite_border'}
                      </span>
                    </button>

                    <img
                      src={product.primaryImage}
                      alt={product.name}
                      className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-300 drop-shadow-sm p-1"
                    />
                  </div>

                  <div className="p-3 pb-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      {product.isRxRequired ? (
                        <span className="bg-tertiary-fixed text-tertiary text-[9px] px-1.5 py-0.5 rounded font-bold shrink-0">
                          Rx Required
                        </span>
                      ) : (
                        <span className="bg-surface-container text-primary text-[9px] px-1.5 py-0.5 rounded font-bold shrink-0">
                          OTC
                        </span>
                      )}
                      <span className="text-on-surface-variant text-[10px] truncate">{product.brand}</span>
                    </div>

                    <h3
                      onClick={() => navigateTo('product-detail', { slug: product.slug })}
                      className="text-[12px] sm:text-[13px] font-bold text-on-surface line-clamp-1 group-hover:text-primary transition-colors cursor-pointer"
                      title={product.name}
                    >
                      {product.name}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-on-surface-variant line-clamp-1 mb-1">
                      {product.saltComposition}
                    </p>

                    <div className="flex items-center gap-1 mb-2">
                      <div className="flex items-center text-tertiary text-[11px]">
                        <span className="material-symbols-outlined text-[13px]">star</span>
                        <span className="ml-0.5 font-bold">{product.rating}</span>
                      </div>
                      <span className="text-outline text-[10px]">({product.reviewCount})</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 pt-0">
                  <div className="flex items-baseline gap-1.5 mb-2">
                    <span className="text-sm sm:text-base font-bold text-on-surface">
                      ₹{product.price.toFixed(0)}
                    </span>
                    <span className="text-[11px] text-outline line-through">
                      ₹{product.mrp.toFixed(0)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart(product, 1)}
                    className="w-full bg-primary hover:bg-primary-container text-on-primary text-[12px] py-2 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1 font-bold active:scale-95"
                  >
                    <span className="material-symbols-outlined text-[15px]">add_shopping_cart</span>
                    <span>Add</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. SECTION 6: HIGH-IMPACT PROMOTIONAL AD BANNER (DIABETES & CHRONIC CARE PROGRAM) */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4">
        <div className="w-full bg-gradient-to-r from-teal-900 via-primary to-emerald-900 rounded-3xl p-5 sm:p-8 text-surface-container-lowest shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 bg-surface-container-lowest/20 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-2">
              <span className="material-symbols-outlined text-[15px] text-primary-fixed">bloodtype</span>
              <span>Chronic Diabetes &amp; BP Program</span>
            </div>
            <h3 className="text-xl sm:text-3xl font-extrabold mb-2 leading-tight font-headline">
              Beat Diabetes with Free Glucometer Strips &amp; Doctor Follow-Ups
            </h3>
            <p className="text-surface-container-lowest/90 text-xs sm:text-sm mb-4 leading-relaxed">
              Order your monthly diabetic or hypertension medicines on auto-refill and receive a FREE box of 50 test strips + 1 complimentary tele-consultation with our certified diabetologist.
            </p>
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="bg-surface-container-lowest/15 backdrop-blur px-2.5 py-1 rounded-full flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-primary-fixed">check_circle</span>
                Accu-Chek &amp; OneTouch Compatible
              </span>
              <span className="bg-surface-container-lowest/15 backdrop-blur px-2.5 py-1 rounded-full flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-primary-fixed">check_circle</span>
                HbA1c Blood Test for ₹199
              </span>
            </div>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('all-medicines', { category: 'Diabetes Essentials' })}
              className="bg-surface-container-lowest text-primary hover:bg-surface-container-low font-bold px-5 py-3 rounded-xl shadow-lg transition-all text-xs sm:text-sm flex items-center gap-2"
            >
              <span>Explore Diabetes Care</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('consultation')}
              className="bg-surface-container-lowest/20 hover:bg-surface-container-lowest/30 backdrop-blur font-bold px-4 py-3 rounded-xl border border-surface-container-lowest/30 transition-all text-xs sm:text-sm flex items-center gap-2 text-surface-container-lowest"
            >
              <span className="material-symbols-outlined text-[18px] text-primary-fixed">stethoscope</span>
              <span>Talk to Diabetologist</span>
            </button>
          </div>
        </div>
      </section>

      {/* 8. SECTION 7: NABL LAB TESTS & HEALTH CHECKUP PACKAGES */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="inline-flex items-center gap-1 text-tertiary text-[11px] font-bold uppercase tracking-wider mb-0.5">
              <span className="material-symbols-outlined text-[14px]">biotech</span>
              <span>NABL Certified Diagnostics</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-on-surface font-headline">
              Book Home Sample Collection
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              100% painless blood collection at your doorstep with digital reports in 12 hours
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('health-concerns')}
            className="text-primary text-xs sm:text-sm font-bold flex items-center gap-1 hover:underline shrink-0"
          >
            <span>View 50+ Packages</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Full Body Health Checkup',
              tests: '72 Vital Parameters',
              tag: 'MOST POPULAR',
              desc: 'CBC, Lipid, Liver Function, Kidney Profile, Thyroid & Blood Sugar',
              price: 499,
              mrp: 1999,
              discount: '75% OFF'
            },
            {
              title: 'Comprehensive Cardiac Risk Profile',
              tests: '48 Vital Parameters',
              tag: 'HEART CARE',
              desc: 'High Sensitivity CRP, Lipid Panel, Apolipoprotein, Electrolytes',
              price: 699,
              mrp: 2499,
              discount: '72% OFF'
            },
            {
              title: 'Complete Diabetes Monitoring',
              tests: '36 Vital Parameters',
              tag: 'DIABETES CARE',
              desc: 'HbA1c Glycated Hemoglobin, Fasting Sugar, Microalbuminuria, Creatinine',
              price: 399,
              mrp: 1299,
              discount: '69% OFF'
            },
            {
              title: 'Thyroid & Vitamin D3/B12 Shield',
              tests: '24 Vital Parameters',
              tag: 'ENERGY & IMMUNITY',
              desc: 'Total T3, Total T4, Ultrasensitive TSH, Vitamin D3, Vitamin B12',
              price: 549,
              mrp: 1799,
              discount: '70% OFF'
            }
          ].map((pkg, i) => (
            <div
              key={i}
              className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/30 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    {pkg.tag}
                  </span>
                  <span className="bg-error text-on-error text-[10px] font-bold px-1.5 py-0.5 rounded">
                    {pkg.discount}
                  </span>
                </div>
                <h3 className="text-[14px] font-bold text-on-surface mb-1">{pkg.title}</h3>
                <p className="text-[11px] text-primary font-bold mb-2 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">science</span>
                  Includes {pkg.tests}
                </p>
                <p className="text-[11px] text-on-surface-variant line-clamp-2 mb-3">
                  {pkg.desc}
                </p>
              </div>

              <div>
                <div className="flex items-baseline gap-2 mb-2 pt-2 border-t border-outline-variant/20">
                  <span className="text-base font-bold text-on-surface">₹{pkg.price}</span>
                  <span className="text-[11px] text-outline line-through">₹{pkg.mrp}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    showToast(`Booked ${pkg.title} home sample collection!`, 'success');
                    navigateTo('health-concerns');
                  }}
                  className="w-full bg-primary hover:bg-primary-container text-on-primary py-2 rounded-xl text-[12px] font-bold transition-colors flex items-center justify-center gap-1 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[15px]">home_health</span>
                  <span>Book Test @ Home</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. SECTION 8: CAREPASS VIP MEMBERSHIP AD BANNER */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-6">
        <div className="w-full bg-gradient-to-r from-primary-container via-primary to-primary-container text-surface-container-lowest rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="relative z-10 flex-1">
            <div className="inline-flex items-center gap-1.5 bg-surface-container-lowest/15 backdrop-blur-md px-3 py-1 rounded-full text-[11px] mb-3 font-bold">
              <span className="material-symbols-outlined text-[16px] text-tertiary-fixed">stars</span>
              <span className="tracking-wide uppercase text-surface-container-lowest">Healthy Ghar CarePass VIP</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-surface-container-lowest mb-2 leading-tight font-headline">
              Unlimited Free Delivery &amp; Extra 5% Off Every Medicine
            </h3>
            <p className="text-surface-container-lowest/90 text-xs sm:text-sm mb-6 max-w-2xl leading-relaxed">
              Join 350,000+ CarePass subscribers across India. Enjoy zero delivery charges on all orders with no minimum cart value, prioritized 2-hour dispatch, and 1 free tele-consultation every month.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
              <div className="bg-surface-container-lowest/10 backdrop-blur-sm p-3.5 rounded-2xl border border-surface-container-lowest/15">
                <div className="flex items-center gap-2 mb-1">
                  <span className="material-symbols-outlined text-primary-fixed text-[20px]">local_shipping</span>
                  <p className="text-surface-container-lowest text-[13px] font-bold">100% Free Shipping</p>
                </div>
                <p className="text-surface-container-lowest/80 text-[11px]">No minimum order amount required</p>
              </div>

              <div className="bg-surface-container-lowest/10 backdrop-blur-sm p-3.5 rounded-2xl border border-surface-container-lowest/15">
                <div className="flex items-center gap-2 mb-1">
                  <span className="material-symbols-outlined text-primary-fixed text-[20px]">savings</span>
                  <p className="text-surface-container-lowest text-[13px] font-bold">Extra 5% Cashback</p>
                </div>
                <p className="text-surface-container-lowest/80 text-[11px]">Instant credit on all orders</p>
              </div>

              <div className="bg-surface-container-lowest/10 backdrop-blur-sm p-3.5 rounded-2xl border border-surface-container-lowest/15">
                <div className="flex items-center gap-2 mb-1">
                  <span className="material-symbols-outlined text-primary-fixed text-[20px]">video_call</span>
                  <p className="text-surface-container-lowest text-[13px] font-bold">Free Doctor Call</p>
                </div>
                <p className="text-surface-container-lowest/80 text-[11px]">1 complimentary consult every month</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex flex-col items-center lg:items-end shrink-0 bg-surface-container-lowest text-on-surface p-6 rounded-3xl shadow-xl border border-outline-variant/30 text-center lg:text-right min-w-[260px]">
            <span className="bg-tertiary-fixed text-tertiary text-[10px] uppercase font-bold px-2 py-0.5 rounded-full mb-2">
              Special Member Offer
            </span>
            <span className="text-[12px] text-on-surface-variant block font-medium">Annual VIP Membership</span>
            <div className="flex items-baseline justify-center lg:justify-end gap-2 my-1">
              <span className="text-3xl font-extrabold text-primary font-headline">₹499</span>
              <span className="text-sm text-outline line-through">₹1,499</span>
              <span className="text-error font-bold text-[12px]">67% OFF</span>
            </div>
            <p className="text-[11px] text-on-surface-variant mb-4">Billed annually • Cancel anytime</p>
            <button
              type="button"
              onClick={() => showToast('CarePass VIP added to your cart for ₹499/year!', 'success')}
              className="w-full bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-bold px-6 py-3 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span>Upgrade to CarePass VIP</span>
            </button>
          </div>
        </div>
      </section>

      {/* 10. SECTION 9: COUPONS & SAVINGS STORE */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-r from-primary to-primary-container text-surface-container-lowest rounded-3xl p-5 sm:p-7 flex flex-col justify-between shadow-md relative overflow-hidden">
            <div>
              <span className="bg-surface-container-lowest/20 text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full text-surface-container-lowest font-bold">
                Seasonal Immunity Protection
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-surface-container-lowest mt-3 mb-2 font-headline">
                Winter &amp; Monsoon Immunity Specials
              </h3>
              <p className="text-xs sm:text-sm text-surface-container-lowest/85 max-w-sm mb-5 leading-relaxed">
                Up to 50% Off on Facial Steamers, Vitamin C, Zinc, Herbal Kadhas &amp; Pulse Oximeters.
              </p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-surface-container-lowest/20">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-surface-container-lowest/80">Coupon:</span>
                <button
                  type="button"
                  onClick={() => copyCouponCode('HEALTHYGHAR50')}
                  className="bg-surface-container-lowest text-primary px-3 py-1 rounded-lg text-[12px] font-mono font-bold shadow-sm hover:scale-105 transition-transform"
                >
                  HEALTHYGHAR50
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { filter: 'offers' })}
                className="bg-primary-fixed text-on-primary-fixed text-[11px] sm:text-[12px] px-3.5 py-1.5 rounded-lg hover:bg-surface-container-lowest transition-colors shadow-sm font-bold"
              >
                Shop Store
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-tertiary to-tertiary-container text-surface-container-lowest rounded-3xl p-5 sm:p-7 flex flex-col justify-between shadow-md relative overflow-hidden">
            <div>
              <span className="bg-surface-container-lowest/20 text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full text-surface-container-lowest font-bold">
                New Customer Delight
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-surface-container-lowest mt-3 mb-2 font-headline">
                Flat ₹150 OFF + Free Delivery on First Order
              </h3>
              <p className="text-xs sm:text-sm text-surface-container-lowest/85 max-w-sm mb-5 leading-relaxed">
                Applicable on any medicine or daily wellness purchase of ₹599 and above.
              </p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-surface-container-lowest/20">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-surface-container-lowest/80">Coupon:</span>
                <button
                  type="button"
                  onClick={() => copyCouponCode('MEDFIRST')}
                  className="bg-surface-container-lowest text-tertiary px-3 py-1 rounded-lg text-[12px] font-mono font-bold shadow-sm hover:scale-105 transition-transform"
                >
                  MEDFIRST
                </button>
              </div>
              <button
                type="button"
                onClick={() => copyCouponCode('MEDFIRST')}
                className="bg-tertiary-fixed text-on-tertiary-fixed text-[11px] sm:text-[12px] px-3.5 py-1.5 rounded-lg hover:bg-surface-container-lowest transition-colors shadow-sm font-bold"
              >
                Claim Offer
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 11. SECTION 10: BANK & UPI CASHBACK OFFERS STRIP */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-surface-container-lowest p-3.5 rounded-2xl border border-outline-variant/30 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">credit_card</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-on-surface">Axis Bank Cards</p>
              <p className="text-[10px] text-primary font-bold">10% Instant Discount</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-3.5 rounded-2xl border border-outline-variant/30 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">account_balance</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-on-surface">ICICI Bank NetBanking</p>
              <p className="text-[10px] text-tertiary font-bold">Up to ₹250 Cashback</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-3.5 rounded-2xl border border-outline-variant/30 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-error-container text-error flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">qr_code_scanner</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-on-surface">Paytm &amp; PhonePe UPI</p>
              <p className="text-[10px] text-error font-bold">Flat ₹75 Cashback</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-3.5 rounded-2xl border border-outline-variant/30 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-secondary-fixed text-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">currency_rupee</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-on-surface">Cred Pay Rewards</p>
              <p className="text-[10px] text-primary font-bold">Up to ₹500 Cashback</p>
            </div>
          </div>
        </div>
      </section>

      {/* 12. SECTION 11: VERIFIED CUSTOMER REVIEWS */}
      <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-6">
        <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-8 shadow-sm border border-outline-variant/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-on-surface font-headline">
                Verified Customer Feedback
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant">
                Real testimonials from verified patients across Indian metro &amp; tier-2 cities
              </p>
            </div>
            <div className="flex items-center gap-3 bg-surface-container-low px-4 py-2 rounded-2xl">
              <div className="flex items-center text-tertiary">
                <span className="material-symbols-outlined text-[22px]">star</span>
                <span className="text-lg font-bold text-on-surface ml-1">4.8</span>
              </div>
              <div className="text-left">
                <p className="text-[11px] font-bold text-on-surface">Excellent Rating</p>
                <p className="text-[10px] text-on-surface-variant">Based on 45,280+ reviews</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="bg-surface-container-low p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-tertiary mb-2">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-[15px]">star</span>
                  ))}
                </div>
                <p className="text-[12px] sm:text-[13px] text-on-surface italic mb-4 leading-relaxed">
                  “I ordered critical diabetic insulin for my father in Bengaluru. The cold pack packaging was intact and ice cold. Received within 90 minutes. Lifesaving service!”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-surface-container-high/60">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-[11px] flex items-center justify-center">
                  RS
                </div>
                <div>
                  <p className="text-[11px] font-bold text-on-surface">Rohit Sharma</p>
                  <p className="text-[10px] text-on-surface-variant">Bengaluru, Karnataka • Order #MC-91823</p>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-tertiary mb-2">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-[15px]">star</span>
                  ))}
                </div>
                <p className="text-[12px] sm:text-[13px] text-on-surface italic mb-4 leading-relaxed">
                  “Uploading doctor prescription is super smooth. Their licensed pharmacist actually called me within 10 minutes to verify tablet dosage before billing. Exceptional ethics!”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-surface-container-high/60">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-[11px] flex items-center justify-center">
                  AD
                </div>
                <div>
                  <p className="text-[11px] font-bold text-on-surface">Ananya Deshmukh</p>
                  <p className="text-[10px] text-on-surface-variant">Pune, Maharashtra • Order #MC-88129</p>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-tertiary mb-2">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-[15px]">star</span>
                  ))}
                </div>
                <p className="text-[12px] sm:text-[13px] text-on-surface italic mb-4 leading-relaxed">
                  “Regular monthly medicine reorder is now just a single click. Plus the CarePass membership saves me nearly ₹850 each month on chronic cardiac medicines.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-surface-container-high/60">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-[11px] flex items-center justify-center">
                  VK
                </div>
                <div>
                  <p className="text-[11px] font-bold text-on-surface">Vikram Khanna</p>
                  <p className="text-[10px] text-on-surface-variant">South Delhi • Order #MC-74011</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Prescription Upload Modal */}
      <PrescriptionUploadModal isOpen={isRxModalOpen} onClose={() => setIsRxModalOpen(false)} />
    </div>
  );
};
