import React, { useState } from 'react';
import {
  LifeBuoy,
  ShieldAlert,
  Phone,
  Ambulance,
  AlertCircle,
  Clock,
  ShieldCheck,
  CheckCircle2,
  X
} from 'lucide-react';

interface RiderSupportSectionProps {
  onOpenSosModal: () => void;
}

export const RiderSupportSection: React.FC<RiderSupportSectionProps> = ({ onOpenSosModal }) => {
  const [activeGuideline, setActiveGuideline] = useState<{ title: string; detail: string } | null>(null);

  const helpTopics = [
    {
      title: 'Kitchen Delay Over 10 Minutes',
      desc: 'Automatic wait-time compensation and restaurant dispatch coordination.',
      action: 'Wait-Time Policy',
      detail: 'Wait-time incentive is automatically tracked when kitchen preparation exceeds 10 minutes past the estimated pickup time. Remain at the restaurant pickup counter until food is handed over.'
    },
    {
      title: 'Customer Unreachable at Doorstep',
      desc: 'Standard 5-minute customer contact and delivery verification protocol.',
      action: 'Unreachable Protocol',
      detail: 'Call the customer twice through the in-app phone dialer. Wait 5 minutes at the doorstep. If still unreachable, upload a delivery attempt photo via proof of delivery modal.'
    },
    {
      title: 'Vehicle Breakdown or Puncture',
      desc: 'Order reassignment and roadside emergency assistance guidelines.',
      action: 'Breakdown Guidance',
      detail: 'If your vehicle breaks down during an active ride, open the floating Emergency SOS dialog immediately to request order reassignment to the nearest available fleet partner.'
    },
    {
      title: 'Accidental Injury & Medical Coverage',
      desc: 'Active trip emergency medical hospitalization coverage details.',
      action: 'Medical Coverage Info',
      detail: 'Every active delivery trip is covered under the Tomattto Fleet Partner accidental insurance scheme. In any serious medical emergency, dial 112 immediately.'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
      {/* 1. High-Priority Emergency SOS Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(231, 76, 60, 0.18) 0%, rgba(30, 30, 36, 0.95) 100%)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1.5px solid rgba(231, 76, 60, 0.4)',
          padding: '20px',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: '#E74C3C',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(231, 76, 60, 0.5)',
              flexShrink: 0
            }}
          >
            <ShieldAlert size={24} />
          </div>
          <div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#FF6B6B',
                textTransform: 'uppercase',
                letterSpacing: '0.6px'
              }}
            >
              SAFETY & EMERGENCY PROTOCOL
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 900, color: '#FFFFFF', margin: '2px 0 0' }}>
              Rider Safety & Emergency SOS
            </h3>
            <p style={{ fontSize: '12px', color: '#D1D5DB', margin: '2px 0 0' }}>
              Instant safety dispatch and national emergency response for on-duty delivery partners.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
          <button
            onClick={onOpenSosModal}
            style={{
              padding: '13px 16px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: '#E74C3C',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(231, 76, 60, 0.4)'
            }}
            title="Trigger Fleet Emergency SOS"
          >
            <ShieldAlert size={16} />
            <span>Launch Emergency SOS</span>
          </button>

          <a
            href="tel:112"
            style={{
              padding: '13px 16px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              textDecoration: 'none'
            }}
            title="Dial National Emergency Service (112)"
          >
            <Ambulance size={16} />
            <span>National Emergency (112)</span>
          </a>
        </div>
      </div>

      {/* Notice on Verified Contact Channels */}
      <div
        style={{
          padding: '12px 14px',
          borderRadius: 'var(--radius-md, 8px)',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
          fontSize: '12px',
          color: 'var(--color-text-muted)'
        }}
      >
        <Phone size={16} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--color-primary)' }} />
        <div>
          <span style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>Dedicated Support Channels:</span> Review fleet operating procedures below or launch Emergency SOS for real-time safety dispatch. Phone helpline connects directly to National Emergency Service (112).
        </div>
      </div>

      {/* Active Guideline Popover / Info Card */}
      {activeGuideline && (
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: 'rgba(52, 152, 219, 0.1)',
            border: '1px solid rgba(52, 152, 219, 0.3)',
            color: 'var(--color-text-main)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <h5 style={{ margin: 0, fontSize: '13.5px', fontWeight: 800, color: '#3498DB' }}>
              {activeGuideline.title}
            </h5>
            <button
              onClick={() => setActiveGuideline(null)}
              style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', padding: 0 }}
            >
              <X size={15} />
            </button>
          </div>
          <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
            {activeGuideline.detail}
          </p>
        </div>
      )}

      {/* 2. Dispatch Helpdesk & Operational Guidelines */}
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
              <LifeBuoy size={17} color="var(--color-primary)" />
              <span>Fleet Operations Guidelines</span>
            </h4>
            <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
              Standard operating procedures for common delivery issues
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {helpTopics.map((topic, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-surface-muted)',
                border: '1px solid var(--color-border-subtle)',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ flex: 1, minWidth: '220px' }}>
                <h5 style={{ fontSize: '13px', fontWeight: 800, margin: 0 }}>
                  {topic.title}
                </h5>
                <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
                  {topic.desc}
                </p>
              </div>

              <button
                onClick={() => setActiveGuideline({ title: topic.title, detail: topic.detail })}
                style={{
                  padding: '7px 12px',
                  borderRadius: 'var(--radius-sm, 6px)',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-main)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                {topic.action}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Rider Safety Guidelines & Protection Tips */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldCheck size={16} color="var(--color-veg)" />
          <span>Daily Rider Safety Checkpoints</span>
        </h4>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', fontSize: '11.5px' }}>
          <div style={{ padding: '8px 10px', backgroundColor: 'var(--color-surface-muted)', borderRadius: 'var(--radius-sm, 6px)' }}>
            <b>✓ Mandatory Helmet</b>: Chin strap must remain fastened throughout the ride.
          </div>
          <div style={{ padding: '8px 10px', backgroundColor: 'var(--color-surface-muted)', borderRadius: 'var(--radius-sm, 6px)' }}>
            <b>✓ Speed Regulation</b>: Follow speed limits and ride carefully in wet/slippery conditions.
          </div>
          <div style={{ padding: '8px 10px', backgroundColor: 'var(--color-surface-muted)', borderRadius: 'var(--radius-sm, 6px)' }}>
            <b>✓ Night Reflective Gear</b>: Ensure your vehicle taillight and reflective jacket are visible.
          </div>
          <div style={{ padding: '8px 10px', backgroundColor: 'var(--color-surface-muted)', borderRadius: 'var(--radius-sm, 6px)' }}>
            <b>✓ Zero Tolerance Drinking</b>: 100% zero-alcohol and zero-narcotic policy on fleet duty.
          </div>
        </div>
      </div>

      {/* 4. Open Dedicated SOS Dialog Modal */}
      <button
        onClick={onOpenSosModal}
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
        <ShieldAlert size={16} color="#E74C3C" />
        <span>Open Floating Emergency SOS Dialog</span>
      </button>
    </div>
  );
};
