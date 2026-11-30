import React from 'react';
import {
  Bike,
  Navigation,
  DollarSign,
  TrendingUp,
  Award,
  Flame,
  Zap,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Camera,
  MapPin,
  ChevronRight,
  User,
  FileCheck,
  LifeBuoy
} from 'lucide-react';
import { RiderSection } from '../riderNavigation';
import { RiderTier } from '../../../types';

interface RiderDashboardSectionProps {
  onNavigate: (section: RiderSection) => void;
  isRiderOnline: boolean;
  setIsRiderOnline: (online: boolean) => void;
  activeRiderOrder: any | null;
  availableRiderOrders: any[];
  riderDeliveryRequest: any | null;
  riderStep: string;
  getOrderPayout: (ord: any) => number;
  riderEarningsToday: number;
  riderTripsToday: number;
  riderTier: RiderTier;
  riderWorkingHours: number;
  riderCompletedOrdersCount: number;
  promptSelfieVerification: () => void;
  activeSelfiePrompt: boolean;
  riderOnboardingStatus?: string;
  onOpenOnboarding?: () => void;
}

export const RiderDashboardSection: React.FC<RiderDashboardSectionProps> = ({
  onNavigate,
  isRiderOnline,
  setIsRiderOnline,
  activeRiderOrder,
  availableRiderOrders,
  riderDeliveryRequest,
  riderStep,
  getOrderPayout,
  riderEarningsToday,
  riderTripsToday,
  riderTier,
  riderWorkingHours,
  riderCompletedOrdersCount,
  promptSelfieVerification,
  activeSelfiePrompt,
  riderOnboardingStatus,
  onOpenOnboarding
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* 1. Critical Active Order Notice Banner (If delivery in progress) */}
      {activeRiderOrder && (
        <div
          onClick={() => onNavigate('active_ride')}
          style={{
            backgroundColor: 'rgba(46, 204, 113, 0.12)',
            border: '1.5px solid var(--color-veg, #2ECC71)',
            borderRadius: 'var(--radius-lg, 12px)',
            padding: '14px 16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            boxShadow: '0 4px 16px rgba(46, 204, 113, 0.15)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-veg, #2ECC71)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 2px 8px rgba(46, 204, 113, 0.4)'
              }}
            >
              <Navigation size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    backgroundColor: 'var(--color-veg, #2ECC71)',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: '4px'
                  }}
                >
                  ACTIVE DELIVERY
                </span>
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                  #{activeRiderOrder.id}
                </span>
              </div>
              <h4 style={{ fontSize: '15px', fontWeight: 800, margin: '2px 0 0', color: 'var(--color-text-main)' }}>
                {riderStep === 'heading_to_restaurant' && 'Step 1: Heading to Kitchen'}
                {riderStep === 'at_restaurant' && 'Step 2: Collect & Pack Order'}
                {riderStep === 'out_for_delivery' && 'Step 3: Delivering to Customer'}
                {riderStep === 'at_customer' && 'Step 4: Customer Handover & OTP'}
              </h4>
              <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '1px 0 0' }}>
                {activeRiderOrder.restaurant?.name} • Est. Payout: <b style={{ color: 'var(--color-veg)' }}>₹{getOrderPayout(activeRiderOrder)}</b>
              </p>
            </div>
          </div>

          <button
            type="button"
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-veg, #2ECC71)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            <span>Resume</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* 2. New Ride Requests Alert Banner (If pending orders in queue) */}
      {!activeRiderOrder && isRiderOnline && (availableRiderOrders.length > 0 || riderDeliveryRequest) && (
        <div
          onClick={() => onNavigate('requests')}
          style={{
            backgroundColor: 'rgba(255, 75, 58, 0.12)',
            border: '1.5px solid var(--color-primary, #FF4B3A)',
            borderRadius: 'var(--radius-lg, 12px)',
            padding: '12px 16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-primary, #FF4B3A)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Flame size={18} />
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 800, margin: 0, color: 'var(--color-text-main)' }}>
                {riderDeliveryRequest
                  ? 'Incoming Delivery Request Ready!'
                  : `${availableRiderOrders.length} Order(s) Ready for Pickup`}
              </h4>
              <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '1px 0 0' }}>
                Tap to review details, pickup location & payouts
              </p>
            </div>
          </div>

          <button
            type="button"
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-primary, #FF4B3A)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '11px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            <span>View Requests</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* 3. Duty Status Radar & Instant Simulator */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          padding: '16px',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: isRiderOnline ? 'rgba(46, 204, 113, 0.15)' : 'rgba(231, 76, 60, 0.15)',
              color: isRiderOnline ? 'var(--color-veg)' : '#E74C3C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: isRiderOnline ? 'pulseGlow 2s infinite' : 'none',
              flexShrink: 0
            }}
          >
            <Bike size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: isRiderOnline ? 'var(--color-veg)' : '#E74C3C'
                }}
              />
              <h4 style={{ fontSize: '14.5px', fontWeight: 800, margin: 0 }}>
                {isRiderOnline ? 'Radar Searching for Orders' : 'Duty Station Offline'}
              </h4>
            </div>
            <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px', margin: 0 }}>
              {isRiderOnline
                ? 'Duty station active • Ready for nearby restaurant orders'
                : 'Duty switched off • Go online to start receiving deliveries'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {isRiderOnline ? (
            <span
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-full, 9999px)',
                backgroundColor: 'rgba(46, 204, 113, 0.15)',
                color: 'var(--color-veg)',
                fontSize: '11.5px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Zap size={12} />
              <span>Dispatch Active</span>
            </span>
          ) : (
            <button
              onClick={() => setIsRiderOnline(true)}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm, 6px)',
                backgroundColor: 'var(--color-veg, #2ECC71)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 800,
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Go Online Now
            </button>
          )}
        </div>
      </div>

      {/* 4. Stats Grid: Today's Earnings & Trips Completed */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px'
        }}
      >
        {/* Earnings Card */}
        <div
          onClick={() => onNavigate('earnings')}
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md, 8px)',
            padding: '12px 14px',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: 'var(--shadow-sm)',
            transition: 'transform 0.15s ease'
          }}
          title="Click to view detailed earnings"
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', fontWeight: 600 }}>Today's Earnings</span>
            <DollarSign size={14} color="var(--color-veg)" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '20px', fontWeight: 900, color: 'var(--color-veg)' }}>
              ₹{riderEarningsToday}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600 }}>Details ➔</span>
          </div>
        </div>

        {/* Trips Completed Card */}
        <div
          onClick={() => onNavigate('earnings')}
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md, 8px)',
            padding: '12px 14px',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: 'var(--shadow-sm)',
            transition: 'transform 0.15s ease'
          }}
          title="Click to view completed trips"
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', fontWeight: 600 }}>Trips Completed</span>
            <Bike size={14} color="var(--color-primary)" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '20px', fontWeight: 900, color: 'var(--color-text-main)' }}>
              {riderTripsToday} <span style={{ fontSize: '11px', fontWeight: 500, color: 'var(--color-text-muted)' }}>orders</span>
            </span>
            <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600 }}>History ➔</span>
          </div>
        </div>
      </div>

      {/* 5. Rider Tier & Payout Multiplier Card */}
      <div
        style={{
          padding: '14px 16px',
          borderRadius: 'var(--radius-lg, 12px)',
          background:
            riderTier === 'gold'
              ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(30, 30, 36, 0.9) 100%)'
              : riderTier === 'silver'
              ? 'linear-gradient(135deg, rgba(192, 192, 192, 0.15) 0%, rgba(30, 30, 36, 0.9) 100%)'
              : 'linear-gradient(135deg, rgba(205, 127, 50, 0.15) 0%, rgba(30, 30, 36, 0.9) 100%)',
          border: `1px solid ${
            riderTier === 'gold'
              ? 'rgba(245, 158, 11, 0.4)'
              : riderTier === 'silver'
              ? 'rgba(192, 192, 192, 0.4)'
              : 'rgba(205, 127, 50, 0.3)'
          }`,
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color:
                    riderTier === 'gold'
                      ? '#FBBF24'
                      : riderTier === 'silver'
                      ? '#E5E7EB'
                      : '#F59E0B'
                }}
              >
                FLEET STATUS • {riderTier.toUpperCase()} TIER
              </span>
            </div>
            <h4 style={{ fontSize: '16px', fontWeight: 800, margin: '2px 0 0', color: '#FFFFFF' }}>
              {riderTier === 'gold'
                ? '1.10x Payout Multiplier Active'
                : riderTier === 'silver'
                ? '1.05x Payout Multiplier Active'
                : '1.00x Base Payout Active'}
            </h4>
            <p style={{ fontSize: '11px', color: '#9CA3AF', margin: '2px 0 0' }}>
              {riderWorkingHours.toFixed(1)} hrs on duty • {riderCompletedOrdersCount} career orders delivered
            </p>
          </div>

          {/* Quick Selfie Verification button */}
          <button
            onClick={promptSelfieVerification}
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm, 6px)',
              backgroundColor: activeSelfiePrompt
                ? 'rgba(231, 76, 60, 0.2)'
                : 'rgba(255, 255, 255, 0.08)',
              border: `1px solid ${activeSelfiePrompt ? 'rgba(231, 76, 60, 0.4)' : 'rgba(255, 255, 255, 0.15)'}`,
              color: activeSelfiePrompt ? '#FF6B6B' : '#E5E7EB',
              fontSize: '11px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              cursor: 'pointer'
            }}
            title="Verify Duty Selfie"
          >
            <Camera size={13} />
            <span>{activeSelfiePrompt ? 'Selfie Due' : 'Duty Selfie'}</span>
          </button>
        </div>

        {/* Progress bar towards next tier */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#9CA3AF', marginBottom: '4px' }}>
            <span>
              {riderTier === 'gold' ? 'Top Tier Achieved' : `Progress to ${riderTier === 'bronze' ? 'Silver' : 'Gold'} Tier`}
            </span>
            <span>
              {riderTier === 'bronze' ? `${Math.min(100, Math.round((riderCompletedOrdersCount / 10) * 100))}%` : '100%'}
            </span>
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${riderTier === 'gold' ? 100 : riderTier === 'silver' ? 65 : Math.min(100, (riderCompletedOrdersCount / 10) * 100)}%`,
                height: '100%',
                backgroundColor: riderTier === 'gold' ? '#FBBF24' : riderTier === 'silver' ? '#E5E7EB' : '#F59E0B',
                borderRadius: '3px',
                transition: 'width 0.3s ease'
              }}
            />
          </div>
        </div>
      </div>

      {/* 6. Daily Peak Milestone Card */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          padding: '16px',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Award size={16} color="#F39C12" />
            <span style={{ fontSize: '13px', fontWeight: 800 }}>Daily Peak Milestone</span>
          </div>
          <span style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--color-veg)' }}>
            ₹350 Bonus Reward
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
          <span>Completed: <b>{riderTripsToday} / 6 Trips</b></span>
          <span>{Math.max(0, 6 - riderTripsToday)} more to reach bonus target</span>
        </div>

        {/* Progress Bar */}
        <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--color-surface-muted)', borderRadius: '4px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${Math.min(100, (riderTripsToday / 6) * 100)}%`,
              height: '100%',
              backgroundColor: 'var(--color-veg)',
              borderRadius: '4px',
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </div>

      {/* 7. Fleet Demand Hotspots & Surge Zones */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          padding: '16px',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={16} color="var(--color-primary)" />
            <span style={{ fontSize: '13px', fontWeight: 800 }}>Fleet Demand & Surge Zones</span>
          </div>
          <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 700 }}>LIVE RADAR</span>
        </div>

        <div
          style={{
            padding: '18px 16px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: 'var(--color-surface-muted)',
            border: '1px dashed var(--color-border)',
            textAlign: 'center',
            fontSize: '12px',
            color: 'var(--color-text-muted)'
          }}
        >
          <MapPin size={22} style={{ margin: '0 auto 6px', color: 'var(--color-text-muted)' }} />
          <div style={{ fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '3px' }}>
            No Active Surge Zones
          </div>
          <div style={{ maxWidth: '320px', margin: '0 auto', fontSize: '11px', lineHeight: 1.4 }}>
            Live demand surge alerts will appear automatically when order volume exceeds fleet capacity in your sector.
          </div>
        </div>
      </div>

      {/* 8. Quick Navigation Shortcuts Grid */}
      <div style={{ marginTop: '4px', marginBottom: '16px' }}>
        <h4 style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-muted)', marginBottom: '8px' }}>
          Quick Portal Actions
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
          {[
            { id: 'requests' as RiderSection, label: 'Requests', icon: <Flame size={14} />, color: 'var(--color-primary)' },
            { id: 'active_ride' as RiderSection, label: 'Active Ride', icon: <Navigation size={14} />, color: 'var(--color-veg)' },
            { id: 'earnings' as RiderSection, label: 'Earnings', icon: <DollarSign size={14} />, color: 'var(--color-veg)' },
            { id: 'documents' as RiderSection, label: 'Documents', icon: <FileCheck size={14} />, color: '#3498DB' },
            { id: 'support' as RiderSection, label: 'SOS & Help', icon: <LifeBuoy size={14} />, color: '#E74C3C' },
            { id: 'profile' as RiderSection, label: 'Profile', icon: <User size={14} />, color: '#9CA3AF' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px 6px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text-main)',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <span style={{ color: item.color }}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
