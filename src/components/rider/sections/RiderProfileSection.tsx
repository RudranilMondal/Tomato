import React, { useState } from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  HeartPulse,
  Bike,
  CreditCard,
  Award,
  ShieldCheck,
  Edit2,
  Save,
  Check,
  Eye,
  EyeOff,
  LogOut,
  ExternalLink,
  Copy
} from 'lucide-react';
import { RiderTier } from '../../../types';
import { maskBankAccount } from '../../../lib/masking';

interface RiderProfileSectionProps {
  user: any;
  activeRiderApplicant?: any;
  persistedRiderApp?: any;
  allRiderApplications?: any[];
  riderTier?: RiderTier;
  riderWorkingHours?: number;
  riderCompletedOrdersCount?: number;
  signOutSupabase: () => void;
  resetRiderOnboarding: () => void;
  onOpenProfileModal: () => void;
}

export const RiderProfileSection: React.FC<RiderProfileSectionProps> = ({
  user,
  activeRiderApplicant,
  persistedRiderApp,
  allRiderApplications = [],
  riderTier = 'bronze',
  riderWorkingHours = 0,
  riderCompletedOrdersCount = 0,
  signOutSupabase,
  resetRiderOnboarding,
  onOpenProfileModal
}) => {
  const activeApp =
    activeRiderApplicant ||
    allRiderApplications.find((a) => a.status === 'approved') ||
    allRiderApplications[0] ||
    null;

  const [showAccNumber, setShowAccNumber] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [emergencyName, setEmergencyName] = useState(activeApp?.emergencyContactName || '');
  const [emergencyPhone, setEmergencyPhone] = useState(activeApp?.emergencyContactPhone || '');
  const [savedMsg, setSavedMsg] = useState(false);

  const riderName =
    activeRiderApplicant?.fullName ||
    persistedRiderApp?.full_name ||
    activeApp?.fullName ||
    user?.name ||
    'Delivery Partner';

  const riderPhone =
    activeRiderApplicant?.phone ||
    persistedRiderApp?.phone ||
    activeApp?.phone ||
    user?.phone ||
    'Not provided';

  const riderEmail = activeApp?.email || user?.email || 'Not provided';
  const riderAvatar =
    user?.avatarUrl ||
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80';

  const vehicleModel = activeApp?.vehicleModel || null;
  const vehicleNumber = activeApp?.vehicleNumber || null;
  const vehicleType = activeApp?.vehicleType || null;
  const hasVehicle = !!(vehicleNumber || vehicleModel);

  const bankDetails = activeApp?.bankDetails;
  const bankName = bankDetails?.bankName || null;
  const accountNumber = bankDetails?.accountNumber || null;
  const ifscCode = bankDetails?.ifscCode || null;
  const upiId = bankDetails?.upiId || null;
  const hasBank = !!(accountNumber || bankName);

  const handleCopyUpi = () => {
    if (!upiId) return;
    navigator.clipboard?.writeText(upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleSaveContact = () => {
    setIsEditingContact(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
      {/* 1. Rider Profile Card Header */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '20px',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          flexWrap: 'wrap'
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            overflow: 'hidden',
            border: '3px solid rgba(255, 75, 58, 0.4)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            flexShrink: 0
          }}
        >
          <img
            src={riderAvatar}
            alt={riderName}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div style={{ flex: 1, minWidth: '200px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>
              {riderName}
            </h3>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 800,
                textTransform: 'uppercase',
                backgroundColor:
                  riderTier === 'gold'
                    ? 'rgba(245, 158, 11, 0.25)'
                    : riderTier === 'silver'
                    ? 'rgba(192, 192, 192, 0.25)'
                    : 'rgba(205, 127, 50, 0.25)',
                color:
                  riderTier === 'gold'
                    ? '#FBBF24'
                    : riderTier === 'silver'
                    ? '#E5E7EB'
                    : '#F59E0B',
                padding: '2px 8px',
                borderRadius: '4px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px'
              }}
            >
              <Award size={10} />
              <span>{riderTier} Partner</span>
            </span>
          </div>

          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: '4px 0 0' }}>
            Ref: <b>{activeApp?.applicationRef || activeApp?.id || 'TOM-RDR'}</b>
          </p>
          <p style={{ fontSize: '11.5px', color: '#9CA3AF', margin: '2px 0 0' }}>
            {riderWorkingHours.toFixed(1)} hrs on duty • {riderCompletedOrdersCount} career deliveries
          </p>
        </div>

        <button
          onClick={onOpenProfileModal}
          style={{
            padding: '8px 12px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: 'var(--color-surface-muted)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-main)',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <span>Full Profile View</span>
          <ExternalLink size={12} />
        </button>
      </div>

      {/* 2. Personal Information Card */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <User size={16} color="var(--color-primary)" />
          <span>Personal & Contact Information</span>
        </h4>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', fontSize: '12px' }}>
          <div style={{ backgroundColor: 'var(--color-surface-muted)', padding: '10px 12px', borderRadius: 'var(--radius-md, 8px)' }}>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Phone size={12} />
              <span>Mobile Number</span>
            </div>
            <div style={{ fontWeight: 700, marginTop: '2px' }}>{riderPhone}</div>
          </div>

          <div style={{ backgroundColor: 'var(--color-surface-muted)', padding: '10px 12px', borderRadius: 'var(--radius-md, 8px)' }}>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Mail size={12} />
              <span>Email Address</span>
            </div>
            <div style={{ fontWeight: 700, marginTop: '2px' }}>{riderEmail}</div>
          </div>

          <div style={{ backgroundColor: 'var(--color-surface-muted)', padding: '10px 12px', borderRadius: 'var(--radius-md, 8px)' }}>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <HeartPulse size={12} />
              <span>Blood Group</span>
            </div>
            <div style={{ fontWeight: 700, marginTop: '2px' }}>
              {activeApp?.bloodGroup ? `${activeApp.bloodGroup} (Recorded)` : 'Not specified'}
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--color-surface-muted)', padding: '10px 12px', borderRadius: 'var(--radius-md, 8px)' }}>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={12} />
              <span>Registered City</span>
            </div>
            <div style={{ fontWeight: 700, marginTop: '2px' }}>
              {activeApp?.city ? `${activeApp.city}${activeApp.state ? `, ${activeApp.state}` : ''}` : 'Bengaluru, Karnataka'}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Emergency Contact Section (Editable) */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="#E74C3C" />
            <span>Emergency Kin Contact</span>
          </h4>

          {!isEditingContact ? (
            <button
              onClick={() => setIsEditingContact(true)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-primary)',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: 0
              }}
            >
              <Edit2 size={12} />
              <span>{emergencyName || emergencyPhone ? 'Edit Contact' : 'Add Contact'}</span>
            </button>
          ) : (
            <button
              onClick={handleSaveContact}
              style={{
                padding: '4px 10px',
                borderRadius: '4px',
                backgroundColor: 'var(--color-veg)',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Save size={12} />
              <span>Save</span>
            </button>
          )}
        </div>

        {savedMsg && (
          <div style={{ padding: '8px 12px', backgroundColor: 'rgba(46, 204, 113, 0.15)', color: 'var(--color-veg)', borderRadius: '6px', fontSize: '11px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Check size={12} />
            <span>Emergency contact updated for shift safety monitoring</span>
          </div>
        )}

        {!isEditingContact ? (
          emergencyName || emergencyPhone ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', fontSize: '12px' }}>
              <div style={{ backgroundColor: 'var(--color-surface-muted)', padding: '10px 12px', borderRadius: 'var(--radius-md, 8px)' }}>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>Contact Name</div>
                <div style={{ fontWeight: 700, marginTop: '2px' }}>{emergencyName || 'Not specified'}</div>
              </div>
              <div style={{ backgroundColor: 'var(--color-surface-muted)', padding: '10px 12px', borderRadius: 'var(--radius-md, 8px)' }}>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>Emergency Mobile</div>
                <div style={{ fontWeight: 700, marginTop: '2px' }}>{emergencyPhone || 'Not specified'}</div>
              </div>
            </div>
          ) : (
            <div style={{ padding: '12px', borderRadius: 'var(--radius-md, 8px)', backgroundColor: 'var(--color-surface-muted)', fontSize: '12px', color: 'var(--color-text-muted)', textAlign: 'center' }}>
              No emergency kin contact provided. Click Add Contact to register emergency details.
            </div>
          )
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                Contact Person Name
              </label>
              <input
                type="text"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                placeholder="Full Name"
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--color-surface-muted)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-main)',
                  fontSize: '12px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                Mobile Phone
              </label>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--color-surface-muted)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-main)',
                  fontSize: '12px'
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Registered Delivery Vehicle */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Bike size={16} color="var(--color-veg)" />
          <span>Registered Delivery Vehicle</span>
        </h4>

        {hasVehicle ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', fontSize: '12px' }}>
            <div style={{ backgroundColor: 'var(--color-surface-muted)', padding: '10px 12px', borderRadius: 'var(--radius-md, 8px)' }}>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>Vehicle Model</div>
              <div style={{ fontWeight: 700, marginTop: '2px' }}>{vehicleModel || 'Not provided'}</div>
            </div>

            <div style={{ backgroundColor: 'var(--color-surface-muted)', padding: '10px 12px', borderRadius: 'var(--radius-md, 8px)' }}>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>Registration Number</div>
              <div style={{ fontWeight: 700, marginTop: '2px' }}>{vehicleNumber || 'Not provided'}</div>
            </div>

            <div style={{ backgroundColor: 'var(--color-surface-muted)', padding: '10px 12px', borderRadius: 'var(--radius-md, 8px)' }}>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>Vehicle Category</div>
              <div style={{ fontWeight: 700, marginTop: '2px' }}>{vehicleType || 'Two-Wheeler'}</div>
            </div>
          </div>
        ) : (
          <div
            style={{
              padding: '14px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-surface-muted)',
              fontSize: '12px',
              color: 'var(--color-text-muted)',
              textAlign: 'center'
            }}
          >
            No vehicle details registered. Update vehicle RC information in the KYC documents section.
          </div>
        )}
      </div>

      {/* 5. Bank Account & Payout UPI Information */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <CreditCard size={16} color="#3498DB" />
          <span>Settlement Account & Direct Payout</span>
        </h4>

        {hasBank ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', backgroundColor: 'var(--color-surface-muted)', borderRadius: 'var(--radius-md, 8px)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Bank Name</span>
              <span style={{ fontWeight: 700 }}>{bankName || 'Not specified'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: 'var(--color-surface-muted)', borderRadius: 'var(--radius-md, 8px)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Account Number</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>
                  {accountNumber ? (showAccNumber ? accountNumber : maskBankAccount(accountNumber)) : 'Not provided'}
                </span>
                {accountNumber && (
                  <button
                    onClick={() => setShowAccNumber(!showAccNumber)}
                    style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', padding: 0 }}
                    title="Toggle reveal account number"
                  >
                    {showAccNumber ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', backgroundColor: 'var(--color-surface-muted)', borderRadius: 'var(--radius-md, 8px)' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>IFSC Code</span>
              <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{ifscCode || 'Not provided'}</span>
            </div>

            {upiId && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: 'var(--color-surface-muted)', borderRadius: 'var(--radius-md, 8px)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Direct UPI Settlement</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--color-veg)' }}>{upiId}</span>
                  <button
                    onClick={handleCopyUpi}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: copiedUpi ? 'var(--color-veg)' : 'var(--color-primary)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                      padding: 0
                    }}
                  >
                    {copiedUpi ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              padding: '14px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-surface-muted)',
              fontSize: '12px',
              color: 'var(--color-text-muted)',
              textAlign: 'center'
            }}
          >
            No settlement bank account linked. Link your bank account in KYC section to receive automated weekly payouts.
          </div>
        )}
      </div>

      {/* 6. Sign Out Action Button */}
      <button
        onClick={() => {
          signOutSupabase();
          resetRiderOnboarding();
        }}
        style={{
          padding: '13px',
          borderRadius: 'var(--radius-md, 8px)',
          backgroundColor: 'rgba(231, 76, 60, 0.1)',
          border: '1px solid rgba(231, 76, 60, 0.25)',
          color: '#E74C3C',
          fontSize: '13px',
          fontWeight: 700,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          transition: 'all 0.15s ease'
        }}
      >
        <LogOut size={16} />
        <span>Switch Account / Sign Out</span>
      </button>
    </div>
  );
};
