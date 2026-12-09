import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { PrescriptionUploadModal } from '../components/PrescriptionUploadModal';

export const WishlistPage: React.FC = () => {
  const {
    wishlist,
    removeFromWishlist,
    moveWishlistToCart,
    moveAllWishlistToCart,
    addToCart,
    navigateTo,
    showToast,
    products,
    isAuthenticated,
    activePincode
  } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'rx' | 'chronic' | 'nutrition' | 'devices'>('all');
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  const rxCount = wishlist.filter((item) => item.product.isRxRequired).length;
  const nutritionCount = wishlist.filter((item) => item.product.category === 'Vitamins & Supplements').length;
  const deviceCount = wishlist.filter((item) => item.product.category === 'Healthcare Devices').length;
  const priceDropCount = wishlist.filter((item) => item.priceDropAlert).length;
  const coldChainCount = wishlist.filter((item) => item.product.coldChain?.required).length;
  const savedValue = wishlist.reduce((total, item) => total + item.product.price, 0);

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto w-full px-4 py-20 text-center">
        <span className="material-symbols-outlined text-primary text-6xl">favorite_border</span>
        <h1 className="font-headline-md text-2xl font-bold text-on-surface mt-4">Sign in to view your wishlist</h1>
        <p className="text-on-surface-variant mt-2">Your saved products are securely linked to your account.</p>
        <button type="button" onClick={() => navigateTo('auth')} className="mt-6 bg-primary text-on-primary px-6 py-3 rounded-xl font-bold">Sign in</button>
      </div>
    );
  }

  const filteredItems = wishlist.filter(item => {
    if (activeTab === 'rx' && !item.product.isRxRequired) return false;
    if (activeTab === 'nutrition' && item.product.category !== 'Vitamins & Supplements') return false;
    if (activeTab === 'devices' && item.product.category !== 'Healthcare Devices') return false;
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      return (
        item.product.name.toLowerCase().includes(q) ||
        item.product.brand.toLowerCase().includes(q) ||
        item.product.saltComposition.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Sub-bar: Global Alert / Pincode status context */}
      <div className="w-full bg-secondary-container/40 text-on-secondary-container py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between text-label-sm font-label-sm gap-2 text-[12px]">
          <div className="flex items-center gap-2">
            <span className="inline-flex w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            <span>{activePincode ? <>Delivery to <strong>{activePincode}</strong>: availability will be confirmed at checkout</> : 'Add a delivery pincode to see availability and delivery options.'}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-primary font-bold">
              <span className="material-symbols-outlined text-[16px]">notifications_active</span>
              {priceDropCount} price drop {priceDropCount === 1 ? 'alert' : 'alerts'}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full space-y-6">
        {/* Header */}
        <section className="space-y-4">
          <nav className="flex items-center gap-2 font-label-sm text-[13px] text-on-surface-variant">
            <button onClick={() => navigateTo('home')} className="hover:text-primary transition-colors">Home</button>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span>My Account</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-on-surface font-bold">Wishlist &amp; Chronic Watchlist</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-1 max-w-3xl">
              <div className="flex items-center gap-3">
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-bold">
                  My Wishlist &amp; Saved Health Essentials
                </h1>
                <span className="bg-primary text-on-primary font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-bold text-[12px]">
                  {wishlist.length} Saved
                </span>
              </div>
              <p className="font-body-md text-on-surface-variant text-[14px]">
                Track saved medicines, clinical diagnostic gear, daily supplements, and receive automated price drops before your scheduled monthly refill.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => showToast('Wishlist link generated to share with consulting doctor')}
                className="bg-surface-container-low hover:bg-surface-container text-on-surface px-4 py-2.5 rounded-xl font-label-md text-[13px] font-bold flex items-center gap-2 shadow-sm transition-all border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-[18px]">share</span>
                <span>Share with Doctor / Family</span>
              </button>
              <button
                type="button"
                onClick={moveAllWishlistToCart}
                className="bg-primary text-on-primary hover:bg-primary-container px-5 py-2.5 rounded-xl font-label-md text-[13px] font-bold flex items-center gap-2 shadow-md transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                <span>Move In-Stock to Cart</span>
              </button>
            </div>
          </div>

          {/* Quick Summary Metric Bento */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[26px]">account_balance_wallet</span>
              </div>
              <div>
                <div className="text-[12px] text-on-surface-variant font-medium">Total Saved Value</div>
                <div className="flex items-baseline gap-2">
                  <span className="font-title-md text-on-surface font-bold text-[18px]">₹{savedValue.toFixed(2)}</span>
                  <span className="text-[11px] text-primary font-bold">{wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}</span>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-tertiary-fixed flex items-center justify-center text-tertiary">
                <span className="material-symbols-outlined text-[26px]">trending_down</span>
              </div>
              <div>
                <div className="text-[12px] text-on-surface-variant font-medium">Price Drop Alerts</div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-title-md text-tertiary font-bold text-[18px]">{priceDropCount} Active</span>
                  <span className="text-[11px] text-on-surface-variant">saved price alerts</span>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-error-container/60 flex items-center justify-center text-error">
                <span className="material-symbols-outlined text-[26px]">event_repeat</span>
              </div>
              <div>
                <div className="text-[12px] text-on-surface-variant font-medium">Refill Due Warning</div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-title-md text-error font-bold text-[18px]">{rxCount} Medicines</span>
                  <span className="text-[11px] text-on-surface-variant">need prescription</span>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/30 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-secondary-fixed flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[26px]">ac_unit</span>
              </div>
              <div>
                <div className="text-[12px] text-on-surface-variant font-medium">Cold-Chain Monitored</div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-title-md text-on-surface font-bold text-[18px]">{coldChainCount} Products</span>
                  <span className="text-[11px] text-primary font-bold">cold-chain required</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Prescription Advisory & Fast Rx Upload Banner */}
        <div className="w-full bg-surface-container-low rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-outline-variant/30">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0">
              <span className="material-symbols-outlined text-[22px]">medical_services</span>
            </div>
            <div>
              <h2 className="font-label-md text-on-surface font-bold text-[14px]">
                {rxCount ? `Physician Prescription Required for ${rxCount} Saved ${rxCount === 1 ? 'Item' : 'Items'}` : 'No prescription items saved'}
              </h2>
              <p className="text-body-sm text-on-surface-variant text-[12px] mt-0.5">
                {rxCount ? 'Some saved medicines require a valid prescription. Upload your prescription for pharmacist validation.' : 'Save prescription medicines here and their requirements will appear automatically.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('consultation')}
              className="bg-surface-container-lowest hover:bg-surface text-on-surface font-label-sm text-[12px] font-bold px-3.5 py-2 rounded-xl shadow-sm transition-all"
            >
              Consult Doctor
            </button>
            <button
              type="button"
              onClick={() => setIsRxModalOpen(true)}
              className="bg-primary text-on-primary hover:bg-primary-container font-label-sm text-[12px] font-bold px-3.5 py-2 rounded-xl shadow-sm transition-all"
            >
              Upload Prescription
            </button>
          </div>
        </div>

        {/* Segmented Filter Pills & Search */}
        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none w-full md:w-auto">
              {[
              { id: 'all', label: 'All Saved', count: wishlist.length },
              { id: 'rx', label: 'Prescription (Rx)', count: rxCount },
              { id: 'chronic', label: 'Chronic Refills', count: 0 },
              { id: 'nutrition', label: 'Daily Nutrition', count: nutritionCount },
              { id: 'devices', label: 'Devices', count: deviceCount }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-surface-container text-on-surface'}`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full md:max-w-xs">
            <span className="material-symbols-outlined text-primary absolute left-3 top-2 text-[18px]">search</span>
            <input
              type="text"
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              placeholder="Search saved items..."
              className="w-full pl-9 pr-3 py-1.5 bg-surface-container-low rounded-xl text-[12px] outline-none"
            />
          </div>
        </div>

        {/* Wishlist Grid (Responsive 2-cols on mobile) */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-outline-variant/50 bg-surface-container-lowest p-12 text-center">
            <span className="material-symbols-outlined text-primary text-5xl">inventory_2</span>
            <h2 className="font-title-md text-xl font-bold text-on-surface mt-3">{wishlist.length ? 'No saved items match your search' : 'Your wishlist is empty'}</h2>
            <p className="text-sm text-on-surface-variant mt-2">Save products from the catalogue and they will appear here.</p>
            <button type="button" onClick={() => navigateTo('all-medicines')} className="mt-5 bg-primary text-on-primary px-5 py-2.5 rounded-xl font-bold">Browse products</button>
          </div>
        ) : <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {filteredItems.map(item => (
            <article
              key={item.product.id}
              className="bg-surface-container-lowest rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between border border-outline-variant/30 relative group overflow-hidden"
            >
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex flex-col gap-1 items-start">
                    {item.priceDropAlert && (
                      <span className="bg-tertiary text-on-tertiary font-badge-xs text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-bold uppercase flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px]">trending_down</span>
                        Price Drop
                      </span>
                    )}
                    {item.product.isRxRequired && (
                      <span className="bg-secondary-fixed text-primary font-badge-xs text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">
                        Rx Required
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(item.product.id)}
                    className="text-error hover:opacity-80 p-1"
                    title="Remove from wishlist"
                  >
                    <span
                      className="material-symbols-outlined text-[18px] sm:text-[20px] text-red-500"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      favorite
                    </span>
                  </button>
                </div>

                <div
                  onClick={() => navigateTo('product-detail', { slug: item.product.slug })}
                  className="w-full aspect-square rounded-xl bg-gradient-to-b from-surface-container-low to-surface-container-lowest/80 flex items-center justify-center p-1 sm:p-2 relative overflow-hidden cursor-pointer"
                >
                  <img
                    src={item.product.primaryImage}
                    alt={item.product.name}
                    className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-300 drop-shadow-sm p-1"
                  />
                  <span className="absolute bottom-2 right-2 bg-surface-container-lowest/90 backdrop-blur text-[9px] font-bold text-on-surface px-1.5 py-0.5 rounded">
                    {item.product.brand}
                  </span>
                </div>

                <div>
                  <h3
                    onClick={() => navigateTo('product-detail', { slug: item.product.slug })}
                    className="font-title-md font-bold text-on-surface text-[15px] truncate hover:text-primary cursor-pointer"
                  >
                    {item.product.name}
                  </h3>
                  <p className="text-[12px] text-on-surface-variant truncate mt-0.5">
                    {item.product.saltComposition}
                  </p>
                  <p className="text-[11px] text-outline mt-0.5">{item.product.packSize}</p>

                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="font-title-md font-bold text-on-surface text-[18px]">
                      ₹{item.product.price.toFixed(2)}
                    </span>
                    <span className="text-[12px] text-outline line-through">
                      ₹{item.product.mrp.toFixed(2)}
                    </span>
                    <span className="text-[11px] text-primary font-bold">
                      {item.product.discountPercent}% OFF
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => moveWishlistToCart(item.product.id)}
                  className="w-full bg-primary hover:bg-primary-container text-on-primary py-2.5 rounded-xl font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                  <span>Move to Cart</span>
                </button>
                <button
                  type="button"
                  onClick={() => showToast(`Monthly Refill reminder scheduled for ${item.product.name}`)}
                  className="w-full bg-surface-container-low hover:bg-surface-container text-on-surface py-1.5 rounded-xl text-[12px] font-bold flex items-center justify-center gap-1 transition-all"
                >
                  <span className="material-symbols-outlined text-[16px]">alarm</span>
                  <span>Set Refill Reminder</span>
                </button>
              </div>
            </article>
          ))}
        </div>}

        {/* Chronic CarePlus Program Module */}
        <section className="bg-gradient-to-br from-surface-container-lowest to-surface-container-low rounded-2xl p-6 sm:p-8 shadow-sm border border-outline-variant/30">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 bg-secondary-fixed text-primary px-3 py-1 rounded-full text-[11px] font-bold">
                <span className="material-symbols-outlined text-[16px]">all_inclusive</span>
                <span>Healthy Ghar Chronic CarePlus</span>
              </div>
              <h2 className="font-headline-md text-headline-md font-bold text-on-surface tracking-tight">
                Never run out of essential meds. Automate your chronic refills.
              </h2>
              <p className="text-[13px] text-on-surface-variant leading-relaxed">
                Convert your saved hypertension, cardiac, or diabetes medicines to CarePlus Auto-Refill. Enjoy guaranteed stock reservation, zero delivery fees, and automated licensed pharmacist re-verification before each dispatch.
              </p>
            </div>

            <div className="lg:col-span-5 bg-surface-container-lowest p-5 rounded-2xl shadow-sm border border-outline-variant/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-on-surface text-[14px]">Selected for Auto-Refill</span>
                <span className="text-[11px] font-bold text-primary bg-secondary-fixed px-2 py-0.5 rounded">{wishlist.filter((item) => item.product.isRxRequired).length} Prescription Items</span>
              </div>
              <div className="space-y-2 text-[12px]">
                {wishlist.filter((item) => item.product.isRxRequired).slice(0, 2).map((item) => (
                  <div key={item.product.id} className="flex justify-between p-2 bg-surface-container-low rounded-lg font-semibold">
                    <span className="truncate pr-2">{item.product.name}</span>
                    <span className="font-bold text-primary">₹{item.product.price.toFixed(2)}</span>
                  </div>
                ))}
                {!rxCount && <p className="text-on-surface-variant">Prescription items you save can be configured for refill here.</p>}
              </div>
              <button
                type="button"
                onClick={() => showToast('CarePlus Auto-Refill Activated for selected chronic meds!')}
                className="w-full bg-primary hover:bg-primary-container text-on-primary py-2.5 rounded-xl font-bold text-[13px] shadow-sm transition-all"
              >
                Activate 1-Click Auto-Refill
              </button>
            </div>
          </div>
        </section>

        {/* Recommended Complements */}
        <section className="space-y-4">
          <h3 className="font-headline-sm font-bold text-on-surface text-[18px]">
            Frequently Paired Health Complements
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {products.filter((product) => product.inStock && !wishlist.some((saved) => saved.product.id === product.id)).slice(0, 4).map(item => (
              <div key={item.id} className="bg-surface-container-lowest p-3.5 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col justify-between">
                <div className="w-full h-28 bg-surface-container-low rounded-xl p-2 flex items-center justify-center mb-2">
                  <img src={item.primaryImage} alt={item.name} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                </div>
                <div>
                  <h4 className="font-bold text-on-surface text-[13px] truncate">{item.name}</h4>
                  <p className="text-[11px] text-on-surface-variant truncate">{item.brand}</p>
                  <p className="font-bold text-primary text-[14px] mt-1">₹{item.price.toFixed(0)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(item, 1)}
                  className="mt-3 w-full py-1.5 bg-surface-container-low hover:bg-primary hover:text-on-primary text-primary font-bold text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">add_shopping_cart</span>
                  <span>Add to Cart</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <PrescriptionUploadModal isOpen={isRxModalOpen} onClose={() => setIsRxModalOpen(false)} />
    </div>
  );
};
