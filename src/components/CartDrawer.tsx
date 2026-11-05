import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { motion, AnimatePresence } from 'motion/react';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    toggleCartAutoRefill,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    navigateTo
  } = useApp();

  const [couponCode, setCouponCode] = useState('');

  const totalMrp = cart.reduce((sum, item) => sum + (item.selectedVariant?.mrp || item.product.mrp) * item.quantity, 0);
  const itemsTotal = cart.reduce((sum, item) => sum + (item.selectedVariant?.price || item.product.price) * item.quantity, 0);
  const itemsDiscount = totalMrp - itemsTotal;
  const couponDiscount = appliedCoupon?.discountAmount || (appliedCoupon?.discountPercent ? (itemsTotal * appliedCoupon.discountPercent) / 100 : 0);
  const finalPayable = Math.max(0, itemsTotal - couponDiscount);
  const freeShippingThreshold = 499;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - itemsTotal);
  const shippingProgress = Math.min(100, (itemsTotal / freeShippingThreshold) * 100);

  const hasRxItems = cart.some(item => item.product.isRxRequired);

  const handleCheckout = () => {
    setIsCartDrawerOpen(false);
    navigateTo('cart-checkout', { step: 1 });
  };

  if (!isCartDrawerOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsCartDrawerOpen(false)}
          className="absolute inset-0 bg-inverse-surface/60 backdrop-blur-sm transition-opacity"
        />

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-screen max-w-md bg-surface-container-lowest shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-outline-variant/30 flex items-center justify-between bg-surface-container-low">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-[18px] font-bold text-on-surface">Your Medicine Basket</h3>
                  <p className="text-[11px] text-on-surface-variant font-medium">
                    {cart.length} {cart.length === 1 ? 'item' : 'items'} • Fast 2-Hour Delivery Eligible
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCartDrawerOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Free Shipping Progress Indicator */}
            <div className="px-4 py-3 bg-secondary-fixed/40 border-b border-outline-variant/20">
              <div className="flex items-center justify-between text-[12px] font-label-sm mb-1.5">
                <span className="text-on-surface flex items-center gap-1 font-semibold">
                  <span className="material-symbols-outlined text-primary text-[16px]">bolt</span>
                  {amountToFreeShipping === 0 ? (
                    <strong className="text-primary font-bold">Free Express Delivery Unlocked!</strong>
                  ) : (
                    <span>Add <strong>₹{amountToFreeShipping.toFixed(0)}</strong> more for FREE Express Delivery</span>
                  )}
                </span>
                <span className="text-primary font-bold">{shippingProgress.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                <div
                  className="bg-primary h-full rounded-full transition-all duration-300"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            {/* Items Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-outline-variant/20">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center">
                    <span className="material-symbols-outlined text-[32px]">shopping_basket</span>
                  </div>
                  <h4 className="font-headline-sm text-[18px] font-bold text-on-surface">Your Basket is Empty</h4>
                  <p className="text-body-sm text-on-surface-variant max-w-xs mx-auto">
                    Explore verified chronic care medicines, ayurvedic health drinks, or daily vitamins.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigateTo('all-medicines');
                    }}
                    className="inline-flex items-center gap-1.5 bg-primary text-on-primary font-label-md px-5 py-2.5 rounded-xl shadow-md hover:bg-primary-container transition-all"
                  >
                    <span>Browse Medicines</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>
              ) : (
                cart.map((item, idx) => {
                  const unitPrice = item.selectedVariant?.price || item.product.price;
                  const unitMrp = item.selectedVariant?.mrp || item.product.mrp;
                  return (
                    <div key={`${item.product.id}-${idx}`} className="pt-3 first:pt-0 flex flex-col gap-2">
                      <div className="flex items-start gap-3">
                        <div className="w-16 h-16 rounded-xl bg-surface-container-low p-1.5 shrink-0 relative overflow-hidden flex items-center justify-center">
                          <img
                            src={item.product.primaryImage}
                            alt={item.product.name}
                            className="w-full h-full object-contain mix-blend-multiply drop-shadow-sm p-0.5"
                          />
                          {item.product.isRxRequired && (
                            <span className="absolute top-0.5 left-0.5 bg-error text-on-error font-badge-xs text-[9px] px-1 rounded font-bold">
                              Rx
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <h4
                              onClick={() => {
                                setIsCartDrawerOpen(false);
                                navigateTo('product-detail', { slug: item.product.slug });
                              }}
                              className="font-label-md font-bold text-on-surface text-[14px] leading-tight truncate hover:text-primary cursor-pointer"
                            >
                              {item.product.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id)}
                              className="text-on-surface-variant hover:text-error transition-colors p-0.5"
                              title="Remove item"
                            >
                              <span className="material-symbols-outlined text-[18px]">close</span>
                            </button>
                          </div>

                          <p className="text-[11px] text-on-surface-variant truncate mt-0.5">
                            {item.selectedVariant?.name || item.product.packSize} • {item.product.brand}
                          </p>

                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="font-headline-sm text-[16px] font-bold text-on-surface">
                              ₹{(unitPrice * item.quantity).toFixed(2)}
                            </span>
                            <span className="text-[11px] text-outline line-through">
                              ₹{(unitMrp * item.quantity).toFixed(2)}
                            </span>
                            <span className="text-[10px] text-primary font-bold">
                              Save {item.product.discountPercent}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quantity Stepper & Auto-Refill checkbox */}
                      <div className="flex items-center justify-between pt-1">
                        <label className="flex items-center gap-1.5 text-[11px] text-on-surface-variant cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={!!item.autoRefill}
                            onChange={() => toggleCartAutoRefill(item.product.id)}
                            className="w-3.5 h-3.5 rounded text-primary accent-primary cursor-pointer"
                          />
                          <span className={item.autoRefill ? 'text-primary font-bold' : ''}>
                            Auto-Refill Monthly (Extra 5% off)
                          </span>
                        </label>

                        <div className="flex items-center bg-surface-container-low rounded-lg p-0.5 shadow-sm">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                            className="w-7 h-7 rounded-md bg-surface-container-lowest hover:bg-surface-container text-primary flex items-center justify-center font-bold text-sm shadow-sm transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <span className="material-symbols-outlined text-[16px]">remove</span>
                          </button>
                          <span className="w-8 text-center font-label-md text-[13px] font-bold text-on-surface">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                            className="w-7 h-7 rounded-md bg-primary hover:bg-primary-container text-on-primary flex items-center justify-center font-bold text-sm shadow-sm transition-colors"
                            aria-label="Increase quantity"
                          >
                            <span className="material-symbols-outlined text-[16px]">add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary & Checkout Button */}
            {cart.length > 0 && (
              <div className="p-4 bg-surface-container-lowest border-t border-outline-variant/30 space-y-3 shadow-lg">
                {/* Coupon input */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="material-symbols-outlined text-primary text-[18px] absolute left-2.5 top-2.5">
                      sell
                    </span>
                    <input
                      type="text"
                      placeholder="Coupon Code"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      className="w-full bg-surface-container-low pl-8 pr-2 py-2 rounded-lg text-body-sm uppercase font-mono text-[12px] font-bold outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (couponCode) {
                        applyCoupon(couponCode);
                        setCouponCode('');
                      }
                    }}
                    className="bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm text-[12px] px-3.5 py-2 rounded-lg transition-colors font-bold"
                  >
                    Apply
                  </button>
                </div>

                {appliedCoupon && (
                  <div className="flex items-center justify-between bg-primary-fixed/30 px-2.5 py-1.5 rounded-lg text-[11px] text-on-primary-fixed">
                    <span className="font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-primary">check_circle</span>
                      {appliedCoupon.code} applied (-₹{couponDiscount.toFixed(2)})
                    </span>
                    <button onClick={removeCoupon} className="text-error font-bold hover:underline">
                      Remove
                    </button>
                  </div>
                )}

                {hasRxItems && (
                  <div className="flex items-center gap-2 bg-amber-50 p-2.5 rounded-lg text-[11px] text-amber-900 border border-amber-200">
                    <span className="material-symbols-outlined text-[18px] text-amber-700 shrink-0">
                      clinical_notes
                    </span>
                    <span>Contains <strong>Schedule H/H1 Rx</strong> items. Doctor prescription will be verified in Step 1.</span>
                  </div>
                )}

                {/* Price Ledger */}
                <div className="space-y-1 text-[12px] font-body-sm text-on-surface-variant">
                  <div className="flex justify-between">
                    <span>Total MRP:</span>
                    <span className="line-through text-outline">₹{totalMrp.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-primary font-semibold">
                    <span>Medicine Discount:</span>
                    <span>-₹{itemsDiscount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Express Delivery:</span>
                    <span className="text-primary font-bold">
                      {amountToFreeShipping === 0 ? 'FREE' : '₹49.00'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-outline-variant/30 flex items-baseline justify-between text-on-surface font-headline-sm text-[18px] font-bold">
                    <span>Total Payable:</span>
                    <span className="text-primary">₹{finalPayable.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3 bg-primary hover:bg-primary-container text-on-primary font-label-md rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <span>Proceed to Rx &amp; Checkout</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
