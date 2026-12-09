import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, WishlistItem, Address, Prescription, Order, User, Coupon, ProductVariant } from '../types';
import { api, mapProduct, type BackendAddress, type BackendOrder, type BackendPrescription, type BackendUser } from '../lib/api';

const EMPTY_USER: User = {
  id: '', name: '', email: '', phone: '', role: 'customer', carePoints: 0, memberTier: '', allergies: [],
  chronicConditions: [], avatar: '',
};

function mapBackendOrder(raw: BackendOrder): Order {
  const statusMap: Record<string, Order['status']> = { PLACED: 'Placed', PAYMENT_PENDING: 'Placed', CONFIRMED: 'Audited', PROCESSING: 'Audited', PACKED: 'Cold-Chain Pack', SHIPPED: 'Out for Delivery', OUT_FOR_DELIVERY: 'Out for Delivery', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' };
  const paymentMap: Record<string, Order['paymentStatus']> = { PENDING: 'Pending', CAPTURED: 'Paid', AUTHORIZED: 'Paid', FAILED: 'Pending', REFUNDED: 'Refunded', PARTIALLY_REFUNDED: 'Refunded' };
  const items = Array.isArray(raw.items) ? raw.items as any[] : [];
  return {
    id: raw.orderNumber || raw._id,
    date: raw.createdAt || '',
    items: items.map((item: any) => {
      const product = item.productId && typeof item.productId === 'object' ? mapProduct(item.productId) : ({ id: String(item.productId || ''), name: item.productName || '', price: Number(item.unitPrice || 0), mrp: Number(item.unitMrp || item.unitPrice || 0), images: [], primaryImage: '', brand: '', manufacturer: '', category: '', subcategory: '', description: '', saltComposition: '', dosageForm: 'Tablets', packSize: '', discountPercent: 0, rating: 0, reviewCount: 0, stockCount: 0, inStock: true, isRxRequired: Boolean(item.requiresPrescription), scheduleType: 'OTC', tags: [], slug: String(item.productName || '').toLowerCase().replace(/[^a-z0-9]+/g, '-') } as Product);
      return { product, quantity: Number(item.quantity || 0) };
    }),
    totalMrp: items.reduce((sum, item) => sum + Number(item.unitMrp || item.unitPrice || 0) * Number(item.quantity || 0), 0),
    totalDiscount: 0,
    deliveryFee: Number((raw as any).deliveryFee || 0),
    couponDiscount: Number((raw as any).discountTotal || 0),
    carePointsDiscount: 0,
    totalPayable: Number(raw.grandTotal || 0),
    status: statusMap[raw.status] || 'Placed',
    estimatedDelivery: '', deliverySlot: '',
    deliveryAddress: { id: '', name: '', phone: '', tag: 'Home', flatNo: '', street: '', city: '', state: '', pincode: '', isDefault: false },
    paymentMethod: ((raw as any).paymentMethod === 'NET_BANKING' ? 'NetBanking' : (raw as any).paymentMethod || 'COD') as Order['paymentMethod'],
    paymentStatus: paymentMap[raw.paymentStatus || 'PENDING'] || 'Pending',
    paymentTxnId: '', deliveryOtp: '', pharmacistName: '', pharmacistLic: '',
    coldChainMonitored: false,
  };
}

function mapBackendPrescription(raw: BackendPrescription): Prescription {
  const status = raw.status === 'APPROVED' || raw.status === 'Approved' ? 'Approved' : raw.status === 'REJECTED' || raw.status === 'Rejected' ? 'Rejected' : raw.status === 'CLARIFICATION_REQUESTED' ? 'Clarification Required' : 'Under Review';
  return { id: raw._id, fileName: raw.fileName || 'Prescription document', fileUrl: raw.fileUrl || '', uploadedAt: raw.uploadedAt || raw.createdAt || '', doctorName: raw.doctorName || '', doctorRegNo: '', patientName: raw.patientName || '', patientAge: 0, status, medicinesDetected: [], remarks: raw.notes, expiryDate: '', hospitalName: '' };
}

interface AppContextType {
  products: Product[];
  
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
  checkout: (input: Record<string, unknown>) => Promise<string | null>;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  
  prescriptions: Prescription[];
  uploadPrescription: (data: { fileName: string; fileUrl: string; file?: File; doctorName?: string; patientName?: string; medicines?: string[] }) => Promise<Prescription>;
  updatePrescriptionStatus: (id: string, status: Prescription['status'], remarks?: string) => void;
  
  user: User;
  isAuthenticated: boolean;
  authLoading: boolean;
  login: (identifier: string, password: string) => Promise<boolean>;
  loginWithOtp: (identifier: string, otp: string) => Promise<boolean>;
  verifyRegistrationPhone: (phone: string, otp: string) => Promise<boolean>;
  requestLoginOtp: (identifier: string) => Promise<boolean>;
  register: (input: { fullName: string; email: string; phone: string; termsAccepted: boolean; password?: string; confirmPassword?: string }) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<User>) => void;
  
  addresses: Address[];
  selectedAddress: Address;
  setSelectedAddress: (addr: Address) => void;
  addAddress: (addr: Omit<Address, 'id'>) => Promise<void>;
  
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
      return [];
    } catch {
      return [];
    }
  });

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('medicare_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Wishlist
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    return [];
  });

  // Orders
  const [orders, setOrders] = useState<Order[]>(() => {
    return [];
  });

  // Prescriptions
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(() => {
    return [];
  });

  // Addresses
  const [addresses, setAddresses] = useState<Address[]>(() => {
    return [];
  });

  const [selectedAddress, setSelectedAddress] = useState<Address>(addresses[0] as Address);
  const [selectedDeliverySlot, setSelectedDeliverySlot] = useState<string>('');
  const [activePincode, setActivePincode] = useState<string>('');

  // User
  const [user, setUser] = useState<User>(() => {
    return EMPTY_USER;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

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

  const toFrontendUser = (remote: BackendUser, profile: Record<string, any> = {}): User => ({
    ...EMPTY_USER,
    id: remote.id,
    name: remote.fullName,
    email: remote.email,
    phone: remote.phone,
    role: remote.roles?.some((role) => /admin|pharmacist|staff|super/i.test(role)) ? 'admin' : 'customer',
    bloodGroup: profile.bloodGroup,
    gender: profile.gender === 'MALE' ? 'Male' : profile.gender === 'FEMALE' ? 'Female' : profile.gender === 'OTHER' ? 'Other' : undefined,
    allergies: profile.allergies || [],
    chronicConditions: profile.chronicConditions || [],
    carePoints: Number(profile.loyaltyPoints || 0),
    memberTier: profile.segments?.[0] || '',
  });

  useEffect(() => {
    let active = true;
    void Promise.allSettled([api.products('limit=100'), api.me(), api.profile()]).then(([productsResult, userResult, profileResult]) => {
      if (!active) return;
      if (productsResult.status === 'fulfilled' && productsResult.value.length > 0) {
        setProducts(productsResult.value.map(mapProduct));
      }
      if (userResult.status === 'fulfilled') {
        const profile = profileResult.status === 'fulfilled' ? profileResult.value.profile : {};
        setUser(toFrontendUser(userResult.value, profile));
        setIsAuthenticated(true);
      }
      setAuthLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    void Promise.allSettled([api.cart(), api.addresses(), api.wishlist(), api.orders(), api.prescriptions()]).then(([cartResult, addressResult, wishlistResult, ordersResult, prescriptionsResult]) => {
      if (cartResult.status === 'fulfilled') {
        setCart(cartResult.value.items.filter((item) => item.productId && typeof item.productId === 'object').map((item) => {
          const product = mapProduct(item.productId as any);
          return {
            product,
            quantity: item.quantity,
            serverItemId: item._id,
            selectedVariant: item.variantId ? product.variants?.find((variant) => variant.id === item.variantId) : undefined,
          };
        }));
      }
      if (addressResult.status === 'fulfilled' && addressResult.value.length > 0) {
        const mapped = addressResult.value.map((address: BackendAddress) => ({
          id: address._id,
          name: address.recipientName,
          phone: address.phone,
          alternatePhone: address.alternatePhone,
          tag: (address.label === 'WORK' ? 'Office' : address.label === 'OTHER' ? 'Other' : 'Home') as Address['tag'],
          flatNo: address.line1,
          street: address.line2 || '',
          landmark: address.landmark,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          isDefault: Boolean(address.isDefault),
          isHyperlocalEligible: true,
          location: address.location,
        }));
        setAddresses(mapped);
        setSelectedAddress(mapped.find((address) => address.isDefault) || mapped[0]);
      }
      if (wishlistResult.status === 'fulfilled') {
        setWishlist(wishlistResult.value.map((product) => ({ product: mapProduct(product), addedAt: new Date().toISOString() })));
      }
      if (ordersResult.status === 'fulfilled') setOrders(ordersResult.value.map(mapBackendOrder));
      if (prescriptionsResult.status === 'fulfilled') setPrescriptions(prescriptionsResult.value.map(mapBackendPrescription));
    });
  }, [isAuthenticated]);

  // Guest cart persistence is allowed for an unauthenticated basket. Orders,
  // prescriptions, addresses, wishlist, and products are server-owned records.
  useEffect(() => {
    try {
      localStorage.setItem('medicare_cart', JSON.stringify(cart));
    } catch (e) { console.error(e); }
  }, [cart]);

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

  const login = async (identifier: string, password: string) => {
    try {
      const remoteUser = await api.login(identifier, password);
      setUser(toFrontendUser(remoteUser));
      setIsAuthenticated(true);
      showToast(`Welcome back, ${remoteUser.fullName}`, 'success');
      navigateTo('home');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to sign in', 'error');
      return false;
    }
  };

  const requestLoginOtp = async (identifier: string) => {
    try { await api.requestLoginOtp(identifier); showToast('If the account is active, a verification code has been sent.', 'success'); return true; }
    catch (error) { showToast(error instanceof Error ? error.message : 'Unable to send login code', 'error'); return false; }
  };

  const loginWithOtp = async (identifier: string, otp: string) => {
    try {
      const remoteUser = await api.verifyLoginOtp(identifier, otp);
      setUser(toFrontendUser(remoteUser)); setIsAuthenticated(true); showToast(`Welcome back, ${remoteUser.fullName}`, 'success'); navigateTo('home'); return true;
    } catch (error) { showToast(error instanceof Error ? error.message : 'Unable to verify login code', 'error'); return false; }
  };

  const verifyRegistrationPhone = async (phone: string, otp: string) => {
    try {
      const result = await api.verifyPhone(phone, otp);
      if (!result.user) throw new Error('Account verification is incomplete. Please try again.');
      if (result.csrfToken) sessionStorage.setItem('healthy_ghar_csrf', result.csrfToken);
      setUser(toFrontendUser(result.user));
      setIsAuthenticated(true);
      showToast(`Welcome to Healthy Ghar, ${result.user.fullName}`, 'success');
      navigateTo('home');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to activate account', 'error');
      return false;
    }
  };

  const register = async (input: { fullName: string; email: string; phone: string; termsAccepted: boolean; password?: string; confirmPassword?: string }) => {
    try {
      await api.register(input);
      showToast('Account created. Verify your email and phone before signing in.', 'success');
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to create account', 'error');
      return false;
    }
  };

  const logout = async () => {
    try { await api.logout(); } catch { /* the server may already have expired the session */ }
    setIsAuthenticated(false);
    setUser(EMPTY_USER);
    showToast('You have been signed out', 'info');
    navigateTo('home');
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
    if (isAuthenticated) void api.addCartItem(product.id, quantity, variant?.id).catch(() => undefined);
    showToast(`Added ${product.name} to your basket!`);
  };

  const removeFromCart = (productId: string) => {
    const serverItem = cart.find(item => item.product.id === productId)?.serverItemId;
    if (isAuthenticated && serverItem) void api.removeCartItem(serverItem).catch(() => undefined);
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
    const current = cart.find(item => item.product.id === productId);
    if (isAuthenticated && current?.serverItemId) void api.updateCartItem(current.serverItemId, quantity).catch(() => undefined);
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
    if (isAuthenticated) void api.clearCart().catch(() => undefined);
  };

  const applyCoupon = (code: string): boolean => {
    if (!isAuthenticated) {
      showToast('Please sign in before applying a coupon', 'error');
      navigateTo('auth');
      return false;
    }
    void api.applyCoupon(code).then((cartResult) => {
      setAppliedCoupon({ code: code.trim().toUpperCase(), minOrder: 0, description: 'Applied by Healthy Ghar', isActive: true });
      if (cartResult.totals) setCart((previous) => previous);
      showToast(`Coupon ${code.trim().toUpperCase()} applied successfully!`, 'success');
    }).catch((error) => showToast(error instanceof Error ? error.message : 'Unable to apply coupon', 'error'));
    return true;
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
    if (!isAuthenticated) { showToast('Please sign in to save wishlist items', 'error'); navigateTo('auth'); return; }
    const exists = wishlist.some(item => item.product.id === product.id);
    const operation = exists ? api.removeWishlist(product.id) : api.addWishlist(product.id);
    void operation.then((items) => {
      setWishlist(items.map((item) => ({ product: mapProduct(item), addedAt: new Date().toISOString() })));
      showToast(exists ? `Removed ${product.name} from Wishlist` : `Added ${product.name} to Wishlist`, exists ? 'info' : 'success');
    }).catch((error) => showToast(error instanceof Error ? error.message : 'Unable to update wishlist', 'error'));
  };

  const removeFromWishlist = (productId: string) => {
    if (!isAuthenticated) { showToast('Please sign in to manage your wishlist', 'error'); navigateTo('auth'); return; }
    void api.removeWishlist(productId).then((items) => {
      setWishlist(items.map((item) => ({ product: mapProduct(item), addedAt: new Date().toISOString() })));
      showToast('Item removed from Wishlist', 'info');
    }).catch((error) => showToast(error instanceof Error ? error.message : 'Unable to remove wishlist item', 'error'));
  };

  const moveWishlistToCart = (productId: string) => {
    const item = wishlist.find(w => w.product.id === productId);
    if (item) {
      addToCart(item.product, 1);
      removeFromWishlist(productId);
    }
  };

  const moveAllWishlistToCart = () => {
    const inStockItems = wishlist.filter(item => item.product.inStock);
    inStockItems.forEach(item => {
      if (item.product.inStock) {
        addToCart(item.product, 1);
        void api.removeWishlist(item.product.id).catch(() => undefined);
      }
    });
    if (inStockItems.length) {
      setWishlist((previous) => previous.filter((item) => !inStockItems.some((saved) => saved.product.id === item.product.id)));
      showToast('All in-stock saved items moved to basket!');
    } else {
      showToast('No in-stock saved items are available to move.', 'info');
    }
  };

  // Order operations
  const checkout = async (input: Record<string, unknown>) => {
    if (!isAuthenticated) {
      showToast('Please sign in before checkout', 'error');
      navigateTo('auth');
      return null;
    }
    try {
      const result = await api.checkout(input);
      const orderId = result.order?.orderNumber || result.order?._id || null;
      const checkout = result.providerCheckout;
      if (checkout && input.paymentMethod !== 'COD') {
        if (checkout.isSimulated) {
          showToast(checkout.warning || 'Payment provider is running in development simulation mode.', 'error');
          return null;
        }
        await new Promise<void>((resolve, reject) => {
          const openRazorpay = () => {
            const Razorpay = (window as any).Razorpay;
            if (!Razorpay) { reject(new Error('Razorpay checkout could not be loaded')); return; }
            const modal = new Razorpay({
              key: checkout.keyId,
              amount: checkout.amountPaise,
              currency: checkout.currency,
              name: 'Healthy Ghar',
              description: `Order ${result.order.orderNumber || result.order._id}`,
              order_id: checkout.providerOrderId,
              handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
                try {
                  await api.verifyPayment({ orderId: result.order._id, providerOrderId: response.razorpay_order_id, providerPaymentId: response.razorpay_payment_id, signature: response.razorpay_signature });
                  resolve();
                } catch (error) { reject(error); }
              },
              modal: { ondismiss: () => reject(new Error('Payment window was closed')) },
            });
            modal.open();
          };
          if ((window as any).Razorpay) openRazorpay();
          else {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = openRazorpay;
            script.onerror = () => reject(new Error('Unable to load Razorpay checkout'));
            document.body.appendChild(script);
          }
        }).catch(async (error) => {
          if (result.order?._id) await api.paymentFailure(result.order._id, error instanceof Error ? error.message : 'Payment failed').catch(() => undefined);
          throw error;
        });
      }
      setCart([]);
      if (result.order) setOrders((previous) => [mapBackendOrder(result.order), ...previous.filter((order) => order.id !== (result.order.orderNumber || result.order._id))]);
      showToast('Order placed successfully', 'success');
      return orderId;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Checkout failed', 'error');
      return null;
    }
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    showToast(`Order #${orderId} status updated to ${status}`);
  };

  // Prescription operations
  const uploadPrescription = async (data: { fileName: string; fileUrl: string; file?: File; doctorName?: string; patientName?: string; medicines?: string[] }): Promise<Prescription> => {
    if (isAuthenticated && data.file) {
      try {
        const remote = await api.uploadPrescription(data.file, { doctorName: data.doctorName || '', patientName: data.patientName || '' });
        const remotePrescription: Prescription = {
          id: remote._id, fileName: remote.fileName || data.fileName, fileUrl: remote.fileUrl || data.fileUrl,
          uploadedAt: 'Today', doctorName: data.doctorName || '', doctorRegNo: '', patientName: data.patientName || user.name,
          patientAge: user.age || 0, status: remote.status === 'Approved' ? 'Approved' : 'Under Review',
          medicinesDetected: data.medicines || [], expiryDate: '', hospitalName: ''
        };
        setPrescriptions(prev => [remotePrescription, ...prev]);
        showToast(`Prescription ${data.fileName} uploaded successfully.`);
        return remotePrescription;
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Prescription upload failed', 'error');
      }
    }
    showToast('Select a prescription file and sign in before uploading.', 'error');
    navigateTo('auth');
    throw new Error('Prescription upload requires an authenticated file upload');
  };

  const updatePrescriptionStatus = (id: string, status: Prescription['status'], remarks?: string) => {
    setPrescriptions(prev => prev.map(rx => rx.id === id ? { ...rx, status, remarks: remarks || rx.remarks } : rx));
    showToast(`Prescription #${id} updated to ${status}`);
  };

  const updateUserProfile = (updates: Partial<User>) => {
    const payload: Record<string, unknown> = {};
    if (updates.name !== undefined) payload.fullName = updates.name;
    if (updates.age !== undefined) payload.age = updates.age;
    if (updates.gender !== undefined) payload.gender = updates.gender;
    if (updates.bloodGroup !== undefined) payload.bloodGroup = updates.bloodGroup;
    void api.updateProfile(payload).then(({ user: remoteUser }) => {
      setUser(toFrontendUser(remoteUser));
      showToast('Profile updated successfully!');
    }).catch((error) => showToast(error instanceof Error ? error.message : 'Unable to update profile', 'error'));
  };

  // Address
  const addAddress = async (addr: Omit<Address, 'id'>) => {
    if (isAuthenticated) {
      try {
        const saved = await api.createAddress({
        label: addr.tag === 'Office' ? 'WORK' : addr.tag === 'Other' ? 'OTHER' : 'HOME',
        recipientName: addr.name,
        phone: addr.phone,
        alternatePhone: addr.alternatePhone,
        line1: addr.flatNo,
        line2: addr.street,
        landmark: addr.landmark,
        city: addr.city,
        state: addr.state,
        pincode: addr.pincode,
        isDefault: addr.isDefault,
        location: addr.location,
        });
        const newAddr: Address = {
          ...addr,
          id: saved._id,
        };
        setAddresses(prev => [newAddr, ...prev]);
        setSelectedAddress(newAddr);
        showToast('New delivery address saved');
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Address could not be saved', 'error');
      }
      return;
    }
    const localAddr: Address = { ...addr, id: `local-${Date.now()}` };
    setAddresses(prev => [localAddr, ...prev]);
    setSelectedAddress(localAddr);
    showToast('New delivery address saved');
  };

  return (
    <AppContext.Provider
      value={{
        products,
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
        checkout,
        updateOrderStatus,
        prescriptions,
        uploadPrescription,
        updatePrescriptionStatus,
        user,
        isAuthenticated,
        authLoading,
        login,
        loginWithOtp,
        verifyRegistrationPhone,
        requestLoginOtp,
        register,
        logout,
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
