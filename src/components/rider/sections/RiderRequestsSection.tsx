import React from 'react';
import {
  Flame,
  Zap,
  MapPin,
  Clock,
  ChevronDown,
  ChevronUp,
  Power,
  Bike,
  AlertTriangle,
  ArrowRight,
  Store,
  Check
} from 'lucide-react';

interface RiderRequestsSectionProps {
  isRiderOnline: boolean;
  setIsRiderOnline: (online: boolean) => void;
  availableRiderOrders: any[];
  riderDeliveryRequest: any | null;
  activeRiderOrder: any | null;
  expandedOrderId: string | null;
  setExpandedOrderId: (orderId: string | null) => void;
  handleAccept: (orderId?: string) => void;
  handleReject: (orderId?: string) => void;
  getOrderPayout: (ord: any) => number;
  formatDeliveryAddress: (addr: any) => string;
  onNavigateToActiveRide: () => void;
}

export const RiderRequestsSection: React.FC<RiderRequestsSectionProps> = ({
  isRiderOnline,
  setIsRiderOnline,
  availableRiderOrders,
  riderDeliveryRequest,
  activeRiderOrder,
  expandedOrderId,
  setExpandedOrderId,
  handleAccept,
  handleReject,
  getOrderPayout,
  formatDeliveryAddress,
  onNavigateToActiveRide
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* 1. If currently on an active delivery, inform rider */}
      {activeRiderOrder && (
        <div
          onClick={onNavigateToActiveRide}
          style={{
            backgroundColor: 'rgba(46, 204, 113, 0.12)',
            border: '1.5px solid var(--color-veg, #2ECC71)',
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
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-veg, #2ECC71)'
              }}
            />
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-main)' }}>
              You have an active delivery (#{activeRiderOrder.id}) in progress
            </span>
          </div>
          <button
            type="button"
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-veg, #2ECC71)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '11px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            Go to Active Ride ➔
          </button>
        </div>
      )}

      {/* 2. Duty Status Warning when Offline */}
      {!isRiderOnline && (
        <div
          style={{
            backgroundColor: 'rgba(231, 76, 60, 0.12)',
            border: '1.5px solid rgba(231, 76, 60, 0.35)',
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
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'rgba(231, 76, 60, 0.2)',
                color: '#E74C3C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Power size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    backgroundColor: '#E74C3C',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: '4px'
                  }}
                >
                  OFFLINE
                </span>
                <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>
                  You are currently OFFLINE
                </h4>
              </div>
              <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: '3px 0 0' }}>
                Go online to start receiving delivery requests from restaurant kitchens in your zone.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsRiderOnline(true)}
            style={{
              padding: '9px 18px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-veg, #2ECC71)',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(46, 204, 113, 0.3)'
            }}
          >
            Go Online Now
          </button>
        </div>
      )}

      {/* 3. Section Header & Quick Simulator Action */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px'
        }}
      >
        <div>
          <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={19} color="var(--color-primary)" />
            <span>Available Ride Requests</span>
          </h3>
          <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
            Live orders ready for pickup from nearby restaurant kitchen partners
          </p>
        </div>
      </div>

      {/* 4. Incoming Simulated Delivery Request Popup */}
      {riderDeliveryRequest && !activeRiderOrder && !availableRiderOrders.some(o => o.id === riderDeliveryRequest.id) && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg, 12px)',
            border: '2px solid var(--color-primary)',
            padding: '18px',
            boxShadow: 'var(--shadow-glow)',
            animation: 'pulseGlow 2s infinite'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div>
              <span
                style={{
                  backgroundColor: 'var(--color-primary)',
                  color: '#FFFFFF',
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '4px'
                }}
              >
                NEW DELIVERY REQUEST
              </span>
              <h3 style={{ fontSize: '20px', fontWeight: 900, color: 'var(--color-veg)', marginTop: '6px', margin: 0 }}>
                ₹{getOrderPayout(riderDeliveryRequest)} Payout
              </h3>
            </div>

            <span style={{ fontSize: '11px', fontWeight: 800, color: '#E74C3C' }}>
              Expires in 28s
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }} />
              <span>Pickup: <b>{riderDeliveryRequest.restaurant?.name || 'Restaurant Kitchen'}</b> (1.4 km)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-veg)' }} />
              <span>Drop: <b>{formatDeliveryAddress(riderDeliveryRequest.deliveryAddress)}</b> (2.8 km)</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => handleReject(riderDeliveryRequest.id)}
              style={{
                flex: 1,
                padding: '11px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-surface-muted)',
                color: 'var(--color-text-muted)',
                fontSize: '13px',
                fontWeight: 700,
                border: '1px solid var(--color-border)',
                cursor: 'pointer'
              }}
            >
              Pass
            </button>

            <button
              onClick={() => handleAccept(riderDeliveryRequest.id)}
              style={{
                flex: 2,
                padding: '11px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-veg)',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 800,
                boxShadow: '0 4px 12px rgba(46, 204, 113, 0.3)',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Accept Order (₹{getOrderPayout(riderDeliveryRequest)})
            </button>
          </div>
        </div>
      )}

      {/* 5. Available Orders Feed from Restaurant Partners */}
      {!activeRiderOrder && availableRiderOrders.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {availableRiderOrders.map((ord) => {
            const isExpanded = expandedOrderId === ord.id;
            const payout = getOrderPayout(ord);
            const itemCount = ord.items.reduce((s: number, i: any) => s + i.quantity, 0);

            return (
              <div
                key={ord.id}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderRadius: 'var(--radius-lg, 12px)',
                  border: '1.5px solid var(--color-primary)',
                  padding: '16px',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          backgroundColor: 'rgba(235, 87, 87, 0.1)',
                          color: 'var(--color-primary)',
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: '4px'
                        }}
                      >
                        READY FOR PICKUP
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                        #{ord.id}
                      </span>
                    </div>
                    <h4 style={{ fontSize: '16px', fontWeight: 800, marginTop: '4px', margin: '4px 0 0' }}>
                      {ord.restaurant?.name || 'Restaurant Partner'}
                    </h4>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span
                      style={{
                        fontSize: '18px',
                        fontWeight: 900,
                        color: 'var(--color-veg)',
                        display: 'block'
                      }}
                    >
                      ₹{payout}
                    </span>
                    <span style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>
                      Est. Payout
                    </span>
                  </div>
                </div>

                {/* Pickup & Drop Points */}
                <div
                  style={{
                    backgroundColor: 'var(--color-surface-muted)',
                    borderRadius: 'var(--radius-md, 8px)',
                    padding: '10px 12px',
                    fontSize: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    marginBottom: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Store size={14} color="var(--color-primary)" />
                    <span><b>Pickup:</b> {ord.restaurant?.name} • 100ft Rd</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MapPin size={14} color="var(--color-veg)" />
                    <span><b>Drop:</b> {formatDeliveryAddress(ord.deliveryAddress)}</span>
                  </div>
                </div>

                {/* Item preview toggle */}
                <div style={{ marginBottom: '12px' }}>
                  <button
                    onClick={() => setExpandedOrderId(isExpanded ? null : ord.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-text-muted)',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                      padding: 0
                    }}
                  >
                    <span>{itemCount} items to pickup</span>
                    {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>

                  {isExpanded && (
                    <div
                      style={{
                        marginTop: '8px',
                        padding: '8px 12px',
                        backgroundColor: 'var(--color-surface-muted)',
                        borderRadius: 'var(--radius-sm, 6px)',
                        fontSize: '12px'
                      }}
                    >
                      {ord.items.map((it: any, idx: number) => (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            padding: '3px 0',
                            borderBottom: idx < ord.items.length - 1 ? '1px solid var(--color-border-subtle)' : 'none'
                          }}
                        >
                          <span>{it.quantity}x {it.name}</span>
                          <span style={{ fontWeight: 600 }}>₹{it.price * it.quantity}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action buttons: Pass vs Accept */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleReject(ord.id)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: 'var(--radius-md, 8px)',
                      backgroundColor: 'var(--color-surface-muted)',
                      color: 'var(--color-text-muted)',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      border: '1px solid var(--color-border)',
                      cursor: 'pointer'
                    }}
                  >
                    Pass
                  </button>

                  <button
                    onClick={() => handleAccept(ord.id)}
                    style={{
                      flex: 2,
                      padding: '10px',
                      borderRadius: 'var(--radius-md, 8px)',
                      backgroundColor: 'var(--color-veg)',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 800,
                      boxShadow: '0 4px 12px rgba(46, 204, 113, 0.3)',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Check size={16} />
                    <span>Accept Delivery (₹{payout})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. Empty State when online and no orders */}
      {!activeRiderOrder && isRiderOnline && availableRiderOrders.length === 0 && !riderDeliveryRequest && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg, 12px)',
            border: '1px solid var(--color-border)',
            padding: '36px 20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(46, 204, 113, 0.12)',
              color: 'var(--color-veg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'pulseGlow 2.5s infinite'
            }}
          >
            <Bike size={32} />
          </div>

          <div>
            <h4 style={{ fontSize: '16px', fontWeight: 800, margin: 0 }}>
              Searching for Nearby Orders...
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '4px', maxWidth: '320px', lineHeight: 1.4 }}>
              Your fleet radar is active. You will receive an instant audio and visual alert as soon as a restaurant partner requests a delivery pickup.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
