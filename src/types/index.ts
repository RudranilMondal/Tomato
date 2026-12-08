export type AppMode = 'customer' | 'partner' | 'rider' | 'admin' | 'quad_view';

export type DietaryType = 'veg' | 'non_veg' | 'egg';

export interface Cuisine {
  id: string;
  name: string;
  iconUrl: string;
  isPopular?: boolean;
}

export interface MenuItemAddon {
  id: string;
  name: string;
  price: number;
}

export interface MenuItemVariant {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  dietary: DietaryType;
  imageUrl: string;
  isBestseller?: boolean;
  isInStock: boolean;
  variants?: MenuItemVariant[];
  addons?: MenuItemAddon[];
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  sortOrder: number;
  items: MenuItem[];
}

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  coverImage: string;
  rating: number;
  ratingCount: number;
  prepTimeMinutes: number;
  costForTwo: number;
  isPureVeg: boolean;
  isOpen: boolean;
  address: string;
  phone?: string;
  distanceKm: number;
  cuisines: string[];
  offerText?: string;
  categories: MenuCategory[];
  commissionRate?: number;
  status?: 'active' | 'pending' | 'suspended';
}

export interface CartItem {
  id: string; // unique item id + customisation hash
  menuItem: MenuItem;
  quantity: number;
  selectedVariant?: MenuItemVariant;
  selectedAddons?: MenuItemAddon[];
  specialInstruction?: string;
  itemTotal: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  discountPercentage: number;
  maxDiscount: number;
  minOrderValue: number;
}

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'rider_assigned'
  | 'picked_up'
  | 'out_for_delivery'
  | 'delivered'
  | 'rejected'
  | 'cancelled'
  | 'refunded';

export type RiderDeliveryStep =
  | 'heading_to_restaurant'
  | 'at_restaurant'
  | 'pickup_otp'
  | 'out_for_delivery'
  | 'at_customer'
  | 'delivered';

export interface CompletedTrip {
  id: string;
  orderNumber: string;
  restaurantName: string;
  restaurantArea: string;
  customerName: string;
  customerArea: string;
  distanceKm: number;
  durationMins: number;
  deliveryFee: number;
  customerTip: number;
  surgeBonus: number;
  totalPayout: number;
  completedAt: string;
  status: 'Completed';
}

export interface RiderInfo {
  id: string;
  name: string;
  phone: string;
  photoUrl: string;
  rating: number;
  vehicleNumber: string;
  lat: number;
  lng: number;
}

export type VegFilterType = 'all' | 'veg' | 'non_veg';

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  restaurant: Restaurant;
  items: CartItem[];
  status: OrderStatus;
  itemTotal: number;
  deliveryFee: number;
  platformFee: number;
  taxAmount: number;
  discountAmount: number;
  tipAmount: number;
  customTip?: number;
  totalAmount: number;
  restaurantCommission?: number;
  deliveryDistanceKm?: number;
  riderRatePerKm?: number;
  riderPayout?: number;
  appliedCoupon?: Coupon;
  paymentMethod: 'upi' | 'card' | 'cod';
  paymentStatus?: 'pending' | 'captured' | 'failed' | 'refunded';
  deliveryAddress: {
    label: string;
    addressLine: string;
    landmark?: string;
  };
  deliveryInstructions?: string;
  specialCookingInstructions?: string;
  rider?: RiderInfo;
  pickupOtp: string;
  deliveryOtp: string;
  estimatedDeliveryTime: string;
  estimatedPrepMinutes?: number;
  rejectionReason?: string;
  cancellationReason?: string;
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  line: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatarUrl: string;
  addresses: Address[];
}

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  title: string;
  date: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'offer' | 'order' | 'system';
}

export interface OrderReview {
  orderId: string;
  restaurantRating: number;
  riderRating: number;
  tags: string[];
  comment: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'rider' | 'support';
  text: string;
  time: string;
}

export type RiderOnboardingStatus =
  | 'not_started'
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'action_required';

export interface RiderKycDocuments {
  aadhaarFront: string | null;
  aadhaarBack: string | null;
  panFront: string | null;
  panBack: string | null;
  drivingLicenseFront: string | null;
  drivingLicenseBack: string | null;
  vehicleRc?: string | null;
  bankProof?: string | null;
  qualificationProof?: string | null;
}

export interface RiderEducationDetails {
  highestQualification: string;
  qualificationName?: string;
  institutionName?: string;
  completionYear?: string;
  additionalQualification?: string;
  proofDocumentUrl?: string | null;
  proofFileName?: string | null;
  proofFileType?: string | null;
  proofFileSize?: number | null;
  verificationStatus?: 'pending' | 'verified' | 'rejected';
  rejectionReason?: string;
  qualificationStatus?: 'pending' | 'verified' | 'rejected';
  qualificationRejectionReason?: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

export interface RiderBankDetails {
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
}

export type RiderVehicleType =
  | 'Bicycle'
  | 'Motorcycle'
  | 'Scooter'
  | 'Electric Vehicle'
  | 'Bike';

export interface RiderOnboardingApplication {
  id: string;
  applicationRef?: string;
  userId?: string;
  isDemo?: boolean;
  fullName: string;
  profilePhoto: string;
  phone: string;
  email?: string;
  city?: string;
  district?: string;
  state?: string;
  pincode?: string;
  vehicleType?: RiderVehicleType;
  vehicleNumber?: string;
  vehicleModel?: string;
  drivingLicenseNumber?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  residentialAddress: string;
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  documents: RiderKycDocuments;
  documentStatuses?: Partial<Record<keyof RiderKycDocuments, 'pending' | 'verified' | 'rejected'>>;
  education?: RiderEducationDetails;
  bankDetails: RiderBankDetails;
  status: RiderOnboardingStatus;
  tier?: RiderTier;
  totalWorkingHours?: number;
  completedOrdersCount?: number;
  submittedAt: string;
  registrationFeePaid?: boolean;
  registrationPaymentId?: string;
  registrationPaidAt?: string;
  starterKitStatus?: 'not_allocated' | 'allocated' | 'ready_for_dispatch' | 'dispatched' | 'handed_over' | 'pending' | 'delivered';
  starterKitTshirtSize?: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  starterKitDispatchedAt?: string;
  starterKitTrackingNumber?: string;
  rejectionReason?: string;
  resubmissionNote?: string;
  timeline?: { action: string; timestamp: string; note?: string; by?: string }[];
}

export interface RestaurantPartnerApplication {
  id: string;
  applicationRef?: string;
  userId?: string;
  isDemo?: boolean;
  status: 'draft' | 'submitted' | 'under_review' | 'in_review' | 'verified' | 'approved' | 'rejected' | 'action_required';
  restaurantName: string;
  restaurantType: string;
  cuisines?: string[];
  cuisineTypes?: string[];
  description?: string;
  phone: string;
  email?: string;
  ownerName?: string;
  managerName?: string;
  managerPhone?: string;
  address?: string;
  addressLine1?: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state?: string;
  pincode?: string;
  postalCode?: string;
  openingTime?: string;
  closingTime?: string;
  operatingDays?: string[];
  estimatedCostForTwo?: number;
  pureVeg?: boolean;
  legalEntityName?: string;
  legalBusinessName?: string;
  businessType?: string;
  panNumber?: string;
  panNumberMasked?: string;
  hasGst?: boolean;
  gstRegistered?: boolean;
  gstin?: string;
  fssaiNumber?: string;
  fssaiLicenseNumber?: string;
  fssaiExpiryDate?: string;
  bankName?: string;
  bankAccountHolder?: string;
  bankAccountNumberMasked?: string;
  bankIfscCode?: string;
  bankAccountType?: string;
  bankDetails?: {
    accountHolderName?: string;
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    accountType?: string;
  };
  payoutFrequency?: string;
  payoutEmail?: string;
  documents?: {
    fssaiDoc?: string;
    fssaiDocName?: string;
    panDoc?: string;
    panDocName?: string;
    gstDoc?: string;
    gstDocName?: string;
    chequeDoc?: string;
    chequeDocName?: string;
    aadhaarFront?: string;
    aadhaarFrontName?: string;
    aadhaarBack?: string;
    aadhaarBackName?: string;
    personalPanFront?: string;
    personalPanFrontName?: string;
    personalPanBack?: string;
    personalPanBackName?: string;
  };
  documentStatuses?: {
    fssaiDoc?: 'pending' | 'verified' | 'rejected';
    panDoc?: 'pending' | 'verified' | 'rejected';
    gstDoc?: 'pending' | 'verified' | 'rejected';
    chequeDoc?: 'pending' | 'verified' | 'rejected';
    aadhaarFront?: 'pending' | 'verified' | 'rejected';
    aadhaarBack?: 'pending' | 'verified' | 'rejected';
    personalPanFront?: 'pending' | 'verified' | 'rejected';
    personalPanBack?: 'pending' | 'verified' | 'rejected';
  };
  logoUrl?: string;
  coverImageUrl?: string;
  rejectionReason?: string;
  reviewerNotes?: string;
  submittedAt?: string;
  registrationFeePaid?: boolean;
  registrationPaymentId?: string;
  registrationPaidAt?: string;
  starterKitStatus?: 'not_allocated' | 'allocated' | 'ready_for_dispatch' | 'dispatched' | 'handed_over' | 'pending' | 'delivered';
  starterKitTshirtSize?: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  starterKitDispatchedAt?: string;
  starterKitTrackingNumber?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ==========================================
// RIDER TIER & VERIFICATION SYSTEM TYPES
// ==========================================

export type RiderTier = 'bronze' | 'silver' | 'gold';

export interface TierConfiguration {
  tier: RiderTier;
  minRating: number;
  minWorkingHours: number;
  minCompletedOrders: number;
  basePayout: number;
  basePay?: number;
  perKmRate: number;
  surgeBonus: number;
  tierIncentive: number;
  tierIncentiveBonus?: number;
  orderMultiplier: number;
  payoutMultiplier?: number;
  selfieIntervalMinutes: number;
  selfieFrequencyHours?: number;
  selfieWindowMinutes?: number;
  priorityOrderDispatch?: boolean;
  description?: string;
}

export interface RiderSelfieVerification {
  id: string;
  riderId: string;
  riderName?: string;
  orderId?: string;
  tier: RiderTier;
  verificationType: 'random_duty' | 'duty_start' | 'duty_end' | 'order_linked';
  triggerReason?: string;
  storageBucket?: string;
  storagePath?: string;
  selfieUrl?: string;
  status: 'verified' | 'flagged' | 'missed' | 'rejected';
  promptedAt?: string;
  triggeredAt?: string;
  capturedAt?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  reviewerNotes?: string;
  submittedAt?: string;
  missedAt?: string;
  notes?: string;
}

export interface RestaurantPartnerSession {
  user: {
    id: string;
    email?: string;
    phone?: string;
    fullName?: string;
  };
  status: 'approved' | 'pending' | 'action_required' | 'rejected' | 'suspended' | 'not_registered';
  restaurant?: Restaurant;
  restaurants?: Restaurant[];
  application?: RestaurantPartnerApplication;
}

// ==========================================
// PLATFORM FINANCIAL MANAGEMENT TYPES
// ==========================================

export interface PlatformFinancialMetrics {
  totalCustomerPlatformFees: number; // ₹9 per completed order
  totalRestaurantCommissions: number; // ₹10 per completed order
  totalPartnerRegistrationFees: number; // ₹499 per registered partner
  totalRiderRegistrationFees: number; // ₹499 per registered rider
  totalGrossRevenue: number;
  totalRiderPayouts: number; // ₹12/km
  totalRiderTipsPayable: number;
  totalNetRevenue: number;
  completedOrdersCount: number;
  totalDistanceKmCovered: number;
  allocatedStarterKits: number;
}

// ==========================================
// RIDER SUPPORT TICKET SYSTEM TYPES
// ==========================================

export type RiderTicketCategory =
  | 'payout_dispute'
  | 'order_issue'
  | 'customer_issue'
  | 'kyc_documents'
  | 'vehicle_sos'
  | 'app_bug'
  | 'other';

export type RiderTicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type RiderTicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface RiderTicketMessage {
  id: string;
  sender: 'rider' | 'admin';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface RiderSupportTicket {
  id: string;
  riderId: string;
  riderName: string;
  riderPhone: string;
  category: RiderTicketCategory;
  priority: RiderTicketPriority;
  status: RiderTicketStatus;
  subject: string;
  description: string;
  orderId?: string;
  createdAt: string;
  updatedAt: string;
  adminNotes?: string;
  messages: RiderTicketMessage[];
}

// ==========================================
// RIDER GEAR STORE TYPES
// ==========================================

export type RiderGearCategory = 'bag' | 'tshirt' | 'windcheater' | 'raincoat' | 'accessory';
export type RiderGearOrderStatus = 'pending' | 'approved' | 'packed' | 'dispatched' | 'delivered' | 'cancelled';

export interface RiderGearProduct {
  id: string;
  name: string;
  category: RiderGearCategory;
  description: string;
  price: number;
  sizes?: string[];
  emoji: string;
  inStock: boolean;
  stockCount: number;
}

export interface RiderGearOrderItem {
  productId: string;
  name: string;
  size?: string;
  quantity: number;
  unitPrice: number;
}

export interface RiderGearOrder {
  id: string;
  riderId: string;
  riderName: string;
  riderPhone: string;
  deliveryAddress: string;
  items: RiderGearOrderItem[];
  totalAmount: number;
  paymentMethod: 'cod' | 'deduct_from_payout';
  status: RiderGearOrderStatus;
  createdAt: string;
  updatedAt: string;
  trackingNote?: string;
}

// ==========================================
// ZONAL OPERATIONS & GEOFENCING TYPES
// ==========================================

export type ZoneOperationMode = 'active' | 'stopped' | 'exclusive_only';

export interface OperationalZone {
  id: string;
  name: string;
  city: string;
  lat: number;
  lng: number;
  radiusKm: number;
  mode: ZoneOperationMode;
  reason?: string;
  updatedAt: string;
}




