import React from 'react';
import {
  Navigation,
  CheckCircle2,
  Phone,
  MapPin,
  Clock,
  DollarSign,
  AlertCircle,
  Camera,
  Map,
  Bike,
  Store,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';

interface RiderActiveRideSectionProps {
  activeRiderOrder: any | null;
  riderStep: string;
  getOrderPayout: (ord: any) => number;
  formatDeliveryAddress: (addr: any) => string;
  handleArriveAtRestaurant: () => void;
  handleVerifyPickup: () => void;
  handleArriveAtCustomer: () => void;
  handleCompleteDelivery: () => void;
  enteredOtp: string;
  setEnteredOtp: (otp: string) => void;
  otpError: string;
  setOtpError: (err: string) => void;
  onOpenRouteModal: () => void;
  onOpenProofModal: () => void;
  onNavigateToRequests: () => void;
  onNavigateToDashboard: () => void;
}

export const RiderActiveRideSection: React.FC<RiderActiveRideSectionProps> = ({
  activeRiderOrder,
  riderStep,
  getOrderPayout,
  formatDeliveryAddress,
  handleArriveAtRestaurant,
  handleVerifyPickup,
  handleArriveAtCustomer,
  handleCompleteDelivery,
  enteredOtp,
  setEnteredOtp,
  otpError,
  setOtpError,
  onOpenRouteModal,
  onOpenProofModal,
  onNavigateToRequests,
  onNavigateToDashboard
}) => {
  // If NO active delivery in progress, display clean dedicated empty state
  if (!activeRiderOrder) {
    return (
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '40px 20px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div
          style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 75, 58, 0.12)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Navigation size={34} />
        </div>

        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>
            No Active Delivery Right Now
          </h3>
          <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', marginTop: '4px', maxWidth: '320px', lineHeight: 1.4 }}>
            You do not have an active delivery in progress. Check incoming ride requests from nearby restaurant partners to start your next trip.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={onNavigateToRequests}
            style={{
              padding: '10px 18px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              fontSize: '12.5px',
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 12px var(--color-primary-glow)'
            }}
          >
            <span>View Available Requests</span>
            <ArrowRight size={14} />
          </button>

          <button
            onClick={onNavigateToDashboard}
            style={{
              padding: '10px 16px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-surface-muted)',
              color: 'var(--color-text-main)',
              fontSize: '12.5px',
              fontWeight: 700,
              border: '1px solid var(--color-border)',
              cursor: 'pointer'
            }}
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Active delivery in progress: Render the full 4-step interactive flow
  const order = activeRiderOrder;
  const payout = getOrderPayout(order);
  const itemCount = order.items.reduce((s: number, i: any) => s + i.quantity, 0);
  const restaurantPhone = order.restaurantPhone || order.restaurant?.phone || null;
  const customerPhone = order.customerPhone || order.deliveryAddress?.phone || order.user?.phone || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
      {/* 1. Multi-step Header */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          padding: '16px',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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
                ACTIVE ORDER #{order.id}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                • {itemCount} items
              </span>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginTop: '6px', margin: '6px 0 0' }}>
              {riderStep === 'heading_to_restaurant' && 'Step 1: Heading to Kitchen'}
              {riderStep === 'at_restaurant' && 'Step 2: Collect & Pack Order'}
              {riderStep === 'out_for_delivery' && 'Step 3: Delivering to Customer'}
              {riderStep === 'at_customer' && 'Step 4: Customer Handover & OTP'}
            </h3>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Estimated Payout</div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: 'var(--color-veg)' }}>
              ₹{payout}
            </div>
          </div>
        </div>

        {/* Stepper Dots */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
          {[
            { step: 'heading_to_restaurant', label: '1. Kitchen' },
            { step: 'at_restaurant', label: '2. Pickup' },
            { step: 'out_for_delivery', label: '3. En Route' },
            { step: 'at_customer', label: '4. Handover' }
          ].map((st, idx) => {
            const stepsOrder = ['heading_to_restaurant', 'at_restaurant', 'out_for_delivery', 'at_customer'];
            const currentIdx = stepsOrder.indexOf(riderStep);
            const isCompleted = currentIdx > idx;
            const isCurrent = currentIdx === idx;

            return (
              <div key={st.step} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    height: '5px',
                    borderRadius: '3px',
                    backgroundColor: isCompleted
                      ? 'var(--color-veg)'
                      : isCurrent
                      ? 'var(--color-primary)'
                      : 'var(--color-surface-muted)',
                    marginBottom: '4px',
                    transition: 'all 0.3s ease'
                  }}
                />
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: isCurrent ? 800 : 500,
                    color: isCurrent ? 'var(--color-text-main)' : 'var(--color-text-muted)'
                  }}
                >
                  {st.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Turn-by-Turn GPS Navigation Prompt */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--color-border)',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              backgroundColor: 'rgba(52, 152, 219, 0.15)',
              color: '#3498DB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Navigation size={18} />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
              {riderStep === 'heading_to_restaurant' || riderStep === 'at_restaurant'
                ? 'Target: Restaurant Kitchen'
                : 'Target: Customer Delivery Address'}
            </div>
            <div style={{ fontSize: '13.5px', fontWeight: 800 }}>
              {riderStep === 'heading_to_restaurant' || riderStep === 'at_restaurant'
                ? order.restaurant?.name
                : formatDeliveryAddress(order.deliveryAddress)}
            </div>
          </div>
        </div>

        <button
          onClick={onOpenRouteModal}
          style={{
            padding: '8px 14px',
            borderRadius: 'var(--radius-md, 8px)',
            backgroundColor: '#3498DB',
            color: '#FFFFFF',
            fontSize: '12px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(52, 152, 219, 0.3)'
          }}
        >
          <Map size={14} />
          <span>Open Turn-by-Turn Map</span>
        </button>
      </div>

      {/* 3. Step 1 Details & Action: Heading to Restaurant */}
      {riderStep === 'heading_to_restaurant' && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg, 12px)',
            border: '1.5px solid var(--color-primary)',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)' }}>
                DESTINATION 1 OF 2
              </span>
              <h4 style={{ fontSize: '16px', fontWeight: 800, margin: '2px 0 0' }}>
                {order.restaurant?.name}
              </h4>
            </div>
            {restaurantPhone ? (
              <a
                href={`tel:${restaurantPhone}`}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255, 75, 58, 0.1)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textDecoration: 'none'
                }}
                title={`Call Restaurant: ${restaurantPhone}`}
              >
                <Phone size={16} />
              </a>
            ) : (
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-surface-muted)',
                  color: 'var(--color-text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: 0.45,
                  cursor: 'not-allowed'
                }}
                title="Restaurant phone number not provided"
              >
                <Phone size={16} />
              </div>
            )}
          </div>

          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: 0 }}>
            Head to the kitchen pickup counter. Show the order reference #{order.id} upon arrival.
          </p>

          <button
            onClick={handleArriveAtRestaurant}
            style={{
              padding: '13px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              fontSize: '13.5px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 14px var(--color-primary-glow)'
            }}
          >
            <MapPin size={16} />
            <span>I Have Arrived at Restaurant Kitchen</span>
          </button>
        </div>
      )}

      {/* 4. Step 2 Details & Action: At Restaurant */}
      {riderStep === 'at_restaurant' && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg, 12px)',
            border: '1.5px solid #F39C12',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#F39C12' }}>
                PICKUP & VERIFICATION
              </span>
              <h4 style={{ fontSize: '16px', fontWeight: 800, margin: '2px 0 0' }}>
                Collect Order Bags
              </h4>
            </div>
            <div
              style={{
                backgroundColor: 'rgba(243, 156, 18, 0.15)',
                color: '#F39C12',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 800
              }}
            >
              Pickup OTP: {order.pickupOtp || '4829'}
            </div>
          </div>

          <div
            style={{
              backgroundColor: 'var(--color-surface-muted)',
              borderRadius: 'var(--radius-md, 8px)',
              padding: '12px',
              fontSize: '12px'
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: '6px', color: 'var(--color-text-main)' }}>
              Order Checklist ({itemCount} items):
            </div>
            {order.items.map((it: any, idx: number) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '2px 0' }}>
                <CheckCircle2 size={13} color="var(--color-veg)" />
                <span>{it.quantity}x {it.name}</span>
              </div>
            ))}
          </div>

          <button
            onClick={handleVerifyPickup}
            style={{
              padding: '13px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: '#F39C12',
              color: '#FFFFFF',
              fontSize: '13.5px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(243, 156, 18, 0.35)'
            }}
          >
            <CheckCircle2 size={16} />
            <span>Verify Pickup & Start Delivery</span>
          </button>
        </div>
      )}

      {/* 5. Step 3 Details & Action: Out for Delivery */}
      {riderStep === 'out_for_delivery' && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg, 12px)',
            border: '1.5px solid var(--color-veg)',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-veg)' }}>
                DESTINATION 2 OF 2 • CUSTOMER
              </span>
              <h4 style={{ fontSize: '16px', fontWeight: 800, margin: '2px 0 0' }}>
                {formatDeliveryAddress(order.deliveryAddress)}
              </h4>
            </div>
            {customerPhone ? (
              <a
                href={`tel:${customerPhone}`}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(46, 204, 113, 0.15)',
                  color: 'var(--color-veg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textDecoration: 'none'
                }}
                title={`Call Customer: ${customerPhone}`}
              >
                <Phone size={16} />
              </a>
            ) : (
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-surface-muted)',
                  color: 'var(--color-text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: 0.45,
                  cursor: 'not-allowed'
                }}
                title="Customer phone number not available"
              >
                <Phone size={16} />
              </div>
            )}
          </div>

          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: 0 }}>
            Drive carefully to the customer location. Ring the doorbell and collect the 4-digit handover OTP.
          </p>

          <button
            onClick={handleArriveAtCustomer}
            style={{
              padding: '13px',
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'var(--color-veg)',
              color: '#FFFFFF',
              fontSize: '13.5px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(46, 204, 113, 0.3)'
            }}
          >
            <MapPin size={16} />
            <span>I Have Arrived at Customer Doorstep</span>
          </button>
        </div>
      )}

      {/* 6. Step 4 Details & Action: At Customer Doorstep (OTP Verification) */}
      {riderStep === 'at_customer' && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg, 12px)',
            border: '2px solid var(--color-veg)',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}
        >
          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-veg)' }}>
              FINAL STEP • HANDOVER
            </span>
            <h4 style={{ fontSize: '17px', fontWeight: 900, margin: '2px 0 0' }}>
              Collect Customer Delivery OTP
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '4px', margin: 0 }}>
              Ask the customer for their 4-digit delivery verification OTP before handing over the food bag.
            </p>
          </div>

          {/* OTP Input Field */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
              Enter 4-Digit Customer OTP:
            </label>
            <input
              type="text"
              maxLength={4}
              value={enteredOtp}
              onChange={(e) => {
                setEnteredOtp(e.target.value.replace(/\D/g, ''));
                setOtpError('');
              }}
              placeholder="••••"
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-surface-muted)',
                border: otpError ? '2px solid #E74C3C' : '1px solid var(--color-border)',
                color: 'var(--color-text-main)',
                fontSize: '22px',
                fontWeight: 800,
                textAlign: 'center',
                letterSpacing: '8px',
                outline: 'none'
              }}
            />
            {otpError && (
              <p style={{ color: '#E74C3C', fontSize: '11px', fontWeight: 600, marginTop: '4px', margin: '4px 0 0' }}>
                {otpError}
              </p>
            )}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={onOpenProofModal}
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-surface-muted)',
                color: 'var(--color-text-main)',
                fontSize: '12px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                border: '1px solid var(--color-border)',
                cursor: 'pointer',
                flex: 1
              }}
            >
              <Camera size={15} />
              <span>Photo Proof</span>
            </button>

            <button
              onClick={handleCompleteDelivery}
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-md, 8px)',
                backgroundColor: 'var(--color-veg)',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                border: 'none',
                cursor: 'pointer',
                flex: 2,
                boxShadow: '0 4px 12px rgba(46, 204, 113, 0.3)'
              }}
            >
              <CheckCircle2 size={16} />
              <span>Verify OTP & Complete Delivery ✓</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
