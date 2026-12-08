import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  AppMode,
  Restaurant,
  MenuItem,
  CartItem,
  Coupon,
  Order,
  OrderStatus,
  UserProfile,
  Address,
  MenuItemVariant,
  MenuItemAddon,
  WalletTransaction,
  NotificationItem,
  OrderReview,
  ChatMessage,
  RiderOnboardingStatus,
  RiderOnboardingApplication,
  RiderKycDocuments,
  RiderVehicleType,
  RiderBankDetails,
  RiderDeliveryStep,
  CompletedTrip,
  RestaurantPartnerApplication,
  RiderTier,
  TierConfiguration,
  RiderSelfieVerification,
  RestaurantPartnerSession,
  VegFilterType,
  RiderTicketCategory,
  RiderTicketPriority,
  RiderTicketStatus,
  RiderTicketMessage,
  RiderSupportTicket,
  RiderGearProduct,
  RiderGearOrder,
  RiderGearOrderItem,
  RiderGearOrderStatus,
  OperationalZone,
  ZoneOperationMode
} from '../types';
import { PRICING_CONFIG } from '../config/pricing';
import { COUPONS, GUEST_USER, INITIAL_PARTNER_ORDERS, INITIAL_RIDER_TRIPS } from '../data/mockData';
import { supabase, getRestaurants } from '../lib/supabase';
import { Session, User } from '@supabase/supabase-js';
import { generateAiSupportResponse } from '../lib/aiSupportEngine';
import { AppLanguage, translatePhrase } from '../lib/i18n';
import { applyDomTranslations, startDomTranslationObserver } from '../lib/autoTranslator';
import { DemoRiderUser, DEMO_OTP_CODE } from '../lib/demoAuth';
import { DEFAULT_TIER_CONFIGURATIONS, calculateRiderTier, calculateTierPayout } from '../lib/tierSystem';
import { auth as firebaseAuth } from '../lib/firebase';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';

export type CustomerScreen =
  | 'splash'
  | 'onboarding'
  | 'auth'
  | 'location'
  | 'home'
  | 'search'
  | 'restaurant'
  | 'cart'
  | 'payment'
  | 'order_success'
  | 'order_tracking'
  | 'orders_history'
  | 'profile';

interface TomatttoContextType {
  // App Shell
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (text: string) => string;
  isPhoneFrame: boolean;
  setIsPhoneFrame: (val: boolean) => void;

  // Customer State
  customerScreen: CustomerScreen;
  setCustomerScreen: (screen: CustomerScreen) => void;
  restaurants: Restaurant[];
  isRestaurantsLoading: boolean;
  restaurantsError: string | null;
  refreshRestaurants: () => Promise<void>;
  selectedRestaurant: Restaurant | null;
  setSelectedRestaurant: (r: Restaurant | null) => void;
  customizingItem: MenuItem | null;
  setCustomizingItem: (item: MenuItem | null) => void;
  cart: CartItem[];
  addToCart: (
    item: MenuItem,
    variant?: MenuItemVariant,
    addons?: MenuItemAddon[],
    instruction?: string
  ) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  cartTotal: number;
  itemCount: number;
  appliedCoupon: Coupon | null;
  couponErrorMessage: string | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  currentOrder: Order | null;
  setCurrentOrder: (order: Order | null) => void;
  allOrders: Order[];
  // Auth
  isLoggedIn: boolean;
  loginUser: (details?: { name?: string; phone?: string; email?: string; address?: string; avatarUrl?: string }) => void;
  logoutUser: () => void;
  user: UserProfile;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  // Supabase Auth & Shared Session
  supabaseSession: Session | null;
  supabaseUser: User | null;
  demoRiderUser: DemoRiderUser | null;
  setDemoRiderUser: (user: DemoRiderUser | null) => void;
  activeRiderApplicant: { id: string; phone: string; fullName?: string; isDemo?: boolean } | null;
  isSupabaseLoading: boolean;
  signOutSupabase: () => Promise<void>;
  initializeRiderProfile: (userId: string, phone: string, fullName?: string) => Promise<boolean>;
  selectedAddress: string;
  setSelectedAddress: (addr: string) => void;
  userAddresses: UserProfile['addresses'];
  addAddress: (label: 'Home' | 'Work' | 'Other', line: string) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  // Favorites
  favorites: string[];
  toggleFavorite: (restaurantId: string) => void;
  isFavorite: (restaurantId: string) => boolean;

  // Wallet & Credits
  walletBalance: number;
  walletTransactions: WalletTransaction[];
  topUpWallet: (amount: number) => void;
  creditRefund: (amount: number, reason: string) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Reviews
  reviews: OrderReview[];
  submitOrderReview: (
    orderId: string,
    restaurantRating: number,
    riderRating: number,
    tags: string[],
    comment: string
  ) => void;
  getOrderReview: (orderId: string) => OrderReview | undefined;

  // Chat
  riderMessages: ChatMessage[];
  sendRiderMessage: (text: string) => void;
  supportMessages: ChatMessage[];
  sendSupportMessage: (text: string) => void;

  // Search & Filters
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCuisine: string | null;
  setSelectedCuisine: (c: string | null) => void;
  vegOnlyFilter: boolean;
  setVegOnlyFilter: (v: boolean) => void;
  dietaryFilter: VegFilterType;
  setDietaryFilter: (f: VegFilterType) => void;

  // Tip & Pricing
  selectedTip: number;
  setSelectedTip: (tip: number) => void;

  // Order Placement & Lifecycle
  isPlacingOrder: boolean;
  orderError: string | null;
  placeOrder: (paymentMethod: 'upi' | 'card' | 'cod', tipAmount?: number) => Promise<boolean>;

  // Partner State & Authentication
  partnerSession: RestaurantPartnerSession | null;
  selectedPartnerRestaurant: Restaurant | null;
  partnerRestaurants: Restaurant[];
  loginPartner: (session: RestaurantPartnerSession) => void;
  logoutPartner: () => void;
  switchPartnerRestaurant: (restaurantId: string) => void;
  incomingOrder: Order | null;
  partnerOrders: Order[];
  partnerAcceptOrder: (orderId: string, prepMins?: number) => { success: boolean; error?: string };
  partnerStartPreparing: (orderId: string) => { success: boolean; error?: string };
  partnerMarkReady: (orderId: string) => { success: boolean; error?: string };
  partnerRejectOrder: (orderId: string, reason?: string) => { success: boolean; error?: string };
  partnerCancelOrder: (orderId: string, reason?: string) => { success: boolean; error?: string };
  menuStockMap: Record<string, boolean>;
  toggleItemStock: (itemId: string) => void;
  addMenuItem: (
    restaurantId: string,
    categoryId: string,
    item: Omit<MenuItem, 'id' | 'restaurantId' | 'categoryId'>
  ) => void;
  updateMenuItem: (
    restaurantId: string,
    categoryId: string,
    itemId: string,
    updates: Partial<MenuItem>
  ) => void;

  // Admin CMS & Partner Operations
  coupons: Coupon[];
  addCoupon: (coupon: Coupon) => void;
  updateRestaurantCommission: (restaurantId: string, newRate: number) => void;
  toggleRestaurantStatus: (restaurantId: string) => void;
  updateRestaurantDetails: (restaurantId: string, updates: Partial<Restaurant>) => void;
  deleteMenuItem: (restaurantId: string, categoryId: string, itemId: string) => void;

  // Rider State & Tier System
  isRiderOnline: boolean;
  setIsRiderOnline: (val: boolean) => void;
  riderTier: RiderTier;
  riderWorkingHours: number;
  riderCompletedOrdersCount: number;
  tierConfigurations: Record<RiderTier, TierConfiguration>;
  updateTierConfig: (tier: RiderTier, config: Partial<TierConfiguration>) => void;
  recalculateRiderTier: () => RiderTier;
  calculateOrderPayoutForTier: (distanceKm: number, isSurge: boolean, tip: number, tier?: RiderTier) => any;
  activeSelfiePrompt: { id: string; triggerReason: 'duty_start' | 'duty_end' | 'periodic' | 'random' | 'order_assignment'; orderId?: string; expiresAt: string } | null;
  selfieVerifications: RiderSelfieVerification[];
  promptSelfieVerification: (triggerReason: 'duty_start' | 'duty_end' | 'periodic' | 'random' | 'order_assignment', orderId?: string) => void;
  submitSelfieVerification: (selfieUrl: string, orderId?: string, notes?: string) => Promise<{ success: boolean; error?: string }>;
  dismissSelfieVerification: () => void;
  riderDeliveryRequest: Order | null;
  activeRiderOrder: Order | null;
  availableRiderOrders: Order[];
  riderStep: RiderDeliveryStep;
  setRiderStep: (step: RiderDeliveryStep) => void;
  riderAcceptDelivery: (orderId?: string) => { success: boolean; error?: string };
  riderRejectDelivery: (orderId?: string) => { success: boolean; error?: string };
  riderArriveAtRestaurant: () => { success: boolean; error?: string };
  riderVerifyPickup: (otp?: string) => { success: boolean; error?: string };
  riderArriveAtCustomer: () => { success: boolean; error?: string };
  riderCompleteDelivery: (otp: string) => { success: boolean; error?: string };
  riderEarningsToday: number;
  riderTripsToday: number;
  completedRiderTrips: CompletedTrip[];

  // Rider Onboarding & KYC
  riderOnboardingStatus: RiderOnboardingStatus;
  setRiderOnboardingStatus: (status: RiderOnboardingStatus) => void;
  persistedRiderApp: any | null;
  fetchUserRiderApplication: (userId?: string) => Promise<any>;
  allRiderApplications: RiderOnboardingApplication[];
  submitRiderOnboarding: (
    app: Omit<RiderOnboardingApplication, 'id' | 'status' | 'submittedAt'> & { id?: string },
    files?: any
  ) => Promise<{ success: boolean; error?: string }>;
  approveRiderKyc: (appId: string) => { success: boolean; error?: string };
  rejectRiderKyc: (appId: string, reason: string) => void;
  requestResubmissionRiderKyc: (appId: string, reason: string) => void;
  verifyRiderDocument: (appId: string, docKey: keyof RiderKycDocuments, status: 'verified' | 'rejected', reason?: string) => Promise<{ success: boolean; error?: string }>;
  loginDemoRider: () => void;
  resetRiderOnboarding: () => void;
  saveRiderProfileDetails: (updates: {
    fullName?: string;
    phone?: string;
    email?: string;
    bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-' | '';
    city?: string;
    state?: string;
    residentialAddress?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    vehicleType?: RiderVehicleType;
    vehicleModel?: string;
    vehicleNumber?: string;
    approveOnboarding?: boolean;
  }) => void;
  verifyRiderQualification: (appId: string, status: 'verified' | 'rejected', reason?: string) => Promise<{ success: boolean; error?: string }>;

  // Rider Support Ticket System
  riderTickets: RiderSupportTicket[];
  createRiderTicket: (input: {
    riderId?: string;
    riderName: string;
    riderPhone: string;
    category: RiderTicketCategory;
    priority: RiderTicketPriority;
    subject: string;
    description: string;
    orderId?: string;
  }) => RiderSupportTicket;
  replyToRiderTicket: (
    ticketId: string,
    sender: 'rider' | 'admin',
    senderName: string,
    text: string
  ) => void;
  updateRiderTicketStatus: (
    ticketId: string,
    status: RiderTicketStatus,
    adminNotes?: string
  ) => void;
  refreshRiderTickets: () => Promise<void>;

  // Rider Gear Store (Bags, T-Shirts, Windcheaters, Raincoats)
  riderGearCatalog: RiderGearProduct[];
  riderGearOrders: RiderGearOrder[];
  placeRiderGearOrder: (input: {
    riderId?: string;
    riderName: string;
    riderPhone: string;
    deliveryAddress: string;
    items: RiderGearOrderItem[];
    paymentMethod: 'cod' | 'deduct_from_payout';
  }) => RiderGearOrder;
  updateRiderGearOrderStatus: (
    orderId: string,
    status: RiderGearOrderStatus,
    trackingNote?: string
  ) => void;
  updateRiderGearProduct: (productId: string, updates: Partial<RiderGearProduct>) => void;
  addRiderGearProduct: (product: Omit<RiderGearProduct, 'id'>) => void;

  // Zonal Operations & Geofencing Config (Super Admin)
  operationalZones: OperationalZone[];
  exclusiveZoneMode: boolean;
  setExclusiveZoneMode: (enabled: boolean) => void;
  addOperationalZone: (zone: Omit<OperationalZone, 'id' | 'updatedAt'>) => OperationalZone;
  updateOperationalZone: (zoneId: string, updates: Partial<OperationalZone>) => void;
  deleteOperationalZone: (zoneId: string) => void;
  checkZoneServiceability: (coords?: { lat: number; lng: number } | null, locationText?: string) => { allowed: boolean; reason?: string; matchedZone?: OperationalZone };

  // Super Admin Coupon & Order Controls
  deleteCoupon: (couponId: string) => void;
  updateOrderStatusAdmin: (orderId: string, status: OrderStatus) => void;

  // Restaurant Partner Applications & KYC Review
  allRestaurantApplications: RestaurantPartnerApplication[];
  isAppsLoading: boolean;
  appsError: string | null;
  fetchAdminRestaurantApplications: () => Promise<RestaurantPartnerApplication[]>;
  submitRestaurantApplication: (
    data: any,
    files?: {
      panDocFile?: File;
      fssaiDocFile?: File;
      gstDocFile?: File;
      chequeDocFile?: File;
      aadhaarFrontFile?: File;
      aadhaarBackFile?: File;
      personalPanFrontFile?: File;
      personalPanBackFile?: File;
    }
  ) => Promise<{ success: boolean; applicationRef?: string; error?: string }>;
  approveRestaurantApplication: (appId: string) => Promise<{ success: boolean; error?: string }>;
  rejectRestaurantApplication: (appId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  requestResubmissionRestaurantApplication: (appId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  verifyRestaurantDocument: (
    appId: string,
    docKey: 'fssaiDoc' | 'panDoc' | 'gstDoc' | 'chequeDoc' | 'aadhaarFront' | 'aadhaarBack' | 'personalPanFront' | 'personalPanBack',
    status: 'verified' | 'rejected',
    reason?: string
  ) => Promise<{ success: boolean; error?: string }>;
  refreshAllApplications: () => Promise<void>;

  // Simulation Helpers
  triggerSimulatedCustomerOrder: () => void;
  triggerSimulatedDeliveryRequest: () => void;

  // Guided Demo Walkthrough
  demoStep: number;
  isDemoActive: boolean;
  startDemo: () => void;
  nextDemoStep: () => void;
  prevDemoStep: () => void;
  stopDemo: () => void;
}

const TomatttoContext = createContext<TomatttoContextType | undefined>(undefined);

export const TomatttoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Shell
  const [appMode, setAppMode] = useState<AppMode>('customer');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isPhoneFrame, setIsPhoneFrame] = useState<boolean>(true);

  // Customer
  const [customerScreen, setCustomerScreen] = useState<CustomerScreen>('home');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isRestaurantsLoading, setIsRestaurantsLoading] = useState<boolean>(true);
  const [restaurantsError, setRestaurantsError] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    try {
      const saved = localStorage.getItem('g1bites_coupons');
      if (saved !== null) return JSON.parse(saved);
    } catch {}
    return COUPONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('g1bites_coupons', JSON.stringify(coupons));
    } catch {}
  }, [coupons]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponErrorMessage, setCouponErrorMessage] = useState<string | null>(null);
  const [usedCoupons, setUsedCoupons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_used_coupons');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('tomattto_used_coupons', JSON.stringify(usedCoupons));
    } catch {}
  }, [usedCoupons]);
  const [isPlacingOrder, setIsPlacingOrder] = useState<boolean>(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  const refreshRestaurants = async () => {
    setIsRestaurantsLoading(true);
    setRestaurantsError(null);
    try {
      const data = await getRestaurants();
      setRestaurants(data);
    } catch (err: any) {
      console.error('Error fetching restaurants:', err);
      setRestaurantsError(err?.message || 'Failed to load restaurants.');
    } finally {
      setIsRestaurantsLoading(false);
    }
  };

  useEffect(() => {
    refreshRestaurants();
  }, []);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tomattto_customer_logged_in') === 'true';
    } catch {
      return false;
    }
  });
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const isLogged = localStorage.getItem('tomattto_customer_logged_in') === 'true';
      if (isLogged) {
        const saved = localStorage.getItem('tomattto_customer_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object' && parsed.id) {
            return parsed;
          }
        }
      }
    } catch {}
    return GUEST_USER;
  });
  const [userAddresses, setUserAddresses] = useState<Address[]>(() => {
    try {
      const isLogged = localStorage.getItem('tomattto_customer_logged_in') === 'true';
      if (isLogged) {
        const saved = localStorage.getItem('tomattto_user_addresses');
        if (saved) return JSON.parse(saved);
        const savedUser = localStorage.getItem('tomattto_customer_user');
        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          if (parsed?.addresses?.length) return parsed.addresses;
        }
      }
    } catch {}
    return [];
  });
  const [selectedAddress, setSelectedAddressState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('tomattto_selected_address');
      if (saved) return saved;
    } catch {}
    return '';
  });

  const setSelectedAddress = (addr: string) => {
    setSelectedAddressState(addr);
    try {
      localStorage.setItem('tomattto_selected_address', addr);
    } catch {}
  };

  // Firebase Auth Synchronization (for Google OAuth & persistent login)
  useEffect(() => {
    if (!firebaseAuth) return;

    let isMounted = true;
    const unsubscribe = onAuthStateChanged(firebaseAuth, (fbUser) => {
      if (!isMounted) return;
      if (fbUser) {
        setIsLoggedIn(true);
        setUser((prev) => {
          const updatedAddresses = prev.addresses || [];

          const updatedUser: UserProfile = {
            id: fbUser.uid || prev.id || `usr-${Date.now()}`,
            name: fbUser.displayName || (prev.name && prev.name !== '' ? prev.name : 'Valued Customer'),
            phone: fbUser.phoneNumber || (prev.phone && prev.phone !== '' ? prev.phone : ''),
            email: fbUser.email || prev.email || '',
            avatarUrl: fbUser.photoURL || prev.avatarUrl || '',
            addresses: updatedAddresses
          };

          try {
            localStorage.setItem('tomattto_customer_logged_in', 'true');
            localStorage.setItem('tomattto_customer_user', JSON.stringify(updatedUser));
            if (!localStorage.getItem('tomattto_user_addresses')) {
              localStorage.setItem('tomattto_user_addresses', JSON.stringify(updatedAddresses));
            }
          } catch (e) {
            console.warn('Error saving Firebase user to localStorage:', e);
          }

          return updatedUser;
        });

        setUserAddresses((prev) => {
          if (prev.length > 0) return prev;
          try {
            const saved = localStorage.getItem('tomattto_user_addresses');
            if (saved) return JSON.parse(saved);
          } catch {}
          return [];
        });
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Supabase Auth & Session Synchronization
  const [supabaseSession, setSupabaseSession] = useState<Session | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  const [demoRiderUser, setDemoRiderUser] = useState<DemoRiderUser | null>(null);
  const [isSupabaseLoading, setIsSupabaseLoading] = useState<boolean>(true);

  const activeRiderApplicant = supabaseUser
    ? { id: supabaseUser.id, phone: supabaseUser.phone || '', fullName: undefined, isDemo: false }
    : demoRiderUser
    ? { id: demoRiderUser.id, phone: demoRiderUser.phone, fullName: demoRiderUser.fullName, isDemo: true }
    : null;

  useEffect(() => {
    if (!supabase) {
      setIsSupabaseLoading(false);
      return;
    }

    let isMounted = true;

    // In @supabase/supabase-js v2, onAuthStateChange immediately evaluates stored session
    // and fires INITIAL_SESSION/SIGNED_IN/SIGNED_OUT reliably without racing with getSession().
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      setSupabaseSession(session);
      setSupabaseUser(session?.user ?? null);
      setIsSupabaseLoading(false);

      if (session?.user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        const metadata = session.user.user_metadata || {};
        setUser((prev) => ({
          ...prev,
          name: metadata.full_name || metadata.name || session.user?.email?.split('@')[0] || prev.name || 'Valued Customer',
          email: session.user.email || prev.email,
          phone: session.user.phone || prev.phone
        }));
        setIsLoggedIn(true);
        try {
          localStorage.setItem('tomattto_customer_logged_in', 'true');
        } catch {}
      } else if (event === 'SIGNED_OUT') {
        // Only log out if customer was authenticated via Supabase and not Firebase/Local
        const isCustomerLoggedIn = localStorage.getItem('tomattto_customer_logged_in') === 'true';
        if (!isCustomerLoggedIn && !firebaseAuth?.currentUser) {
          setIsLoggedIn(false);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOutSupabase = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Supabase signOut error:', err);
      }
    }
    setSupabaseSession(null);
    setSupabaseUser(null);
    setDemoRiderUser(null);
    setPersistedRiderApp(null);
    setRiderOnboardingStatus('not_started');
    try {
      localStorage.removeItem('tomattto_rider_profile');
    } catch {}
  };

  const initializeRiderProfile = async (
    userId: string,
    phone: string,
    fullName?: string
  ): Promise<boolean> => {
    if (!supabase) {
      console.error('initializeRiderProfile: Supabase client is not available.');
      return false;
    }

    try {
      // 1. Query for an existing profile by the authenticated user's ID
      const { data: existingById, error: fetchByIdErr } = await supabase
        .from('profiles')
        .select('id, role, full_name, phone')
        .eq('id', userId)
        .maybeSingle();

      // Distinguish a genuine "not found" (which returns data=null, error=null in maybeSingle)
      // from RLS/network/query errors.
      if (fetchByIdErr) {
        console.error('initializeRiderProfile: Database query error checking user profile:', fetchByIdErr);
        return false;
      }

      // If a profile already exists for this authenticated user ID, do not overwrite; succeed safely.
      if (existingById) {
        return true;
      }

      // 2. Pre-emptively verify if this phone number is already registered under another profile ID
      const { data: existingByPhone, error: fetchByPhoneErr } = await supabase
        .from('profiles')
        .select('id, phone')
        .eq('phone', phone)
        .maybeSingle();

      if (fetchByPhoneErr) {
        console.error('initializeRiderProfile: Database query error checking phone uniqueness:', fetchByPhoneErr);
        return false;
      }

      if (existingByPhone && existingByPhone.id !== userId) {
        console.error(
          `initializeRiderProfile: Phone number ${phone} is already linked to another account (${existingByPhone.id}). Rejecting duplicate association.`
        );
        return false;
      }

      // 3. Safely create profile with default 'customer' role.
      // Database trigger trg_protect_profile_fields guarantees role='customer' and validates auth.uid() = id.
      const { error: insertErr } = await supabase.from('profiles').insert({
        id: userId,
        phone: phone,
        full_name: fullName || 'Delivery Applicant',
        role: 'customer',
        is_active: true
      });

      if (insertErr) {
        if (insertErr.code === '23505') {
          console.error(
            `initializeRiderProfile: Unique constraint violation (23505) inserting profile for phone ${phone}:`,
            insertErr.message
          );
        } else {
          console.error('initializeRiderProfile: Failed to insert applicant profile:', insertErr);
        }
        return false;
      }

      return true;
    } catch (err) {
      console.error('initializeRiderProfile: Unexpected exception during profile initialization:', err);
      return false;
    }
  };

  const loginUser = (details?: { name?: string; phone?: string; email?: string; address?: string; avatarUrl?: string }) => {
    const defaultAddresses = details?.address
      ? [
          {
            id: `addr-${Date.now()}`,
            label: 'Home' as const,
            line: details.address,
            isDefault: true
          }
        ]
      : [];

    const loggedInUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: details?.name?.trim() || 'Valued Customer',
      phone: details?.phone?.trim() || '',
      email: details?.email?.trim() || '',
      avatarUrl: details?.avatarUrl || '', // User photo if supplied via Google
      addresses: defaultAddresses
    };

    setUser(loggedInUser);
    setUserAddresses(defaultAddresses);
    if (defaultAddresses.length > 0) {
      setSelectedAddress(defaultAddresses[0].line);
    }
    setIsLoggedIn(true);

    try {
      localStorage.setItem('tomattto_customer_logged_in', 'true');
      localStorage.setItem('tomattto_customer_user', JSON.stringify(loggedInUser));
      localStorage.setItem('tomattto_user_addresses', JSON.stringify(defaultAddresses));
      if (defaultAddresses.length > 0) {
        localStorage.setItem('tomattto_selected_address', defaultAddresses[0].line);
      }
    } catch (e) {
      console.warn('Failed to save customer session to localStorage', e);
    }

    // If customer already has food in their cart, take them directly back to cart to complete order
    if (cart.length > 0) {
      setCustomerScreen('cart');
    } else {
      setCustomerScreen('home');
    }

    try {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
  };

  const logoutUser = () => {
    setIsLoggedIn(false);
    setUser(GUEST_USER);
    setUserAddresses([]);
    setSelectedAddress('');
    setCustomerScreen('home');

    try {
      localStorage.removeItem('tomattto_customer_logged_in');
      localStorage.removeItem('tomattto_customer_user');
      localStorage.removeItem('tomattto_user_addresses');
      localStorage.removeItem('tomattto_selected_address');
    } catch (e) {
      console.warn('Failed to remove customer session from localStorage', e);
    }

    if (firebaseAuth) {
      firebaseSignOut(firebaseAuth).catch(() => {});
    }
    if (supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    setSupabaseSession(null);
    setSupabaseUser(null);
    setDemoRiderUser(null);
    setPersistedRiderApp(null);
    setRiderOnboardingStatus('not_started');
    try {
      localStorage.removeItem('tomattto_rider_profile');
    } catch {}
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates };
      try {
        localStorage.setItem('tomattto_customer_user', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const addCoupon = (newCoupon: Coupon) => {
    setCoupons((prev) => [newCoupon, ...prev]);
    try {
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
  };

  const deleteCoupon = (couponCode: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== couponCode));
  };

  const updateOrderStatusAdmin = (orderId: string, status: OrderStatus) => {
    setAllOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    setCurrentOrder((prev) => (prev && prev.id === orderId ? { ...prev, status } : prev));
  };

  // Zonal Operations & Geofencing Config (Super Admin)
  const [operationalZones, setOperationalZones] = useState<OperationalZone[]>(() => {
    try {
      const saved = localStorage.getItem('g1bites_operational_zones');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const [exclusiveZoneMode, setExclusiveZoneModeState] = useState<boolean>(() => {
    try {
      return localStorage.getItem('g1bites_exclusive_zone_mode') === 'true';
    } catch {}
    return false;
  });

  useEffect(() => {
    try {
      localStorage.setItem('g1bites_operational_zones', JSON.stringify(operationalZones));
    } catch {}
  }, [operationalZones]);

  const setExclusiveZoneMode = (enabled: boolean) => {
    setExclusiveZoneModeState(enabled);
    try {
      localStorage.setItem('g1bites_exclusive_zone_mode', enabled ? 'true' : 'false');
    } catch {}
  };

  const addOperationalZone = (zone: Omit<OperationalZone, 'id' | 'updatedAt'>): OperationalZone => {
    const newZone: OperationalZone = {
      ...zone,
      id: `zone-${Date.now()}`,
      updatedAt: new Date().toISOString()
    };
    setOperationalZones((prev) => [newZone, ...prev]);
    return newZone;
  };

  const updateOperationalZone = (zoneId: string, updates: Partial<OperationalZone>) => {
    setOperationalZones((prev) =>
      prev.map((z) =>
        z.id === zoneId ? { ...z, ...updates, updatedAt: new Date().toISOString() } : z
      )
    );
  };

  const deleteOperationalZone = (zoneId: string) => {
    setOperationalZones((prev) => prev.filter((z) => z.id !== zoneId));
  };

  const haversineKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  const checkZoneServiceability = (
    coords?: { lat: number; lng: number } | null,
    locationText?: string
  ): { allowed: boolean; reason?: string; matchedZone?: OperationalZone } => {
    if (operationalZones.length === 0 && !exclusiveZoneMode) {
      return { allowed: true };
    }

    const normalizedLoc = (locationText || '').toLowerCase();
    const matchesZone = (z: OperationalZone): boolean => {
      if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
        return haversineKm(coords.lat, coords.lng, z.lat, z.lng) <= z.radiusKm;
      }
      if (!normalizedLoc) return false;
      const cityMatch = z.city && normalizedLoc.includes(z.city.toLowerCase());
      const nameMatch = z.name && normalizedLoc.includes(z.name.toLowerCase());
      return Boolean(cityMatch || nameMatch);
    };

    const stoppedMatch = operationalZones.find((z) => z.mode === 'stopped' && matchesZone(z));
    if (stoppedMatch) {
      return {
        allowed: false,
        matchedZone: stoppedMatch,
        reason: stoppedMatch.reason || `Operations are currently paused in ${stoppedMatch.name} (${stoppedMatch.city}).`
      };
    }

    const exclusiveZones = operationalZones.filter((z) => z.mode === 'exclusive_only');
    const mustRestrictToAllowed = exclusiveZoneMode || exclusiveZones.length > 0;
    if (mustRestrictToAllowed) {
      const allowedPool =
        exclusiveZones.length > 0
          ? exclusiveZones
          : operationalZones.filter((z) => z.mode === 'active');

      if (allowedPool.length === 0) {
        return {
          allowed: false,
          reason: 'Exclusive Zone Mode is enabled, and no active operational zones are currently open.'
        };
      }

      const insideAllowed = allowedPool.find((z) => matchesZone(z));
      if (!insideAllowed) {
        return {
          allowed: false,
          reason: `Operations are currently restricted to: ${allowedPool.map((z) => z.name).join(', ')}.`
        };
      }
      return { allowed: true, matchedZone: insideAllowed };
    }

    return { allowed: true };
  };

  // Address management
  const addAddress = (label: 'Home' | 'Work' | 'Other', line: string) => {
    const newAddr = {
      id: `addr-${Date.now()}`,
      label,
      line,
      isDefault: userAddresses.length === 0
    };
    setUserAddresses((prev) => {
      const updated = [newAddr, ...prev];
      try {
        localStorage.setItem('tomattto_user_addresses', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    setSelectedAddress(line);
  };
  const deleteAddress = (id: string) => {
    setUserAddresses((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      try {
        localStorage.setItem('tomattto_user_addresses', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };
  const setDefaultAddress = (id: string) => {
    setUserAddresses((prev) => {
      const updated = prev.map((a) => ({ ...a, isDefault: a.id === id }));
      try {
        localStorage.setItem('tomattto_user_addresses', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    const found = userAddresses.find((a) => a.id === id);
    if (found) setSelectedAddress(found.line);
  };

  // Favorites
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_customer_favorites');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const toggleFavorite = (restaurantId: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(restaurantId) ? prev.filter((id) => id !== restaurantId) : [...prev, restaurantId];
      try {
        localStorage.setItem('tomattto_customer_favorites', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };
  const isFavorite = (restaurantId: string) => favorites.includes(restaurantId);

  // Wallet & Credits
  const [walletBalance, setWalletBalance] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('tomattto_customer_wallet_balance');
      if (saved) return parseFloat(saved);
    } catch {}
    return 0;
  });
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_customer_wallet_txs');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const topUpWallet = (amount: number) => {
    setWalletBalance((prev) => {
      const updated = prev + amount;
      try {
        localStorage.setItem('tomattto_customer_wallet_balance', updated.toString());
      } catch {}
      return updated;
    });
    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      type: 'credit',
      amount,
      title: 'Wallet Top-up via UPI',
      date: 'Just now'
    };
    setWalletTransactions((prev) => {
      const updated = [newTx, ...prev];
      try {
        localStorage.setItem('tomattto_customer_wallet_txs', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    try {
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
  };

  const creditRefund = (amount: number, reason: string) => {
    setWalletBalance((prev) => {
      const updated = prev + amount;
      try {
        localStorage.setItem('tomattto_customer_wallet_balance', updated.toString());
      } catch {}
      return updated;
    });
    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      type: 'credit',
      amount,
      title: `Refund: ${reason}`,
      date: 'Just now'
    };
    setWalletTransactions((prev) => {
      const updated = [newTx, ...prev];
      try {
        localStorage.setItem('tomattto_customer_wallet_txs', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    // Add customer notification
    const refundNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `💰 ₹${amount} Refund Credited`,
      message: `Your refund for "${reason}" has been instantly credited to your Tomattto Wallet.`,
      time: 'Just now',
      read: false,
      type: 'order'
    };
    setNotifications((prev) => {
      const updated = [refundNotif, ...prev];
      try {
        localStorage.setItem('tomattto_customer_notifications', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    try {
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });
    } catch {
      // ignore
    }
  };

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_customer_notifications');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const unreadNotificationCount = notifications.filter((n) => !n.read).length;
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      try {
        localStorage.setItem('tomattto_customer_notifications', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };
  const markAllNotificationsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      try {
        localStorage.setItem('tomattto_customer_notifications', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Reviews
  const [reviews, setReviews] = useState<OrderReview[]>([]);
  const submitOrderReview = (
    orderId: string,
    restaurantRating: number,
    riderRating: number,
    tags: string[],
    comment: string
  ) => {
    const newReview: OrderReview = {
      orderId,
      restaurantRating,
      riderRating,
      tags,
      comment,
      createdAt: 'Just now'
    };
    setReviews((prev) => [newReview, ...prev.filter((r) => r.orderId !== orderId)]);
    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.5 } });
    } catch {
      // ignore
    }
  };
  const getOrderReview = (orderId: string) => reviews.find((r) => r.orderId === orderId);

  // Rider Chat
  const [riderMessages, setRiderMessages] = useState<ChatMessage[]>([]);
  const sendRiderMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setRiderMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      let replyText = 'Sure thing! I will take care of it.';
      const lower = text.toLowerCase();
      if (lower.includes('gate') || lower.includes('security')) {
        replyText = 'Understood! Handing it over to the security desk with your name.';
      } else if (lower.includes('call') || lower.includes('reach')) {
        replyText = 'Will give you a ring as soon as I pull up downstairs!';
      } else if (lower.includes('door') || lower.includes('ring')) {
        replyText = 'Got it! Will leave by the door and ring the bell once.';
      } else {
        replyText = 'Received your instructions! Reaching in about 8-10 minutes.';
      }
      const riderReply: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'rider',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setRiderMessages((prev) => [...prev, riderReply]);
    }, 1200);
  };

  // Support Chat
  const [supportMessages, setSupportMessages] = useState<ChatMessage[]>([
    {
      id: 's-1',
      sender: 'support',
      text: 'Hello! Welcome to G1 Bites 24x7 AI Concierge. I have live access to your orders, cart, wallet, and our full menu. How can I assist you today?',
      time: 'Just now'
    }
  ]);
  const sendSupportMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: `sup-${Date.now()}`,
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setSupportMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      const reply = generateAiSupportResponse(text, {
        isLoggedIn,
        user,
        currentOrder,
        allOrders,
        cart,
        cartTotal,
        selectedRestaurant,
        appliedCoupon,
        walletBalance,
        selectedAddress,
        restaurants,
        unreadNotificationCount
      });
      const botMsg: ChatMessage = {
        id: `sup-${Date.now() + 1}`,
        sender: 'support',
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setSupportMessages((prev) => [...prev, botMsg]);
    }, 450);
  };

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [dietaryFilter, setDietaryFilterState] = useState<VegFilterType>('all');
  const [vegOnlyFilter, setVegOnlyFilterState] = useState(false);

  const setDietaryFilter = (f: VegFilterType) => {
    setDietaryFilterState(f);
    setVegOnlyFilterState(f === 'veg');
  };

  const setVegOnlyFilter = (v: boolean) => {
    setVegOnlyFilterState(v);
    setDietaryFilterState(v ? 'veg' : 'all');
  };

  // Tip
  const [selectedTip, setSelectedTip] = useState<number>(0);

  // Orders
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [allOrders, setAllOrders] = useState<Order[]>([]);

  // Partner Session & Multi-Outlet Management
  const [partnerSession, setPartnerSession] = useState<RestaurantPartnerSession | null>(() => {
    try {
      const saved = localStorage.getItem('tomattto_partner_session');
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });

  const [partnerRestaurants, setPartnerRestaurants] = useState<Restaurant[]>([]);
  const [selectedPartnerRestaurant, setSelectedPartnerRestaurant] = useState<Restaurant | null>(null);

  useEffect(() => {
    if (partnerSession?.status === 'approved') {
      const matched = partnerSession.restaurants && partnerSession.restaurants.length > 0
        ? partnerSession.restaurants
        : partnerSession.restaurant
        ? [partnerSession.restaurant]
        : restaurants.slice(0, 2);
      setPartnerRestaurants(matched);
      if (!selectedPartnerRestaurant && matched.length > 0) {
        setSelectedPartnerRestaurant(matched[0]);
      }
    } else {
      setPartnerRestaurants([]);
      setSelectedPartnerRestaurant(null);
    }
  }, [partnerSession, restaurants]);

  const loginPartner = (session: RestaurantPartnerSession) => {
    setPartnerSession(session);
    try {
      localStorage.setItem('tomattto_partner_session', JSON.stringify(session));
    } catch {}
  };

  const logoutPartner = () => {
    setPartnerSession(null);
    setPartnerRestaurants([]);
    setSelectedPartnerRestaurant(null);
    try {
      localStorage.removeItem('tomattto_partner_session');
    } catch {}
  };

  const switchPartnerRestaurant = (restaurantId: string) => {
    const target = partnerRestaurants.find((r) => r.id === restaurantId);
    if (target) {
      setSelectedPartnerRestaurant(target);
    }
  };

  // Rider Tier & Duty State
  const [tierConfigurations, setTierConfigurations] = useState<Record<RiderTier, TierConfiguration>>(() => {
    try {
      const saved = localStorage.getItem('tomattto_tier_configs');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_TIER_CONFIGURATIONS;
  });

  const [riderWorkingHours, setRiderWorkingHours] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('tomattto_rider_working_hours');
      if (saved) return parseFloat(saved);
    } catch {}
    return 0;
  });

  const [riderCompletedOrdersCount, setRiderCompletedOrdersCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('tomattto_rider_completed_orders');
      if (saved) return parseInt(saved, 10);
    } catch {}
    return 0;
  });

  const [riderTier, setRiderTier] = useState<RiderTier>(() => {
    try {
      const saved = localStorage.getItem('tomattto_rider_tier') as RiderTier;
      if (saved && (saved === 'bronze' || saved === 'silver' || saved === 'gold')) return saved;
    } catch {}
    return 'bronze';
  });

  const [isRiderOnline, setIsRiderOnlineState] = useState<boolean>(true);
  const [dutyStartTime, setDutyStartTime] = useState<number | null>(() => Date.now());

  const [activeSelfiePrompt, setActiveSelfiePrompt] = useState<{
    id: string;
    triggerReason: 'duty_start' | 'duty_end' | 'periodic' | 'random' | 'order_assignment';
    orderId?: string;
    expiresAt: string;
  } | null>(null);

  const [selfieVerifications, setSelfieVerifications] = useState<RiderSelfieVerification[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_rider_selfies');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const recalculateRiderTier = () => {
    const tier = calculateRiderTier(4.85, riderWorkingHours, riderCompletedOrdersCount, tierConfigurations);
    setRiderTier(tier);
    try {
      localStorage.setItem('tomattto_rider_tier', tier);
    } catch {}
    return tier;
  };

  const updateTierConfig = (tier: RiderTier, config: Partial<TierConfiguration>) => {
    setTierConfigurations((prev) => {
      const updated = {
        ...prev,
        [tier]: { ...prev[tier], ...config }
      };
      try {
        localStorage.setItem('tomattto_tier_configs', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const getActiveRiderId = async (): Promise<string | null> => {
    if (!supabase) return null;
    const uid = supabaseUser?.id;
    if (!uid) return null;
    try {
      const { data: r } = await supabase.from('riders').select('id').eq('profile_id', uid).maybeSingle();
      return r?.id || null;
    } catch {
      return null;
    }
  };

  const promptSelfieVerification = (
    triggerReason: 'duty_start' | 'duty_end' | 'periodic' | 'random' | 'order_assignment',
    orderId?: string,
    verificationId?: string,
    expiresAtOverride?: string
  ) => {
    const cfg = tierConfigurations[riderTier] || DEFAULT_TIER_CONFIGURATIONS[riderTier];
    const windowMins = cfg.selfieWindowMinutes || 10;
    const expiresAt = expiresAtOverride || new Date(Date.now() + windowMins * 60 * 1000).toISOString();
    setActiveSelfiePrompt({
      id: verificationId || `slf-p-${Date.now()}`,
      triggerReason,
      orderId,
      expiresAt
    });
  };

  const submitSelfieVerification = async (
    selfieUrl: string,
    orderId?: string,
    notes?: string
  ): Promise<{ success: boolean; error?: string }> => {
    const newVerification: RiderSelfieVerification = {
      id: `slf-${Date.now()}`,
      riderId: persistedRiderApp?.id || 'RDR-UNASSIGNED',
      riderName: persistedRiderApp?.full_name || 'Delivery Partner',
      tier: riderTier,
      verificationType: activeSelfiePrompt?.triggerReason === 'duty_start'
        ? 'duty_start'
        : activeSelfiePrompt?.triggerReason === 'duty_end'
        ? 'duty_end'
        : orderId
        ? 'order_linked'
        : 'random_duty',
      orderId: orderId || activeSelfiePrompt?.orderId,
      selfieUrl,
      capturedAt: new Date().toISOString(),
      status: 'verified',
      verifiedAt: new Date().toISOString(),
      verifiedBy: 'system',
      reviewerNotes: notes || 'Verified automatically'
    };

    setSelfieVerifications((prev) => {
      const updated = [newVerification, ...prev];
      try {
        localStorage.setItem('tomattto_rider_selfies', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    // Call Supabase RPC for backend audit record & next prompt scheduling
    if (supabase) {
      try {
        const riderId = await getActiveRiderId();
        if (riderId) {
          await supabase.rpc('submit_rider_selfie', {
            p_rider_id: riderId,
            p_order_id: orderId || null,
            p_verification_type: newVerification.verificationType,
            p_storage_path: selfieUrl,
            p_notes: notes || 'Verified by rider'
          });
        }
      } catch (rpcErr) {
        console.warn('submit_rider_selfie RPC notice:', rpcErr);
      }
    }

    setActiveSelfiePrompt(null);
    return { success: true };
  };

  const dismissSelfieVerification = () => {
    setActiveSelfiePrompt(null);
  };

  const setIsRiderOnline = async (val: boolean) => {
    if (val && !isRiderOnline) {
      setDutyStartTime(Date.now());
      setIsRiderOnlineState(true);

      if (supabase) {
        try {
          const riderId = await getActiveRiderId();
          if (riderId) {
            const { data } = await supabase.rpc('rider_start_duty', { p_rider_id: riderId });
            if (data?.selfie_required) {
              promptSelfieVerification('duty_start', undefined, data.verification_id, data.expires_at);
              return;
            }
          }
        } catch (startErr) {
          console.warn('rider_start_duty RPC notice:', startErr);
        }
      }

      if (riderTier === 'gold') {
        promptSelfieVerification('duty_start');
      }
    } else if (!val && isRiderOnline) {
      if (dutyStartTime) {
        const elapsedHrs = (Date.now() - dutyStartTime) / (1000 * 3600);
        const updatedHrs = Number((riderWorkingHours + Math.max(0.1, elapsedHrs)).toFixed(1));
        setRiderWorkingHours(updatedHrs);
        try {
          localStorage.setItem('tomattto_rider_working_hours', updatedHrs.toString());
        } catch {}
      }

      if (supabase) {
        try {
          const riderId = await getActiveRiderId();
          if (riderId) {
            const { data } = await supabase.rpc('rider_end_duty', { p_rider_id: riderId });
            if (data?.selfie_required) {
              promptSelfieVerification('duty_end', undefined, data.verification_id, data.expires_at);
            }
          }
        } catch (endErr) {
          console.warn('rider_end_duty RPC notice:', endErr);
        }
      }

      setDutyStartTime(null);
      setIsRiderOnlineState(false);
      if (riderTier === 'gold') {
        promptSelfieVerification('duty_end');
      }
      recalculateRiderTier();
    } else {
      setIsRiderOnlineState(val);
    }
  };

  // Periodic check for backend scheduled selfie checks
  useEffect(() => {
    if (!isRiderOnline) return;
    const checkScheduledSelfie = async () => {
      if (!supabase) return;
      try {
        const riderId = await getActiveRiderId();
        if (!riderId) return;
        const { data } = await supabase.rpc('check_rider_selfie_due', { p_rider_id: riderId });
        if (data?.is_due && !activeSelfiePrompt) {
          promptSelfieVerification(
            data.verification_type || 'random_duty',
            undefined,
            data.verification_id,
            data.expires_at
          );
        }
      } catch (checkErr) {
        console.warn('check_rider_selfie_due notice:', checkErr);
      }
    };

    checkScheduledSelfie();
    const interval = setInterval(checkScheduledSelfie, 30000);
    return () => clearInterval(interval);
  }, [isRiderOnline, activeSelfiePrompt]);

  const calculateOrderPayoutForTier = (
    distanceKm: number,
    isSurge: boolean,
    tip: number,
    tier: RiderTier = riderTier
  ) => {
    return calculateTierPayout(tier, distanceKm, isSurge, tip, tierConfigurations);
  };

  const verifyRiderDocument = async (
    appId: string,
    docKey: keyof RiderKycDocuments,
    status: 'verified' | 'rejected',
    reason?: string
  ): Promise<{ success: boolean; error?: string }> => {
    setAllRiderApplications((prev) =>
      prev.map((a) => {
        if (a.id !== appId) return a;
        return {
          ...a,
          documentStatuses: {
            ...(a.documentStatuses || {}),
            [docKey]: status
          },
          rejectionReason: status === 'rejected' ? reason || a.rejectionReason : a.rejectionReason
        };
      })
    );
    return { success: true };
  };

  // Partner
  const [incomingOrder, setIncomingOrder] = useState<Order | null>(null);
  const [partnerOrders, setPartnerOrders] = useState<Order[]>(INITIAL_PARTNER_ORDERS);
  const [menuStockMap, setMenuStockMap] = useState<Record<string, boolean>>({});

  // Rider
  const [riderDeliveryRequest, setRiderDeliveryRequest] = useState<Order | null>(null);
  const [activeRiderOrder, setActiveRiderOrder] = useState<Order | null>(null);
  const [riderStep, setRiderStep] = useState<RiderDeliveryStep>('heading_to_restaurant');
  const [riderEarningsToday, setRiderEarningsToday] = useState<number>(0);
  const [riderTripsToday, setRiderTripsToday] = useState<number>(0);
  const [dismissedDeliveryIds, setDismissedDeliveryIds] = useState<string[]>([]);
  const [completedRiderTrips, setCompletedRiderTrips] = useState<CompletedTrip[]>(INITIAL_RIDER_TRIPS);

  // Rider Onboarding & KYC Applications
  const [riderOnboardingStatus, setRiderOnboardingStatus] = useState<RiderOnboardingStatus>('not_started');
  const [persistedRiderApp, setPersistedRiderApp] = useState<any | null>(null);

  const fetchUserRiderApplication = async (userId?: string) => {
    const targetUid = userId || supabaseUser?.id;
    if (!supabase || !targetUid) return null;
    try {
      let { data, error } = await supabase
        .from('rider_applications')
        .select('*, rider_documents(*), rider_payout_details(*)')
        .eq('user_id', targetUid)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error && error.message?.includes('rider_payout_details')) {
        const retry = await supabase
          .from('rider_applications')
          .select('*, rider_documents(*)')
          .eq('user_id', targetUid)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        data = retry.data;
        error = retry.error;
      }

      if (!error && data) {
        setPersistedRiderApp(data);
        if (data.status === 'draft') {
          setRiderOnboardingStatus('draft');
        } else if (data.status === 'submitted' || data.status === 'in_review') {
          setRiderOnboardingStatus('under_review');
        } else if (data.status === 'action_required') {
          setRiderOnboardingStatus('action_required');
        } else if (data.status === 'rejected') {
          setRiderOnboardingStatus('rejected');
        } else if (data.status === 'approved' || data.status === 'verified') {
          setRiderOnboardingStatus('approved');
        }

        // Keep allRiderApplications list in sync with persisted data
        if (data.full_name && data.phone) {
          const mappedApp: RiderOnboardingApplication = {
            id: data.id || data.application_ref,
            applicationRef: data.application_ref,
            fullName: data.full_name,
            phone: data.phone,
            email: data.email || undefined,
            city: data.city,
            state: data.metadata?.state || '',
            district: data.metadata?.district || '',
            pincode: data.metadata?.pincode || '',
            residentialAddress: data.metadata?.residential_address || '',
            profilePhoto: data.metadata?.profile_photo || '',
            bloodGroup: data.metadata?.blood_group || 'O+',
            gender: data.metadata?.gender || 'Male',
            dob: data.metadata?.dob || '1998-01-01',
            vehicleType: data.vehicle_type || 'Motorcycle',
            vehicleNumber: data.vehicle_number || '',
            vehicleModel: data.metadata?.vehicle_model || '',
            drivingLicenseNumber: data.driving_license_number || '',
            emergencyContactName: data.emergency_contact_name || '',
            emergencyContactPhone: data.emergency_contact_phone || '',
            status:
              data.status === 'approved' || data.status === 'verified'
                ? 'approved'
                : data.status === 'rejected'
                ? 'rejected'
                : data.status === 'action_required'
                ? 'action_required'
                : 'under_review',
            submittedAt: data.submitted_at ? new Date(data.submitted_at).toLocaleDateString() : 'Recent',
            documents: (data.metadata?.documents || {}) as any,
            bankDetails: {
              accountHolderName: data.full_name,
              bankName: '',
              accountNumber: '',
              ifscCode: '',
              upiId: ''
            }
          };
          setAllRiderApplications((prev) => {
            const filtered = prev.filter((a) => a.applicationRef !== mappedApp.applicationRef && a.phone !== mappedApp.phone);
            return [mappedApp, ...filtered];
          });
        }

        return data;
      }
    } catch (err) {
      console.error('Error fetching rider application from Supabase:', err);
    }
    return null;
  };

  useEffect(() => {
    if (supabaseUser) {
      fetchUserRiderApplication(supabaseUser.id);
    } else if (demoRiderUser) {
      setRiderOnboardingStatus('approved');
    } else {
      setPersistedRiderApp(null);
      setRiderOnboardingStatus('not_started');
    }
  }, [supabaseUser, demoRiderUser]);

  const [allRiderApplications, setAllRiderApplications] = useState<RiderOnboardingApplication[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_rider_applications');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('tomattto_rider_applications', JSON.stringify(allRiderApplications));
    } catch {}
  }, [allRiderApplications]);

  // Restaurant Partner Applications
  const [allRestaurantApplications, setAllRestaurantApplications] = useState<RestaurantPartnerApplication[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_restaurant_applications');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [isAppsLoading, setIsAppsLoading] = useState<boolean>(false);
  const [appsError, setAppsError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('tomattto_restaurant_applications', JSON.stringify(allRestaurantApplications));
    } catch {}
  }, [allRestaurantApplications]);

  // Rider Support Tickets (shared between Rider App & Admin Portal)
  const [riderTickets, setRiderTickets] = useState<RiderSupportTicket[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_rider_tickets');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('tomattto_rider_tickets', JSON.stringify(riderTickets));
    } catch {}
  }, [riderTickets]);

  // Cross-tab sync for Rider Tickets
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'tomattto_rider_tickets' && e.newValue) {
        try {
          setRiderTickets(JSON.parse(e.newValue));
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const syncRiderTicketToSupabase = async (ticket: RiderSupportTicket) => {
    if (!supabase) return;
    try {
      await supabase.from('rider_support_tickets').upsert({
        id: ticket.id,
        rider_id: ticket.riderId,
        rider_name: ticket.riderName,
        rider_phone: ticket.riderPhone,
        category: ticket.category,
        priority: ticket.priority,
        status: ticket.status,
        subject: ticket.subject,
        description: ticket.description,
        order_id: ticket.orderId || null,
        admin_notes: ticket.adminNotes || null,
        messages: ticket.messages,
        created_at: ticket.createdAt,
        updated_at: ticket.updatedAt
      });
    } catch {
      // Best-effort remote sync; localStorage remains authoritative offline
    }
  };

  const refreshRiderTickets = async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('rider_support_tickets')
        .select('*')
        .order('updated_at', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped: RiderSupportTicket[] = data.map((row: any) => ({
          id: row.id,
          riderId: row.rider_id || 'rider-unknown',
          riderName: row.rider_name || 'Delivery Partner',
          riderPhone: row.rider_phone || '',
          category: row.category || 'other',
          priority: row.priority || 'medium',
          status: row.status || 'open',
          subject: row.subject || 'Support Issue',
          description: row.description || '',
          orderId: row.order_id || undefined,
          adminNotes: row.admin_notes || undefined,
          messages: Array.isArray(row.messages) ? row.messages : [],
          createdAt: row.created_at || new Date().toISOString(),
          updatedAt: row.updated_at || new Date().toISOString()
        }));
        setRiderTickets((prev) => {
          const byId = new Map<string, RiderSupportTicket>();
          for (const t of prev) byId.set(t.id, t);
          for (const t of mapped) byId.set(t.id, t);
          return Array.from(byId.values()).sort(
            (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
        });
      }
    } catch {}
  };

  useEffect(() => {
    refreshRiderTickets();
  }, []);

  const createRiderTicket = (input: {
    riderId?: string;
    riderName: string;
    riderPhone: string;
    category: RiderTicketCategory;
    priority: RiderTicketPriority;
    subject: string;
    description: string;
    orderId?: string;
  }): RiderSupportTicket => {
    const now = new Date().toISOString();
    const ticket: RiderSupportTicket = {
      id: `TKT-${Math.floor(100000 + Math.random() * 900000)}`,
      riderId: input.riderId || activeRiderApplicant?.id || supabaseUser?.id || 'rider-local',
      riderName: input.riderName || 'Delivery Partner',
      riderPhone: input.riderPhone || '',
      category: input.category,
      priority: input.priority,
      status: 'open',
      subject: input.subject.trim(),
      description: input.description.trim(),
      orderId: input.orderId?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'rider',
          senderName: input.riderName || 'Delivery Partner',
          text: input.description.trim(),
          createdAt: now
        }
      ]
    };
    setRiderTickets((prev) => [ticket, ...prev]);
    syncRiderTicketToSupabase(ticket);
    return ticket;
  };

  const replyToRiderTicket = (
    ticketId: string,
    sender: 'rider' | 'admin',
    senderName: string,
    text: string
  ) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date().toISOString();
    const newMsg: RiderTicketMessage = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sender,
      senderName,
      text: clean,
      createdAt: now
    };
    setRiderTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const nextStatus: RiderTicketStatus =
          sender === 'admin' && t.status === 'open' ? 'in_progress' : t.status;
        const updated: RiderSupportTicket = {
          ...t,
          status: nextStatus,
          updatedAt: now,
          messages: [...t.messages, newMsg]
        };
        syncRiderTicketToSupabase(updated);
        return updated;
      })
    );
  };

  const updateRiderTicketStatus = (
    ticketId: string,
    status: RiderTicketStatus,
    adminNotes?: string
  ) => {
    const now = new Date().toISOString();
    setRiderTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const updated: RiderSupportTicket = {
          ...t,
          status,
          updatedAt: now,
          adminNotes: adminNotes !== undefined ? adminNotes : t.adminNotes
        };
        syncRiderTicketToSupabase(updated);
        return updated;
      })
    );
  };

  // Rider Gear Store Catalog & Orders (shared between Rider App & Admin Portal)
  const DEFAULT_GEAR_CATALOG: RiderGearProduct[] = [
    {
      id: 'gear-bag-01',
      name: 'G1 Bites Thermal Delivery Bag (35L)',
      category: 'bag',
      description: 'Waterproof insulated backpack with hot/cold divider & reflective strips.',
      price: 499,
      emoji: '🎒',
      inStock: true,
      stockCount: 45
    },
    {
      id: 'gear-tshirt-01',
      name: 'G1 Bites Rider Polo T-Shirt',
      category: 'tshirt',
      description: 'Breathable dry-fit fleet polo with official G1 Bites branding.',
      price: 249,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      emoji: '👕',
      inStock: true,
      stockCount: 120
    },
    {
      id: 'gear-wind-01',
      name: 'G1 Bites Windcheater Jacket',
      category: 'windcheater',
      description: 'Lightweight windproof & night-reflective riding jacket.',
      price: 599,
      sizes: ['M', 'L', 'XL', 'XXL'],
      emoji: '🧥',
      inStock: true,
      stockCount: 60
    },
    {
      id: 'gear-rain-01',
      name: 'Heavy-Duty Monsoon Raincoat Set',
      category: 'raincoat',
      description: 'Full-body seam-sealed waterproof jacket + pant for monsoon rides.',
      price: 699,
      sizes: ['M', 'L', 'XL', 'XXL'],
      emoji: '🌧️',
      inStock: true,
      stockCount: 55
    },
    {
      id: 'gear-vest-01',
      name: 'Night Reflective Safety Vest & Cap',
      category: 'accessory',
      description: 'High-visibility safety vest + official G1 Bites rider cap.',
      price: 199,
      emoji: '🦺',
      inStock: true,
      stockCount: 80
    }
  ];

  const [riderGearCatalog, setRiderGearCatalog] = useState<RiderGearProduct[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_rider_gear_catalog');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_GEAR_CATALOG;
  });

  const [riderGearOrders, setRiderGearOrders] = useState<RiderGearOrder[]>(() => {
    try {
      const saved = localStorage.getItem('tomattto_rider_gear_orders');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('tomattto_rider_gear_catalog', JSON.stringify(riderGearCatalog));
    } catch {}
  }, [riderGearCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem('tomattto_rider_gear_orders', JSON.stringify(riderGearOrders));
    } catch {}
  }, [riderGearOrders]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'tomattto_rider_gear_catalog' && e.newValue) {
        try { setRiderGearCatalog(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === 'tomattto_rider_gear_orders' && e.newValue) {
        try { setRiderGearOrders(JSON.parse(e.newValue)); } catch {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const placeRiderGearOrder = (input: {
    riderId?: string;
    riderName: string;
    riderPhone: string;
    deliveryAddress: string;
    items: RiderGearOrderItem[];
    paymentMethod: 'cod' | 'deduct_from_payout';
  }): RiderGearOrder => {
    const now = new Date().toISOString();
    const totalAmount = input.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const order: RiderGearOrder = {
      id: `GEAR-${Math.floor(100000 + Math.random() * 900000)}`,
      riderId: input.riderId || activeRiderApplicant?.id || supabaseUser?.id || 'rider-local',
      riderName: input.riderName || 'Delivery Partner',
      riderPhone: input.riderPhone || '',
      deliveryAddress: input.deliveryAddress.trim() || 'Hub Pickup',
      items: input.items,
      totalAmount,
      paymentMethod: input.paymentMethod,
      status: 'pending',
      createdAt: now,
      updatedAt: now
    };
    setRiderGearOrders((prev) => [order, ...prev]);
    // Decrement stock locally
    setRiderGearCatalog((prev) =>
      prev.map((p) => {
        const orderedQty = input.items
          .filter((i) => i.productId === p.id)
          .reduce((s, i) => s + i.quantity, 0);
        if (!orderedQty) return p;
        const nextStock = Math.max(0, p.stockCount - orderedQty);
        return { ...p, stockCount: nextStock, inStock: nextStock > 0 };
      })
    );
    return order;
  };

  const updateRiderGearOrderStatus = (
    orderId: string,
    status: RiderGearOrderStatus,
    trackingNote?: string
  ) => {
    const now = new Date().toISOString();
    setRiderGearOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              updatedAt: now,
              trackingNote: trackingNote !== undefined ? trackingNote : o.trackingNote
            }
          : o
      )
    );
  };

  const updateRiderGearProduct = (productId: string, updates: Partial<RiderGearProduct>) => {
    setRiderGearCatalog((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updates } : p))
    );
  };

  const addRiderGearProduct = (product: Omit<RiderGearProduct, 'id'>) => {
    const newProd: RiderGearProduct = {
      ...product,
      id: `gear-${Date.now()}`
    };
    setRiderGearCatalog((prev) => [newProd, ...prev]);
  };

  // Demo Walkthrough
  const [demoStep, setDemoStep] = useState<number>(0);
  const [isDemoActive, setIsDemoActive] = useState<boolean>(false);

  // Multi-Language Support (English, Hindi, Punjabi)
  const [language, setLanguage] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem('tomattto_app_language') as AppLanguage;
      if (saved === 'en' || saved === 'hi' || saved === 'pa') return saved;
    } catch {}
    return 'en';
  });

  const languageRef = React.useRef<AppLanguage>(language);
  useEffect(() => {
    languageRef.current = language;
    try {
      localStorage.setItem('tomattto_app_language', language);
    } catch {}
    document.documentElement.lang = language;
    applyDomTranslations(language);
  }, [language]);

  useEffect(() => {
    const stopObserver = startDomTranslationObserver(() => languageRef.current);
    return stopObserver;
  }, []);

  const t = (text: string) => translatePhrase(text, language);

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      (window as any).G1NativeSystem?.setLightStatusBar(!isDarkMode);
    } catch {}
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  // Cart operations
  const addToCart = (
    item: MenuItem,
    variant?: MenuItemVariant,
    addons: MenuItemAddon[] = [],
    instruction?: string
  ) => {
    const addonsTotal = addons.reduce((sum, a) => sum + a.price, 0);
    const unitPrice = (variant ? variant.price : item.discountPrice || item.price) + addonsTotal;
    const cartItemId = `${item.id}-${variant?.id || 'def'}-${addons.map((a) => a.id).sort().join('-')}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.id === cartItemId);
      if (existing) {
        return prev.map((i) =>
          i.id === cartItemId
            ? { ...i, quantity: i.quantity + 1, itemTotal: (i.quantity + 1) * unitPrice }
            : i
        );
      }
      return [
        ...prev,
        {
          id: cartItemId,
          menuItem: item,
          quantity: 1,
          selectedVariant: variant,
          selectedAddons: addons,
          specialInstruction: instruction,
          itemTotal: unitPrice
        }
      ];
    });
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.id === cartItemId) {
            const newQty = i.quantity + delta;
            const unitPrice = i.itemTotal / i.quantity;
            return newQty > 0 ? { ...i, quantity: newQty, itemTotal: newQty * unitPrice } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.itemTotal, 0);
  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  // Auto-remove applied coupon if cart empties or drops below minOrderValue
  useEffect(() => {
    if (appliedCoupon && (cart.length === 0 || cartTotal < appliedCoupon.minOrderValue)) {
      setAppliedCoupon(null);
    }
  }, [cart.length, cartTotal, appliedCoupon]);

  const applyCoupon = (code: string): boolean => {
    const normalized = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code.toUpperCase() === normalized);
    if (!found) {
      setCouponErrorMessage('Invalid coupon code. Try G1BITES50');
      return false;
    }
    if (cartTotal < found.minOrderValue) {
      const needed = Math.max(1, Math.ceil(found.minOrderValue - cartTotal));
      setCouponErrorMessage(`Add ₹${needed} more to apply ${found.code} (Min order ₹${found.minOrderValue})`);
      return false;
    }
    if (usedCoupons.includes(found.code.toUpperCase())) {
      setCouponErrorMessage(`Coupon ${found.code} has already been used on your account.`);
      return false;
    }
    setCouponErrorMessage(null);
    setAppliedCoupon(found);
    return true;
  };

  const removeCoupon = () => {
    setCouponErrorMessage(null);
    setAppliedCoupon(null);
  };

  // Place Order
  const placeOrder = async (
    paymentMethod: 'upi' | 'card' | 'cod',
    tipAmount?: number
  ): Promise<boolean> => {
    if (!selectedRestaurant || cart.length === 0 || isPlacingOrder) return false;

    if (!isLoggedIn) {
      setOrderError('Please log in or sign up before confirming your order.');
      setCustomerScreen('auth');
      return false;
    }

    const zoneCheck = checkZoneServiceability(null, selectedAddress || selectedRestaurant?.address);
    if (!zoneCheck.allowed) {
      setOrderError(zoneCheck.reason || 'Operations are currently unavailable in your selected delivery zone.');
      return false;
    }

    const effectiveTip = Math.max(0, tipAmount !== undefined ? tipAmount : (selectedTip || 0));
    const validCoupon =
      appliedCoupon && cartTotal >= appliedCoupon.minOrderValue && !usedCoupons.includes(appliedCoupon.code.toUpperCase())
        ? appliedCoupon
        : null;
    const computedDiscount =
      validCoupon && validCoupon.code !== 'FREESHIP'
        ? Math.min(validCoupon.maxDiscount, (cartTotal * validCoupon.discountPercentage) / 100)
        : 0;
    const effectiveDeliveryFee = validCoupon?.code === 'FREESHIP' ? 0 : PRICING_CONFIG.CUSTOMER_DELIVERY_FEE;
    const effectivePlatformFee = PRICING_CONFIG.CUSTOMER_PLATFORM_FEE;
    const computedTax = Math.round(cartTotal * 0.05);
    const computedFinalTotal = Math.max(0, cartTotal - computedDiscount + effectiveDeliveryFee + effectivePlatformFee + computedTax + effectiveTip);

    if (paymentMethod === 'cod' && computedFinalTotal > 350) {
      setOrderError('Cash on Delivery (COD) is only available for orders up to ₹350. Please pay online.');
      return false;
    }
    const effectiveCommission = PRICING_CONFIG.RESTAURANT_COMMISSION_PER_ORDER;
    const deliveryDistanceKm = Number(selectedRestaurant.distanceKm) || 2.5;
    const riderRatePerKm = PRICING_CONFIG.RIDER_PAYOUT_PER_KM;
    const riderPayout = Math.round(deliveryDistanceKm * riderRatePerKm) + effectiveTip;

    setIsPlacingOrder(true);
    setOrderError(null);

    try {
      // Check if Supabase client is configured with real credentials
      if (supabase) {
        // Prepare payload strictly with item IDs, quantities, variants, and addons (NO trusted prices)
        const rpcItems = cart.map((item) => ({
          menu_item_id: item.menuItem.id,
          quantity: item.quantity,
          variant_id: item.selectedVariant?.id || null,
          addons: (item.selectedAddons || []).map((a) => ({ id: a.id }))
        }));

        const rpcPayload = {
          p_restaurant_id: selectedRestaurant.id,
          p_delivery_address: {
            street: selectedAddress || '100ft Road, Indiranagar',
            city: 'Bengaluru',
            pincode: '560038',
            label: 'Home'
          },
          p_items: rpcItems,
          p_payment_method: paymentMethod,
          p_coupon_code: validCoupon ? validCoupon.code : null,
          p_tip_amount: effectiveTip,
          p_delivery_instructions: null,
          p_special_cooking_instructions: null
        };

        const { data, error } = await supabase.rpc('create_order', rpcPayload);

        if (error) {
          console.error('Supabase create_order RPC error:', error);
          setOrderError(error.message || 'Failed to place order securely.');
          setIsPlacingOrder(false);
          return false;
        }

        if (data) {
          // Construct authoritative order from the DB response
          const serverOrder: Order = {
            id: data.order_id || `TOM-${Math.floor(100000 + Math.random() * 900000)}`,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            customerName: user.name,
            customerPhone: user.phone,
            restaurant: selectedRestaurant,
            items: [...cart],
            status: (data.status || 'placed') as OrderStatus,
            itemTotal: Number(data.item_total ?? cartTotal),
            deliveryFee: Number(data.delivery_fee ?? effectiveDeliveryFee),
            platformFee: Number(data.platform_fee ?? effectivePlatformFee),
            restaurantCommission: effectiveCommission,
            deliveryDistanceKm,
            riderRatePerKm,
            riderPayout,
            customTip: effectiveTip,
            taxAmount: Number(data.tax_amount ?? computedTax),
            discountAmount: Number(data.discount_amount ?? computedDiscount),
            tipAmount: Number(data.tip_amount ?? effectiveTip),
            totalAmount: Number(data.total_amount ?? computedFinalTotal),
            appliedCoupon: validCoupon || undefined,
            paymentMethod,
            deliveryAddress: {
              label: 'Home',
              addressLine: selectedAddress
            },
            rider: undefined,
            pickupOtp: `${Math.floor(1000 + Math.random() * 9000)}`,
            deliveryOtp: `${Math.floor(1000 + Math.random() * 9000)}`,
            estimatedDeliveryTime: '30-35 mins'
          };

          setCurrentOrder(serverOrder);
          setAllOrders((prev) => [serverOrder, ...prev]);
          setIncomingOrder(serverOrder);
          setPartnerOrders((prev) => [serverOrder, ...prev]);
          clearCart();
          if (validCoupon) {
            setUsedCoupons((prev) =>
              prev.includes(validCoupon.code.toUpperCase())
                ? prev
                : [...prev, validCoupon.code.toUpperCase()]
            );
            setAppliedCoupon(null);
          }
          setSelectedTip(0);

          try {
            confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
          } catch {}

          setCustomerScreen('order_success');
          setIsPlacingOrder(false);
          return true;
        }
      }

      setOrderError('Backend order processing service is temporarily unavailable. Please check your connection and try again.');
      setIsPlacingOrder(false);
      return false;
    } catch (err: any) {
      console.error('Error during checkout:', err);
      setOrderError(err.message || 'An unexpected error occurred.');
      setIsPlacingOrder(false);
      return false;
    }
  };

  // Partner Actions
  const partnerAcceptOrder = (orderId: string, prepMins: number = 20): { success: boolean; error?: string } => {
    const targetOrder = partnerOrders.find((o) => o.id === orderId) || (incomingOrder?.id === orderId ? incomingOrder : null);
    if (!targetOrder) {
      return { success: false, error: `Order #${orderId} was not found.` };
    }

    if (targetOrder.status === 'rejected' || targetOrder.status === 'cancelled') {
      return {
        success: false,
        error: `Cannot accept Order #${orderId} because it is already ${targetOrder.status}.`
      };
    }

    if (targetOrder.status !== 'placed') {
      return {
        success: false,
        error: `Order #${orderId} has already progressed past incoming state (current status: ${targetOrder.status}).`
      };
    }

    const updatedOrder: Order = {
      ...targetOrder,
      status: 'accepted',
      estimatedPrepMinutes: prepMins
    };

    setPartnerOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    if (incomingOrder?.id === orderId) {
      setIncomingOrder(null);
    }

    if (currentOrder?.id === orderId) {
      setCurrentOrder(updatedOrder);
    }

    setAllOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    return { success: true };
  };

  const partnerStartPreparing = (orderId: string): { success: boolean; error?: string } => {
    const targetOrder = partnerOrders.find((o) => o.id === orderId) || (incomingOrder?.id === orderId ? incomingOrder : null);
    if (!targetOrder) {
      return { success: false, error: `Order #${orderId} was not found.` };
    }

    if (targetOrder.status === 'rejected' || targetOrder.status === 'cancelled') {
      return {
        success: false,
        error: `Cannot cook Order #${orderId} because it is ${targetOrder.status}.`
      };
    }

    if (targetOrder.status === 'preparing') {
      return { success: false, error: `Order #${orderId} is already actively being prepared in kitchen.` };
    }

    if (targetOrder.status === 'ready' || targetOrder.status === 'delivered') {
      return {
        success: false,
        error: `Order #${orderId} is already cooked and marked as ${targetOrder.status}.`
      };
    }

    const updatedOrder: Order = {
      ...targetOrder,
      status: 'preparing'
    };

    setPartnerOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    if (incomingOrder?.id === orderId) {
      setIncomingOrder(null);
    }

    if (currentOrder?.id === orderId) {
      setCurrentOrder(updatedOrder);
    }

    setAllOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    // Notify rider app of active delivery request
    setRiderDeliveryRequest(updatedOrder);

    return { success: true };
  };

  const partnerMarkReady = (orderId: string): { success: boolean; error?: string } => {
    const targetOrder = partnerOrders.find((o) => o.id === orderId);
    if (!targetOrder) {
      return { success: false, error: `Order #${orderId} was not found.` };
    }

    if (targetOrder.status === 'rejected' || targetOrder.status === 'cancelled') {
      return {
        success: false,
        error: `Cannot mark Order #${orderId} as ready because it is ${targetOrder.status}.`
      };
    }

    if (targetOrder.status === 'placed' || targetOrder.status === 'accepted') {
      return {
        success: false,
        error: `Cannot mark Order #${orderId} ready before preparation has started. Please click "Start Preparing" first.`
      };
    }

    if (targetOrder.status === 'ready') {
      return { success: false, error: `Order #${orderId} is already packed and marked ready for pickup.` };
    }

    if (targetOrder.status === 'delivered' || targetOrder.status === 'picked_up' || targetOrder.status === 'out_for_delivery') {
      return { success: false, error: `Order #${orderId} has already departed the restaurant.` };
    }

    const updatedOrder: Order = {
      ...targetOrder,
      status: 'ready'
    };

    setPartnerOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    if (currentOrder?.id === orderId) {
      setCurrentOrder(updatedOrder);
    }

    setAllOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    return { success: true };
  };

  const partnerRejectOrder = (orderId: string, reason?: string): { success: boolean; error?: string } => {
    const targetOrder = partnerOrders.find((o) => o.id === orderId) || (incomingOrder?.id === orderId ? incomingOrder : null);
    if (!targetOrder) {
      return { success: false, error: `Order #${orderId} was not found.` };
    }

    if (targetOrder.status === 'ready' || targetOrder.status === 'delivered' || targetOrder.status === 'picked_up' || targetOrder.status === 'out_for_delivery') {
      return {
        success: false,
        error: `Cannot reject Order #${orderId} because food has already been prepared or dispatched.`
      };
    }

    if (targetOrder.status === 'rejected') {
      return { success: false, error: `Order #${orderId} is already rejected.` };
    }

    const selectedReason = reason || 'Kitchen at peak capacity';
    const updatedOrder: Order = {
      ...targetOrder,
      status: 'rejected',
      rejectionReason: selectedReason,
      paymentStatus: 'refunded'
    };

    setPartnerOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    if (incomingOrder?.id === orderId) {
      setIncomingOrder(null);
    }

    if (currentOrder?.id === orderId) {
      setCurrentOrder(updatedOrder);
    }

    setAllOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    return { success: true };
  };

  const partnerCancelOrder = (orderId: string, reason?: string): { success: boolean; error?: string } => {
    const targetOrder = partnerOrders.find((o) => o.id === orderId);
    if (!targetOrder) {
      return { success: false, error: `Order #${orderId} was not found.` };
    }

    if (targetOrder.status === 'delivered') {
      return { success: false, error: `Cannot cancel Order #${orderId} because it is already delivered.` };
    }

    const selectedReason = reason || 'Cancelled by restaurant';
    const updatedOrder: Order = {
      ...targetOrder,
      status: 'cancelled',
      cancellationReason: selectedReason,
      paymentStatus: 'refunded'
    };

    setPartnerOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    if (incomingOrder?.id === orderId) {
      setIncomingOrder(null);
    }

    if (currentOrder?.id === orderId) {
      setCurrentOrder(updatedOrder);
    }

    setAllOrders((prev) =>
      prev.map((o) => (o.id === orderId ? updatedOrder : o))
    );

    return { success: true };
  };

  const toggleItemStock = (itemId: string) => {
    setMenuStockMap((prev) => ({
      ...prev,
      [itemId]: prev[itemId] === undefined ? false : !prev[itemId]
    }));
  };

  const addMenuItem = (
    restaurantId: string,
    categoryId: string,
    itemData: Omit<MenuItem, 'id' | 'restaurantId' | 'categoryId'>
  ) => {
    const newItem: MenuItem = {
      ...itemData,
      id: `dish-${Date.now()}`,
      restaurantId,
      categoryId
    };

    setRestaurants((prev) =>
      prev.map((r) => {
        if (r.id !== restaurantId) return r;
        return {
          ...r,
          categories: r.categories.map((c) => {
            if (c.id !== categoryId) return c;
            return {
              ...c,
              items: [newItem, ...c.items]
            };
          })
        };
      })
    );

    if (selectedRestaurant?.id === restaurantId) {
      setSelectedRestaurant((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          categories: prev.categories.map((c) => {
            if (c.id !== categoryId) return c;
            return {
              ...c,
              items: [newItem, ...c.items]
            };
          })
        };
      });
    }

    try {
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
  };

  const updateMenuItem = (
    restaurantId: string,
    categoryId: string,
    itemId: string,
    updates: Partial<MenuItem>
  ) => {
    setRestaurants((prev) =>
      prev.map((r) => {
        if (r.id !== restaurantId) return r;
        return {
          ...r,
          categories: r.categories.map((c) => {
            if (c.id !== categoryId) return c;
            return {
              ...c,
              items: c.items.map((i) => (i.id === itemId ? { ...i, ...updates } : i))
            };
          })
        };
      })
    );

    if (selectedRestaurant?.id === restaurantId) {
      setSelectedRestaurant((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          categories: prev.categories.map((c) => {
            if (c.id !== categoryId) return c;
            return {
              ...c,
              items: c.items.map((i) => (i.id === itemId ? { ...i, ...updates } : i))
            };
          })
        };
      });
    }
  };

  const updateRestaurantCommission = (restaurantId: string, newRate: number) => {
    setRestaurants((prev) =>
      prev.map((r) => (r.id === restaurantId ? { ...r, commissionRate: newRate } : r))
    );
  };

  const toggleRestaurantStatus = (restaurantId: string) => {
    setRestaurants((prev) =>
      prev.map((r) => {
        if (r.id !== restaurantId) return r;
        const nextStatus = r.status === 'suspended' ? 'active' : 'suspended';
        return { ...r, status: nextStatus, isOpen: nextStatus === 'active' };
      })
    );
  };

  const updateRestaurantDetails = (restaurantId: string, updates: Partial<Restaurant>) => {
    setRestaurants((prev) =>
      prev.map((r) => (r.id === restaurantId ? { ...r, ...updates } : r))
    );
    if (selectedRestaurant?.id === restaurantId) {
      setSelectedRestaurant((prev) => (prev ? { ...prev, ...updates } : null));
    }
  };

  const deleteMenuItem = (restaurantId: string, categoryId: string, itemId: string) => {
    setRestaurants((prev) =>
      prev.map((r) => {
        if (r.id !== restaurantId) return r;
        return {
          ...r,
          categories: r.categories.map((c) => {
            if (c.id !== categoryId) return c;
            return {
              ...c,
              items: c.items.filter((i) => i.id !== itemId)
            };
          })
        };
      })
    );
    if (selectedRestaurant?.id === restaurantId) {
      setSelectedRestaurant((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          categories: prev.categories.map((c) => {
            if (c.id !== categoryId) return c;
            return {
              ...c,
              items: c.items.filter((i) => i.id !== itemId)
            };
          })
        };
      });
    }
  };

  // Available Deliveries for Rider
  const availableRiderOrders = useMemo(() => {
    if (activeRiderOrder) {
      // Rider already has an active delivery
      return [];
    }

    const list: Order[] = [];
    const seenIds = new Set<string>();

    if (riderDeliveryRequest && !dismissedDeliveryIds.includes(riderDeliveryRequest.id)) {
      list.push(riderDeliveryRequest);
      seenIds.add(riderDeliveryRequest.id);
    }

    // Orders marked as 'ready' (ready for pickup) or newly assigned in partnerOrders
    partnerOrders.forEach((o) => {
      if (
        (o.status === 'ready' || o.status === 'rider_assigned') &&
        !seenIds.has(o.id) &&
        !dismissedDeliveryIds.includes(o.id)
      ) {
        list.push(o);
        seenIds.add(o.id);
      }
    });

    allOrders.forEach((o) => {
      if (
        (o.status === 'ready' || o.status === 'rider_assigned') &&
        !seenIds.has(o.id) &&
        !dismissedDeliveryIds.includes(o.id)
      ) {
        list.push(o);
        seenIds.add(o.id);
      }
    });

    return list;
  }, [activeRiderOrder, riderDeliveryRequest, partnerOrders, allOrders, dismissedDeliveryIds]);

  // Rider Actions & Workflow
  const riderAcceptDelivery = (orderId?: string): { success: boolean; error?: string } => {
    if (riderOnboardingStatus !== 'approved') {
      return {
        success: false,
        error: 'Account verification required: Only approved delivery partners can accept orders.'
      };
    }

    if (activeRiderOrder) {
      return {
        success: false,
        error: `You already have active delivery #${activeRiderOrder.id} in progress. Complete it before accepting another order.`
      };
    }

    let targetOrder: Order | null = null;
    if (orderId) {
      targetOrder =
        availableRiderOrders.find((o) => o.id === orderId) ||
        partnerOrders.find((o) => o.id === orderId) ||
        allOrders.find((o) => o.id === orderId) ||
        null;
    } else {
      targetOrder = riderDeliveryRequest || availableRiderOrders[0] || null;
    }

    if (!targetOrder) {
      return { success: false, error: 'Order not found or no longer available for delivery.' };
    }

    if (
      targetOrder.status === 'picked_up' ||
      targetOrder.status === 'out_for_delivery' ||
      targetOrder.status === 'delivered'
    ) {
      return { success: false, error: `Order #${targetOrder.id} is already in transit or completed.` };
    }

    if (targetOrder.status === 'rejected' || targetOrder.status === 'cancelled') {
      return { success: false, error: `Order #${targetOrder.id} was cancelled by restaurant.` };
    }

    const assignedOrder: Order = {
      ...targetOrder,
      status: 'rider_assigned',
      rider: {
        id: activeRiderApplicant?.id || user.id || 'rider-current',
        name: activeRiderApplicant?.fullName || persistedRiderApp?.full_name || user.name || 'Delivery Partner',
        phone: activeRiderApplicant?.phone || persistedRiderApp?.phone || user.phone || '',
        photoUrl: user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
        rating: 4.9,
        vehicleNumber: 'Registered Delivery Vehicle',
        lat: 12.9716,
        lng: 77.5946
      }
    };

    setActiveRiderOrder(assignedOrder);
    setRiderStep('heading_to_restaurant');

    if (riderDeliveryRequest?.id === assignedOrder.id) {
      setRiderDeliveryRequest(null);
    }

    // Sync partner orders, all orders, & customer current order
    setPartnerOrders((prev) =>
      prev.map((o) => (o.id === assignedOrder.id ? assignedOrder : o))
    );
    setAllOrders((prev) =>
      prev.map((o) => (o.id === assignedOrder.id ? assignedOrder : o))
    );
    if (currentOrder?.id === assignedOrder.id) {
      setCurrentOrder(assignedOrder);
    }

    return { success: true };
  };

  const riderRejectDelivery = (orderId?: string): { success: boolean; error?: string } => {
    if (orderId) {
      setDismissedDeliveryIds((prev) => (prev.includes(orderId) ? prev : [...prev, orderId]));
      if (riderDeliveryRequest?.id === orderId) {
        setRiderDeliveryRequest(null);
      }
    } else {
      if (riderDeliveryRequest) {
        setDismissedDeliveryIds((prev) =>
          prev.includes(riderDeliveryRequest.id) ? prev : [...prev, riderDeliveryRequest.id]
        );
        setRiderDeliveryRequest(null);
      }
    }
    return { success: true };
  };

  const riderArriveAtRestaurant = (): { success: boolean; error?: string } => {
    if (!activeRiderOrder) {
      return { success: false, error: 'No active delivery order found.' };
    }
    if (riderStep !== 'heading_to_restaurant') {
      return { success: false, error: 'Rider is not en route to the restaurant.' };
    }
    setRiderStep('at_restaurant');
    return { success: true };
  };

  const riderVerifyPickup = (_otp?: string): { success: boolean; error?: string } => {
    if (!activeRiderOrder) {
      return { success: false, error: 'No active delivery order found.' };
    }

    if (
      activeRiderOrder.status !== 'ready' &&
      activeRiderOrder.status !== 'rider_assigned'
    ) {
      return {
        success: false,
        error: `Order is currently in status "${activeRiderOrder.status}" and cannot be picked up.`
      };
    }

    const updated: Order = {
      ...activeRiderOrder,
      status: 'picked_up'
    };

    setActiveRiderOrder(updated);
    setRiderStep('out_for_delivery');

    setPartnerOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
    setAllOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
    if (currentOrder?.id === updated.id) {
      setCurrentOrder(updated);
    }

    return { success: true };
  };

  const riderArriveAtCustomer = (): { success: boolean; error?: string } => {
    if (!activeRiderOrder) {
      return { success: false, error: 'No active delivery order found.' };
    }
    if (riderStep !== 'out_for_delivery') {
      return { success: false, error: 'Food must be picked up before arriving at customer doorstep.' };
    }
    setRiderStep('at_customer');
    return { success: true };
  };

  const riderCompleteDelivery = (otp: string): { success: boolean; error?: string } => {
    if (!activeRiderOrder) {
      return { success: false, error: 'No active delivery order to complete.' };
    }

    const cleanOtp = otp.trim();
    // Validate against fixed demo OTP 123456 or customer order OTP
    const isValid = cleanOtp === DEMO_OTP_CODE || cleanOtp === activeRiderOrder.deliveryOtp;

    if (!isValid) {
      return {
        success: false,
        error: `Invalid delivery verification OTP. In development demo mode, enter OTP: ${DEMO_OTP_CODE}`
      };
    }

    const updated: Order = {
      ...activeRiderOrder,
      status: 'delivered'
    };

    const tripDistance = Number(activeRiderOrder.deliveryDistanceKm || activeRiderOrder.restaurant?.distanceKm) || 3.5;
    const tripTip = Number(activeRiderOrder.tipAmount) || 0;

    // Prevent duplicate payouts for the same order
    if (completedRiderTrips.some((t) => t.orderNumber === activeRiderOrder.id)) {
      setActiveRiderOrder(null);
      setRiderStep('heading_to_restaurant');
      return { success: true };
    }

    const tierPayout = calculateOrderPayoutForTier(tripDistance, true, tripTip, riderTier);
    const payout = tierPayout.totalPay;
    setRiderEarningsToday((prev) => prev + payout);
    setRiderTripsToday((prev) => prev + 1);
    setRiderCompletedOrdersCount((prev) => {
      const updated = prev + 1;
      try {
        localStorage.setItem('tomattto_rider_completed_orders', updated.toString());
      } catch {}
      return updated;
    });

    const completedTrip: CompletedTrip = {
      id: `TRIP-${Date.now().toString().slice(-4)}`,
      orderNumber: activeRiderOrder.id,
      restaurantName: activeRiderOrder.restaurant.name,
      restaurantArea: activeRiderOrder.restaurant.address || 'Indiranagar 100ft Rd',
      customerName: activeRiderOrder.customerName,
      customerArea: activeRiderOrder.deliveryAddress.addressLine,
      distanceKm: tripDistance,
      durationMins: Math.max(12, Math.round(tripDistance * 4)),
      deliveryFee: tripDistance * PRICING_CONFIG.RIDER_PAYOUT_PER_KM,
      customerTip: tripTip,
      surgeBonus: tierPayout.surgePay + tierPayout.tierIncentive,
      totalPayout: payout,
      completedAt: 'Just now',
      status: 'Completed'
    };

    setCompletedRiderTrips((prev) => [completedTrip, ...prev]);
    setActiveRiderOrder(null);
    setRiderStep('heading_to_restaurant');

    setPartnerOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
    setAllOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
    if (currentOrder?.id === updated.id) {
      setCurrentOrder(updated);
    }

    // Authoritative Backend Payout Snapshot
    if (supabase) {
      (async () => {
        try {
          const riderId = await getActiveRiderId();
          if (riderId && activeRiderOrder.id) {
            await supabase.rpc('record_rider_order_payout', {
              p_order_id: activeRiderOrder.id,
              p_rider_id: riderId,
              p_distance_km: 3.2,
              p_surge_amount: tierPayout.surgePay,
              p_tip_amount: activeRiderOrder.tipAmount || 30
            });
          }
        } catch (rpcErr) {
          console.warn('record_rider_order_payout RPC notice:', rpcErr);
        }
      })();
    }

    try {
      confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });
    } catch {}

    recalculateRiderTier();
    return { success: true };
  };

  const submitRiderOnboarding = async (
    appData: Omit<RiderOnboardingApplication, 'id' | 'status' | 'submittedAt'> & { id?: string },
    _files?: any
  ): Promise<{ success: boolean; error?: string }> => {
    if (!appData.registrationFeePaid || !appData.registrationPaymentId) {
      return {
        success: false,
        error: 'Mandatory ₹499 one-time registration fee payment verification is required to submit rider onboarding.'
      };
    }
    const existing = allRiderApplications.find(
      (a) => a.phone === appData.phone || (appData.applicationRef && a.applicationRef === appData.applicationRef)
    );
    const newApp: RiderOnboardingApplication = {
      ...appData,
      id: existing ? existing.id : (appData.id || `APP-RDR-${Math.floor(1000 + Math.random() * 9000)}`),
      applicationRef: appData.applicationRef || (existing?.applicationRef || `APP-RDR-${Math.floor(1000 + Math.random() * 9000)}`),
      status: 'under_review',
      submittedAt: 'Just now',
      timeline: [
        ...(existing?.timeline || []),
        { action: 'Application Submitted', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), note: 'Awaiting administrator verification.' }
      ]
    };
    setAllRiderApplications((prev) => {
      const filtered = prev.filter((a) => a.id !== newApp.id);
      return [newApp, ...filtered];
    });
    setPersistedRiderApp({
      ...newApp,
      full_name: newApp.fullName,
      phone: newApp.phone,
      email: newApp.email,
      city: newApp.city,
      vehicle_type: newApp.vehicleType,
      vehicle_number: newApp.vehicleNumber,
      metadata: {
        state: newApp.state,
        district: newApp.district,
        pincode: newApp.pincode,
        profile_photo: newApp.profilePhoto,
        residential_address: newApp.residentialAddress,
        gender: newApp.gender,
        dob: newApp.dob,
        blood_group: newApp.bloodGroup,
        vehicle_model: newApp.vehicleModel
      }
    });

    // Asynchronously persist to Supabase if connected
    if (supabase && (supabaseUser?.id || activeRiderApplicant?.id)) {
      const targetUserId = supabaseUser?.id || activeRiderApplicant?.id;
        Promise.resolve(
          supabase
            .from('rider_applications')
            .upsert(
              {
                user_id: targetUserId,
                application_ref: newApp.applicationRef,
                full_name: newApp.fullName,
                phone: newApp.phone,
                email: newApp.email || null,
                city: newApp.city,
                vehicle_type: newApp.vehicleType,
                vehicle_number: newApp.vehicleNumber || 'Pending',
                driving_license_number: newApp.drivingLicenseNumber || null,
                emergency_contact_name: newApp.emergencyContactName || null,
                emergency_contact_phone: newApp.emergencyContactPhone || null,
                status: 'submitted',
                submitted_at: new Date().toISOString(),
                registration_fee_paid: true,
                registration_payment_id: newApp.registrationPaymentId,
                registration_paid_at: newApp.registrationPaidAt || new Date().toISOString(),
                starter_kit_status: 'allocated',
                starter_kit_tshirt_size: newApp.starterKitTshirtSize || 'L',
                metadata: {
                  state: newApp.state,
                  district: newApp.district,
                  pincode: newApp.pincode,
                  profile_photo: newApp.profilePhoto,
                  residential_address: newApp.residentialAddress,
                  gender: newApp.gender,
                  dob: newApp.dob,
                  blood_group: newApp.bloodGroup,
                  vehicle_model: newApp.vehicleModel
                }
              },
              { onConflict: 'application_ref' }
            )
        )
          .then(({ error }: any) => {
            if (error) {
              console.warn('Supabase rider application persistence notice:', error.message);
            }
          })
          .catch(() => {});
    }

    setRiderOnboardingStatus('under_review');
    try {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
    return { success: true };
  };

  const approveRiderKyc = (appId: string): { success: boolean; error?: string } => {
    const target = allRiderApplications.find((a) => a.id === appId);
    if (target) {
      const docs = target.documents || {};
      const statuses = target.documentStatuses || {};
      const missing: string[] = [];
      if (!docs.aadhaarFront) missing.push('Aadhaar Front');
      if (!docs.aadhaarBack) missing.push('Aadhaar Back');
      if (!docs.panFront) missing.push('Personal PAN Front');
      if (!docs.panBack) missing.push('Personal PAN Back');

      if (missing.length > 0) {
        return {
          success: false,
          error: `Cannot approve rider: Mandatory personal documents missing (${missing.join(', ')}).`
        };
      }

      if (
        statuses.aadhaarFront !== 'verified' ||
        statuses.aadhaarBack !== 'verified' ||
        statuses.panFront !== 'verified' ||
        statuses.panBack !== 'verified'
      ) {
        return {
          success: false,
          error: 'Cannot approve rider: All 4 mandatory personal documents (Aadhaar Front & Back, PAN Front & Back) must be individually verified first.'
        };
      }
    }

    setAllRiderApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'approved',
              timeline: [
                ...(a.timeline || []),
                { action: 'Approved', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), note: 'Application verified and rider account activated.', by: 'Fleet Administrator' }
              ]
            }
          : a
      )
    );
    setRiderOnboardingStatus('approved');
    setIsRiderOnline(false);
    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
    } catch {
      // ignore
    }
    return { success: true };
  };

  const rejectRiderKyc = (appId: string, reason: string) => {
    setAllRiderApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'rejected',
              rejectionReason: reason,
              timeline: [
                ...(a.timeline || []),
                { action: 'Rejected', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), note: reason, by: 'Fleet Administrator' }
              ]
            }
          : a
      )
    );
    setRiderOnboardingStatus('rejected');
  };

  const requestResubmissionRiderKyc = (appId: string, reason: string) => {
    setAllRiderApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'action_required',
              rejectionReason: reason,
              resubmissionNote: reason,
              timeline: [
                ...(a.timeline || []),
                { action: 'Resubmission Requested', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), note: reason, by: 'Fleet Administrator' }
              ]
            }
          : a
      )
    );
    setRiderOnboardingStatus('action_required');
  };

  const loginDemoRider = () => {
    setDemoRiderUser({
      id: 'rdr-701',
      phone: '+91 98234 56789',
      fullName: 'Vikram Singh',
      role: 'rider',
      isDemo: true,
      createdAt: new Date().toISOString()
    });
    setRiderOnboardingStatus('approved');
    setIsRiderOnline(false);
  };

  const resetRiderOnboarding = () => {
    setRiderOnboardingStatus('not_started');
  };

  const saveRiderProfileDetails = (updates: {
    fullName?: string;
    phone?: string;
    email?: string;
    bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-' | '';
    city?: string;
    state?: string;
    residentialAddress?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    vehicleType?: RiderVehicleType;
    vehicleModel?: string;
    vehicleNumber?: string;
    approveOnboarding?: boolean;
  }) => {
    const cleanName = updates.fullName?.trim();
    const cleanPhone = updates.phone?.trim();
    const cleanEmail = updates.email?.trim();

    if (cleanName || cleanPhone || cleanEmail) {
      updateUserProfile({
        ...(cleanName ? { name: cleanName } : {}),
        ...(cleanPhone ? { phone: cleanPhone } : {}),
        ...(cleanEmail ? { email: cleanEmail } : {})
      });
    }

    setPersistedRiderApp((prev: any) => {
      const next = {
        ...(prev || {}),
        ...(cleanName ? { full_name: cleanName } : {}),
        ...(cleanPhone ? { phone: cleanPhone } : {}),
        ...(cleanEmail ? { email: cleanEmail } : {}),
        ...(updates.city !== undefined ? { city: updates.city.trim() } : {}),
        ...(updates.state !== undefined ? { state: updates.state.trim() } : {}),
        ...(updates.bloodGroup !== undefined ? { blood_group: updates.bloodGroup } : {}),
        ...(updates.emergencyContactName !== undefined ? { emergency_contact_name: updates.emergencyContactName.trim() } : {}),
        ...(updates.emergencyContactPhone !== undefined ? { emergency_contact_phone: updates.emergencyContactPhone.trim() } : {}),
        ...(updates.vehicleType !== undefined ? { vehicle_type: updates.vehicleType } : {}),
        ...(updates.vehicleModel !== undefined ? { vehicle_model: updates.vehicleModel.trim() } : {}),
        ...(updates.vehicleNumber !== undefined ? { vehicle_number: updates.vehicleNumber.trim().toUpperCase() } : {})
      };
      try {
        localStorage.setItem('tomattto_rider_profile', JSON.stringify(next));
      } catch {}
      return next;
    });

    setAllRiderApplications((prev) => {
      const targetEmail = cleanEmail || user?.email;
      const targetPhone = cleanPhone || user?.phone || demoRiderUser?.phone;
      const existingIdx = prev.findIndex(
        (a) =>
          (demoRiderUser?.id && a.id === demoRiderUser.id) ||
          (supabaseUser?.id && a.userId === supabaseUser.id) ||
          (targetEmail && a.email && a.email.toLowerCase() === targetEmail.toLowerCase()) ||
          (targetPhone && a.phone === targetPhone)
      );

      if (existingIdx >= 0) {
        const next = [...prev];
        const cur = next[existingIdx];
        next[existingIdx] = {
          ...cur,
          ...(cleanName ? { fullName: cleanName } : {}),
          ...(cleanPhone ? { phone: cleanPhone } : {}),
          ...(cleanEmail ? { email: cleanEmail } : {}),
          ...(updates.bloodGroup ? { bloodGroup: updates.bloodGroup } : {}),
          ...(updates.city !== undefined ? { city: updates.city.trim() } : {}),
          ...(updates.state !== undefined ? { state: updates.state.trim() } : {}),
          ...(updates.residentialAddress !== undefined ? { residentialAddress: updates.residentialAddress.trim() } : {}),
          ...(updates.emergencyContactName !== undefined ? { emergencyContactName: updates.emergencyContactName.trim() } : {}),
          ...(updates.emergencyContactPhone !== undefined ? { emergencyContactPhone: updates.emergencyContactPhone.trim() } : {}),
          ...(updates.vehicleType !== undefined ? { vehicleType: updates.vehicleType } : {}),
          ...(updates.vehicleModel !== undefined ? { vehicleModel: updates.vehicleModel.trim() } : {}),
          ...(updates.vehicleNumber !== undefined ? { vehicleNumber: updates.vehicleNumber.trim().toUpperCase() } : {}),
          ...(updates.approveOnboarding ? { status: 'approved' as const } : {})
        };
        return next;
      }

      const newApp: RiderOnboardingApplication = {
        id: supabaseUser?.id || `rdr-${Date.now()}`,
        applicationRef: `G1-RDR-${Math.floor(1000 + Math.random() * 9000)}`,
        userId: supabaseUser?.id || user?.id,
        fullName: cleanName || user?.name || '',
        profilePhoto: user?.avatarUrl || '',
        phone: cleanPhone || user?.phone || '',
        email: cleanEmail || user?.email || '',
        city: updates.city?.trim() || '',
        state: updates.state?.trim() || '',
        residentialAddress: updates.residentialAddress?.trim() || updates.city?.trim() || '',
        bloodGroup: (updates.bloodGroup || 'O+') as RiderOnboardingApplication['bloodGroup'],
        gender: 'Male',
        dob: '',
        emergencyContactName: updates.emergencyContactName?.trim() || '',
        emergencyContactPhone: updates.emergencyContactPhone?.trim() || '',
        vehicleType: updates.vehicleType || 'Motorcycle',
        vehicleModel: updates.vehicleModel?.trim() || '',
        vehicleNumber: updates.vehicleNumber?.trim().toUpperCase() || '',
        documents: {} as RiderKycDocuments,
        bankDetails: {
          accountHolderName: cleanName || user?.name || '',
          bankName: '',
          accountNumber: '',
          ifscCode: '',
          upiId: ''
        },
        status: updates.approveOnboarding ? 'approved' : 'draft',
        tier: 'bronze',
        submittedAt: new Date().toLocaleDateString()
      };
      return [newApp, ...prev];
    });

    if (updates.approveOnboarding) {
      setRiderOnboardingStatus('approved');
    }
  };

  const verifyRiderQualification = async (
    appId: string,
    status: 'verified' | 'rejected',
    reason?: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (supabase) {
      try {
        const { data, error } = await supabase.rpc('admin_review_rider_qualification', {
          p_application_id: appId,
          p_status: status,
          p_rejection_reason: reason || null
        });
        if (error) {
          console.warn('admin_review_rider_qualification RPC notice:', error.message);
        }
      } catch (e: any) {
        console.warn('Error invoking admin_review_rider_qualification RPC:', e);
      }
    }

    setAllRiderApplications((prev) =>
      prev.map((a) => {
        if (a.id !== appId) return a;
        return {
          ...a,
          education: {
            highestQualification: a.education?.highestQualification || 'High School / 10th Standard',
            ...(a.education || {}),
            qualificationStatus: status,
            qualificationRejectionReason: reason
          }
        };
      })
    );

    return { success: true };
  };

  const fetchAdminRestaurantApplications = async (): Promise<RestaurantPartnerApplication[]> => {
    setIsAppsLoading(true);
    setAppsError(null);
    if (!supabase) {
      setIsAppsLoading(false);
      return allRestaurantApplications;
    }
    try {
      const { data, error } = await supabase
        .from('restaurant_partner_applications')
        .select(`
          *,
          restaurant_partner_financials (*),
          restaurant_partner_documents (*)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Error fetching restaurant applications:', error.message);
        setAppsError(error.message);
        setIsAppsLoading(false);
        return allRestaurantApplications;
      }

      if (Array.isArray(data)) {
        const mappedList: RestaurantPartnerApplication[] = data.map((row: any) => {
          const fin = Array.isArray(row.restaurant_partner_financials) && row.restaurant_partner_financials.length > 0
            ? row.restaurant_partner_financials[0]
            : null;
          const docs = Array.isArray(row.restaurant_partner_documents) ? row.restaurant_partner_documents : [];

          const fssaiRow = docs.find((d: any) => d.doc_type === 'fssai_cert');
          const panRow = docs.find((d: any) => d.doc_type === 'pan_card');
          const gstRow = docs.find((d: any) => d.doc_type === 'gst_cert');
          const chequeRow = docs.find((d: any) => d.doc_type === 'bank_proof');
          const aadhaarFrontRow = docs.find((d: any) => d.doc_type === 'aadhaar_front');
          const aadhaarBackRow = docs.find((d: any) => d.doc_type === 'aadhaar_back');
          const personalPanFrontRow = docs.find((d: any) => d.doc_type === 'pan_front');
          const personalPanBackRow = docs.find((d: any) => d.doc_type === 'pan_back');

          return {
            id: row.id,
            applicationRef: row.application_ref,
            userId: row.user_id,
            status: row.status,
            restaurantName: row.restaurant_name,
            restaurantType: row.restaurant_type || 'Dine-In & Delivery',
            cuisines: row.cuisines || [],
            cuisineTypes: row.cuisines || [],
            description: row.description,
            phone: row.phone,
            email: row.email,
            ownerName: row.manager_name || 'Restaurant Owner',
            managerName: row.manager_name,
            managerPhone: row.manager_phone,
            address: row.address_line1 + (row.address_line2 ? `, ${row.address_line2}` : ''),
            addressLine1: row.address_line1,
            landmark: row.landmark,
            city: row.city,
            pincode: row.postal_code,
            postalCode: row.postal_code,
            openingTime: row.operating_hours?.opening || '10:00 AM',
            closingTime: row.operating_hours?.closing || '11:00 PM',
            operatingDays: row.operating_hours?.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            legalBusinessName: fin?.legal_entity_name || row.restaurant_name,
            legalEntityName: fin?.legal_entity_name || row.restaurant_name,
            businessType: fin?.business_type || 'Sole Proprietorship',
            panNumber: fin?.pan_number_masked,
            panNumberMasked: fin?.pan_number_masked,
            hasGst: fin?.has_gst ?? false,
            gstRegistered: fin?.has_gst ?? false,
            gstin: fin?.gstin,
            fssaiNumber: fin?.fssai_license_number,
            fssaiLicenseNumber: fin?.fssai_license_number,
            fssaiExpiryDate: fin?.fssai_expiry_date,
            bankName: fin?.bank_name,
            bankAccountHolder: fin?.bank_account_holder,
            bankAccountNumberMasked: fin?.bank_account_number_masked,
            bankIfscCode: fin?.bank_ifsc,
            bankAccountType: fin?.bank_account_type,
            bankDetails: {
              accountHolderName: fin?.bank_account_holder,
              bankName: fin?.bank_name,
              accountNumber: fin?.bank_account_number_masked,
              ifscCode: fin?.bank_ifsc,
              accountType: fin?.bank_account_type
            },
            payoutFrequency: fin?.payout_schedule || 'weekly',
            documents: {
              fssaiDoc: fssaiRow?.storage_path,
              fssaiDocName: fssaiRow?.file_name,
              panDoc: panRow?.storage_path,
              panDocName: panRow?.file_name,
              gstDoc: gstRow?.storage_path,
              gstDocName: gstRow?.file_name,
              chequeDoc: chequeRow?.storage_path,
              chequeDocName: chequeRow?.file_name,
              aadhaarFront: aadhaarFrontRow?.storage_path,
              aadhaarFrontName: aadhaarFrontRow?.file_name,
              aadhaarBack: aadhaarBackRow?.storage_path,
              aadhaarBackName: aadhaarBackRow?.file_name,
              personalPanFront: personalPanFrontRow?.storage_path,
              personalPanFrontName: personalPanFrontRow?.file_name,
              personalPanBack: personalPanBackRow?.storage_path,
              personalPanBackName: personalPanBackRow?.file_name
            },
            documentStatuses: {
              fssaiDoc: fssaiRow?.status || (fssaiRow ? 'pending' : undefined),
              panDoc: panRow?.status || (panRow ? 'pending' : undefined),
              gstDoc: gstRow?.status || (gstRow ? 'pending' : undefined),
              chequeDoc: chequeRow?.status || (chequeRow ? 'pending' : undefined),
              aadhaarFront: aadhaarFrontRow?.status || (aadhaarFrontRow ? 'pending' : undefined),
              aadhaarBack: aadhaarBackRow?.status || (aadhaarBackRow ? 'pending' : undefined),
              personalPanFront: personalPanFrontRow?.status || (personalPanFrontRow ? 'pending' : undefined),
              personalPanBack: personalPanBackRow?.status || (personalPanBackRow ? 'pending' : undefined)
            },
            rejectionReason: row.rejection_reason,
            reviewerNotes: row.reviewer_notes,
            submittedAt: row.submitted_at || row.created_at,
            reviewedAt: row.reviewed_at,
            reviewedBy: row.reviewed_by,
            createdAt: row.created_at,
            updatedAt: row.updated_at
          };
        });

        setAllRestaurantApplications(mappedList);
        setIsAppsLoading(false);
        return mappedList;
      }
    } catch (e: any) {
      console.error('Error fetching admin restaurant applications:', e);
      setAppsError(e?.message || 'Failed to fetch restaurant applications');
    } finally {
      setIsAppsLoading(false);
    }
    return allRestaurantApplications;
  };

  const submitRestaurantApplication = async (
    data: any,
    files?: {
      panDocFile?: File;
      fssaiDocFile?: File;
      gstDocFile?: File;
      chequeDocFile?: File;
      aadhaarFrontFile?: File;
      aadhaarBackFile?: File;
      personalPanFrontFile?: File;
      personalPanBackFile?: File;
    }
  ): Promise<{ success: boolean; applicationRef?: string; error?: string }> => {
    if (!data.registrationFeePaid || !data.registrationPaymentId) {
      return {
        success: false,
        error: 'Mandatory ₹499 one-time registration fee payment verification is required to submit partner application.'
      };
    }
    const appRef = `TOM-REST-${Date.now().toString(36).toUpperCase()}`;
    let createdAppId = crypto.randomUUID ? crypto.randomUUID() : `app-${Date.now()}`;

    if (supabase) {
      try {
        const { data: authUser } = await supabase.auth.getUser();
        const userId = authUser?.user?.id || null;

        // 1. Insert application record
        const { data: appRow, error: appError } = await supabase
          .from('restaurant_partner_applications')
          .insert({
            application_ref: appRef,
            user_id: userId,
            restaurant_name: data.restaurantName,
            restaurant_type: data.restaurantType || 'Dine-In & Delivery',
            cuisines: data.cuisineTypes || data.cuisines || [],
            description: data.description || '',
            phone: data.phone,
            email: data.email || null,
            manager_name: data.ownerName || null,
            manager_phone: data.phone,
            address_line1: data.address || '',
            landmark: data.landmark || null,
            city: data.city || 'Bengaluru',
            postal_code: data.pincode || '560001',
            ownership_token_hash: `token_${Date.now()}_${Math.random().toString(36).substring(2)}`,
            status: 'submitted',
            registration_fee_paid: true,
            registration_payment_id: data.registrationPaymentId,
            registration_paid_at: data.registrationPaidAt || new Date().toISOString(),
            starter_kit_status: 'allocated',
            starter_kit_tshirt_size: data.starterKitTshirtSize || 'L',
            operating_hours: {
              opening: data.openingTime || '10:00',
              closing: data.closingTime || '23:00',
              days: data.operatingDays || []
            },
            submitted_at: new Date().toISOString()
          })
          .select()
          .single();

        if (appError) {
          console.warn('Supabase restaurant_partner_applications insert warning:', appError.message);
        } else if (appRow?.id) {
          createdAppId = appRow.id;
        }

        // 2. Insert financial record
        const { error: finError } = await supabase
          .from('restaurant_partner_financials')
          .insert({
            application_id: createdAppId,
            legal_entity_name: data.legalBusinessName || data.legalEntityName || data.restaurantName,
            business_type: data.businessType || 'Sole Proprietorship',
            pan_number_masked: data.panNumber ? `${data.panNumber.slice(0, 2)}••••••${data.panNumber.slice(-2)}` : '••••••••••',
            has_gst: Boolean(data.gstRegistered ?? data.hasGst),
            gstin: data.gstin || null,
            fssai_license_number: data.fssaiNumber || data.fssaiLicenseNumber || 'PENDING',
            fssai_expiry_date: data.fssaiExpiryDate || new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split('T')[0],
            bank_name: data.bankDetails?.bankName || data.bankName || 'HDFC Bank',
            bank_account_holder: data.bankDetails?.accountHolderName || data.bankAccountHolder || data.ownerName || data.restaurantName,
            bank_account_number_masked: data.bankDetails?.accountNumber ? `••••${data.bankDetails.accountNumber.slice(-4)}` : '••••5821',
            bank_ifsc: data.bankDetails?.ifscCode || data.bankIfscCode || 'HDFC0001234',
            bank_account_type: data.bankDetails?.accountType || data.bankAccountType || 'current',
            payout_schedule: data.payoutFrequency === 'daily' ? 'daily' : 'weekly'
          });

        if (finError) {
          console.warn('Supabase restaurant_partner_financials insert warning:', finError.message);
        }

        // 3. Upload & Insert documents
        const docEntries: { type: 'fssai_cert' | 'pan_card' | 'gst_cert' | 'bank_proof' | 'aadhaar_front' | 'aadhaar_back' | 'pan_front' | 'pan_back'; file?: File; previewUrl?: string; name?: string }[] = [
          { type: 'fssai_cert', file: files?.fssaiDocFile, previewUrl: data.documents?.fssaiDoc, name: data.documents?.fssaiDocName || 'fssai_license.pdf' },
          { type: 'pan_card', file: files?.panDocFile, previewUrl: data.documents?.panDoc, name: data.documents?.panDocName || 'pan_card.pdf' },
          { type: 'gst_cert', file: files?.gstDocFile, previewUrl: data.documents?.gstDoc, name: data.documents?.gstDocName || 'gst_certificate.pdf' },
          { type: 'bank_proof', file: files?.chequeDocFile, previewUrl: data.documents?.chequeDoc, name: data.documents?.chequeDocName || 'bank_cheque.pdf' },
          { type: 'aadhaar_front', file: files?.aadhaarFrontFile, previewUrl: data.documents?.aadhaarFront, name: data.documents?.aadhaarFrontName || 'aadhaar_front.jpg' },
          { type: 'aadhaar_back', file: files?.aadhaarBackFile, previewUrl: data.documents?.aadhaarBack, name: data.documents?.aadhaarBackName || 'aadhaar_back.jpg' },
          { type: 'pan_front', file: files?.personalPanFrontFile, previewUrl: data.documents?.personalPanFront, name: data.documents?.personalPanFrontName || 'pan_front.jpg' },
          { type: 'pan_back', file: files?.personalPanBackFile, previewUrl: data.documents?.personalPanBack, name: data.documents?.personalPanBackName || 'pan_back.jpg' }
        ];

        for (const doc of docEntries) {
          let storagePath = doc.previewUrl || '';
          let fileName = doc.name || `${doc.type}.pdf`;

          if (doc.file) {
            const fileExt = doc.file.name.split('.').pop() || 'pdf';
            const cleanFileName = `${createdAppId}/${doc.type}_${Date.now()}.${fileExt}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
              .from('partner-kyc-documents')
              .upload(cleanFileName, doc.file, { upsert: true });

            if (!uploadError && uploadData?.path) {
              storagePath = uploadData.path;
              fileName = doc.file.name;
            }
          }

          if (storagePath) {
            await supabase.from('restaurant_partner_documents').insert({
              application_id: createdAppId,
              doc_type: doc.type,
              storage_bucket: 'partner-kyc-documents',
              storage_path: storagePath,
              file_name: fileName,
              status: 'pending'
            });
          }
        }
      } catch (e: any) {
        console.warn('Error saving restaurant application in Supabase:', e);
      }
    }

    // Local state sync
    const newApp: RestaurantPartnerApplication = {
      id: createdAppId,
      applicationRef: appRef,
      status: 'submitted',
      restaurantName: data.restaurantName,
      restaurantType: data.restaurantType || 'Dine-In & Delivery',
      cuisines: data.cuisineTypes || data.cuisines || [],
      cuisineTypes: data.cuisineTypes || data.cuisines || [],
      description: data.description,
      phone: data.phone,
      email: data.email,
      ownerName: data.ownerName || 'Restaurant Owner',
      address: data.address,
      city: data.city || 'Bengaluru',
      state: data.state || 'Karnataka',
      pincode: data.pincode || '560001',
      legalBusinessName: data.legalBusinessName || data.restaurantName,
      businessType: data.businessType || 'Sole Proprietorship',
      panNumber: data.panNumber,
      panNumberMasked: data.panNumber ? `${data.panNumber.slice(0, 2)}••••••${data.panNumber.slice(-2)}` : '••••••••••',
      hasGst: Boolean(data.gstRegistered ?? data.hasGst),
      gstRegistered: Boolean(data.gstRegistered ?? data.hasGst),
      gstin: data.gstin,
      fssaiNumber: data.fssaiNumber,
      fssaiLicenseNumber: data.fssaiNumber,
      fssaiExpiryDate: data.fssaiExpiryDate,
      bankName: data.bankDetails?.bankName,
      bankAccountHolder: data.bankDetails?.accountHolderName,
      bankAccountNumberMasked: data.bankDetails?.accountNumber ? `••••${data.bankDetails.accountNumber.slice(-4)}` : '••••5821',
      bankIfscCode: data.bankDetails?.ifscCode,
      bankAccountType: data.bankDetails?.accountType,
      bankDetails: data.bankDetails,
      payoutFrequency: data.payoutFrequency || 'weekly',
      documents: data.documents,
      documentStatuses: {
        fssaiDoc: data.documents?.fssaiDoc ? 'pending' : undefined,
        panDoc: data.documents?.panDoc ? 'pending' : undefined,
        gstDoc: data.documents?.gstDoc ? 'pending' : undefined,
        chequeDoc: data.documents?.chequeDoc ? 'pending' : undefined,
        aadhaarFront: data.documents?.aadhaarFront ? 'pending' : undefined,
        aadhaarBack: data.documents?.aadhaarBack ? 'pending' : undefined,
        personalPanFront: data.documents?.personalPanFront ? 'pending' : undefined,
        personalPanBack: data.documents?.personalPanBack ? 'pending' : undefined
      },
      registrationFeePaid: Boolean(data.registrationFeePaid),
      registrationPaymentId: data.registrationPaymentId || '',
      registrationPaidAt: data.registrationPaidAt || new Date().toISOString(),
      starterKitStatus: data.starterKitStatus || 'allocated',
      starterKitTshirtSize: data.starterKitTshirtSize || 'L',
      submittedAt: new Date().toISOString()
    };

    setAllRestaurantApplications((prev) => [newApp, ...prev.filter((a) => a.id !== newApp.id)]);

    try {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } catch {}

    return { success: true, applicationRef: appRef };
  };

  const verifyRestaurantDocument = async (
    appId: string,
    docKey: 'fssaiDoc' | 'panDoc' | 'gstDoc' | 'chequeDoc' | 'aadhaarFront' | 'aadhaarBack' | 'personalPanFront' | 'personalPanBack',
    status: 'verified' | 'rejected',
    reason?: string
  ): Promise<{ success: boolean; error?: string }> => {
    const docTypeMap: Record<string, string> = {
      fssaiDoc: 'fssai_cert',
      panDoc: 'pan_card',
      gstDoc: 'gst_cert',
      chequeDoc: 'bank_proof',
      aadhaarFront: 'aadhaar_front',
      aadhaarBack: 'aadhaar_back',
      personalPanFront: 'pan_front',
      personalPanBack: 'pan_back'
    };
    const docType = docTypeMap[docKey];

    if (supabase) {
      try {
        const { data: authData } = await supabase.auth.getUser();
        const currentUserId = authData?.user?.id || null;
        const { error } = await supabase
          .from('restaurant_partner_documents')
          .update({
            status,
            verified_at: new Date().toISOString(),
            verified_by: currentUserId,
            rejection_reason: status === 'rejected' ? reason || null : null
          })
          .match({ application_id: appId, doc_type: docType });

        if (error) {
          console.warn('Supabase document verification update notice:', error.message);
        }
      } catch (e: any) {
        console.warn('Error updating document verification in Supabase:', e);
      }
    }

    setAllRestaurantApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        return {
          ...app,
          documentStatuses: {
            ...(app.documentStatuses || {}),
            [docKey]: status
          },
          rejectionReason: status === 'rejected' ? reason || app.rejectionReason : app.rejectionReason
        };
      })
    );

    return { success: true };
  };

  const approveRestaurantApplication = async (appId: string): Promise<{ success: boolean; error?: string }> => {
    const app = allRestaurantApplications.find((a) => a.id === appId);
    if (app) {
      if (app.fssaiExpiryDate) {
        const expiry = new Date(app.fssaiExpiryDate);
        if (!isNaN(expiry.getTime()) && expiry < new Date()) {
          return { success: false, error: 'Cannot approve application: FSSAI License is expired.' };
        }
      }

      const docs = app.documents || {};
      const statuses = app.documentStatuses || {};
      const missing: string[] = [];
      if (!docs.aadhaarFront) missing.push('Aadhaar Front');
      if (!docs.aadhaarBack) missing.push('Aadhaar Back');
      if (!docs.personalPanFront) missing.push('Personal PAN Front');
      if (!docs.personalPanBack) missing.push('Personal PAN Back');
      if (!docs.fssaiDoc) missing.push('FSSAI License');
      if (!docs.panDoc) missing.push('Business PAN');
      if (!docs.chequeDoc) missing.push('Bank Proof / Cancelled Cheque');

      if (missing.length > 0) {
        return {
          success: false,
          error: `Cannot approve application: Mandatory compliance documents missing (${missing.join(', ')}).`
        };
      }

      const rejectedDocs = Object.entries(statuses)
        .filter(([_, st]) => st === 'rejected')
        .map(([k]) => k);
      if (rejectedDocs.length > 0) {
        return {
          success: false,
          error: `Cannot approve application: Documents marked as rejected (${rejectedDocs.join(', ')}).`
        };
      }

      const mandatory4 = ['aadhaarFront', 'aadhaarBack', 'personalPanFront', 'personalPanBack'];
      const unverifiedMandatory = mandatory4.filter((key) => (statuses as Record<string, string | undefined>)[key] !== 'verified');
      if (unverifiedMandatory.length > 0) {
        return {
          success: false,
          error: `Cannot approve application: All 4 mandatory personal documents (Aadhaar Front & Back, PAN Front & Back) must be individually verified first (${unverifiedMandatory.join(', ')} pending).`
        };
      }
    }

    if (supabase) {
      try {
        const { data, error } = await supabase.rpc('admin_review_restaurant_application', {
          p_application_id: appId,
          p_action: 'approve',
          p_rejection_reason: null,
          p_reviewer_notes: 'Approved via Admin Panel'
        });

        if (error) {
          console.warn('admin_review_restaurant_application RPC notice:', error.message);
        } else if (data && !data.success) {
          return { success: false, error: data.message || 'RPC rejection' };
        }
      } catch (err: any) {
        console.warn('Error invoking admin_review_restaurant_application RPC:', err);
      }
    }

    setAllRestaurantApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'approved',
              reviewedAt: new Date().toISOString()
            }
          : a
      )
    );

    if (app) {
      setRestaurants((prev) => {
        const exists = prev.some((r) => r.name.toLowerCase() === app.restaurantName.toLowerCase());
        if (exists) return prev;
        const newRest: Restaurant = {
          id: `rest-${app.id.slice(0, 8)}`,
          name: app.restaurantName,
          slug: app.restaurantName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          tagline: 'Freshly prepared delicacies',
          description: app.description || 'Authentic regional and specialty dishes',
          rating: 4.8,
          ratingCount: 1,
          prepTimeMinutes: 25,
          costForTwo: app.estimatedCostForTwo || 500,
          isPureVeg: Boolean(app.pureVeg),
          isOpen: true,
          distanceKm: 2.5,
          cuisines: app.cuisines && app.cuisines.length > 0 ? app.cuisines : ['North Indian', 'Biryani'],
          address: app.address || `${app.city}, ${app.state || ''}`,
          coverImage: app.coverImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80',
          categories: [
            {
              id: 'cat-1',
              restaurantId: `rest-${app.id.slice(0, 8)}`,
              name: 'Recommended',
              sortOrder: 1,
              items: [
                {
                  id: `dish-${Date.now()}-1`,
                  restaurantId: `rest-${app.id.slice(0, 8)}`,
                  categoryId: 'cat-1',
                  name: 'Signature Platter',
                  description: 'Authentic chef special delicacy made with fresh ingredients',
                  price: 299,
                  dietary: app.pureVeg ? 'veg' : 'non_veg',
                  isBestseller: true,
                  isInStock: true,
                  imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop&q=80'
                }
              ]
            }
          ],
          commissionRate: 18,
          status: 'active'
        };
        return [...prev, newRest];
      });
    }

    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
    } catch {}

    return { success: true };
  };

  const rejectRestaurantApplication = async (appId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    if (!reason || reason.trim().length === 0) {
      return { success: false, error: 'Rejection reason is required.' };
    }

    if (supabase) {
      try {
        const { data, error } = await supabase.rpc('admin_review_restaurant_application', {
          p_application_id: appId,
          p_action: 'reject',
          p_rejection_reason: reason.trim(),
          p_reviewer_notes: 'Rejected via Admin Panel'
        });
        if (error) {
          console.warn('admin_review_restaurant_application reject RPC notice:', error.message);
        } else if (data && !data.success) {
          return { success: false, error: data.message || 'RPC rejection' };
        }
      } catch (err: any) {
        console.warn('Error invoking admin_review_restaurant_application RPC:', err);
      }
    }

    setAllRestaurantApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'rejected',
              rejectionReason: reason.trim(),
              reviewedAt: new Date().toISOString()
            }
          : a
      )
    );

    return { success: true };
  };

  const requestResubmissionRestaurantApplication = async (appId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    if (!reason || reason.trim().length === 0) {
      return { success: false, error: 'Resubmission reason is required.' };
    }

    if (supabase) {
      try {
        const { data, error } = await supabase.rpc('admin_review_restaurant_application', {
          p_application_id: appId,
          p_action: 'action_required',
          p_rejection_reason: reason.trim(),
          p_reviewer_notes: 'Action required requested via Admin Panel'
        });
        if (error) {
          console.warn('admin_review_restaurant_application resubmit RPC notice:', error.message);
        } else if (data && !data.success) {
          return { success: false, error: data.message || 'RPC rejection' };
        }
      } catch (err: any) {
        console.warn('Error invoking admin_review_restaurant_application RPC:', err);
      }
    }

    setAllRestaurantApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'action_required',
              rejectionReason: reason.trim(),
              reviewedAt: new Date().toISOString()
            }
          : a
      )
    );

    return { success: true };
  };

  const refreshAllApplications = async (): Promise<void> => {
    await Promise.all([
      fetchAdminRestaurantApplications(),
      supabaseUser ? fetchUserRiderApplication(supabaseUser.id) : Promise.resolve(null)
    ]);
  };

  useEffect(() => {
    fetchAdminRestaurantApplications();
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('admin_restaurant_apps_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'restaurant_partner_applications' }, () => {
        fetchAdminRestaurantApplications();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'restaurant_partner_documents' }, () => {
        fetchAdminRestaurantApplications();
      })
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, []);

  const triggerSimulatedCustomerOrder = () => {
    if (!restaurants || restaurants.length === 0 || !restaurants[0]?.categories?.[0]?.items?.[0]) return;
    const dish = restaurants[0].categories[0].items[0];
    const demoOrder: Order = {
      id: `TOM-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: user?.name && user.name.trim() !== '' ? user.name : 'Customer',
      customerPhone: user?.phone && user.phone.trim() !== '' ? user.phone : '',
      restaurant: restaurants[0],
      items: [
        {
          id: `sim-item-${Date.now()}`,
          menuItem: dish,
          quantity: 2,
          itemTotal: dish.price * 2
        }
      ],
      itemTotal: dish.price * 2,
      totalAmount: dish.price * 2 + PRICING_CONFIG.CUSTOMER_DELIVERY_FEE + PRICING_CONFIG.CUSTOMER_PLATFORM_FEE + Math.round(dish.price * 2 * 0.05) + 20,
      deliveryFee: PRICING_CONFIG.CUSTOMER_DELIVERY_FEE,
      platformFee: PRICING_CONFIG.CUSTOMER_PLATFORM_FEE,
      taxAmount: Math.round(dish.price * 2 * 0.05),
      tipAmount: 20,
      discountAmount: 0,
      paymentMethod: 'upi',
      status: 'placed',
      createdAt: 'Just now',
      deliveryAddress: {
        label: 'Home',
        addressLine: selectedAddress || userAddresses[0]?.line || 'Customer Delivery Address'
      },
      pickupOtp: `${Math.floor(1000 + Math.random() * 9000)}`,
      deliveryOtp: `${Math.floor(1000 + Math.random() * 9000)}`,
      estimatedDeliveryTime: '22 mins'
    };
    setIncomingOrder(demoOrder);
    setPartnerOrders((prev) => [demoOrder, ...prev]);
    setAllOrders((prev) => [demoOrder, ...prev]);
  };

  const triggerSimulatedDeliveryRequest = () => {
    if (!restaurants || restaurants.length === 0 || !restaurants[0]?.categories?.[0]?.items?.[0]) return;
    const dish = restaurants[0].categories[0].items[0];
    const demoReq: Order = {
      id: `TOM-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: user?.name && user.name.trim() !== '' ? user.name : 'Customer',
      customerPhone: user?.phone && user.phone.trim() !== '' ? user.phone : '',
      restaurant: restaurants[0],
      items: [
        {
          id: `req-item-${Date.now()}`,
          menuItem: dish,
          quantity: 1,
          itemTotal: dish.price
        }
      ],
      itemTotal: dish.price,
      totalAmount: dish.price + PRICING_CONFIG.CUSTOMER_DELIVERY_FEE + PRICING_CONFIG.CUSTOMER_PLATFORM_FEE + Math.round(dish.price * 0.05) + 10,
      deliveryFee: PRICING_CONFIG.CUSTOMER_DELIVERY_FEE,
      platformFee: PRICING_CONFIG.CUSTOMER_PLATFORM_FEE,
      taxAmount: Math.round(dish.price * 0.05),
      tipAmount: 30,
      discountAmount: 0,
      paymentMethod: 'upi',
      status: 'preparing',
      deliveryOtp: '7412',
      pickupOtp: '8910',
      createdAt: 'Just now',
      deliveryAddress: {
        label: 'Delivery Address',
        addressLine: selectedAddress || userAddresses[0]?.line || 'Customer Delivery Address'
      },
      estimatedDeliveryTime: '26 mins'
    };
    setRiderDeliveryRequest(demoReq);
  };

  // Demo walkthrough steps
  const DEMO_FLOW: {
    appMode: AppMode;
    customerScreen?: CustomerScreen;
    action?: () => void;
  }[] = [
    {
      appMode: 'customer',
      customerScreen: 'splash'
    },
    {
      appMode: 'customer',
      customerScreen: 'home'
    },
    {
      appMode: 'customer',
      customerScreen: 'search'
    },
    {
      appMode: 'customer',
      customerScreen: 'restaurant',
      action: () => {
        if (restaurants.length > 0) {
          setSelectedRestaurant(restaurants[0]);
        }
      }
    },
    {
      appMode: 'customer',
      customerScreen: 'cart',
      action: () => {
        if (cart.length === 0 && restaurants.length > 0 && (restaurants[0].categories?.[0]?.items?.length ?? 0) >= 2) {
          addToCart(restaurants[0].categories[0].items[0]);
          addToCart(restaurants[0].categories[0].items[1]);
        }
      }
    },
    {
      appMode: 'customer',
      customerScreen: 'order_tracking',
      action: () => {
        if (!currentOrder) {
          placeOrder('upi');
        }
      }
    },
    {
      appMode: 'partner',
      action: () => {
        // Partner app view
      }
    },
    {
      appMode: 'rider',
      action: () => {
        // Rider app view
      }
    },
    {
      appMode: 'admin',
      action: () => {
        // Admin operations view
      }
    }
  ];

  const startDemo = () => {
    setIsDemoActive(true);
    setDemoStep(1);
    applyDemoStep(1);
  };

  const applyDemoStep = (stepNumber: number) => {
    const config = DEMO_FLOW[stepNumber - 1];
    if (config) {
      setAppMode(config.appMode);
      if (config.customerScreen) {
        setCustomerScreen(config.customerScreen);
      }
      if (config.action) {
        config.action();
      }
    }
  };

  const nextDemoStep = () => {
    const next = demoStep + 1;
    if (next <= DEMO_FLOW.length) {
      setDemoStep(next);
      applyDemoStep(next);
    } else {
      stopDemo();
    }
  };

  const prevDemoStep = () => {
    const prev = demoStep - 1;
    if (prev >= 1) {
      setDemoStep(prev);
      applyDemoStep(prev);
    }
  };

  const stopDemo = () => {
    setIsDemoActive(false);
    setDemoStep(0);
  };

  return (
    <TomatttoContext.Provider
      value={{
        appMode,
        setAppMode,
        isDarkMode,
        toggleDarkMode,
        language,
        setLanguage,
        t,
        isPhoneFrame,
        setIsPhoneFrame,
        customerScreen,
        setCustomerScreen,
        restaurants,
        isRestaurantsLoading,
        restaurantsError,
        refreshRestaurants,
        selectedRestaurant,
        setSelectedRestaurant,
        customizingItem,
        setCustomizingItem,
        cart,
        addToCart,
        updateQuantity,
        clearCart,
        cartTotal,
        itemCount,
        appliedCoupon,
        couponErrorMessage,
        applyCoupon,
        removeCoupon,
        currentOrder,
        setCurrentOrder,
        allOrders,
        isLoggedIn,
        loginUser,
        logoutUser,
        user,
        updateUserProfile,
        supabaseSession,
        supabaseUser,
        demoRiderUser,
        setDemoRiderUser,
        activeRiderApplicant,
        isSupabaseLoading,
        signOutSupabase,
        initializeRiderProfile,
        selectedAddress,
        setSelectedAddress,
        userAddresses,
        addAddress,
        deleteAddress,
        setDefaultAddress,
        favorites,
        toggleFavorite,
        isFavorite,
        walletBalance,
        walletTransactions,
        topUpWallet,
        creditRefund,
        notifications,
        unreadNotificationCount,
        markNotificationRead,
        markAllNotificationsRead,
        reviews,
        submitOrderReview,
        getOrderReview,
        riderMessages,
        sendRiderMessage,
        supportMessages,
        sendSupportMessage,
        searchQuery,
        setSearchQuery,
        selectedCuisine,
        setSelectedCuisine,
        vegOnlyFilter,
        setVegOnlyFilter,
        dietaryFilter,
        setDietaryFilter,
        selectedTip,
        setSelectedTip,
        placeOrder,
        isPlacingOrder,
        orderError,
        incomingOrder,
        partnerOrders,
        partnerSession,
        selectedPartnerRestaurant,
        partnerRestaurants,
        loginPartner,
        logoutPartner,
        switchPartnerRestaurant,
        partnerAcceptOrder,
        partnerStartPreparing,
        partnerMarkReady,
        partnerRejectOrder,
        partnerCancelOrder,
        menuStockMap,
        toggleItemStock,
        addMenuItem,
        updateMenuItem,
        coupons,
        addCoupon,
        updateRestaurantCommission,
        toggleRestaurantStatus,
        updateRestaurantDetails,
        deleteMenuItem,
        isRiderOnline,
        setIsRiderOnline,
        riderTier,
        riderWorkingHours,
        riderCompletedOrdersCount,
        tierConfigurations,
        updateTierConfig,
        recalculateRiderTier,
        calculateOrderPayoutForTier,
        activeSelfiePrompt,
        selfieVerifications,
        promptSelfieVerification,
        submitSelfieVerification,
        dismissSelfieVerification,
        riderDeliveryRequest,
        activeRiderOrder,
        availableRiderOrders,
        riderStep,
        setRiderStep,
        riderAcceptDelivery,
        riderRejectDelivery,
        riderArriveAtRestaurant,
        riderVerifyPickup,
        riderArriveAtCustomer,
        riderCompleteDelivery,
        riderEarningsToday,
        riderTripsToday,
        completedRiderTrips,
        riderOnboardingStatus,
        setRiderOnboardingStatus,
        persistedRiderApp,
        fetchUserRiderApplication,
        allRiderApplications,
        submitRiderOnboarding,
        approveRiderKyc,
        rejectRiderKyc,
        requestResubmissionRiderKyc,
        verifyRiderDocument,
        loginDemoRider,
        resetRiderOnboarding,
        saveRiderProfileDetails,
        verifyRiderQualification,
        riderTickets,
        createRiderTicket,
        replyToRiderTicket,
        updateRiderTicketStatus,
        refreshRiderTickets,
        riderGearCatalog,
        riderGearOrders,
        placeRiderGearOrder,
        updateRiderGearOrderStatus,
        updateRiderGearProduct,
        addRiderGearProduct,
        operationalZones,
        exclusiveZoneMode,
        setExclusiveZoneMode,
        addOperationalZone,
        updateOperationalZone,
        deleteOperationalZone,
        checkZoneServiceability,
        deleteCoupon,
        updateOrderStatusAdmin,
        allRestaurantApplications,
        isAppsLoading,
        appsError,
        fetchAdminRestaurantApplications,
        submitRestaurantApplication,
        approveRestaurantApplication,
        rejectRestaurantApplication,
        requestResubmissionRestaurantApplication,
        verifyRestaurantDocument,
        refreshAllApplications,
        triggerSimulatedCustomerOrder,
        triggerSimulatedDeliveryRequest,
        demoStep,
        isDemoActive,
        startDemo,
        nextDemoStep,
        prevDemoStep,
        stopDemo
      }}
    >
      {children}
    </TomatttoContext.Provider>
  );
};

export const useTomattto = () => {
  const context = useContext(TomatttoContext);
  if (!context) {
    throw new Error('useTomattto must be used within a TomatttoProvider');
  }
  return context;
};
