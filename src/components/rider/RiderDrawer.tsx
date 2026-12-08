import React, { useEffect } from 'react';
import {
  LayoutDashboard,
  Flame,
  Navigation,
  DollarSign,
  FileCheck,
  LifeBuoy,
  User,
  X,
  Bike,
  Award,
  Power,
  ShieldAlert,
  LogOut,
  ChevronRight,
  BadgeCheck,
  FileSignature,
  ShoppingBag
} from 'lucide-react';
import { RiderSection, RIDER_NAV_ITEMS } from './riderNavigation';
import { useTomattto } from '../../context/TomatttoContext';
import { LANGUAGE_OPTIONS } from '../../lib/i18n';

interface RiderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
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

export const RiderDrawer: React.FC<RiderDrawerProps> = ({
  isOpen,
  onClose,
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
  // Handle ESC key to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when drawer is open on mobile
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const getSectionIcon = (id: RiderSection) => {
    switch (id) {
      case 'dashboard':
        return <LayoutDashboard size={19} />;
      case 'requests':
        return <Flame size={19} />;
      case 'active_ride':
        return <Navigation size={19} />;
      case 'earnings':
        return <DollarSign size={19} />;
      case 'documents':
        return <FileCheck size={19} />;
      case 'id_card':
        return <BadgeCheck size={19} />;
      case 'agreement':
        return <FileSignature size={19} />;
      case 'store':
        return <ShoppingBag size={19} />;
      case 'support':
        return <LifeBuoy size={19} />;
      case 'profile':
        return <User size={19} />;
      default:
        return <Bike size={19} />;
    }
  };

  const getSectionBadge = (id: RiderSection) => {
    switch (id) {
      case 'requests':
        if (availableRequestsCount > 0) {
          return (
            <span
              style={{
                backgroundColor: 'var(--color-primary, #FF4B3A)',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 800,
                padding: '2px 7px',
                borderRadius: '999px',
                boxShadow: '0 2px 6px rgba(255, 75, 58, 0.4)'
              }}
            >
              {availableRequestsCount}
            </span>
          );
        }
        return null;

      case 'active_ride':
        if (hasActiveOrder) {
          return (
            <span
              style={{
                backgroundColor: 'rgba(46, 204, 113, 0.2)',
                color: 'var(--color-veg, #2ECC71)',
                border: '1px solid rgba(46, 204, 113, 0.4)',
                fontSize: '10px',
                fontWeight: 800,
                padding: '2px 6px',
                borderRadius: '4px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px'
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-veg, #2ECC71)'
                }}
              />
              ACTIVE
            </span>
          );
        }
        return null;

      case 'earnings':
        return (
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--color-veg, #2ECC71)'
            }}
          >
            ₹{earningsToday}
          </span>
        );

      case 'documents':
        return (
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              color: '#3498DB',
              backgroundColor: 'rgba(52, 152, 219, 0.15)',
              padding: '1px 5px',
              borderRadius: '4px'
            }}
          >
            Verified ✓
          </span>
        );

      case 'support':
        return (
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              color: '#E74C3C',
              backgroundColor: 'rgba(231, 76, 60, 0.15)',
              padding: '1px 5px',
              borderRadius: '4px'
            }}
          >
            24x7 SOS
          </span>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex'
      }}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(3px)',
          transition: 'opacity 0.2s ease'
        }}
        aria-label="Close menu backdrop"
      />

      {/* Drawer Panel */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '320px',
          height: '100%',
          backgroundColor: '#17171C',
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-xl)',
          borderRight: '1px solid rgba(255, 255, 255, 0.1)',
          animation: 'slideRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          overflowY: 'auto'
        }}
        className="no-scrollbar"
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: 'max(18px, env(safe-area-inset-top)) 16px 14px 16px',
            background: 'linear-gradient(135deg, #3A0015 0%, #5C0122 100%)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          {/* Top Row: App Label & Close Button */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-primary, #FF4B3A)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(255, 75, 58, 0.4)'
                }}
              >
                <Bike size={18} />
              </div>
              <div>
                <h3
                  style={{
                    fontSize: '14px',
                    fontWeight: 900,
                    margin: 0,
                    letterSpacing: '0.4px',
                    color: '#FFFFFF'
                  }}
                >
                  G1 Bites
                </h3>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    color: '#9CA3AF',
                    textTransform: 'uppercase',
                    letterSpacing: '0.6px'
                  }}
                >
                  Rider Terminal
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#D1D5DB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'background-color 0.15s ease'
              }}
              title="Close Navigation Drawer"
              aria-label="Close Navigation"
            >
              <X size={16} />
            </button>
          </div>

          {/* Rider Profile Card in Drawer */}
          <div
            onClick={() => {
              onSelectSection('profile');
              onClose();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 12px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
              transition: 'background-color 0.15s ease'
            }}
            title="Click to view full Profile"
          >
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                flexShrink: 0
              }}
            >
              <img
                src={
                  riderAvatar ||
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'
                }
                alt={riderName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {riderName}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginTop: '2px',
                  flexWrap: 'wrap'
                }}
              >
                <span
                  style={{
                    fontSize: '9px',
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
                    padding: '1px 6px',
                    borderRadius: '4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '2px'
                  }}
                >
                  <Award size={9} />
                  <span>{riderTier}</span>
                </span>

                <span style={{ fontSize: '10px', color: '#9CA3AF' }}>
                  {riderPhone}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items (The 7 Dedicated Sections) */}
        <div style={{ flex: 1, padding: '12px 10px' }}>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 800,
              color: '#6B7280',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              padding: '6px 10px',
              marginBottom: '4px'
            }}
          >
            Portal Navigation
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {RIDER_NAV_ITEMS.map((item) => {
              const isSelected = activeSection === item.id;
              const badge = getSectionBadge(item.id);

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectSection(item.id);
                    onClose();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '11px 12px',
                    borderRadius: 'var(--radius-md, 8px)',
                    backgroundColor: isSelected
                      ? 'rgba(255, 75, 58, 0.14)'
                      : 'transparent',
                    border: isSelected
                      ? '1px solid rgba(255, 75, 58, 0.35)'
                      : '1px solid transparent',
                    color: isSelected ? '#FFFFFF' : '#D1D5DB',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  className="rider-drawer-item"
                >
                  {/* Left accent bar for active section */}
                  {isSelected && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: '15%',
                        bottom: '15%',
                        width: '3.5px',
                        backgroundColor: 'var(--color-primary, #FF4B3A)',
                        borderRadius: '0 4px 4px 0'
                      }}
                    />
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        backgroundColor: isSelected
                          ? 'var(--color-primary, #FF4B3A)'
                          : 'rgba(255, 255, 255, 0.06)',
                        color: isSelected ? '#FFFFFF' : '#9CA3AF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {getSectionIcon(item.id)}
                    </div>

                    <div>
                      <div
                        style={{
                          fontSize: '13.5px',
                          fontWeight: isSelected ? 800 : 600,
                          color: isSelected ? '#FFFFFF' : '#E5E7EB',
                          letterSpacing: '0.2px'
                        }}
                      >
                        {item.label}
                      </div>
                      <div
                        style={{
                          fontSize: '10.5px',
                          color: isSelected ? 'rgba(255, 255, 255, 0.7)' : '#6B7280',
                          marginTop: '1px'
                        }}
                      >
                        {item.description}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {badge}
                    <ChevronRight
                      size={14}
                      color={isSelected ? 'var(--color-primary, #FF4B3A)' : '#4B5563'}
                    />
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Drawer Footer Actions */}
        <div
          style={{
            padding: '14px 14px max(18px, env(safe-area-inset-bottom)) 14px',
            backgroundColor: '#3A0015',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}
        >
          {/* App Language Switcher (English / Hindi / Punjabi) */}
          <div
            style={{
              padding: '8px 10px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#D1D5DB' }}>
              App Language
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    style={{
                      padding: '6px 4px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: active ? 'none' : '1px solid rgba(255, 255, 255, 0.14)',
                      backgroundColor: active ? 'var(--color-primary, #6D28D9)' : 'rgba(255, 255, 255, 0.04)',
                      color: '#FFFFFF'
                    }}
                  >
                    {opt.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shift Duty Switch in Drawer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 12px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: isRiderOnline
                    ? 'var(--color-veg, #2ECC71)'
                    : '#E74C3C'
                }}
              />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#E5E7EB' }}>
                Duty: {isRiderOnline ? 'ON DUTY' : 'OFFLINE'}
              </span>
            </div>

            <button
              onClick={onToggleOnline}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full, 999px)',
                backgroundColor: isRiderOnline
                  ? 'var(--color-veg, #2ECC71)'
                  : 'rgba(255, 255, 255, 0.12)',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <Power size={11} />
              <span>{isRiderOnline ? 'Go Offline' : 'Go Online'}</span>
            </button>
          </div>

          {/* Quick SOS & Signout Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              onClick={() => {
                onClose();
                onOpenSos();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                padding: '8px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'rgba(231, 76, 60, 0.15)',
                color: '#FF6B6B',
                border: '1px solid rgba(231, 76, 60, 0.3)',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
              title="Emergency SOS"
            >
              <ShieldAlert size={14} />
              <span>SOS Help</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onSignOut();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                padding: '8px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                color: '#D1D5DB',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
              title="Exit terminal"
            >
              <LogOut size={13} />
              <span>Exit Terminal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
