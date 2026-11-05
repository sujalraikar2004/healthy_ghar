import React from 'react';
import { useApp } from '../store/AppContext';

export const Footer: React.FC = () => {
  const { navigateTo, showToast } = useApp();

  return (
    <footer className="w-full bg-inverse-surface text-outline-variant pt-16 pb-8 border-t border-inverse-surface mt-12">
      {/* Upper Features Strip */}
      <div className="max-w-7xl mx-auto px-6 mb-12 pb-8 border-b border-outline-variant/15">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary/20 text-primary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">verified_user</span>
            </div>
            <div>
              <p className="font-label-md text-surface-container-lowest font-bold text-[14px]">100% Genuine Medicines</p>
              <p className="font-body-sm text-outline-variant text-[12px]">Direct from CDSCO licensed manufacturers</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary/20 text-primary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">ac_unit</span>
            </div>
            <div>
              <p className="font-label-md text-surface-container-lowest font-bold text-[14px]">2°C - 8°C Cold Chain</p>
              <p className="font-body-sm text-outline-variant text-[12px]">Active thermal data-loggers in transit</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary/20 text-primary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">clinical_notes</span>
            </div>
            <div>
              <p className="font-label-md text-surface-container-lowest font-bold text-[14px]">Pharmacist Verified</p>
              <p className="font-body-sm text-outline-variant text-[12px]">Double-checked by registered medical team</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary/20 text-primary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">bolt</span>
            </div>
            <div>
              <p className="font-label-md text-surface-container-lowest font-bold text-[14px]">2-Hour Hyperlocal</p>
              <p className="font-body-sm text-outline-variant text-[12px]">Express delivery in 30+ Indian metros</p>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Column Navigation Grid */}
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-space-xl">
        <div className="space-y-space-md">
          <div className="flex items-center gap-space-sm">
            <div className="w-8 h-8 rounded-lg bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-[20px]">local_pharmacy</span>
            </div>
            <span className="font-headline-sm text-headline-sm text-surface-container-lowest font-bold">
              Healthy Ghar
            </span>
          </div>
          <p className="text-body-sm text-outline-variant leading-relaxed text-[13px]">
            India's most trusted licensed digital healthcare and pharmacy dispensary delivering certified medicines and wellness products to over 19,000+ pin codes.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <span className="bg-surface-container-highest/20 text-surface-container-lowest text-[10px] px-2.5 py-1 rounded-md font-label-sm flex items-center gap-1">
              <span className="material-symbols-outlined text-[13px]">verified</span> CDSCO Certified
            </span>
            <span className="bg-surface-container-highest/20 text-surface-container-lowest text-[10px] px-2.5 py-1 rounded-md font-label-sm flex items-center gap-1">
              <span className="material-symbols-outlined text-[13px]">shield</span> ISO 9001:2015
            </span>
          </div>
          <div className="flex items-center gap-2 text-primary-fixed text-body-sm font-label-sm pt-1">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            100% Genuine Medicine Guarantee
          </div>
        </div>

        <div>
          <h4 className="font-label-md text-surface-container-lowest mb-4 uppercase tracking-wider text-[12px] font-bold">
            Shop Categories
          </h4>
          <ul className="space-y-2.5 text-body-sm text-[13px]">
            <li><button onClick={() => navigateTo('all-medicines')} className="hover:text-surface-container-lowest transition-colors text-left">All Medicines</button></li>
            <li><button onClick={() => navigateTo('all-medicines', { category: 'Allopathy' })} className="hover:text-surface-container-lowest transition-colors text-left">Allopathy</button></li>
            <li><button onClick={() => navigateTo('all-medicines', { category: 'Ayurveda' })} className="hover:text-surface-container-lowest transition-colors text-left">Ayurveda Care</button></li>
            <li><button onClick={() => navigateTo('all-medicines', { category: 'Vitamins & Supplements' })} className="hover:text-surface-container-lowest transition-colors text-left">Vitamins &amp; Supplements</button></li>
            <li><button onClick={() => navigateTo('all-medicines', { category: 'Personal Care' })} className="hover:text-surface-container-lowest transition-colors text-left">Personal Care</button></li>
            <li><button onClick={() => navigateTo('all-medicines', { category: 'Healthcare Devices' })} className="hover:text-surface-container-lowest transition-colors text-left">Healthcare Devices</button></li>
            <li><button onClick={() => navigateTo('health-concerns')} className="hover:text-surface-container-lowest transition-colors text-left">Diabetes Care</button></li>
          </ul>
        </div>

        <div>
          <h4 className="font-label-md text-surface-container-lowest mb-4 uppercase tracking-wider text-[12px] font-bold">
            Customer Support
          </h4>
          <ul className="space-y-2.5 text-body-sm text-[13px]">
            <li><button onClick={() => showToast('Helpline 1800-208-8888 is active 24x7')} className="hover:text-surface-container-lowest transition-colors text-left">Contact Us (24x7)</button></li>
            <li><button onClick={() => navigateTo('my-orders')} className="hover:text-surface-container-lowest transition-colors text-left">Track Active Order</button></li>
            <li><button onClick={() => showToast('Prescriptions verified within 15 minutes by registered pharmacist')} className="hover:text-surface-container-lowest transition-colors text-left">Rx Verification FAQs</button></li>
            <li><button onClick={() => showToast('Free express shipping on all orders above ₹499')} className="hover:text-surface-container-lowest transition-colors text-left">Shipping Policy</button></li>
            <li><button onClick={() => showToast('100% refund guarantee on damaged or unapproved orders')} className="hover:text-surface-container-lowest transition-colors text-left">Returns &amp; Refunds</button></li>
            <li><button onClick={() => navigateTo('wishlist')} className="hover:text-surface-container-lowest transition-colors text-left">Medicine Auto-Refills</button></li>
          </ul>
        </div>

        <div>
          <h4 className="font-label-md text-surface-container-lowest mb-4 uppercase tracking-wider text-[12px] font-bold">
            Healthcare Services
          </h4>
          <ul className="space-y-2.5 text-body-sm text-[13px]">
            <li><button onClick={() => navigateTo('consultation')} className="hover:text-surface-container-lowest transition-colors text-left">Doctor Teleconsultation</button></li>
            <li><button onClick={() => navigateTo('health-concerns')} className="hover:text-surface-container-lowest transition-colors text-left">Health Concerns Hub</button></li>
            <li><button onClick={() => navigateTo('patient-profile')} className="hover:text-surface-container-lowest transition-colors text-left">ABHA Health Locker</button></li>
            <li><button onClick={() => showToast('Opening Franchise & Dispensary registration')} className="hover:text-surface-container-lowest transition-colors text-left">Franchise Enquiry</button></li>
            <li><button onClick={() => navigateTo('all-categories')} className="hover:text-surface-container-lowest transition-colors text-left">Salt Molecule Directory</button></li>
            <li><button onClick={() => showToast('CarePass VIP: 5% extra cashback & free shipping')} className="hover:text-surface-container-lowest transition-colors text-left">CarePass VIP Program</button></li>
          </ul>
        </div>

        <div>
          <h4 className="font-label-md text-surface-container-lowest mb-4 uppercase tracking-wider text-[12px] font-bold">
            Policies &amp; Legal
          </h4>
          <ul className="space-y-2.5 text-body-sm text-[13px]">
            <li><button onClick={() => showToast('Compliant with DISHA, HIPAA and IT Act 2000')} className="hover:text-surface-container-lowest transition-colors text-left">Privacy Policy</button></li>
            <li><button onClick={() => showToast('Dispensed under Drugs & Cosmetics Rules 1945')} className="hover:text-surface-container-lowest transition-colors text-left">Terms &amp; Conditions</button></li>
            <li><button onClick={() => showToast('Medically reviewed by registered clinical pharmacists')} className="hover:text-surface-container-lowest transition-colors text-left">Editorial Policy</button></li>
            <li className="pt-2 text-[11px] text-outline font-mono">Pharmacy Licence: MH-MZ4-192842</li>
            <li className="text-[11px] text-outline font-mono">FSSAI Lic: 10020042001928</li>
            <li className="text-[11px] text-outline font-mono">GSTIN: 27AABCM9412M1Z8</li>
          </ul>
        </div>
      </div>

      {/* Bottom Payment Partners & Copyright Bar */}
      <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-outline-variant/20 flex flex-col md:flex-row items-center justify-between gap-space-md text-body-sm text-outline-variant text-[12px]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-label-sm uppercase text-surface-container-lowest text-[11px] font-bold mr-1">
            Payment Partners:
          </span>
          <span className="px-2 py-0.5 bg-surface-container-highest/15 text-surface-container-lowest rounded font-bold">UPI</span>
          <span className="px-2 py-0.5 bg-surface-container-highest/15 text-surface-container-lowest rounded font-bold">Google Pay</span>
          <span className="px-2 py-0.5 bg-surface-container-highest/15 text-surface-container-lowest rounded font-bold">PhonePe</span>
          <span className="px-2 py-0.5 bg-surface-container-highest/15 text-surface-container-lowest rounded font-bold">RuPay</span>
          <span className="px-2 py-0.5 bg-surface-container-highest/15 text-surface-container-lowest rounded font-bold">Visa</span>
          <span className="px-2 py-0.5 bg-surface-container-highest/15 text-surface-container-lowest rounded font-bold">Mastercard</span>
          <span className="px-2 py-0.5 bg-surface-container-highest/15 text-surface-container-lowest rounded font-bold">NetBanking</span>
        </div>

        <p className="text-center md:text-right">
          &copy; 2026 Healthy Ghar Healthcare Pvt Ltd. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
