import React, { useState } from 'react';
import { useApp } from '../store/AppContext';

export const MyOrdersPage: React.FC = () => {
  const { orders, navigateTo, addToCart, showToast } = useApp();
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter(order => {
    const matchesStatus = filterStatus === 'all' || order.status.toLowerCase().includes(filterStatus.toLowerCase());
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some(i => i.product.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const activeOrder = orders.find(o => o.status === 'Out for Delivery' || o.status === 'Placed' || o.status === 'Cold-Chain Pack');

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Breadcrumb */}
      <section className="w-full bg-surface-container-low py-3 px-4 sm:px-6 border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-body-sm text-[13px]">
          <nav aria-label="Breadcrumb" className="flex items-center gap-space-xs text-on-surface-variant font-medium">
            <button onClick={() => navigateTo('home')} className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">home</span>
              Home
            </button>
            <span className="text-outline">/</span>
            <span className="text-on-surface font-bold">My Orders &amp; Dispensing History</span>
          </nav>
          <span className="text-primary font-bold hidden sm:inline">
            Live account order history
          </span>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 py-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-primary">
              Clinical Fulfillment &amp; Pharmacy Ledger
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight mt-0.5">
              My Orders &amp; Dispensing History
            </h1>
            <p className="font-body-md text-on-surface-variant text-[14px]">
              Track temperature-monitored shipments, access stamped doctor prescriptions, and manage auto-dispensing refills.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => showToast('Downloading Annual Medicine Tax Statement (FY 2025-26)...')}
              className="bg-surface-container-lowest hover:bg-surface-container text-on-surface px-4 py-2.5 rounded-xl font-bold text-[12px] shadow-sm border border-outline-variant/30 flex items-center gap-1.5 transition-all"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">receipt_long</span>
              <span>Annual Tax Statement</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-primary text-[20px]">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by order ID or medicine name..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-container-low text-body-sm outline-none text-[13px]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-none">
            {['all', 'out for delivery', 'delivered', 'cancelled'].map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold capitalize transition-all whitespace-nowrap ${
                  filterStatus === st
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {st === 'all' ? 'All Orders' : st}
              </button>
            ))}
          </div>
        </div>

        {/* ACTIVE LIVE SHIPMENT HERO CARD */}
        {activeOrder && (
          <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-md border border-primary/40 relative overflow-hidden space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-on-primary text-[11px] font-bold shadow-sm">
                  <span className="material-symbols-outlined text-[15px] animate-bounce">bolt</span>
                  {activeOrder.status}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-fixed text-primary text-[11px] font-bold">
                  <span className="material-symbols-outlined text-[15px]">ac_unit</span>
                  4.2°C Cold Chain Protected
                </span>
              </div>
              {activeOrder.deliveryOtp && <span className="font-mono text-primary font-bold text-[13px]">OTP: {activeOrder.deliveryOtp}</span>}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div>
                <h3 className="font-title-md font-bold text-on-surface text-[17px]">
                  Order #{activeOrder.id}
                </h3>
                <p className="text-[12px] text-on-surface-variant">
                  Placed {activeOrder.date} • ₹{activeOrder.totalPayable.toFixed(2)} (Paid via {activeOrder.paymentMethod})
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('order-confirmation', { orderId: activeOrder.id })}
                className="bg-primary hover:bg-primary-container text-on-primary px-5 py-2.5 rounded-xl font-bold text-[12px] shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
              >
                <span className="material-symbols-outlined text-[18px]">near_me</span>
                <span>Track Live Transit &amp; Telemetry</span>
              </button>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold text-on-surface">
                <span>{activeOrder.courierName ? `Rider: ${activeOrder.courierName}${activeOrder.courierVehicle ? ` (${activeOrder.courierVehicle})` : ''}` : 'Delivery partner details pending'}</span>
                <span className="text-primary">Shipment tracking updates appear when available</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full rounded-full w-[78%] transition-all" />
              </div>
            </div>

            {/* Manifest tags */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-outline-variant/20">
              {activeOrder.items.map((it, idx) => (
                <span key={idx} className="bg-surface-container-low px-2.5 py-1 rounded-lg text-[11px] font-semibold text-on-surface">
                  {it.product.name} (Qty: {it.quantity})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Orders List & Sidebar Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <h3 className="font-title-md font-bold text-on-surface text-[16px]">
              Completed Orders ({filteredOrders.length})
            </h3>

            {filteredOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-outline-variant/30 space-y-3 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-outline-variant/20">
                  <div>
                    <span className="font-bold text-on-surface text-[15px]">#{ord.id}</span>
                    <p className="text-[11px] text-on-surface-variant">Placed {ord.date} • Delivered to {ord.deliveryAddress.tag}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-secondary-fixed text-primary text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      {ord.status}
                    </span>
                    <span className="font-bold text-on-surface text-[15px]">
                      ₹{ord.totalPayable.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {ord.items.map((it, i) => (
                    <div key={i} className="flex items-center justify-between text-[12px]">
                      <span className="text-on-surface font-semibold">{it.product.name}</span>
                      <span className="text-on-surface-variant">
                        Qty: {it.quantity} • ₹{((it.selectedVariant?.price || it.product.price) * it.quantity).toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline-variant/20">
                  <button
                    type="button"
                    onClick={() => {
                      ord.items.forEach(it => addToCart(it.product, it.quantity));
                      showToast(`Reordered ${ord.items.length} medicines to cart!`);
                    }}
                    className="bg-primary hover:bg-primary-container text-on-primary font-bold text-[12px] px-4 py-2 rounded-xl shadow-sm transition-colors flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">autorenew</span>
                    <span>Reorder All (1-Click)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('order-confirmation', { orderId: ord.id })}
                    className="bg-surface-container-low hover:bg-surface-container text-on-surface font-bold text-[12px] px-3.5 py-2 rounded-xl transition-colors"
                  >
                    View Tracking &amp; Cold-Chain Log
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('Clinical Tax Invoice PDF downloaded!')}
                    className="bg-surface-container-low hover:bg-surface-container text-on-surface font-bold text-[12px] px-3.5 py-2 rounded-xl transition-colors ml-auto"
                  >
                    Invoice
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Sidebar Widgets */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-outline-variant/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-on-surface text-[14px] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-tertiary text-[20px]">verified</span>
                  CarePlus Auto-Refill
                </span>
                <span className="bg-secondary-fixed text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">Active</span>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl space-y-1 text-[12px]">
                <div className="flex justify-between font-bold text-on-surface">
                  <span>Devendra Sharma (Father)</span>
                  <span className="text-primary">Next: Nov 12</span>
                </div>
                <p className="text-on-surface-variant text-[11px]">• Telmikind-AM 40/5mg (3 Strips)</p>
                <p className="text-on-surface-variant text-[11px]">• Glycomet GP 1mg (2 Strips)</p>
              </div>
              <p className="text-[11px] text-primary font-semibold">
                Auto-refills save 15% + FREE cold-chain packaging every month.
              </p>
            </div>

            <div className="bg-gradient-to-br from-primary to-primary-container text-on-primary rounded-2xl p-5 shadow-sm space-y-3">
              <span className="material-symbols-outlined text-[28px] text-primary-fixed">support_agent</span>
              <h4 className="font-title-md font-bold text-[16px]">Pharmacist Clinical Desk</h4>
              <p className="text-[12px] text-surface-container-lowest/90 leading-relaxed">
                Have questions regarding medicine dosage, storage, or drug-drug interactions? Speak directly to our 24/7 registered pharmacist desk.
              </p>
              <button
                type="button"
                onClick={() => showToast('Calling Toll Free Helpline: 1800-208-8888')}
                className="w-full bg-surface-container-lowest text-primary hover:bg-surface-container font-bold py-2 rounded-xl text-[12px] shadow-sm transition-colors"
              >
                Call 1800-208-8888 (Toll Free)
              </button>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
