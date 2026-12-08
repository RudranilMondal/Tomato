import React from 'react';
import {
  FileCheck,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Camera,
  ExternalLink,
  Package,
  FileQuestion
} from 'lucide-react';
import { maskAadhaar, maskPan } from '../../../lib/masking';
import { RiderKycDocuments } from '../../../types';

interface RiderDocumentsSectionProps {
  promptSelfieVerification: () => void;
  activeSelfiePrompt: boolean;
  onOpenKycModal: () => void;
  allRiderApplications?: any[];
  activeRiderApplicant?: any;
}

export const RiderDocumentsSection: React.FC<RiderDocumentsSectionProps> = ({
  promptSelfieVerification,
  activeSelfiePrompt,
  onOpenKycModal,
  allRiderApplications = [],
  activeRiderApplicant
}) => {
  const activeApp =
    activeRiderApplicant ||
    allRiderApplications.find((a) => a.status === 'approved') ||
    allRiderApplications[0] ||
    null;

  const isApproved = activeApp?.status === 'approved';
  const isUnderReview = activeApp?.status === 'under_review' || activeApp?.status === 'submitted';
  const isActionReq = activeApp?.status === 'rejected' || activeApp?.status === 'action_required';

  const getDocStatus = (
    docKey: keyof RiderKycDocuments,
    hasNumberOrUploaded: boolean
  ) => {
    const explicitStatus = activeApp?.documentStatuses?.[docKey];
    if (explicitStatus === 'verified') {
      return { label: 'Verified ✓', color: 'var(--color-veg)', bg: 'rgba(46, 204, 113, 0.15)', icon: <CheckCircle2 size={12} /> };
    }
    if (explicitStatus === 'rejected') {
      return { label: 'Rejected', color: '#E74C3C', bg: 'rgba(231, 76, 60, 0.15)', icon: <AlertCircle size={12} /> };
    }
    if (explicitStatus === 'pending') {
      return { label: 'Pending Review', color: '#F39C12', bg: 'rgba(243, 156, 18, 0.15)', icon: <Clock size={12} /> };
    }
    if (isApproved && hasNumberOrUploaded) {
      return { label: 'Verified ✓', color: 'var(--color-veg)', bg: 'rgba(46, 204, 113, 0.15)', icon: <CheckCircle2 size={12} /> };
    }
    if (hasNumberOrUploaded) {
      return { label: 'Pending Review', color: '#F39C12', bg: 'rgba(243, 156, 18, 0.15)', icon: <Clock size={12} /> };
    }
    return { label: 'Not Submitted', color: '#9CA3AF', bg: 'rgba(255, 255, 255, 0.08)', icon: <FileQuestion size={12} /> };
  };

  const hasDl = !!(activeApp?.drivingLicenseNumber || activeApp?.documents?.drivingLicenseFront);
  const dlStatus = getDocStatus('drivingLicenseFront', hasDl);
  const dlNumber = activeApp?.drivingLicenseNumber || (activeApp?.documents?.drivingLicenseFront ? 'Document Uploaded' : 'Not submitted');

  const hasRc = !!(activeApp?.vehicleNumber || activeApp?.documents?.vehicleRc);
  const rcStatus = getDocStatus('vehicleRc', hasRc);
  const rcNumber = activeApp?.vehicleNumber
    ? `${activeApp.vehicleNumber}${activeApp.vehicleModel ? ` • ${activeApp.vehicleModel}` : ''}`
    : activeApp?.documents?.vehicleRc
    ? 'Document Uploaded'
    : 'Not submitted';

  const hasAadhaar = !!(activeApp?.aadhaarNumber || activeApp?.documents?.aadhaarFront);
  const aadhaarStatus = getDocStatus('aadhaarFront', hasAadhaar);
  const aadhaarNumber = activeApp?.aadhaarNumber
    ? maskAadhaar(activeApp.aadhaarNumber)
    : activeApp?.documents?.aadhaarFront
    ? 'Document Uploaded'
    : 'Not submitted';

  const hasPan = !!(activeApp?.panNumber || activeApp?.documents?.panFront);
  const panStatus = getDocStatus('panFront', hasPan);
  const panNumber = activeApp?.panNumber
    ? maskPan(activeApp.panNumber)
    : activeApp?.documents?.panFront
    ? 'Document Uploaded'
    : 'Not submitted';

  const documents = [
    {
      title: 'Commercial Driving License',
      docNumber: dlNumber,
      status: dlStatus.label,
      badgeColor: dlStatus.color,
      badgeBg: dlStatus.bg,
      badgeIcon: dlStatus.icon,
      icon: '🚗',
      note: hasDl ? 'MCWG / LMV category certification' : 'Upload valid commercial driving license'
    },
    {
      title: 'Vehicle Registration Certificate (RC)',
      docNumber: rcNumber,
      status: rcStatus.label,
      badgeColor: rcStatus.color,
      badgeBg: rcStatus.bg,
      badgeIcon: rcStatus.icon,
      icon: '🏍️',
      note: hasRc ? 'Vehicle ownership & registration record' : 'Upload vehicle RC certificate'
    },
    {
      title: 'Aadhaar Identity Card',
      docNumber: aadhaarNumber,
      status: aadhaarStatus.label,
      badgeColor: aadhaarStatus.color,
      badgeBg: aadhaarStatus.bg,
      badgeIcon: aadhaarStatus.icon,
      icon: '🪪',
      note: hasAadhaar ? 'UIDAI government identity verification' : 'Upload front & back Aadhaar copy'
    },
    {
      title: 'Permanent Account Number (PAN)',
      docNumber: panNumber,
      status: panStatus.label,
      badgeColor: panStatus.color,
      badgeBg: panStatus.bg,
      badgeIcon: panStatus.icon,
      icon: '🛡️',
      note: hasPan ? 'Income Tax Department taxpayer record' : 'Upload PAN card copy'
    }
  ];

  const starterKitStatus = activeApp?.starterKitStatus || 'not_allocated';
  const isKitDelivered = starterKitStatus === 'delivered' || starterKitStatus === 'handed_over';
  const isKitDispatched = starterKitStatus === 'dispatched' || starterKitStatus === 'ready_for_dispatch';
  const isKitAllocated = starterKitStatus === 'allocated';

  const kitStatusBadge = isKitDelivered
    ? { label: 'Delivered ✓', color: 'var(--color-veg)', bg: 'rgba(46, 204, 113, 0.15)' }
    : isKitDispatched
    ? { label: 'In Transit', color: '#F39C12', bg: 'rgba(243, 156, 18, 0.15)' }
    : isKitAllocated
    ? { label: 'Allocated', color: '#3498DB', bg: 'rgba(52, 152, 219, 0.15)' }
    : { label: 'Not Allocated', color: '#9CA3AF', bg: 'rgba(255, 255, 255, 0.08)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
      {/* 1. Verified Compliance Status Banner */}
      <div
        style={{
          backgroundColor: isApproved
            ? 'rgba(46, 204, 113, 0.12)'
            : isUnderReview
            ? 'rgba(243, 156, 18, 0.12)'
            : isActionReq
            ? 'rgba(231, 76, 60, 0.12)'
            : 'rgba(255, 255, 255, 0.05)',
          border: `1.5px solid ${
            isApproved
              ? 'var(--color-veg, #2ECC71)'
              : isUnderReview
              ? 'rgba(243, 156, 18, 0.4)'
              : isActionReq
              ? 'rgba(231, 76, 60, 0.4)'
              : 'var(--color-border)'
          }`,
          borderRadius: 'var(--radius-lg, 12px)',
          padding: '16px',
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
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              backgroundColor: isApproved
                ? 'var(--color-veg, #2ECC71)'
                : isUnderReview
                ? '#F39C12'
                : isActionReq
                ? '#E74C3C'
                : 'rgba(255, 255, 255, 0.1)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {isApproved ? <ShieldCheck size={22} /> : isActionReq ? <AlertCircle size={22} /> : <FileCheck size={22} />}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  backgroundColor: isApproved
                    ? 'var(--color-veg, #2ECC71)'
                    : isUnderReview
                    ? '#F39C12'
                    : isActionReq
                    ? '#E74C3C'
                    : 'rgba(255, 255, 255, 0.15)',
                  color: '#FFFFFF',
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '1px 6px',
                  borderRadius: '4px'
                }}
              >
                {isApproved
                  ? 'ACTIVE & COMPLIANT'
                  : isUnderReview
                  ? 'APPLICATION UNDER REVIEW'
                  : isActionReq
                  ? 'ACTION REQUIRED'
                  : 'ONBOARDING INCOMPLETE'}
              </span>
              {activeApp?.applicationRef && (
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                  Ref: {activeApp.applicationRef}
                </span>
              )}
            </div>
            <h4 style={{ fontSize: '15px', fontWeight: 800, margin: '2px 0 0' }}>
              {isApproved
                ? 'All Mandatory KYC Documents Approved'
                : isUnderReview
                ? 'KYC Documents Submitted for Verification'
                : isActionReq
                ? 'Document Correction or Re-Upload Required'
                : 'KYC Document Submission Pending'}
            </h4>
            <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '1px 0 0' }}>
              {isApproved
                ? 'Background verification & legal onboarding cleared by G1 Bites Fleet Ops'
                : isUnderReview
                ? 'Fleet Ops is currently reviewing your uploaded certificates'
                : isActionReq
                ? 'Please check rejected items and upload clear certificate copies'
                : 'Upload commercial license, vehicle RC, and identity documents to begin delivering'}
            </p>
          </div>
        </div>

        <button
          onClick={onOpenKycModal}
          style={{
            padding: '7px 12px',
            borderRadius: 'var(--radius-sm, 6px)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-main)',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <span>Manage KYC Documents</span>
          <ExternalLink size={12} />
        </button>
      </div>

      {/* 2. Duty Selfie Verification Status */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '16px',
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
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: activeSelfiePrompt ? 'rgba(231, 76, 60, 0.15)' : 'rgba(52, 152, 219, 0.15)',
              color: activeSelfiePrompt ? '#E74C3C' : '#3498DB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Camera size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  backgroundColor: activeSelfiePrompt ? 'rgba(231, 76, 60, 0.15)' : 'rgba(46, 204, 113, 0.15)',
                  color: activeSelfiePrompt ? '#E74C3C' : 'var(--color-veg)',
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '1px 6px',
                  borderRadius: '4px'
                }}
              >
                {activeSelfiePrompt ? 'SELFIE REQUIRED' : 'COMPLIANT TODAY'}
              </span>
            </div>
            <h4 style={{ fontSize: '14.5px', fontWeight: 800, margin: '2px 0 0' }}>
              Duty Facial & Safety Gear Check
            </h4>
            <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: '1px 0 0' }}>
              Protects partner identity and verifies rider safety gear compliance on shift
            </p>
          </div>
        </div>

        <button
          onClick={promptSelfieVerification}
          style={{
            padding: '8px 14px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: activeSelfiePrompt ? 'var(--color-primary)' : 'var(--color-surface-muted)',
            color: activeSelfiePrompt ? '#FFFFFF' : 'var(--color-text-main)',
            border: activeSelfiePrompt ? 'none' : '1px solid var(--color-border)',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Camera size={14} />
          <span>{activeSelfiePrompt ? 'Take Duty Selfie Now' : 'Re-verify Photo'}</span>
        </button>
      </div>

      {/* 3. Starter Kit Physical Equipment Allocation */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={17} color="var(--color-primary)" />
            <h4 style={{ fontSize: '14px', fontWeight: 800, margin: 0 }}>
              Physical Starter Kit & Equipment
            </h4>
          </div>
          <span
            style={{
              backgroundColor: kitStatusBadge.bg,
              color: kitStatusBadge.color,
              fontSize: '10.5px',
              fontWeight: 800,
              padding: '2px 6px',
              borderRadius: '4px'
            }}
          >
            {kitStatusBadge.label}
          </span>
        </div>

        {starterKitStatus !== 'not_allocated' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', fontSize: '12px' }}>
            {[
              { item: 'Thermal Delivery Bag', status: kitStatusBadge.label },
              { item: `Official Rider T-Shirt (${activeApp?.starterKitTshirtSize || 'M'})`, status: kitStatusBadge.label }
            ].map((kit, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  borderRadius: 'var(--radius-md, 8px)',
                  padding: '8px 10px',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '11.5px' }}>{kit.item}</div>
                <div style={{ fontSize: '10px', color: kitStatusBadge.color, fontWeight: 600, marginTop: '2px' }}>
                  {kit.status}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-surface-muted)',
              fontSize: '11.5px',
              color: 'var(--color-text-muted)',
              textAlign: 'center'
            }}
          >
            Physical starter kit (thermal delivery bag and official partner t-shirt) allocation is pending fleet approval.
          </div>
        )}
      </div>

      {/* 4. Document Verification Cards Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '2px 0 0', color: 'var(--color-text-muted)' }}>
          Verified Identity & Legal Certificates ({documents.length})
        </h4>

        {documents.map((doc, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg, 12px)',
              border: '1px solid var(--color-border)',
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-surface-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  flexShrink: 0
                }}
              >
                {doc.icon}
              </div>

              <div style={{ minWidth: 0 }}>
                <h5 style={{ fontSize: '13.5px', fontWeight: 800, margin: 0 }}>
                  {doc.title}
                </h5>
                <div style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  Document Reference: <b style={{ color: 'var(--color-text-main)' }}>{doc.docNumber}</b>
                </div>
                <div style={{ fontSize: '10.5px', color: 'var(--color-text-muted)', marginTop: '1px' }}>
                  {doc.note}
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <span
                style={{
                  backgroundColor: doc.badgeBg,
                  color: doc.badgeColor,
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: '4px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                {doc.badgeIcon}
                <span>{doc.status}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
