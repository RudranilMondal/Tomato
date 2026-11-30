import React from 'react';
import {
  DollarSign,
  TrendingUp,
  Award,
  Bike,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  FileText,
  ChevronRight,
  Sparkles,
  ArrowDownLeft,
  ShieldCheck
} from 'lucide-react';
import { CompletedTrip, RiderTier } from '../../../types';
import { PRICING_CONFIG } from '../../../config/pricing';

interface RiderEarningsSectionProps {
  riderEarningsToday: number;
  riderTripsToday: number;
  completedRiderTrips: CompletedTrip[];
  riderTier?: RiderTier;
  onOpenEarningsModal: () => void;
  onOpenTripsModal: () => void;
}

export const RiderEarningsSection: React.FC<RiderEarningsSectionProps> = ({
  riderEarningsToday,
  riderTripsToday,
  completedRiderTrips = [],
  riderTier = 'bronze',
  onOpenEarningsModal,
  onOpenTripsModal
}) => {
  const totalDistanceKm = completedRiderTrips.reduce((acc, t) => acc + (t.distanceKm || 0), 0);
  const totalDistancePay = Math.round(totalDistanceKm * PRICING_CONFIG.RIDER_PAYOUT_PER_KM);
  const totalTips = completedRiderTrips.reduce((acc, t) => acc + (t.customerTip || 0), 0);
  const tierMultiplier = riderTier === 'gold' ? '1.10x' : riderTier === 'silver' ? '1.05x' : '1.00x';
  const tierBonus = riderTier === 'gold' ? 30 : riderTier === 'silver' ? 15 : 0;
  const basePayTotal = Math.max(0, riderEarningsToday - totalDistancePay - totalTips - tierBonus);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
      {/* 1. Hero Earnings Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(46, 204, 113, 0.16) 0%, rgba(30, 30, 36, 0.95) 100%)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1.5px solid rgba(46, 204, 113, 0.35)',
          padding: '20px',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: 'var(--color-veg, #2ECC71)',
                textTransform: 'uppercase',
                letterSpacing: '0.6px'
              }}
            >
              Today's Net Payout
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '2px' }}>
              <span style={{ fontSize: '32px', fontWeight: 900, color: '#FFFFFF' }}>
                ₹{riderEarningsToday}
              </span>
              <span style={{ fontSize: '13px', color: 'var(--color-veg)', fontWeight: 700 }}>
                ({tierMultiplier} Multiplier)
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '4px 0 0' }}>
              {riderTripsToday} deliveries completed • {totalDistanceKm.toFixed(1)} km driven
            </p>
          </div>

          <div
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm, 6px)',
              backgroundColor: 'rgba(46, 204, 113, 0.15)',
              border: '1px solid rgba(46, 204, 113, 0.3)',
              color: 'var(--color-veg)',
              fontSize: '11px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <ShieldCheck size={14} />
            <span>Settled Daily</span>
          </div>
        </div>

        {/* Quick summary strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)'
          }}
        >
          <div>
            <div style={{ fontSize: '10.5px', color: '#9CA3AF' }}>Base & Dist</div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#FFFFFF' }}>
              ₹{basePayTotal + totalDistancePay}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10.5px', color: '#9CA3AF' }}>Customer Tips</div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-veg)' }}>
              ₹{totalTips}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10.5px', color: '#9CA3AF' }}>Tier Bonus</div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#F39C12' }}>
              ₹{tierBonus}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Payout Breakdown Card */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <TrendingUp size={16} color="var(--color-primary)" />
            <span>Earnings Component Breakdown</span>
          </h4>
          <span style={{ fontSize: '10.5px', color: 'var(--color-text-muted)', fontWeight: 600 }}>Tomattto Pay V2</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>Base Order Pickups</span>
            <span style={{ fontWeight: 700 }}>₹{basePayTotal}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>
              Distance Pay ({totalDistanceKm.toFixed(1)} km @ ₹{PRICING_CONFIG.RIDER_PAYOUT_PER_KM}/km)
            </span>
            <span style={{ fontWeight: 700 }}>₹{totalDistancePay}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>100% Customer Tips (Direct Pass-Through)</span>
            <span style={{ fontWeight: 700, color: 'var(--color-veg)' }}>₹{totalTips}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>Fleet Tier Perk ({riderTier.toUpperCase()} {tierMultiplier})</span>
            <span style={{ fontWeight: 700, color: '#F39C12' }}>₹{tierBonus}</span>
          </div>

          <div
            style={{
              paddingTop: '8px',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '13.5px',
              fontWeight: 800
            }}
          >
            <span>Total Accrued Payout</span>
            <span style={{ color: 'var(--color-veg)' }}>₹{riderEarningsToday}</span>
          </div>
        </div>
      </div>

      {/* 3. Completed Delivery Trips Passbook */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Bike size={16} color="var(--color-veg)" />
              <span>Completed Deliveries ({completedRiderTrips.length})</span>
            </h4>
            <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
              Individual orders delivered & credited today
            </p>
          </div>

          <button
            onClick={onOpenTripsModal}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-primary)',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0
            }}
          >
            Full Trips Log ➔
          </button>
        </div>

        {completedRiderTrips.length === 0 ? (
          <div
            style={{
              padding: '24px 16px',
              textAlign: 'center',
              backgroundColor: 'var(--color-surface-muted)',
              borderRadius: 'var(--radius-md, 8px)',
              color: 'var(--color-text-muted)',
              fontSize: '12px'
            }}
          >
            <Clock size={20} style={{ margin: '0 auto 6px', opacity: 0.6 }} />
            <div>No completed delivery trips recorded yet today.</div>
            <div style={{ fontSize: '11px', marginTop: '2px' }}>
              Accept orders to start building your passbook.
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {completedRiderTrips.map((trip, idx) => (
              <div
                key={trip.id || idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md, 8px)',
                  backgroundColor: 'var(--color-surface-muted)',
                  border: '1px solid var(--color-border-subtle)',
                  fontSize: '12px'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>
                    #{trip.orderNumber || `ORD-${idx + 1}`} • {trip.restaurantName || 'Restaurant Kitchen'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                    <MapPin size={11} />
                    <span>{trip.customerArea || 'Delivery Destination'}</span>
                    {typeof trip.distanceKm === 'number' && <span>• {trip.distanceKm} km</span>}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-veg)' }}>
                    +₹{trip.totalPayout || 0}
                  </div>
                  <div style={{ fontSize: '10px', color: '#2ECC71', fontWeight: 600 }}>
                    Credited ✓
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Passbook Full Modal Trigger Button */}
      <button
        onClick={onOpenEarningsModal}
        style={{
          padding: '13px',
          borderRadius: 'var(--radius-md, 8px)',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          color: 'var(--color-text-main)',
          fontSize: '13px',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          cursor: 'pointer',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <FileText size={16} />
        <span>Open Detailed Passbook & Bank Statement Modal</span>
      </button>
    </div>
  );
};
