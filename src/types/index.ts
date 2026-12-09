export type DrugSchedule = 'H' | 'H1' | 'X' | 'OTC';

export interface ProductVariant {
  id: string;
  name: string;
  packSize: string;
  tabletsCount: number;
  mrp: number;
  price: number;
  discountPercent: number;
  sku: string;
  inStock: boolean;
  parentVariantId?: string | null;
  variantGroups?: Array<{ name: string; value: string }>;
  attributes?: Record<string, string>;
  properties?: Record<string, string>;
  images?: string[];
  availableQuantity?: number;
  productDetails?: {
    name?: string; shortDescription?: string; description?: string; manufacturer?: string; composition?: string;
    dosageForm?: string; strength?: string; ingredients?: string[]; usageInformation?: string;
    sideEffectsInformation?: string; warnings?: string[]; tags?: string[]; specifications?: Record<string, string>;
    requiresPrescription?: boolean; scheduleClass?: string; storageInstructions?: string; productType?: string;
    unit?: string; taxRatePercent?: number;
    categoryId?: { name?: string; slug?: string } | string; brandId?: { name?: string; slug?: string } | string;
  };
}

export interface GenericSubstitute {
  id: string;
  name: string;
  manufacturer: string;
  price: number;
  mrp: number;
  savePercent: number;
  saltFormula: string;
  packSize: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  manufacturer: string;
  category: string;
  subcategory: string;
  description: string;
  saltComposition: string;
  dosageForm: 'Tablets' | 'Capsules' | 'Syrups' | 'Inhalers' | 'Injections' | 'Drops' | 'Powder' | 'Gel' | 'Device';
  packSize: string;
  mrp: number;
  price: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  stockCount: number;
  inStock: boolean;
  isRxRequired: boolean;
  scheduleType: DrugSchedule;
  images: string[];
  primaryImage: string;
  tags?: string[];
  coldChain?: {
    required: boolean;
    tempRange: string;
  };
  variants?: ProductVariant[];
  substitutes?: GenericSubstitute[];
  indications?: string[];
  mechanism?: string;
  dosageInstructions?: string;
  sideEffects?: string[];
  safetyWarnings?: string[];
  storageAdvice?: string;
  batchNumber?: string;
  expiryDate?: string;
  isFlashDeal?: boolean;
  flashDiscountPercent?: number;
  flashClaimedPercent?: number;
  isBestSeller?: boolean;
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  serverItemId?: string;
  selectedVariant?: ProductVariant;
  autoRefill?: boolean;
  refillIntervalDays?: number;
}

export interface WishlistItem {
  product: Product;
  addedAt: string;
  priceDropAlert?: boolean;
  oldPrice?: number;
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  alternatePhone?: string;
  tag: 'Home' | 'Office' | 'Parents' | 'Other';
  flatNo: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  isHyperlocalEligible?: boolean;
  location?: { latitude: number; longitude: number; accuracy?: number };
}

export interface Prescription {
  id: string;
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
  doctorName: string;
  doctorRegNo: string;
  patientName: string;
  patientAge: number;
  status: 'Approved' | 'Under Review' | 'Rejected' | 'Clarification Required';
  medicinesDetected: string[];
  remarks?: string;
  expiryDate: string;
  hospitalName?: string;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  totalMrp: number;
  totalDiscount: number;
  deliveryFee: number;
  couponDiscount: number;
  carePointsDiscount: number;
  totalPayable: number;
  status: 'Placed' | 'Audited' | 'Cold-Chain Pack' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  estimatedDelivery: string;
  deliverySlot: string;
  deliveryAddress: Address;
  paymentMethod: 'UPI' | 'Card' | 'Wallet' | 'NetBanking' | 'COD';
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  paymentTxnId: string;
  deliveryOtp: string;
  pharmacistName: string;
  pharmacistLic: string;
  courierName?: string;
  courierPhone?: string;
  courierVehicle?: string;
  coldChainMonitored: boolean;
  temperatureTelemetry?: {
    currentTemp: number;
    targetRange: string;
    status: 'Optimal' | 'Alert' | 'Normal';
    sensorId: string;
  };
  rxDocumentId?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin' | 'pharmacist';
  abhaId?: string;
  bloodGroup?: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  carePoints: number;
  memberTier: string;
  allergies: string[];
  chronicConditions: string[];
  avatar: string;
}

export interface Doctor {
  id: string;
  name: string;
  qualification: string;
  specialization: string;
  hospital: string;
  nmcRegNo: string;
  experienceYears: number;
  rating: number;
  reviewsCount: number;
  fee: number;
  avatar: string;
  availableNext: string;
  languages: string[];
  bio: string;
}

export interface Coupon {
  code: string;
  discountAmount?: number;
  discountPercent?: number;
  minOrder: number;
  description: string;
  isActive: boolean;
}

export interface HealthConcern {
  id: string;
  name: string;
  slug: string;
  itemCount: number;
  icon: string;
  category: 'chronic' | 'acute' | 'wellness' | 'women' | 'men' | 'senior' | 'mental';
  description: string;
  topMedicines: string[];
  accentColor?: string;
}
