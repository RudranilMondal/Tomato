import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { useTomattto } from '../../context/TomatttoContext';
import { RouteLoadingFallback } from '../common/LoadingFallback';
import { LaunchSplash } from '../customer/LaunchSplash';
import { UserAvatar } from '../common/UserAvatar';

// Lazy-loaded heavy rider modules
const RiderOnboardingWizard = lazy(() =>
  import('./RiderOnboardingWizard').then((m) => ({ default: m.RiderOnboardingWizard }))
);
const RiderSelfieModal = lazy(() =>
  import('./RiderSelfieModal').then((m) => ({ default: m.RiderSelfieModal }))
);
import { RiderRouteModal } from './RiderRouteModal';
import { RiderProofModal } from './RiderProofModal';
import { RiderEarningsModal } from './RiderEarningsModal';
import { RiderSosModal } from './RiderSosModal';
import { RiderTripsModal } from './RiderTripsModal';
import { RiderKycModal } from './RiderKycModal';
import { RiderProfileModal } from './RiderProfileModal';
import { RiderAuthModal } from './RiderAuthModal';
import { UnifiedAuthModal } from '../auth/UnifiedAuthModal';
import { RiderWelcomeScreen } from './RiderWelcomeScreen';
import { RiderApplicationStatusScreen } from './RiderApplicationStatusScreen';
import { RiderSection, RIDER_NAV_ITEMS } from './riderNavigation';
import { RiderBottomNav } from './RiderBottomNav';
import { RiderCompleteProfileModal } from './RiderCompleteProfileModal';
import { RiderDashboardSection } from './sections/RiderDashboardSection';
import { RiderRequestsSection } from './sections/RiderRequestsSection';
import { RiderActiveRideSection } from './sections/RiderActiveRideSection';
import { RiderEarningsSection } from './sections/RiderEarningsSection';
import { RiderDocumentsSection } from './sections/RiderDocumentsSection';
import { RiderSupportSection } from './sections/RiderSupportSection';
import { RiderProfileSection } from './sections/RiderProfileSection';
import { RiderIdCardSection } from './sections/RiderIdCardSection';
import { RiderAgreementSection } from './sections/RiderAgreementSection';
import { RiderStoreSection } from './sections/RiderStoreSection';
import {
  Menu,
  Bike,
  Power,
  Navigation,
  CheckCircle2,
  Phone,
  MapPin,
  Clock,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  Star,
  ArrowRight,
  ShieldAlert,
  Camera,
  Map,
  FileCheck,
  ClipboardList,
  Flame,
  Zap,
  Award,
  Fuel,
  Sparkles,
  UserCheck,
  RefreshCw,
  User,
  UserPlus,
  AlertCircle,
  AlertTriangle,
  Store,
  Check,
  ChevronDown,
  ChevronUp,
  X,
  LogOut
} from 'lucide-react';

export const RiderApp: React.FC = () => {
  const {
    isRiderOnline,
    setIsRiderOnline,
    riderDeliveryRequest,
    activeRiderOrder,
    availableRiderOrders,
    riderStep,
    riderAcceptDelivery,
    riderRejectDelivery,
    riderArriveAtRestaurant,
    riderVerifyPickup,
    riderArriveAtCustomer,
    riderCompleteDelivery,
    riderEarningsToday,
    riderTripsToday,
    completedRiderTrips,
    triggerSimulatedDeliveryRequest,
    currentOrder,
    riderOnboardingStatus,
    resetRiderOnboarding,
    supabaseSession,
    supabaseUser,
    activeRiderApplicant,
    demoRiderUser,
    signOutSupabase,
    allRiderApplications,
    loginDemoRider,
    setAppMode,
    riderTier,
    riderWorkingHours,
    riderCompletedOrdersCount,
    tierConfigurations,
    activeSelfiePrompt,
    promptSelfieVerification,
    submitSelfieVerification,
    dismissSelfieVerification,
    user,
    persistedRiderApp,
    saveRiderProfileDetails,
    setRiderOnboardingStatus
  } = useTomattto();

  const [isRegistering, setIsRegistering] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
  const [isProofModalOpen, setIsProofModalOpen] = useState(false);
  const [isEarningsModalOpen, setIsEarningsModalOpen] = useState(false);
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);
  const [isTripsModalOpen, setIsTripsModalOpen] = useState(false);
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isOnboardingPreview, setIsOnboardingPreview] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<RiderSection>('dashboard');
  const [isCompleteProfileOpen, setIsCompleteProfileOpen] = useState(false);
  const [showLaunchSplash, setShowLaunchSplash] = useState(true);

  // Scope Rider royal-purple theme (#390069) without affecting Customer, Partner, or Admin
  // and request all required runtime permissions (Camera, Location, Microphone, Notifications) on opening
  useEffect(() => {
    document.documentElement.setAttribute('data-portal', 'rider');
    try {
      (window as any).G1NativeSystem?.setLightStatusBar(true);
    } catch {}

    // Request all permissions on Rider app opening
    try {
      (window as any).G1NativeSystem?.requestAllPermissions?.();
    } catch {}
    if (Capacitor.isNativePlatform()) {
      Geolocation.requestPermissions().catch(() => {});
    } else if (typeof navigator !== 'undefined') {
      try {
        navigator.geolocation?.getCurrentPosition?.(() => {}, () => {});
      } catch {}
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    return () => {
      document.documentElement.removeAttribute('data-portal');
    };
  }, []);

  const handleRiderBack = useCallback((): boolean => {
    if (isCompleteProfileOpen) { return true; }
    if (isAuthModalOpen) { setIsAuthModalOpen(false); return true; }
    if (isOnboardingOpen) { setIsOnboardingOpen(false); return true; }
    if (isProfileModalOpen) { setIsProfileModalOpen(false); return true; }
    if (isKycModalOpen) { setIsKycModalOpen(false); return true; }
    if (isTripsModalOpen) { setIsTripsModalOpen(false); return true; }
    if (isSosModalOpen) { setIsSosModalOpen(false); return true; }
    if (isEarningsModalOpen) { setIsEarningsModalOpen(false); return true; }
    if (isProofModalOpen) { setIsProofModalOpen(false); return true; }
    if (isRouteModalOpen) { setIsRouteModalOpen(false); return true; }
    if (isRegistering) { setIsRegistering(false); return true; }
    if (activeSection !== 'dashboard') { setActiveSection('dashboard'); return true; }
    return false;
  }, [
    isCompleteProfileOpen, isAuthModalOpen, isOnboardingOpen, isProfileModalOpen,
    isKycModalOpen, isTripsModalOpen, isSosModalOpen, isEarningsModalOpen,
    isProofModalOpen, isRouteModalOpen, isRegistering, activeSection
  ]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let handle: { remove: () => Promise<void> } | null = null;
    CapApp.addListener('backButton', () => {
      if (!handleRiderBack()) {
        CapApp.minimizeApp();
      }
    }).then((h) => { handle = h; });
    return () => { handle?.remove(); };
  }, [handleRiderBack]);

  const order = activeRiderOrder || riderDeliveryRequest || currentOrder;
  const riderName =
    activeRiderApplicant?.fullName ||
    persistedRiderApp?.full_name ||
    user?.name ||
    'Delivery Partner';
  const pendingRequestsCount =
    (riderDeliveryRequest ? 1 : 0) + (availableRiderOrders?.length || 0);
  const activeNavItem =
    RIDER_NAV_ITEMS.find((item) => item.id === activeSection) || RIDER_NAV_ITEMS[0];

  const formatDeliveryAddress = (addr: any): string => {
    if (!addr) return 'Customer Address';
    if (typeof addr === 'string') return addr;
    return `${addr.addressLine || ''}${addr.landmark ? `, ${addr.landmark}` : ''}${addr.label ? ` (${addr.label})` : ''}`;
  };

  const getOrderPayout = (ord: any) => {
    const base = 45;
    const dist = 15;
    const surge = 15;
    const tip = typeof ord?.tipAmount === 'number' ? ord.tipAmount : 30;
    return base + dist + surge + tip;
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleAccept = (orderId?: string) => {
    const res = riderAcceptDelivery(orderId);
    if (res.success) {
      setToast({ type: 'success', message: 'Delivery accepted! Step 1: Heading to restaurant.' });
      setOtpError('');
      setEnteredOtp('');
      setActiveSection('active_ride');
    } else {
      setToast({ type: 'error', message: res.error || 'Failed to accept delivery.' });
    }
  };

  const handleReject = (orderId?: string) => {
    riderRejectDelivery(orderId);
    setToast({ type: 'info', message: 'Delivery passed.' });
  };

  const handleArriveAtRestaurant = () => {
    const res = riderArriveAtRestaurant();
    if (res.success) {
      setToast({ type: 'success', message: 'Arrived at kitchen! Step 2: Show pickup OTP to chef and collect bag.' });
    } else {
      setToast({ type: 'error', message: res.error || 'Failed to update arrival.' });
    }
  };

  const handleVerifyPickup = () => {
    const res = riderVerifyPickup();
    if (res.success) {
      setToast({ type: 'success', message: 'Food picked up! Step 3: Out for delivery to customer.' });
    } else {
      setToast({ type: 'error', message: res.error || 'Failed to confirm pickup.' });
    }
  };

  const handleArriveAtCustomer = () => {
    const res = riderArriveAtCustomer();
    if (res.success) {
      setToast({ type: 'success', message: 'Arrived at customer doorstep! Step 4: Collect delivery OTP.' });
    } else {
      setToast({ type: 'error', message: res.error || 'Failed to update arrival.' });
    }
  };

  const handleCompleteDelivery = () => {
    if (!enteredOtp.trim()) {
      setOtpError('Please enter the 4-digit delivery verification OTP provided by the customer.');
      return;
    }

    const res = riderCompleteDelivery(enteredOtp);
    if (res.success) {
      setEnteredOtp('');
      setOtpError('');
      setToast({ type: 'success', message: 'Delivery completed successfully! Payout credited to today’s earnings.' });
    } else {
      setOtpError(res.error || 'Invalid delivery OTP. Please verify the code with the customer.');
    }
  };

  if (showLaunchSplash) {
    return (
      <LaunchSplash
        imageSrc="/splash-rider.jpg"
        title="G1 Bites Rider"
        subtitle="Deliver Freshness, Earn Every Trip"
        accentGradient="linear-gradient(180deg, rgba(92, 1, 34, 0.86) 0%, rgba(58, 0, 21, 0.95) 100%)"
        durationMs={3000}
        onFinish={() => setShowLaunchSplash(false)}
      />
    );
  }

  // 1. If currently in registration wizard flow:
  if (isRegistering) {
    return (
      <div style={{ flex: 1, height: '100%', overflowY: 'auto' }}>
        <Suspense fallback={<RouteLoadingFallback label="Loading Rider Onboarding..." />}>
          <RiderOnboardingWizard
            onBack={() => setIsRegistering(false)}
            onSuccess={() => {
              setIsRegistering(false);
            }}
          />
        </Suspense>
      </div>
    );
  }

  // 2. If rider is NOT approved:
  if (riderOnboardingStatus !== 'approved') {
    // A. Not started: Show dedicated Rider Welcome / Registration Entry Screen
    if (riderOnboardingStatus === 'not_started') {
      return (
        <div style={{ flex: 1, height: '100%', overflowY: 'auto' }}>
          <RiderWelcomeScreen
            onRegister={() => setIsRegistering(true)}
            onLogin={() => setIsAuthModalOpen(true)}
            onQuickDemoLogin={() => {
              loginDemoRider();
              setToast({ type: 'success', message: 'Logged in as Vikram Singh (Approved Demo Rider)' });
            }}
          />
          <UnifiedAuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            role="rider"
            onSuccess={(authData) => {
              setIsAuthModalOpen(false);
              const loggedEmail = authData?.user?.email || user?.email;
              const loggedPhone = authData?.user?.phoneNumber || authData?.user?.phone || user?.phone;
              const existingApp = allRiderApplications.find(
                (a) =>
                  !a.isDemo &&
                  ((loggedEmail && a.email?.toLowerCase() === loggedEmail.toLowerCase()) ||
                    (loggedPhone && a.phone === loggedPhone))
              );
              const hasRequiredDetails = Boolean(
                existingApp?.fullName &&
                  existingApp?.phone &&
                  existingApp?.city &&
                  existingApp?.bloodGroup
              );
              if (hasRequiredDetails && existingApp) {
                setRiderOnboardingStatus('approved');
                setToast({ type: 'success', message: `Welcome back, ${existingApp.fullName}!` });
              } else {
                setIsCompleteProfileOpen(true);
              }
            }}
          />
          <RiderCompleteProfileModal
            isOpen={isCompleteProfileOpen}
            initialData={{
              fullName: user?.name && user.name !== 'Valued Customer' ? user.name : '',
              phone: user?.phone || '',
              email: user?.email || ''
            }}
            onSave={(details) => {
              saveRiderProfileDetails({ ...details, approveOnboarding: true });
              setIsCompleteProfileOpen(false);
              setToast({ type: 'success', message: `Welcome, ${details.fullName}! Rider profile saved.` });
            }}
          />
        </div>
      );
    }

    // B. Application in progress (under_review, submitted, in_review, action_required, rejected, draft):
    const currentApp =
      allRiderApplications.find(
        (a) =>
          (activeRiderApplicant?.phone && a.phone === activeRiderApplicant.phone) ||
          a.status === riderOnboardingStatus
      ) || allRiderApplications[0];

    return (
      <div style={{ flex: 1, height: '100%', overflowY: 'auto' }}>
        <RiderApplicationStatusScreen
          status={riderOnboardingStatus}
          application={currentApp}
          onResume={() => setIsRegistering(true)}
          onResubmit={() => setIsRegistering(true)}
          onSwitchAccount={() => {
            signOutSupabase();
            resetRiderOnboarding();
          }}
          onRefresh={() => {
            setToast({ type: 'info', message: 'Checked latest application status.' });
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
        backgroundColor: 'var(--color-bg)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}
    >
      {/* Rider Header with Hamburger Menu and Persistent Controls */}
      <header
        style={{
          background: 'linear-gradient(135deg, #3A0015 0%, #5C0122 100%)',
          color: '#FFFFFF',
          padding: '12px 14px',
          boxShadow: 'var(--shadow-sm)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          flexShrink: 0,
          zIndex: 30
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          {/* Left: G1 Bites Brand Badge + Section Title & Live Context Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                overflow: 'hidden',
                flexShrink: 0,
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)'
              }}
              title="G1 Bites Rider"
            >
              <img
                src="/logo-rider.png"
                alt="G1 Bites"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
                <h4
                  style={{
                    fontSize: '15px',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    margin: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {activeNavItem.label}
                </h4>
                {activeSection === 'requests' && pendingRequestsCount > 0 && (
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      backgroundColor: 'var(--color-primary)',
                      color: '#FFF',
                      padding: '1px 6px',
                      borderRadius: '10px',
                      flexShrink: 0
                    }}
                  >
                    {pendingRequestsCount} new
                  </span>
                )}
                {activeSection === 'active_ride' && activeRiderOrder && (
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      backgroundColor: 'var(--color-veg)',
                      color: '#FFF',
                      padding: '1px 6px',
                      borderRadius: '10px',
                      flexShrink: 0
                    }}
                  >
                    Step {riderStep}/4
                  </span>
                )}
              </div>
              <p
                style={{
                  fontSize: '11px',
                  color: '#9CA3AF',
                  margin: '1px 0 0',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {riderName} • <span style={{ textTransform: 'capitalize' }}>{riderTier}</span>
              </p>
            </div>
          </div>

          {/* Right: Quick Help & Safety, Duty Switch, Profile Shortcut */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            {/* Dedicated Help & Safety Section button */}
            <button
              onClick={() => setActiveSection('support')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 10px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: activeSection === 'support' ? 'var(--color-primary)' : 'rgba(231, 76, 60, 0.16)',
                color: activeSection === 'support' ? '#FFFFFF' : '#FF6B6B',
                border: activeSection === 'support' ? 'none' : '1px solid rgba(231, 76, 60, 0.35)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
              title="Help Center, SOS, Ambulance, Police & Insurance"
            >
              <ShieldAlert size={12} />
              <span>Help</span>
            </button>

            {/* Shift Toggle */}
            <button
              onClick={() => setIsRiderOnline(!isRiderOnline)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 11px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: isRiderOnline ? 'var(--color-veg)' : 'rgba(255, 255, 255, 0.12)',
                color: '#FFFFFF',
                border: isRiderOnline ? 'none' : '1px solid rgba(255, 255, 255, 0.2)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <Power size={12} />
              <span>{isRiderOnline ? 'ON DUTY' : 'OFFLINE'}</span>
            </button>

            {/* Profile Avatar Quick Switch */}
            <button
              type="button"
              onClick={() => setActiveSection('profile')}
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: activeSection === 'profile' ? '2px solid var(--color-primary)' : '2px solid rgba(255, 255, 255, 0.2)',
                padding: 0,
                overflow: 'hidden',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                flexShrink: 0
              }}
              title="My Profile"
            >
              <UserAvatar
                src={user?.avatarUrl}
                name={riderName}
                size={34}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body with Active Section Container */}
      <main
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          padding: '16px 16px max(28px, env(safe-area-inset-bottom)) 16px'
        }}
        className="no-scrollbar"
      >
        {/* Feedback Toast Notification */}
        {toast && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: toast.type === 'success' ? 'rgba(46, 204, 113, 0.15)' : 'rgba(231, 76, 60, 0.15)',
              border: `1px solid ${toast.type === 'success' ? 'var(--color-veg)' : '#E74C3C'}`,
              color: toast.type === 'success' ? '#2ECC71' : '#E74C3C',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => setToast(null)}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: '2px' }}
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* 1. Dashboard Section */}
        {activeSection === 'dashboard' && (
          <RiderDashboardSection
            onNavigate={(sec) => setActiveSection(sec)}
            isRiderOnline={isRiderOnline}
            setIsRiderOnline={setIsRiderOnline}
            activeRiderOrder={activeRiderOrder}
            availableRiderOrders={availableRiderOrders}
            riderDeliveryRequest={riderDeliveryRequest}
            riderStep={String(riderStep)}
            getOrderPayout={getOrderPayout}
            riderEarningsToday={riderEarningsToday}
            riderTripsToday={riderTripsToday}
            riderTier={riderTier}
            riderWorkingHours={riderWorkingHours}
            riderCompletedOrdersCount={riderCompletedOrdersCount}
            promptSelfieVerification={() => promptSelfieVerification('order_assignment')}
            activeSelfiePrompt={!!activeSelfiePrompt}
            riderOnboardingStatus={riderOnboardingStatus}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
          />
        )}

        {/* 2. Ride Requests Section */}
        {activeSection === 'requests' && (
          <RiderRequestsSection
            isRiderOnline={isRiderOnline}
            setIsRiderOnline={setIsRiderOnline}
            availableRiderOrders={availableRiderOrders}
            riderDeliveryRequest={riderDeliveryRequest}
            activeRiderOrder={activeRiderOrder}
            expandedOrderId={expandedOrderId}
            setExpandedOrderId={setExpandedOrderId}
            handleAccept={handleAccept}
            handleReject={handleReject}
            getOrderPayout={getOrderPayout}
            formatDeliveryAddress={formatDeliveryAddress}
            onNavigateToActiveRide={() => setActiveSection('active_ride')}
          />
        )}

        {/* 3. Active Ride Section */}
        {activeSection === 'active_ride' && (
          <RiderActiveRideSection
            activeRiderOrder={activeRiderOrder}
            riderStep={String(riderStep)}
            getOrderPayout={getOrderPayout}
            formatDeliveryAddress={formatDeliveryAddress}
            handleArriveAtRestaurant={handleArriveAtRestaurant}
            handleVerifyPickup={handleVerifyPickup}
            handleArriveAtCustomer={handleArriveAtCustomer}
            handleCompleteDelivery={handleCompleteDelivery}
            enteredOtp={enteredOtp}
            setEnteredOtp={setEnteredOtp}
            otpError={otpError}
            setOtpError={setOtpError}
            onOpenRouteModal={() => setIsRouteModalOpen(true)}
            onOpenProofModal={() => setIsProofModalOpen(true)}
            onNavigateToRequests={() => setActiveSection('requests')}
            onNavigateToDashboard={() => setActiveSection('dashboard')}
          />
        )}

        {/* 4. Earnings Section */}
        {activeSection === 'earnings' && (
          <RiderEarningsSection
            riderEarningsToday={riderEarningsToday}
            riderTripsToday={riderTripsToday}
            riderTier={riderTier}
            completedRiderTrips={completedRiderTrips}
            onOpenEarningsModal={() => setIsEarningsModalOpen(true)}
            onOpenTripsModal={() => setIsTripsModalOpen(true)}
          />
        )}

        {/* 5. Documents Section */}
        {activeSection === 'documents' && (
          <RiderDocumentsSection
            promptSelfieVerification={() => promptSelfieVerification('order_assignment')}
            activeSelfiePrompt={!!activeSelfiePrompt}
            onOpenKycModal={() => setIsKycModalOpen(true)}
            allRiderApplications={allRiderApplications}
            activeRiderApplicant={activeRiderApplicant}
          />
        )}

        {/* 6. Virtual ID Card Section */}
        {activeSection === 'id_card' && (
          <RiderIdCardSection
            riderId={activeRiderApplicant?.id || supabaseUser?.id}
            riderName={riderName}
            riderPhone={activeRiderApplicant?.phone || supabaseUser?.phone || user?.phone || ''}
            avatarUrl={user?.avatarUrl}
            riderTier={riderTier}
            isRiderOnline={isRiderOnline}
            onboardingStatus={riderOnboardingStatus}
            vehicleNumber={persistedRiderApp?.vehicle_number || allRiderApplications[0]?.vehicleNumber}
            vehicleModel={persistedRiderApp?.vehicle_model || allRiderApplications[0]?.vehicleModel}
            city={persistedRiderApp?.city || allRiderApplications[0]?.city}
          />
        )}

        {/* 7. Virtual Agreement Section */}
        {activeSection === 'agreement' && (
          <RiderAgreementSection
            riderId={activeRiderApplicant?.id || supabaseUser?.id}
            riderName={riderName}
            riderPhone={activeRiderApplicant?.phone || supabaseUser?.phone || user?.phone || ''}
          />
        )}

        {/* 8. Rider Gear Store Section */}
        {activeSection === 'store' && (
          <RiderStoreSection
            riderId={activeRiderApplicant?.id || supabaseUser?.id}
            riderName={riderName}
            riderPhone={activeRiderApplicant?.phone || supabaseUser?.phone || user?.phone || ''}
            defaultAddress={persistedRiderApp?.city || allRiderApplications[0]?.city || ''}
          />
        )}

        {/* 9. Support & Help Section */}
        {activeSection === 'support' && (
          <RiderSupportSection
            onOpenSosModal={() => setIsSosModalOpen(true)}
            riderId={activeRiderApplicant?.id || supabaseUser?.id}
            riderName={riderName}
            riderPhone={activeRiderApplicant?.phone || supabaseUser?.phone || user?.phone || ''}
            activeOrderId={activeRiderOrder?.id}
          />
        )}

        {/* 7. My Profile Section */}
        {activeSection === 'profile' && (
          <RiderProfileSection
            user={user}
            activeRiderApplicant={activeRiderApplicant}
            persistedRiderApp={persistedRiderApp}
            allRiderApplications={allRiderApplications}
            riderTier={riderTier}
            riderWorkingHours={riderWorkingHours}
            riderCompletedOrdersCount={riderCompletedOrdersCount}
            signOutSupabase={signOutSupabase}
            resetRiderOnboarding={resetRiderOnboarding}
            onOpenProfileModal={() => setIsProfileModalOpen(true)}
          />
        )}
      </main>

      {/* Bottom Navigation Tabs (Replaces Side Panel) */}
      <RiderBottomNav
        activeSection={activeSection}
        onSelectSection={(sec) => setActiveSection(sec)}
        riderName={riderName}
        riderPhone={activeRiderApplicant?.phone || persistedRiderApp?.phone || user?.phone || ''}
        riderAvatar={user?.avatarUrl}
        riderTier={riderTier}
        earningsToday={riderEarningsToday}
        tripsToday={riderTripsToday}
        hasActiveOrder={!!activeRiderOrder}
        availableRequestsCount={pendingRequestsCount}
        isRiderOnline={isRiderOnline}
        onToggleOnline={() => setIsRiderOnline(!isRiderOnline)}
        onOpenSos={() => setIsSosModalOpen(true)}
        onSignOut={() => {
          signOutSupabase();
          resetRiderOnboarding();
          setToast({ type: 'info', message: 'Logged out from rider terminal' });
        }}
      />

      {/* Turn-by-Turn Route Navigation Map Modal */}
      <RiderRouteModal
        isOpen={isRouteModalOpen}
        order={order}
        step={riderStep}
        onClose={() => setIsRouteModalOpen(false)}
      />

      {/* Proof of Delivery Photo Modal */}
      {activeRiderOrder && (
        <RiderProofModal
          isOpen={isProofModalOpen}
          orderId={activeRiderOrder.id}
          onClose={() => setIsProofModalOpen(false)}
          onConfirmDelivery={() => {
            riderCompleteDelivery(activeRiderOrder.deliveryOtp);
          }}
        />
      )}

      {/* Rider Earnings Passbook Modal */}
      <RiderEarningsModal
        isOpen={isEarningsModalOpen}
        onClose={() => setIsEarningsModalOpen(false)}
        earningsToday={riderEarningsToday}
        tripsToday={riderTripsToday}
        riderTier={riderTier}
      />

      {/* Emergency SOS Modal */}
      <RiderSosModal
        isOpen={isSosModalOpen}
        onClose={() => setIsSosModalOpen(false)}
      />

      {/* Trips Log Modal */}
      <RiderTripsModal
        isOpen={isTripsModalOpen}
        onClose={() => setIsTripsModalOpen(false)}
        tripsToday={riderTripsToday}
        earningsToday={riderEarningsToday}
        completedTrips={completedRiderTrips}
      />

      {/* KYC & Verified Documents Modal */}
      <RiderKycModal
        isOpen={isKycModalOpen}
        onClose={() => setIsKycModalOpen(false)}
      />

      {/* Comprehensive Rider Profile Modal */}
      <RiderProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      {/* Duty Selfie Verification Modal */}
      {activeSelfiePrompt && (
        <Suspense fallback={null}>
          <RiderSelfieModal
            prompt={activeSelfiePrompt}
            tier={riderTier}
            onSubmit={async (selfieUrl, orderId, notes) => {
              const res = await submitSelfieVerification(selfieUrl, orderId, notes);
              if (res.success) {
                setToast({ type: 'success', message: 'Duty selfie verified! Verification recorded in compliance log.' });
              }
              return res;
            }}
            onDismiss={() => dismissSelfieVerification()}
          />
        </Suspense>
      )}

      {/* Unified Multi-Channel Auth Modal for Delivery Partners */}
      <UnifiedAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        role="rider"
        onSuccess={() => {
          setIsAuthModalOpen(false);
          setIsCompleteProfileOpen(true);
        }}
      />

      <RiderCompleteProfileModal
        isOpen={isCompleteProfileOpen}
        initialData={{
          fullName: user?.name && user.name !== 'Valued Customer' ? user.name : '',
          phone: user?.phone || '',
          email: user?.email || ''
        }}
        onSave={(details) => {
          saveRiderProfileDetails({ ...details, approveOnboarding: true });
          setIsCompleteProfileOpen(false);
          setToast({ type: 'success', message: `Welcome, ${details.fullName}! Rider profile saved.` });
        }}
      />
    </div>
  );
};
