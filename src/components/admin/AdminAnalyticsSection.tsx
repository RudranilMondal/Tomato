import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  DollarSign,
  Download,
  BarChart3,
  PieChart,
  Store,
  Bike,
  CheckCircle2,
  XCircle,
  Clock,
  FileJson
} from 'lucide-react';
import { useTomattto } from '../../context/TomatttoContext';
import { PRICING_CONFIG } from '../../config/pricing';

interface AdminAnalyticsSectionProps {
  onNavigateTab: (tab: any) => void;
}

export const AdminAnalyticsSection: React.FC<AdminAnalyticsSectionProps> = ({
  onNavigateTab
}) => {
  const {
    allOrders,
    restaurants,
    allRiderApplications,
    allRestaurantApplications,
    riderTickets,
    riderGearOrders,
    operationalZones
  } = useTomattto();

  const [period, setPeriod] = useState<'today' | '7d' | '30d' | 'all'>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'upi' | 'card' | 'cod'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'delivered' | 'active' | 'cancelled'>('all');

  const filteredOrders = useMemo(() => {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return allOrders.filter((ord) => {
      if (paymentFilter !== 'all' && ord.paymentMethod !== paymentFilter) return false;

      if (statusFilter === 'delivered' && ord.status !== 'delivered') return false;
      if (statusFilter === 'cancelled' && ord.status !== 'cancelled') return false;
      if (
        statusFilter === 'active' &&
        (ord.status === 'delivered' || ord.status === 'cancelled')
      ) {
        return false;
      }

      if (period !== 'all') {
        const ts = ord.createdAt ? new Date(ord.createdAt).getTime() : NaN;
        if (!Number.isNaN(ts)) {
          if (period === 'today' && ts < startOfToday.getTime()) return false;
          if (period === '7d' && ts < now - 7 * 86400000) return false;
          if (period === '30d' && ts < now - 30 * 86400000) return false;
        }
      }
      return true;
    });
  }, [allOrders, period, paymentFilter, statusFilter]);

  const metrics = useMemo(() => {
    const totalOrders = filteredOrders.length;
    const deliveredOrders = filteredOrders.filter((o) => o.status === 'delivered');
    const cancelledOrders = filteredOrders.filter((o) => o.status === 'cancelled');
    const activeOrders = filteredOrders.filter(
      (o) => o.status !== 'delivered' && o.status !== 'cancelled'
    );

    const gmv = filteredOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const aov = totalOrders > 0 ? Math.round(gmv / totalOrders) : 0;
    const platformFees = deliveredOrders.length * PRICING_CONFIG.CUSTOMER_PLATFORM_FEE;
    const restCommissions = deliveredOrders.length * PRICING_CONFIG.RESTAURANT_COMMISSION_PER_ORDER;
    const completionRate = totalOrders > 0 ? Math.round((deliveredOrders.length / totalOrders) * 100) : 0;

    // Real hourly buckets from createdAt
    const hourBuckets = Array.from({ length: 24 }, (_, hr) => ({
      hour: hr,
      label: `${hr === 0 ? 12 : hr > 12 ? hr - 12 : hr}${hr >= 12 ? 'P' : 'A'}`,
      count: 0,
      revenue: 0
    }));
    filteredOrders.forEach((o) => {
      const d = o.createdAt ? new Date(o.createdAt) : null;
      if (d && !Number.isNaN(d.getTime())) {
        const h = d.getHours();
        hourBuckets[h].count += 1;
        hourBuckets[h].revenue += o.totalAmount || 0;
      }
    });
    const maxHourCount = Math.max(1, ...hourBuckets.map((b) => b.count));

    // Real top restaurants by order volume & GMV
    const restMap = new Map<string, { name: string; orders: number; gmv: number; delivered: number }>();
    filteredOrders.forEach((o) => {
      const id = o.restaurant?.id || o.restaurant?.name || 'unknown';
      const cur = restMap.get(id) || {
        name: o.restaurant?.name || 'Restaurant',
        orders: 0,
        gmv: 0,
        delivered: 0
      };
      cur.orders += 1;
      cur.gmv += o.totalAmount || 0;
      if (o.status === 'delivered') cur.delivered += 1;
      restMap.set(id, cur);
    });
    const topRestaurants = Array.from(restMap.values())
      .sort((a, b) => b.gmv - a.gmv)
      .slice(0, 6);

    // Payment method split
    const paymentMethods = (['upi', 'card', 'cod'] as const).map((pm) => {
      const list = filteredOrders.filter((o) => o.paymentMethod === pm);
      return {
        method: pm.toUpperCase(),
        count: list.length,
        total: list.reduce((s, o) => s + (o.totalAmount || 0), 0),
        pct: totalOrders > 0 ? Math.round((list.length / totalOrders) * 100) : 0
      };
    });

    // Order status funnel
    const statuses = [
      { id: 'placed', label: 'Placed', color: '#F59E0B' },
      { id: 'confirmed', label: 'Confirmed', color: '#3B82F6' },
      { id: 'preparing', label: 'Preparing', color: '#8B5CF6' },
      { id: 'out_for_delivery', label: 'Out for Delivery', color: '#06B6D4' },
      { id: 'delivered', label: 'Delivered', color: '#10B981' },
      { id: 'cancelled', label: 'Cancelled', color: '#EF4444' }
    ].map((st) => {
      const count = filteredOrders.filter((o) => o.status === st.id).length;
      return {
        ...st,
        count,
        pct: totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0
      };
    });

    return {
      totalOrders,
      deliveredCount: deliveredOrders.length,
      cancelledCount: cancelledOrders.length,
      activeCount: activeOrders.length,
      gmv,
      aov,
      platformFees,
      restCommissions,
      completionRate,
      hourBuckets,
      maxHourCount,
      topRestaurants,
      paymentMethods,
      statuses
    };
  }, [filteredOrders]);

  const exportAnalyticsCSV = () => {
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Filter Period', period],
      ['Payment Filter', paymentFilter],
      ['Status Filter', statusFilter],
      ['Total Orders', metrics.totalOrders],
      ['Delivered Orders', metrics.deliveredCount],
      ['Active Orders', metrics.activeCount],
      ['Cancelled Orders', metrics.cancelledCount],
      ['Completion Rate (%)', metrics.completionRate],
      ['Gross GMV (INR)', metrics.gmv],
      ['Average Order Value (INR)', metrics.aov],
      ['Platform Fees Earned (INR)', metrics.platformFees],
      ['Restaurant Commissions Earned (INR)', metrics.restCommissions],
      ['Active Restaurants', restaurants.filter((r) => r.status !== 'suspended').length],
      ['Approved Riders', allRiderApplications.filter((a) => a.status === 'approved').length],
      ['Open Rider Support Tickets', riderTickets.filter((t) => t.status === 'open').length],
      ['Pending Gear Orders', riderGearOrders.filter((g) => g.status === 'pending').length],
      ['Configured Zones', operationalZones.length]
    ];
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `G1Bites_Analytics_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportFullSnapshotJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      filters: { period, paymentFilter, statusFilter },
      summary: metrics,
      orders: filteredOrders,
      restaurantsCount: restaurants.length,
      riderApplicationsCount: allRiderApplications.length,
      restaurantApplicationsCount: allRestaurantApplications.length,
      riderTicketsCount: riderTickets.length,
      riderGearOrdersCount: riderGearOrders.length,
      operationalZones
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `G1Bites_SuperAdmin_Snapshot_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Analytics Filter & Export Bar */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '14px',
          border: '1px solid var(--color-border)',
          padding: '16px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as any)}
            style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text-main)', fontSize: '12px', fontWeight: 700 }}
          >
            <option value="all">Period: All Time</option>
            <option value="today">Period: Today</option>
            <option value="7d">Period: Last 7 Days</option>
            <option value="30d">Period: Last 30 Days</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value as any)}
            style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text-main)', fontSize: '12px', fontWeight: 700 }}
          >
            <option value="all">Payment: All</option>
            <option value="upi">Payment: UPI</option>
            <option value="card">Payment: Card</option>
            <option value="cod">Payment: COD</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-muted)', color: 'var(--color-text-main)', fontSize: '12px', fontWeight: 700 }}
          >
            <option value="all">Status: All</option>
            <option value="delivered">Status: Delivered</option>
            <option value="active">Status: Active</option>
            <option value="cancelled">Status: Cancelled</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={exportAnalyticsCSV}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              borderRadius: '9px',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-surface-muted)',
              color: 'var(--color-text-main)',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <Download size={14} color="var(--color-primary)" />
            <span>Export Analytics CSV</span>
          </button>

          <button
            type="button"
            onClick={exportFullSnapshotJSON}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              borderRadius: '9px',
              border: 'none',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            <FileJson size={14} />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* 6 Live Executive KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
        {[
          {
            label: 'Gross GMV',
            val: `₹${metrics.gmv.toLocaleString('en-IN')}`,
            sub: `AOV: ₹${metrics.aov.toLocaleString('en-IN')}`,
            icon: <DollarSign size={18} color="#10B981" />,
            bg: 'rgba(16, 185, 129, 0.14)'
          },
          {
            label: 'Orders Volume',
            val: `${metrics.totalOrders}`,
            sub: `${metrics.deliveredCount} delivered (${metrics.completionRate}%)`,
            icon: <ShoppingBag size={18} color="#3B82F6" />,
            bg: 'rgba(59, 130, 246, 0.14)'
          },
          {
            label: 'Platform Revenue',
            val: `₹${(metrics.platformFees + metrics.restCommissions).toLocaleString('en-IN')}`,
            sub: `Fees ₹${metrics.platformFees} + Comm ₹${metrics.restCommissions}`,
            icon: <TrendingUp size={18} color="var(--color-primary)" />,
            bg: 'var(--color-primary-light)'
          },
          {
            label: 'Active Restaurants',
            val: `${restaurants.filter((r) => r.status !== 'suspended').length} / ${restaurants.length}`,
            sub: `${allRestaurantApplications.filter((a) => a.status === 'under_review' || a.status === 'submitted').length} pending KYC`,
            icon: <Store size={18} color="#F59E0B" />,
            bg: 'rgba(245, 158, 11, 0.14)'
          },
          {
            label: 'Approved Riders',
            val: `${allRiderApplications.filter((a) => a.status === 'approved').length}`,
            sub: `${allRiderApplications.filter((a) => a.status === 'under_review').length} pending review`,
            icon: <Bike size={18} color="#8B5CF6" />,
            bg: 'rgba(139, 92, 246, 0.14)'
          },
          {
            label: 'Cross-App Queue',
            val: `${riderTickets.filter((t) => t.status === 'open').length + riderGearOrders.filter((g) => g.status === 'pending').length}`,
            sub: `${riderTickets.filter((t) => t.status === 'open').length} tickets • ${riderGearOrders.filter((g) => g.status === 'pending').length} store orders`,
            icon: <Users size={18} color="#EC4899" />,
            bg: 'rgba(236, 72, 153, 0.14)'
          }
        ].map((kpi, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: '12px',
              border: '1px solid var(--color-border)',
              padding: '15px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                {kpi.label}
              </span>
              <div style={{ padding: '7px', borderRadius: '8px', backgroundColor: kpi.bg, display: 'flex' }}>
                {kpi.icon}
              </div>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 900, marginTop: '6px' }}>{kpi.val}</div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Real Hourly Order Distribution Chart */}
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '14px',
          border: '1px solid var(--color-border)',
          padding: '18px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={17} color="var(--color-primary)" />
            <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>
              Real-Time Hourly Order Volume (24h)
            </h4>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 700 }}>
            Computed from actual order timestamps ({filteredOrders.length} orders)
          </span>
        </div>

        {filteredOrders.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '12.5px' }}>
            No matching orders in this filter range yet.
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '130px', paddingTop: '16px', overflowX: 'auto' }}>
            {metrics.hourBuckets.map((b) => {
              const pct = Math.max(b.count > 0 ? 12 : 4, Math.round((b.count / metrics.maxHourCount) * 100));
              return (
                <div
                  key={b.hour}
                  title={`${b.hour}:00 — ${b.count} orders (₹${b.revenue})`}
                  style={{ flex: '1 0 22px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}
                >
                  <span style={{ fontSize: '9.5px', fontWeight: 800, color: b.count > 0 ? 'var(--color-primary)' : 'transparent' }}>
                    {b.count}
                  </span>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '24px',
                      height: `${pct}%`,
                      borderRadius: '4px 4px 0 0',
                      backgroundColor: b.count > 0 ? 'var(--color-primary)' : 'var(--color-surface-muted)'
                    }}
                  />
                  <span style={{ fontSize: '9px', color: 'var(--color-text-muted)' }}>{b.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Status Funnel + Payment Split */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: '14px', border: '1px solid var(--color-border)', padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Clock size={16} color="var(--color-primary)" />
            <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>Order Fulfillment Funnel</h4>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {metrics.statuses.map((st) => (
              <div key={st.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
                  <span>{st.label}</span>
                  <span>{st.count} ({st.pct}%)</span>
                </div>
                <div style={{ height: '7px', borderRadius: '9999px', backgroundColor: 'var(--color-surface-muted)', overflow: 'hidden' }}>
                  <div style={{ width: `${st.pct}%`, height: '100%', backgroundColor: st.color, borderRadius: '9999px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: '14px', border: '1px solid var(--color-border)', padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <PieChart size={16} color="var(--color-primary)" />
            <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>Payment Channel Mix</h4>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {metrics.paymentMethods.map((pm) => (
              <div
                key={pm.method}
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--color-surface-muted)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800 }}>{pm.method}</div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{pm.count} orders ({pm.pct}%)</div>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 900 }}>₹{pm.total.toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Restaurants by Real GMV + Operational Alerts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: '14px', border: '1px solid var(--color-border)', padding: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>Top Restaurants (Live Orders)</h4>
            <button
              type="button"
              onClick={() => onNavigateTab('restaurants')}
              style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              View All →
            </button>
          </div>
          {metrics.topRestaurants.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', padding: '16px 0' }}>
              No restaurant order data available yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {metrics.topRestaurants.map((r, i) => (
                <div
                  key={r.name + i}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--color-surface-muted)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 800 }}>#{i + 1} {r.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      {r.orders} orders • {r.delivered} delivered
                    </div>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 900, color: '#10B981' }}>
                    ₹{r.gmv.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: '14px', border: '1px solid var(--color-border)', padding: '18px' }}>
          <h4 style={{ fontSize: '15px', fontWeight: 800, margin: '0 0 12px' }}>Cross-App Action Center</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              {
                label: 'Partner KYC Applications Pending',
                count: allRestaurantApplications.filter((a) => a.status === 'under_review' || a.status === 'submitted').length,
                tab: 'restaurants'
              },
              {
                label: 'Rider KYC Applications Pending',
                count: allRiderApplications.filter((a) => a.status === 'under_review').length,
                tab: 'riders'
              },
              {
                label: 'Rider Store Orders Pending',
                count: riderGearOrders.filter((g) => g.status === 'pending').length,
                tab: 'rider_store'
              },
              {
                label: 'Open Support Tickets',
                count: riderTickets.filter((t) => t.status === 'open').length,
                tab: 'tickets'
              },
              {
                label: 'Paused / Stopped Zones',
                count: operationalZones.filter((z) => z.mode === 'stopped').length,
                tab: 'zonal_config'
              }
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigateTab(item.tab)}
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-surface-muted)',
                  color: 'var(--color-text-main)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  fontSize: '12.5px',
                  fontWeight: 700
                }}
              >
                <span>{item.label}</span>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    backgroundColor: item.count > 0 ? 'rgba(239, 68, 68, 0.14)' : 'rgba(16, 185, 129, 0.14)',
                    color: item.count > 0 ? '#EF4444' : '#10B981',
                    fontSize: '11px',
                    fontWeight: 800
                  }}
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
