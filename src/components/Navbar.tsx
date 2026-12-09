import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { PincodeModal } from './PincodeModal';
import { PrescriptionUploadModal } from './PrescriptionUploadModal';

export const Navbar: React.FC = () => {
  const {
    cart,
    wishlist,
    user,
    isAuthenticated,
    activePage,
    navigateTo,
    setIsCartDrawerOpen,
    activePincode,
    products,
    searchQuery,
    setSearchQuery,
    showToast
  } = useApp();

  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const accountMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const categoryNavRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkCategoryScroll = () => {
    if (categoryNavRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = categoryNavRef.current;
      setCanScrollLeft(scrollLeft > 5);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
    }
  };

  useEffect(() => {
    const el = categoryNavRef.current;
    if (el) {
      checkCategoryScroll();
      el.addEventListener('scroll', checkCategoryScroll);
      window.addEventListener('resize', checkCategoryScroll);
      return () => {
        el.removeEventListener('scroll', checkCategoryScroll);
        window.removeEventListener('resize', checkCategoryScroll);
      };
    }
  }, []);

  const scrollCategories = (dir: 'left' | 'right') => {
    if (categoryNavRef.current) {
      const scrollAmount = 260;
      categoryNavRef.current.scrollBy({
        left: dir === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce((sum, item) => sum + (item.selectedVariant?.price || item.product.price) * item.quantity, 0);

  // Close menus on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setIsAccountMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const searchResults = searchQuery.trim()
    ? products.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.saltComposition.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchFocused(false);
    navigateTo('all-medicines', { query: searchQuery });
  };

  const handleVoiceSearch = () => {
    showToast('Listening for medicine or health product name...', 'info');
    setTimeout(() => {
      setSearchQuery('Augmentin 625');
      showToast('Detected: "Augmentin 625"');
    }, 1500);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-surface-container-lowest border-b border-outline-variant/30 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        {/* Top Utility Bar */}
        <div className="bg-inverse-surface text-inverse-on-surface px-6 py-1.5 hidden md:flex items-center justify-between text-body-sm">
          <div className="flex items-center gap-space-md text-[12px]">
            <button
              onClick={() => navigateTo('consultation')}
              className="hover:text-primary-fixed transition-colors flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[15px] text-primary-fixed">stethoscope</span>
              Doctor's Zone
            </button>
            <span className="text-outline">|</span>
            <button
              onClick={() => showToast('Opening Healthcare Partner & Franchise enrollment')}
              className="hover:text-primary-fixed transition-colors"
            >
              Sell With Us
            </button>
            <span className="text-outline">|</span>
            <button
              onClick={() => navigateTo('all-medicines', { filter: 'offers' })}
              className="hover:text-primary-fixed transition-colors"
            >
              Offers &amp; Deals
            </button>
            <span className="text-outline">|</span>
            <button
              onClick={() => showToast('24x7 Support: Call 1800-208-8888 or WhatsApp Pharmacist')}
              className="hover:text-primary-fixed transition-colors"
            >
              Help Center
            </button>
            <span className="text-outline">|</span>
            <button
              onClick={() => showToast('Healthy Ghar: CDSCO certified digital dispensary founded in 2021')}
              className="hover:text-primary-fixed transition-colors"
            >
              About Us
            </button>
          </div>

          <div className="flex items-center gap-space-lg text-[12px]">

            <div
              onClick={() => showToast('Language: English / हिन्दी toggled')}
              className="flex items-center gap-space-xs cursor-pointer hover:text-primary-fixed"
            >
              <span className="material-symbols-outlined text-[16px]">translate</span>
              <span>English / हिंदी</span>
            </div>

            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-[16px]">support_agent</span>
              <span>24x7 Toll Free: <strong className="font-label-sm text-surface-container-lowest font-mono">1800-208-8888</strong></span>
            </div>
          </div>
        </div>

        {/* Main Brand & Search Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-space-md">
          {/* Logo */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-surface-container text-on-surface"
              aria-label="Toggle menu"
            >
              <span className="material-symbols-outlined text-[24px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold shadow-sm group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[24px]">local_pharmacy</span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline-sm text-headline-sm font-bold text-primary tracking-tight leading-none">
                  Healthy Ghar
                </span>
                <span className="text-[10px] tracking-widest text-on-surface-variant font-label-sm uppercase mt-0.5">
                  Online Pharmacy &amp; Rx
                </span>
              </div>
            </button>
          </div>

          {/* Location Delivery Selector & Search Bar */}
          <div className="flex-1 max-w-2xl hidden lg:flex items-center gap-2.5" ref={searchRef}>
            {/* Pincode Selector */}
            <button
              type="button"
              onClick={() => setIsPincodeModalOpen(true)}
              className="h-11 flex items-center gap-2 px-3.5 bg-surface-container-low rounded-xl text-body-sm text-on-surface cursor-pointer border border-outline-variant/50 hover:border-primary hover:bg-surface-container transition-all shrink-0 text-left shadow-xs"
            >
              <span className="material-symbols-outlined text-primary text-[20px]">location_on</span>
              <div className="leading-tight">
                <p className="text-[10px] text-on-surface-variant font-label-sm uppercase font-bold tracking-wider">Deliver to</p>
                <p className="font-label-sm text-on-surface font-semibold truncate max-w-[110px]">{activePincode}</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant text-[16px]">expand_more</span>
            </button>

            {/* Live Autocomplete Search Input */}
            <div className="relative flex-1">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-primary text-[20px] pointer-events-none select-none">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  placeholder="Search medicines, brands, salt formulas, health concerns..."
                  className="w-full h-11 pl-11 pr-20 rounded-xl bg-surface-container-lowest border border-outline-variant/60 hover:border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 text-body-md text-on-surface placeholder:text-outline outline-none transition-all shadow-xs"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-on-surface-variant">
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-surface-container-low text-on-surface-variant hover:text-primary transition-colors"
                      title="Clear"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleVoiceSearch}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-container-low text-on-surface-variant hover:text-primary transition-colors"
                    title="Voice Search"
                  >
                    <span className="material-symbols-outlined text-[19px]">mic</span>
                  </button>
                  <button
                    type="submit"
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary/10 hover:bg-primary text-primary hover:text-white transition-colors"
                    title="Search"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </form>

              {/* Autocomplete Dropdown */}
              {isSearchFocused && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-12 bg-surface-container-lowest rounded-xl shadow-2xl border border-outline-variant/30 py-2 z-50 overflow-hidden divide-y divide-outline-variant/20">
                  <div className="px-3 py-1.5 text-[11px] font-label-sm uppercase font-bold text-outline">
                    Matching Products ({searchResults.length})
                  </div>
                  {searchResults.map(prod => (
                    <div
                      key={prod.id}
                      onClick={() => {
                        setIsSearchFocused(false);
                        navigateTo('product-detail', { slug: prod.slug });
                      }}
                      className="px-3 py-2.5 hover:bg-surface-container flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={prod.primaryImage} alt={prod.name} className="w-9 h-9 object-contain rounded shrink-0 bg-surface-container-low" />
                        <div className="min-w-0">
                          <p className="font-label-sm font-bold text-on-surface text-[13px] truncate">{prod.name}</p>
                          <p className="text-[11px] text-on-surface-variant truncate">{prod.saltComposition}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-label-md font-bold text-primary">₹{prod.price.toFixed(2)}</span>
                        {prod.isRxRequired && (
                          <span className="block text-[9px] text-error font-bold uppercase">Rx Required</span>
                        )}
                      </div>
                    </div>
                  ))}
                  <div
                    onClick={() => {
                      setIsSearchFocused(false);
                      navigateTo('all-medicines', { query: searchQuery });
                    }}
                    className="px-3 py-2 text-center text-primary font-label-sm text-[12px] font-bold hover:bg-surface-container-low cursor-pointer"
                  >
                    View all matching medicines for "{searchQuery}" →
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Action Icons (Help, Orders, Wishlist, Account, Cart) */}
          <div className="flex items-center gap-space-sm sm:gap-space-md shrink-0">
            {/* Need Help Button */}
            <button
              type="button"
              onClick={() => showToast('Need assistance? Call toll-free 1800-208-8888 or consult our online doctor.', 'info')}
              className="hidden xl:flex flex-col items-center text-on-surface-variant hover:text-primary transition-colors text-body-sm"
            >
              <span className="material-symbols-outlined text-[20px]">help_outline</span>
              <span className="text-[11px]">Need Help?</span>
            </button>

            {/* My Orders Button */}
            <button
              type="button"
              onClick={() => navigateTo(isAuthenticated ? 'my-orders' : 'auth')}
              className={`hidden md:flex flex-col items-center transition-colors text-body-sm relative ${
                activePage === 'my-orders' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">local_shipping</span>
              <span className="text-[11px]">My Orders</span>
              {isAuthenticated && <span className="absolute -top-1 right-2 w-2 h-2 rounded-full bg-primary animate-pulse"></span>}
            </button>

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => navigateTo(isAuthenticated ? 'wishlist' : 'auth')}
              className={`flex flex-col items-center transition-colors text-body-sm relative ${
                activePage === 'wishlist' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
              }`}
              title="Saved items"
            >
              <span
                className={`material-symbols-outlined text-[20px] transition-colors ${
                  wishlist.length > 0 ? 'text-red-500' : ''
                }`}
                style={{ fontVariationSettings: wishlist.length > 0 ? "'FILL' 1" : "'FILL' 0" }}
              >
                {wishlist.length > 0 ? 'favorite' : 'favorite_border'}
              </span>
              <span className="hidden sm:inline text-[11px]">Wishlist</span>
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-error text-on-error font-badge-xs text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Account Menu Dropdown */}
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => isAuthenticated ? setIsAccountMenuOpen(!isAccountMenuOpen) : navigateTo('auth')}
                className="flex items-center gap-2 pl-2 border-l border-outline-variant/40 hover:opacity-90 transition-opacity"
              >
                {isAuthenticated ? (
                  <>
                    {user.avatar ? <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/20" /> : <span className="material-symbols-outlined text-primary text-[28px]">account_circle</span>}
                    <div className="hidden sm:block text-left leading-none">
                      <span className="text-[10px] text-on-surface-variant font-medium">Namaste,</span>
                      <p className="font-label-sm text-on-surface font-bold truncate max-w-[100px]">{user.name.split(' ')[0]}</p>
                    </div>
                    <span className="material-symbols-outlined text-on-surface-variant text-[16px] hidden sm:block">expand_more</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-primary text-[26px]">account_circle</span>
                    <span className="hidden sm:block text-[12px] font-bold text-on-surface">Sign in</span>
                  </>
                )}
              </button>

              {isAccountMenuOpen && (
                <div className="absolute right-0 top-11 w-64 bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/30 py-2 z-50 divide-y divide-outline-variant/20 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-2.5">
                    <p className="font-label-md font-bold text-on-surface text-[14px] truncate">{user.name}</p>
                    <p className="text-[11px] text-on-surface-variant truncate">{user.email}</p>
                    <div className="mt-2 inline-flex items-center gap-1.5 bg-secondary-fixed text-primary px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                      <span className="material-symbols-outlined text-[14px]">stars</span>
                      <span>{user.carePoints.toLocaleString()} CarePoints</span>
                    </div>
                  </div>

                  <div className="py-1 text-[13px] font-label-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountMenuOpen(false);
                        navigateTo('patient-profile');
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-surface-container flex items-center gap-2.5 text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-primary text-[18px]">person</span>
                      <span>Patient Profile &amp; ABHA</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountMenuOpen(false);
                        navigateTo('my-orders');
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-surface-container flex items-center gap-2.5 text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-primary text-[18px]">local_shipping</span>
                      <span>Orders &amp; Tracking</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountMenuOpen(false);
                        navigateTo('patient-profile');
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-surface-container flex items-center gap-2.5 text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-primary text-[18px]">folder_shared</span>
                      <span>Prescription Vault</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountMenuOpen(false);
                        navigateTo('consultation');
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-surface-container flex items-center gap-2.5 text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-primary text-[18px]">video_call</span>
                      <span>Doctor Teleconsultation</span>
                    </button>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountMenuOpen(false);
                        navigateTo('auth');
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-surface-container flex items-center gap-2.5 text-error text-[12px] font-label-sm"
                    >
                      <span className="material-symbols-outlined text-[18px]">logout</span>
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              className="flex items-center gap-space-xs bg-primary-container text-on-primary-container px-3.5 py-2 rounded-xl font-label-md hover:bg-primary transition-all shadow-sm group"
            >
              <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">
                shopping_bag
              </span>
              <span className="hidden sm:inline font-bold">
                Cart ({totalCartCount}) - ₹{totalCartPrice.toFixed(0)}
              </span>
              <span className="sm:hidden font-bold">
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Input */}
        <div className="lg:hidden px-4 pb-2.5">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary text-[18px] pointer-events-none select-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search medicines, salts, health concerns..."
              className="w-full h-10 pl-9.5 pr-8 rounded-xl bg-surface-container-low border border-outline-variant/40 text-body-sm text-on-surface outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors"
                title="Clear"
              >
                <span className="material-symbols-outlined text-[15px]">close</span>
              </button>
            )}
          </form>
        </div>

        {/* Secondary Category Navigation Strip with Scroller */}
        <div className="bg-surface-container-lowest border-t border-outline-variant/20 px-2 sm:px-6 relative shadow-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-1 sm:gap-2 relative">
            {/* Left Scroll Button */}
            <button
              type="button"
              onClick={() => scrollCategories('left')}
              className={`w-7 h-7 rounded-full bg-surface-container hover:bg-surface-container-high text-primary flex items-center justify-center transition-all shrink-0 shadow-sm ${
                canScrollLeft ? 'opacity-100 scale-100 cursor-pointer' : 'opacity-0 scale-90 pointer-events-none'
              }`}
              title="Scroll left"
              aria-label="Scroll left"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>

            <nav
              ref={categoryNavRef}
              className="flex-1 flex items-center gap-3 sm:gap-6 overflow-x-auto whitespace-nowrap py-2 text-label-md text-[13px] scrollbar-none scroll-smooth px-1"
            >
              <button
                type="button"
                onClick={() => navigateTo('all-medicines')}
                className={`py-1 transition-colors ${
                  activePage === 'all-medicines'
                    ? 'text-primary font-bold border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                All Medicines
              </button>

              <button
                type="button"
                onClick={() => navigateTo('all-categories')}
                className={`py-1 transition-colors ${
                  activePage === 'all-categories'
                    ? 'text-primary font-bold border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                All Departments
              </button>

              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Allopathy' })}
                className="text-on-surface-variant hover:text-on-surface transition-colors py-1"
              >
                Allopathy
              </button>

              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Ayurveda' })}
                className="text-on-surface-variant hover:text-on-surface transition-colors py-1"
              >
                Ayurveda
              </button>

              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Vitamins & Supplements' })}
                className="text-on-surface-variant hover:text-on-surface transition-colors py-1"
              >
                Vitamins &amp; Supplements
              </button>

              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Personal Care' })}
                className="text-on-surface-variant hover:text-on-surface transition-colors py-1"
              >
                Personal Care
              </button>

              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Healthcare Devices' })}
                className="text-on-surface-variant hover:text-on-surface transition-colors py-1"
              >
                Healthcare Devices
              </button>

              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { category: 'Fitness & Nutrition' })}
                className="text-on-surface-variant hover:text-on-surface transition-colors py-1"
              >
                Fitness &amp; Nutrition
              </button>

              <button
                type="button"
                onClick={() => navigateTo('health-concerns')}
                className={`py-1 transition-colors flex items-center gap-1 ${
                  activePage === 'health-concerns'
                    ? 'text-primary font-bold border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="bg-surface-container-high text-primary px-1.5 py-0.5 rounded text-[10px] uppercase font-bold">
                  Hot
                </span>
                Shop by Concern
              </button>

              <button
                type="button"
                onClick={() => navigateTo('all-medicines', { filter: 'offers' })}
                className="text-on-surface-variant hover:text-on-surface transition-colors py-1 flex items-center gap-1"
              >
                <span className="bg-error text-on-error px-1.5 py-0.5 rounded text-[10px] uppercase font-bold">
                  Sale
                </span>
                Offers %
              </button>
            </nav>

            {/* Right Scroll Button */}
            <button
              type="button"
              onClick={() => scrollCategories('right')}
              className={`w-7 h-7 rounded-full bg-surface-container hover:bg-surface-container-high text-primary flex items-center justify-center transition-all shrink-0 shadow-sm ${
                canScrollRight ? 'opacity-100 scale-100 cursor-pointer' : 'opacity-0 scale-90 pointer-events-none'
              }`}
              title="Scroll right"
              aria-label="Scroll right"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>

            {/* Quick Actions: Upload Rx & Doctor Consultation */}
            <div className="shrink-0 hidden md:flex items-center gap-2 pl-2 border-l border-outline-variant/30">
              <button
                type="button"
                onClick={() => setIsRxModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-label-sm text-[12px] hover:opacity-95 transition-all font-extrabold shadow-sm hover:scale-105 active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                <span>Upload Rx</span>
                <span className="bg-white/20 text-white text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                  5m
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('consultation')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-primary text-primary font-label-sm text-[12px] hover:bg-surface-container-low transition-colors font-bold shadow-sm"
              >
                <span className="material-symbols-outlined text-[16px]">video_call</span>
                <span>Doctor Consultation</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-surface-container-lowest border-t border-outline-variant/30 p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">location_on</span>
                <span className="text-[12px] font-bold text-on-surface">{activePincode}</span>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsPincodeModalOpen(true);
                }}
                className="text-primary text-[12px] font-bold hover:underline"
              >
                Change
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[12px] font-label-sm">
              <button
                onClick={() => { setMobileMenuOpen(false); navigateTo('all-medicines'); }}
                className="p-2.5 rounded-lg bg-surface-container-low text-left font-bold text-on-surface"
              >
                💊 All Medicines
              </button>
              <button
                onClick={() => { setMobileMenuOpen(false); navigateTo('all-categories'); }}
                className="p-2.5 rounded-lg bg-surface-container-low text-left font-bold text-on-surface"
              >
                🏥 Departments
              </button>
              <button
                onClick={() => { setMobileMenuOpen(false); navigateTo('health-concerns'); }}
                className="p-2.5 rounded-lg bg-surface-container-low text-left font-bold text-on-surface"
              >
                🩺 Health Concerns
              </button>
              <button
                onClick={() => { setMobileMenuOpen(false); navigateTo('consultation'); }}
                className="p-2.5 rounded-lg bg-primary-fixed/30 text-primary text-left font-bold"
              >
                📹 Consult Doctor
              </button>
              <button
                onClick={() => { setMobileMenuOpen(false); navigateTo('my-orders'); }}
                className="p-2.5 rounded-lg bg-surface-container-low text-left font-bold text-on-surface"
              >
                📦 My Orders
              </button>
              <button
                onClick={() => { setMobileMenuOpen(false); navigateTo('patient-profile'); }}
                className="p-2.5 rounded-lg bg-surface-container-low text-left font-bold text-on-surface"
              >
                👤 Health Vault
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Sticky Bottom Navigation Bar (Ultra-responsive on all phones) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-lg border-t border-outline-variant/30 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-around max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors min-w-[56px] ${
              activePage === 'home' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">home</span>
            <span className="text-[10px] font-label-sm mt-0.5">Home</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('all-medicines')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors min-w-[56px] ${
              activePage === 'all-medicines' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">medication</span>
            <span className="text-[10px] font-label-sm mt-0.5">Medicines</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('consultation')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors min-w-[56px] ${
              activePage === 'consultation' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <div className="relative">
              <span className="material-symbols-outlined text-[22px]">video_call</span>
              <span className="absolute -top-1 -right-2 bg-tertiary text-on-tertiary text-[8px] font-bold px-1 rounded-full uppercase">
                Dr
              </span>
            </div>
            <span className="text-[10px] font-label-sm mt-0.5">Consult</span>
          </button>

          <button
            type="button"
              onClick={() => navigateTo(isAuthenticated ? 'wishlist' : 'auth')}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors min-w-[56px] relative ${
              activePage === 'wishlist' ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <div className="relative">
              <span
                className={`material-symbols-outlined text-[22px] transition-colors ${
                  wishlist.length > 0 ? 'text-red-500' : ''
                }`}
                style={{ fontVariationSettings: wishlist.length > 0 ? "'FILL' 1" : "'FILL' 0" }}
              >
                {wishlist.length > 0 ? 'favorite' : 'favorite_border'}
              </span>
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-2 bg-error text-on-error font-badge-xs text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </div>
            <span className="text-[10px] font-label-sm mt-0.5">Wishlist</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(true)}
            className="flex flex-col items-center justify-center py-1 px-2 rounded-lg text-primary bg-primary/10 hover:bg-primary/20 transition-colors min-w-[56px] relative font-bold"
          >
            <div className="relative">
              <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-primary text-on-primary font-badge-xs text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {totalCartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-label-sm mt-0.5">
              {totalCartCount > 0 ? `₹${totalCartPrice.toFixed(0)}` : 'Cart'}
            </span>
          </button>
        </div>
      </nav>

      {/* Modals */}
      <PincodeModal isOpen={isPincodeModalOpen} onClose={() => setIsPincodeModalOpen(false)} />
      <PrescriptionUploadModal isOpen={isRxModalOpen} onClose={() => setIsRxModalOpen(false)} />
    </>
  );
};
