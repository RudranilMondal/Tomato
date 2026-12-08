import React, { useState, useEffect } from 'react';
import {
  FileSignature,
  CheckCircle2,
  Download,
  ShieldCheck,
  ScrollText
} from 'lucide-react';

interface RiderAgreementSectionProps {
  riderId?: string;
  riderName: string;
  riderPhone?: string;
}

interface SignedAgreementRecord {
  riderId: string;
  riderName: string;
  signature: string;
  signedAt: string;
}

const STORAGE_KEY = 'tomattto_rider_virtual_agreement';

const AGREEMENT_CLAUSES = [
  {
    title: '1. Independent Contractor Status',
    body: 'You operate as an independent G1 Bites Delivery Partner with full flexibility to toggle ON DUTY or OFFLINE at your convenience.'
  },
  {
    title: '2. KYC, Virtual ID & Road Safety',
    body: 'You must maintain valid Driving License, RC, and KYC documents, wear a fastened helmet, follow traffic laws, and present your live Virtual ID Card at pickups when requested.'
  },
  {
    title: '3. Order Integrity & OTP Handoff',
    body: 'Transport food safely in an insulated bag without tampering. Complete restaurant pickup verification and 4-digit Customer Delivery OTP accurately.'
  },
  {
    title: '4. Payouts, Tips & Ticket Disputes',
    body: 'Payouts (distance rate + tier multiplier + surge + 100% customer tips) credit upon delivery completion. Raise any payout discrepancy via the Rider Support Ticket System within 7 days.'
  },
  {
    title: '5. Customer Data Privacy & Conduct',
    body: 'Customer phone numbers and delivery addresses may only be used to complete the active delivery and must never be stored or shared.'
  },
  {
    title: '6. Compliance & Account Standing',
    body: 'Fraudulent OTPs, package tampering, or safety violations may result in suspension. Either party may terminate this agreement with verified payouts settled normally.'
  }
];

export const RiderAgreementSection: React.FC<RiderAgreementSectionProps> = ({
  riderId = 'G1R-LOCAL',
  riderName,
  riderPhone = ''
}) => {
  const [signedRecord, setSignedRecord] = useState<SignedAgreementRecord | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });

  const [signatureInput, setSignatureInput] = useState(riderName || '');
  const [agreedChecked, setAgreedChecked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!signatureInput && riderName) {
      setSignatureInput(riderName);
    }
  }, [riderName, signatureInput]);

  const handleSign = (e: React.FormEvent) => {
    e.preventDefault();
    if (signatureInput.trim().length < 2) {
      setErrorMsg('Please enter your full name as your digital signature.');
      return;
    }
    if (!agreedChecked) {
      setErrorMsg('Please check the confirmation box to accept the agreement.');
      return;
    }
    setErrorMsg('');
    const record: SignedAgreementRecord = {
      riderId,
      riderName,
      signature: signatureInput.trim(),
      signedAt: new Date().toISOString()
    };
    setSignedRecord(record);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {}
  };

  const handleDownloadAgreement = () => {
    const content = [
      'G1 BITES — DELIVERY PARTNER VIRTUAL AGREEMENT',
      '=============================================',
      `Rider Name: ${riderName}`,
      `Rider ID: ${riderId}`,
      riderPhone ? `Phone: ${riderPhone}` : '',
      signedRecord
        ? `Status: DIGITALLY SIGNED\nSignature: ${signedRecord.signature}\nSigned At: ${new Date(signedRecord.signedAt).toLocaleString()}`
        : 'Status: PENDING SIGNATURE',
      '',
      ...AGREEMENT_CLAUSES.map((c) => `${c.title}\n${c.body}\n`)
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `G1_Bites_Rider_Agreement_${riderId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
      {/* Header Card */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 14px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <FileSignature size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '15.5px', fontWeight: 800, margin: 0 }}>
              Delivery Partner Virtual Agreement
            </h3>
            <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
              Digital fleet contract &amp; compliance terms
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadAgreement}
          style={{
            padding: '8px 12px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: 'var(--color-surface-muted)',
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
          <Download size={14} />
          <span>Download Copy</span>
        </button>
      </div>

      {/* Signed Status Banner */}
      {signedRecord && (
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 'var(--radius-md, 10px)',
            backgroundColor: 'rgba(46, 204, 113, 0.12)',
            border: '1.5px solid rgba(46, 204, 113, 0.35)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px'
          }}
        >
          <CheckCircle2 size={20} color="#10B981" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#10B981' }}>
              Agreement Digitally Signed ✓
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-main)', marginTop: '3px' }}>
              Signed by <b>{signedRecord.signature}</b> on{' '}
              {new Date(signedRecord.signedAt).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* Agreement Clauses */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 14px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 800 }}>
          <ScrollText size={16} color="var(--color-primary)" />
          <span>Terms &amp; Fleet Partner Covenants</span>
        </div>

        {AGREEMENT_CLAUSES.map((clause, idx) => (
          <div
            key={idx}
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-surface-muted)',
              border: '1px solid var(--color-border-subtle)'
            }}
          >
            <div style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '4px' }}>
              {clause.title}
            </div>
            <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.45 }}>
              {clause.body}
            </p>
          </div>
        ))}
      </div>

      {/* Digital Signature Box (if not signed yet) */}
      {!signedRecord && (
        <form
          onSubmit={handleSign}
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg, 14px)',
            border: '1.5px solid var(--color-primary)',
            padding: '16px',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', fontWeight: 800 }}>
            <ShieldCheck size={17} color="var(--color-primary)" />
            <span>Electronic Signature Acceptance</span>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '5px' }}>
              Type Full Legal Name as Digital Signature
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={signatureInput}
              onChange={(e) => setSignatureInput(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md, 8px)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg)',
                color: 'var(--color-text-main)',
                fontSize: '13.5px',
                fontWeight: 700
              }}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: 'var(--color-text-main)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={agreedChecked}
              onChange={(e) => setAgreedChecked(e.target.checked)}
              style={{ marginTop: '3px', accentColor: 'var(--color-primary)' }}
            />
            <span>
              I have read and agree to all terms of the G1 Bites Delivery Partner Virtual Agreement.
            </span>
          </label>

          {errorMsg && (
            <div style={{ fontSize: '12px', color: '#EF4444', fontWeight: 600 }}>
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: 'var(--shadow-glow)'
            }}
          >
            Sign Agreement Digitally
          </button>
        </form>
      )}
    </div>
  );
};
