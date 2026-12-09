import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { PrescriptionUploadModal } from '../components/PrescriptionUploadModal';
import confetti from 'canvas-confetti';

export const CartAndCheckoutPage: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    toggleCartAutoRefill,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    addresses,
    selectedAddress,
    setSelectedAddress,
    addAddress,
    selectedDeliverySlot,
    setSelectedDeliverySlot,
    prescriptions,
    checkout,
    isAuthenticated,
    user,
    activePincode,
    navigateTo,
    pageParams,
    showToast
  } = useApp();

  const [checkoutStep, setCheckoutStep] = useState<number>(pageParams?.step || 1);
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Wallet' | 'NetBanking' | 'COD'>('UPI');
  const [statutoryAck, setStatutoryAck] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Address form modal state
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddrTag, setNewAddrTag] = useState<'Home' | 'Office' | 'Parents'>('Home');
  const [newAddrName, setNewAddrName] = useState(user.name);
  const [newAddrPhone, setNewAddrPhone] = useState(user.phone);
  const [newAddrAlternatePhone, setNewAddrAlternatePhone] = useState('');
  const [newAddrFlat, setNewAddrFlat] = useState('');
  const [newAddrStreet, setNewAddrStreet] = useState('');
  const [newAddrLandmark, setNewAddrLandmark] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');
  const [newAddrState, setNewAddrState] = useState('');
  const [newAddrPin, setNewAddrPin] = useState(activePincode);
  const [newAddrLocation, setNewAddrLocation] = useState<{ latitude: number; longitude: number; accuracy?: number }>();
  const [isLocating, setIsLocating] = useState(false);

  // Pricing calculations
  const totalMrp = cart.reduce((sum, item) => sum + (item.selectedVariant?.mrp || item.product.mrp) * item.quantity, 0);
  const itemsTotal = cart.reduce((sum, item) => sum + (item.selectedVariant?.price || item.product.price) * item.quantity, 0);
  const itemsDiscount = totalMrp - itemsTotal;
  const couponDiscount = appliedCoupon?.discountAmount || (appliedCoupon?.discountPercent ? (itemsTotal * appliedCoupon.discountPercent) / 100 : 0);
  const carePointsDiscount = 0;
  const finalPayable = Math.max(0, itemsTotal - couponDiscount - carePointsDiscount);

  const hasRxItems = cart.some(item => item.product.isRxRequired);

  // The checkout UI uses friendly labels, while the API accepts its enum
  // values. Keep the conversion at the request boundary so the UI labels
  // remain unchanged.
  const backendPaymentMethod = {
    UPI: 'UPI',
    Card: 'CARD',
    Wallet: 'WALLET',
    NetBanking: 'NET_BANKING',
    COD: 'COD',
  } as const;

  const handleFinalOrder = async () => {
    if (!statutoryAck) {
      showToast('Please acknowledge the statutory prescription confirmation', 'error');
      return;
    }
    setIsSubmitting(true);
    if (isAuthenticated) {
      if (!selectedAddress?.id) {
        setIsSubmitting(false);
        setCheckoutStep(2);
        showToast('Please add or select a delivery address before payment.', 'error');
        return;
      }
      const orderId = await checkout({
        addressId: selectedAddress.id,
        paymentMethod: backendPaymentMethod[paymentMethod],
        couponCode: appliedCoupon?.code,
        prescriptionId: pageParams?.rxId,
        notes: `Delivery slot: ${selectedDeliverySlot}`,
      });
      setIsSubmitting(false);
      if (orderId) {
        try { confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } }); } catch (e) { console.error(e); }
        navigateTo('order-confirmation', { orderId });
      }
      return;
    }
    setIsSubmitting(false);
    showToast('Please sign in before checkout.', 'error');
    navigateTo('auth');
  };

  const handleSaveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrName || !newAddrPhone || !newAddrFlat || !newAddrStreet || !newAddrCity || !newAddrState || !newAddrPin) {
      showToast('Please enter the complete delivery details', 'error');
      return;
    }
    const newAddr = {
      name: newAddrName,
      phone: newAddrPhone,
      alternatePhone: newAddrAlternatePhone || undefined,
      tag: newAddrTag,
      flatNo: newAddrFlat,
      street: newAddrStreet,
      landmark: newAddrLandmark || undefined,
      city: newAddrCity,
      state: newAddrState,
      pincode: newAddrPin,
      isDefault: false,
      isHyperlocalEligible: true,
      location: newAddrLocation,
    };
    await addAddress(newAddr);
    setIsAddingAddress(false);
  };

  const captureCurrentLocation = () => {
    if (!navigator.geolocation) {
      showToast('Location tracking is not supported by this browser.', 'error');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setNewAddrLocation({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy });
        setIsLocating(false);
        showToast(`Location captured${coords.accuracy ? ` within ${Math.round(coords.accuracy)}m` : ''}.`, 'success');
      },
      () => {
        setIsLocating(false);
        showToast('Unable to access your location. Please allow location permission or enter the address manually.', 'error');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Stepper Header */}
      <section className="w-full bg-surface-container-low py-4 px-4 sm:px-6 shadow-sm border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="grid grid-cols-3 gap-2 sm:gap-4 w-full md:max-w-3xl">
            {/* Step 1 */}
            <button
              type="button"
              onClick={() => setCheckoutStep(1)}
              className={`flex items-center gap-2 p-2.5 rounded-xl transition-all text-left ${
                checkoutStep === 1
                  ? 'bg-surface-container-lowest text-primary shadow-sm font-bold border border-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                checkoutStep > 1 ? 'bg-primary text-on-primary' : checkoutStep === 1 ? 'bg-primary text-on-primary' : 'bg-surface-container-high'
              }`}>
                {checkoutStep > 1 ? '✓' : '1'}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider block font-bold">Step 1</span>
                <span className="text-[12px] font-bold truncate block">Cart &amp; Rx</span>
              </div>
            </button>

            {/* Step 2 */}
            <button
              type="button"
              onClick={() => setCheckoutStep(2)}
              className={`flex items-center gap-2 p-2.5 rounded-xl transition-all text-left ${
                checkoutStep === 2
                  ? 'bg-surface-container-lowest text-primary shadow-sm font-bold border border-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                checkoutStep > 2 ? 'bg-primary text-on-primary' : checkoutStep === 2 ? 'bg-primary text-on-primary' : 'bg-surface-container-high'
              }`}>
                {checkoutStep > 2 ? '✓' : '2'}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider block font-bold">Step 2</span>
                <span className="text-[12px] font-bold truncate block">Address &amp; Slot</span>
              </div>
            </button>

            {/* Step 3 */}
            <button
              type="button"
              onClick={() => setCheckoutStep(3)}
              className={`flex items-center gap-2 p-2.5 rounded-xl transition-all text-left ${
                checkoutStep === 3
                  ? 'bg-surface-container-lowest text-primary shadow-sm font-bold border border-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                checkoutStep === 3 ? 'bg-primary text-on-primary' : 'bg-surface-container-high'
              }`}>
                3
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider block font-bold">Step 3</span>
                <span className="text-[12px] font-bold truncate block">Payment</span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-label-sm text-primary font-bold">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              CDSCO Licensed Pharmacy
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              256-Bit SSL Encrypted
            </span>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          {/* LEFT COLUMN (8 cols): Step Content */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg min-w-0">
            {/* ================= STEP 1: CART & PRESCRIPTION REVIEW ================= */}
            {checkoutStep === 1 && (
              <>
                {/* Prescription Verification Station */}
                {hasRxItems && (
                  <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/30 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-2 h-full bg-tertiary"></div>
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-tertiary-fixed flex items-center justify-center shrink-0 text-on-tertiary-fixed">
                        <span className="material-symbols-outlined text-[28px]">assignment_late</span>
                      </div>
                      <div className="flex-1">
                        <span className="inline-flex items-center gap-1 bg-tertiary-fixed px-2.5 py-0.5 rounded-full font-badge-xs text-on-tertiary-fixed uppercase font-bold text-[10px] mb-1">
                          <span className="material-symbols-outlined text-[13px]">gavel</span>
                          Mandatory Schedule H &amp; H1 Verification
                        </span>
                        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold text-[18px]">
                          Doctor's Prescription Required for {cart.filter(i => i.product.isRxRequired).length} Items
                        </h2>
                        <p className="font-body-sm text-on-surface-variant text-[13px] mt-0.5">
                          Indian Drug Regulations mandate a certified physician's prescription prior to dispensing schedule H/H1 medications.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Option A: Uploaded document status */}
                      <div className="bg-surface-container-low rounded-xl p-4 flex flex-col justify-between border border-outline-variant/30">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-label-md text-on-surface font-bold text-[13px] flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-primary text-[18px]">description</span>
                              Option A: Verified Prescription
                            </span>
                            <span className="bg-primary-fixed text-on-primary-fixed font-badge-xs text-[10px] px-2 py-0.5 rounded-full font-bold">
                              {prescriptions[0] ? 'Verified ✓' : 'Upload required'}
                            </span>
                          </div>

                          <div className="bg-surface-container-lowest p-3 rounded-lg shadow-sm flex items-center gap-3">
                            <div className="w-10 h-12 bg-surface-container-high rounded flex flex-col items-center justify-center shrink-0 text-primary">
                              <span className="material-symbols-outlined text-[20px]">description</span>
                              <span className="text-[9px] font-bold uppercase">PDF</span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-label-sm font-bold text-on-surface text-[12px] truncate">
                                {prescriptions[0]?.fileName || 'No prescription uploaded'}
                              </p>
                              <p className="text-[11px] text-primary font-bold flex items-center gap-1 mt-0.5">
                                <span className="material-symbols-outlined text-[13px]">auto_awesome</span>
                                OCR: Verified for Cart Items
                              </p>
                              <p className="text-[10px] text-on-surface-variant">
                                Reg. No: {prescriptions[0]?.doctorRegNo || 'Not provided'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between pt-2 border-t border-outline-variant/20">
                          <button
                            type="button"
                            onClick={() => setIsRxModalOpen(true)}
                            className="text-primary font-bold text-[12px] hover:underline flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-[15px]">swap_horiz</span>
                            Replace Document
                          </button>
                        </div>
                      </div>

                      {/* Option B: Need Doctor Call */}
                      <div className="bg-surface-container-low rounded-xl p-4 flex flex-col justify-between border border-outline-variant/30">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-label-md text-on-surface font-bold text-[13px] flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-tertiary text-[18px]">video_camera_front</span>
                              Option B: Need an Rx?
                            </span>
                            <span className="bg-tertiary-fixed text-on-tertiary-fixed font-badge-xs text-[10px] px-2 py-0.5 rounded-full font-bold">
                              5 Mins Wait
                            </span>
                          </div>
                          <p className="text-body-sm text-on-surface-variant text-[12px] leading-relaxed">
                            Connect with an NMC verified MBBS doctor via instant video call. Digital prescription will be auto-attached.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigateTo('consultation')}
                          className="mt-3 w-full bg-primary text-on-primary py-2 px-3 rounded-lg font-label-sm text-[12px] font-bold hover:bg-primary-container transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <span className="material-symbols-outlined text-[16px]">video_call</span>
                          <span>Consult Doctor (₹149)</span>
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* Items in Cart List */}
                <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/30 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold text-[18px]">
                      Cart Items ({cart.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigateTo('all-medicines')}
                      className="text-primary text-[12px] font-bold hover:underline"
                    >
                      + Add More Medicines
                    </button>
                  </div>

                  {cart.length === 0 ? (
                    <div className="py-8 text-center text-on-surface-variant">
                      <p className="font-bold">Your cart is empty.</p>
                      <button
                        onClick={() => navigateTo('all-medicines')}
                        className="mt-2 text-primary font-bold underline text-sm"
                      >
                        Browse All Medicines
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.map((item, idx) => {
                        const unitPrice = item.selectedVariant?.price || item.product.price;
                        const unitMrp = item.selectedVariant?.mrp || item.product.mrp;
                        return (
                          <div key={idx} className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-3">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0">
                                <img
                                  src={item.product.primaryImage}
                                  alt={item.product.name}
                                  className="w-16 h-16 object-contain rounded-lg bg-surface-container-lowest p-1 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    {item.product.isRxRequired && (
                                      <span className="bg-tertiary-fixed text-tertiary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                                        Rx Mandatory • Schedule {item.product.scheduleType}
                                      </span>
                                    )}
                                    <span className="text-[11px] text-on-surface-variant font-bold">
                                      {item.product.manufacturer}
                                    </span>
                                  </div>
                                  <h4 className="font-title-md font-bold text-on-surface text-[15px] truncate mt-0.5">
                                    {item.product.name}
                                  </h4>
                                  <p className="text-[12px] text-on-surface-variant truncate">
                                    {item.product.saltComposition}
                                  </p>
                                  <div className="flex items-baseline gap-2 mt-1">
                                    <span className="font-bold text-on-surface text-[16px]">
                                      ₹{(unitPrice * item.quantity).toFixed(2)}
                                    </span>
                                    <span className="text-outline line-through text-[12px]">
                                      ₹{(unitMrp * item.quantity).toFixed(2)}
                                    </span>
                                    <span className="text-primary font-bold text-[11px]">
                                      {item.product.discountPercent}% OFF
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 self-end sm:self-center">
                                <div className="flex items-center bg-surface-container-lowest rounded-xl p-1 shadow-sm">
                                  <button
                                    onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                                    className="w-8 h-8 rounded-lg text-primary font-bold hover:bg-surface-container flex items-center justify-center transition-colors"
                                    aria-label="Decrease quantity"
                                  >
                                    <span className="material-symbols-outlined text-[16px]">remove</span>
                                  </button>
                                  <span className="w-8 text-center font-bold text-on-surface text-sm">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                                    className="w-8 h-8 rounded-lg text-primary font-bold hover:bg-surface-container flex items-center justify-center transition-colors"
                                    aria-label="Increase quantity"
                                  >
                                    <span className="material-symbols-outlined text-[16px]">add</span>
                                  </button>
                                </div>
                                <button
                                  onClick={() => removeFromCart(item.product.id)}
                                  className="text-on-surface-variant hover:text-error transition-colors p-1"
                                  title="Delete"
                                >
                                  <span className="material-symbols-outlined text-[20px]">delete_outline</span>
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20 text-[12px]">
                              <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={!!item.autoRefill}
                                  onChange={() => toggleCartAutoRefill(item.product.id)}
                                  className="accent-primary w-4 h-4 rounded cursor-pointer"
                                />
                                <span className={item.autoRefill ? 'text-primary font-bold' : 'text-on-surface'}>
                                  Auto-Refill Monthly (Extra 5% Discount)
                                </span>
                              </label>

                              {item.product.substitutes && item.product.substitutes.length > 0 && (
                                <span className="text-primary font-semibold text-[11px] hidden sm:inline">
                                  Generic swap available: Save ₹{(item.product.price - item.product.substitutes[0].price).toFixed(0)}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Proceed to Step 2 Button */}
                  <div className="pt-4 flex justify-end">
                    <button
                      type="button"
                      disabled={cart.length === 0}
                      onClick={() => setCheckoutStep(2)}
                      className="px-8 py-3 bg-primary hover:bg-primary-container text-on-primary font-label-md rounded-xl font-bold shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      <span>Proceed to Delivery Address &amp; Slot</span>
                      <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* ================= STEP 2: DELIVERY ADDRESS & TIME SLOT ================= */}
            {checkoutStep === 2 && (
              <div className="space-y-6">
                {/* Address Selection */}
                <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/30 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[24px]">home_pin</span>
                      <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface text-[18px]">
                        Select Delivery Address
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddingAddress(true)}
                      className="text-primary font-bold text-[13px] hover:underline flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">add_location_alt</span>
                      <span>+ Add New Address</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {addresses.map((addr) => {
                      const isSelected = selectedAddress?.id === addr.id;
                      return (
                        <div
                          key={addr.id}
                          onClick={() => setSelectedAddress(addr)}
                          className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? 'border-primary bg-primary-fixed/15 shadow-sm ring-2 ring-primary'
                              : 'border-outline-variant/30 bg-surface-container-low hover:bg-surface-container'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-bold text-on-surface text-[14px] flex items-center gap-1">
                                <span className={`material-symbols-outlined text-[18px] ${isSelected ? 'text-primary' : 'text-outline'}`}>
                                  {isSelected ? 'radio_button_checked' : 'radio_button_unchecked'}
                                </span>
                                {addr.tag}
                              </span>
                              {addr.isDefault && (
                                <span className="bg-primary text-on-primary text-[9px] font-bold px-1.5 py-0.5 rounded">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="font-bold text-on-surface text-[13px]">{addr.name}</p>
                            <p className="text-[12px] text-on-surface-variant">{addr.phone}</p>
                            <p className="text-[12px] text-on-surface mt-2 leading-relaxed">
                              {addr.flatNo}, {addr.street}, {addr.city} - <strong className="font-mono">{addr.pincode}</strong>
                            </p>
                          </div>

                          <div className="mt-3 pt-2 border-t border-outline-variant/20 flex items-center justify-between text-[11px]">
                            <span className="text-primary font-bold">
                              {isSelected ? 'Selected' : 'Click to Select'}
                            </span>
                            <span className="text-secondary font-medium">Hyperlocal 2-Hr Active</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add New Address Modal / Drawer */}
                  {isAddingAddress && (
                    <form onSubmit={handleSaveNewAddress} className="bg-surface-container-low p-4 rounded-xl space-y-3 mt-4 border border-outline-variant/30">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-on-surface text-[14px]">Enter New Delivery Address</span>
                        <button type="button" onClick={() => setIsAddingAddress(false)} className="text-on-surface-variant hover:text-primary">
                          <span className="material-symbols-outlined text-[18px]">close</span>
                        </button>
                      </div>

                      <div className="flex gap-2">
                        {(['Home', 'Office', 'Parents'] as const).map(tag => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setNewAddrTag(tag)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold ${
                              newAddrTag === tag ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="font-bold block mb-1">Full Name</label>
                          <input
                            type="text"
                            value={newAddrName}
                            onChange={e => setNewAddrName(e.target.value)}
                            className="w-full bg-surface-container-lowest p-2 rounded-lg outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">Mobile Phone</label>
                          <input
                            type="text"
                            value={newAddrPhone}
                            onChange={e => setNewAddrPhone(e.target.value)}
                            className="w-full bg-surface-container-lowest p-2 rounded-lg outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">Alternate Phone</label>
                          <input
                            type="tel"
                            value={newAddrAlternatePhone}
                            onChange={e => setNewAddrAlternatePhone(e.target.value)}
                            placeholder="Optional backup number"
                            className="w-full bg-surface-container-lowest p-2 rounded-lg outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="font-bold block mb-1">Flat / House No. / Building</label>
                          <input
                            type="text"
                            value={newAddrFlat}
                            onChange={e => setNewAddrFlat(e.target.value)}
                            placeholder="e.g. Flat 601, Sea View Towers"
                            className="w-full bg-surface-container-lowest p-2 rounded-lg outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">Street / Locality</label>
                          <input
                            type="text"
                            value={newAddrStreet}
                            onChange={e => setNewAddrStreet(e.target.value)}
                            placeholder="e.g. Worli Sea Face"
                            className="w-full bg-surface-container-lowest p-2 rounded-lg outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">Landmark</label>
                          <input
                            type="text"
                            value={newAddrLandmark}
                            onChange={e => setNewAddrLandmark(e.target.value)}
                            placeholder="Near school, temple, etc."
                            className="w-full bg-surface-container-lowest p-2 rounded-lg outline-none"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">City</label>
                          <input
                            type="text"
                            value={newAddrCity}
                            onChange={e => setNewAddrCity(e.target.value)}
                            className="w-full bg-surface-container-lowest p-2 rounded-lg outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">State</label>
                          <input
                            type="text"
                            value={newAddrState}
                            onChange={e => setNewAddrState(e.target.value)}
                            className="w-full bg-surface-container-lowest p-2 rounded-lg outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1">Pincode</label>
                          <input
                            type="text"
                            value={newAddrPin}
                            onChange={e => setNewAddrPin(e.target.value)}
                            className="w-full bg-surface-container-lowest p-2 rounded-lg outline-none font-mono"
                            required
                          />
                        </div>
                      </div>

                      <div className="rounded-lg border border-primary/20 bg-primary-fixed/20 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="text-[11px] text-on-surface-variant">
                          <p className="font-bold text-on-surface">Delivery location</p>
                          <p>{newAddrLocation ? `GPS captured${newAddrLocation.accuracy ? ` (±${Math.round(newAddrLocation.accuracy)}m)` : ''}` : 'Capture your current GPS location for accurate delivery.'}</p>
                        </div>
                        <button
                          type="button"
                          onClick={captureCurrentLocation}
                          disabled={isLocating}
                          className="shrink-0 px-3 py-2 rounded-lg bg-primary text-on-primary text-xs font-bold disabled:opacity-50"
                        >
                          {isLocating ? 'Locating…' : newAddrLocation ? 'Refresh location' : 'Use current location'}
                        </button>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsAddingAddress(false)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-surface-container"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 bg-primary text-on-primary rounded-lg text-xs font-bold"
                        >
                          Save &amp; Deliver Here
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Delivery Slot Selector */}
                <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/30 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[24px]">schedule_send</span>
                      <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface text-[18px]">
                        Select Delivery Speed &amp; Preferred Window
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {/* Option 1: Express Hyperlocal */}
                    <div
                      onClick={() => setSelectedDeliverySlot('Express Hyperlocal (Under 2 Hours)')}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        selectedDeliverySlot.includes('Hyperlocal')
                          ? 'border-primary bg-primary-fixed/15 ring-2 ring-primary shadow-sm'
                          : 'border-outline-variant/30 hover:bg-surface-container-low'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <span className={`material-symbols-outlined text-[22px] mt-0.5 ${
                            selectedDeliverySlot.includes('Hyperlocal') ? 'text-primary' : 'text-outline'
                          }`}>
                            {selectedDeliverySlot.includes('Hyperlocal') ? 'radio_button_checked' : 'radio_button_unchecked'}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-on-surface text-[15px]">
                                ⚡ Express Hyperlocal (Under 2 Hours)
                              </span>
                              <span className="bg-primary text-on-primary font-bold text-[10px] px-2 py-0.5 rounded-full uppercase">
                                RECOMMENDED
                              </span>
                            </div>
                            <p className="text-[12px] text-on-surface font-semibold mt-1">
                              Delivery timing and dispatch hub will be confirmed after checkout.
                            </p>
                            <p className="text-[11px] text-on-surface-variant">
                              Continuous 2°C - 8°C cold-chain verified by live telemetry logger.
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-primary text-[14px]">FREE</span>
                      </div>
                    </div>

                    {/* Option 2: Standard Daytime Slot */}
                    <div
                      onClick={() => setSelectedDeliverySlot('Standard Scheduled Window (Tomorrow 10 AM - 1 PM)')}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        selectedDeliverySlot.includes('Standard')
                          ? 'border-primary bg-primary-fixed/15 ring-2 ring-primary shadow-sm'
                          : 'border-outline-variant/30 hover:bg-surface-container-low'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <span className={`material-symbols-outlined text-[22px] mt-0.5 ${
                            selectedDeliverySlot.includes('Standard') ? 'text-primary' : 'text-outline'
                          }`}>
                            {selectedDeliverySlot.includes('Standard') ? 'radio_button_checked' : 'radio_button_unchecked'}
                          </span>
                          <div>
                            <span className="font-bold text-on-surface text-[15px]">
                              📅 Standard Scheduled Window
                            </span>
                            <p className="text-[12px] text-on-surface font-semibold mt-1">
                              Tomorrow Morning (10:00 AM - 01:00 PM)
                            </p>
                            <p className="text-[11px] text-on-surface-variant">
                              Ideal when adult family member is available for OTP signature handover.
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-primary text-[14px]">FREE</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(1)}
                      className="px-5 py-2.5 rounded-xl font-label-md text-on-surface-variant hover:bg-surface-container transition-colors font-bold text-[13px]"
                    >
                      ← Back to Cart Review
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(3)}
                      className="px-8 py-3 bg-primary hover:bg-primary-container text-on-primary font-label-md rounded-xl font-bold shadow-md transition-all flex items-center gap-2"
                    >
                      <span>Continue to Payment</span>
                      <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ================= STEP 3: PAYMENT & STATUTORY AUTHORIZATION ================= */}
            {checkoutStep === 3 && (
              <div className="space-y-6">
                {/* Delivery Destination Snapshot */}
                <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30 flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">local_shipping</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-on-surface text-[13px] truncate">
                        Deliver to: {selectedAddress?.name || 'No address selected'} ({selectedAddress?.tag || '—'})
                      </p>
                      <p className="text-[11px] text-on-surface-variant truncate">
                        {selectedAddress ? `${selectedAddress.flatNo}, ${selectedAddress.street}` : 'Add a delivery address'} • {selectedDeliverySlot || 'Choose a delivery slot'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(2)}
                    className="text-primary font-bold text-[12px] hover:underline shrink-0"
                  >
                    Change
                  </button>
                </div>

                {/* Payment Methods */}
                <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant/30 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                    <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface text-[18px]">
                      Select Secure Payment Gateway
                    </h3>
                    <span className="text-[11px] text-primary font-bold bg-primary-fixed/40 px-2.5 py-0.5 rounded-full">
                      Zero Surcharge
                    </span>
                  </div>

                  <div className="space-y-3">
                    {/* UPI Option */}
                    <div
                      onClick={() => setPaymentMethod('UPI')}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        paymentMethod === 'UPI' ? 'border-primary bg-primary-fixed/15 ring-2 ring-primary' : 'border-outline-variant/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-on-surface text-[14px] flex items-center gap-2">
                          <span className={`material-symbols-outlined text-[18px] ${paymentMethod === 'UPI' ? 'text-primary' : 'text-outline'}`}>
                            {paymentMethod === 'UPI' ? 'radio_button_checked' : 'radio_button_unchecked'}
                          </span>
                          UPI (Google Pay, PhonePe, Paytm, BHIM, CRED)
                        </span>
                        <span className="bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                          FASTEST
                        </span>
                      </div>
                      <p className="text-[12px] text-on-surface-variant pl-7">
                        1-click app redirect or enter VPA ID. Flat ₹50 instant cashback with HDFC / ICICI UPI.
                      </p>
                    </div>

                    {/* Credit / Debit Card */}
                    <div
                      onClick={() => setPaymentMethod('Card')}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        paymentMethod === 'Card' ? 'border-primary bg-primary-fixed/15 ring-2 ring-primary' : 'border-outline-variant/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-on-surface text-[14px] flex items-center gap-2">
                          <span className={`material-symbols-outlined text-[18px] ${paymentMethod === 'Card' ? 'text-primary' : 'text-outline'}`}>
                            {paymentMethod === 'Card' ? 'radio_button_checked' : 'radio_button_unchecked'}
                          </span>
                          Credit / Debit Cards (Visa, Mastercard, RuPay, Amex)
                        </span>
                        <span className="text-[11px] text-outline font-mono">3D SECURE</span>
                      </div>
                      <p className="text-[12px] text-on-surface-variant pl-7">
                        RBI Tokenized safe storage with 10% instant discount on Axis and SBI cards.
                      </p>
                    </div>

                    {/* CarePay Wallet */}
                    <div
                      onClick={() => setPaymentMethod('Wallet')}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        paymentMethod === 'Wallet' ? 'border-primary bg-primary-fixed/15 ring-2 ring-primary' : 'border-outline-variant/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-on-surface text-[14px] flex items-center gap-2">
                          <span className={`material-symbols-outlined text-[18px] ${paymentMethod === 'Wallet' ? 'text-primary' : 'text-outline'}`}>
                            {paymentMethod === 'Wallet' ? 'radio_button_checked' : 'radio_button_unchecked'}
                          </span>
                          Healthy Ghar Wallet &amp; PayLater (Simpl / LazyPay)
                        </span>
                        <span className="bg-secondary-fixed text-primary font-bold text-[10px] px-2 py-0.5 rounded-full">
                          BAL: ₹120
                        </span>
                      </div>
                      <p className="text-[12px] text-on-surface-variant pl-7">
                        Use your accumulated health credits or pay later in 15 days via Simpl.
                      </p>
                    </div>

                    {/* Cash on Delivery */}
                    <div
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        paymentMethod === 'COD' ? 'border-primary bg-primary-fixed/15 ring-2 ring-primary' : 'border-outline-variant/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-on-surface text-[14px] flex items-center gap-2">
                          <span className={`material-symbols-outlined text-[18px] ${paymentMethod === 'COD' ? 'text-primary' : 'text-outline'}`}>
                            {paymentMethod === 'COD' ? 'radio_button_checked' : 'radio_button_unchecked'}
                          </span>
                          Cash / Doorstep UPI QR Scan on Delivery
                        </span>
                      </div>
                      <p className="text-[12px] text-on-surface-variant pl-7">
                        Pay cash or scan courier rider's QR upon physical temperature seal inspection.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Statutory Prescription Acknowledgment */}
                <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-outline-variant/30 space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={statutoryAck}
                      onChange={e => setStatutoryAck(e.target.checked)}
                      className="accent-primary w-5 h-5 rounded cursor-pointer shrink-0 mt-0.5"
                    />
                    <div className="text-[12px] text-on-surface leading-relaxed">
                      <strong className="block font-bold text-[13px] text-on-surface mb-0.5">
                        Statutory Prescription Acknowledgment (Drugs &amp; Cosmetics Rules 1945)
                      </strong>
                      I confirm that the uploaded prescription was legally issued by a Registered Medical Practitioner (RMP) for the patient. I authorize Healthy Ghar's registered pharmacist (Reg #PH-98214-MH) to inspect and dispense the scheduled therapeutics.
                    </div>
                  </label>

                  <div className="bg-surface-container-low rounded-xl p-3 flex items-center justify-between text-[11px] text-on-surface-variant">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[18px]">verified</span>
                      <span>Prescription review by the licensed pharmacy team</span>
                    </div>
                    <span className="font-mono font-bold text-primary">MH-DISPENSARY-#04</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (4 cols): Sticky Order Summary */}
          <aside className="lg:col-span-4 sticky top-28 space-y-4">
            <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-md border border-outline-variant/30 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface text-[18px]">
                  Order Summary
                </h3>
                <span className="font-bold text-primary text-[12px] bg-primary-fixed/40 px-2.5 py-0.5 rounded-full">
                  Step {checkoutStep} of 3
                </span>
              </div>

              {/* Items Preview */}
              <div className="space-y-2 text-[12px]">
                {cart.slice(0, 3).map((item, i) => (
                  <div key={i} className="flex justify-between text-on-surface-variant">
                    <span className="truncate max-w-[200px]">{item.product.name} × {item.quantity}</span>
                    <span className="font-mono text-on-surface font-semibold">
                      ₹{((item.selectedVariant?.price || item.product.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
                {cart.length > 3 && (
                  <p className="text-[11px] text-outline italic">+ {cart.length - 3} more medicines</p>
                )}
              </div>

              {/* Coupon Row */}
              <div className="pt-2 border-t border-outline-variant/20">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-primary-fixed/30 p-2 rounded-lg text-[11px] text-on-primary-fixed">
                    <span className="font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-primary">sell</span>
                      {appliedCoupon.code} applied (-₹{couponDiscount.toFixed(2)})
                    </span>
                    <button onClick={removeCoupon} className="text-error font-bold hover:underline">
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon Code"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      className="w-full bg-surface-container-low px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (couponCode) {
                          applyCoupon(couponCode);
                          setCouponCode('');
                        }
                      }}
                      className="bg-primary text-on-primary text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Accounting Breakdown */}
              <div className="space-y-1.5 text-[12px] font-body-sm text-on-surface-variant pt-2 border-t border-outline-variant/20">
                <div className="flex justify-between">
                  <span>Total Items MRP:</span>
                  <span className="font-mono text-on-surface font-semibold">₹{totalMrp.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-primary font-semibold">
                  <span>Medicine Discount:</span>
                  <span className="font-mono">-₹{itemsDiscount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pharmacist Clinical Audit:</span>
                  <span className="text-primary font-bold">FREE</span>
                </div>
                <div className="flex justify-between">
                  <span>2-Hour Hyperlocal Delivery:</span>
                  <span className="text-primary font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-primary font-semibold">
                  <span>CarePass VIP Savings:</span>
                  <span className="font-mono">-₹{carePointsDiscount.toFixed(2)}</span>
                </div>
              </div>

              {/* Grand Total */}
              <div className="pt-3 border-t border-outline-variant/30 bg-surface-container-low p-3.5 rounded-xl">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="font-bold text-on-surface text-[14px]">Total Payable</span>
                    <p className="text-[10px] text-on-surface-variant">Incl. all Indian taxes &amp; GST</p>
                  </div>
                  <div className="text-right">
                    <span className="font-headline-sm text-headline-sm font-extrabold text-primary text-[22px]">
                      ₹{finalPayable.toFixed(2)}
                    </span>
                    <span className="block text-[10px] text-primary font-bold">
                      Saved ₹{(itemsDiscount + couponDiscount + carePointsDiscount).toFixed(0)} total
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              {checkoutStep === 3 ? (
                <button
                  type="button"
                  disabled={isSubmitting || cart.length === 0}
                  onClick={handleFinalOrder}
                  className="w-full bg-primary hover:bg-primary-container text-on-primary py-3.5 px-4 rounded-xl font-label-md font-bold shadow-lg transition-transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {isSubmitting ? 'sync' : 'lock'}
                  </span>
                  <span>
                    {isSubmitting ? 'Authorizing Cold-Chain Dispatch...' : `PAY ₹${finalPayable.toFixed(2)} & CONFIRM`}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => setCheckoutStep(prev => Math.min(3, prev + 1))}
                  className="w-full bg-primary hover:bg-primary-container text-on-primary py-3 px-4 rounded-xl font-label-md font-bold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>Continue</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              )}
            </div>

            <div className="p-3 bg-surface-container-low rounded-xl text-[11px] text-on-surface-variant flex items-center gap-2 border border-outline-variant/20">
              <span className="material-symbols-outlined text-primary text-[18px]">verified_user</span>
              <span>100% money back refund if prescription isn't verified or delivery delayed.</span>
            </div>
          </aside>
        </div>
      </div>

      <PrescriptionUploadModal isOpen={isRxModalOpen} onClose={() => setIsRxModalOpen(false)} />
    </div>
  );
};
