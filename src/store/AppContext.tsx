import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, WishlistItem, Address, Prescription, Order, User, Coupon, ProductVariant } from '../types';
import { INITIAL_PRODUCTS, MOCK_ADDRESSES, MOCK_PRESCRIPTIONS, MOCK_ORDERS, MOCK_USER, MOCK_ADMIN_USER, MOCK_COUPONS } from '../data/mockData';

interface AppContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  cart: CartItem[];
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant, autoRefill?: boolean) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  toggleCartAutoRefill: (productId: string) => void;
  clearCart: () => void;
  
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  
  wishlist: WishlistItem[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  moveWishlistToCart: (productId: string) => void;
  moveAllWishlistToCart: () => void;
  
  orders: Order[];
  createOrder: (orderData: Partial<Order>) => Order;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  
  prescriptions: Prescription[];
  uploadPrescription: (data: { fileName: string; fileUrl: string; doctorName?: string; patientName?: string; medicines?: string[] }) => Prescription;
  updatePrescriptionStatus: (id: string, status: Prescription['status'], remarks?: string) => void;
  
  user: User;
  switchUserRole: (role: 'customer' | 'admin') => void;
  updateUserProfile: (updates: Partial<User>) => void;
  
  addresses: Address[];
  selectedAddress: Address;
  setSelectedAddress: (addr: Address) => void;
  addAddress: (addr: Omit<Address, 'id'>) => void;
  
  selectedDeliverySlot: string;
  setSelectedDeliverySlot: (slot: string) => void;
  
  activePincode: string;
  setActivePincode: (pin: string) => void;
  
  toast: { message: string; type: 'success' | 'info' | 'error'; visible: boolean };
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  
  isRxModalOpen: boolean;
  setIsRxModalOpen: (open: boolean) => void;
  openRxModal: () => void;
  closeRxModal: () => void;
  
  activePage: string;
  navigateTo: (page: string, params?: Record<string, any>) => void;
  pageParams: Record<string, any>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Products
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('medicare_products');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('medicare_cart');
      return saved ? JSON.parse(saved) : [
        { product: INITIAL_PRODUCTS[0], quantity: 2 },
        { product: INITIAL_PRODUCTS[7], quantity: 1 },
        { product: INITIAL_PRODUCTS[16], quantity: 1 },
        { product: INITIAL_PRODUCTS[17], quantity: 1 }
      ];
    } catch {
      return [];
    }
  });

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(MOCK_COUPONS[0]);

  // Wishlist
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    try {
      const saved = localStorage.getItem('medicare_wishlist');
      if (saved) return JSON.parse(saved);
      return [
        { product: INITIAL_PRODUCTS[0], addedAt: 'Today', priceDropAlert: true, oldPrice: 210.35 },
        { product: INITIAL_PRODUCTS[3], addedAt: 'Yesterday' },
        { product: INITIAL_PRODUCTS[9], addedAt: '3 days ago', priceDropAlert: true, oldPrice: 335.00 },
        { product: INITIAL_PRODUCTS[22], addedAt: '1 week ago' },
        { product: INITIAL_PRODUCTS[16], addedAt: '1 week ago', priceDropAlert: true, oldPrice: 130.00 },
        { product: INITIAL_PRODUCTS[10], addedAt: '2 weeks ago' },
        { product: INITIAL_PRODUCTS[24], addedAt: '2 weeks ago' }
      ];
    } catch {
      return [];
    }
  });

  // Orders
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('medicare_orders');
      return saved ? JSON.parse(saved) : MOCK_ORDERS;
    } catch {
      return MOCK_ORDERS;
    }
  });

  // Prescriptions
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(() => {
    try {
      const saved = localStorage.getItem('medicare_prescriptions');
      return saved ? JSON.parse(saved) : MOCK_PRESCRIPTIONS;
    } catch {
      return MOCK_PRESCRIPTIONS;
    }
  });

  // Addresses
  const [addresses, setAddresses] = useState<Address[]>(() => {
    try {
      const saved = localStorage.getItem('medicare_addresses');
      return saved ? JSON.parse(saved) : MOCK_ADDRESSES;
    } catch {
      return MOCK_ADDRESSES;
    }
  });

  const [selectedAddress, setSelectedAddress] = useState<Address>(addresses[0] || MOCK_ADDRESSES[0]);
  const [selectedDeliverySlot, setSelectedDeliverySlot] = useState<string>('Express Hyperlocal (Under 2 Hours)');
  const [activePincode, setActivePincode] = useState<string>('Mumbai 400018');

  // User
  const [user, setUser] = useState<User>(() => {
    try {
      const saved = localStorage.getItem('medicare_user');
      return saved ? JSON.parse(saved) : MOCK_USER;
    } catch {
      return MOCK_USER;
    }
  });

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error'; visible: boolean }>({
    message: '',
    type: 'success',
    visible: false
  });

  // Prescription Modal State
  const [isRxModalOpen, setIsRxModalOpen] = useState<boolean>(false);
  const openRxModal = () => setIsRxModalOpen(true);
  const closeRxModal = () => setIsRxModalOpen(false);

  // Navigation router
  const [activePage, setActivePage] = useState<string>('home');
  const [pageParams, setPageParams] = useState<Record<string, any>>({});
  const [searchQuery, setSearchQuery] = useState<string>('');

  // LocalStorage sync
  useEffect(() => {
    try {
      localStorage.setItem('medicare_products', JSON.stringify(products));
    } catch (e) { console.error(e); }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('medicare_cart', JSON.stringify(cart));
    } catch (e) { console.error(e); }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('medicare_wishlist', JSON.stringify(wishlist));
    } catch (e) { console.error(e); }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('medicare_orders', JSON.stringify(orders));
    } catch (e) { console.error(e); }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('medicare_prescriptions', JSON.stringify(prescriptions));
    } catch (e) { console.error(e); }
  }, [prescriptions]);

  useEffect(() => {
    try {
      localStorage.setItem('medicare_user', JSON.stringify(user));
    } catch (e) { console.error(e); }
  }, [user]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type, visible: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 3200);
  };

  const navigateTo = (page: string, params: Record<string, any> = {}) => {
    setActivePage(page);
    setPageParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart operations
  const addToCart = (product: Product, quantity = 1, variant?: ProductVariant, autoRefill = false) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id && item.selectedVariant?.id === variant?.id);
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex].quantity += quantity;
        if (autoRefill) next[existingIndex].autoRefill = true;
        return next;
      }
      return [...prev, { product, quantity, selectedVariant: variant, autoRefill, refillIntervalDays: 30 }];
    });
    showToast(`Added ${product.name} to your basket!`);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const removed = prev.find(item => item.product.id === productId);
      if (removed) {
        showToast(`Removed ${removed.product.name} from basket`, 'info');
      }
      return prev.filter(item => item.product.id !== productId);
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        return { ...item, quantity: Math.min(quantity, item.product.stockCount || 10) };
      }
      return item;
    }));
  };

  const toggleCartAutoRefill = (productId: string) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const nextState = !item.autoRefill;
        showToast(nextState ? `Auto-refill enabled (Extra 5% off)` : `Auto-refill paused`);
        return { ...item, autoRefill: nextState };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
  };

  const applyCoupon = (code: string): boolean => {
    const found = MOCK_COUPONS.find(c => c.code.toUpperCase() === code.trim().toUpperCase() && c.isActive);
    if (found) {
      setAppliedCoupon(found);
      showToast(`Coupon ${found.code} applied successfully!`, 'success');
      return true;
    }
    showToast(`Invalid coupon code '${code}'`, 'error');
    return false;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed', 'info');
  };

  // Wishlist operations
  const isWishlisted = (productId: string) => {
    return wishlist.some(item => item.product.id === productId);
  };

  const toggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.some(item => item.product.id === product.id);
      if (exists) {
        showToast(`Removed ${product.name} from Wishlist`, 'info');
        return prev.filter(item => item.product.id !== product.id);
      } else {
        showToast(`Added ${product.name} to Wishlist`, 'success');
        return [{ product, addedAt: 'Just now' }, ...prev];
      }
    });
  };

  const removeFromWishlist = (productId: string) => {
    setWishlist(prev => prev.filter(item => item.product.id !== productId));
    showToast('Item removed from Wishlist', 'info');
  };

  const moveWishlistToCart = (productId: string) => {
    const item = wishlist.find(w => w.product.id === productId);
    if (item) {
      addToCart(item.product, 1);
      removeFromWishlist(productId);
    }
  };

  const moveAllWishlistToCart = () => {
    wishlist.forEach(item => {
      if (item.product.inStock) {
        addToCart(item.product, 1);
      }
    });
    setWishlist([]);
    showToast('All in-stock saved items moved to basket!');
  };

  // Order operations
  const createOrder = (orderData: Partial<Order>): Order => {
    const newOrder: Order = {
      id: `MDC-${Math.floor(100000 + Math.random() * 900000)}-MH`,
      date: 'Just now',
      items: cart,
      totalMrp: orderData.totalMrp || 846,
      totalDiscount: orderData.totalDiscount || 150.7,
      deliveryFee: 0,
      couponDiscount: appliedCoupon?.discountAmount || 0,
      carePointsDiscount: 0,
      totalPayable: orderData.totalPayable || 670.30,
      status: 'Placed',
      estimatedDelivery: 'Today by 5:30 PM (in 42 mins)',
      deliverySlot: selectedDeliverySlot,
      deliveryAddress: selectedAddress,
      paymentMethod: orderData.paymentMethod || 'UPI',
      paymentStatus: 'Paid',
      paymentTxnId: `UPI/${Date.now()}/HEALTHYGHAR`,
      deliveryOtp: `${Math.floor(1000 + Math.random() * 9000)}`,
      pharmacistName: 'Dr. Rajesh Iyer (B.Pharm)',
      pharmacistLic: 'PH-98214-MH',
      courierName: 'Mahesh Kamble',
      courierPhone: '+91 98200 48192',
      courierVehicle: 'Hero Splendor EV (MH02-CV-8819)',
      coldChainMonitored: cart.some(i => i.product.coldChain?.required),
      temperatureTelemetry: {
        currentTemp: 4.2,
        targetRange: '2.0°C - 8.0°C',
        status: 'Optimal',
        sensorId: 'BLE-WORLI-8842'
      },
      rxDocumentId: prescriptions[0]?.id
    };

    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    showToast(`Order #${newOrder.id} confirmed & audited!`, 'success');
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    showToast(`Order #${orderId} status updated to ${status}`);
  };

  // Prescription operations
  const uploadPrescription = (data: { fileName: string; fileUrl: string; doctorName?: string; patientName?: string; medicines?: string[] }): Prescription => {
    const newRx: Prescription = {
      id: `rx-${Date.now().toString().slice(-4)}`,
      fileName: data.fileName,
      fileUrl: data.fileUrl,
      uploadedAt: 'Today',
      doctorName: data.doctorName || 'Dr. Ananya Mukherjee, MD',
      doctorRegNo: 'MCI-68421-DEL',
      patientName: data.patientName || user.name,
      patientAge: user.age || 42,
      status: 'Approved',
      medicinesDetected: data.medicines || ['Augmentin 625 Duo Tablet', 'Pan 40 Tablet'],
      remarks: 'Validated by registered clinical pharmacist. Prescription authentic.',
      expiryDate: 'May 2027',
      hospitalName: 'Healthy Ghar Dispensary Gateway'
    };
    setPrescriptions(prev => [newRx, ...prev]);
    showToast(`Prescription ${data.fileName} uploaded and verified!`);
    return newRx;
  };

  const updatePrescriptionStatus = (id: string, status: Prescription['status'], remarks?: string) => {
    setPrescriptions(prev => prev.map(rx => rx.id === id ? { ...rx, status, remarks: remarks || rx.remarks } : rx));
    showToast(`Prescription #${id} updated to ${status}`);
  };

  // User & role
  const switchUserRole = (role: 'customer' | 'admin') => {
    if (role === 'admin') {
      setUser(MOCK_ADMIN_USER);
      showToast('Switched to Pharmacist / Admin Console Mode', 'info');
      navigateTo('admin-dashboard');
    } else {
      setUser(MOCK_USER);
      showToast('Switched to Patient / Customer Mode', 'info');
      navigateTo('home');
    }
  };

  const updateUserProfile = (updates: Partial<User>) => {
    setUser(prev => ({ ...prev, ...updates }));
    showToast('Profile updated successfully!');
  };

  // Address
  const addAddress = (addr: Omit<Address, 'id'>) => {
    const newAddr: Address = {
      ...addr,
      id: `addr-${Date.now()}`
    };
    setAddresses(prev => [newAddr, ...prev]);
    setSelectedAddress(newAddr);
    showToast('New delivery address saved');
  };

  // Product management (Admin)
  const addProduct = (p: Omit<Product, 'id'>): Product => {
    const newProd: Product = {
      ...p,
      id: `p-${Date.now()}`
    };
    setProducts(prev => [newProd, ...prev]);
    showToast(`Added product "${newProd.name}"`);
    return newProd;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    showToast('Product updated successfully');
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast('Product removed from catalog', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        cart,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        toggleCartAutoRefill,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        wishlist,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        moveWishlistToCart,
        moveAllWishlistToCart,
        orders,
        createOrder,
        updateOrderStatus,
        prescriptions,
        uploadPrescription,
        updatePrescriptionStatus,
        user,
        switchUserRole,
        updateUserProfile,
        addresses,
        selectedAddress,
        setSelectedAddress,
        addAddress,
        selectedDeliverySlot,
        setSelectedDeliverySlot,
        activePincode,
        setActivePincode,
        toast,
        showToast,
        isRxModalOpen,
        setIsRxModalOpen,
        openRxModal,
        closeRxModal,
        activePage,
        navigateTo,
        pageParams,
        searchQuery,
        setSearchQuery
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
