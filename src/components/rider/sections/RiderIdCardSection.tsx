import React, { useState, useEffect } from 'react';
import {
  BadgeCheck,
  ShieldCheck,
  Bike,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  QrCode,
  Award,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { UserAvatar } from '../../common/UserAvatar';
import { RiderOnboardingStatus, RiderTier } from '../../../types';

interface RiderIdCardSectionProps {
  riderId?: string;
  riderName: string;
  riderPhone?: string;
  avatarUrl?: string;
  riderTier: RiderTier;
  isRiderOnline: boolean;
  onboardingStatus: RiderOnboardingStatus;
  vehicleNumber?: string;
  vehicleModel?: string;
  city?: string;
  joinedAt?: string;
}

export const RiderIdCardSection: React.FC<RiderIdCardSectionProps> = ({
  riderId,
  riderName,
  riderPhone = '',
  avatarUrl,
  riderTier,
  isRiderOnline,
  onboardingStatus,
  vehicleNumber,
  vehicleModel,
  city,
  joinedAt
}) => {
  const [showSensitive, setShowSensitive] = useState(false);
  const [liveTime, setLiveTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTime(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const badgeCode = (() => {
    if (riderId && riderId.length >= 4) {
      return `G1R-${riderId.replace(/[^A-Za-z0-9]/g, '').slice(-6).toUpperCase()}`;
    }
    const digits = riderPhone.replace(/\D/g, '').slice(-6) || '104829';
    return `G1R-${digits}`;
  })();

  const maskedPhone = riderPhone
    ? showSensitive
      ? riderPhone
      : riderPhone.replace(/(\+?\d{2,3})?\d{6}(\d{4})/, (_, p = '', last4) => `${p}••••••${last4}`)
    : 'Not linked';

  const isVerified = onboardingStatus === 'approved';
  const validYear = new Date().getFullYear() + 1;

  // Deterministic 7x7 verification grid from badgeCode
  const qrCells = Array.from({ length: 49 }, (_, idx) => {
    const row = Math.floor(idx / 7);
    const col = idx % 7;
    const isCorner =
      (row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2);
    if (isCorner) return true;
    const charCode = badgeCode.charCodeAt(idx % badgeCode.length);
    return ((charCode + row * 7 + col * 3) % 2) === 0;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
      {/* Top Action Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap'
        }}
      >
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BadgeCheck size={18} color="var(--color-primary)" />
            <span>Official Virtual ID Card</span>
          </h3>
          <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
            Present this live digital ID at restaurant pickup counters &amp; security gates
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSensitive((prev) => !prev)}
          style={{
            padding: '7px 12px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-main)',
            fontSize: '11.5px',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            cursor: 'pointer'
          }}
        >
          {showSensitive ? <EyeOff size={14} /> : <Eye size={14} />}
          <span>{showSensitive ? 'Hide Phone' : 'Show Full'}</span>
        </button>
      </div>

      {/* Virtual ID Card */}
      <div
        style={{
          borderRadius: '20px',
          overflow: 'hidden',
          backgroundColor: 'var(--color-surface)',
          border: '1.5px solid rgba(109, 40, 217, 0.35)',
          boxShadow: '0 14px 36px rgba(57, 0, 105, 0.18)',
          maxWidth: '420px',
          width: '100%',
          margin: '0 auto'
        }}
      >
        {/* Top Royal Purple Brand Strip */}
        <div
          style={{
            background: 'linear-gradient(135deg, #3A0015 0%, #5C0122 55%, #8E0B38 100%)',
            color: '#FFFFFF',
            padding: '16px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src="/logo.png"
              alt="G1 Bites"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                objectFit: 'cover',
                border: '1.5px solid rgba(255,255,255,0.4)'
              }}
            />
            <div>
              <div style={{ fontSize: '15px', fontWeight: 900, letterSpacing: '-0.01em' }}>
                G1 BITES
              </div>
              <div style={{ fontSize: '10px', fontWeight: 700, opacity: 0.85, letterSpacing: '0.8px' }}>
                DELIVERY PARTNER ID
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 800,
                padding: '3px 9px',
                borderRadius: '999px',
                backgroundColor: isVerified ? 'rgba(46, 204, 113, 0.22)' : 'rgba(245, 158, 11, 0.22)',
                color: isVerified ? '#6EE7B7' : '#FCD34D',
                border: `1px solid ${isVerified ? 'rgba(110, 231, 183, 0.4)' : 'rgba(252, 211, 77, 0.4)'}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <CheckCircle2 size={11} />
              <span>{isVerified ? 'KYC VERIFIED' : 'PENDING KYC'}</span>
            </span>
            <span style={{ fontSize: '10px', fontWeight: 700, opacity: 0.8 }}>
              {isRiderOnline ? '● ON DUTY' : '○ OFF DUTY'}
            </span>
          </div>
        </div>

        {/* Portrait & Primary Identity */}
        <div style={{ padding: '18px 18px 14px', display: 'flex', gap: '14px', alignItems: 'center' }}>
          <div
            style={{
              width: '74px',
              height: '74px',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '2.5px solid var(--color-primary)',
              backgroundColor: 'var(--color-surface-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 6px 16px rgba(57, 0, 105, 0.16)'
            }}
          >
            <UserAvatar src={avatarUrl} name={riderName} size={74} iconSize={30} />
          </div>

          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: '18px', fontWeight: 900, color: 'var(--color-text-main)', lineHeight: 1.2 }}>
              {riderName}
            </div>
            <div
              style={{
                marginTop: '4px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                flexWrap: 'wrap'
              }}
            >
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 800,
                  fontFamily: 'monospace',
                  color: 'var(--color-primary)',
                  backgroundColor: 'var(--color-primary-light)',
                  padding: '2px 8px',
                  borderRadius: '6px'
                }}
              >
                ID: {badgeCode}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(245, 158, 11, 0.15)',
                  color: '#D97706',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px'
                }}
              >
                <Award size={11} />
                <span>{riderTier} Tier</span>
              </span>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div
          style={{
            margin: '0 18px',
            padding: '12px 14px',
            borderRadius: '12px',
            backgroundColor: 'var(--color-surface-muted)',
            border: '1px solid var(--color-border)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px 12px',
            fontSize: '12px'
          }}
        >
          <div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Phone size={10} /> PHONE
            </div>
            <div style={{ fontWeight: 700, marginTop: '2px', color: 'var(--color-text-main)' }}>
              {maskedPhone}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={10} /> OPERATING ZONE
            </div>
            <div style={{ fontWeight: 700, marginTop: '2px', color: 'var(--color-text-main)' }}>
              {city || 'Bengaluru Fleet'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Bike size={10} /> VEHICLE
            </div>
            <div style={{ fontWeight: 700, marginTop: '2px', color: 'var(--color-text-main)' }}>
              {vehicleNumber || 'KA 03 EN 4592'}
            </div>
            {vehicleModel && (
              <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>{vehicleModel}</div>
            )}
          </div>

          <div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={10} /> VALID THROUGH
            </div>
            <div style={{ fontWeight: 700, marginTop: '2px', color: 'var(--color-text-main)' }}>
              Dec {validYear}
            </div>
            {joinedAt && (
              <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>Since {joinedAt}</div>
            )}
          </div>
        </div>

        {/* Live Verification QR & Timestamp Footer */}
        <div
          style={{
            padding: '14px 18px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)' }}>
              <QrCode size={13} />
              <span>LIVE VERIFICATION BADGE</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              <Clock size={12} />
              <span>Active Clock: <b style={{ color: 'var(--color-text-main)' }}>{liveTime}</b></span>
            </div>
            <p style={{ fontSize: '10px', color: 'var(--color-text-muted)', margin: '4px 0 0', lineHeight: 1.35 }}>
              Authorized G1 Bites Delivery Partner. Valid only while clock ticks live.
            </p>
          </div>

          {/* Deterministic Verification QR Matrix */}
          <div
            style={{
              padding: '6px',
              backgroundColor: '#FFFFFF',
              borderRadius: '10px',
              border: '1px solid var(--color-border)',
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 7px)',
              gridTemplateRows: 'repeat(7, 7px)',
              gap: '1.5px',
              flexShrink: 0
            }}
            aria-label={`Verification QR for ${badgeCode}`}
          >
            {qrCells.map((filled, idx) => (
              <div
                key={idx}
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '1px',
                  backgroundColor: filled ? '#5C0122' : 'transparent'
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
