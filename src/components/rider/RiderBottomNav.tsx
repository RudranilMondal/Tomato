import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Flame,
  Navigation,
  DollarSign,
  LayoutGrid,
  FileCheck,
  BadgeCheck,
  FileSignature,
  ShoppingBag,
  LifeBuoy,
  User,
  X,
  Bike,
  Award,
  Power,
  ShieldAlert,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { RiderSection, RIDER_NAV_ITEMS } from './riderNavigation';
import { useTomattto } from '../../context/TomatttoContext';
import { LANGUAGE_OPTIONS } from '../../lib/i18n';
import { UserAvatar } from '../common/UserAvatar';

interface RiderBottomNavProps {
  activeSection: RiderSection;
  onSelectSection: (section: RiderSection) => void;
  riderName: string;
  riderPhone: string;
  riderAvatar?: string;
  riderTier?: string;
  earningsToday: number;
  tripsToday: number;
  hasActiveOrder: boolean;
  availableRequestsCount: number;
  isRiderOnline: boolean;
  onToggleOnline: () => void;
  onOpenSos: () => void;
  onSignOut: () => void;
}

const SECONDARY_SECTIONS: RiderSection[] = [
  'documents',
  'id_card',
  'agreement',
  'store',
  'support',
  'profile'
];

export const RiderBottomNav: React.FC<RiderBottomNavProps> = ({
  activeSection,
  onSelectSection,
  riderName,
  riderPhone,
  riderAvatar,
  riderTier = 'bronze',
  earningsToday,
  tripsToday,
  hasActiveOrder,
  availableRequestsCount,
  isRiderOnline,
  onToggleOnline,
  onOpenSos,
  onSignOut
}) => {
  const { language, setLanguage } = useTomattto();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMoreOpen) {
        setIsMoreOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMoreOpen]);

  const isMoreActive = SECONDARY_SECTIONS.includes(activeSection);

  const getSectionIcon = (id: RiderSection, size = 19) => {
    switch (id) {
      case 'dashboard':
        return <LayoutDashboard size={size} />;
      case 'requests':
        return <Flame size={size} />;
      case 'active_ride':
        return <Navigation size={size} />;
      case 'earnings':
        return <DollarSign size={size} />;
      case 'documents':
        return <FileCheck size={size} />;
      case 'id_card':
        return <BadgeCheck size={size} />;
      case 'agreement':
        return <FileSignature size={size} />;
      case 'store':
        return <ShoppingBag size={size} />;
      case 'support':
        return <LifeBuoy size={size} />;
      case 'profile':
        return <User size={size} />;
      default:
        return <Bike size={size} />;
    }
  };

  const secondaryItems = RIDER_NAV_ITEMS.filter((item) =>
    SECONDARY_SECTIONS.includes(item.id)
  );

  const primaryTabs: { id: RiderSection | 'more'; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Home', icon: <LayoutDashboard size={20} /> },
    { id: 'requests', label: 'Requests', icon: <Flame size={20} /> },
    { id: 'active_ride', label: 'Active', icon: <Navigation size={20} /> },
    { id: 'earnings', label: 'Earnings', icon: <DollarSign size={20} /> },
    { id: 'more', label: 'More', icon: <LayoutGrid size={20} /> }
  ];

  return (
    <>
      {/* More Bottom Sheet */}
      {isMoreOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end'
          }}
        >
          <div
            onClick={() => setIsMoreOpen(false)}
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              backdropFilter: 'blur(3px)'
            }}
          />

          <div
            style={{
              position: 'relative',
              backgroundColor: 'var(--color-bg, #16161C)',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              borderTop: '1px solid var(--color-border)',
              maxHeight: '85vh',
              overflowY: 'auto',
              paddingBottom: 'max(20px, env(safe-area-inset-bottom))',
              boxShadow: '0 -10px 30px rgba(0, 0, 0, 0.45)',
              color: 'var(--color-text-main)'
            }}
            className="no-scrollbar"
          >
            {/* Header with G1 Bites Branding */}
            <div
              style={{
                padding: '16px 18px',
                background: 'linear-gradient(135deg, #3A0015 0%, #5C0122 100%)',
                borderTopLeftRadius: '20px',
                borderTopRightRadius: '20px',
                color: '#FFFFFF'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <img
                      src="/logo-rider.png"
                      alt="G1 Bites"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 900, margin: 0, color: '#FFFFFF' }}>
                      G1 Bites
                    </h3>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        color: '#D1D5DB',
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px'
                      }}
                    >
                      Rider Terminal
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsMoreOpen(false)}
                  aria-label="Close Menu"
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Rider Summary Card */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.12)'
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '2px solid rgba(255, 255, 255, 0.25)',
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <UserAvatar src={riderAvatar} name={riderName} size={44} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {riderName}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: 'rgba(245, 158, 11, 0.2)',
                        color: '#FBBF24',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}
                    >
                      <Award size={10} />
                      {riderTier}
                    </span>
                    <span style={{ fontSize: '11px', color: '#E5E7EB' }}>
                      {riderPhone || 'Phone not set'}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 900, color: '#2ECC71' }}>
                    ₹{earningsToday}
                  </div>
                  <div style={{ fontSize: '10px', color: '#D1D5DB' }}>
                    {tripsToday} trips
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions: Duty Toggle + SOS */}
            <div style={{ padding: '14px 16px 6px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                onClick={onToggleOnline}
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: isRiderOnline ? 'rgba(46, 204, 113, 0.16)' : 'var(--color-surface)',
                  border: `1px solid ${isRiderOnline ? '#2ECC71' : 'var(--color-border)'}`,
                  color: isRiderOnline ? '#2ECC71' : 'var(--color-text-main)',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <Power size={14} />
                <span>{isRiderOnline ? 'ON DUTY' : 'GO ONLINE'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMoreOpen(false);
                  onOpenSos();
                }}
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(231, 76, 60, 0.14)',
                  border: '1px solid rgba(231, 76, 60, 0.35)',
                  color: '#E74C3C',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <ShieldAlert size={14} />
                <span>24x7 SOS</span>
              </button>
            </div>

            {/* All Secondary Sections */}
            <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>
                Rider Services & Account
              </div>
              {secondaryItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection(item.id);
                      setIsMoreOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '11px 12px',
                      borderRadius: '12px',
                      backgroundColor: isActive ? 'rgba(255, 75, 58, 0.12)' : 'var(--color-surface)',
                      border: `1px solid ${isActive ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      color: 'var(--color-text-main)',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '10px',
                          backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                          color: isActive ? '#FFFFFF' : 'var(--color-text-main)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {getSectionIcon(item.id, 17)}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 700 }}>{item.label}</div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.description}
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={16} color="var(--color-text-muted)" />
                  </button>
                );
              })}
            </div>

            {/* Language Selector */}
            <div style={{ padding: '6px 16px 12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                Language
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: '8px',
                      border: `1px solid ${language === opt.code ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: language === opt.code ? 'rgba(255, 75, 58, 0.14)' : 'var(--color-surface)',
                      color: language === opt.code ? 'var(--color-primary)' : 'var(--color-text-main)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {opt.nativeLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Sign Out */}
            <div style={{ padding: '4px 16px 8px' }}>
              <button
                type="button"
                onClick={() => {
                  setIsMoreOpen(false);
                  onSignOut();
                }}
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(231, 76, 60, 0.1)',
                  border: '1px solid rgba(231, 76, 60, 0.28)',
                  color: '#E74C3C',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Tabs */}
      <nav
        aria-label="Rider Bottom Navigation"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          backgroundColor: 'var(--color-surface)',
          borderTop: '1px solid var(--color-border)',
          paddingTop: '6px',
          paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
          flexShrink: 0,
          zIndex: 35,
          boxShadow: '0 -2px 12px rgba(0, 0, 0, 0.08)'
        }}
      >
        {primaryTabs.map((tab) => {
          const isActive =
            tab.id === 'more'
              ? isMoreOpen || isMoreActive
              : !isMoreOpen && activeSection === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'more') {
                  setIsMoreOpen((prev) => !prev);
                } else {
                  setIsMoreOpen(false);
                  onSelectSection(tab.id);
                }
              }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                padding: '4px 2px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: isActive ? 'var(--color-primary, #FF4B3A)' : 'var(--color-text-muted)',
                position: 'relative',
                transition: 'color 0.15s ease'
              }}
            >
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                {tab.icon}
                {tab.id === 'requests' && availableRequestsCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-8px',
                      minWidth: '16px',
                      height: '16px',
                      borderRadius: '9999px',
                      backgroundColor: 'var(--color-primary, #FF4B3A)',
                      color: '#FFFFFF',
                      fontSize: '9px',
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 4px'
                    }}
                  >
                    {availableRequestsCount}
                  </span>
                )}
                {tab.id === 'active_ride' && hasActiveOrder && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-2px',
                      right: '-4px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: '#2ECC71',
                      border: '1.5px solid var(--color-surface)'
                    }}
                  />
                )}
              </div>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: isActive ? 800 : 600,
                  lineHeight: 1.1
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
