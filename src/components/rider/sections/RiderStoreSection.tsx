import React, { useState } from 'react';
import {
  ShoppingBag,
  Package,
  Plus,
  Minus,
  CheckCircle2,
  Truck,
  Tag
} from 'lucide-react';
import { useTomattto } from '../../../context/TomatttoContext';
import { RiderGearOrderItem, RiderGearOrderStatus } from '../../../types';

interface RiderStoreSectionProps {
  riderId?: string;
  riderName: string;
  riderPhone?: string;
  defaultAddress?: string;
}

const ORDER_STATUS_BADGE: Record<RiderGearOrderStatus, { label: string; bg: string; color: string }> = {
  pending: { label: 'PENDING APPROVAL', bg: 'rgba(245, 158, 11, 0.16)', color: '#F59E0B' },
  approved: { label: 'APPROVED', bg: 'rgba(59, 130, 246, 0.16)', color: '#3B82F6' },
  packed: { label: 'PACKED', bg: 'rgba(139, 92, 246, 0.16)', color: '#8B5CF6' },
  dispatched: { label: 'DISPATCHED', bg: 'rgba(16, 185, 129, 0.16)', color: '#10B981' },
  delivered: { label: 'DELIVERED', bg: 'rgba(46, 204, 113, 0.18)', color: '#10B981' },
  cancelled: { label: 'CANCELLED', bg: 'rgba(231, 76, 60, 0.15)', color: '#EF4444' }
};

export const RiderStoreSection: React.FC<RiderStoreSectionProps> = ({
  riderId,
  riderName,
  riderPhone = '',
  defaultAddress = ''
}) => {
  const { riderGearCatalog, riderGearOrders, placeRiderGearOrder } = useTomattto();

  const [storeTab, setStoreTab] = useState<'shop' | 'orders'>('shop');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [gearCart, setGearCart] = useState<RiderGearOrderItem[]>([]);
  const [deliveryAddress, setDeliveryAddress] = useState(defaultAddress || 'Bengaluru Central Fleet Hub');
  const [paymentMethod, setPaymentMethod] = useState<'deduct_from_payout' | 'cod'>('deduct_from_payout');
  const [orderSuccessBanner, setOrderSuccessBanner] = useState<string | null>(null);

  const getCartKey = (productId: string, size?: string) => `${productId}__${size || 'std'}`;

  const addItem = (productId: string, name: string, unitPrice: number, size?: string) => {
    setGearCart((prev) => {
      const existing = prev.find((i) => i.productId === productId && i.size === size);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId && i.size === size
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { productId, name, size, quantity: 1, unitPrice }];
    });
  };

  const updateQty = (productId: string, size: string | undefined, delta: number) => {
    setGearCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.size === size
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const cartTotal = gearCart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const cartCount = gearCart.reduce((sum, i) => sum + i.quantity, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (gearCart.length === 0) return;
    const created = placeRiderGearOrder({
      riderId,
      riderName,
      riderPhone,
      deliveryAddress,
      items: gearCart,
      paymentMethod
    });
    setGearCart([]);
    setOrderSuccessBanner(`Order ${created.id} placed (₹${created.totalAmount})! Admin will dispatch shortly.`);
    setStoreTab('orders');
    setTimeout(() => setOrderSuccessBanner(null), 5000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
      {/* Header & Sub-Tabs */}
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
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
                justifyContent: 'center'
              }}
            >
              <ShoppingBag size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '15.5px', fontWeight: 800, margin: 0 }}>G1 Bites Rider Gear Store</h3>
              <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
                Official bags, t-shirts, windcheaters &amp; raincoats
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setStoreTab('shop')}
              style={{
                padding: '7px 12px',
                borderRadius: 'var(--radius-md, 8px)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                backgroundColor: storeTab === 'shop' ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                color: storeTab === 'shop' ? '#FFFFFF' : 'var(--color-text-main)',
                border: '1px solid var(--color-border)'
              }}
            >
              Shop Gear
            </button>
            <button
              type="button"
              onClick={() => setStoreTab('orders')}
              style={{
                padding: '7px 12px',
                borderRadius: 'var(--radius-md, 8px)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                backgroundColor: storeTab === 'orders' ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                color: storeTab === 'orders' ? '#FFFFFF' : 'var(--color-text-main)',
                border: '1px solid var(--color-border)'
              }}
            >
              My Orders ({riderGearOrders.length})
            </button>
          </div>
        </div>

        {orderSuccessBanner && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: 'rgba(46, 204, 113, 0.14)',
              border: '1px solid rgba(46, 204, 113, 0.35)',
              color: '#10B981',
              fontSize: '12px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <CheckCircle2 size={16} />
            <span>{orderSuccessBanner}</span>
          </div>
        )}
      </div>

      {/* Tab 1: Shop Gear */}
      {storeTab === 'shop' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            {riderGearCatalog.map((prod) => {
              const activeSize = prod.sizes ? selectedSizes[prod.id] || prod.sizes[0] : undefined;
              const cartItem = gearCart.find(
                (i) => i.productId === prod.id && i.size === activeSize
              );

              return (
                <div
                  key={prod.id}
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: 'var(--radius-lg, 14px)',
                    border: '1px solid var(--color-border)',
                    padding: '14px',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px',
                    opacity: prod.inStock ? 1 : 0.65
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '12px',
                          backgroundColor: 'var(--color-primary-light)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '26px',
                          flexShrink: 0
                        }}
                      >
                        {prod.emoji}
                      </div>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: '999px',
                          backgroundColor: prod.inStock ? 'rgba(46, 204, 113, 0.14)' : 'rgba(231, 76, 60, 0.14)',
                          color: prod.inStock ? '#10B981' : '#EF4444'
                        }}
                      >
                        {prod.inStock ? `${prod.stockCount} IN STOCK` : 'OUT OF STOCK'}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '10px 0 4px' }}>{prod.name}</h4>
                    <p style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.4 }}>
                      {prod.description}
                    </p>
                  </div>

                  {/* Size Selector */}
                  {prod.sizes && prod.sizes.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--color-text-muted)', marginRight: '2px' }}>
                        Size:
                      </span>
                      {prod.sizes.map((sz) => {
                        const isSel = activeSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setSelectedSizes((prev) => ({ ...prev, [prod.id]: sz }))}
                            style={{
                              padding: '3px 8px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              border: isSel ? 'none' : '1px solid var(--color-border)',
                              backgroundColor: isSel ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                              color: isSel ? '#FFFFFF' : 'var(--color-text-main)'
                            }}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Price & Add Button */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid var(--color-border-subtle)' }}>
                    <span style={{ fontSize: '16px', fontWeight: 900, color: 'var(--color-text-main)' }}>
                      ₹{prod.price}
                    </span>

                    {!prod.inStock ? (
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                        Unavailable
                      </span>
                    ) : cartItem ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'var(--color-primary-light)', padding: '4px 8px', borderRadius: '8px' }}>
                        <button
                          type="button"
                          onClick={() => updateQty(prod.id, activeSize, -1)}
                          style={{ color: 'var(--color-primary)', display: 'flex', cursor: 'pointer' }}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--color-primary)' }}>
                          {cartItem.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(prod.id, activeSize, 1)}
                          style={{ color: 'var(--color-primary)', display: 'flex', cursor: 'pointer' }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addItem(prod.id, prod.name, prod.price, activeSize)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: '8px',
                          backgroundColor: 'var(--color-primary)',
                          color: '#FFFFFF',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        + Add
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Checkout Card */}
          {gearCart.length > 0 && (
            <form
              onSubmit={handleCheckout}
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-lg, 14px)',
                border: '1.5px solid var(--color-primary)',
                padding: '16px',
                boxShadow: 'var(--shadow-md)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ fontSize: '14.5px', fontWeight: 800, margin: 0 }}>
                  Gear Bag ({cartCount} item{cartCount === 1 ? '' : 's'})
                </h4>
                <span style={{ fontSize: '16px', fontWeight: 900, color: 'var(--color-primary)' }}>
                  ₹{cartTotal}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                {gearCart.map((item) => (
                  <div key={getCartKey(item.productId, item.size)} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>
                      {item.quantity}x {item.name}{item.size ? ` (${item.size})` : ''}
                    </span>
                    <b>₹{item.unitPrice * item.quantity}</b>
                  </div>
                ))}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                  Delivery Address or Fleet Hub
                </label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text-main)',
                    fontSize: '12.5px'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('deduct_from_payout')}
                  style={{
                    padding: '9px',
                    borderRadius: '8px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: paymentMethod === 'deduct_from_payout' ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                    backgroundColor: paymentMethod === 'deduct_from_payout' ? 'var(--color-primary-light)' : 'var(--color-surface-muted)',
                    color: 'var(--color-text-main)'
                  }}
                >
                  Deduct from Payout
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  style={{
                    padding: '9px',
                    borderRadius: '8px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: paymentMethod === 'cod' ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                    backgroundColor: paymentMethod === 'cod' ? 'var(--color-primary-light)' : 'var(--color-surface-muted)',
                    color: 'var(--color-text-main)'
                  }}
                >
                  Cash on Delivery
                </button>
              </div>

              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--color-primary)',
                  color: '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-glow)'
                }}
              >
                Place Gear Order • ₹{cartTotal}
              </button>
            </form>
          )}
        </>
      )}

      {/* Tab 2: My Gear Orders */}
      {storeTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {riderGearOrders.length === 0 ? (
            <div
              style={{
                padding: '32px 16px',
                textAlign: 'center',
                backgroundColor: 'var(--color-surface)',
                borderRadius: '14px',
                border: '1px solid var(--color-border)'
              }}
            >
              <Package size={32} color="var(--color-text-muted)" style={{ margin: '0 auto 8px', opacity: 0.6 }} />
              <div style={{ fontSize: '14px', fontWeight: 700 }}>No gear orders placed yet</div>
              <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: '4px 0 12px' }}>
                Order official G1 Bites bags, t-shirts, windcheaters, or raincoats from the store.
              </p>
              <button
                type="button"
                onClick={() => setStoreTab('shop')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-primary)',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Browse Gear Store
              </button>
            </div>
          ) : (
            riderGearOrders.map((ord) => {
              const badge = ORDER_STATUS_BADGE[ord.status];
              return (
                <div
                  key={ord.id}
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: '14px',
                    border: '1px solid var(--color-border)',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-primary)' }}>
                      {ord.id}
                    </span>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: '4px',
                        backgroundColor: badge.bg,
                        color: badge.color
                      }}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--color-text-main)' }}>
                    {ord.items.map((i) => `${i.quantity}x ${i.name}${i.size ? ` (${i.size})` : ''}`).join(', ')}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Tag size={12} />
                      {ord.paymentMethod === 'deduct_from_payout' ? 'Payout Deduction' : 'Cash on Delivery'}
                    </span>
                    <b style={{ color: 'var(--color-text-main)', fontSize: '13px' }}>₹{ord.totalAmount}</b>
                  </div>

                  {ord.trackingNote && (
                    <div
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        backgroundColor: 'var(--color-surface-muted)',
                        fontSize: '11.5px',
                        color: 'var(--color-text-main)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Truck size={14} color="var(--color-primary)" />
                      <span>{ord.trackingNote}</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
