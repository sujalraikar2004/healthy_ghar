import React from 'react';
import { AppProvider, useApp } from './store/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ToastNotification } from './components/ToastNotification';
import { PrescriptionUploadModal } from './components/PrescriptionUploadModal';
import { PrescriptionFloatingButton } from './components/PrescriptionFloatingButton';

// Pages
import { HomePage } from './pages/HomePage';
import { AllMedicinesPage } from './pages/AllMedicinesPage';
import { AllCategoriesPage } from './pages/AllCategoriesPage';
import { HealthConcernsPage } from './pages/HealthConcernsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartAndCheckoutPage } from './pages/CartAndCheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { WishlistPage } from './pages/WishlistPage';
import { PatientProfilePage } from './pages/PatientProfilePage';
import { DoctorConsultationPage } from './pages/DoctorConsultationPage';
import { AuthPage } from './pages/AuthPage';

const AppContent: React.FC = () => {
  const { activePage, user } = useApp();

  const renderActivePage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'all-medicines':
        return <AllMedicinesPage />;
      case 'all-categories':
        return <AllCategoriesPage />;
      case 'health-concerns':
        return <HealthConcernsPage />;
      case 'product-detail':
        return <ProductDetailPage />;
      case 'cart-checkout':
        return <CartAndCheckoutPage />;
      case 'order-confirmation':
        return <OrderConfirmationPage />;
      case 'my-orders':
        return <MyOrdersPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'patient-profile':
        return <PatientProfilePage />;
      case 'consultation':
        return <DoctorConsultationPage />;
      case 'auth':
        return <AuthPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans text-on-surface">
      {/* Toast Notification Container */}
      <ToastNotification />

      {/* Cart Drawer Container */}
      <CartDrawer />

      {/* Primary Customer Navbar */}
      <Navbar />

      {/* Main Content Area: responsive padding to prevent fixed header overlap */}
      <main className="flex-1 w-full pt-[156px] sm:pt-[158px] lg:pt-[154px] pb-20 lg:pb-0">
        {renderActivePage()}
      </main>

      {/* Persistent Quick Prescription Floating Action Button */}
      <PrescriptionFloatingButton />

      {/* Global Prescription Upload Modal */}
      <PrescriptionUploadModal />

      {/* Footer (Hidden in active live video consultation view) */}
      {activePage !== 'consultation' && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
