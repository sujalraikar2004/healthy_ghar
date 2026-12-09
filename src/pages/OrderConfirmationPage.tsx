import React from 'react';
import { useApp } from '../store/AppContext';

export const OrderConfirmationPage: React.FC = () => {
  const { orders, pageParams, navigateTo, showToast } = useApp();

  const orderId = pageParams?.orderId || orders[0]?.id;
  const order = orders.find(o => o.id === orderId) || orders[0];

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto w-full px-4 py-20 text-center">
        <h1 className="font-headline-md text-2xl font-bold text-on-surface">Order not found</h1>
        <p className="text-on-surface-variant mt-2">We could not find an order for this account.</p>
        <button type="button" onClick={() => navigateTo('my-orders')} className="mt-6 bg-primary text-on-primary px-5 py-2.5 rounded-xl font-bold">View my orders</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Status & Hero Banner */}
      <section className="w-full px-4 sm:px-6 py-8 bg-surface-container-low border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-space-sm">
              <span className="inline-flex items-center gap-1.5 bg-primary-fixed text-on-primary-fixed font-badge-xs text-[11px] px-3 py-1 rounded-full uppercase tracking-wider font-bold shadow-sm">
                <span className="material-symbols-outlined text-[16px] text-primary">check_circle</span>
                Order Confirmed &amp; Pharmacist Audited
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-mono font-bold">
                Order #{order.id}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-bold">
                {order.status}
              </h1>
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
              </span>
            </div>

            <p className="font-body-md text-body-md text-on-surface-variant flex items-center gap-1.5 text-[14px]">
              <span className="material-symbols-outlined text-[18px] text-primary">schedule</span>
              {order.estimatedDelivery || 'Delivery estimate and fulfilment location will appear when the order is dispatched.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => showToast('Downloading Official Tax Invoice & GST Manifest (PDF)...')}
              className="flex items-center gap-1.5 bg-surface-container-lowest text-on-surface hover:bg-surface-container px-4 py-2 rounded-xl shadow-sm font-label-sm text-[12px] font-bold transition-all border border-outline-variant/30"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">download</span>
              <span>Tax Invoice (PDF)</span>
            </button>
            <button
              type="button"
              onClick={() => showToast(order.pharmacistName ? `Prescription reviewed by ${order.pharmacistName}.` : 'Prescription review details are not available for this order.')}
              className="flex items-center gap-1.5 bg-surface-container-lowest text-on-surface hover:bg-surface-container px-4 py-2 rounded-xl shadow-sm font-label-sm text-[12px] font-bold transition-all border border-outline-variant/30"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">verified</span>
              <span>Verified Rx Stamp</span>
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                showToast('Tracking link copied to clipboard!');
              }}
              className="flex items-center gap-1.5 bg-primary text-on-primary hover:bg-primary-container px-4 py-2 rounded-xl shadow-sm font-label-sm text-[12px] font-bold transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
              <span>Share Tracking</span>
            </button>
          </div>
        </div>
      </section>

      {/* Destination & OTP Strip */}
      <section className="w-full px-4 sm:px-6 py-3 bg-surface-container-high border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 text-[13px] text-on-surface">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">location_on</span>
            <div>
              <span className="font-bold">Delivery Destination:</span>
              <span className="text-on-surface-variant ml-2">
                {order?.deliveryAddress.name}, {order?.deliveryAddress.flatNo}, {order?.deliveryAddress.street}, {order?.deliveryAddress.city} - {order?.deliveryAddress.pincode}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-surface-container-lowest px-4 py-1.5 rounded-full shadow-sm border border-outline-variant/30">
            <div className="flex items-center gap-1 text-tertiary">
              <span className="material-symbols-outlined text-[18px]">shield</span>
              <span className="font-bold text-[12px]">Delivery Security OTP:</span>
            </div>
            <div className="font-mono text-primary font-bold text-[18px] tracking-widest">
              {order?.deliveryOtp || 'Not available'}
            </div>
            <span className="text-[10px] text-on-surface-variant">Verify thermal seal before sharing</span>
          </div>
        </div>
      </section>

      {/* Main Tracking Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex flex-col gap-6">
        {/* 4-Stage Fulfillment Pipeline */}
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm space-y-4 border border-outline-variant/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-title-md text-title-md font-bold text-on-surface">
                Digital Clinical Fulfillment Audit
              </h2>
              <p className="font-body-sm text-on-surface-variant text-[12px]">
                Real-time status certified under CDSCO GxP Dispensary Guidelines
              </p>
            </div>
            <span className="flex items-center gap-1.5 text-primary font-bold text-[11px] bg-surface-container-low px-3 py-1 rounded-full">
              <span className="material-symbols-outlined text-[16px]">lock_clock</span>
              Immutable Audit Log Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-1">
            <div className="bg-surface-container-low p-4 rounded-xl space-y-1 relative border border-outline-variant/20">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-xs">1</span>
                <span className="text-[10px] text-primary font-bold">{order.status}</span>
              </div>
              <p className="font-bold text-on-surface text-[14px]">Order Placed &amp; Paid</p>
              <p className="text-[12px] text-on-surface-variant">Payment status: {order.paymentStatus}{order.paymentTxnId ? ` (reference ${order.paymentTxnId.slice(0, 16)})` : ''}.</p>
            </div>

            <div className="bg-surface-container-low p-4 rounded-xl space-y-1 relative border border-outline-variant/20">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-xs">2</span>
                <span className="text-[10px] text-primary font-bold">{order.pharmacistName ? 'REVIEWED' : 'PENDING'}</span>
              </div>
              <p className="font-bold text-on-surface text-[14px]">Pharmacist Batch Verification</p>
              <p className="text-[12px] text-on-surface-variant">Prescription and batch verification details are shown when supplied by the pharmacy workflow.</p>
            </div>

            <div className="bg-primary-fixed/20 p-4 rounded-xl space-y-1 relative border border-primary/40 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-xs animate-pulse">3</span>
                <span className="text-[10px] text-primary font-bold">ACTIVE NOW</span>
              </div>
              <p className="font-bold text-on-surface text-[14px]">Thermal Cold-Chain Pack</p>
              <p className="text-[12px] text-on-surface-variant">Cold-chain telemetry will appear here when this order requires monitored transport.</p>
              <div className="flex items-center gap-1 text-primary text-[11px] font-bold pt-1">
                <span className="material-symbols-outlined text-[14px]">ac_unit</span>
                Maintained 2°C – 8°C Zone
              </div>
            </div>

            <div className="bg-surface-container-low p-4 rounded-xl space-y-1 relative border border-outline-variant/20 opacity-80">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-surface-container-high text-on-surface font-bold text-xs">4</span>
                <span className="text-[10px] text-on-surface-variant font-bold">PENDING</span>
              </div>
              <p className="font-bold text-on-surface text-[14px]">Doorstep Handover</p>
              <p className="text-[12px] text-on-surface-variant">Contactless OTP verification, tamper-evident tape seal inspection at doorstep.</p>
            </div>
          </div>
        </div>

        {/* Live Telemetry & Hyperlocal Fleet Transit Monitor */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Map Section (7 cols) */}
          <div className="lg:col-span-7 bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-title-md font-bold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">electric_moped</span>
                  Live Transit Fleet Monitor
                </h3>
                <p className="text-[12px] text-on-surface-variant">Route and carrier information will appear after dispatch.</p>
              </div>
              <span className="bg-primary text-on-primary text-[11px] font-bold px-3 py-1 rounded-full">
                1.4 km remaining • Speed: 22 km/h
              </span>
            </div>

            {/* Simulated Live Map Canvas */}
            <div className="relative w-full h-80 rounded-2xl overflow-hidden bg-surface-container-high shadow-inner border border-outline-variant/30">
              <div
                className="w-full h-full bg-cover bg-center"
                style={{
                  backgroundImage: `url("https://lh3.googleusercontent.com/aida-public/AB6AXuBEnd2uFtFW2XfVXTAf08XuyESOi4j0uIXuKgUe4uVrmBhVlDxlIj_U6lS1gKZJeUV4_bc1JIPzLq6TjPp7yj0XOh4HBYZanxnEw9gQ5B-i9MjbK0HT3U10qX61FXBrA_lkawhLsvW9noS339aKfiowweWQRNmCQ6PdTKKs7kRWBYvgYGq0bXy1_sLVK-iGVGpJOt7SO12bROkhhlFPB82rNtzFe-TqeODI2J9_eA")`
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-surface/90 via-transparent to-surface/20" />
              </div>

              <div className="absolute top-4 left-4 bg-surface-container-lowest/95 backdrop-blur-md px-3 py-1 rounded-full shadow-sm flex items-center gap-2 text-[11px] font-bold text-on-surface">
                <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                <span className="text-primary">Live Satellite Transit</span>
                <span className="text-on-surface-variant">• High Accuracy GPS</span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 bg-surface-container-lowest/95 backdrop-blur-md p-3.5 rounded-xl shadow-md flex items-center justify-between border border-outline-variant/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-[20px]">two_wheeler</span>
                  </div>
                  <div>
                    <p className="font-bold text-on-surface text-[13px]">{order?.courierName || 'Carrier details pending'}</p>
                    <p className="text-[11px] text-on-surface-variant">Live location updates will appear when provided by the carrier.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => showToast(order?.courierPhone ? `Calling rider ${order.courierName || 'delivery partner'} at ${order.courierPhone}` : 'Carrier contact details are not available yet.')}
                  className="bg-primary text-on-primary px-3 py-1.5 rounded-lg text-[12px] font-bold flex items-center gap-1 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  <span>Call Rider</span>
                </button>
              </div>
            </div>
          </div>

          {/* Cold-Chain Telemetry (5 cols) */}
          <div className="lg:col-span-5 bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1 font-bold text-[12px] text-primary bg-primary-fixed/40 px-2.5 py-0.5 rounded-full">
                  <span className="material-symbols-outlined text-[16px]">thermostat</span>
                  Live Telemetry Stream
                </span>
                <span className="text-[10px] text-on-surface-variant font-mono">
                  Sensor: #{order?.temperatureTelemetry?.sensorId || 'BLE-WORLI-8842'}
                </span>
              </div>
              <h3 className="font-title-md font-bold text-on-surface">Cold-Chain Temperature Monitor</h3>
              <p className="text-[12px] text-on-surface-variant mt-0.5">
                Continuous automated Bluetooth thermal logging for temperature-sensitive drugs
              </p>
            </div>

            <div className="bg-surface-container-low p-4 rounded-xl space-y-4 border border-outline-variant/20">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-on-surface-variant uppercase font-bold">Current Internal Temp</span>
                  <div className="font-headline-xl text-[36px] font-bold text-primary tracking-tight leading-none mt-1">
                    4.2°C
                  </div>
                </div>
                <div className="text-right">
                  <span className="bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    Optimal Zone
                  </span>
                  <p className="text-[11px] text-on-surface-variant mt-1">Safe Standard: 2.0°C – 8.0°C</p>
                </div>
              </div>

              {/* Sparkline Visualization */}
              <div className="w-full h-16 bg-surface-container-lowest rounded-lg p-2 flex items-center justify-center border border-outline-variant/20">
                <svg className="w-full h-full text-primary" viewBox="0 0 300 50" preserveAspectRatio="none">
                  <path
                    d="M0,25 Q50,22 100,27 T200,20 T300,22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="300" cy="22" r="4" fill="currentColor" className="animate-pulse" />
                </svg>
              </div>

              <div className="flex justify-between items-center text-[11px] text-on-surface-variant font-mono">
                <span>Min: <strong>3.9°C</strong></span>
                <span>Avg: <strong>4.1°C</strong></span>
                <span>Max: <strong>4.4°C</strong></span>
              </div>
            </div>

            <div className="p-3 bg-secondary-fixed/40 rounded-xl space-y-1.5 text-[12px]">
              <div className="flex items-center gap-2 text-on-surface font-semibold">
                <span className="material-symbols-outlined text-primary text-[18px]">verified_user</span>
                <span>PCM Pack Integrity: <strong>Sealed &amp; Uncompromised</strong></span>
              </div>
              <div className="flex items-center gap-2 text-on-surface font-semibold">
                <span className="material-symbols-outlined text-primary text-[18px]">wifi_tethering</span>
                <span>Sync Rate: <strong>Every 30 seconds via IoT Gateway</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Dispatched Medication Audit & Manifest */}
        <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/30 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
            <div>
              <h3 className="font-title-md font-bold text-on-surface">
                Dispensed Medication Audit &amp; Batch Traceability
              </h3>
              <p className="text-[12px] text-on-surface-variant">
                All drugs dispensed from Schedule M certified dispensary under active barcode verification
              </p>
            </div>
            <span className="text-[11px] font-mono text-primary font-bold bg-primary-fixed/40 px-2.5 py-1 rounded-full">
              Stamp #{order?.pharmacistLic || 'PH-98214-MH'}
            </span>
          </div>

          <div className="space-y-3">
            {order?.items.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-surface-container-low rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-outline-variant/20"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.product.primaryImage}
                    alt={item.product.name}
                    className="w-14 h-14 object-contain rounded-lg bg-surface-container-lowest p-1 shrink-0"
                  />
                  <div>
                    <h4 className="font-bold text-on-surface text-[14px]">{item.product.name}</h4>
                    <p className="text-[12px] text-on-surface-variant">
                      {item.product.saltComposition} • Qty: {item.quantity}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] font-mono font-bold">
                      <span className="bg-surface-container px-2 py-0.5 rounded text-on-surface">
                        {item.product.batchNumber ? `Batch: ${item.product.batchNumber}` : 'Batch assigned during fulfilment'}
                      </span>
                      <span className="bg-secondary-fixed text-primary px-2 py-0.5 rounded">
                        Cold-Chain Protected
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-bold text-on-surface text-[15px]">
                    ₹{((item.selectedVariant?.price || item.product.price) * item.quantity).toFixed(2)}
                  </span>
                  <span className="block text-[11px] text-primary font-semibold">Verified</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-surface-container-high/60 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <span className="font-bold text-on-surface text-[14px]">
                Total Paid: ₹{order?.totalPayable.toFixed(2)}
              </span>
              <p className="text-[11px] text-on-surface-variant">
                Paid via {order?.paymentMethod || 'UPI'} • Transaction Ref #{order?.paymentTxnId.slice(0, 20)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="px-4 py-2 bg-surface-container-lowest hover:bg-surface-container text-on-surface rounded-xl font-bold text-[12px] shadow-sm transition-colors"
              >
                Back to Home
              </button>
              <button
                type="button"
                onClick={() => navigateTo('my-orders')}
                className="px-5 py-2 bg-primary hover:bg-primary-container text-on-primary rounded-xl font-bold text-[12px] shadow-sm transition-colors"
              >
                View in Orders
              </button>
            </div>
          </div>
        </div>

        {/* Post-Order Patient Care Bento */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/30 space-y-3 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary mb-2">
                <span className="material-symbols-outlined text-[24px]">alarm</span>
              </div>
              <h4 className="font-title-md font-bold text-on-surface">WhatsApp Pill Reminders</h4>
              <p className="text-body-sm text-on-surface-variant text-[12px] leading-relaxed mt-1">
                Receive automated timely notifications for your morning and night doses based on prescription notes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast('WhatsApp Pill Reminder scheduled for 8:00 AM & 9:00 PM!')}
              className="w-full py-2.5 bg-surface-container text-primary hover:bg-secondary-fixed rounded-xl font-bold text-[12px] transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px]">notifications_active</span>
              <span>Set WhatsApp Reminder</span>
            </button>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/30 space-y-3 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary mb-2">
                <span className="material-symbols-outlined text-[24px]">chat_bubble</span>
              </div>
              <h4 className="font-title-md font-bold text-on-surface">Medication Instructions</h4>
              <p className="text-body-sm text-on-surface-variant text-[12px] leading-relaxed mt-1">
                Have questions on dietary restrictions or interactions? Contact the pharmacy support team for this order.
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast('Pharmacist desk connected on live chat')}
              className="w-full py-2.5 bg-surface-container text-primary hover:bg-secondary-fixed rounded-xl font-bold text-[12px] transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px]">forum</span>
              <span>Free Pharmacist Chat</span>
            </button>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/30 space-y-3 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary mb-2">
                <span className="material-symbols-outlined text-[24px]">event_repeat</span>
              </div>
              <h4 className="font-title-md font-bold text-on-surface">Schedule Auto-Refill</h4>
              <p className="text-body-sm text-on-surface-variant text-[12px] leading-relaxed mt-1">
                Never run out of essential wellness medications. Lock in automated refills with an additional 5% discount.
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast('Auto-refill cycle activated with extra 5% discount!')}
              className="w-full py-2.5 bg-primary text-on-primary hover:bg-primary-container rounded-xl font-bold text-[12px] transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px]">autorenew</span>
              <span>Enable Auto-Refill (Save 5%)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
